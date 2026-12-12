/* Round 10: Systems drawn as an MEP model, the way a coordinated BIM model shows them.
   Architecture goes grey and see-through; what shows is the plant: supply air ducts in blue with VAV boxes and slot diffusers,
   exhaust in orange, chilled water in deep and light blue, condenser water in orange, sprinkler mains in red, the AHU in each
   floor's plant room, chillers and pumps in B3, plate heat exchangers on L27 breaking the pressure, cooling towers on the roof.
   One scene description feeds the tower (coarse), the lifted-out floor (fine) and the riser diagram. */
const MEPC = { sa: '#3C78DC', saT: '#8DB4F0', vav: '#2A5FB8', diff: '#BFD4F6', ex: '#E39A62', chs: '#1C46A6', chr: '#7AA6EC', cw: '#E0834A', sp: '#D8453B', eq: '#8FD2D4', eqD: '#4E9EA2', pump: '#6CBF6A' };
/* a floor's MEP, as boxes [x0,y0,z0,x1,y1,z1,colour] and pipes [[x,y,z]...,colour,width], in floor-relative height (0 = slab) */
function mepOf(n, lod) {
  const B = [], Pp = [], box = (x0, y0, z0, x1, y1, z1, c) => B.push([Math.min(x0, x1), Math.min(y0, y1), z0, Math.max(x0, x1), Math.max(y0, y1), z1, c]), pipe = (pts, c, w) => Pp.push([pts, c, w || 1]);
  const l = zl(n); if (!l) return { B, Pp }; const H = l.z1 - l.z0, zc = H - .95, zd = zc - .45, office = n >= 4 && n <= 44 && n !== 27 && !(n >= 1 && n <= 3), podium = n >= 4 && n <= 8;
  if (n < 0) { if (n === -3) { [[2, -22], [10, -22], [18, -22]].forEach(([x, y]) => box(x, y, 0, x + 6, y + 3, 2.6, MEPC.eq)); [[25, -22], [25, -18], [25, -14]].forEach(([x, y]) => box(x, y, 0, x + 1.6, y + 1.6, 1.4, MEPC.pump));
      pipe([[5, -19, 2.4], [5, -12, 2.4], [1, -12, 2.4], [1, 4, 2.4]], MEPC.chs, 2.2); pipe([[13, -19, 2], [13, -10, 2], [2.6, -10, 2], [2.6, 4, 2]], MEPC.chr, 2.2); pipe([[21, -19, 2.8], [21, -8, 2.8], [6.5, -8, 2.8], [6.5, 6, 2.8]], MEPC.cw, 2.2); }
    return { B, Pp }; }
  if (n === 27) { [[-28, -10], [-22, -10]].forEach(([x, y]) => box(x, y, 0, x + 4.5, y + 2.2, 2.4, MEPC.eq)); [[-16, -6], [-16, -2], [-16, 2]].forEach(([x, y]) => box(x, y, 0, x + 1.4, y + 1.4, 1.2, MEPC.pump)); box(15, -9, 0, 26, -3, 3, MEPC.eq);
    pipe([[1, 4, 1.8], [1, -1, 1.8], [-24, -1, 1.8], [-24, -7.8, 1.8]], MEPC.chs, 1.8); pipe([[2.6, 4, 1.4], [2.6, 1, 1.4], [-20, 1, 1.4], [-20, -7.8, 1.4]], MEPC.chr, 1.8); return { B, Pp }; }
  if (n === 45 || n === 46) return { B, Pp };
  // AHU in the core plant room, chilled water from the risers
  const ahu = n <= 3 ? [-6, 2.6, -1.4, 8.4] : [-5.6, 2.8, -1.4, 8.2]; box(ahu[0], ahu[1], 0, ahu[2], ahu[3], 2.3, MEPC.eq);
  pipe([[1, 4, zc + .2], [-1.4, 4, zc + .2], [-1.4, 4, 1.2]], MEPC.chs, 1.2); pipe([[2.6, 4.8, zc + .5], [-1.4, 4.8, zc + .5], [-1.4, 4.8, .8]], MEPC.chr, 1.2);
  // supply air: out of the plant room, a main ring round the core, branches to VAV boxes, slot diffusers along the glass
  const E = podium ? [-31.6, n >= 7 ? -19 : -25, 31.6, 15] : n >= 43 ? [-25, -11.5, 25, 11.5] : [-25, -15, 25, 15], ry0 = E[1] + 5.5, ry1 = E[3] - 3.2, rx0 = E[0] + 5.5, rx1 = E[2] - 5.5, dw = .55;
  if (office || n <= 3) {
    box(-4.2, -5.4, zd, -2.8, 2.8, zc, MEPC.sa); // drop out of the AHU to the south
    box(rx0, ry0 - dw, zd, rx1, ry0 + dw, zc, MEPC.sa); box(rx0, ry1 - dw, zd, rx1, ry1 + dw, zc, MEPC.sa); box(rx0 - dw, ry0, zd, rx0 + dw, ry1, zc, MEPC.sa); box(rx1 - dw, ry0, zd, rx1 + dw, ry1, zc, MEPC.sa);
    box(-4.2, ry0 - dw, zd, -2.8, -5.4, zc, MEPC.sa);
    const step = lod ? 4.2 : 8.4;
    for (let x = rx0 + 2.5; x < rx1 - 1; x += step) { [[ry0, E[1] + 1.4, -1], [ry1, E[3] - 1.4, 1]].forEach(([y0, y1, sg]) => { box(x - .18, Math.min(y0, y1), zd + .12, x + .18, Math.max(y0, y1), zc - .08, MEPC.saT);
      if (lod) { box(x - .45, (y0 + y1) / 2 - .35, zd + .02, x + .45, (y0 + y1) / 2 + .35, zc, MEPC.vav); box(x - 1.8, y1 - .1, zd - .1, x + 1.8, y1 + .1, zd, MEPC.diff); } }); }
    for (let y = ry0 + 2.5; y < ry1 - 1; y += step) { [[rx0, E[0] + 1.4], [rx1, E[2] - 1.4]].forEach(([x0, x1]) => { box(Math.min(x0, x1), y - .18, zd + .12, Math.max(x0, x1), y + .18, zc - .08, MEPC.saT);
      if (lod) { box((x0 + x1) / 2 - .35, y - .45, zd + .02, (x0 + x1) / 2 + .35, y + .45, zc, MEPC.vav); box(x1 - .1, y - 1.8, zd - .1, x1 + .1, y + 1.8, zd, MEPC.diff); } }); }
    if (lod) for (let x = -10; x <= 10; x += 5) box(x - .3, ry0 + 1.2, zd - .1, x + .3, ry0 + 1.8, zd, MEPC.diff);
    // exhaust from the toilets to the riser
    box(-12.5, 5.2, zc - .3, -2.2, 5.9, zc + .1, MEPC.ex); box(8.6, 5.2, zc - .3, 12.5, 5.9, zc + .1, MEPC.ex); box(-2.2, 5.2, zc - .3, 8.6, 5.9, zc + .1, MEPC.ex);
    if (lod) { for (let x = -10; x <= 10; x += 5) box(x - .3, -9.6, zd - .1, x + .3, -9, zd, MEPC.diff);
      [[-12.5, 3], [8.6, 3], [4.2, 3]].forEach(([x, y]) => { pipe([[x + 1, y, H - .7], [x + 1, 1.2, H - .7], [1.8, 1.2, H - .7], [1.8, 3.6, H - .7]], '#4FA3A6', .7); pipe([[x + 2, y + 1, .2], [x + 2, 7.6, .2], [-2.6, 7.6, .2]], '#6B6B6B', .9); });
      box(-24, 10.2, zc + .05, 24, 10.7, zc + .2, '#C9C3A6'); }
    // sprinkler mains
    if (lod) { for (let x = E[0] + 3; x < E[2] - 1; x += 3) { if (x > -14 && x < 14) { pipe([[x, E[1] + 1, H - .45], [x, -5.5, H - .45]], '#DDDDDA', .22); pipe([[x, 9.5, H - .45], [x, E[3] - 1, H - .45]], '#DDDDDA', .22); } else pipe([[x, E[1] + 1, H - .45], [x, E[3] - 1, H - .45]], '#DDDDDA', .22); }
      [-12, -6, 0, 6, 12].forEach(y => { if (y > E[1] + 1 && y < E[3] - 1) { const xs = y > -6 && y < 9 ? [[E[0] + 1, -13.5], [13.5, E[2] - 1]] : [[E[0] + 1, E[2] - 1]]; xs.forEach(([a, b]) => pipe([[a, y, H - .35], [b, y, H - .35]], MEPC.sp, .6)); } }); pipe([[-13.5, -12, H - .35], [-13.5, 12, H - .35]], MEPC.sp, .9); }
  }
  return { B, Pp };
}
/* risers through the whole building, in absolute height */
function mepRisers() { const zb = zl(-3).z0 + 2, zt = zl(45).z1, zm = zl(27).z0 + 1.5;
  return [[[1, 4, zb], [1, 4, zm]], [[2.6, 4.8, zb], [2.6, 4.8, zm]], [[1, 4, zm + 1], [1, 4, zt - 2]], [[2.6, 4.8, zm + 1], [2.6, 4.8, zt - 2]], [[6.5, 6, zb], [6.5, 6, zt + 2]], [[7.6, 6, zb], [7.6, 6, zt + 2]], [[-2, 5.6, zl(1).z0], [-2, 5.6, zt + 3]]]
    .map((p, i) => [p, [MEPC.chs, MEPC.chr, MEPC.chs, MEPC.chr, MEPC.cw, MEPC.cw, MEPC.ex][i], [2.4, 2.4, 2, 2, 2.4, 2.4, 2.6][i]]); }
