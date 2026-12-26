/* Cirro v5 — "One line". The same line runs, unbroken, from the first frame to the last. */
(function () {
  const { W, H, B, C, clamp, lerp, p, io, io5, out, out5, in2, in3, back, smooth, spring, ring, hash, disc, box, poly, fill, word, tw, type, stroke, rope, at, toPath, cut, arc, memo } = E;
  const { night, n1, n2, blue, sky, ice, frost } = C;
  const TAU = Math.PI * 2;
  let img = {};

  // dotless i — the dot of the logo is a cloud
  { const g = GLYPHS["i"], low = g.c.reduce((a, b) => (Math.max(...a.map((q) => q[1])) > Math.max(...b.map((q) => q[1])) ? a : b)); GLYPHS["ı"] = { w: g.w, c: [low] }; }

  // ---------- beat sheet (128 BPM) ----------
  const T2 = 4.5 * B, T3 = 7.5 * B, T4 = 10 * B, DROP = 12 * B, T5 = 16.5 * B, T6 = 22 * B, T7 = 30 * B, T8 = 37.5 * B, T9 = 41.5 * B, T10 = 48 * B, END = 54 * B;
  const DX = 2360, EX = 5000, EY = -300, HY = EY + 1240;

  // paper letters hinge up out of the line; t0 per letter
  const pop = (t, t0, f = 3.2, z = 0.34) => { const s = spring(t, t0, f, z); return { sy: s, sx: 1 + (1 - Math.min(1.25, s)) * 0.12 * (t > t0 ? 1 : 0), hide: t < t0 }; };

  // =====================================================================================
  // 01 · 37 tabs open.
  // =====================================================================================
  const rows = [{ n: 10, x: -34, y: 640 }, { n: 9, x: 58, y: 760 }, { n: 9, x: -20, y: 880 }, { n: 9, x: 84, y: 1000 }];
  const tabProfile = [[0, 0], [12, -3], [17, -15], [21, -86], [27, -99], [40, -106], [154, -104], [166, -98], [171, -85], [176, -16], [179, -4], [192, 0]];
  const tabPath = toPath([tabProfile.concat([[192, 6], [0, 6]])]);
  const tabCols = [ice, sky, frost, blue, sky, ice, blue, frost];
  const names = ["flights", "hotels", "tram 28", "tapas?", "sintra", "weather", "maps", "visa??", "trains", "bars", "fado", "beach", "pastéis", "car hire", "reddit", "sim card", "budget", "hotels 2", "flights 3", "packing"];
  const ics = ["plane", "bed", "tramfront", "sardine", "museum", "sun", "map", "card", "tramfront", "chat", "ticket", "brolly", "cam", "card", "chat", "card", "cal", "bed", "plane", "ticket"];
  const tabs = []; rows.forEach((r, ri) => { for (let i = 0; i < r.n; i++) tabs.push({ r: ri, i, x: r.x + i * 200 + (hash(ri * 9 + i) - 0.5) * 8, k: tabs.length }); });
  const tabT = (k) => 0.05 + 1.5 * Math.pow(k / 36, 0.6);
  const lineUp = (t) => (t < T2 + 0.3 ? lerp(640, 70, io(p(t, T2, 0.3))) : lerp(70, 236, spring(t, T2 + 0.3, 2.4, 0.3)));

  function s1(g, t) {
    // headline, wiped by the line as it rushes upwards
    const topY = lineUp(t);
    if (t < T2 + 0.3) {
      const n = Math.min(37, tabs.filter((q) => t >= tabT(q.k)).length);
      g.save(); g.beginPath(); g.rect(-400, -600, 2800, topY + 600); g.clip();
      const last = tabT(Math.max(0, n - 1)), kick = 1 + 0.07 * Math.exp(-(t - last) * 16);
      const s = String(n), w = tw(s, 470);
      at(g, 110, 452, 0, 1, () => word(g, s, 0, 0, 470, ice, { fx: () => ({ sy: kick, sx: 2 - kick }) }));
      word(g, "tabs open.", 110 + tw("37", 470) + 46, 452, 178, frost, { fx: (i) => pop(t, 0.42 + i * 0.03) });
      g.restore();
    }
    // four rows of tabs, the line draws every edge
    const wave = (x) => io(p(t, T2 - 0.12 + ((1920 - x) / 1920) * 0.12, 0.2));
    const all = (t - 0.05) / 1.5 <= 0 ? 0 : Math.pow(clamp((t - 0.05) / 1.5), 1 / 0.6) * 36 + 1;
    rows.forEach((r, ri) => {
      const mine = tabs.filter((q) => q.r === ri), k0 = mine[0].k, prog = clamp(all - k0, 0, r.n);
      if (prog <= 0) return;
      const y = lerp(r.y + 260 * (1 - out5(p(t, tabT(k0) - 0.12, 0.35))) * (ri ? 1 : 0), topY, ri ? io(p(t, T2 - 0.02 + ri * 0.015, 0.24)) : t < T2 ? 0 : 1);
      const bandH = 150 * (1 - io(p(t, T2, 0.2)));
      if (bandH > 1) fill(g, box(0, 0, 1, 1), night), (g.fillStyle = ri % 2 ? n1 : n2), g.fillRect(-900, y, 4000, bandH + 200 * (ri === 3 ? 1 : 0));
      const line = [[-900, y]];
      mine.forEach((q, i) => {
        const on = clamp(prog - i, 0, 1); if (on <= 0) return;
        const hgt = spring(t, tabT(q.k), 4.2, 0.36) * (1 - wave(q.x)), col = tabCols[(q.k * 3 + ri) % 8], dark = col === blue;
        g.save(); g.translate(q.x, y); g.scale(1, Math.max(0.001, hgt)); fill(g, tabPath, col);
        const id = q.k % names.length;
        at(g, 50, -51, (hash(q.k) - 0.5) * 0.2, 0.42, () => I[ics[id]](g, dark ? ice : night, dark ? sky : blue, dark ? n2 : col === sky ? n2 : n2));
        type(g, names[id], 76, -43, names[id].length > 7 ? 20 : names[id].length > 5 ? 23 : 26, dark ? frost : night, 600);
        g.restore();
        tabProfile.forEach((v) => { if (v[0] / 192 <= on * 1.02) line.push([q.x + v[0], y + v[1] * Math.max(0, hgt)]); });
      });
      if (prog >= r.n || t > T2) line.push([2800, y]); else line.push([line[line.length - 1][0] + 6, y]);
      stroke(g, line, 11, ice);
    });
  }

  // =====================================================================================
  // 02 · 12 apps — a washing line
  // =====================================================================================
  const apps = ["plane", "bed", "sardine", "map", "cal", "card", "chat", "cam", "ticket", "tramfront", "sun", "brolly"];
  const FL = T3 - 0.17; // fling
  const sagY = (t, x) => { const q = 1 - Math.pow((x - 960) / 1000, 2); let s = 64 * out(p(t, T2 + 0.35, 0.3)); s += 110 * io(p(t, FL - 0.24, 0.2)); if (t > FL) s = 174 * Math.exp(-(t - FL) * 7) * Math.cos((t - FL) * 34); return s * q; };
  const lineDown = (t) => lerp(0, 760 - 236, spring(t, FL + 0.03, 2.5, 0.36));
  function s2(g, t) {
    const y0 = lineUp(t), Y = (x) => y0 + sagY(t, x) + (t > FL ? lineDown(t) : 0);
    // headline under the line
    g.save(); g.beginPath(); g.moveTo(-20, 1400); const wipe = t < T2 + 0.3 ? lerp(1000, y0, io(p(t, T2 - 0.02 + 0.045, 0.24))) - Y(0) + 150 * (1 - io(p(t, T2, 0.2))) : 0; for (let x = -20; x <= 1960; x += 40) g.lineTo(x, Y(x) + wipe); g.lineTo(1960, 1400); g.clip();
    const sink = t > FL + 0.06 ? 11000 * Math.pow(t - FL - 0.06, 2) : 0, drop = (o) => ({ fx: (i) => ({ dy: sink * (0.8 + hash(i + o) * 0.5), r: sink * 0.0005 * (hash(i + o + 3) - 0.5) }) });
    word(g, "12", 100, 940, 520, sky, drop(1)); word(g, "apps.", 100 + tw("12", 520) + 80, 940, 400, frost, drop(5));
    g.restore();
    if (t > T2 + 0.28) {
      const pts = []; for (let x = -40; x <= 1960; x += 40) pts.push([x, Y(x)]); stroke(g, pts, 11, ice);
    }
    apps.forEach((n, i) => {
      const t0 = T2 + 0.26 + i * 0.022, k = out5(p(t, t0, 0.62)); if (k <= 0) return;
      const x = 124 + i * 152 + (1 - k) * 2100, v = Math.pow(1 - p(t, t0, 0.62), 4);
      let y = Y(clamp(x, 0, 1920)), r = v * 0.75 - ring(t, t0 + 0.42, 2.1 + hash(i) * 0.4, 3.4) * 0.34, s = 1;
      if (t > FL) { const d = t - FL; y = 236 + 174 * (1 - Math.pow((x - 960) / 1000, 2)) - (2500 + hash(i + 5) * 900) * d; r += (hash(i + 2) - 0.5) * 16 * d; }
      const cols = [[frost, blue, n2, ice], [n2, ice, sky, sky], [ice, sky, night, blue], [night, blue, sky, ice]][i % 4];
      g.save(); g.translate(x, y); g.rotate(r);
      fill(g, box(-65, 10, 130, 134, 14, i + 3, 1.8), [n2, sky, blue, frost][i % 4]);
      at(g, 0, 78, 0, 0.98, () => I[n](g, ...[[frost, sky, night], [night, n2, frost], [frost, ice, night], [blue, n2, sky]][i % 4]));
      [-36, 36].forEach((q, j) => fill(g, box(q - 6, -14, 12, 38, 2, i + j, 0.8), ice)); g.restore();
    });
  }

  // =====================================================================================
  // 03 · 0 plan. → Meet → cirro : one loop running through the line
  // =====================================================================================
  const LY = 760, BL = LY - 5, SZ = 520, LOOP = 170, MS = 640;
  const X0 = 252, planX = X0 + 176, S0 = T3 + 0.02;
  const CZ = 590, CX = 150, OR = (0.486 * CZ + 10 - 78) / 2;
  const cirrEnd = CX + tw("cırr", CZ), SO = cirrEnd + 14 + OR + 39;
  const A1 = T4, A2 = DROP - 0.2, A3 = DROP + 0.17;
  const loopS = (t) => {
    if (t < A1) return lerp(-420, X0, spring(t, S0, 1.9, 0.82)) - 60 * smooth(p(t, A1 - 0.2, 0.2));
    if (t < A2) return lerp(X0 - 60, 2300, io(p(t, A1, 0.66)));
    if (t < A3) return lerp(2300, -140, io(p(t, A2, 0.37)));
    return lerp(-140, SO, spring(t, A3, 1.5, 0.62));
  };
  const crossAt = (x, a, b, dir) => { for (let t = a; t < b; t += 0.004) if (dir > 0 ? loopS(t) >= x : loopS(t) <= x) return t; return b; };
  let cr = null;
  const layoutX = (s, x, size) => { const o = []; let c = x; for (const ch of s) { const w = GLYPHS[ch].w * size; o.push(c + w / 2); c += w - 0.035 * size; } return o; };
  const crosses = () => (cr = cr || {
    plan: layoutX("plan.", planX, SZ).map((x) => crossAt(x, A1, A2, 1)),
    meetIn: layoutX("Meet", 104, MS).map((x) => crossAt(x + 40, A1, A2, 1)),
    meetOut: layoutX("Meet", 104, MS).map((x) => crossAt(x - 260, A2, A3, -1)),
    cirr: layoutX("cırr", CX, CZ).map((x) => crossAt(x, A3, A3 + 1, 1)),
  });

  function wordmark(g, t, times, ink, x, y) {
    word(g, "cırr", x, y, CZ, ink, { fx: (i) => pop(t, times[i], 2.8, 0.3) });
    const ix = layoutX("cırr", x, CZ)[1], tc = times[1] + 0.16, k = spring(t, tc, 2.6, 0.3);
    if (t > tc) at(g, ix, y - 0.486 * CZ - 84 - (1 - k) * 260, (1 - k) * 0.6, 1.62 * clamp(k * 1.4), () => I.cloud(g, ink));
  }

  function s3(g, t) {
    const c = crosses(), s = loopS(t), ddrop = t > A2;
    // the ice sheet comes in behind the returning loop
    if (ddrop) {
      const e = t < A3 ? s : -900;
      g.fillStyle = ice; g.beginPath(); g.moveTo(e, -200); for (let i = 0; i <= 8; i++) g.lineTo(e + (hash(i + 3) - 0.5) * 26, -60 + i * 150); g.lineTo(e, 1300); g.lineTo(2080, 1300); for (let i = 8; i >= 0; i--) g.lineTo(2080 + (hash(i + 30) - 0.5) * 30, -60 + i * 150); g.lineTo(2080, -200); g.fill();
      // slow paper clouds
      const d = (t - A3) * 26;
      [[1640, 250, 4.2, 0.16], [1840, 520, 2.6, 0.24], [1310, 130, 1.7, 0.3]].forEach((q, i) => { const k = spring(t, A3 + q[3], 2, 0.4); if (k > 0) at(g, q[0] - d * (i + 1) * 0.5, q[1] + (1 - k) * -500, 0, q[2], () => I.cloud(g, i === 1 ? frost : sky)); });
    }
    const lineY = (x) => (t < T3 + 0.9 ? lerp(236 + sagY(t, x), 760, 0) + lineDown(t) - 760 + 0 : 0) + ring(t, DROP + 0.05, 6, 6) * 16 * Math.sin((x / 1920) * Math.PI * 2);
    // words
    if (t < A2) {
      g.save(); if (t > A1) { g.beginPath(); g.rect(s, -400, 4000, 2000); g.clip(); }
      word(g, "plan.", planX, BL, SZ, frost, { fx: (i) => { const near = t > A1 ? smooth(clamp(1 - (c.plan[i] - t) / 0.09)) : 0; return { ...pop(t, S0 + 0.12 + i * 0.045), r: near * 0.1, dx: near * 26 }; } }); g.restore();
    }
    g.save(); if (t < A3) { g.beginPath(); g.rect(-900, -400, s + 900, 2000); g.clip(); }
    if (t >= A1 && t < A3) word(g, "Meet", 104, BL, MS, t > A2 ? frost : frost, { fx: (i) => (t < c.meetOut[i] ? pop(t, c.meetIn[i], 3, 0.36) : { hide: true }) }); g.restore();
    const settled = t > A3 ? io(p(t, A3 + 0.12, 0.34)) : 0;
    const L = t < A1 ? LOOP * Math.min(1, spring(t, S0, 2.2, 0.6)) : t < A3 ? lerp(LOOP, 120, p(t, A2, 0.3)) + 34 * Math.sin(p(t, A1, 0.66) * Math.PI) : lerp(120, 150, settled);
    const zero = t < A1 + 0.1 ? io(p(t, S0 + 0.1, 0.26)) * (1 - smooth(p(t, A1 - 0.16, 0.22))) : 0;
    const base = { x0: -900, x1: 2080, y: LY, s, L: Math.max(0, L), thin: 11, thick: lerp(lerp(54, 66, zero), 78, settled), round: Math.max(settled, zero), R: zero > 0 ? 152 : OR * (1 + 0.02 * ring(t, A3 + 0.5, 4, 5)), Rx: zero > 0 ? 106 : 0, cy: zero > 0 ? BL + 5 - 33 - 152 : BL + 5 - 39 - OR, yf: lineY };
    if (ddrop && t < A3) {
      g.save(); g.beginPath(); g.rect(-900, -200, s + 900, 1600); g.clip(); rope(g, { ...base, color: ice }); g.restore();
      g.save(); g.beginPath(); g.rect(s, -200, 3000, 1600); g.clip(); rope(g, { ...base, color: night }); g.restore();
    } else rope(g, { ...base, color: ddrop ? night : ice });
    if (t > A3) {
      wordmark(g, t, c.cirr, night, CX, BL);
      g.save(); g.beginPath(); g.rect(-100, LY + 6, 2100, 400); g.clip();
      let x = CX + 8; "trips that plan themselves.".split(" ").forEach((w2, i) => { const k = back(p(t, DROP + 0.62 + i * 0.07, 0.4), 1.6); g.font = '500 70px "Space Grotesk"'; type(g, w2, x, LY + 104 - (1 - k) * 120, 70, night, 500); g.font = '500 70px "Space Grotesk"'; x += g.measureText(w2 + " ").width; });
      g.restore();
    }
  }

  // =====================================================================================
  // 05 · Describe the vibe.
  // =====================================================================================
  const SY = 610, SH = 164, PX = DX + 960, FOLD = T6 - 0.36, FLY = T6 + 0.02;
  const VZ = () => memo("vz", () => 1560 / tw("Describe the vibe.", 1));
  const prompt = "5 days in Lisbon. Food, sun, no museums.", TY = T5 + 0.52, CPS = 34;
  function s5(g, t) {
    const head = lerp(2080, DX + 1740, io(p(t, T5 - 0.3, 0.75)));
    // the line steps down off the ice sheet and threads the paper strip
    const L = []; const hx = lerp(Math.min(head, DX + 2100), PX, io(p(t, FOLD, 0.2))); for (let x = 2070; x <= hx; x += 20) L.push([x, lerp(LY, SY, smooth(p(x, 2070, 330)))]);
    if (t < FLY && L.length > 1) stroke(g, L, 11, ice);
    word(g, "Describe the vibe.", DX + 180, SY - SH / 2 - 40, VZ(), frost, { fx: (i) => { if (t < FLY + 0.02 + i * 0.012) return { ...pop(t, T5 - 0.02 + i * 0.022), color: i > 12 ? sky : frost }; const d = t - (FLY + 0.02 + i * 0.012); return { dx: 900 * d * (0.6 + hash(i)), dy: -700 * d + 3400 * d * d, r: (hash(i) - 0.3) * 9 * d, color: i > 12 ? sky : frost }; } });
    // illustrated keywords pop out of what is being typed
    const vib = [[6, "cal", 330, [frost, sky, blue]], [16, "tramfront", 672, [frost, sky, n2]], [22, "sardine", 1010, [ice, sky, night]], [27, "sun", 1322, [frost, sky, blue]], [39, "museum", 1622, [sky, blue, night]]];
    vib.forEach(([n, id, x, col], i) => {
      const t0 = TY + n / CPS; if (t < t0) return;
      const k = spring(t, t0, 3, 0.3); let y = 866 - (1 - k) * 190, r = (1 - k) * (i % 2 ? 0.7 : -0.7) + Math.sin(t * 3 + i) * 0.03, s = 2.15 * clamp(k, 0, 1.3), dx = 0;
      if (id === "museum") { const d = Math.max(0, t - (t0 + 0.24)); dx = 560 * d; y += -420 * d + 3000 * d * d; r += 5 * d; }
      const d = Math.max(0, t - (FOLD - 0.02 + i * 0.03)); y += -300 * d + 4200 * d * d; r += d * (i % 2 ? 4 : -4);
      at(g, DX + x + dx, y, r, s, () => (id === "sun" ? I.sun(g, ...col, t * 1.2) : I[id](g, ...col)));
    });
    // paper strip → folded dart
    if (t < FLY) {
      const u = clamp((head - DX - 180) / 1560), f = io(p(t, FOLD, 0.2)), m = back(p(t, FOLD + 0.18, 0.22), 1.4);
      if (u > 0 && f < 1) {
        const w = lerp(1560 * u, 420, f), x = lerp(DX + 180, PX - 210, f);
        fill(g, memo("strip", () => toPath([[[0, 3], [0.22, 0], [0.5, 4], [0.8, 1], [1, 3], [0.996, 90], [1, 161], [0.7, 164], [0.4, 160], [0.15, 163], [0, 160], [0.004, 80]].map((q) => [q[0], q[1]])])) && (() => { const q = new Path2D(); q.addPath(memo("strip"), new DOMMatrix([w, 0, 0, 1, x, SY - SH / 2])); return q; })(), ice);
        if (f > 0) { g.fillStyle = sky; const n = 4; for (let i = 0; i < n; i += 2) g.fillRect(x + (w / n) * i, SY - SH / 2 + 3, w / n, SH - 5); }
        const n = Math.floor(clamp((t - TY) * CPS, 0, prompt.length));
        if (f < 0.25) { g.save(); g.beginPath(); g.rect(x, 0, w, 1080); g.clip(); type(g, prompt.slice(0, n), DX + 232, SY + 22, 68, night, 600); g.font = '600 68px "Space Grotesk"'; const cw = g.measureText(prompt.slice(0, n)).width; if (u > 0.98 && (n < prompt.length || (t * 3) % 1 < 0.55)) { g.fillStyle = blue; g.fillRect(DX + 238 + cw, SY - 44, 9, 86); } g.restore(); }
      }
      if (f >= 1) dart(g, PX, SY, 0, m);
    }
  }
  function dart(g, x, y, r, m, s = 1) {
    const mix = (a, b) => a.map((q, i) => [lerp(q[0], b[i][0], m), lerp(q[1], b[i][1], m)]);
    const pl = (q, c) => { g.fillStyle = c; g.beginPath(); q.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.fill(); };
    g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s);
    pl(mix([[-210, -80], [210, -80], [-210, 0]], [[-150, -78], [176, -4], [-92, 4]]), sky);
    pl(mix([[-210, 80], [210, 80], [210, -80]], [[-104, 6], [176, -4], [-66, 62]]), blue);
    pl(mix([[-210, 80], [210, -80], [-210, -80]], [[-178, 46], [176, -4], [-96, 2]]), frost);
    g.restore();
  }

  // =====================================================================================
  // 06 · It finds the spots. — a sheet of stamps
  // =====================================================================================
  const st = [ // img, x, y, w, h, rot, caption, value, focus
    ["img01", 118, 176, 262, 352, -0.09, "Tram 28", "28c"], ["img07", 424, 128, 372, 268, 0.05, "LX Factory", "7c"], ["img02", 730, 158, 250, 336, -0.045, "Pastel de nata", "1€"],
    ["img09", 1046, 122, 376, 272, 0.06, "Belém", "9c"], ["img05", 1368, 170, 256, 344, -0.05, "Azulejos", "5c"], ["img10", 1690, 142, 390, 280, 0.045, "Rooftops", "10c"],
    ["img06", 1788, 512, 268, 360, 0.07, "Time Out Market", "6c"], ["img12", 1690, 912, 384, 276, -0.06, "Last tram", "12c"], ["img04", 1318, 962, 250, 336, 0.05, "Praia da Ursa", "4c"],
    ["img08", 1004, 958, 384, 276, -0.05, "Pena Palace", "8c"], ["thumb_d1", 700, 952, 262, 286, 0.06, "Panteão", "3c"], ["img11", 380, 944, 390, 280, -0.05, "Sardinhas", "11c"], ["img03", 1398, 560, 372, 520, 0.03, "Miradouro da Graça", "1st"],
  ];
  const route = [[PX, SY], [DX + 1420, 560], [DX + 1800, 370], ...[62, 20, -22, -64, -106, -148, 170, 132].map((a) => [DX + 1990 + Math.cos((a * Math.PI) / 180) * 245, -10 + Math.sin((a * Math.PI) / 180) * 245]), [DX + 2120, 196], [EX - 60, EY + 180], [EX + 420, EY + 120], [EX + 1050, EY + 130], [EX + 1650, EY + 170], [EX + 1790, EY + 540], [EX + 1660, EY + 900], [EX + 1050, EY + 960], [EX + 420, EY + 930], [EX + 330, EY + 700], [EX + 820, EY + 560], [EX + 1390, EY + 560], [EX + 1900, EY + 160], [EX + 2500, EY - 420]];
  const flight = () => memo("flight", () => {
    const o = []; for (let i = 0; i < route.length - 1; i++) { const a = route[Math.max(0, i - 1)], b = route[i], c = route[i + 1], d = route[Math.min(route.length - 1, i + 2)]; for (let j = 0; j < 30; j++) { const u = j / 30, u2 = u * u, u3 = u2 * u; o.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3))); } }
    const len = [0]; for (let i = 1; i < o.length; i++) len.push(len[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1])); return { o, len, total: len[len.length - 1] };
  });
  const posAt = (d) => { const f = flight(); d = clamp(d, 0, f.total - 1); let lo = 0, hi = f.len.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; f.len[m] <= d ? (lo = m) : (hi = m); } const k = (d - f.len[lo]) / (f.len[hi] - f.len[lo]); return [lerp(f.o[lo][0], f.o[hi][0], k), lerp(f.o[lo][1], f.o[hi][1], k), Math.atan2(f.o[hi][1] - f.o[lo][1], f.o[hi][0] - f.o[lo][0]), lo]; };
  const FD = 2.35, distAt = (t) => { const x = p(t, FLY, FD); return flight().total * (x < 0.12 ? (x * x) / 0.24 / 0.94 : (x - 0.06) / 0.94); };
  const slap = () => memo("slap", () => st.map((q) => { let best = 1e9, bt = 0; for (let t = FLY + 0.35; t < FLY + FD; t += 0.01) { const a = posAt(distAt(t)), d = Math.hypot(a[0] - EX - q[1], a[1] - EY - q[2]); if (d < best - 0.5) { best = d; bt = t; } } return bt + 0.03; }));
  const HEART = 27 * B, DAY = T7;
  const slotX = 110 + 142, slotY = 300 + 172 + 9.5;

  function s6(g, t, only) {
    if (t > FLY) {
      const sl = slap();
      g.save(); g.translate(EX, EY);
      const order = st.map((_, i) => i);
      order.forEach((i) => {
        const [id, x, y, w, h, r, cap, val] = st[i], hero = i === 12, t0 = sl[i]; if (t < t0 - 0.1 || (t > DAY && hero !== !!only)) return;
        const inn = p(t, t0 - 0.1, 0.13), sq = ring(t, t0 + 0.03, 4, 9) * 0.07;
        let X = x, Y = y, R = r + (1 - inn) * (i % 2 ? 0.5 : -0.5), S = lerp(1.9, 1, in2(inn)) * (1 + sq);
        if (hero) {
          const k = spring(t, HEART, 2.2, 0.4); S *= 1 + 0.12 * k; R = lerp(R, -0.02, clamp(k));
          const m = io(p(t, DAY, 0.42)); if (t > DAY + 0.42) return;
          X = lerp(X, slotX, m); Y = lerp(Y, slotY, m) - Math.sin(m * Math.PI) * 120; S = lerp(S, 236 / w, m); R = lerp(R, -0.05, m) + Math.sin(m * Math.PI) * 0.35;
        } else if (t > DAY - 0.1) { const d = Math.max(0, t - DAY + 0.1 - hash(i) * 0.12), a = Math.atan2(y - 560, x - 960), q = 9500 * d * d + 300 * d; X += Math.cos(a) * q; Y += Math.sin(a) * q; R += (hash(i + 4) - 0.5) * 9 * d; if (d > 0.5) return; }
        g.save(); g.translate(X, Y); g.rotate(R); g.scale(S, S); I.stamp(g, img[id], w, h, { cap, val });
        g.restore();
        if (hero && t < DAY + 0.4) { // hand-inked cancellation + heart
          const hk = spring(t, HEART + 0.05, 3.2, 0.3), off = t > DAY ? in2(p(t, DAY, 0.2)) : 0;
          if (hk > 0 && off < 1) at(g, X + 178 * S, Y - 232 * S, 0.18 + (1 - hk) * 1.2, 1.55 * hk * (1 - off), () => { fill(g, disc(0, 0, 62, 62, 11), blue); at(g, 0, 2, 0, 0.78, () => I.heart(g, frost)); });
        }
      });
      // headline
      if (!only && t < DAY + 0.35) ["It finds", "the spots."].forEach((s, li) => word(g, s, 110, [540, 738][li], 220, frost, { fx: (i) => { const t0 = FLY + 1.12 + li * 0.14 + i * 0.024, o = p(t, DAY - 0.12 + i * 0.012 + li * 0.05, 0.2); return { ...pop(t, t0), color: li && i > 3 ? sky : frost, ...(o > 0 ? { sy: 1 - in2(o), hide: o >= 1 } : {}) }; } }));
      g.restore();
    }
    // the dart and its trail
    if (!only && t >= FLY && t < FLY + FD + 0.25) {
      const d = distAt(t), tail = clamp(d - 2300 + 0, 0, 1e9) + Math.max(0, t - FLY - FD) * 14000, pts = [];
      const f = flight(); f.o.forEach((q, i) => { if (f.len[i] > tail && f.len[i] < d - 90) pts.push(q); });
      if (d < 2300) { const pre = []; for (let x = 2070 + 0; x < PX; x += 20) pre.push([x, lerp(LY, SY, smooth(p(x, 2070, 330)))]); const cutN = Math.floor(pre.length * clamp(d / 2300)); pts.unshift(...pre.slice(cutN)); }
      const a = posAt(d), e = posAt(d - 90); pts.push([e[0], e[1]]);
      stroke(g, pts, (k) => 3 + 9 * Math.min(1, k * 4), ice);
      const c = posAt(d + 60); if (t < FLY + FD) dart(g, a[0], a[1], Math.atan2(c[1] - e[1], c[0] - e[0]), 1, 0.92);
    }
  }

  // =====================================================================================
  // 07 · Day by day. — a folded paper itinerary
  // =====================================================================================
  const days = [
    ["Alfama & views", "img03", [["09:30", "Miradouro", "sun"], ["13:00", "Time Out Market", "sardine"], ["21:00", "Fado night", "ticket"]]],
    ["Coast day", "thumb_d2", [["10:00", "Train to Cascais", "tramfront"], ["12:30", "Praia da Rainha", "brolly"], ["19:30", "Sardines", "sardine"]]],
    ["Sintra hills", "thumb_d3", [["09:00", "Ride to Sintra", "map"], ["11:30", "Pena Palace", "cam"], ["20:00", "Rooftop sunset", "sun"]]],
  ];
  const PW = 568, PH = 690, PTOP = 300, Z = 38;
  const flip = (t) => T8 - 0.02;
  function s7(g, t) {
    if (t < DAY + 0.1 || t > T8 + 0.5) return;
    g.save(); g.translate(EX, EY);
    word(g, "Day by day.", 110, 236, 214, frost, { fx: (i) => { const o = p(t, T8 - 0.2 + i * 0.012, 0.18); return { ...pop(t, DAY + 0.2 + i * 0.028), color: i > 6 ? sky : frost, ...(o > 0 ? { sy: 1 - in2(o), hide: o >= 1 } : {}) }; } });
    let x = 110; const xs = [];
    days.forEach((d, i) => {
      let u = i === 0 ? out(p(t, DAY + 0.12, 0.26)) : spring(t, DAY + 0.3 + i * 0.13, 2.1, 0.42);
      if (i) u *= 1 - io(p(t, T8 - 0.22 + (2 - i) * 0.1, 0.17)); else u *= 1 - in2(p(t, T8 + 0.02, 0.14));
      u = Math.max(0, u); if (u < 0.004) { xs.push([x, 0]); return; }
      const down = i % 2 === 0, k = (down ? 1 : -1) * (Z / PW) * (1 + (1 - Math.min(1, u)) * 3);
      g.save(); g.transform(u, k * u, 0, 1, x, PTOP + (down ? 0 : Z));
      fill(g, box(0, 0, PW + 0.6, PH, 0, i + 4, 2), i === 1 ? sky : ice);
      const inn = (n) => DAY + 0.42 + i * 0.15 + n * 0.06;
      if (i || t > DAY + 0.41) { const s = i ? spring(t, inn(0), 3, 0.36) : 1; g.save(); g.translate(142, 172); g.rotate(i === 1 ? 0.045 : -0.05); g.scale(s, s); if (i) I.stamp(g, img[d[1]], 236, 278, {}); else { g.scale(236 / 372, 236 / 372); I.stamp(g, img[d[1]], 372, 520, { cap: "Miradouro da Graça", val: "1st" }); } g.restore(); }
      word(g, String(i + 1), PW - 70 - GLYPHS[String(i + 1)].w * 330, 262, 330, i === 1 ? n2 : blue, { fx: () => pop(t, inn(0.6), 2.8, 0.32) });
      type(g, d[0], 292, 322, 36, night, 600);
      d[2].forEach((r, j) => { const q = back(p(t, inn(2 + j), 0.34), 1.5), yy = 452 + j * 82; if (q <= 0.01) return; g.save(); g.translate((1 - q) * 90, 0); if (j) fill(g, box(30, yy - 51, PW - 60, 4, 0, j + i, 0.8), i === 1 ? blue : sky); at(g, 64, yy - 8, 0, 0.62 * clamp(q, 0, 1.2), () => I[r[2]](g, night, blue, i === 1 ? ice : frost)); type(g, r[0], 114, yy + 4, 30, i === 1 ? n2 : blue, 600); type(g, r[1], 214, yy + 4, 36, night, 600); g.restore(); });
      g.restore(); xs.push([x, u]); x += PW * u;
    });
    // the route is the same line, stitched across the folds
    const R = (q) => { const X = q * 1704, i = clamp(Math.floor(X / PW), 0, 2), l = X - i * PW; return [110 + X, PTOP + 392 + (i % 2 ? Z - (l / PW) * Z : (l / PW) * Z) + Math.sin(q * 17) * 13]; };
    const h = io(p(t, DAY + 0.5, 0.95)) , off = io(p(t, T8 - 0.45, 0.3)); const pts = []; for (let q = off; q <= h; q += 0.006) pts.push(R(q));
    if (pts.length > 1) { stroke(g, pts, 9, night); [0.158, 0.491, 0.824].forEach((q, i) => { const k = spring(t, DAY + 0.5 + 0.95 * [0.38, 0.52, 0.68][i], 3, 0.3) * (off > q ? 0 : 1); if (k > 0) { const a = R(q); at(g, a[0], a[1] - 28, 0, 0.6 * k, () => I.pin(g, n2, frost)); } }); }
    g.restore();
  }

  // =====================================================================================
  // 08 · One tap.
  // =====================================================================================
  const TAP = T8 + 0.94, OFF = T9 - 0.1, TW = 960, TH = 520, TXc = 1190, TYc = 690, BXx = 322, BRr = 118;
  function s8(g, t) {
    if (t < T8 + 0.05 || t > T9 + 0.8) return;
    g.save(); g.translate(EX, EY);
    word(g, "One tap.", 110, 330, 330, frost, { fx: (i) => ({ ...pop(t, T8 + 0.08 + i * 0.03, 2.8, 0.34), color: i > 3 ? sky : frost }) });
    const u = spring(t, T8 + 0.15, 2.3, 0.42), hit = ring(t, TAP, 5, 8) * 0.05;
    if (u > 0.02) {
    g.save(); g.translate(lerp(110, TXc, clamp(u * 1.02)), TYc + 20 * hit); g.rotate(-0.055 + hit * 0.5 + (1 - Math.min(1, u)) * -0.2); g.scale(Math.max(0.001, u), 1);
    const nx = BXx - 158;
    fill(g, memo("tk", () => toPath([[].concat([[-TW / 2, -TH / 2 + 3], [-200, -TH / 2]], arc(nx, -TH / 2, 26, 26, Math.PI, 0, 9), [[TW / 2, -TH / 2 + 4], [TW / 2 - 3, 20], [TW / 2, TH / 2 - 2]], arc(nx, TH / 2, 26, 26, 0, -Math.PI, 9), [[-150, TH / 2 - 3], [-TW / 2 + 2, TH / 2]])])), frost);
    for (let y = -TH / 2 + 48; y < TH / 2 - 36; y += 34) fill(g, box(nx - 3, y, 6, 18, 0, 3, 0.6), n2);
    word(g, "Lisbon", -TW / 2 + 48, -86, 186, night); type(g, "5 days, food first", -TW / 2 + 54, -28, 40, blue, 600);
    ["plane", "bed", "sardine", "sun"].forEach((n, i) => at(g, -TW / 2 + 98 + i * 124, 68, 0, 0.98, () => I[n](g, night, blue, ice)));
    // price rolls up to its total
    const v = Math.round(1284 * out5(p(t, T8 + 0.4, 0.55))); const s = "€" + (v >= 1000 ? Math.floor(v / 1000) + " " + String(v % 1000).padStart(3, "0") : v); word(g, s, -TW / 2 + 50, TH / 2 - 44, 128, night);
    // the button: a scrap that gets punched out of the ticket
    if (t < OFF) { const pr = t > TAP ? 1 - 0.14 * Math.exp(-(t - TAP) * 14) * Math.cos((t - TAP) * 30) : 1; g.save(); g.translate(BXx, 0); g.scale(pr, pr); btn(g, t > TAP + 0.02 ? spring(t, TAP + 0.02, 3, 0.35) : 0); g.restore(); } else fill(g, disc(BXx, 0, BRr, BRr, 21), night);
    // rubber stamp
    const k = p(t, TAP + 0.12, 0.1); if (k > 0) { const q = 1 + ring(t, TAP + 0.24, 4, 9) * 0.08; g.save(); g.translate(-118, 22); g.rotate(-0.11); const z = lerp(2, 1, in2(k)) * q; g.scale(z, z); const w = tw("Booked", 150); fill(g, box(-w / 2 - 36, -84, w + 72, 160, 0, 6, 4), blue); word(g, "Booked", -w / 2, 48, 150, frost); g.restore(); }
    g.restore();
    }
    const sv = spring(t, TAP + 0.4, 2.6, 0.36); if (sv > 0) { g.save(); g.translate(330, 830); g.rotate(0.05 + (1 - sv) * -0.8); g.scale(clamp(sv, 0, 1.3), clamp(sv, 0, 1.3)); const w = tw("saved €312", 84); fill(g, box(-w / 2 - 34, -70, w + 68, 124, 0, 9, 3), sky); word(g, "saved €312", -w / 2, 22, 84, night); g.restore(); }
    // hand
    const hin = io(p(t, T8 + 0.42, 0.42)), hout = in3(p(t, TAP + 0.12, 0.34)), dip = Math.exp(-Math.pow((t - TAP) / 0.055, 2)) * 26, a = -0.055, bx = TXc + BXx * Math.cos(a), by = TYc + BXx * Math.sin(a);
    if (hin > 0 && hout < 1) at(g, bx + 26 + (1 - hin) * 700 + hout * 800, by + 20 + (1 - hin) * 760 + hout * 860 - 34 + dip, (1 - hin) * 0.3, 1.06, () => I.hand(g));
    g.restore();
  }
  function btn(g, k) { fill(g, disc(0, 0, BRr, BRr, 21), k > 0.02 ? sky : blue); if (k <= 0.02) { const w = tw("Book", 86); word(g, "Book", -w / 2, 27, 86, frost); } else at(g, 0, 4, (1 - k) * -1, 1.3 * k, () => I.check(g, night)); }

  // =====================================================================================
  // 09 · Less planning. More going. — tram 28 rides the line      10 · endcard
  // =====================================================================================
  const far = "#0c1830", GY = 850, LAND = T9 + 0.32, RUN = T9 + 0.98, TS = 1.12, OUT = T10 - 0.32;
  const LZ = () => memo("lz", () => 1640 / tw("Less planning.", 1)), MZ = () => memo("mz", () => 1330 / tw("More going.", 1));
  const tramX = (t) => { let x = lerp(-420, 1660, 1 - Math.pow(1 - p(t, RUN, 0.95), 2.2)); x += 14 * (t - RUN - 0.95 > 0 ? t - RUN - 0.95 : 0); if (t > OUT) x += 5200 * Math.pow(t - OUT, 2) + 500 * (t - OUT); return x; };
  const scroll = (t) => 1500 * smooth(p(t, RUN + 0.25, 2.0));
  const houses = memo("hs", () => { const o = []; let x = -100; for (let i = 0; i < 46; i++) { const w = 130 + hash(i * 3.3) * 120, h = 130 + hash(i * 7.1) * 210; o.push([x, w, h, i]); x += w - 4; } return o; });
  const SOX = 150, ST0 = T10 - 0.02;
  const loopE = (t) => lerp(-380, SO, spring(t, ST0, 1.35, 0.62));
  let ce = null; const ceT = () => (ce = ce || layoutX("cırr", CX, CZ).map((x) => { for (let t = ST0; t < ST0 + 1; t += 0.004) if (loopE(t) >= x) return t; return ST0 + 0.6; }));

  function s9(g, t) {
    if (t < T9 - 0.2) return;
    g.save(); g.translate(EX, HY);
    // moon: the scrap that was tapped out of the ticket
    const sc = scroll(t);
    g.save(); g.beginPath(); g.rect(-600, -1300, 3200, 1300 + GY); g.clip();
    houses.forEach(([x, w, h, i]) => { const X = x * 0.9 - sc * 0.55; if (X > 2100 || X + w < -100) return; const k = spring(t, T9 + 0.02 + hash(i) * 0.3, 2, 0.45), si = X + w < 1500 ? in2(p(t, T10 - 0.35 + (X / 1920) * 0.25, 0.3)) : 0; if (si >= 1) return; g.save(); g.translate(X, GY + (1 - k) * 420 + si * 700); I.house(g, w, h + 60, far, far, night, i); g.restore(); });
    const dX = 2370 - sc * 0.55; if (dX < 2300) { g.save(); g.translate(dX, GY); g.scale(0.92, 0.92); I.dome(g, far, far, night); g.restore(); }
    houses.forEach(([x, w, h, i]) => { const X = x * 1.05 - sc + 60; if (X > 2100 || X + w < -100 || hash(i * 5.5) < 0.28) return; const k = spring(t, T9 + 0.1 + hash(i + 9) * 0.3, 2, 0.45), si = X + w < 1560 ? in2(p(t, T10 - 0.4 + (X / 1920) * 0.25, 0.3)) : 0; if (si >= 1) return; g.save(); g.translate(X, GY + (1 - k) * 420 + si * 700); I.house(g, w * 0.96, h * 0.62, "#132445", "#24427f", hash(i) > 0.62 ? blue : night, i + 50); g.restore(); });
    g.restore();
    // disc falls, bounces on the line, then hangs in the sky
    if (t >= OFF) {
      const sx = TXc + BXx * Math.cos(-0.055) , sy = TYc + BXx * Math.sin(-0.055) - (HY - EY); let x, y, r = 0;
      if (t < LAND) { const k = p(t, OFF, LAND - OFF); x = lerp(sx, 1640, k); y = lerp(sy, GY - BRr, k * k); r = k * 4; } else { const k = out(p(t, LAND, 0.6)); x = lerp(1640, 1650, k); y = lerp(GY - BRr, 210, back(p(t, LAND, 0.7), 1.1)); r = 4 + k * 2.28; }
      const sq = Math.exp(-Math.pow((t - LAND) / 0.03, 2)) * 0.25; g.save(); g.translate(x, y + sq * BRr); g.scale(1 + sq, 1 - sq); g.rotate(r); btn(g, 1 - smooth(p(t, LAND, 0.3)) > 0.03 ? 1 - smooth(p(t, LAND, 0.3)) : 0.021); g.restore();
    }
    const wob = (x) => ring(t, LAND, 5, 5) * 26 * Math.exp(-Math.pow((x - 1640) / 420, 2)) + ring(t, OUT + 0.05, 6, 6) * 9 * Math.sin((x / 1920) * TAU);
    // Less planning.
    const tx = tramX(t), front = tx + 214 * TS;
    if (t < RUN + 1.6) { const xs = memo("lx", () => layoutX("Less planning.", 140, LZ())); word(g, "Less planning.", 140, GY - 5, LZ(), frost, { fx: (i) => { const hitT = memo("lh" + i, () => { for (let q = RUN; q < RUN + 2; q += 0.004) if (tramX(q) + 214 * TS >= xs[i] - 30) return q; return 99; }); if (t < hitT) return pop(t, T9 + 0.2 + i * 0.024); const d = t - hitT; return { dx: (700 + hash(i) * 700) * d, dy: -(1500 + hash(i + 3) * 700) * d + 2900 * d * d, r: (hash(i + 8) * 10 + 3) * d }; } }); }
    // the line, now a rail
    if (t < ST0) { const pts = []; for (let x = -100; x <= 2020; x += 20) pts.push([x, GY + wob(x)]); stroke(g, pts, 11, ice); }
    // tram hauling More going.
    if (t > RUN - 0.02 && tx < 4600) {
      const roll = tx / 35 + sc / 35, clack = Math.abs(Math.sin(sc / 60)) * -4;
      const end = tx - 214 * TS - 46, w = 1330, x0 = end - w, mid = tw("More", MZ());
      [[x0 - 14, mid + 28], [x0 + mid + 46, w - mid - 38]].forEach(([x, ww], i) => { g.save(); g.translate(x, GY + clack * (i ? 1 : 0.6)); fill(g, box(0, -62, Math.round(ww), 22, 0, i + 3, 2), sky); [60, ww - 60].forEach((q, j) => { g.save(); g.translate(q, -27); g.rotate(roll); fill(g, disc(0, 0, 26, 26, j + 3), ice); fill(g, box(-3, -17, 6, 34, 0, 2, 0.4), n2); fill(g, box(-17, -3, 34, 6, 0, 3, 0.4), n2); g.restore(); }); g.restore(); });
      stroke(g, [[x0 + mid + 10, GY - 50], [x0 + mid + 50, GY - 50]], 8, ice); stroke(g, [[end - 4, GY - 50], [end + 50, GY - 50]], 8, ice);
      word(g, "More going.", x0, GY - 60, MZ(), frost, { fx: (i) => ({ dy: clack * 1.4 + Math.abs(Math.sin(sc / 48 + i * 0.8)) * -7 * clamp((t - RUN) * 2) * (t < OUT ? 1 : 1.6), r: Math.sin(sc / 70 + i) * 0.018 - (t < RUN + 0.95 ? 0.05 : 0), color: i > 4 ? sky : frost }) });
      g.save(); g.translate(tx, GY - 6 + clack); g.rotate(-0.012 * Math.sin(sc / 80) - (t > OUT ? 0.03 : 0)); g.scale(TS, TS); I.tram(g, roll); g.restore();
    }
    // endcard
    if (t >= ST0) {
      const settled = io(p(t, ST0 + 0.36, 0.36)), L = lerp(130, 150, settled);
      rope(g, { x0: -100, x1: 2020, y: GY, s: loopE(t), L, thin: 11, thick: lerp(50, 78, settled), round: settled, R: OR, cy: GY - 39 - OR, yf: wob, color: ice });
      wordmark(g, t, ceT(), frost, CX, GY - 5);
      g.save(); g.beginPath(); g.rect(-100, GY + 6, 2100, 400); g.clip(); const k = back(p(t, T10 + 0.75, 0.45), 1.5); type(g, "cirro.travel", CX + 8, GY + 112 - (1 - k) * 130, 76, sky, 600); g.restore();
    }
    g.restore();
  }

  // =====================================================================================
  // camera
  // =====================================================================================
  function cam(t) {
    let x = 960, y = 540, z = 1, r = 0;
    if (t < 1.9) { const k = io(p(t, 0.12, 1.45)); z = Math.exp(lerp(Math.log(3.1), 0, k)); const m = 1 - Math.pow(1 - k, 1.6); x = lerp(330, 960, m); y = lerp(560, 540, m); }
    z *= 1 + 0.02 * Math.exp(-Math.max(0, t - DROP) * 5) * (t > DROP ? 1 : 0);
    const pan = io5(p(t, T5 - 0.3, 0.7)); x += pan * DX;
    if (t > FLY) {
      const k = io(p(t, FLY + 0.02, 1.05)), a = posAt(distAt(t)); let cx = lerp(DX + 960, EX + 960, k), cy = lerp(540, EY + 540, k); const f = Math.sin(clamp((t - FLY) / 1.25) * Math.PI) * 0.72; cx = lerp(cx, a[0], f); cy = lerp(cy, a[1], f); x = cx; y = cy; z = 1 + 0.3 * f; r = -0.05 * Math.sin(k * Math.PI);
    }
    if (t > HEART && t < DAY + 0.6) { const k = smooth(p(t, HEART, 0.9)) * (1 - io(p(t, DAY - 0.1, 0.5))); z *= 1 + 0.045 * k; }
    if (t > T9 - 0.2) y = lerp(EY + 540, HY + 540, io(p(t, OFF - 0.02, 0.56)));
    if (t > T10) { const k = smooth(p(t, T10, 2.8)); z *= 1 + 0.018 * k; }
    return { x, y, z, r };
  }

  function scene(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = night; g.fillRect(0, 0, W, H);
    const c = cam(t); g.translate(W / 2, H / 2); g.scale(c.z, c.z); g.rotate(c.r); g.translate(-c.x, -c.y); g.textBaseline = "alphabetic";
    if (t < T2 + 0.3) { if (t > T2) { g.save(); s2(g, t); g.restore(); } s1(g, t); }
    else if (t < FL + 0.32) { s2(g, t); if (t > S0) s3(g, t); }
    if (t >= FL + 0.32 && t < T5 + 0.5) s3(g, t);
    if (t > T5 - 0.35 && t < FLY + 1) s5(g, t);
    if (t > T6 - 0.1 && t < DAY + 1) s6(g, t);
    s7(g, t); if (t > DAY && t < DAY + 0.6) s6hero(g, t); s8(g, t); s9(g, t);
  }
  const s6hero = (g, t) => s6(g, t, true);

  // ---------- shutter + print wear ----------
  let off, og, wear;
  const makeWear = () => { wear = []; for (let k = 0; k < 4; k++) { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.fillStyle = night; for (let i = 0; i < 2600; i++) { const s = 0.8 + hash(i * 1.7 + k * 91) * 1.9; g.globalAlpha = 0.1 + hash(i * 3.1 + k) * 0.22; g.fillRect(hash(i * 5.3 + k * 17) * W, hash(i * 8.9 + k * 31) * H, s, s * (0.6 + hash(i) * 1.4)); } wear.push(c); } };
  window.FILM = {
    duration: END,
    async load(base) { const ids = [...new Set(st.map((q) => q[0]).concat(["thumb_d2", "thumb_d3"]))]; await Promise.all(ids.map(async (id) => { const i = new Image(); i.src = `${base}${id}.webp`; await i.decode(); const s = Math.min(1, 760 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = i.width * s; c.height = i.height * s; const q = c.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(i, 0, 0, c.width, c.height); img[id] = c; })); makeWear(); },
    draw(g, t, samples) {
      t = clamp(t, 0, END - 1e-4);
      if (samples <= 1) scene(g, t);
      else {
        if (!off) { off = document.createElement("canvas"); off.width = W; off.height = H; og = off.getContext("2d", { alpha: false }); og.imageSmoothingQuality = "high"; }
        g.setTransform(1, 0, 0, 1, 0, 0);
        for (let i = 0; i < samples; i++) { scene(og, Math.max(0, t + ((i / samples - 0.5) * 0.6) / 60)); g.globalAlpha = 1 / (i + 1); g.drawImage(off, 0, 0); }
        g.globalAlpha = 1;
      }
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(wear[Math.floor(t * 8) % 4], 0, 0);
    },
    marks: { T2, FL, T3, T4, A2, DROP, A3, T5, TY, FOLD, FLY, HEART, T7, T8, TAP, OFF, LAND, RUN, OUT, T10, END, slap: () => slap(), all: () => ({ tabs: tabs.map((q) => tabT(q.k)), ...crosses(), slap: slap(), end: ceT(), typ: [TY, CPS, prompt.length] }) },
  };
})();
