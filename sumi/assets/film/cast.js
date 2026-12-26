/* The cast: people, pictures, hand, scissors, and the mark. Drawn in local units, facing right. */
(function () {
  const { C, TAU, clamp, mix, rnd, ink, at, poly, rect, blob, blobPts, curve, resample, line, text } = K;
  const cut = (pts, sub = 5) => poly(curve(pts, true, sub));

  const PEOPLE = {
    leo: { skin: C.tomato, hair: C.ink, top: C.sky, nose: 0, style: "quiff" },
    ava: { skin: C.pink, hair: C.ink, top: C.tomato, nose: 1, style: "bob" },
    mia: { skin: C.green, hair: C.pink, top: C.paper, nose: 2, style: "bun" },
  };
  /* m: mouth open 0..1, b: blink 0..1, smile 0..1 */
  function person(id, m = 0, b = 0, smile = 0) {
    const q = PEOPLE[id], N = q.nose;
    const J = (x, y) => [x - 30 * m, y + 78 * m]; /* jaw */
    if (q.style === "bun") ink(blob(-250, -395, 128, 120, 5, 17), q.hair);
    if (q.style === "bob") ink(cut([[-40, -470], [150, -440], [215, -330], [120, -250], [-20, -120], [-60, 170, 1], [-370, 215, 1], [-395, -40], [-330, -330]]), q.hair);
    /* shoulders */
    ink(cut([[-190, 395], [60, 400], [250, 500], [430, 620], [520, 900, 1], [-700, 900, 1], [-620, 640], [-420, 480]], 4), q.top);
    if (q.style === "quiff") ink(poly([[-140, 395], [75, 400], [150, 520], [20, 640], [-120, 520]]), C.paper);
    const nose = N === 0 ? [[226, -150], [372, 4, 1], [344, 42, 1], [250, 50, 1]] : N === 1 ? [[212, -140], [268, -50], [330, -34, 1], [322, 6], [244, 34, 1]] : [[222, -150], [300, -80], [352, -10], [318, 48], [244, 44, 1]];
    const lip = 26 * smile;
    ink(cut([
      [-60, -430], [110, -410], [212, -300], [236, -205, 1], ...nose,
      [282, 84], [286, 112], [206 - lip * 1.6, 124 - lip, 1],
      J(272, 136), J(268, 172), J(226, 192, 1), J(262, 246), J(236, 316), [140 - 14 * m, 346 + 62 * m], [74, 352 + 30 * m, 1],
      [66, 420], [92, 520, 1], [-40, 560], [-196, 500, 1], [-206, 300], [-300, 120], [-340, -80], [-290, -300],
    ]), q.skin);
    /* mouth interior reads as a cut through the paper; smile is one knife mark */
    if (smile > .02) line(curve([[214 - 40 * smile, 122 - 34 * smile], [226, 124], [252, 122]], false, 6), 11, C.ink, { wob: .15 });
    /* hair */
    if (q.style === "quiff") {
      ink(cut([[236, -300, 1], [330, -388], [288, -520], [120, -500], [-80, -560], [-280, -470], [-392, -270], [-370, -30], [-300, 110, 1], [-232, 60, 1], [-196, -60, 1], [-128, -78, 1], [-84, -240, 1], [70, -316]]), q.hair);
      ink(blob(-150, 0, 52, 66, 3, 14), q.skin); line(curve([[-160, -26], [-128, -4], [-150, 26]], false, 6), 9, C.ink);
    } else if (q.style === "bob") {
      ink(cut([[196, -330, 1], [130, -470], [-60, -520], [-280, -450], [-400, -230], [-420, 40], [-392, 240, 1], [-86, 212, 1], [-66, 20], [-20, -150], [226, -236, 1]]), q.hair);
      ink(blob(-46, 128, 30, 30, 8, 11), C.butter);
    } else {
      ink(cut([[226, -260, 1], [170, -420], [-10, -500], [-220, -470], [-350, -320], [-388, -100], [-330, 60, 1], [-236, -40, 1], [-180, -170], [-40, -250]]), q.hair);
      ink(blob(-140, 6, 50, 64, 13, 14), q.skin); line(curve([[-150, -20], [-118, 2], [-140, 32]], false, 6), 9, C.ink);
      ink(blob(-136, 104, 24, 24, 4, 10), C.butter);
    }
    /* eye */
    at(134, -122, 0, 1, Math.max(.1, 1 - b), () => {
      ink(cut([[-52, 6, 1], [-10, -34], [50, -10, 1], [4, 30]], 6), C.paper, { grain: 0 });
      ink(blob(14, -4, 21, 24, 6, 12), C.ink, { grain: 0 });
    });
    if (q.style !== "bob") line(curve([[72, -214], [130, -240], [196, -214]], false, 8), 20, q.hair === C.ink ? C.ink : q.hair, { wob: .25 });
    if (q.style === "bob") ink(blob(76, 36, 50, 44, 9, 14), C.tomato, { grain: .2 });
  }
  /* round portrait for the plan */
  function portrait(id, r, b = 0) {
    const bg = { leo: C.butter, ava: C.sky, mia: C.butter }[id], ctx = K.ctx();
    const p = blob(0, 0, r, r, id.length + id.charCodeAt(0), 20, .025); ink(p, bg);
    ctx.save(); ctx.clip(p); at(-r * .08, r * .16, 0, r / 560, r / 560, () => person(id, 0, b)); ctx.restore();
  }

  /* four source pictures, 300 x 360. A file in assets/photos/N.jpg replaces the drawing. */
  const photos = {};
  const PIC = [
    () => { ink(rect(0, 0, 300, 360, 1, 0), C.tomato); at(92, 250, 0, .34, .34, () => person("mia", .7)); at(262, 292, 0, -.27, .27, () => person("ava", 0)); },
    () => { ink(rect(0, 0, 300, 360, 1, 0), C.green);
      ink(poly([[36, 60], [220, 52], [226, 150], [104, 156], [70, 196], [72, 156], [40, 154]]), C.pink); ink(poly([[92, 206], [266, 200], [270, 296], [234, 298], [238, 334], [196, 300], [88, 302]]), C.butter);
      line([[66, 90], [190, 86]], 11, C.ink); line([[66, 120], [150, 117]], 11, C.ink); line([[122, 236], [236, 232]], 11, C.ink); line([[122, 266], [196, 264]], 11, C.ink); },
    () => { ink(rect(0, 0, 300, 360, 1, 0), C.butter); ink(poly([[62, 44], [196, 40], [244, 92], [240, 322], [58, 318]]), C.paper); ink(poly([[196, 40], [244, 92], [194, 94]]), C.sky);
      [130, 166, 202, 238, 274].forEach((y, i) => line([[88, y], [[204, 212, 176, 208, 150][i], y - 2]], 10, i === 2 ? C.tomato : C.ink)); },
    () => { ink(rect(0, 0, 300, 360, 1, 0), C.pink); [30, 74, 130, 92, 168, 210, 120, 176, 84, 50].forEach((h, i) => ink(rect(34 + i * 24, 180 - h / 2, 14, h, i + 3, 2), i % 3 === 1 ? C.tomato : C.ink)); },
  ];
  function picture(i, w, h, seed = i) {
    const ctx = K.ctx(), p = rect(-w / 2, -h / 2, w, h, seed + 20, Math.min(4, w / 60));
    ink(p, C.paper, { sh: Math.max(3, w / 34) }); const m = Math.max(5, w * .045); ctx.save(); ctx.clip(rect(-w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m, seed + 60, Math.min(3, w / 90)));
    if (photos[i]) { const im = photos[i], s = Math.max(w / im.width, h / im.height); ctx.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); }
    else { const s = Math.max(w / 300, h / 360); ctx.scale(s, s); ctx.translate(-150, -180); PIC[i](); }
    ctx.restore();
  }

  /* pointing hand, fingertip at 0,0, pointing up */
  function hand(skin = C.pink, sleeve = C.ink) {
    ink(poly([[-96, 392], [150, 384], [214, 1500], [-190, 1500]]), sleeve, { sh: 9 });
    ink(poly([[-104, 372], [160, 362], [166, 432], [-100, 444]]), C.paper);
    ink(cut([[-34, 18], [-4, -2], [30, 16], [40, 130], [44, 190, 1], [84, 176], [116, 206, 1], [150, 206], [172, 240, 1], [196, 262], [192, 330], [150, 400, 1], [-92, 408, 1], [-128, 320], [-166, 236], [-158, 196], [-124, 200], [-70, 262, 1], [-46, 190], [-42, 120]], 5), skin, { sh: 9 });
    line(curve([[44, 190], [50, 236], [44, 268]], false, 6), 7, C.ink); line(curve([[116, 208], [122, 244], [116, 272]], false, 6), 7, C.ink);
    ink(cut([[-18, 22], [-2, 10], [16, 20], [18, 52], [-16, 54]], 4), C.paper);
  }
  /* scissors, pivot at 0,0, cutting to the right */
  function scissors(open, handle = C.tomato) {
    for (const s of [1, -1]) at(0, 0, open * s, 1, s, () => {
      ink(poly([[-60, 26], [-20, -20], [330, -10], [352, 2], [20, 26]]), s > 0 ? C.ink : C.ink, { sh: 8 });
      const ring = new Path2D(); ring.addPath(cut([[-40, 6], [-96, 34], [-150, 24], [-250, 20], [-310, 80], [-270, 146], [-170, 146], [-110, 84], [-30, 34]], 5));
      ring.addPath(blob(-212, 84, 56, 36, 5, 16)); ink(ring, handle, { rule: "evenodd", sh: 8 });
    });
    ink(blob(0, 0, 13, 13, 2, 10), C.paper);
  }
  /* THE MARK: talk loops round once, then becomes a tick */
  const MARK = resample(curve([[-300, 96], [-190, 104], [-66, 40], [-26, -72], [-96, -168], [-206, -140], [-216, -20], [-118, 74], [6, 176, 1], [112, 0], [290, -214]], false, 18), 260);
  /* the question the meeting left behind */
  const ASK = resample(curve([[-196, -150], [-168, -300], [0, -372], [176, -296], [196, -140], [96, -22], [6, 62], [0, 188]], false, 18), 260);
  Object.assign(K, { cut, PEOPLE, person, portrait, picture, photos, hand, scissors, MARK, ASK });
})();
