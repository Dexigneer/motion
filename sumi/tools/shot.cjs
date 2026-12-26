/* fast look at the film without a render: node tools/shot.cjs out.png cols t1 t2 ... | or --eval file.js */
const { chromium } = require("/opt/node-tools/node_modules/playwright"); const path = require("path"), fs = require("fs");
(async () => {
  const a = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on("pageerror", e => console.log("ERR", e.message)); p.on("console", m => console.log(m.text()));
  const dir = path.resolve(__dirname, "..");
  if (a[1] === "--eval") {
    await p.setContent("<body style='margin:0'><canvas id=c width=1920 height=1080></canvas>");
    for (const f of ["glyphs", "engine", "cast"]) await p.addScriptTag({ path: dir + "/assets/film/" + f + ".js" });
    await p.evaluate(() => { K.initTextures(); K.setCtx(document.getElementById("c").getContext("2d")); });
    await p.addScriptTag({ path: a[2] }); await p.screenshot({ path: a[0] });
  } else {
    const cols = +a[1], ts = a.slice(2).map(Number);
    await p.goto("file://" + dir + "/index.html"); await p.waitForFunction(() => window.FILM?.ready);
    const w = +process.env.W || 640;
    const d = await p.evaluate(({ ts, cols, w }) => {
      const h = w * 9 / 16, o = document.createElement("canvas"); o.width = cols * w; o.height = Math.ceil(ts.length / cols) * h; const g = o.getContext("2d"); g.imageSmoothingQuality = "high";
      const s = performance.now();
      ts.forEach((t, i) => { FILM.draw(t, 1); const x = (i % cols) * w, y = Math.floor(i / cols) * h; g.drawImage(FILM.canvas, x, y, w, h); g.font = "16px sans-serif"; g.fillStyle = "#000"; g.fillRect(x, y, 52, 20); g.fillStyle = "#fff"; g.fillText(t.toFixed(2), x + 6, y + 15); });
      console.log("ms/frame", ((performance.now() - s) / ts.length).toFixed(1)); return o.toDataURL("image/png");
    }, { ts, cols, w });
    fs.writeFileSync(a[0], Buffer.from(d.split(",")[1], "base64"));
  }
  await b.close();
})();
