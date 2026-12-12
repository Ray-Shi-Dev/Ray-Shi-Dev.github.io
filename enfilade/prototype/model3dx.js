/* Round 9: the proposed model drawn the way an energy modeller sees it, not as a massing.
   Every floor holds its real spaces (perimeter zones by orientation, interior zones, the core broken into lift lobby, lifts,
   stairs, toilets, AHU room, electrical, pantry; retail, F&B, kitchens and loading in the podium; plant and refuge floors;
   a sky garden; three basements with the chiller plant). The envelope is glass, so the zones read through it, x-ray style,
   the way IES VE and Revit show a thermal model; the selected floor is lifted out at full detail.
   Drawn on a canvas (thousands of faces), with an SVG layer on top for datums, labels and what can be clicked.
   Colour modes: Activity, Thermal zones, Structure, Systems, Source. */

/* ---------- the spaces, floor by floor (plan metres, x east, y north, tower centred) ---------- */
const CORE = [   // the tower core, L1 to L45, the same on every floor
  [-13, -5, -8, 2, 'stair', 'Stair A'], [-8, -5, -3, 2, 'shaft', 'Lifts, low and mid rise'], [-3, -5, 3, 2, 'llob', 'Lift lobby'], [3, -5, 8, 2, 'shaft', 'Lifts, high rise'], [8, -5, 13, 2, 'stair', 'Stair B'],
  [-13, 2, -6, 9, 'wc', 'Toilets'], [-6, 2, -1, 9, 'ahu', 'AHU room'], [-1, 2, 4, 9, 'elec', 'Electrical and risers'], [4, 2, 8, 9, 'pantry', 'Pantry'], [8, 2, 13, 9, 'wc', 'Toilets']];
const BUMP = [[-9, 15, -1, 18, 'stair', 'Fire stair'], [-1, 15, 9, 18, 'shaft', 'Service lift']];
const MEET = [10, 18, 24, 31, 38];
function officeRing(E, deep) {   // perimeter 4.5 m deep, split where the air boxes are split, then interior zones between it and the core
  const [X0, Y0, X1, Y1] = E, p = 4.5, z = [], q = (a, b, c, d, k, nm, tz) => z.push([a, b, c, d, k, nm, tz]);
  const sx = deep ? [X0, -10, 10, X1] : [X0, -8, 8, X1];
  for (let i = 0; i < 3; i++) q(sx[i], Y0, sx[i + 1], Y0 + p, 'office', 'Perimeter south ' + (i + 1), 'S');
  q(X0, Y1 - p, -13, Y1, 'office', 'Perimeter north 1', 'N'); q(-13, 9, 13, Y1, 'office', 'Perimeter north 2', 'N'); q(13, Y1 - p, X1, Y1, 'office', 'Perimeter north 3', 'N');
  q(X0, Y0 + p, X0 + p, Y1 - p, 'office', 'Perimeter west', 'W'); q(X1 - p, Y0 + p, X1, Y1 - p, 'office', 'Perimeter east', 'E');
  if (deep) { q(X0 + p, Y0 + p, -13, -5, 'office', 'Interior south-west', 'I'); q(13, Y0 + p, X1 - p, -5, 'office', 'Interior south-east', 'I'); q(-13, Y0 + p, 13, -5, 'office', 'Interior south', 'I');
    q(X0 + p, -5, -13, Y1 - p, 'office', 'Interior north-west', 'I'); q(13, -5, X1 - p, Y1 - p, 'office', 'Interior north-east', 'I'); }
  else { q(X0 + p, Y0 + p, -13, Y1 - p, 'office', 'Interior west', 'I'); q(13, Y0 + p, X1 - p, Y1 - p, 'office', 'Interior east', 'I'); q(-13, Y0 + p, 13, -5, 'office', 'Interior south', 'I'); }
  return z;
}
function zonesOf(n) {
  const T = (a, b, c, d, k, nm, tz) => [a, b, c, d, k, nm, tz || (k === 'office' || k === 'meet' ? 'I' : 'C')], core = CORE.map(c => T.apply(null, c));
  if (n < 0) return n === -3 ? [T(-31.6, -25, 0, 15, 'park', 'Car park'), T(0, -25, 31.6, -5, 'plant', 'Chiller plant'), T(0, -5, 31.6, 15, 'plant', 'Pumps and tanks')].concat(core)
    : [T(-31.6, -25, 31.6, -5, 'park', 'Car park'), T(-31.6, -5, -13, 15, 'park', 'Car park'), T(13, -5, 31.6, 15, 'park', 'Car park')].concat(core);
  if (n === 1) return [T(-11, -21, 11, -5, 'lobby', 'Lobby, double height'), T(-31.6, -25, -24.4, -12, 'retail', 'Shop 1'), T(-24.4, -25, -17.6, -12, 'retail', 'Shop 2'), T(-17.6, -25, -11, -12, 'retail', 'Shop 3'),
    T(-31.6, -12, -13, 15, 'boh', 'Back of house'), T(-13, 9, 13, 15, 'boh', 'Mail and security'), T(11, -25, 31.6, -8, 'fnb', 'Restaurant'), T(11, -8, 21, 15, 'retail', 'Shop 4'), T(21, -8, 31.6, 15, 'retail', 'Shop 5'), T(-39, -12, -31.6, 10, 'load', 'Loading bay')].concat(core);
  if (n === 2) return [T(-31.6, -25, -21, -10, 'retail', 'Shop 6'), T(-21, -25, -11, -10, 'retail', 'Shop 7'), T(-31.6, -10, -13, 15, 'retail', 'Shop 8'), T(-13, 9, 13, 15, 'boh', 'Plant, podium'), T(11, -25, 31.6, -5, 'fnb', 'Café'), T(13, -5, 31.6, 15, 'retail', 'Shop 9')].concat(core);
  if (n === 3) return [T(-31.6, -25, 31.6, -5, 'fnb', 'Food court'), T(-31.6, -5, -13, 15, 'kitchen', 'Kitchens'), T(13, -5, 31.6, 15, 'kitchen', 'Kitchens'), T(-13, 9, 13, 15, 'boh', 'Back of house')].concat(core);
  if (n <= 6) return officeRing([-31.6, -25, 31.6, 15], true).concat(core);
  if (n === 7) return officeRing([-31.6, -19, 31.6, 15], true).concat(core, [T(-31.6, -25, 31.6, -19, 'garden', 'Terrace', 'X')]);
  if (n === 8) return officeRing([-25.6, -19, 31.6, 15], true).concat(core);
  if (n === 27 || n === 45) return [T(-25, -15, 25, -10.5, 'refuge', 'Refuge floor', 'X'), T(-29, -11.5, -13, 15, 'plant', 'AHU and pump room'), T(13, -11.5, 29, 15, 'plant', 'Plant, tanks'), T(-13, -10.5, 13, -5, 'refuge', 'Refuge floor', 'X'), T(-13, 9, 13, 15, 'plant', 'Electrical plant')].concat(core, BUMP.map(b => T.apply(null, b)));
  const E = n >= 43 ? [-25, -11.5, 25, 11.5] : [-25, -15, 25, 15];
  let z = n >= 43 ? [T(-25, -11.5, -8, -7, 'office', 'Perimeter south 1', 'S'), T(-8, -11.5, 8, -7, 'office', 'Perimeter south 2', 'S'), T(8, -11.5, 25, -7, 'office', 'Perimeter south 3', 'S'), T(-25, 9, -13, 11.5, 'office', 'Perimeter north 1', 'N'), T(-13, 9, 13, 11.5, 'office', 'Perimeter north 2', 'N'), T(13, 9, 25, 11.5, 'office', 'Perimeter north 3', 'N'),
    T(-25, -7, -20.5, 9, 'office', 'Perimeter west', 'W'), T(20.5, -7, 25, 9, 'office', 'Perimeter east', 'E'), T(-20.5, -7, -13, 9, 'meet', 'Boardroom', 'I'), T(13, -7, 20.5, 9, 'office', 'Interior east', 'I'), T(-13, -7, 13, -5, 'office', 'Interior south', 'I')]
    : officeRing(E, false).concat([T(-29, -11.5, -25, 11.5, 'office', 'Perimeter west, wing', 'W'), T(25, -11.5, 29, 11.5, 'office', 'Perimeter east, wing', 'E')]);
  if (n === 33 || n === 34) z = z.filter(q => !(q[0] < -16 && q[1] < -8)).concat([T(-16, -15, -8, -10.5, 'office', 'Perimeter south 1', 'S')], n === 33 ? [T(-25, -15, -16, -8, 'garden', 'Sky garden, two storeys', 'X')] : []);
  if (MEET.includes(n)) z = z.map(q => q[5] === 'Perimeter north 3' ? T(13, 9, 25, 15, 'meet', 'Meeting suite', 'N') : q);
  if (n === 12) z = z.filter(q => q[5] !== 'Interior east').concat([T(13, -10.5, 20.5, 0, 'server', 'Server room', 'I'), T(13, 0, 20.5, 10.5, 'office', 'Interior east', 'I')]);
  return z.concat(core, n <= 44 ? BUMP.map(b => T.apply(null, b)) : []);
}
const ZLV = (() => { const o = []; [-3, -2, -1].forEach((n, i) => o.push({ n, z0: -3.6 * (3 - i), z1: -3.6 * (2 - i) })); LVL.forEach(l => o.push({ n: l.n, z0: l.z0, z1: l.z1, act: l.act })); return o; })();
const zl = n => ZLV.find(l => l.n === n);
const COND = k => !['stair', 'shaft', 'park', 'load', 'refuge', 'garden'].includes(k);
const ZCOUNT = (() => { let c = 0; ZLV.forEach(l => zonesOf(l.n).forEach(q => { if (COND(q[4]) && !(l.n === 2 && q[4] === 'lobby')) c++; })); return c; })();
const ZCOLOR = {
  activity: { office: '#8DB3D1', meet: '#A99CD3', lobby: '#E2C46F', llob: '#E9D79B', wc: '#7FC2B8', stair: '#C9C9C6', shaft: '#AFAFAB', ahu: '#C9977A', elec: '#B89C88', pantry: '#AFCB8A', retail: '#E3A2A6', fnb: '#E0B873', kitchen: '#D39A73', boh: '#CBC0A6', load: '#BFB7A2', server: '#D6564F', plant: '#A8917C', refuge: '#A9CFA0', garden: '#86C27A', park: '#D3D3D0' },
  zones: { S: '#E7969A', W: '#C49AD8', E: '#E8CF6E', N: '#86B5DA', I: '#93C98A', C: '#B7C1CA', X: '#E4E4E1' },
  systems: { tw1: '#9CC3DD', tw2: '#7FAFD0', tw3: '#6A9CC3', tw4: '#5689B4', pod: '#86C2B6', ret: '#E3A2A6', lob: '#E2C46F', crac: '#D6564F', exh: '#C9C9C6', plant: '#A8917C', none: '#EDEDEA' }
};
const ZNAME = { activity: { office: 'Open office', meet: 'Meeting rooms', lobby: 'Lobby', llob: 'Lift lobby', wc: 'Toilets', stair: 'Stairs, not conditioned', shaft: 'Lifts and shafts', ahu: 'AHU rooms', elec: 'Electrical', pantry: 'Pantries', retail: 'Retail', fnb: 'Food and drink', kitchen: 'Kitchens', boh: 'Back of house', load: 'Loading bay', server: 'Server room', plant: 'Plant', refuge: 'Refuge floors', garden: 'Terraces, sky garden', park: 'Car park' },
  zones: { S: 'Perimeter south', W: 'Perimeter west', E: 'Perimeter east', N: 'Perimeter north', I: 'Interior', C: 'Core, conditioned', X: 'Not conditioned' },
  systems: { tw1: 'AHU per floor, VAV: L9 to L18', tw2: 'L19 to L26', tw3: 'L28 to L37', tw4: 'L38 to L44', pod: 'Podium offices, VAV', ret: 'Retail and F&B, constant volume', lob: 'Lobby, fan coils', crac: 'Server room, close control', exh: 'Exhaust only', plant: 'Plant ventilation', none: 'No system' } };
