/* Cirro v5 — tiny cut-paper engine. Everything is a pure function of time. */
(function () {
  const E = (window.E = {});
  const C = (E.C = { night: "#070d1c", n1: "#0f1c38", n2: "#1c3466", blue: "#3f7fd9", sky: "#8ec5ff", ice: "#cfe8ff", frost: "#f3f9ff" });
  E.W = 1920; E.H = 1080; E.B = 60 / 128;

  // ---------- maths ----------
  const clamp = (E.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  const lerp = (E.lerp = (a, b, k) => a + (b - a) * k);
  E.p = (t, a, d) => clamp((t - a) / d);
  E.io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  E.io5 = (x) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2);
  E.out = (x) => 1 - Math.pow(1 - x, 3);
  E.out5 = (x) => 1 - Math.pow(1 - x, 5);
  E.in2 = (x) => x * x; E.in3 = (x) => x * x * x;
  E.back = (x, s = 1.9) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
  E.smooth = (x) => x * x * (3 - 2 * x);
  // damped spring step response, 0 → 1 with overshoot
  E.spring = (t, a, f = 3, z = 0.32) => {
    const x = t - a; if (x <= 0) return 0;
    const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * x));
  };
  // decaying wobble after an impulse
  E.ring = (t, a, f = 3, d = 5) => (t <= a ? 0 : Math.exp(-(t - a) * d) * Math.sin(2 * Math.PI * f * (t - a)));
  const hash = (E.hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); });
  const jit = (n) => hash(n) * 2 - 1;

  // ---------- scissors ----------
  // turn a dense outline into something cut by hand: corners stay, curves become uneven facets
  const cut = (E.cut = (pts, step, amp, seed) => {
    const n = pts.length, out = [];
    let acc = 0, next = step * (0.6 + hash(seed) * 0.8);
    for (let i = 0; i < n; i++) {
      const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n];
      const ax = b[0] - a[0], ay = b[1] - a[1], bx = c[0] - b[0], by = c[1] - b[1];
      const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
      if (la < 1e-6) continue;
      acc += la;
      const cos = lb < 1e-6 ? 1 : (ax * bx + ay * by) / (la * lb);
      if (cos < 0.86) { out.push([b[0] + jit(seed + i * 3.1) * amp, b[1] + jit(seed + i * 7.7) * amp]); acc = 0; next = step * (0.6 + hash(seed + i) * 0.8); }
      else if (acc >= next) { out.push([b[0] + jit(seed + i * 5.3) * amp * 0.7, b[1] + jit(seed + i * 9.9) * amp * 0.7]); acc = 0; next = step * (0.6 + hash(seed + i * 2.3) * 0.8); }
    }
    return out;
  });
  const toPath = (E.toPath = (rings) => { const p = new Path2D(); rings.forEach((r) => { r.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); p.closePath(); }); return p; });

  const cache = new Map();
  const memo = (k, f) => { let v = cache.get(k); if (!v) cache.set(k, (v = f())); return v; };
  const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  E.arc = arc;
  // shapes (memoised by their arguments)
  E.disc = (x, y, rx, ry = rx, seed = 1, step) => memo(`d${x},${y},${rx},${ry},${seed},${step}`, () => toPath([cut(arc(x, y, rx, ry, 0, Math.PI * 2, 90).slice(0, -1), step || Math.max(3, Math.max(rx, ry) * 0.3), Math.max(rx, ry) * 0.012, seed)]));
  E.box = (x, y, w, h, r = 0, seed = 1, amp) => memo(`b${x},${y},${w},${h},${r},${seed},${amp}`, () => {
    const a = amp ?? Math.min(w, h) * 0.012;
    let q;
    if (r) q = [].concat(arc(x + w - r, y + r, r, r, -Math.PI / 2, 0, 10), arc(x + w - r, y + h - r, r, r, 0, Math.PI / 2, 10), arc(x + r, y + h - r, r, r, Math.PI / 2, Math.PI, 10), arc(x + r, y + r, r, r, Math.PI, Math.PI * 1.5, 10));
    else q = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    return toPath([cut(q, r ? r * 0.5 : 1e9, a, seed)]);
  });
  E.poly = (pts, seed = 0, amp = 0) => memo(`p${pts.join()},${seed},${amp}`, () => toPath([pts.map((q, i) => [q[0] + jit(seed + i * 3.3) * amp, q[1] + jit(seed + i * 6.1) * amp])]));
  E.svg = (d) => memo("s" + d, () => new Path2D(d));
  E.memo = memo;

  // ---------- lettering cut from Space Grotesk Bold ----------
  const glyph = (ch, v) => memo(`g${ch}${v}`, () => {
    const g = GLYPHS[ch] || GLYPHS[" "];
    return toPath(g.c.map((c, i) => cut(c, 0.043, 0.0034, ch.charCodeAt(0) * 13 + i * 5 + v * 101)));
  });
  E.tw = (s, size, tr = -0.035) => { let w = 0; for (const c of s) w += (GLYPHS[c].w + tr) * size; return w - tr * size; };
  // draw a word; fx(i, x, w, ch) may return {dx,dy,r,sx,sy,color,hide}; letters pivot on their own baseline centre
  E.word = (g, s, x, y, size, color, o = {}) => {
    const tr = o.tr ?? -0.035; let cx = x, i = 0;
    for (const ch of s) {
      const w = GLYPHS[ch].w * size;
      const f = (o.fx && o.fx(i, cx, w, ch)) || {};
      if (!f.hide && ch !== " " && (f.sy === undefined || Math.abs(f.sy) > 0.004)) {
        g.save();
        g.translate(cx + w / 2 + (f.dx || 0), y + (f.dy || 0));
        if (f.r) g.rotate(f.r);
        g.scale((f.sx ?? 1) * size, (f.sy ?? 1) * size);
        g.translate(-GLYPHS[ch].w / 2, 0);
        g.fillStyle = f.color || color;
        g.fill(glyph(ch, o.v || 0));
        g.restore();
      }
      cx += w + tr * size; i++;
    }
    return cx - tr * size;
  };
  // small set type
  E.type = (g, s, x, y, size, color, wght = 500, align = "left") => { g.font = `${wght} ${size}px "Space Grotesk"`; g.textAlign = align; g.fillStyle = color; g.fillText(s, x, y); };

  // ---------- the line ----------
  E.stroke = (g, pts, w, color) => {
    g.strokeStyle = color; g.lineCap = "round"; g.lineJoin = "round";
    if (typeof w === "number") { g.lineWidth = w; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); return; }
    for (let i = 1; i < pts.length; i++) { g.lineWidth = w(i / (pts.length - 1), pts[i]); g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke(); }
  };
  // rope with a travelling loop: Euler's elastica (x = u − 2L·tanh, y = 2L·sech), optionally settling into a true circle
  E.rope = (g, o) => {
    const { x0, x1, y, s, L, thin = 12, thick = 12, round = 0, R = 0, Rx = 0, cy = 0, yf, color } = o;
    const Y = (x) => y + (yf ? yf(x) : 0);
    const pts = [], ws = [];
    const push = (x, yy, w) => { pts.push([x, yy]); ws.push(w); };
    if (L < 1) { for (let x = x0; x <= x1 + 1; x += 24) push(x, Y(x), thin); }
    else {
      const U = 5.2 * L, N = 170, xa = s - (U - 2 * L), xb = s + (U - 2 * L);
      for (let x = x0; x < xa; x += 24) push(x, Y(x), thin);
      for (let i = 0; i <= N; i++) {
        const u = lerp(-U, U, i / N), sech = 1 / Math.cosh(u / L);
        let px = s + u - 2 * L * Math.tanh(u / L), py = Y(px) - 2 * L * (sech - 0.01103), w = lerp(thin, thick, E.smooth(clamp((sech - 0.16) / 0.3)));
        if (round > 0) {
          const h = 2.2 * L; let cx2, cy2, cw;
          if (Math.abs(u) <= h) { const a = Math.PI / 2 - (u / h) * Math.PI - Math.PI * 0; cx2 = s + Math.cos(Math.PI / 2 - ((u + h) / (2 * h)) * 2 * Math.PI) * (Rx || R); cy2 = cy + Math.sin(Math.PI / 2 - ((u + h) / (2 * h)) * 2 * Math.PI) * R; cw = thick; }
          else { cx2 = s + Math.sign(u) * (Math.abs(u) - h) * ((U - 2 * L) / (U - h)); cy2 = lerp(cy + R, Y(cx2), E.smooth(clamp((Math.abs(u) - h) / (0.55 * L)))); cw = lerp(thick, thin, E.smooth(clamp((Math.abs(u) - h) / (0.35 * L)))); }
          px = lerp(px, cx2, round); py = lerp(py, cy2, round); w = lerp(w, cw, round);
        }
        push(px, py, w);
      }
      for (let x = xb; x <= x1; x += 24) push(x, Y(x), thin);
      push(x1, Y(x1), thin);
    }
    E.stroke(g, pts, (k) => ws[Math.round(k * (ws.length - 1))], color);
  };
  E.at = (g, x, y, r, s, f, sy) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s, sy ?? s); f(g); g.restore(); };
  E.fill = (g, path, color) => { g.fillStyle = color; g.fill(path); };
})();
