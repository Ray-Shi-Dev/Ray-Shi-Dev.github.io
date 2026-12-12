/* Round 9. Two views under Compliance, from 4 Dec on, redrawn with the method that worked on the start page:
   list what the screen must say first, borrow one artefact the engineer already reads, one mark per datum, and show how far, not only pass or fail.
   "Check a baseline from another tool": every value Appendix G sets, compared in each of the four baseline runs, drawn as its distance from
   what the rule sets (the same language as the 243-provision view). Borrowed: a test matrix, and the compliance margin scale.
   "Which rule applies": the lookup an engineer actually does, Table G3.1.1A, drawn as the table with the building's row and column lit,
   and the exceptions as moves away from that cell. Borrowed: the table itself, read with a crosshair.
   Sections are ASHRAE 90.1-2010 Appendix G (LEED v4) as cited by the checker in the enfilade repo; system names and wording are ours. */
const BLR = [
  // group, check, section, kind (eq: should equal the rule; max: must not exceed; cat: same or not; na), deviation per run in % (or 0/1/2 for cat), values compared, note
  ['Simulation general', 'Floor area and floors', 'Table G3.1 #1', 'eq', [0, 0, 0, 0], 3304, 'zone areas, 826 × 4'],
  ['Simulation general', 'Four orientations, averaged', 'Table G3.1 #5(a)', 'cat', [0, 0, 0, 0], 4, 'runs'],
  ['Simulation general', 'Unmet load hours, 300 or fewer', 'G3.1.2.3', 'max', [-29, -37, -21, 37], 4, 'runs', ['270° run: 412 h, 300 allowed', 'AHU-B3 too small in its sizing run', 'Baseline 270° › AHU-B3 › coil']],
  ['Building envelope', 'Window-to-wall ratio, 40%', 'Table G3.1 #5(c)', 'eq', [0, 0, 0, 0], 16, 'façades'],
  ['Building envelope', 'Wall, roof and glazing values', 'Table G3.1 #5(b), Tables 5.5', 'eq', [60, 60, 60, 60], 11872, 'surfaces', ['SHGC 0.40; the table gives 0.25', 'every U-value is right', 'Baseline glazing › SHGC']],
  ['Building envelope', 'Skylights', 'Table G3.1 #5(e)', 'na', null, 0, 'none in the design'],
  ['Interior lighting', 'Lighting power', 'Table G3.1 #6, Table 9.5.1', 'judge', [-38, -38, -38, -38], 3304, 'zones', ['Retail podium on the office value', 'split it as retail, or keep one type', 'a person decides, with the floor areas']],
  ['Loads and schedules', 'Receptacle and process loads', 'Table G3.1 #12', 'eq', [0, 0, 0, 0], 3304, 'zones'],
  ['Loads and schedules', 'Schedules the same as proposed', 'Table G3.1 #4', 'cat', [0, 0, 0, 0], 184, 'schedules'],
  ['Service water heating', 'Same energy source', 'Table G3.1 #11', 'cat', [0, 0, 0, 0], 4, 'runs'],
  ['Airside HVAC', 'System type, System 8', 'G3.1.1, Tables G3.1.1A, B', 'cat', [0, 0, 0, 0], 192, 'air systems'],
  ['Airside HVAC', 'Areas with different loads', 'G3.1.1, exceptions', 'judge', [1, 1, 1, 1], 4, 'L12 server room', ['L12 server room on System 8', 'its own system, if its load differs', 'see “Which rule applies”']],
  ['Airside HVAC', 'Sizing, 15% cooling, 25% heating', 'G3.1.2.2', 'eq', [0, 0, 0, 0], 192, 'air systems'],
  ['Airside HVAC', 'Fan power allowance', 'G3.1.2.10, Table G3.1.2.9', 'max', [11, 11, 11, 11], 192, 'fans', ['11% over the fan allowance', 'heat-recovery addition; the baseline has no heat recovery', 'Baseline AHU-B1 to B4 › fan power']],
  ['Airside HVAC', 'Economizer, by climate zone', 'G3.1.2.6, Table G3.1.2.6A', 'cat', [0, 0, 0, 0], 192, 'none in 2A'],
  ['Waterside HVAC', 'Chilled-water pump power', 'G3.1.3.10', 'max', [0, 0, 0, 0], 12, 'pumps'],
  ['Waterside HVAC', 'Condenser-water pump power', 'G3.1.3.11', 'max', [0, 0, 0, 0], 12, 'pumps']
];
function blState(r, late) { const k = r[3], d = r[4]; if (k === 'na') return 'na'; if (k === 'judge') return late ? 'decided' : 'judge'; if (k === 'cat') return d.some(v => v) ? 'fail' : 'ok';
  const bad = k === 'max' ? d.some(v => v > 0) : d.some(v => Math.abs(v) > 1); return bad ? (late ? 'fixed' : 'fail') : 'ok'; }
