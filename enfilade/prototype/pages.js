/* Every tab, at every date, holds what it would really hold. Nothing on a page speaks about the demo. */
const DISC = [['A', 'Architectural', 64], ['M', 'Mechanical', 58], ['E', 'Electrical', 44], ['S', 'Structural', 38], ['P', 'Plumbing', 31], ['L', 'Lighting', 26], ['F', 'Fire protection', 22], ['I', 'Interiors', 21], ['LA', 'Landscape', 8]];
const PRODW = { drawings: [0, 10.6], inputs: [10.6, 13.8], models: [13.8, 16.1], runs: [16.1, 18.7], results: [18.7, 19.5], compliance: [19.5, 21.1], log: [0, 21.1] };
function prodF(tab) { if (ST.ch !== 'A' || ST.run.done) return 1; if (!ST.run.on) return 0; const w = PRODW[tab]; return w ? Math.max(0, Math.min(1, (ST.run.t - w[0]) / (w[1] - w[0]))) : 0; }
const secH = (n, t, r, body, mt) => `<div class="sec" style="margin-top:${mt == null ? 12 : mt}px"><header><b><i>${n}</i>${t}</b><span>${r || ''}</span></header>${body}</div>`;
const SH = (code, kind) => { const s = SHEETS.find(x => x[0].split('-')[0] === code && x[1] === kind); return s ? s[0] : code + '-101'; };
const nf = v => v.toLocaleString('en-US');
/* day one: 31 inputs to confirm or without a source, 9 provisions that wait for a person */
const INP_A = INP.concat([['j1', 'Wall U-value, spandrel', '0.45 W/m²K', 'Read from the wall section.', [SH('A', 'Wall section') + ' A'], 0], ['j2', 'Glass U-value, tower', '1.6 W/m²K', 'The specification and the window schedule agree.', ['spec 08 44', SH('A', 'Door and window schedule') + ' A'], 1],
  ['j3', 'Office occupancy', '10 m² each', 'From the fit-out brief in the calculations folder.', ['calc 2'], 0], ['j4', 'Chiller capacity', '2,800 kW × 3', 'The schedule and the specification agree.', [SH('M', 'Chilled water schematic') + ' A', 'spec 23 64'], 1], ['j5', 'Chiller COP', '6.1', 'The schedule and the specification agree.', [SH('M', 'Chilled water schematic') + ' A', 'spec 23 64'], 1],
  ['j6', 'Chilled water supply temperature', '6.5 °C', 'Read from the schematic.', [SH('M', 'Chilled water schematic') + ' A'], 0], ['j7', 'Supply fan static pressure, AHU-T1 to T4', '1,150 Pa', 'Read from the air handling unit schedule.', [SH('M', 'Air handling unit schedule') + ' A'], 0], ['j8', 'Outdoor air, offices', '8.5 L/s per person', 'From the ventilation calculation.', ['calc 4'], 0],
  ['j9', 'Corridor lighting', '4.2 W/m²', 'Counted from the plan.', [SH('L', 'Lighting layout') + ' A'], 0], ['j10', 'Luminaire power, type L1', '57 W/m', 'The luminaire schedule and the specification agree.', [SH('L', 'Luminaire schedule') + ' A', 'spec 26 51'], 1], ['j11', 'Domestic hot water storage', '2 × 1,500 L', 'Read from the fixture schedule.', [SH('P', 'Fixture schedule') + ' A'], 0],
  ['j12', 'Lift motor power', '18 kW × 12', 'From the lift table in the calculations folder.', ['calc 9'], 0], ['j13', 'Roof U-value', '0.27 W/m²K', 'Read from the building section.', [SH('A', 'Building section') + ' A'], 0]]);
const inpItem = r => ({ id: r[0], name: r[1], val: r[2], tag: r[5] === 2 ? 'Inputs · no source' : 'Inputs · to confirm', when: r[5] === 2 ? 'nothing in the folder' : r[5] === 1 ? 'two sources agree' : 'one source', q: r[5] === 2 ? `No source for ${r[1].toLowerCase()}.` : `Is ${r[2]} right for ${r[1].charAt(0).toLowerCase() + r[1].slice(1)}?`, b: r[3], src: r[4], kind: r[5],
  opts: r[5] === 2 ? [['Use the usual value, as an assumption', 'logged as your assumption, shown in the report', 'Use it', `${r[1]}: usual value used, logged as your assumption.`], ['Ask the owner', 'enfilade drafts the question; you send it', 'Draft the question', `${r[1]}: question drafted for the owner.`]]
    : [['Accept ' + r[2], 'logged as confirmed by you', 'Accept', `${r[1]}: ${r[2]} confirmed by you.`], ['Ask the design team', 'enfilade drafts the question; you send it', 'Draft the question', `${r[1]}: question drafted for the design team.`]] });
