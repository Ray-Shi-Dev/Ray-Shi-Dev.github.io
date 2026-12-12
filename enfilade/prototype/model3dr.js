/* Models, round 13: two towers at one scale and one angle, read against a stacking table that doubles as the level ruler.
   No boxes, no separate legend: the stacking rows name every band, the lifted floor's list is the key to its colours.
   Menus recolour the drawing; nothing on the page moves. */
'use strict';
if (M3.brot == null) M3.brot = 0;
const R13 = { HH: 640, tabW: 232, px: 372, dx: 728, bx: 604, s: 2.5 };
/* fewer colours, each a class an energy model has: five kinds of space, three kinds of thermal zone; ducts and pipes in blue, brown and grey, with nothing in red or orange */
{ const A = ZCOLOR.activity, set = (ks, c) => ks.forEach(k => { A[k] = c; });
  set(['office', 'meet'], '#8DB3D1'); set(['lobby', 'llob', 'retail', 'fnb', 'kitchen'], '#E2C46F'); set(['wc', 'ahu', 'elec', 'pantry', 'boh', 'server'], '#9DC4B8'); set(['plant', 'refuge'], '#B09A86'); set(['stair', 'shaft', 'park', 'load', 'garden'], '#D3D3D0');
  Object.assign(ZCOLOR.zones, { S: '#4F9484', E: '#4F9484', N: '#4F9484', W: '#4F9484', I: '#B9DDD2', C: '#CFCFCC' });
  Object.assign(MEPC, { ex: '#9A9A96', cw: '#B08A6A', sp: '#CFCFCC', pump: '#5E9EA0' }); }
const R13KEY = { activity: [['Offices, meeting rooms', '#8DB3D1'], ['Lobbies, retail, food', '#E2C46F'], ['Core rooms, conditioned', '#9DC4B8'], ['Plant, refuge floors', '#B09A86'], ['Not conditioned', '#D3D3D0']],
  zones: [['Perimeter zones', '#4F9484'], ['Interior zones', '#B9DDD2'], ['Core, conditioned', '#CFCFCC']],
  systems: [['Supply air, VAV boxes', MEPC.sa], ['Chilled water', MEPC.chs], ['Condenser water', MEPC.cw], ['Exhaust', MEPC.ex], ['Air handlers, chillers', MEPC.eq], ['Baseline: System 8', '#7FAFD0']],
  structure: [['Floor to floor 4.2 m', ''], ['Podium floors 4.5 to 5.5 m', ''], ['Concrete core, B3 to L45', ''], ['Columns on an 8.3 m grid', ''], ['Outrigger belts, L27, L45', ''], ['Transfer structure at L8', '']], source: [['From a drawing or schedule', '#D0D0CD'], ['Waiting for you', '#EE5019'], ['Baseline: set by the rule', '#EFEFED']] };
const STACK = [[46, 46, 'Roof', 'cooling towers', 0], [45, 45, 'L45', 'plant, refuge', 45], [43, 44, 'L43–44', 'offices, boardroom', 43], [35, 42, 'L35–42', 'offices', 38], [33, 34, 'L33–34', 'offices, sky garden', 33], [28, 32, 'L28–32', 'offices', 31],
  [27, 27, 'L27', 'plant, refuge', 27], [13, 26, 'L13–26', 'offices, meeting', 22], [12, 12, 'L12', 'offices, server room', 12], [9, 11, 'L9–11', 'offices', 10], [4, 8, 'L4–8', 'podium offices', 5], [1, 3, 'L1–3', 'lobby, retail, food', 1], [-3, -1, 'B3–B1', 'car park, chillers', -3]];
const r13zones = (a, b) => ZLV.filter(l => l.n >= a && l.n <= b).reduce((s, l) => s + zonesOf(l.n).filter(q => COND(q[4])).length, 0);
const r13foot = n => n < 1 ? [-31.6, -25, 31.6, 15] : n <= 8 ? (n >= 7 ? [-31.6, -19, 31.6, 15] : [-31.6, -25, 31.6, 15]) : n >= 43 ? [-25, -11.5, 25, 11.5] : [-29, -15, 29, 15];
/* the leftmost point of the tower outline at a height: where a leader from the table lands */
function r13edge(P, n, z) { const E = r13foot(n); return [[E[0], E[1]], [E[2], E[1]], [E[2], E[3]], [E[0], E[3]]].map(c => P(c[0], c[1], z)).reduce((a, b) => b[0] < a[0] ? b : a); }

