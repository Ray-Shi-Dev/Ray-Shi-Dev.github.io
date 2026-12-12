/* Round 10: the two Compliance views redrawn from Ray's Pinterest 圖表 board.
   Check a baseline: what the screen does, as a pipeline across the top (a CI run summary); then the FT matrix (#95): every check by
   every run, the value itself in a solid cell, the rule beside it, the problems keyed to notes (#8), labels set against the marks (#289).
   Which rule applies: a decision tree (#129, #130): the questions Appendix G asks, the path this building takes drawn in black,
   the ten baseline systems as its leaves, an exception as a jump between leaves. */
const BLM = [
  // group, check, section, value per run, the rule, state per run (o ok, x off, j a person decides, n not applicable), note index, value after the fix
  ['Simulation', 'Floor area', 'Table G3.1 #1', ['84,600', '84,600', '84,600', '84,600'], 'same as proposed', 'oooo'],
  ['Simulation', 'Four orientations', 'Table G3.1 #5(a)', ['run', 'run', 'run', 'run'], 'all four, averaged', 'oooo'],
  ['Simulation', 'Unmet load hours', 'G3.1.2.3', ['212 h', '188 h', '236 h', '412 h'], '300 h or fewer', 'ooox', 1, ['212 h', '188 h', '236 h', '264 h']],
  ['Envelope', 'Window-to-wall ratio', 'Table G3.1 #5(c)', ['40.0%', '40.0%', '40.0%', '40.0%'], '40%', 'oooo'],
  ['Envelope', 'Glazing SHGC', 'Tables 5.5', ['0.40', '0.40', '0.40', '0.40'], '0.25 in zone 2', 'xxxx', 2, ['0.25', '0.25', '0.25', '0.25']],
  ['Envelope', 'Wall and roof U-values', 'Tables 5.5', ['0.86', '0.86', '0.86', '0.86'], '0.86 W/m²K wall', 'oooo'],
  ['Envelope', 'Skylights', 'Table G3.1 #5(e)', ['—', '—', '—', '—'], 'none in the design', 'nnnn'],
  ['Lighting', 'Lighting power, podium', 'Table 9.5.1', ['9.7', '9.7', '9.7', '9.7'], 'office 9.7, retail 15.1', 'jjjj', 3, ['15.1', '15.1', '15.1', '15.1']],
  ['Loads', 'Receptacle loads', 'Table G3.1 #12', ['10.8', '10.8', '10.8', '10.8'], 'same as proposed', 'oooo'],
  ['Loads', 'Schedules', 'Table G3.1 #4', ['46', '46', '46', '46'], 'same as proposed', 'oooo'],
  ['Loads', 'Hot water source', 'Table G3.1 #11', ['electric', 'electric', 'electric', 'electric'], 'same as proposed', 'oooo'],
  ['Air', 'System type', 'Tables G3.1.1A, B', ['Sys 8', 'Sys 8', 'Sys 8', 'Sys 8'], 'System 8', 'oooo'],
  ['Air', 'L12 server room', 'G3.1.1, exceptions', ['Sys 8', 'Sys 8', 'Sys 8', 'Sys 8'], 'System 4, if it differs', 'jjjj', 4, ['Sys 4', 'Sys 4', 'Sys 4', 'Sys 4']],
  ['Air', 'Sizing factors', 'G3.1.2.2', ['1.15, 1.25', '1.15, 1.25', '1.15, 1.25', '1.15, 1.25'], '1.15 cool, 1.25 heat', 'oooo'],
  ['Air', 'Fan power', 'G3.1.2.10', ['412 kW', '412 kW', '412 kW', '412 kW'], '371 kW or less', 'xxxx', 5, ['368 kW', '368 kW', '368 kW', '368 kW']],
  ['Air', 'Economizer', 'Table G3.1.2.6A', ['none', 'none', 'none', 'none'], 'none in zone 2A', 'oooo'],
  ['Water', 'Chilled-water pumps', 'G3.1.3.10', ['349', '349', '349', '349'], '349 W per L/s', 'oooo'],
  ['Water', 'Condenser pumps', 'G3.1.3.11', ['301', '301', '301', '301'], '301 W per L/s', 'oooo']
];
const BLN = { 1: ['270° run: 412 unmet hours', 'AHU-B3 too small in its sizing run', 'Baseline 270° › AHU-B3 › cooling coil'], 2: ['SHGC 0.40 entered', 'the zone 2 table gives 0.25', 'Baseline glazing › SHGC'],
  3: ['Retail podium on the office value', 'split it as retail, or keep one type', 'your call, with the floor areas'], 4: ['Server room on the tower’s system', 'its own if its load differs enough', 'your call; see “Which rule applies”'], 5: ['11% over the fan allowance', 'heat-recovery addition; the baseline has no heat recovery', 'Baseline AHU-B1 to B4 › fan power'] };
