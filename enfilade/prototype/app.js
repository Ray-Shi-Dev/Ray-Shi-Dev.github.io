/* enfilade demo: state, tabs, the agent list, what needs the engineer, sources, export and import.
   Invented project, no simulation behind it. Screens are fragments built by tools/demo/build.py. */
'use strict';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const ic = k => '<svg viewBox="0 0 24 24">' + ICON[k] + '</svg>';
const chip = t => '<span class="src"><svg viewBox="0 0 10 10" fill="none" stroke="#8A8A8A"><rect x="1" y="1.5" width="8" height="7" rx=".8"/><path d="M5.5 6.2H9M5.5 6.2V8.5"/></svg>' + t + '</span>';
const kvr = (a, b) => `<div class="kvr"><span>${a}</span><b>${b}</b></div>`;
const NAMES = [['drawings', 'Drawings'], ['inputs', 'Inputs'], ['models', 'Models'], ['runs', 'Runs'], ['results', 'Results'], ['compliance', 'Compliance'], ['submittal', 'Submittal'], ['review', 'Review'], ['log', 'Log']];
const NAME = Object.fromEntries(NAMES.concat([['setup', 'Setup']]));
const VERBS = [['drawings', 'Fingerprint every file'], ['drawings', 'Read title blocks'], ['drawings', 'Compare the issues'], ['drawings', 'Follow cross-references'], ['inputs', 'Read schedules and tables'], ['inputs', 'Read calculations and specifications'], ['inputs', 'Give every input its source'],
  ['models', 'Build the proposed model'], ['models', 'Derive the baseline by rule'], ['runs', 'Simulate both models'], ['runs', 'Check the runs, explain anything off'], ['results', 'Break down energy, cost and peak'], ['compliance', 'Check mandatory provisions'], ['compliance', 'Check Appendix G rules'],
  ['submittal', 'Fill the Calculator workbook'], ['submittal', 'Draft the narratives'], ['submittal', 'Proof-read every number'], ['review', 'Trace comments to evidence, draft replies'], ['log', 'Record every change and who agreed']];
const CH = { A: { label: '10 月 25 日　第一天', tab: 'setup', now: '25 Oct' }, B: { label: '12 月 4 日　離送審 14 天', tab: 'drawings', now: '4 Dec' }, C: { label: '12 月 16 日　離送審 2 天', tab: 'submittal', now: '16 Dec' }, D: { label: '1 月 12 日　審查中', tab: 'review', now: '12 Jan' } };
const STATUS = { setup: '計畫中', drawings: '計畫中', inputs: '計畫中', models: '計畫中', runs: '部分可用', results: '計畫中', compliance: '部分可用', submittal: '部分可用', review: '計畫中', log: '計畫中' };
const ST = { ch: 'A', tab: 'setup', wz: 0, wzd: {}, run: { on: false, t: 0, done: false, need: false }, rt: 0, rerun: 0, queued: '', view: { drawings: 'set', results: 'uses' }, sel: {}, done: {}, optsel: {}, exported: {}, log: [], guide: false, cm: 6 };

/* ---------- what needs the engineer ---------- */
const INP = [
  ['i1', 'Office lighting power density', '6.9 W/m²', 'Counted from a drawing, not read from a table. The owner installs the lighting on tenant floors and the lease requires it, so it counts as drawn. It also depends on the open question in Drawings.', ['L-301 C', 'L-401 A', 'A-104 B'], 0],
  ['i2', 'Fan static pressure, AHU-T1', '1,150 Pa', 'Read from the fan schedule. Higher than usual for this kind of unit.', ['M-405 A'], 0],
  ['i3', 'Cooling tower fan power', '45 kW × 3', 'The schedule and the catalogue differ by 5 kW per fan. enfilade took the schedule.', ['M-401 C', 'spec 23 65'], 0],
  ['i4', 'Chiller part-load curve', 'catalogue curve', 'No project data. enfilade used the maker\'s published curve for this model.', ['spec 23 64'], 1],
  ['i5', 'Glass SHGC, podium', '0.31', 'The specification gives a range, 0.27 to 0.31. enfilade took the upper end.', ['spec 08 44'], 1],
  ['i6', 'Roof insulation', '100 mm', 'The roof detail and the finishes schedule agree.', ['A-401 A', 'A-501 A'], 1],
  ['i7', 'Exterior lighting, façade', '14 kW', 'Counted from the elevations; matches the lighting load summary.', ['L-101 A', 'calc 5'], 1],
  ['i8', 'Lift lobby lighting', '9.2 W/m²', 'Type L2 counted on the plan; matches the schedule.', ['L-201 B', 'L-401 A'], 1],
  ['i9', 'Pump head, secondary chilled water', '28 m', 'Schedule says 28 m, the hydraulic calculation says 31 m. enfilade took the schedule.', ['M-401 C', 'calc 6'], 0],
  ['i10', 'Outdoor air, offices', '8.5 L/s per person', 'From the ventilation calculation; matches the air handling unit schedule.', ['calc 2', 'M-405 A'], 1],
  ['i11', 'Infiltration, tower', '0.25 air changes an hour', 'An assumption written in the calculation, and repeated in the basis of design.', ['calc 4', 'spec 01 81'], 1],
  ['i12', 'Occupancy, podium offices', '10 m² per person', 'From the brief; matches the lift traffic study.', ['calc 2', 'calc 7'], 1],
  ['n1', 'Plug loads, tenant areas', 'no source', 'Nothing in the folder gives a value. Usual for offices: 10 W/m².', [], 2],
  ['n2', 'Weekend HVAC schedule', 'no source', 'Asked the owner on 25 Nov, 9 days ago. Usual: off at weekends.', [], 2],
  ['n3', 'Retail lighting, levels 1 and 2', 'no source', 'Fit-out is by the tenant and no lighting is drawn. Usual: the allowance for retail, 15.1 W/m², in both models.', [], 2],
  ['n4', 'Kitchen exhaust hours, level 3', 'no source', 'Retail fit-out is by the tenant. Usual: 11:00 to 22:00.', [], 2],
  ['n5', 'Car park ventilation control', 'no source', 'Fans are scheduled, their control is not described. Usual: on carbon monoxide sensors.', [], 2],
  ['n6', 'Hot water use', 'no source', 'No calculation in the folder. Usual for offices: 4 L per person a day.', [], 2]];
const CMP = [
  ['c1', 'Baseline fan power, AHU-T1', 'Do the two additions apply to AHU-T1?', 'The drawing shows a ducted return. The filter grade is in the specification, not on the schedule.', [['Add both, with the evidence', 'the baseline fan power then equals the set amount', 'Add both', 'Baseline fan power, AHU-T1: both additions made, with M-203 and the specification as evidence.'], ['Ask the design team', 'enfilade drafts the question; you send it', 'Draft the question', 'Baseline fan power, AHU-T1: question drafted for the design team.'], ['Mark as not met', 'shows as a gap in the report', 'Mark as not met', 'Baseline fan power, AHU-T1: marked as not met.']]],
  ['c2', 'Motor efficiency, EF-3', 'Is 91.7% the right figure for the EF-3 motor?', 'The schedule gives 91.7% for a 15 kW motor. A four-pole enclosed motor of that size needs 93.0%.', [['Ask the design team', 'enfilade drafts the question; you send it', 'Draft the question', 'Motor efficiency, EF-3: question drafted for the design team.'], ['Accept, with a reason', 'you type why the rule does not cover this motor', 'Accept with a reason', 'Motor efficiency, EF-3: accepted by you, reason recorded.'], ['Mark as not met', 'shows as a gap in the report', 'Mark as not met', 'Motor efficiency, EF-3: marked as not met.']]],
  ['c3', 'Daylight control, perimeter', 'Where is the daylight control shown?', 'Perimeter zones are 222 m² each. No photosensor is drawn on the lighting or electrical sheets.', [['Ask the design team', 'enfilade drafts the question; you send it', 'Draft the question', 'Daylight control: question drafted for the design team.'], ['It is in the controls specification', 'point to the page; enfilade cites it', 'Choose the page', 'Daylight control: evidence attached from the controls specification.'], ['Mark as not met', 'shows as a gap in the report', 'Mark as not met', 'Daylight control: marked as not met.']]]];