m3View = function (f) {
  const S = m3State(f), built = S.built, HH = R13.HH, cl = v => Math.max(0, Math.min(1, v));
  const T = (x, y, t, sz, w, c, an) => `<text x="${x}" y="${y}" font-size="${sz || 12.5}" font-weight="${w || 400}" fill="${c || '#111'}" text-anchor="${an || 'start'}">${t}</text>`;
  const by = ['activity', 'zones', 'structure', 'systems', 'source'].includes(M3.by) ? M3.by : 'activity', jobs = [];
  const made = [['Thermal zones', ZCOUNT, 1], ['Spaces', ZLV.reduce((a, l) => a + zonesOf(l.n).length, 0), 0], ['Surfaces', 9718, 0], ['Windows', 2214, 2], ['Systems and plant', 152, 4], ['Schedules', 46, 3]], cnt = made.map(m => Math.round(m[1] * S.p[m[2]])), all = made.reduce((a, m) => a + m[1], 0), tot = cnt.reduce((a, b) => a + b, 0);
  const topN = S.pass ? Math.min(46, S.pass.mass) : 46;
  /* the proposed tower */
  const o = { ox: R13.px, oy: 532, s: R13.s, az: M3.az, rot: BLD.rot, fins: true, pick: built, base: false, pass: S.pass, rings: S.rings, by, sel: built ? M3.sel : null, ground: true, top: topN }; jobs.push(o);
  const P = m3proj(o).P;
  let h = '';
  /* 1. the stacking table, which is also the ruler: one row per band, a leader to its place on the tower */
  h += T(0, 24, built ? nf(ZCOUNT) : nf(cnt[0]), 22, 600) + T(0, 42, built ? 'thermal zones on 48 levels' : 'thermal zones so far, of ' + nf(ZCOUNT), 11.5, 400, '#6B6B6B');
  h += T(0, 74, 'Levels', 11.5, 400, '#6B6B6B') + T(60, 74, 'Use', 11.5, 400, '#6B6B6B') + T(R13.tabW, 74, 'Zones', 11.5, 400, '#6B6B6B', 'end') + `<path d="M0,81.5H${R13.tabW}" stroke="#111" stroke-width="1.2"/>`;
  { const rows = STACK.map(r => { const a = r[0] === 46 ? zl(45).z1 : zl(r[0]).z0, b = r[1] === 46 ? zl(45).z1 + 3 : zl(r[1]).z1, zm = (a + b) / 2, e = r13edge(P, Math.min(45, r[1]), zm); return { r, e, y: e[1] }; });
    rows.forEach((w, i) => { if (i) w.y = Math.max(w.y, rows[i - 1].y + 21); else w.y = Math.max(w.y, 100); });
    for (let i = rows.length - 1; i >= 0; i--) rows[i].y = Math.min(rows[i].y, (i === rows.length - 1 ? HH - 22 : rows[i + 1].y - 21));
    rows.forEach(({ r, e, y }) => { const [a, b, nm, what, pick] = r, on = built && M3.sel.n >= a && M3.sel.n <= b, live = built || a <= topN, c = live ? '#111' : '#A3A3A3', z = r13zones(a, b);
      h += `<g ${pick && built ? `data-pick="${pick}" style="cursor:pointer"` : ''}><rect x="-4" y="${(y - 13).toFixed(1)}" width="${R13.tabW + 8}" height="20" fill="${on ? '#F1F1EF' : 'transparent'}"/>` + T(0, y, nm, 12.5, on ? 600 : 400, c) + T(60, y, what, 12.5, 400, live ? (on ? '#111' : '#6B6B6B') : '#A3A3A3') + (z && live ? T(R13.tabW, y, nf(z), 12.5, on ? 600 : 400, on ? '#111' : '#3D3D3D', 'end') : '')
        + `<path d="M0,${(y + 6.5).toFixed(1)}H${R13.tabW}" stroke="#ECECEA"/></g>`
        + (live ? `<path d="M${R13.tabW + 6},${(y - 4).toFixed(1)}h8L${(e[0] + 8).toFixed(1)},${e[1].toFixed(1)}" fill="none" stroke="${on ? '#111' : '#C4C4C1'}" stroke-width="${on ? 1.2 : .7}"/><path d="M${(e[0] + 8).toFixed(1)},${(e[1] - 2).toFixed(1)}v4" stroke="${on ? '#111' : '#8C8C8A'}" stroke-width="${on ? 1.2 : .8}"/>` + (() => { const zb = a === 46 ? zl(45).z1 : zl(a).z0, tx = a === 1 ? '±0.0' : (zb < 0 ? '−' : '+') + Math.abs(zb).toFixed(1); const ty = Math.max(e[1] + 3.8, (rows.ly || 0) + 12); rows.ly = ty; return `<text x="${(e[0] - 9).toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="end" font-size="11" fill="${on ? '#111' : '#6B6B6B'}" stroke="#fff" stroke-width="3" paint-order="stroke" style="font-variant-numeric:tabular-nums">${tx}</text>`; })() : ''); }); h += T(R13.tabW + 96, 78, 'level, m', 11, 400, '#6B6B6B', 'end'); }
  /* 1b. in Systems, the plant carries its tags, the same ones as the schedules and the riser diagram */
  if (by === 'systems' && built) { const zb = zl(-3).z0, zp = zl(27).z0, zr = zl(45).z1 + 4;
    const tag = (x, y, z, t, dx, dy) => { const p = P(x, y, z), x1 = p[0] + dx, y1 = p[1] + dy; return `<path d="M${p[0].toFixed(1)},${p[1].toFixed(1)}L${x1.toFixed(1)},${y1.toFixed(1)}" stroke="#111" stroke-width=".7" pointer-events="none"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.6" fill="#111" pointer-events="none"/><text x="${(x1 + (dx > 0 ? 3 : -3)).toFixed(1)}" y="${(y1 + 3.5).toFixed(1)}" font-size="11" font-weight="600" fill="#111" text-anchor="${dx > 0 ? 'start' : 'end'}" stroke="#fff" stroke-width="3" paint-order="stroke" pointer-events="none">${t}</text>`; };
    h += `<g id="m3tags">` + [[5, -20.5, zb + 2.6, 'CH-1', 26, 22], [13, -20.5, zb + 2.6, 'CH-2', 30, 10], [21, -20.5, zb + 2.6, 'CH-3', 34, -2], [-25.7, -8.9, zp + 2.4, 'PHE-1', 44, -30], [-19.7, -8.9, zp + 2.4, 'PHE-2', 50, -16], [0, 0, zr, 'CT-1 to CT-3', 40, -16]].map(g => tag(...g)).join('') + (M3.sel && M3.sel.n >= 1 && M3.sel.n <= 44 && M3.sel.n !== 27 ? tag(-3.5, 5.5, zl(M3.sel.n).z0 + 2.3, 'AHU-' + String(M3.sel.n).padStart(2, '0'), 74, 20) : '') + `</g>`; }
  /* 2. the two towers, titled the same way */
  const ttl = (x, t, sub, on) => T(x, 20, t, 13, 600, on === false ? '#A3A3A3' : '#111') + T(x, 37, sub, 11.5, 400, on === false ? '#A3A3A3' : '#6B6B6B');
  h += ttl(R13.px - 92, built ? 'As designed' : 'As designed, being built', built ? '58% glass, fins south and west' : 'laid on floor by floor, pass after pass');
  h += `<g id="m3t">${built ? `<rect x="${R13.px - 104}" y="50" width="216" height="${HH - 62}" fill="transparent" style="cursor:crosshair"/><path id="m3hov" d="" fill="rgba(17,17,17,.14)" stroke="#111" stroke-width="1.2" pointer-events="none"/><text id="m3tip" font-size="11.5" font-weight="600" fill="#111" stroke="#fff" stroke-width="3.5" paint-order="stroke" pointer-events="none"></text>` : ''}</g>`;
  if (built) S.rings.forEach(r => { const l = zl(Math.min(45, r[1])), q = P(29, -15, (l.z0 + l.z1) / 2); h += `<path d="M${(q[0] + 5).toFixed(1)},${q[1].toFixed(1)}h14" stroke="#EE5019" stroke-width=".9"/>` + T(q[0] + 24, q[1] + 4, r[0] + ', L' + Math.min(45, r[1]), 11.5, 600, '#EE5019'); });
  { const any = S.base.some(q => q > 0), bi = built ? [0, 90, 180, 270].indexOf(+M3.brot) : Math.max(0, S.base.reduce((a, q, i) => q > 0 ? i : a, 0)), q = S.base[bi], u = v => Math.floor(46 * cl(v));
    const ps = q >= 1 ? null : { mass: u(q * 2.2), zones: u(q * 2.2 - .5), glass: u(q * 2.2 - 1.2), shade: u(q * 2.2 - 1.2), sys: u(q * 2.2 - 1.2) };
    h += ttl(R13.bx - 92, 'Baseline, by rule', any ? '40% glass, no fins, System 8' : 'starts when the proposed is complete', any);
    if (any) jobs.push({ ox: R13.bx, oy: 532, s: R13.s, az: M3.az, rot: BLD.rot + bi * 90, fins: false, pick: false, base: true, pass: ps, rings: ps ? [['', Math.max(1, ps.mass)]].filter(v => v[1] < 46 && v[1] > 1) : S.brk >= 0 ? [['', Math.ceil(cl(S.brk * 1.5) * 45)]].filter(v => v[1] > 0 && v[1] < 45) : [], by, sel: built ? M3.sel : null, ground: true, top: ps ? Math.min(46, ps.mass) : 46 });
    /* the four orientations Appendix G asks for: the same tower, turned */
    h += T(R13.bx - 92, HH - 12, 'Turned', 11.5, 400, any ? '#6B6B6B' : '#A3A3A3') + [0, 90, 180, 270].map((r, i) => { const done = S.base[i] >= 1, on = any && i === bi, x = R13.bx - 44 + i * 36; return [on, `<g ${built ? `data-m3="brot:${r}" style="cursor:pointer"` : ''}><rect x="${x}" y="${HH - 26}" width="36" height="20" fill="${on ? '#F1F1EF' : '#fff'}" stroke="${on ? '#111' : '#DADAD8'}"/><text x="${x + 18}" y="${HH - 12}" text-anchor="middle" font-size="11.5" font-weight="${on ? 600 : 400}" fill="${on ? '#111' : done ? '#6B6B6B' : '#A3A3A3'}">${r}°</text></g>`]; }).sort((p, q) => p[0] - q[0]).map(p => p[1]).join(''); }
  /* 3. on the right: what the colours are, and what the rule changed between the two towers; while building, the passes */
  const lx = R13.dx, lw = 176;
  if (!built) { h += T(lx, 74, 'Made so far', 11.5, 400, '#6B6B6B') + T(lx + lw, 74, nf(tot) + ' of ' + nf(all), 11.5, 400, '#6B6B6B', 'end') + `<path d="M${lx},81.5h${lw}" stroke="#111" stroke-width="1.2"/>`;
    made.forEach((m, i) => { const y = 100 + i * 21; h += T(lx, y, m[0], 12.5) + T(lx + lw, y, nf(cnt[i]), 12.5, 600, '#111', 'end') + `<rect x="${lx}" y="${y + 5.5}" width="${lw}" height="1.5" fill="#ECECEA"/><rect x="${lx}" y="${y + 5.5}" width="${(lw * cnt[i] / m[1]).toFixed(1)}" height="1.5" fill="#111"/>`; });
    h += T(lx, 262, 'Five passes, one behind the other', 11.5, 400, '#6B6B6B') + `<path d="M${lx},269.5h${lw}" stroke="#111" stroke-width="1.2"/>`;
    M3N.forEach((m, i) => { const y = 288 + i * 21, v = S.p[i]; h += T(lx, y, (i + 1) + '　' + m[1], 12.5, v > 0 && v < 1 ? 600 : 400, v > 0 ? '#111' : '#A3A3A3') + T(lx + lw, y, v >= 1 ? 'done' : v > 0 ? 'L' + Math.min(45, Math.max(1, Math.ceil(v * 46))) : '', 11.5, 400, v >= 1 ? '#6B6B6B' : '#EE5019', 'end') + `<rect x="${lx}" y="${y + 5.5}" width="${lw}" height="1.5" fill="#ECECEA"/><rect x="${lx}" y="${y + 5.5}" width="${(lw * v).toFixed(1)}" height="1.5" fill="${v >= 1 ? '#111' : '#EE5019'}"/>`; }); }
  else { const key = R13KEY[by];
    h += T(lx, 74, { activity: 'Coloured by activity', zones: 'Coloured by kind of zone', systems: 'The systems, as modelled', structure: 'Structure and floor heights', source: 'Where each value came from' }[by], 11.5, 400, '#6B6B6B') + `<path d="M${lx},81.5h${lw}" stroke="#111" stroke-width="1.2"/>`;
    key.forEach((e, i) => { const y = 100 + i * 21; h += (e[1] ? `<rect x="${lx}" y="${y - 9}" width="9" height="9" rx="1" fill="${by === 'activity' || by === 'zones' || /^Baseline/.test(e[0]) ? rgba(e[1], .75) : e[1]}" stroke="rgba(17,17,17,.35)" stroke-width=".5"/>` : '') + T(lx + (e[1] ? 16 : 0), y, e[0], 12.5, 400, '#111') + `<path d="M${lx},${y + 6.5}h${lw}" stroke="#ECECEA"/>`; });
    const y0 = 100 + 7 * 21 + 44, ch = [['Glass', '58%', '40%'], ['Shading', 'fins', 'none'], ['Air', 'floor VAV', 'System 8'], ['Walls, U', '0.48', '0.705'], ['Lighting', ST.ch === 'A' ? '7.8' : ST.ch !== 'B' || ST.adopted ? '5.9' : '6.9', '9.7 W/m²'], ['Turned', 'as sited', 'four ways']];
    h += T(lx, y0 - 26, 'What the rule changed', 11.5, 400, '#6B6B6B') + `<path d="M${lx},${y0 - 18.5}h${lw}" stroke="#111" stroke-width="1.2"/>`;
    ch.forEach((r, i) => { const y = y0 + i * 21; h += T(lx, y, r[0], 12.5) + `<text x="${lx + lw}" y="${y}" font-size="12.5" text-anchor="end"><tspan fill="#6B6B6B">${r[1]} →</tspan><tspan dx="5" font-weight="600" fill="#111">${r[2]}</tspan></text><path d="M${lx},${y + 6.5}h${lw}" stroke="#ECECEA"/>`; });
    h += T(lx, y0 + 6 * 21 + 8, 'All else is the same in both;', 11.5, 400, '#6B6B6B') + T(lx, y0 + 6 * 21 + 23, 'the full list is in section 3.', 11.5, 400, '#6B6B6B');
    if (by === 'source' && ST.ch === 'B' && open('drawings').length) { const p = P(0, -15, zl(22).z0 + 2); h += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="#EE5019" stroke="#fff"/>`; } }
  /* north, the four corners to look from, and how to use it */
  { const na = P(0, 9, 0), nb = P(0, 0, 0), ang = Math.atan2(na[1] - nb[1], na[0] - nb[0]) * 180 / Math.PI + 90, nx = R13.px + 86, ny = 596;
    h += `<g transform="translate(${nx},${ny}) rotate(${ang.toFixed(1)})"><circle r="10" fill="#fff" stroke="#8C8C8A" stroke-width=".7"/><path d="M0,-8L3.6,4.6L0,2L-3.6,4.6z" fill="#2B2B2B"/></g>` + T(nx + 15, ny + 4, 'N', 11.5, 400, '#6B6B6B');
    if (built) h += T(R13.px - 92, HH - 12, 'From', 11.5, 400, '#6B6B6B') + ['SW', 'SE', 'NE', 'NW'].map((c, i) => { const on = Math.round(((M3.az - 38) % 360 + 360) % 360 / 90) % 4 === i, x = R13.px - 56 + i * 30; return [on, `<g data-az="${38 + i * 90}" style="cursor:pointer"><rect x="${x}" y="${HH - 26}" width="30" height="20" fill="${on ? '#F1F1EF' : '#fff'}" stroke="${on ? '#111' : '#DADAD8'}"/><text x="${x + 15}" y="${HH - 12}" text-anchor="middle" font-size="11.5" font-weight="${on ? 600 : 400}" fill="${on ? '#111' : '#6B6B6B'}">${c}</text></g>`]; }).sort((p, q) => p[0] - q[0]).map(p => p[1]).join(''); }
  return `<div class="m3wrap" style="position:relative;width:904px;height:${HH}px">${m3canvas('m3c', 904, HH, jobs)}<svg id="m3" viewBox="0 0 904 ${HH}" width="904" height="${HH}" font-family="Instrument Sans,sans-serif" style="position:absolute;left:0;top:0;display:block;user-select:none">${h}</svg></div>`;
};

/* the page around it: one row of control (what to colour by); both models are always on the page */
const _modelsPageR = modelsPage;
modelsPage = function (f) { const r = _modelsPageR(f);
  r.html = r.html.replace(/<span>Show<\/span><span class="seg">[^]*?<\/span><\/span><span style="margin-left:10px">Colour by<\/span>/, '<span>Colour by</span>').replace('<b><i>1</i>The model</b>', '<b><i>1</i>The two models, at one scale</b>')
    .replace('<span>one set of inputs feeds both</span>', f >= 1 ? '<span>drag to turn both; point at a zone, click to select it</span>' : '<span>one set of inputs feeds both</span>');
  if (f >= 1) r.head = 'Two models from the same 826 zones. The baseline is derived by rule.';
  return r; };

/* ---------- Up close, systems: the floor above its ceiling, tagged the way a mechanical drawing tags it, and under it what the model takes ---------- */
const AHU_FLOW = 7.5, AHU_N = 43;
const _floorBigR = floorBig;
floorBig = function (n, by) {
  const T0 = (x, y, t, w, c, an) => `<text x="${x}" y="${y}" font-size="12.5" font-weight="${w || 400}" fill="${c || '#111'}" text-anchor="${an || 'start'}">${t}</text>`, G0 = (x, y, t, an) => `<text x="${x}" y="${y}" font-size="11.5" fill="#6B6B6B" text-anchor="${an || 'start'}">${t}</text>`;
  const strip = rows => { const y0 = 556, X = [0, 150, 470, 904]; let o = G0(X[0], y0, 'What the model takes') + G0(X[1], y0, 'On the drawings') + G0(X[2], y0, 'In the proposed model') + G0(X[3], y0, 'Sheet', 'end') + `<path d="M0,${y0 + 7.5}H904" stroke="#111" stroke-width="1.2"/>`;
    rows.forEach((r, i) => { const y = y0 + 26 + i * 21; o += T0(X[0], y, r[0], 600) + T0(X[1], y, r[1]) + T0(X[2], y, r[2], 400, '#3D3D3D') + G0(X[3], y, r[3], 'end') + `<path d="M0,${y + 6.5}H904" stroke="#ECECEA"/>`; }); return o; };
  if (by === 'structure') return _floorBigR(n, by);
  if (by !== 'systems') { const Z = zonesOf(n), per = Z.filter(z => COND(z[4]) && 'SENW'.includes(z[6])).length, int = Z.filter(z => COND(z[4]) && z[6] === 'I').length, tz = Z.filter(z => COND(z[4])).length, off = n >= 4 && n <= 44 && n !== 27;
    const J = m3proj({ ox: 458, oy: 276, s: 11.6, az: M3.az, ky: .6, kz: .8 }), na = J.P(0, 9, 0), nb = J.P(0, 0, 0), ang = Math.atan2(na[1] - nb[1], na[0] - nb[0]) * 180 / Math.PI + 90;
    return _floorBigR(n, by) + `<g transform="translate(28,40) rotate(${ang.toFixed(1)})"><circle r="11" fill="#fff" stroke="#8C8C8A" stroke-width=".7"/><path d="M0,-9L4,5L0,2L-4,5z" fill="#2B2B2B"/></g>` + G0(46, 44, 'N')
      + strip([['Zoning', `${Z.length} rooms and spaces on the plan`, `${tz} thermal zones: ${per} perimeter, ${int} interior, ${tz - per - int} in the core`, 'A-1' + String(n).padStart(2, '0') + ' B'], ['Glass', off ? 'curtain wall, 58% of each face' : 'as the elevations draw it', `windows on the ${per} perimeter zones, face by face`, 'A-201 A'], ['Lighting', off ? `open office ${ST.ch === 'A' ? '7.8' : ST.ch !== 'B' || ST.adopted ? '5.9' : '6.9'} W/m²` : 'by room, from the schedule', off ? (ST.ch === 'B' && open('drawings').length ? 'on every office zone; to be confirmed, see Drawings' : 'on every office zone') : 'by zone', 'L-101 C'], ['People and plugs', off ? '10 m² a person; plugs 10 W/m², the usual value' : 'by use, from the brief', 'one schedule per use, 46 in all', 'calc 2']]); }
  const fl = n >= 4 && n <= 44 && n !== 27 ? n : 22, m = mepOf(fl, true), nB = c => m.B.filter(b => b[6] === c).length, tz = zonesOf(fl).filter(z => COND(z[4])).length, tag = 'AHU-' + String(fl).padStart(2, '0');
  let o = plateMEP(458, 296, 10.5, M3.az, fl, true).replace(/font-size="11"/g, 'font-size="12"');
  [[tag, `${tag}, ${AHU_FLOW} m³/s`], ['supply air main', 'supply main, 1,100 × 450'], ['VAV box', `VAV box, ${nB(MEPC.vav)}`], ['slot diffuser', `slot diffuser, ${nB(MEPC.diff)}`], ['chilled water risers', 'chilled water, tap DN 80'], ['toilet exhaust', 'toilet exhaust, 300 × 200'], ['sprinkler main', 'sprinklers, not modelled'], ['core wall', 'core wall']].forEach(([a, b]) => { o = o.replace('>' + a + '<', '>' + b + '<'); });
  if (M3.sel.n === fl) { const q = selZone(), Pz = m3proj({ ox: 458, oy: 296, s: 10.5, az: M3.az, ky: .6, kz: .8 }).P, c = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]].map(p => Pz(p[0], p[1], 0)), low = c.reduce((a, b) => b[1] > a[1] ? b : a);
    o += `<path d="M${c.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L')}z" fill="rgba(17,17,17,.10)" stroke="#111" stroke-width="1.4"/>`; }
  const rows = [['Air handler', `${tag}: ${AHU_FLOW} m³/s into a ring main, half each way`, 'one variable-volume system for the floor', 'M-203 B'], ['Terminals', `${nB(MEPC.vav)} VAV boxes, ${nB(MEPC.diff)} slot diffusers`, M3.sel.n === fl ? `${tz} thermal zones, a terminal each; outlined: ${selZone()[5].toLowerCase()}` : `${tz} thermal zones, a terminal each`, 'M-301 A'], ['Chilled water', 'tap DN 80, 175 kW coil, 6.3 L/s', fl >= 28 ? 'coil on the high-zone loop, above the exchangers' : 'coil on the low-zone loop', 'M-501 A'], ['Exhaust', 'toilets, 0.33 m³/s to the roof fan', 'in the exhaust schedule, not a zone system', 'M-410']];
  o += strip(rows);
  return o;
};

/* ---------- the riser diagram, redrawn at reading size: levels on the left, plant where it stands, what each line carries in a table ---------- */
riserSvg = function () {
  const T = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.s || 11.5}" font-weight="${o.w || 400}" fill="${o.c || '#6B6B6B'}" text-anchor="${o.a || 'start'}">${t}</text>`; };
  const lv = [-3, -2, -1].concat(Array.from({ length: 45 }, (_, i) => i + 1), [46]), H0 = 62, dy = 11.6, y = n => H0 + (lv.length - 1 - lv.indexOf(n)) * dy;
  const xL = 46, xB = 54, xS = 250, xR = 264, xS2 = 296, xR2 = 310, xA = 348, xCW1 = 500, xCW2 = 514, xEX = 628, W = 656, sel = M3.sel.n;
  let o = '';
  /* key, one line */
  [[MEPC.chs, 'chilled water, supply', 0, 0], [MEPC.chr, 'return', 1, 150], [MEPC.cw, 'condenser water', 0, 222], [MEPC.ex, 'toilet exhaust', 0, 352], [MEPC.sa, 'supply air', 0, 468]].forEach(([c, t, k, dx]) => { const x = xB + dx; o += `<path d="M${x} 12H${x + 18}" stroke="${c}" stroke-width="2.4" ${k ? 'stroke-dasharray="5 2.5"' : ''}/>` + T(x + 24, 16, t); });
  o += `<rect x="${xB + 562}" y="7" width="18" height="10" fill="${MEPC.eq}" stroke="${MEPC.eqD}" stroke-width=".8"/>` + T(xB + 586, 16, 'plant');
  /* levels */
  lv.forEach(n => { const yy = y(n), major = [1, 9, 27, 45, 46, -3, 12].includes(n) || n % 5 === 0; o += `<path d="M${xL} ${yy}H${W}" stroke="${n === 1 ? '#111' : major ? '#DADAD8' : '#F1F1EF'}" stroke-width="${n === 1 ? 1.1 : .7}"/>`;
    if (major && n !== 10 && n !== 12) o += T(xL - 8, yy + 4, n === 46 ? 'Roof' : n < 0 ? 'B' + (-n) : 'L' + n, { a: 'end', c: n === sel || [27, 45, 1].includes(n) ? '#111' : '#6B6B6B', w: n === sel || [27, 45].includes(n) ? 600 : 400 }); });
  if (sel >= 1 && sel <= 45) { o += `<path d="M${xL} ${y(sel) - dy / 2}H${W}V${y(sel) + dy / 2}H${xL}z" fill="rgba(17,17,17,.06)" stroke="#111" stroke-width=".9"/>`; if (![1, 9, 27, 45].includes(sel) && sel % 5) o += T(xL - 8, y(sel) + 4, 'L' + sel, { a: 'end', c: '#111', w: 600 }); }
  [[45, 46, 'roof plant'], [28, 44, 'high zone, offices'], [27, 27, 'plant, refuge'], [9, 26, 'low zone, offices'], [4, 8, 'podium offices'], [1, 3, 'lobby, retail'], [-3, -1, 'basements']].forEach(([a, b, t]) => { const y0 = y(b) - dy / 2 + 1.5, y1 = y(a) + dy / 2 - 1.5; o += `<path d="M${xB} ${y0}V${y1}" stroke="#8C8C8A" stroke-width="1.2"/>` + T(xB + 8, (y0 + y1) / 2 + 4, t); });
  /* plant */
  const blk = (x, yy, w, h, t, c) => `<rect x="${x}" y="${yy}" width="${w}" height="${h}" fill="${c || MEPC.eq}" stroke="${MEPC.eqD}" stroke-width=".9"/>` + T(x + w / 2, yy + h / 2 + 4, t, { s: 11, a: 'middle', c: '#17474A', w: 600 });
  const yc = y(-3) - 2, yp = y(27) - 9, yt = y(46) - 16;
  [0, 1, 2].forEach(i => { o += blk(196 + i * 62, yc, 54, 18, 'CH-' + (i + 1)); }); o += T(196, yc + 33, 'three chillers, 2,800 kW each; condensers rated 2.5 MPa');
  o += blk(372, yp, 112, 18, 'PHE-1, PHE-2') + `<path d="M428 ${yp}v18" stroke="${MEPC.eqD}" stroke-width=".9"/>`; 
  [0, 1, 2, 3].forEach(i => { o += blk(440 + i * 38, yt, 34, 16, 'CT-' + (i + 1), '#DCECEC'); });
  /* chilled water: B3 to L27, then from the exchangers to L44 */
  o += `<path d="M208 ${yc - 8}H332M${xS} ${yc - 8}V${y(27) + 2}H372${[0, 1, 2].map(i => `M${208 + i * 62} ${yc}v-8`).join('')}" stroke="${MEPC.chs}" stroke-width="2.6" fill="none"/><path d="M220 ${yc - 14}H344M${xR} ${yc - 14}V${y(27) + 6}H372${[0, 1, 2].map(i => `M${220 + i * 62} ${yc}v-14`).join('')}" stroke="${MEPC.chr}" stroke-width="2.6" stroke-dasharray="5 2.5" fill="none"/>`;
  o += `<path d="M372 ${y(27) - 6}H${xS2}V${y(44)}" stroke="${MEPC.chs}" stroke-width="2.2" fill="none"/><path d="M372 ${y(27) - 2.5}H${xR2}V${y(44)}" stroke="${MEPC.chr}" stroke-width="2.2" stroke-dasharray="5 2.5" fill="none"/>`;
  o += T(xS - 8, y(17) + 4, 'DN 400', { a: 'end', c: MEPC.chs, w: 600 }) + T(xS2 - 8, y(37) + 4, 'DN 300', { a: 'end', c: MEPC.chs, w: 600 });
  /* condenser water: towers on the roof, down to the chillers */
  o += `<path d="M457 ${yt + 16}V${yt + 24}H571V${yt + 16}M495 ${yt + 16}v8M533 ${yt + 16}v8M${xCW1} ${yt + 24}V${yc - 20}H232${[0, 1, 2].map(i => `M${232 + i * 62} ${yc}v-20`).join('')}" stroke="${MEPC.cw}" stroke-width="2.4" fill="none"/><path d="M465 ${yt + 16}V${yt + 29}H579V${yt + 16}M503 ${yt + 16}v13M541 ${yt + 16}v13M${xCW2} ${yt + 29}V${yc - 26}H242${[0, 1, 2].map(i => `M${242 + i * 62} ${yc}v-26`).join('')}" stroke="${MEPC.cw}" stroke-width="2.4" stroke-dasharray="5 2.5" fill="none"/>` + T(xCW2 + 8, y(18) + 4, 'DN 500', { c: '#B35A22', w: 600 });
  /* pumps, where the mechanical set puts them */
  const pump = (x, yy, t, an, c) => `<circle cx="${x}" cy="${yy}" r="5.5" fill="#fff" stroke="${c}" stroke-width="1.4"/><path d="M${x - 2.6},${yy + 2.6}L${x},${yy - 3.4}L${x + 2.6},${yy + 2.6}z" fill="${c}"/>` + T(x + (an === 'end' ? -10 : 10), yy + 4, t, { s: 11, a: an, c: '#6B6B6B' });
  o += pump(xS, y(2) + 2, 'CHWP-1 to 4', 'end', MEPC.chs) + pump(338, y(27) - 6, '', 'end', MEPC.chs) + T(288, y(27) - 3, 'CHWP-5, 6', { s: 11, a: 'end' }) + pump(xCW1, y(3), 'CWP-1 to 4', 'end', MEPC.cw);
  /* a floor AHU on every office floor; exhaust to the roof fan */
  lv.forEach(n => { if (n < 1 || n > 44 || n === 27) return; const yy = y(n), hi = n >= 28, xs = hi ? xS2 : xS, xr = hi ? xR2 : xR, xa = hi ? xA + 20 : xA;
    o += `<path d="M${xs} ${yy - 2}H${xa}M${xr} ${yy + 2}H${xa}" stroke="${MEPC.chs}" stroke-width=".8" opacity=".85"/><rect x="${xa}" y="${yy - 4}" width="20" height="8" fill="${MEPC.eq}" stroke="${MEPC.eqD}" stroke-width=".7"/><path d="M${xa + 20} ${yy}H${xa + 36}" stroke="${MEPC.sa}" stroke-width="1.6"/><path d="M${xEX} ${yy}H${xEX + 22}" stroke="${MEPC.ex}" stroke-width="1"/>`;
    if ((n % 5 === 0 && Math.abs(n - sel) > 1 && Math.abs(n - 12) > 1) || n === 12 || n === sel) o += T(xa + 42, yy + 4, 'AHU-' + String(n).padStart(2, '0') + (n === 12 ? ', server room' : ''), { s: 11, c: n === sel ? '#111' : '#6B6B6B', w: n === sel ? 600 : 400 }); });
  o += `<path d="M${xEX} ${y(1)}V${yt + 12}" stroke="${MEPC.ex}" stroke-width="2.4"/><rect x="${xEX - 11}" y="${yt}" width="22" height="12" fill="#fff" stroke="${MEPC.ex}" stroke-width="1.1"/>` + T(xEX + 16, yt + 10, 'EF-1', { s: 11, c: '#5A5A58', w: 600 });
  /* what each line carries: a table, in the page's own grammar */
  const rx = 684, rw = 220, rows = [['Chilled water', '8,400 kW'], ['Supply, return', '6.7, 13.3 °C'], ['Above L27', '7.8, 14.4 °C'], ['Flow', '304 L/s'], ['Low-zone riser', 'DN 400'], ['High-zone riser', 'DN 300'], ['Condenser water', '430 L/s'], ['Cooling towers', '4 cells, roof'], ['Pumps', '4 + 2 chilled, 4 condenser'], ['Floor AHUs', `${AHU_N}, ${AHU_FLOW} m³/s each`], ['Supply air in all', `${Math.round(AHU_N * AHU_FLOW)} m³/s`], ['Outdoor air', '1.0 m³/s a floor'], ['Toilet exhaust', '14 m³/s']];
  o += T(rx, 50, 'What each line carries') + `<path d="M${rx},57.5h${rw}" stroke="#111" stroke-width="1.2"/>`;
  rows.forEach((r, i) => { const yy = 76 + i * 21; o += T(rx, yy, r[0], { s: 12.5, c: '#111' }) + T(rx + rw, yy, r[1], { s: 12.5, c: '#111', w: 600, a: 'end' }) + `<path d="M${rx},${yy + 6.5}h${rw}" stroke="#ECECEA"/>`; });
  ['Plate exchangers at L27 break the', 'pressure for the coils above them.', '', 'Drawn as the mechanical set draws it;', 'levels evenly spaced, not to scale.'].forEach((t, i) => { o += T(rx, 76 + rows.length * 21 + 14 + i * 15, t); });
  return `<svg viewBox="0 0 904 660" width="904" height="660" style="display:block" font-family="Instrument Sans,sans-serif">${o}</svg>`;
};
