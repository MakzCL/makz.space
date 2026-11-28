#!/usr/bin/env python3
"""A simulated OpenRGB 1.1 SDK server for QUASAR end-to-end tests.

Not OpenRGB: a re-implementation of the parts of its network protocol and
device model QUASAR relies on, written from OpenRGB 1.1's NetworkServer.cpp
and RGBController.cpp, including the details that bite clients:

- protocol negotiation (server version 6, client may ask for less; ACKs only
  for >= 6; controller data serialised for the version the client asked for)
- one processing queue per controller, so a REQUEST_CONTROLLER_DATA queued
  after UPDATE_LEDS is answered only once the colours were applied
- exact size checks on UPDATE_LEDS / UPDATE_MODE / RESIZE_ZONE
- SetCustomMode's choice (Direct, then Custom, then Static, with per-LED or
  mode-specific colour) and UPDATE_MODE's strict comparison with the device's
  own mode description
- staged detection with DEVICE_LIST_UPDATED notifications
- a "hardware" model: what each LED actually shows, given the active mode,
  and (for the Sapphire-like GPU) a brightness register OpenRGB never writes

An HTTP endpoint (default :6799) exposes the hardware state as JSON and takes
commands, so tests can assert that a colour really reached a device.

    python3 openrgb_sim.py [--port 6742] [--http 6799] [--gpu-brightness 255]
"""

import argparse
import json
import socket
import struct
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

SERVER_PROTOCOL = 6

PKT = {
    "REQUEST_CONTROLLER_COUNT": 0,
    "REQUEST_CONTROLLER_DATA": 1,
    "ACK": 10,
    "REQUEST_PROTOCOL_VERSION": 40,
    "SET_CLIENT_NAME": 50,
    "DEVICE_LIST_UPDATED": 100,
    "RESIZE_ZONE": 1000,
    "UPDATE_LEDS": 1050,
    "UPDATE_ZONE_LEDS": 1051,
    "SET_CUSTOM_MODE": 1100,
    "UPDATE_MODE": 1101,
    "SAVE_MODE": 1102,
}

COLORS_NONE, COLORS_PER_LED, COLORS_MODE_SPECIFIC, COLORS_RANDOM = 0, 1, 2, 3
FLAG_HAS_SPEED, FLAG_HAS_BRIGHTNESS, FLAG_HAS_PER_LED, FLAG_HAS_MODE_SPECIFIC = 1, 1 << 4, 1 << 5, 1 << 6


def bstr(s):
    b = s.encode() + b"\0"
    return struct.pack("<H", len(b)) + b


class Mode:
    def __init__(self, name, value, color_mode, flags=0, colors=None, colors_min=0, colors_max=0, speed=(0, 0, 0), brightness=(0, 0, 0)):
        self.name, self.value, self.color_mode, self.flags = name, value, color_mode, flags
        self.colors = list(colors or [])
        self.colors_min, self.colors_max = colors_min, colors_max
        self.speed_min, self.speed_max, self.speed = speed
        self.brightness_min, self.brightness_max, self.brightness = brightness
        self.direction = 0

    def describe(self, proto):
        b = bstr(self.name)
        b += struct.pack("<iI", self.value, self.flags)
        b += struct.pack("<II", self.speed_min, self.speed_max)
        if proto >= 3:
            b += struct.pack("<II", self.brightness_min, self.brightness_max)
        b += struct.pack("<III", self.colors_min, self.colors_max, self.speed)
        if proto >= 3:
            b += struct.pack("<I", self.brightness)
        b += struct.pack("<II", self.direction, self.color_mode)
        b += struct.pack("<H", len(self.colors)) + b"".join(struct.pack("<I", c) for c in self.colors)
        return b