const FLD = [['f1', "Owner's contact for the form", 'General'], ['f2', 'Gross floor area, as registered', 'General'], ['f3', 'Rating system version', 'General'], ['f4', 'Date of the drawings relied on', 'General'], ['f5', 'Electricity tariff name', 'Cost'], ['f6', 'Renewable energy on site', 'Cost']];
const RVW = [
  ['v3', 3, 'What is the basis of the tenant plug loads?', 'The value was logged on 5 Dec as an assumption, with no document behind it. The reviewer asks for one.', [['Attach the tenant fit-out guide', 'choose the file; enfilade cites the page', 'Choose a file', 'Comment 3: tenant fit-out guide attached, page cited in the reply.'], ['State it as an assumption', 'with the usual range for offices', 'Use the assumption', 'Comment 3: reply states the assumption and its usual range.']]],
  ['v9', 9, 'Does the owner confirm weekend operation?', 'The owner answered by e-mail on 8 Dec. The reviewer wants it as a signed statement.', [['Draft the statement for the owner', 'one paragraph; you send it for signature', 'Draft the statement', 'Comment 9: statement drafted for the owner to sign.'], ['Attach the e-mail as it is', 'drag it in; it is quoted with its date', 'Attach the e-mail', 'Comment 9: owner e-mail of 8 Dec attached.']]],
  ['v12', 12, 'Process loads are above a quarter of the total. Explain?', 'Receptacle equipment and elevators are 33% of baseline cost. The form asks for a note when it is under or far over a quarter.', [['Use the drafted note', 'enfilade cites the tenant density and the lift study', 'Use the note', 'Comment 12: explanatory note added to the reply.'], ['Write your own', 'the draft stays beside it for reference', 'Write it', 'Comment 12: your own note recorded.']]]];
function items(ch, tab) {
  if (ch === 'A' && tab === 'setup') return ST.run.need ? [{ id: 'a1', tag: 'Drawings', when: 'found while reading', q: 'Two files both say they are E-110. Which one counts?', b: 'Same sheet number and revision, different content. One is in the issue folder, one in a subfolder called “old”.', opts: [['The one in the issue folder', 'E-110.pdf, 25 Oct, 412 KB', 'Use this one', 'E-110: the file in the issue folder counts. The other is kept, marked superseded.'], ['The one in “old”', 'E-110 (2).pdf, 3 Oct, 398 KB', 'Use this one', 'E-110: the file in “old” counts, by your choice.'], ['Ask the design team', 'enfilade drafts the question; you send it', 'Draft the question', 'E-110: question drafted for the design team.']] }] : [];
  if (ch === 'B') {
    if (tab === 'drawings') return [{ id: 'd1', tag: 'Drawings', when: 'asked 30 Nov, 4 days', q: 'Should the lighting be laid out again on Rev B?', b: 'Sent to the design team by you on 30 Nov. No reply yet. Answers are needed by 11 Dec.', modal: 'reminder',
      opts: [['Send a reminder', 'enfilade drafts the message; you send it', 'Review the reminder', 'Reminder to the design team marked as sent by you.'], ['Use the Rev C count for now', '6.9 W/m², marked to be confirmed', 'Use 6.9 for now', 'Lighting: using the Rev C count, 6.9 W/m², until the design team answers.'], ['Keep the earlier 7.8 W/m²', 'the saving falls to 18.4%', 'Keep 7.8', 'Lighting: keeping 7.8 W/m². Both models queued to rerun.']] }];
    if (tab === 'inputs') return INP.concat(ST.rt === 2 ? [['i13', 'Return fan static pressure, tower', '400 Pa', 'Changed by you in IES VE on 4 Dec. It is not on any drawing or schedule in the folder.', ['IES VE file'], 0]] : []).map(r => ({ id: r[0], name: r[1], val: r[2], tag: r[5] === 2 ? 'Inputs · no source' : 'Inputs · to confirm', when: r[5] === 2 ? 'nothing in the folder' : r[5] === 1 ? 'two sources agree' : 'one source', q: r[5] === 2 ? `No source for ${r[1].toLowerCase()}.` : `Is ${r[2]} right for ${r[1].charAt(0).toLowerCase() + r[1].slice(1)}?`, b: r[3], src: r[4], kind: r[5],
      opts: r[5] === 2 ? [['Use the usual value, as an assumption', 'logged as your assumption, shown in the report', 'Use it', `${r[1]}: usual value used, logged as your assumption.`], ['Ask the owner', 'enfilade drafts the question; you send it', 'Draft the question', `${r[1]}: question drafted for the owner.`]]
        : [['Accept ' + r[2], 'logged as confirmed by you', 'Accept', `${r[1]}: ${r[2]} confirmed by you.`], ['Ask the design team', 'enfilade drafts the question; you send it', 'Draft the question', `${r[1]}: question drafted for the design team.`]] }));
    if (tab === 'compliance') return CMP.map((r, i) => ({ id: r[0], name: r[1], tag: `Compliance · ${i + 1} of 3`, when: 'your judgement', q: r[2], b: r[3], opts: r[4] }));
    if (tab === 'results') return [{ id: 'r1', tag: 'Results · your choice', when: '', q: 'Adopt A with C?', b: 'The only combination that reaches 20% inside NT$ 25 M. Adopting it changes one input, rebuilds both models and runs them again.', modal: 'adopt',
      opts: [['Adopt A + C', (ST.rt === 2 ? '20.1' : '20.3') + '% for NT$ 22.6 M', 'Adopt A + C', 'Option C adopted with A. Both models queued to rebuild and rerun, about 40 min.'], ['Wait for a price on D', 'A + D is close and may cost less', 'Ask for a price', 'Request for a price on option D drafted for the cost consultant.'], ['Keep today\'s design', 'short of the target', 'Keep it', 'Options: keeping today\'s design, by your choice.']] }];
  }
  if (ch === 'C' && tab === 'submittal') return FLD.map(r => ({ id: r[0], name: r[1], where: r[2] }));
  if (ch === 'D' && tab === 'review') return RVW.map(r => ({ id: r[0], cm: r[1], tag: 'Review · comment ' + r[1], when: 'needs you', q: r[2], b: r[3], opts: r[4] }));
  return [];
}
const open = (tab, ch) => items(ch || ST.ch, tab).filter(x => !ST.done[x.id]);
const blOpen = () => ST.ch === 'B' && typeof blTally === 'function' ? blTally(false).you : 0;   /* calls that live in the baseline view */
const total = () => ['setup'].concat(NAMES.map(n => n[0])).reduce((a, t) => a + open(t).length, 0) + (ST.ch === 'A' ? extraA() : 0) + blOpen();
const variant = () => ST.ch === 'B' ? (ST.adopted ? (ST.rt === 2 ? 'c' : 'b0') : ST.rt === 2 ? 'b1' : 'b0') : 'c';
const saving = () => ST.ch === 'A' ? (ST.run.done ? '10.8%' : '') : ST.ch === 'B' ? (ST.adopted ? (ST.rt === 2 ? '20.1%' : '20.3%') : ST.rt === 2 ? '18.7%' : '18.9%') : '20.1%';
const nlog = () => ({ A: 0, B: 47, C: 71, D: 96 })[ST.ch] + ST.log.filter(e => e.ch === ST.ch).length;
function logAdd(text, who) { ST.log.unshift({ ch: ST.ch, text, who: who || 'you', when: CH[ST.ch].now + ', ' + ['14:0', '14:1', '14:2', '14:3'][Math.min(3, ST.log.length % 4)] + (ST.log.length % 10) }); }

