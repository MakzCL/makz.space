// Renders the SVGs from build.py to PNG with the pre-installed Chromium (exact pixel sizes, transparent unless opaque).
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 1 });
  for (const j of jobs) {
    const vb = /viewBox="([^"]+)"/.exec(j.svg)[1].split(/\s+/).map(Number);
    const w = j.size, h = Math.round(w * vb[3] / vb[2]);
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<html><body style="margin:0;background:transparent">${j.svg.replace('<svg ', `<svg width="${w}" height="${h}" style="display:block" `)}</body></html>`);
    fs.mkdirSync(require('path').dirname(j.out), { recursive: true });
    await p.screenshot({ path: j.out, omitBackground: !j.opaque, clip: { x: 0, y: 0, width: w, height: h } });
  }
  await b.close();
})();