function blPlot(late) {
  const I = 'Instrument Sans,sans-serif', M = 'Instrument Sans,sans-serif', T = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.s || 12}" font-weight="${o.w || 400}" fill="${o.c || '#111'}" text-anchor="${o.a || 'start'}" font-family="${o.f || I}">${t}</text>`; };
  const VX = 252, X0 = 276, X1 = 572, NX = 606, RH = 32, GH = 24, top = 92, lo = -40, hi = 80, X = v => X0 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (X1 - X0);
  const dot = (x, y, kind) => kind === 'judge' ? `<circle cx="${x.toFixed(1)}" cy="${y}" r="2.3" fill="#fff" stroke="#EE5019" stroke-width="1.1"/>` : `<circle cx="${x.toFixed(1)}" cy="${y}" r="2.5" fill="${kind === 'fail' ? '#EE5019' : '#2B2B2B'}"/>`;
  let o = '', y = top, last = '', notes = [];
  o += T(X0, 34, 'Distance from what Appendix G sets', { s: 11, w: 600, c: '#3D3D3D' }) + T(X0, 48, 'one dot per run: 0°, 90°, 180°, 270°, top to bottom', { s: 10, c: '#8C8C8A' });
  [-40, -20, 0, 20, 40, 60, 80].forEach(v => { o += T(X(v), 78, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + (v ? '%' : ''), { s: 9.5, f: M, c: v ? '#8C8C8A' : '#111', a: 'middle', w: v ? 400 : 600 }); });
  o += T(0, 78, 'Check and section', { s: 11, c: '#6B6B6B' }) + T(VX, 78, 'Values', { s: 11, c: '#6B6B6B', a: 'end' }) + T(NX, 78, late ? 'What changed since 4 Dec' : 'What needs attention', { s: 11, c: '#6B6B6B' });
  const y0 = top;
  BLR.forEach((r, k) => {
    if (r[0] !== last) { y += k ? 6 : 0; o += `<path d="M0 ${y + GH - 6}H${X1}" stroke="#DADAD8" stroke-width=".8"/>` + T(0, y + GH - 11, r[0], { s: 11, w: 600, c: '#3D3D3D' }); y += GH; last = r[0]; }
    const st = blState(r, late), cy = y + RH / 2, bad = st === 'fail' || st === 'judge';
    o += T(0, cy - 1, r[1], { s: 12.5, w: bad ? 600 : 400, c: st === 'na' ? '#A3A3A3' : bad ? '#111' : '#3D3D3D' }) + T(0, cy + 12, r[2], { s: 9, f: M, c: '#8C8C8A' });
    o += T(VX, cy + 3.5, r[3] === 'na' ? '—' : nf(r[5]), { s: 10.5, f: M, c: '#6B6B6B', a: 'end' });
    if (r[3] === 'eq' || r[3] === 'max' || r[3] === 'judge') { const band = r[3] === 'max' ? [X(lo), X(0)] : [X(-1.5), X(1.5)]; o += `<rect x="${band[0].toFixed(1)}" y="${y + 5}" width="${Math.max(3, band[1] - band[0]).toFixed(1)}" height="${RH - 10}" fill="#EFEFED"/>`; }
    const ys = [0, 1, 2, 3].map(i => cy - 6 + i * 4);
    if (r[3] === 'na') o += T(X(0) + 10, cy + 3.5, 'does not apply: ' + r[6], { s: 10.5, c: '#A3A3A3' });
    else if (r[3] === 'cat' || r[4][0] === 1) { const on = r[3] === 'judge' && !late; ys.forEach(yy => { o += dot(X(0), yy, on ? 'judge' : 'ok'); });
      o += T(X(0) + 10, cy + 3.5, on ? 'a person decides whether it differs' : r[3] === 'judge' ? 'decided: its own single-zone system' : 'the same as the rule asks', { s: 10.5, c: on ? '#EE5019' : '#8C8C8A' }); }
    else r[4].forEach((v, i) => { const yy = ys[i], now = late && (st === 'fixed' || st === 'decided') ? (r[3] === 'max' ? (v > 0 ? -8 : v) : 0) : v, moved = now !== v;
      if (moved) o += `<path d="M${X(v).toFixed(1)} ${yy}H${(X(now) + (v > now ? 4 : -4)).toFixed(1)}" stroke="#D4D4D1" stroke-width=".8"/><circle cx="${X(v).toFixed(1)}" cy="${yy}" r="2" fill="#fff" stroke="#B9B9B6" stroke-width=".8"/>`;
      const fail = st !== 'decided' && (r[3] === 'max' ? now > 0 : Math.abs(now) > 1.5); o += dot(X(now), yy, r[3] === 'judge' && !late ? 'judge' : fail ? 'fail' : 'ok'); });
    if (r[7]) { const far = r[3] === 'cat' || r[4][0] === 1 ? 0 : late && st === 'fixed' ? 0 : r[4].reduce((m, v) => Math.abs(v) > Math.abs(m) ? v : m, 0); notes.push({ cy, n: r[7], st, x: X(far) + 6 }); }
    y += RH; });
  [-40, -20, 20, 40, 60, 80].forEach(v => { o = `<path d="M${X(v)} ${y0 - 4}V${y}" stroke="#F1F1EF" stroke-width="1"/>` + o; });
  o += `<path d="M${X(0)} ${y0 - 4}V${y}" stroke="#111" stroke-width="1"/>`;
  let ny = top - 4; notes.forEach(r => { const t = Math.max(r.cy - 12, ny), col = r.st === 'fail' || r.st === 'judge' ? '#EE5019' : '#9C9C99';
    o += `<path d="M${r.x.toFixed(1)} ${r.cy}H${NX - 20}L${NX - 8} ${t + 4}H${NX - 3}" stroke="${col}" stroke-width=".7" fill="none"/>`;
    const head = late ? (r.st === 'decided' ? 'Decided by you, 8 Dec' : 'Fixed in IES VE, rechecked 8 Dec') : r.n[0];
    o += T(NX, t + 8, head, { s: 11.5, w: 600, c: late ? '#3D3D3D' : '#111' }) + T(NX, t + 22, late ? 'was: ' + r.n[0] : r.n[1], { s: 10.5, c: '#3D3D3D' }) + (late ? '' : T(NX, t + 35, r.n[2], { s: 9.5, f: M, c: r.st === 'fail' ? '#EE5019' : '#6B6B6B' }));
    ny = t + 50; });
  const H = Math.max(y, ny) + 8;
  return `<svg viewBox="0 0 904 ${H}" width="904" height="${H}" style="display:block">${o}</svg>`;
}
function blCheckPage() {
  const late = ST.ch === 'C' || ST.ch === 'D', S = BLR.map(r => blState(r, late)), c = v => S.filter(s => s === v).length, vals = BLR.reduce((a, r) => a + r[5], 0);
  const kpi = `<div class="blkpi"><div><b>${nf(vals)}</b><span>values compared, in ${BLR.length} checks and 4 runs</span></div>${late ? `<div><b>${c('ok') + c('fixed') + c('decided')}</b><span>checks comply, ${c('decided')} by your decision</span></div>` : `<div class="x"><b>${c('fail')}</b><span>checks do not comply</span></div><div class="q"><b>${c('judge')}</b><span>need a person</span></div>`}<div class="m"><b>${c('na')}</b><span>does not apply</span></div>
    <p><span class="blk"><i class="bls bls0"></i>as the rule sets</span>${late ? '<span class="blk"><i class="blw"></i>where it was</span>' : '<span class="blk"><i class="bls bls1"></i>off the rule</span><span class="blk"><i class="bls bls2"></i>a person decides</span>'}<span class="blk"><i class="blb"></i>allowed</span></p></div>`;
  const file = `<div class="blfile"><div class="hd"><span>Name</span><span>From</span><span>Read</span><span>Holds</span></div>
    <div class="rw"><span class="nm"><i class="ft">PDF</i>Chengyue_Baseline_BPRM.pdf</span><span>IES VE, mechanical consultant</span><span>3 Dec, 14:20</span><span>4 runs, 826 zones</span></div>
    <div class="rw"><span class="nm"><i class="ft">CSV</i>Chengyue_Baseline_rooms.csv</span><span>IES VE, room data export</span><span>3 Dec, 14:20</span><span>1,106 rooms</span></div>
    <p class="ft2">The model stays in IES VE. enfilade reads what it exports, and never edits another tool's file.</p></div>`;
  const html = secH(1, 'What was read', 'two exports from the consultant’s model', file, 10)
    + secH(2, 'Every value Appendix G sets, checked in each run', 'grouped as in the DOE/PNNL review manual', kpi + blPlot(late), 14);
  return { cap: 'Compliance　›　Baseline from IES VE', head: late ? 'The IES VE baseline now sits on the rule.' : 'The IES VE baseline is off the rule in three places.', html };
}
/* Table G3.1.1A as the engineer reads it: building down the side, heating source across the top, a system in each cell. */
const G31 = { rows: ['Residential', 'Non-residential, up to 3 floors and under 2,300 m²', 'Non-residential, 4 or 5 floors under 2,300 m², or up to 5 floors and 2,300 to 14,000 m²', 'Non-residential, over 5 floors or over 14,000 m²', 'Heated-only storage'],
  cols: ['Fossil fuel, hybrid or purchased heat', 'Electric, and other'],
  cells: [[[1, 'Packaged terminal air conditioner'], [2, 'Packaged terminal heat pump']], [[3, 'Packaged rooftop, single zone'], [4, 'Packaged rooftop heat pump']], [[5, 'Packaged VAV with reheat'], [6, 'Packaged VAV, fan-powered boxes']], [[7, 'VAV with reheat'], [8, 'VAV, fan-powered boxes']], [[9, 'Heating and ventilation'], [10, 'Heating and ventilation, electric']]] };