/* ---------- shell ---------- */
function steps() {
  if (ST.ch === 'A') return stepsA();
  const o = t => open(t).length, T = total(), S = [];
  const put = (k, c, s) => S.push([k, c || '', s || '']);
  const late = ST.ch !== 'B', runs = late ? '7 runs' : ST.rt === 2 ? '6 runs' : '5 runs';
  put('done', '1,284'); put('done', '312'); put('done', '104 revised');
  o('drawings') ? put('need', '1,406', '<em>1 open</em>　asked the design team, 4 days') : put('done', '1,406');
  put('done', '171'); put('done', '43');
  o('inputs') ? put('need', (214 - o('inputs') + (ST.rt === 2 ? 1 : 0)) + ' / ' + (ST.rt === 2 ? 215 : 214), `<em>${o('inputs')} need you</em>　to confirm, or with no source`) : put('done', late ? '215 / 215' : (ST.rt === 2 ? '215 / 215' : '214 / 214'));
  put('done', '14,062'); put('done', '4 rotations'); put('done', runs); put('done', runs.split(' ')[0]); o('results') ? put('need', saving(), '<em>1 needs you</em>　your choice') : put('done', saving());
  o('compliance') + blOpen() ? put('need', '243', `<em>${o('compliance') + blOpen()} need you</em>　${blOpen() ? o('compliance') + ' provisions, ' + blOpen() + ' on the baseline' : 'your judgement'}`) : put('done', '243'); put('done');
  if (ST.ch === 'B') { put('held'); put('held'); put('held', '', T ? 'held until the open items are settled' : 'ready to start'); put('wait'); }
  else if (ST.ch === 'C') { put('done', '1,126'); put('done', '3'); o('submittal') ? put('need', (1126 - o('submittal')).toLocaleString('en-US') + ' / 1,126', `<em>${o('submittal')} need you</em>　fields only you can fill`) : put('done', '1,126'); put('wait'); }
  else { put('done', '1,126'); put('done', '3'); put('done', '1,126'); o('review') ? put('need', '9 / 14', `<em>${o('review')} need you</em>　2 wait on the design team`) : put('done', '12 / 14', '2 wait on the design team'); }
  put('done', String(nlog()));
  if (ST.rerun) for (let i = 7; i <= 13; i++) { const k = i - 7; if (k === ST.rerun - 1) S[i] = ['run', '', i === 7 ? 'from the revised model' : '']; else if (k > ST.rerun - 1) S[i] = ['wait', '', '']; }
  else if (ST.queued) S[7] = ['run', '', 'queued: ' + ST.queued + ', about 40 min'];
  return S;
}
const SPIN = '<svg viewBox="0 0 14 14" class="spin"><circle cx="7" cy="7" r="5" fill="none" stroke="#D2D2D0" stroke-width="1.6"/><path d="M7 2A5 5 0 0 1 12 7" fill="none" stroke="#111" stroke-width="1.6" stroke-linecap="round"/></svg>';
const gly = k => k === 'run' ? SPIN : GLY[k];
function renderAgent() {
  const S = steps(), T = total(), done = S.filter(s => s[0] === 'done').length, running = S.some(s => s[0] === 'run');
  const state = ST.ch === 'A' && !ST.run.on && !ST.run.done ? '<i class="dot" style="background:none;border-color:#A8A8A6"></i>' + (ST.wz < 5 ? 'not connected' : 'ready') : running ? `<i class="sp14">${SPIN}</i>running` + (T ? `, <b>${T} for you</b>` : '') : `<i class="dot"${T ? '' : ' style="background:none;border-color:#A8A8A6"'}></i>` + (T ? `waiting, <b>${T} for you</b>` : 'nothing needs you');
  const note = ST.ch === 'A' ? (ST.run.done ? 'first pass, 41 min' : ST.run.on ? 'first pass' : 'first pass, about 40 min') : ST.ch === 'B' ? '3 steps held' : ST.ch === 'C' ? '2 days to submittal' : 'reply due 26 Jan';
  let h = `<div class="ph"><b>Agent</b><span class="state">${state}</span></div><div class="prog"><div class="pl"><span><b>${done}</b> of 19 steps</span><span>${note}</span></div><div class="bar"><i style="width:${done / 19 * 100}%"></i></div></div><div class="steps">`, last = '';
  S.forEach((s, i) => {
    const g = VERBS[i][0];
    if (g !== last) { last = g; const gw = S.filter((x, j) => VERBS[j][0] === g).every(x => x[0] === 'wait' || x[0] === 'held'); h += `<div class="g${gw ? ' w' : ''}${g === ST.tab ? ' cur' : ''}" data-tab="${g}">${ic(g)}<b>${NAME[g]}</b><span>${g === ST.tab ? 'you are here' : ''}</span></div>`; }
    h += `<div class="s ${s[0]}" data-tab="${g}"><i>${gly(s[0])}</i><p>${VERBS[i][1]}</p><span>${s[1]}</span></div>` + (s[2] ? `<div class="sub">${s[2]}</div>` : '');
  });
  $('#agent').innerHTML = h + '</div>';
}
function tabCount(k) {
  if (ST.ch === 'A') return tabCountA(k);
  const late = ST.ch !== 'B';
  const m = { drawings: '312', inputs: late || ST.rt === 2 ? '215' : '214', models: '2', runs: late ? '7' : ST.rt === 2 ? '6' : '5', results: saving(), compliance: '243', log: String(nlog()), submittal: ST.ch === 'C' ? '1,126' : ST.ch === 'D' ? 'sent' : '', review: ST.ch === 'D' ? '14' : '' };
  return m[k] || '';
}
function renderTabs() {
  let h = `<div class="tab${ST.tab === 'setup' ? ' on' : ''}" data-tab="setup">${ic('setup')}Setup${open('setup').length ? '<i class="d"></i>' : ''}</div><i class="tsep"></i>`;
  NAMES.forEach(([k, n]) => { const c = tabCount(k); h += `<div class="tab${k === ST.tab ? ' on' : ''}${c ? '' : ' e'}" data-tab="${k}">${ic(k)}${n}${c ? `<small>${c}</small>` : ''}${open(k).length ? '<i class="d"></i>' : ''}</div>` + (['inputs', 'results', 'review'].includes(k) ? '<i class="tsep"></i>' : ''); });
  if (ST.ch === 'A' && !ST.run.on && !ST.run.done) h += '<span class="thint">Your views. They fill in as enfilade works.</span>';
  $('#tabs').innerHTML = h;
}
function spark(v) { const x = i => 4 + i * 124 / (v.length - 1), y = q => 20 - (q - 10) * 1.55; return `<svg viewBox="0 0 132 22" width="132" height="22"><path d="M4 ${y(20)}H128" stroke="#BDBDBD" stroke-dasharray="2 3"/><path d="M${v.map((q, i) => x(i) + ' ' + y(q)).join('L')}" fill="none" stroke="#111" stroke-width="1.5"/><circle cx="${x(v.length - 1)}" cy="${y(v[v.length - 1])}" r="2.5" fill="#111"/></svg>`; }
function renderFoot() {
  const T = total(), ph = (a, on) => `<span class="ph2${on ? ' on' : ''}">${a}</span>`, w = T ? `<span class="vr"></span><span class="w">${T} waiting for you</span>` : '<span class="vr"></span><span>nothing waiting for you</span>';
  const phases = ph('Schematic design') + '<i>›</i>' + ph('Design development') + '<i>›</i>' + ph('Construction documents', 1);
  let h;
  if (ST.ch === 'A') h = phases + `<span class="vr"></span><span style="color:#111">Submittal 18 Dec, <b>54 days</b></span>${ST.run.on || ST.run.done ? w : ''}<span class="vr"></span><span>Waiting on</span><span class="w2">no one yet</span><span class="sp"></span><span>${ST.run.done ? 'Saving <b>10.8%</b>　target 20%' : ST.wz < 1 ? 'No folder connected' : 'Files stay on this computer'}</span>`;
  else if (ST.ch === 'B') h = phases + `<span class="vr"></span><span style="color:#111">Submittal 18 Dec, <b>14 days</b></span>${w}<span class="vr"></span><span>Waiting on</span><span class="w2">design team, 4 days</span><span class="w2">owner, 9 days</span><span class="sp"></span>Saving <b>${saving()}</b>${spark(ST.rt === 2 ? [10.8, 10.9, 15.3, 18.2, 18.9, 18.7] : [10.8, 10.9, 15.3, 18.2, 18.9])}<span>target 20%</span>`;
  else if (ST.ch === 'C') h = phases + `<span class="vr"></span><span style="color:#111">Submittal 18 Dec, <b>2 days</b></span>${w}<span class="vr"></span><span>Waiting on</span><span class="w2">no one</span><span class="sp"></span>Saving <b>20.1%</b>${spark([10.8, 15.3, 18.2, 18.7, 20.1])}<span>target 20%</span>`;
  else h = ph('Under review', 1) + `<span class="vr"></span><span style="color:#111">Submitted 18 Dec. Comments 12 Jan. Reply due 26 Jan, <b>14 days</b></span>${w}<span class="vr"></span><span>Waiting on</span><span class="w2">design team, 2 comments</span><span class="sp"></span>Saving <b>20.1%</b><span>target 20%</span>`;
  $('#foot').innerHTML = h;
}
function renderBar() {
  $('#chapters').innerHTML = Object.keys(CH).map(k => `<button type="button" data-ch="${k}" class="${k === ST.ch ? 'on' : ''}">${CH[k].label}</button>`).join('');
  $('#dstatus').textContent = '功能狀態：' + STATUS[ST.tab];
  $('#guideBtn').textContent = '導覽：' + (ST.guide ? '開' : '關'); $('#guideBtn').classList.toggle('on', ST.guide);
}