const WAITS = [['w1', 'Exhaust fan motors, car park', 'The fan schedule for the car park is not in issue 1.', 6], ['w2', 'Pump motors', 'The schematic gives pump duties but no motor data.', 10], ['w3', 'Lighting controls, podium', 'No controls sheet for the podium is in issue 1.', 9], ['w4', 'Duct insulation', 'The specification section for duct insulation is not in the folder.', 6], ['w5', 'Pipe insulation, hot water', 'The specification section for pipe insulation is not in the folder.', 7], ['w6', 'Exterior lighting controls', 'The landscape lighting sheet shows no control.', 9]];
const CMP_A = () => CMP.map((r, i) => ({ id: r[0], name: r[1], sec: i < 2 ? 6 : 9, tag: 'Compliance · your judgement', when: `${i + 1} of 9`, q: r[2], b: r[3], opts: r[4] })).concat(WAITS.map((w, i) => ({ id: w[0], name: w[1], sec: w[3], tag: 'Compliance · waits for a document', when: `${i + 4} of 9`, q: `${w[1]}: wait, or ask?`, b: w[2] + ' The provision cannot be checked without it.',
  opts: [['Wait for the next issue', 'checked again when new files arrive', 'Wait', `${w[1]}: waiting for the next issue.`], ['Ask the design team', 'enfilade drafts the question; you send it', 'Draft the question', `${w[1]}: question drafted for the design team.`]] })));