const RQ = {
  dc: { t: 'District cooling', h: 'System 8, cooled by bought chilled water.', in: [['Building', 'Office tower'], ['Floors', '45'], ['Floor area', '84,600 m²'], ['Heating', 'Electric'], ['Cooling', 'District chilled water'], ['Edition', '90.1-2010, LEED v4']],
    at: [3, 1], why: ['45 floors, 84,600 m²', 'electric heat'], jump: null,
    mods: [[1, 'Purchased chilled water', 'Cooling becomes bought chilled water, in the proposed and the baseline alike', 'G3.1.1.3'], [3, 'Areas with different loads', 'None in this building', 'G3.1.1, exceptions'], [2, 'District energy under LEED v4', 'LEED adds its own accounting for the plant; which way to use is a choice', 'LEED v4 guidance']],
    you: ['Which way of accounting for the district plant to use under LEED v4', 'The plant’s efficiency and rate, from its operator; no file in the folder holds them'] },
  dt: { t: 'Server room', h: 'the tower is System 8; the server room may need its own.', in: [['Building', 'Office tower'], ['Space', 'L12 server room'], ['Space area', '76 m²'], ['Hours', '24 a day'], ['Heating', 'Electric'], ['Edition', '90.1-2010, LEED v4']],
    at: [3, 1], why: ['45 floors, 84,600 m²', 'electric heat'], jump: [1, 1, 'if its load or hours differ enough'],
    mods: [[2, 'Load or hours differ from the rest', 'The room’s design load decides; it is not yet confirmed', 'G3.1.1, exceptions'], [1, 'If so, its own single-zone system', 'System 3 or 4 by heating source; electric here, so System 4', 'G3.1.1, exceptions'], [3, 'A system type for computer rooms', 'Only from 90.1-2016 on; not for a LEED v4 project on 2010', '90.1-2016']],
    you: ['Whether the room clears the threshold, from its design load in the mechanical calculations', 'Whether the room stays inside the LEED boundary'] },
  ho: { t: 'Heated-only storage', h: 'System 9: heating and ventilation, no cooling.', note: 'Not in this project. An example from another building.', in: [['Building', 'Warehouse'], ['Space', 'Storage'], ['Floor area', '6,000 m²'], ['Cooled', 'No'], ['Heating', 'Gas'], ['Edition', '90.1-2010, LEED v4']],
    at: [4, 0], why: ['storage, heated only', 'gas heat'], jump: null,
    mods: [[1, 'Heated-only spaces', 'No mechanical cooling in the baseline either', 'G3.1.1, exception (e)'], [2, 'Every space on the list', 'Only storage, stairs, vestibules, plant rooms and toilets qualify', 'G3.1.1, exception (e)']],
    you: ['Whether every heated-only space is on that list; any other is modelled as heated and cooled'] }
};
function rqTable(q) {
  const I = 'Instrument Sans,sans-serif', M = 'Instrument Sans,sans-serif', T = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.s || 12}" font-weight="${o.w || 400}" fill="${o.c || '#111'}" text-anchor="${o.a || 'start'}" font-family="${o.f || I}">${t}</text>`; };
  const wrap = (t, w) => { const ws = t.split(' '), ls = ['']; ws.forEach(v => { if ((ls[ls.length - 1] + ' ' + v).trim().length > w) ls.push(v); else ls[ls.length - 1] = (ls[ls.length - 1] + ' ' + v).trim(); }); return ls; };
  const LX = 0, LW = 248, CW = 148, HY = 70, HH = 44, RH = 58, X = c => LX + LW + c * CW, Y = r => HY + HH + r * RH, [ar, ac] = q.at;
  let o = T(0, 14, 'Table G3.1.1A', { s: 10.5, f: M, c: '#6B6B6B' }) + T(0, 30, 'the baseline system, by building and by heating source', { s: 11.5, c: '#3D3D3D' });
  // crosshair: the building's row and the heating column, lit
  o += `<rect x="${LX}" y="${Y(ar)}" width="${LW + CW * 2}" height="${RH}" fill="#F4F4F3"/><rect x="${X(ac)}" y="${HY}" width="${CW}" height="${HH + RH * 5}" fill="#F4F4F3"/>`;
  // the grid
  for (let r = 0; r <= 5; r++) o += `<path d="M${LX} ${Y(r)}H${X(2)}" stroke="${r === 0 ? '#111' : '#DADAD8'}" stroke-width="${r === 0 ? 1.2 : .8}"/>`;
  o += `<path d="M${LX} ${HY}H${X(2)}" stroke="#111" stroke-width="1.2"/><path d="M${X(0)} ${HY}V${Y(5)}M${X(1)} ${HY}V${Y(5)}" stroke="#DADAD8" stroke-width=".8"/>`;
  G31.cols.forEach((c, i) => { wrap(c, 22).forEach((l, j) => { o += T(X(i) + 10, HY + 17 + j * 14, l, { s: 11, w: i === ac ? 600 : 400, c: i === ac ? '#111' : '#6B6B6B' }); }); });
  o += T(LX, HY + 17, 'Building', { s: 11, c: '#6B6B6B' }) + T(LX, HY + 31, 'heating source →', { s: 10, c: '#8C8C8A' });
  G31.rows.forEach((rw, r) => { wrap(rw, 38).forEach((l, j) => { o += T(LX, Y(r) + 18 + j * 14, l, { s: 11, w: r === ar ? 600 : 400, c: r === ar ? '#111' : '#6B6B6B' }); });
    G31.cells[r].forEach(([n, nm], c) => { const on = r === ar && c === ac, alt = q.jump && r === q.jump[0] && c === q.jump[1];
      if (on) o += `<rect x="${X(c) + 4}" y="${Y(r) + 4}" width="${CW - 8}" height="${RH - 8}" fill="#111" rx="2"/>`;
      if (alt) o += `<rect x="${X(c) + 4.5}" y="${Y(r) + 4.5}" width="${CW - 9}" height="${RH - 9}" fill="#fff" stroke="#EE5019" stroke-width="1.3" stroke-dasharray="4 2.5" rx="2"/>`;
      o += T(X(c) + 12, Y(r) + 22, 'System ' + n, { s: 12.5, w: 600, c: on ? '#fff' : alt ? '#EE5019' : r === ar || c === ac ? '#3D3D3D' : '#A3A3A3' });
      wrap(nm, 22).slice(0, 2).forEach((l, j) => { o += T(X(c) + 12, Y(r) + 36 + j * 11, l, { s: 9.5, c: on ? '#D9D9D6' : alt ? '#EE5019' : r === ar || c === ac ? '#6B6B6B' : '#B9B9B6' }); }); }); });
  // why this row and this column: the two inputs that decided them
  const ry = Y(ar) + RH / 2, cx = X(ac) + CW / 2;
  o += `<path d="M${X(2) + 8} ${ry}H${X(2) + 20}" stroke="#111" stroke-width=".9"/><circle cx="${X(2) + 8}" cy="${ry}" r="2" fill="#111"/>` + T(X(2) + 24, ry - 2, q.why[0], { s: 11, w: 600 }) + T(X(2) + 24, ry + 12, 'sets the row', { s: 10, c: '#6B6B6B' });
  o += `<path d="M${cx} ${HY - 4}V${HY - 14}" stroke="#111" stroke-width=".9"/><circle cx="${cx}" cy="${HY - 4}" r="2" fill="#111"/>` + T(cx, HY - 18, q.why[1] + ', sets the column', { s: 10.5, c: '#3D3D3D', a: 'middle' });
  if (q.jump) { const jy = Y(q.jump[0]) + RH / 2, jx = X(q.jump[1]) + CW - 6, sy = Y(ar) + 8; o += `<path d="M${X(ac) + CW + 2} ${sy + 6}C${X(2) + 40} ${sy - 30} ${X(2) + 40} ${jy} ${jx + 4} ${jy}" stroke="#EE5019" stroke-width="1" stroke-dasharray="3 2" fill="none"/><path d="M${jx + 4} ${jy}l6 -3.5v7z" fill="#EE5019" transform="rotate(180 ${jx + 4} ${jy})"/>` + T(X(2) + 24, jy - 2, 'server room only,', { s: 10.5, c: '#EE5019', w: 600 }) + T(X(2) + 24, jy + 11, q.jump[2], { s: 10, c: '#EE5019' }); }
  // the answer, read off the lit cell
  const [an, anm] = G31.cells[ar][ac], ax = X(2) + 24; o += T(ax, 14, 'Baseline system', { s: 10.5, f: M, c: '#6B6B6B' }) + T(ax, 40, 'System ' + an, { s: 24, w: 600 }) + T(ax, 58, anm, { s: 11.5, c: '#3D3D3D' }) + T(ax, 73, 'its parts are set by Table G3.1.1B', { s: 10, c: '#8C8C8A' });
  // exceptions, as what happens to the answer next
  const ey = Y(5) + 34; o += `<path d="M0 ${ey - 16}H904" stroke="#111" stroke-width="1.2"/>` + T(0, ey, 'Then the exceptions, in the order they are tested', { s: 11.5, w: 600 }) + T(904, ey, 'section', { s: 10, c: '#6B6B6B', a: 'end' });
  q.mods.forEach(([st, nm, ds, sec], k) => { const y = ey + 18 + k * 40, c = st === 2 ? '#EE5019' : st === 1 ? '#111' : '#B9B9B6';
    o += `<path d="M0 ${y + 30}H904" stroke="#ECECEA"/>` + (st === 1 ? `<rect x="0" y="${y + 2}" width="11" height="11" fill="#111"/>` : st === 2 ? `<rect x=".75" y="${y + 2.75}" width="9.5" height="9.5" fill="#fff" stroke="#EE5019" stroke-width="1.5"/>` : `<rect x=".5" y="${y + 2.5}" width="10" height="10" fill="#fff" stroke="#B9B9B6" stroke-dasharray="2 1.5"/>`)
      + T(22, y + 12, nm, { s: 12.5, w: 600, c: st === 3 ? '#8C8C8A' : '#111' }) + T(300, y + 12, ds, { s: 11.5, c: st === 3 ? '#A3A3A3' : '#3D3D3D' }) + T(904, y + 12, sec, { s: 9.5, f: M, c: '#8C8C8A', a: 'end' })
      + T(22, y + 25, st === 1 ? 'applies' : st === 2 ? 'a person decides' : 'does not apply', { s: 10, c: st === 2 ? '#EE5019' : st === 1 ? '#3D3D3D' : '#A3A3A3', w: st === 2 ? 600 : 400 }); });
  const H = ey + 18 + q.mods.length * 40 + 4;
  return `<svg viewBox="0 0 904 ${H}" width="904" height="${H}" style="display:block">${o}</svg>`;
}
function blRulePage() {
  const k = ST.rq || 'dc', q = RQ[k];
  const cases = `<div class="rqcase"><span>Example cases</span><span class="seg">${Object.keys(RQ).map(x => `<span data-rq="${x}" class="${x === k ? 'on' : ''}">${RQ[x].t}</span>`).join('')}</span></div>`;
  const form = `<div class="rqf">${q.in.map(([a, b]) => `<label><span>${a}</span><i>${b}<svg width="9" height="9" viewBox="0 0 9 9"><path d="M1.5 3l3 3 3-3" fill="none" stroke="#6B6B6B" stroke-width="1.2"/></svg></i></label>`).join('')}</div>`;
  const you = q.you.map((x, i) => `<div class="rqy"><i>${i + 1}</i><span>${x}</span></div>`).join('');
  const html = cases + (q.note ? strip(q.note) : '') + secH(1, 'The building, as enfilade read it', 'change any field and the table relights', form, 12)
    + secH(2, 'Where it lands in the table', 'the row and column the inputs choose; then the exceptions', rqTable(q), 14)
    + secH(3, 'Left to a person', 'enfilade does not decide these', you, 14) + `<p class="dnote">Section and system numbers point to the standard; its text is not reproduced, and the descriptions are ours.</p>`;
  return { cap: 'Compliance　›　Which rule applies', head: q.t + ': ' + q.h, html };
}
const _pageBL = page;
page = function () {
  if (ST.tab !== 'compliance' || ST.ch === 'A') return _pageBL();
  const v = ST.view.compliance || 'all', P = _pageBL();
  const seg = `<div class="viewseg"><span class="seg"><span data-view="all" class="${v === 'all' ? 'on' : ''}">All 243 provisions</span><span data-view="bl" class="${v === 'bl' ? 'on' : ''}">Check a baseline from another tool</span><span data-view="rq" class="${v === 'rq' ? 'on' : ''}">Which rule applies</span></span></div>`;
  const R = v === 'bl' ? blCheckPage() : v === 'rq' ? blRulePage() : P;
  return Object.assign({}, R, { html: seg + R.html, cls: v === 'all' ? P.cls : '' });
};
const _renderSheetBL = renderSheet;
renderSheet = function (keep) { _renderSheetBL(keep); const v = ST.view.compliance; if (ST.tab === 'compliance' && ST.ch !== 'A' && (v === 'bl' || v === 'rq')) { const s = $('#sheet .cap .stat'); if (s) s.textContent = L('計畫中', 'Planned'); } };
document.addEventListener('click', e => { const el = e.target.closest('[data-rq]'); if (!el) return; e.stopPropagation(); ST.rq = el.dataset.rq; renderSheet(true); }, true);