/* ---------- pages ---------- */
const EXP = { setup: [['JSON', 'Project settings', 'folders, uses, targets']], drawings: [['XLSX', 'Sheet register', '312 sheets, revisions, issue dates'], ['PDF', 'Revision comparison', 'what changed between issues']], inputs: [['XLSX', 'All inputs with their sources', 'one row each, with sheet and position']],
  models: [['IDF', 'EnergyPlus', 'proposed and four baseline files'], ['OSM', 'OpenStudio', 'both models'], ['XML', 'gbXML, for IES VE', 'geometry, constructions, systems as far as the format carries them']], runs: [['ZIP', 'Run folder', 'EnergyPlus inputs and outputs, as run'], ['CSV', 'Hourly results', '8,760 rows per meter']],
  results: [['XLSX', 'End uses, cost and options', 'the tables on this tab']], compliance: [['XLSX', 'Checklist with evidence', '243 rows, each with its clause and source']], submittal: [['XLSM', 'Calculator, as filled so far', 'your workbook, formulas untouched'], ['ZIP', 'Package', 'everything to upload']], review: [['DOCX', 'Response to the reviewer', 'approved replies only']], log: [['CSV', 'Log', 'every entry'], ['PDF', 'Log, printable', 'for the project file']] };
const XI = { up: '<svg viewBox="0 0 14 14"><path d="M7 9V2.2M4.2 4.8L7 2l2.8 2.8M2.5 9.5v2.3h9V9.5"/></svg>', down: '<svg viewBox="0 0 14 14"><path d="M7 2v6.8M4.2 6.2L7 9l2.8-2.8M2.5 9.5v2.3h9V9.5"/></svg>' };
const xbar = () => `<div class="xbar"><span class="xbtn" data-act="exportMenu">${XI.up}Export</span><span class="xbtn" data-act="importDlg">${XI.down}Import a revised version${ST.rt === 1 && ST.tab === 'models' ? '<i></i>' : ''}</span></div>`;
const goBtn = (ch, label) => `<span class="btn p" data-ch="${ch}">${label}</span>`;
const empty = (cap, head, p, btn) => ({ cap, head, html: `<div class="empty"><p>${p}</p>${btn}</div>` });
const strip = (t, btn) => `<div class="strip"><span>${t}</span>${btn || ''}</div>`;
function page() {
  const t = ST.tab, ch = ST.ch, f = k => FR[k], late = ch === 'C' || ch === 'D';
  if (t === 'setup') return ch === 'A' ? setupPage() : { cap: 'Setup', head: 'Connected on 25 Oct. It still only reads your files.', html: strip('The folder has grown from 557 to 1,284 files since the first day. enfilade noticed each new issue by itself.', '<span class="btn" data-act="toast" data-msg="Rescanned: no files added or changed since 3 Dec.">Rescan now</span>') + f('a.sec12').sheet + `<div class="sec" style="margin-top:14px"><header><b><i>3</i>Who holds the work, from here to the package you upload</b><span>hollow marks are yours</span></header>${f('b.lanes').sheet}</div>` };
  if (ch === 'A') return ST.run.done ? empty(NAME[t], NAME[t] + ' was filled on the first day.', 'This demo shows this tab six weeks later, on 4 Dec, after two more drawing issues and four more runs. Nothing is lost in between: the log keeps every step.', goBtn('B', 'Go to 4 Dec')) : empty(NAME[t], 'Nothing here yet.', 'This tab fills in when the agent reaches it. Connect the folder and press Start reading in Setup, or jump ahead.', `<span class="btn p" data-tab="setup">Back to Setup</span>　<span class="btn" data-ch="B">Go to 4 Dec</span>`);
  if (t === 'drawings') {
    const seg = `<div class="viewseg"><span class="seg"><span data-view="set" class="${ST.view.drawings === 'set' ? 'on' : ''}">The whole set</span><span data-view="q" class="${ST.view.drawings === 'q' ? 'on' : ''}">L-301 over I-201</span></span></div>`;
    const st = late ? strip('<b>Answered 9 Dec.</b> The design team reissued the lighting on Rev B. The count stayed at 32 runs per floor.') : '';
    if (ST.view.drawings === 'q') return { cap: f('drawings').cap, head: f('drawings').head, html: seg + st + f('drawings').sheet };
    const D = [['A', 'Architectural', 9, 14], ['M', 'Mechanical', 11, 13], ['E', 'Electrical', 6, 10], ['S', 'Structural', 2, 6], ['P', 'Plumbing', 3, 6], ['L', 'Lighting', 6, 5], ['F', 'Fire protection', 1, 4], ['I', 'Interiors', 3, 4], ['LA', 'Landscape', 0, 1]];
    const tb = '<table class="t"><tr><th>Discipline</th><th>Revised in issue 3, 27 Nov</th><th>Revised in issue 2, 20 Nov</th><th>What enfilade did with them</th></tr>' + D.map(d => `<tr><td><b>${d[0]}</b>　${d[1]}</td><td><svg viewBox="0 0 150 12" width="150" height="12"><rect y="2" width="${d[2] * 9}" height="8" fill="#2B2B2B"/><text x="${d[2] * 9 + 6}" y="10.5" font-size="12" font-family="Instrument Sans" fill="#111">${d[2]}</text></svg></td><td><svg viewBox="0 0 150 12" width="150" height="12"><rect y="2" width="${d[3] * 9}" height="8" fill="#8C8C8A"/><text x="${d[3] * 9 + 6}" y="10.5" font-size="12" font-family="Instrument Sans" fill="#111">${d[3]}</text></svg></td><td class="m">${d[0] === 'L' ? 'reread; 1 input changed, 1 open question' : d[0] === 'M' ? 'reread; chillers changed, run 4' : d[0] === 'A' ? 'reread; glass changed, run 3' : 'reread; no input changed'}</td></tr>`).join('') + '</table>';
    return { cap: 'Drawings　›　Issue 3, 27 Nov', head: late ? '312 sheets in three issues. Every reference is current.' : '312 sheets in three issues. One reference points at an old sheet.', html: seg + st + `<div class="sec"><header><b><i>1</i>The drawing set, sheet by sheet</b><span>click any mark to open that sheet's title block</span></header>${f('b.register').sheet}</div><div class="sec" style="margin-top:6px"><header><b><i>2</i>What each new issue changed</b><span>104 sheets revised since issue 1; every one was reread</span></header>${tb}</div>` };
  }
  if (t === 'inputs') return { cap: f('inputs').cap, head: f('inputs').head, html: (late ? strip('<b>All 215 inputs have a source or your decision.</b> The last one was settled on 9 Dec.') : '') + f('inputs').sheet, cls: late ? 'settled' : '' };
  if (t === 'models') return { cap: f('models').cap, head: f('models').head, html: (ST.rt === 2 || late ? strip('<b>Revised model imported 4 Dec, from IES VE.</b> 3 inputs changed by you, 14,059 of 14,062 objects identical.', '<span class="btn" data-act="showDiff">See what changed</span>') : ST.rt === 1 ? strip('<b>Exported to IES VE.</b> When you have changed it there, bring it back with “Import a revised version”.') : '') + f('models').sheet };
  if (t === 'runs') return { cap: f('runs.' + variant()).cap, head: f('runs.' + variant()).head, html: f('runs.' + variant()).sheet };
  if (t === 'results') {
    const k = (ST.view.results === 'opts' ? 'options.' : 'results.') + variant();
    const seg = `<div class="viewseg"><span class="seg"><span data-view="uses" class="${ST.view.results === 'uses' ? 'on' : ''}">Where the saving comes from</span><span data-view="opts" class="${ST.view.results === 'opts' ? 'on' : ''}">Options to reach 20%</span></span></div>`;
    return { cap: f(k).cap, head: ST.done.r1 && !late && ST.view.results === 'opts' ? 'A with C is adopted. Both models are being rebuilt.' : f(k).head, html: seg + f(k).sheet };
  }
  if (t === 'compliance') return { cap: f('compliance').cap, head: late ? 'All 243 are settled.' : open('compliance').length ? `${243 - open('compliance').length} of 243 are settled. ${['', 'One needs', 'Two need', 'Three need'][open('compliance').length]} your judgement.` : 'All 243 are settled.', html: (late ? strip('<b>Settled 8 Dec.</b> Two answers came from the design team; one addition was claimed with its evidence.') : '') + (late || !open('compliance').length ? f('compliance').sheet.replace('The three that need you</b><span>each with what the standard asks, in plain words, and where to check', 'The three that needed you</b><span>all three are settled; what each asked, and where it was checked') : f('compliance').sheet), cls: late || !open('compliance').length ? 'settled' : '' };
  if (t === 'submittal') return late ? { cap: f('submittal').cap, head: ch === 'D' ? 'Submitted on 18 Dec, as exported.' : open('submittal').length ? `${(1126 - open('submittal').length).toLocaleString('en-US')} of 1,126 fields are filled and proof-read. ${['', 'One is', 'Two are', 'Three are', 'Four are', 'Five are', 'Six are'][open('submittal').length]} yours.` : 'All 1,126 fields are filled and proof-read. The package is ready.', html: (ch === 'D' ? strip('<b>This is the package as it was uploaded.</b> Nothing in it can be changed here; replies to the reviewer are made in Review.') : '') + f('submittal').sheet }
    : empty('Submittal', `Held until the ${total()} open items are settled.`, `The workbook, the narratives and the proof-reading start by themselves once nothing above them is waiting for you. ${total()} ${total() === 1 ? 'item is' : 'items are'} open now. This demo shows the result two days before the deadline.`, goBtn('C', 'Go to 16 Dec'));
  if (t === 'review') return ch === 'D' ? { cap: 'Review　›　Comment ' + ST.cm + ' of 14', head: f('review').head, html: f('review').sheet } : empty('Review', 'Nothing to review until the package is submitted.', 'When the reviewer\'s comments come back, drop the file here. It traces each comment to the evidence and drafts a reply for you to approve and send.', goBtn('D', 'Go to 12 Jan'));
  if (t === 'log') { const k = 'log.' + (ch === 'B' && ST.rt !== 2 ? 'b0' : 'b1'); return { cap: f(k).cap, head: late ? 'The log, as it stood on 4 Dec.' : f(k).head, html: (late ? strip(`In this demo the timeline stops at 4 Dec. By ${CH[ch].now} the log holds ${nlog()} entries; the list below holds the 50 up to 4 Dec.`) : '') + f(k).sheet }; }
}
function renderSheet(keep) {
  const el = $('#sheet'), P = page(), top = el.scrollTop;
  el.className = 'sheet' + (P.cls ? ' ' + P.cls : '');
  el.innerHTML = xbar() + `<div class="cap">${P.cap}</div><h2>${P.head}</h2>` + P.html;
  el.scrollTop = keep ? top : 0;
  if (ST.tab === 'inputs' && ST.ch === 'B') inputsDetail();
  if (ST.tab === 'compliance') $$('.pc', el).forEach((p, i) => { p.dataset.i = i; p.classList.toggle('on', ST.ch === 'B' && sel('compliance') && sel('compliance').id === 'c' + (i + 1)); });
  if (ST.tab === 'review' && ST.ch === 'D') reviewDetail();
  if (ST.tab === 'setup' && ST.ch === 'A') setupAfter();
}