function sysOf(n, k) { if (!COND(k)) return 'none'; if (k === 'wc' || k === 'kitchen') return 'exh'; if (k === 'server') return 'crac'; if (k === 'plant' || k === 'ahu' || k === 'elec') return 'plant'; if (k === 'lobby' || k === 'llob' && n <= 3) return 'lob';
  if (k === 'retail' || k === 'fnb' || k === 'boh') return 'ret'; if (n <= 8) return 'pod'; return n <= 18 ? 'tw1' : n <= 26 ? 'tw2' : n <= 37 ? 'tw3' : 'tw4'; }
function zoneFill(n, q, by) { const k = q[4];
  if (by === 'zones') return COND(k) ? ZCOLOR.zones[q[6] === 'X' ? 'C' : q[6]] : null;
  if (by === 'systems') { const s = sysOf(n, k); return s === 'none' ? null : ZCOLOR.systems[s]; }
  if (by === 'structure' || by === 'source') return null;
  return ZCOLOR.activity[k] || '#DDD'; }
const M3Y = { by: 'activity' };

/* ---------- projection, shared by canvas and svg ---------- */
function m3proj(o) {
  const be = (233 - (o.az - 38) - ((o.rot == null ? BLD.rot : o.rot) - BLD.rot)) * Math.PI / 180, cx = Math.sin(be), cy = Math.cos(be), rx = -cy, ry = cx, s = o.s, ky = o.ky || .42, kz = o.kz || .92;
  const P = (x, y, z) => [o.ox + s * (x * rx + y * ry), o.oy - s * z * kz + s * (x * cx + y * cy) * ky];
  return { P, cx, cy, near: (x, y, z) => (x * cx + y * cy) * kz + z * ky, vis: (nx, ny) => nx * cx + ny * cy > 1e-6 };
}
const rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;