def parse_mode(buf, proto):
    """Inverse of Mode.describe; raises on short data (OpenRGB returns NULL)."""
    i = 0

    def take(n):
        nonlocal i
        if i + n > len(buf):
            raise ValueError("mode description truncated")
        v = buf[i:i + n]
        i += n
        return v

    n = struct.unpack("<H", take(2))[0]
    name = take(n).rstrip(b"\0").decode()
    value, flags = struct.unpack("<iI", take(8))
    smin, smax = struct.unpack("<II", take(8))
    bmin = bmax = 0
    if proto >= 3:
        bmin, bmax = struct.unpack("<II", take(8))
    cmin, cmax, speed = struct.unpack("<III", take(12))
    bright = 0
    if proto >= 3:
        bright = struct.unpack("<I", take(4))[0]
    direction, color_mode = struct.unpack("<II", take(8))
    nc = struct.unpack("<H", take(2))[0]
    colors = [struct.unpack("<I", take(4))[0] for _ in range(nc)]
    m = Mode(name, value, color_mode, flags, colors, cmin, cmax, (smin, smax, speed), (bmin, bmax, bright))
    m.direction = direction
    return m


class Zone:
    def __init__(self, name, ztype, count, lmin=None, lmax=None, matrix=None):
        self.name, self.type, self.count = name, ztype, count
        self.min = count if lmin is None else lmin
        self.max = count if lmax is None else lmax
        self.matrix = matrix  # (h, w, [idx...])


class Device:
    def __init__(self, name, vendor, dtype, modes, zones, initial_mode, serial="", location="", slow_ms=0, brightness_reg=None):
        self.name, self.vendor, self.type = name, vendor, dtype
        self.modes, self.zones = modes, zones
        self.serial, self.location = serial, location
        self.active = initial_mode
        self.slow = slow_ms / 1000.0
        # what the LEDs physically show and the driver-side colour buffer
        self.colors = [0] * self.led_count()
        self.hw = [0] * self.led_count()
        self.hw_mode = self.modes[initial_mode].name
        # Sapphire NitroGlow keeps brightness in its own register
        self.brightness_reg = brightness_reg
        self.saved = None
        self.stats = {k: 0 for k in ("update_leds", "update_mode", "save_mode", "custom_mode", "resize", "data", "rejected")}
        self.log = []
        self.queue = []
        self.qcv = threading.Condition()
        threading.Thread(target=self._worker, daemon=True).start()

    def led_count(self):
        return sum(z.count for z in self.zones)

    def leds(self):
        out = []
        for z in self.zones:
            out += [f"{z.name} LED {i}" for i in range(z.count)]
        return out

    def describe(self, proto):
        b = struct.pack("<i", self.type) + bstr(self.name)
        if proto >= 1:
            b += bstr(self.vendor)
        b += bstr(self.name + " (simulated)") + bstr("1.0") + bstr(self.serial) + bstr(self.location)
        b += struct.pack("<H", len(self.modes)) + struct.pack("<i", self.active)
        for m in self.modes:
            b += m.describe(proto)
        b += struct.pack("<H", len(self.zones))
        for z in self.zones:
            b += bstr(z.name) + struct.pack("<iIII", z.type, z.min, z.max, z.count)
            if z.matrix:
                h, w, m = z.matrix
                b += struct.pack("<HII", 8 + 4 * h * w, h, w) + b"".join(struct.pack("<I", v) for v in m)
            else:
                b += struct.pack("<H", 0)
        leds = self.leds()
        b += struct.pack("<H", len(leds)) + b"".join(bstr(n) + struct.pack("<I", 0) for n in leds)
        b += struct.pack("<H", len(self.colors)) + b"".join(struct.pack("<I", c) for c in self.colors)
        return struct.pack("<I", len(b) + 4) + b

    # --- the device's own thread (RGBController::DeviceCallThreadFunction) ---
    def submit(self, fn):
        with self.qcv:
            self.queue.append(fn)
            self.qcv.notify()

    def _worker(self):
        while True:
            with self.qcv:
                while not self.queue:
                    self.qcv.wait()
                fn = self.queue.pop(0)
            fn()

    def apply_mode(self):
        """DeviceUpdateMode: the hardware switches to the active mode."""
        m = self.modes[self.active]
        self.hw_mode = m.name
        if m.color_mode == COLORS_MODE_SPECIFIC and m.colors:
            self.hw = [m.colors[0]] * len(self.hw)
        elif m.name == "Off":
            self.hw = [0] * len(self.hw)

    def apply_leds(self):
        """DeviceUpdateLEDs: shows the buffer only in a per-LED mode."""
        time.sleep(self.slow)
        if self.modes[self.active].color_mode == COLORS_PER_LED:
            self.hw = list(self.colors)

    def visible(self):
        """What a person would see: brightness register applied."""
        k = 1.0 if self.brightness_reg is None else self.brightness_reg / 255.0
        return [rgb_hex(c, k) for c in self.hw]