const blT = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.s || 12}" font-weight="${o.w || 400}" fill="${o.c || '#111'}" text-anchor="${o.a || 'start'}" font-family="${o.f || 'Instrument Sans,sans-serif'}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${t}</text>`; };
const BMONO = 'Instrument Sans,sans-serif';
function blTally(late) { const c = { fix: 0, you: 0, ok: 0, na: 0 }; BLM.forEach(r => { const s = r[5]; if (s.includes('n')) c.na++; else if (s.includes('x')) late ? c.ok++ : c.fix++; else if (s.includes('j')) late ? c.ok++ : c.you++; else c.ok++; }); return c; }
/* what the screen does: a run, left to right */
function blPipe(late) {
  const T = blT, c = blTally(late), H = 132; let o = '';
  const node = (x, w, head, sub, body) => `<rect x="${x}" y="14" width="${w}" height="104" rx="6" fill="#fff" stroke="#DADAD8"/>` + T(x + 14, 36, head, { s: 10.5, c: '#6B6B6B' }) + body + (sub ? T(x + 14, 106, sub, { s: 10.5, c: '#6B6B6B' }) : '');
  const arrow = x => `<path d="M${x} 66H${x + 22}" stroke="#111" stroke-width="1.2"/><path d="M${x + 22} 62l7 4-7 4z" fill="#111"/>`;
  o += node(0, 214, 'Read from IES VE', 'read only; the model stays in IES VE', `<g transform="translate(14,48)"><rect width="20" height="25" rx="2" fill="#fff" stroke="#111"/><path d="M13 0v7h7" fill="none" stroke="#111"/>${T(10, 20, 'PDF', { s: 6.5, w: 600, a: 'middle', f: BMONO })}<rect x="26" width="20" height="25" rx="2" fill="#fff" stroke="#111"/><path d="M39 0v7h7" fill="none" stroke="#111"/>${T(36, 20, 'CSV', { s: 6.5, w: 600, a: 'middle', f: BMONO })}</g>` + T(72, 59, 'BPRM report', { s: 12, w: 600 }) + T(72, 75, 'and room data, 3 Dec', { s: 11, c: '#3D3D3D' }));
  o += arrow(222);
  o += node(258, 170, 'Compared', '826 zones, in all four runs', T(272, 76, '22,792', { s: 30, w: 600 }) + T(272, 92, 'values against Appendix G', { s: 11, c: '#3D3D3D' }));
  o += arrow(436);
  // the result: four counts, the two that need someone in orange
  const R = [[c.fix, 'to fix in IES VE', '#EE5019', '#fff'], [c.you, 'for you to decide', '#FBE3D8', '#EE5019'], [c.ok, 'as the rule sets', '#2B2B2B', '#fff'], [c.na, 'does not apply', '#fff', '#8C8C8A']];
  o += `<rect x="472" y="14" width="432" height="104" rx="6" fill="#fff" stroke="#DADAD8"/>` + T(486, 36, late ? 'Result, rechecked 8 Dec' : 'Result', { s: 10.5, c: '#6B6B6B' });
  R.forEach(([n, t, bg, fg], i) => { const x = 486 + i * 104; o += `<rect x="${x}" y="46" width="96" height="58" rx="4" fill="${bg}" ${bg === '#fff' ? 'stroke="#C9C9C6" stroke-dasharray="3 2"' : bg === '#FBE3D8' ? 'stroke="#EE5019"' : ''}/>` + T(x + 10, 76, n, { s: 26, w: 600, c: fg }) + T(x + 10, 96, t, { s: 10.5, c: fg === '#fff' ? 'rgba(255,255,255,.85)' : fg }); });
  return `<svg viewBox="0 0 904 ${H}" width="904" height="${H}" style="display:block">${o}</svg>`;
}
/* the matrix */
function blMatrix2(late) {
  const T = blT, LX = 196, CX = 210, CW = 64, CH = 26, GAP = 3, RX = CX + 4 * (CW + GAP) + 10, NX = 640, top = 86, GH = 26;
  let o = '', y = top, last = '', marks = [];
  // run heads: the footprint turned, as the column says
  [0, 90, 180, 270].forEach((r, i) => { const cx = CX + i * (CW + GAP) + CW / 2, cy = 38, a = (BLD.rot + r) * Math.PI / 180, P = [[-12, -7], [12, -7], [12, 7], [-12, 7]].map(([u, v]) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)]);
    o += `<path d="M${P.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')}Z" fill="#F1F1EF" stroke="#8C8C8A" stroke-width=".8"/><path d="M${P[2][0].toFixed(1)} ${P[2][1].toFixed(1)}L${P[3][0].toFixed(1)} ${P[3][1].toFixed(1)}" stroke="#111" stroke-width="2.4"/>` + T(cx, 70, r + '°', { s: 11, w: 600, a: 'middle', f: BMONO }); });
  o += T(LX, 70, 'Check', { s: 11, c: '#6B6B6B', a: 'end' }) + T(RX, 70, 'Appendix G sets', { s: 11, c: '#6B6B6B' }) + T(NX, 70, late ? 'What changed, 8 Dec' : 'What to do', { s: 11, c: '#6B6B6B' });
  o += `<path d="M0 ${top - 8}H904" stroke="#111" stroke-width="1.2"/>`;
  BLM.forEach((r, k) => {
    if (r[0] !== last) { if (k) { y += 6; o += `<path d="M0 ${y - 3}H${NX - 16}" stroke="#E4E4E1"/>`; } last = r[0]; o += T(0, y + 17, r[0], { s: 10.5, w: 600, c: '#8C8C8A' }); }
    const st = r[5], prob = /[xj]/.test(st), fixed = late && prob;
    o += T(LX, y + 13, r[1], { s: 12.5, w: prob && !late ? 600 : 400, c: st[0] === 'n' ? '#A3A3A3' : '#111', a: 'end' }) + T(LX, y + 24, r[2], { s: 8.5, f: BMONO, c: '#9C9C99', a: 'end' });
    for (let i = 0; i < 4; i++) { const s = st[i], x = CX + i * (CW + GAP), v = fixed ? r[7][i] : r[3][i], changed = fixed && r[7][i] !== r[3][i];
      const bg = s === 'n' ? '#fff' : fixed ? '#E9E9E6' : s === 'x' ? '#EE5019' : s === 'j' ? '#FBE3D8' : '#EDEDEA', fg = s === 'n' ? '#B9B9B6' : fixed ? '#111' : s === 'x' ? '#fff' : s === 'j' ? '#EE5019' : '#3D3D3D';
      o += `<rect x="${x}" y="${y + 1}" width="${CW}" height="${CH}" fill="${bg}" ${s === 'n' ? 'stroke="#D4D4D1" stroke-dasharray="3 2"' : s === 'j' && !late ? 'stroke="#EE5019" stroke-width="1"' : ''}/>` + T(x + CW / 2, y + 18, v, { s: v.length > 7 ? 9.5 : 10.5, f: BMONO, w: s === 'x' && !late ? 600 : 400, c: fg, a: 'middle' });
      if (changed) o += `<path d="M${x + CW - 8} ${y + 1}h8v8z" fill="#EE5019"/>`; }
    o += T(RX, y + 18, r[4], { s: 11, c: st[0] === 'n' ? '#A3A3A3' : '#3D3D3D' });
    if (r[6]) { const ex = RX + 126; marks.push({ i: r[6], y: y + 14, ex, kind: st.includes('x') ? 'x' : 'j' }); o += `<circle cx="${ex}" cy="${y + 14}" r="7.5" fill="${late ? '#fff' : st.includes('x') ? '#EE5019' : '#fff'}" stroke="${late ? '#8C8C8A' : '#EE5019'}" stroke-width="1.2"/>` + T(ex, y + 17.5, r[6], { s: 9.5, w: 700, a: 'middle', c: late ? '#6B6B6B' : st.includes('x') ? '#fff' : '#EE5019', f: BMONO }); }
    y += CH + GAP; });
  // the notes, each next to its row where it can be, never on top of another
  let ny = top; marks.forEach(m => { const t = Math.max(m.y - 14, ny), n = BLN[m.i];
    o += `<path d="M${m.ex + 8} ${m.y}H${NX - 14}L${NX - 6} ${t + 4}" stroke="${late ? '#C9C9C6' : '#EE5019'}" stroke-width=".8" fill="none"/>`;
    o += T(NX, t + 8, late ? (m.kind === 'x' ? 'Fixed in IES VE, rechecked' : 'Decided by you') : n[0], { s: 12, w: 600, c: late ? '#3D3D3D' : '#111' }) + T(NX, t + 23, late ? 'was: ' + n[0].toLowerCase() : n[1], { s: 11, c: '#3D3D3D' }) + (late ? '' : T(NX, t + 37, n[2], { s: 9.5, f: BMONO, c: m.kind === 'x' ? '#EE5019' : '#6B6B6B' }));
    ny = t + 52; });
  const H = Math.max(y, ny) + 10;
  o += `<path d="M0 ${y + 4}H904" stroke="#111" stroke-width="1.2"/>` + T(0, y + 22, 'Sections are ASHRAE 90.1-2010 Appendix G as used by LEED v4; grouped as in the DOE/PNNL review manual. The standard’s text is not reproduced.', { s: 10, c: '#8C8C8A' });
  return `<svg viewBox="0 0 904 ${H + 26}" width="904" height="${H + 26}" style="display:block">${o}</svg>`;
}
blCheckPage = function () {
  const late = ST.ch === 'C' || ST.ch === 'D', c = blTally(late);
  const html = secH(1, 'What this does', 'reads a baseline built in another tool, and checks every value against the rule', blPipe(late), 10)
    + secH(2, `${BLM.length} checks, each in all four runs`, late ? 'grey cells are as the rule sets; a corner mark shows what changed' : 'orange is off the rule; pale orange needs your call', blMatrix2(late), 12);
  return { cap: 'Compliance　›　Baseline from IES VE', head: late ? 'The IES VE baseline now matches the rule in every run.' : `The IES VE baseline: ${c.fix} values to fix, ${c.you} calls for you.`, html };
};
/* ---------- Which rule applies: a decision tree ---------- */
const SYSN = [[1, 'Packaged terminal AC'], [2, 'Packaged terminal heat pump'], [3, 'Packaged rooftop, single zone'], [4, 'Packaged rooftop heat pump'], [5, 'Packaged VAV, reheat'], [6, 'Packaged VAV, fan-powered boxes'], [7, 'VAV with reheat'], [8, 'VAV, fan-powered boxes'], [9, 'Heating and ventilation'], [10, 'Heating, ventilation, electric']];
const RQP = { dc: { path: ['no', 'no', 'big', 'elec'], leaf: 8, facts: ['not heated-only', 'offices', '45 floors, 84,600 m²', 'electric'] },
  dt: { path: ['no', 'no', 'big', 'elec'], leaf: 8, jump: 4, facts: ['not heated-only', 'offices', '45 floors, 84,600 m²', 'electric'] },
  ho: { path: ['yes', '', '', 'fossil'], leaf: 9, facts: ['heated only, storage', '', '', 'gas'] } };
function rqTree(k) {
  const T = blT, q = RQP[k], L0 = 34, LS = 33, Ly = i => L0 + i * LS, mid = (a, b) => (Ly(a) + Ly(b)) / 2, X = { root: 8, q1: 178, q2: 318, q3: 450, h: 640, leaf: 668 }, yT = mid(4, 5);
  const onE = '#111', offE = '#D4D4D1'; let o = '', lines = [], lab = '';
  const seg = (pts, on) => lines.push([pts, on]);
  const P = q.path, heated = P[0] === 'yes', taken = { q1yes: heated, q1no: !heated, q2yes: false, q2no: !heated, small: false, mid: false, big: P[2] === 'big' };
  // trunk and branches (orthogonal, like a flowchart)
  seg([[X.root + 104, yT], [X.q1 - 9, yT]], true);
  seg([[X.q1 + 9, yT], [X.q2 - 9, yT]], taken.q1no); seg([[X.q1, yT + 9], [X.q1, mid(8, 9)], [X.h - 7, mid(8, 9)]], taken.q1yes);
  seg([[X.q2 + 9, yT], [X.q3 - 9, yT]], taken.q2no); seg([[X.q2, yT - 9], [X.q2, mid(0, 1)], [X.h - 7, mid(0, 1)]], taken.q2yes);
  seg([[X.q3 + 9, yT], [X.q3 + 40, yT], [X.q3 + 40, mid(2, 3)], [X.h - 7, mid(2, 3)]], taken.small); seg([[X.q3 + 40, yT], [X.q3 + 40, mid(4, 5)], [X.h - 7, mid(4, 5)]], taken.mid); seg([[X.q3 + 40, yT], [X.q3 + 40, mid(6, 7)], [X.h - 7, mid(6, 7)]], taken.big);
  // heating splits into the ten leaves
  [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]].forEach(([a, b]) => { const pairOn = Math.floor((q.leaf - 1) / 2) === Math.floor(a / 2);
    seg([[X.h + 7, mid(a, b)], [X.h + 18, mid(a, b)], [X.h + 18, Ly(a)], [X.leaf, Ly(a)]], pairOn && q.leaf === a + 1); seg([[X.h + 18, mid(a, b)], [X.h + 18, Ly(b)], [X.leaf, Ly(b)]], pairOn && q.leaf === b + 1); });
  lines.sort((a, b) => a[1] - b[1]).forEach(([pts, on]) => { o += `<path d="M${pts.map(p => p[0] + ' ' + p[1]).join('L')}" fill="none" stroke="${on ? onE : offE}" stroke-width="${on ? 2.2 : 1}" stroke-linejoin="round"/>`; });
  // nodes: the question diamonds, the heating nodes, the root card
  const dia = (x, y, on) => `<path d="M${x} ${y - 9}L${x + 9} ${y}L${x} ${y + 9}L${x - 9} ${y}z" fill="${on ? '#111' : '#fff'}" stroke="${on ? '#111' : '#B9B9B6'}" stroke-width="1.2"/>`;
  o += `<rect x="${X.root}" y="${yT - 30}" width="104" height="60" rx="5" fill="#fff" stroke="#111" stroke-width="1.2"/>` + T(X.root + 10, yT - 11, 'This building', { s: 11.5, w: 600 }) + T(X.root + 10, yT + 5, k === 'ho' ? 'warehouse' : 'office tower', { s: 10.5, c: '#3D3D3D' }) + T(X.root + 10, yT + 19, k === 'ho' ? '6,000 m², gas' : '45 floors, electric', { s: 10.5, c: '#3D3D3D' });
  o += dia(X.q1, yT, true) + dia(X.q2, yT, !heated) + dia(X.q3, yT, !heated);
  const Q = [[X.q1, 'Heated only,', 'never cooled?'], [X.q2, 'Residential?', ''], [X.q3, 'How many floors,', 'how much area?']];
  Q.forEach(([x, a, b], i) => { const on = i === 0 || !heated, ax = i === 1 ? x - 14 : i === 2 ? x + 30 : x, an = i ? 'end' : 'middle'; o += T(ax, yT - 34, a, { s: 11.5, w: 600, a: an, c: on ? '#111' : '#A3A3A3' }) + (b ? T(ax, yT - 20, b, { s: 11.5, w: 600, a: an, c: on ? '#111' : '#A3A3A3' }) : ''); });
  // edge labels: the answer, and the fact it rests on, on the path taken
  const el = (x, y, t, on, an) => T(x, y, t, { s: 10, c: on ? '#111' : '#A3A3A3', w: on ? 600 : 400, a: an || 'start' });
  lab += el(X.q1 + 14, yT - 6, 'no', taken.q1no) + el(X.q1 + 6, mid(8, 9) - 6, 'yes', taken.q1yes) + el(X.q2 + 14, yT - 6, 'no', taken.q2no) + el(X.q2 + 6, mid(0, 1) - 6, 'yes', taken.q2yes);
  if (taken.q1no) lab += T(X.q1 + 14, yT + 14, q.facts[0], { s: 9.5, c: '#6B6B6B' }); if (taken.q2no) lab += T(X.q2 + 14, yT + 14, q.facts[1], { s: 9.5, c: '#6B6B6B' });
  lab += el(X.q3 + 46, mid(2, 3) - 5, '≤3 floors, <2,300 m²', taken.small) + el(X.q3 + 46, mid(4, 5) - 5, '4–5 floors, or ≤14,000 m²', taken.mid) + el(X.q3 + 46, mid(6, 7) - 5, '>5 floors, or >14,000 m²', taken.big);
  if (taken.big) lab += T(X.q3 + 46, mid(6, 7) + 12, q.facts[2], { s: 9.5, c: '#6B6B6B' });
  [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]].forEach(([a, b]) => { const on = Math.floor((q.leaf - 1) / 2) === Math.floor(a / 2); o += `<circle cx="${X.h}" cy="${mid(a, b)}" r="6.5" fill="${on ? '#111' : '#fff'}" stroke="${on ? '#111' : '#B9B9B6'}" stroke-width="1.2"/>`;
    if (on) lab += T(X.h, mid(a, b) + 20, q.facts[3], { s: 9.5, w: 600, a: 'middle' }); });
  lab += T(X.h, 14, 'Heating', { s: 10, c: '#6B6B6B', a: 'middle' }) + T(X.h + 18, Ly(0) - 22 + 8, '', {});
  // the leaves: the ten baseline systems
  SYSN.forEach(([n, nm], i) => { const y = Ly(i), on = n === q.leaf, jmp = q.jump === n;
    if (on) o += `<rect x="${X.leaf}" y="${y - 13}" width="${904 - X.leaf}" height="26" rx="13" fill="#111"/>`; if (jmp) o += `<rect x="${X.leaf + .5}" y="${y - 12.5}" width="${903 - X.leaf}" height="25" rx="12.5" fill="#fff" stroke="#EE5019" stroke-dasharray="4 2.5"/>`;
    lab += T(X.leaf + 12, y + 4, 'System ' + n, { s: 12, w: 600, c: on ? '#fff' : jmp ? '#EE5019' : '#8C8C8A' }) + T(X.leaf + 78, y + 4, jmp ? 'server room only, if its load differs' : nm, { s: 9.5, c: on ? '#E4E4E1' : jmp ? '#EE5019' : '#A3A3A3', w: jmp ? 600 : 400 }); });
  lab += T(X.leaf, 14, 'Baseline system, Table G3.1.1A', { s: 10, c: '#6B6B6B' });
  if (q.jump) { const y8 = Ly(q.leaf - 1), y4 = Ly(q.jump - 1), xx = X.leaf - 6; o += `<path d="M${X.leaf + 4} ${y8 - 12}C${xx - 8} ${y8 - 40} ${xx - 8} ${y4 + 30} ${X.leaf - 2} ${y4}" fill="none" stroke="#EE5019" stroke-width="1.3" stroke-dasharray="4 3"/><path d="M${X.leaf - 2} ${y4}l-7 -4v8z" fill="#EE5019"/>`;
   }
  const H = Ly(9) + 24; return `<svg viewBox="0 0 904 ${H}" width="904" height="${H}" style="display:block">${o}${lab}</svg>`;
}
function rqExc(q) {
  const T = blT, n = q.mods.length; let o = '';
  q.mods.forEach(([st, nm, ds, sec], k) => { const x = k * (904 / n), w = 904 / n - 12, c = st === 2 ? '#EE5019' : st === 1 ? '#111' : '#C9C9C6';
    o += `<rect x="${x}" y="0" width="${w}" height="96" rx="5" fill="${st === 2 ? '#FFF6F2' : '#fff'}" stroke="${c}" ${st === 3 ? 'stroke-dasharray="4 3"' : ''} stroke-width="${st === 3 ? 1 : 1.2}"/>`
      + T(x + 12, 20, st === 1 ? 'Applies' : st === 2 ? 'Your call' : 'Does not apply', { s: 10.5, w: 600, c: st === 2 ? '#EE5019' : st === 1 ? '#111' : '#8C8C8A' }) + T(x + w - 12, 20, sec, { s: 9, f: BMONO, c: '#8C8C8A', a: 'end' })
      + T(x + 12, 42, nm, { s: 13, w: 600, c: st === 3 ? '#8C8C8A' : '#111' });
    const words = ds.split(' '), ls = ['']; words.forEach(v => { if ((ls[ls.length - 1] + ' ' + v).trim().length > Math.floor(w / 6.2)) ls.push(v); else ls[ls.length - 1] = (ls[ls.length - 1] + ' ' + v).trim(); });
    ls.slice(0, 3).forEach((l, i) => { o += T(x + 12, 61 + i * 14, l, { s: 11, c: st === 3 ? '#A3A3A3' : '#3D3D3D' }); }); });
  return `<svg viewBox="0 0 904 100" width="904" height="100" style="display:block">${o}</svg>`;
}
blRulePage = function () {
  const k = ST.rq || 'dc', q = RQ[k];
  const cases = `<div class="rqcase"><span>Example cases</span><span class="seg">${Object.keys(RQ).map(x => `<span data-rq="${x}" class="${x === k ? 'on' : ''}">${RQ[x].t}</span>`).join('')}</span></div>`;
  const form = `<div class="rqf">${q.in.map(([a, b]) => `<label><span>${a}</span><i>${b}<svg width="9" height="9" viewBox="0 0 9 9"><path d="M1.5 3l3 3 3-3" fill="none" stroke="#6B6B6B" stroke-width="1.2"/></svg></i></label>`).join('')}</div>`;
  const you = q.you.map((x, i) => `<div class="rqy"><i>${i + 1}</i><span>${x}</span></div>`).join('');
  const html = cases + (q.note ? strip(q.note) : '') + secH(1, 'The building, as enfilade read it', 'change any field and the path redraws', form, 12)
    + secH(2, 'The questions Appendix G asks, and this building’s answers', 'the path in black ends at the baseline system', rqTree(k), 14)
    + secH(3, 'Then the exceptions', 'tested in this order, after the table', rqExc(q), 14)
    + secH(4, 'Left to a person', 'enfilade does not decide these', you, 14) + `<p class="dnote">Section and system numbers point to the standard; its text is not reproduced, and the descriptions are ours.</p>`;
  return { cap: 'Compliance　›　Which rule applies', head: q.t + ': ' + q.h, html };
};
