/* Round 11: both Compliance views rewritten in the exact language of the pages Ray accepted (Drawings, the 243 provisions):
   Instrument Sans only; two text tones, #111 and #6B6B6B; sizes 11.5, 12.5 and one 22 px number; 9 px square marks;
   the dashed timeline with square nodes; row pitch near 20 px; orange only as a mark, with its conclusion in words. */
const K = { ink: '#111111', mute: '#6B6B6B', dark: '#5A5A58', mid: '#D0D0CE', light: '#E9E9E7', row: '#F4F4F3', rule: '#E3E3E1', or: '#EE5019', orp: '#FDE9E1', ord: '#EE5019' };
const kT = (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.s || 12.5}" font-weight="${o.w || 400}" fill="${o.c || K.ink}" text-anchor="${o.a || 'start'}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${t}</text>`; };
const kMark = (x, y, st) => st === 'x' ? `<rect x="${x}" y="${y}" width="9" height="9" rx="1" fill="${K.or}"/>` : st === 'j' ? `<rect x="${x + .6}" y="${y + .6}" width="7.8" height="7.8" rx="1" fill="${K.orp}" stroke="${K.or}" stroke-width="1.2"/>`
  : st === 'n' ? `<rect x="${x + .5}" y="${y + .5}" width="8" height="8" rx="1" fill="#fff" stroke="${K.mid}"/>` : st === 'f' ? `<rect x="${x}" y="${y}" width="9" height="9" rx="1" fill="${K.dark}"/><path d="M${x + 5} ${y}h4v4z" fill="${K.or}"/>` : `<rect x="${x}" y="${y}" width="9" height="9" rx="1" fill="${K.dark}"/>`;
/* the readings behind each row: IES VE, then what Appendix G sets; the problem rows carry their number */
const BLV2 = {
  'Floor area': ['84,600 m²', 'same as proposed'], 'Four orientations': ['four runs', 'averaged'], 'Unmet load hours': ['412 h at 270°', '300 h or fewer'], 'Window-to-wall ratio': ['40.0%', '40%'],
  'Glazing SHGC': ['0.40', '0.25'], 'Wall and roof U-values': ['0.86, 0.36', '0.86, 0.36 W/m²K'], 'Skylights': ['none', 'none in the design'], 'Lighting power, podium': ['9.7 W/m²', 'retail 15.1, or one type'],
  'Receptacle loads': ['10.8 W/m²', 'same as proposed'], 'Schedules': ['46', 'same as proposed'], 'Hot water source': ['electric', 'same as proposed'], 'System type': ['System 8', 'System 8'],
  'L12 server room': ['System 8', 'System 4, if its load differs'], 'Sizing factors': ['1.15, 1.25', '1.15 cool, 1.25 heat'], 'Fan power': ['412 kW', '371 kW or less'], 'Economizer': ['none', 'none in zone 2A'],
  'Chilled-water pumps': ['349 W per L/s', '349 or less'], 'Condenser pumps': ['301 W per L/s', '301 or less'] };
const BLA = { 1: ['Resize AHU-B3 and rerun 270°', 'Its sizing run was short; the other three runs are well inside 300 h.', 'IES VE › Baseline 270° › AHU-B3 › cooling coil', 'you, in IES VE', 'AHU-B3 resized; 270° now 264 h'],
  2: ['Set the baseline glazing SHGC to 0.25', 'The zone 2 envelope table sets 0.25; 0.40 is the proposed value carried over.', 'IES VE › Baseline glazing › SHGC', 'you, in IES VE', 'Baseline glazing SHGC set to 0.25'],
  3: ['Decide how the podium lighting is counted', 'Split it as retail at 15.1 W/m², or keep one building type at 9.7. The floor areas are read.', 'enfilade asks; your answer is logged', 'your call', 'Podium counted as retail, 15.1 W/m²'],
  4: ['Decide whether the server room has its own system', 'Its design load decides; if it differs enough, System 4 for the room alone.', 'see Which rule applies', 'your call', 'Server room on its own System 4'],
  5: ['Take the heat-recovery addition off the baseline fans', 'The baseline has no heat recovery, so that addition does not apply.', 'IES VE › Baseline AHU-B1 to B4 › fan power', 'you, in IES VE', 'Heat-recovery addition removed; 368 kW'] };
function blSheet(late) {
  const c = blTally(late), vals = 22792, X0 = 236, X1 = 831, RUN = 222, VX = 364, GX = 488, NX = 680, top = 108, pitch = 21;
  let o = kT(0, 25, nf(vals), { s: 22, w: 600, ls: '-.4' }) + kT(0, 42, 'values compared, one mark per run', { s: 11.5, c: K.mute });
  // the run, as a dashed line with its steps: read, compared, result
  const steps = [[X0, 'Read', '3 Dec', 'BPRM report and room data, IES VE'], [(X0 + X1) / 2 - 60, 'Compared', '826 zones', `${BLM.length} checks in four runs`], [X1, late ? 'Rechecked' : 'Result', late ? '8 Dec' : '3 Dec', '']];
  o += `<path d="M${X0 + 5} 44H${X1}" stroke="#BDBDBB" stroke-dasharray="2 3"/>`;
  steps.forEach(([x, a, b, d], i) => { const end = i === 2; o += end ? `<path d="M${x} 37V51" stroke="${K.ink}" stroke-width="1.6"/>` : `<rect x="${x - 4.5}" y="39.5" width="9" height="9" rx="1" fill="${i ? K.dark : K.mid}"/>`;
    o += `<text x="${x - (end ? 0 : 4.5)}" y="17" font-size="12" fill="${K.mute}" text-anchor="${end ? 'end' : 'start'}"><tspan font-weight="600" fill="${K.ink}">${a}</tspan><tspan dx="6">${b}</tspan></text>`;
    if (d) o += kT(x - 4.5, 31, d, { s: 11.5, c: K.mute }); });
  o += `<text x="${X1}" y="31" font-size="11.5" fill="${K.mute}" text-anchor="end">${late ? `<tspan fill="${K.ink}" font-weight="600">all ${BLM.length - c.na} as the rule sets</tspan>` : `<tspan fill="${K.or}" font-weight="600">${c.fix} to fix</tspan><tspan dx="6" fill="${K.ord}" font-weight="600">${c.you} your call</tspan><tspan dx="6">${c.ok} as set</tspan>`}<tspan dx="6">${c.na} n/a</tspan></text>`;
  // column heads
  o += kT(0, 80, 'Check', { s: 11.5, c: K.mute }) + kT(206, 80, 'values', { s: 11.5, c: K.mute, a: 'end' }) + ['0°', '90°', '180°', '270°'].map((r, i) => kT(RUN + 4.5 + i * 30, 80, r, { s: 11.5, c: K.mute, a: 'middle' })).join('')
    + kT(VX, 80, 'IES VE', { s: 11.5, c: K.mute }) + kT(GX, 80, 'Appendix G sets', { s: 11.5, c: K.mute }) + kT(NX, 80, late ? 'Since 4 Dec' : 'To do', { s: 11.5, c: K.mute }) + `<path d="M0 88H904" stroke="${K.ink}"/>`;
  let y = top, last = '';
  BLM.forEach(r => { if (r[0] !== last) { if (last) { o += `<path d="M0 ${y - 4}H904" stroke="${K.rule}"/>`; y += 6; } last = r[0]; }
    const st = r[5], prob = /[xj]/.test(st), off = st.includes('x'), v = BLV2[r[1]] || ['', ''], num = r[6];
    if (prob && !late) o += `<rect x="-6" y="${y - 14}" width="916" height="${pitch}" fill="${off ? '#FFF7F3' : K.row}"/>`;
    o += kT(0, y, r[1], { c: st[0] === 'n' ? '#A3A3A3' : prob && !late ? K.ink : K.mute, w: prob && !late ? 600 : 400 });
    const n = [3304, 4, 4, 16, 2968, 2968, 0, 3304, 3304, 184, 4, 192, 4, 192, 192, 192, 12, 12][BLM.indexOf(r)]; o += kT(206, y, n ? nf(n) : '—', { c: K.mute, a: 'end' });
    for (let i = 0; i < 4; i++) { const s = st[i], moved = s === 'j' || (r[7] && r[7][i] !== r[3][i]); o += kMark(RUN + i * 30, y - 9, late && moved ? 'f' : late && s === 'x' ? 'o' : s); }
    const now = late && prob ? (r[7] ? r[7][3] : v[0]) : v[0];
    o += kT(VX, y, late && r[1] === 'Unmet load hours' ? '264 h at 270°' : late && r[1] === 'Lighting power, podium' ? '15.1 W/m²' : late && prob ? now.replace('Sys ', 'System ') + (r[1] === 'Fan power' ? '' : '') : v[0], { c: off && !late ? K.or : K.ink, w: off && !late ? 600 : 400 }) + kT(GX, y, v[1], { c: K.mute });
    if (num) { const a = BLA[num]; o += `<circle cx="${NX + 6}" cy="${y - 4.5}" r="7" fill="${late ? '#fff' : off ? K.or : '#fff'}" stroke="${late ? K.mid : K.or}" stroke-width="1.2"/>` + kT(NX + 6, y - .5, num, { s: 11, w: 600, a: 'middle', c: late ? K.mute : off ? '#fff' : K.ord })
      + kT(NX + 20, y, late ? (off ? 'fixed in IES VE, rechecked' : 'decided by you, logged') : a[3], { c: late ? K.mute : off ? K.ord : K.ord, w: late ? 400 : 600 }); }
    y += pitch; });
  const H = y + 4; return `<svg viewBox="0 0 904 ${H}" width="904" height="${H}" font-family="Instrument Sans,sans-serif" style="display:block">${o}</svg>`;
}
function blTodo(late) {
  const rows = Object.keys(BLA).map(k => { const a = BLA[k], r = BLM.find(m => m[6] === +k), off = r[5].includes('x'); return `<tr><td style="width:30px"><span class="blnum ${late ? 'done' : off ? 'x' : 'j'}">${k}</span></td><td><b>${late ? a[4] : a[0]}</b><br><span class="mute">${a[1]}</span></td><td class="mute" style="width:260px">${a[2]}</td><td style="width:110px;text-align:right" class="${late ? 'mute' : off ? 'or' : 'ord'}">${late ? '8 Dec' : a[3]}</td></tr>`; }).join('');
  return `<table class="bltodo"><thead><tr><th></th><th>${late ? 'Done' : 'Action'}</th><th>Where</th><th style="text-align:right">Who</th></tr></thead><tbody>${rows}</tbody></table>`;
}
blCheckPage = function () {
  const late = ST.ch === 'C' || ST.ch === 'D', c = blTally(late);
  const html = secH(1, 'The IES VE baseline, check by check', `${BLM.length} checks of Appendix G, each in all four runs`, blSheet(late), 10)
    + secH(2, late ? 'What changed since 4 Dec' : 'What to do', late ? 'rechecked when the revised export was dropped in' : 'three in IES VE, two for you; only what changes is rechecked', blTodo(late), 12);
  return { cap: 'Compliance　›　Baseline from IES VE', head: late ? 'All 4 runs of the IES VE baseline now match Appendix G.' : `${c.fix} values to fix in IES VE, ${c.you} calls for you.`, html };
};
/* ---------- Which rule applies, as a decision tree in the same language ---------- */
function rqTree2(k) {
  const q = RQP[k], LS = 21, L0 = 70, Ly = i => L0 + i * LS, mid = (a, b) => (Ly(a) + Ly(b)) / 2 - 4.5, X = { q1: 206, q2: 330, q3: 450, h: 656, leaf: 706 }, yT = mid(4, 5);
  const heated = q.path[0] === 'yes', tk = { q1yes: heated, q1no: !heated, q2no: !heated, big: q.path[2] === 'big' };
  let o = kT(0, 25, 'System ' + q.leaf, { s: 22, w: 600, ls: '-.4' }) + kT(0, 42, SYSN[q.leaf - 1][1] + ', the baseline for this building', { s: 11.5, c: K.mute });
  o += kT(X.leaf, 25, 'Table G3.1.1A', { s: 12, w: 600 }) + kT(X.leaf, 42, 'ten baseline systems', { s: 11.5, c: K.mute });
  const lines = [], seg = (p, on) => lines.push([p, on]);
  seg([[136, yT], [X.q1 - 6, yT]], true);
  seg([[X.q1 + 6, yT], [X.q2 - 6, yT]], tk.q1no); seg([[X.q1, yT + 6], [X.q1, mid(8, 9)], [X.h - 6, mid(8, 9)]], tk.q1yes);
  seg([[X.q2 + 6, yT], [X.q3 - 6, yT]], tk.q2no); seg([[X.q2, yT - 6], [X.q2, mid(0, 1)], [X.h - 6, mid(0, 1)]], false);
  seg([[X.q3 + 6, yT], [X.q3 + 22, yT], [X.q3 + 22, mid(2, 3)], [X.h - 6, mid(2, 3)]], false); seg([[X.q3 + 22, yT], [X.q3 + 22, mid(4, 5)], [X.h - 6, mid(4, 5)]], false); seg([[X.q3 + 22, yT], [X.q3 + 22, mid(6, 7)], [X.h - 6, mid(6, 7)]], tk.big);
  [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]].forEach(([a, b]) => { const pr = Math.floor((q.leaf - 1) / 2) === a / 2; seg([[X.h + 6, mid(a, b)], [X.h + 12, mid(a, b)], [X.h + 12, Ly(a) - 4.5], [X.leaf - 4, Ly(a) - 4.5]], pr && q.leaf === a + 1); seg([[X.h + 12, mid(a, b)], [X.h + 12, Ly(b) - 4.5], [X.leaf - 4, Ly(b) - 4.5]], pr && q.leaf === b + 1); });
  lines.sort((a, b) => a[1] - b[1]).forEach(([p, on]) => { o += `<path d="M${p.map(v => v[0] + ' ' + v[1]).join('L')}" fill="none" stroke="${on ? K.ink : K.rule}" stroke-width="${on ? 1.6 : 1}"/>`; });
  // the building, where the path starts
  o += kT(0, yT - 9, k === 'ho' ? 'Warehouse' : 'Office tower', { w: 600 }) + kT(0, yT + 8, k === 'ho' ? '6,000 m², gas heat' : '45 floors, 84,600 m²', { s: 11.5, c: K.mute }) + kT(0, yT + 23, k === 'ho' ? 'not cooled' : 'electric heat', { s: 11.5, c: K.mute }) + `<rect x="${136 - 4.5}" y="${yT - 4.5}" width="9" height="9" rx="1" fill="${K.ink}"/>`;
  // questions: a small diamond, the question above, the answer on the path
  const D = (x, on) => `<path d="M${x} ${yT - 6}L${x + 6} ${yT}L${x} ${yT + 6}L${x - 6} ${yT}z" fill="${on ? K.ink : '#fff'}" stroke="${on ? K.ink : K.mid}" stroke-width="1.2"/>`;
  o += D(X.q1, true) + D(X.q2, !heated) + D(X.q3, !heated);
  [[X.q1, 'Heated only?', true], [X.q2, 'Residential?', !heated], [X.q3, 'Floors and area', !heated]].forEach(([x, t, on], i) => { o += kT(x, yT - 14, t, { s: 12, w: 600, a: 'middle', c: on ? K.ink : '#A3A3A3' }); });
  const ans = (x, y, a, b, on) => kT(x, y, a, { s: 11.5, w: on ? 600 : 400, c: on ? K.ink : '#A3A3A3' }) + (b && on ? kT(x, y + 14, b, { s: 11.5, c: K.mute }) : '');
  o += ans(X.q1 + 12, yT + 16, 'no', '', tk.q1no) + (tk.q1no ? kT(X.q1 + 30, yT + 16, q.facts[0], { s: 11.5, c: K.mute }) : '') + ans(X.q1 + 8, mid(8, 9) - 5, 'yes', '', tk.q1yes) + ans(X.q2 + 12, yT + 16, 'no', '', tk.q2no) + (tk.q2no ? kT(X.q2 + 30, yT + 16, q.facts[1], { s: 11.5, c: K.mute }) : '') + ans(X.q2 + 8, mid(0, 1) - 5, 'yes', '', false);
  o += ans(X.q3 + 28, mid(2, 3) - 5, '≤ 3 floors, < 2,300 m²', '', false) + ans(X.q3 + 28, mid(4, 5) + 16, '4–5 floors, ≤ 14,000 m²', '', false) + ans(X.q3 + 28, mid(6, 7) - 5, '> 5 floors or > 14,000 m²', '', tk.big) + (tk.big ? kT(X.q3 + 28, mid(6, 7) + 16, q.facts[2], { s: 11.5, c: K.mute }) : '');
  // heating nodes, then the ten systems as rows of marks
  [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]].forEach(([a, b]) => { const on = Math.floor((q.leaf - 1) / 2) === a / 2; o += `<circle cx="${X.h}" cy="${mid(a, b)}" r="5" fill="${on ? K.ink : '#fff'}" stroke="${on ? K.ink : K.mid}" stroke-width="1.2"/>`; if (on) o += kT(X.h, mid(a, b) + 19, q.facts[3], { s: 11.5, w: 600, a: 'middle' }); });
  o += kT(X.h, 62, 'heat', { s: 11.5, c: K.mute, a: 'middle' });
  SYSN.forEach(([n, nm], i) => { const y = Ly(i), on = n === q.leaf, jmp = q.jump === n;
    if (on || jmp) o += `<rect x="${X.leaf - 8}" y="${y - 14}" width="${904 - X.leaf + 8}" height="20" fill="${on ? K.row : '#FFF7F3'}"/>`;
    o += kMark(X.leaf, y - 9, on ? 'o' : jmp ? 'j' : 'n') + kT(X.leaf + 16, y, String(n), { w: 600, c: on ? K.ink : jmp ? K.ord : '#A3A3A3' }) + kT(X.leaf + 34, y, nm, { s: 12, c: on ? K.ink : jmp ? K.ord : K.mute, w: on ? 600 : 400 }); });
  if (q.jump) { const y8 = Ly(q.leaf - 1) - 4.5, y4 = Ly(q.jump - 1) - 4.5; o += `<path d="M${X.leaf - 10} ${y8}C${X.leaf - 22} ${y8} ${X.leaf - 22} ${y4} ${X.leaf - 12} ${y4}" fill="none" stroke="${K.or}" stroke-width="1.2" stroke-dasharray="3 2.5"/><path d="M${X.leaf - 10} ${y4}l-6 -3.5v7z" fill="${K.or}"/>`; }
  const H = Ly(9) + 34; return `<svg viewBox="0 0 904 ${H}" width="904" height="${H}" font-family="Instrument Sans,sans-serif" style="display:block">${o}</svg>`;
}
function rqExc2(q) {
  const rows = q.mods.map(([st, nm, ds, sec]) => `<tr><td style="width:26px">${`<svg width="9" height="9" viewBox="0 0 9 9">${kMark(0, 0, st === 1 ? 'o' : st === 2 ? 'j' : 'n')}</svg>`}</td><td style="width:250px"><b class="${st === 3 ? 'mute' : ''}">${nm}</b></td><td class="${st === 3 ? 'mute' : ''}">${ds}</td><td style="width:120px" class="${st === 2 ? 'ord' : 'mute'}">${st === 1 ? 'applies' : st === 2 ? 'your call' : 'does not apply'}</td><td class="mute" style="width:130px;text-align:right">${sec}</td></tr>`).join('');
  return `<table class="bltodo"><thead><tr><th></th><th>Exception</th><th>What it does here</th><th>Result</th><th style="text-align:right">Section</th></tr></thead><tbody>${rows}</tbody></table>`;
}
blRulePage = function () {
  const k = ST.rq || 'dc', q = RQ[k];
  const cases = `<div class="rqcase"><span>Example cases</span><span class="seg">${Object.keys(RQ).map(x => `<span data-rq="${x}" class="${x === k ? 'on' : ''}">${RQ[x].t}</span>`).join('')}</span></div>`;
  const form = `<div class="rqf">${q.in.map(([a, b]) => `<label><span>${a}</span><i>${b}<svg width="9" height="9" viewBox="0 0 9 9"><path d="M1.5 3l3 3 3-3" fill="none" stroke="#6B6B6B" stroke-width="1.2"/></svg></i></label>`).join('')}</div>`;
  const you = q.you.map((x, i) => `<div class="rqy"><i>${i + 1}</i><span>${x}</span></div>`).join('');
  const html = secH(1, 'The building, as enfilade read it', q.note ? q.note : 'change any field and the path redraws', form, 12)
    + secH(2, 'The questions Appendix G asks', 'this building’s answers in black; the path ends at its baseline system', rqTree2(k), 12)
    + secH(3, 'Then the exceptions', 'tested in this order, after the table', rqExc2(q), 12)
    + secH(4, 'Left to a person', 'enfilade does not decide these', you, 12) + `<p class="dnote">Section and system numbers point to the standard; its text is not reproduced, and the descriptions are ours.</p>`;
  return { cap: 'Compliance　›　Which rule applies', head: q.t + ': ' + q.h, html };
};

SYSN.splice(0, 10, [1, 'Packaged terminal AC'], [2, 'Packaged terminal heat pump'], [3, 'Packaged rooftop AC'], [4, 'Packaged rooftop heat pump'], [5, 'Packaged VAV, reheat'], [6, 'Packaged VAV, fan-powered'], [7, 'VAV, reheat'], [8, 'VAV, fan-powered boxes'], [9, 'Heating and ventilation'], [10, 'Heat and vent, electric']);

/* the example cases sit in the view row, on the right, so choosing one moves nothing */
const _pageBL3 = page;
page = function () { const R = _pageBL3(); if (ST.tab === 'compliance' && ST.ch !== 'A' && (ST.view.compliance || 'all') === 'rq') { const k = ST.rq || 'dc', cs = `<span class="rqcase2"><span>Example</span><span class="seg">${Object.keys(RQ).map(x => `<span data-rq="${x}" class="${x === k ? 'on' : ''}">${RQ[x].t}</span>`).join('')}</span></span>`;
  R.html = R.html.replace('</span></span></div>', '</span></span>' + cs + '</div>'); } return R; };
