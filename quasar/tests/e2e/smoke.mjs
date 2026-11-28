import { launch, hw, sleep, OUT } from "./harness.mjs";
const ui = await launch({ app: process.argv[2], home: "/tmp/claude-0/sim/home" });
try {
  await ui.mainWindow();
  await sleep(4000);
  console.log("TITLE", await ui.wd.getTitle());
  console.log((await ui.text()).slice(0, 600));
  await ui.shot("start");
  await sleep(6000);
  await ui.shot("after-detect");
  console.log(JSON.stringify((await hw()).devices.map((d) => [d.name, d.active_mode, d.visible.slice(0, 2), d.stats]), null, 0));
} catch (e) {
  console.log("FAIL", e);
  console.log(ui.driverLog().slice(-2000));
} finally {
  await ui.stop();
}
