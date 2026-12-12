/* Any number in the work area answers "where does this come from?": click it and the sheet and revision,
   the clause or the run behind it is named, with the way it was obtained. Elements that already do something on a click keep doing it. */
const PV_RUN = { 1: '25 Oct', 2: '4 Nov', 3: '21 Nov', 4: '28 Nov', 5: '3 Dec', 6: '4 Dec', 7: '5 Dec' };
const PV_ISS = { 1: ['25 Oct', 'Rev A', '312 sheets'], 2: ['20 Nov', 'Rev B', '63 sheets revised'], 3: ['27 Nov', 'Rev C', '41 sheets revised'] };
const pvRun = () => { const m = (($('#sheet .cap') || {}).textContent || '').match(/Run (\d)/); return m ? +m[1] : ST.ch === 'A' ? 1 : ST.ch === 'B' ? (ST.adopted ? (ST.rt === 2 ? 7 : 6) : ST.rt === 2 ? 6 : 5) : 7; };
const PV_SAV = { '10.8': 1, '10.9': 2, '15.3': 3, '18.2': 4, '18.9': 5, '18.7': 6, '20.1': 7 };
const pvIss = () => ST.ch === 'A' ? 1 : 3;
/* per tab (and view): [start of the section title, how the numbers were obtained, sources…] */
const PV = {
  setup: [['What arrived', 'Read from the title blocks of the files that arrived, and from the log.', 'issue', 'log'], ['What enfilade did', 'Each point is one run: the proposed model against the baseline at four orientations.', 'runs'],
    ['What is waiting', 'Counted from the open items on each tab. Each item names its own sheet, clause or run.', 'open'], ['The folder', 'Counted by fingerprinting every file in the project folder.', 'scan'], ['', 'Set by you in Setup, or counted from the project folder.', 'setup', 'scan']],
  drawings: [['The drawing set', 'Read from the title block of each sheet: number, title, revision and date.', 'issue'], ['What the title blocks', 'Read from the title block of each sheet.', 'issue'], ['What each new issue', 'Each revised sheet was compared with its earlier revision, line by line.', 'issue:2', 'issue:3'], ['', 'Read from the sheets of the latest issue.', 'issue']],
  inputs: [['All 214 inputs', 'Counted over the inputs list behind the latest run. Each input carries its own sheet, calculation or specification.', 'run', 'issue'], ['The one you are', 'Counted and measured by enfilade on the sheet shown.', 'sel'], ['Waiting', 'Each input names the documents it was read from.', 'issue'], ['', 'From the inputs list behind the latest run.', 'run', 'issue']],
  models: [['The two models', 'Counted in the proposed model built for the latest run. Level heights are read from the building section.', 'run', 'sheet:A-301 B'], ['Up close', 'Read from the sheets of the latest issue; each row names its sheet.', 'issue'], ['What the rule changed', 'Set by Appendix G from the proposed model.', 'clause:G3.1', 'run'], ['', 'From the models built for the latest run.', 'run']],
  runs: [['runs, and why', 'Each row is one run. Its saving compares the proposed model with the baseline, four orientations averaged.', 'rowrun'], ['One run so far', 'The saving compares the proposed model with the baseline, four orientations averaged.', 'run:1'], ['every hour', 'Hourly output of the run named in the title.', 'run'],
    ['Checks on run', 'Read from the error file and the unmet-hours table of the run. The limits are those of Appendix G.', 'run', 'clause:G3.1.2.3'], ['', 'From the output of the run named at the top.', 'run']],
  results: [['Where the saving', 'End-use table of the latest run: proposed against the baseline, four orientations averaged.', 'run'], ['Month by month', 'Monthly end-use table of the latest run.', 'run'], ['Cost, peak, comfort', 'Cost is the tariff applied to the latest run; peak and unmet hours are from the same run.', 'run'],
    ['Against the target', 'The saving is from the latest run. The target was set by you in Setup on 25 Oct.', 'run', 'setup'], ['', 'From the latest run.', 'run']],
  'results.opts': [['The four measures', 'Each measure was simulated alone as an option run; its evidence is named in its row. Prices are from the price book named there.', 'opt'], ['', 'Each combination is one option run: a pair of models with those measures switched on. The budget was set by you in Setup.', 'opt', 'setup']],
  compliance: [['', 'One mark per provision of 90.1-2010, sections 5 to 10 and Appendix G, checked on the models of the latest run.', 'clause:5 to 10 and Appendix G', 'run']],
  'compliance.bl': [['', 'Each check compares the baseline brought in from IES VE with what Appendix G sets for this building.', 'clause:G3.1', 'ies']],
  'compliance.rq': [['', 'The facts are read from the sheets named beside them; the table is Table G3.1.1A, the exceptions those of G3.1.1.', 'clause:G3.1.1', 'issue']],
  'compliance.cp': [['', 'Counted in a real run of the DOE large office prototype (EnergyPlus 25.1.0, converter 0.61). Each kind of value is a field the ASHRAE 229 rules read.', 'proto', 'clause:G3.1']],
  submittal: [['What is still open', 'Counted from the open items on each tab.', 'open'], ['', 'Each field of the workbook is filled from a table of the latest run; a number that appears twice is checked against itself.', 'run']],
  review: [['From each comment', "From the reviewer's comments of 12 Jan; each row names the evidence it was traced to.", 'doc:Review comments, 12 Jan', 'run'], ['', 'The submittal date was set by you in Setup on 25 Oct.', 'setup']],
  log: [['From the first issue', 'Each point on the saving line is one run; each mark below it is one entry of the log, listed in the table underneath.', 'runs', 'log'], ['Left to do', 'Estimated by enfilade from how long the same steps took on the runs so far.', 'runs'], ['', 'From the log: each entry is kept with its date and who made it. The entries run from the first run to the latest.', 'log', 'runs']] };
