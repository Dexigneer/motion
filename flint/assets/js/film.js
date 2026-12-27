/* FLINT · the film. 57 beats at 128 BPM = 26.72 s, one continuous take.
   Scenes are written on a 52-beat map; HOLDS add breathing room for the voice-over
   (after beat x, wait n beats). b(n) = time of beat n with the holds counted in. Every scene is a pure function of t, so any frame can be seeked. */
(function () {
  const K = window.KIT, { INK, COAL, OX, RED, BONE } = K.C, { W, H, B, clamp, mix, hash, jit, ez, sp, ring, keys, at, poly, quad, disc, star, word, boxes, small, spark, stone, scissors, hook, icon, card, ground, flames, textW } = K;
  const HOLDS = [[26.8, 1], [30.1, 1], [36.3, 1], [44.1, 2]]; // keep in step with tools/beatmap.py
  const b = (n) => HOLDS.reduce((s, [x, d]) => s + (n > x ? d : 0), n) * B, DUR = b(52);
  const SLOTS = window.FLINT_SLOTS || {};
  const CLIPS = (i) => "CLIP-" + ((i % 8) + 1);
  const squash = (t, t0, a = .3, f = 2.6, d = 7) => { const x = t - t0; return x < 0 ? 0 : a * Math.exp(-d * x) * Math.cos(2 * Math.PI * f * x) * (1 - (1 - Math.min(1, x / .045)) ** 3); };
  let FT = 0; // start time of the current frame: colour and digit swaps happen between frames, never inside one
  const clipTo = (path, fn) => { const g = K.ctx(); g.save(); g.beginPath(); path(g); g.clip(); fn(); g.restore(); };

  // ── what the carved ground is looking at ───────────────────────────────
  const HOPS = [17, 17.5, 18, 18.5, 19].map(b);
  const RINGS = [
    [0.02, 960, 700], [b(4) + .06, 410, 900], [b(8), 960, 540], [b(11), 960, 540], [b(12.5), 960, 540], [b(13), 960, 540], [b(14) + .12, 960, 540, 1900],
    [b(20), 1440, 900], [b(21.5), 1440, 800], [b(23), 1440, 800], [b(24.2), 1440, 800], [b(26.5), 1240, 300], [b(31.5), 960, 690], [b(32.25), 560, 880], [b(33), 1130, 890], [b(35), 960, 440],
    [b(37.4), 1440, 420], [b(39), 1440, 420], [b(41), 410, 540], [b(42.5), 410, 540], [b(47), 1650, 600, 1300], [b(50.1), 1650, 600, 2000],
  ].map(([t, x, y, v]) => ({ t, x, y, v })).concat(HOPS.map((t, i) => ({ t, x: 250 + i * 360, y: 560 })));
  const fx = [[0, 960], [b(4), 960], [b(4.4), 410], [b(7), 410], [b(8), 960], [b(16), 960], [b(17), 240], [b(19), 1680], [b(20), 1440], [b(24.5), 1440], [b(25.5), 1240], [b(31), 960], [b(36.8), 960], [b(37.4), 1440], [b(40.5), 1440], [b(41), 410], [b(45), 410], [b(46.2), 1650]];
  const fy = [[0, 900], [b(4), 900], [b(8), 540], [b(14), 540], [b(16), 700], [b(20), 800], [b(25), 800], [b(26), 300], [b(31), 480], [b(41), 540], [b(45), 540], [b(46.2), 640]];
  const fs = [[0, 0], [b(4), .5], [b(8), 0], [b(9.5), 0], [b(11), 1.4], [b(12.5), 1.57], [b(14), 0], [b(19), .8], [b(20.5), 1.9], [b(24), 2.6], [b(26), 1.57], [b(31), 0], [b(35), 1.57], [b(37), 0], [b(41), .7], [b(45), 0], [b(47), 1.57], [b(52), 2.2]];
  const back = (t, bt) => ground(t, bt, { x: keys(t, fx), y: keys(t, fy), swirl: keys(t, fs), rings: RINGS });

  // ── 1 · 400 CLIPS → 0 REELS ────────────────────────────────────────────
  const PILE = [1, 6, 3, 9, 0, 5, 7, 2, 10, 4, 8, 11];
  function s1(t) {
    if (t > b(8.4)) return;
    const land = (i) => b(1.55) + i * .083, press = PILE.reduce((s, _, i) => s + sp(t, land(i), 3, 9), 0) / 12;
    const top = mix(60, 340, press), hh = 690 - top, out = ez(t, b(4) - .1, .17, "in3");
    if (out < 1) at(0, H + 20, 0, 1, 1 - out, () => at(0, -H - 20, 0, 1, 1, () => {
      word("400", 60, top, 1800, hh, { seed: 1, color: BONE, weight: (i) => 1 + .55 * ring(t, .1 + i * .13, 1.5, 3.4), hs: (i) => sp(t, -.09 + i * .085, 2.3, 7) * (1 - .14 * PILE.reduce((s, c, k) => s + (Math.floor(c / 4) === i ? ring(t, land(k), 4, 12) : 0), 0)) });
      word("CLIPS", 60, 730, 1800, 290, { seed: 2, color: RED, weight: (i) => 1 + .4 * ring(t, .3 + i * .07, 1.7, 4), hs: (i) => sp(t, .12 + i * .045, 2.5, 8) });
    }));
    PILE.forEach((c, i) => {
      const t0 = land(i), row = i < 6 ? 0 : 1, x = 150 + c * 147 + (row ? 20 : 0), fall = clamp((t - t0 + .3) / .3); if (fall <= 0) return;
      let y = mix(-260, top - 72 - row * 96, fall * fall) - Math.abs(ring(t, t0, 2.7, 6)) * 70, xx = x, r = jit(i) * .13 + ring(t, t0, 3, 5) * .2 + (1 - fall) * jit(i + 4) * 1.4;
      const f = t - b(4) + .05; if (f > 0) { xx += (x - 960) * 1.9 * f + jit(i) * 200 * f; y += -2300 * f + 5200 * f * f; r += jit(i + 8) * 9 * f; }
      if (y < H + 300) card(CLIPS(i), xx, y, 218, 146, r, 1, { pic: i });
    });
    const z = zoom1(t);
    if (t > b(4) - .1) at(960 + z.dx, 540, z.r, z.s, z.s, () => at(-z.cx, -540, 0, 1, 1, () => {
      const zw = z.zw, dy = -1150 * (1 - ez(t, b(4) - .1, .17, "in3"));
      word("0", 60, 60, zw, 960, { seed: 5, color: RED, dy: () => dy, hs: () => 1 - squash(t, b(4) + .07, .2, 2.7, 6.5) });
      const w = (1800 - zw - 40) * sp(t, b(4.3), 2, 7);
      if (w > 20) word("REELS", 60 + zw + 40, 60, w, 960, { seed: 6, gap: 26 * clamp(w / 900), weight: (i) => 1 + .5 * ring(t, b(4.6) + i * .06, 1.8, 4.5) + .3 * ring(t, b(6) + i * .05, 2, 5) });
    }));
  }
  const Z1 = 62;
  function zoom1(t) {
    const zw = 700 + 230 * ring(t, b(5.5), 1.4, 4), p = ez(t, b(6.45), b(1.75), "io"), s = Math.exp(Math.log(Z1) * p), cx = 60 + zw / 2;
    return { zw, s, cx, r: -.35 * p * (1 - p) * 2, dx: (cx - 960) * (1 - ez(t, b(6.45), b(1.6), "io")), k: s / Z1, p };
  }

  // ── 2 · STILL CUTTING? ─────────────────────────────────────────────────
  const CA = Math.atan2(-360, 1920);
  function s2(t) {
    if (t < b(6.6) || t > b(12.2)) return;
    const z = zoom1(t), prog = clamp((t - b(9.25)) / b(1.85)), th = .055 * ez(prog, .05, .95, "out3") + 0, go = Math.max(0, t - b(11.05));
    const px = keys(t, [[b(9), -560], [b(9.4), 60], [b(9.75), 330], [b(10.1), 760], [b(10.45), 1180], [b(10.8), 1640], [b(11.3), 2700, "in2"]]);
    const text = () => {
      word("STILL", 60, 60, 1800, 440, { seed: 8, weight: (i) => 1 + .6 * ring(t, b(8) + i * .05, 1.5, 3.2) });
      word("CUTTING?", 60, 540, 1800, 480, { seed: 9, color: (i) => (i === 7 ? RED : BONE), weight: (i) => 1 + .5 * ring(t, b(8.4) + i * .05, 1.6, 3.4) + (i === 7 ? .8 * ring(t, b(9), 2, 4) : 0) });
    };
    at(960 + z.dx, 540, z.r, z.k, z.k, () => at(-960, -540, 0, 1, 1, () => {
      if (prog <= 0) return text();
      const half = (up) => clipTo((g) => K.trace(up ? [[-900, -900], [2800, -900], [2800, 195], [-900, 889]] : [[-900, 889], [2800, 195], [2800, 2000], [-900, 2000]]), text);
      // the sheet opens behind the blades and is still whole in front of them
      const pv = clamp(px + 170, 0, 1920), pvy = 720 - pv * .1875;
      const halves = () => [1, -1].forEach((d) => { const y = go * go * 9500 * -d; if (Math.abs(y) < 1500) at(pv, pvy + y, d * (th + go * .5), 1, 1, () => at(-pv, -pvy, 0, 1, 1, () => half(d > 0))); });
      if (pv >= 1920) return halves();
      clipTo((g) => K.trace([[pv - 1, -900], [2800, -900], [2800, 2000], [pv - 1, 2000]]), text);
      clipTo((g) => K.trace([[-900, -900], [pv, -900], [pv, 2000], [-900, 2000]]), halves);
    }));    if (t > b(9) && px < 2650) { const ph = ((t - b(9.05)) / b(.35)) * Math.PI; scissors(px, 720 - px * .1875, CA, 1.12, .06 + .3 * Math.pow(Math.sin(ph) * .5 + .5, 1.4)); }
  }

  // ── 3 · strike → MEET (spark) → FLINT ──────────────────────────────────
  const HIT = [b(12.5), b(13), b(14)];
  function shards(t, t0, x, y, n, v, col, seed, spread = Math.PI * 2, dir = 0, size = 1) {
    const a = t - t0; if (a < 0 || a > .75) return; const g = K.ctx(); g.beginPath();
    for (let i = 0; i < n; i++) { const an = dir + (hash(seed + i) - .5) * spread, vv = v * (.35 + hash(seed + i + 60) * .8), k = 1 - Math.exp(-3.4 * a), X = x + Math.cos(an) * vv * k * .42, Y = y + Math.sin(an) * vv * k * .42 + 900 * a * a; const l = 1 - a / .75; K.gouge(X, Y, Math.atan2(Math.sin(an) * vv * Math.exp(-3.4 * a) + 1300 * a, Math.cos(an) * vv * Math.exp(-3.4 * a)), (40 + hash(seed + i + 9) * 80) * l * size, 9 * l * size); }
    g.fillStyle = col; g.fill();
  }
  function s3(t, bt) {
    if (t > b(11) && t < b(15)) {
      const e = keys(t, [[b(11), 1300], [b(12.15), 330, "out3"], [b(12.5), 0, "in5"], [b(12.75), 170, "out3"], [b(13), 0, "in3"], [b(13.5), 470, "out3"], [b(13.72), 500], [b(14), -24, "in5"], [b(14.1), 0], [b(14.9), 1900, "in2"]]);
      const a = t - b(14);
      if (a > 0) {
        const R = (d) => 3600 * ez(a, d, .42, "in2") + 260 * ez(a, d, .12, "out3");
        star(960, 540, R(0) * .5, R(0), 13, .2 + a, BONE, 3); if (a > .06) star(960, 540, R(.07) * .5, R(.07), 12, .5 - a, RED, 9);
        if (a > .15) clipTo((g) => { const n = 11, r = R(.17); for (let i = 0; i < n * 2; i++) { const an = 1 + a * .6 + i / (n * 2) * 6.2832, rr = i % 2 ? r * .55 : r; g[i ? "lineTo" : "moveTo"](960 + Math.cos(an) * rr, 540 + Math.sin(an) * rr); } }, () => back(t, bt));
      }
      const sc = 1.42, lift = e * .22;
      stone(960 - 205 * sc - e, 540 - lift, -.12 - e * .0011, sc, 1); stone(960 + 205 * sc + e, 552 + lift, .1 + e * .0011, sc * .96, -1);
      HIT.forEach((h, i) => { shards(t, h, 960, 540, i < 2 ? 16 : 44, i < 2 ? 1500 : 3400, i === 2 ? BONE : RED, i * 40); shards(t, h, 960, 540, i < 2 ? 9 : 26, i < 2 ? 1100 : 2600, i === 2 ? RED : BONE, i * 40 + 300); });
    }
    if (t < b(14.3) || t > b(20.6)) return;
    // ME(spark)ET
    const out = (i) => 1 - ez(t, b(15.92) + i * .025, .18, "back");
    [["ME", 60, 0], ["ET", 1290, 2]].forEach(([s, x, k]) => word(s, x, 330, 570, 480, { seed: 20 + k, hs: (i) => sp(t, b(14.75) + (k ? i : 1 - i) * .07, 2.4, 7) * Math.max(0, out(i + k)) }));
    // FLINT
    const dep = (i) => squash(t, HOPS[i], .3, 2.5, 6), sink = (i) => 1 - ez(t, b(19.35) + i * .035, .24, "back"), rise = (i) => sp(t, b(16.32) + i * .04, 2.1, 7);
    const TOP = 560, FH = 460, hs = (i) => Math.max(0, rise(i) * sink(i) * (1 - dep(i)));
    const wt = (i) => 1 + .5 * squash(t, HOPS[i], .7, 2.2, 5.5);
    word("FLINT", 60, TOP, 1800, FH, { seed: 30, hs, weight: wt, color: (i) => (FT > HOPS[i] ? RED : BONE) });
    const bx = boxes("FLINT", 60, 1800, FH * .035, wt), cx = (i) => bx[i][0] + bx[i][1] * [.45, .3, .5, .5, .5][i], ty = (i) => 1020 - FH * hs(i) + 6;
    // the spark's route
    const pts = [[960, 812, b(14.3)], ...HOPS.map((h, i) => [cx(i), ty(i), h]), [1440, 900, b(20)]];
    let s = 200 * sp(t, b(14.35), 2.3, 6.5), x = 960, y = 812, q = squash(t, b(14.55), .22, 2.6, 6), lean = 0, look = Math.sin(clamp((t - b(15)) / b(1)) * Math.PI * 2) * .9;
    const hopT = [b(16.5), ...HOPS.slice(0, 4).map((h) => h + .05), b(19.25)];
    for (let i = 0; i < 6; i++) {
      const t0 = hopT[i], t1 = pts[i + 1][2]; if (t < t0) break;
      const p = clamp((t - t0) / (t1 - t0)), hgt = [330, 210, 190, 210, 200, 300][i];
      x = mix(pts[i][0], pts[i + 1][0], p); y = mix(pts[i][1], pts[i + 1][1], p) - 4 * hgt * p * (1 - p);
      const dir = Math.sign(pts[i + 1][0] - pts[i][0]); lean = dir * .55 * Math.sin(p * Math.PI); look = dir * .8; q = p < 1 ? -.2 * Math.sin(p * Math.PI) : squash(t, t1, .3, 2.8, 8);
    }
    q += .24 * (ez(t, b(16.1), .15) - ez(t, b(16.45), .06)); // crouch before the first jump
    s = mix(s, 135, ez(t, b(16.4), b(.6))); s = mix(s, 250, ez(t, b(19.2), b(.8)));
    if (t < b(20)) spark(x, y, s, t, { squash: q, lean, look, blink: blink(t) });
  }
  const blink = (t) => [b(15.4), b(21), b(32), b(38.6), b(48.3), b(49.6), b(51)].reduce((s, k) => Math.max(s, 1 - Math.abs(t - k - .06) / .06), 0);

  // ── 4 · RAW CLIPS IN ───────────────────────────────────────────────────
  const N4 = 18, FL4 = .8, eatT = (i) => b(21.4) + i * .068, Z4 = 26;
  function zoom4(t) { const p = ez(t, b(24.35), b(1.3), "io"), s = Math.exp(Math.log(Z4) * p); return { s, k: s / Z4, p, ox: mix(1440, 960, ez(t, b(24.35), b(1.1))), oy: mix(803, 540, ez(t, b(24.35), b(1.1))) }; }
  function s4(t) {
    if (t < b(20) || t > b(25.8)) return;
    const z = zoom4(t);
    at(z.ox, z.oy, 0, z.s, z.s, () => at(-1440, -803, 0, 1, 1, () => {
      const R = [["RAW", 60, 900, 60, BONE, 0], ["CLIPS", 60, 900, 387, BONE, 3], ["IN", 60, 430, 714, RED, 8]];
      const suck = (i) => clamp((t - b(23.25) - i * .032) / .34);
      R.forEach(([s, x, w, y, col, n], r) => {
        const o = sp(t, b(20.15) + r * .13, 2, 7), cw = w * Math.max(.02, o); if (o <= 0) return;
        const bx = boxes(s, x, cw, 11);
        word(s, x, y, cw, 306, { seed: 40 + r, gap: 11, color: col, weight: (i) => 1 + .4 * ring(t, b(21) + r * .1 + i * .05, 1.8, 4), dx: (i) => (1440 - bx[i][0] - bx[i][1] / 2) * suck(i + n) ** 2.4, dy: (i) => (800 - y - 153) * suck(i + n) ** 1.7, sc: (i) => 1 - .94 * suck(i + n) ** 2, rot: (i) => suck(i + n) ** 2 * 2.4, hs: (i) => (suck(i + n) >= 1 ? 0 : 1) });
      });
      const as = suck(10); if (as < 1) at(mix(735 + 26 * Math.sin((t / B) * Math.PI * 2), 1440, as ** 2.4), mix(867, 800, as ** 1.7), as * as * 2, (1 - as * .94) * Math.max(0, sp(t, b(20.7), 2.4, 7)), undefined, () => icon("arrow", 0, 0, 390, RED));
      const gulp = Array.from({ length: N4 }, (_, i) => ring(t, eatT(i), 4.5, 13)).reduce((p, c) => p + c, 0) * .1;
      const open = ez(t, b(20.35), .2) * (1 - ez(t, b(24.02), .09)), last = squash(t, b(24.12), .24, 2.6, 6), roar = ez(t, b(24.35), .25, "io");
      spark(1440, 900, 250, t, { squash: gulp + last + (t < b(20.8) ? squash(t, b(20), .3, 2.6, 7) : 0), mouth: Math.max(open * (.85 + gulp), roar * 1.2), look: -.7 * (1 - roar) * open, lean: -.25 * open, blink: Math.max(blink(t), t > b(24.05) && t < b(24.35) ? 1 : 0) });
      for (let i = N4 - 1; i >= 0; i--) {
        const p = clamp((t - eatT(i) + FL4) / FL4); if (p <= 0 || p >= 1) continue;
        const e = p * p * .55 + p * .45, r = 1450 * (1 - e) ** 1.15, a = (i * 2.4) + e * 3.1 + 2.6, k = mix(1.25, .1, p ** 1.8);
        card(CLIPS(i), 1440 + Math.cos(a) * r, 803 + Math.sin(a) * r * .72, 270, 180, a * .5 + p * 2 - 1.6, k, { pic: i, sy: k * (1 - .3 * p) });
      }
    }));
  }

  // ── 5 · what it does ───────────────────────────────────────────────────
  const camY = (t) => 1080 * ez(t, b(27.35), b(.85), "io5");
  function s5a(t) {
    if (t < b(24.4) || t > b(28.4)) return;
    const z = zoom4(t);
    at(z.ox, z.oy, 0, z.k, z.k, () => at(-960, -540 - camY(t), 0, 1, 1, () => {
      const roll = 2300 * (1 - ez(t, b(24.7), b(1.6), "out5")), C = 2, HX = 1240, catchT = b(26.5), y0 = 345, up = t < b(26.95) ? 0 : 5200 * (t - b(26.95)) ** 2, tug = 34 * ring(t, catchT, 3, 6), close = sp(t, b(27), 2.2, 7);
      for (let i = 0; i < 7; i++) {
        if (i === C) continue; const x = 240 + i * 500 + roll - 0 + (i > C ? -250 : 250) * close; if (x > 2250) continue;
        card(CLIPS(i + 4), x, y0 + 18 * ring(t, catchT + Math.abs(i - C) * .05, 3, 6), 460, 372, ring(t, catchT + Math.abs(i - C) * .06, 2.5, 5) * .05, 1, { pic: i + 4, tagH: 24 });
      }
      word("FINDS THE HOOK", 60, 640, 1800, 380, { seed: 50, gap: 12, color: (i) => (i > 9 ? RED : BONE), hs: (i) => sp(t, b(25.1) + i * .028, 2.3, 7), weight: (i) => (i > 9 ? 1 + 1.1 * sp(t, catchT, 2, 5) : 1) });
      const hy = mix(-1000, y0 - 305, ez(t, b(25.7), b(.8), "io")) + 40 * squash(t, catchT, .8, 2.6, 6) + tug - up, sway = .12 * Math.sin((t - b(25.7)) * 7) * Math.exp(-(t - b(25.7)) * 1.6) - (up ? .1 : 0);
      card(CLIPS(C + 4), HX + roll + 4, y0 + tug - up, 460, 372, sway * 1.6, 1 + .1 * sp(t, catchT, 3, 7), { pic: C + 4, tagH: 24, rimCol: FT > catchT ? RED : INK, rim: FT > catchT ? 18 : 12 });
      if (t > b(25.6)) at(HX - 66, hy, sway, 1, 1, () => { quad(-7, -1600, 14, 1572, BONE, 1); hook(0, 0, .92, 0, BONE); });
    }));
  }
  const SIL = [[10, 16], [25, 31]], NB = 40, isSil = (i) => SIL.findIndex(([p, q]) => i >= p && i <= q);
  function s5b(t) {
    if (t < b(27.3) || t > b(31.3)) return;
    at(0, 1080 - camY(t), 0, 1, 1, () => {
      if (t < b(31)) poly([[-20, -34], [300, 8], [640, -40], [1010, -6], [1400, -46], [1700, 4], [1940, -30], [1940, 1120], [-20, 1120]], RED);
      const cutT = [b(28.75), b(29.2)], shut = [sp(t, b(29.65), 2, 7), sp(t, b(29.75), 2, 7)];
      const wt = Array.from({ length: NB }, (_, i) => { const s = isSil(i); return s < 0 ? 1 : Math.max(0, 1 - shut[s]); }), tot = wt.reduce((p, c) => p + c, 0), u = 1800 / tot;
      let x = 60; const X = wt.map((w) => { const o = x; x += w * u; return o; }), CY = 350;
      const fill = ez(t, b(30.35), b(.6), "in3");
      SIL.forEach(([p, q], s) => {
        const w = X[q] + wt[q] * u - X[p], a = t - cutT[s];
        if (a > 0 && w > 1) quad(X[p], 40, w, 620, INK, 4, s + 3);
        if (a > 0 && a < .7) at(X[p] + w / 2 + (s ? 60 : -60) * a, 350 + 3600 * a * a + 60 * a, (s ? 1.5 : -1.5) * a, 1, 1, () => { quad(-157, -310, 315, 620, OX, 5, s); for (let i = 0; i < 7; i++) quad(-140 + i * 45, -8, 28, 16, BONE, 2, i); });
        // the guillotine
        const by = keys(t, [[cutT[s] - .3, -1100], [cutT[s] - .12, -760, "out3"], [cutT[s], -40, "in3"], [cutT[s] + .1, -60], [cutT[s] + .32, -1200, "in3"]]);
        if (t > cutT[s] - .3 && t < cutT[s] + .32) { const l = X[p] - 6, r = X[p] + w + 6; poly([[l, by - 100], [r, by - 104], [r, by + 610], [(l + r) / 2, by + 690], [l, by + 640]], BONE); poly([[l, by + 520], [r, by + 490], [r, by + 610], [(l + r) / 2, by + 690], [l, by + 640]], INK); }
      });
      word("CUTS DEAD AIR", 60, 700, 1800, 320, { seed: 60, gap: 12, color: (i) => (i > 4 ? BONE : INK), hs: (i) => sp(t, b(27.5) + i * .025, 2.4, 7), weight: (i) => 1 + (i > 4 ? -.3 : .5) * ring(t, b(29.7), 2, 4.5) });
      for (let i = 0; i < NB; i++) {
        const s = isSil(i), g0 = sp(t, b(27.42) + i * .008, 2.2, 7);
        if (s >= 0) { if (t < cutT[s]) quad(X[i] + 8, CY - 8 * g0, u - 17, 16 * g0, BONE, 2, i); continue; }
        const v = (.3 + .7 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .6 + 1))) * (.72 + .28 * Math.sin(t * 15 + i * 1.1)) * (1 + .5 * ring(t, b(29.8), 3, 5));
        const f = clamp(fill * 1.35 - Math.abs(i - NB / 2) / NB * .7), hh = 520 * v * g0 + 2700 * f, ww = mix(u - 17, u * 1.13 + 16, clamp(f * 4));
        quad(960 + (X[i] + (u - ww) / 2 - 960) * (1 + .12 * fill), CY + 190 * f - hh / 2, ww, hh, INK, 4 * (1 - f), i);
      }
    });
  }
  function s5cd(t) {
    if (t < b(30.6) || t >= b(37)) return;
    const toWide = sp(t, b(33.75), 1.9, 7), sq = sp(t, b(35), 1.9, 6), toReel = 0;
    const hit = [b(31.5), b(32.25), b(33)], kick = hit.reduce((s, h, i) => s + ring(t, h, 3, 7) * (i % 2 ? -1 : 1), 0);
    const w = mix(mix(1180, 1500, toWide), 450, sq), h = mix(650, 800, toWide) * (1 + .22 * ring(t, b(35), 1.9, 6)), cy = mix(1700, mix(512, 440, toWide), sp(t, b(30.7), 1.9, 7)) + kick * 24;
    // 9 ▮ 16
    const op = sp(t, b(35.12), 2, 7) * (1 - ez(t, b(36.6), b(.4), "back")), e = w / 2 + 62, full = 960 - 60 - 287, nw = full * Math.max(0, op);
    if (t > b(35.12) && nw > 6) { word("9", 960 - e - nw, 40, nw, 800, { seed: 71, color: RED }); word("16", 960 + e, 40, nw, 800, { seed: 72, color: RED, weight: (i) => 1 + .4 * ring(t, b(35.6) + i * .1, 2, 5) }); }
    const ss = 66 * sp(t, b(31.15), 2.4, 7) * (1 - ez(t, b(33.6), .2, "back")), jump = hit.reduce((s, k) => { const p = clamp((t - k + .02) / .3); return s + 4 * p * (1 - p); }, 0);
    spark(960 + 300, cy - h / 2 - 2 - jump * 38, ss, t, { squash: -.16 * jump, look: -.6, lookY: 1, blink: blink(t) });
    card("CAP", 960, cy, w, h, kick * .03 + .012 * Math.sin(t * 3) * (1 - toWide), 1, { pic: 1, tagH: 26, rim: 16 });
    // crop marks
    const m = sp(t, b(34), 2.4, 7) * (1 - ez(t, b(36.6), .15)); if (m > 0) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy], i) => at(960 + dx * (w / 2 + 8), cy + dy * (h / 2 + 8), 0, dx * m, dy * m, () => poly([[14, 14], [-104, 12], [-102, -12], [-12, -11], [-13, -100], [13, -104]], BONE)));
    word("REFRAMES ITSELF", 60, 896, 1800, 128, { seed: 74, gap: 8, knife: .1, hs: (i) => sp(t, b(34) + i * .02, 2.4, 7) * Math.max(0, 1 - ez(t, b(36.32) + i * .008, .18, "back")) });
    // caption slabs
    [["CAPTIONS", 960, 752, 150, BONE, INK, -.045], ["THAT", 540, 905, 150, OX, BONE, .04], ["POP!", 1150, 915, 210, RED, BONE, -.03]].forEach(([s, x, y, sh, bg, fg, r], i) => {
      const t0 = hit[i]; if (t < t0 - .1) return; const k = sp(t, t0 - .1, 2.7, 8.5), go = Math.max(0, t - b(33.62) - i * .05), tw = textW(s, sh, .07);
      at(x + (i - 1) * 900 * go, y + 6500 * go * go - 300 * go, r + ring(t, t0, 2.6, 6) * .1 + go * (i - 1) * 2, k, k, () => { quad(-tw / 2 - 48, -sh / 2 - 40, tw + 96, sh + 80, INK, 9, i + 5); quad(-tw / 2 - 34, -sh / 2 - 26, tw + 68, sh + 52, bg, 9, i + 2); word(s, -tw / 2, -sh / 2, tw, sh, { seed: 80 + i, gap: sh * .07, color: fg, weight: (j) => 1 + .5 * ring(t, t0 + j * .03, 2.4, 6) }); });
    });
  }

  // ── 6 · FIRE REELS OUT ─────────────────────────────────────────────────
  function s6(t) {
    if (t < b(37) || FT >= b(41)) return;
    const mv = sp(t, b(37.05), 1.8, 6.5), go = ez(t, b(40.35), b(.65), "in3"), beat = (k) => Math.abs(Math.sin(((t - b(38)) / B) * Math.PI + k));
    const wall = ez(t, b(37.9), b(1)) * (1 - ez(t, b(40.2), b(.6), "in3"));
    if (wall > 0) flames(H + 230 - 290 * wall, t, OX, 9, 290, 3);
    word("FIRE", 60, 60, 900, 306, { seed: 90, gap: 11, color: RED, hs: (i) => sp(t, b(37.0) + i * .04, 2.2, 7) * Math.max(0, 1 - ez(t, b(40.25) + i * .02, .2, "back")), weight: (i) => 1 + .35 * ring(t, b(39) + i * .06, 1.8, 4) });
    word("OUT", 60, 714, 900, 306, { seed: 92, gap: 11, hs: (i) => sp(t, b(37.75) + i * .05, 2.2, 7) * Math.max(0, 1 - ez(t, b(40.25) + i * .02, .2, "back")), weight: (i) => 1 + .35 * ring(t, b(39.3) + i * .06, 1.8, 4) });
    // REELS keeps its shape and simply grows into the next frame
    word("REELS", mix(60, 800, go), mix(387, 60, go), mix(900, 1060, go), mix(306, 960, go), { seed: 6, gap: mix(11, 26, go), hs: (i) => sp(t, b(37.35) + i * .05, 2.2, 7), weight: (i) => 1 + .35 * ring(t, b(39.15) + i * .06, 1.8, 4) });
    for (let i = 0; i < 16; i++) { // hearts and plays kicked up by the reels
      const t0 = b(38.2) + i * .068, a = t - t0; if (a < 0 || a > 1.1) continue; const x = [1130, 1440, 1750][i % 3] + jit(i) * 90 + jit(i + 7) * 330 * a, y = 330 - 1500 * a + 2500 * a * a; icon(i % 2 ? "play" : "heart", x, y, 74 * sp(t, t0, 3, 9) * (1 - ez(a, .8, .3)), i % 3 ? RED : BONE);
    }
    [0, 2, 1].forEach((i) => {
      const d = i - 1; if (i !== 1 && t < b(37.3)) return; const pop = i === 1 ? 1 : sp(t, b(37.3) + (i ? .12 : 0), 2, 6.5), tx = mix(960, 1448, mv) + d * 306 * pop, bob = -46 * beat(0) * ez(t, b(38), .3) * (1 - go) * (i === 1 ? 1 : .55);
      const x = mix(i === 1 ? mix(960, 1448, mv) : tx, 410, go), y = mix(i === 1 ? mix(440, 420, mv) : 445 - 20 * (1 - pop), 540, go) + bob, w = mix(i === 1 ? mix(450, 292, mv) : 278, 680, go), h = mix(i === 1 ? mix(800, 533, mv) : 515, 940, go);
      card("REEL-" + (i + 1), x, y, w, h, d * .07 * pop * (1 - go) + (i === 1 ? .12 * ring(t, b(37.1), 1.8, 5) : 0) + go * (1 - go) * d, 1, { pic: [5, 1, 2][i], tagH: 22, rim: 12, rimCol: INK });
    });
    const j = beat(1.57), s = 150 * sp(t, b(37.5), 2.2, 6.5) * (1 - ez(t, b(40.2), .2, "back"));
    if (wall > 0) flames(H + 250 - 262 * wall, t + 3, RED, 12, 165, 31);
    spark(1440, 985 - 70 * j, s, t, { squash: .16 - .34 * j, lookY: -1, mouth: .25 * j, blink: blink(t), back: INK });
  }

  // ── 7 · 12 REELS BEFORE LUNCH ──────────────────────────────────────────
  function s7(t) {
    if (FT < b(41) || t > b(46)) return;
    const n = Math.min(12, Math.floor(clamp((FT - b(41)) / b(1.5)) * 12 + .001)), tickT = b(41) + (n / 12) * b(1.5), shr = sp(t, b(43), 2, 7), hh = mix(960, 640, shr), zw = 700 + 190 * ring(t, b(42.5), 1.6, 4.5);
    word(String(n), 60, 60, zw, hh, { seed: 100 + n, color: RED, hs: () => 1 - (n < 12 ? .1 * Math.exp(-(t - tickT) * 30) : squash(t, b(42.5), .2, 2.6, 6)) });
    word("REELS", 100 + zw, 60, 1760 - zw, hh, { seed: 6, gap: 26, weight: (i) => 1 + .35 * ring(t, b(41) + i * .05, 1.9, 5) + .5 * ring(t, b(42.55) + i * .05, 1.9, 4.5) });
    word("BEFORE LUNCH", 60, 740, 1800, 280, { seed: 110, gap: 12, hs: (i) => sp(t, b(43) + i * .03, 2.3, 7), weight: (i) => 1 + .5 * ring(t, b(43.4) + i * .04, 1.8, 4.5) + .45 * ring(t, b(44.05) + B + i * .04, 1.8, 4.5) });
  }

  // ── 8 · endcard on a match ─────────────────────────────────────────────
  function s8(t, bt) {
    const w0 = b(44.3); if (t < w0) return;
    const rise = (d) => mix(H + 420, -420, ez(t, w0 + d, .62, "io"));
    if (t < b(46.4)) {
      flames(rise(0), t, OX, 7, 400, 5); flames(rise(.08), t, RED, 9, 380, 17); flames(rise(.17), t, BONE, 8, 340, 29);
      clipTo((g) => { const y = rise(.27), n = 8, w = (W + 240) / n; g.moveTo(-140, H + 60); g.lineTo(-140, y); for (let i = 0; i < n; i++) { const x = -120 + i * w, a = 330 * (.6 + hash(i + 40) * .7); g.lineTo(x, y); g.lineTo(x + w * .3, y - a * .4); g.lineTo(x + w * .48 + Math.sin(t * 6 + i) * 18, y - a); g.lineTo(x + w * .66, y - a * .45); } g.lineTo(W + 140, y); g.lineTo(W + 140, H + 60); }, () => back(t, bt));
    }
    const lit = b(47), X0 = 210;
    word("FLINT", X0, 150, 1270, 450, { seed: 30, color: (i) => BONE, hs: (i) => sp(t, b(45.22) + i * .06, 2.1, 6.5) * (1 - .16 * ring(t, lit + (4 - i) * .05, 2.6, 6)), weight: (i) => 1 + .4 * ring(t, b(45.8) + i * .06, 1.8, 4.5) + .45 * ring(t, lit + (4 - i) * .06, 1.7, 4) });
    // the match is the button
    const mx = keys(t, [[b(46), -1900], [b(46.72), -90, "out3"], [lit, 0, "in2"], [lit + .5, 0]]) + 46 * ring(t, lit, 2.4, 6), my = 660 + 10 * ring(t, b(50.1), 3, 6);
    if (t > b(46)) {
      at(mx, my, 0, 1, 1, () => {
        poly([[X0, 10], [1560, 4], [1562, 142], [X0 + 6, 136]], BONE); poly([[X0, 108], [1560, 112], [1562, 142], [X0 + 6, 136]], OX);
        poly([[1530, -4], [1590, -22], [1672, -20], [1712, 24], [1714, 118], [1668, 164], [1588, 166], [1528, 148]], RED); poly([[1530, 116], [1712, 104], [1714, 118], [1668, 164], [1588, 166], [1528, 148]], OX);
        small("TRY IT FREE", X0 + 44, 25, 66, INK, 5, .08); icon("arrow", 1440 + 14 * Math.max(0, Math.sin((t / B) * Math.PI)) * ez(t, b(48), .3), 59, 96, INK);
      });
      for (let i = 0; i < 7; i++) shards(t, b(46.25) + i * .05, 500 + i * 185, 660, 7, 1500, i % 2 ? RED : BONE, 700 + i * 20, 1.5, -2.2, .8);
      shards(t, lit, 1640, 640, 30, 2600, BONE, 900, 4, -1.57); shards(t, lit, 1640, 640, 22, 1900, RED, 950, 4, -1.57);
    }
    const hp = clamp((t - b(49.55)) / b(.55)), hop = 4 * hp * (1 - hp);
    spark(1622 + mx * .9, my - 4 - 110 * hop, 212 * sp(t, lit, 2, 5.5), t, { squash: squash(t, lit + .1, .2, 2.4, 5) - .18 * hop + (hp >= 1 ? squash(t, b(50.1), .26, 2.8, 7) : 0) + .12 * (ez(t, b(49.35), .1) - ez(t, b(49.53), .05)), look: -.9 * ez(t, b(47.7), .15) * (1 - ez(t, b(50.4), .2)), lookY: .5 * ez(t, b(47.7), .15) * (1 - ez(t, b(50.4), .2)), blink: blink(t), lean: .3 * ring(t, lit, 1.6, 3) });
    const line = (str, x, y, h, col, t0, sd) => word(str, x, y, textW(str, h, .09), h, { gap: h * .09, knife: .13, seed: sd, color: col, hs: (i) => sp(t, t0 + i * .016, 2.6, 8) });
    line("RAW CLIPS IN. FIRE REELS OUT.", X0, 876, 52, BONE, b(47.8), 121);
    line("FLINT.VIDEO", 1712 - textW("FLINT.VIDEO", 52, .09), 876, 52, RED, b(48.4), 122);
  }

  // ── frame ──────────────────────────────────────────────────────────────
  const KICKS = [[b(4) + .07, 26], [b(12.5), 12], [b(13), 12], [b(14), 34], [b(24.12), 10], [b(29.75), 20], [b(33), 14], [b(41), 14], [b(42.5), 22], [lit0(), 12]]; function lit0() { return b(47); }
  function frame(t, bt) {
    const sh = KICKS.reduce((s, [k, a]) => s + a * ring(t, k, 5, 11), 0);
    back(t, bt);
    at(sh * .35, sh, 0, 1, 1, () => { s2(t); s1(t); s3(t, bt); s4(t); s5a(t); s5b(t); s5cd(t); s6(t); s7(t); s8(t, bt); });
  }
  // 180° shutter: average SUB sub-frames so fast moves smear like film instead of strobing
  let buf, bg;
  window.FLINT = {
    DUR, b,
    async load() {
      await Promise.all(Object.entries(SLOTS).filter(([, src]) => src).map(async ([k, src]) => { const im = new Image(); im.src = src; await im.decode(); K.IMG[k] = im; }));
    },
    draw(ctx, t, SUB = 14) {
      const bt = Math.floor(t * 8); FT = t; // the carving re-cuts itself 8× a second
      if (SUB < 2) { K.use(ctx); return frame(t, bt); }
      if (!buf) { buf = document.createElement("canvas"); buf.width = W; buf.height = H; bg = buf.getContext("2d"); }
      for (let i = 0; i < SUB; i++) { K.use(bg); frame(t + ((i + .5) / SUB - .5) * (.5 / 60), bt); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(buf, 0, 0); }
      ctx.globalAlpha = 1;
    },
  };
})();