/* ---------- the engineer's side ---------- */
function sel(tab) { const o = open(tab); return o.find(x => x.id === ST.sel[tab]) || o[0]; }
function needCard(it) {
  const k = ST.optsel[it.id] || 0;
  return `<div class="card nd" data-need="${it.id}"><h6><span class="ndt"><i class="d"></i>${it.tag}</span><span>${it.when}</span></h6><p class="q">${it.q}</p><p class="b">${it.b}</p>` + (it.src && it.src.length ? `<div class="ch2" style="flex-wrap:wrap">${it.src.map(chip).join('')}</div>` : '')
    + `<div style="margin-top:10px">` + it.opts.map((o, i) => `<div class="opt" data-i="${i}" data-id="${it.id}"><i class="${i === k ? 'on' : ''}"></i><div><b>${o[0]}</b><span>${o[1]}</span></div></div>`).join('') + `</div><div class="bt"><span class="btn p s" data-act="resolve" data-id="${it.id}">${it.opts[k][2]}</span><span class="btn s" data-act="later" data-id="${it.id}">Decide later</span></div></div>`;
}
const doneCard = tab => { const d = items(ST.ch, tab).filter(x => ST.done[x.id]); return d.length ? `<div class="card"><h6>Settled here by you<span>${d.length}</span></h6>` + d.slice(-5).map(x => `<div class="dn3">${GLY.done}<div>${ST.done[x.id]}<span>logged, ${CH[ST.ch].now}</span></div></div>`).join('') + (d.length > 5 ? `<div class="lab" style="margin-top:6px">and ${d.length - 5} more, all in the log</div>` : '') + '</div>' : ''; };
const qi = (it, cls, right) => `<div class="qi${sel(ST.tab) && sel(ST.tab).id === it.id ? ' on' : ''}" data-id="${it.id}"><i class="${cls}"></i><div>${it.name}</div><span>${right}</span></div>`;
function renderSide() {
  const t = ST.tab, o = open(t), T = total(); let h = `<div class="pt">Needs you<span>${o.length} here, ${T} in all</span></div>`;
  if (ST.ch === 'A' && t === 'setup' && !ST.run.on && !ST.run.done) { $('#side').innerHTML = setupSide(); return; }
  if (ST.ch === 'A' && t === 'setup') h += runSide();
  if (t === 'inputs' && ST.ch === 'B' && o.length) {
    const s = sel(t), c = o.filter(x => x.kind !== 2), n = o.filter(x => x.kind === 2), two = c.filter(x => x.kind === 1);
    h += needCard(s) + (c.length ? `<div class="card"><h6>To confirm<span>${c.length}</span></h6>${c.slice(0, 6).map(x => qi(x, '', x.val)).join('')}${c.length > 6 ? `<div class="qi" data-act="toast" data-msg="The rest are listed in the same way; select one to see where it came from."><i class="gr"></i><div>${c.length - 6} more</div><span></span></div>` : ''}${two.length > 1 ? `<div class="bt"><span class="btn s" data-act="bulk">Accept the ${two.length} that two sources agree on</span></div>` : ''}</div>` : '')
      + (n.length ? `<div class="card"><h6>No source found<span>${n.length}</span></h6>${n.slice(0, 4).map(x => qi(x, 'o', 'none')).join('')}${n.length > 4 ? `<div class="qi"><i class="gr"></i><div>${n.length - 4} more</div><span></span></div>` : ''}</div>` : '');
  } else if (t === 'submittal' && ST.ch === 'C') {
    h += o.length ? `<div class="card nd"><h6><span class="ndt"><i class="d"></i>Submittal · ${o.length} ${o.length === 1 ? 'field' : 'fields'}</span><span>only you know these</span></h6><p class="q">${o.length === 6 ? 'Six fields cannot come from the model.' : o.length + ' left to fill.'}</p><p class="b">They are about the project and the owner, not the building. Click one to fill it.</p><div style="margin-top:8px">${o.map(x => `<div class="qi" data-act="fill" data-id="${x.id}"><i></i><div>${x.name}</div><span>${x.where}</span></div>`).join('')}</div><div class="bt"><span class="btn p s" data-act="fillAll">Fill the ${o.length} with the example values</span></div></div>` : '';
    h += `<div class="card"><h6>Export<span>${o.length ? 'locked' : 'ready'}</span></h6><p class="t2">${o.length ? 'Unlocks when the fields are filled.' : 'Everything is filled and proof-read.'} enfilade writes the package to its own folder. You upload it to LEED Online yourself.</p><div class="bt"><span class="btn s ${o.length ? 'dis' : 'p'}" data-act="package">Export the package</span></div></div>`;
  } else if (o.length && !(ST.ch === 'A' && t === 'setup')) h += needCard(sel(t));
  if (t === 'review' && ST.ch === 'D') h += `<div class="card"><h6>Reply ${ST.cm}<span>${ST.done['ap' + ST.cm] ? 'approved' : 'draft'}</span></h6><p class="t2">${ST.done['ap' + ST.cm] ? 'Approved by you. It goes into the response file.' : 'Read it against the evidence, then approve. Approved replies are collected into one response file for you to upload.'}</p><div class="bt"><span class="btn s${ST.done['ap' + ST.cm] ? ' dis' : ''}" data-act="approve">Approve reply ${ST.cm}</span><span class="btn s" data-act="toast" data-msg="The draft opens for editing; your wording replaces it and is logged as yours.">Edit</span></div></div>`;
  if (!o.length && !(ST.ch === 'A' && t === 'setup')) h += `<div class="card em"><p>Nothing here needs you.</p><span>${T ? `${T} elsewhere. The orange dots on the tabs show where.` : 'Nothing anywhere is waiting for you.'}</span></div>`;
  h += doneCard(t);
  if (ST.ch !== 'A') { const k = t === 'results' ? (ST.view.results === 'opts' ? 'options.' : 'results.') + variant() : t === 'runs' ? 'runs.' + variant() : t === 'log' ? 'log.b1' : t; const fr = FR[k]; if (fr && fr.side && !(t === 'drawings' && ST.view.drawings === 'set') && !(t === 'submittal' && ST.ch === 'B') && !(t === 'review' && ST.ch !== 'D') && t !== 'submittal' && t !== 'review' && !(t === 'drawings' && ST.ch !== 'B')) h += t === 'log' && ST.ch !== 'B' ? (typeof lgSide === 'function' ? lgSide() : fr.side.replace('Latest entries', 'Entries up to 4 Dec').replace('47, each chained to the last', `47 of ${nlog()}, each chained to the last`)) : fr.side; }
  if (t === 'log' || (t === 'setup' && ST.ch !== 'A')) { const e = ST.log.filter(x => x.ch === ST.ch); if (e.length) h += `<div class="card"><h6>Done in this session<span>${e.length}</span></h6>${e.slice(0, 6).map((x, i) => `<div class="en"><i>${nlog() - i}</i><div>${x.text}<span>${x.when} · ${x.who}</span></div></div>`).join('')}</div>`; }
  h += `<div class="pin"><div class="capn">Always</div><div class="pl2"><span>${POK}read only</span><span>${POK}offline</span><span>${POK}drafts only</span></div></div>`;
  $('#side').innerHTML = h;
}
function renderAll(keep) { document.body.dataset.atch = ST.ch; document.body.dataset.attab = ST.tab; renderBar(); renderAgent(); renderTabs(); renderSheet(keep); renderSide(); renderFoot(); if (ST.guide) tourShow(); else tourHide(); }
function go(tab) { ST.tab = tab; closeMenu(); renderAll(); }
function setCh(ch) { if (ch === ST.ch) return; ST.ch = ch; ST.tab = CH[ch].tab; ST.rerun = 0; if (ch !== 'B') ST.queued = ''; if (ch === 'C' || ch === 'D') ST.rt = 2; closeModal(); renderAll(); toast({ A: 'First day: connect the folder and let enfilade read.', B: '4 Dec: six weeks in. Three drawing issues, five runs.', C: '16 Dec: option C adopted, everything settled, two days left.', D: '12 Jan: the reviewer\'s comments are back.' }[ch]); }

