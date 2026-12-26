// contact sheet of film moments straight from the canvas: node tools/peek.mjs out.jpg cols t1,t2,...
import { createRequire } from "module"; import { execFileSync } from "child_process"; import fs from "fs"; import path from "path"; import http from "http"; import os from "os";
const require = createRequire(import.meta.url); let pw; try { pw = require("playwright"); } catch { pw = require(execFileSync("npm", ["root", "-g"]).toString().trim() + "/playwright"); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."); const [out, cols, list] = process.argv.slice(2);
const srv = http.createServer((q, r) => { try { r.end(fs.readFileSync(root + decodeURIComponent(q.url.split("?")[0]))); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const b = await pw.chromium.launch(); const p = await b.newPage(); p.on("pageerror", (e) => console.log("ERR", e.message)); 
await p.goto(`http://localhost:${srv.address().port}/tools/peek.html`); await p.waitForFunction("window.READY||window.FAIL", null, { timeout: 60000 }); console.log("fail:", await p.evaluate("window.FAIL"), JSON.stringify(await p.evaluate("FILM.marks")), await p.evaluate("FILM.marks.slap().map(x=>+x.toFixed(2)).join()"));
if (process.env.MARKS) fs.writeFileSync(root + "/src/marks.json", await p.evaluate("JSON.stringify({...FILM.marks, ...FILM.marks.all()})"));
const tmp = fs.mkdtempSync(os.tmpdir() + "/peek"); let i = 0; const t0 = Date.now();
for (const t of list.split(",").map(Number)) { const d = await p.evaluate((t) => { FILM.draw(ctx, t, 1); return cv.toDataURL("image/jpeg", 0.9); }, t); fs.writeFileSync(`${tmp}/${String(i++).padStart(3, "0")}.jpg`, Buffer.from(d.split(",")[1], "base64")); }
console.log("ms/frame", (Date.now() - t0) / i); await b.close(); srv.close();
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${tmp}/%03d.jpg`, "-vf", `scale=${process.env.SW || 640}:-1,tile=${cols}x${Math.ceil(i / cols)}:padding=6:color=0x884444`, "-frames:v", "1", out]);
