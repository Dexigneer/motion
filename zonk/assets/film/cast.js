/* The cast: a man who cannot sleep, one tired sheep, a book, a moon on a cord. */
(function () {
  const { C, TAU, clamp, mix, rnd, noise, ink, at, poly, rect, blob, curve, resample, line, text } = K;
  const cut = (pts, sub = 5) => poly(curve(pts, true, sub));

  /* ---- the sleeper's head, facing right. o: open 0..1 (eyelid), look [x,y], nose (squash), puff (moustache), clock ---- */
  function head(o = {}) {
    const ctx = K.ctx(), open = o.open ?? 0, ns = o.nose || 0, sw = o.sway || 0, look = o.look || [0, 0];
    /* face */
    ink(cut([[-40, -350], [120, -330], [206, -240], [214, -150, 1], [262, -98], [330 - ns * .5, -62], [404 - ns, 0], [404 - ns, 70], [330 - ns * .4, 104], [246, 96, 1], [258, 150], [252, 206, 1], [236, 222, 1], [270, 270], [252, 344], [150, 396], [60, 400, 1], [44, 470], [70, 700, 1], [-250, 700, 1], [-236, 430], [-318, 240], [-345, 0], [-290, -240]]), C.lilac);
    ink(blob(20, 60, 54, 46, 9, 14), C.apricot, { grain: .1 });
    ink(blob(-150, 20, 56, 70, 3, 14), C.lilac, { sh: 5 }); line(curve([[-164, -8], [-132, 10], [-156, 46]], false, 6), 9, C.plum);
    /* cap, hanging off the back of the head */
    ink(cut([[180, -300, 1], [60, -400], [-140, -420], [-330, -330], [-470, -220 + sw * .4], [-610, -50 + sw], [-650, 90 + sw, 1], [-560, 84 + sw, 1], [-470, 50 + sw * .6], [-350, 10], [-330, -120, 1]], 5), C.moss);
    ink(blob(-616, 124 + sw, 62, 60, 5, 13, .05), C.paper);
    /* cap brim, apple of the forehead */
    ink(poly([[-372, -110], [-340, -196], [-250, -276], [-60, -318], [120, -330], [214, -300], [236, -262], [216, -214], [60, -226], [-120, -196], [-262, -128], [-338, -48]]), C.paper, { sh: 6 });
    /* moustache */
    const pf = (o.puff || 0) * 26;
    ink(cut([[250, 84, 1], [312 + pf, 118], [330 + pf * 1.5, 190 - pf, 1], [262 + pf, 186], [196, 196], [120, 246 - pf * .4, 1], [130, 170], [186, 104]], 5), C.plum);
    line(curve([[206, 226], [226, 236], [250, 234]], false, 5), 9, C.plum, { wob: .1 });
    /* eye */
    const ex = 134, ey = -92, rx = 66, up = 62 * open, dn = 54 * open;
    if (open > .02) {
      const lens = cut([[ex - rx, ey + 8, 1], [ex - 40, ey - up * .82], [ex + 4, ey - up], [ex + 44, ey - up * .8], [ex + rx, ey + 4, 1], [ex + 40, ey + dn * .84], [ex, ey + dn], [ex - 42, ey + dn * .8]], 7);
      ink(lens, C.paper, { grain: .1 }); ctx.save(); ctx.clip(lens);
      const px = ex + 8 + look[0], py = ey + 2 + look[1]; ink(blob(px, py, 40, 41, 6, 22, .014), C.ink);
      if (o.clock) at(px, py, o.clockRot || 0, 1, 1, () => text("3:07", 0, 11, 27, C.apricot, { align: "c" }));
      else ink(blob(px + 12, py - 13, 8, 8, 2, 9), C.paper, { grain: 0 });
      ctx.restore();
      line(curve([[ex - rx, ey + 8], [ex - 40, ey - up * .82], [ex + 4, ey - up], [ex + 44, ey - up * .8], [ex + rx, ey + 4]], false, 9), 9, C.plum, { wob: .15 });
    } else {
      line(curve([[ex - rx, ey + 6], [ex - 20, ey + 30], [ex + 26, ey + 30], [ex + rx, ey + 4]], false, 8), 11, C.plum, { wob: .15 });
      for (const [a, b] of [[-34, 26], [2, 33], [38, 25]]) line([[ex + a, ey + b], [ex + a * 1.25 + 3, ey + b + 20]], 8, C.plum);
    }
    /* brow: worried when awake */
    line(curve([[60, -188 + open * 6], [120, -186 - open * 18], [186, -168 - open * 12]], false, 8), 22, C.plum, { wob: .25 });
  }

  /* ---- striped pyjamas ---- */
  function limb(pts, w, seed) {
    const L = resample(curve(pts, false, 12), 44); line(L, w, C.moss, { wob: .05, seed });
    for (let i = 4; i < 41; i += 6) { const a = L[i - 1], b = L[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * w * .49, ny = (b[0] - a[0]) / d * w * .49, p = L[i]; const cx = K.ctx(); cx.strokeStyle = C.paper; cx.lineCap = "butt"; cx.lineWidth = 10 + rnd(i, seed) * 2; cx.beginPath(); cx.moveTo(p[0] - nx, p[1] - ny); cx.lineTo(p[0] + nx, p[1] + ny); cx.stroke(); }
    return L;
  }
  /* hip at 0,0. pose: angles in radians, 0 = right, positive = down. th/sh thigh+shin, ua/la upper+lower arm; [far, near] */
  function sleeper(q, h = {}) {
    const go = (p, a, l) => [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], hip = [0, 0], neck = go(hip, q.back, 236), bend = q.bend || 0;
    const mid = [neck[0] / 2 - Math.sin(q.back) * -bend, neck[1] / 2 + Math.cos(q.back) * -bend], sh = go(neck, q.back + Math.PI, 46);
    const leg = i => { const k = go(hip, q.th[i], 168), f = go(k, q.sh[i], 166); ink(blob(...go(f, q.sh[i], 26), 1, 1, 1), C.lilac); at(f[0], f[1], q.sh[i], 1, 1, () => ink(cut([[-16, -34], [30, -40], [56, -66], [84, -60], [78, 0], [60, 34], [-10, 36]].map(p => [p[0], p[1] * (q.foot || 1)]), 4), C.lilac)); limb([hip, k, f], 88, 3 + i); };
    const arm = i => { const e = go(sh, q.ua[i], 118), w = go(e, q.la[i], 112), hd = go(w, q.la[i], 30); ink(blob(hd[0], hd[1], 38, 34, 4 + i, 13, .05), C.lilac); limb([sh, e, w], 66, 7 + i); };
    arm(0); leg(0);
    at(neck[0], neck[1], q.head, .40, .40, () => { K.ctx().translate(95, -500); head(h); });
    const T = resample(curve([go(hip, q.back + Math.PI, 20), mid, go(neck, q.back + Math.PI, 26)], false, 12), 44); limb([T[0], T[22], T[43]], 158, 1);
    leg(1); arm(1);
  }

  /* ---- sheep. faces right; body centre 0,0 ---- */
  function wool(rx, ry, n, seed, br = 0) {
    const o = []; for (let i = 0; i < n * 5; i++) { const a = i / (n * 5) * TAU, k = 1 + .15 * Math.abs(Math.sin(a * n / 2)) ** .7 + .03 * rnd(Math.floor(i / 5), seed) + br; o.push([Math.cos(a) * rx * k * .93, Math.sin(a) * ry * k * .93]); }
    return poly(o);
  }
  const legs = (xs, y, a, len) => xs.forEach((x, i) => { const A = Math.PI / 2 + a[i]; line([[x, y], [x + Math.cos(A) * len * .55, y + Math.sin(A) * len * .55], [x + Math.cos(A) * len, y + Math.sin(A) * len]], 25, C.ink, { wob: .12, seed: i }); });
  /* o: front (looks at us), lid 0..1, run (leg swing), glasses 0..1, mouth 0..1, tilt, br (breath), sit */
  function sheep(o = {}) {
    const lid = o.lid ?? .3, br = o.br || 0, eye = (x, y, r) => { ink(blob(x, y, r, r, 3, 14), C.paper, { grain: 0 }); ink(blob(x + (o.lx || 0), y + (o.ly ?? 4), r * .5, r * .54, 6, 11), C.ink, { grain: 0 });
      if (lid > .02) { const c = K.ctx(), p = blob(x, y, r + 2, r + 2, 3, 14); c.save(); c.clip(p); ink(rect(x - r - 6, y - r - 6, 2 * r + 12, (2 * r + 8) * lid + 4, 2, 1), C.plum, { grain: 0 }); c.restore(); } };
    if (o.sit) { legs([-64, 64], 52, [.5, -.5], 78); } else { const r = o.run || 0; legs([-74, -44, 54, 84], 50, [r * 1.1, r * .8, -r * .9, -r * 1.15], 92); }
    if (!o.sit) ink(blob(-140, -18, 30, 25, 8, 11, .06), C.paper);
    ink(wool(136, 98, 11, 2, br), C.paper, { sh: 9 });
    const m = o.mouth || 0;
    if (o.front) at(0, -44 + (o.hy || 0), o.tilt || 0, 1, 1, () => {
      for (const s of [-1, 1]) at(s * 50, -20, s * (.28 + (o.ear || 0)), s, 1, () => ink(cut([[0, -12], [58, -20], [92, 2, 1], [56, 26], [4, 18]], 4), C.ink));
      ink(cut([[-52, -46], [0, -62], [52, -46], [56, 14], [40, 74 + m * 10], [0, 96 + m * 18], [-40, 74 + m * 10], [-56, 14]], 4), C.ink, { sh: 6 });
      at(0, -60, 0, 1, 1, () => ink(wool(62, 34, 7, 6), C.paper));
      eye(-25, 10, 19); eye(25, 10, 19);
      if (m > .03) ink(blob(0, 78 + m * 6, 13, 13 * m, 2, 12), C.apricot, { grain: 0 }); else line([[-9, 76], [0, 80], [10, 76]], 5, C.lilac);
      const g = o.glasses || 0; if (g > 0) at(0, 16 - (1 - g) * 120, (1 - g) * .8, 1, 1, () => { for (const s of [-1, 1]) line(curve(Array.from({ length: 12 }, (_, i) => [s * 29 + Math.cos(i / 11 * TAU) * 27, Math.sin(i / 11 * TAU) * 25]), false, 3), 7, C.apricot, { wob: .12 }); line([[-4, -3], [4, -3]], 7, C.apricot); });
    }); else at(118, -44, o.tilt || 0, 1, 1, () => {
      ink(cut([[-46, -36], [2, -54], [50, -22], [86, 26], [80, 56], [40, 62], [-22, 40], [-50, 8]], 4), C.ink, { sh: 6 });
      ink(cut([[-22, -10], [-70, 6], [-86, 34, 1], [-48, 34], [-12, 14]], 4), C.ink, { sh: 5 }); at(-6, -44, -.2, 1, 1, () => ink(wool(44, 28, 6, 6), C.paper)); eye(22, -4, 18);
    });
  }

  /* the moon is a lamp: full disc when on, a rind when off */
  function moon(r, on, cord = 0, pull = 0) {
    if (cord) { line([[r * .32, r * .7], [r * .32 + 2, r + cord * .5], [r * .32, r + cord + pull]], 7, on ? C.ink : C.paper, { wob: .1 }); ink(blob(r * .32, r + cord + pull + 16, 17, 21, 4, 12), on ? C.plum : C.apricot); }
    if (on) { ink(blob(0, 0, r, r, 11, 34, .012), C.paper, { sh: 10 }); for (const [x, y, q] of [[-.4, -.3, .2], [.25, .2, .13], [-.15, .45, .09], [.42, -.42, .08]]) ink(blob(x * r, y * r, q * r, q * r * .9, x * 9, 14, .05), C.sand, { grain: .1 }); }
    else { const p = curve([[r * .2, -r, 1], [-r * .75, -r * .68], [-r, 0], [-r * .75, r * .68], [r * .2, r, 1], [-r * .3, r * .5], [-r * .48, 0], [-r * .3, -r * .5]], true, 7); ink(poly(p), C.paper); }
  }
  Object.assign(K, { cut, head, sleeper, sheep, wool, moon });
})();
