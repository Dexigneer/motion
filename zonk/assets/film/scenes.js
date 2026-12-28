/* ZONK, the film. Everything starts wide awake and slows down until it is asleep. */
(function () {
  const { zoom, W, H, TAU, C, clamp, mix, Ez, P, rnd, noise, ink, at, fillAll, poly, rect, blob, curve, resample, line, measure, text, cut, head, sleeper, sheep, wool, moon } = K;
  const cx = W / 2;
  /* cue sheet, seconds. The beats get longer and longer: 1.0, 1.0, 1.1 ... tools/make_audio.py reads this very line */
  const T = { back: 1.45, j1: 3.0, j2: 4.0, j3: 5.05, sit: 6.2, ask: 6.45, book: 8.35, c1: 10.15, c2: 11.45, c3: 12.95, page: 14.6, doze: 16.8, b1: 17.1, b2: 17.95, shut: 18.8, fall: 19.2, land: 23.2, tag: 24.0, sheep: 25.3, click: 27.0, dur: 30 };

  const blink = (t, ...a) => Math.max(0, ...a.map(x => 1 - Math.abs(t - x) / .085));
  const lean = (k, y = H / 2) => { const x = K.ctx(); x.translate(cx, y); x.scale(k, k); x.translate(-cx, -y); };
  /* letters get out of bed one by one (in), and lie back down when they are done (out) */
  const bed = (t, t0, size, o = {}) => (i, n, px, w) => {
    const u = clamp((t - t0 - i * (o.st ?? .035)) / (o.d ?? .85)), v = o.out ? clamp((t - o.out - i * (o.outSt ?? .03)) / (o.outD ?? .55)) : 0; if (u <= 0 || v >= 1) return { a: 0 };
    const s = Ez.spring(u), a = 1.45 * (1 - s) + 1.5 * Ez.in2(v), hw = w / 2, hh = size * .36, c = Math.cos(a), n_ = Math.sin(a), k = Math.min(1, u * 7) * (1 - Ez.in5(v));
    return { r: a, x: hw - (hw * c - hh * n_), y: hh - (hw * n_ + hh * c) + Ez.in3(v) * size * .5, sx: k, sy: k };
  };
  const lines = (L, y, size, lead, color, f, x = cx, align = "c") => L.forEach((s, i) => text(s, x, y + i * lead, size, color, { align, f: f(i) }));

  /* ---------- 1: 3:07. Awake. Counting. ---------- */
  const HX = 520, HY = 1500, HS = .92, EYE = [134, -92], NOSE = [HX + 34 * HS, HY - 404 * HS];
  const APEX = [T.j1, T.j2, T.j3];
  /* where a jumping sheep is; u 0..1 across the screen */
  const hop = u => ({ x: mix(-190, W + 190, u), y: 1330 - 4 * u * (1 - u) * 470, r: mix(-.42, .42, u) });
  function sat(t) { /* the one that stops */
    const u = clamp((t - T.sit + .62) / .62), h = hop(mix(0, .5, u)), rest = NOSE[1] - 96, k = Ez.in3(clamp((u - .45) / .55));
    const q = t - T.sit, sq = q > 0 ? Math.exp(-q * 5) * Math.cos(q * 17) : 0;
    return { x: mix(h.x, NOSE[0], k), y: mix(h.y - 90, rest, k) + Math.max(0, sq) * 30, r: q > 0 ? .10 * Math.exp(-q * 3) * Math.sin(q * 11) : h.r * (1 - k), sq, on: q > 0, u };
  }
  function night(t) {
    /* the camera backs out of one very open eye and discovers that the world lies on its side */
    const u = P(t, T.back - .1, T.back + 1.25, "io3"), z = Math.exp(mix(Math.log(12.4), 0, u)), rot = Math.PI / 2 * (1 - Ez.io2(clamp((t - T.back) / 1.25)));
    const ew = [HX + EYE[1] * HS, HY - EYE[0] * HS], fx = mix(cx, ew[0], u), fy = mix(880, ew[1], u), ctx = K.ctx();
    zoom.g = 1 / Math.max(1, z * .8);
    const s = sat(t), dive = P(t, T.c1 - .7, T.c1, "in2");
    if (dive > 0) { const k = Math.exp(dive * Math.log(10.5)), bx = NOSE[0], by = s.y + 92; ctx.translate(mix(0, cx - bx, dive), mix(0, H / 2 - by, dive)); ctx.translate(bx, by); ctx.scale(k, k); ctx.translate(-bx, -by); }
    lean(1 + .045 * P(t, T.sit + .3, T.c1, "sine"), 1000);
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-ew[0], -ew[1]);
    { const p = new Path2D(); p.rect(-2600, -2600, 6200, 6200); ink(p, C.night); }
    const br = Math.sin(t * 2.1);
    /* headboard, pillow */
    ink(poly([[-60, 1180], [30, 1120], [90, 1140], [96, 2100], [-60, 2100]]), C.plum);
    ink(cut([[-90, 1700], [40, 1600], [330, 1640], [640, 1600], [900, 1650], [1000, 1800], [960, 2100, 1], [-90, 2100, 1]], 5), C.paper, { sh: 10 });
    /* what he looks at */
    let look = [0, 0], nose = 0, op = t < .1 ? 0 : Ez.spring(clamp((t - .1) / .75)); op *= 1 - blink(t, 1.18, 2.62, 7.35);
    if (t > T.back) { let tx = NOSE[0], ty = 700; for (let i = 0; i < 3; i++) { const v = (t - APEX[i]) / 1.12 + .5; if (v > 0 && v < 1) { const h = hop(v); tx = h.x; ty = h.y; } }
      const a = Math.atan2(ty - ew[1], tx - ew[0]), g = P(t, T.back + .5, T.back + 1.1); look = [-Math.sin(a) * 19 * g, Math.cos(a) * 17 * g]; }
    else look = [9 * noise(t * 2.2, 4) * P(t, .7, 1), 0];
    if (s.on) nose = 34 * Math.max(0, s.sq) + 14; for (const j of APEX) { const q = t - j; if (q > 0 && q < .6) nose += Math.exp(-q * 7) * Math.sin(q * 30) * 12; }
    ctx.save(); ctx.translate(HX, HY + br * 3); ctx.rotate(-Math.PI / 2); ctx.scale(HS, HS); head({ open: Math.max(0, op), look, nose, clock: t < T.back + .9, puff: .5 + .5 * br, sway: 6 * br }); ctx.restore();
    /* blanket */
    ink(cut([[880, 2100, 1], [872, 1420, 1], [900, 1290 - br * 8], [1010, 1210 - br * 12], [1240, 1190 - br * 12], [1240, 2100, 1]], 5), C.moss, { sh: 9 }); ink(cut([[866, 1960, 1], [858, 1425], [892, 1284 - br * 8, 1], [958, 1300 - br * 8, 1], [926, 1440], [934, 1960, 1]], 5), C.paper);
    zoom.g = 1;
    /* sheep */
    for (let i = 0; i < 3; i++) { const v = (t - APEX[i]) / 1.12 + .5; if (v <= 0 || v >= 1) continue; const h = hop(v), st = Math.sin(v * Math.PI);
      at(h.x, h.y - 90, h.r, 1.12 + .08 * st, 1.12 - .06 * st, () => sheep({ run: mix(-.5, .9, st), lid: [.0, .3, .55][i], tilt: -.1 })); }
    if (s.u > 0) {
      const q = t - T.book, bk = Ez.spring(clamp(q / .9)), gl = Ez.spring(clamp((q - .55) / .8)), yes = t > T.ask ? P(t, T.ask, T.ask + .4) : 0;
      at(s.x, s.y, s.r, 1.12 * (1 + .2 * Math.max(-.6, s.sq) * s.on), 1.12 * (1 - .24 * Math.max(-.6, s.sq) * s.on), () => {
        const talk = clamp(P(t, T.ask + .1, T.ask + .2) * (1 - P(t, T.ask + .95, T.ask + 1.1)) + P(t, T.book + .6, T.book + .7) * (1 - P(t, T.book + 1.5, T.book + 1.6))) * (.5 + .5 * Math.sin(t * 19));
        sheep({ sit: s.on, front: s.u > .82, run: .8 * (1 - s.u), lid: s.on ? mix(.55, .42, yes) + blink(t, 7.0, 9.3) * .5 : .4, ly: 5, lx: 0, mouth: talk, tilt: .16 * Math.sin(P(t, T.ask, T.ask + .6) * Math.PI / 2) * (1 - P(t, T.book, T.book + .4)), glasses: gl, br: .012 * Math.sin(t * 2.4) });
        if (bk > 0) at(0, mix(20, 82, bk), -.05 * (1 - bk), bk, bk, () => { book(1 - P(dive, .3, .85)); });
        if (bk > .5) for (const m of [-1, 1]) ink(blob(m * 66, 112, 17, 22, 4, 11), C.ink);
      });
    }
    ctx.restore();
    /* numbers. each sheep knocks the last digit off */
    const S = 440, y = 690, show = Ez.spring(clamp((t - T.j1 + .75) / .9)), drop = t - T.ask + .28;
    if (show > 0 && drop < .6) {
      const w = measure("41", S), full = measure("413", S), x0 = cx - full / 2, fd = clamp(drop / .5);
      text("41", x0, y, S, C.apricot, { f: (i, n, px, gw) => ({ ...bed(t, T.j1 - .75, S)(i, n, px, gw), ...(fd > 0 ? { y: Ez.in3(clamp(fd * 1.2 - i * .1)) * -1300 } : {}) }) });
      for (let d = 0; d < 4; d++) { const a = d ? APEX[d - 1] - .06 : T.j1 - .68, b = d < 3 ? APEX[d] - .06 : 99; if (t < a) continue; const out = t - b;
        if (out > .9) continue; const s = d ? Ez.spring(clamp((t - a) / .7)) : 1;
        text(String(d), x0 + w - 14 * S / 1000, y, S, C.apricot, { f: (i, n, px, gw) => d === 0 && out < 0 ? bed(t, a, S)(i, n, px, gw) : out > 0 ? { x: out * 900, y: -420 * out + 2600 * out * out, r: out * 5 } : { sx: s, sy: s, y: (1 - s) * -190 + (fd > 0 ? Ez.in3(clamp(fd * 1.2 - .2)) * -1300 : 0) } }); }
    }
    if (dive < 1 && t > T.ask) {
      lines(["Still", "awake?"], 500, 250, 232, C.paper, i => bed(t, T.ask + i * .18, 250, { out: T.book - .15 + i * .06 }));
      lines(["Try", "something", "boring."], 430, 176, 156, C.paper, i => bed(t, T.book + .5 + i * .17, 176));
    }
  }
  function book(z = 1) { ink(rect(-90, -84, 180, 186, 3, 2), C.paper, { sh: 6 }); ink(rect(-94, -92, 188, 186, 5, 2), C.moss); if (z > .01) text("Zzz", 0, 14, 64, C.paper, { align: "c", w: "M", f: () => ({ sy: z, sx: z }) }); }

  /* ---------- 2: three covers, each one heavier and slower than the last ---------- */
  const spine = () => { const p = new Path2D(); p.rect(0, -60, 44, H + 120); const c = K.ctx(); c.save(); c.globalAlpha = .16; c.fillStyle = C.ink; c.fill(p); c.restore(); };
  const COVERS = [
    t => { fillAll(C.moss, 3); lean(1 + .03 * P(t, 0, 1.6, "lin"));
      lines(["A short", "history", "of gravel"], 470, 200, 184, C.paper, i => bed(t, -.28 + i * .06, 200, { d: .8 }), 96, "l");
      const G = [[150, 1790, 190, 120], [420, 1810, 170, 110], [700, 1800, 200, 130], [960, 1800, 170, 120], [270, 1600, 170, 105], [560, 1620, 160, 100], [850, 1600, 180, 110], [120, 1450, 110, 72], [430, 1440, 140, 85], [720, 1425, 130, 80], [1000, 1430, 120, 84]];
      const col = [C.paper, C.lilac, C.night, C.sand, C.apricot, C.paper, C.plum, C.night, C.sand, C.lilac, C.paper];
      G.forEach((g, i) => { const q = t - .02 - i * .012, b = q > 0 ? Math.exp(-q * 6) * Math.abs(Math.sin(q * 12)) * 34 : 0; at(g[0], g[1] - b, rnd(i, 5) * .2, 1, 1, () => ink(blob(0, 0, g[2], g[3], i + 3, 15, .06), col[i], { sh: 12 })); });
      /* one pebble tries its best */
      const v = Ez.sine(clamp((t - .15) / 1.3)); at(mix(520, 640, v), 1312 + 14 * Math.sin(v * 3), v * 2.1, 1, 1, () => ink(blob(0, 0, 74, 52, 21, 13, .07), C.apricot, { sh: 10 })); spine(); },
    t => { fillAll(C.lilac, 5); lean(1 + .03 * P(t, 0, 1.8, "lin"));
      lines(["Tax law,", "softly."], 470, 210, 192, C.ink, i => bed(t, -.24 + i * .08, 230, { d: .9 }), 96, "l");
      const sw = Math.sin(t * 2.0) * .5 * Math.exp(-t * .5) + .25 * Math.sin(t * 1.3);
      for (let i = 0; i < 19; i++) { const h = i / 18, x = cx + 70 + sw * 120 * h * h + rnd(i, 3) * 26, y = 1880 - i * 46 - (t < .9 ? Math.exp(-t * 6) * Math.abs(Math.sin(t * 13)) * 20 * h : 0); at(x, y, rnd(i, 8) * .05 + sw * .05 * h, 1, 1, () => { ink(rect(-300, -24, 600, 50, i, 5), i % 5 === 2 ? C.sand : i % 7 === 3 ? C.apricot : C.paper, { sh: 7 }); if (i % 2) line([[-250, 2], [-250 + 200 + 90 * rnd(i, 2), 3]], 7, C.plum); }); }
      const f = clamp((t + .15) / 1.75), fx = cx + 70 + Math.sin(f * 9) * 170 * (1 - f) + sw * 120, fy = mix(700, 1000, Ez.sine(f)); at(fx, fy, Math.cos(f * 9) * .5 * (1 - f) - .1, 1, 1, () => { ink(cut([[-120, 20], [-60, -26], [30, -34], [120, -4, 1], [40, 26], [-50, 34]], 5), C.night, { sh: 8 }); line(curve([[-168, 40], [-60, 6], [104, -4]], false, 8), 7, C.paper); }); spine(); },
    t => { fillAll(C.sand, 7); lean(1 + .03 * P(t, 0, 2, "lin"));
      lines(["Every", "beige."], 470, 250, 226, C.plum, i => bed(t, -.2 + i * .1, 250, { d: 1 }), 96, "l");
      const B = ["#e8d8ba", "#dfcaa4", "#d2b98f", "#e6cfae", "#cbb48c", "#efe0c4", "#d9c39c", "#e2cda6", "#c9ae83", "#ead6b2", "#d5be95", "#f0e3ca"];
      for (let i = 0; i < 12; i++) { const c = i % 3, r = Math.floor(i / 3), q = Ez.spring(clamp((t + .05 - i * .055) / 1)), wob = i === 7 ? .16 * P(t, .7, 1.5, "io3") : 0; if (q > 0) at(230 + c * 312, 1010 + r * 268, (1 - q) * .5 + rnd(i, 4) * .02 + wob, q, q, () => ink(rect(-138, -116, 276, 232, i + 4, 5), B[i], { sh: 8 })); } spine(); },
  ];
  function covers(t) {
    const S = [T.c1, T.c2, T.c3], D = [0, .62, .8], ctx = K.ctx(); let i = t < T.c2 - D[1] ? 0 : t < T.c3 - D[2] ? 1 : 2;
    const u = i ? Ez.in3(clamp((t - S[i] + D[i]) / D[i])) : 1, q = t - S[i];
    if (u < 1) { ctx.save(); COVERS[i - 1](t - S[i - 1]); ctx.restore(); }
    const b = i && q > 0 ? Math.exp(-q * 7) * Math.abs(Math.sin(q * 13)) * 34 : 0;
    const open = P(t, T.page - .15, T.page + .75, "io3");
    if (open > 0) { ctx.save(); page(t); ctx.restore(); }
    if (open >= 1) return;
    ctx.save(); ctx.translate(0, i ? -(1 - u) * (H + 40) - b : 0); if (open > 0) { ctx.transform(Math.cos(open * Math.PI / 2), -.22 * Math.sin(open * Math.PI / 2), 0, 1, 0, 0); }
    if (u < 1) { const p = new Path2D(); p.rect(-60, -80, W + 120, H + 110); ctx.shadowColor = "transparent"; ctx.save(); ctx.globalAlpha = .2; ctx.translate(0, 16); ctx.fillStyle = C.ink; ctx.fill(p); ctx.restore(); }
    { const p = poly([[-60, -80], [W + 60, -80], [W + 60, H + 34], [760, H + 14], [300, H + 32], [-60, H + 18]]); ctx.clip(p); } COVERS[i](q); ctx.restore();
  }

  /* ---------- 3: reading. The words fall asleep first ---------- */
  const TXT = ["Gravel is", "small rocks.", "Small rocks", "are gravel."];
  function page(t) {
    fillAll(C.paper, 9); lean(1 + .05 * P(t, T.page + .4, T.shut, "sine"));
    const S = 146, L = 190, y0 = 620; let k = 0; const l = t - T.page;
    text("Chapter one", 98, 410, 68, C.plum, { w: "M" });
    TXT.forEach((s, r) => { const r0 = r;
      text(s, 96, y0 + r * L, S, C.ink, { f: (i, n, px, gw) => { const id = r0 * 5 + i, ap = Ez.spring(clamp((l - .2 - r0 * .3 - i * .02) / .7)); if (ap <= 0) return { a: 0 };
        const t0 = T.doze + (3 - r0) * .30 + ((i * 7) % n) * .095, q = clamp((t - t0) / .75), dir = (i + r0) % 3 === 1 ? -1 : 1; if (q <= 0) return { sx: ap, sy: ap };
        /* tip over, bounce once, slide down a little: gone */
        const f = q < .62 ? Ez.in2(q / .62) : 1 - .1 * Math.sin((q - .62) / .38 * Math.PI), a = 1.42 * f * dir, hw = gw / 2 * dir, hh = S * .36, c = Math.cos(a), n_ = Math.sin(a);
        return { r: a, x: hw - (hw * c - hh * n_), y: hh - (hw * n_ + hh * c) + 14 * f + 260 * Ez.in2(clamp((t - t0 - .75) / 2.6)) }; } }); });
  }
  /* his own eyelids, from the inside */
  function lids(c0) { const c = clamp(c0); if (c <= 0) return;
    const top = mix(-260, 1010, c), bot = mix(H + 260, 1010, c), bow = 250 * (1 - c * .45);
    const E = (y, d) => curve([[-80, y - d * bow * .75], [220, y + d * bow * .1], [cx, y + d * bow * .34], [860, y + d * bow * .1], [W + 80, y - d * bow * .75]], false, 10);
    const a = E(top, 1).map(p => [p[0], c >= 1 ? Math.max(p[1], 0) : p[1]]), lo = c > .72 ? P(c, .72, 1, "io2") : 0;
    const b = E(bot, -1).map((p, i) => [p[0], mix(p[1], a[i][1] - 4, lo)]);
    ink(poly([...b, [W + 80, H + 80], [-80, H + 80]]), C.lilac); ink(poly([...a, [W + 80, -80], [-80, -80]]), C.lilac, { sh: 12 });
    line(a, 26, C.plum, { wob: .15 }); for (let i = 3; i < 38; i += 5) { const p = a[i], v = (i - 20) / 20; line([p, [p[0] + v * 46, p[1] + 74 - Math.abs(v) * 20]], 22, C.plum, { taper: 1 }); }
  }
  function reading(t) { page(t); const w = (a, b, k) => P(t, a - .3, a, "io2") * (1 - P(t, a + .04, a + b, "io3")) * k; lids(Math.max(w(T.b1, .45, .5), w(T.b2, .55, .78), P(t, T.shut - .62, T.shut, "io2"))); }

  /* ---------- 4: falling asleep, literally ---------- */
  /* distance fallen, px: plunge, then drift, then down onto the bed */
  const fallen = t => { const f = t - T.fall; return 2500 * Ez.io2(clamp(f / 1.5)) + 210 * f + 1750 * Ez.in2(clamp((t - T.land + 1.15) / 1.15)); };
  const XH = .5; /* x-height of the typeface: the top of the mattress */
  const LANDY = fallen(T.land), WB = 1150, WS = 404, BED = WB - WS * XH - 82; /* word baseline and size */
  const mixP = (a, b, u) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => mix(v, b[k][i], u)) : mix(a[k], b[k], u); return o; };
  const FALL = { back: Math.PI * .93, head: -Math.PI / 2 + .22, bend: -34, th: [-1.0, -.55], sh: [-.55, -1.35], ua: [-2.0, -1.25], la: [-1.35, -1.75] };
  const LIE = { back: Math.PI * .995, head: -Math.PI / 2 - .06, bend: -8, th: [-.10, -.16], sh: [-.62, -.5], ua: [.5, .95], la: [.1, -.42] };
  const LETTER = (() => { const s = "zonk", w = measure(s, WS); let x = cx - w / 2; return { w, x }; })();
  function dream(t) {
    const day = t < T.click, S = fallen(t), ctx = K.ctx(), q = t - T.land, dn = Math.min(0, S - LANDY), sq = q > 0 ? Math.exp(-q * 3.1) * Math.sin(q * 11.5) : 0;
    fillAll(day ? C.apricot : C.night, 12); if (q > 0) lean(1 + .03 * P(t, T.land + .6, T.dur, "sine"));
    const world = (y, d) => y - S * d;
    /* what is left of the day floats by */
    const stuff = [[180, 900, .42, 0], [900, 1300, .5, 1], [120, 1950, .62, 2], [930, 2350, .45, 3], [230, 2800, .5, 4], [850, 3300, .66, 0], [140, 3700, .42, 2], [930, 4000, .55, 4], [960, 1950, .3, 3], [90, 2500, .3, 1]];
    if (S < LANDY) for (const [x, y, d, k] of stuff) { const Y = world(y * d * 1.5 + 700, d * 1.25); if (Y < -260 || Y > H + 260) continue;
      at(x + 26 * Math.sin(t * 1.1 + y), Y, Math.sin(t * .9 + y) * .5, d * 1.7, d * 1.7, () => { if (k === 0) ink(blob(0, 0, 96, 66, y, 14, .06), C.night); if (k === 1) { ink(rect(-90, -110, 180, 220, 3, 4), C.paper); [-60, -25, 10].forEach(v => line([[-55, v], [50, v]], 9, C.plum)); } if (k === 2) ink(wool(140, 74, 9, 5), C.paper); if (k === 3) ink(rect(-80, -70, 160, 140, 6, 5), C.sand); if (k === 4) ink(blob(0, 0, 70, 50, y, 12, .07), C.moss); }); }
    /* the moon hangs from somewhere above */
    const mq = P(t, T.tag + .2, T.tag + 1.3, "out4"), pull = 34 * (P(t, T.click - .28, T.click, "io2") - Ez.spring(clamp((t - T.click) / .8))), msw = Math.sin((t - T.tag) * 1.9) * .05 * Math.exp(-(t - T.tag) * .4) + (day ? 0 : Math.exp(-(t - T.click) * 2) * Math.sin((t - T.click) * 9) * .05);
    if (mq > 0) at(742, mix(-420, 0, mq), msw, 1, 1, () => { line([[0, -60], [0, 250]], 7, day ? C.ink : C.paper, { wob: .1 }); at(0, 340, 0, 1, 1, () => moon(128, day, 74, pull)); });
    /* the word, a very good mattress */
    if (dn > -1500) {
      const y = WB - dn, col = day ? C.ink : C.paper, br = Math.sin((t - T.land) * 1.7) * P(t, T.land + 1, T.land + 2);
      text("zonk", LETTER.x, y, WS, col, { f: (i, n, px, gw) => { const c0 = (px + gw / 2 - cx) / 300, g = Math.exp(-c0 * c0 * .8), d = sq * g; return { sy: 1 - .30 * d - .012 * br * g, sx: 1 + .13 * d, y: WS * .36 * (.30 * d + .012 * br * g), r: -.10 * d * c0 }; } });
      if (q > 0) { lines(["Bedtime stories.", "Boring on purpose."], 1306, 98, 100, col, i => bed(t, T.tag + i * .32, 98, { st: .028, d: 1 })); text("zonk.app", cx, 1510, 66, day ? C.plum : C.apricot, { align: "c", w: "M", f: bed(t, T.tag + 1.0, 66, { st: .03 }) }); }
    }
    /* words he passes on the way */
    const ty = 385 + (2920 - S) * .8; if (S < LANDY && ty < H + 400) lines(["Nobody", "has ever", "heard", "the ending."], 0, 176, 0, C.ink, r => (i, n, px) => { const Y = ty + r * 190, w = Math.sin(t * 2.6 + i * .7 + r) * .035; return { y: Y, r: w, x: 5 * Math.sin(t * 2 + r) }; });
    /* him */
    const inn = P(t, T.fall - .1, T.fall + 1.15, "out3"), set = P(t, T.land - .5, T.land + .18, "io2"), fl = Math.sin(t * 5.2) * (1 - set), p = mixP(FALL, LIE, set);
    p.th = p.th.map((v, i) => v + .13 * fl * (i ? 1 : -1)); p.sh = p.sh.map((v, i) => v + .18 * Math.sin(t * 5.2 + 1 + i) * (1 - set)); p.ua = p.ua.map((v, i) => v + .16 * Math.sin(t * 4.3 + i * 2) * (1 - set) + sq * .3 * (q > 0)); p.la = p.la.map((v, i) => v + .2 * Math.sin(t * 4.3 + 1 + i * 2) * (1 - set)); p.bend += sq * (q > 0) * 60; p.th = p.th.map(v => v - sq * (q > 0) * .22); p.sh = p.sh.map(v => v - sq * (q > 0) * .3);
    const br = Math.sin((t - T.land) * 1.7), hy = q > 0 ? BED + sq * 74 : mix(mix(2300, 1330, inn), BED, P(t, T.land - 1.0, T.land, "in2")) + 14 * Math.sin(t * 1.7) * (1 - set);
    at(mix(648, 604, set), hy, (.34 * Math.sin((t - T.fall) * 1.15) - .05) * (1 - set), mix(1.08, .86, set), mix(1.08, .86, set), () => sleeper(p, { open: 0, puff: q > 0 ? .5 + .5 * br : .5, sway: mix(-190, -110, set) + 20 * fl }));
    /* the sheep comes down after him */
    const sf = P(t, T.sheep - 1.35, T.sheep, "in2"), sg = t - T.sheep, sb = sg > 0 ? Math.exp(-sg * 4.4) * Math.cos(sg * 14) : 0;
    if (sf > 0) at(566 + 60 * Math.sin((1 - sf) * 5), mix(-200, BED - 150, sf) + Math.max(0, sb) * 22 + (sg > 0 ? -br * 4 : 0), Math.sin((1 - sf) * 5) * .3, 1 + .15 * sb * (sg > 0), 1 - .18 * sb * (sg > 0), () => sheep({ front: 1, sit: 1, glasses: 1, lid: day ? .42 + blink(t, T.sheep + .7) * .5 : mix(.6, 1.1, P(t, T.click + .3, T.click + 1.1)), hy: -14 * P(t, T.click - .5, T.click - .3) + 18 * P(t, T.click + .5, T.click + 1.3), lx: 7 * P(t, T.sheep + .6, T.sheep + .8), ly: mix(5, -4, P(t, T.sheep + .6, T.sheep + .8)), tilt: .22 * P(t, T.click - .7, T.click - .3) * (1 - P(t, T.click + .2, T.click + .8)) }));
    if (day && t > T.click - .75) { const a = P(t, T.click - .75, T.click - .35); line(curve([[650, BED - 170], [mix(670, 730, a), mix(BED - 130, BED - 200, a)], [mix(670, 782, a), mix(BED - 130, 558 + pull, a)]], false, 8), 25, C.ink, { wob: .1 }); }
    /* he snores in the same typeface */
    if (q > .9) for (let i = 0; i < 6; i++) { const l = t - T.land - 1.1 - i * 1.15; if (l <= 0 || l > 2.6) continue; const u = l / 2.6; text("z", 262 + 40 * Math.sin(l * 2.2 + i) - u * 90, BED - 130 - u * 330, mix(50, 128, u), day ? C.plum : C.lilac, { align: "c", f: () => ({ r: .25 * Math.sin(l * 2 + i), sx: Math.min(1, l * 4) * (1 - P(u, .8, 1)), sy: Math.min(1, l * 4) * (1 - P(u, .8, 1)) }) }); }
  }

  function frame(t) {
    const ctx = K.ctx(); zoom.g = 1;
    if (t < T.c1) return night(t);
    if (t < T.page + .75) return covers(t);
    if (t < T.fall) return reading(t);
    /* the closed eye slides up and out; we are inside now */
    const u = P(t, T.fall, T.fall + .7, "io3");
    if (u < 1) { ctx.save(); ctx.translate(0, -u * (H + 60)); fillAll(C.lilac, 4); lids(1); ctx.restore(); ctx.save(); ctx.translate(0, (1 - u) * (H + 60)); ctx.clip(poly([[-60, -20], [260, 8], [560, -14], [860, 10], [W + 60, -10], [W + 60, H + 60], [-60, H + 60]])); }
    dream(t); if (u < 1) ctx.restore();
  }

  /* shutter: n sub-frames averaged over a third of a frame, so fast moves smear like film instead of stepping */
  const FILM = window.FILM = { T, ready: false, dur: T.dur, canvas: null };
  let main, sub, subc;
  FILM.init = async canvas => {
    K.initTextures(); FILM.canvas = canvas; main = canvas.getContext("2d", { alpha: false });
    sub = document.createElement("canvas"); sub.width = W; sub.height = H; subc = sub.getContext("2d", { alpha: false }); FILM.ready = true;
  };
  FILM.draw = (t, n = 1) => {
    t = clamp(t, 0, T.dur - 1e-4);
    if (n <= 1) { main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; K.setCtx(main); main.save(); frame(t); main.restore(); return; }
    const d = .32 / 60; let e = t + d; for (const q of [T.c1, T.click]) if (q > t && q <= e) e = q - 1e-5; /* never average across a hard cut */
    K.setCtx(subc);
    for (let i = 0; i < n; i++) { subc.setTransform(1, 0, 0, 1, 0, 0); subc.globalAlpha = 1; subc.save(); frame(mix(t, e, i / n)); subc.restore(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1 / (i + 1); main.drawImage(sub, 0, 0); }
    main.globalAlpha = 1;
  };
})();
