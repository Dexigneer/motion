/* Paper, scissors, ink. A tiny drawing kit: every frame is a pure function of time. */
(function () {
  const W = 1080, H = 1920, TAU = Math.PI * 2;
  const C = { ink: "#17172f", night: "#2b3a7c", paper: "#f2e7d2", lilac: "#bba7f0", apricot: "#f7a36c", moss: "#8c9b3f", plum: "#6d2b56", sand: "#dcc6a2" };
  const DARK = new Set([C.ink, C.night, C.plum]);

  /* ---- numbers ---- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, u) => a + (b - a) * u;
  const Ez = {
    lin: x => x,
    in2: x => x * x, in3: x => x ** 3, in5: x => x ** 5,
    out2: x => 1 - (1 - x) ** 2, out3: x => 1 - (1 - x) ** 3, out4: x => 1 - (1 - x) ** 4, out5: x => 1 - (1 - x) ** 5,
    io2: x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2,
    io3: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2,
    io5: x => x < .5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2,
    sine: x => .5 - .5 * Math.cos(Math.PI * x),
    back: x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2,
    /* damped spring that is exactly 0 at 0 and settles to 1 */
    spring: x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.2 * x) * (Math.cos(11 * x) + .5 * Math.sin(11 * x)) * (1 - x * x * x),
  };
  const P = (t, a, b, e = "io3") => Ez[e](clamp((t - a) / (b - a)));
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const rnd = (n, s = 0) => hash(n + s * 57.31) * 2 - 1;
  const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(rnd(i, s), rnd(i + 1, s), u); };

  /* ---- surface ---- */
  let c = null;
  const setCtx = x => { c = x; };
  let tex = {};
  function makeTexture(dark, seed) {
    const S = 768, cv = document.createElement("canvas"); cv.width = cv.height = S;
    const g = cv.getContext("2d");
    g.fillStyle = dark;
    /* fibres and dry spots of the print; wraps around the tile */
    for (let i = 0; i < 2600; i++) {
      const x = hash(i + seed) * S, y = hash(i * 1.7 + seed + 9) * S, r = .5 + hash(i * 2.3 + seed) ** 6 * 3.2;
      g.globalAlpha = .22 + .6 * hash(i * 3.1 + seed);
      for (const dx of [0, -S]) for (const dy of [0, -S]) {
        if (x + dx < -6 || y + dy < -6) continue;
        g.beginPath();
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, q = r * (.6 + .7 * hash(i * 6 + k)); g.lineTo(x + dx + Math.cos(a) * q, y + dy + Math.sin(a) * q * .8); }
        g.fill();
      }
    }
    return cv;
  }
  function initTextures() {
    tex.light = makeTexture("#ffffff", 3); tex.dark = makeTexture("#17172f", 71);
  }
  const pats = new WeakMap();
  function pat(kind) {
    let m = pats.get(c); if (!m) pats.set(c, m = {});
    return m[kind] || (m[kind] = c.createPattern(tex[kind], "repeat"));
  }
  const zoom = { g: 1 }; /* set to 1/scale when the camera is very close, so the paper grain keeps its size */
  /* ink on paper: flat colour + the grain of the print, locked to the object */
  function ink(path, color, o = {}) {
    if (o.sh) {
      const m = c.getTransform(); c.save(); c.setTransform(1, 0, 0, 1, o.sh * .7, o.sh); c.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      c.globalAlpha *= .2; c.fillStyle = C.ink; c.fill(path, o.rule || "nonzero"); c.restore();
    }
    c.fillStyle = color; c.fill(path, o.rule || "nonzero");
    if (o.grain === 0) return;
    const p = pat(DARK.has(color) ? "light" : "dark"), s = (o.gs || 1) * zoom.g;
    p.setTransform(new DOMMatrix([s, 0, 0, s, o.gx || 0, o.gy || 0]));
    const a = c.globalAlpha; c.globalAlpha = a * (o.grain || (color === C.ink ? .3 : DARK.has(color) ? .2 : .16));
    c.fillStyle = p; c.fill(path, o.rule || "nonzero"); c.globalAlpha = a;
  }
  function at(x, y, r, sx, sy, f) { c.save(); c.translate(x, y); if (r) c.rotate(r); if (sx !== 1 || sy !== 1) c.scale(sx, sy); f(); c.restore(); }
  function fillAll(color, seed = 0) { const p = new Path2D(); p.rect(-60, -60, W + 120, H + 120); ink(p, color, { gx: seed * 131, gy: seed * 77 }); }

  /* ---- scissor shapes ---- */
  const poly = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
  function rectPts(x, y, w, h, seed = 1, j = 3) {
    const o = [], cs = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    for (let i = 0; i < 4; i++) {
      const a = cs[i], b = cs[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
      o.push([a[0] + rnd(i, seed) * j, a[1] + rnd(i + 9, seed) * j]);
      for (let k = 1; k < 4; k++) { const u = k / 4 + rnd(i * 4 + k, seed) * .06, d = rnd(i * 7 + k, seed + 3) * j * .7; o.push([mix(a[0], b[0], u) + nx * d, mix(a[1], b[1], u) + ny * d]); }
    }
    return o;
  }
  const rect = (x, y, w, h, seed, j) => poly(rectPts(x, y, w, h, seed, j));
  function blobPts(x, y, rx, ry, seed = 1, n = 22, j = .022) {
    const o = [];
    for (let i = 0; i < n; i++) { const a = (i + rnd(i, seed) * .28) / n * TAU, q = 1 + rnd(i + 40, seed) * j; o.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]); }
    return o;
  }
  const blob = (x, y, rx, ry, seed, n, j) => poly(blobPts(x, y, rx, ry, seed, n, j));

  /* smooth open/closed curve through points. A point with a third value `1` is a hard corner. */
  function curve(pts, closed = false, sub = 14) {
    const n = pts.length, o = [], g = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p1 = g(i), p2 = g(i + 1), p0 = p1[2] ? p1 : g(i - 1), p3 = p2[2] ? p2 : g(i + 2);
      const d01 = Math.max(1e-3, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) ** .5), d12 = Math.max(1e-3, Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) ** .5), d23 = Math.max(1e-3, Math.hypot(p3[0] - p2[0], p3[1] - p2[1]) ** .5);
      const T = k => {
        const m1 = p0 === p1 ? (p2[k] - p1[k]) : (p2[k] - p1[k] + d12 * ((p1[k] - p0[k]) / d01 - (p2[k] - p0[k]) / (d01 + d12)));
        const m2 = p3 === p2 ? (p2[k] - p1[k]) : (p2[k] - p1[k] + d12 * ((p3[k] - p2[k]) / d23 - (p3[k] - p1[k]) / (d12 + d23)));
        return [m1, m2];
      };
      const [ax, bx] = T(0), [ay, by] = T(1);
      for (let s = 0; s < sub; s++) {
        const u = s / sub, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = -2 * u3 + 3 * u2, h3 = u3 - u2;
        o.push([h0 * p1[0] + h1 * ax + h2 * p2[0] + h3 * bx, h0 * p1[1] + h1 * ay + h2 * p2[1] + h3 * by]);
      }
    }
    if (!closed) o.push([pts[n - 1][0], pts[n - 1][1]]);
    return o;
  }

  /* ---- the line ---- */
  function resample(pts, n) {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const T = L[L.length - 1] || 1, o = []; let j = 0;
    for (let i = 0; i < n; i++) {
      const d = T * i / (n - 1); while (j < L.length - 2 && L[j + 1] < d) j++;
      const u = clamp((d - L[j]) / Math.max(1e-6, L[j + 1] - L[j]));
      o.push([mix(pts[j][0], pts[j + 1][0], u), mix(pts[j][1], pts[j + 1][1], u)]);
    }
    return o;
  }
  const lerpPts = (a, b, u) => a.map((p, i) => { const k = typeof u === "function" ? u(i / (a.length - 1)) : u; return [mix(p[0], b[i][0], k), mix(p[1], b[i][1], k)]; });
  const partial = (pts, a, b) => {
    const n = pts.length - 1, ia = clamp(a) * n, ib = clamp(b) * n; if (ib - ia < .01) return [];
    const g = x => { const i = Math.min(n - 1, Math.floor(x)), u = x - i; return [mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u)]; };
    const o = [g(ia)]; for (let i = Math.floor(ia) + 1; i < ib; i++) o.push(pts[i]); o.push(g(ib)); return o;
  };
  /* brush line: pressure changes along it, crossings are cut free with `gap`, hairs show in `dry` */
  function line(pts, w, color = C.ink, o = {}) {
    if (pts.length < 2) return;
    const n = pts.length, seed = o.seed || 0, u0 = o.u0 || 0, u1 = o.u1 ?? 1, wob = o.wob ?? .2;
    c.lineJoin = "round";
    const wd = i => { const u = mix(u0, u1, i / (n - 1)); let k = 1 + wob * noise(u * (o.freq || 13), seed) + wob * .35 * noise(u * 61, seed + 5);
      if (o.taper) k *= Math.min(1, .28 + Math.min(i, (o.taper === 1 ? 1e9 : n - 1 - i)) / n * 9); return (o.wf ? o.wf(u) : w) * k; };
    const seg = (a, b) => { c.beginPath(); c.moveTo(pts[a][0], pts[a][1]); for (let k = a + 1; k <= b; k++) c.lineTo(pts[k][0], pts[k][1]); c.stroke(); };
    for (let i = 0; i < n - 1; i++) {
      const v = wd(i);
      if (o.gap && i > 5) { c.lineCap = "butt"; c.strokeStyle = o.gap; c.lineWidth = v + (o.gapW || 14); seg(i - 3, i + 1); }
      c.lineCap = "round"; c.strokeStyle = color; c.lineWidth = v; seg(Math.max(0, i - (o.gap ? 5 : 0)), i + 1);
    }
    if (o.dry) {
      c.strokeStyle = o.dry; c.lineCap = "round";
      for (let h = 0; h < 5; h++) {
        const off = (h - 2) / 5.2; c.lineWidth = Math.max(1, w * .028);
        let on = false; c.beginPath();
        for (let i = 1; i < n - 1; i++) {
          const u = mix(u0, u1, i / (n - 1)), show = noise(u * 17 + h * 3.7, seed + 20 + h) > .5 - .62 * (o.dryEnd ? clamp((u - .7) / .3) : 0);
          const dx = pts[i + 1][0] - pts[i - 1][0], dy = pts[i + 1][1] - pts[i - 1][1], L = Math.hypot(dx, dy) || 1, v = wd(i) * off;
          const g = Math.min(8, i, n - 1 - i), a0 = [pts[i][0] - pts[i - g][0], pts[i][1] - pts[i - g][1]], a1 = [pts[i + g][0] - pts[i][0], pts[i + g][1] - pts[i][1]];
          if (Math.abs(Math.atan2(a0[0] * a1[1] - a0[1] * a1[0], a0[0] * a1[0] + a0[1] * a1[1])) > .42) { on = false; continue; } /* hairs break in a tight turn */
          const x = pts[i][0] - dy / L * v, y = pts[i][1] + dx / L * v;
          if (show) { on ? c.lineTo(x, y) : c.moveTo(x, y); } on = show;
        }
        c.stroke();
      }
    }
  }

  /* ---- type: one typeface, cut by hand ---- */
  const cache = {};
  function glyph(w, ch, v) {
    const k = w + ch + v; if (cache[k]) return cache[k];
    const g = window.GLYPHS[w].g[ch]; return cache[k] = g ? { a: g[0], p: new Path2D(g[1 + v]) } : { a: 300, p: new Path2D() };
  }
  function measure(s, size, w = "B", track = 0) { let x = 0; for (let i = 0; i < s.length; i++) { x += glyph(w, s[i], 0).a + track; if (i < s.length - 1) x += window.GLYPHS[w].k[s[i] + s[i + 1]] || 0; } return (x - track) * size / 1000; }
  /* y is the baseline. o.f(i,n) may return {x,y,r,sx,sy,a,c} for one letter */
  function text(s, x, y, size, color, o = {}) {
    const w = o.w || "B", track = o.track ?? (w === "B" ? -14 : -4), W_ = measure(s, size, w, track), k = size / 1000;
    let px = x - (o.align === "c" ? W_ / 2 : o.align === "r" ? W_ : 0), seen = {};
    for (let i = 0; i < s.length; i++) {
      const ch = s[i], v = seen[ch] = (seen[ch] || 0) + 1, g = glyph(w, ch, v % 2 ? 0 : 1), m = o.f ? o.f(i, s.length, px, g.a * k) : null;
      if (ch !== " " && !(m && (m.a <= 0 || m.sy === 0 || m.sx === 0))) {
        const ax = g.a * k / 2, ay = -size * .36;
        c.save(); c.translate(px + ax + (m?.x || 0), y + ay + (m?.y || 0)); if (m?.r) c.rotate(m.r); c.scale(m?.sx ?? 1, m?.sy ?? 1); c.translate(-ax, -ay); c.scale(k, k);
        if (m?.a !== undefined) c.globalAlpha *= m.a;
        ink(g.p, m?.c || color, { gs: 1 / k, gx: i * 210 / k, sh: o.sh, grain: size < 60 ? 0 : undefined });
        c.restore();
      }
      px += (g.a + track + (window.GLYPHS[w].k[ch + s[i + 1]] || 0)) * k;
    }
    return W_;
  }
  window.K = { zoom, W, H, TAU, C, clamp, mix, Ez, P, hash, rnd, noise, setCtx, ctx: () => c, initTextures, ink, at, fillAll, poly, rectPts, rect, blobPts, blob, curve, resample, lerpPts, partial, line, glyph, measure, text };
})();
