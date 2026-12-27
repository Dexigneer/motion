/* SUMI, the film. One ink line: it leaves two mouths, tangles, asks, becomes the product, ends as the mark. */
(function () {
  const { W, H, TAU, C, clamp, mix, Ez, P, rnd, noise, ink, at, fillAll, poly, rectPts, rect, blob, curve, resample, lerpPts, partial, line, measure, text, person, portrait, picture, hand, scissors, MARK, ASK } = K;
  const cx = 960;
  /* cue sheet, seconds */
  /* locked to a 144 BPM grid (one beat = B) and to the voice-over */
  const B = 60 / 144, T = { ask: 8 * B, drop: 16 * B - .56, word: 16 * B - .06, remix: 28 * B, bar: 34 * B, cut: 51 * B, plan: 51 * B + .25, miss: 64 * B, paste: 30.6, tick: 76 * B, slogan: 80 * B, end: 88 * B, dur: 42 };
  const REMIX = B;

  /* letters stand up from their baseline like a pop-up book */
  const rise = (t, t0, st, size, o = {}) => (i, n) => {
    const k = o.rev ? n - 1 - i : i, u = (t - t0 - k * st) / (o.d || .62), s = u <= 0 ? 0 : Ez.spring(u);
    let out = 0; if (o.out) out = P(t, o.out + k * (o.outSt ?? .015), o.out + k * (o.outSt ?? .015) + .3, "in3");
    const sy = s * (1 - out);
    return { sy: Math.max(0, sy), sx: u <= 0 ? 0 : 1 + (1 - s) * -.16, y: (1 - sy) * size * .36, r: u >= 1 ? 0 : (1 - s) * .3 * (i % 2 ? 1 : -1) };
  };
  const talk = (t, a, b, s) => clamp(P(t, a, a + .1, "out2") * (1 - P(t, b - .12, b, "in2"))) * clamp(.5 + .75 * Math.sin(t * 17 + s) * (.6 + .4 * Math.sin(t * 7.3 + s * 3)));
  const blink = (t, ...at_) => Math.max(0, ...at_.map(x => 1 - Math.abs(t - x) / .075));

  /* ---------- 1 + 2: Great meeting. So, who does what? ---------- */
  /* the camera is never quite still: a slow lean towards whatever is being read */
  const lean = (k, y = 540) => { const x = K.ctx(); x.translate(cx, y); x.scale(k, k); x.translate(-cx, -y); };
  const mouthL = [474, 706], mouthR = [1446, 706];
  function tangle(t, grow) {
    const o = [], n = 640, sp = t * .5;
    for (let i = 0; i <= n; i++) {
      const u = i / n, e = Math.sin(Math.PI * u) ** 1.35 * grow, f = u * TAU;
      const bx = mix(mouthL[0], mouthR[0], .5 + (u - .5) * (1 - .6 * Math.cos((u - .5) * Math.PI) ** 2 * grow)), by = 706 - 262 * Math.sin(Math.PI * u) ** .9 * (.35 + .65 * grow);
      o.push([bx + e * (178 * Math.cos(f * 8 + 2.6 + sp) + 118 * Math.cos(f * 3 - sp * .7)), by + e * (150 * Math.sin(f * 8 + 2.6 + sp) + 74 * Math.sin(f * 5 + sp * .9))]);
    }
    return o;
  }
  const ASKP = ASK.map(p => [1566 + p[0] * 1.04, 516 + p[1] * 1.04]);
  function open(t) {
    const go = P(t, T.ask, T.ask + .72, "io5"), away = P(t, T.ask - .06, T.ask + .5, "in3");
    lean(1 + .035 * P(t, T.ask + .5, T.drop + .1, "lin") * (1 - P(t, T.drop + .1, T.drop + .56, "io2")));
    fillAll(C.butter, 1);
    /* pink paper opens behind the knot */
    if (t > T.ask - .1) ink(blob(cx, 480, 1350 * P(t, T.ask - .1, T.ask + .62, "io3"), 1200 * P(t, T.ask - .1, T.ask + .62, "io3"), 4, 30, .03), C.pink);
    if (away < 1) {
      const inn = P(t, -.5, .7, "out4"), sw = Math.sin(t * 2.1) * 5;
      const m1 = Math.max(talk(t, .1, 1.35, 0), talk(t, 2.05, 2.8, 2)), m2 = Math.max(talk(t, 1.0, 2.2, 4), talk(t, 2.3, 3.0, 1));
      at(150 - 90 * (1 - inn) - 1000 * away, 566 + sw, -.012 + .022 * m1, 1.15, 1.15, () => person("leo", m1, blink(t, 1.62)));
      at(1770 + 90 * (1 - inn) + 1000 * away, 566 - sw, .012 - .022 * m2, -1.15, 1.15, () => person("ava", m2, blink(t, .55, 2.25)));
      const S = 236;
      text("Great meeting.", cx, 1010, S, C.ink, { align: "c", f: (i, n) => { const r = rise(t, .12, .035, S)(i, n), d = P(t, T.ask - .12 + i * .012, T.ask + .4 + i * .012, "in3"); return { ...r, y: r.y + d * 420, r: r.r + d * rnd(i, 3) * .7 }; } });
    }
    /* the line */
    const grow = mix(.12, 1, P(t, .15, 2.7, "sine")), L = resample(tangle(t, grow), 420);
    const slurp = P(t, T.drop - .1, T.drop + .24, "in3");
    if (t < T.ask) {
      const a = P(t, .02, 1.25, "io2"), b = P(t, .95, 1.9, "io2");
      const e = .52 * a, s = 1 - .48 * b, w = 19;
      if (b >= 1) line(L, w, C.ink, { gap: C.butter, gapW: 9, wob: .22, freq: 30 });
      else { if (e > 0) line(partial(L, 0, e), w, C.ink, { gap: C.butter, gapW: 9, wob: .22, freq: 30, u0: 0, u1: e }); if (b > 0) line(partial(L, s, 1), w, C.ink, { gap: C.butter, gapW: 9, wob: .22, freq: 30, u0: s, u1: 1 }); }
    } else if (slurp < 1) {
      const A = resample(tangle(t, 1), 420), B = resample(ASKP, 420), sp = Ez.spring(clamp((t - T.ask) / 1.25));
      const pts = lerpPts(A, B, u => { const x = clamp((t - T.ask + .06 - u * .16) / .92); return x < 1 ? Ez.io3(x) * 1 + .05 * Math.sin(x * Math.PI) * Math.sin(x * 9) : 1; });
      const w = mix(19, 122, P(t, T.ask + .2, T.ask + .85, "io3"));
      line(partial(pts, slurp, 1), w, C.ink, { gap: go < .75 ? (go < .3 ? null : C.pink) : null, gapW: 9, wob: mix(.22, .1, go), freq: mix(30, 9, go), u0: slurp, u1: 1, dry: go > .98 ? C.pink : null });
    }
    /* So, who does what */
    if (t > T.ask + .3) {
      const S = 262, o1 = T.drop - .02;
      text("So, who", 128, 470, S, C.ink, { f: rise(t, T.ask + .42, .03, S, { out: o1, rev: false }) });
      text("does what", 128, 742, S, C.ink, { f: rise(t, T.ask + .6, .03, S, { out: o1 + .03 }) });
    }
    /* the dot: jumps in under the hook, swallows it, becomes the drop */
    if (t > T.ask + .7) {
      const h = t - T.ask - .7, inn = clamp(h / .42), y0 = 868, bounce = inn < 1 ? Ez.in2(inn) : 1, sq = inn < 1 ? 0 : Math.exp(-(h - .42) * 9) * Math.cos((h - .42) * 24);
      let x = 1566, y = mix(-140, y0, bounce), r = 74, sx = 1 + .3 * sq, sy = 1 - .3 * sq;
      if (inn < 1) { sy = 1.16; sx = .9; }
      const g = P(t, T.drop + .02, T.drop + .24, "out2"); r = mix(74, 112, g);
      const j = clamp((t - T.drop - .2) / .36);
      if (j > 0) { const v = j; x = mix(1566, cx, Ez.sine(v)); y = mix(y0, 540, v) - 330 * 4 * v * (1 - v); sx = mix(1, .82, Math.sin(v * Math.PI)); sy = mix(1, 1.2, Math.sin(v * Math.PI)); }
      const f = t - T.drop - .56;
      if (f < 0) at(x, y + r * (1 - sy) * .5, 0, sx, sy, () => ink(blob(0, 0, r, r, 12, 20, .02), C.ink));
      else splash(f, cx, 540, C.ink);
    }
  }
  function splash(f, x, y, color) {
    const u = Ez.out3(clamp(f / .5)), R = mix(112, 1420, u), o = [], n = 72, k = .34 * (1 - u * .8);
    for (let i = 0; i < n; i++) { const a = i / n * TAU, w = i / n, q = 1 + k * 2.1 * Math.max(0, mix(noise(w * 11, 5), noise(0, 5), clamp(w * 11 - 10))) ** 1.4; o.push([x + Math.cos(a) * R * q, y + Math.sin(a) * R * q * .8]); }
    ink(K.cut(o, 3), color);
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + rnd(i, 2) * .2, d = R * (1.35 + .3 * rnd(i, 7)), r = (26 + 16 * rnd(i, 4)) * (1 - u * .4); ink(blob(x + Math.cos(a) * d, y + Math.sin(a) * d * .8, r, r, i, 12, .05), color); }
  }

  /* ---------- 3: s, u, m, i ---------- */
  function word(t) {
    fillAll(C.ink, 2); lean(1 + .045 * P(t, 1.9, 4.9, "lin"));
    const S = 620, str = "sumi", cols = [C.butter, C.pink, C.tomato, C.sky], tr = -14, w = measure(str, S, "B", tr);
    const xs = []; for (let i = 0; i < 4; i++) { const g = window.GLYPHS.B.g[str[i]][0] * S / 1000; xs.push(cx - w / 2 + measure(str.slice(0, i + 1), S, "B", tr) - g / 2); }
    const spin = Ez.io2(clamp((t - .02) / 1.75)) * TAU * 1.75 - 2.2;
    for (let i = 0; i < 4; i++) {
      const pop = Ez.spring(clamp((t - .02 - i * .05) / .7)), a = spin + i * TAU / 4, R = 306 * pop * (1 - .1 * Math.sin(clamp(t / 1.2) * Math.PI));
      const j = clamp((t - .966 - i * B / 4) / .62), u = Ez.io3(j), hit = t - .966 - i * B / 4 - .56, sq = hit > 0 ? Math.exp(-hit * 8) * Math.sin(hit * 26) * .16 : 0;
      const ox = cx + Math.cos(a) * R * 1.25, oy = 540 + Math.sin(a) * R, x = mix(ox, xs[i], u), y = mix(oy, 440, u) - Math.sin(j * Math.PI) * 60;
      const s = pop * mix(.62, 1, u), rot = mix(Math.sin(a) * .5, 0, u);
      text(str[i], x, y + S * .36, S, cols[i], { align: "c", f: () => ({ sx: s * (1 + sq), sy: s * (1 - sq), r: rot, y: sq * S * .26 }) });
    }
    text("Meeting notes that act.", cx, 868, 104, C.paper, { align: "c", f: rise(t, 3.15, .018, 104) });
  }

  /* ---------- 4: one mark, six posters ---------- */
  const mk = (s, y = 0) => MARK.map(p => [p[0] * s, p[1] * s + y]);
  function remix(t) {
    const i = Math.min(5, Math.floor(t / REMIX)), l = t - i * REMIX, z = 1 + .05 * Ez.out3(clamp(l / REMIX));
    const s = 2.05, M = mk(s, 20), r = [-.05, .04, -.02, .05, -.04, 0][i];
    fillAll([C.tomato, C.pink, C.butter, C.green, C.paper, C.sky][i], 10 + i);
    at(cx, 540, r, i === 5 ? 1.06 - .06 * Ez.sine(l / REMIX) : z, i === 5 ? 1.06 - .06 * Ez.sine(l / REMIX) : z, () => {
      if (i === 0) line(M, 132, C.ink, { gap: C.tomato, gapW: 26, wob: .13, freq: 7, dry: C.tomato, dryEnd: 1 });
      if (i === 1) [[232, C.green], [172, C.butter], [112, C.tomato], [50, C.paper]].forEach(([w, c]) => line(M, w, c, { wob: .05, freq: 6 }));
      if (i === 2) { const B = resample(M, 34); B.forEach((p, k) => { const q = 40 + 22 * Math.sin(k * .55 - l * 9); ink(blob(p[0], p[1], q, q, k, 13, .05), k % 3 === 1 ? C.tomato : k % 3 === 2 ? C.green : C.ink, { sh: 7 }); }); }
      if (i === 3) { const str = "sumisumisumisumisumisumisumisumi", B = resample(M, 400); for (let k = 0; k < 32; k++) { const u = (k + .5) / 32, a = Math.floor(clamp(u + l * .05, 0, .985) * 399), p = B[a], q = B[Math.min(399, a + 3)]; at(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), 1, 1, () => text(str[k], 0, 46, 128, [C.paper, C.pink, C.butter, C.sky][k % 4], { align: "c" })); } }
      if (i === 4) { const B = resample(M, 74); for (let k = 0; k < 73; k++) { const p = B[k], q = B[k + 1], h = 58 + 14 * rnd(k, 3); at(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0]) + .32, 1, 1, () => ink(poly([[-7, -h], [8, -h + 5], [9, h], [-6, h - 6]]), k % 2 ? C.tomato : C.ink)); } }
      if (i === 5) line(M, 96, C.ink, { gap: C.sky, gapW: 24, wob: .13, freq: 7 });
    });
  }

  /* ---------- 5: the bar ---------- */
  const BX = 350, BR = 1570, BB = 872, BH = 164, PAD = 36, TILE = 104, CY = BB - BH / 2, BTN = 46;
  const BTNX = BR - PAD - BTN;
  /* perimeter as one line, starting and ending at the middle of the top edge, bottom centre in the middle */
  function perimeter(h, n) {
    const y0 = BB - h, o = [], j = (k, s) => rnd(k, s) * 3;
    const pts = [[cx, y0], [cx - 300, y0 + j(1, 1)], [BX + 40, y0 + j(2, 1)], [BX + 13, y0 + 12], [BX, y0 + 40], [BX + j(3, 1), BB - 40], [BX + 12, BB - 13], [BX + 40, BB], [cx - 300, BB + j(4, 1)], [cx, BB], [cx + 300, BB + j(5, 1)], [BR - 40, BB], [BR - 12, BB - 12], [BR, BB - 40], [BR + j(6, 1), y0 + 40], [BR - 13, y0 + 12], [BR - 40, y0], [cx + 300, y0 + j(7, 1)], [cx, y0]];
    return resample(pts, n);
  }
  const SRC = ["Call", "Chat", "Doc", "Voice memo"], ASKTXT = "Turn this into one plan.";
  function bar(t) {
    const n = 260, tin = i => [.98, 1.7, 2.45, 3.5][i], dock = i => 45 * B - T.bar - .5 + i * B / 2, dk = .5, press = 50 * B - T.bar - .03;
    const openU = Ez.spring(clamp((t - dock(0) - .16) / .8)), h = BH + (TILE + PAD - 6) * openU;
    let kick = 0; for (let i = 0; i < 4; i++) { const q = t - dock(i) - dk + .03; if (q > 0) kick += Math.exp(-q * 13) * Math.sin(q * 34) * 11; }
    const pq = t - press - .06; if (pq > 0) kick += Math.exp(-pq * 12) * Math.sin(pq * 30) * 9;
    fillAll(C.sky, 15); lean(1 + .045 * P(t, 1.3, 7.6, "lin"));
    /* once everything is in, lean closer */
    const zoom = P(t, dock(1), dock(3) + .75, "io3"), kz = 1 + .16 * zoom, ctx = K.ctx(); ctx.translate(cx, 540); ctx.scale(kz, kz); ctx.translate(-cx, -540 - 190 * zoom);
    at(0, kick, 0, 1, 1, () => {
      /* the mark uncoils, lies flat, wraps itself into a field */
      const u1 = clamp(t / .52), M = resample(MARK.map(p => [cx + p[0] * 2.05, 560 + p[1] * 2.05]), n);
      const flat = Array.from({ length: n }, (_, i) => [mix(BX - 80, BR + 80, i / (n - 1)), BB]), box = perimeter(h, n);
      const wrap = P(t, .42, .98, "io3");
      let pts = lerpPts(M, flat, u => Ez.io3(clamp((u1 * 1.3 - Math.abs(u - .5) * .6))));
      if (t > .42) pts = lerpPts(pts, box, wrap).map((p, i) => { const u = i / (n - 1), lift = Math.sin(wrap * Math.PI) * 120 * (Math.abs(u - .5) * 2) ** 2; return [p[0] + (u < .5 ? -1 : 1) * lift, p[1]]; });
      if (wrap > 0) ink(poly(pts), C.paper, { sh: 14 * wrap });
      line(pts, mix(96, 11, P(t, .04, .6, "io3")), C.ink, { gap: u1 < .5 ? C.sky : null, gapW: 20, wob: .16, freq: mix(7, 24, P(t, .1, .6)) });
      const bs = Ez.spring(clamp((t - .86) / .6));
      if (bs > 0) {
        const q = pq > -.06 ? clamp((pq + .06) / .06) * (1 - .0) - P(t, press + .1, press + .3, "out3") : 0, k = bs * (1 - .16 * q);
        at(BTNX, CY, 0, k, k, () => { ink(blob(0, 0, BTN, BTN, 9, 20, .02), C.tomato); line([[0, 20], [0, -20]], 9, C.paper, { wob: .1 }); line([[-17, -4], [0, -21], [17, -4]], 9, C.paper, { wob: .1 }); });
      }
      const tx = BX + PAD + 4, type = clamp((t - 5.2) / .92), nC = Math.floor(type * ASKTXT.length + .001);
      if (nC === 0) text("Ask Sumi", tx, CY + 21, 60, "#8b8a83", { w: "M", f: rise(t, .95, .02, 60) });
      else text(ASKTXT.slice(0, nC), tx, CY + 21, 60, C.ink, { w: "M" });
      if (t > 1.0 && t < press) { const x = tx + (nC ? measure(ASKTXT.slice(0, nC), 60, "M", -4) + 8 : -14); if (nC > 0 && nC < ASKTXT.length || Math.floor(t * 2.4) % 2 === 0) ink(poly([[x, CY - 34], [x + 6, CY - 33], [x + 5, CY + 34], [x, CY + 33]]), C.tomato, { grain: 0 }); }
    });
    /* sources: big enough to read, then they hop in */
    for (let i = 0; i < 4; i++) {
      const a = clamp((t - tin(i)) / .72); if (a <= 0) continue;
      const X0 = cx + (i - 1.5) * 330, Y0 = 290, e = Ez.spring(a), d = clamp((t - dock(i)) / dk), u = Ez.io2(d), w0 = 280, h0 = 336;
      const tileX = BX + PAD + TILE / 2 + i * (TILE + 16), tileY = BB - BH - TILE / 2 + 6;
      const x = mix(mix(X0 + (i - 1.5) * 260, X0, e), tileX, u), y = mix(mix(-330, Y0, e), tileY, u) - 4 * 120 * d * (1 - d), hit = t - dock(i) - dk, sq = hit > 0 ? Math.exp(-hit * 11) * Math.sin(hit * 32) * .16 : 0;
      const w = mix(w0, TILE, Ez.io3(d)), hh = mix(h0, TILE, Ez.io3(d));
      at(x, y + (d >= 1 ? kick : 0), mix((1 - e) * rnd(i, 8) * 1.6 + [-.05, .035, -.03, .05][i], 0, u) + Math.sin(d * Math.PI) * .22 * (i % 2 ? 1 : -1), 1 + sq, 1 - sq, () => picture(i, w, hh));
      if (d <= 0) text(SRC[i], X0, 532, 54, C.ink, { w: "M", align: "c", f: rise(t, tin(i) + .22, .012, 54) });
      else if (d < .3) text(SRC[i], X0, 532, 54, C.ink, { w: "M", align: "c", f: () => ({ sy: 1 - d / .3, y: d / .3 * 18 }) });
    }
    /* a hand, not a cursor */
    const hi = P(t, 5.7, 6.45, "out4"), dn = clamp((t - press + .06) / .07), up = P(t, press + .1, press + .32, "io2"), pr = Ez.out2(dn) - up, ho = P(t, press + .16, press + .6, "in3");
    if (t > 5.7) at(mix(2150, BTNX + 16, hi) + 34 * (1 - pr) + ho * 340, mix(1300, CY + 12, hi) + 44 * (1 - pr) + ho * 700, -.36 + (1 - hi) * .3, .84, .84, () => hand());
  }
  /* the paper is cut in half */
  function cutThrough(t, under, over) {
    const ctx = K.ctx(), run = P(t, 0, .6, "io2"), x = mix(-420, W + 460, run), Y = u => 470 + 150 * (u / W) + 9 * noise(u / 160, 4), off = P(t, .34, .86, "in3");
    under();
    const edge = []; for (let i = 0; i <= 26; i++) { const u = -80 + i / 26 * (W + 160); edge.push([u, Y(u), 46 * Ez.out2(clamp((x - u) / 1300)) * (u < x ? 1 : 0)]); }
    for (const s of [-1, 1]) {
      const far = s < 0 ? -200 : H + 200, p = poly([...edge.map(e => [e[0], e[1] + s * e[2] * .5]), [W + 80, far], [-80, far]]);
      ctx.save(); ctx.translate(s * off * -60, s * off * 1000); ctx.translate(W, 540); ctx.rotate(-s * off * .16); ctx.translate(-W, -540);
      ctx.save(); ctx.translate(6, 14); ctx.globalAlpha = .22; ctx.fillStyle = C.ink; if (x > 0) ctx.fill(p); ctx.restore();
      ctx.clip(p); over(); ctx.restore();
    }
    if (x < W + 440) at(x, Y(x), .075, 1.25, 1.25, () => scissors(.06 + .3 * Math.abs(Math.sin(run * Math.PI * 4.5))));
  }

  /* ---------- 6: the plan ---------- */
  const PX = 250, PW = 1420, RH = 138, R0 = 262;
  const ROWS = [["ava", "Ava", "Send the pricing page", "Fri"], ["leo", "Leo", "Email the beta list", "Tue"], ["mia", "Mia", "Fix onboarding, step two", "Thu"], ["leo", "Leo", "Invite the Acme team", "Wed"]];
  const STRIP = { x: PX + 392, s: 58 };
  const snake = rows => {
    const a = PX + 60, b = PX + PW - 60, o = [];
    o.push([a - 720, 500], [a - 560, 260], [a - 430, 90], [a - 330, 240], [a - 470, 330], [a - 520, 150], [a - 330, 60], [a - 190, 190], [a - 300, 330], [a - 380, 210], [a - 180, 150], [a - 90, R0 - 26], [a, R0]);
    for (let k = 0; k <= rows; k++) {
      const y = R0 + k * RH, d = k % 2 ? -1 : 1, s = d > 0 ? a : b, e = d > 0 ? b : a;
      if (k) o.push([s + d * 2, y]);
      for (let q = 1; q < 6; q++) o.push([mix(s, e, q / 6), y + rnd(k * 7 + q, 6) * 3]);
      o.push([e - d * 2, y]); if (k < rows) o.push([e + d * 26, y + 30], [e + d * 30, y + RH / 2], [e + d * 26, y + RH - 30]);
    }
    return o;
  };
  const SN3 = resample(curve(snake(3), false, 10), 900), SN4 = resample(curve(snake(4), false, 10), 1000);
  const A3 = (() => { let k = 0; SN3.forEach((p, i) => { if (Math.hypot(p[0] - PX - 60, p[1] - R0) < 9 && !k) k = i; }); return k / 899; })();
  const A4 = (() => { let k = 0; SN4.forEach((p, i) => { if (Math.hypot(p[0] - PX - 60, p[1] - R0) < 9 && !k) k = i; }); return k / 999; })();
  const SNA = resample(partial(SN3, A3, 1), 620);
  function plan(t, o = {}) {
    /* t: seconds since the sheet lands. o.four: 0..1 fourth row, o.tick: seconds since ticks begin */
    fillAll(C.green, 20); if (o.four === undefined) lean(1 + .05 * P(t, 1.5, 5.15, "sine")); else lean(1 + .03 * P(o.row4, .1, 2.1, "sine"));
    const drop = o.four !== undefined ? 1 : Ez.back(clamp((t - .42) / .6)) * .5 + Ez.out4(clamp((t - .42) / .6)) * .5, four = o.four || 0, hh = mix(3 * RH + 262, 4 * RH + 262, four), dy = mix(130, 66, four);
    const y = dy - (1 - drop) * 0;
    at(cx, 540 + (o.y || 0), -.008, 1, 1, () => {
      const ctx = K.ctx(); ctx.translate(-cx, -540 + y);
      at(0, (1 - drop) * 1150, (1 - drop) * -.12, 1, 1, () => ink(rect(PX, 30, PW, hh, 31, 6), C.paper, { sh: 18 }));
      text("Q3 launch", PX + 60, 206, 142, C.ink, { f: o.four === undefined ? rise(t, .85, .03, 142) : null });
      /* one line rules the page */
      if (o.four === undefined) {
        const n = SNA.length, K0 = resample(tangle(t + 2.4, 1), n).map(p => [cx + (p[0] - cx) * 1.35, 560 + (p[1] - 440) * 1.35 - y + 0]), g = P(t, .7, 1.9, "io2");
        const pts = lerpPts(K0, SNA, u => Ez.io3(clamp((t - .62 - u * .5) / .82)));
        line(pts, 20, C.ink, { wf: u => mix(20, 9, clamp((t - .62 - u * .5) / .82)), wob: .22, freq: 34, gap: t < .7 ? (t < .3 ? C.green : null) : null, gapW: 9 });
      }
      else line(partial(SN4, A4, mix(A4 + (1 - A4) * .8, 1, Ez.io2(clamp((four - .55) / .45)))), 9, C.ink, { wob: .25, freq: 44, u0: A4, u1: 1 });
      ROWS.forEach((r, k) => {
        const t0 = o.four === undefined ? 2.75 + k * .25 : -9, yy = R0 + RH * (k + .5), q = o.four !== undefined ? 1 : Ez.spring(clamp((t - t0) / .6)); if (k === 3 && (o.row4 === undefined || o.row4 <= 0)) return;
        const z = k === 3 ? Ez.spring(clamp(o.row4 / .6)) : q, tt = k === 3 ? o.row4 : t - t0; if (z <= 0) return;
        at(PX + 128, yy, (1 - z) * -.8, z, z, () => portrait(r[0], 50, o.four === undefined ? blink(t, 4.2 + k * .22) : blink(o.row4, .5 + k * .2)));
        text(r[1], PX + 212, yy + 20, 58, C.ink, { f: rise(tt, 0, .03, 58) });
        if (k < 3) text(r[2], STRIP.x, yy + 20, STRIP.s, C.ink, { w: "M", f: rise(tt, .05, .012, 58) });
        text(r[3], PX + PW - 190, yy + 20, 58, C.ink, { align: "r", f: rise(tt, .12, .03, 58) });
        const bx = PX + PW - 112; at(bx, yy, 0, z, z, () => { ink(blob(0, 0, 37, 37, k + 3, 18, .03), C.ink); ink(blob(0, 0, 29, 29, k + 8, 18, .03), C.paper); });
        if (o.tick !== undefined) {
          const f = o.tick - k * B / 2; if (f > 0) { const e = Ez.spring(clamp(f / .5));
            at(bx, yy, 0, e, e, () => ink(blob(0, 0, 42, 42, k + 3, 18, .03), C.butter));
            line(partial(curve([[bx - 22, yy + 2], [bx - 5, yy + 21, 1], [bx + 34, yy - 32]], false, 14), 0, Ez.out3(clamp(f / .26))), 13, C.ink, { wob: .2 }); }
        }
      });
    });
    return dy;
  }
  const row4y = () => 66 + R0 + RH * 3.5; /* screen y of the fourth row when open */

  /* ---------- 7: Missed something? ---------- */
  const SAY = "Oh! Invite the Acme team";
  function missed(t) { /* background + wheel */
    fillAll(C.tomato, 24); lean(1 + .02 * P(t, 2.17, 3.6, "lin"));
    const S = 188, turn = Ez.io3(clamp((t - .05) / 1.75)), away = P(t, 1.89, 2.37, "in3");
    text("Missed something?", cx, 262, S, C.paper, { align: "c", f: rise(t, .22, .022, S, {}) });
    const ang = mix(1.5, 0, turn), Rw = 1240, oy = 700 + Rw;
    for (let k = -4; k <= 8; k++) {
      if (k === 0) continue; const a = k * .262 - ang; if (Math.abs(a) > 1) continue;
      at(cx + Math.sin(a) * Rw, oy - Math.cos(a) * Rw + away * 760, a, 1, 1, () => picture(((k + 4) % 4), 270, 324, k + 10));
    }
    const a = -ang, f = P(t, 1.69, 2.25, "io3"), pop = P(t, 1.69, 1.97, "out3") - P(t, 1.97, 2.25, "io2");
    const gone = P(t, 3.64, 4.06, "in3");
    if (Math.abs(a) < 1.1) at(mix(cx + Math.sin(a) * Rw, 306, f), mix(oy - Math.cos(a) * Rw, 680, f) - 40 * pop + gone * 900, a - .03 * f - gone * .5, 1 + .16 * f, 1 + .16 * f, () => picture(0, 270, 324, 10));
  }
  const ST = { x: 440, y: 680, s: 94, h: 172 }, OHW = measure("Oh! ", ST.s), REST = measure("Invite the Acme team", ST.s);
  function strip(t) { /* the sentence itself: pulled out of the call, trimmed, pasted into the plan */
    const pull = P(t, 2.05, 2.61, "out4"); if (pull <= 0) return;
    const ctx = K.ctx(), fz = 1 - P(t, 3.5, 4.04, "io2"), r4 = T.paste + .62 - T.miss - .3; lean(1 + .02 * P(t, 2.17, 3.6, "lin") * fz + .03 * P(t, r4 + .1, r4 + 2.1, "sine"));
    const L = OHW + REST + 90, w = L * pull, x0 = ST.x + 34, snip = 3.5, cutX = OHW + 32;
    const sn = t - snip, fly = clamp((t - snip - .16) / .62), u = Ez.io3(fly);
    const piece = (a, b, seed) => rect(a, -ST.h / 2, b - a, ST.h, seed, 4);
    const content = () => { text(SAY, 44, ST.s * .36, ST.s, C.ink, {}); };
    if (sn < 0) at(x0, ST.y, (1 - pull) * -.06, 1, 1, () => { const p = piece(0, Math.max(6, w), 41); ink(p, C.butter, { sh: 12 }); ctx.save(); ctx.clip(p); at(w - L, 0, 0, 1, 1, content); ctx.restore(); });
    else {
      if (sn < 1) at(x0 - 20 * sn, ST.y + 2600 * sn * sn - 160 * sn, -sn * 2.2, 1, 1, () => { ink(piece(0, cutX, 41), C.butter, { sh: 12 }); text("Oh!", 44, ST.s * .36, ST.s, C.ink); });
      const k = mix(1, STRIP.s / ST.s, u), tx = mix(x0 + OHW + 44, STRIP.x, u), ty = mix(ST.y, row4y(), u) - 150 * Math.sin(fly * Math.PI), hit = t - snip - .78, sq = hit > 0 ? Math.exp(-hit * 11) * Math.sin(hit * 30) * .12 : 0;
      at(tx, ty, Math.sin(fly * Math.PI) * -.09 - .008 * u, k * (1 + sq * .4), k * (1 - sq), () => { ink(rect(-14, -mix(ST.h, 146, u) / 2, REST + 32, mix(ST.h, 146, u), 43, 4), C.butter, { sh: mix(12, 7, u) }); text("Invite the Acme team", 0, ST.s * .36, ST.s, C.ink); });
    }
    const si = P(t, 3.1, 3.44, "out3"), so = P(t, 3.57, 3.84, "in2");
    if (si > 0 && so < 1) { const adv = P(t, 3.42, 3.6, "io2"); at(x0 + cutX - 6, mix(1380, 860, si) - adv * 130 + so * 900, -Math.PI / 2, .72, .72, () => scissors(mix(.42, .03, adv), C.sky)); }
  }

  /* ---------- 8: Less recap. More done. ---------- */
  const fit = s => 1000 * (W - 150) / measure(s, 1000);
  const SA = fit("Less recap."), SB = fit("More done.");
  function slogan(t) {
    fillAll(C.butter, 1);
    lean(1 + .02 * P(t, .2, 2.7, "lin") * (1 - P(t, 2.7, 3.1, "io2"))); const inn = Ez.spring(clamp(t / .6)), push = Ez.spring(clamp((t - 1.5) / .85)), col = P(t, 2.85, T.end - T.slogan, "in5");
    /* "Less recap." starts as the whole poster and is pressed flat by what comes next */
    const top = 64, bot = H - 64, split = mix(bot, 214, push), y = 706;
    const band = (s, S, a, b, color, desc, st) => {
      const cap = S * (.745 + desc); a = mix(a, y, col); b = mix(b, y, col); const k = Math.max(0, (b - a) / cap); if (k < .002) return;
      const ctx = K.ctx(); ctx.save(); ctx.translate(75, a + S * .745 * k); ctx.scale(1, k); text(s, 0, 0, S, color, { f: st }); ctx.restore();
    };
    if (inn > 0) band("Less recap.", SA, mix(H + 40, top, inn), mix(H + 80, split - 0, Math.max(inn, .0)), C.tomato, .2, null);
    if (push > 0) band("More done.", SB, mix(H + 60, 262, push), mix(H + 70, bot, push), C.ink, .015, null);
    if (col > .8) line([[mix(75, -40, col), y], [480, y], [960, y + 1], [1440, y], [mix(W - 75, W + 40, col), y]], 15 * col, C.ink, { wob: .2 });
  }

  /* ---------- 9: the mark ---------- */
  function finale(t) {
    t = t < 4 * B ? t * .648 : t - 4 * B * .352; /* the mark lands on the downbeat */
    fillAll(C.butter, 1); lean(1 + .035 * P(t, 1.0, 5.2, "sine"));
    const inn = Ez.spring(clamp((t + .02) / .95)), n = 520, y = 706, ml = 474, mr = 1446;
    const sw = Math.sin(t * 1.9) * 4, smile = P(t, .75, 1.05, "io2");
    const k = .98, oy = 372, end = [286 * k + cx, -214 * k + oy], st = [-262 * k + cx, 92 * k + oy];
    const straight = Array.from({ length: n }, (_, i) => [mix(mix(-60, ml, inn), mix(W + 60, mr, inn), i / (n - 1)), y + 12 * Math.sin(i / n * 26 - t * 22) * Math.exp(-t * 5)]);
    const full = resample(curve([[ml, y], [560, 690], [600, 560], ...MARK.filter((_, i) => i % 6 === 0 || i === 259).map(p => [cx + p[0] * k, oy + p[1] * k]), [1330, 60], [1420, 260], [1390, 560], [mr, y]], false, 8), n);
    let i0 = 0, i1 = n - 1, b0 = 1e9, b1 = 1e9; full.forEach((p, i) => { const a = Math.hypot(p[0] - st[0], p[1] - st[1]), b = Math.hypot(p[0] - end[0], p[1] - end[1]); if (a < b0) { b0 = a; i0 = i; } if (b < b1) { b1 = b; i1 = i; } });
    const m = clamp((t - .34) / .72), pts = lerpPts(straight, full, Ez.io5(m)), th = P(t, .7, 1.25, "io3"), ta = P(t, 1.0, 1.42, "io3"), a = i0 / (n - 1) * ta, b = mix(1, i1 / (n - 1), ta);
    const thick = u => { const v = clamp((u - i0 / n) / ((i1 - i0) / n)); return mix(15, u > i0 / n && u < i1 / n ? 62 * (.86 + .22 * Math.sin(v * 5 + 1)) : 15, th); };
    line(partial(pts, a, b), 15, C.ink, { wf: thick, gap: m > .8 ? C.butter : null, gapW: mix(6, 18, th), wob: .1, freq: 16, u0: a, u1: b });
    at(mix(-760, 150, inn), 566 + sw, 0, 1.15, 1.15, () => person("leo", 0, blink(t, 1.5, 3.0), smile));
    at(mix(2680, 1770, inn), 566 - sw, 0, -1.15, 1.15, () => person("ava", 0, blink(t, 1.62, 2.6), smile));
    text("sumi", cx, 848, 290, C.ink, { align: "c", f: rise(t, 1.05, .06, 290, { d: .8 }) });
    text("sumi.app", cx, 962, 74, C.ink, { align: "c", w: "M", f: rise(t, 1.42, .025, 74) });
  }

  /* ---------- the cut ---------- */
  function frame(t) {
    const ctx = K.ctx();
    if (t < T.word) return open(t);
    if (t < T.word + .62) { if (t < T.drop + 1.1) open(t); if (t >= T.drop + 1.06) fillAll(C.ink, 2); }
    if (t < T.remix) { if (t >= T.drop + 1.08) word(t - T.drop - .66); else { /* letters arrive while the ink still spreads */
        const x = ctx; x.save(); const f = clamp((t - T.drop - .56) / .5), R = mix(112, 1420, Ez.out3(f)) * .98; x.beginPath(); x.ellipse(cx, 540, Math.max(1, R), Math.max(1, R * .8), 0, 0, TAU); x.clip(); if (t > T.drop + .66) word(t - T.drop - .66); x.restore(); }
      return; }
    if (t < T.bar) return remix(t - T.remix);
    if (t < T.cut) return bar(t - T.bar);
    if (t < T.cut + .9) return cutThrough(t - T.cut, () => plan(t - T.plan), () => bar(t - T.bar));
    if (t < T.miss) return plan(t - T.plan);
    if (t < T.paste) {
      const u = P(t, T.miss, T.miss + .62, "io5");
      if (u < 1) { ctx.save(); plan(9, { y: -u * 1180 }); ctx.restore(); }
      ctx.save(); ctx.translate(0, (1 - u) * 1130); const p = poly([[-40, -14], [380, 6], [800, -10], [1300, 10], [1960, -12], [1960, 1200], [-40, 1200]]); if (u < 1) ctx.clip(p); missed(t - T.miss - .3); ctx.restore();
      return strip(t - T.miss - .3);
    }
    const pt = t - T.paste;
    if (t < T.slogan) {
      const u = P(t, T.paste, T.paste + .6, "io5"), four = P(t, T.paste + .3, T.paste + .72, "io3");
      ctx.save(); plan(9, { y: -(1 - u) * 1180, four, row4: t - T.paste - .62, tick: t - T.tick }); ctx.restore();
      if (u < 1) { ctx.save(); ctx.translate(0, u * 1130); const p = poly([[-40, -14], [380, 6], [800, -10], [1300, 10], [1960, -12], [1960, 1200], [-40, 1200]]); ctx.clip(p); missed(t - T.miss - .3); ctx.restore(); }
      ctx.save(); strip(t - T.miss - .3); ctx.restore();
      /* the last tick keeps growing until it is the next page */
      const g = P(t, T.slogan - .46, T.slogan, "in3"); if (g > 0) { const y = 540 + (row4y() - 540) * 1.03, x = cx + (PX + PW - 112 - cx) * 1.03, r = mix(42, 2100, g); ink(blob(x, y, r, r, 6, 26, .03), C.butter); }
      return;
    }
    if (t < T.end) return slogan(t - T.slogan);
    finale(t - T.end);
  }

  /* shutter: n sub-frames averaged over a third of a frame, so fast moves smear like film instead of stepping */
  const FILM = window.FILM = { T, ready: false, dur: T.dur, canvas: null };
  let main, sub, subc;
  FILM.init = async (canvas, photoList = []) => {
    K.initTextures(); FILM.canvas = canvas; main = canvas.getContext("2d", { alpha: false });
    sub = document.createElement("canvas"); sub.width = W; sub.height = H; subc = sub.getContext("2d", { alpha: false });
    await Promise.all(photoList.map((src, i) => src && new Promise(r => { const im = new Image(); im.onload = () => { K.photos[i] = im; r(); }; im.onerror = r; im.src = src; })));
    FILM.ready = true;
  };
  FILM.draw = (t, n = 1) => {
    t = clamp(t, 0, T.dur - 1e-4);
    if (n <= 1) { main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; K.setCtx(main); main.save(); frame(t); main.restore(); return; }
    /* never average across a hard cut */
    const cuts = [T.remix, T.bar, T.slogan, T.end, ...[1, 2, 3, 4, 5].map(i => T.remix + i * REMIX)], d = .32 / 60; let e = t + d; for (const q of cuts) if (q > t && q <= e) e = q - 1e-5;
    K.setCtx(subc);
    for (let i = 0; i < n; i++) { subc.setTransform(1, 0, 0, 1, 0, 0); subc.globalAlpha = 1; subc.save(); frame(mix(t, e, i / n)); subc.restore(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1 / (i + 1); main.drawImage(sub, 0, 0); }
    main.globalAlpha = 1;
  };
})();