/* draw boxes and pipes through a projection, into a sink that is either a canvas or svg */
function mepDraw(J, items, sink, opt) {
  opt = opt || {}; const P = J.P, FC = [['S', 0, -1], ['E', 1, 0], ['N', 0, 1], ['W', -1, 0]].filter(f => J.vis(f[1], f[2])), a = opt.alpha == null ? 1 : opt.alpha;
  const els = []; items.B.forEach(b => els.push({ k: J.near((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[5]), b })); items.Pp.forEach(p => els.push({ k: J.near(p[0][0][0], p[0][0][1], p[0][0][2]) + .5, p }));
  els.sort((u, v) => u.k - v.k).forEach(e => { if (e.b) { const [x0, y0, z0, x1, y1, z1, c] = e.b, cc = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      FC.forEach(([f]) => { const i = { S: 0, E: 1, N: 2, W: 3 }[f], A = cc[i], Bq = cc[(i + 1) % 4]; sink.poly([P(A[0], A[1], z0), P(Bq[0], Bq[1], z0), P(Bq[0], Bq[1], z1), P(A[0], A[1], z1)], shadeHex(c, f === 'S' || f === 'N' ? .86 : .72), a); });
      sink.poly(cc.map(q => P(q[0], q[1], z1)), shadeHex(c, 1.12), a, opt.edge); }
    else { const [pts, c, w] = e.p; sink.path(pts.map(q => P(q[0], q[1], q[2])), c, w * (opt.pw || 1), a); } });
}
const canvasSink = ctx => ({ poly(pts, fill, a, edge) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.globalAlpha = a; ctx.fillStyle = fill; ctx.fill(); if (edge) { ctx.strokeStyle = 'rgba(17,17,17,.35)'; ctx.lineWidth = .3; ctx.stroke(); } ctx.globalAlpha = 1; },
  path(pts, c, w, a) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.globalAlpha = 1; } });