function pvLine(s) {
  const [k, v] = s.split(/:(.*)/), tb = t => `<span class="tb" data-tab="${t}">${NAME[t]}</span>`, row = (a, b, c) => `<div class="rowl"><b style="width:150px;flex:none">${a}</b><span class="g1" style="color:#3D3D3D">${b}</span>${c}</div>`;
  if (k === 'run' || k === 'rowrun') { const n = +v || pvRun(); return row('Run ' + n, `${PV_RUN[n]}; proposed model and baseline, four orientations`, tb('runs')); }
  if (k === 'runs') { const n = pvRun(); return row('Run 1 to run ' + n, `${PV_RUN[1]} to ${PV_RUN[n]}; every run keeps its inputs and can be repeated`, tb('runs')); }
  if (k === 'issue') { const n = +v || pvIss(), I = PV_ISS[n]; return row('Issue ' + n, `${I[0]}, sheets at ${I[1]}; ${I[2]}`, tb('drawings')); }
  if (k === 'sheet' || k === 'doc') return row(k === 'sheet' ? 'Sheet' : 'Document', '', chip(v));
  if (k === 'clause') return row('90.1-2010', /^\d|^G|^Table/.test(v) ? (/^G|^Table/.test(v) ? 'Appendix G, ' + v : 'sections ' + v) : v, tb('compliance'));
  if (k === 'setup') return row('Setup', 'targets and dates set by you on 25 Oct', tb('setup'));
  if (k === 'scan') return row('Folder scan', 'D:\\Projects\\2614-CYNG, read only; every file fingerprinted', tb('setup'));
  if (k === 'open') return row('Open items', 'listed in the right column of each tab', '');
  if (k === 'opt') return row('Option runs', `of ${PV_RUN[5]}, each a pair of models built from Run 5`, tb('runs'));
  if (k === 'ies') return row('IES VE baseline', 'the model file brought in from IES VE, read only', tb('models'));
  if (k === 'proto') return row('Prototype run', 'not this project: a public model, used to count what the rules ask for', '');
  if (k === 'log') return row('Log', 'every entry, with its date and who made it', tb('log'));
  return '';
}
function pvRowText(el) {                       /* the words on the same row: a table row, a list row, or the same line of a drawing */
  const r = el.closest('tr, .rowl, .en'); if (r) return r.textContent;
  const svg = el.closest('svg'); if (!svg) return el.textContent;
  const b = el.getBoundingClientRect(), y = b.top + b.height / 2;
  return [...svg.querySelectorAll('text')].map(t => [t, t.getBoundingClientRect()]).filter(x => Math.abs(x[1].top + x[1].height / 2 - y) < 7).sort((a, c) => a[1].left - c[1].left).map(x => x[0].textContent).join('  ');
}
function pvFind(el) {
  const sec = el.closest('.sec'), title = sec ? ((sec.querySelector('header b') || {}).textContent || '').replace(/^\d+/, '') : '', own = el.textContent, row = pvRowText(el), out = [];
  const add = s => { if (s && !out.includes(s) && out.length < 4) out.push(s); };
  [own, row].forEach(t => { (t.match(/\b(?:LA|[AMESPLFI])-\d{3}(?:\s+(?:Rev\s+)?[A-D])?\b/g) || []).slice(0, 2).forEach(m => add('sheet:' + m.replace(/Rev\s+/, '')));
    (t.match(/\b(?:calc \d|spec \d\d \d\d)\b/g) || []).slice(0, 2).forEach(m => add('doc:' + m));
    (t.match(/\b(?:Table )?G3(?:\.\d+)+[A-Za-z]?\b|\b(?:[5-9]|10)\.\d\.\d(?:\.\d+)*\b/g) || []).slice(0, 1).forEach(m => add('clause:' + m));
    const r = t.match(/\b[Rr]un (\d)\b/); if (r && PV_RUN[r[1]]) add('run:' + r[1]);
    const sv = (t.trim().match(/^(\d\d\.\d)%$/) || [])[1]; if (sv && PV_SAV[sv]) add('run:' + PV_SAV[sv]);
    const i = t.match(/\b[Ii]ssue (\d)\b/); if (i && PV_ISS[i[1]]) add('issue:' + i[1]); });
  const key = ST.tab + (ST.tab === 'results' && ST.view.results === 'opts' ? '.opts' : ST.tab === 'compliance' && ST.view.compliance && ST.view.compliance !== 'all' ? '.' + ST.view.compliance : '');
  const T = PV[key] || PV[ST.tab] || PV.setup, hit = T.find(x => x[0] && title.includes(x[0])) || T[T.length - 1];
  hit.slice(2).forEach(s => { if (s === 'rowrun') { const n = (row.trim().match(/^(\d)\b/) || [])[1]; return add('run:' + (n && PV_RUN[n] ? n : pvRun())); }
    if (s === 'sel') { const it = typeof sel === 'function' && sel('inputs'); return ((it && it.src) || ['L-301 C']).slice(0, 3).forEach(c => add('sheet:' + c)); }
    if ((s === 'run' && out.some(o => o.startsWith('run:'))) || (s === 'issue' && out.some(o => o.startsWith('issue:') || o.startsWith('sheet:')))) return; add(s); });
  const pr = /^(runs|results|submittal)$/.test(ST.tab) ? ['run', 'sheet', 'doc', 'clause', 'issue'] : ['sheet', 'doc', 'clause', 'run', 'issue'], rk = s => { const i = pr.indexOf(s.split(':')[0]); return i < 0 ? 9 : i; };
  out.sort((a, c) => rk(a) - rk(c));
  return { title, how: hit[1], from: out };
}
const pvVal = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue.trim()).filter(s => /\d/.test(s)).join(' ').slice(0, 40);
const PV_OWN = '[data-tab],[data-sel],[data-act],[data-le],[data-lgk],[data-lgrun],[data-lgbtw],[data-pick],[data-cp],[data-cpsel],[data-rq],[data-cm],[data-cm2],[data-view],[data-m3],[data-go],[data-ch],[data-i],[data-id],[data-no],.src,.seg,.tb,.btn,.opt,.qi,.pc,.xbar,.xbtn,.gr,.cm,input,#m3t,#reader';
function pvEligible(el) {
  if (!el || !el.closest || !el.closest('#sheet') || el.closest(PV_OWN) || el.id === 'sheet') return false;
  if (typeof M3 !== 'undefined' && M3.moved && el.closest('#m3')) return false;
  if (el.tagName === 'rect' || el.tagName === 'path' || el.tagName === 'circle' || el.tagName === 'svg' || el.tagName === 'canvas') return false;
  return !!pvVal(el) && getComputedStyle(el).cursor !== 'pointer';
}
function pvOpen(el) {
  const p = pvFind(el), where = NAME[ST.tab] + (p.title ? ' › ' + p.title.trim() : '');
  modal(dlgHead('Where this comes from', `“${pvVal(el)}”　${where}`) + `<div class="bd"><p style="margin:0 0 10px;font-size:12.5px;color:#111;line-height:1.45;white-space:normal">${p.how}</p>${p.from.map(pvLine).join('')}</div><footer><span class="btn" data-act="close">Close</span></footer>`, 'w');
}
document.addEventListener('click', e => { if (e.defaultPrevented || $('#modal').classList.contains('on')) return; const el = e.target; if (pvEligible(el)) pvOpen(el); });
let pvHot = null;
document.addEventListener('mouseover', e => { if (pvHot) { pvHot.classList.remove('pvh'); pvHot = null; } if (pvEligible(e.target)) { pvHot = e.target; pvHot.classList.add('pvh'); } });
