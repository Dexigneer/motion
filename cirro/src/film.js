/* Cirro v7 — "One window". 37 → 12 → 0 → 1. Photographic collage; every colour is sampled from the photos. */
(function () {
  const { W, H, clamp, lerp, p, io, io5, out, out5, in2, in3, back, smooth, spring, ring, hash, memo } = E, TAU = Math.PI * 2;
  const C = { night: "#131e2e", deep: "#0e1724", navy: "#19283a", slate: "#2f445d", mid: "#40587a", steel: "#647aa1", powder: "#97b1d3", ice: "#e3ecf8", mauve: "#9fa2ca", rose: "#c29485", amber: "#e9ab63" };
  const B = 0.5; // 120 BPM
  const T = { text1: 1.95, text2: 3.0, twelve: 4.0, close: 5.0, zero: 5.62, lit: 7.5, word: 7.95, dive: 10.0, vibe: 10.55, type: 11.0, send: 12.75, zoom: 13.5, tap: 19.0, click: 20.25, less: 21.25, tram: 22.0, pull: 23.6, one: 24.45, logo: 25.45, END: 27.6 };
  const img = {}, cut = {}, duo = {};

  // ---------- type: one family, set tight; lines rise out of their own baseline ----------
  const FONT = (s, w) => `${w} ${s}px "Space Grotesk"`;
  let mg; const adv = (s, size, w, tr) => memo(`adv${s}|${w}|${tr}`, () => { mg = mg || document.createElement("canvas").getContext("2d"); mg.font = FONT(200, w); const o = [0]; for (let i = 1; i <= s.length; i++) o.push(mg.measureText(s.slice(0, i)).width / 200 + i * tr); return o; }).map((v) => v * size);
  const tw = (s, size, w = 700, tr = -0.045) => { const a = adv(s, size, w, tr); return a[a.length - 1] - tr * size; };
  const type = (g, s, x, y, size, o = {}) => {
    const w = o.w || 700, tr = o.tr ?? -0.045, a = adv(s, size, w, tr), x0 = o.align === "c" ? x - tw(s, size, w, tr) / 2 : o.align === "r" ? x - tw(s, size, w, tr) : x, st = o.st ?? 0.016, d = o.d ?? 0.55;
    g.save(); g.font = FONT(size, w); g.textAlign = "left";
    if (o.in !== undefined || o.out !== undefined) { g.beginPath(); g.rect(x0 - size, y - size * 0.86, a[a.length - 1] + size * 2, size * 1.12); g.clip(); }
    for (let i = 0; i < s.length; i++) {
      if (s[i] === " ") continue; let dy = 0;
      if (o.in !== undefined) { const k = p(o.t, o.in + i * st, d); if (k <= 0) continue; dy = size * 1.12 * (1 - back(k, 0.9)); }
      if (o.out !== undefined) dy -= size * 1.14 * in3(p(o.t, o.out + i * st * 0.6, 0.3));
      if (Math.abs(dy) > size * 1.13) continue; g.fillStyle = typeof o.color === "function" ? o.color(i) : o.color || C.ice; g.fillText(s[i], x0 + a[i], y + dy);
    }
    g.restore();
  };
  const small = (g, s, x, y, size, col, o = {}) => type(g, s, x, y, size, { w: 500, tr: -0.015, color: col, st: 0.006, d: 0.4, ...o });
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const cover = (g, im, x, y, w, h, fx = 0.5, fy = 0.5, z = 1) => { const s = Math.max(w / im.width, h / im.height) * z, sw = w / s, sh = h / s; g.drawImage(im, (im.width - sw) * fx, (im.height - sh) * fy, sw, sh, x, y, w, h); };
  const arch = (g, x, y, w, h) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); };

  // =====================================================================
  // The façade: 37 windows. Number 13 is the one that matters.
  // =====================================================================
  const HERO = 13, RH = 225, GAPY = 22;
  const wins = memo("wins", () => { const o = [], pics = ["img08", "img11", "img05", "img12", "thumb_d2", "img02", "img09", "img07", "thumb_d1", "img06", "img10", "img04", "img01", "thumb_d3"]; [9, 9, 10, 9].forEach((n, r) => { const ws = Array.from({ length: n }, (_, i) => 0.62 + hash(r * 17 + i * 3.7) * 0.75), hi = r === 1 ? HERO - 9 : -1; const free = 1824 - (n - 1) * GAPY - (hi >= 0 ? 150 : 0), sum = ws.reduce((a, b, i) => a + (i === hi ? 0 : b), 0); let x = 48; ws.forEach((q, i) => { const w = i === hi ? 150 : (q / sum) * free; o.push({ i: o.length, r, x, y: 57 + r * (RH + GAPY), w, h: RH, pic: i === hi ? "img03" : pics[(o.length * 5 + r) % 14], fx: hash(o.length + 0.3), z: 1.15 + hash(o.length * 2.1) * 0.9 }); x += w + GAPY; }); }); return o; });
  const hero = wins[HERO], HC = [hero.x + 75, hero.y + 0.6 * RH];
  const litAt = memo("lit", () => { const o = []; wins.map((w) => [w.i, w.i === HERO ? -1 : Math.hypot(w.x + w.w / 2 - HC[0], (w.y + 112 - HC[1]) * 1.5)]).sort((a, b) => a[1] - b[1]).forEach(([i], k) => (o[i] = k === 0 ? -1 : 0.42 + 1.4 * Math.pow(k / 36, 0.62))); return o; });
  const slats = (g, x, y, w, h, k, col = "#1b2a3f", ln = C.deep) => { // roller blind, k = how far down
    if (k <= 0) return; const hh = h * Math.min(1, k); g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = ln; const off = h * (1 - Math.min(1, k)); for (let q = -h; q < h; q += 15) g.fillRect(x, y + q + (h - off) % 15, w, 2.2); g.fillStyle = C.slate; g.fillRect(x, y + hh - 5, w, 5); g.restore(); };
  const frame = (g, x, y, w, h) => { g.fillStyle = C.deep; g.fillRect(x - 5, y - 5, w + 10, h + 10); };
  function pane(g, w, x, y, ww, hh, open, o = {}) {
    frame(g, x, y, ww, hh); if (open <= 0) { slats(g, x, y, ww, hh, 1); return; }
    g.save(); g.beginPath(); g.rect(x, y, ww, hh); g.clip(); const im = (o.colour ? img : duo)[w.pic]; w.i === HERO ? cover(g, im, x, y, ww, hh) : cover(g, im, x, y, ww, hh, w.fx, w.fx, w.z);
    if (!o.bare) { const b = 15; g.fillStyle = C.powder; g.fillRect(x, y, ww, b); g.fillStyle = C.navy; [8, 16, 24].forEach((q) => { g.beginPath(); g.arc(x + q, y + b / 2, 2.2, 0, 7); g.fill(); }); g.strokeStyle = C.navy; g.lineWidth = 1.7; const cx = x + ww - 9, cy = y + b / 2; g.beginPath(); g.moveTo(cx - 3, cy - 3); g.lineTo(cx + 3, cy + 3); g.moveTo(cx + 3, cy - 3); g.lineTo(cx - 3, cy + 3); g.stroke(); }
    g.restore(); slats(g, x, y, ww, hh, 1 - open);
  }

  // ---------- twelve apps: drawn on one 24-unit grid, one weight ----------
  const ico = ["M12 3v18M12 3c-1.4 1.5-1.6 4-1.6 6.6L3 14v2l7.4-2v4L8 20v1l4-1 4 1v-1l-2.4-2v-4L21 16v-2l-7.4-4.4C13.600 7 13.400 4.500 12 3", "M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5M7 12.500a1.800 1.800 0 1 0 0-3.600 1.800 1.800 0 0 0 0 3.600", "M7 3v18M4.500 3v5a2.500 2.500 0 0 0 5 0V3M17.500 21V3c-2.200 1.600-3.200 4.400-3.200 8h3.200", "M3 6.500l6-3 6 3 6-3v14l-6 3-6-3-6 3zM9 3.500v14M15 6.500v14", "M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4", "M3 6h18v12H3zM3 10h18M7 14.500h4", "M4 5h16v11H10l-5 4v-4H4z", "M3.500 8h4l2-3h5l2 3h4v11h-17zM12 16.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600", "M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM15 7v10", "M6 3.500h12v12H6zM6 10h12M9 15.500l-2.500 4.500M15 15.500l2.500 4.500", "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2v2.200M12 19.800V22M2 12h2.200M19.800 12H22M4.900 4.900l1.600 1.600M17.500 17.500l1.600 1.600M4.900 19.100l1.600-1.600M17.500 6.500l1.600-1.600", "M12 21.500s-7-6.300-7-12a7 7 0 0 1 14 0c0 5.700-7 12-7 12zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5"];
  const icon = (g, i, x, y, s, col, lw = 1.5) => { g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 24, s / 24); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = "round"; g.stroke(memo("ic" + i, () => new Path2D(ico[i]))); g.restore(); };
  const keep = [0, 2, 5, 8, 10, 12, 15, 17, 20, 24, 29, 34];
  const tiles = keep.map((_, k) => ({ x: 48 + (k % 6) * 307.2, y: k < 6 ? 57 : 717, w: 288, h: 306, bg: [C.slate, C.steel, C.navy, C.mauve, C.mid, C.powder, C.powder, C.navy, C.mid, C.slate, C.mauve, C.steel][k], fg: [C.ice, C.ice, C.powder, C.night, C.ice, C.night, C.night, C.amber, C.ice, C.powder, C.night, C.ice][k] }));

  function facade(g, t) {
    // camera backs out of the one window we will come back to
    const k = io(p(t, 0.12, 1.75)), z = Math.exp(lerp(Math.log(12.8), 0, k)), m = z > 1.001 ? (12.8 - z) / (12.8 - 1) : 1, cx = lerp(HC[0], 960, m), cy = lerp(HC[1], 540, m);
    g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-cx, -cy);
    g.fillStyle = C.night; g.fillRect(-200, -200, 2400, 1500);
    const part = back(p(t, T.text1 - 0.12, 0.62), 0.9) * 158, q12 = (i) => p(t, T.twelve - 0.02 + hash(i * 1.9) * 0.1, 0.55);
    wins.forEach((w) => {
      const on = w.i === HERO ? 1 : out5(p(t, litAt[w.i], 0.34)), dy = w.r < 2 ? -part : part, ki = keep.indexOf(w.i); let x = w.x, y = w.y + dy, ww = w.w, hh = w.h;
      if (t < T.twelve - 0.02) return pane(g, w, x, y, ww, hh, on);
      if (ki < 0) { const s = p(t, T.twelve - 0.02 + hash(w.i) * 0.16, 0.2); if (s >= 1) return; const c = 1 - in2(p(s, 0.45, 0.55)); g.save(); g.translate(x + ww / 2, y + hh / 2); g.scale(1, Math.max(0.001, c)); pane(g, w, -ww / 2, -hh / 2, ww, hh, 1 - out(p(s, 0, 0.5))); g.restore(); return; }
      const u = back(q12(ki), 1.1), d = tiles[ki]; x = lerp(x, d.x, u); y = lerp(y, d.y, u); ww = lerp(ww, d.w, u); hh = lerp(hh, d.h, u);
      const cl = p(t, T.close + ki * 0.045, 0.2), sh = 1 - in3(cl); if (sh <= 0.002) return; g.save(); g.translate(x + ww / 2, y + hh / 2); g.scale(lerp(1, sh, 0.0) , sh); g.translate(-x - ww / 2, -y - hh / 2);
      if (q12(ki) < 0.42) pane(g, w, x, y, ww, hh, 1); else { const r = 1 - out5(p(q12(ki), 0.42, 0.5)); frame(g, x, y, ww, hh); g.save(); g.beginPath(); g.rect(x, y, ww, hh); g.clip(); cover(g, duo[w.pic], x, y, ww, hh, w.fx, w.fx, w.z); g.fillStyle = d.bg; g.fillRect(x, y + hh * r, ww, hh); icon(g, ki, x + ww / 2, y + hh / 2 + hh * r, 128, d.fg); g.restore(); }
      g.restore();
    });
    g.restore();
    const S = 212; if (t > T.text1 && t < T.text2 + 0.7) type(g, "37 windows open.", 44, 612, S, { t, in: T.text1, out: T.text2 - 0.05, color: (i) => (i < 2 ? C.amber : C.ice) });
    if (t > T.text2) type(g, "Not one with a view.", 44, 604, 188, { t, in: T.text2 + 0.1, out: T.twelve - 0.08 });
    if (t > T.twelve) type(g, "12 apps.", 44, 618, 230, { t, in: T.twelve + 0.1, out: T.close + 0.42, color: (i) => (i < 2 ? C.amber : C.ice) });
  }

  // =====================================================================
  // 0 plan. → the zero is a window → it becomes the o of cirro
  // =====================================================================
  const polar = (ch, k) => memo("pol" + ch + k, () => { const g = GLYPHS[ch], r = g.c.map((c) => c.map((q) => [q[0], q[1]])), a = r.map((c) => Math.max(...c.map((q) => q[0])) - Math.min(...c.map((q) => q[0]))), ring = r[k ? (a[0] < a[1] ? 0 : 1) : a[0] > a[1] ? 0 : 1], xs = ring.map((q) => q[0]), ys = ring.map((q) => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, n = 96, o = []; for (let i = 0; i < n; i++) { const A = (i / n) * TAU, dx = Math.cos(A), dy = Math.sin(A); let best = 0; ring.forEach((p1, j) => { const p2 = ring[(j + 1) % ring.length], ex = p2[0] - p1[0], ey = p2[1] - p1[1], dt = dx * ey - dy * ex; if (Math.abs(dt) < 1e-9) return; const u = ((p1[0] - cx) * ey - (p1[1] - cy) * ex) / dt, v = ((p1[0] - cx) * dy - (p1[1] - cy) * dx) / dt; if (u > best && v >= -0.001 && v <= 1.001) best = u; }); o.push([dx * best, dy * best]); } return { o, cx, cy, w: g.w }; });
  const loop = (g, a, b, k, s, x, y) => { a.o.forEach((q, i) => { const X = x + lerp(q[0], b.o[i][0], k) * s, Y = y + lerp(q[1], b.o[i][1], k) * s; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
  const Z0 = 470, ZO = 640, WX = 96, WY = 640, cirrW = () => memo("cw", () => tw("cirr", ZO)), OX = () => WX + cirrW() - 0.045 * ZO * 0 + polar("o", 0).cx * ZO, OY = () => WY + polar("o", 0).cy * ZO;
  const F1 = { v: 0.075 }; // framing of the dome photo: 1920 px wide, top edge at v
  const domeBg = (g) => { const s = 1920; g.drawImage(img.thumb_d1, 0, -F1.v * s, s, s); };
  const DZ = 12.4;
  function zero(g, t) {
    const m = io(p(t, T.word, 0.62)), z0x = 60 + polar("0", 0).cx * Z0, z0y = 700 + polar("0", 0).cy * Z0, x = lerp(z0x, OX(), back(m, 0.6)), y = lerp(z0y, OY(), m), s = lerp(Z0, ZO, m), dv = io5(p(t, T.dive, 0.72)), z = Math.exp(dv * Math.log(DZ)), rz = 1 + 0.75 * in2(dv);
    const mm = out(dv), cx = lerp(x, 960, mm), cy = lerp(y, 540, mm); // the photo inside is already framed for the next shot
    g.fillStyle = C.night; g.fillRect(0, 0, W, H);
    if (t < T.lit + 0.6) type(g, "plan.", 60 + (polar("0", 0).w + 0.12) * Z0, 700, Z0, { t, in: T.zero + 0.1, out: T.lit + 0.02, st: 0.03 });
    const born = back(p(t, T.zero, 0.5), 1), open = spring(t, T.lit, 2.1, 0.46);
    g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-x, -y); if (born < 1) { g.beginPath(); g.rect(0, 700 - Z0, 900, Z0 + 14); g.clip(); g.translate(0, (1 - born) * Z0 * 1.1); }
    // letters are revealed from behind the o as it travels
    if (m > 0) { const a = adv("cirr", ZO, 700, -0.045), lk = back(p(t, T.word + 0.14, 0.6), 0.8); g.save(); g.beginPath(); g.rect(-400, WY - ZO, (m < 1 ? x - s * 0.27 : 1e4) + 400, ZO * 1.3); g.clip(); g.font = FONT(ZO, 700); g.fillStyle = C.ice; "cirr".split("").forEach((c, i) => { const k = back(p(t, T.word + 0.16 + (3 - i) * 0.05, 0.55), 0.8); if (k > 0) g.fillText(c, WX + a[i] + (1 - k) * (x - WX - a[i]) , WY); }); g.restore(); }
    // view inside the counter
    const inner = [polar("0", 1), polar("o", 1)], outer = [polar("0", 0), polar("o", 0)], fw = 1920 / DZ;
    g.save(); g.translate(x, y); g.scale(rz, rz); g.translate(-x, -y); g.beginPath(); loop(g, inner[0], inner[1], m, s, x, y); g.fillStyle = C.deep; g.fill();
    if (open > 0) { g.save(); g.clip(); g.translate(x, y); g.beginPath(); g.rect(-400 * open, -400, 800 * open, 800); g.clip(); const pan = (1 - dv) * Math.sin((t - T.lit) * 0.9) * 5; const need = Math.min(1, (s * 0.4 * z * rz * 1.12) / 1920), q = Math.max((z / DZ) * lerp(1.4, 1, dv), need) * (1 + 0.09 * (1 - dv)) / z / rz; g.scale(q, q); g.translate(-960 + pan * 6, -540 + (1 - in3(dv)) * -262); domeBg(g); g.restore(); }
    g.beginPath(); loop(g, outer[0], outer[1], m, s, x, y); loop(g, inner[0], inner[1], m, s, x, y); g.fillStyle = t < T.lit ? C.amber : C.ice; if (t >= T.lit && t < T.lit + 0.3) g.fillStyle = C.amber; g.fill("evenodd"); g.restore();
    g.restore();
    if (t > T.word && dv < 0.5) type(g, "Trips that plan themselves.", WX + 14, 800, 78, { t, w: 500, tr: -0.03, in: T.word + 0.62, out: T.dive - 0.12, st: 0.012, color: C.powder });
  }

  // =====================================================================
  // Describe the vibe. — the words gather their own collage
  // =====================================================================
  const PR = "5 days in Lisbon. Food, sun, no museums.", CPS = 27, BAR = { x: 100, y: 610, w: 1240, h: 124 }, SB = [BAR.x + BAR.w - 62, BAR.y + 62];
  const kt = (n) => T.type + n / CPS;
  const place = (g, im, x, y, w, r = 0, s = 1) => { const h = (w * im.height) / im.width; g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); };
  function vibe(g, t) {
    const u = t - T.vibe, drift = u * 5; g.save(); domeBg(g);
    // sun, behind the dome
    const sk = spring(t, kt(26), 1.7, 0.5); if (sk > 0) { g.fillStyle = C.amber; g.beginPath(); g.arc(1335, 700 - sk * 320 - drift, 262, 0, 7); g.fill(); }
    const lz = 236; type(g, "Describe", 92, 318, lz, { t, in: T.vibe + 0.05, color: C.navy }); type(g, "the vibe.", 92, 536, lz, { t, in: T.vibe + 0.18, color: C.navy });
    // dome in front of type and sun, with its own parallax
    const dz = 1 + 0.012 * u; g.save(); g.translate(1290, 1000); g.scale(dz, dz); g.translate(-1290, -1000); g.drawImage(cut.dome, 0.36 * 1920, (0.15 - F1.v) * 1920, 0.51 * 1920, 0.51 * 1920); g.restore(); { const s = 1920, y0 = (0.6 - F1.v) * s; g.save(); g.beginPath(); g.moveTo(0, 1080); g.lineTo(0, 850); g.lineTo(360, 960); g.lineTo(440, 1040); g.lineTo(0, 1200); g.clip(); domeBg(g); g.restore(); }
    // Lisbon, food
    const b = spring(t, kt(16), 1.9, 0.5); if (b > 0) { const w = 760; place(g, cut.belem, 1640, 1080 + 640 * (1 - b) - 170 - drift, w); }
    [["lemon", 1130, 868, 210, 0.35, 24], ["pastel1", 800, 905, 262, 0.1, 21.5], ["pastel2", 1290, 1030, 330, 0.22, 23], ["pastel0", 380, 990, 520, -0.16, 20]].forEach(([n, x, y, w, r, c]) => { const k = spring(t, kt(c), 2.1, 0.46); if (k > 0) place(g, cut[n], x, y + (1 - k) * 620 - drift * 1.6, w, r + (1 - k) * 1.6); });
    // the field
    const bk = back(p(t, T.vibe + 0.42, 0.5), 1); if (bk > 0) {
      g.fillStyle = C.ice; g.fillRect(BAR.x, BAR.y, BAR.w * bk, BAR.h); const n = Math.floor(clamp((t - T.type) * CPS, 0, PR.length)); g.save(); g.beginPath(); g.rect(BAR.x, BAR.y, BAR.w * bk - 130, BAR.h); g.clip(); g.font = FONT(50, 500); g.fillStyle = C.navy; const s = PR.slice(0, n); g.fillText(s, BAR.x + 38, BAR.y + 79); const cw = g.measureText(s).width; if (n < PR.length || (t * 2.4) % 1 < 0.55) { g.fillStyle = C.amber; g.fillRect(BAR.x + 44 + cw, BAR.y + 32, 6, 60); }
      const xk = io(p(t, kt(40) + 0.02, 0.24)); if (xk > 0) { const a = g.measureText("5 days in Lisbon. Food, sun, no ").width, e = g.measureText("5 days in Lisbon. Food, sun, no museums").width; g.fillStyle = C.navy; g.fillRect(BAR.x + 34 + a, BAR.y + 60, (e - a + 8) * xk, 6); } g.restore();
      const pr = t > T.send ? 1 - 0.16 * Math.exp(-(t - T.send) * 12) : 1, sk2 = back(p(t, T.vibe + 0.7, 0.35)); if (sk2 > 0) { g.save(); g.translate(...SB); g.scale(sk2 * pr, sk2 * pr); g.fillStyle = C.amber; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); g.strokeStyle = C.navy; g.lineWidth = 6; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(-15, 0); g.lineTo(16, 0); g.moveTo(3, -14); g.lineTo(17, 0); g.lineTo(3, 14); g.stroke(); g.restore(); }
    }
    g.restore();
  }

  // =====================================================================
  // It finds the spots. — one unbroken push through eleven photographs
  // =====================================================================
  // a: opening inside the photo (uv box) · sh: its shape · d: day · n: caption · f: resting frame centre/width (uv)
  const L = [
    { id: "img05", a: [0.335, 0.183, 0.685, 0.54], sh: "doors", d: 1, n: "Alfama", f: [0.5, 0.44, 0.95] },
    { id: "img01", a: [0.605, 0.462, 0.76, 0.53], sh: "rect", d: 1, n: "Tram 28", f: [0.56, 0.52, 0.95] },
    { id: "img12", a: [0.552, 0.475, 0.632, 0.63], sh: "rect", d: 1, n: "Rossio, at dusk", f: [0.55, 0.5, 0.96] },
    { id: "img06", a: [0.44, 0.405, 0.587, 0.545], sh: "glass", d: 1, n: "Time Out Market", f: [0.5, 0.5, 0.95] },
    { id: "img09", a: [0.59, 0.02, 0.8, 0.565], sh: "belem", d: 2, n: "Belém", f: [0.54, 0.42, 0.92] },
    { id: "img04", a: [0.655, 0.23, 0.868, 0.382], sh: "rock", d: 2, n: "Praia da Ursa", f: [0.55, 0.4, 0.95] },
    { id: "thumb_d2", a: [0.6, 0.46, 0.76, 0.86], sh: "arch", d: 2, n: "Cascais", f: [0.52, 0.52, 0.95] },
    { id: "img11", a: [0.703, 0.45, 0.972, 0.795], sh: "lemon", d: 2, n: "Sardines, 19:30", f: [0.55, 0.52, 0.95] },
    { id: "img08", a: [0.462, 0.095, 0.587, 0.535], sh: "tower", d: 3, n: "Sintra", f: [0.56, 0.42, 0.94] },
    { id: "img07", a: [0.352, 0.063, 0.64, 0.43], sh: "arc", d: 3, n: "LX Factory", f: [0.5, 0.4, 0.95] },
    { id: "img02", a: null, d: 3, n: "One for the road", f: [0.5, 0.46, 0.95] },
  ];
  const VH = 900; // visible height above the caption strip
  const layout = () => memo("lay", () => { // child→parent maps in pixel space
    L.forEach((q) => { const im = img[q.id]; q.w = im.width; q.h = im.height; });
    L.forEach((q, i) => { const fw = q.f[2] * q.w, fh = (fw * VH) / W; q.F = [q.f[0] * q.w, clamp(q.f[1] * q.h, fh / 2, q.h - fh / 2), fw]; q.F[0] = clamp(q.F[0], fw / 2 + q.w * 0.012, q.w - fw / 2 - q.w * 0.012); });
    L.forEach((q, i) => { if (!q.a) return; const c = L[i + 1], ax = q.a[0] * q.w, ay = q.a[1] * q.h, aw = (q.a[2] - q.a[0]) * q.w, ah = (q.a[3] - q.a[1]) * q.h; const k = Math.max(aw / c.w, ah / c.h) * 1.02; let ox = ax + aw / 2 - c.F[0] * k, oy = ay + ah / 2 - c.F[1] * k; ox = clamp(ox, ax + aw - c.w * k, ax); oy = clamp(oy, ay + ah - c.h * k, ay); q.child = { k, ox, oy }; });
    return 1;
  });
  const N = L.length - 1, sAt = (t) => { const u = clamp((t - T.zoom) / B, 0, N), i = Math.min(N - 1, Math.floor(u)), f = u - i; return u >= N ? N : i + lerp(f, io(f), 0.72); };
  const sm = () => { let c; return () => c || (c = Object.assign(document.createElement("canvas"), { width: W, height: H })); }; const off = [sm(), sm()];
  function clipShape(g, q) { const [a, b, c, d] = q.a, x = a * q.w, y = b * q.h, w = (c - a) * q.w, h = (d - b) * q.h; g.beginPath();
    if (q.sh === "glass") { g.moveTo(x + w * 0.1, y + h * 0.02); g.bezierCurveTo(x - w * 0.1, y + h * 0.5, x + w * 0.1, y + h * 0.95, x + w * 0.5, y + h); g.bezierCurveTo(x + w * 0.9, y + h * 0.95, x + w * 1.1, y + h * 0.5, x + w * 0.9, y + h * 0.02); g.closePath(); }
    else if (q.sh === "rock") [[0.59, 0.07], [0.72, 0.03], [0.8, 0.0], [0.835, 0.08], [0.862, 0.21], [0.85, 0.36], [0.862, 0.52], [0.93, 0.74], [1.0, 0.92], [0.94, 0.955], [0.74, 0.97], [0.5, 0.955], [0.24, 0.965], [0.0, 0.88], [0.055, 0.68], [0.075, 0.47], [0.16, 0.34], [0.27, 0.24], [0.4, 0.13]].forEach((v, i) => (i ? g.lineTo : g.moveTo).call(g, x + v[0] * w, y + v[1] * h));
    else if (q.sh === "arch") arch(g, x, y, w, h);
    else if (q.sh === "arc") { g.moveTo(x, y + h); g.lineTo(x, y + h * 0.17); g.quadraticCurveTo(x + w / 2, y - h * 0.16, x + w, y + h * 0.17); g.lineTo(x + w, y + h); g.closePath(); }
    else g.rect(x, y, w, h); }
  function maskImg(g, q) { const M = { lemon: ["lemon", 0.69, 0.43, 0.985, 0.81], tower: ["penatower", 0.455, 0.09, 0.592, 0.54], belem: ["belem", 0.345, 0.01, 0.81, 0.567] }[q.sh]; g.drawImage(cut[M[0]], M[1] * q.w, M[2] * q.h, (M[3] - M[1]) * q.w, (M[4] - M[2]) * q.h); }
  function levels(g, i, f, depth) { // draws photo i in its own pixel space, then whatever is opening inside it
    const q = L[i]; g.drawImage(img[q.id], 0, 0, q.w, q.h); if (!q.child || depth > 1) return; const open = clamp(depth === 0 ? (f - 0.03) / 0.3 : 0); if (open <= 0) return;
    const [a, b, c, d] = q.a, x = a * q.w, y = b * q.h, w = (c - a) * q.w, h = (d - b) * q.h, e = out5(open), inside = (G) => { G.save(); G.translate(q.child.ox, q.child.oy); G.scale(q.child.k, q.child.k); levels(G, i + 1, 0, depth + 1); G.restore(); };
    if (["lemon", "tower", "belem"].includes(q.sh)) { const O = off[0](), og = O.getContext("2d"), m = g.getTransform(); og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = "source-over"; og.clearRect(0, 0, W, H); og.setTransform(m); og.save(); og.beginPath(); og.rect(x - w, y + h * (1 - e) - 4, w * 3, h * e + 40); og.clip(); if (q.sh === "belem") { og.beginPath(); og.rect(x, y - 20, w, h + 40); og.clip(); } inside(og); og.restore(); og.globalCompositeOperation = "destination-in"; maskImg(og, q); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(O, 0, 0); g.restore(); return; }
    g.save(); clipShape(g, q); g.clip();
    if (q.sh === "doors") { g.fillStyle = C.deep; g.fillRect(x, y, w, h); inside(g); const im = img[q.id], sx = Math.max(0.03, Math.cos(e * 1.5)); [0, 1].forEach((s) => { g.save(); g.translate(s ? x + w : x, 0); g.transform(sx, (s ? -1 : 1) * 0.16 * (1 - sx), 0, 1, 0, 0); g.drawImage(im, x + (s * w) / 2, y, w / 2, h, s ? -w / 2 : 0, y, w / 2, h); g.restore(); }); }
    else { g.beginPath(); g.rect(x - 4, y + h * (1 - e), w + 8, h * e + 8); g.clip(); inside(g); }
    g.restore();
    if (q.sh === "arch") { g.strokeStyle = C.ice; g.lineWidth = 7 * e; arch(g, x - 3, y - 3, w + 6, h + 3); g.stroke(); }
  }
  function zoom(g, t) { // the caption strip covers what lies below VH
    layout(); const s = sAt(t), i = Math.min(N - 1, Math.floor(s)), f = s - i, q = L[i], A = q.F, c = q.child, n = L[i + 1], Bf = [c.ox + n.F[0] * c.k, c.oy + n.F[1] * c.k, n.F[2] * c.k];
    const w = Math.exp(lerp(Math.log(A[2]), Math.log(Bf[2]), f)), m = (A[2] - w) / (A[2] - Bf[2]), x = lerp(A[0], Bf[0], m), y = lerp(A[1], Bf[1], m), z = W / w, last = t > T.zoom + N * B ? 1 + 0.05 * (t - T.zoom - N * B) : 1;
    g.save(); g.translate(W / 2, VH / 2); g.scale(z * last, z * last); g.rotate(Math.sin(f * Math.PI) * 0.02 * (i % 2 ? 1 : -1)); g.translate(-x, -y); levels(g, i, f, 0); g.restore();
  }
  const dayT = [T.zoom + 1.0, T.zoom + 4 * B - 0.1, T.zoom + 8 * B - 0.1];
  function strip(g, t) { // the caption strip is a sill; later it rises and becomes the wall
    const k = back(p(t, T.zoom - 0.12, 0.42), 0.7), up = io5(p(t, T.tap - 0.12, 0.5)), y = lerp(H + 4 - (H - VH) * k, 0, up); g.fillStyle = C.night; g.fillRect(0, y, W, H); if (up > 0.02) return;
    g.save(); g.beginPath(); g.rect(0, VH, W, 200); g.clip(); const Y = VH + 129; type(g, "It finds the spots.", 48, Y, 132, { t, in: T.zoom, out: dayT[0] - 0.16, st: 0.01 });
    dayT.forEach((a, i) => { if (t > a - 0.1) type(g, `Day ${i + 1}`, 48, Y, 132, { t, in: a, out: i < 2 ? dayT[i + 1] - 0.16 : T.tap - 0.36, st: 0.012, d: 0.34, color: (j) => (j > 3 ? C.amber : C.ice) }); });
    L.forEach((q, i) => { const a = T.zoom + i * B + (i ? -0.04 : 0.05), b = i < N ? T.zoom + (i + 1) * B - 0.23 : T.tap - 0.36; if (t > a && t < b + 0.4) small(g, q.n, W - 48, Y - 8, 58, C.powder, { t, in: a, out: b, align: "r", d: 0.24, st: 0.002 }); }); g.restore(); }

  // =====================================================================
  // One tap.
  // =====================================================================
  const AR = [["thumb_d1", "Day 1", ["09:30  Alfama", "13:00  Time Out Market", "21:00  Fado"], 0.72, 0.42, 1.12], ["thumb_d2", "Day 2", ["10:00  Belém", "12:30  Praia da Ursa", "19:30  Sardines"], 0.5, 0.45, 1], ["thumb_d3", "Day 3", ["09:00  Sintra", "14:00  LX Factory", "17:00  Pastéis"], 0.78, 0.3, 1.25]];
  const BT = [214, 742, 118];
  function tap(g, t) {
    const T0 = T.tap - 0.16;
    const o = in3(p(t, T.less - 0.26, 0.3)); g.save(); g.translate(0, -o * 1200);
    type(g, "One tap.", 48, 296, 204, { t, in: T0 + 0.18, st: 0.022 }); small(g, "5 days for two", 54, 392, 54, C.powder, { t, in: T0 + 0.5 });
    const n = Math.round(1284 * out5(p(t, T0 + 0.45, 0.8))), ns = "€" + (n > 999 ? "1 " + String(n - 1000).padStart(3, "0") : n); if (t > T0 + 0.45) type(g, ns, 390, 726, 128, { color: C.ice }); small(g, "€312 saved", 396, 802, 50, C.powder, { t, in: T0 + 0.72 });
    const booked = t > T.click, bk = spring(t, T0 + 0.35, 2.2, 0.5), pr = booked ? 1 - 0.14 * Math.exp(-(t - T.click) * 10) * Math.cos((t - T.click) * 22) : 1 - 0.0; if (bk > 0) { if (booked) [0, 0.12].forEach((d) => { const r = p(t, T.click + d, 0.8); if (r > 0 && r < 1) { g.strokeStyle = C.amber; g.lineWidth = 10 * (1 - r); g.beginPath(); g.arc(BT[0], BT[1], BT[2] * (1 + out(r) * 0.36), 0, 7); g.stroke(); } }); g.save(); g.translate(BT[0], BT[1]); g.scale(bk * pr, bk * pr); g.fillStyle = C.amber; g.beginPath(); g.arc(0, 0, BT[2], 0, 7); g.fill(); g.restore(); g.save(); g.beginPath(); g.arc(BT[0], BT[1], BT[2], 0, 7); g.clip(); if (bk > 0.6) { type(g, "Book", BT[0], BT[1] + 23, 70, { t, align: "c", color: C.navy, in: T0 + 0.5, out: T.click + 0.02, d: 0.3 }); if (booked) { const c = io(p(t, T.click + 0.14, 0.28)); g.strokeStyle = C.navy; g.lineWidth = 15; g.lineCap = g.lineJoin = "round"; g.setLineDash([170 * c, 400]); g.beginPath(); g.moveTo(BT[0] - 46, BT[1] + 4); g.lineTo(BT[0] - 12, BT[1] + 38); g.lineTo(BT[0] + 50, BT[1] - 34); if (c > 0) g.stroke(); g.setLineDash([]); } } g.restore(); }
    // cursor
    const ck = out5(p(t, T.click - 0.62, 0.5)), cd = Math.exp(-Math.pow((t - T.click) / 0.06, 2)); if (ck > 0) { g.save(); g.translate(lerp(900, BT[0] + 38, ck), lerp(1180, BT[1] + 46, ck)); g.scale(2.5 - cd * 0.4, 2.5 - cd * 0.4); g.fillStyle = C.ice; g.strokeStyle = C.night; g.lineWidth = 2.4; g.lineJoin = "round"; g.beginPath(); [[0, 0], [0, 27], [6.5, 21], [11, 31], [15.5, 29], [11, 19.500], [20, 19]].forEach((v, i) => (i ? g.lineTo : g.moveTo).apply(g, v)); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    AR.forEach(([id, d, li, fx, fy, z], i) => {
      const w = 296, h = 540, x = 872 + i * 344, y = 92, k = back(p(t, T0 + 0.24 + i * 0.09, 0.6), 0.8); if (k <= 0) return; const lit = booked ? out5(p(t, T.click + 0.1 + i * 0.11, 0.5)) : 0;
      g.save(); g.beginPath(); g.rect(x - 20, y - 20, w + 40, h + 26); g.clip(); g.translate(0, (1 - k) * (h + 40)); g.save(); arch(g, x, y, w, h); g.clip(); cover(g, duo[id], x, y, w, h, fx, fy, z * 1.06); if (lit > 0) { g.beginPath(); g.rect(x, y + h * (1 - lit), w, h); g.clip(); cover(g, img[id], x, y, w, h, fx, fy, z * lerp(1.06, 1, lit)); } g.restore(); g.restore();
      g.fillStyle = C.steel; g.fillRect(x - 14, y + h + 4, (w + 28) * k, 7);
      type(g, d, x, y + h + 98, 74, { t, in: T0 + 0.44 + i * 0.09, color: C.ice, d: 0.4 }); if (booked) { const q = back(p(t, T.click + 0.2 + i * 0.11, 0.3)); g.fillStyle = C.amber; g.beginPath(); g.arc(x + w - 24, y + h + 74, 22 * Math.max(0, q), 0, 7); g.fill(); if (q > 0.6) { g.strokeStyle = C.navy; g.lineWidth = 5; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(x + w - 33, y + h + 75); g.lineTo(x + w - 26, y + h + 82); g.lineTo(x + w - 14, y + h + 67); g.stroke(); } }
      li.forEach((s, j) => { small(g, s.slice(0, 5), x, y + h + 164 + j * 54, 29, C.steel, { t, in: T0 + 0.6 + i * 0.09 + j * 0.05, w: 600 }); small(g, s.slice(7), x + 88, y + h + 164 + j * 54, 29, C.powder, { t, in: T0 + 0.62 + i * 0.09 + j * 0.05 }); });
    });
    g.restore();
  }

  // =====================================================================
  // Less planning. | tram | More going. → back out of the window
  // =====================================================================
  const TS = 2.24, trW = () => cut.tram.width * TS, trX = (t) => lerp(W + 60, -trW() - 200, p(t, T.tram, 0.78));
  const view = (g, im) => { const s = 1920 / 1024; g.drawImage(im, 0, 540 - 0.6 * 1536 * s, 1920, 1536 * s); };
  function wipe(g, t) {
    const x = trX(t), mid = clamp(x + trW() * 0.45, 0, W), sh = t > T.tram && t < T.tram + 0.8 ? Math.sin(t * 95) * 5 : 0; g.save(); g.translate(0, sh);
    if (mid > 0) { g.save(); g.beginPath(); g.rect(0, -10, mid, H + 20); g.clip(); g.fillStyle = C.night; g.fillRect(0, -10, W, H + 20); type(g, "Less", 48, 500, 380, { t, in: T.less, st: 0.03 }); type(g, "planning.", 48, 850, 380, { t, in: T.less + 0.1, st: 0.022, color: C.steel }); g.restore(); }
    if (mid < W) { g.save(); g.beginPath(); g.rect(mid, -10, W, H + 20); g.clip(); const z = 1 + 0.03 * (T.pull - Math.min(t, T.pull)); g.translate(960, 540); g.scale(z, z); g.translate(-960, -540); view(g, img.img03); g.restore(); }
    if (x < W && x + trW() > -10) g.drawImage(cut.tram, x, H - cut.tram.height * TS + 14, trW(), cut.tram.height * TS);
    g.restore();
    if (t > T.tram + 0.6) moreGoing(g, t);
  }
  const moreGoing = (g, t) => type(g, "More going.", 960, 330, 330, { t, align: "c", in: T.tram + 0.66, out: T.pull - 0.05, st: 0.02 });

  function home(g, t) {
    // the first shot, run backwards, in colour
    const k = io5(p(t, T.pull, 1.35)), Zf = 2.72, z = Math.exp(lerp(Math.log(12.8), Math.log(Zf), k)), m = (12.8 - z) / (12.8 - Zf), fx = hero.x + 75 - 505 / Zf, fy = hero.y + 112, cx = lerp(HC[0], fx, m), cy = lerp(HC[1], fy, m), dr = 1 + 0.012 * smooth(p(t, T.pull + 1.2, 3));
    g.save(); g.translate(960, 540); g.scale(z * dr, z * dr); g.translate(-cx, -cy); g.fillStyle = C.night; g.fillRect(-600, -600, 3400, 2400);
    wins.forEach((w) => { if (w.i === HERO) return; frame(g, w.x, w.y, w.w, w.h); slats(g, w.x, w.y, w.w, w.h, 1); });
    // open shutters either side, then the view itself
    const sh = back(p(t, T.pull + 0.55, 0.6), 1.1); if (sh > 0) [-1, 1].forEach((s) => { const w = 62 * sh, x = s < 0 ? hero.x - 6 - w : hero.x + 156; g.fillStyle = C.mid; g.beginPath(); g.moveTo(s < 0 ? x + w : x, hero.y - 2); g.lineTo(s < 0 ? x : x + w, hero.y + 7); g.lineTo(s < 0 ? x : x + w, hero.y + RH - 7); g.lineTo(s < 0 ? x + w : x, hero.y + RH + 2); g.fill(); g.fillStyle = C.slate; for (let q = 16; q < RH - 10; q += 13) g.fillRect(x + 7 * sh, hero.y + q, w - 14 * sh, 4.500); });
    g.fillStyle = C.powder; g.fillRect(hero.x - 7, hero.y - 7, 164, RH + 14); g.save(); g.beginPath(); g.rect(hero.x, hero.y, 150, RH); g.clip(); const par = (1 - k) * 0; cover(g, img.img03, hero.x, hero.y, 150, RH, 0.5, 0.5, 1 + 0.02 * smooth(p(t, T.pull + 0.8, 3.4))); g.restore(); g.fillStyle = C.ice; g.fillRect(hero.x - 13, hero.y + RH + 6, 176, 8); g.restore();
    if (t < T.pull + 0.5) moreGoing(g, t);
    if (t > T.one) { type(g, "1 window", 92, 500, 214, { t, in: T.one, out: T.logo - 0.12, st: 0.02, color: (i) => (i < 1 ? C.amber : C.ice) }); type(g, "open.", 92, 706, 214, { t, in: T.one + 0.12, out: T.logo - 0.06, st: 0.02 }); }
    if (t > T.logo) { type(g, "cirro", 78, 640, 452, { t, in: T.logo + 0.16, st: 0.05, d: 0.6 }); small(g, "Trips that plan themselves.", 98, 738, 57, C.powder, { t, in: T.logo + 0.62 }); small(g, "cirro.travel", 98, 818, 57, C.amber, { t, in: T.logo + 0.78, w: 600 }); }
  }

  function scene(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.textBaseline = "alphabetic"; g.fillStyle = C.night; g.fillRect(0, 0, W, H);
    if (t < T.zero) facade(g, t);
    else if (t < T.dive + 0.72) zero(g, t);
    else if (t < T.zoom) { vibe(g, t); const k = io5(p(t, T.send + 0.14, T.zoom - T.send - 0.14)); if (k > 0) { // dive through the button
        const r = 44 * Math.exp(k * Math.log(30)), x = lerp(SB[0], 960, k), y = lerp(SB[1], 450, k); layout(); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = C.amber; g.fill(); g.beginPath(); g.arc(x, y, r * lerp(0.2, 1, out(p(k, 0, 0.5))), 0, 7); g.clip(); const z = Math.min(1, Math.max(r / 1000, 0.1)); g.translate(x, y); g.scale(z, z); g.translate(-960, -450); zoom(g, T.zoom); g.restore(); } }
    else if (t < T.tap + 0.4) { zoom(g, t); strip(g, t); if (t > T.tap) tap(g, t); }
    else if (t < T.less) tap(g, t);
    else if (t < T.pull) { wipe(g, t); if (t < T.less + 0.06) tap(g, t); }
    else home(g, t);
  }

  // ---------- shutter + fine grain ----------
  let acc, og, grain;
  const mkGrain = () => { grain = [0, 1, 2, 3].map((k) => { const c = document.createElement("canvas"); c.width = 960; c.height = 540; const g = c.getContext("2d"), d = g.createImageData(960, 540); for (let i = 0; i < 960 * 540; i++) { const v = hash(i * 1.37 + k * 97.3); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v > 0.5 ? 255 : 0; d.data[i * 4 + 3] = Math.abs(v - 0.5) * 11; } g.putImageData(d, 0, 0); return c; }); };
  window.FILM = {
    duration: T.END,
    async load(base) {
      const get = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); return c; }, root = base.replace(/images\/$/, "");
      const ids = [..."01 02 03 04 05 06 07 08 09 10 11 12".split(" ").map((n) => "img" + n), "thumb_d1", "thumb_d2", "thumb_d3"];
      await Promise.all([...ids.map(async (n) => (img[n] = await get(`${root}images/${n}.webp`))), ...ids.map(async (n) => (duo[n] = await get(`${root}duo/${n}.webp`))), ...["tram", "belem", "dome", "lemon", "pastel0", "pastel1", "pastel2", "penatower"].map(async (n) => (cut[n] = await get(`${root}cut/${n}.webp`)))]); mkGrain();
    },
    draw(g, t, samples) {
      t = clamp(t, 0, T.END - 1e-4); g.imageSmoothingQuality = "high";
      if (samples <= 1) scene(g, t);
      else { if (!acc) { acc = document.createElement("canvas"); acc.width = W; acc.height = H; og = acc.getContext("2d", { alpha: false }); og.imageSmoothingQuality = "high"; } g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < samples; i++) { scene(og, clamp(t + ((i / samples - 0.5) * 0.6) / 60, 0, T.END - 1e-4)); g.globalAlpha = 1 / (i + 1); g.drawImage(acc, 0, 0); } g.globalAlpha = 1; }
      g.setTransform(1, 0, 0, 1, 0, 0); const k = Math.floor(t * 15); g.imageSmoothingEnabled = true; g.drawImage(grain[k % 4], 0, 0, W, H); g.imageSmoothingEnabled = true;
    },
    marks: { ...T, lit37: litAt.slice().sort((a, b) => a - b), closes: keep.map((_, i) => T.close + i * 0.045 + 0.18), keys: [16, 20, 21.5, 23, 24, 26].map(kt), typed: [T.type, CPS, PR.length], beats: L.map((_, i) => T.zoom + i * B) },
  };
})();