const svgSink = () => { let o = ''; const pt = p => p[0].toFixed(1) + ',' + p[1].toFixed(1); return { poly(pts, fill, a, edge) { o += `<path d="M${pts.map(pt).join('L')}z" fill="${fill}" ${a < 1 ? `fill-opacity="${a}"` : ''} stroke="${edge ? 'rgba(17,17,17,.3)' : 'none'}" stroke-width=".3"/>`; },
  path(pts, c, w, a) { o += `<path d="M${pts.map(pt).join('L')}" fill="none" stroke="${c}" stroke-width="${w.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" ${a < 1 ? `opacity="${a}"` : ''}/>`; }, out: () => o }; };
/* in the tower: every floor's ducts and pipes, coarse; the plant; the risers */
function paintMEPTower(ctx, o, J) { const sink = canvasSink(ctx), s = o.s, top = o.top == null ? 46 : o.top, U = o.pass || {};
  /* the floors' duct rings stay pale so the risers, the plant and the selected floor carry the drawing */
  const all = { B: [], Pp: [] }, dim = { B: [], Pp: [] }, selN = o.sel ? o.sel.n : null, duct = c => c === MEPC.sa || c === MEPC.saT || c === MEPC.ex;
  ZLV.forEach(l => { if (l.n > top || (U.sys != null && l.n > U.sys) || (o.base && l.n < 1)) return; const m = mepOf(l.n, false); m.B.forEach(b => (duct(b[6]) && l.n !== selN ? dim : all).B.push([b[0], b[1], b[2] + l.z0, b[3], b[4], b[5] + l.z0, b[6]])); m.Pp.forEach(p => all.Pp.push([p[0].map(q => [q[0], q[1], q[2] + l.z0]), p[1], p[2]])); });
  if (!o.base && (U.sys == null || U.sys >= 46)) mepRisers().forEach(r => all.Pp.push([r[0], r[1], r[2]]));
  mepDraw(J, dim, sink, { alpha: .34, pw: Math.max(.45, s * .32) }); mepDraw(J, all, sink, { alpha: 1, pw: Math.max(.6, s * .42) }); }