/* ---------- detail panels that follow the selection ---------- */
function inputsDetail() {
  const s = sel('inputs'); if (!s || s.id === 'i1') return;
  const sec2 = $$('#sheet .sec')[1]; if (!sec2) return;
  const no = (s.src[0] || '').split(' ')[0], tb = TB[no];
  sec2.innerHTML = `<header><b><i>2</i>The one you are looking at: ${s.name.charAt(0).toLowerCase() + s.name.slice(1)}</b><span>${s.kind === 2 ? 'no source in the folder' : s.src.length + (s.src.length > 1 ? ' sources' : ' source')}</span></header><div style="display:grid;grid-template-columns:420px minmax(0,1fr);gap:28px"><div>${tb ? `<div class="lab" style="margin-bottom:6px">Read from this sheet. Click the tag to open it.</div><div style="border:1px solid #DADAD8;padding:14px;background:#FBFBFA">${tb}</div>` : `<div class="lab" style="margin-bottom:6px">Where it looked</div><div class="msg">${s.kind === 2 ? 'Every sheet, schedule, calculation and specification in the folder was searched for this value. Nothing states it.' : 'Read from ' + s.src.join(' and ') + '.'}</div>`}</div>`
    + `<div><div class="lab" style="margin-bottom:2px">What it has</div>${kvr('Value', s.kind === 2 ? 'none yet' : s.val)}${kvr('How it was read', s.kind === 2 ? 'not found' : s.kind === 1 ? 'two sources, same value' : 'one source')}${kvr('Sources', s.src.length ? s.src.map(chip).join(' ') : 'none')}<p class="t2" style="margin:10px 0 12px;font-size:12.5px;line-height:1.5;color:#3D3D3D">${s.b}</p><div class="lab" style="margin-bottom:2px">Where it goes</div>${kvr('Proposed model', 'written to the objects that use it')}${kvr('Calculator workbook', 'filled when you confirm')}</div></div>`;
}
const RC = { 1: ['“State the unmet load hours for both models.”', 'Run 7 output', 'Proposed 209 h, baseline 187 h, limit 300 h; the difference is 22 h.'], 2: ['“Give the basis for the baseline HVAC system type.”', 'Appendix G system table', 'Chosen by building type, floors and area; the selection is listed with the values enfilade used.'], 3: ['“State the basis of the tenant plug load value.”', 'no document', 'Needs you: there is no document behind the value.'], 4: ['“Confirm which areas the exterior lighting covers.”', 'L-101 Rev A', 'Façade and entrance canopy only; the car park ramp is separate and listed.'], 5: ['“Provide the chiller schedule behind the efficiency.”', 'M-401 Rev C', 'Three chillers of 2,800 kW at COP 6.1; the schedule page is attached.'],
  7: ['“Show which fan power additions were claimed.”', 'M-203 Rev B, spec 23 73', 'Ducted return and MERV 13 filters on AHU-T1; both pages attached.'], 8: ['“Confirm the schedules are the same in both models.”', 'model comparison', '41 schedules, identical in both models; the comparison table is attached.'], 9: ['“Provide the owner\'s statement on weekend operation.”', 'e-mail, 8 Dec', 'Needs you: the reviewer wants it signed.'], 10: ['“Give the source of the energy rates.”', 'tariff sheet', 'The utility\'s published high-voltage tariff; the sheet and its date are attached.'],
  11: ['“Give the sheet that shows the daylight control.”', 'waiting', 'Waiting on the design team: asked 12 Jan.'], 12: ['“Process loads are above a quarter of the total. Explain.”', 'tenant density, lift study', 'Needs you: a note is drafted.'], 13: ['“Confirm the lighting count on typical floors.”', 'waiting', 'Waiting on the design team: asked 12 Jan.'], 14: ['“Confirm elevators are the same in both models.”', 'model comparison', '890 MWh in both; same schedule, same motors.'] };
function reviewDetail() {
  $$('#sheet .cm tr').forEach((tr, i) => { if (i) { tr.dataset.cm = i; tr.classList.toggle('on', i === ST.cm); } });
  if (ST.cm === 6) return; const r = RC[ST.cm], sec2 = $$('#sheet .sec')[1];
  sec2.innerHTML = `<header><b><i>2</i>Comment ${ST.cm}, with its evidence and a draft reply</b><span>enfilade drafts; you send</span></header><div class="thr"><div class="lab">Reviewer, 12 Jan</div><p class="rq">${r[0]}</p><div class="lab" style="margin:12px 0 6px">Evidence</div><div>${r[1].split(', ').map(chip).join(' ')}</div><div class="lab" style="margin:14px 0 6px">${r[2].startsWith('Needs') || r[2].startsWith('Waiting') ? 'Status' : 'Draft reply'}</div><div class="rp">${r[2]}</div><div class="lab" style="margin-top:12px">Comment 6 shows a full trace, from the workbook cell back to the drawing.</div></div>`;
}

