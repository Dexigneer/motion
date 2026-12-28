/* WILT · 45 beats at 108 BPM = 25 s, 1080×1920, one vertical journey: room → under water → roots → up the stem → flower → lockup.
   Pure function of t. b(n) = time of beat n. Key text stays inside the story safe area (y 250–1580). */
(function () {
  const K = window.KIT, { LILAC, FOREST, LEAF, BUTTER, PINK, MILK, WATER, FOAM, DUSK } = K.C;
  const { W, H, B, clamp, mix, hash, jit, ez, sp, ring, keys, at, cut, pebble, slab, vine, textW, word, line, leaf, gary, blossom, windowPic, can, drop, wave, waveY } = K;
  const b = (n) => n * B, DUR = b(45), SLOTS = window.WILT_SLOTS || {};
  const bg = (c) => { const g = K.ctx(); g.fillStyle = c; g.fillRect(-60, -60, W + 120, H + 120); };
  const blink = (t, a) => a.reduce((s, k) => Math.max(s, 1 - Math.abs(t - b(k) - .07) / .07), 0);
  // big drifting cut-outs that give each room its air
  const seaweed = (x, y, r, s, c, t, k) => at(x, y, r + Math.sin(t * .8 + k) * .05, s, s, () => { for (let i = 0; i < 5; i++) { leaf(0, -i * 88, -.95 + Math.sin(t * 1.1 + i + k) * .05, 190 - i * 14, .34, c, null); leaf(0, -i * 88 - 30, .95 + Math.sin(t * 1.1 + i + k) * .05, 190 - i * 14, .34, c, null); } leaf(0, -400, 0, 190, .34, c, null); vine([[0, 60], [0, -430]], 26, c); });
  function room(t) {
    bg(LILAC); seaweed(70, 760, -.25, 1.25, DUSK, t, 0); seaweed(1010, 1240, .3, 1.35, DUSK, t, 2);
    pebble(540, 1150, 430, 430, BUTTER, 5, 14, .025);
    slab(-60, 1560, W + 120, 460, MILK, 10, 4, 10);
  }

  // ── 1–3 · Gary, his texts, the flood ───────────────────────────────────
  const MSG = [["HEY.", null, 8.7], ["IT'S BEEN", "19 DAYS.", 10], ["I'M A", "STICK NOW.", 11.6]], RE = 13.1;
  const PHONE_IN = 7.7, PHONE_OUT = 14.3;
  const LVL = (t) => keys(t, [[b(15.1), 2050], [b(16), 1330, "sin"], [b(17.05), 860, "sin"], [b(17.65), -170, "in2"]]);
  function s1(t) {
    if (t > b(17.75)) return; room(t);
    // THIS IS / GARY. — the name faints together with him
    const f = ez(t, b(4.1), b(1.7)), off = (i) => 2100 * ez(t, b(7.35) + i * .035, .55, "in3");
    const swap = ez(t, b(5.3), .2, "in2");
    if (swap < 1) word("THIS IS", 200, 278, 680, 138, { seed: 2, grow: (i) => sp(t, -.2 + i * .05, 1.8, 5.5) * (1 - swap), bend: (i) => ring(t, .1 + i * .05, 1.5, 3) * .5 });
    if (swap >= 1 && t < b(8.4)) word("HE'S NOT OK.", 100, 278, 880, 128, { seed: 5, color: FOREST, grow: (i) => sp(t, b(5.65) + i * .035, 1.9, 5.5), bend: (i) => ring(t, b(5.7) + i * .035, 1.5, 3) * .4, dy: (i) => off(i * .4), rot: (i) => off(i * .4) * .0003 * jit(i) });
    if (t < b(8.4)) word("GARY.", 90, 446, 900, 270, { seed: 3, rim: LILAC, rw: 16, grow: (i) => sp(t, b(.35) + i * .07, 1.7, 5) * mix(1, .92, f), bend: (i) => ring(t, b(.7) + i * .07, 1.4, 2.6) * .55 + ez(t, b(4.1) + i * .1, b(1.5)) * [1.15, 1.3, 1.45, 1.2, .8][i] * (1 + .06 * Math.sin(t * 2 + i)), dy: (i) => off(2 + i), rot: (i) => off(2 + i) * .0004 });
    // the phone comes up behind him
    const pi = sp(t, b(PHONE_IN), 1.35, 5.2), po = ez(t, b(PHONE_OUT), .55, "in3"), py = mix(2100, 262, pi) - 1900 * po, buzz = MSG.reduce((s, m) => s + ring(t, b(m[2]), 13, 9), 0) * .022;
    if (pi > 0 && po < 1) at(540, py + 580, buzz + .02 * Math.sin(t * 1.4) - po * .25, 1, 1, () => at(-540, -580, 0, 1, 1, () => {
      slab(140, 0, 800, 1160, FOREST, 96, 6, 6); slab(172, 34, 736, 1092, MILK, 72, 9, 5); slab(430, 54, 220, 30, FOREST, 15, 3, 2);
      pebble(262, 158, 50, 50, PINK, 3); pebble(246, 154, 7, 10, FOREST); pebble(278, 154, 7, 10, FOREST); leaf(262, 112, -.5, 44, .4, LEAF, null); leaf(262, 112, .5, 44, .4, LEAF, null);
      word("GARY", 334, 130, textW("GARY", 58), 58, {}); vine([[210, 236], [870, 233]], 6, LILAC);
      let y = 276; MSG.forEach(([a, c, at0], i) => {
        const k = sp(t, b(at0), 2.1, 7), h = 74, bw = Math.max(textW(a, h), c ? textW(c, h) : 0) + 76, bh = c ? 232 : 138;
        if (k > 0) at(206, y + bh, ring(t, b(at0), 2, 5) * -.06, k, k, () => { slab(0, -bh, bw, bh, PINK, 44, i + 4, 4); cut([[6, -46], [-22, 10, 1], [66, -8]], PINK); [a, c].forEach((s, j) => s && word(s, 38, -bh + 32 + j * 94, textW(s, h), h, { seed: 20 + i * 3 + j, grow: (q) => sp(t, b(at0) + .06 + j * .12 + q * .018, 2.4, 8), bend: () => i === 2 && j ? .28 * ez(t, b(at0 + .5), .8) : 0 })); });
        y += bh + 26;
      });
      const k = sp(t, b(RE), 2.1, 7), rw = textW("ON MY WAY!", 68) + 72; if (k > 0) at(876, y + 134, 0, k, k, () => { slab(-rw, -134, rw, 134, WATER, 44, 11, 4); cut([[-66, -8], [22, 10, 1], [-6, -46]], WATER); word("ON MY WAY!", -rw + 36, -101, rw - 72, 68, { seed: 40, color: MILK }); });
    }));
    // Gary
    const dr = f * (1 - .85 * sp(t, b(15.4), 1.2, 3.5)), up = ez(t, b(7.6), b(1)), ch = sp(t, b(15.5), 1.5, 4), tk = MSG.reduce((s, m) => { const x = (t - b(m[2])) / (m[1] ? .95 : .4); return x > 0 && x < 1 ? Math.abs(Math.sin(x * (m[1] ? 13 : 5))) * .8 : s; }, 0);
    gary(540, mix(1590, 1765, up) + (t < b(1) ? -60 * Math.abs(ring(t, .02, 1.4, 5)) : 0), mix(1.02, .92, up), t, {
      droop: dr, squash: .2 * ring(t, 0, 2.2, 5) + .05 * ring(t, b(5.7), 1.6, 3) - .12 * ring(t, b(15.5), 2, 4), lean: .05 * ring(t, b(3), 1.2, 2.5) + .02 * Math.sin(t * 1.3),
      look: keys(t, [[b(1.6), 0], [b(2), .9], [b(2.6), .9], [b(3), -.9], [b(3.7), -.9], [b(4), 0]]) + .3 * Math.sin(t * .9) * f, lookY: mix(0, -.9, up) + .7 * f * (1 - up),
      lid: Math.max(blink(t, [1.2, 3.3, 7, 9.4, 14.2]), .46 * f * (1 - clamp(ch))), mood: mix(mix(.5, -1, f), 1, clamp(ch)), talk: tk });
    if (t > b(5) && t < b(7.6)) { const a = (t - b(5)) / b(1.4), p = clamp(a); leaf(300 - 60 * Math.sin(p * 7), mix(1180, 1575, p), -1.6 + Math.sin(p * 7) * .8, 120, .34, FOREST, LEAF); } // one leaf gives up
    // the can, the pour, the flood
    const ci = sp(t, b(13.9), 1.3, 4.8), tilt = -.5 * ez(t, b(14.5), b(.55)) + .5 * ez(t, b(16.2), b(.6)), lv = LVL(t);
    if (ci > 0) {
      const cx = mix(1500, 640, ci), cy = 560 + 14 * Math.sin(t * 3), po2 = ez(t, b(14.85), .28, "in2"), y1 = mix(cy, Math.min(1420, lv + 40), po2);
      if (po2 > 0) { const wv = (y) => Math.sin(y * .012 - t * 16) * 9, L = [], R = []; for (let q = 0; q <= 14; q++) { const p = q / 14, y = mix(cy + 10, y1, p), x = cx - 40 - 56 * Math.sqrt(p) + wv(y), w = mix(26, 50, p) + 6 * Math.sin(y * .02 - t * 20); L.push([x - w, y]); R.unshift([x + w, y]); } cut([...L, ...R], WATER); vine(L.slice(3, 10).map(([x, y]) => [x + 34, y]), 9, FOAM); for (let i = 0; i < 9; i++) { const a = ((t * 1.9 + i / 9) % 1), d = jit(i) * 260; drop(cx - 96 + d * a, y1 - 210 * Math.sin(a * Math.PI) * (.5 + hash(i)), 17, i % 2 ? WATER : FOAM, d * .002); } }
      can(cx, cy, tilt, 1.0);
    }
    if (t > b(15)) {
      wave(lv - 46, t + 2, FOAM, 34, 150, 3.1);
      const s = "WATER ME.", tw = 940, a0 = 158, bx = []; let x = 70; const kk = tw / textW(s, a0); // floating letters
      for (let i = 0; i < s.length; i++) { const lw = textW(s[i], a0) * kk; bx.push([x, lw]); x += lw + a0 * .05 * kk; }
      bx.forEach(([lx, lw], i) => { if (s[i] === " ") return; const c = lx + lw / 2, y = waveY(c, lv, t, 34, 132, 3.6), sl = (waveY(c + 30, lv, t, 34, 132, 3.6) - waveY(c - 30, lv, t, 34, 132, 3.6)) / 60; at(c, y + 10 + 8 * Math.sin(t * 4 + i * 2), sl * .8 + .08 * Math.sin(t * 2.7 + i), 1, 1, () => K.glyph(s[i], -lw / 2, -a0, lw, a0, i > 5 ? PINK : FOREST, 60 + i * 7)); });
      wave(lv, t, WATER, 34, 132, 3.6);
      for (let i = 0; i < 12; i++) { const y = H + 80 - ((t * (300 + 160 * hash(i)) + i * 260) % 2300); if (y > lv + 70) pebble(80 + hash(i + 3) * 920 + 18 * Math.sin(t * 3 + i), y, 10 + 18 * hash(i + 8), 10 + 18 * hash(i + 8), FOAM, i, 8, .05); }
    }
  }

  // ── 4–6 · the climb (world space: ground at y = 0, soil below, sky above) ──
  const CAM = [[b(17.6), -1990], [b(19.5), 110], [b(23.2), 250], [b(25.3), -1500], [b(27.7), -2480], [b(28.4), -2950], [b(32.6), -4660], [b(35), -6420]];
  const cam = (t) => { // smooth through the waypoints (monotone cubic)
    const n = CAM.length; if (t <= CAM[0][0]) return CAM[0][1]; if (t >= CAM[n - 1][0]) return CAM[n - 1][1]; let i = 0; while (t > CAM[i + 1][0]) i++;
    const sl = (k) => (CAM[k + 1][1] - CAM[k][1]) / (CAM[k + 1][0] - CAM[k][0]), m = (k) => { if (k === 0 || k === n - 1) return 0; const a = sl(k - 1), c = sl(k); return a * c <= 0 ? 0 : 2 * a * c / (a + c); };
    const h = CAM[i + 1][0] - CAM[i][0], u = (t - CAM[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * CAM[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * CAM[i + 1][1] + (u3 - u2) * h * m(i + 1);
  };
  const TIP = -5880, stemX = (y) => 540 + Math.sin(y / 330) * 62 * clamp(-y / 500) * clamp((y - TIP) / 500 + .15);
  // roots: a fixed little family tree, drawn out by length
  const ROOTS = (() => { const out = []; const go = (x, y, a, L, w, t0, d) => { const p = [[x, y]]; let A = a; const n = 9; for (let i = 0; i < n; i++) { A += jit(x * .31 + y * .17 + i * 3) * .26 + (1.571 - A) * .05; x += Math.cos(A) * L / n; y += Math.sin(A) * L / n; p.push([x, y]); } out.push({ p, w, t0, d }); if (w > 9) { go(x, y, A - .45 - hash(x) * .25, L * .74, w * .64, t0 + d * .85, d * .8); go(x, y, A + .42 + hash(y) * .3, L * .7, w * .6, t0 + d * .85, d * .8); const m = p[5]; go(m[0], m[1], A + (hash(x + 2) > .5 ? 1.05 : -1.05), L * .55, w * .45, t0 + d * .6, d * .7); } };
    go(540, -10, 1.571, 330, 40, 0, .5); go(520, 0, 2.55, 430, 30, .1, .55); go(560, 0, .6, 430, 30, .16, .55); return out; })();
  const LABEL = [["WATER.", -820, 25.1, LEAF, MILK, -1], ["LIGHT.", -1420, 26.3, BUTTER, FOREST, 1], ["GOSSIP.", -2020, 27.5, PINK, FOREST, -1]];
  function climb(t) {
    if (t < b(17.6) || t > b(37.45)) return; const c = cam(t), g = K.ctx(), vis = (y0, y1) => y1 > c - 80 && y0 < c + H + 80;
    bg(LILAC);
    at(0, -c, 0, 1, 1, () => {
      // sky furniture: slow parallax cut-outs
      for (let i = 0; i < 9; i++) { const y = -700 - i * 640 + (c + 960 + 700 + i * 640) * .35; if (vis(y - 700, y + 200)) seaweed(i % 2 ? 1000 : 80, y, i % 2 ? .3 : -.3, 1.25, DUSK, t, i); }
      if (vis(-7000, -5000)) pebble(540, TIP + 60, 520 * sp(t, b(33.6), 1.2, 4.5), 520 * sp(t, b(33.6), 1.2, 4.5), BUTTER, 5, 14, .025);
      // the house next door
      if (vis(-4960, -2600)) { slab(40, -4860, 1000, 2220, WATER, 34, 8, 8); slab(-10, -4900, 1100, 84, FOREST, 24, 5, 7); for (let i = 0; i < 26; i++) { const r = i % 13, x = 100 + hash(i) * 880, y = -2700 - r * 160 - hash(i + 5) * 60; slab(x, y, 74, 26, FOAM, 10, i, 3); } }
      // soil
      if (vis(-60, 2600)) {
        g.beginPath(); g.moveTo(-60, 2700); for (let x = -60; x <= W + 60; x += 30) g.lineTo(x, Math.sin(x / 120) * 22 + Math.sin(x / 47) * 7); g.lineTo(W + 60, 2700); g.closePath(); K.fill(FOREST);
        for (let i = 0; i < 17; i++) pebble(hash(i + 1) * W, 180 + i * 118 + hash(i + 40) * 60, 22 + hash(i + 7) * 42, 16 + hash(i + 9) * 26, i % 4 ? "#1D5340" : LEAF, i, 7, .12);
        const rt = t - b(18.5);
        ROOTS.forEach((r) => { const p = clamp((rt - r.t0) / r.d); if (p <= 0) return; const n = r.p.length - 1, k = p * n, q = Math.floor(k), P = r.p.slice(0, q + 1); if (q < n) P.push([mix(r.p[q][0], r.p[q + 1][0], k - q), mix(r.p[q][1], r.p[q + 1][1], k - q)]); P.forEach((v, i) => { v = P[i] = [v[0] + Math.sin(t * 2 + v[1] * .01) * 4, v[1]]; }); for (let i = 1; i < P.length; i++) vine([P[i - 1], P[i]], r.w * mix(1, .66, i / n), MILK); });
        for (let i = 0; i < 10; i++) { const r = ROOTS[(i * 7) % ROOTS.length], p = ((t * .75 + i * .31) % 1), k = p * 8, q = Math.floor(k); if (rt > r.t0 + r.d + .1) drop(mix(r.p[q][0], r.p[q + 1][0], k - q), mix(r.p[q][1], r.p[q + 1][1], k - q), 20 * Math.sin(p * Math.PI), WATER); }
        [["WILT", 600, 26, BUTTER, 19.4], ["KNOWS", 880, 27, MILK, 20], ["WHEN.", 1160, 28, PINK, 20.6]].forEach(([s, y, sd, col, t0]) => { if (t > b(t0)) word(s, 110, y, 860, 236, { seed: sd, color: FOREST, dx: () => 0, dy: () => 12, grow: (i) => sp(t, b(t0) + i * .05, 1.7, 5) * 1.05, bend: (i) => ring(t, b(t0) + i * .05, 1.4, 2.8) * .5 }), word(s, 110, y, 860, 236, { seed: sd, color: col, grow: (i) => sp(t, b(t0) + i * .05, 1.7, 5), bend: (i) => ring(t, b(t0) + i * .05, 1.4, 2.8) * .5 + .05 * Math.sin(t * 2.2 + i) }); });
        // a passer-by
        const wx = mix(-260, 1420, clamp((t - b(19.6)) / b(5))), P = []; for (let i = 0; i <= 14; i++) P.push([wx - i * 20 * (1 + .18 * Math.sin(t * 7)), 1590 - Math.max(0, Math.sin(i * .62 - t * 7)) * 46]); vine(P, 46, PINK); vine(P.slice(4, 6), 50, MILK); pebble(P[0][0] + 6, P[0][1] - 12, 11, 13, MILK); pebble(P[0][0] + 10, P[0][1] - 12, 5, 7, FOREST);
        // water above the ground, until we leave
        if (t < b(23)) { g.fillStyle = WATER; g.fillRect(-60, -2100, W + 120, 2094); for (let i = 0; i < 14; i++) pebble(60 + hash(i) * 960, -120 - ((t * 210 * (1 + hash(i + 2)) + i * 170) % 1900), 10 + 18 * hash(i + 6), 10 + 18 * hash(i + 6), FOAM, i, 8, .05); g.beginPath(); g.moveTo(-60, -30); for (let x = -60; x <= W + 60; x += 30) g.lineTo(x, Math.sin(x / 120) * 22 + Math.sin(x / 47) * 7 + 2); g.lineTo(W + 60, -30); g.closePath(); K.fill(WATER); }
        if (t >= b(23)) for (let i = 0; i < 30; i++) leaf(i * 38 - 10, 14, jit(i) * .5 + Math.sin(t * 3 + i) * .08, 60 + hash(i) * 70, .22, i % 3 ? LEAF : FOREST, null);
      }
      // the stem; it always runs a little ahead of the camera
      const tip = Math.max(TIP, Math.min(0, c + mix(760, 540, ez(t, b(33), b(1.8))))), up = t > b(23.2);
      if (up) {
        const P = []; for (let y = Math.min(20, c + H + 60); y > tip; y -= 26) P.push([stemX(y), y]); P.push([stemX(tip), tip]);
        for (let i = 0; i < 26; i++) { const y = -330 - i * 214, d = i % 2 ? 1 : -1; if (y < TIP + 330 || LABEL.some((l) => Math.abs(l[1] - y) < 190) || !vis(y - 300, y + 200)) continue; const near = clamp((y - tip) / 340), on = K.EO ? 0 : near; if (on <= 0) continue; const big = y < -2900 && y > -4860 ? .62 : 1; leaf(stemX(y), y, d * mix(.3, 1.12, on) + Math.sin(t * 2.2 + i) * .05, 230 * big, .42, i % 3 ? FOREST : LEAF, i % 3 ? LEAF : FOREST, on, i % 3 === 1 ? 1 : 0); }
        if (P.length > 1) { vine(P, 34, FOREST); vine(P.map(([x, y]) => [x - 5, y]), 9, LEAF); }
        if (t < b(34.2)) { leaf(stemX(tip), tip + 6, -.45, 120, .4, LEAF, null); leaf(stemX(tip), tip + 6, .45, 120, .4, LEAF, null); leaf(stemX(tip), tip + 6, 0, 150, .36, FOREST, LEAF); }
      }
      // what Gary tells you, one leaf at a time
      LABEL.forEach(([s, y, t0, col, tc, d], i) => {
        const k = sp(t, b(t0), 1.35, 4.2); if (k <= 0 || !vis(y - 500, y + 500)) return; const L = 900, sway = Math.sin(t * 1.7 + i) * .02 + ring(t, b(t0), 1.3, 2.6) * .12;
        at(stemX(y + 60) + d * -10, y + 60, d * .1 + sway, 1, 1, () => { vine([[0, 0], [d * 0, -20]], 26, FOREST); at(d * -455, -20, 0, 1, 1, () => leaf(0, 0, d * 1.571, L * 1.02 * mix(.2, 1, k), .27, col, null, clamp(k))); });
        const h = 172, tw = textW(s, h); at(540, y + 45, d * .1 + sway, 1, 1, () => word(s, -tw / 2, -h / 2, tw, h, { seed: 70 + i, color: tc, grow: (q) => sp(t, b(t0) + .12 + q * .035, 1.9, 6), bend: (q) => ring(t, b(t0) + .14 + q * .035, 1.5, 3) * .45 }));
      });
      // neighbours
      [[250, -3190], [830, -3270], [250, -3730], [830, -3810], [250, -4270], [830, -4350]].forEach(([x, y], i) => { if (vis(y - 560, y + 80)) windowPic("PLANT-" + (i + 1), i, x, y, 312, 412, t, b([29.2, 29.45, 30.4, 30.65, 31.6, 31.85][i])); });
      // the roof sign
      if (vis(-5600, -4800)) [["GARY'S", -5390, 110, 860, 230, 33, 90], ["THRIVING.", -5130, 60, 960, 232, 33.5, 93]].forEach(([s, y, x, w, h, t0, sd], r) => word(s, x, y, w, h, { seed: sd, color: r ? WATER : FOREST, rim: MILK, rw: 34, grow: (i) => sp(t, b(t0) + i * .05, 1.6, 4.6), bend: (i) => ring(t, b(t0) + i * .05, 1.4, 2.4) * .6 + .05 * Math.sin(t * 2.4 + i * .8) }));
      // he flowers; the flower swallows the frame
      const op = sp(t, b(34.3), 1.3, 4), z = ez(t, b(36.1), b(1.35), "in3"), r = 250 * op * (1 + .03 * Math.sin(t * 5)) + 5200 * z, fy = TIP - 20;
      if (op > 0) {
        blossom(540, fy, r, t * .5 + z * 1.2, MILK, PINK, BUTTER, 11);
        const k = op * (1 + z * 20 + 130 * z ** 5); { const bl = clamp(1 - blink(t, [35.3])); [-1, 1].forEach((e) => pebble(540 + e * 30 * k, fy - 12 * k, 11 * k, 15 * k * Math.max(.1, bl), FOREST, 5, 8, .03)); g.beginPath(); g.moveTo(540 - 24 * k, fy + 20 * k); g.quadraticCurveTo(540, fy + 50 * k, 540 + 24 * k, fy + 20 * k); g.lineWidth = 9 * k; g.lineCap = "round"; g.strokeStyle = FOREST; g.stroke(); }
      }
    });
  }

  // ── 7 · WILT. So they don't. ───────────────────────────────────────────
  function end(t) {
    if (t < b(37.45)) return; bg(BUTTER); const hit = b(39), GY = 1370;
    const o = sp(t, b(37.42), 1.1, 4); for (let i = 0; i < 14; i++) leaf(540, 1010, i / 14 * 6.2832 + t * .12, 760 * o, .19, MILK, null); pebble(540, 1010, 330 * o, 330 * o, MILK, 6, 14, .03);
    slab(-60, mix(2100, GY - 24, sp(t, b(37.4), 1.5, 6)), W + 120, 900, LILAC, 10, 5, 10);
    const g0 = sp(t, b(37.55), 1.5, 4.8), jy = Math.abs(Math.sin(clamp((t - b(42.9)) / b(.9)) * Math.PI)) * 70;
    if (g0 > 0) gary(540, mix(2300, GY + 6, g0) - jy, .68, t, { lush: 1, flower: 1, mood: 1, droop: 0, rim: LILAC, lid: blink(t, [38.3, 40.9, 43.9]), look: keys(t, [[b(39.8), 0], [b(40.1), 0], [b(41.2), 0], [b(41.6), .5], [b(43), .5], [b(43.4), 0]]), lookY: keys(t, [[b(37.8), -1], [b(39.3), -1], [b(39.8), 0], [b(41.2), 0], [b(41.5), 1], [b(43), 1], [b(43.3), 0]]), squash: .16 * ring(t, b(37.9), 1.7, 4) - .1 * ring(t, b(42.8), 1.8, 5) + .16 * ring(t, b(43.8), 2, 5), lean: .03 * Math.sin(t * 1.8) });
    // the name arrives wilted, one drop fixes it
    const D = [1.25, 1.35, 1.5, 1.3]; word("WILT", 90, 268, 900, 330, { seed: 26, rim: BUTTER, rw: 16, dx: () => -75 * ez(t, b(37.7), .5) * (1 - sp(t, hit + .05, 1.25, 4)), grow: (i) => sp(t, b(37.7) + i * .06, 1.6, 5) * mix(.94, 1, sp(t, hit + i * .06, 1.6, 4)), bend: (i) => D[i] * ez(t, b(37.7) + i * .06, .5) * (1 - sp(t, hit + .02 + Math.abs(i - 1) * .07, 1.25, 2.7)) + .035 * Math.sin(t * 2 + i) * ez(t, hit, 1), color: FOREST });
    const fp = clamp((t - b(38.2)) / (hit - b(38.2))); if (fp > 0 && fp < 1) drop(425, mix(-120, 330, fp * fp), 52 * (1 + .1 * Math.sin(t * 30)), WATER);
    for (let i = 0; i < 14; i++) { const a = t - hit; if (a < 0 || a > .8) break; const an = -1.571 + jit(i) * 1.25, v = 700 + 700 * hash(i + 4); drop(425 + Math.cos(an) * v * a, 340 + Math.sin(an) * v * a + 1500 * a * a, 26 * (1 - a / .8), i % 3 ? WATER : FOAM, an + 1.571); }
    line("SO THEY DON'T.", 540, 634, 92, { seed: 120, color: FOREST, grow: (i) => sp(t, b(39.9) + i * .025, 2, 6.5), bend: (i) => ring(t, b(39.9) + i * .025, 1.5, 3.2) * .4 });
    // plant label = the button
    const k = sp(t, b(41), 1.5, 7.5), nud = 12 * Math.max(0, Math.sin((t / B) * Math.PI)) * ez(t, b(42), .4);
    if (k > 0) at(mix(-900, 0, k) + nud, 0, -.012, 1, 1, () => { K.ctx().beginPath(); K.soft([[150, 1428], [820, 1420], [958, 1496], [822, 1574], [150, 1570]], 26); K.fill(FOREST); pebble(206, 1498, 17, 17, LILAC, 3); word("GET THE APP", 252, 1458, 590, 80, { seed: 130, color: MILK }); });
  }

  let buf, bgx;
  const frame = (t) => { s1(t); climb(t); end(t); };
  window.WILT = {
    DUR, b,
    async load() { await Promise.all(Object.entries(SLOTS).filter(([, s]) => s).map(async ([k, s]) => { const im = new Image(); im.src = s; await im.decode(); K.IMG[k] = im; })); },
    draw(c, t, SUB = 10) {
      if (SUB < 2) { K.use(c); return frame(t); }
      if (!buf) { buf = document.createElement("canvas"); buf.width = W; buf.height = H; bgx = buf.getContext("2d"); }
      for (let i = 0; i < SUB; i++) { K.use(bgx); frame(Math.max(0, t + ((i + .5) / SUB - .5) * (.5 / 60))); c.globalAlpha = 1 / (i + 1); c.drawImage(buf, 0, 0); } c.globalAlpha = 1;
    },
  };
})();
