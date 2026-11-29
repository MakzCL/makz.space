import { AlertTriangle, ArrowUpRight, BatteryMedium, RefreshCw } from "lucide-react";
import { useRef, useState } from "react";
import { useFrame, useStore } from "../app/store";
import { Preview } from "../components/Preview";
import { DeviceArt } from "../components/DeviceArt";
import { Dial } from "../components/Dial";
import { HealthNotes } from "../components/HealthNotes";
import { OpenRgbActions, useOpenRgb } from "../components/OpenRgbPanel";
import { Pads, designator, ledRange } from "../components/Pads";
import { kindName } from "../components/icons";

export function Rig() {
  const { snap, setSnap, api, profile, go, updateProfile, toast, library } = useStore();
  const [bright, setBright] = useState(profile.brightness);
  const [scanning, setScanning] = useState(false);
  const fps = useRef<HTMLElement>(null);
  const ms = useRef<HTMLElement>(null);
  const wps = useRef<HTMLElement>(null);
  const last = useRef(0);
  useFrame((f) => {
    const now = performance.now();
    if (now - last.current < 250) return;
    last.current = now;
    if (fps.current) fps.current.textContent = f.stats.fps.toFixed(0);
    if (ms.current) ms.current.textContent = f.stats.frame_ms.toFixed(1);
    if (wps.current) wps.current.textContent = f.stats.writes_per_sec.toFixed(0);
  });
  const layers = profile.scene.layers.filter((l) => l.enabled);
  const running = layers.map((l) => library.find((e) => e.id === l.effect)?.name ?? l.effect).join(" + ");
  const leds = snap.devices.reduce((n, d) => n + d.info.layout.leds.length, 0);
  const brands = new Set(snap.devices.map((d) => d.info.vendor)).size;
  const orgb = useOpenRgb();

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Rig</h1>
          <p>
            {snap.devices.length ? (
              <>
                <span className="num">{snap.devices.length}</span> devices from <span className="num">{brands}</span> {brands === 1 ? "brand" : "brands"}, <span className="num">{leds}</span> LEDs
              </>
            ) : (
              "No devices yet"
            )}
          </p>
        </div>
        <div className="spacer" />
        {snap.devices.some((d) => d.info.caps.per_led) && (
          <button
            className="btn"
            title="Send the current colours to every device now, re-selecting each one's control mode"
            onClick={async () => {
              const errs = await api.applyAll(false);
              toast(errs.length ? `Applied, ${errs.length} failed: ${errs.map(([n, e]) => `${n}: ${e}`).join("; ")}` : "Applied to all devices");
            }}
          >
            Apply to all
          </button>
        )}
        <button
          className="btn"
          aria-busy={scanning}
          onClick={async () => {
            setScanning(true);
            setSnap(await api.rescan());
            setScanning(false);
            toast("Devices rescanned");
          }}
        >
          <RefreshCw size={15} className={scanning ? "spin" : undefined} />
          Rescan
        </button>
      </div>

      <HealthNotes />
      <div className="rig-top">
        <section className="card live" aria-label="Live output">
          <button className="live-canvas" onClick={() => go({ page: "studio" })} aria-label="Open the live output in Studio">
            <Preview />
          </button>
          <div className="live-foot">
            <div className="ref">OUT · 128×80</div>
            <div className="now">
              <small>Running</small>
              <b>{running || "Lights off"}</b>
            </div>
            <button className="btn sm ghost" onClick={() => go({ page: "studio" })}>
              Edit in Studio <ArrowUpRight size={14} />
            </button>
          </div>
        </section>

        <div className="rig-side">
          <section className="card pad">
            <h3>Profile</h3>
            <div className="profile-strip">
              {snap.profiles.map((p) => (
                <button
                  key={p.id}
                  className={`pchip${p.id === snap.active_profile ? " on" : ""}`}
                  style={{ ["--pc" as string]: p.accent }}
                  aria-pressed={p.id === snap.active_profile}
                  onClick={async () => {
                    setSnap(await api.activateProfile(p.id));
                    setBright(p.brightness);
                  }}
                >
                  <i /> {p.name}
                </button>
              ))}
            </div>
          </section>
          <section className="card pad">
            <h3>Brightness</h3>
            <Dial
              label="Brightness"
              value={bright}
              onChange={(v) => {
                setBright(v);
                api.setBrightness(v);
              }}
              onCommit={(v) => updateProfile((p) => ({ ...p, brightness: v }))}
            />
            <dl className="engine">
              <div><dt>Engine</dt><dd><b ref={fps}>0</b> fps</dd></div>
              <div><dt>Frame</dt><dd><b ref={ms}>0</b> ms</dd></div>
              <div><dt>Writes</dt><dd><b ref={wps}>0</b>/s</dd></div>
            </dl>
          </section>
          {snap.backends.filter((b) => b.error).map((b) => (
            <div key={b.id} className="notice warn">
              <AlertTriangle size={16} />
              <div>
                <b>{b.name}</b> is not reachable.{" "}
                <button className="link" onClick={() => go({ page: "integrations" })}>Set it up</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="section-head">
        <h2>Board</h2>
        <p>Every device QUASAR drives, with its LEDs as they are right now.</p>
      </div>
      {api.desktop && snap.devices.length > 0 && (
        <p className="hint">
          Missing something? OpenRGB keeps finding devices for a while after it starts, and they appear here on their own. Close iCUE, Synapse, G HUB, NZXT CAM or Armoury Crate, which lock their devices. Fans on motherboard ARGB headers show up once you set the header's LED count on the motherboard's page.
        </p>
      )}
      {snap.devices.length === 0 && (
        <div className="card pad empty-board">
          <h3>No devices on the board yet</h3>
          <ol>
            <li>Close other RGB apps (Synapse, G HUB, iCUE, Armoury Crate, SignalRGB). Only one program can drive the LEDs at a time.</li>
            <li>For most brands QUASAR uses OpenRGB. Install it below and QUASAR runs it for you.</li>
            <li>Supported Razer, Logitech and Attack Shark mice and keyboards are found directly.</li>
            <li>Press Rescan.</li>
          </ol>
          <div className="col" style={{ gap: 12 }}>
            <OpenRgbActions st={orgb} />
            <div><button className="btn" onClick={async () => setSnap(await api.rescan())}>Rescan now</button></div>
          </div>
        </div>
      )}
      <div className="devgrid">
        {snap.devices.map((d, i) => {
          const n = d.info.layout.leds.length;
          return (
            <button
              key={d.info.id}
              className={`card devcard${d.error ? " fault" : ""}`}
              style={{ ["--i" as string]: i }}
              onClick={() => go({ page: "device", id: d.info.id })}
            >
              <div className="fp-head">
                <span className="ref">{designator(d.info, snap.devices)}</span>
                {d.info.virtual_device ? <span className="badge demo">Demo</span> : d.error ? <span className="badge err">Fault</span> : <span className="badge live">Live</span>}
              </div>
              <div className="art">
                <DeviceArt device={d.info} />
              </div>
              <div className="fp-body">
                <div className="name">{d.info.name}</div>
                <div className="meta">
                  <span>{d.info.vendor}</span>
                  <span>{kindName[d.info.kind]}</span>
                  {d.status.battery != null && (
                    <span className={`battery${d.status.battery < 20 ? " low" : ""}`}>
                      <BatteryMedium size={14} /> {d.status.battery}%
                    </span>
                  )}
                </div>
                {d.error && <div className="fault-line">{d.error}</div>}
              </div>
              <div className="fp-pads">
                <Pads id={d.info.id} count={n} max={24} size={8} />
                <span className="ref">{ledRange(n)}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