/* ---------- modal, menu, toast ---------- */
function modal(html, cls) { const m = $('#modal'); m.innerHTML = `<div class="dlg ${cls || ''}">${html}</div>`; m.classList.add('on'); }
function closeModal() { $('#modal').classList.remove('on'); $('#modal').innerHTML = ''; }
function closeMenu() { $('#menu').style.display = 'none'; }
let toastT; function toast(msg) { const t = $('#toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => t.style.display = 'none', 3600); }
const dlgHead = (t, s) => `<header>${t}${s ? `<span>${s}</span>` : ''}<span class="x" data-act="close">×</span></header>`;
function openSource(label) {
  const m = label.match(/\b((?:LA|[AMESPLFI])-\d{3})(?:\s+(?:Rev\s+)?([A-D]))?/), revD = { A: '2026-10-25 Issue 1', B: '2026-11-20 Issue 2', C: '2026-11-27 Issue 3' };
  if (m) {
    const no = m[1], sh = SHEETS.find(s => s[0] === no) || [no, 'Sheet', 0], rev = m[2] || 'ABC'[sh[2]];
    const pv = no === 'L-301' ? SRC['plan.count'] : no === 'I-201' ? SRC['plan.conflict'] : no === 'A-104' ? SRC['plan.arch'] : no === 'L-401' ? SRC.schedule : '';
    modal(dlgHead(`${no}　${sh[1]}`, `Rev ${rev}　·　opened read only`) + `<div class="bd"><div class="srcv"><div class="pv">${pv || '<div style="padding:30px;color:#6B6B6B;font-size:12.5px;text-align:center;line-height:1.5">The demo carries the drawing for the sheets in its story<br>(L-301, I-201, A-104, L-401). Other sheets open their title block.</div>'}</div><div><div class="lab" style="margin-bottom:6px">Title block, as drawn</div>${TB[no] || ''}<div class="lab" style="margin:14px 0 2px">File</div>${kvr('Folder', '01 Drawings › ' + (revD[rev] || revD.C))}${kvr('Name', no + '.pdf')}${kvr('Fingerprint', 'recorded; a changed file is noticed')}<p class="lab" style="margin-top:12px">In the product this opens the sheet at the spot the value was read from, with that spot outlined.</p></div></div></div>`, 'w');
  } else modal(dlgHead(label, 'opened read only') + `<div class="bd"><div class="msg">${/calc/.test(label) ? '02 Calculations › ' + label + '.xlsx\nThe cell the value was read from is outlined; the sheet and cell address are kept with the input.' : /spec/.test(label) ? '03 Specifications › section ' + label.replace('spec ', '') + '.pdf\nThe paragraph the value was read from is outlined; the page number is kept with the input.' : /IES/.test(label) ? '2614-CYNG.enfilade › imports › CYNG_proposed_r5_IESVE.xml\nChanged outside by you on 4 Dec, 14:20. Kept beside the exported file so the two can be compared at any time.' : label + '\nThe record this value came from, opened read only.'}</div><p class="lab" style="margin-top:12px">The demo carries drawings for four sheets only. Other sources open as a description of where the value sits.</p></div>`, 'n');
}
function exportMenu(el) {
  const m = $('#menu'), r = el.getBoundingClientRect(), w = $('#win').getBoundingClientRect(), s = w.width / 1600;
  m.innerHTML = `<div class="mh">Export from ${NAME[ST.tab]}, into its own folder. Your files are not touched.</div>` + EXP[ST.tab].map((e, i) => `<div class="mi" data-act="export" data-i="${i}"><i class="ty">${e[0]}</i><b>${e[1]}</b><span>${e[2]}</span></div>`).join('');
  m.style.display = 'block'; m.style.left = ((r.right - w.left) / s - 300 - 150) + 'px'; m.style.top = ((r.bottom - w.top) / s + 6) + 'px';
}
function doExport(i) {
  const e = EXP[ST.tab][i]; closeMenu(); ST.exported[ST.tab] = e;
  if (ST.tab === 'submittal' && e[0] === 'ZIP') return A.package();
  logAdd(`Exported from ${NAME[ST.tab]}: ${e[1]} (.${e[0].toLowerCase()})`);
  if (ST.tab === 'models' && e[0] === 'XML' && ST.ch === 'B' && ST.rt < 2) return rtExported();
  toast(`Exported to 2614-CYNG.enfilade › exports › ${NAME[ST.tab].toLowerCase()}.${e[0].toLowerCase()}. Logged.`); renderAll(true);
}
const RTFILE = `<div class="fcard"><i class="ty">XML</i><div><b>CYNG_proposed_r5_IESVE.xml</b><br><span>2614-CYNG.enfilade › exports　·　826 zones, 14,062 objects</span></div><span>gbXML</span></div>`;
function rtExported() {
  modal(dlgHead('Exported for IES VE', 'run 5, proposed model') + `<div class="bd">${RTFILE}<p style="margin-top:12px">Open it in your own software, change what you like, and run it there if you want. When you bring the file back, enfilade finds every difference and carries on from there.</p>
  <div class="outside"><b>Outside enfilade<i>　in IES VE, on your own computer</i></b><table class="diff"><tr><td style="width:44%"><b>Tower air handling units, AHU-T1 to T4</b><small>system settings</small></td><td>You set the supply fan pressure to the value on the equipment schedule, add the return fan pressure, correct the fan efficiency, and save the file.</td></tr></table></div>
  ${dnote("這一段發生在 enfilade 之外，示範只用文字描述，沒有真的打開 IES VE。", "This part happens outside enfilade. The demo only describes it; IES VE is not really opened.")}</div><footer><span class="btn" data-act="close">Close</span><span class="btn p" data-act="rtChanged">I have changed it in IES VE</span></footer>`);
}
const DIFF = [['Supply fan pressure, AHU-T1 to T4', '1,150 Pa', '1,400 Pa', 'matches the equipment schedule ' + chip('M-405 A') + ', which enfilade had read as 1,150 from an older row', 'agrees with a drawing'], ['Return fan pressure, tower', '250 Pa', '400 Pa', 'not on any drawing or schedule in the folder', 'added to Inputs, to confirm'], ['Fan efficiency, tower units', '65%', '62%', 'matches the catalogue page in ' + chip('spec 23 73'), 'agrees with the specification']];
function diffBody(after) {
  return `<table class="diff"><tr><th>Input</th><th>Exported</th><th>In your file</th><th>Checked against the folder</th></tr>${DIFF.map(d => `<tr><td><b>${d[0]}</b><small>changed by you in IES VE, 4 Dec, 14:20</small></td><td><del>${d[1]}</del></td><td><b>${d[2]}</b></td><td>${d[3]}<small>${d[4]}</small></td></tr>`).join('')}</table>
  <div class="imp"><div><b>3</b><span>inputs changed, each marked “changed by you, in IES VE”</span></div><div><b>14,059</b><span>of 14,062 objects identical to what was exported</span></div><div><b>18.9% → 18.7%</b><span>saving ${after ? 'after run 6' : 'expected; both models must be rerun'}</span></div><div><b>1</b><span>compliance check to repeat: fan power, AHU-T1</span></div></div>`;
}
function importDlg() {
  const t = ST.tab;
  if (t === 'models' && ST.ch === 'B' && ST.rt === 1) return modal(dlgHead('Import a revised version', 'Models') + `<div class="bd"><div class="drop">Drop a file here, or pick one enfilade exported that has changed since</div><div class="fcard pick" data-act="rtCompare"><i class="ty">XML</i><div><b>CYNG_proposed_r5_IESVE.xml</b><br><span>changed outside, 4 Dec, 14:20　·　exported by enfilade at 13:52</span></div><span class="btn s p">Compare</span></div></div>`);
  const e = ST.exported[t];
  modal(dlgHead('Import a revised version', NAME[t]) + `<div class="bd"><div class="drop">Drop the file you changed in your own software</div><p>enfilade compares the file with what was exported, lists every difference with who changed it and when, checks each against the drawings, and carries on from that step.</p>${e ? `<div class="fcard" style="margin-top:12px"><i class="ty">${e[0]}</i><div><b>${NAME[t].toLowerCase()}.${e[0].toLowerCase()}</b><br><span>exported in this session　·　no differences since</span></div><span>unchanged</span></div>` : `<p class="lab" style="margin-top:10px">Nothing has been exported from ${NAME[t]} in this session yet.</p>`}
  <p class="lab" style="margin-top:12px">${t === 'models' && ST.rt === 2 ? 'The IES VE file was imported on 4 Dec; see “See what changed” on this tab.' : 'The full round trip is shown on Models: export for IES VE, change it there, bring it back.'}</p></div><footer><span class="btn" data-act="close">Close</span>${t !== 'models' && ST.ch === 'B' ? '<span class="btn p" data-tab="models">Show me on Models</span>' : e ? '' : '<span class="btn p" data-act="exportMenuFromDlg">Export first</span>'}</footer>`, 'n');
}
function rerun() {
  ST.rerun = 1; renderAll(true);
  const tick = () => { ST.rerun++; if (ST.rerun > 7) { ST.rerun = 0; ST.rt = 2; logAdd('Run 6 finished after the import: saving 18.7%', 'agent'); renderAll(true); toast('Run 6 finished. Saving 18.9% → 18.7%. Every tab now shows run 6.'); return; } renderAgent(); setTimeout(tick, 650); };
  setTimeout(tick, 650);
}

/* ---------- actions ---------- */
const find = id => items(ST.ch, ST.tab).find(x => x.id === id);
function settle(it, k) { ST.done[it.id] = it.opts[k][3]; logAdd(it.opts[k][3]); if (it.id === 'r1' && k === 0) ST.queued = 'option C'; if (it.id === 'd1' && k === 2) ST.queued = 'lighting 7.8 W/m²'; ST.sel[ST.tab] = null; closeModal(); renderAll(true); toast(it.opts[k][3]); }
const A = {
  close: closeModal, toast: d => toast(d.msg), exportMenu: (d, el) => exportMenu(el), export: d => doExport(+d.i), importDlg, exportMenuFromDlg: () => { closeModal(); exportMenu($('.xbtn')); },
  later: d => { const o = open(ST.tab), i = o.findIndex(x => x.id === d.id); ST.sel[ST.tab] = o.length > 1 ? o[(i + 1) % o.length].id : null; toast('Left open. It stays on the list and nothing waits on it being answered today.'); renderAll(true); },
  resolve: d => {
    const it = find(d.id), k = ST.optsel[it.id] || 0;
    if (it.modal === 'reminder' && k === 0) return modal(dlgHead('Reminder to the design team', 'a draft; you send it') + `<div class="bd"><div class="msg">Subject: L-301 Rev C, background sheet\n\nOn 30 Nov we asked about L-301 Rev C, which is drawn over I-201 Rev A. The current I-201 is Rev B, and four lighting runs per typical floor now cross a partition (levels 9 to 44).\n\nShould the lighting be laid out again on Rev B? We need an answer by 11 Dec to keep the submittal date of 18 Dec.\n\nAttached: the two sheets overlaid, with the four runs marked.</div><p class="lab" style="margin-top:10px">enfilade never sends anything. Copy the text, or open it in your mail program.</p></div><footer><span class="btn" data-act="copyNote">Copy the text</span><span class="btn p" data-act="confirm" data-id="d1">I have sent it</span></footer>`);
    if (it.modal === 'adopt' && k === 0) return modal(dlgHead('Adopt A with C', 'what happens next') + `<div class="bd">${kvr('Input that changes', 'Office lighting: 6.9 → 5.9 W/m²')}${kvr('Models', 'both rebuilt')}${kvr('Runs', 'one new pair, about 40 min')}${kvr('Then, by themselves', 'results, compliance, workbook')}${kvr('Logged as', 'your decision, with the comparison attached')}</div><footer><span class="btn" data-act="close">Not yet</span><span class="btn p" data-act="confirm" data-id="r1">Adopt A + C</span></footer>`, 'n');
    settle(it, k);
  },
  confirm: d => settle(find(d.id), ST.optsel[d.id] || 0),
  bulk: () => { const two = open('inputs').filter(x => x.kind === 1); two.forEach(x => ST.done[x.id] = x.opts[0][3]); logAdd(`${two.length} inputs confirmed together: two sources agreed on each`); ST.sel.inputs = null; renderAll(true); toast(`${two.length} inputs confirmed. Each keeps both of its sources.`); },
  fill: d => { const it = find(d.id); ST.done[it.id] = `${it.name}: filled by you.`; logAdd(ST.done[it.id]); renderAll(true); toast(`Filled: ${it.name}. Marked “typed by you”.`); },
  fillAll: () => { open('submittal').forEach(it => ST.done[it.id] = `${it.name}: filled by you.`); logAdd('Six workbook fields filled by you'); renderAll(true); toast('All six filled. The package can be exported.'); },
  package: () => { if (open('submittal').length) return toast('Six fields are still open. Fill them and the export unlocks.'); logAdd('Package exported: 7 files'); modal(dlgHead('Package written', '7 files, 2614-CYNG.enfilade › package') + `<div class="bd">${[['XLSM', 'Calculator v4', '1,126 of 1,126 fields'], ['DOCX', 'Narrative', '6 pages'], ['PDF', 'Proposed input summary', '38 pages'], ['PDF', 'Baseline input summary', '4 runs'], ['ZIP', 'Output reports', '5 files'], ['PDF', 'Drawings relied on', '37 sheets'], ['PDF', 'Change log', nlog() + ' entries']].map(f => `<div class="dn3">${GLY.done}<div><i class="ty">${f[0]}</i><b style="font-weight:600">${f[1]}</b><span>${f[2]}</span></div></div>`).join('')}<p class="lab" style="margin-top:12px">enfilade does not upload anything. You sign in to LEED Online and upload the package yourself; the submittal is yours to approve.</p></div><footer><span class="btn" data-act="close">Close</span></footer>`, 'n'); renderAll(true); },
  approve: () => { if (ST.done['ap' + ST.cm]) return; ST.done['ap' + ST.cm] = 1; logAdd(`Reply ${ST.cm} approved`); renderAll(true); toast(`Reply ${ST.cm} approved. It is in the response file.`); },
  rtChanged: () => { ST.rt = 1; logAdd('Model file changed outside, in IES VE', 'outside'); closeModal(); renderAll(true); toast('The file has changed outside. Bring it back with “Import a revised version”.'); },
  rtCompare: () => modal(dlgHead('What changed in your file', 'CYNG_proposed_r5_IESVE.xml against the export') + `<div class="bd">${diffBody(false)}</div><footer><span class="note">Nothing is taken until you accept. Rejecting keeps run 5 as it is.</span><span class="btn" data-act="rtReject">Reject</span><span class="btn p" data-act="rtAccept">Accept and carry on</span></footer>`, 'w'),
  rtReject: () => { ST.rt = 0; logAdd('Revised model from IES VE rejected'); closeModal(); renderAll(true); toast('Rejected. Run 5 stands; your file is kept beside the export.'); },
  rtAccept: () => { logAdd('Revised model imported from IES VE: 3 inputs changed'); closeModal(); go('models'); toast('Accepted. Rebuilding both models from your file.'); rerun(); },
  showDiff: () => modal(dlgHead('Imported 4 Dec, from IES VE', '3 inputs changed by you') + `<div class="bd">${diffBody(true)}</div><footer><span class="btn" data-act="close">Close</span></footer>`, 'w'),
};
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let el;
  if ((el = q('[data-ch]'))) return setCh(el.dataset.ch);
  if (!q('#menu') && !q('.xbtn')) closeMenu();
  if (e.target.id === 'modal') return closeModal();
  if (q('#guideBtn')) { ST.guide = !ST.guide; ST.gi = 0; return renderAll(true); }
  if (q('#resetBtn')) return location.reload();
  if ((el = q('[data-act]'))) { const f = A[el.dataset.act] || SA[el.dataset.act]; if (f) return f(el.dataset, el); }
  if ((el = q('.src'))) return openSource(el.textContent.trim());
  if ((el = q('.opt[data-id]'))) { ST.optsel[el.dataset.id] = +el.dataset.i; return renderSide(); }
  if ((el = q('.qi[data-id]'))) { ST.sel[ST.tab] = el.dataset.id; return renderAll(true); }
  if ((el = q('.seg span'))) { if (el.dataset.view) { ST.view[ST.tab] = el.dataset.view; return renderAll(); } return; }
  if ((el = q('.pc[data-i]')) && ST.ch === 'B') { ST.sel.compliance = 'c' + (+el.dataset.i + 1); return renderAll(true); }
  if ((el = q('.cm tr[data-cm]'))) { ST.cm = +el.dataset.cm; const n = RVW.find(r => r[1] === ST.cm); if (n) ST.sel.review = n[0]; return renderAll(true); }
  if ((el = q('.gr td.f'))) { const tr = el.parentElement, fb = $('.fb'); $$('.gr .sel').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); if (fb) fb.innerHTML = `<span class="ref">${'ABCDE'[el.cellIndex - 1]}${tr.cells[0].textContent}</span><span class="fx2">from</span><span>${el.cellIndex === 3 ? 'Baseline runs, four orientations averaged' : 'Run 7'} › ${tr.cells[1].textContent}</span><span class="sp"></span><span class="m">by the agent, 15 Dec</span>`; return; }
  if ((el = q('#sheet svg rect[id^="c-"], #sheet svg rect[data-no]'))) return openSource(el.dataset.no || el.id.slice(2));
  if ((el = q('[data-tab]'))) { closeModal(); return go(el.dataset.tab); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeMenu(); } });
function fit() {
  const bar = $('#demobar').offsetHeight, w = innerWidth, h = innerHeight - bar; let s = Math.min(w / 1600, h / 1012, 1.35); if (s < .72) s = Math.min(w / 1600, 1);
  $('#stage').style.transform = `scale(${s})`; const b = $('#stagebox'); b.style.width = 1600 * s + 'px'; b.style.height = 1012 * s + 'px';
}
function boot() { $('#logo').innerHTML = MARK + 'enfilade'; const st = document.createElement('style'); st.textContent = '@keyframes sp{to{transform:rotate(360deg)}}.spin{animation:sp .9s linear infinite;transform-origin:50% 50%}'; document.head.appendChild(st); addEventListener('resize', fit); fit(); renderAll(); }