/* the lifted-out floor in Systems: its MEP at full detail, over a grey floor plate */
function plateMEP(ox, oy, s, az, n, big) {
  const J = m3proj(big ? { ox, oy, s, az, ky: .6, kz: .8 } : { ox, oy, s, az }), P = J.P, sink = svgSink(), pt = q => q[0].toFixed(1) + ',' + q[1].toFixed(1), l = zl(n), H = l.z1 - l.z0;
  let o = ''; const E = partsOf(n).filter(p => !p[4]);
  E.forEach(p => { o += `<path d="M${[[p[0], p[1]], [p[2], p[1]], [p[2], p[3]], [p[0], p[3]]].map(q => pt(P(q[0], q[1], 0))).join('L')}z" fill="#ECECEA" stroke="#9C9C99" stroke-width=".5"/>`; });
  o += `<path d="M${[[-13, -5], [13, -5], [13, 9], [-13, 9]].map(q => pt(P(q[0], q[1], 0))).join('L')}z" fill="#DCDCD9" stroke="#8C8C8A" stroke-width=".5"/>`;
  zonesOf(n).filter(q => !['office'].includes(q[4])).forEach(q => { o += `<path d="M${[[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]].map(c => pt(P(c[0], c[1], 0))).join('L')}z" fill="none" stroke="#B9B9B6" stroke-width=".4"/>`; });
  const cols = []; for (let x = -25; x <= 25.01; x += 50 / 6) cols.push([x, -15], [x, 15]); [-5, 5].forEach(y => cols.push([-25, y], [25, y]));
  cols.forEach(c => { const a = P(c[0], c[1], 0), b = P(c[0], c[1], H); o += `<path d="M${pt(a)}L${pt(b)}" stroke="#C9C9C6" stroke-width="${(s * .5).toFixed(1)}"/>`; });
  if (big) { const arch = { B: [], Pp: [] }, wall = (x0, y0, x1, y1) => arch.B.push([x0, y0, 0, x1, y1, H, '#BDBDBA']);
    wall(-13, -5, 13, -4.7); wall(-13, 8.7, 13, 9); wall(-13, -5, -12.7, 9); wall(12.7, -5, 13, 9); wall(-6.15, 2, -5.85, 9); wall(-1.15, 2, -.85, 9); wall(-13, 1.85, -3, 2.15); wall(3, 1.85, 13, 2.15);
    mepDraw(J, arch, sink, { alpha: .28 });
    const fx = { B: [], Pp: [] }, E2 = n >= 43 ? [-25, -11.5, 25, 11.5] : [-25, -15, 25, 15];
    for (let x = E2[0] + 2.4; x < E2[2] - 1; x += 2.4) for (let y = E2[1] + 1.6; y < E2[3] - 1; y += 2.4) { if (x > -13.5 && x < 13.5 && y > -5.5 && y < 9.5) continue; fx.B.push([x - .3, y - .6, H - 1.42, x + .3, y + .6, H - 1.4, '#F4F1D9']); }
    mepDraw(J, fx, sink, { alpha: .9 }); }
  mepDraw(J, mepOf(n, true), sink, { pw: Math.max(.6, s * .35), edge: true });
  if (big) { [-13.5, -10.5, -7.5, -4.5, -1.5, 1.5, 4.5, 7.5, 10.5, 13.5].forEach(y => { for (let x = -23; x <= 23; x += 3) { if (x > -13.5 && x < 13.5 && y > -5.5 && y < 9.5) continue; const q = P(x, y, H - .5); sink.path([q, [q[0], q[1] + s * .22]], MEPC.sp, Math.max(1, s * .14), 1); } }); }
  o += sink.out();
  [[1, 4, MEPC.chs], [2.6, 4.8, MEPC.chr], [-2, 5.6, MEPC.ex], [6.5, 6, MEPC.cw]].forEach(([x, y, c]) => { const a = P(x, y, -2.5), b = P(x, y, H + 2.5); o += `<path d="M${pt(a)}L${pt(b)}" stroke="${c}" stroke-width="${(s * .55).toFixed(1)}" stroke-linecap="round"/>`; });
  if (!big) return o;
  const Ey = n >= 43 ? 11.5 : 15, pts2 = [[-3.5, 5.5, 2.3, 'AHU-' + String(n).padStart(2, '0'), 'L'], [-19.5, -9.5, H - .95, 'supply air main', 'L'], [-13.5, -6, H - .35, 'sprinkler main', 'L'], [-17, -12.3, H - 1.4, 'VAV box', 'L'],
    [8.4, Ey - 1.4, H - 1.4, 'slot diffuser', 'R'], [1, 4, H + 2, 'chilled water risers', 'R'], [10.5, 5.55, H - .1, 'toilet exhaust', 'R'], [-9, 8.8, H * .5, 'core wall', 'R']];
  const cxp = P(0, 0, 0)[0], all = pts2.map(q => ({ a: P(q[0], q[1], q[2]), t: q[3], side: q[4] })), top0 = Math.min.apply(null, all.map(q => q.a[1])) - 26;
  ['L', 'R'].forEach(sd => { const set = all.filter(q => q.side === sd).sort((u, v) => u.a[1] - v.a[1]); const xe = sd === 'L' ? Math.min.apply(null, E.flatMap(p => [P(p[0], p[1], 0)[0], P(p[0], p[3], 0)[0]])) - 8 : Math.max.apply(null, E.flatMap(p => [P(p[2], p[1], 0)[0], P(p[2], p[3], 0)[0]])) + 8;
    let prev = top0 - 26; set.forEach((q, i) => { const yy = Math.max(prev + 24, q.a[1] - 18); prev = yy; o += `<path d="M${pt(q.a)}L${(sd === 'L' ? xe + 6 : xe - 6).toFixed(1)},${yy.toFixed(1)}H${xe.toFixed(1)}" stroke="#6B6B6B" stroke-width=".5" fill="none"/><circle cx="${q.a[0].toFixed(1)}" cy="${q.a[1].toFixed(1)}" r="1.5" fill="#111"/><text x="${(sd === 'L' ? xe - 3 : xe + 3).toFixed(1)}" y="${(yy + 3.5).toFixed(1)}" font-size="11" fill="#111" text-anchor="${sd === 'L' ? 'end' : 'start'}">${q.t}</text>`; }); });
  return o;
}
/* the riser diagram: every level, the water going up and the air leaving each floor */
function riserSvg() {
  const I = 'Instrument Sans,sans-serif', M = 'Instrument Sans,sans-serif', T = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.s || 10}" font-weight="${o.w || 400}" fill="${o.c || '#3D3D3D'}" text-anchor="${o.a || 'start'}" font-family="${o.f || I}">${t}</text>`; };
  const lv = [-3, -2, -1].concat(Array.from({ length: 45 }, (_, i) => i + 1), [46]), H0 = 74, dy = 10.6, Y = n => H0 + (46 - (n < 0 ? n + 3 - 3 : n)) * dy + (n < 0 ? (-n) * dy - dy : 0);
  const y = n => { const i = lv.indexOf(n); return H0 + (lv.length - 1 - i) * dy; };
  const xL = 62, xCHS = 236, xCHR = 252, xCW1 = 468, xCW2 = 484, xEX = 610, xAHU = 296, W = 904;
  let o = T(0, 16, 'Chilled water, condenser water and air, every level', { s: 12, w: 600, c: '#111' }) + T(0, 31, 'riser diagram, as the mechanical drawings draw it; not to scale', { s: 10.5, c: '#6B6B6B' });
  const key = [[MEPC.chs, 'chilled water supply', 0], [MEPC.chr, 'chilled water return', 1], [MEPC.cw, 'condenser water', 0], [MEPC.ex, 'toilet exhaust', 0], [MEPC.eqD, 'AHU, each floor', 2]];
  key.forEach(([c, t, k], i) => { const x = 360 + i * 110; o += (k === 2 ? `<rect x="${x}" y="22" width="12" height="7" fill="${MEPC.eq}" stroke="${MEPC.eqD}" stroke-width=".7"/>` : `<path d="M${x} 26H${x + 16}" stroke="${c}" stroke-width="2.2" ${k ? 'stroke-dasharray="4 2"' : ''}/>`) + T(x + 20, 29, t, { s: 9.5 }); });
  // level lines
  lv.forEach(n => { const yy = y(n), major = [1, 9, 27, 45, 46, -3].includes(n) || n % 5 === 0; o += `<path d="M${xL} ${yy}H${W - 4}" stroke="${n === 1 ? '#111' : major ? '#D4D4D1' : '#EFEFED'}" stroke-width="${n === 1 ? 1 : .6}"/>`;
    if (major || n === 27) o += T(xL - 8, yy + 3.5, n === 46 ? 'Roof' : n < 0 ? 'B' + (-n) : 'L' + n, { s: 9.5, f: M, a: 'end', c: n === 27 || n === 45 ? '#111' : '#6B6B6B', w: n === 27 || n === 45 ? 600 : 400 }); });
  o += T(0, y(1) + 3.5, 'ground', { s: 9.5, c: '#8C8C8A' });
  // zones of the building down the left
  [[46, 46, 'roof plant'], [45, 45, 'plant, refuge'], [28, 44, 'high zone offices'], [27, 27, 'plant, refuge'], [9, 26, 'low zone offices'], [4, 8, 'podium offices'], [1, 3, 'lobby, retail'], [-3, -1, 'basements']].forEach(([a, b, t]) => { const y0 = y(b) - dy / 2 + 1, y1 = y(a) + dy / 2 - 1; o += `<path d="M${xL + 4} ${y0}V${y1}" stroke="#8C8C8A" stroke-width="1.2"/>` + T(xL + 10, (y0 + y1) / 2 + 3.5, t, { s: 9.5, c: '#6B6B6B' }); });
  // plant: chillers and pumps in B3, PHE on L27, cooling towers on the roof
  const blk = (x, yy, w, h, t, c) => `<rect x="${x}" y="${yy}" width="${w}" height="${h}" fill="${c || MEPC.eq}" stroke="${MEPC.eqD}" stroke-width=".8"/>` + (t ? T(x + w / 2, yy + h / 2 + 3, t, { s: 8.5, a: 'middle', c: '#1F4F52', w: 600 }) : '');
  [0, 1, 2].forEach(i => { o += blk(180 + i * 64, y(-3) - 8, 52, 14, 'CH-' + (i + 1)); }); o += T(180, y(-3) + 17, 'three chillers, 2,800 kW each', { s: 9.5, c: '#6B6B6B' });
  [0, 1].forEach(i => { o += blk(338 + i * 56, y(27) - 7, 48, 12, 'PHE-' + (i + 1)); }); o += T(660, y(27) + 3, 'heat exchangers break the pressure', { s: 9.5, c: '#6B6B6B' });
  [0, 1, 2].forEach(i => { o += blk(448 + i * 40, y(46) - 10, 34, 12, 'CT-' + (i + 1), '#D6E9EA'); });
  // chilled water risers: B3 to L27, then from the exchangers to L44
  const run = (x, y0, y1, c, dash, w) => `<path d="M${x} ${y0}V${y1}" stroke="${c}" stroke-width="${w || 2.4}" ${dash ? 'stroke-dasharray="5 2.5"' : ''}/>`;
  o += `<path d="M${206} ${y(-3) - 8}V${y(-3) - 14}H${xCHS}" stroke="${MEPC.chs}" stroke-width="2.4" fill="none"/><path d="M${270} ${y(-3) - 8}V${y(-3) - 18}H${xCHR}" stroke="${MEPC.chr}" stroke-width="2.4" stroke-dasharray="5 2.5" fill="none"/>`;
  o += run(xCHS, y(-3) - 14, y(27) + 1, MEPC.chs) + run(xCHR, y(-3) - 18, y(27) + 1, MEPC.chr, 1) + `<path d="M${xCHS} ${y(27) + 1}H${338}M${xCHR} ${y(27) + 4}H${338}" stroke="${MEPC.chs}" stroke-width="1.6"/>`;
  o += `<path d="M${362} ${y(27) - 7}V${y(28) - 2}H${xCHS + 34}V${y(44)}" stroke="${MEPC.chs}" stroke-width="2" fill="none"/><path d="M${418} ${y(27) - 7}V${y(28) - 5}H${xCHR + 34}V${y(44)}" stroke="${MEPC.chr}" stroke-width="2" stroke-dasharray="5 2.5" fill="none"/>`;
  // condenser water: towers down to the chillers
  o += `<path d="M${460} ${y(46) + 2}V${y(46) + 8}H${xCW1}V${y(-3) - 22}H${230}V${y(-3) - 8}" stroke="${MEPC.cw}" stroke-width="2.2" fill="none"/><path d="M${520} ${y(46) + 2}V${y(46) + 12}H${xCW2}V${y(-3) - 26}H${250}V${y(-3) - 8}" stroke="${MEPC.cw}" stroke-width="2.2" stroke-dasharray="5 2.5" fill="none"/>`;
  o += T(xCW1 + 6, y(36), 'DN 450', { s: 9, f: M, c: '#B35A22' }) + T(xCHS - 6, y(14), 'DN 350', { s: 9, f: M, c: MEPC.chs, a: 'end' }) + T(xCHS + 40, y(38), 'DN 250', { s: 9, f: M, c: MEPC.chs });
  // an AHU on every office floor, tapped off the risers; exhaust up to the roof fans
  lv.forEach(n => { if (n < 1 || n > 44 || n === 27) return; const yy = y(n), hi = n >= 28, xs = hi ? xCHS + 34 : xCHS, xr = hi ? xCHR + 34 : xCHR, xa = hi ? xAHU + 34 : xAHU;
    o += `<path d="M${xs} ${yy - 2}H${xa}M${xr} ${yy + 1.5}H${xa}" stroke="${MEPC.chs}" stroke-width=".7" opacity=".8"/><rect x="${xa}" y="${yy - 3.6}" width="18" height="7.2" fill="${MEPC.eq}" stroke="${MEPC.eqD}" stroke-width=".6"/><path d="M${xa + 18} ${yy}H${xa + 30}" stroke="${MEPC.sa}" stroke-width="1.2"/>`;
    o += `<path d="M${xEX} ${yy}H${xEX + 26}" stroke="${MEPC.ex}" stroke-width=".8"/>`; if (n % 5 === 0 || n === 12 || n === 22) o += T(xa + 34, yy + 3, 'AHU-' + String(n).padStart(2, '0') + (n === 12 ? ', and CRAC' : ''), { s: 8.5, c: n === 22 ? '#EE5019' : '#6B6B6B', w: n === 22 ? 600 : 400 }); });
  o += run(xEX, y(1), y(46) - 6, MEPC.ex, 0, 2.2) + `<rect x="${xEX - 9}" y="${y(46) - 14}" width="18" height="9" fill="#fff" stroke="${MEPC.ex}" stroke-width="1"/>` + T(xEX + 14, y(46) - 7, 'EF-1', { s: 8.5, c: '#B35A22', w: 600 });
  // the selected floor, flagged
  const sel = M3.sel.n; if (sel >= 1 && sel <= 45) o += `<path d="M${xL} ${y(sel) - dy / 2}H${W - 4}V${y(sel) + dy / 2}H${xL}z" fill="rgba(238,80,25,.08)" stroke="#EE5019" stroke-width=".8"/>`;
  // right margin: what each line carries, in numbers
  const rx = 712; [['Chilled water', '8,400 kW peak, 6.7 to 13.3 °C'], ['Condenser water', '29.4 to 35 °C, four cells'], ['Air', '43 floor AHUs, 186 m³/s in all'], ['Exhaust', '1 roof fan, 14 m³/s']].forEach(([a, b], i) => { o += T(rx, y(40) + i * 34, a, { s: 10.5, w: 600, c: '#111' }) + T(rx, y(40) + i * 34 + 14, b, { s: 9.5, c: '#6B6B6B' }); });
  const Hh = y(-3) + 30; return `<svg viewBox="0 0 904 ${Hh}" width="904" height="${Hh}" style="display:block">${o}</svg>`;
}
