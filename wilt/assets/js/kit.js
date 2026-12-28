/* WILT · drawing kit. Flat paper, cut with scissors: soft curves, no gradients, shadows or textures.
   Letters are soft and can bend at the stem, so words can literally wilt. */
(function () {
  const C = { LILAC: "#CDBBF7", FOREST: "#143D2E", LEAF: "#2E9E5B", BUTTER: "#FFDF6B", PINK: "#FF7FB0", MILK: "#FFF8EA", WATER: "#4F6DF5", FOAM: "#8EA4FF", DUSK: "#BCA6F0" };
  const { FOREST, LEAF, BUTTER, PINK, MILK, LILAC, WATER } = C, W = 1080, H = 1920, B = 60 / 108;
  // ── numbers ──
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), mix = (a, b, p) => a + (b - a) * p;
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, jit = (n) => hash(n) * 2 - 1;
  const E = { lin: (p) => p, in2: (p) => p * p, in3: (p) => p ** 3, out3: (p) => 1 - (1 - p) ** 3, out5: (p) => 1 - (1 - p) ** 5, io: (p) => p * p * p * (p * (6 * p - 15) + 10), sin: (p) => .5 - .5 * Math.cos(Math.PI * p) };
  const ez = (t, a, d, e = "io") => E[e](clamp((t - a) / d));
  const sp = (t, t0, f = 1.7, d = 5) => { const x = t - t0; if (x <= 0) return 0; const w = 6.2832 * f; return 1 - Math.exp(-d * x) * (Math.cos(w * x) + (d / w) * Math.sin(w * x)); };
  const ring = (t, t0, f = 2, d = 4) => { const x = t - t0; return x <= 0 ? 0 : Math.exp(-d * x) * Math.sin(6.2832 * f * x); };
  const keys = (t, a) => { if (t <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (t <= a[i][0]) return mix(a[i - 1][1], a[i][1], E[a[i][2] || "io"]((t - a[i - 1][0]) / (a[i][0] - a[i - 1][0]))); return a[a.length - 1][1]; };
  // ── paper ──
  let g; const use = (c) => { g = c; }, ctx = () => g;
  const at = (x, y, r, sx, sy, fn) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(sx, sy === undefined ? sx : sy); fn(); g.restore(); };
  const fill = (c, rule) => { g.fillStyle = c; g.fill(rule || "nonzero"); };
  // closed smooth curve through points (a third value of 1 = a sharp tip)
  function curve(p) {
    const n = p.length; g.moveTo(p[0][0], p[0][1]);
    for (let i = 0; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n], k = 1 / 6, s1 = b[2] ? 0 : k, s2 = c[2] ? 0 : k; g.bezierCurveTo(b[0] + (c[0] - a[0]) * s1, b[1] + (c[1] - a[1]) * s1, c[0] - (d[0] - b[0]) * s2, c[1] - (d[1] - b[1]) * s2, c[0], c[1]); }
    g.closePath();
  }
  const cut = (p, c) => { g.beginPath(); curve(p); fill(c); };
  const pebble = (x, y, rx, ry, c, seed = 1, n = 9, w = .07) => cut(Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, k = 1 + jit(seed + i * 1.7) * w; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; }), c);
  const soft = (pts, r) => { const n = pts.length; pts.forEach((b, i) => { const a = pts[(i - 1 + n) % n], c = pts[(i + 1) % n], da = Math.hypot(a[0] - b[0], a[1] - b[1]), dc = Math.hypot(c[0] - b[0], c[1] - b[1]), ka = Math.min(r, da * .5) / (da || 1), kc = Math.min(r, dc * .5) / (dc || 1); g[i ? "lineTo" : "moveTo"](b[0] + (a[0] - b[0]) * ka, b[1] + (a[1] - b[1]) * ka); g.quadraticCurveTo(b[0], b[1], b[0] + (c[0] - b[0]) * kc, b[1] + (c[1] - b[1]) * kc); }); g.closePath(); };
  const slab = (x, y, w, h, c, r = 30, seed = 1, a = 7) => { g.beginPath(); soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map((q, i) => [q[0] + jit(seed + i) * a, q[1] + jit(seed + 9 + i) * a]), r); fill(c); };
  const vine = (p, w, c) => { g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length; i++) g.lineTo(...p[i]); g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.strokeStyle = c; g.stroke(); };

  // ── the soft alphabet ── s = scissor gap, c = corner taken off round letters; returns [outline, ...holes]
  const ADV = { I: .36, "1": .4, ".": .26, "!": .3, "'": .2, " ": .28, M: .92, W: .96, T: .66, L: .58, E: .6, F: .58, S: .64, Y: .72, A: .76, O: .8, G: .78, H: .74, N: .76, V: .74, K: .74, D: .74, R: .72, B: .7, P: .68, "9": .66 };
  const adv = (c) => ADV[c] || .7;
  const slit = (x1, y1, x2, y2, a, b) => { const l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l, ny = (x2 - x1) / l, mx = mix(x1, x2, .4), my = mix(y1, y2, .4); return [[x1, y1, 1], [mx + nx * a, my + ny * a], [x2, y2, 1], [mx - nx * b, my - ny * b]]; }; // a leaf-shaped cut-out
  const G = {
    A: (w, h, s) => [[[w * .3, 0], [w * .7, 0], [w, h], [w * .64, h], [w * .56, h * .8], [w * .44, h * .8], [w * .36, h], [0, h]], slit(w * .5, h * .2, w * .5, h * .62, s * .8, s * .8)],
    B: (w, h, s) => [[[0, 0], [w * .66, 0], [w * .96, h * .1], [w * .94, h * .4], [w * .78, h * .5], [w, h * .6], [w, h * .92], [w * .68, h], [0, h]], slit(w * .3, h * .3, w * .7, h * .27, s * .6, s * .6), slit(w * .3, h * .72, w * .74, h * .74, s * .6, s * .6)],
    D: (w, h, s) => [[[0, 0], [w * .55, 0], [w, h * .16], [w, h * .84], [w * .55, h], [0, h]], slit(w * .46, h * .2, w * .48, h * .8, s, s * .7)],
    E: (w, h, s) => [[[0, 0], [w, 0], [w * .96, h * .27], [w * .5, h * .3], [w * .5, h * .4], [w * .9, h * .39], [w * .9, h * .61], [w * .5, h * .6], [w * .5, h * .7], [w, h * .72], [w, h], [0, h]]],
    F: (w, h, s) => [[[0, 0], [w, 0], [w * .97, h * .28], [w * .52, h * .3], [w * .52, h * .42], [w * .92, h * .41], [w * .9, h * .67], [w * .52, h * .67], [w * .52, h], [0, h]]],
    G: (w, h, s) => [[[w * .42, 0], [w * .94, h * .06], [w * .97, h * .31], [w * .58, h * .29], [w * .4, h * .5], [w * .54, h * .72], [w * .62, h * .66], [w * .5, h * .62], [w * .52, h * .44], [w, h * .43], [w, h * .9], [w * .5, h], [w * .1, h * .92], [0, h * .5], [w * .08, h * .1]]],
    H: (w, h, s) => [[[0, 0], [w * .37, 0], [w * .4, h * .36], [w * .6, h * .36], [w * .63, 0], [w, 0], [w, h], [w * .63, h], [w * .6, h * .65], [w * .4, h * .65], [w * .37, h], [0, h]]],
    I: (w, h) => [[[0, 0], [w, 0], [w * .94, h * .5], [w, h], [0, h], [w * .06, h * .5]]],
    K: (w, h) => [[[0, 0], [w * .4, 0], [w * .41, h * .34], [w * .62, 0], [w, 0], [w * .74, h * .48], [w, h], [w * .6, h], [w * .42, h * .66], [w * .4, h], [0, h]]],
    L: (w, h) => [[[0, 0], [w * .52, 0], [w * .52, h * .68], [w, h * .66], [w, h], [0, h]]],
    M: (w, h) => [[[w * .04, 0], [w * .3, 0], [w * .5, h * .42], [w * .7, 0], [w * .96, 0], [w, h], [w * .71, h], [w * .69, h * .52], [w * .56, h * .84], [w * .44, h * .84], [w * .31, h * .52], [w * .29, h], [0, h]]],
    N: (w, h) => [[[0, 0], [w * .36, 0], [w * .65, h * .5], [w * .64, 0], [w, 0], [w, h], [w * .64, h], [w * .35, h * .5], [w * .36, h], [0, h]]],
    O: (w, h, s) => [[[w * .5, 0], [w * .92, h * .1], [w, h * .5], [w * .92, h * .9], [w * .5, h], [w * .08, h * .9], [0, h * .5], [w * .08, h * .1]], slit(w * .52, h * .22, w * .48, h * .78, s * 1.1, s * 1.1)],
    P: (w, h, s) => [[[0, 0], [w * .66, 0], [w, h * .1], [w, h * .58], [w * .66, h * .68], [w * .5, h * .68], [w * .5, h], [0, h]], slit(w * .36, h * .34, w * .76, h * .33, s * .7, s * .7)],
    R: (w, h, s) => [[[0, 0], [w * .66, 0], [w * .98, h * .1], [w * .96, h * .5], [w * .78, h * .6], [w, h], [w * .62, h], [w * .46, h * .7], [w * .44, h], [0, h]], slit(w * .34, h * .33, w * .72, h * .31, s * .65, s * .65)],
    S: (w, h, s) => [[[w * .45, 0], [w * .95, h * .04], [w * .94, h * .3], [w * .5, h * .27], [w * .5, h * .33], [w * .9, h * .42], [w, h * .72], [w * .84, h * .95], [w * .45, h], [w * .02, h * .95], [w * .04, h * .69], [w * .5, h * .73], [w * .5, h * .66], [w * .1, h * .57], [0, h * .28], [w * .14, h * .05]]],
    T: (w, h) => [[[0, 0], [w, 0], [w, h * .32], [w * .7, h * .32], [w * .72, h], [w * .28, h], [w * .3, h * .32], [0, h * .32]]],
    U: (w, h) => [[[0, 0], [w * .38, 0], [w * .4, h * .62], [w * .6, h * .62], [w * .62, 0], [w, 0], [w, h * .72], [w * .72, h], [w * .28, h], [0, h * .72]]],
    V: (w, h) => [[[0, 0], [w * .4, 0], [w * .5, h * .55], [w * .6, 0], [w, 0], [w * .7, h], [w * .3, h]]],
    W: (w, h) => [[[0, 0], [w * .28, 0], [w * .33, h * .52], [w * .43, h * .16], [w * .57, h * .16], [w * .67, h * .52], [w * .72, 0], [w, 0], [w * .86, h], [w * .58, h], [w * .5, h * .68], [w * .42, h], [w * .14, h]]],
    X: (w, h) => [[[0, 0], [w * .38, 0], [w * .5, h * .27], [w * .62, 0], [w, 0], [w * .76, h * .5], [w, h], [w * .62, h], [w * .5, h * .73], [w * .38, h], [0, h], [w * .24, h * .5]]],
    Y: (w, h) => [[[0, 0], [w * .39, 0], [w * .5, h * .32], [w * .61, 0], [w, 0], [w * .7, h * .6], [w * .7, h], [w * .3, h], [w * .3, h * .6]]],
    C: (w, h) => [[[w * .45, 0], [w * .95, h * .06], [w * .96, h * .33], [w * .58, h * .3], [w * .42, h * .5], [w * .58, h * .7], [w * .97, h * .66], [w * .95, h * .94], [w * .45, h], [w * .08, h * .9], [0, h * .5], [w * .08, h * .1]]],
    "1": (w, h) => [[[w * .3, 0], [w, 0], [w, h], [w * .34, h], [w * .36, h * .34], [0, h * .36], [0, h * .16]]],
    "9": (w, h, s) => [[[w * .5, 0], [w * .92, h * .1], [w, h * .45], [w * .86, h * .9], [w * .5, h], [w * .1, h * .97], [w * .1, h * .7], [w * .5, h * .72], [w * .56, h * .64], [w * .1, h * .58], [0, h * .32], [w * .1, h * .08]], slit(w * .5, h * .2, w * .48, h * .48, s * .8, s * .8)],
    ".": (w, h) => [[[w * .5, h * .7], [w, h * .74], [w * .96, h], [w * .1, h], [0, h * .76]]],
    "!": (w, h) => [[[0, 0], [w, 0], [w * .84, h * .64], [w * .2, h * .64]], [[w * .5, h * .72], [w * .96, h * .78], [w * .9, h], [w * .12, h], [w * .06, h * .78]]],
    "'": (w, h) => [[[0, 0], [w, 0], [w * .8, h * .32], [w * .2, h * .34]]],
  };
  // bend = total lean in radians, spread along the letter like a stem
  function glyph(ch, x, y, w, h, col, seed, bend = 0, rim = null, rw = 22) {
    const f = G[ch]; if (!f || w < 1 || h < 1) return;
    const s = Math.min(h * .085, w * .13), am = Math.min(w, h) * .013, r = Math.min(w, h) * .13, k = Math.abs(bend) < .004 ? 0 : bend;
    const wp = (px, py) => { if (!k) return [x + px, y + py]; const u = (h - py) / h, a = k * u, R = h / k, o = px - w / 2; return [x + w / 2 + R * (1 - Math.cos(a)) + o * Math.cos(a), y + h - R * Math.sin(a) + o * Math.sin(a)]; };
    g.beginPath();
    f(w, h, s).forEach((p, q) => {
      const P = p.map((v, i) => [v[0] + jit(seed + q * 31 + i * 1.7) * am, v[1] + jit(seed + q * 17 + 90 + i * 2.9) * am, v[2]]);
      if (q && ch !== "!") { const V = P.map((v) => [...wp(v[0], v[1]), v[2]]); curve(V); return; }
      const M = []; P.forEach((v, i) => { const b = P[(i + 1) % P.length], n = k ? Math.max(1, Math.ceil(Math.abs(b[1] - v[1]) / (h * .16))) : 1; for (let j = 0; j < n; j++) M.push([...wp(mix(v[0], b[0], j / n), mix(v[1], b[1], j / n))]); });
      soft(M, r);
    });
    if (rim) { g.lineWidth = rw; g.lineJoin = "round"; g.strokeStyle = rim; g.stroke(); }
    fill(col, "evenodd");
  }
  const textW = (s, h, gap = .05) => [...s].reduce((a, c) => a + adv(c) * h + gap * h, -gap * h);
  // o: color, gap, bend(i), grow(i) from the baseline, dy(i), dx(i), rot(i), sc(i), weight(i), seed
  function word(s, x, y, w, h, o = {}) {
    const gap = o.gap === undefined ? h * .045 : o.gap, a = [...s].map((c, i) => adv(c) * (o.weight ? o.weight(i) : 1)), k = (w - gap * (s.length - 1)) / a.reduce((p, q) => p + q, 0); let cx = x;
    a.forEach((q, i) => {
      const lw = q * k, gr = o.grow ? o.grow(i) : 1, sc = o.sc ? o.sc(i) : 1, X = cx + (o.dx ? o.dx(i) : 0), Y = y + (o.dy ? o.dy(i) : 0); cx += lw + gap;
      if (s[i] === " " || gr <= .01 || sc <= .01) return; const c = typeof o.color === "function" ? o.color(i) : o.color || FOREST;
      at(X + lw / 2, Y + h, o.rot ? o.rot(i) : 0, sc, sc, () => glyph(s[i], -lw / 2, -h * gr, lw, h * gr, c, (o.seed || 1) * 13 + i * 7, o.bend ? o.bend(i) : 0, o.rim, o.rw));
    });
  }
  const line = (s, cx, y, h, o = {}) => { const w = textW(s, h); word(s, cx - w / 2, y, w, h, o); };

  // ── plants ──
  // leaf from its stalk (0,0) pointing up -y; open 0..1 unrolls it
  function leaf(x, y, r, L, wd, col, vein, open = 1, notch = 0) {
    if (open <= .02) return;
    at(x, y, r, L * mix(.35, 1, open), L * mix(.6, 1, open), () => {
      const w = wd * open, R = (d) => [[d * w * .5, -.1], [d * w * .98, -.36], [d * w * .86, -.66], [d * w * .4, -.9]];
      let a = R(1), b = R(-1).reverse();
      if (notch) { const nt = (d) => [[d * w * .5, -.1], [d * w * .98, -.27], [d * w * .97, -.38, 1], [d * w * .36, -.4, 1], [d * w * .97, -.47, 1], [d * w * .84, -.62, 1], [d * w * .3, -.62, 1], [d * w * .72, -.72, 1], [d * w * .34, -.92]]; a = nt(1); b = nt(-1).reverse(); }
      cut([[0, 0, 1], ...a, [0, -1.03, 1], ...b], col);
      if (vein) { g.beginPath(); curve([[-.012, -.02, 1], [-.022, -.5], [0, -.88, 1], [.022, -.5], [.012, -.02, 1]]); fill(vein); }
    });
  }
  // curved stalk: start, base angle (0 = up), length, total bend → end point + end angle
  function stalk(x, y, a, L, k, w, col) {
    const n = 12, p = [[x, y]]; let px = x, py = y, an = a; for (let i = 0; i < n; i++) { an = a + k * ((i + .5) / n) ** 1.4; px += Math.sin(an) * L / n; py -= Math.cos(an) * L / n; p.push([px, py]); }
    if (w) vine(p, w, col); return [px, py, a + k];
  }
  // Gary. (x,y) = middle of the pot's foot; s = 1 → pot ≈ 300 wide.
  // o: droop 0..1, lush 0..1, look, lookY, lid 0..1, mood -1..1, talk 0..1, squash, lean, flower 0..1
  function gary(x, y, s, t, o = {}) {
    const d = o.droop || 0, lu = o.lush || 0, q = o.squash || 0;
    at(x, y, o.lean || 0, s * (1 + q * .5), s * (1 - q), () => {
      const sw = (i) => Math.sin(t * 1.9 + i * 1.3) * .055 * (1 - d * .6), T = -262;
      const S = [[-.95, 250, -.5], [.95, 262, .5], [-.5, 345, -.35], [.52, 335, .4], [.02, 430, .1]].concat(lu > .02 ? [[-1.25, 230, -.4], [1.28, 225, .4], [-.24, 480, -.25], [.3, 470, .3]] : []);
      S.forEach(([a, L, k0], i) => {
        const lx = i > 4 ? clamp(lu * 1.6 - (i - 5) * .2) : 1; if (lx <= .02) return;
        const side = a < 0 ? -1 : 1, bend = mix(k0, side * (2.35 - Math.abs(a) * .55), d) + sw(i), len = L * lx * mix(1, .8, d) * mix(1, 1.12, lu);
        const [ex, ey, ea] = stalk((i - 2) * 9 * (i < 5 ? 1 : .3), T + 14, a * mix(1, .55, d), len, bend, 13, i % 2 ? FOREST : LEAF);
        leaf(ex, ey, ea + side * .1, mix(205, 165, d) * mix(1, 1.14, lu) * mix(.4, 1, lx), mix(.4, .22, d), i % 2 ? FOREST : LEAF, i % 2 ? LEAF : FOREST, 1, i === 2 || i === 3 || i === 4 ? 1 : 0);
      });
      if (o.flower > .01) { const [ex, ey] = stalk(0, T, 0, 520 * clamp(o.flower * 1.3), sw(9), 15, LEAF); blossom(ex, ey, 118 * clamp(o.flower * 1.5 - .5), t * .25, BUTTER, MILK, PINK); }
      // pot
      cut([[-122, 0, 1], [-60, 7], [60, 6], [120, 0, 1], [139, -110], [150, -212, 1], [0, -218], [-150, -212, 1], [-138, -110]], PINK);
      g.beginPath(); soft([[-172, -276], [170, -280], [174, -206], [-168, -202]], 20); fill(o.rim || MILK);
      const lx = (o.look || 0) * 15, ly = (o.lookY || 0) * 11, lid = clamp(o.lid || 0), m = o.mood === undefined ? 0 : o.mood, tk = o.talk || 0;
      [-1, 1].forEach((e) => { const X = e * 46, Y = -124; pebble(X, Y, 27, 31, MILK, 3 + e, 9, .03); pebble(X + lx, Y + ly + 2, 14, 17, FOREST, 5, 8, .03);
        if (lid > .02) { g.save(); g.beginPath(); g.rect(X - 34, Y - 38, 68, 76 * lid); g.clip(); pebble(X, Y, 30, 34, PINK, 3 + e, 9, .03); g.restore(); if (lid < .97 || 1) vine([[X - 27, Y - 34 + 70 * lid + (m < 0 ? -e * 5 : 0)], [X + 27, Y - 34 + 70 * lid + (m < 0 ? e * 5 : 0)]], 6, FOREST); } });
      if (tk > .04) pebble(lx * .4, -62, 17 + 5 * tk, 5 + 17 * tk, FOREST, 8, 9, .05);
      else { g.beginPath(); g.moveTo(-24, -62 - m * 7); g.quadraticCurveTo(0, -62 + m * 19, 24, -62 - m * 7); g.lineWidth = 8; g.lineCap = "round"; g.strokeStyle = FOREST; g.stroke(); }
      if (m > .4) [-1, 1].forEach((e) => pebble(e * 92, -86, 17, 11, BUTTER, 4, 8, .05));
    });
  }
  function blossom(x, y, r, a, col, col2, mid, n = 9) {
    if (r <= 1) return; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) leaf(x, y, a * (k ? 1 : -.6) + (i + k * .5) / n * 6.2832, r * (k ? .8 : 1.12), .3, k ? col : col2, null);
    pebble(x, y, r * .34, r * .34, mid, 4, 10, .05);
  }
  // little neighbours for the windows (0..w, 0..h)
  const PLANTS = [
    (w, h) => { cut([[w * .36, h * .82], [w * .32, h * .45], [w * .5, h * .2], [w * .67, h * .45], [w * .63, h * .82]], LEAF); cut([[w * .64, h * .56], [w * .8, h * .54], [w * .8, h * .36], [w * .9, h * .37], [w * .9, h * .64], [w * .65, h * .68]], LEAF); for (let i = 0; i < 9; i++) vine([[w * (.42 + (i % 3) * .08), h * (.36 + (i / 3 | 0) * .13)], [w * (.42 + (i % 3) * .08), h * (.39 + (i / 3 | 0) * .13)]], 6, MILK); blossom(w * .5, h * .2, w * .1, .3, PINK, MILK, BUTTER, 6); },
    (w, h) => { [[-.3, .6], [-.13, .78], [.03, .9], [.18, .72], [.33, .55]].forEach(([a, l], i) => leaf(w * (.5 + a * .25), h * .86, a, h * .72 * l, .13, i % 2 ? LEAF : FOREST, i % 2 ? BUTTER : LEAF)); },
    (w, h) => { [[-1, .5], [1, .5], [-.4, .62], [.45, .6], [0, .5]].forEach(([a, l], i) => { const [x, y, e] = stalk(w * .5, h * .84, a * .7, h * l * .6, a * .4, 8, FOREST); leaf(x, y, e, w * .34, .46, i % 2 ? FOREST : LEAF, null, 1, 1); }); },
    (w, h) => { [.22, .38, .55, .74].forEach((x, i) => { const n = 4 + i % 3; vine([[w * x, 0], [w * x + 8, h * n * .13]], 6, FOREST); for (let k = 0; k < n; k++) leaf(w * x, h * (.06 + k * .13), 2 + (k % 2) * 2.3, w * .15, .42, k % 2 ? LEAF : FOREST, null); }); },
    (w, h) => { [[-.22, .74], [.02, .92], [.25, .68]].forEach(([a, l], i) => { const [x, y] = stalk(w * (.5 + a * .3), h * .86, a, h * l * .62, a * .4, 9, LEAF); cut([[x - w * .1, y - h * .13, 1], [x - w * .03, y - h * .075, 1], [x, y - h * .15, 1], [x + w * .035, y - h * .075, 1], [x + w * .1, y - h * .13, 1], [x + w * .1, y], [x, y + h * .05], [x - w * .1, y]], [PINK, BUTTER, PINK][i]); leaf(x + a * 40, h * .86, a * 2.4 + .3, h * .34, .18, FOREST, null); }); },
    (w, h) => { vine([[w * .5, h * .86], [w * .47, h * .6], [w * .52, h * .4]], 17, FOREST); for (let i = 0; i < 7; i++) leaf(w * .52, h * .4, -1.9 + i * .63, h * .33, .15, i % 2 ? LEAF : FOREST, null); },
  ];
  const IMG = {};
  function windowPic(code, i, x, y, w, h, t, open) { // centre-x, sill-y
    const L = x - w / 2, T0 = y - h; slab(L - 24, T0 - 24, w + 48, h + 40, MILK, 26, i + 3, 6);
    g.save(); g.beginPath(); soft([[L, T0], [L + w, T0], [L + w, y], [L, y]], 14); g.clip(); g.translate(L, T0); g.fillStyle = [BUTTER, LILAC, WATER, BUTTER, LILAC, WATER][i % 6]; g.fillRect(0, 0, w, h);
    const im = IMG[code];
    if (im) { const k = Math.max(w / im.width, h / im.height); g.drawImage(im, (w - im.width * k) / 2, (h - im.height * k) / 2, im.width * k, im.height * k); }
    else { at(w / 2, h, Math.sin(t * 2.4 + i) * .035 + ring(t, open, 1.5, 3) * .12, 1, Math.max(.01, sp(t, open, 1.6, 4.5)), () => at(-w / 2, -h, 0, 1, 1, () => { PLANTS[i % 6](w, h); })); if (i % 6 !== 3) cut([[w * .3, h * .84], [w * .7, h * .84], [w * .65, h * 1.02], [w * .35, h * 1.02]], [PINK, MILK, PINK, MILK, FOREST, BUTTER][i % 6]);
      const th = 21, tw = textW(code, th); slab(w - tw - 40, 14, tw + 28, th + 24, MILK, 10, i, 2); word(code, w - tw - 26, 26, tw, th); }
    g.restore(); slab(L - 44, y - 2, w + 88, 34, MILK, 14, i + 8, 5);
  }
  G["-"] = (w, h) => [[[0, h * .4], [w, h * .4], [w, h * .64], [0, h * .64]]]; G["2"] = (w, h) => [[[w * .45, 0], [w * .95, h * .1], [w, h * .4], [w * .55, h * .7], [w, h * .7], [w, h], [0, h], [0, h * .72], [w * .52, h * .4], [w * .45, h * .3], [w * .04, h * .36], [w * .06, h * .06]]];
  G["3"] = (w, h) => [[[w * .4, 0], [w * .95, h * .08], [w * .92, h * .42], [w * .76, h * .5], [w, h * .6], [w * .92, h * .92], [w * .4, h], [0, h * .95], [w * .03, h * .68], [w * .5, h * .72], [w * .52, h * .62], [w * .24, h * .6], [w * .24, h * .4], [w * .5, h * .38], [w * .5, h * .28], [w * .03, h * .32], [0, h * .05]]];
  G["4"] = (w, h) => [[[0, 0], [w * .4, 0], [w * .4, h * .42], [w * .58, h * .42], [w * .6, 0], [w, 0], [w, h], [w * .6, h], [w * .6, h * .72], [0, h * .7]]]; G["5"] = (w, h) => [[[0, 0], [w * .95, 0], [w * .93, h * .28], [w * .45, h * .28], [w * .45, h * .36], [w * .9, h * .42], [w, h * .72], [w * .8, h * .96], [w * .4, h], [0, h * .95], [w * .02, h * .69], [w * .5, h * .73], [w * .52, h * .63], [0, h * .6]]];
  G["6"] = (w, h, s) => [[[w * .5, 0], [w * .9, h * .03], [w * .9, h * .3], [w * .5, h * .28], [w * .46, h * .38], [w * .9, h * .44], [w, h * .7], [w * .88, h * .93], [w * .5, h], [w * .1, h * .9], [0, h * .5], [w * .1, h * .1]], slit(w * .5, h * .54, w * .52, h * .82, s * .7, s * .7)];
  // a watering can, spout at 0,0 pointing left-down
  function can(x, y, r, s) {
    at(x, y, r, s, s, () => {
      g.beginPath(); g.ellipse(395, -150, 130, 118, 0, 0, 6.3); g.lineWidth = 40; g.strokeStyle = PINK; g.stroke();
      cut([[190, -80, 1], [214, -290, 1], [330, -302], [452, -290, 1], [476, -40, 1], [330, -30], [196, -40, 1]], PINK); slab(196, -210, 268, 46, MILK, 10, 4, 4);
      cut([[214, -90, 1], [120, -70], [18, -36, 1], [-6, -74, 1], [100, -150], [222, -196, 1]], PINK); cut([[34, 10, 1], [-30, -98, 1], [-62, -70], [-14, 16]], MILK);
    });
  }
  const drop = (x, y, s, col, r = 0) => at(x, y, r, s, s, () => cut([[0, -1.25, 1], [.5, -.3], [.62, .25], [0, .78], [-.62, .25], [-.5, -.3]], col));
  // a sheet of water: wavy top edge at y
  function wave(y, t, col, amp, len, sp0, bottom = H + 400) { g.beginPath(); g.moveTo(-60, bottom); for (let x = -60; x <= W + 60; x += 20) g.lineTo(x, y + Math.sin(x / len + t * sp0) * amp + Math.sin(x / len * .53 - t * sp0 * .7) * amp * .5); g.lineTo(W + 60, bottom); g.closePath(); fill(col); }
  const waveY = (x, y, t, amp, len, sp0) => y + Math.sin(x / len + t * sp0) * amp + Math.sin(x / len * .53 - t * sp0 * .7) * amp * .5;

  window.KIT = { C, W, H, B, clamp, mix, hash, jit, ez, sp, ring, keys, use, ctx, at, fill, curve, cut, pebble, soft, slab, vine, glyph, textW, word, line, leaf, stalk, gary, blossom, windowPic, can, drop, wave, waveY, IMG };
})();