/* ---------- the x-ray tower, painted on a canvas ---------- */
function paintTower(ctx, o) {
  const J = m3proj(o), P = J.P, by = o.by || 'activity', s = o.s, fine = s >= 1.6, sel = o.sel, top = o.top == null ? 46 : o.top, U = o.pass || {}, under = o.base !== true;
  /* strokes are gathered by style and drawn as one path per style just before the next fill, so the order against the fills is kept and the canvas gets a few hundred strokes instead of twelve thousand */
  const pend = new Map(), hold = (st, lw, dash, pts, close) => { const k = st + '|' + lw + '|' + (dash ? dash.join(',') : ''); let g = pend.get(k); if (!g) pend.set(k, g = { st, lw, dash, P: [] }); g.P.push(pts, close); };
  const flush = () => { if (!pend.size) return; pend.forEach(g => { ctx.beginPath(); for (let i = 0; i < g.P.length; i += 2) { const pts = g.P[i]; ctx.moveTo(pts[0][0], pts[0][1]); for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]); if (g.P[i + 1]) ctx.closePath(); } ctx.setLineDash(g.dash || []); ctx.strokeStyle = g.st; ctx.lineWidth = g.lw; ctx.stroke(); }); ctx.setLineDash([]); pend.clear(); };
  const face = (pts, fill, stroke, lw, dash) => { if (fill) { flush(); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); } if (stroke) hold(stroke, lw, dash, pts, true); };
  const line = (a, b, st, lw, dash) => hold(st, lw, dash, [a, b], false);
  // ground: shadow, grid lines, the ground line cutting the basements
  if (o.ground && o.only == null) { const g = [[-44, -34], [38, -34], [38, 22], [-44, 22]].map(q => P(q[0], q[1], 0)); face(g, 'rgba(0,0,0,.025)', null);
    const gx = BLD.gx.map(v => v - 29), gy = BLD.gy.map(v => v - 15); ctx.setLineDash([6, 2, 1, 2]); gx.forEach(x => line(P(x, gy[0] - 17, 0), P(x, gy[gy.length - 1] + 3, 0), 'rgba(140,140,138,.55)', .55)); gy.forEach(y => line(P(gx[0] - 17, y, 0), P(gx[gx.length - 1] + 3, y, 0), 'rgba(140,140,138,.55)', .55)); ctx.setLineDash([]); }
  const boxes = [];
  ZLV.forEach(l => { const n = l.n; if (o.only != null && n !== o.only) return; if (n > top || (!under && n < 1)) return; if (n >= 1 && U.mass != null && n > U.mass) return;
    const zoned = n < 1 || U.zones == null || n <= U.zones;
    zonesOf(n).forEach(q => { let z0 = l.z0, z1 = l.z1; if (n === 1 && q[4] === 'lobby') z1 = zl(2).z1; if (n === 33 && q[4] === 'garden') z1 = zl(34).z1; if ((n === 7) && q[4] === 'garden') z1 = z0 + .2;
      boxes.push({ n, q, z0, z1, zoned, key: J.near((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, (z0 + z1) / 2) }); }); });
  boxes.sort((a, b) => a.key - b.key);
  if (o.pick) { const hull = pts => { pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (O, A, B) => (A[0] - O[0]) * (B[1] - O[1]) - (A[1] - O[1]) * (B[0] - O[0]), lo = [], up = []; pts.forEach(p => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }); pts.slice().reverse().forEach(p => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }); return lo.slice(0, -1).concat(up.slice(0, -1)); };
    M3PICK = boxes.filter(b => b.n >= 1 && b.n <= 45).map(b => { const q = b.q, c = []; [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]].forEach(p => { c.push(P(p[0], p[1], b.z0)); c.push(P(p[0], p[1], b.z1)); }); return { n: b.n, z: q[5], k: b.key, h: hull(c) }; }).reverse(); }
  const FC = [['S', 0, -1], ['E', 1, 0], ['N', 0, 1], ['W', -1, 0]].filter(f => J.vis(f[1], f[2]));
  const selN = sel ? sel.n : null, selZ = sel ? sel.z : null;
  // pass 1: zone volumes, translucent, each floor a little below its slab so the floors read as layers; the selected floor stronger
  const mep = by === 'systems' && !o.base;
  if (by !== 'structure') boxes.forEach(b => { const q = b.q, k = q[4], col = !b.zoned ? null : mep ? (COND(k) && k !== 'office' ? '#B9B9B6' : null) : by === 'systems' && o.base ? (['none', 'exh', 'plant'].includes(sysOf(b.n, k)) ? null : k === 'server' ? '#E2C46F' : '#7FAFD0') : zoneFill(b.n, q, by), on = b.n === selN, und = b.n < 1, off = k === 'office' && by === 'activity';
    const za = b.z0 + .15, zb = b.z1 - (b.z1 - b.z0 > 3 ? .6 : .2), a0 = on ? .62 : und ? .14 : off ? .2 : by === 'zones' && COND(k) && q[6] !== 'C' ? .58 : by === 'activity' ? .62 : .42, aT = on ? .25 : und ? .08 : off ? .04 : .2;
    const c = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]], isSel = on && q[5] === selZ;
    if (isSel) { FC.forEach(([f]) => { const e = f === 'S' ? [c[0], c[1]] : f === 'E' ? [c[1], c[2]] : f === 'N' ? [c[2], c[3]] : [c[3], c[0]]; face([P(e[0][0], e[0][1], za), P(e[1][0], e[1][1], za), P(e[1][0], e[1][1], zb), P(e[0][0], e[0][1], zb)], f === 'S' || f === 'N' ? 'rgba(17,17,17,.86)' : 'rgba(0,0,0,.92)', '#000', .6); }); face(c.map(p => P(p[0], p[1], zb)), 'rgba(58,58,58,.92)', '#000', .6); return; }
    if (col) { FC.forEach(([f]) => { const e = f === 'S' ? [c[0], c[1]] : f === 'E' ? [c[1], c[2]] : f === 'N' ? [c[2], c[3]] : [c[3], c[0]]; face([P(e[0][0], e[0][1], za), P(e[1][0], e[1][1], za), P(e[1][0], e[1][1], zb), P(e[0][0], e[0][1], zb)], rgba(col, a0 * (f === 'S' || f === 'N' ? 1 : .8)), null); });
      face(c.map(p => P(p[0], p[1], zb)), rgba(col, aT), null); }
    if (!(fine || on) || !b.zoned) return;
    const core = !(k === 'office') || by === 'zones', edge = on ? 'rgba(17,17,17,.6)' : und ? 'rgba(17,17,17,.14)' : core ? 'rgba(17,17,17,.3)' : 'rgba(17,17,17,.16)';
    face(c.map(p => P(p[0], p[1], zb)), null, edge, on ? .7 : .4, COND(k) ? null : [2, 2]);
    if (core || on) FC.forEach(([f]) => { const p = f === 'S' ? c[0] : f === 'E' ? c[1] : f === 'N' ? c[2] : c[3]; line(P(p[0], p[1], za), P(p[0], p[1], zb), edge, .35); }); });
  // structure: columns on the grid, core walls, outrigger belts at the two plant floors
  if (by === 'structure' && o.only == null) { const cols = []; for (let x = -25; x <= 25; x += 8.33) { cols.push([x, -15], [x, 15]); } [-15, -5, 5, 15].forEach(y => cols.push([-25, y], [25, y]));
    const zt = zl(44).z1, zp = zl(8).z1; cols.forEach(c => line(P(c[0], c[1], zp), P(c[0], c[1], zt), 'rgba(84,84,82,.75)', Math.max(1, s * .45)));
    [[-31.6, -25], [-21, -25], [-10.5, -25], [0, -25], [10.5, -25], [21, -25], [31.6, -25], [-31.6, 15], [-21, 15], [21, 15], [31.6, 15], [-31.6, -5], [31.6, -5]].forEach(c => line(P(c[0], c[1], zl(-3).z0), P(c[0], c[1], zp), 'rgba(84,84,82,.75)', Math.max(1, s * .5)));
    cols.forEach(c => { if (Math.abs(c[1]) === 15) line(P(c[0], c[1], zl(-3).z0), P(c[0], c[1], zp), 'rgba(84,84,82,.5)', Math.max(.8, s * .35)); });
    [[-25, -15, 25, -15], [25, -15, 25, 15], [25, 15, -25, 15], [-25, 15, -25, -15]].forEach(e => { line(P(e[0], e[1], zp), P(e[2], e[3], zp), 'rgba(84,84,82,.7)', Math.max(1.1, s * .45)); });
    const cw = [[-13, -5], [13, -5], [13, 9], [-13, 9]]; FC.forEach(([f]) => { const i = { S: 0, E: 1, N: 2, W: 3 }[f], a = cw[i], bb = cw[(i + 1) % 4]; face([P(a[0], a[1], zl(-3).z0), P(bb[0], bb[1], zl(-3).z0), P(bb[0], bb[1], zl(45).z1), P(a[0], a[1], zl(45).z1)], 'rgba(120,120,116,.22)', 'rgba(84,84,82,.6)', .8); });
    [27, 45].forEach(n => { const l = zl(n), xs = []; for (let x = -25; x <= 25.01; x += 50 / 6) xs.push(x); FC.forEach(([f]) => { if (f === 'S' || f === 'N') { const y = f === 'S' ? -15 : 15; for (let i = 0; i < xs.length - 1; i++) { line(P(xs[i], y, l.z0), P(xs[i + 1], y, l.z1), 'rgba(84,84,82,.8)', 1.1); line(P(xs[i], y, l.z1), P(xs[i + 1], y, l.z0), 'rgba(84,84,82,.8)', 1.1); } }
      else { const x = f === 'E' ? 25 : -25; [-15, -5, 5, 15].forEach((y, i, a2) => { if (i < 3) { line(P(x, y, l.z0), P(x, a2[i + 1], l.z1), 'rgba(84,84,82,.8)', 1.1); line(P(x, y, l.z1), P(x, a2[i + 1], l.z0), 'rgba(84,84,82,.8)', 1.1); } }); } }); });
    ZLV.forEach(l => { if (l.n > top) return; const E = l.n <= 8 ? (l.n >= 7 ? [-31.6, -19, 31.6, 15] : [-31.6, -25, 31.6, 15]) : l.n >= 43 ? [-25, -11.5, 25, 11.5] : [-29, -15, 29, 15]; face([[E[0], E[1]], [E[2], E[1]], [E[2], E[3]], [E[0], E[3]]].map(p => P(p[0], p[1], l.z1)), null, 'rgba(84,84,82,.35)', .5); }); }
  // systems: the MEP model itself, with grey core walls behind it
  if (mep && o.only == null) { const cw = [[-13, -5], [13, -5], [13, 9], [-13, 9]]; FC.forEach(([f]) => { const i = { S: 0, E: 1, N: 2, W: 3 }[f], a = cw[i], bb = cw[(i + 1) % 4]; face([P(a[0], a[1], zl(-3).z0), P(bb[0], bb[1], zl(-3).z0), P(bb[0], bb[1], zl(Math.min(45, top)).z1), P(a[0], a[1], zl(Math.min(45, top)).z1)], 'rgba(120,120,116,.10)', 'rgba(60,60,58,.3)', .5); });
    flush(); paintMEPTower(ctx, o, J); }
  // pass 2: the envelope, glass with mullions and floor edges on the near faces; fins south and west
  ZLV.forEach(l => { const n = l.n; if (o.only != null && n !== o.only) return; if (n < 1 || n > Math.min(top, 45) || (U.mass != null && n > U.mass)) return; const parts = partsOf(n).filter(p => !p[4]), glz = U.glass == null || n <= U.glass, h = l.z1 - l.z0, act = l.act;
    parts.forEach(p => { const c = [[p[0], p[1]], [p[2], p[1]], [p[2], p[3]], [p[0], p[3]]];
      FC.forEach(([f]) => { const ns = f === 'S' || f === 'N'; let iv = [[ns ? p[0] : p[1], ns ? p[2] : p[3]]];
        parts.forEach(r => { if (r === p) return; const touch = f === 'S' ? r[3] === p[1] : f === 'N' ? r[1] === p[3] : f === 'E' ? r[0] === p[2] : r[2] === p[0]; if (!touch) return; const h0 = ns ? r[0] : r[1], h1 = ns ? r[2] : r[3];
          iv = iv.flatMap(([u, v]) => h1 <= u || h0 >= v ? [[u, v]] : [[u, Math.min(v, h0)], [Math.max(u, h1), v]].filter(w => w[1] - w[0] > .01)); });
        iv.forEach(([u, v]) => { const at = w => f === 'S' ? [w, p[1]] : f === 'N' ? [w, p[3]] : f === 'E' ? [p[2], w] : [p[0], w], A = at(u), B = at(v), L = v - u;
        const w = [P(A[0], A[1], l.z0), P(B[0], B[1], l.z0), P(B[0], B[1], l.z1), P(A[0], A[1], l.z1)];
        if (o.only != null) { line(P(A[0], A[1], l.z1), P(B[0], B[1], l.z1), '#111', 1.4); return; }
        if (act === 'plant' || n === 27 || n === 45) { face(w, 'rgba(110,110,106,.18)', null); if (fine) [.25, .45, .65, .85].forEach(k => line(P(A[0], A[1], l.z0 + h * k), P(B[0], B[1], l.z0 + h * k), 'rgba(60,60,58,.45)', .5)); }
        else if (glz) { face(w, by === 'structure' || mep ? 'rgba(176,201,214,.05)' : 'rgba(176,201,214,.10)', null); const sill = act === 'retail' ? .05 : o.base ? .6 : .42, za = l.z0 + h * sill;
          if (act !== 'retail') face([P(A[0], A[1], l.z0), P(B[0], B[1], l.z0), P(B[0], B[1], za), P(A[0], A[1], za)], o.base ? (by === 'zones' ? 'rgba(92,92,88,.2)' : 'rgba(92,92,88,.36)') : by === 'zones' ? 'rgba(92,92,88,.04)' : 'rgba(92,92,88,.13)', null);
          line(P(A[0], A[1], za), P(B[0], B[1], za), 'rgba(40,52,60,.28)', .45);
          if (fine && by !== 'structure' && by !== 'zones' && !mep) { const nm = Math.max(1, Math.round(L / (act === 'retail' ? 3 : 1.5))); for (let j = 1; j < nm; j++) { const u = j / nm, x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u; line(P(x, y, za), P(x, y, l.z1), j % 2 ? 'rgba(40,52,60,.13)' : 'rgba(40,52,60,.22)', .35); } } }
        line(P(A[0], A[1], l.z1), P(B[0], B[1], l.z1), n === selN ? '#111' : 'rgba(17,17,17,.42)', n === selN ? 1.4 : .5);
        if (o.fins && fine && glz && (f === 'S' || f === 'W') && (act === 'office' || act === 'podium') && L > 8) { const nf2 = Math.round(L / 3); for (let j = 1; j < nf2; j++) { const u = j / nf2, x = A[0] + (B[0] - A[0]) * u + (f === 'W' ? -.8 : 0), y = A[1] + (B[1] - A[1]) * u + (f === 'S' ? -.8 : 0); line(P(x, y, l.z0), P(x, y, l.z1), 'rgba(84,84,82,.38)', Math.max(.6, s * .14)); } }
        line(P(A[0], A[1], l.z0), P(A[0], A[1], l.z1), 'rgba(17,17,17,.5)', .55); line(P(B[0], B[1], l.z0), P(B[0], B[1], l.z1), 'rgba(17,17,17,.5)', .55); }); }); });
    if (n === 1 && o.only == null) { const cp = [[-11, -28.5], [11, -28.5], [11, -21.2], [-11, -21.2]].map(q => P(q[0], q[1], 4.6)); face(cp, 'rgba(60,60,58,.55)', 'rgba(17,17,17,.6)', .5); } });
  // basements: the ground line, and their outline dashed
  if (under && (U.mass == null) && o.only == null) { const E = [[-31.6, -25], [31.6, -25], [31.6, 15], [-31.6, 15]], zb = zl(-3).z0; FC.forEach(([f]) => { const i = { S: 0, E: 1, N: 2, W: 3 }[f], A = E[i], B = E[(i + 1) % 4]; face([P(A[0], A[1], zb), P(B[0], B[1], zb), P(B[0], B[1], 0), P(A[0], A[1], 0)], 'rgba(150,150,146,.07)', 'rgba(17,17,17,.3)', .5, [3, 2]); line(P(A[0], A[1], 0), P(B[0], B[1], 0), 'rgba(17,17,17,.8)', 1.2); }); }
  // roof plant: solid
  if (o.only == null && top >= 46 && (U.sys == null || U.sys >= 46)) { const ZT = zl(45).z1; partsOf(46).forEach(p => { const e = p[4], c = [[p[0], p[1]], [p[2], p[1]], [p[2], p[3]], [p[0], p[3]]], z1 = ZT + e.h, col = M3X[e.k];
      FC.forEach(([f]) => { const i = { S: 0, E: 1, N: 2, W: 3 }[f], A = c[i], B = c[(i + 1) % 4]; face([P(A[0], A[1], ZT), P(B[0], B[1], ZT), P(B[0], B[1], z1), P(A[0], A[1], z1)], shadeHex(col, f === 'S' || f === 'N' ? 1 : .88), 'rgba(17,17,17,.5)', .45); });
      face(c.map(q => P(q[0], q[1], z1)), shadeHex(col, 1.08), 'rgba(17,17,17,.6)', .45); }); line(P(0, 0, ZT + 5.6), P(0, 0, ZT + 15), '#111', 1); }
  // rings: a pass going up, or a rerun
  (o.rings || []).forEach(r => { const n = Math.min(45, r[1]), l = zl(n); if (!l) return; const E = n <= 8 ? (n >= 7 ? [-31.6, -19, 31.6, 15] : [-31.6, -25, 31.6, 15]) : n >= 43 ? [-25, -11.5, 25, 11.5] : [-29, -15, 29, 15], c = [[E[0], E[1]], [E[2], E[1]], [E[2], E[3]], [E[0], E[3]]];
    FC.forEach(([f]) => { const i = { S: 0, E: 1, N: 2, W: 3 }[f], A = c[i], B = c[(i + 1) % 4]; face([P(A[0], A[1], l.z0), P(B[0], B[1], l.z0), P(B[0], B[1], l.z1), P(A[0], A[1], l.z1)], 'rgba(17,17,17,.22)', '#111', 1.1); }); });
  flush();
  return J;
}
/* hit targets and labels for the tower, as svg */
function towerHits(o) {
  const J = m3proj(o), P = J.P, FC = [['S', 0, -1], ['E', 1, 0], ['N', 0, 1], ['W', -1, 0]].filter(f => J.vis(f[1], f[2])), pt = p => p[0].toFixed(1) + ',' + p[1].toFixed(1); let h = '';
  for (let n = 1; n <= 45; n++) { const l = zl(n), E = n <= 8 ? (n >= 7 ? [-31.6, -19, 31.6, 15] : [-31.6, -25, 31.6, 15]) : n >= 43 ? [-25, -11.5, 25, 11.5] : [-29, -15, 29, 15], c = [[E[0], E[1]], [E[2], E[1]], [E[2], E[3]], [E[0], E[3]]];
    FC.forEach(([f]) => { const i = { S: 0, E: 1, N: 2, W: 3 }[f], A = c[i], B = c[(i + 1) % 4]; h += `<path d="M${[P(A[0], A[1], l.z0), P(B[0], B[1], l.z0), P(B[0], B[1], l.z1), P(A[0], A[1], l.z1)].map(pt).join('L')}z" fill="transparent" data-fl="${n}" data-fc="${f}" style="cursor:pointer"/>`; }); }
  return h;
}
/* the canvas the tower is painted on; painted as soon as it is in the page */
let M3JOBS = {}, M3PICK = [];
function m3hit(x, y) { const ins = (h) => { let c = false; for (let i = 0, j = h.length - 1; i < h.length; j = i++) { const a = h[i], b = h[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }; return M3PICK.find(p => ins(p.h)); }
function m3canvas(id, w, h, opts) { if (M3C.cap) { M3C.cap.push(opts); M3C.wh = [w * m3res(), h * m3res()]; return ''; } M3JOBS[id] = opts; queueMicrotask(m3flush); requestAnimationFrame(m3flush); return `<canvas id="${id}" width="${w * m3res()}" height="${h * m3res()}" style="position:absolute;left:0;top:0;width:${w}px;height:${h}px"></canvas>`; }
/* Each tower is kept as a picture once it has been painted, keyed by everything that decides how it looks. A click that only moves the selection
   draws the kept picture and paints the one selected floor over it; the other colourings, view corners and baseline rotations are painted in idle time,
   so the next click finds its picture ready. Anything animated, or being dragged, is painted directly as before. */
const M3C = { map: new Map(), max: 26, q: [], t: 0, cap: null };
const m3res = () => window.M3RES || ((window.devicePixelRatio || 1) > 1.2 ? 2 : 1);   /* canvas pixels per CSS pixel: 2 on dense screens, 1 elsewhere */
const m3anim = j => (j.rings && j.rings.length) || (j.pass && Object.keys(j.pass).length) || M3.drag;
const m3split = j => j.sel && !(j.by === 'systems' && !j.base);
function m3key(j, W, H) { const k = Object.assign({}, j); if (m3split(j)) delete k.sel; return W + 'x' + H + JSON.stringify(k); }
function m3box(j, W, H) { const R = m3res(), s = j.s, kz = j.kz || .92, ky = j.ky || .42, x0 = Math.max(0, Math.floor((j.ox - 60 * s) * R)), x1 = Math.min(W, Math.ceil((j.ox + 60 * s) * R)), y0 = Math.max(0, Math.floor((j.oy - s * (zl(45).z1 + 18) * kz - 6) * R)), y1 = Math.min(H, Math.ceil((j.oy - s * zl(-3).z0 * kz + 60 * s * ky + 6) * R)); return [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)]; }
function m3layer(j, W, H) { const k = m3key(j, W, H); let e = M3C.map.get(k); if (e) { M3C.map.delete(k); M3C.map.set(k, e); return e; }
  const b = m3box(j, W, H), cv = document.createElement('canvas'); cv.width = b[2]; cv.height = b[3]; const c = cv.getContext('2d'), R = m3res(); c.setTransform(R, 0, 0, R, -b[0], -b[1]);
  const keep = M3PICK; paintTower(c, m3split(j) ? Object.assign({}, j, { sel: null }) : j); e = { img: cv, x: b[0], y: b[1], pick: j.pick ? M3PICK : null }; M3PICK = keep;
  M3C.map.set(k, e); while (M3C.map.size > M3C.max) M3C.map.delete(M3C.map.keys().next().value); return e; }
function m3flush() { Object.keys(M3JOBS).forEach(id => { const cv = document.getElementById(id); if (!cv) return; const jobs = M3JOBS[id]; delete M3JOBS[id]; const ctx = cv.getContext('2d'), R = m3res(); ctx.setTransform(R, 0, 0, R, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    jobs.forEach(j => { if (m3anim(j) || window.M3NOCACHE) return paintTower(ctx, j); const e = m3layer(j, cv.width, cv.height); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(e.img, e.x, e.y); ctx.setTransform(R, 0, 0, R, 0, 0); if (e.pick) M3PICK = e.pick;
      if (m3split(j)) paintTower(ctx, Object.assign({}, j, { only: j.sel.n, pick: false, ground: false })); });
    if (!window.M3NOCACHE && !window.M3NOWARM) { clearTimeout(M3C.t); M3C.t = setTimeout(() => m3warm(cv.width, cv.height), 150); } }); }
/* in idle time: the pictures the next click is most likely to need */
function m3warm(W, H) { if (ST.tab !== 'models' || M3.drag || !document.getElementById('m3c') || typeof page !== 'function') return; const was = { by: M3.by, az: M3.az, brot: M3.brot }, want = [];
  const grab = () => { M3C.cap = []; try { page(); } catch (e) {} const g = M3C.cap; M3C.cap = null; return g; };
  const vary = (k, vals) => vals.forEach(v => { if (v === was[k] || v == null || (typeof v === 'number' && isNaN(v))) return; M3[k] = v; grab().forEach(js => js.forEach(j => { if (!m3anim(j) && !M3C.map.has(m3key(j, W, H))) want.push(j); })); M3[k] = was[k]; });
  vary('by', [...document.querySelectorAll('#sheet [data-m3^="by:"]')].map(e => e.dataset.m3.slice(3))); vary('brot', [...document.querySelectorAll('#sheet [data-m3^="brot:"]')].map(e => +e.dataset.m3.slice(5))); vary('az', [...document.querySelectorAll('#m3 [data-az]')].map(e => +e.dataset.az));
  const seen = new Set(); M3C.q = want.filter(j => { const k = m3key(j, W, H); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, M3C.max - 4);
  m3steps(W, H); }
function m3steps(W, H, any) { const step = () => { const j = M3C.q.shift(); if (!j || (ST.tab !== 'models' && !any) || M3.drag) return; const e = m3layer(j, W, H); if (window.createImageBitmap && e.img.getContext) createImageBitmap(e.img).then(b => { e.img = b; }).catch(() => {}); (window.requestIdleCallback || (f => setTimeout(f, 40)))(step); };
  (window.requestIdleCallback || (f => setTimeout(f, 40)))(step); }
/* soon after the page opens, whatever tab is in front: paint the two towers of the Models tab once, so the first visit finds them ready */
setTimeout(() => { if (window.M3NOCACHE || typeof page !== 'function' || ST.tab === 'models') return; const t = ST.tab; let g = []; ST.tab = 'models'; M3C.cap = []; try { page(); } catch (e) {} g = M3C.cap; M3C.cap = null; ST.tab = t;
  if (!M3C.wh) return; M3C.q = [].concat(...g).filter(j => !m3anim(j)); m3steps(M3C.wh[0], M3C.wh[1], true); }, 600);

/* ---------- the selected floor, lifted out at full detail (svg) ---------- */
function plateX(ox, oy, s, az, n, selName, by) {
  const J = m3proj({ ox, oy, s, az }), P = J.P, pt = q => q[0].toFixed(1) + ',' + q[1].toFixed(1), Z = zonesOf(n), FC = [['S', 0, -1], ['E', 1, 0], ['N', 0, 1], ['W', -1, 0]].filter(f => J.vis(f[1], f[2])), th = 1.0, h = 2.6;
  const zs = Z.map(q => ({ q, k: J.near((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 0) })).sort((a, b) => a.k - b.k); let o = '';
  zs.forEach(({ q }) => { const c = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]], on = q[5] === selName, col = by === 'structure' || by === 'source' ? null : zoneFill(n, q, by), cond = COND(q[4]);
    const fill = on ? '#1A1A1A' : col || '#F4F4F2';
    FC.forEach(([f]) => { const i = { S: 0, E: 1, N: 2, W: 3 }[f], A = c[i], B = c[(i + 1) % 4]; o += `<path d="M${[P(A[0], A[1], -th), P(B[0], B[1], -th), P(B[0], B[1], h), P(A[0], A[1], h)].map(pt).join('L')}z" fill="${shadeHex(fill.length === 7 ? fill : '#F4F4F2', f === 'S' || f === 'N' ? .86 : .76)}" stroke="#2B2B2B" stroke-width=".4" ${cond ? '' : 'stroke-dasharray="2 1.5"'} pointer-events="none"/>`; });
    o += `<path d="M${c.map(p => pt(P(p[0], p[1], h))).join('L')}z" fill="${fill}" stroke="#2B2B2B" stroke-width="${on ? 1 : .5}" ${cond ? '' : 'stroke-dasharray="2 1.5"'} data-zn="${q[5]}" style="cursor:pointer"/>`; });
  // keyed notes, the way a drawing does it: a number on each main space, the list beside the plan
  const want = ['Perimeter south 2', 'Perimeter east', 'Perimeter north 2', 'Perimeter west', 'Interior south', 'Interior west', 'Lift lobby', 'Toilets', 'AHU room', 'Electrical and risers', 'Stair A', 'Server room', 'Meeting suite', 'Boardroom',
    'Lobby, double height', 'Food court', 'Kitchens', 'Restaurant', 'Shop 1', 'Loading bay', 'Refuge floor', 'AHU and pump room', 'Sky garden, two storeys', 'Interior south-west', 'Chiller plant', 'Car park'];
  const seen = {}, keys = []; if (selName) seen[selName] = 0;
  const pick = Z.filter(q => (want.includes(q[5]) || q[5] === selName) && !seen[q[5] + '#'] && (seen[q[5] + '#'] = 1));
  pick.sort((a, b2) => (b2[5] === selName) - (a[5] === selName) || want.indexOf(a[5]) - want.indexOf(b2[5])).slice(0, 9).forEach((q, i) => { const a = P((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, h), on = q[5] === selName; keys.push({ i: i + 1, nm: q[5], on, area: Math.round((q[2] - q[0]) * (q[3] - q[1])), tz: q[6] });
    o += `<g pointer-events="none"><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="5.8" fill="#fff" stroke="#111" stroke-width="${on ? 1.4 : .7}"/><text x="${a[0].toFixed(1)}" y="${(a[1] + 2.9).toFixed(1)}" font-size="8" font-weight="600" text-anchor="middle" fill="#111">${i + 1}</text></g>`; });
  return { svg: o, at: P(-25, 0, h), count: Z.filter(q => COND(q[4])).length, all: Z.length, keys };
}

/* ---------- the view ---------- */
const FACEX = { S: 'south', E: 'east', N: 'north', W: 'west', C: 'core', I: 'interior', X: '' };
function selZone() { const Z = zonesOf(M3.sel.n); return Z.find(q => q[5] === M3.sel.z) || Z.find(q => q[6] === M3.sel.f && q[4] === 'office') || Z[0]; }
const zoneNameX = () => { const q = selZone(); return `L${M3.sel.n}, ${q[5].toLowerCase()}`; };
zoneArea = function () { const q = selZone(); return Math.round((q[2] - q[0]) * (q[3] - q[1])); };
const _zoneCardX = zoneCard;
zoneCard = function () { const q = selZone(), f = q[6]; const keep = M3.sel.f; M3.sel.f = f === 'I' || f === 'X' ? 'C' : f; let h = _zoneCardX(); M3.sel.f = keep;
  h = h.replace(/(<p class="q"[^>]*>)[^<]*/, `$1${zoneNameX()}`); h = h.replace(/(<div class="kvr"><span>Activity<\/span><b>)([^<]*)/, `$1${ZNAME.activity[q[4]] || q[4]}`); if (!['S', 'E', 'N', 'W'].includes(f)) h = h.replace(/<div class="kvr"><span>Glass<\/span>.*?<\/b><\/div>/, '');
  return h.replace('</p>', `</p><p class="t2" style="margin:-4px 0 8px">${f === 'X' ? 'Not conditioned; kept in the model for its surfaces' : 'Thermal zone ' + (f === 'I' ? 'interior' : f === 'C' ? 'core' : 'perimeter ' + FACEX[f]) + ', served by ' + ({ tw1: 'its floor’s AHU, VAV', tw2: 'its floor’s AHU, VAV', tw3: 'its floor’s AHU, VAV', tw4: 'its floor’s AHU, VAV', pod: 'the podium AHUs, VAV', ret: 'retail AHUs, constant volume', lob: 'lobby fan coils', crac: 'close-control units', exh: 'exhaust only', plant: 'plant ventilation', none: 'no system' })[sysOf(M3.sel.n, q[4])]}</p>`); };

m3View = function (f) {
  const S = m3State(f), built = S.built, both = true, baseMain = M3.show === 'baseline', cl = v => Math.max(0, Math.min(1, v)), T = (x, y, t, sz, w, c, an) => `<text x="${x}" y="${y}" font-size="${sz || 12}" font-weight="${w || 400}" fill="${c || '#111'}" text-anchor="${an || 'start'}">${t}</text>`, HH = 640;
  const by = ['activity', 'zones', 'structure', 'systems', 'source'].includes(M3.by) ? M3.by : 'activity';
  const made = [['Thermal zones', ZCOUNT, 1], ['Spaces', ZLV.reduce((a, l) => a + zonesOf(l.n).length, 0), 0], ['Surfaces', 9718, 0], ['Windows', 2214, 2], ['Systems and plant', 152, 4], ['Schedules', 46, 3]], cnt = made.map(m => Math.round(m[1] * S.p[m[2]])), tot = cnt.reduce((a, b) => a + b, 0), all = made.reduce((a, m) => a + m[1], 0);
  let h = T(0, 20, built ? 'Proposed model' : 'Made so far', 13, 600) + T(0, 37, built ? nf(all) + ' objects' : nf(tot) + ' of ' + nf(all) + ' objects', 11.5, 400, '#6B6B6B');
  made.forEach((m, i) => { const y = 66 + i * 32; h += T(0, y, m[0], 12.5) + T(176, y, nf(cnt[i]), 12.5, 600, '#111', 'end') + `<rect x="0" y="${y + 7}" width="176" height="2" fill="#DADAD8"/><rect x="0" y="${y + 7}" width="${(176 * cnt[i] / m[1]).toFixed(1)}" height="2" fill="#111"/>`; });
  if (!built) { h += T(0, 280, 'Five passes, each a little', 11.5, 400, '#6B6B6B') + T(0, 295, 'behind the one before', 11.5, 400, '#6B6B6B');
    M3N.forEach((m, i) => { const y = 322 + i * 26, v = S.p[i]; h += T(0, y, (i + 1) + '　' + m[1], 12, v > 0 && v < 1 ? 600 : 400, v > 0 ? '#111' : '#A3A3A3') + T(176, y, v >= 1 ? 'done' : v > 0 ? 'L' + Math.min(45, Math.max(1, Math.ceil(v * 46))) : '', 11.5, 400, v >= 1 ? '#6B6B6B' : '#EE5019', 'end') + `<rect x="0" y="${y + 6}" width="176" height="2" fill="#ECECEA"/><rect x="0" y="${y + 6}" width="${(176 * v).toFixed(1)}" height="2" fill="${v >= 1 ? '#111' : '#EE5019'}"/>`; }); }
  else { const pal = by === 'zones' ? ZCOLOR.zones : by === 'systems' ? ZCOLOR.systems : ZCOLOR.activity, nm = by === 'zones' ? ZNAME.zones : by === 'systems' ? ZNAME.systems : ZNAME.activity;
    const keys = by === 'systems' ? [] : by === 'activity' ? ['office', 'meet', 'retail', 'fnb', 'lobby', 'llob', 'wc', 'ahu', 'elec', 'server', 'plant', 'stair', 'park'] : by === 'zones' ? ['S', 'E', 'N', 'W', 'I', 'C', 'X'] : by === 'systems' ? ['tw1', 'tw2', 'tw3', 'tw4', 'pod', 'ret', 'lob', 'crac', 'exh', 'plant'] : [];
    h += T(0, 270, by === 'systems' ? 'Systems, as modelled' : by === 'structure' ? 'Structure' : by === 'source' ? 'Where each value came from' : 'Coloured by ' + (by === 'zones' ? 'thermal zone' : by === 'systems' ? 'air system' : 'activity'), 11.5, 600, '#3D3D3D');
    if (keys.length) h += keys.map((k, i) => `<rect x="0" y="${282 + i * 18}" width="11" height="11" fill="${k === 'X' ? '#fff' : rgba(pal[k], .55)}" stroke="rgba(17,17,17,.45)" stroke-width=".6" ${k === 'X' || k === 'stair' || k === 'park' ? 'stroke-dasharray="2 1.5"' : ''}/>` + T(18, 292 + i * 18, nm[k], 11, 400, '#3D3D3D')).join('');
    else if (by === 'systems') h += [['Supply air duct', MEPC.sa], ['VAV box', MEPC.vav], ['Slot diffuser', MEPC.diff], ['Toilet exhaust', MEPC.ex], ['Chilled water, supply', MEPC.chs], ['Chilled water, return', MEPC.chr], ['Condenser water', MEPC.cw], ['Sprinkler main', MEPC.sp], ['AHU, chiller, exchanger', MEPC.eq]].map((r, i) => `<rect x="0" y="${282 + i * 18}" width="11" height="11" fill="${r[1]}"/>` + T(18, 292 + i * 18, r[0], 11, 400, '#3D3D3D')).join('');
    else if (by === 'structure') h += [['Concrete core, B3 to L45', 'rgba(120,120,116,.4)'], ['Composite columns, 8.3 m', '#333'], ['Outrigger belts, L27 and L45', '#333'], ['Transfer at L8', '#333']].map((r, i) => `<rect x="0" y="${282 + i * 18}" width="11" height="11" fill="${r[1]}"/>` + T(18, 292 + i * 18, r[0], 11, 400, '#3D3D3D')).join('');
    else h += [['From a drawing or a schedule', '#E2E2E0'], ['Waiting for you', '#EE5019']].map((r, i) => `<rect x="0" y="${282 + i * 18}" width="11" height="11" fill="${r[1]}"/>` + T(18, 292 + i * 18, r[0], 11, 400, '#3D3D3D')).join(''); }
  const showP = true, showB = true, px = 204, pw = both ? 524 : (showP ? 700 : 0), bx = both ? 740 : 204, bw = both ? 164 : 700;
  const jobs = [];
  if (showP) { const s = 2.5, ox = px + (both ? 168 : 250), oy = 528, o = { ox, oy, s, az: M3.az, rot: BLD.rot, fins: !baseMain, pick: built && !baseMain, base: baseMain, pass: S.pass, rings: S.rings, by, sel: built ? M3.sel : null, ground: true, top: S.pass ? Math.min(46, S.pass.mass) : 46 }; jobs.push(o);
    const P = m3proj(o).P;
    h += `<rect x="${px}.5" y=".5" width="${pw}" height="${HH - 1}" rx="4" fill="none" stroke="#DADAD8"/>` + T(px + 14, 22, baseMain ? 'Baseline, 0°' : built ? 'As designed' : 'As designed, being built', 13, 600) + T(px + 14, 39, baseMain ? 'the same zones; 40% glass, no fins, System 8' : built ? nf(ZCOUNT) + ' thermal zones on 48 levels; 58% glass, fins south and west' : 'information is laid on floor by floor, pass after pass', 11.5, 400, '#6B6B6B');
    h += `<g id="m3t">${built ? `<rect x="${px + 40}" y="60" width="300" height="${HH - 90}" fill="transparent" style="cursor:crosshair"/><path id="m3hov" d="" fill="rgba(238,80,25,.16)" stroke="#EE5019" stroke-width="1.2" pointer-events="none"/>` : ''}</g>`;
    { const DL = [[-3, '−10.8', 'B3'], [1, '±0.0', 'L1'], [4, '+16.5', 'L4'], [9, '+39.0', 'L9'], [27, '+114.6', 'L27'], [45, '+190.2', 'L45']], xl = px + 16;
      DL.forEach(([n, z, nm]) => { if (!built && n > (S.pass ? S.pass.mass : 46)) return; const l = zl(n), q = P(-31.6, 15, l.z0), y = q[1]; h += `<path d="M${xl + 44},${y.toFixed(1)}H${(q[0] - 4).toFixed(1)}" stroke="#C9C9C6" stroke-width=".6" stroke-dasharray="2 2"/><path d="M${xl + 40},${(y - 3).toFixed(1)}l4,3l-4,3z" fill="#6B6B6B"/>` + T(xl, y - 3, nm, 10.5, 600, '#3D3D3D') + T(xl, y + 9, z, 9.5, 400, '#8C8C8A'); }); }
    S.rings.forEach(r => { if (!r[0]) return; const l = zl(Math.min(45, r[1])), q = P(29, -15, (l.z0 + l.z1) / 2); h += `<path d="M${(q[0] + 5).toFixed(1)},${q[1].toFixed(1)}H${(px + pw - 108).toFixed(1)}" stroke="#111" stroke-width=".9"/>` + T(px + pw - 102, q[1] + 4, r[0], 11.5, 600, '#EE5019') + T(px + pw - 14, q[1] + 4, 'L' + Math.min(45, r[1]), 11.5, 400, '#6B6B6B', 'end'); });
    { const na = P(0, 9, 0), nb = P(0, 0, 0), ang = Math.atan2(na[1] - nb[1], na[0] - nb[0]) * 180 / Math.PI + 90, nx = px + 30, ny = 84; h += `<g transform="translate(${nx},${ny}) rotate(${ang.toFixed(1)})"><circle r="11" fill="#fff" stroke="#8C8C8A" stroke-width=".7"/><path d="M0,-9L4,5L0,2L-4,5z" fill="#2B2B2B"/></g>` + T(nx, ny - 16, 'N', 9.5, 600, '#3D3D3D', 'middle'); }
    if (built) { h += ['SW', 'SE', 'NE', 'NW'].map((c, i) => { const on = Math.round(((M3.az - 38) % 360 + 360) % 360 / 90) % 4 === i; return `<g data-az="${38 + i * 90}" style="cursor:pointer"><rect x="${px + pw - 116 + i * 26}" y="10" width="26" height="20" fill="${on ? '#111' : '#fff'}" stroke="#DADAD8"/><text x="${px + pw - 103 + i * 26}" y="24" text-anchor="middle" font-size="11" fill="${on ? '#fff' : '#3D3D3D'}">${c}</text></g>`; }).join('');
      if (!S.rings.length) { const q = selZone(), sysv = by === 'systems', ps = sysv ? (both ? 3.2 : 3.8) : both ? 3.2 : 3.6, cxp = px + pw - (both ? 112 : 160), cyp = both ? 150 : 175, pl = by === 'systems' ? { svg: plateMEP(cxp, cyp + 6, ps, M3.az, M3.sel.n, false), at: m3proj({ ox: cxp, oy: cyp + 6, s: ps, az: M3.az }).P(-25, 0, 0), all: zonesOf(M3.sel.n).length, count: zonesOf(M3.sel.n).filter(z => COND(z[4])).length, keys: (() => { const m = mepOf(M3.sel.n, true), nB = c => m.B.filter(b => b[6] === c).length; return [['AHU-' + String(M3.sel.n).padStart(2, '0'), '1'], ['VAV boxes', nB(MEPC.vav)], ['Slot diffusers', nB(MEPC.diff)], ['Supply duct runs', nB(MEPC.sa) + nB(MEPC.saT)], ['Exhaust duct runs', nB(MEPC.ex)], ['Sprinkler lines', m.Pp.filter(q => q[1] === MEPC.sp || q[1] === '#EBA19C').length], ['Chilled water taps', 2]].map((r, i) => ({ i: i + 1, nm: r[0], on: i === 0, area: r[1], unit: '' })); })() } : plateX(cxp, cyp, ps, M3.az, M3.sel.n, q[5], by), l = zl(M3.sel.n), fp = P((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, (l.z0 + l.z1) / 2), lx = cxp - (both ? 96 : 140);
        h += `<path d="M${fp[0].toFixed(1)},${fp[1].toFixed(1)}L${pl.at[0].toFixed(1)},${pl.at[1].toFixed(1)}" stroke="#EE5019" stroke-width=".8" stroke-dasharray="3 2" fill="none"/><circle cx="${fp[0].toFixed(1)}" cy="${fp[1].toFixed(1)}" r="2.4" fill="#EE5019"/>`
          + T(lx, 62, `L${M3.sel.n}, lifted out`, 11.5, 600) + T(lx, 76, by === 'systems' ? 'its ducts and pipes, drawn large below' : `${pl.all} spaces, ${pl.count} thermal zones`, 10.5, 400, '#6B6B6B') + pl.svg;
        const ky = cyp + (both ? 92 : 104); pl.keys.forEach((k, i) => { const y = ky + i * 17; h += `<g data-zn="${k.nm}" style="cursor:pointer"><rect x="${lx - 4}" y="${y - 11}" width="${both ? 200 : 290}" height="16" fill="${k.on ? '#F4F4F3' : 'transparent'}"/><circle cx="${lx + 5}" cy="${y - 3}" r="5.6" fill="${k.on ? '#111' : '#fff'}" stroke="#111" stroke-width=".7"/><text x="${lx + 5}" y="${y}" font-size="7.5" font-weight="600" text-anchor="middle" fill="${k.on ? '#fff' : '#111'}" font-family="Instrument Sans,sans-serif">${k.i}</text>`
          + T(lx + 16, y + 1, k.nm.replace(', double height', '').replace(', two storeys', ''), 11, k.on ? 600 : 400, '#111') + T(lx + (both ? 190 : 280), y + 1, k.unit === '' ? String(k.area) : nf(k.area) + ' m²', 10, 400, '#6B6B6B', 'end') + '</g>'; });
        // the stacking plan: every floor type, how many zones each holds; click one to lift it out
        const SP = [[46, 46, 'Roof', 'cooling towers, plant', 0], [45, 45, 'L45', 'plant and refuge', 45], [43, 44, 'L43–44', 'offices, boardroom', 43], [35, 42, 'L35–42', 'offices', 38], [33, 34, 'L33–34', 'offices, sky garden', 33], [28, 32, 'L28–32', 'offices', 31], [27, 27, 'L27', 'plant and refuge', 27], [13, 26, 'L13–26', 'offices, meeting suites', 22], [12, 12, 'L12', 'offices, server room', 12], [9, 11, 'L9–11', 'offices', 10], [4, 8, 'L4–8', 'podium offices', 5], [1, 3, 'L1–3', 'lobby, retail, F&B', 1], [-3, -1, 'B3–B1', 'car park, chiller plant', -3]];
        const sy = ky + 9 * 17 + 16, rowH = 15.5, wdt = both ? 200 : 290; h += T(lx - 4, sy, 'Stacking plan', 11.5, 600) + T(lx - 4 + wdt, sy, 'zones', 10, 400, '#6B6B6B', 'end');
        SP.forEach(([a, b2, nm, what, pick], i) => { const y = sy + 8 + i * rowH, cnt = ZLV.filter(l => l.n >= a && l.n <= b2).reduce((s2, l) => s2 + zonesOf(l.n).filter(q => COND(q[4])).length, 0), on = M3.sel.n >= a && M3.sel.n <= b2, bw2 = Math.min(1, cnt / 360) * 46;
          h += `<g ${pick ? `data-pick="${pick}" style="cursor:pointer"` : ''}><rect x="${lx - 4}" y="${y}" width="${wdt}" height="${rowH - 1.5}" fill="${on ? '#F4F4F3' : 'transparent'}"/><path d="M${lx - 4},${y + rowH - 1}H${lx - 4 + wdt}" stroke="#ECECEA"/>` + T(lx, y + 10.5, nm, 10, on ? 600 : 400, on ? '#EE5019' : '#111') + T(lx + 50, y + 10.5, what, 10, 400, '#6B6B6B')
            + (cnt ? T(lx - 4 + wdt, y + 10.5, cnt, 10, 400, '#3D3D3D', 'end') : '') + '</g>'; }); }
      h += T(px + 14, HH - 12, 'drag to turn; point at a zone to see it, click to select it', 11, 400, '#6B6B6B');
      if (by === 'source' && ST.ch === 'B' && open('drawings').length) { const p = P(0, -15, zl(22).z0 + 2); h += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="#EE5019" stroke="#fff"/>`; } } }
  if (showB) { const any = S.base.some(q => q > 0);
    h += `<rect x="${bx}.5" y=".5" width="${bw}" height="${HH - 1}" rx="4" fill="none" stroke="${any ? '#DADAD8' : '#ECECEA'}" ${any ? '' : 'stroke-dasharray="4 3"'}/>` + T(bx + 14, 22, 'Baseline, derived by rule', 13, any ? 600 : 400, any ? '#111' : '#A3A3A3') + T(bx + 14, 39, any ? (both ? 'same zones, 40% glass' : 'same zones; 40% glass, no fins; four turns') : (both ? 'after the proposed' : 'starts when the proposed model is complete'), 11.5, 400, any ? '#6B6B6B' : '#A3A3A3');
    [0, 90, 180, 270].forEach((r, i) => { const q = S.base[i]; if (q <= 0) return; const s = both ? .62 : 1.45, x = both ? bx + 44 + (i % 2) * 80 : bx + 96 + i * 168, y = both ? 262 + Math.floor(i / 2) * 290 : 540, u = v => Math.floor(46 * cl(v));
      const ps = q >= 1 ? null : { mass: u(q * 2.2), zones: u(q * 2.2 - .5), glass: u(q * 2.2 - 1.2), shade: u(q * 2.2 - 1.2), sys: u(q * 2.2 - 1.2) }, rg = S.brk >= 0 ? [['', Math.ceil(cl(S.brk * 1.5 - i * .14) * 45)]].filter(v => v[1] > 0 && v[1] < 45) : ps ? [['', Math.max(1, ps.mass)]].filter(v => v[1] < 46 && v[1] > 1) : [];
      jobs.push({ ox: x, oy: y, s, az: 38, rot: BLD.rot + r, fins: false, pass: ps, rings: rg, by: by === 'source' || by === 'structure' ? 'activity' : by, base: true, top: ps ? Math.min(46, ps.mass) : 46 });
      h += T(x, y + (both ? 24 : 44), r + '°', 11.5, q >= 1 ? 600 : 400, baseMain && r === 0 ? '#EE5019' : '#3D3D3D', 'middle'); }); }
  return `<div class="m3wrap" style="position:relative;width:904px;height:${HH}px">${m3canvas('m3c', 904, HH, jobs)}<svg id="m3" viewBox="0 0 904 ${HH}" width="904" height="${HH}" font-family="Instrument Sans,sans-serif" style="position:absolute;left:0;top:0;display:block;user-select:none">${h}</svg></div>`;
};
/* clicks: a space on the lifted-out floor; a floor keeps the same kind of space when it has one */
document.addEventListener('click', e => { const pk = e.target.closest('#m3 [data-pick]'); if (pk) { const n = +pk.dataset.pick, Z = zonesOf(n), keep = Z.find(q => q[5] === M3.sel.z) || Z.find(q => q[4] === 'office') || Z[0]; M3.sel = { n, z: keep[5], f: keep[6] }; e.stopPropagation(); return renderAll(true); }
  const el = e.target.closest('#m3 [data-zn]'); if (el) { M3.sel = { n: M3.sel.n, z: el.dataset.zn, f: (zonesOf(M3.sel.n).find(q => q[5] === el.dataset.zn) || [])[6] || 'C' }; e.stopPropagation(); return renderAll(true); }
  const fl = e.target.closest('#m3 [data-fl]'); if (fl && !M3.moved) { const n = +fl.dataset.fl, Z = zonesOf(n), keep = Z.find(q => q[5] === M3.sel.z) || Z.find(q => q[6] === fl.dataset.fc && q[4] !== 'refuge') || Z[0]; M3.sel = { n, z: keep[5], f: keep[6] }; e.stopPropagation(); return renderAll(true); } }, true);
if (!M3.sel.z) M3.sel = { n: 22, z: 'Perimeter south 2', f: 'S' };
if (!['activity', 'zones', 'structure', 'systems', 'source'].includes(M3.by)) M3.by = 'activity';
/* the colour switch offers the new modes */
const _modelsPageX = modelsPage;
modelsPage = function (f) { const r = _modelsPageX(f); r.html = r.html.replace(/<span class="seg">(<span data-m3="show:[^]*?)<\/span><\/span>/, () => `<span class="seg">${[['proposed', 'Proposed'], ['baseline', 'Baseline']].map(([k, t2]) => `<span data-m3="show:${k}" class="${(M3.show === 'baseline' ? 'baseline' : 'proposed') === k ? 'on' : ''}">${t2}</span>`).join('')}</span>`).replace('Both models, side by side', 'The model'); if (f >= 1) { const i = r.html.indexOf('<div class="sec"', r.html.indexOf('<div class="sec"') + 30), v = M3.close || 'floor', nn = M3.sel.n, sg = `<span class="seg">${[['floor', `L${nn} up close`], ['riser', 'Riser diagram']].map(([k2, t2]) => `<span data-m3="close:${k2}" class="${v === k2 ? 'on' : ''}">${t2}</span>`).join('')}</span>`;
  const sub = v === 'riser' ? 'chilled water, condenser water and air, every level' : { activity: 'every space, by activity', zones: 'every thermal zone', structure: 'columns, core walls and beams', systems: 'above the ceiling: ducts, pipes and plant', source: 'every space, and where its values came from' }[M3.by] || '';
  const sec = `<div class="sec"><header><b><i>2</i>Up close</b><span>${sub}</span></header><div class="tool" style="margin-top:8px">${sg}</div><div style="margin-top:8px;height:660px">${v === 'riser' ? riserSvg() : `<svg viewBox="0 0 904 660" width="904" height="660" style="display:block" font-family="Instrument Sans,sans-serif">${floorBig(nn, M3.by)}</svg>`}</div></div>`;
  r.html = i > 0 ? r.html.slice(0, i) + sec + r.html.slice(i).replace('<i>2</i>', '<i>3</i>') : r.html + sec; }
  r.html = r.html.replace(/<span class="seg">(<span data-m3="by:[^]*?)<\/span><\/span>/, () => `<span class="seg">${[['activity', 'Activity'], ['zones', 'Zones'], ['structure', 'Structure'], ['systems', 'Systems'], ['source', 'Source']].map(([k, t]) => `<span data-m3="by:${k}" class="${M3.by === k ? 'on' : ''}">${t}</span>`).join('')}</span>`).replace(/<span class="sp"><\/span><span>.*?90 floors on two faces, each opens its zone<\/span>/, ''); return r; };

/* hovering a zone outlines it; clicking selects it, the way a thermal model is picked: a whole zone, not a face */
document.addEventListener('pointermove', e => { if (M3.drag) return; const svg = e.target.closest && e.target.closest('#m3'); const hov = document.getElementById('m3hov'); if (!hov) return; if (!svg || !e.target.closest('#m3t')) { hov.setAttribute('d', ''); return; }
  const r = svg.getBoundingClientRect(), k = 904 / r.width, hit = m3hit((e.clientX - r.left) * k, (e.clientY - r.top) * k); hov.setAttribute('d', hit ? 'M' + hit.h.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'z' : '');
  const tip = document.getElementById('m3tip'); if (tip) { tip.textContent = hit ? `L${hit.n}, ${hit.z.toLowerCase()}` : ''; tip.setAttribute('x', ((e.clientX - r.left) * k + 12).toFixed(0)); tip.setAttribute('y', ((e.clientY - r.top) * k - 10).toFixed(0)); } });
document.addEventListener('click', e => { const t = e.target.closest('#m3 #m3t'); if (!t || M3.moved) return; const svg = t.closest('#m3'), r = svg.getBoundingClientRect(), k = 904 / r.width, hit = m3hit((e.clientX - r.left) * k, (e.clientY - r.top) * k); if (!hit) return;
  const q = zonesOf(hit.n).find(z => z[5] === hit.z); M3.sel = { n: hit.n, z: hit.z, f: q ? q[6] : 'C' }; e.stopPropagation(); renderAll(true); }, true);
if (M3.show === 'both') M3.show = 'proposed';

/* the selected floor at full size, drawn in the colour mode the tower is in */
function floorBig(n, by) {
  if (by === 'systems') return plateMEP(452, 300, 11, M3.az, n >= 4 && n <= 44 && n !== 27 ? n : 22, true);
  const J = m3proj({ ox: 458, oy: by === 'structure' ? 300 : 276, s: by === 'structure' ? 11 : 11.6, az: M3.az, ky: .6, kz: .8 }), P = J.P, pt = q => q[0].toFixed(1) + ',' + q[1].toFixed(1), FC = [['S', 0, -1], ['E', 1, 0], ['N', 0, 1], ['W', -1, 0]].filter(f => J.vis(f[1], f[2])), Z = zonesOf(n), H = by === 'structure' ? 4.2 : .35;
  let o = '', lab = ''; floorBig.bx = [];
  if (by === 'structure') { partsOf(n).filter(p => !p[4]).forEach(p => { o += `<path d="M${[[p[0], p[1]], [p[2], p[1]], [p[2], p[3]], [p[0], p[3]]].map(q => pt(P(q[0], q[1], 0))).join('L')}z" fill="#E9E9E6" stroke="#8C8C8A" stroke-width=".6"/>`; });
    const items = { B: [], Pp: [] }, cols = []; for (let x = -25; x <= 25.01; x += 50 / 6) cols.push([x, -15], [x, 15]); [-5, 5].forEach(y => cols.push([-25, y], [25, y]));
    cols.forEach(([x, y]) => items.B.push([x - .6, y - .6, 0, x + .6, y + .6, H, '#7E7E7A']));
    [[-13, -5, 13, -4.4], [-13, 8.4, 13, 9], [-13, -5, -12.4, 9], [12.4, -5, 13, 9], [-6.3, 2, -5.7, 9], [-1.3, 2, -.7, 9]].forEach(w => items.B.push([w[0], w[1], 0, w[2], w[3], H, '#A9A9A5']));
    [-15, 15].forEach(y => items.B.push([-25, y - .3, H - .9, 25, y + .3, H, '#C4C4C0'])); cols.filter(c => Math.abs(c[1]) === 15 && Math.abs(c[0]) < 14).forEach(([x, y]) => items.B.push([x - .25, y < 0 ? y : 9, H - .9, x + .25, y < 0 ? -5 : y, H, '#C4C4C0']));
    mepDraw(J, items, svgSink && { poly: (pts, fill, a) => { o += `<path d="M${pts.map(pt).join('L')}z" fill="${fill}" stroke="rgba(17,17,17,.35)" stroke-width=".4"/>`; }, path: () => {} });
    const L = (x, y, z, t2, dx, dy) => { const a = P(x, y, z), e2 = [a[0] + dx, a[1] + dy]; lab += `<path d="M${pt(a)}L${pt(e2)}H${(e2[0] + (dx > 0 ? 8 : -8)).toFixed(1)}" stroke="#6B6B6B" stroke-width=".6" fill="none"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="1.6" fill="#111"/><text x="${(e2[0] + (dx > 0 ? 11 : -11)).toFixed(1)}" y="${(e2[1] + 4).toFixed(1)}" font-size="12" fill="#111" text-anchor="${dx > 0 ? 'start' : 'end'}">${t2}</text>`; };
    L(-25, -15, H, 'composite column, 1,200 square', -60, -40); L(0, -15, H - .4, 'edge beam, 900 deep', -30, 70); L(-13, 2, H, 'concrete core, 600 walls', -120, -90); L(25, 5, H, 'perimeter column on grid 7/C', 60, -30); L(0, 9, H - .4, 'floor beam to the core', 80, -80);
    /* grid lines with their bubbles, as on the structural plans: numbers along the long side, letters along the short side */
    { const gx = [], gy = [-15, -5, 5, 15], near = J.vis(0, -1) ? -1 : 1, side = J.vis(-1, 0) ? -1 : 1; for (let x = -25; x <= 25.01; x += 50 / 6) gx.push(x);
      const bub = (q, t) => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="8" fill="#fff" stroke="#111" stroke-width=".8"/><text x="${q[0].toFixed(1)}" y="${(q[1] + 3.9).toFixed(1)}" font-size="11" font-weight="600" fill="#111" text-anchor="middle" class="gridtag">${t}</text>`;
      gx.forEach((x, i) => { lab += `<path d="M${pt(P(x, near * 15.8, 0))}L${pt(P(x, near * 19.4, 0))}" stroke="#111" stroke-width=".6" stroke-dasharray="6 2 1 2"/>` + bub(P(x, near * 20.3, 0), i + 1); });
      gy.forEach((y, i) => { lab += `<path d="M${pt(P(side * 25.8, y, 0))}L${pt(P(side * 29.4, y, 0))}" stroke="#111" stroke-width=".6" stroke-dasharray="6 2 1 2"/>` + bub(P(side * 30.3, y, 0), 'ABCD'[i]); }); }
    return o + lab; }
  const zs = Z.map(q => ({ q, k: J.near((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 0) })).sort((a, b) => a.k - b.k), sel = M3.sel.n === n ? M3.sel.z : null;
  zs.forEach(({ q }) => { const c = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]], on = q[5] === sel, col = zoneFill(n, q, by === 'source' ? 'activity' : by), cond = COND(q[4]), fill = on ? '#1A1A1A' : col ? mixHex(col, '#FFFFFF', .25) : '#F4F4F2';
    FC.forEach(([f]) => { const i = { S: 0, E: 1, N: 2, W: 3 }[f], A = c[i], B = c[(i + 1) % 4]; o += `<path d="M${[P(A[0], A[1], 0), P(B[0], B[1], 0), P(B[0], B[1], H), P(A[0], A[1], H)].map(pt).join('L')}z" fill="${shadeHex(fill, f === 'S' || f === 'N' ? .84 : .74)}" stroke="#3D3D3D" stroke-width=".5" ${cond ? '' : 'stroke-dasharray="3 2"'} pointer-events="none"/>`; });
    o += `<path d="M${c.map(p => pt(P(p[0], p[1], H))).join('L')}z" fill="${fill}" stroke="#2B2B2B" stroke-width="${on ? 1.2 : .6}" ${cond ? '' : 'stroke-dasharray="3 2"'} data-zn="${q[5]}" style="cursor:pointer"/>`;
    const ctr = P((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, H), w = Math.min(Math.abs(P(q[2], q[1], H)[0] - P(q[0], q[3], H)[0]), Math.abs(P(q[2], q[3], H)[0] - P(q[0], q[1], H)[0])), nm = q[5].replace(', double height', '').replace(', two storeys', '').replace('Perimeter ', '').replace('Interior ', 'interior ');
    const bx0 = [ctr[0] - nm.length * 3.2, ctr[1] - 13, ctr[0] + nm.length * 3.2, ctr[1] + 16], clash = (floorBig.bx = floorBig.bx || []).some(b => b[0] < bx0[2] && b[2] > bx0[0] && b[1] < bx0[3] && b[3] > bx0[1]); const fits = nm.length * 6.2 < w * .9 && !clash; if (fits) floorBig.bx.push(bx0); if (fits) lab += `<text x="${ctr[0].toFixed(1)}" y="${(ctr[1] - 1).toFixed(1)}" font-size="12" font-weight="${on ? 600 : 500}" fill="${on ? '#fff' : '#111'}" text-anchor="middle" pointer-events="none">${nm}</text><text x="${ctr[0].toFixed(1)}" y="${(ctr[1] + 13).toFixed(1)}" font-size="11" fill="${on ? '#D0D0CD' : '#3D3D3D'}" text-anchor="middle" pointer-events="none">${nf(Math.round((q[2] - q[0]) * (q[3] - q[1])))} m²</text>`; });
  return o + lab;
}