const _items = items;
items = function (ch, tab) {
  if (ch === 'A') { const t = ST.run.done ? 99 : ST.run.on ? ST.run.t : -1; if (tab === 'inputs') return t >= 13.8 ? INP_A.map(inpItem) : []; if (tab === 'compliance') return t >= 20.5 ? CMP_A() : []; }
  return _items(ch, tab);
};
extraA = function () { return 0; };
const _steps = steps;
steps = function () {
  const S = _steps();
  if (ST.ch === 'A' && ST.run.done) { const oi = open('inputs').length, oc = open('compliance').length;
    S[3] = ST.done.a1 ? ['done', '1,362', ''] : S[3]; S[6] = oi ? ['need', (214 - oi) + ' / 214', `<em>${oi} need you</em>　to confirm, or with no source`] : ['done', '214 / 214', ''];
    S[12] = oc ? ['need', '243', `<em>${oc} need you</em>　your judgement, or a document`] : ['done', '243', '']; const T = total(); S[16] = ['held', '', T ? 'held until the open items are settled' : 'ready to start']; }
  return S;
};
/* ---- day one ---- */
const ICAT = [['Envelope', 26, 24, 2, 0], ['Lighting', 31, 26, 4, 1], ['Equipment and people', 22, 17, 3, 2], ['Air side', 44, 37, 6, 1], ['Water side', 38, 33, 5, 0], ['Schedules', 24, 21, 2, 1], ['Service water', 11, 9, 2, 0], ['Site, weather, rates', 18, 16, 1, 1]];
const EU1 = [['Interior lighting', 3420, 2780], ['Exterior lighting', 180, 165], ['Space cooling', 5980, 5390], ['Heat rejection', 610, 560], ['Fans', 2260, 2080], ['Pumps', 1040, 960], ['Service water heating', 320, 310], ['Receptacle equipment', 4150, 4150], ['Elevators', 890, 890]];
const CSEC = [['5', 'Building envelope', 31], ['6', 'HVAC', 78], ['7', 'Service water heating', 14], ['8', 'Power', 17], ['9', 'Lighting', 36], ['10', 'Other equipment', 9], ['G', 'Appendix G modelling rules', 58]];
const carpetImg = () => '<img src="' + carpetUri('cool', 'p', 1) + '" style="width:100%;max-width:904px;height:auto;image-rendering:pixelated;display:block">';
function logA() {
  const e = [['09:12', 'you', 'Folder chosen: D:\\Projects\\2614-CYNG, read only'], ['09:13', 'you', 'Uses of the six folders confirmed; correspondence left unopened'], ['09:13', 'you', 'Calculator workbook chosen: Calculator v4.xlsm'], ['09:14', 'you', 'Targets set: 18 Dec 2026, 20%, NT$ 25 M'], ['09:14', 'you', 'Start reading']];
  e.push(['09:15', 'agent', '557 files fingerprinted']); DISC.forEach((d, i) => e.push(['09:' + (16 + i * 2), 'agent', `${d[1]}: ${d[2]} title blocks read, all Rev A`]));
  e.push(['09:27', 'agent', 'Two files both say they are E-110; asked you'], ['09:33', 'agent', '1,362 cross-references followed'], ['09:36', 'agent', '171 schedules and tables read'], ['09:38', 'agent', '43 calculations and specification sections read'], ['09:40', 'agent', '183 of 214 inputs have a source; 31 marked for you']);
  ICAT.forEach((c, i) => e.push(['09:4' + Math.min(9, i + 1), 'agent', `${c[0]}: ${c[1]} inputs, ${c[2]} with a source`]));
  e.push(['09:44', 'agent', 'Proposed model built: 14,062 objects, 826 zones'], ['09:46', 'agent', 'Baseline derived by rule, four orientations'], ['09:50', 'agent', 'Run 1: both models finished cleanly'], ['09:51', 'agent', 'Run 1 checked: 0 severe errors, unmet hours inside the limits'], ['09:52', 'agent', 'Energy, cost and peak broken down: saving 10.8%'], ['09:53', 'agent', '243 provisions checked; 9 marked for you'], ['09:53', 'agent', 'Submittal held until the open items are settled'], ['09:53', 'agent', 'First pass finished in 41 minutes']);
  return e;
}
function pageA(t) {
  const f = prodF(t), dn = ST.run.done, on = ST.run.on, tabStep = VERBS.find(v => v[0] === t)[1];
  if (t === 'submittal') return heldPage(); if (t === 'review') return noReview();
  if (!dn && f <= 0) return { cap: NAME[t], head: 'Nothing here yet.', html: `<div class="empty"><p>enfilade fills this tab in when it reaches “${tabStep.toLowerCase()}”. ${on ? 'enfilade is working on an earlier step now.' : ST.wz < 5 ? 'Connect the project folder in Setup first.' : 'Press Start reading in Setup.'}</p><span class="btn p" data-tab="setup">Open Setup</span></div>` };
  if (t === 'drawings') { const read = dn ? 312 : Math.floor(312 * Math.max(0, Math.min(1, (ST.run.t - 1.6) / 6)));
    return { cap: 'Drawings　›　Issue 1, 25 Oct', head: dn ? (ST.done.a1 ? '312 sheets in one issue. Every title block agrees with its file.' : '312 sheets in one issue. Two files both say they are E-110.') : (ST.run.t >= 7.6 ? `Following cross-references between the sheets. ${nf(Math.round(1362 * Math.min(1, (ST.run.t - 7.6) / 3)))} of 1,362 so far.` : ST.run.t < 1.6 ? `Fingerprinting every file. ${Math.round(557 * ST.run.t / 1.6)} of 557 so far.` : `Reading the drawings. ${read} of 312 title blocks so far.`),
      html: secH(1, 'The drawing set, sheet by sheet', dn ? '312 marks, each opens its sheet' : 'three passes, each darkens the marks: fingerprint, title block, cross-references', FR['a.matrix'].sheet, 6) + (dn || typeof readerHtml !== 'function' ? '' : secH(2, 'Being read now', 'one sheet in every 24 is shown', `<div id="reader">${readerHtml()}</div>`)) + secH(dn ? 2 : 3, 'What the title blocks say', '9 disciplines, all at Rev A', DISC.map(d => `<div class="rowl u"><b style="width:34px">${d[0]}</b><span style="width:150px">${d[1]}</span><i class="bar" style="width:${d[2] * 5}px"></i><span class="n" style="width:36px">${d[2]}</span><span class="g1" style="color:#6B6B6B">${d[0]}-001 to ${SHEETS.filter(s => s[0].split('-')[0] === d[0]).slice(-1)[0][0]}</span></div>`).join('')), after: paintMatrix }; }
  if (t === 'inputs') { const oi = open('inputs'), o = oi.length;
    return { cap: 'Inputs　›　First pass', head: dn ? (o ? `${214 - o} of 214 inputs have a source or your decision. ${o} need you.` : 'All 214 inputs have a source or your decision.') : `Reading schedules, calculations and specifications. ${Math.round(183 * f)} inputs so far.`,
      html: secH(1, 'All 214 inputs, by kind', 'dark has a source; orange is waiting for you', ICAT.map(c => `<div class="rowl u"><b style="width:190px">${c[0]}</b><i class="bar" style="width:${c[2] * 9}px"></i><i class="bar o" style="width:${(c[3] + c[4]) * 9}px;margin-left:-8px"></i><span class="n" style="width:40px">${c[1]}</span><span class="g1" style="color:#6B6B6B">${c[2]} with a source${c[3] ? ', ' + c[3] + ' to confirm' : ''}${c[4] ? ', ' + c[4] + ' with none' : ''}</span></div>`).join(''), 6)
        + (dn ? secH(2, 'Waiting for you', o + ' of 31 left', oi.slice(0, 12).map(x => `<div class="rowl" data-sel="${x.id}" style="cursor:pointer"><b style="width:330px">${x.name}</b><span style="width:150px">${x.val}</span><span class="g1" style="color:#6B6B6B">${x.when}</span>${(x.src || []).map(chip).join('')}</div>`).join('') + (o > 12 ? `<div class="rowl"><span class="g1" style="color:#6B6B6B">and ${o - 12} more; the card on the right walks through them one by one</span></div>` : '') || '<div class="rowl"><span class="g1">Nothing.</span></div>') : '') }; }
  if (t === 'models') return typeof modelsPage === 'function' ? modelsPage(f) : { cap: FR.models.cap, head: FR.models.head, html: FR.models.sheet };
  if (t === 'runs') return { cap: 'Runs　›　Run 1, 25 Oct', head: dn ? 'One run so far. Both models finished cleanly.' : f < .7 ? `Simulating five models side by side. ${nf(Math.round(runsState(f).reduce((a, v) => a + v, 0) * 8760))} of 43,800 hours.` : 'Checking run 1.',
    html: secH(1, 'One run so far', 'each run keeps its inputs, so it can be repeated', `<table class="t2b"><tr><th>Run</th><th>When</th><th>What it is</th><th class="r">Saving</th><th class="r">Unmet hours, proposed</th><th class="r">Baseline</th></tr><tr class="u"><td><b>1</b></td><td>25 Oct</td><td>first pass: issue 1 as read, 31 inputs still to confirm</td><td class="r"><b>${f >= 1 ? '10.8%' : ''}</b></td><td class="r">${f >= .7 ? '231 h' : ''}</td><td class="r">${f >= .7 ? '187 h' : ''}</td></tr></table>`, 6)
      + secH(2, 'Run 1, every hour of the year', dn ? 'one mark per hour, 8,760; dark is high' : 'the proposed model and the baseline at four orientations, hour by hour', dn ? `<div style="position:relative;line-height:0;margin-top:8px">${carpetImg()}</div>` : runsLive(f))
      + secH(3, 'Checks on run 1', f >= 1 ? '4 of 4 pass' : 'after the last hour', [['Finished cleanly', '0 severe errors; 11 warnings, all read'], ['Unmet load hours, proposed', '231 h, limit 300 h'], ['Unmet load hours, baseline', '187 h, limit 300 h'], ['Proposed above baseline', '44 h, limit 50 h']].map((r, i) => `<div class="rowl${f < .7 + i * .075 ? ' pend' : ''}"><b style="width:260px">${r[0]}</b><span class="g1">${r[1]}</span><span>${f >= .7 + i * .075 ? GLY.done : ''}</span></div>`).join('')) };
  if (t === 'results') { const mx = 5980;
    return { cap: 'Results　›　Run 1 against the baseline', head: dn ? '10.8% saving on the first run. 9.2 points short of the target.' : 'Breaking down energy, cost and peak.',
      html: secH(1, 'Where the saving comes from', 'MWh a year; pale is the baseline, dark is the proposed design', `<div id="res1">${resRows(dn ? 1 : f)}</div>`, 6)
        + secH(2, 'Cost, peak, comfort', 'run 1', [['Energy cost, NT$ million a year', '77.3 → 68.9', '−10.8%'], ['Peak demand, kW', '6,480 → 5,930', '−8%'], ['Unmet load hours', 'baseline 187 · proposed 231', 'limit 300'], ['Against the target of 20%', '9.2 points short', '']].map(r => `<div class="rowl u"><b style="width:260px">${r[0]}</b><span style="width:220px">${r[1]}</span><span class="g1" style="color:#6B6B6B">${r[2]}</span></div>`).join('')) }; }
  if (t === 'compliance') { const oc = open('compliance'), o = oc.length, by = s => oc.filter(x => String(x.sec) === s).length;
    return { cap: 'Compliance　›　90.1-2010 mandatory provisions and Appendix G', head: dn ? (o ? `${243 - o} of 243 are checked. ${['', 'One needs', 'Two need', 'Three need', 'Four need', 'Five need', 'Six need', 'Seven need', 'Eight need', 'Nine need'][o]} you.` : 'All 243 are checked.') : `Checking the provisions. ${Math.round(243 * f)} of 243 so far.`,
      html: secH(1, 'All 243 provisions, by section', 'dark is checked; orange is waiting for you or for a document', CSEC.map(c => { const n = dn ? by(c[0]) : 0; return `<div class="rowl u"><b style="width:34px">${c[0]}</b><span style="width:220px">${c[1]}</span><i class="bar" style="width:${(c[2] - n) * 6}px"></i>${n ? `<i class="bar o" style="width:${n * 6}px;margin-left:-8px"></i>` : ''}<span class="n" style="width:40px">${c[2]}</span><span class="g1" style="color:#6B6B6B">${n ? n + ' waiting' : dn ? 'all checked' : ''}</span></div>`; }).join(''), 6)
        + (dn && o ? secH(2, 'Waiting', o + ' of 9 left', oc.map(x => `<div class="rowl" data-sel="${x.id}" style="cursor:pointer"><b style="width:300px">${x.name}</b><span class="g1" style="color:#6B6B6B">${x.tag.replace('Compliance · ', '')}</span></div>`).join('')) : '') }; }
  if (t === 'log') { const e = logA(), n = dn ? e.length : Math.min(e.length, Math.round(e.length * f)), mine = ST.log.filter(x => x.ch === 'A');
    return { cap: 'Log　›　25 Oct', head: dn ? `${nlog()} entries on the first day. Each one says who did it.` : `${n} entries so far.`, html: secH(1, 'The first day', 'newest first', mine.map(x => `<div class="rowl"><span class="d8">${x.when.split(', ')[1] || ''}</span><span style="width:60px;color:#6B6B6B">${x.who}</span><span class="g1">${x.text}</span></div>`).join('') + e.slice(0, n).reverse().map(x => `<div class="rowl"><span class="d8">${x[0]}</span><span style="width:60px;color:${x[1] === 'you' ? '#111' : '#6B6B6B'};font-weight:${x[1] === 'you' ? 600 : 400}">${x[1]}</span><span class="g1">${x[2]}</span></div>`).join(''), 6) }; }
}
function heldPage() {
  const rows = [['setup', 'Setup']].concat(NAMES).map(n => [n[0], n[1], open(n[0]).length]).filter(r => r[2]), T = total(), started = ST.ch !== 'A' || ST.run.done;
  return { cap: 'Submittal', head: !started ? 'Nothing here yet.' : T ? `Held until the ${T} open items are settled.` : 'Nothing is open. The workbook can start.',
    html: secH(1, 'What is still open', T + ' in all', rows.map(r => `<div class="rowl" data-tab="${r[0]}" style="cursor:pointer"><b style="width:160px">${r[1]}</b><i class="bar o" style="width:${Math.min(360, r[2] * 10)}px"></i><span class="n" style="width:40px">${r[2]}</span><span class="g1"></span><span class="tb">open ${r[1]}</span></div>`).join('') || '<div class="rowl"><span class="g1" style="color:#6B6B6B">Nothing.</span></div>', 6)
      + secH(2, 'What starts by itself then', 'three steps', [['Fill the Calculator workbook', '1,126 fields, each with the run and the table it came from'], ['Draft the narratives', 'three, from the inputs and the log'], ['Proof-read every number', 'workbook against the runs, cell by cell']].map(r => `<div class="rowl"><b style="width:260px">${r[0]}</b><span class="g1" style="color:#3D3D3D">${r[1]}</span></div>`).join('')) };
}
function noReview() {
  const d = { A: '54 days from now', B: '14 days from now', C: '2 days from now' }[ST.ch];
  return { cap: 'Review', head: '0 comments from the reviewer so far.', html: secH(1, 'Where this stands', '', `<div class="rowl"><b style="width:260px">Submittal</b><span class="g1">18 Dec, ${d}</span></div><div class="rowl"><b style="width:260px">Reviewer's comments</b><span class="g1" style="color:#6B6B6B">not received</span></div>`, 6)
    + `<div class="dropz">When the reviewer's comments arrive, drop the file here.<br>enfilade traces each comment to its evidence and drafts a reply for you to approve and send.</div>` };
}
/* ---- since you last opened ---- */
const SINCE = {
  B: { from: '25 Oct', arr: [['20 Nov', 'Drawing issue 2', '63 sheets revised, all reread', 'drawings'], ['27 Nov', 'Drawing issue 3', '41 sheets revised, all reread; glass and chillers changed', 'drawings'], ['30 Nov', 'A question went out', 'to the design team, about L-301; no reply yet', 'drawings']], files: '557 files then, 1,284 now; every new file was read', runs: [[1, '25 Oct', 10.8], [2, '4 Nov', 10.9], [3, '21 Nov', 15.3], [4, '28 Nov', 18.2], [5, '3 Dec', 18.9]], did: '9 inputs changed, both models rebuilt four times' },
  C: { from: '4 Dec', arr: [['5 Dec', 'Option C adopted with A', 'by you; both models rebuilt, run 7', 'results'], ['8 Dec', 'The owner answered', 'weekend operation confirmed by e-mail', 'inputs'], ['9 Dec', 'The design team answered', 'lighting reissued on Rev B; the count stayed at 32 runs a floor', 'drawings'], ['15 Dec', 'The workbook was filled', '1,126 fields; 6 are left for you', 'submittal']], files: 'no new drawing issue', runs: [[5, '3 Dec', 18.9], [6, '4 Dec', 18.7], [7, '5 Dec', 20.1]], did: 'every open input and provision settled' },
  D: { from: '18 Dec', arr: [['18 Dec', 'The package was uploaded', 'by you; 7 files', 'submittal'], ['12 Jan', "The reviewer's comments arrived", '14 comments', 'review'], ['12 Jan', 'Replies drafted', '9 with their evidence; 3 need you; 2 wait on the design team', 'review']], files: 'the folder has not changed', runs: null, did: '' } };
