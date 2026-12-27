/* Cirro v6 — ink-and-print cartoon kit: wobbling pen line, slightly misregistered flat colour, warped lettering, characters. */
(function () {
  const { hash, clamp, lerp, memo, arc, smooth } = E;
  const K = (window.K = {});
  const P = (K.P = { ink: "#1b1026", cream: "#fff1d6", tomato: "#ff4b2e", brick: "#c92a1c", sun: "#ffc312", amber: "#f08a00", sky: "#7ccbff", ice: "#dcf2ff", deep: "#2f6bff", night: "#2a1d5c", dusk: "#3d2c7d", pink: "#ff9fc0", mint: "#28c7a0", white: "#ffffff" });
  K.bf = 0; // boil frame, set once per drawn frame
  const jit = (n) => hash(n) * 2 - 1;

  // ---- pen shapes: 3 hand-traced variants that alternate ("line boil") ----
  const trace = (pts, soft, amp, seed) => {
    const q = pts.map((p, i) => [p[0] + jit(seed + i * 3.17) * amp, p[1] + jit(seed + i * 7.31) * amp]), d = new Path2D(), n = q.length;
    if (!soft) { q.forEach((p, i) => (i ? d.lineTo(p[0], p[1]) : d.moveTo(p[0], p[1]))); d.closePath(); return d; }
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = m(q[n - 1], q[0]); d.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const e = m(q[i], q[(i + 1) % n]); d.quadraticCurveTo(q[i][0], q[i][1], e[0], e[1]); } d.closePath(); return d;
  };
  K.shape = (key, mk, soft = true, amp = 1.6) => memo("k" + key + "/" + K.bf, () => trace(mk(), soft, amp, key.length * 13 + K.bf * 57));
  K.ink = (g, d, fill, lw = 9, off = 3.5) => {
    if (fill) { g.save(); g.translate(off, off * 0.8); g.fillStyle = fill; g.fill(d); g.restore(); }
    if (lw) { g.strokeStyle = P.ink; g.lineJoin = "round"; g.lineCap = "round"; g.lineWidth = lw; g.stroke(d); g.save(); g.translate(lw * 0.18, lw * 0.26); g.lineWidth = lw * 0.8; g.stroke(d); g.restore(); }
  };
  const rrect = (x, y, w, h, r, k = 5) => [].concat(arc(x + w - r, y + r, r, r, -Math.PI / 2, 0, k), [[x + w, y + h / 2]], arc(x + w - r, y + h - r, r, r, 0, Math.PI / 2, k), [[x + w / 2, y + h]], arc(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, k), [[x, y + h / 2]], arc(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, k), [[x + w / 2, y]]);
  K.rrect = rrect;
  K.oval = (g, x, y, rx, ry, fill, lw, off) => K.ink(g, K.shape(`o${Math.round(x)},${Math.round(y)},${Math.round(rx)},${Math.round(ry)}`, () => arc(x, y, rx * 1.035, ry * 1.035, 0, Math.PI * 2, 14).slice(0, -1), true, Math.min(1.4, rx * 0.04)), fill, lw, off);
  K.line = (g, pts, lw, col = P.ink) => { g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = lw; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else pts.slice(1).forEach((p) => g.lineTo(p[0], p[1])); g.stroke(); };
  // rubber-hose limb
  K.limb = (g, a, b, bend, w, col) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, c = [mx - (dy / L) * bend, my + (dx / L) * bend]; K.line(g, [a, c, b], w + 13); K.line(g, [a, c, b], w, col); };
  // Ben-Day dots — one size, so it stays flat print, never a gradient
  K.dots = (col, gap = 18, r = 4.6) => memo(`dots${col}${gap}${r}`, () => { const c = document.createElement("canvas"); c.width = c.height = gap * 2; const g = c.getContext("2d"); g.fillStyle = col; [[0.5, 0.5], [1.5, 1.5]].forEach(([x, y]) => { g.beginPath(); g.arc(x * gap, y * gap, r, 0, 7); g.fill(); }); return c; });
  K.dotFill = (g, d, col, gap, r) => { g.fillStyle = g.createPattern(K.dots(col, gap, r), "repeat"); g.fill(d); };
  K.star = (g, x, y, r, n, fill, rot = 0, inner = 0.62, lw = 9) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(r / 100, r / 100); K.ink(g, K.shape(`star${n},${inner}`, () => { const q = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, k = i % 2 ? inner * 100 : 100 * (0.86 + hash(i * 3.1) * 0.24); q.push([Math.cos(a) * k, Math.sin(a) * k]); } return q; }, false, 2), fill, (lw * 100) / Math.max(20, r), 0); g.restore(); };

  // ---- lettering: Space Grotesk Bold outlines, warped as one block, inked and extruded ----
  const block = (s, tr) => memo(`blk${s}${tr}`, () => { let x = 0; const L = []; for (const ch of s) { const G = GLYPHS[ch]; const rings = G.c.map((c) => { const o = []; c.forEach((p, i) => { const q = c[(i + 1) % c.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(d / 0.12)); for (let j = 0; j < n; j++) o.push([x + lerp(p[0], q[0], j / n), lerp(p[1], q[1], j / n)]); }); return o; }); L.push({ ch, rings, x, w: G.w }); x += G.w + tr; } return { L, w: x - tr }; });
  K.tw = (s, size, tr = -0.03) => block(s, tr).w * size;
  /* warp(u, v) gets u 0..1 across the word, v = height in cap units (0 baseline, −0.7 cap) and returns [dx, dy, scaleY] in em.
     fx(i, n) → {hide, dx, dy, r, s, sy, fill} animates single letters. */
  K.title = (g, s, x, y, size, o = {}) => {
    const tr = o.tr ?? -0.03, B = block(s, tr), lw = o.lw ?? Math.max(7, size * 0.05), ex = o.ex ?? [size * 0.05, size * 0.07], ox = o.align === "c" ? -B.w / 2 : o.align === "r" ? -B.w : 0;
    const items = B.L.map((l, i) => {
      if (l.ch === " ") return null; const f = (o.fx && o.fx(i, B.L.length, l.ch)) || {}; if (f.hide) return null;
      const d = memo(`gl${s}|${i}|${tr}|${o.wk || ""}`, () => { const p = new Path2D(), cx = l.x + l.w / 2; l.rings.forEach((r) => { r.forEach((q, j) => { let X = q[0], Y = q[1]; if (o.warp) { const w = o.warp(X / B.w, Y); X += w[0]; Y = Y * (w[2] ?? 1) + w[1]; } j ? p.lineTo(X - cx, Y) : p.moveTo(X - cx, Y); }); p.closePath(); }); return p; });
      return { d, cx: (l.x + l.w / 2 + ox) * size, f, l };
    }).filter(Boolean);
    const put = (it, dx, dy, fn) => { g.save(); g.translate(x + it.cx + (it.f.dx || 0) + dx, y + (it.f.dy || 0) + dy); if (it.f.r) g.rotate(it.f.r); g.scale((it.f.s ?? 1) * size, (it.f.sy ?? it.f.s ?? 1) * size); fn(it.d); g.restore(); };
    g.lineJoin = "round";
    if (ex[0] || ex[1]) { const n = Math.ceil(Math.hypot(ex[0], ex[1]) / 5); for (let k = n; k > 0; k--) items.forEach((it) => put(it, (ex[0] * k) / n, (ex[1] * k) / n, (d) => { g.fillStyle = g.strokeStyle = o.exCol || P.ink; g.lineWidth = (lw * 1.5) / size; g.stroke(d); g.fill(d); })); }
    items.forEach((it) => put(it, 0, 0, (d) => { g.strokeStyle = P.ink; g.lineWidth = (lw * 2) / size; g.stroke(d); }));
    items.forEach((it) => put(it, 0, 0, (d) => { g.fillStyle = it.f.fill || o.fill || P.sun; g.fill(d); }));
  };
  K.text = (g, s, x, y, size, col = P.ink, w = 700, align = "left") => { g.font = `${w} ${size}px "Space Grotesk"`; g.textAlign = align; g.fillStyle = col; g.fillText(s, x, y); };
  K.caption = (g, lines, x, y, size, o = {}) => { g.font = `600 ${size}px "Space Grotesk"`; const w = Math.max(...lines.map((l) => g.measureText(l).width)) + size * 1.1, h = lines.length * size * 1.18 + size * 0.75, k = o.k ?? 1; if (k <= 0.01) return; g.save(); g.translate(x, y); g.rotate(o.r ?? -0.02); g.scale(k, k); K.ink(g, K.shape(`cap${Math.round(w)}x${Math.round(h)}`, () => [[0, 3], [w, 0], [w + 4, h], [-3, h - 3]], false, 2), o.fill || P.cream, 9, 0); lines.forEach((l, i) => K.text(g, l, size * 0.55, size * 1.18 + i * size * 1.18, size, o.col || P.ink, 600)); g.restore(); };

  // =====================================================================
  // The suitcase. Origin = ground between the feet. Faces right.
  // =====================================================================
  const eye = (g, x, y, o, side) => {
    const op = o.open ?? 1, rx = 31, ry = 41;
    if (o.shades) return;
    if (op < 0.16) { K.line(g, [[x - 26, y + 6], [x, y + (o.happy ? -16 : 18)], [x + 26, y + 6]], 10); return; }
    g.save(); g.translate(x, y); g.scale(1, Math.min(1.25, op)); K.oval(g, 0, 0, rx, ry, P.white, 8, 0); g.beginPath(); g.ellipse(0, 0, rx - 3, ry - 3, 0, 0, 7); g.clip();
    const pr = o.pupil ?? 14; g.fillStyle = P.ink; g.beginPath(); g.ellipse((o.lx ?? 0.4) * 17, (o.ly ?? 0) * 24, pr, pr * 1.15, 0, 0, 7); g.fill(); g.fillStyle = P.white; g.beginPath(); g.arc((o.lx ?? 0.4) * 17 + 4, (o.ly ?? 0) * 24 - 6, pr * 0.32, 0, 7); g.fill(); g.restore();
    if (o.brow !== undefined) K.line(g, [[x - 24, y - 50 - (side ? -o.brow : o.brow) * 12 - (o.up || 0)], [x + 24, y - 50 + (side ? -o.brow : o.brow) * 12 - (o.up || 0)]], 10);
  };
  const mouth = (g, m, t) => {
    const y = -152;
    if (m === "zip") { K.line(g, [[-60, y], [74, y]], 8); for (let i = -52; i < 70; i += 15) K.line(g, [[i, y - 7], [i, y + 7]], 5); K.ink(g, K.shape("puller", () => rrect(66, y - 6, 16, 28, 5, 2), true, 0.6), P.amber, 6, 0); }
    else if (m === "smile") { K.line(g, [[-34, y - 4], [14, y + 38], [62, y - 8]], 10); }
    else if (m === "grin") { K.ink(g, K.shape("grin", () => [[-44, y - 12], [10, y - 6], [66, y - 14], [56, y + 24], [12, y + 46], [-32, y + 26]], true, 1), P.brick, 8, 0); K.ink(g, K.shape("teeth", () => [[-32, y - 8], [54, y - 10], [48, y + 8], [-26, y + 8]], true, 0.6), P.white, 0, 0); }
    else if (m === "flat") K.line(g, [[-20, y + 6], [14, y + 1], [46, y + 8]], 9);
    else if (m === "sad") K.line(g, [[-26, y + 22], [12, y - 14], [50, y + 18]], 10);
    else if (m === "grit") { K.ink(g, K.shape("grit", () => rrect(-44, y - 18, 106, 42, 14, 3), true, 1), P.white, 8, 0); for (let i = -22; i < 56; i += 21) K.line(g, [[i, y - 16], [i, y + 20]], 5); K.line(g, [[-42, y + 2], [60, y + 2]], 5); }
    else if (m === "scream") { const k = 1 + 0.08 * Math.sin(t * 70); g.save(); g.translate(10, y + 14); g.scale(1, k); K.oval(g, 0, 8, 40, 40, P.brick, 9, 0); K.oval(g, 0, 28, 22, 13, P.pink, 0, 0); g.restore(); }
  };
  K.suitcase = (g, o) => {
    const s = o.s ?? 1, d = o.dir ?? 1, sq = o.sq ?? 1, t = o.t || 0, f = o.face || {}, H = o.hip ?? 74;
    g.save(); g.translate(o.x, o.y); g.scale(d * s, s);
    const bob = o.bob || 0, tilt = o.r || 0, cx = 0, cy = -H + bob;
    // spin turns the whole body about its middle
    if (o.spin) { g.translate(0, -190); g.rotate(o.spin); g.translate(0, 190); }
    const tf = (x, y) => { const X = (x / Math.sqrt(sq)) , Y = y * sq; const c = Math.cos(tilt), n = Math.sin(tilt); return [cx + X * c - Y * n, cy + X * n + Y * c]; };
    const feet = o.feet || [[-46, 0, 0], [46, 0, 0]], hands = o.hands;
    const shoe = (q, back) => { g.save(); g.translate(q[0], q[1]); g.rotate(q[2] || 0); K.ink(g, K.shape("shoe", () => [[-26, -30], [4, -34], [22, -20], [52, -14], [58, 0], [-28, 1]], true, 1), back ? P.brick : P.tomato, 8, 2); K.line(g, [[-24, 1], [54, 1]], 9, P.ink); g.restore(); };
    const glove = (q) => { g.save(); g.translate(q[0], q[1]); K.oval(g, 0, 0, 21, 20, P.white, 8, 0); g.restore(); };
    // far limbs
    K.limb(g, tf(-34, 6), [feet[0][0] - 4, feet[0][1] - 22], feet[0][3] ?? -14, 15, P.amber); shoe(feet[0], true);
    if (hands) { K.limb(g, tf(60, -96), hands[1], hands[1][2] ?? 24, 13, P.amber); glove(hands[1]); }
    // body
    g.save(); g.translate(cx, cy); g.rotate(tilt); g.scale(1 / Math.sqrt(sq), sq);
    const jaw = o.jaw || 0;
    // handle
    const top = () => {
      K.line(g, [[-38, -240], [-34, -286], [38, -286]], 25); K.line(g, [[36, -286], [40, -262], [40, -240]], 25); K.line(g, [[-38, -240], [-34, -286], [38, -286]], 11, P.brick); K.line(g, [[36, -286], [40, -262], [40, -240]], 11, P.brick);
    };
    const bodyD = K.shape("body", () => rrect(-104, -242, 208, 246, 34, 4), true, 1.8);
    if (jaw < 0.02) {
      top(); K.ink(g, bodyD, P.sun, 11, 4);
      g.save(); g.clip(bodyD); g.fillStyle = P.amber; g.fillRect(-120, -34, 260, 60); K.line(g, [[-110, -36], [120, -36]], 7); g.restore();
      [[-98, -236], [98, -236], [-98, -2], [98, -2]].forEach(([x, y], i) => { g.save(); g.clip(bodyD); K.ink(g, K.shape("cn" + i, () => arc(x, y, 34, 34, 0, Math.PI * 2, 9).slice(0, -1), true, 1), P.brick, 7, 0); g.restore(); });
      K.ink(g, bodyD, null, 11);
      eye(g, -22, -196, f, 0); eye(g, 48, -196, f, 1);
      if (f.shades) { K.line(g, [[-104, -212], [92, -206]], 11); [[-28, 0], [52, 1]].forEach(([x, i]) => { K.ink(g, K.shape("sh" + i, () => [[x - 38, -218], [x + 36, -216], [x + 32, -176], [x + 2, -160], [x - 30, -176]], true, 1), P.ink, 8, 0); K.line(g, [[x - 18, -204], [x - 4, -204]], 7, P.sky); }); }
      if (f.blush) [[-62, 0], [84, 1]].forEach(([x]) => K.oval(g, x, -150, 15, 9, P.pink, 0, 0));
      mouth(g, f.mouth || "zip", t);
      // travel sticker
      g.save(); g.translate(-58, -74); g.rotate(-0.2); K.oval(g, 0, 0, 25, 22, P.sky, 6, 0); K.text(g, "GO", 0, 8, 22, P.ink, 700, "center"); g.restore();
    } else {
      // open like a mouth: hinge at the back, lid carries the eyes
      const low = K.shape("low", () => [[-104, -128], [104, -128], [104, -20], [76, 4], [-76, 4], [-104, -20]].flatMap((q, i, A) => [q, [(q[0] + A[(i + 1) % 6][0]) / 2, (q[1] + A[(i + 1) % 6][1]) / 2]]), true, 1.6);
      g.save(); g.translate(-100, -126); g.rotate(-jaw); g.translate(100, 126); K.ink(g, K.shape("inlid", () => [[-100, -130], [100, -130], [92, -96], [-92, -96]], false, 1), P.brick, 8, 0); g.restore();
      K.ink(g, K.shape("throat", () => [[-98, -128], [98, -128], [80, -100], [-80, -100]], false, 1), P.brick, 9, 0);
      K.ink(g, low, P.sun, 11, 4); K.line(g, [[-100, -36], [102, -36]], 7);
      g.save(); g.translate(-100, -126); g.rotate(-jaw); g.translate(100, 126); top(); K.ink(g, K.shape("lid", () => rrect(-104, -242, 208, 116, 30, 4), true, 1.6), P.sun, 11, 4); eye(g, -22, -190, f, 0); eye(g, 48, -190, f, 1); g.restore();
    }
    g.restore();
    // near limbs
    K.limb(g, tf(30, 6), [feet[1][0] - 4, feet[1][1] - 22], feet[1][3] ?? -14, 15, P.sun); shoe(feet[1]);
    if (hands) { K.limb(g, tf(-84, -92), hands[0], hands[0][2] ?? -26, 13, P.sun); glove(hands[0]); }
    g.restore();
  };
  // canned poses
  K.run = (ph, big = 1) => ({ feet: [0, Math.PI].map((o) => { const a = ph + o; return [Math.cos(a) * 88 * big + 6, -Math.max(0, Math.sin(a)) * 78 * big, Math.sin(a) > 0 ? 0.7 : -0.12, -30]; }), hands: [[-150 + Math.cos(ph) * 40, -178 + Math.sin(ph) * 46, -34], [150 - Math.cos(ph) * 30, -190 - Math.sin(ph) * 46, 34]], bob: -Math.abs(Math.sin(ph)) * 26, r: 0.16 });
  K.leap = (k) => ({ feet: [[lerp(-130, -40, k), lerp(-60, -30, k), 0.9, -10], [lerp(110, 60, k), lerp(-96, -10, k), -0.5, -20]], hands: [[-170, -300 + k * 60, -20], [180, -330 + k * 90, 20]], r: lerp(-0.12, 0.1, k) });

  // =====================================================================
  // Cirro, the cloud. Origin = centre.
  // =====================================================================
  K.cloudPts = (w = 1, h = 1, wob = 0) => { const L = [[-150, 38, 62], [-104, -34, 72], [-22, -84, 86], [74, -58, 78], [140, 18, 70], [86, 66, 58], [0, 78, 60], [-84, 76, 54]], q = []; for (let a = 0; a < 120; a++) { const A = (a / 120) * Math.PI * 2, cx = Math.cos(A), cy = Math.sin(A); let r = 0; L.forEach((c, i) => { const X = c[0], Y = c[1], R = c[2] * (1 + 0.05 * Math.sin(wob + i * 1.7)), b = X * cx + Y * cy, D = b * b - (X * X + Y * Y - R * R); if (D >= 0) r = Math.max(r, b + Math.sqrt(D)); }); q.push([cx * r * w, cy * r * h]); } return q; };
  K.cloud = (g, o) => {
    const s = o.s ?? 1, d = o.dir ?? 1, f = o.face || {}, t = o.t || 0; g.save(); g.translate(o.x, o.y); g.rotate(o.r || 0); g.scale(d * s * (o.sx ?? 1), s * (o.sy ?? 1));
    if (o.speed) for (let i = 0; i < 4; i++) { const y = -70 + i * 46, L = o.speed * (150 + hash(i + K.bf) * 130); K.line(g, [[-170 - i * 8, y], [-170 - L, y + 6]], 15); K.line(g, [[-172, y], [-164 - L, y + 6]], 6, P.ice); }
    const q = K.cloudPts(1, 1, t * 5), D = new Path2D(); q.forEach((p, i) => (i ? D.lineTo(p[0], p[1]) : D.moveTo(p[0], p[1]))); D.closePath();
    K.ink(g, D, o.fill || P.white, 12, 0); g.save(); g.clip(D); g.fillStyle = P.sky; g.beginPath(); g.ellipse(10, 178, 260, 92, 0.04, 0, 7); g.fill(); g.restore(); K.ink(g, D, null, 12);
    // cirrus curl
    K.line(g, [[-14, -164], [-20, -226], [40, -214]], 13); K.line(g, [[40, -214], [66, -196], [36, -186]], 12);
    const ey = -8 + (f.ey || 0);
    if (f.happy) [[-14, 0], [74, 1]].forEach(([x]) => K.line(g, [[x - 24, ey + 8], [x, ey - 28], [x + 24, ey + 8]], 12));
    else [[-14, 0], [74, 1]].forEach(([x, i]) => { const op = f.open ?? 1; g.save(); g.translate(x, ey); g.scale(1, op); g.fillStyle = P.ink; g.beginPath(); g.ellipse((f.lx || 0) * 8, (f.ly || 0) * 8, 17, 25, 0, 0, 7); g.fill(); g.fillStyle = P.white; g.beginPath(); g.arc((f.lx || 0) * 8 + 5, (f.ly || 0) * 8 - 9, 7, 0, 7); g.fill(); g.restore(); if (f.brow !== undefined) K.line(g, [[x - 20, ey - 44 + (i ? -f.brow : f.brow) * -10], [x + 20, ey - 44 + (i ? -f.brow : f.brow) * 10]], 10); });
    [[-58], [118]].forEach(([x]) => K.oval(g, x, 30, 18, 11, P.pink, 0, 0));
    const m = f.mouth ?? 0.4; if (m < 0.1) K.line(g, [[6, 32], [30, 52], [56, 30]], 10); else { g.save(); g.translate(30, 34 + m * 14); g.scale(0.7 + m * 0.75, m); K.ink(g, K.shape("cmouth", () => [[-46, -30], [0, -26], [46, -30], [40, 18], [0, 44], [-40, 18]], true, 1), P.brick, 10, 0); K.oval(g, 0, 24, 24, 13, P.pink, 0, 0); g.restore(); }
    g.restore();
  };

  // =====================================================================
  // Tab monster. Origin = ground centre.
  // =====================================================================
  K.tab = (g, o) => {
    const s = o.s ?? 1, c = o.col || P.cream, k = o.bite ?? 0.5, p = o.ph || 0; g.save(); g.translate(o.x, o.y); g.rotate(o.r || 0); g.scale(s * (o.dir || 1), s * (o.sy || 1));
    [0, 1].forEach((i) => { const a = p + i * Math.PI; K.line(g, [[-40 + i * 80, -50], [-40 + i * 80 + Math.cos(a) * 26, -26], [-40 + i * 80 + Math.cos(a) * 44, -Math.max(0, Math.sin(a)) * 26]], 14); });
    g.translate(0, -44 - Math.abs(Math.sin(p)) * 14);
    K.ink(g, K.shape("tabear", () => [[-132, -200], [-122, -246], [-104, -262], [16, -262], [36, -246], [46, -200]], false, 2), o.head || P.sky, 10, 3);
    K.ink(g, K.shape("tabbody", () => rrect(-130, -214, 262, 214, 20, 3), true, 2), c, 11, 4);
    K.line(g, [[-128, -172], [130, -172]], 8);
    if (o.label) K.text(g, o.label, -108, -224, 29, P.ink, 700);
    K.line(g, [[92, -202], [112, -184]], 8); K.line(g, [[112, -202], [92, -184]], 8);
    [[-34, 0], [48, 1]].forEach(([x, i]) => { K.oval(g, x, -128, 25, 25, P.white, 8, 0); g.fillStyle = P.ink; g.beginPath(); g.arc(x + 9, -124, 9, 0, 7); g.fill(); K.line(g, [[x - 32, -166 + (i ? 26 : 2)], [x + 32, -166 + (i ? 2 : 26)]], 13); });
    const mh = 20 + k * 58; g.save(); g.translate(8, -88); const M = new Path2D(); M.moveTo(-96, 0); for (let i = 0; i < 7; i++) { M.lineTo(-96 + (i + 0.5) * 28, 20); M.lineTo(-96 + (i + 1) * 28, 0); } M.lineTo(96, mh); for (let i = 6; i >= 0; i--) { M.lineTo(-96 + (i + 0.5) * 28, mh - 20); M.lineTo(-96 + i * 28, mh); } M.closePath(); K.ink(g, M, P.brick, 8, 0); g.restore();
    g.restore();
  };
  // App brick with a scowl
  K.app = (g, o) => { const s = o.s ?? 1; g.save(); g.translate(o.x, o.y); g.rotate(o.r || 0); g.scale(s * (o.sx || 1), s * (o.sy || 1)); K.ink(g, K.shape("appb", () => rrect(-84, -84, 168, 168, 40, 4), true, 2), o.col, 11, 4); E.at(g, 0, 20, 0, 0.82, () => I[o.ic](g, P.white, P.cream, P.ink)); K.line(g, [[-52, -62], [-12, -44]], 12); K.line(g, [[52, -62], [12, -44]], 12); g.restore(); };
  K.puff = (g, x, y, r, k, col = P.cream) => { if (k <= 0 || k >= 1) return; const n = 6; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + hash(r + i), R = r * (0.35 + E.out(k) * 0.9), q = r * 0.42 * (1 - k); K.oval(g, x + Math.cos(a) * R, y + Math.sin(a) * R * 0.8, Math.max(2, Math.round(q / 3) * 3), Math.max(2, Math.round(q / 3) * 3), col, 7, 0); } };
})();
