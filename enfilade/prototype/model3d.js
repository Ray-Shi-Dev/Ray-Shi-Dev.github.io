/* The tower as geometry: 45 floors, each a core and four perimeter zones. One description feeds this view and the drawings.
   Projection is done here, so every face can be turned, coloured and clicked; no library, works from a double-click. */
const BLD = { pod: { w: 63.2, d: 40, hs: [5.5, 5.5, 5.5, 4.5, 4.5, 4.5, 4.5, 4.5] }, tow: { w: 58, d: 30, n: 37, h: 4.2 }, plant: [27, 45], rot: 12, gx: [0, 9, 18, 29, 40, 49, 58], gy: [0, 10.5, 19.5, 30] };
const LVL = (() => { let z = 0; const o = []; BLD.pod.hs.forEach((h, i) => { o.push({ n: i + 1, z0: z, z1: z + h, act: i < 3 ? 'retail' : 'podium', B: BLD.pod }); z += h; });
  for (let i = 0; i < BLD.tow.n; i++) { const n = 9 + i; o.push({ n, z0: z, z1: z + BLD.tow.h, act: BLD.plant.includes(n) ? 'plant' : 'office', B: BLD.tow }); z += BLD.tow.h; } return o; })();
const M3 = { az: 38, by: 'activity', show: 'both', sel: { n: 22, f: 'S' }, drag: null };
const FACE = { S: 'south', E: 'east', N: 'north', W: 'west', C: 'core' };
const shadeHex = (h, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
/* The building as solid boxes, level by level. Plan axes: x east, y north, in metres, the tower centred on the origin.
   A part is [x0, y0, x1, y1] for a full-height piece of a floor, or [x0, y0, x1, y1, {zo, h, k}] for something standing on it. */
const M3X = { canopy: '#4A4A48', green: '#A9BFA4', glass: '#A9BCC6', plantbox: '#D6D6D3', screen: '#BDBDBA', ct: '#C9C9C6' };
const M3TONE = { activity: { office: '#CBD9E1', podium: '#D4DFCC', retail: '#EBD8C2', plant: '#B3B3AF' }, construction: { office: '#DADAD7', podium: '#DADAD7', retail: '#C9BEAD', plant: '#8F8F8C' }, system: ['#E8CDB9', '#CFDAC4', '#E3EBEE', '#C3D3D9', '#A3BBC5', '#84A3B0'] };
function partsOf(n) {
  if (n <= 2) return [[-31.6, -25, -11, 15], [-11, -21, 11, 15], [11, -25, 31.6, 15], [-39, -12, -31.6, 10]].concat(n === 1 ? [[-11, -28.5, 11, -21.2, { zo: 4.6, h: .5, k: 'canopy' }]] : []);   // entrance set back two storeys under a canopy; loading bay on the west
  if (n <= 6) return [[-31.6, -25, 31.6, 15]];
  if (n === 7) return [[-31.6, -19, 31.6, 15], [-28, -24, -13, -21.4, { h: 1, k: 'green' }], [-7.5, -24, 7.5, -21.4, { h: 1, k: 'green' }], [13, -24, 28, -21.4, { h: 1, k: 'green' }]];
  if (n === 8) return [[-25.6, -19, 31.6, 15], [-30.4, -17, -27.6, 13, { h: 1, k: 'green' }]];
  if (n === 33 || n === 34) return [[-16, -15, 25, 15], [-25, -8, -16, 15], [-29, -8, -25, 11.5], [25, -11.5, 29, 11.5], [-9, 15, 9, 18]].concat(n === 33 ? [[-24, -14, -17.5, -9.5, { h: .8, k: 'green' }]] : []);   // sky garden cut out of the south-west corner
  if (n >= 43 && n <= 45) return [[-25, -11.5, 25, 11.5]];
  if (n === 46) return [[-8, -5, 8, 5, { h: 5.6, k: 'plantbox' }], [-23, -9, -12, 9, { h: 2.6, k: 'screen' }], [12, -9, 23, -5, { h: 2.2, k: 'screen' }]].concat([0, 1, 2, 3].map(i => [11 + i * 3.4, 3.5, 13.8 + i * 3.4, 7.5, { h: 3.8, k: 'ct' }]));
  return [[-25, -15, 25, 15], [-29, -11.5, -25, 11.5], [25, -11.5, 29, 11.5], [-9, 15, 9, 18]].concat(n === 9 ? [[-21, -18.4, 21, -16, { h: .9, k: 'glass' }]] : []);
}
const mixHex = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
function towerSvg(o) {
  const be = (233 - (o.az - 38) - ((o.rot == null ? BLD.rot : o.rot) - BLD.rot)) * Math.PI / 180, cx = Math.sin(be), cy = Math.cos(be), rx = -cy, ry = cx, s = o.s, ky = .42, kz = .92, by = o.by || 'activity', fine = s >= 1.2;
  const P = (x, y, z) => [o.ox + s * (x * rx + y * ry), o.oy - s * z * kz + s * (x * cx + y * cy) * ky], pt = p => p[0].toFixed(1) + ',' + p[1].toFixed(1), Q = (a, b, c, d) => 'M' + pt(a) + 'L' + pt(b) + 'L' + pt(c) + 'L' + pt(d) + 'z';
  const U = Object.assign({ mass: 46, zones: 46, glass: 46, shade: 46, sys: 46 }, o.pass || {}), top = Math.min(46, U.mass), ZT = LVL[44].z1, rings = {}; (o.rings || []).forEach(r => { rings[r[1]] = r[0]; });
  const FC = [['S', 0, -1], ['E', 1, 0], ['N', 0, 1], ['W', -1, 0]].filter(f => f[1] * cx + f[2] * cy > 1e-6);
  const behind = (A, B) => A[2] <= B[0] + 1e-6 ? cx > 0 : B[2] <= A[0] + 1e-6 ? cx < 0 : A[3] <= B[1] + 1e-6 ? cy > 0 : B[3] <= A[1] + 1e-6 ? cy < 0 : false;
  const order = ps => { const rest = ps.slice(), out = []; while (rest.length) { let i = rest.findIndex(a => !rest.some(b => b !== a && behind(b, a))); if (i < 0) i = 0; out.push(rest.splice(i, 1)[0]); } return out; };
  const span = (f, p, full) => { const ns = f === 'S' || f === 'N', a = ns ? p[0] : p[1], b = ns ? p[2] : p[3]; let iv = [[a, b]];
    if (!p[4]) full.forEach(q => { if (q === p) return; const touch = f === 'S' ? q[3] === p[1] : f === 'N' ? q[1] === p[3] : f === 'E' ? q[0] === p[2] : q[2] === p[0]; if (!touch) return; const h0 = ns ? q[0] : q[1], h1 = ns ? q[2] : q[3];
      iv = iv.flatMap(([u, v]) => h1 <= u || h0 >= v ? [[u, v]] : [[u, Math.min(v, h0)], [Math.max(u, h1), v]].filter(w => w[1] - w[0] > .01)); }); return iv; };
  const at = (f, p, u) => f === 'S' ? [u, p[1]] : f === 'N' ? [u, p[3]] : f === 'E' ? [p[2], u] : [p[0], u];
  const sys = n => n <= 3 ? 0 : n <= 8 ? 1 : 2 + Math.min(3, Math.floor((n - 9) / 10));
  const ln = 'rgba(17,17,17,.34)';
  let out = '', hit = '', ringD = '', ringAt = [];
  if (o.ground) { const sh = [[-39, -28.5], [31.6, -28.5], [31.6, 15], [-39, 15]].map(q => P(q[0] + 4, q[1] - 6, 0)); out += `<path d="M${sh.map(pt).join('L')}z" fill="#000" opacity=".045"/>`;
    const gx = BLD.gx.map(v => v - 29), gy = BLD.gy.map(v => v - 15), ex = 17; let d = '', lab = '';
    gx.forEach((x, i) => { const a = P(x, gy[0] - ex, 0), b = P(x, gy[gy.length - 1] + 3, 0); d += 'M' + pt(a) + 'L' + pt(b); lab += `<circle cx="${a[0].toFixed(1)}" cy="${(a[1] + 7).toFixed(1)}" r="6.5" fill="#fff" stroke="#8C8C8A" stroke-width=".7"/><text x="${a[0].toFixed(1)}" y="${(a[1] + 10.3).toFixed(1)}" text-anchor="middle" font-size="8.5" font-family="Instrument Sans,sans-serif" fill="#6B6B6B">${'ABCDEFG'[i]}</text>`; });
    gy.forEach((y, i) => { const a = P(gx[0] - ex, y, 0), b = P(gx[gx.length - 1] + 3, y, 0); d += 'M' + pt(a) + 'L' + pt(b); lab += `<circle cx="${(a[0] - 7).toFixed(1)}" cy="${a[1].toFixed(1)}" r="6.5" fill="#fff" stroke="#8C8C8A" stroke-width=".7"/><text x="${(a[0] - 7).toFixed(1)}" y="${(a[1] + 3.3).toFixed(1)}" text-anchor="middle" font-size="8.5" font-family="Instrument Sans,sans-serif" fill="#6B6B6B">${i + 1}</text>`; });
    out += `<path d="${d}" stroke="#B9B9B6" stroke-width=".55" stroke-dasharray="6 2 1 2" fill="none"/>` + lab; }

  for (let n = 1; n <= top; n++) {
    const l = n === 46 ? { n, z0: ZT, z1: ZT, act: 'roof' } : LVL[n - 1], all = partsOf(n), full = all.filter(p => !p[4]), zoned = n <= U.zones, glz = n <= U.glass, shd = n <= U.shade, sd = n <= U.sys, h = l.z1 - l.z0;
    const base = !zoned ? '#F1F1EF' : by === 'system' ? (l.act === 'plant' ? '#8F8F8C' : M3TONE.system[sys(n)]) : by === 'source' ? '#E2E2E0' : (M3TONE[by] || M3TONE.activity)[l.act] || '#E2E2E0';
    order(all).forEach(p => {
      const e = p[4]; if (e && !(e.k === 'canopy' || e.k === 'green' || e.k === 'glass' ? shd : sd)) return; if (e && !fine && e.k !== 'plantbox') return;
      const z0 = l.z0 + (e && e.zo || 0), z1 = e ? z0 + e.h : l.z1, col = e ? M3X[e.k] : base;
      FC.forEach(([f, nx, ny]) => { const kf = nx * rx + ny * ry > 0 ? 1 : .86;
        span(f, p, full).forEach(([a, b]) => { const A = at(f, p, a), B = at(f, p, b), wall = Q(P(A[0], A[1], z0), P(B[0], B[1], z0), P(B[0], B[1], z1), P(A[0], A[1], z1));
          out += `<path d="${wall}" fill="${shadeHex(col, kf)}" stroke="${ln}" stroke-width="${fine ? .55 : .4}"/>`; if (e) return;
          const act = l.act, nb = Math.max(1, Math.round((b - a) / (n <= 8 ? 4.2 : 3))), g = act === 'retail' && o.fins ? .78 : o.wwr, sill = act === 'retail' && o.fins ? .08 : (1 - g) * .52, za = z0 + h * sill, zb = za + h * g;
          if (glz && act === 'plant') { let d = ''; [.28, .46, .64, .82].forEach(k => { d += 'M' + pt(P(A[0], A[1], z0 + h * k)) + 'L' + pt(P(B[0], B[1], z0 + h * k)); }); out += `<path d="${d}" stroke="#5E5E5B" stroke-width="${fine ? .7 : .4}" fill="none"/>`; }
          else if (glz) { const band = Q(P(A[0], A[1], za), P(B[0], B[1], za), P(B[0], B[1], zb), P(A[0], A[1], zb)), gcol = by === 'construction' ? '#8EA2AD' : by === 'source' ? '#D2D2CF' : mixHex(base, '#FFFFFF', .5);
            out += `<path d="${band}" fill="${shadeHex(gcol, kf)}" stroke="rgba(17,17,17,.26)" stroke-width="${fine ? .45 : .3}"/>`;
            out += `<path d="M${pt(P(A[0], A[1], z0))}L${pt(P(A[0], A[1], z1))}M${pt(P(B[0], B[1], z0))}L${pt(P(B[0], B[1], z1))}" stroke="${ln}" stroke-width="${fine ? .55 : .4}" fill="none"/>`;
            if (fine) { let d = ''; const nm = Math.max(1, Math.round((b - a) / 1.5)); for (let i = 1; i < nm; i++) { const u = at(f, p, a + (b - a) * i / nm); d += 'M' + pt(P(u[0], u[1], za)) + 'L' + pt(P(u[0], u[1], zb)); } out += `<path d="${d}" stroke="rgba(17,17,17,.12)" stroke-width=".35" fill="none"/>`; } }
          if (shd && fine && o.fins && b - a > 8 && (f === 'S' || f === 'W') && (act === 'office' || act === 'podium')) { let d = ''; for (let i = 1; i < nb; i++) { const u = at(f, p, a + (b - a) * i / nb), x = u[0] + nx * .9, y = u[1] + ny * .9; d += 'M' + pt(P(x, y, z0)) + 'L' + pt(P(x, y, z1)); } out += `<path d="${d}" stroke="#2B2B2B" stroke-width="${(s * .07).toFixed(2)}" opacity=".5" fill="none"/>`; }
          if (rings[n]) { ringD += wall; ringAt.push(P(A[0], A[1], (z0 + z1) / 2), P(B[0], B[1], (z0 + z1) / 2)); }
          if (o.pick && n <= 45) { const on = o.sel && o.sel.n === n; hit += `<path d="${wall}" fill="${on ? 'rgba(238,80,25,' + (o.sel.f === f ? .55 : .22) + ')' : 'transparent'}" stroke="${on ? '#EE5019' : 'none'}" stroke-width="${on ? 1 : 0}" data-fl="${n}" data-fc="${f}" style="cursor:pointer"/>`; } }); });
      out += `<path d="${Q(P(p[0], p[1], z1), P(p[2], p[1], z1), P(p[2], p[3], z1), P(p[0], p[3], z1))}" fill="${e ? shadeHex(col, 1.08) : zoned ? '#ECECE9' : '#F7F7F5'}" stroke="#111" stroke-width="${e ? .5 : .7}"/>`;
      if (e && e.k === 'ct') { const c = P((p[0] + p[2]) / 2, (p[1] + p[3]) / 2, z1); out += `<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(s * 1.2).toFixed(1)}" ry="${(s * .55).toFixed(1)}" fill="#6F6F6C"/>`; }
    });
    if (n === 46 && sd && fine) { const a = P(0, 0, ZT + 5.6), b = P(0, 0, ZT + 15); out += `<path d="M${pt(a)}L${pt(b)}" stroke="#111" stroke-width="1"/>`; }
  }
  if (top < 45) { const z = LVL[Math.max(0, top - 1)].z1, c = [[-29, -15], [29, -15], [29, 15], [-29, 15]]; out += `<path d="M${c.map(q => pt(P(q[0], q[1], ZT))).join('L')}z${c.map(q => 'M' + pt(P(q[0], q[1], Math.max(z, LVL[7].z1))) + 'L' + pt(P(q[0], q[1], ZT))).join('')}" fill="none" stroke="#A3A3A3" stroke-width=".9" stroke-dasharray="3 3"/>`; }
  if (ringD) out += `<path d="${ringD}" fill="rgba(238,80,25,.14)" stroke="#EE5019" stroke-width="1.3"/>`;
  if (o.lab && !o.ground) [['S', 0, -25], ['E', 31.6, -5], ['N', 0, 15], ['W', -31.6, -5]].forEach(([nm, x, y]) => { if (!FC.some(f => f[0] === nm)) return; const p = P(x, y, 0); out += `<text x="${p[0].toFixed(1)}" y="${(p[1] + 17).toFixed(1)}" text-anchor="middle" font-size="11" fill="#6B6B6B">${nm}</text>`; });
  const marks = Object.keys(rings).map(n => { const l = +n === 46 ? { z0: ZT, z1: ZT + 3 } : LVL[n - 1], xs = partsOf(Math.min(45, +n)).filter(q => !q[4]).flatMap(q => [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]).map(q => P(q[0], q[1], (l.z0 + l.z1) / 2)); return { name: rings[n], n: +n, x: Math.max.apply(null, xs.map(q => q[0])), y: P(0, 0, (l.z0 + l.z1) / 2)[1] }; });
  return { svg: out + hit, P, marks };
}
function plateSvg(ox, oy, s, sel) {
  const a = BLD.rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), w = 29, d = 15, p = 4.5, Q = (x, y) => (ox + s * (x * ca + y * sa)).toFixed(1) + ',' + (oy - s * (-x * sa + y * ca)).toFixed(1);
  const Z = { N: [[w, d], [-w, d], [-w + p, d - p], [w - p, d - p]], E: [[w, -d], [w, d], [w - p, d - p], [w - p, -d + p]], W: [[-w, d], [-w, -d], [-w + p, -d + p], [-w + p, d - p]], S: [[-w, -d], [w, -d], [w - p, -d + p], [-w + p, -d + p]], C: [[-w + p, -d + p], [w - p, -d + p], [w - p, d - p], [-w + p, d - p]] };
  return ['C', 'N', 'E', 'W', 'S'].map(k => `<path d="M${Z[k].map(q => Q(q[0], q[1])).join('L')}z" fill="${k === sel ? '#111' : k === 'C' ? '#F4F4F3' : '#fff'}" stroke="#111" stroke-width=".9" data-zone="${k}" style="cursor:pointer"/>`).join('') + `<path d="M${[[-9, -4.5], [9, -4.5], [9, 4.5], [-9, 4.5]].map(q => Q(q[0], q[1])).join('L')}z" fill="${sel === 'C' ? '#555' : '#DADAD8'}" stroke="#111" stroke-width=".6" pointer-events="none"/>`;
}
const zoneName = () => `L${M3.sel.n}, ${M3.sel.f === 'C' ? 'core' : 'perimeter ' + FACE[M3.sel.f]}`;
function zoneArea() { const l = LVL[M3.sel.n - 1], B = l.B, f = M3.sel.f; return Math.round(f === 'C' ? (B.w - 9) * (B.d - 9) : (f === 'S' || f === 'N' ? B.w - 9 : B.d - 9) * 4.5 * 1.008); }
/* What the model view shows at a moment: five sweeps up the building while it is first built (each a little behind the one before), then the baseline four times over; later reruns show as rings passing up a model that is already there. */
const M3N = [['mass', 'massing', 'Surfaces'], ['zones', 'zones', 'Zones'], ['glass', 'glazing', 'Windows'], ['shade', 'shading', 'Schedules'], ['sys', 'systems', 'Systems and plant']];
function m3State(f) {
  const cl = v => Math.max(0, Math.min(1, v));
  if (f >= 1) { const R = ST.rip && typeof runInfo === 'function' ? runInfo() : null, k = R ? R.k : 0;
    return { built: true, p: [1, 1, 1, 1, 1], pass: null, base: [1, 1, 1, 1], rings: R && R.i === 7 ? [['inputs applied', cl(k * 1.7)], ['systems rebuilt', cl(k * 1.7 - .3)], ['checked', cl(k * 1.7 - .6)]].filter(r => r[1] > 0 && r[1] < 1).map(r => [r[0], Math.ceil(r[1] * 45)]) : [], brk: R && R.i === 8 ? k : -1 }; }
  const g = cl(f / .7), p = M3N.map((_, i) => cl((g - i * .14) / .44)), pass = {}; M3N.forEach((m, i) => { pass[m[0]] = Math.floor(p[i] * 46); });
  return { built: false, p, pass, base: [0, 1, 2, 3].map(i => cl((f - .7) / .3 * 2.2 - i * .4)), rings: M3N.map((m, i) => [m[1], Math.max(1, Math.ceil(p[i] * 46))]).filter((r, i) => p[i] > 0 && p[i] < 1), brk: -1 };
}
/* The selected floor lifted out of the tower, as the thermal zones an energy model holds: a core and four perimeter zones 4.5 m deep. */
function plate3d(ox, oy, s, az, n, sel, by) {
  const l = LVL[n - 1], B = l.B, w = B.w / 2, d = B.d / 2, pz = 4.5, be = (233 - (az - 38)) * Math.PI / 180, cx = Math.sin(be), cy = Math.cos(be), rx = -cy, ry = cx, ky = .42, kz = .92;
  const P = (x, y, z) => [ox + s * (x * rx + y * ry), oy - s * z * kz + s * (x * cx + y * cy) * ky], pt = q => q[0].toFixed(1) + ',' + q[1].toFixed(1);
  const Z = { N: [[w, d], [-w, d], [-w + pz, d - pz], [w - pz, d - pz]], E: [[w, -d], [w, d], [w - pz, d - pz], [w - pz, -d + pz]], W: [[-w, d], [-w, -d], [-w + pz, -d + pz], [-w + pz, d - pz]], S: [[-w, -d], [w, -d], [w - pz, -d + pz], [-w + pz, -d + pz]], C: [[-w + pz, -d + pz], [w - pz, -d + pz], [w - pz, d - pz], [-w + pz, d - pz]] };
  const act = (M3TONE[by] || M3TONE.activity)[l.act] || M3TONE.activity.office, core = '#E3E3E0', th = 1.2;
  const ring = [[-w, -d], [w, -d], [w, d], [-w, d]]; let o = '';
  [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([i, j]) => { const a = ring[i], b = ring[j], nx = (b[1] - a[1]), ny = -(b[0] - a[0]); if (nx * cx + ny * cy <= 0) return;
    o += `<path d="M${pt(P(a[0], a[1], 0))}L${pt(P(b[0], b[1], 0))}L${pt(P(b[0], b[1], -th))}L${pt(P(a[0], a[1], -th))}z" fill="#D9D9D6" stroke="#2B2B2B" stroke-width=".6"/>`; });
  ['C', 'N', 'E', 'W', 'S'].forEach(k => { const on = k === sel; o += `<path d="M${Z[k].map(q => pt(P(q[0], q[1], 0))).join('L')}z" fill="${on ? '#EE5019' : k === 'C' ? core : act}" fill-opacity="${on ? .9 : 1}" stroke="#2B2B2B" stroke-width="${on ? 1.1 : .6}" data-zone="${k}" style="cursor:pointer"/>`; });
  const lift = q => P(q[0], q[1], 0), cc = lift([0, 0]); o += `<path d="M${[[-9, -4.5], [9, -4.5], [9, 4.5], [-9, 4.5]].map(q => pt(lift(q))).join('L')}z" fill="${sel === 'C' ? '#EE5019' : '#CFCFCB'}" stroke="#6B6B6B" stroke-width=".5" pointer-events="none"/>`;
  const lab = [['C', [0, 0], 'Core'], ['S', [0, -d], 'South'], ['E', [w, 0], 'East'], ['N', [0, d], 'North'], ['W', [-w, 0], 'West']], T = (x, y, tx, c, wgt, an) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="10" font-weight="${wgt || 400}" fill="${c || '#3D3D3D'}" text-anchor="${an || 'middle'}">${tx}</text>`;
  lab.forEach(([k, q, nm]) => { if (k === 'C') return; const a = lift(q), dx = a[0] - cc[0], dy = a[1] - cc[1], L = Math.hypot(dx, dy) || 1, e = [a[0] + dx / L * 16, a[1] + dy / L * 12]; o += `<path d="M${pt(a)}L${pt(e)}" stroke="#8C8C8A" stroke-width=".5"/>` + T(e[0] + (dx > 4 ? 3 : dx < -4 ? -3 : 0), e[1] + (dy > 0 ? 9 : -3), nm, k === sel ? '#EE5019' : '#6B6B6B', k === sel ? 600 : 400, dx > 4 ? 'start' : dx < -4 ? 'end' : 'middle'); });
  return { svg: o, at: P(-w, 0, 0) };
}
function m3View(f) {
  const S = m3State(f), built = S.built, both = M3.show === 'both', cl = v => Math.max(0, Math.min(1, v)), T = (x, y, t, sz, w, c, an) => `<text x="${x}" y="${y}" font-size="${sz || 12}" font-weight="${w || 400}" fill="${c || '#111'}" text-anchor="${an || 'start'}">${t}</text>`, HH = 620;
  const made = [['Zones', 233, 1], ['Surfaces', 1165, 0], ['Windows', 362, 2], ['Systems and plant', 118, 4], ['Schedules', 41, 3], ['Constructions', 28, 1]], cnt = made.map(m => Math.round(m[1] * S.p[m[2]])), tot = cnt.reduce((a, b) => a + b, 0);
  let h = T(0, 20, built ? 'Proposed model' : 'Made so far', 13, 600) + T(0, 37, built ? '1,947 objects' : nf(tot) + ' of 1,947 objects', 11.5, 400, '#6B6B6B');
  made.forEach((m, i) => { const y = 66 + i * 34; h += T(0, y, m[0], 12.5) + T(176, y, nf(cnt[i]), 12.5, 600, '#111', 'end') + `<rect x="0" y="${y + 7}" width="176" height="2" fill="#DADAD8"/><rect x="0" y="${y + 7}" width="${(176 * cnt[i] / m[1]).toFixed(1)}" height="2" fill="#111"/>`; });
  if (!built) { h += T(0, 290, 'Five passes, each a little', 11.5, 400, '#6B6B6B') + T(0, 305, 'behind the one before', 11.5, 400, '#6B6B6B');
    M3N.forEach((m, i) => { const y = 332 + i * 26, v = S.p[i]; h += T(0, y, (i + 1) + '　' + m[1], 12, v > 0 && v < 1 ? 600 : 400, v > 0 ? '#111' : '#A3A3A3') + T(176, y, v >= 1 ? 'done' : v > 0 ? 'L' + Math.min(45, Math.max(1, Math.ceil(v * 46))) : '', 11.5, 400, v >= 1 ? '#6B6B6B' : '#EE5019', 'end') + `<rect x="0" y="${y + 6}" width="176" height="2" fill="#ECECEA"/><rect x="0" y="${y + 6}" width="${(176 * v).toFixed(1)}" height="2" fill="${v >= 1 ? '#111' : '#EE5019'}"/>`; }); }
  else { const LG = M3.by === 'activity' ? [['Office, 35 floors', M3TONE.activity.office], ['Podium offices, 5', M3TONE.activity.podium], ['Lobby and retail, 3', M3TONE.activity.retail], ['Plant, 2', M3TONE.activity.plant]] : M3.by === 'construction' ? [['Spandrel, unitised', M3TONE.construction.office], ['Glass', '#8EA2AD'], ['Podium stone', M3TONE.construction.retail], ['Louvres, plant', M3TONE.construction.plant]] : M3.by === 'system' ? [['Tower units, four groups of floors', M3TONE.system[3]], ['Podium units', M3TONE.system[1]], ['Retail units', M3TONE.system[0]], ['Plant floors', '#8F8F8C']] : [['From a drawing or a schedule', '#E2E2E0'], ['Waiting for you', '#EE5019']];
    h += T(0, 290, 'Coloured by ' + M3.by, 11.5, 400, '#6B6B6B') + LG.map((r, i) => `<rect x="0" y="${302 + i * 20}" width="11" height="11" fill="${r[1]}" stroke="rgba(17,17,17,.35)" stroke-width=".5"/>` + T(18, 312 + i * 20, r[0], 11.5, 400, '#3D3D3D')).join(''); }
  const showP = M3.show !== 'baseline', showB = M3.show !== 'proposed', px = 204, pw = both ? 430 : (showP ? 700 : 0), bx = both ? 646 : 204, bw = both ? 258 : 700;
  if (showP) { const s = 2.5, tw = towerSvg({ ox: px + (both ? 158 : 280), oy: 548, s, az: M3.az, rot: BLD.rot, wwr: .58, fins: true, pass: S.pass, rings: S.rings, by: M3.by, sel: built ? M3.sel : null, lab: true, pick: built, ground: true });
    h += `<rect x="${px}.5" y=".5" width="${pw}" height="${HH - 1}" rx="4" fill="#fff" stroke="#DADAD8"/>` + T(px + 14, 22, built ? 'As designed' : 'As designed, being built', 13, 600) + T(px + 14, 39, built ? '58% glass, fins on the south and west' : 'information is laid on floor by floor, pass after pass', 11.5, 400, '#6B6B6B') + `<g id="m3t">${tw.svg}</g>`;
    { const DL = [[1, '±0.0', 'Lobby'], [4, '+16.5', 'Podium offices'], [9, '+39.0', 'Tower offices'], [27, '+114.6', 'Refuge and plant'], [45, '+190.2', 'Plant']], xl = px + 16;
      DL.forEach(([n, z, nm]) => { if (!built && n > (S.pass ? S.pass.mass : 46)) return; const l = LVL[n - 1], q = tw.P(-29, 15, l.z0), y = q[1]; h += `<path d="M${xl + 44},${y.toFixed(1)}H${(q[0] - 4).toFixed(1)}" stroke="#C9C9C6" stroke-width=".6" stroke-dasharray="2 2"/><path d="M${xl + 40},${(y - 3).toFixed(1)}l4,3l-4,3z" fill="#6B6B6B"/>` + T(xl, y - 3, 'L' + n, 10.5, 600, '#3D3D3D') + T(xl, y + 9, z, 9.5, 400, '#8C8C8A'); }); }
    tw.marks.forEach(m => { h += `<path d="M${(m.x + 5).toFixed(1)},${m.y.toFixed(1)}H${(px + pw - 108).toFixed(1)}" stroke="#EE5019" stroke-width=".9"/>` + T(px + pw - 102, m.y + 4, m.name, 11.5, 600, '#EE5019') + T(px + pw - 14, m.y + 4, 'L' + Math.min(45, m.n), 11.5, 400, '#6B6B6B', 'end'); });
    { const na = tw.P(0, 9, 0), nb = tw.P(0, 0, 0), ang = Math.atan2(na[1] - nb[1], na[0] - nb[0]) * 180 / Math.PI + 90, nx = px + 30, ny = 82; h += `<g transform="translate(${nx},${ny}) rotate(${ang.toFixed(1)})"><circle r="11" fill="#fff" stroke="#8C8C8A" stroke-width=".7"/><path d="M0,-9L4,5L0,2L-4,5z" fill="#2B2B2B"/></g>` + T(nx, ny - 16, 'N', 9.5, 600, '#3D3D3D', 'middle'); }
    if (built) { const sx = px + pw - 118; h += ['SW', 'SE', 'NE', 'NW'].map((c, i) => { const on = Math.round(((M3.az - 38) % 360 + 360) % 360 / 90) % 4 === i; return `<g data-az="${38 + i * 90}" style="cursor:pointer"><rect x="${px + pw - 116 + i * 26}" y="10" width="26" height="20" fill="${on ? '#111' : '#fff'}" stroke="#DADAD8"/><text x="${px + pw - 103 + i * 26}" y="24" text-anchor="middle" font-size="11" fill="${on ? '#fff' : '#3D3D3D'}">${c}</text></g>`; }).join('');
      if (!S.rings.length) { const ps = both ? 2.35 : 3.2, pl = plate3d(sx + 20, both ? 162 : 182, ps, M3.az, M3.sel.n, M3.sel.f, M3.by), l = LVL[M3.sel.n - 1], fq = { S: [0, -15], E: [29, 0], N: [0, 15], W: [-29, 0], C: [0, -15] }[M3.sel.f], fp = tw.P(fq[0], fq[1], (l.z0 + l.z1) / 2);
        h += `<path d="M${fp[0].toFixed(1)},${fp[1].toFixed(1)}L${pl.at[0].toFixed(1)},${pl.at[1].toFixed(1)}" stroke="#EE5019" stroke-width=".8" stroke-dasharray="3 2" fill="none"/><circle cx="${fp[0].toFixed(1)}" cy="${fp[1].toFixed(1)}" r="2.2" fill="#EE5019"/>`
          + T(sx - 50, 62, `L${M3.sel.n}, lifted out`, 11.5, 600) + T(sx - 50, 77, 'the zones the energy model holds', 10.5, 400, '#6B6B6B') + pl.svg
          + T(sx - 50, both ? 252 : 292, (M3.sel.f === 'C' ? 'Core' : 'Perimeter ' + FACE[M3.sel.f]) + ', ' + nf(zoneArea()) + ' m²', 11.5, 600, '#111') + T(sx - 50, both ? 267 : 307, M3.sel.f === 'C' ? 'lifts, stairs, toilets, risers' : '4.5 m deep, its own thermostat', 10.5, 400, '#6B6B6B'); }
      h += T(px + 14, HH - 12, 'drag to turn; click a face or a zone', 11, 400, '#6B6B6B');
      if (M3.by === 'source' && ST.ch === 'B' && open('drawings').length) { const p = tw.P(0, -15, LVL[21].z0 + 2); h += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="#EE5019" stroke="#fff"/>`; } } }
  if (showB) { const any = S.base.some(q => q > 0);
    h += `<rect x="${bx}.5" y=".5" width="${bw}" height="${HH - 1}" rx="4" fill="#fff" stroke="${any ? '#DADAD8' : '#ECECEA'}" ${any ? '' : 'stroke-dasharray="4 3"'}/>` + T(bx + 14, 22, 'Baseline, derived by rule', 13, any ? 600 : 400, any ? '#111' : '#A3A3A3') + T(bx + 14, 39, any ? '40% glass, no fins; four orientations' : 'starts when the proposed model is complete', 11.5, 400, any ? '#6B6B6B' : '#A3A3A3');
    [0, 90, 180, 270].forEach((r, i) => { const q = S.base[i]; if (q <= 0) return; const s = both ? .98 : 1.55, x = both ? bx + 70 + (i % 2) * 124 : bx + 96 + i * 168, y = both ? 286 + Math.floor(i / 2) * 290 : 520, u = v => Math.floor(46 * cl(v));
      const ps = q >= 1 ? null : { mass: u(q * 2.2), zones: u(q * 2.2 - .5), glass: u(q * 2.2 - 1.2), shade: u(q * 2.2 - 1.2), sys: u(q * 2.2 - 1.2) }, rg = S.brk >= 0 ? [['', Math.ceil(cl(S.brk * 1.5 - i * .14) * 45)]].filter(v => v[1] > 0 && v[1] < 45) : ps ? [['', Math.max(1, ps.mass)], ['', Math.max(1, ps.glass)]].filter(v => v[1] < 46 && v[1] > 1) : [];
      h += towerSvg({ ox: x, oy: y, s, az: 38, rot: BLD.rot + r, wwr: .4, fins: false, pass: ps, rings: rg, by: M3.by === 'source' ? 'activity' : M3.by }).svg + T(x, y + (both ? 34 : 48), r + '°', 11.5, q >= 1 ? 600 : 400, '#3D3D3D', 'middle'); }); }
  return `<svg id="m3" viewBox="0 0 904 ${HH}" width="904" height="${HH}" font-family="Instrument Sans,sans-serif" style="display:block;user-select:none">${h}</svg>`;
}
/* Pages that are still being made repaint many times a second, so each pass is seen going by. */
const LIVEP = { models: () => { const vp = $('.vp3'); if (vp) vp.innerHTML = m3View(ST.ch === 'A' ? prodF('models') : 1); } };
(function liveLoop(now) { requestAnimationFrame(liveLoop); if (!(ST.rip || (ST.ch === 'A' && ST.run.on)) || $('#modal.on') || M3.drag) return; if (now - (liveLoop.t || 0) < 45) return; liveLoop.t = now; const fn = LIVEP[ST.tab]; if (fn) fn(); })(0);
function zoneCard() {
  const l = LVL[Math.max(0, Math.min(LVL.length - 1, M3.sel.n - 1))], f = M3.sel.f, per = f !== 'C', late = ST.ch === 'C' || ST.ch === 'D', lpd = ST.ch === 'A' ? '7.8 W/m²' : late || ST.adopted ? '5.9 W/m²' : '6.9 W/m²', act = { office: 'Office', podium: 'Office, podium', retail: 'Lobby and retail', plant: 'Plant' }[l.act];
  const plan = SH('A', 'General arrangement plan'), el = SH('A', 'Elevation'), warn = l.act === 'office' && ((ST.ch === 'B' && open('drawings').length) || (ST.ch === 'A' && open('inputs').some(x => x.id === 'i1')));
  const row = (a, b, c) => `<div class="kvr"><span>${a}</span><b>${b}${c ? ' ' + chip(c) : ''}</b></div>`;
  return `<div class="card"><h6>Selected<span>zone</span></h6><p class="q" style="font-size:14px">${zoneName()}</p>${row('Activity', act, plan + ' B')}${row('Floor area', nf(zoneArea()) + ' m²', plan + ' B')}${per && l.act !== 'plant' ? row('Glass', l.act === 'retail' ? '80%' : '58%', el + ' A') : ''}${l.act === 'plant' ? '' : row('Lighting', (l.act === 'office' ? lpd : l.act === 'retail' ? '11.0 W/m²' : lpd) + (warn ? ' <i style="display:inline-block;width:6px;height:6px;border-radius:50%;background:#EE5019;vertical-align:1px"></i>' : ''), SH('L', 'Lighting layout') + (ST.ch === 'A' ? ' A' : ' C'))}${l.act === 'office' || l.act === 'podium' ? row('People', '10 m² each', 'calc 2') : ''}${row('In the baseline', per && l.act !== 'plant' ? 'same zone, 40% glass' : 'same zone')}</div>`
    + (warn ? `<div class="card"><h6>Depends on an open item</h6><p class="t2">The lighting value on every office zone is still marked to be confirmed. It is settled in ${ST.ch === 'A' ? 'Inputs' : 'Drawings'}, not here.</p></div>` : '');
}
function modelsPage(f) {
  const built = f >= 1, late = ST.ch === 'C' || ST.ch === 'D', base = FR.models.sheet, sec2 = base.slice(base.indexOf('<div class="sec"', 20)), seg = (k, opts, v) => `<span class="seg">${opts.map(o => `<span data-m3="${k}:${o.toLowerCase()}" class="${o.toLowerCase() === v ? 'on' : ''}">${o}</span>`).join('')}</span>`;
  const st = ST.ch === 'A' || ST.rip ? '' : (ST.rt === 2 || late ? strip('<b>Revised model imported 4 Dec, from IES VE.</b> 3 inputs changed by you, 14,059 of 14,062 objects identical.', '<span class="btn" data-act="showDiff">See what changed</span>') : ST.rt === 1 ? strip('<b>Exported to IES VE.</b> When you have changed it there, bring it back with “Import a revised version”.') : '');
  FR.models.side = zoneCard();
  return { cap: FR.models.cap, head: built ? FR.models.head : f < .7 ? (() => { const S = m3State(f), i = S.p.reduce((a, v, k) => v > 0 ? k : a, 0); return `Building the proposed model. Pass ${i + 1} of 5, ${M3N[i][1]}: floor ${Math.min(45, Math.max(1, Math.ceil(S.p[i] * 46)))} of 45.`; })() : 'Deriving the baseline by rule, four orientations.',
    html: st + `<div class="sec"><header><b><i>1</i>Both models, side by side</b><span>one set of inputs feeds both</span></header>${built ? `<div class="tool"><span>Show</span>${seg('show', ['Both', 'Proposed', 'Baseline'], M3.show)}<span style="margin-left:10px">Colour by</span>${seg('by', ['Activity', 'Construction', 'System', 'Source'], M3.by)}<span class="sp"></span><span>${HOT}90 floors on two faces, each opens its zone</span></div>` : ''}<div class="vp3" style="margin-top:10px">${m3View(f)}</div></div>` + (built ? sec2 : '') };
}
const HOT = '<svg width="13" height="13" viewBox="0 0 13 13" style="vertical-align:-2px;margin-right:6px"><circle cx="6.5" cy="6.5" r="5" fill="none" stroke="#3D3D3D"/><circle cx="6.5" cy="6.5" r="1.6" fill="#3D3D3D"/></svg>';
const _renderSide = renderSide;
renderSide = function () { _renderSide(); if (ST.tab === 'models' && ST.ch === 'A' && ST.run.done) { const pin = $('#side .pin'); if (pin) pin.insertAdjacentHTML('beforebegin', zoneCard()); } };
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let el; if (M3.moved) { M3.moved = false; return; }
  if ((el = q('[data-m3]'))) { const [k, v] = el.dataset.m3.split(':'); M3[k] = v; e.stopPropagation(); return renderAll(true); }
  if ((el = q('#m3 [data-az]'))) { M3.az = +el.dataset.az; return renderAll(true); }
  if ((el = q('#m3 [data-fl]'))) { M3.sel = { n: +el.dataset.fl, f: el.dataset.fc }; return renderAll(true); }
  if ((el = q('#m3 [data-zone]'))) { M3.sel = { n: M3.sel.n, f: el.dataset.zone }; return renderAll(true); }
}, true);
document.addEventListener('pointerdown', e => { if (e.target.closest('#m3t') || (e.target.closest('#m3') && e.target.closest('[data-fl]'))) M3.drag = { x: e.clientX, az: M3.az }; });
document.addEventListener('pointermove', e => { if (!M3.drag) return; const dx = e.clientX - M3.drag.x; if (Math.abs(dx) < 4 && !M3.moved) return; M3.moved = true; M3.az = M3.drag.az - dx * .5; const vp = $('.vp3'); if (vp) vp.innerHTML = m3View(1); });
document.addEventListener('pointerup', () => { if (M3.drag && M3.moved) { M3.drag = null; setTimeout(() => { M3.moved = false; }, 0); renderSide(); } M3.drag = null; });