def rgb_hex(c, k=1.0):
    r, g, b = c & 0xFF, (c >> 8) & 0xFF, (c >> 16) & 0xFF
    return "#%02x%02x%02x" % (int(r * k), int(g * k), int(b * k))


def build_rig(gpu_brightness):
    def asus_modes():
        spec = lambda n, v: Mode(n, v, COLORS_MODE_SPECIFIC, FLAG_HAS_MODE_SPECIFIC, [0x0000FF], 1, 1)
        return [
            Mode("Direct", 0xFF, COLORS_PER_LED, FLAG_HAS_PER_LED),
            Mode("Off", 0, COLORS_NONE),
            spec("Static", 1),
            spec("Breathing", 2),
            Mode("Spectrum Cycle", 4, COLORS_NONE, FLAG_HAS_SPEED, speed=(1, 5, 3)),
        ]

    mobo = Device(
        "ASUS TUF GAMING B650-PLUS WIFI", "ASUS", 0, asus_modes(),
        [Zone("Aura Mainboard", 0, 1), Zone("Addressable RGB Header 1", 1, 0, 0, 500), Zone("Addressable RGB Header 2", 1, 0, 0, 500), Zone("Addressable RGB Header 3", 1, 0, 0, 500)],
        initial_mode=4, location="HID: sim-aura",
    )
    gpu = Device(
        "Sapphire Radeon RX 9070 XT Nitro+", "Sapphire", 2,
        [
            Mode("Static", 0, COLORS_PER_LED, FLAG_HAS_PER_LED),
            Mode("Rainbow Wave", 1, COLORS_NONE, FLAG_HAS_SPEED, speed=(1, 10, 5)),
            Mode("Spectrum Cycle", 3, COLORS_NONE, FLAG_HAS_SPEED, speed=(1, 10, 5)),
            Mode("External Control", 5, COLORS_NONE),
            Mode("Off", 6, COLORS_NONE),
        ],
        [Zone("GPU Zone", 0, 1)], initial_mode=3, location="I2C: sim-gpu", slow_ms=25, brightness_reg=gpu_brightness,
    )
    def dram(n):
        return Device(
            "Corsair Vengeance RGB DDR5", "Corsair", 1,
            [Mode("Direct", 0, COLORS_PER_LED, FLAG_HAS_PER_LED), Mode("Static", 1, COLORS_MODE_SPECIFIC, FLAG_HAS_MODE_SPECIFIC, [0xFFFFFF], 1, 1), Mode("Rainbow Wave", 2, COLORS_NONE)],
            [Zone("Corsair DRAM", 1, 10)], initial_mode=2, serial=f"DRAM{n}", location=f"I2C: sim-smbus 0x{0x58 + n:02x}", slow_ms=10,
        )
    # (delay before detection finds it, device)
    return [(0.3, mobo), (1.5, gpu), (5.0, dram(0)), (5.0, dram(1))]


class Server:
    def __init__(self, port, rig):
        self.port = port
        self.pending = rig
        self.devices = []
        self.clients = []
        self.lock = threading.Lock()
        self.events = []
        self.t0 = time.time()

    def note(self, msg):
        self.events.append(f"{time.time() - self.t0:7.2f} {msg}")
        del self.events[:-400]

    def detection(self):
        for delay, dev in sorted(self.pending, key=lambda x: x[0]):
            time.sleep(max(0.0, delay - (time.time() - self.t0)))
            with self.lock:
                self.devices.append(dev)
            self.note(f"detected {dev.name}")
            self.broadcast(PKT["DEVICE_LIST_UPDATED"], 0, b"")

    def broadcast(self, pid, dev, payload):
        for c in list(self.clients):
            c.send(pid, dev, payload)

    def serve(self):
        s = socket.socket()
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        s.bind(("127.0.0.1", self.port))
        s.listen(8)
        threading.Thread(target=self.detection, daemon=True).start()
        while True:
            conn, _ = s.accept()
            c = Client(self, conn)
            self.clients.append(c)
            threading.Thread(target=c.run, daemon=True).start()


