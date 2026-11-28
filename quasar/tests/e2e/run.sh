#!/usr/bin/env bash
# Desktop end-to-end tests: real QUASAR binary, simulated OpenRGB, virtual X.
# Needs: Xvfb, xdotool, webkit2gtk-driver (WebKitWebDriver), tauri-driver.
set -euo pipefail
cd "$(dirname "$0")/../.."
APP=${APP:-$PWD/target/debug/quasar}
export DISPLAY=${DISPLAY:-:88}
pgrep -f "Xvfb $DISPLAY" >/dev/null || (Xvfb "$DISPLAY" -screen 0 1600x1000x24 >/dev/null 2>&1 &)
pkill -f openrgb_sim.py || true
pkill -f tauri-driver || true
sleep 0.5
python3 tests/sim/openrgb_sim.py > /tmp/quasar-e2e-sim.log 2>&1 &
sleep 1
E2E_OUT=/tmp/quasar-e2e node tests/e2e/desktop.mjs "$APP"