function runChart(R) {
  const x = i => 50 + i * (R.length > 3 ? 150 : 240), y = v => 112 - (v - 8) * 7.4;
  return `<svg class="fix" width="760" height="140" viewBox="0 0 760 140" style="display:block;margin-top:4px"><path d="M20 ${y(20)}H740" stroke="#A3A3A3" stroke-dasharray="2 3"/><text x="20" y="${y(20) - 5}" font-size="11" fill="#6B6B6B" font-family="Instrument Sans">target 20%</text><polyline points="${R.map((r, i) => x(i) + ',' + y(r[2])).join(' ')}" fill="none" stroke="#111" stroke-width="1.5"/>`
    + R.map((r, i) => `<circle cx="${x(i)}" cy="${y(r[2])}" r="3.4" fill="#111"/><text x="${x(i)}" y="${y(r[2]) - 10}" font-size="12.5" font-weight="600" text-anchor="middle" font-family="Instrument Sans">${r[2]}%</text><text x="${x(i)}" y="134" font-size="11" text-anchor="middle" fill="#6B6B6B" font-family="Instrument Sans">run ${r[0]}　${r[1]}</text>`).join('') + '</svg>';
}
function digest() {
  const ch = ST.ch, S = SINCE[ch], R = S.runs ? S.runs.concat(ch === 'B' && ST.rt === 2 ? [[6, '4 Dec', 18.7]] : []) : null, T = total();
  const head = ch === 'B' ? `Since 25 Oct: two drawing issues, ${R.length - 1 === 4 ? 'four' : 'five'} runs, ${saving()}.` : ch === 'C' ? 'Since 4 Dec: two answers, option C adopted, 20.1%.' : 'Since 18 Dec: the package went out, and 14 comments came back.';
  const wait = [['setup', 'Setup']].concat(NAMES).map(n => [n[0], n[1], open(n[0]).length]).filter(r => r[2]);
  const mine = ST.log.filter(x => x.ch === ch);
  return { cap: 'Setup　›　Since you last opened', head, html: secH(1, 'What arrived', S.files, S.arr.map(a => `<div class="rowl"><span class="d8">${a[0]}</span><b>${a[1]}</b><span class="g1">${a[2]}</span><span class="tb" data-tab="${a[3]}">${NAME[a[3]]}</span></div>`).join(''), 6)
    + (R ? secH(2, 'What enfilade did with it', S.did, runChart(R)) : '') + secH(R ? 3 : 2, 'What is waiting for you', T ? T + ' in all' : 'nothing', wait.map(r => `<div class="rowl" data-tab="${r[0]}" style="cursor:pointer"><b style="width:160px">${r[1]}</b><i class="bar o" style="width:${Math.min(360, r[2] * 12)}px"></i><span class="n" style="width:40px">${r[2]}</span><span class="g1"></span></div>`).join('') || '<div class="rowl"><span class="g1" style="color:#6B6B6B">Nothing anywhere is waiting for you.</span></div>')
    + secH(R ? 4 : 3, 'The folder', 'read only', `<div class="rowl"><b style="width:260px">D:\\Projects\\2614-CYNG</b><span class="g1">${ch === 'A' ? '557' : '1,284'} files, all fingerprinted; a changed file is noticed by itself</span><span class="tb" data-act="toast" data-msg="Rescanned: no files added or changed since the last scan.">Rescan now</span></div>`) };
}
function logLate() {
  const ch = ST.ch, rows = SINCE.C.arr.concat(ch === 'D' ? SINCE.D.arr : []).reverse(), mine = ST.log.filter(x => x.ch === ch);
  return { cap: FR['log.b1'].cap, head: ch === 'C' ? `${nlog()} entries. Nothing is waiting on anyone else.` : `${nlog()} entries. The reply to the reviewer is due on 26 Jan.`,
    html: secH('', 'Since 4 Dec', 'the main entries; newest first', mine.map(x => `<div class="rowl"><span class="d8">${x.when.split(',')[0]}</span><b>${x.who}</b><span class="g1">${x.text}</span></div>`).join('') + rows.map(a => `<div class="rowl"><span class="d8">${a[0]}</span><b>${a[1]}</b><span class="g1">${a[2]}</span><span class="tb" data-tab="${a[3]}">${NAME[a[3]]}</span></div>`).join(''), 6) + FR['log.b1'].sheet.replace('47 entries', 'to 4 Dec, 47 entries') };
}
const _page = page;
page = function () {
  const t = ST.tab, ch = ST.ch;
  if (t === 'setup' && ch !== 'A') return digest();
  if (ch === 'A' && t !== 'setup') return pageA(t);
  if (t === 'submittal' && ch === 'B') return heldPage();
  if (t === 'review' && ch !== 'D') return noReview();
  if (t === 'log' && (ch === 'C' || ch === 'D')) return logLate();
  if (t === 'models' && typeof modelsPage === 'function') return modelsPage(1);
  if (t === 'submittal' && typeof submittalPage === 'function') return submittalPage();
  if (t === 'review' && typeof reviewPage === 'function') return reviewPage();
  return _page();
};
renderSheet = function (keep) {
  const el = $('#sheet'), P = page(), top = el.scrollTop, st = STATUS[ST.tab];
  el.className = 'sheet' + (P.cls ? ' ' + P.cls : '');
  el.innerHTML = xbar() + `<div class="cap">${P.cap}<span class="stat">${L(st, STAT_EN[st])}</span></div><h2>${P.head}</h2>` + P.html;
  el.scrollTop = keep ? top : 0;
  if (ST.tab === 'inputs' && ST.ch === 'B') inputsDetail();
  if (ST.tab === 'compliance' && ST.ch !== 'A') $$('.pc', el).forEach((p, i) => { p.dataset.i = i; p.classList.toggle('on', ST.ch === 'B' && sel('compliance') && sel('compliance').id === 'c' + (i + 1)); });
  if (ST.tab === 'review' && ST.ch === 'D' && !P.own) reviewDetail();
  if (ST.tab === 'setup' && ST.ch === 'A') setupAfter();
  if (P.after) P.after(el);
  if (typeof liveApply === 'function') liveApply();
};
setCh = function (ch) { if (ch === ST.ch) return; ST.ch = ch; ST.tab = 'setup'; ST.rerun = 0; if (ch !== 'B') ST.queued = ''; if (ch === 'C' || ch === 'D') ST.rt = 2; closeModal(); renderAll(); };
function liveApply() {
  if (ST.ch !== 'A' || ST.tab === 'setup' || ST.run.done) return; const f = prodF(ST.tab), U = $$('#sheet .u'), n = Math.floor(f * U.length);
  U.forEach((u, i) => { u.classList.toggle('pend', i > n || (i === n && f <= 0)); u.classList.toggle('now', f > 0 && f < 1 && i === n); });
}
/* the first-day side pane, without anything about the demo */
runSide = function () {
  const t = ST.run.t, o = open('setup'); let h = '';
  if (o.length) h += needCard(o[0]);
  else if (!ST.run.done) h += '<div class="card em"><p>Nothing yet.</p><span>When a step needs your judgement enfilade stops here and waits. Everything else keeps going.</span></div>';
  if (ST.run.done) h += `<div class="card"><h6>First pass<span>41 min</span></h6><p class="q" style="font-size:14px">Day one ends with a first number and a list.</p>${kvr('Saving, run 1', '10.8%')}${kvr('Waiting for you', total() + ' items')}${kvr('In Inputs', open('inputs').length)}${kvr('In Compliance', open('compliance').length)}<p class="t2" style="margin-top:10px">Nothing on the list stops the rest: each answer reruns only what depends on it.</p><div class="bt"><span class="btn s" data-tab="inputs">Open Inputs</span><span class="btn s" data-tab="results">Open Results</span></div></div>`;
  else if (t >= 1.6 && t < 7.6) { const s = SHEETS[Math.min(311, Math.floor(312 * (t - 1.6) / 6))]; h += `<div class="card"><h6>Reading now<span>${s[0]}.pdf</span></h6><div class="capn">Title block, bottom right of the sheet</div>${TB[s[0]]}<div class="capn" style="margin-top:10px">Read from it</div>${kvr('Sheet', s[0])}${kvr('Title', s[1])}${kvr('Agrees with the file name', 'yes')}</div>`; }
  else { const i = RUNT.findIndex(r => t < r[1]), g = VERBS[Math.max(0, i)][0]; h += `<div class="card"><h6>Working on<span>step ${Math.max(1, i + 1)} of 19</span></h6><p class="t2">${VERBS[Math.max(0, i)][1]}. Each step leaves its result in the tab named above it.</p><div class="bt"><span class="btn s" data-tab="${g}">Watch it in ${NAME[g]}</span></div></div>`; }
  return h;
};
document.addEventListener('click', e => { const el = e.target.closest('[data-sel]'); if (el) { ST.sel[ST.tab] = el.dataset.sel; renderAll(true); } });
/* the year hour by hour, for any of five quantities and either model; made here from the same invented year */
const CARPET = {};
function carpetUri(kind, model, part) {
  const key = kind + model; if (!CARPET[key]) { const c = document.createElement('canvas'); c.width = 730; c.height = 120; const g = c.getContext('2d'); let seed = 7 + kind.length * 13 + (model === 'b' ? 5 : 0); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let d = 0; d < 365; d++) { const wk = d % 7 < 5, sea = .5 - .5 * Math.cos((d - 20) / 365 * 2 * Math.PI), hot = .35 + .65 * sea;
      for (let h = 0; h < 24; h++) { const occ = wk ? (h >= 8 && h < 19 ? 1 : h === 7 || h === 19 ? .5 : .08) : (h >= 9 && h < 17 ? .22 : .05), sun = Math.max(0, Math.sin((h - 6) / 12 * Math.PI)); let v;
        if (kind === 'cool') v = occ * (.3 + .55 * hot) + .22 * sun * hot + (model === 'b' ? .1 * sun * hot + .04 : 0);
        else if (kind === 'light') v = occ * (model === 'b' ? .95 : .74 - .16 * sun) + .04;
        else if (kind === 'fans') v = occ > .2 ? .35 + .5 * hot * occ + (model === 'b' ? .1 : 0) : .03;
        else if (kind === 'temp') v = occ > .2 ? .42 + .05 * rnd() : .45 + .4 * hot * (1 - occ) - (1 - hot) * .2;
        else v = wk && h >= 13 && h < 17 && hot > .86 && rnd() < (model === 'b' ? .34 : .385) ? 1 : 0;
        v = Math.max(0, Math.min(1, v + (kind === 'unmet' ? 0 : (rnd() - .5) * .08))); const t = Math.round(244 - v * 205); g.fillStyle = `rgb(${t},${t},${t})`; g.fillRect(d * 2, h * 5, 2, 5); } }
    CARPET[key] = c.toDataURL('image/png'); }
  return CARPET[key];
}