class Client:
    def __init__(self, server, conn):
        self.srv, self.conn = server, conn
        self.proto = 0
        self.name = "?"
        self.wlock = threading.Lock()

    def send(self, pid, dev, payload):
        try:
            with self.wlock:
                self.conn.sendall(b"ORGB" + struct.pack("<III", dev, pid, len(payload)) + payload)
        except OSError:
            pass

    def ack(self, dev, pid, status):
        if self.proto >= 6:
            self.send(PKT["ACK"], dev, struct.pack("<II", pid, status))

    def recvn(self, n):
        b = b""
        while len(b) < n:
            chunk = self.conn.recv(n - len(b))
            if not chunk:
                raise ConnectionError
            b += chunk
        return b

    def run(self):
        try:
            while True:
                hdr = self.recvn(16)
                if hdr[:4] != b"ORGB":
                    self.srv.note(f"{self.name}: bad magic, dropping client")
                    return
                dev, pid, size = struct.unpack("<III", hdr[4:])
                data = self.recvn(size) if size else b""
                self.handle(dev, pid, data)
        except (ConnectionError, OSError):
            pass
        finally:
            if self in self.srv.clients:
                self.srv.clients.remove(self)

    def device(self, idx):
        with self.srv.lock:
            return self.srv.devices[idx] if idx < len(self.srv.devices) else None

    def reject(self, d, why):
        self.srv.note(f"{self.name}: {why}")
        if d:
            d.stats["rejected"] += 1
            d.log.append(why)

    def handle(self, idx, pid, data):
        if pid == PKT["REQUEST_PROTOCOL_VERSION"]:
            client = struct.unpack("<I", data[:4])[0] if len(data) >= 4 else 0
            self.proto = min(client, SERVER_PROTOCOL)
            self.send(pid, 0, struct.pack("<I", SERVER_PROTOCOL))
        elif pid == PKT["SET_CLIENT_NAME"]:
            self.name = data.rstrip(b"\0").decode(errors="replace")
            self.srv.note(f"client {self.name!r} connected")
        elif pid == PKT["REQUEST_CONTROLLER_COUNT"]:
            with self.srv.lock:
                n = len(self.srv.devices)
            self.send(pid, 0, struct.pack("<I", n))
        elif pid == PKT["REQUEST_CONTROLLER_DATA"]:
            d = self.device(idx)
            if not d:
                return
            proto = self.proto
            if self.proto < 6:
                proto = struct.unpack("<I", data[:4])[0] if len(data) == 4 else 0
            d.stats["data"] += 1
            # queued behind earlier updates, like OpenRGB's controller thread
            d.submit(lambda: self.send(pid, idx, d.describe(proto)))
        elif pid == PKT["UPDATE_LEDS"]:
            d = self.device(idx)
            if not d:
                return self.reject(None, f"UPDATE_LEDS for unknown device {idx}")
            if len(data) < 6 or struct.unpack("<I", data[:4])[0] != len(data):
                return self.reject(d, "UpdateLEDs packet has invalid size")
            n = struct.unpack("<H", data[4:6])[0]
            if 6 + 4 * n > len(data) or n > len(d.colors):
                return self.reject(d, f"UpdateLEDs: {n} colours for {len(d.colors)} LEDs")
            cols = [struct.unpack("<I", data[6 + 4 * i:10 + 4 * i])[0] for i in range(n)]

            def run():
                d.colors[:n] = cols
                d.stats["update_leds"] += 1
                d.apply_leds()
            d.submit(run)
        elif pid == PKT["SET_CUSTOM_MODE"]:
            d = self.device(idx)
            if not d:
                return
            for want in ("Direct", "Custom", "Static"):
                hit = [i for i, m in enumerate(d.modes) if m.name == want and m.color_mode in (COLORS_PER_LED, COLORS_MODE_SPECIFIC)]
                if hit:
                    d.active = hit[0]
                    d.stats["custom_mode"] += 1
                    d.submit(d.apply_mode)
                    break
        elif pid in (PKT["UPDATE_MODE"], PKT["SAVE_MODE"]):
            d = self.device(idx)
            if not d:
                return
            if len(data) < 8 or struct.unpack("<I", data[:4])[0] != len(data):
                return self.reject(d, "UpdateSaveMode packet has invalid size")
            mi = struct.unpack("<i", data[4:8])[0]
            if not 0 <= mi < len(d.modes):
                return self.reject(d, f"UpdateMode: no mode {mi}")
            try:
                m = parse_mode(data[8:], self.proto if self.proto >= 6 else 3)
            except ValueError as e:
                return self.reject(d, f"UpdateMode: {e}")
            cur = d.modes[mi]
            same = (m.name == cur.name and (m.speed_min, m.speed_max) == (cur.speed_min, cur.speed_max)
                    and (m.brightness_min, m.brightness_max) == (cur.brightness_min, cur.brightness_max)
                    and m.colors_min == cur.colors_min and (cur.color_mode != COLORS_MODE_SPECIFIC or cur.colors_min <= len(m.colors) <= cur.colors_max))
            if same:
                cur.colors, cur.color_mode = m.colors, m.color_mode
                d.active = mi
            else:
                self.reject(d, f"UpdateMode: description of {m.name!r} does not match the device's")
            key = "save_mode" if pid == PKT["SAVE_MODE"] else "update_mode"
            d.stats[key] += 1
            if pid == PKT["SAVE_MODE"]:
                d.saved = d.modes[d.active].name
            d.submit(d.apply_mode)
        elif pid == PKT["RESIZE_ZONE"]:
            d = self.device(idx)
            if not d:
                return
            if len(data) != 8:
                return self.reject(d, "ResizeZone packet has invalid size")
            zi, size = struct.unpack("<ii", data)
            if not 0 <= zi < len(d.zones) or not d.zones[zi].min <= size <= d.zones[zi].max:
                return self.reject(d, f"ResizeZone: zone {zi} size {size} out of range")
            d.zones[zi].count = size
            d.colors = (d.colors + [0] * 999)[: d.led_count()]
            d.hw = (d.hw + [0] * 999)[: d.led_count()]
            d.stats["resize"] += 1
            self.srv.note(f"resized {d.name} zone {zi} to {size}")
        self.ack(idx, pid, 0)


