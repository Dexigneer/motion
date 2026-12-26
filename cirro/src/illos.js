/* Cut-paper illustrations. Each one lives in a ±50 box and is built from flat scraps — no outlines, no icon font. */
(function () {
  const { C, disc, box, poly, svg, fill, arc, toPath, cut, memo } = E;
  const I = (window.I = {});
  // a = light scrap, b = mid scrap, c = dark scrap
  I.plane = (g, a, b, c) => {
    fill(g, poly([[-6, 6], [-48, 30], [-48, 20], [-6, -14]], 2, 1), b); fill(g, poly([[6, 6], [48, 30], [48, 20], [6, -14]], 3, 1), b);
    fill(g, poly([[-3, 34], [-20, 47], [-20, 40], [-3, 26]], 4, 1), b); fill(g, poly([[3, 34], [20, 47], [20, 40], [3, 26]], 5, 1), b);
    fill(g, poly([[0, -50], [6, -42], [8, -28], [7, 30], [3, 46], [-3, 46], [-7, 30], [-8, -28], [-6, -42]], 6, 0.8), a);
    fill(g, poly([[-5, -36], [5, -36], [6, -30], [-6, -30]]), c);
  };
  I.bed = (g, a, b, c) => {
    fill(g, box(-48, -34, 9, 66, 0, 2), b); fill(g, box(40, -8, 8, 40, 0, 3), b);
    fill(g, box(-42, 4, 86, 20, 0, 4), a); fill(g, box(-36, -12, 28, 17, 7, 5), a);
    fill(g, poly([[-10, -8], [42, -4], [42, 14], [-6, 14]], 7, 1.2), c); fill(g, poly([[-10, -8], [0, -7.4], [4, 14], [-6, 14]], 8, 0.5), b);
  };
  I.sardine = (g, a, b, c) => {
    fill(g, poly([[34, 0], [52, -17], [48, 0], [52, 17]], 1, 1.2), b);
    fill(g, memo("sard", () => toPath([cut([].concat(arc(-6, 22, 50, 40, Math.PI * 1.16, Math.PI * 1.86, 40), arc(-6, -22, 50, 40, Math.PI * 0.14, Math.PI * 0.84, 40)), 9, 0.7, 3)])), a);
    fill(g, poly([[-6, -17], [8, -28], [16, -14]], 5, 1), b);
    fill(g, poly([[-28, -13], [-22, -15], [-19, 0], [-22, 15], [-28, 13], [-25, 0]], 4, 0.5), c);
    fill(g, disc(-37, -3, 3.6, 3.6, 2), c);
    [[-8, 0], [4, 0], [16, 0]].forEach((q, i) => fill(g, poly([[q[0], -10 + i], [q[0] + 4, -10 + i], [q[0] + 8, 0], [q[0] + 4, 10 - i], [q[0], 10 - i], [q[0] + 4, 0]], i, 0.4), b));
  };
  I.map = (g, a, b, c) => {
    fill(g, poly([[-46, -24], [-16, -34], [-16, 34], [-46, 44]], 1, 1), a); fill(g, poly([[-16, -34], [16, -24], [16, 44], [-16, 34]], 2, 1), b); fill(g, poly([[16, -24], [46, -34], [46, 34], [16, 44]], 3, 1), a);
    fill(g, svg("M4 18C-14-6-18-16-18-26A20 20 0 0 1 24-26C24-16 18-4 4 18Z"), c); fill(g, disc(3, -26, 8, 8, 3), a);
  };
  I.cal = (g, a, b, c) => {
    fill(g, box(-42, -38, 84, 80, 0, 3, 1.2), a); fill(g, box(-42, -38, 84, 22, 0, 4, 1.2), b);
    fill(g, box(-26, -48, 8, 20, 0, 5, 0.6), c); fill(g, box(18, -48, 8, 20, 0, 6, 0.6), c);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) if (r * 4 + k < 11) fill(g, box(-33 + k * 18, -8 + r * 16, 11, 10, 0, r * 4 + k, 0.6), r === 1 && k > 0 ? c : b);
  };
  I.card = (g, a, b, c) => { g.save(); g.rotate(-0.12); fill(g, box(-47, -31, 94, 62, 6, 3), a); fill(g, box(-47, -20, 94, 14, 0, 4, 0.6), c); fill(g, box(-36, 6, 18, 14, 0, 5, 0.8), b); fill(g, box(8, 14, 28, 6, 0, 6, 0.5), b); g.restore(); };
  I.chat = (g, a, b, c) => {
    fill(g, poly([[-6, -14], [46, -10], [44, 28], [36, 28], [38, 44], [20, 28], [-6, 28]], 3, 1.2), b);
    fill(g, poly([[-47, -40], [22, -42], [20, 10], [-22, 11], [-38, 26], [-36, 10], [-46, 9]], 2, 1.2), a);
    [-32, -14, 4].forEach((x, i) => fill(g, disc(x, -16, 5, 5, i + 2), c));
  };
  I.cam = (g, a, b, c) => {
    fill(g, poly([[-20, -26], [-12, -40], [14, -40], [22, -26]], 1, 1), b); fill(g, box(-47, -27, 94, 64, 5, 2), a); fill(g, box(-47, -6, 94, 12, 0, 6, 0.6), b);
    fill(g, disc(2, 5, 26, 26, 3), c); fill(g, disc(2, 5, 17, 17, 4), b); fill(g, disc(-4, -1, 5, 5, 5), a); fill(g, box(28, -21, 12, 8, 0, 6, 0.4), c);
  };
  I.ticket = (g, a, b, c) => {
    g.save(); g.rotate(-0.2);
    fill(g, memo("tick", () => toPath([cut([].concat([[-48, -28], [48, -28]], arc(48, 0, 9, 9, -Math.PI / 2, -Math.PI * 1.5, 10), [[48, 28], [-48, 28]], arc(-48, 0, 9, 9, Math.PI / 2, -Math.PI / 2, 10)), 5, 0.5, 2)])), a);
    fill(g, poly([[16, -28], [48, -28], [48, -9], [39, 0], [48, 9], [48, 28], [16, 28]]), b);
    fill(g, poly([-1.57, -0.94, -0.31, 0.31, 0.94, 1.57, 2.2, 2.83, 3.46, 4.08].map((q, i) => [-16 + Math.cos(q) * (i % 2 ? 7 : 17), Math.sin(q) * (i % 2 ? 7 : 17)]), 3, 0.5), c); g.restore();
  };
  I.sun = (g, a, b, c, spin = 0) => {
    g.save(); g.rotate(spin);
    for (let i = 0; i < 12; i++) { g.save(); g.rotate((i / 12) * Math.PI * 2); fill(g, poly([[-6, -29], [6, -29], [i % 2 ? 1 : -1, i % 2 ? -44 : -52]], i, 1), i % 2 ? b : a); g.restore(); }
    g.restore(); fill(g, disc(0, 0, 25, 25, 7), a);
  };
  I.brolly = (g, a, b, c) => {
    g.save(); g.rotate(0.16);
    fill(g, box(-2.5, -34, 5, 80, 0, 2, 0.3), c);
    fill(g, svg("M-48 4C-44-28-22-44 0-44S44-28 48 4L32-4L16 4L0-4L-16 4L-32-4Z"), a); fill(g, svg("M-16 4C-16-22-8-38 0-44C8-38 16-22 16 4L0-4Z"), b); fill(g, poly([[-3, -52], [3, -52], [2, -42], [-2, -42]]), c); g.restore();
  };
  I.museum = (g, a, b, c) => {
    fill(g, poly([[-50, -18], [0, -46], [50, -18]], 2, 1), a); fill(g, disc(0, -28, 6, 6, 3), c); fill(g, box(-44, -16, 88, 8, 0, 3, 0.5), b);
    [-38, -18, 2, 22].forEach((x, i) => fill(g, box(x + 3, -8, 11, 38, 0, i + 2, 0.8), a)); fill(g, box(-46, 30, 92, 7, 0, 8, 0.6), b); fill(g, box(-50, 37, 100, 8, 0, 9, 0.6), a);
  };
  I.tramfront = (g, a, b, c) => {
    fill(g, box(-26, -42, 52, 8, 3, 1), b); fill(g, box(-32, -36, 64, 72, 6, 2), a); fill(g, box(-32, 4, 64, 32, 5, 3), b);
    fill(g, box(-26, -26, 15, 24, 0, 4, 0.6), c); fill(g, box(-8, -26, 16, 24, 0, 5, 0.6), c); fill(g, box(11, -26, 15, 24, 0, 6, 0.6), c);
    fill(g, disc(0, 18, 7, 7, 4), a); fill(g, box(-34, 34, 68, 7, 0, 7, 0.5), c); fill(g, poly([[-1, -42], [1, -42], [12, -54], [10, -55]]), b);
  };
  I.heart = (g, a) => fill(g, memo("heart", () => { const q = []; for (let i = 0; i < 90; i++) { const t = (i / 90) * Math.PI * 2; q.push([Math.pow(Math.sin(t), 3) * 46, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.8 - 5]); } return toPath([cut(q, 14, 0.8, 4)]); }), a);
  // cirrus: a cloud cut from two long scraps
  I.cloud = (g, a) => fill(g, memo("cloud", () => { const q = [].concat(arc(-28, 4, 19, 17, Math.PI * 0.5, Math.PI * 1.42, 60), arc(-3, -9, 25, 25, Math.PI * 1.08, Math.PI * 1.84, 60), arc(27, 2, 21, 19, Math.PI * 1.5, Math.PI * 2.5, 60)); return toPath([cut(q, 6.5, 0.35, 9)]); }), a);
  I.pin = (g, a, c) => { fill(g, svg("M0 50C-26 14-32 0-32-16A32 32 0 0 1 32-16C32 0 26 14 0 50Z"), a); fill(g, disc(0, -17, 12, 12, 3), c); };
  I.check = (g, a) => fill(g, poly([[-40, 2], [-24, -14], [-8, 6], [30, -36], [44, -22], [-6, 36]], 3, 1.5), a);
  I.arrow = (g, a) => fill(g, poly([[-42, -10], [6, -10], [2, -38], [46, 2], [2, 40], [6, 12], [-42, 12]], 4, 1.5), a);

  // Tram 28 — side view, about 460 × 300, wheels stand on y = 0
  I.tram = (g, roll) => {
    const { night, n1, n2, blue, sky, ice, frost } = C;
    fill(g, poly([[-20, -300], [-14, -300], [58, -372], [54, -376]], 0, 0), sky); fill(g, box(34, -384, 66, 8, 0, 2, 1), sky);
    fill(g, box(-150, -312, 300, 20, 6, 3), blue); fill(g, poly([[-206, -270], [-186, -296], [186, -296], [206, -270]], 4, 2), frost);
    fill(g, box(-200, -272, 400, 226, 10, 5), sky); fill(g, box(-200, -272, 400, 122, 0, 6, 2), frost);
    [-184, -118, -54, 10, 74, 140].forEach((x, i) => { const w = i === 0 || i === 5 ? 46 : 54; fill(g, box(x, -254, w, 84, 6, i + 3), n2); });
    // passengers
    fill(g, disc(-90, -192, 13, 14, 3), night); fill(g, box(-106, -182, 32, 12, 4, 3), night); fill(g, disc(38, -194, 13, 14, 5), night); fill(g, box(22, -183, 32, 13, 4, 5), night); fill(g, disc(164, -198, 12, 13, 6), night); fill(g, box(150, -188, 30, 18, 4, 7), night);
    fill(g, box(-200, -150, 400, 10, 0, 7, 1), blue); fill(g, box(-200, -74, 400, 8, 0, 8, 1), blue);
    E.word(g, "28", -48, -86, 74, night, { v: 2 });
    fill(g, disc(186, -108, 13, 13, 3), frost);
    fill(g, box(-214, -50, 428, 18, 0, 9, 2), n2); fill(g, box(-90, -34, 180, 16, 0, 10, 2), n1);
    [-118, 118].forEach((x, i) => { g.save(); g.translate(x, -31); g.rotate(roll); fill(g, disc(0, 0, 31, 31, 5 + i), ice); fill(g, disc(0, 0, 19, 19, 7 + i), n2); fill(g, box(-3, -20, 6, 40, 0, 3, 0.4), ice); fill(g, box(-20, -3, 40, 6, 0, 4, 0.4), ice); g.restore(); });
  };

  // pointing hand with sleeve; fingertip at 0,0, arm runs down-right
  I.hand = (g, press) => {
    const { frost, ice, blue, sky, n2 } = C;
    fill(g, poly([[128, 268], [262, 214], [560, 700], [330, 800]], 3, 4), blue); fill(g, poly([[118, 250], [254, 196], [276, 236], [136, 292]], 4, 3), sky);
    fill(g, memo("hand", () => toPath([cut([[-20, 6], [-15, -14], [2, -20], [18, -12], [66, 78], [80, 76], [92, 60], [112, 56], [130, 72], [146, 62], [166, 64], [180, 86], [198, 82], [216, 94], [226, 122], [250, 214], [126, 266], [84, 226], [28, 190], [6, 168], [10, 146], [34, 140], [62, 152]], 1e9, 2.2, 6)])), frost);
    fill(g, poly([[96, 66], [101, 64], [124, 118], [118, 120]]), ice); fill(g, poly([[146, 70], [151, 69], [170, 116], [164, 118]]), ice); fill(g, poly([[194, 90], [199, 89], [212, 126], [206, 128]]), ice);
    fill(g, poly([[-13, 1], [-9, -11], [2, -14], [9, -8], [5, 6], [-6, 10]], 3, 1), sky);
  };

  // one Lisbon house, bottom-left at 0,0
  I.house = (g, w, h, wall, roof, win, seed) => {
    fill(g, box(0, -h, w, h + 40, 0, seed, 3), wall);
    const k = E.hash(seed * 3.7);
    if (k < 0.62) fill(g, poly([[-10, -h + 4], [w * 0.2, -h - w * 0.26], [w * 0.82, -h - w * 0.24], [w + 10, -h + 4]], seed, 3), roof);
    else fill(g, poly([[-8, -h + 4], [w * 0.5, -h - w * 0.42], [w + 8, -h + 4]], seed, 3), roof);
    if (k > 0.3) fill(g, box(w * 0.68, -h - w * 0.4, w * 0.12, w * 0.3, 0, seed + 2, 2), wall);
    const nx = Math.max(2, Math.round(w / 70)), ny = Math.max(1, Math.floor(h / 105));
    for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) if (E.hash(seed + r * 7 + c * 3) > 0.16) fill(g, box((w / nx) * (c + 0.5) - 13, -h + 34 + r * 100, 26, 44, 0, seed + r + c, 1.6), win);
  };
  I.dome = (g, wall, roof, win) => {
    fill(g, box(-150, -210, 300, 250, 0, 3, 3), wall); fill(g, box(-90, -330, 180, 125, 0, 4, 3), wall);
    fill(g, memo("dome", () => toPath([cut(arc(0, -326, 104, 128, Math.PI, Math.PI * 2, 50), 26, 1.5, 4)])), roof); fill(g, box(-16, -486, 32, 40, 0, 5, 2), wall); fill(g, poly([[-20, -484], [0, -524], [20, -484]], 2, 2), roof);
    [-66, -14, 38].forEach((x, i) => fill(g, box(x, -304, 28, 74, 10, i + 2), win)); [-120, -40, 40, 92].forEach((x, i) => fill(g, box(x, -170, 30, 60, 0, i + 2, 2), win));
  };

  // perforated postage stamp; img is drawn as a hard-cropped photo
  I.stamp = (g, img, w, h, o = {}) => {
    const path = memo(`st${w}x${h}`, () => {
      const r = 7, gap = 21, p = new Path2D(), nx = Math.round(w / gap), ny = Math.round(h / gap), q = [];
      const edge = (x0, y0, dx, dy, n, len) => { const st = len / n; for (let i = 0; i < n; i++) { const m = (i + 0.5) * st; q.push(["l", x0 + dx * (m - r), y0 + dy * (m - r)]); q.push(["a", x0 + dx * m, y0 + dy * m, Math.atan2(-dy, -dx)]); } q.push(["l", x0 + dx * len, y0 + dy * len]); };
      p.moveTo(-w / 2, -h / 2); edge(-w / 2, -h / 2, 1, 0, nx, w); edge(w / 2, -h / 2, 0, 1, ny, h); edge(w / 2, h / 2, -1, 0, nx, w); edge(-w / 2, h / 2, 0, -1, ny, h);
      q.forEach((s) => (s[0] === "l" ? p.lineTo(s[1], s[2]) : p.arc(s[1], s[2], r, s[3], s[3] + Math.PI, true))); p.closePath(); return p;
    });
    fill(g, path, o.paper || C.frost);
    const m = 20, cap = o.cap ? Math.max(34, h * 0.105) : 0, iw = w - 2 * m, ih = h - 2 * m - cap;
    if (img) { const s = Math.max(iw / img.width, ih / img.height), sw = iw / s, sh = ih / s; g.drawImage(img, (img.width - sw) * (o.fx ?? 0.5), (img.height - sh) * (o.fy ?? 0.5), sw, sh, -w / 2 + m, -h / 2 + m, iw, ih); }
    if (cap) { const fs = Math.max(20, h * 0.055); E.type(g, o.cap, -w / 2 + m, h / 2 - m - cap * 0.18, fs, C.night, 600); E.type(g, o.val || "28c", w / 2 - m, h / 2 - m - cap * 0.18, fs, C.blue, 700, "right"); }
  };
})();
