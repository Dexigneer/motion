/* FLINT · drawing kit
   Everything on screen is a flat, hand-cut shape: no gradients, shadows, glows or textures.
   - "Flint Cut": a typeface drawn for this film. Every letter is a solid block opened with
     knife wedges, and each one can take any width/height without the cuts getting fatter.
   - the spark character, the stones, tools, picture cards and the carved background. */
(function () {
  const INK = "#150A0B", COAL = "#2B1113", OX = "#6B1118", RED = "#FF2E1F", BONE = "#F7E8D9";
  const C = { INK, COAL, OX, RED, BONE };
  const W = 1920, H = 1080, B = 60 / 128;

  // ── numbers ────────────────────────────────────────────────────────────
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const mix = (a, b, p) => a + (b - a) * p;
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const jit = (n) => hash(n) * 2 - 1;
  const EASE = {
    lin: (p) => p,
    in2: (p) => p * p, in3: (p) => p * p * p, in5: (p) => p ** 5,
    out3: (p) => 1 - (1 - p) ** 3, out5: (p) => 1 - (1 - p) ** 5,
    io: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2),
    io5: (p) => (p < 0.5 ? 16 * p ** 5 : 1 - (-2 * p + 2) ** 5 / 2),
    expo: (p) => (p <= 0 ? 0 : 2 ** (10 * p - 10)),
    back: (p) => 2.4 * p ** 3 - 1.4 * p ** 2,
  };
  const ez = (t, t0, d, e = "io") => EASE[e](clamp((t - t0) / d));
  // damped spring, 0 → 1 with a real overshoot
  const sp = (t, t0, f = 2.4, d = 7.5) => {
    const x = t - t0; if (x <= 0) return 0;
    const w = 2 * Math.PI * f; return 1 - Math.exp(-d * x) * (Math.cos(w * x) + (d / w) * Math.sin(w * x));
  };
  // a hit that rings out: 0 → 1 → -… → 0
  const ring = (t, t0, f = 3, d = 7) => { const x = t - t0; return x <= 0 ? 0 : Math.exp(-d * x) * Math.sin(2 * Math.PI * f * x); };
  const keys = (t, arr) => { // [[t, v, ease], …]
    if (t <= arr[0][0]) return arr[0][1];
    for (let i = 1; i < arr.length; i++) if (t <= arr[i][0])
      return mix(arr[i - 1][1], arr[i][1], EASE[arr[i][2] || "io"]((t - arr[i - 1][0]) / (arr[i][0] - arr[i - 1][0])));
    return arr[arr.length - 1][1];
  };

  // ── primitives ─────────────────────────────────────────────────────────
  let g; // current 2d context
  const use = (ctx) => { g = ctx; };
  const at = (x, y, r, sx, sy, fn) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(sx, sy === undefined ? sx : sy); fn(); g.restore(); };
  const trace = (p) => { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); };
  const poly = (p, col) => { g.beginPath(); trace(p); g.fillStyle = col; g.fill(); };
  const wob = (p, a, seed) => p.map((q, i) => [q[0] + jit(seed + i * 2.3) * a, q[1] + jit(seed + 50 + i * 3.1) * a]);
  const quad = (x, y, w, h, col, a = 5, seed = 1) => poly(wob([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], a, seed), col);
  // a knife-cut "circle": n short straight cuts
  const disc = (x, y, r, col, n = 15, seed = 3, ry = r) => {
    const p = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.2, k = 1 + jit(seed + i) * 0.022; p.push([x + Math.cos(a) * r * k, y + Math.sin(a) * ry * k]); }
    poly(p, col);
  };
  // a gouge mark: tapered both ends, fattest a third of the way in
  const gouge = (x, y, a, len, w) => {
    const c = Math.cos(a), s = Math.sin(a), l = len / 2, k = -len * 0.14;
    g.moveTo(x - c * l, y - s * l); g.lineTo(x + c * k - s * w, y + s * k + c * w);
    g.lineTo(x + c * l, y + s * l); g.lineTo(x + c * k + s * w, y + s * k - c * w); g.closePath();
  };
  // curves are also cut with a knife: each one becomes k straight facets
  let pen = [0, 0];
  const mv = (x, y) => { pen = [x, y]; g.moveTo(x, y); };
  const cut = (a, b, c, d, x, y, k = 3) => { const [u, v] = pen; for (let i = 1; i <= k; i++) { const p = i / k, q = 1 - p; g.lineTo(q * q * q * u + 3 * q * q * p * a + 3 * q * p * p * c + p * p * p * x, q * q * q * v + 3 * q * q * p * b + 3 * q * p * p * d + p * p * p * y); } pen = [x, y]; };
  const star = (x, y, r0, r1, n, rot, col, seed = 7) => {
    const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r0 : r1 * (0.72 + hash(seed + i) * 0.4); p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    poly(p, col);
  };

  // ── Flint Cut ──────────────────────────────────────────────────────────
  // each glyph returns [outline, ...holes]; s = knife width, a/b = open/tip half-widths
  const ADV = { I: 0.34, "1": 0.42, ".": 0.24, ",": 0.24, ":": 0.24, "!": 0.3, "'": 0.2, "-": 0.36, "/": 0.4, " ": 0.26, M: 0.82, W: 0.82, J: 0.52, L: 0.52, F: 0.54, E: 0.56, T: 0.6 };
  const adv = (c) => ADV[c] || 0.62;
  const GL = {
    A: (w, h, a, b) => [[[w * .2, 0], [w * .8, 0], [w, h], [w / 2 + a, h], [w / 2 + b, h * .72], [w / 2 - b, h * .72], [w / 2 - a, h], [0, h]], [[w / 2 - b * .4, h * .2], [w / 2 + b * .4, h * .2], [w / 2 + a, h * .5], [w / 2 - a, h * .5]]],
    B: (w, h, a, b, c) => [[[0, 0], [w - c, 0], [w, c], [w, h * .4], [w - c * .8, h * .49], [w, h * .58], [w, h - c], [w - c, h], [0, h]], [[w * .36, h * .27 - b], [w * .68, h * .27 - a], [w * .68, h * .27 + a], [w * .36, h * .27 + b]], [[w * .36, h * .72 - b], [w * .7, h * .72 - a], [w * .7, h * .72 + a], [w * .36, h * .72 + b]]],
    C: (w, h, a, b, c) => [[[c, 0], [w - c, 0], [w, c], [w, h * .5 - a], [w * .44, h * .5 - b], [w * .44, h * .5 + b], [w, h * .5 + a], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, c]]],
    D: (w, h, a, b, c) => [[[0, 0], [w - c * 1.3, 0], [w, c * 1.3], [w, h - c * 1.3], [w - c * 1.3, h], [0, h]], [[w * .5 - b, h * .24], [w * .5 + b, h * .24], [w * .5 + a, h * .76], [w * .5 - a, h * .76]]],
    E: (w, h, a, b) => [[[0, 0], [w, 0], [w, h * .34 - a], [w * .42, h * .34 - b], [w * .42, h * .34 + b], [w, h * .34 + a], [w, h * .66 - a], [w * .42, h * .66 - b], [w * .42, h * .66 + b], [w, h * .66 + a], [w, h], [0, h]]],
    F: (w, h, a, b) => [[[0, 0], [w, 0], [w, h * .32 - a], [w * .46, h * .32 - b], [w * .46, h * .32 + b], [w * .94, h * .32 + a], [w * .94, h * .64], [w * .56, h * .66], [w * .56, h], [0, h]]],
    G: (w, h, a, b, c) => [[[c, 0], [w - c, 0], [w, c], [w, h * .34 - a], [w * .4, h * .34 - b], [w * .4, h * .68 + b], [w * .7, h * .68 + b], [w * .7, h * .68 - b], [w * .4 + b * 2, h * .68 - b], [w * .4 + b * 2, h * .34 + b], [w, h * .34 + a], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, c]]],
    H: (w, h, a, b) => [[[0, 0], [w / 2 - a, 0], [w / 2 - b, h * .36], [w / 2 + b, h * .36], [w / 2 + a, 0], [w, 0], [w, h], [w / 2 + a, h], [w / 2 + b, h * .64], [w / 2 - b, h * .64], [w / 2 - a, h], [0, h]]],
    I: (w, h) => [[[0, 0], [w, 0], [w, h], [0, h]]],
    J: (w, h, a, b, c) => [[[w * .42, 0], [w, 0], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, h * .6], [w * .42, h * .68]]],
    K: (w, h) => [[[0, 0], [w * .42, 0], [w * .5, h * .36], [w * .62, 0], [w, 0], [w * .82, h * .5], [w, h], [w * .62, h], [w * .5, h * .64], [w * .42, h], [0, h]]],
    L: (w, h) => [[[0, 0], [w * .54, 0], [w * .54, h * .67], [w, h * .65], [w, h], [0, h]]],
    M: (w, h, a, b) => [[[0, 0], [w * .3, 0], [w * .5, h * .34], [w * .7, 0], [w, 0], [w, h], [w * .69 + a, h], [w * .69 + b, h * .46], [w * .69 - b, h * .46], [w * .69 - a, h], [w * .31 + a, h], [w * .31 + b, h * .46], [w * .31 - b, h * .46], [w * .31 - a, h], [0, h]]],
    N: (w, h, a) => { const o = Math.min(w * .28, a * 3.4); return [[[0, 0], [w * .68 - o, 0], [w * .68, h * .6], [w * .68, 0], [w, 0], [w, h], [w * .32 + o, h], [w * .32, h * .4], [w * .32, h], [0, h]]]; },
    O: (w, h, a, b, c) => [[[c, 0], [w - c, 0], [w, c], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, c]], [[w * .5 - b, h * .24], [w * .5 + b, h * .24], [w * .5 + a, h * .76], [w * .5 - a, h * .76]]],
    P: (w, h, a, b, c) => [[[0, 0], [w - c, 0], [w, c], [w, h * .66 - c], [w - c, h * .66], [w * .54, h * .68], [w * .54, h], [0, h]], [[w * .38, h * .33 - b], [w * .7, h * .33 - a], [w * .7, h * .33 + a], [w * .38, h * .33 + b]]],
    R: (w, h, a, b, c) => [[[0, 0], [w - c, 0], [w, c], [w, h * .46], [w - c * .8, h * .56], [w, h * .66], [w, h], [w / 2 + a, h], [w / 2 + b, h * .66], [w / 2 - b, h * .66], [w / 2 - a, h], [0, h]], [[w * .38, h * .3 - b], [w * .7, h * .3 - a], [w * .7, h * .3 + a], [w * .38, h * .3 + b]]],
    S: (w, h, a, b, c) => [[[c, 0], [w, 0], [w, h * .33 - a], [w * .38, h * .33 - b], [w * .38, h * .33 + b], [w - c, h * .33 + a], [w, h * .33 + a + c], [w, h - c], [w - c, h], [0, h], [0, h * .67 + a], [w * .62, h * .67 + b], [w * .62, h * .67 - b], [c, h * .67 - a], [0, h * .67 - a - c], [0, c]]],
    T: (w, h) => [[[0, 0], [w, 0], [w, h * .33], [w * .75, h * .35], [w * .75, h], [w * .25, h], [w * .25, h * .35], [0, h * .33]]],
    U: (w, h, a, b, c) => [[[0, 0], [w / 2 - a, 0], [w / 2 - b, h * .68], [w / 2 + b, h * .68], [w / 2 + a, 0], [w, 0], [w, h - c], [w - c, h], [c, h], [0, h - c]]],
    V: (w, h, a, b) => [[[0, 0], [w / 2 - a, 0], [w / 2, h * .54], [w / 2 + a, 0], [w, 0], [w * .7, h], [w * .3, h]]],
    W: (w, h, a, b) => [[[0, 0], [w * .31 - a, 0], [w * .31 - b, h * .54], [w * .31 + b, h * .54], [w * .31 + a, 0], [w * .69 - a, 0], [w * .69 - b, h * .54], [w * .69 + b, h * .54], [w * .69 + a, 0], [w, 0], [w, h], [w * .7, h], [w * .5, h * .7], [w * .3, h], [0, h]]],
    X: (w, h) => [[[0, 0], [w * .38, 0], [w * .5, h * .28], [w * .62, 0], [w, 0], [w * .8, h * .5], [w, h], [w * .62, h], [w * .5, h * .72], [w * .38, h], [0, h], [w * .2, h * .5]]],
    Y: (w, h, a) => [[[0, 0], [w / 2 - a, 0], [w / 2, h * .38], [w / 2 + a, 0], [w, 0], [w * .75, h * .6], [w * .75, h], [w * .25, h], [w * .25, h * .6]]],
    Z: (w, h) => [[[0, 0], [w, 0], [w, h * .36], [w * .56, h * .67], [w, h * .67], [w, h], [0, h], [0, h * .64], [w * .44, h * .33], [0, h * .33]]],
    "1": (w, h) => [[[0, h * .1], [w * .4, 0], [w, 0], [w, h], [w * .3, h], [w * .3, h * .32], [0, h * .34]]],
    "2": (w, h, a, b, c) => [[[0, 0], [w - c, 0], [w, c], [w, h * .5], [w * .56, h * .68], [w, h * .68], [w, h], [0, h], [0, h * .6], [w * .56, h * .37], [w * .56, h * .32], [0, h * .32]]],
    "3": (w, h, a, b, c) => [[[0, 0], [w - c, 0], [w, c], [w, h * .42], [w - c * .8, h * .5], [w, h * .58], [w, h - c], [w - c, h], [0, h], [0, h * .67 + a], [w * .56, h * .67 + b], [w * .56, h * .67 - b], [w * .2, h * .67 - a], [w * .2, h * .33 + a], [w * .56, h * .33 + b], [w * .56, h * .33 - b], [0, h * .33 - a]]],
    "4": (w, h, a, b) => [[[0, 0], [w / 2 - a, 0], [w / 2 - b, h * .44], [w / 2 + b, h * .44], [w / 2 + a, 0], [w, 0], [w, h], [w / 2, h], [w / 2, h * .73], [0, h * .73]]],
    "5": (w, h, a, b, c) => [[[0, 0], [w, 0], [w, h * .33 - a], [w * .42, h * .33 - b], [w * .42, h * .33 + b], [w - c, h * .33 + a], [w, h * .33 + a + c], [w, h - c], [w - c, h], [0, h], [0, h * .68 + a], [w * .6, h * .68 + b], [w * .6, h * .68 - b], [0, h * .68 - a]]],
    "6": (w, h, a, b, c) => [[[c, 0], [w, 0], [w, h * .32 - a], [w * .42, h * .32 - b], [w * .42, h * .32 + b], [w - c, h * .32 + a], [w, h * .32 + a + c], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, c]], [[w * .4, h * .7 - b], [w * .66, h * .7 - a], [w * .66, h * .7 + a], [w * .4, h * .7 + b]]],
    "7": (w, h) => [[[0, 0], [w, 0], [w, h * .32], [w * .66, h], [w * .14, h], [w * .5, h * .34], [0, h * .34]]],
    "8": (w, h, a, b, c) => [[[c, 0], [w - c, 0], [w, c], [w, h * .42], [w - c * .6, h * .5], [w, h * .58], [w, h - c], [w - c, h], [c, h], [0, h - c], [0, h * .58], [c * .6, h * .5], [0, h * .42], [0, c]], [[w * .34, h * .29 - b], [w * .66, h * .29 - a], [w * .66, h * .29 + a], [w * .34, h * .29 + b]], [[w * .34, h * .72 - b], [w * .66, h * .72 - a], [w * .66, h * .72 + a], [w * .34, h * .72 + b]]],
    "9": (w, h, a, b, c) => [[[c, 0], [w - c, 0], [w, c], [w, h - c], [w - c, h], [0, h], [0, h * .68 + a], [w * .58, h * .68 + b], [w * .58, h * .68 - b], [c, h * .68 - a], [0, h * .68 - a - c], [0, c]], [[w * .34, h * .3 - b], [w * .6, h * .3 - a], [w * .6, h * .3 + a], [w * .34, h * .3 + b]]],
    "?": (w, h, a, b, c) => [[[0, 0], [w - c, 0], [w, c], [w, h * .46], [w * .7, h * .62], [w * .7, h * .7], [w * .26, h * .7], [w * .26, h * .48], [w * .52, h * .36], [w * .52, h * .31], [0, h * .31]], [[w * .24, h * .77], [w * .72, h * .77], [w * .72, h], [w * .24, h]]],
    "!": (w, h) => [[[0, 0], [w, 0], [w * .82, h * .68], [w * .18, h * .68]], [[w * .1, h * .76], [w * .9, h * .76], [w * .9, h], [w * .1, h]]],
    ".": (w, h) => [[[0, h * .74], [w, h * .74], [w, h], [0, h]]],
    ",": (w, h) => [[[0, h * .74], [w, h * .74], [w, h * .98], [w * .4, h * 1.14], [w * .1, h * 1.14], [w * .4, h], [0, h]]],
    ":": (w, h) => [[[0, h * .2], [w, h * .2], [w, h * .42], [0, h * .42]], [[0, h * .62], [w, h * .62], [w, h * .84], [0, h * .84]]],
    "'": (w, h) => [[[0, 0], [w, 0], [w * .7, h * .3], [w * .2, h * .3]]],
    "-": (w, h) => [[[0, h * .4], [w, h * .4], [w, h * .62], [0, h * .62]]],
    "/": (w, h) => [[[w * .55, 0], [w, 0], [w * .45, h], [0, h]]],
  };
  GL.Q = (w, h, a, b, c) => { const o = GL.O(w, h, a, b, c); o[0].splice(4, 0, [w * .8, h], [w, h * 1.1], [w * .66, h * .8 + 0], [w * .6, h]); return o; };

  GL["0"] = (w, h, a, b, c) => { const o = GL.O(w, h, a, b, c); o[1] = [[w * .5 - b, h * .2], [w * .5 + b * 1.2, h * .2], [w * .5 + a, h * .8], [w * .5 - a, h * .8]]; return o; };

  function glyph(ch, x, y, w, h, col, seed, knife) {
    const f = GL[ch]; if (!f || w <= 0.5 || h <= 0.5) return;
    const s = Math.min(h * (knife || .085), w * .17), c = Math.min(w, h) * .17, am = Math.min(h, w * 1.6) * .011;
    g.beginPath();
    f(w, h, s * .72, s * .34, c).forEach((p, k) => trace(p.map((q, i) => [x + q[0] + jit(seed + k * 31 + i * 1.7) * am, y + q[1] + jit(seed + k * 17 + 90 + i * 2.9) * am])));
    g.fillStyle = col; g.fill("evenodd");
  }
  // measure at natural proportions
  const textW = (str, h, gap = .05) => { let w = 0; for (const c of str) w += adv(c) * h + gap * h; return w - gap * h; };
  // boxes for a word stretched to exactly w; weight(i) redistributes width between letters
  function boxes(str, x, w, gap, weight) {
    const n = str.length, a = [...str].map((c, i) => adv(c) * (weight ? weight(i) : 1)), tot = a.reduce((p, q) => p + q, 0), k = (w - gap * (n - 1)) / tot;
    let cx = x; return a.map((q) => { const o = [cx, q * k]; cx += q * k + gap; return o; });
  }
  // opts: gap, weight(i), color|(i)=>, hs(i) height scale from the baseline, dy(i), rot(i), seed, top (scale from the top)
  function word(str, x, y, w, h, o = {}) {
    const gap = o.gap === undefined ? h * .035 : o.gap, bx = boxes(str, x, w, gap, o.weight);
    bx.forEach(([lx, lw], i) => {
      const ch = str[i]; if (ch === " ") return;
      const hs = o.hs ? o.hs(i) : 1; if (hs <= 0.004) return;
      const col = typeof o.color === "function" ? o.color(i) : o.color || BONE, hh = h * hs;
      const ly = (o.top ? y : y + h - hh) + (o.dy ? o.dy(i) : 0), r = o.rot ? o.rot(i) : 0, dx = o.dx ? o.dx(i) : 0, k = o.sc ? o.sc(i) : 1;
      if (k <= 0) return;
      if (r || k !== 1) at(lx + lw / 2 + dx, ly + hh / 2, r, k, k, () => glyph(ch, -lw / 2, -hh / 2, lw, hh, col, (o.seed || 1) * 13 + i * 7, o.knife));
      else glyph(ch, lx + dx, ly, lw, hh, col, (o.seed || 1) * 13 + i * 7, o.knife);
    });
    return bx;
  }
  const small = (str, x, y, h, col, seed = 1, gap = .09) => { const w = textW(str, h, gap); word(str, x, y, w, h, { color: col, gap: h * gap, knife: .13, seed }); return w; };

  // ── the spark ──────────────────────────────────────────────────────────
  // origin = where it stands. s = scale (body is 2 units high). o: lean, look, blink, mouth, sway, squash
  function spark(x, y, s, t, o = {}) {
    if (s <= 0.5) return;
    const L = o.lean || 0, q = o.squash || 0, wv = (p, k = 1) => Math.sin(t * 9.5 - p) * .06 * k;
    const sx = s * (1 + q * .55), sy = s * (1 - q), m = clamp(o.mouth || 0, 0, 1.2);
    const body = (k, ph, lift) => {
      const tx = -L * .85 + wv(1.6 + ph, 1.5), rx = .62 - L * .42 + wv(.9 + ph), lx = -.6 - L * .42 + wv(1.2 + ph), up = lift + wv(ph * 2, .8);
      g.beginPath(); mv(0, 0);
      cut(.5 * k, .02, .84 * k, -.24, .82 * k, -.66);
      cut(.8 * k, -.92, .7 * k, -1.02, rx * k, -1.42 * k - up * .5);
      cut(.44 * k, -1.3, .36 * k, -1.2, .33 * k, -1.14);
      cut(.36 * k, -1.5, .16 * k, -1.74, tx, -2.05 * k - up);
      cut(-.1 * k, -1.72, -.34 * k, -1.6, -.36 * k, -1.2);
      cut(-.44 * k, -1.24, -.5 * k, -1.3, lx * k, -1.56 * k - up * .4);
      cut(-.72 * k, -1.12, -.84 * k, -.98, -.84 * k, -.62);
      cut(-.84 * k, -.22, -.5 * k, .02, 0, 0); g.closePath();
    };
    at(x, y, (o.rot || 0), sx, sy, () => {
      if (!o.noBack) { g.save(); g.translate(0, .06); body(1.13, .8, .1); g.fillStyle = o.back || OX; g.fill(); g.restore(); }
      body(1, 0, 0); g.fillStyle = o.col || RED; g.fill();
      const lk = o.look || 0, lv = o.lookY || 0, bl = clamp(1 - (o.blink || 0), .08, 1);
      // belly, a second cut-out tongue
      const by = -.1; g.beginPath(); mv(0, by);
      cut(.42, by, .56, -.36, .5, -.62); cut(.45, -.86, .2, -.96, .1 - L * .3 + wv(.5), -1.3);
      cut(-.06, -1.02, -.48, -.94, -.52, -.58); cut(-.54, -.3, -.36, by, 0, by); g.closePath(); g.fillStyle = BONE; g.fill();
      // eyes: two knife nicks
      const ex = lk * .13, ey = -.66 + lv * .1 - m * .2;
      [-1, 1].forEach((d) => { const cx = ex + d * .19, hh = .15 * bl; g.beginPath(); trace([[cx - .055, ey - hh * .8], [cx + .05, ey - hh], [cx + .062, ey + hh * .85], [cx - .045, ey + hh]]); g.fillStyle = INK; g.fill(); });
      const mw = .1 + m * .25, mh = .03 + m * .23, my = -.38 - m * .02;
      if (m > .02) { g.beginPath(); trace([[ex * .7 - mw * .8, my - mh * .7], [ex * .7, my - mh], [ex * .7 + mw * .85, my - mh * .62], [ex * .7 + mw, my + mh * .1], [ex * .7 + mw * .5, my + mh], [ex * .7 - mw * .45, my + mh * .94], [ex * .7 - mw, my + mh * .15]]); g.fillStyle = INK; g.fill(); }
      else { g.beginPath(); trace([[ex * .7 - .12, my - .035], [ex * .7 + .13, my - .05], [ex * .7 + .02, my + .06]]); g.fillStyle = INK; g.fill(); }
    });
  }

  // ── flint stones ───────────────────────────────────────────────────────
  function stone(x, y, r, s, side) { // side 1 = striking edge on the right
    at(x, y, r, s * side, s, () => {
      const P = [[-210, -60], [-120, -170], [40, -190], [150, -110], [215, 10], [130, 120], [-20, 175], [-170, 110]];
      poly(P, OX);
      poly([[-120, -170], [40, -190], [70, -60], [-60, -40]], RED);
      poly([[40, -190], [150, -110], [215, 10], [70, -60]], BONE);
      poly([[-60, -40], [70, -60], [215, 10], [130, 120], [10, 60]], RED);
      poly([[-210, -60], [-120, -170], [-60, -40], [-100, 40]], COAL);
      g.beginPath(); // carved shading
      for (let i = 0; i < 7; i++) gouge(-128 + i * 30, 66 + i * 7 + jit(i) * 4, 1.12, 74 - Math.abs(i - 3) * 7, 5);
      g.fillStyle = COAL; g.fill(); g.beginPath();
      for (let i = 0; i < 6; i++) gouge(40 + i * 21, 0 + i * 9, 1.0, 58 - i * 4, 4);
      g.fillStyle = OX; g.fill();
    });
  }

  // ── tools & icons ──────────────────────────────────────────────────────
  const P0 = poly;
  function scissors(x, y, r, s, open) { // points along +x, pivot at 0,0
    at(x, y, r, s, s, () => {
      [0, 1].forEach((pass) => [1, -1].forEach((d) => {
        g.save(); g.scale(1, d); g.rotate(-open);
        const col = pass ? (d > 0 ? BONE : RED) : INK;
        const poly = pass ? P0 : (p, c) => { P0(p, c); g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); };
        poly([[-60, -26], [40, -34], [470, -6], [476, 2], [40, 16], [-60, 24]], col);
        // handle ring, cut as one piece
        g.beginPath();
        const n = 16, cx = -210, cy = 58; for (let k = 0; k < 2; k++) { const p = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rr = 1 + jit(i + k * 9 + d) * .03; p.push([cx + Math.cos(a) * (k ? 62 : 118) * rr, cy + Math.sin(a) * (k ? 42 : 88) * rr]); } trace(p); }
        g.fillStyle = col; g.fill("evenodd"); if (!pass) { g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); }
        poly([[-130, -6], [-40, -28], [-40, 26], [-118, 58]], col);
        g.restore();
      }));
      disc(0, 0, 17, INK, 9);
    });
  }
  function hook(x, y, s, r = 0, col = BONE) { // eye of the hook at x,y
    at(x, y, r, s, s, () => {
      g.beginPath();
      trace([[-17, 30], [17, 28], [19, 250], [22, 318], [58, 352], [104, 344], [124, 306], [122, 236], [96, 262], [132, 160], [170, 250], [160, 322], [128, 380], [70, 402], [14, 384], [-14, 336], [-18, 250]]);
      g.fillStyle = col; g.fill();
      g.beginPath(); const ringp = (rr) => { const p = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; p.push([Math.cos(a) * rr, Math.sin(a) * rr + 4]); } trace(p); }; ringp(38); ringp(17); g.fill("evenodd");
    });
  }
  function icon(k, x, y, s, col, col2) {
    at(x, y, 0, s / 100, s / 100, () => {
      if (k === "play") poly([[-34, -46], [46, 2], [-32, 48]], col);
      if (k === "heart") { g.beginPath(); trace([[0, 48], [-46, 4], [-48, -24], [-30, -42], [-10, -38], [1, -20], [14, -40], [34, -42], [49, -22], [46, 4]]); g.fillStyle = col; g.fill(); }
      if (k === "arrow") poly([[-50, -14], [8, -16], [4, -46], [52, 0], [6, 46], [8, 16], [-50, 15]], col);
      if (k === "flame") spark(0, 50, 50, 0, { noBack: 1, col, blink: 1 });
    });
  }

  // ── pictures ───────────────────────────────────────────────────────────
  // Until a real photo is dropped in, every slot shows its own little paper-cut scene + its code.
  const PICS = [
    (w, h) => { quad(0, 0, w, h, OX, 0); disc(w * .66, h * .36, Math.min(w, h) * .2, RED); poly([[0, h * .7], [w * .3, h * .42], [w * .58, h * .74], [w * .58, h], [0, h]], COAL); poly([[w * .3, h], [w * .74, h * .58], [w, h * .8], [w, h]], INK); },
    (w, h) => { quad(0, 0, w, h, RED, 0); const m = Math.min(w, h); poly([[w * .5 - m * .42, h], [w * .5 - m * .3, h * .74], [w * .5 + m * .3, h * .73], [w * .5 + m * .43, h]], INK); poly([[w * .5 - m * .07, h * .6], [w * .5 + m * .08, h * .6], [w * .5 + m * .1, h * .78], [w * .5 - m * .1, h * .78]], OX); disc(w * .5, h * .47, m * .17, BONE, 13, 5, m * .2); poly([[w * .5 - m * .2, h * .47], [w * .5 - m * .19, h * .3], [w * .5 + m * .02, h * .22], [w * .5 + m * .2, h * .32], [w * .5 + m * .18, h * .44], [w * .5 + m * .02, h * .37]], INK); },
    (w, h) => { quad(0, 0, w, h, BONE, 0); for (let i = 0; i < 3; i++) { const p = [[0, h]]; for (let k = 0; k <= 8; k++) p.push([w * k / 8, h * (.42 + i * .18) + (k % 2 ? -1 : 1) * h * .055 + jit(k + i * 9) * 3]); p.push([w, h]); poly(p, [RED, OX, INK][i]); } disc(w * .26, h * .2, Math.min(w, h) * .09, RED, 10); },
    (w, h) => { quad(0, 0, w, h, COAL, 0); [[.06, .5, .2, RED], [.29, .26, .19, BONE], [.51, .42, .2, OX], [.74, .16, .2, RED]].forEach(([x, y, ww, c], i) => { quad(w * x, h * y, w * ww, h * (1 - y), c, 4, i * 9); for (let k = 0; k < 3; k++) quad(w * (x + ww * .3), h * (y + .1 + k * .15), w * ww * .4, h * .045, INK, 2, k + i); }); },
    (w, h) => { quad(0, 0, w, h, BONE, 0); const m = Math.min(w, h), x = w * .47, y = h * .56; poly([[x - m * .24, y - m * .12], [x + m * .24, y - m * .13], [x + m * .17, y + m * .26], [x - m * .16, y + m * .26]], RED); g.beginPath(); trace([[x + m * .2, y - m * .06], [x + m * .37, y - m * .04], [x + m * .33, y + m * .14], [x + m * .17, y + m * .16]]); trace([[x + m * .2, y + 0], [x + m * .29, y + m * .01], [x + m * .27, y + m * .09], [x + m * .19, y + m * .1]]); g.fillStyle = RED; g.fill("evenodd"); g.beginPath(); for (let i = 0; i < 3; i++) gouge(x + (i - 1) * m * .13, y - m * .29, 1.4 + (i % 2) * .3, m * .2, m * .022); g.fillStyle = OX; g.fill(); },
    (w, h) => { quad(0, 0, w, h, RED, 0); poly([[w * .02, h], [w * .42, h * .24], [w * .6, h * .24], [w * .98, h]], INK); for (let i = 0; i < 4; i++) { const y = .32 + i * .17, k = .006 + i * .009; poly([[w * (.51 - k), h * y], [w * (.51 + k), h * y], [w * (.51 + k * 1.4), h * (y + .06 + i * .02)], [w * (.51 - k * 1.4), h * (y + .06 + i * .02)]], BONE); } },
    (w, h) => { quad(0, 0, w, h, OX, 0); const m = Math.min(w, h), x = w / 2, y = h / 2; poly([[x - m * .44, y], [x - m * .2, y - m * .23], [x + m * .18, y - m * .24], [x + m * .45, y], [x + m * .2, y + m * .22], [x - m * .2, y + m * .22]], BONE); disc(x, y, m * .18, RED); disc(x, y, m * .08, INK, 9); },
    (w, h) => { quad(0, 0, w, h, COAL, 0); const m = Math.min(w, h), x = w / 2; quad(x - m * .035, h * .3, m * .07, h * .7, BONE, 2); [[-1, .32], [1, .42], [-1, .54], [1, .64]].forEach(([d, y], i) => poly([[x, h * (y + .1)], [x + d * m * .16, h * (y - .08)], [x + d * m * .42, h * (y - .1)], [x + d * m * .3, h * (y + .08)]], i % 2 ? RED : BONE)); },
  ];
  const IMG = {};
  // card centred on x,y
  function card(code, x, y, w, h, r = 0, s = 1, o = {}) {
    if (s <= 0.01) return;
    const sd = (o.pic || 0) * 11 + 5;
    at(x, y, r, s, o.sy === undefined ? s : o.sy, () => {
      const e = Math.min(w, h) * .02, P = wob([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], e, sd);
      if (o.rim !== 0) { const k = o.rim || Math.min(w, h) * .035; poly(wob([[-w / 2 - k, -h / 2 - k], [w / 2 + k, -h / 2 - k], [w / 2 + k, h / 2 + k], [-w / 2 - k, h / 2 + k]], e, sd + 3), o.rimCol || INK); }
      g.save(); g.beginPath(); trace(P); g.clip(); g.translate(-w / 2, -h / 2);
      const im = IMG[code];
      if (im) { const k = Math.max(w / im.width, h / im.height); g.drawImage(im, (w - im.width * k) / 2, (h - im.height * k) / 2, im.width * k, im.height * k); }
      else {
        PICS[(o.pic || 0) % PICS.length](w, h);
        if (o.tag !== 0) { const th = o.tagH || Math.max(13, Math.min(w, h) * .085), tw = textW(code, th, .09); quad(0, 0, tw + th * 1.5, th * 2, INK, 1.5, sd); small(code, th * .7, th * .5, th, BONE); }
      }
      g.restore();
    });
  }

  // ── the carved ground ──────────────────────────────────────────────────
  // ~1100 gouge marks that comb themselves around whatever is happening on screen.
  const MARKS = []; for (let j = 0; j < 23; j++) for (let i = 0; i < 40; i++) { const n = j * 40 + i; MARKS.push([(i + (j % 2) * .5) * 50 - 20 + jit(n) * 9, j * 50 - 10 + jit(n + 5e3) * 9, hash(n + 9e3)]); }
  function ground(t, bt, f) { // f: {x, y, swirl, rings:[{t,x,y,col,v}]}
    g.fillStyle = INK; g.fillRect(-20, -20, W + 40, H + 40);
    const hot = [], warm = []; g.beginPath();
    for (const [mx, my, k] of MARKS) {
      const dx = mx - f.x, dy = my - f.y, d = Math.hypot(dx, dy) + 1;
      let a = Math.atan2(dy, dx) + f.swirl + Math.sin(d * .006 - t * 2.2) * .28 + jit(k * 99 + bt) * .03, len = 30 + 12 * Math.sin(d * .011 - t * 3.4 + k), w = 2.5 + k * 1.3, lvl = 0, px = mx, py = my;
      for (const R of f.rings) { const age = t - R.t; if (age < 0 || age > 1.4) continue; const rx = mx - R.x, ry = my - R.y, rd = Math.hypot(rx, ry) + 1, e = Math.exp(-(((rd - age * (R.v || 1500)) / 95) ** 2)) * (1 - age / 1.4); if (e > .03) { lvl = Math.max(lvl, e); len += e * 30; w += e * 6; px += rx / rd * e * 22; py += ry / rd * e * 22; } }
      if (lvl > .5) hot.push([px, py, a, len, w]); else if (lvl > .16) warm.push([px, py, a, len, w]); else gouge(px, py, a, len, w);
    }
    g.fillStyle = COAL; g.fill();
    [[warm, OX], [hot, RED]].forEach(([l, c]) => { if (!l.length) return; g.beginPath(); l.forEach((m) => gouge(...m)); g.fillStyle = c; g.fill(); });
  }
  // a wall of paper flames; top edge at y, everything below is filled
  function flames(y, t, col, n, amp, seed) {
    const w = (W + 240) / n; g.beginPath(); g.moveTo(-140, H + 60); g.lineTo(-140, y); pen = [-120, y];
    for (let i = 0; i < n; i++) {
      const x = -120 + i * w, hgt = amp * (.55 + hash(seed + i) * .75) * (1 + .16 * Math.sin(t * 7 + i * 1.9 + seed)), lean = Math.sin(t * 5 + i * 1.3 + seed) * w * .13;
      cut(x + w * .1, y - hgt * .16, x + w * .34, y - hgt * .3, x + w * .46 + lean, y - hgt);
      cut(x + w * .54, y - hgt * .55, x + w * .98, y - hgt * .4, x + w, y);
    }
    g.lineTo(W + 140, H + 60); g.closePath(); g.fillStyle = col; g.fill();
  }

  window.KIT = { C, W, H, B, clamp, mix, hash, jit, EASE, ez, sp, ring, keys, use, at, trace, poly, wob, quad, disc, gouge, star, glyph, textW, boxes, word, small, spark, stone, scissors, hook, icon, card, IMG, ground, flames, ctx: () => g };
})();
