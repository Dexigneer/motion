/* Cirro v6 — "Day 214". A suitcase who was promised a trip, and the cloud who keeps the promise. */
(function () {
  const { W, H, clamp, lerp, p, io, io5, out, out5, in2, in3, back, smooth, spring, ring, hash, memo } = E, P = K.P, rrect = K.rrect, TAU = Math.PI * 2;
  const B = 60 / 160; let img = {}; // 160 BPM
  const T = { ping: 1.0, bolt: 1.62, hurdle: 2.72, apps: 3.75, cliff: 5.6, sign: 6.55, fall: 7.32, catch: 22 * B, vibe: 28 * B, eat: 10.93, boom: 13.3, slam: 59 * B, launch: 23.12, ram: 63 * B, roof: 65 * B, logo: 69 * B, END: 27.9 };
  const GY = 870;
  const pop = (t, a, f = 3, z = 0.36) => { const s = spring(t, a, f, z); return { s: Math.max(0.001, s), hide: t < a }; };
  const slamIn = (t, a, d = 0.13) => { const k = p(t, a, d); return { s: lerp(1.9, 1, in2(k)) * (1 + 0.05 * ring(t, a + d, 6, 10)), hide: t < a }; };
  const shake = (t, a, amp = 16) => (t > a ? [Math.sin(t * 91) * amp * Math.exp(-(t - a) * 11), Math.cos(t * 77) * amp * Math.exp(-(t - a) * 11)] : [0, 0]);
  const band = (g, c, y0, y1) => { g.fillStyle = c; g.fillRect(-4000, y0, 30000, y1 - y0); };

  // =====================================================================
  // ACT I — the room, the chase, the cliff (one continuous world)
  // =====================================================================
  const V = 1750;
  const run = (d) => V * (d - 0.13 * (1 - Math.exp(-d / 0.13)));
  const X0 = 1120, BRK = T.bolt + 0.45;
  const X = (t) => (t < T.bolt ? X0 : t < T.cliff ? X0 + run(t - T.bolt) : X0 + run(T.cliff - T.bolt) + 330 * out(p(t, T.cliff, 0.566)));
  const EDGE = X(T.cliff) + 40, WALL = 1996;
  const camX = (t) => lerp(lerp(0, X(t) - 1240, smooth(p(t, T.bolt + 0.05, 0.55))), X(t) - 960, io(p(t, T.cliff - 0.1, 0.75)));
  const hops = [[T.hurdle, 0.46, 300], [4.12, 0.4, 250], [4.66, 0.4, 260], [5.18, 0.36, 210]];
  const hopY = (t) => { for (const [a, d, h] of hops) if (t > a && t < a + d) { const k = (t - a) / d; return { y: -4 * h * k * (1 - k), k }; } return null; };
  const appT = (i) => T.apps + 0.06 + i * 0.135;
  const appsI = ["plane", "bed", "sardine", "map", "cal", "card", "chat", "cam", "ticket", "tramfront", "sun", "brolly"];
  const appX = (i) => { const hit = { 3: 4.32, 7: 4.86, 11: 5.36 }[i]; return hit ? X(hit) : X(appT(i)) + [420, -260, 560, 0, 300, -330, 640, 0, 380, -240, 520, 0][i]; };
  const labels = ["flights?", "hotels", "flights 2", "maps", "tapas", "weather", "visa??", "reddit", "trains", "budget", "deals!!", "bars"];
  const tabCol = [[P.cream, P.sky], [P.pink, P.sun], [P.white, P.mint], [P.cream, P.sun], [P.sky, P.cream]];
  const horde = Array.from({ length: 26 }, (_, i) => ({ i, lane: i % 3, off: 250 + Math.floor(i / 3) * 205 + hash(i) * 110, sc: [0.78, 0.98, 1.28][i % 3], y: [-52, 0, 104][i % 3], ph: hash(i * 3) * 6 }));

  function sky(g, t, cx) { // the tomato internet
    band(g, P.tomato, -3000, 3000);
    // giant cursor cacti, two parallax layers
    [[0.12, 0.85, P.brick, 900, 700], [0.32, 1.35, P.brick, 1300, 830]].forEach(([k, s, c, gap, y], L) => { const o = -cx * k; for (let i = -1; i < 14; i++) { const x = i * gap + o + L * 430 + cx; if (x - cx < -400 || x - cx > 2300) continue; g.save(); g.translate(x, y); g.rotate(-0.12 + hash(i + L) * 0.3); g.scale(s, s); g.fillStyle = c; g.beginPath(); [[0, -300], [0, -40], [56, -92], [100, 10], [140, -8], [96, -106], [172, -112]].forEach((q, j) => (j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.fill(); g.restore(); } });
    // speed streaks
    const v = t > T.bolt && t < T.cliff + 0.3 ? 1 : 0; if (v) for (let i = 0; i < 12; i++) { const L = 260 + hash(i) * 520, x = 2300 - ((t * (2400 + hash(i + 3) * 1800) + hash(i) * 3000) % 3400), y = 60 + hash(i * 7) * 640; g.fillStyle = i % 3 ? P.cream : P.sun; g.beginPath(); g.moveTo(cx + x, y); g.lineTo(cx + x + L, y - 4); g.lineTo(cx + x + L, y + 4); g.fill(); }
  }

  function face1(t) {
    if (t < T.ping) { const b = t > 0.42 && t < 0.52 ? 0.1 : 0.62; return { open: b, ly: 0.55, lx: 0.1, mouth: "sad", brow: -0.7 }; }
    if (t < 1.28) return { open: 0.95, lx: -1, ly: 0.3, mouth: "flat", brow: -0.3, up: 8 };
    if (t < T.bolt + 0.05) return { open: 1.18, lx: -1, ly: 0.2, pupil: 8, mouth: "scream", brow: -1 };
    const h = hopY(t); if (h) return { open: 1.1, lx: 0.8, ly: 0.7, mouth: "grit", brow: -0.4 };
    if (t < T.cliff + 0.45) return { open: 1.05, lx: Math.sin(t * 5) > 0.2 ? -1 : 0.8, ly: 0, mouth: "scream", brow: -0.9 };
    if (t < 6.3) return { open: 0.9, lx: 0.5, ly: 0, mouth: "smile", brow: 0.1 };
    if (t < 6.62) return { open: 1.12, lx: 0.1, ly: 0.95 * smooth(p(t, 6.3, 0.1)), pupil: 11, mouth: "flat", brow: -0.4 };
    if (t < T.fall) return { open: t > 6.98 && t < 7.07 ? 0.1 : 1.1, lx: 0, ly: -0.05, pupil: 8, mouth: "flat", brow: -0.9, up: 6 };
    return { open: 1.25, lx: 0, ly: -0.6, pupil: 8, mouth: "scream", brow: -1, up: 10 };
  }

  function act1(g, t) {
    const cx = camX(t); let sh = [0, 0]; [BRK].concat(appsI.map((_, i) => appT(i))).forEach((a) => { const s = shake(t, a, 9); sh[0] += s[0]; sh[1] += s[1]; });
    g.save(); g.translate(-cx + sh[0], sh[1]);
    if (t > T.bolt) sky(g, t, cx); 
    // ---- room ----
    if (cx < WALL + 60) {
      g.fillStyle = P.night; g.fillRect(-300, -300, WALL + 300, 1700); g.fillStyle = P.dusk; g.fillRect(-300, GY - 4, WALL + 300, 700); K.line(g, [[-300, GY], [WALL, GY]], 11);
      // skirting, picture nail, cobweb between handle and hook
      K.line(g, [[-300, GY - 60], [WALL, GY - 60]], 6);
      const bx = X(t), still = t < T.bolt; const wx = X0 + 30, wy = 474; g.globalAlpha = 1; if (t < T.bolt + 0.06) { [[1400, 330], [1425, 470], [1310, 250]].forEach((q, i) => K.line(g, [[wx + 14, wy + 6 + i * 4], [(wx + q[0]) / 2 + 10, (wy + q[1]) / 2 + 30], q], 4, P.cream)); K.line(g, [[1298, 362], [1318, 400], [1308, 446]], 4, P.cream); K.line(g, [[1350, 320], [1376, 384], [1366, 452]], 4, P.cream); }
      K.ink(g, K.shape("hook", () => rrect(1282, 226, 170, 34, 8), true, 1), P.brick, 9, 0);
      // window with a moon he never gets to see properly
      K.ink(g, K.shape("win", () => [[236, 150 + 190], [470, 340], [470, 620], [236, 620]], false, 2), P.deep, 11, 0); K.oval(g, 392, 420, 34, 34, P.cream, 8, 0); K.line(g, [[353, 340], [353, 620]], 9); K.line(g, [[236, 480], [470, 480]], 9);
      // door, later with a suitcase-shaped hole
      const dx = 1560, broke = t > BRK; K.ink(g, K.shape("door", () => [[dx, 250], [dx + 250, 250], [dx + 250, GY], [dx, GY]], false, 2), P.brick, 12, 0); if (!broke) { K.ink(g, K.shape("dp1", () => [[dx + 36, 296], [dx + 214, 296], [dx + 214, 520], [dx + 36, 520]], false, 2), null, 8); K.oval(g, dx + 34, 600, 15, 15, P.sun, 8, 0); } else { K.star(g, dx + 125, 650, 190, 9, P.tomato, 0.2, 0.74, 12); }
    }
    if (cx > WALL - 2200) { K.ink(g, K.shape("wall", () => [[WALL, -300], [WALL + 46, -300], [WALL + 46, 1400], [WALL, 1400]], false, 0), P.cream, 11, 0); }
    // ---- ground outside + cliff ----
    if (t > T.bolt) {
      g.save(); g.beginPath(); g.rect(WALL + 46, GY - 200, EDGE - WALL - 46, 1600); g.clip(); g.fillStyle = P.sun; g.fillRect(WALL, GY, 20000, 900); for (let x = Math.floor((cx - 200) / 300) * 300; x < cx + 2200; x += 300) K.ink(g, K.svgDash || (K.svgDash = new Path2D("M0 0L150 0L138 26L-12 26Z")), null, 0), g.save(), g.translate(x, GY + 84), (g.fillStyle = P.amber), g.fill(K.svgDash), g.restore(); K.line(g, [[WALL, GY], [EDGE, GY]], 13); g.restore();
      if (EDGE < cx + 2200) { K.line(g, [[EDGE, GY], [EDGE - 26, GY + 60], [EDGE + 6, GY + 130], [EDGE - 34, GY + 230], [EDGE - 34, 1500]], 13); [[90, 130], [190, 250], [60, 200]].forEach(([a, b]) => K.line(g, [[EDGE - a, GY + b], [EDGE - a - 70, GY + b + 8]], 9)); }
      // the cookie hurdle
      const hx = X(T.hurdle + 0.23); if (Math.abs(hx - cx - 960) < 1500) { const fell = in2(p(t, T.hurdle + 0.42, 0.2)); g.save(); g.translate(hx, GY); g.rotate(fell * 1.3); [-150, 150].forEach((q) => K.line(g, [[q, 0], [q, -60]], 16)); K.ink(g, K.shape("cookie", () => rrect(-250, -206, 500, 150, 24), true, 2), P.cream, 11, 4); K.text(g, "Accept cookies?", 0, -138, 50, P.ink, 700, "center"); K.ink(g, K.shape("ck1", () => rrect(-190, -118, 170, 46, 12), true, 1), P.mint, 7, 0); K.ink(g, K.shape("ck2", () => rrect(10, -118, 180, 46, 12), true, 1), P.pink, 7, 0); K.text(g, "sure", -105, -84, 30, P.ink, 700, "center"); K.text(g, "also sure", 100, -84, 30, P.ink, 700, "center"); g.restore(); }
    }
    // ---- lettering is part of the landscape ----
    if (t > 2.1 && t < 3.75) { const a = out5(p(t, 2.1, 0.32)), b = in3(p(t, 3.4, 0.32)); K.title(g, "37 tabs", cx + lerp(2100, 560, a) - (t - 2) * 60 - b * 2400, 420, 400, { fill: P.cream, wk: "w37", warp: (u, v) => [v * 0.1, 0, 1 + 0.22 * u], fx: (i) => ({ r: ring(t, 2.26 + i * 0.02, 3.4, 5) * 0.16, dy: -Math.abs(Math.sin((t - 2.42) * 16 + i * 0.7)) * 14 * p(t, 2.42, 0.2) }) }); }
    if (t > T.apps && t < 5.7) { const b = in3(p(t, 5.24, 0.34)); K.title(g, "12 apps", cx + 520 - (t - T.apps) * 50 - b * 2500, 400, 390, { fill: P.sun, wk: "w12", warp: (u, v) => [0, -0.08 * Math.sin(u * 3.14), 1], fx: (i) => { const a = T.apps + i * 0.045, k = p(t, a, 0.16); return { hide: k <= 0, dy: -900 * (1 - in2(k)), sy: 1 - 0.3 * Math.exp(-Math.pow((t - a - 0.18) / 0.05, 2)), s: 1, r: (hash(i) - 0.5) * 0.14 }; } }); }
    // ---- apps rain ----
    if (t > T.apps && t < T.cliff + 1.4) appsI.forEach((ic, i) => { const a = appT(i), k = p(t, a - 0.24, 0.24); if (k <= 0) return; const x = appX(i), y = GY - 60, land = k >= 1, stomp = { 3: 4.32, 7: 4.86, 11: 5.36 }[i], q = 1 - 0.42 * (land ? Math.exp(-(t - a) * 12) * Math.cos((t - a) * 30) : 0) - (stomp && t > stomp ? 0.5 * Math.exp(-(t - stomp) * 9) : 0); if (!land) for (let j = -1; j < 2; j++) K.line(g, [[x + j * 40 + 260 * (1 - k), y - 900 * (1 - k) - 120], [x + j * 40 + 320 * (1 - k) + 50, y - 900 * (1 - k) - 330]], 9, P.cream); else K.puff(g, x, GY - 10, 150, p(t, a, 0.34)); K.app(g, { x: x + 260 * (1 - k), y: y - 900 * (1 - k) + (1 - q) * 70, r: land ? (hash(i + 2) - 0.5) * 0.5 : t * 9, ic, col: [P.deep, P.mint, P.brick, P.dusk][i % 4], sy: q, sx: 1 / Math.sqrt(Math.max(0.3, q)), s: 1.05 }); });
    // ---- the horde ----
    const sorted = horde; const drawTab = (h) => {
      const start = T.ping + 0.18 + h.i * 0.035; let x, y = GY + h.y, r = 0, s = h.sc, ph = t * 22 + h.ph, bite = 0.5 + 0.5 * Math.sin(t * 17 + h.ph);
      if (t < start) return; const gap = h.off + 700 * (1 - out(p(t, T.bolt, 1.5))) - 70 * p(t, 2.2, 3);
      const born = 470 + (h.i % 6) * 34; const chase = X(t) - gap; const out0 = p(t, start, 0.3);
      if (t < T.bolt + 0.1 && h.i < 14) { x = lerp(born, born + 60 + (h.i % 5) * 52, out0); y = GY + h.y * 0.4 - Math.sin(out0 * Math.PI) * 260 - Math.abs(Math.sin(t * 13 + h.ph)) * 26; s = h.sc * 0.62 * back(out0); x = lerp(x, chase, in2(p(t, T.bolt - 0.04, 0.14))); } else if (t < T.bolt + 0.1) return;
      else { x = chase; s = lerp(h.sc * 0.62, h.sc, p(t, T.bolt + 0.1, 0.5)); y -= Math.abs(Math.sin(ph / 2)) * 34; }
      const lim = EDGE - 120 - h.off * 0.5; if (x > lim) { const over = p(t, T.cliff + 0.1 + h.off * 0.00016, 0.3); x = lim + (h.i % 4 === 0 ? 30 : 0); y = GY + h.y; ph = h.ph; r = -0.3 * Math.sin(over * Math.PI) + ring(t, T.cliff + 0.2, 3, 4) * 0.12; bite = 0.1; }
      if (x - cx < -350 || x - cx > 2300) return; const c = tabCol[h.i % 5]; K.tab(g, { x, y, s, r: r + (t > T.bolt && x < lim ? 0.12 : 0), ph, bite, col: c[0], head: c[1], label: labels[h.i % 12] });
    };
    sorted.filter((h) => h.lane === 0).forEach(drawTab); sorted.filter((h) => h.lane === 1).forEach(drawTab);
    // phone
    if (cx < 1300) { const b = t > T.ping ? Math.sin(t * 90) * 5 * (t < T.bolt ? 1 : 0) : 0; g.save(); g.translate(470 + b, GY - 6); g.rotate(-0.06); K.ink(g, K.shape("phone", () => rrect(-66, -26, 132, 32, 10), true, 1), t > T.ping ? P.sun : P.ink, 9, 0); if (t > T.ping) [-60, 0, 60].forEach((q) => K.line(g, [[q, -48], [q * 1.4, -48 - 40 - 20 * Math.sin(t * 40)]], 9, P.sun)); g.restore(); }
    // ---- our hero ----
    const h = hopY(t), hx = X(t); let y = GY, pose, sq = 1, spin = 0;
    if (t < T.bolt) { const sigh = Math.sin(clamp((t - 0.55) / 0.5) * Math.PI) * 0.09, jump = t > 1.28 ? ring(t, 1.28, 3.4, 5) : 0; sq = 1 - sigh + jump * 0.22 - 0.2 * in2(p(t, T.bolt - 0.14, 0.14)); y = GY - Math.max(0, Math.sin(clamp((t - 1.28) / 0.2) * Math.PI)) * 90; pose = { hands: t > 1.28 ? [[-168, -330], [168, -330]] : [[-128, -96, -10], [128, -96, 10]] }; if (t > T.bolt - 0.16) pose = { ...pose, r: -0.24, hands: [[-60, -190], [150, -230]] }; }
    else if (h) { y = GY + h.y; pose = K.leap(h.k); sq = 1 + 0.14 * Math.cos(h.k * TAU); }
    else { const slow = t > T.cliff ? 1 - p(t, T.cliff + 0.1, 0.6) : 1; const ph = t < T.cliff ? t * 27 : T.cliff * 27 + 27 * ((t - T.cliff) - Math.max(0, t - T.cliff - 0.1) ** 2 * 0.72); pose = slow > 0.02 ? K.run(ph) : { feet: [[-40, 6, 0.2], [46, 6, 0.2]], hands: [[-130, -120, -20], [130, -120, 20]] }; if (slow > 0.02 && t > T.cliff) pose.r *= slow; for (const [a, d] of hops) if (t > a + d) sq -= 0.24 * Math.exp(-(t - a - d) * 14); }
    let sg = 0; if (t > T.sign && t < 8.2) { sg = spring(t, T.sign, 3.2, 0.4); pose.hands = [[-126, -110 + ring(t, 6.95, 9, 6) * 8, -20], [128, lerp(-120, -300, clamp(sg)), 26]]; }
    if (t > T.fall) { const d = t - T.fall; y += 2300 * d * d; sq = 1 + 0.4 * p(t, T.fall, 0.12); pose = { feet: [[-60, 30, 0.6], [60, 30, 0.6]], hands: [[-130, -380], [128, -390]] }; }
    if (t < T.bolt + 0.02 || h || t < T.cliff) { g.fillStyle = hx < WALL ? P.night : P.amber; g.beginPath(); g.ellipse(hx, GY + 6, 120 * (h ? 1 + h.y / 700 : 1), 16, 0, 0, 7); g.fill(); }
    // running smear dust
    if (t > T.bolt + 0.05 && t < T.cliff) for (let i = 0; i < 5; i++) { const a = Math.floor(t * 12) / 12 - i * 0.083; if (a > T.bolt && !hopY(a) && X(a) > WALL) K.puff(g, X(a) - 60, GY - 16, 74, clamp((t - a) / 0.42), P.cream); }
    if (sg) { const d = Math.max(0, t - T.fall - 0.17), sy = GY - 300 + 2300 * d * d; g.save(); g.translate(hx + 134, sy); g.rotate(0.05 + (1 - sg) * 0.6 + d); g.scale(clamp(sg, 0.01, 1.2), clamp(sg, 0.01, 1.2)); K.line(g, [[0, 24], [6, -120]], 24); K.line(g, [[0, 24], [6, -120]], 10, P.amber); K.ink(g, K.shape("signb", () => [[-250, -364], [276, -372], [282, -116], [-244, -106]], false, 3), P.cream, 13, 4); K.title(g, "0 plan.", 16, -190, 150, { fill: P.tomato, align: "c", lw: 7, ex: [6, 8] }); g.restore(); }
    K.suitcase(g, { x: hx, y, s: 1.12, sq, spin, t, face: face1(t), ...pose });
    if (t > 6.68 && t < T.fall) { const k = (t - 6.68) * 1.7; K.ink(g, K.shape("drop", () => [[0, -30], [15, 2], [0, 18], [-15, 2]], true, 0.5), null, 0); g.save(); g.translate(hx + 104, GY - 340 + k * 60); g.fillStyle = P.sky; K.ink(g, K.shape("drop", () => [[0, -30], [15, 2], [0, 18], [-15, 2]], true, 0.5), P.sky, 7, 0); g.restore(); }
    sorted.filter((h) => h.lane === 2).forEach(drawTab);
    // door planks
    if (t > BRK - 0.02 && t < BRK + 0.8) for (let i = 0; i < 9; i++) { const d = t - BRK; g.save(); g.translate(1690 + (900 + hash(i) * 1500) * d, 640 - (900 * hash(i + 4) + 200) * d + 1900 * d * d); g.rotate(d * (hash(i) * 24 - 10)); K.ink(g, K.shape("pl" + (i % 3), () => [[-60 - (i % 3) * 14, -16], [62, -20], [54, 18], [-52, 14]], false, 4), P.brick, 9, 0); g.restore(); }
    g.restore();
    // opening caption (screen space)
    const ck = t < 0.1 ? 1 : 1 - in3(p(t, BRK - 0.02, 0.14)); K.caption(g, ["Day 214 of", "“we should go somewhere.”"], 96, 84, 64, { k: ck, r: -0.018 });
    if (t < 0.12) { /* starts on a full frame, no fade */ }
  }

  // =====================================================================
  // the fall → the catch
  // =====================================================================
  function fall(g, t) {
    const k = t - T.fall - 0.36; band(g, P.ink, -50, 1200);
    for (let i = 0; i < 26; i++) { const x = hash(i * 3) * W, L = 200 + hash(i) * 500, y = 1500 - ((t * (3000 + hash(i + 9) * 2200) + hash(i * 5) * 2600) % 2700); g.fillStyle = i % 4 ? P.dusk : P.tomato; g.fillRect(x, y, 8, L); }
    for (let i = 0; i < 6; i++) { const y = 1500 - ((t * 1100 + i * 460) % 2600); (i % 2 ? K.tab : K.app)(g, { x: 200 + i * 310 + (i > 2 ? 160 : -60), y, r: t * (3 + i) * (i % 2 ? 1 : -1), s: 0.62, ic: appsI[i], col: [P.deep, P.cream, P.mint, P.pink, P.brick, P.cream][i], head: P.sun, label: labels[i], ph: t * 20, bite: 1 }); }
    "aaaaaaaa".split("").forEach((c, i) => { const yy = 330 - i * 74 + 40, x = 960 + Math.sin(t * 13 - i * 0.7) * (12 + i * 9); K.title(g, "a", x, yy, 150 - i * 11, { align: "c", fill: i % 2 ? P.sun : P.cream, lw: 8, ex: [5, 7] }); });
    K.suitcase(g, { x: 960, y: 830 - 60 * p(k, 0, 0.5), s: 1.12, spin: k * 7.5, sq: 1.08, t, face: { open: 1.25, pupil: 8, ly: -0.3, lx: Math.sin(t * 20), mouth: "scream", brow: -1 }, feet: [[-90 + Math.sin(t * 30) * 40, -30, 0.8], [90, -40 + Math.cos(t * 30) * 40, -0.8]], hands: [[-180, -250 + Math.sin(t * 33) * 60], [180, -250 + Math.cos(t * 31) * 60]] });
    // here he comes
    const c = p(t, T.catch - 0.2, 0.2); if (c > 0) K.cloud(g, { x: 960, y: lerp(1500, 905, out(c)), s: 1.35, t, sx: 0.82, sy: 1.22, face: { mouth: 0.9 } });
  }

  // flat waves that spread from the action: cloud-shaped, burst-shaped or button-shaped
  const cloudP = () => memo("cp", () => { const d = new Path2D(); K.cloudPts().forEach((q, i) => (i ? d.lineTo(q[0], q[1] + 10) : d.moveTo(q[0], q[1] + 10))); d.closePath(); return d; });
  const burstP = () => memo("bp", () => { const d = new Path2D(), n = 15; for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI, k = i % 2 ? 128 : 176 + hash(i) * 40; d[i ? "lineTo" : "moveTo"](Math.cos(a) * k, Math.sin(a) * k); } d.closePath(); return d; });
  const ovalP = () => memo("ov", () => { const d = new Path2D(); d.ellipse(0, 0, 200, 96, 0, 0, 7); return d; });
  const waves = (g, x, y, a, b, f, path, step = 1.25) => { const n = 12, fl = Math.floor(f), fr = f - fl; for (let i = n; i >= 0; i--) { const s = (i + fr) * step; g.fillStyle = (((i - fl) % 2) + 2) % 2 ? a : b; if (i === n) g.fillRect(-300, -300, 2600, 1800); if (s < 0.02) continue; g.save(); g.translate(x, y); g.scale(s, s); g.fill(path); g.restore(); } };

  // Cirro + rider as one unit
  function duo(g, x, y, s, t, o = {}) {
    const b = o.b || 0; // compression 0..1
    if (!o.solo) K.suitcase(g, { x: x + (o.rx || 10) * s * (o.dir || 1), y: y - (118 - b * 70) * s + (o.ry || 0), s: o.ss || s * 0.92, dir: o.dir || 1, sq: 1 - b * 0.22, t, face: o.face || { mouth: "grin", lx: 0.7 }, ...(o.pose || { feet: [[-34, 12, 0], [60, 8, -0.3]], hands: [[-150, -300 + Math.sin(t * 14) * 20], [150, -320 + Math.cos(t * 14) * 20]] }) });
    K.cloud(g, { x: x + (o.cdx || 0), y: y + (o.cdy || 0), s, t, dir: o.dir || 1, r: o.r || 0, sx: 1 + b * 0.26, sy: 1 - b * 0.34, speed: o.speed, face: o.cface || { mouth: 0.7 } });
  }

  const swapX = (t) => lerp(1540, 430, io(p(t, T.vibe - 0.08, 0.46)));
  function meet(g, t) {
    const d = t - T.catch; waves(g, lerp(960, 1540, io(p(t, T.catch + 0.1, 0.42))), 700, P.sky, P.ice, d * 1.5, cloudP());
    // the night bursts open
    const o = p(t, T.catch, 0.2); if (o < 1) { g.save(); g.beginPath(); g.rect(-10, -10, 1940, 1100); const n = 14; for (let i = 0; i <= n * 2; i++) { const a = (-i / (n * 2)) * TAU, r = lerp(200, 2300, out(o)) * (i % 2 ? 0.7 : 1); (i ? g.lineTo : g.moveTo).call(g, 960 + Math.cos(a) * r, 760 + Math.sin(a) * r); } g.closePath(); g.fillStyle = P.ink; g.fill("evenodd"); g.restore(); }
    const cxr = swapX(t), knock = (x0) => { for (let q = T.vibe - 0.1; q < T.vibe + 0.5; q += 0.006) if (swapX(q) < x0) return q; return 99; };
    const kn = (key, x0, i) => { const a = memo(key + i, () => knock(x0)); if (t < a) return {}; const e = t - a; return { dx: -900 * e, dy: -1900 * e + 3600 * e * e, r: -9 * e * (0.5 + hash(i)) }; };
    K.title(g, "Meet", 124, 318, 230, { fill: P.cream, fx: (i) => ({ ...slamIn(t, T.catch + 0.2 + i * 0.03), ...kn("m", 200 + i * 130, i) }) });
    K.title(g, "Cirro", 104, 752, 500, { fill: P.white, exCol: P.deep, lw: 19, ex: [26, 34], wk: "cir", warp: (u, v) => [0, 0.05 * Math.cos(u * 6.28), 1 + 0.14 * Math.abs(u - 0.5) * 2], fx: (i) => ({ ...slamIn(t, T.catch + 0.42 + i * 0.055), ...kn("c", 260 + i * 240, i) }) });
    K.caption(g, ["trips that plan themselves."], 118, 850, 58, { k: back(p(t, T.catch + 0.95, 0.24)) * (1 - p(t, T.vibe + 0.12, 0.12)), fill: P.sun, r: -0.015 });
    // yellow sweeps in behind the cloud
    if (t > T.vibe - 0.08) { g.save(); g.beginPath(); g.moveTo(cxr, -20); for (let i = 0; i <= 12; i++) g.lineTo(cxr + (i % 2 ? 60 : -10), i * 95); g.lineTo(2000, 1140); g.lineTo(2000, -20); g.closePath(); g.fillStyle = P.sun; g.fill(); g.strokeStyle = P.ink; g.lineWidth = 12; g.stroke(); g.restore(); }
    if (t < T.vibe - 0.08) { const mv = io(p(t, T.catch + 0.1, 0.42)), hop = Math.abs(Math.sin((d - 0.5) * 8.4)) * 60 * p(d, 0.5, 0.2), b = clamp(Math.exp(-d * 6) * Math.cos(d * 22), -0.4, 1) + (d > 0.6 ? Math.max(0, 1 - hop / 26) * 0.32 : 0); duo(g, lerp(960, 1540, mv), lerp(905, 690, back(mv, 1.2)) - Math.sin(mv * Math.PI) * 120, lerp(1.35, 1.22, mv), t, { b, ry: -hop, face: d < 0.42 ? { open: 1.2, pupil: 8, mouth: "flat", brow: -0.6 } : { mouth: "grin", lx: -0.4, ly: 0.4, blush: 1 }, cface: { mouth: 0.8, lx: -0.4 } }); }
  }

  // =====================================================================
  // Describe the vibe — Cirro eats wishes (this is also the first panel of the page)
  // =====================================================================
  const wishes = [["5 days!", 176, P.white], ["Lisbon!", 176, P.tomato], ["food!", 190, P.mint], ["sun!", 210, P.white], ["no museums!", 132, P.pink]];
  const WS = 0.385, WD = 0.6, wishT = (i) => T.eat + i * WS;
  const gulps = (t) => wishes.reduce((a, _, i) => a + spring(t, wishT(i) + WD - 0.05, 3.4, 0.3), 0);
  const CP = (t) => ({ x: 430, y: 676, s: 1.42 + gulps(t) * 0.055 });
  function vibe(g, t, page) {
    g.fillStyle = P.sun; if (page || t > T.vibe + 0.36) { g.fillRect(0, 0, 1920, 1080); }
    if (page || t > T.vibe + 0.36) { g.save(); g.beginPath(); g.rect(0, 0, 1920, 1080); g.clip(); g.fillStyle = P.amber; g.fillRect(0, 940, 1920, 200); K.line(g, [[-20, 940], [1940, 940]], 12); g.restore(); }
    const big = p(t, T.boom - 0.24, 0.24), kick = 0;
    K.title(g, "Describe the vibe.", 104, 262, 196, { fill: P.white, exCol: P.ink, wk: "dtv", warp: (u, v) => [0, 0.06 * Math.sin(u * 9), 1], fx: (i) => ({ ...pop(t, T.vibe + 0.2 + i * 0.018, 3.4, 0.4), fill: i > 12 ? P.tomato : P.white, dx: big && t < T.boom ? Math.sin(t * 90 + i) * 8 * big : 0 }) });
    if (page) return;
    const c = CP(t), rum = t > T.boom - 0.24 ? Math.sin(t * 120) * 14 * big : 0;
    // suitcase, now facing him, shouts with his whole lid
    const j = wishes.reduce((a, _, i) => Math.max(a, Math.sin(clamp((t - wishT(i) + 0.1) / 0.34) * Math.PI)), 0), land = p(t, T.vibe + 0.02, 0.36);
    const sx = lerp(1560, 1520, land), sy = lerp(560, 944, in2(land)) - Math.sin(land * Math.PI) * 190; const wow = t > T.boom - 0.22;
    if (t < T.boom - 0.02) K.suitcase(g, { x: sx, y: sy, s: 1.3, dir: -1, t, jaw: j * 0.85, sq: 1 + j * 0.1 - 0.3 * Math.exp(-Math.pow((t - T.vibe - 0.42) / 0.05, 2)), r: -j * 0.1, spin: (1 - land) * -5.5, face: wow ? { open: 1.15, mouth: "flat", lx: 0.9, pupil: 9, brow: -0.5 } : { open: 1.05, lx: 0.8, mouth: "grin" }, hands: j > 0.1 ? [[-160, -250], [170, -300]] : [[-140, -120], [140, -140]] });
    // cloud
    const e = Math.max(0, ...wishes.map((_, i) => Math.exp(-Math.pow((t - wishT(i) - WD + 0.09) / 0.115, 2)))), settle = ring(t, T.vibe + 0.38, 3, 5) * 0.12, moving = t < T.vibe + 0.36;
    const shot = p(t, T.boom - 0.02, 0.1); if (t < T.boom) K.cloud(g, { x: (moving ? swapX(t) : c.x) + rum, y: moving ? lerp(690, 676, 1) : c.y + Math.sin(t * 5) * 8, s: moving ? lerp(1.22, 1.42, p(t, T.vibe, 0.36)) : c.s * (1 + big * 0.12), t: t * (1 + big * 2), dir: moving ? -1 : 1, speed: moving ? 1 : 0, sx: 1 + settle + e * 0.08 + big * 0.1, sy: 1 - settle - e * 0.06 - big * 0.12, face: big ? { open: 0.18, mouth: 0.05, brow: 1 } : { mouth: 0.15 + e * 1.5, lx: 0.6, ly: -0.2, happy: e < 0.05 && gulps(t) > 0.5 && t < wishT(4) } });
    // flying words
    wishes.forEach(([w, z, col], i) => { const u = p(t, wishT(i), WD); if (u <= 0 || u >= 1) return; const m = 0.52 + 3.84 * Math.pow(u - 0.5, 3) + (u - 0.5) * 0.04, x = lerp(1390, 474, m), y = lerp(600, c.y + 64, m) - Math.sin(m * Math.PI) * 150, s = u < 0.24 ? back(u / 0.24) : u > 0.68 ? Math.max(0.04, 1 - out((u - 0.68) / 0.32)) : 1; g.save(); g.translate(x, y); g.scale(s, s); g.rotate((1 - s) * 0.5); K.title(g, w, 0, z * 0.3, z, { align: "c", fill: col, fx: (k) => ({ dy: Math.sin(t * 16 + k) * 7, r: Math.sin(t * 11 + k * 2) * 0.05 }) }); g.restore(); });
  }

  // =====================================================================
  // ACT II — the comic page: every photo is a panel he can touch
  // =====================================================================
  const panels = {}; const PH = 760, GAP = 44;
  (function lay() {
    let x = 2064; const add = (id, w, y, dir, cap) => { if (dir < 0) x -= w; panels[id] = { id, x, y, w, h: PH, cap }; x += dir > 0 ? w + GAP : -GAP; };
    [["img12", 1140, "09:30  tram 28"], ["img01", 540, "10:15  Alfama"], ["img03", 540, "12:00  Miradouro"], ["img06", 560, "13:00  lunch"], ["thumb_d1", 760, "21:00  Fado"]].forEach((q) => add(q[0], q[1], 372, 1, q[2])); x = x - GAP;
    [["img09", 1140, "10:00  Belém"], ["img04", 560, "12:30  Ursa beach"], ["thumb_d2", 760, "15:00  surf"], ["img11", 1140, "19:30  sardines"]].forEach((q) => add(q[0], q[1], 372 + PH + GAP, -1, q[2])); x = x + GAP;
    [["img08", 1140, "09:00  Sintra"], ["thumb_d3", 560, "11:30  Pena"], ["img05", 540, "14:00  azulejos"], ["img07", 1140, "16:00  LX Factory"], ["img02", 560, "17:00  pastéis"]].forEach((q) => add(q[0], q[1], 372 + 2 * (PH + GAP), 1, q[2]));
  })();
  const BX = panels.img02.x + 560 + GAP, BY = panels.img02.y - 170; // the button panel
  const dims = { thumb_d1: [1254, 1254], thumb_d2: [1254, 1254], thumb_d3: [1254, 1254] }; for (let i = 1; i < 13; i++) dims["img" + String(i).padStart(2, "0")] = i < 7 ? [1024, 1536] : [1536, 1024];
  const focus = { thumb_d3: [0.8, 0.3], img05: [0.5, 0.6], img03: [0.3, 0.75], img06: [0.6, 0.6] };
  const fit = (id) => { const q = panels[id], [iw, ih] = dims[id], s = Math.max(q.w / iw, q.h / ih), f = focus[id] || [0.5, 0.5]; return { s, ox: (q.w - iw * s) * f[0], oy: (q.h - ih * s) * f[1], iw, ih }; };
  const uv = (id, u, v) => { const q = panels[id], f = fit(id); return [q.x + f.ox + u * f.iw * f.s, q.y + f.oy + v * f.ih * f.s]; };
  // [time, point, arc height, mode while travelling there]
  const way = [
    [T.boom, [430, 520], 0, "ride"], [14.0, uv("img12", 0.6, 0.375), 330, "fly"], [14.5, uv("img12", 0.93, 0.395), 0, "run"], [14.86, uv("img01", 0.67, 0.43), 230, "hop"], [15.2, uv("img03", 0.5, 0.735), 210, "hop"], [15.54, uv("img06", 0.64, 0.555), 220, "hop"], [15.95, uv("thumb_d1", 0.678, 0.2), 230, "spin"], [16.14, uv("thumb_d1", 0.678, 0.2), 0, "pose"],
    [16.62, uv("img09", 0.93, 0.6), 230, "dive"], [17.2, uv("img09", 0.06, 0.63), 0, "water"], [17.46, uv("img04", 0.42, 0.74), 160, "hop"], [17.7, uv("img04", 0.2, 0.6), 0, "run"], [17.98, uv("thumb_d2", 0.86, 0.24), 190, "hop"], [18.48, uv("thumb_d2", 0.3, 0.45), 0, "surf"], [18.72, uv("img11", 0.84, 0.46), 200, "hop"], [18.92, uv("img11", 0.6, 0.6), 120, "hot"], [19.1, uv("img11", 0.4, 0.5), 120, "hot"], [19.28, uv("img11", 0.17, 0.5), 130, "hot"],
    [19.66, uv("img08", 0.18, 0.4), 60, "fly"], [20.0, uv("img08", 0.526, 0.125), 90, "fly"], [20.24, uv("img08", 0.772, 0.085), 110, "hop"], [20.5, uv("thumb_d3", 0.645, 0.215), 150, "hop"], [20.74, uv("img05", 0.6, 0.545), 130, "hop"], [20.98, uv("img07", 0.19, 0.665), 200, "hop"], [21.2, uv("img07", 0.65, 0.6), 230, "spin"], [21.4, uv("img02", 0.27, 0.42), 170, "hop"], [21.6, uv("img02", 0.74, 0.34), 190, "hop"], [T.slam, [BX + 1180, BY + 706], 430, "bomb"],
  ];
  const at = (t) => { let i = way.findIndex((w) => w[0] > t); if (i < 0) i = way.length - 1; if (i === 0) i = 1; const a = way[i - 1], b = way[i], k = clamp((t - a[0]) / (b[0] - a[0])), m = b[3]; const e = m === "dive" || m === "bomb" ? k : k; return { x: lerp(a[1][0], b[1][0], e), y: lerp(a[1][1], b[1][1], b[2] ? (a[1][1] < b[1][1] ? k * k * 0.6 + k * 0.4 : k) : k) - 4 * b[2] * k * (1 - k), k, mode: m, dir: Math.abs(b[1][0] - a[1][0]) < 3 ? 1 : b[1][0] > a[1][0] ? 1 : -1, t0: a[0], t1: b[0] }; };
  const pcam = (t) => { let x = 0, y = 0, n = 0; for (let q = -0.4; q <= 0.401; q += 0.05) { const a = at(clamp(t + 0.06 + q, T.boom, T.slam)), w = Math.cos((q / 0.42) * 1.5); x += a.x * w; y += a.y * w; n += w; } x /= n; y = y / n + 40 - 120 * (1 - smooth(p(t, 15.75, 0.7))); const a = io(p(t, T.boom - 0.02, 0.62)); x = lerp(960, x, a); y = lerp(540, y, a); const b = io(p(t, T.slam - 0.62, 0.55)); x = lerp(x, BX + 960, b); y = lerp(y, BY + 540, b); const z = lerp(1, 1.02, a) - 0.3 * Math.sin(p(t, T.boom, 0.9) * Math.PI) - 0.12 * Math.sin(p(t, 16.1, 0.8) * Math.PI) - 0.1 * Math.sin(p(t, 19.2, 0.7) * Math.PI); return { x, y, z: lerp(z, 1, b) }; };
  const seen = memo2(() => { const o = {}; Object.values(panels).forEach((q) => { let a = 99; for (const w of way) if (w[1][0] >= q.x && w[1][0] <= q.x + q.w && w[1][1] >= q.y - 60 && w[1][1] <= q.y + q.h) { a = Math.min(a, w[0]); } o[q.id] = a; }); return o; }); function memo2(f) { let v; return () => (v = v || f()); }

  function photo(g, id, x, y, w, h) { const q = panels[id], f = fit(id), im = img[id], k = im.width / f.iw; g.drawImage(im, (-f.ox / f.s) * k, (-f.oy / f.s) * k, (w / f.s) * k, (h / f.s) * k, x, y, w, h); }
  function page(g, t) {
    const c = pcam(t); let sh = shake(t, T.boom, 26); g.save(); g.translate(960 + sh[0], 540 + sh[1]); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
    const vw = 960 / c.z + 60, vh = 540 / c.z + 60, vis = (x, y, w, h) => x < c.x + vw && x + w > c.x - vw && y < c.y + vh && y + h > c.y - vh;
    g.fillStyle = P.cream; g.fillRect(-600, -800, 10600, 4600);
    // panel 0: the scene we just left
    if (vis(0, 0, 1920, 1080)) { vibe(g, t, true); K.ink(g, K.shape("p0", () => [[0, 0], [1920, 0], [1920, 1080], [0, 1080]], false, 3), null, 16, 0); }
    if (vis(2064, 40, 3700, 330)) K.title(g, "It finds the spots.", 2084, 304, 290, { fill: P.sun, exCol: P.ink, wk: "itf", warp: (u, v) => [0, 0.035 * Math.sin(u * 14), 1], fx: (i) => ({ ...pop(t, T.boom + 0.42 + i * 0.05, 3.2, 0.36), fill: i > 12 ? P.tomato : P.sun }) });
    Object.values(panels).forEach((q) => {
      if (!vis(q.x, q.y, q.w, q.h)) return; const a = seen()[q.id] - 0.42, k = back(p(t, a, 0.26), 1.5); const d = K.shape("pn" + q.id, () => [[q.x, q.y], [q.x + q.w, q.y], [q.x + q.w, q.y + q.h], [q.x, q.y + q.h]], false, 3.5);
      K.dotFill(g, d, "#f0d3a8", 26, 7); if (k > 0) { const s = Math.max(0, k); g.save(); g.clip(d); g.translate(q.x + q.w / 2, q.y + q.h / 2); g.rotate((1 - s) * 0.16); g.scale(s, s); g.translate(-q.w / 2, -q.h / 2); photo(g, q.id, 0, 0, q.w, q.h); g.restore(); }
      K.ink(g, d, null, 14, 0); const ck = back(p(t, a + 0.2, 0.2)); if (ck > 0) K.caption(g, [q.cap], q.x + 22, q.y + q.h - 104, 42, { k: ck, r: -0.012 });
    });
    [["Day 1", "img12", 0.1, P.sky], ["Day 2", "img09", 0.1, P.mint], ["Day 3", "img08", 0.05, P.pink]].forEach(([s, id, , col]) => { const q = panels[id], a = seen()[id] - 0.16; if (vis(q.x, q.y, q.w, q.h) && t > a) K.title(g, s, id === "img09" ? q.x + q.w - 610 + 40 : q.x + 46, q.y + 196, 210, { fill: col, wk: "d" + s, warp: (u, v) => [v * 0.08, -0.06 * u, 1], fx: (i) => slamIn(t, a + i * 0.03) }); });
    button(g, t, vis);
    // ---- hero on the page ----
    const h = at(Math.min(t, T.slam)), s = lerp(1.0, 0.74, p(t, T.boom, 0.7)) * (t > T.slam - 0.5 ? lerp(1, 1.36, io(p(t, T.slam - 0.45, 0.4))) : 1); const wNow = way.reduce((m, w) => (w[0] <= t ? w[0] : m), 0), imp = Math.exp(-(t - wNow) * 16) * (h.mode === "run" || h.mode === "water" || h.mode === "surf" ? 0.5 : 1);
    let o = { x: h.x, y: h.y, s, dir: h.dir, t, sq: 1 - 0.32 * imp + (["hop", "spin", "hot", "dive"].includes(h.mode) ? 0.1 * Math.sin(h.k * Math.PI) : 0), face: { lx: 0.8, mouth: "grin", open: 1.05 } };
    const cl = at(clamp(t - 0.2, T.boom, T.slam)), ride = h.mode === "ride" || h.mode === "fly"; let cp = { x: cl.x - cl.dir * 210, y: cl.y - 330 + Math.sin(t * 9) * 16 }, cz = 0.5;
    // he peels away from under the rider, and swoops back in, instead of jumping
    [14.0, 20.0].forEach((a) => { if (t >= a && t < a + 0.34) { const k = io(p(t, a, 0.34)), w = way.find((q) => q[0] === a)[1]; cp = { x: lerp(w[0], cp.x, k), y: lerp(w[1] + 80, cp.y, k) + Math.sin(k * Math.PI) * 60 }; cz = lerp(0.66, 0.5, k); } });
    const J = 19.28, jk = t >= J && t < J + 0.2 ? 1 - io(p(t, J, 0.2)) : 0;
    if (h.mode === "run") Object.assign(o, K.run(t * 28)); else if (h.mode === "water") { Object.assign(o, K.run(t * 34, 1.1)); o.face.mouth = "grit"; for (let i = 0; i < 6; i++) { const a = Math.floor(t * 16) / 16 - i * 0.0625, q = at(a); if (q.mode === "water") { const k = clamp((t - a) / 0.42); K.puff(g, q.x + 60, q.y - 26 * Math.sin(k * 3), 110, k, P.ice); K.line(g, [[q.x - 40 - k * 60, q.y + 14], [q.x + 60 + k * 90, q.y + 14]], 7, P.white); } } }
    else if (h.mode === "surf") { Object.assign(o, { feet: [[-86, 0, 0.1], [90, 0, 0.1]], hands: [[-190, -180, 20], [190, -240, -20]], r: -0.26 }); o.face = { shades: 1, mouth: "grin" }; g.save(); g.translate(h.x, h.y + 4); g.rotate(-0.42); K.ink(g, K.shape("board", () => [[-190, -6], [-120, -24], [120, -24], [196, -40], [150, 6], [-140, 12]], true, 1.5), P.tomato, 11, 3); K.line(g, [[-130, -7], [140, -10]], 7, P.cream); g.restore(); [0, 1, 2].forEach((i) => K.puff(g, h.x + 150 + i * 60, h.y - 40, 120, (t * 5 + i * 0.33) % 1, P.white)); }
    else if (h.mode === "hot") { Object.assign(o, K.leap(h.k)); o.face = { mouth: "scream", open: 1.2, pupil: 9, ly: 0.9, brow: -1 }; }
    else if (h.mode === "pose") { Object.assign(o, { hands: [[-170, -360], [170, -360]] }); o.face = { mouth: "grin", open: 0.1, happy: 1, blush: 1 }; }
    else if (h.mode === "spin") { Object.assign(o, K.leap(0.4)); o.spin = h.k * TAU * (h.dir > 0 ? 1 : -1) * h.dir; }
    else if (h.mode === "dive") { Object.assign(o, K.leap(1 - h.k)); o.spin = h.k * TAU; o.face = { mouth: "grin", lx: 0.7, ly: 0.6 }; }
    else if (h.mode === "bomb") { const u = smooth(p(t, h.t0, 0.3)); Object.assign(o, h.k < 0.5 ? K.leap(h.k * 2) : { feet: [[-30, -40, -0.3], [60, -40, -0.3]], hands: [[-150, -330], [150, -340]] }); o.spin = u * TAU; o.face = { mouth: h.k > 0.5 ? "grit" : "grin", lx: 0.4, ly: 0.9, brow: 0.8 }; o.sq = 1 + 0.16 * h.k; }
    else if (h.mode === "hop") Object.assign(o, K.leap(h.k));
    if (t < T.slam) {
      if (ride) { const cs = t < 14.1 ? lerp(1.2, 0.66, p(t, T.boom, 0.7)) : 0.66; const off = h.mode === "fly" && t < 14.1 ? p(t, 13.78, 0.2) : t > 19.6 && t < 20.05 ? p(t, 19.86, 0.14) : 0; const tilt = t < 14 ? -0.35 + h.k * 0.75 : 0; g.save(); g.translate(h.x, h.y); g.rotate(tilt * (1 - off)); duo(g, 0, 80, jk ? lerp(cs, 0.5, jk) : cs, t, { ss: s, cdx: jk * (cp.x - h.x), cdy: jk * (cp.y - h.y - 80), dir: 1, speed: 1.3, face: { mouth: "grin", lx: 0.8, open: 1.1 }, cface: { mouth: 0.8, lx: 0.6 }, r: 0 }); g.restore(); }
      else { K.cloud(g, { x: cp.x, y: cp.y, s: cz, t, dir: cl.dir, speed: 0.6, face: h.mode === "hot" ? { mouth: 0.9 } : { happy: Math.sin(t * 3) > 0, mouth: 0.5 } }); K.suitcase(g, o); }
      if (imp > 0.05 && !ride && t > 14) { const w = way.find((q) => q[0] === wNow); if (w) K.puff(g, w[1][0], w[1][1] - 8, 96, clamp((t - wNow) / 0.3), wNow > 18.6 && wNow < 19.5 ? P.sun : P.cream); }
    } else if (t < T.launch + 0.2) { const u = t - T.slam, off = in2(p(t, T.launch - 0.04, 0.2)); const press = btnPress(t); K.suitcase(g, { ...o, x: BX + 1180, y: BY + 706 + press - off * 1500, sq: 1 - 0.4 * Math.exp(-u * 8) * Math.cos(u * 26) - 0.25 * p(t, T.launch - 0.2, 0.16) + off * 0.5, spin: 0, s: 1.006, dir: -1, feet: undefined, hands: [[-150, -330 + Math.sin(t * 20) * 30], [150, -330 - Math.sin(t * 20) * 30]], face: { mouth: "grin", lx: 0.3, open: 1.1, blush: 1 } }); K.cloud(g, { x: BX + 1640, y: BY + 640 - off * 1700 + Math.sin(t * 6) * 10, s: 0.95, t, dir: -1, face: { happy: 1, mouth: 0.7 } }); }
    g.restore();
  }

  // ---- One tap ----
  const btnPress = (t) => (t < T.slam ? 0 : t < T.launch - 0.06 ? 74 * (1 - 0.35 * Math.exp(-(t - T.slam) * 9) * Math.cos((t - T.slam) * 28)) : lerp(74, -40, p(t, T.launch - 0.06, 0.08)));
  function button(g, t, vis) {
    if (!vis(BX, BY, 1920, 1080) || t < T.slam - 1.4) return; g.save(); g.translate(BX, BY); const fr = K.shape("pb", () => [[0, 0], [1920, 0], [1920, 1080], [0, 1080]], false, 3); g.save(); g.clip(fr);
    const u = t - T.slam; g.fillStyle = P.deep; g.fillRect(0, 0, 1920, 1080); if (u > 0) { waves(g, 1180, 780, P.deep, "#2457e0", u * 5, ovalP(), 1.5); } g.fillStyle = P.night; g.fillRect(0, 960, 1920, 200); K.line(g, [[-10, 960], [1930, 960]], 12);
    K.title(g, "One tap.", 96, 300, 290, { fill: P.cream, wk: "ot", warp: (a, v) => [v * 0.08, 0, 1 + 0.12 * a], fx: (i) => ({ ...pop(t, T.slam - 0.62 + i * 0.035, 3.4, 0.38), dy: u > 0 ? -Math.exp(-u * 9) * Math.abs(Math.sin(u * 20 + i)) * 70 : 0 }) });
    // button
    const y = 706 + btnPress(t); K.ink(g, K.shape("base", () => [[820, 880], [1540, 880], [1590, 962], [770, 962]], false, 3), P.dusk, 13, 4); g.save(); g.beginPath(); g.rect(700, -200, 1000, 1080); g.clip(); K.ink(g, K.shape("stem", () => [[880, 0], [1480, 0], [1480, 420], [880, 420]], false, 0).constructor && (() => { const q = new Path2D(); q.rect(880, y + 50, 600, 400); return q; })(), P.brick, 13, 0); g.restore(); g.save(); g.translate(1180, y + 46); K.oval(g, 0, 0, 300, 56, P.tomato, 13, 0); g.restore(); K.line(g, [[830, 880], [1530, 880]], 12); K.text(g, "BOOK IT", 1180, y + 64, 58, P.cream, 700, "center");
    // the pack is back
    for (let i = 0; i < 9; i++) { const x0 = 760 - i * 118 - hash(i) * 40, x = Math.min(x0 + 2000 * (t - T.slam) + 60, x0 + 60), R = 3400 * u, hit = u > 0 && R > 1180 - x, a = T.slam + (1180 - x) / 3400; const c = tabCol[i % 5]; if (!hit) K.tab(g, { x, y: 962 + (i % 2) * 40, s: 0.98 + (i % 2) * 0.24, r: 0.12, ph: t * 24 + i, bite: 0.5 + 0.5 * Math.sin(t * 18 + i), col: c[0], head: c[1], label: labels[(i * 5) % 12] }); else { const k = p(t, a, 0.36); K.puff(g, x, 850, 210, k, c[0]); if (k < 1 && k > 0) { g.save(); g.translate(x, 850 - k * 170); g.scale(1 + k, 1 + k); K.line(g, [[-34, -34], [34, 34]], 26); K.line(g, [[34, -34], [-34, 34]], 26); K.line(g, [[-34, -34], [34, 34]], 12, P.sun); K.line(g, [[34, -34], [-34, 34]], 12, P.sun); g.restore(); } } }
    if (u > 0 && u < 0.5) { g.strokeStyle = P.cream; g.lineWidth = 34 * (1 - u * 2); g.beginPath(); g.ellipse(1180, 780, 3400 * u, 1500 * u, 0, 0, 7); g.stroke(); }
    // booked
    if (u > 0.06) { const k = spring(t, T.slam + 0.06, 3, 0.36); K.star(g, 470, 610, 360 * k, 13, P.sun, 0.1 + u * 0.15, 0.76, 13); K.title(g, "Booked!", 470, 660, 190, { align: "c", fill: P.tomato, wk: "bk", warp: (a, v) => [0, -0.16 * (a - 0.5), 1], fx: (i) => slamIn(t, T.slam + 0.1 + i * 0.022, 0.1) }); K.caption(g, ["€1 284, saved €312"], 214, 720, 50, { k: back(p(t, T.slam + 0.32, 0.2)), r: -0.05 }); }
    g.restore(); K.ink(g, fr, null, 16, 0); g.restore();
  }

  // =====================================================================
  // Less planning. More going.
  // =====================================================================
  function launch(g, t, bare) {
    const hit = t - T.ram; if (hit < 0) { band(g, P.sky, -50, 1200); for (let i = 0; i < 9; i++) { const y = ((t * (2100 + (i % 3) * 700) + i * 640) % 2700) - 700; E.at(g, hash(i * 4 + 2) * 1900, y, 0, 1 + (i % 3) * 0.7, () => { g.fillStyle = i % 2 ? P.ice : P.white; g.fill(cloudP()); }); } } else waves(g, 960, 520, P.tomato, "#ff6a45", hit * 4, burstP(), 1.4);
    if (hit > 0) for (let i = 0; i < 16; i++) { const x = hash(i * 3 + 1) * W, y = ((t * (2600 + hash(i) * 2400) + hash(i * 5) * 2600) % 2500) - 700; g.fillStyle = hit < 0 ? P.white : P.sun; g.fillRect(x, y, 9, 240 + hash(i) * 300); }
    K.title(g, "Less planning.", 960, 400, 236, { align: "c", fill: P.cream, wk: "lp", warp: (u, v) => [0, 0.03 * Math.cos(u * 6.28), 1], fx: (i, n) => { if (hit < 0) return { dy: lerp(-700, 0, out5(p(t, T.launch + 0.06, 0.16))) }; const c = (i - 6.5) / 6.5; return { dx: c * 2600 * hit + (hash(i) - 0.5) * 500 * hit, dy: -(2100 - Math.abs(c) * 900) * hit + 3300 * hit * hit, r: (hash(i + 3) - 0.5) * 34 * hit }; } });
    if (hit > 0 && hit < 0.3) K.star(g, 960, 420, 760 * out(hit / 0.16), 15, P.white, 0.2, 0.6, 16);
    if (hit > 0.08) K.title(g, "More going.", 960, 560, 344, { align: "c", fill: P.sun, lw: 17, ex: [20, 28], wk: "mg", warp: (u, v) => [0, -0.1 * Math.sin(u * 3.14), 1 + 0.18 * Math.sin(u * 3.14)], fx: (i) => ({ ...slamIn(t, T.ram + 0.08 + i * 0.012, 0.13), dy: Math.sin(t * 15 + i * 0.8) * 9 * p(t, T.ram + 0.3, 0.1), fill: i > 4 ? P.sun : P.white }) });
    if (bare) return; const y = hit < 0 ? lerp(1560, 1000, out(p(t, T.launch + 0.06, 0.26))) - 390 * in3(p(t, T.ram - 0.12, 0.12)) : lerp(610, 850, back(p(t, T.ram, 0.4), 1.4)) + in3(p(t, T.roof - 0.16, 0.16)) * 0; duo(g, 960, y + 40, hit < 0 ? 1.0 : 0.94, t, { b: hit > 0 ? 0.6 * Math.exp(-hit * 9) : -0.3, face: hit < 0 ? { mouth: "grit", ly: -0.9, lx: 0, brow: 0.9 } : { mouth: "grin", open: 1.1, blush: 1, lx: 0 }, cface: hit < 0 ? { mouth: 0.1, brow: 1, ly: -1 } : { happy: 1, mouth: 0.9 } });
  }

  // =====================================================================
  // ACT III — Day 1 of actually going.
  // =====================================================================
  const SEAT = [1196, 962], NAP = [1610, 760], WZ = 440;
  function roof(g, t) {
    const k = io(p(t, T.roof - 0.08, 0.4)), oy = (1 - k) * 1240; // the photo rises to meet them
    if (k < 1) { g.save(); g.translate(0, -k * 1240); launch(g, t, true); g.restore(); }
    const z = 1 + 0.025 * smooth(p(t, T.roof, 3.6)); g.save(); g.translate(0, oy); g.save(); g.translate(960, 640); g.scale(z, z); g.translate(-960, -640); const im = img.img10; g.save(); if (k < 1) { g.beginPath(); g.moveTo(-60, 1300); g.lineTo(-60, -20); for (let i = 0; i <= 16; i++) g.lineTo(-60 + i * 128, i % 2 ? -54 : 0); g.lineTo(2000, 1300); g.closePath(); g.clip(); } g.drawImage(im, 0, -150, 1920, 1280); g.restore(); if (k < 1) { const e = []; for (let i = 0; i <= 16; i++) e.push([-60 + i * 128, i % 2 ? -54 : 0]); K.line(g, e, 16); }
    const L = T.roof + 0.36, u = t - L, hand = u > 1.0 ? 1 : 0;
    // friends drop in on the arc of the previous shot
    const f = p(t, T.roof - 0.02, 0.38), sx = lerp(970, SEAT[0], f), sy = lerp(740 - oy, SEAT[1], in2(f)) - Math.sin(f * Math.PI) * 210;
    const toDot = io(p(t, T.logo - 0.02, 0.5)), ix = 740 - K.tw("cırro", WZ) / 2 + WZ * (GLYPHS.c.w - 0.03 + GLYPHS["ı"].w / 2), iy = 470 - WZ * 0.486 - 98; const nx = lerp(970, NAP[0], f), ny = lerp(880 - oy, NAP[1], in2(f)) - Math.sin(f * Math.PI) * 300; const cX = lerp(nx, ix, toDot), cY = lerp(ny, iy, toDot) - Math.sin(toDot * Math.PI) * 170, cs = lerp(0.94, 0.7, f) * lerp(1, 0.55, toDot);
    g.fillStyle = "rgba(27,16,38,.38)"; g.beginPath(); g.ellipse(SEAT[0] + 10, SEAT[1] + 4, 130 * f, 17 * f, 0, 0, 7); g.fill();
    const sip = smooth(p(t, L + 0.95, 0.2)), toast = 70 * back(p(t, T.logo + 0.95, 0.3)) * (1 - smooth(p(t, T.logo + 1.55, 0.3))); const sh = spring(t, L + 0.42, 3, 0.34);
    K.suitcase(g, { x: sx, y: sy, s: lerp(0.92, 1.05, f), t, dir: 1, sq: 1 - (u > 0 ? 0.34 * Math.exp(-u * 8) * Math.cos(u * 25) : -0.1) + Math.sin(t * 4) * 0.012, spin: f < 1 ? f * TAU : 0, face: u > 0.42 ? { shades: 1, mouth: "smile", blush: 1 } : { mouth: "grin", open: u > 0.05 ? 0.1 : 1.1, happy: 1, blush: 1 }, feet: u > 0.1 ? [[-46, 0, 0], [58, 0, 0]] : undefined, hands: [[-142, lerp(-250, -120, clamp(u * 3)), -18], [lerp(150, 128, sip), lerp(-300, -196, clamp(u * 3)) - toast - Math.sin(t * 5) * 5, 22]] });
    if (u > 0.36 && sh < 0.98) K.star(g, sx + 10, sy - 300, 60, 4, P.white, t * 6, 0.3, 7);
    // glass in his hand
    if (u > 0.3) { const a = back(p(t, L + 0.3, 0.2)), hx = sx + lerp(150, 128, sip) * 1.05, hy = sy + (lerp(-300, -196, clamp(u * 3)) - toast - Math.sin(t * 5) * 5) * 1.05; g.save(); g.translate(hx + 8, hy - 16); g.rotate(0.1); g.scale(a, a); K.line(g, [[0, 26], [0, -20]], 9); K.ink(g, K.shape("glass", () => [[-42, -84], [42, -84], [30, -36], [0, -18], [-30, -36]], true, 1), P.tomato, 8, 0); K.line(g, [[14, -70], [44, -124]], 9); K.line(g, [[14, -70], [44, -124]], 4, P.sun); K.oval(g, -34, -88, 16, 16, P.sun, 6, 0); g.restore(); }
    // wordmark
    if (t > T.logo) { K.title(g, "cırro", 740, 470, WZ, { align: "c", fill: P.white, exCol: P.deep, lw: 17, ex: [22, 30], fx: (i) => ({ ...slamIn(t, T.logo + 0.02 + i * 0.05, 0.12) }) }); K.caption(g, ["cirro.travel"], 740 - 236, 540, 72, { k: back(p(t, T.logo + 0.62, 0.24)), fill: P.sun, r: -0.02 }); }
    const nod = t > T.logo + 0.48 ? ring(t, T.logo + 0.48, 3, 5) * 0.24 : 0; K.cloud(g, { x: cX, y: cY + (toDot >= 1 ? -Math.abs(Math.sin((t - T.logo) * 4.2)) * 16 * p(t, T.logo + 0.9, 0.2) : Math.sin(t * 3) * 6), s: cs, t: t * 0.7, dir: toDot > 0 ? 1 : -1, sx: 1 + nod + (u > 0 && toDot === 0 ? 0.3 * Math.exp(-u * 8) * Math.cos(u * 25) : 0), sy: 1 - nod - (u > 0 && toDot === 0 ? 0.3 * Math.exp(-u * 8) * Math.cos(u * 25) : 0), face: { happy: 1, mouth: toDot > 0 ? 0.7 : 0.05 } });
    g.restore(); g.restore();
    K.caption(g, ["Day 1 of", "actually going."], 96, 84, 64, { k: back(p(t, L + 0.12, 0.22)) * (1 - in3(p(t, T.logo - 0.1, 0.14))), r: -0.018 });
  }

  function scene(g, t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.textBaseline = "alphabetic"; g.fillStyle = P.ink; g.fillRect(0, 0, W, H);
    if (t < T.fall + 0.36) { act1(g, t); const w = p(t, T.fall + 0.2, 0.16); if (w > 0) { g.save(); g.beginPath(); const y = 1100 - w * 1180; g.moveTo(-10, 1200); g.lineTo(-10, y); for (let i = 0; i <= 14; i++) g.lineTo(i * 140, y + (i % 2 ? 70 : 0)); g.lineTo(1960, 1200); g.fillStyle = P.ink; g.fill(); g.restore(); } }
    else if (t < T.catch) fall(g, t);
    else if (t < T.vibe + 0.36) { meet(g, t); if (t > T.vibe - 0.08) vibe(g, t, false); }
    else if (t < T.boom) vibe(g, t, false);
    else if (t < T.launch + 0.1) page(g, t);
    else if (t < T.roof - 0.08) launch(g, t);
    else roof(g, t);
  }

  // ---------- shutter ----------
  let off, og;
  { const g = GLYPHS["i"], low = g.c.reduce((a, b) => (Math.max(...a.map((q) => q[1])) > Math.max(...b.map((q) => q[1])) ? a : b)); GLYPHS["ı"] = { w: g.w, c: [low] }; }
  window.FILM = {
    duration: T.END,
    async load(base) { await Promise.all(Object.keys(dims).map(async (id) => { const i = new Image(); i.src = `${base}${id}.webp`; await i.decode(); const s = id === "img10" ? 1.25 : 1160 / Math.max(i.width, i.height), c = document.createElement("canvas"); c.width = i.width * s; c.height = i.height * s; const q = c.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(i, 0, 0, c.width, c.height); img[id] = c; })); },
    draw(g, t, samples) {
      t = clamp(t, 0, T.END - 1e-4); K.bf = Math.floor(t * 9) % 3;
      if (samples <= 1) return scene(g, t);
      if (!off) { off = document.createElement("canvas"); off.width = W; off.height = H; og = off.getContext("2d", { alpha: false }); og.imageSmoothingQuality = "high"; }
      g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < samples; i++) { scene(og, clamp(t + ((i / samples - 0.5) * 0.45) / 60, 0, T.END - 1e-4)); g.globalAlpha = 1 / (i + 1); g.drawImage(off, 0, 0); } g.globalAlpha = 1;
    },
    marks: { ...T, hops, app: appsI.map((_, i) => appT(i)), eats: wishes.map((_, i) => wishT(i) + WD - 0.08), says: wishes.map((_, i) => wishT(i)), way: way.map((w) => [w[0], w[3]]) },
  };
})();