def http_server(srv, port, rig_by_name):
    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def do_GET(self):
            with srv.lock:
                devs = list(srv.devices)
            body = {
                "clients": [c.name for c in srv.clients],
                "devices": [
                    {"name": d.name, "active_mode": d.modes[d.active].name, "hw_mode": d.hw_mode, "visible": d.visible(),
                     "zones": {z.name: z.count for z in d.zones}, "brightness_reg": d.brightness_reg, "saved": d.saved,
                     "stats": d.stats, "log": d.log[-10:]}
                    for d in devs
                ],
                "events": srv.events[-60:],
            }
            raw = json.dumps(body, indent=1).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(raw)

        def do_POST(self):
            # {"device": name, "brightness_reg": 255}
            n = int(self.headers.get("Content-Length", 0))
            cmd = json.loads(self.rfile.read(n) or b"{}")
            for d in srv.devices:
                if d.name == cmd.get("device") and "brightness_reg" in cmd:
                    d.brightness_reg = cmd["brightness_reg"]
            self.send_response(204)
            self.end_headers()

    ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=6742)
    ap.add_argument("--http", type=int, default=6799)
    ap.add_argument("--gpu-brightness", type=int, default=255)
    a = ap.parse_args()
    rig = build_rig(a.gpu_brightness)
    srv = Server(a.port, rig)
    threading.Thread(target=http_server, args=(srv, a.http, None), daemon=True).start()
    print(f"simulated OpenRGB on :{a.port}, state on http://127.0.0.1:{a.http}/", flush=True)
    srv.serve()


if __name__ == "__main__":
    main()
