/* Loading, 12 Dec (r15). The mark with one line under it wherever people wait. Approved by Ray after three rounds of proposals (docs/design/presentation-r14).
   Rule: nothing tweens; a thing appears when the work behind it finishes; timing comes from the work; the logic is carried by the nouns (files, counts, cells). */
'use strict';
(function () {
  let n = 0;
  const LD = sz => { const id = 'ld' + (++n); return `<svg class="ldm" viewBox="0 0 100 100" width="${sz}" height="${sz}" aria-hidden="true"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><rect class="enf-h" x="4" y="48.4" width="92" height="3.2" fill="#000"/><rect class="enf-v" x="76" y="51.6" width="3.2" height="22.4" fill="#000"/></mask></defs><g mask="url(#${id})" fill="currentColor"><circle cx="28" cy="50" r="24"/><path d="M56 74V50A20 20 0 0 1 96 50V74Z"/></g></svg>`; };
  const st = document.createElement('style');
  st.textContent = `.enf-h,.enf-v{transform-box:fill-box;transform-origin:0 0;animation:2s infinite both}.enf-h{animation-name:enf-h}.enf-v{animation-name:enf-v}
@keyframes enf-h{0%{transform:translateX(0) scaleX(0);animation-timing-function:linear}38%{transform:translateX(0) scaleX(1)}72%{transform:translateX(0) scaleX(1);animation-timing-function:linear}98%,100%{transform:translateX(92px) scaleX(0)}}
@keyframes enf-v{0%,30%{transform:scaleY(0);animation-timing-function:linear}48%,84%{transform:scaleY(1);animation-timing-function:linear}92%,100%{transform:scaleY(0)}}
@media (prefers-reduced-motion:reduce){.enf-h,.enf-v{animation:none;transform:none}}
.skw{position:relative;min-height:560px;margin-top:6px}.sk{opacity:.55}.skw .ldw{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:26px;color:#111;text-align:center}.ldw p{margin:0;font-size:15px;color:#3D3D3D;font-variant-numeric:tabular-nums;background:rgba(255,255,255,.85);padding:2px 8px}
.rips{display:flex;align-items:center;gap:12px;color:#111;margin:6px 0 14px}`;
  document.head.appendChild(st);
  /* the frame of the page that will be there, faded, with no content in it */
  const B = (w, h, m) => `<i style="display:block;width:${w};height:${h}px;margin:${m || '0 0 10px'};background:#EFEFED;border-radius:3px"></i>`;
  const row = (cols, h) => `<div style="display:grid;grid-template-columns:${cols};gap:16px;margin-bottom:10px">${cols.split(' ').map(() => B('100%', h, '0')).join('')}</div>`;
  const SK = t => {
    if (t === 'runs') return row('1fr 1fr 1fr 1fr 1fr', 64) + B('100%', 280, '18px 0 14px') + row('2fr 1fr 1fr', 14) + row('2fr 1fr 1fr', 14);
    if (t === 'results') return B('180px', 54, '0 0 22px') + Array.from({ length: 7 }, () => row('1.2fr 3fr .5fr', 16)).join('');
    if (t === 'compliance' || t === 'inputs') return row('.6fr 2fr 1fr .6fr', 18) + B('100%', 1, '4px 0 14px') + Array.from({ length: 11 }, () => row('.6fr 2fr 1fr .6fr', 14)).join('');
    if (t === 'drawings') return `<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:10px">${Array.from({ length: 32 }, () => B('100%', 52, '0')).join('')}</div>`;
    if (t === 'models') return `<div style="display:grid;grid-template-columns:1fr 1.4fr 1.4fr 1fr;gap:22px">${B('100%', 360, '0')}${B('100%', 420, '0')}${B('100%', 420, '0')}${B('100%', 300, '0')}</div>`;
    return Array.from({ length: 12 }, () => row('.5fr 3fr 1fr', 14)).join('');
  };
  /* what the agent is doing right now, in one line */
  const line = () => { const S = steps(); const i = S.findIndex(s => s[0] === 'run'); if (i < 0) return ''; const c = String(S[i][1] || '').replace(/\s*\/\s*/, ' of '); return VERBS[i][1] + (c ? ', ' + c : ''); };
  /* ① a tab the first pass has not reached */
  const _pageA = pageA;
  pageA = function (t) {
    const r = _pageA(t);
    if (ST.run.on && !ST.run.done && r.head === 'Nothing here yet.') { const step = VERBS.find(v => v[0] === t)[1]; r.head = `${NAME[t]} fills in at “${step.toLowerCase()}”.`; r.html = `<div class="skw"><div class="sk">${SK(t)}</div><div class="ldw">${LD(96)}<p id="ldline">${line()}</p></div></div>`; }
    return r;
  };
  setInterval(() => { const el = document.getElementById('ldline'); if (el) el.textContent = line(); }, 120);
  /* a rerun: the mark beside one line naming the run. Floors light up when the systems that serve them are found, a whole system at a time */
  const AHU = [['AHU-T1', 9, 17, .08], ['AHU-T2', 18, 26, .13], ['AHU-T3', 28, 36, .19], ['AHU-T4', 37, 44, .25]];
  const found = k => AHU.filter(a => k >= a[3]);
  ripText = function () { const info = runInfo(); if (!info) return ''; const R = ST.rip, j = R.j + 1, tot = R.seq.length;
    if (info.i === 7 && info.k < .3) { const F = found(info.k); return !F.length ? 'Comparing 14,062 objects with the last run' : `3 inputs changed, on the tower air handlers. Finding what they serve: ${F.map(a => `${a[0]} L${a[1]} to L${a[2]}`).join('; ')}`; }
    return info.i <= 9 ? `3 inputs changed, on AHU-T1 to T4. Rebuilding 4 systems and the 35 floors they serve, keeping the rest; ${VERBS[info.i][1].toLowerCase()}` : `${R.why}. Step ${Math.min(j, tot)} of ${tot}: ${VERBS[info.i][1].toLowerCase()}`; };
  const _rs = renderSheet;
  renderSheet = function (keep) { _rs(keep); const s = document.getElementById('ripstrip'); if (s && !s.parentNode.classList.contains('rips')) { const w = document.createElement('div'); w.className = 'rips'; s.parentNode.insertBefore(w, s); w.insertAdjacentHTML('afterbegin', LD(20)); w.appendChild(s); s.className = ''; s.style.cssText = 'font-size:14px;color:#6B6B6B;font-variant-numeric:tabular-nums'; } };
  const _m3 = m3State;
  m3State = function (f) { const S = _m3(f); if (f >= 1 && S) { S.rings = []; const R = ST.rip && runInfo(); if (R && R.i >= 7 && R.i <= 9) { const k = R.i === 7 ? R.k : 1;
      (k < .3 ? found(k) : AHU).forEach(a => { for (let n = a[1]; n <= a[2]; n++) S.rings.push(['', n]); }); } } return S; };
})();


'use strict';
(function () {
  let n = 0;
  const LD = sz => { const id = 'lr' + (++n); return `<svg class="ldm" viewBox="0 0 100 100" width="${sz}" height="${sz}" aria-hidden="true" style="flex:none"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><rect class="enf-h" x="4" y="48.4" width="92" height="3.2" fill="#000"/><rect class="enf-v" x="76" y="51.6" width="3.2" height="22.4" fill="#000"/></mask></defs><g mask="url(#${id})" fill="currentColor"><circle cx="28" cy="50" r="24"/><path d="M56 74V50A20 20 0 0 1 96 50V74Z"/></g></svg>`; };
  const st = document.createElement('style');
  st.textContent = `.sl{display:flex;align-items:center;gap:10px;font-size:12.5px;color:#3D3D3D;min-height:22px;margin:2px 0 8px;font-variant-numeric:tabular-nums}.sl .f{color:#8C8C8A}
.skr{background:#EFEFED;height:12px;margin:12px 0}.skr.t{height:15px;width:30%;margin-top:30px}.skr.l{height:1px;background:#DADAD8;margin:6px 0 14px}`;
  document.head.appendChild(st);
  const now = () => performance.now();
  /* run a list of [ms, fn] once, in order, against the page clock */
  function play(evts, done) { const t0 = now(); let i = 0; const step = () => { const t = now() - t0; while (i < evts.length && evts[i][0] <= t) evts[i++][1](); if (i < evts.length) requestAnimationFrame(step); else done && done(); }; requestAnimationFrame(step); }
  const skel = rows => [0, 1, 2].map(s => `<div class="skr t"></div><div class="skr l"></div>` + Array.from({ length: rows[s] }, (_, i) => `<div class="skr" style="width:${[92, 78, 85, 64, 88, 71][(i + s) % 6]}%"></div>`).join('')).join('');

  /* ---------- 1. reopening after weeks: the folder is checked against the last visit, then the page is simply there ---------- */
  const RO = window.CU = { on: false };
  const _page = page;
  page = function () { const P = _page(); if (!RO.on) return P; return { cap: P.cap, cls: P.cls, head: `<span style="display:inline-block;width:46%;height:30px;background:#EFEFED;vertical-align:middle"></span>`, html: `<div class="skw"><div class="sk">${skel([3, 4, 4])}</div><div class="ldw">${LD(96)}<p id="roline">${RO.line}</p></div></div>` }; };
  const setL = (id, s) => { const e = document.getElementById(id); if (e) e.innerHTML = s; };
  const FILES = ['01 Drawings/A-113 Rev C.pdf', '01 Drawings/A-114 Rev C.pdf', '01 Drawings/A-201 Rev B.pdf', '01 Drawings/M-401 Rev D.pdf', '01 Drawings/M-402 Rev D.pdf', '01 Drawings/E-110 Rev C.pdf', '01 Drawings/A-301 Rev C.pdf', '02 Calculations/Cooling load summary.xlsx', '01 Drawings/M-511 Rev B.pdf', '01 Drawings/A-122 Rev C.pdf', '03 Specifications/23 64 16 Chillers.pdf', '01 Drawings/L-301 Rev A.pdf', '01 Drawings/A-140 Rev C.pdf'];
  /* what changed in the folder between visits, as the check finds it: [ms, files so far, file index]. Counts come in bursts; a big workbook stalls it. */
  const CHECK = {
    B: { since: '25 Oct', tot: 727, ev: [[0, 0, 0], [140, 38, 1], [230, 121, 2], [300, 196, 3], [420, 214, 7], [470, 318, 4], [540, 402, 5], [610, 466, 6], [700, 471, 7], [900, 471, 7], [960, 552, 8], [1040, 611, 9], [1100, 640, 10], [1190, 702, 11], [1250, 727, 12]], end: 140 },
    C: { since: '4 Dec', tot: 6, ev: [[0, 0, 13], [120, 2, 14], [190, 3, 15], [330, 5, 16], [400, 6, 17]], end: 160 },
    D: { since: '18 Dec', tot: 1, ev: [[0, 0, -1], [260, 1, -2]], end: 120 } };
  FILES.push('01 Drawings/E-201 Rev B.pdf', '01 Drawings/E-202 Rev B.pdf', '01 Drawings/E-203 Rev B.pdf', '01 Drawings/E-301 Rev B.pdf', '01 Drawings/E-302 Rev B.pdf');
  SINCE.D.files = 'one new file: the review, saved from LEED Online into 05 LEED';
  CU.inner = false;
  /* reopening at a later date: check the folder, then the page (or, on 12 Jan, the review the new file is about) */
  CU.go = (ch, after) => {
    const C = CHECK[ch]; if (!C) { setCh(ch); return; }
    const name = i => i === -1 ? '' : i === -2 ? '05 LEED/LEED Online review 2027-01-12.pdf' : FILES[i];
    const line = (c, i) => `Checking files changed since ${C.since}<span class="f">　${c} of ${C.tot}　${name(i)}</span>`;
    if (ch === 'D') { CU.inner = true; setCh('D'); CU.inner = false; return RT.start(); }
    RO.on = true; RO.line = line(0, C.ev[0][2]); CU.inner = true; setCh(ch); CU.inner = false; ST.tab = 'setup'; renderAll();
    play(C.ev.map(b => [b[0], () => setL('roline', line(b[1], b[2]))]).concat([[C.ev[C.ev.length - 1][0] + C.end, () => { RO.on = false; if (after) after(); renderAll(); }]]));
  };
  /* moving the demo forward in time is reopening it later */
  const ORDER = 'ABCD', _setCh = setCh;
  setCh = function (ch) { if (!CU.inner && CHECK[ch] && ORDER.indexOf(ch) > ORDER.indexOf(ST.ch)) return CU.go(ch); return _setCh(ch); };

  /* ---------- 2. the reviewer's comments. The work list comes first: the report is read, split into comments, each matched to what was
     submitted, traced to its evidence, then grouped by what its reply needs. Only then is the diagram drawn, from that result. ---------- */
  const RT = window.RT = { ph: null, rows: 0, match: new Set(), done: new Set(), open: '', line: '', grouped: false };
  const MATCH = { 1: 'Calculator · Performance Outputs', 2: 'Baseline input summary, p. 6', 3: 'Calculator · Schedules, H212', 4: 'Calculator · Lighting, F31', 5: 'Proposed input summary, p. 11', 6: 'Baseline input summary, p. 4', 7: 'Calculator · Air-side HVAC, K18', 8: 'Calculator · Schedules', 9: 'Narrative, p. 4', 10: 'Calculator · Energy Rates', 11: 'Narrative, p. 2', 12: 'Calculator · Process, D9', 13: 'Calculator · Lighting, F12', 14: 'Calculator · Receptacle, H40' };
  const DEP = { 2: 90, 5: 150, 1: 260, 9: 330, 11: 360, 6: 560, 3: 640, 12: 655, 4: 668, 13: 672, 10: 700, 14: 731, 8: 746, 7: 790 };
  const OPEN = [[0, 'Baseline input summary.pdf'], [60, 'Proposed input summary.pdf'], [120, 'run 7, eplusout.sql'], [250, 'Narrative.docx'], [300, 'proposed.idf'], [420, 'Calculator v4.xlsm'], [800, '']];
  const NEED = ['evidence in the file', 'a document is missing', 'only a person can say', 'the design team'];
  const STG = ['Read the review', 'Split into comments', 'Match to what was sent', 'Trace the evidence', 'Group by what each reply needs', 'Draft replies'];
  const PHI = { check: 0, read: 1, match: 2, trace: 3, group: 4, draft: 5 };
  const st2 = document.createElement('style');
  st2.textContent = `.rstg{display:flex;gap:6px 18px;flex-wrap:wrap;list-style:none;padding:0;margin:4px 0 12px;font-size:12px;color:#A3A3A3}.rstg li.d{color:#3D3D3D}.rstg li.d:before{content:'✓ ';}.rstg li.c{color:#111;font-weight:600}
.rtab{width:100%;max-width:904px;border-collapse:collapse;font-size:12.5px;font-variant-numeric:tabular-nums}.rtab th{font-weight:400;color:#8C8C8A;text-align:left;padding:6px 8px 6px 0;border-bottom:1px solid #111;font-size:11.5px}.rtab td{padding:7px 8px 7px 0;border-bottom:1px solid #E6E6E3;vertical-align:top;height:18px}.rtab td.n{color:#8C8C8A;width:26px}.rtab .ph{display:inline-block;height:8px;background:#E6E6E3;vertical-align:middle}.rtab .k1{color:#EE5019}.rtab .k3{color:#6B6B6B}`;
  document.head.appendChild(st2);
  const BAR = w => `<span style="display:inline-block;width:${w};height:30px;background:#EFEFED;vertical-align:middle"></span>`;
  const kOf = i => { const c = CM14[i]; return (c[2] === 1 || c[2] === 2) && ST.done['v' + c[0]] ? 0 : c[2]; };
  function body() {
    const pi = PHI[RT.ph], ph = w => `<span class="ph" style="width:${w}px"></span>`;
    const stg = `<ol class="rstg">${STG.map((t, i) => `<li class="${i < pi ? 'd' : i === pi ? 'c' : ''}">${t}</li>`).join('')}</ol>`;
    const rows = CM14.slice(0, RT.rows).map((c, i) => { const id = c[0], m = RT.match.has(id), d = RT.done.has(id), k = kOf(i);
      return `<tr><td class="n">${id}</td><td>${c[1]}</td><td>${m ? MATCH[id] : ph(150)}</td><td>${d ? (k === 0 ? (RC[id] || [0, 'model glass by face, 4 orientations'])[1] : k === 3 ? 'asked 12 Jan' : 'none found') : m ? ph(120) : ''}</td><td class="k${d ? k : ''}">${d ? NEED[k] : ''}</td></tr>`; }).join('');
    const sum = RT.grouped ? `<p style="margin:10px 0 0;font-size:12.5px;color:#3D3D3D">4 groups: ${[0, 1, 2, 3].map(k => `${CM14.filter((c, i) => kOf(i) === k).length} ${['with evidence in the file', 'missing a document', 'only a person can answer', 'wait on the design team'][k]}`).join(' · ')}</p>` : '';
    return `<div class="sl" id="rt-s">${LD(18)}<span id="rt-st">${RT.line}</span></div>${stg}<table class="rtab"><tr><th></th><th>Comment, as received</th><th>Matched to what was sent</th><th>Evidence</th><th>The reply needs</th></tr>${rows}</table>${sum}`;
  }
  const HEAD = { check: null, read: "Reading the reviewer's comments.", match: 'Matching 14 comments to what was sent.', trace: 'Tracing 14 comments to their evidence.', group: 'Grouping by what each reply needs.', draft: 'Drafting the replies.' };
  const _rp = reviewPage; reviewPage = function () {
    const P = _rp(); if (ST.ch !== 'D' || !P.own) return P;
    if (RT.ph == null) { P.html = P.html.replace('<svg viewBox="0 0 904 570"', `<div class="sl"><span class="f">Read 12 Jan from 05 LEED: 14 comments traced and grouped, 9 replies drafted</span></div><svg viewBox="0 0 904 570"`); return P; }
    P.head = HEAD[RT.ph] || BAR('58%');
    P.html = secH(1, 'The review, as enfilade reads it', 'LEED Online, 12 Jan', `<div id="rt-b">${body()}</div>`);
    return P;
  };
  /* update in place: the status line keeps its mark turning; the rest of the body is rewritten */
  function apply() { const b = $('#rt-b'); if (!b) return; const keep = $('#rt-s'); b.innerHTML = body(); const n = $('#rt-s'); if (keep && n) { n.replaceWith(keep); setL('rt-st', RT.line); } const h = $('#sheet h2'); if (h && HEAD[RT.ph]) h.textContent = HEAD[RT.ph]; }
  const _side = renderSide; let sideKeep = null; renderSide = function () { if (RT.ph != null && !RT.done.has(3) && sideKeep != null) { $('#side').innerHTML = sideKeep; return; } _side(); };
  RT.start = () => {
    Object.assign(RT, { rows: 0, match: new Set(), done: new Set(), open: '', grouped: false, ph: 'check' });
    const tab = ST.tab; ST.tab = 'setup'; _side(); sideKeep = $('#side').innerHTML; ST.tab = tab;
    const L = (a, b) => `${a}<span class="f">　${b}</span>`, set = (ph, line) => { RT.ph = ph; RT.line = line; };
    set('check', L('Checking files changed since 18 Dec', '0 of 1')); ST.tab = 'review'; ST.view.review = 'needs'; renderAll();
    const ev = [], at = (t, f) => ev.push([t, () => { f(); apply(); }]);
    at(240, () => { RT.line = L('Checking files changed since 18 Dec', '1 of 1　05 LEED/LEED Online review 2027-01-12.pdf'); });
    const R0 = 340; at(R0, () => set('read', L('Reading the review from LEED Online', 'LEED Online review 2027-01-12.pdf　page 1 of 6')));
    [[80, 1, 3], [150, 2, 5], [250, 3, 8], [300, 4, 11], [370, 5, 13], [420, 6, 14]].forEach(r => at(R0 + r[0], () => { RT.rows = r[2]; RT.line = L('Reading the review from LEED Online', `page ${r[1]} of 6　${r[2]} comments`); }));
    const M0 = R0 + 500; at(M0, () => set('match', L('Matching each comment to what was sent', 'the submittal of 18 Dec, 7 files')));
    at(M0 + 70, () => { CM14.forEach(c => { if (!/^Calculator/.test(MATCH[c[0]])) RT.match.add(c[0]); }); RT.line = L('Matching each comment to what was sent', 'summaries and narrative'); });
    at(M0 + 210, () => { CM14.forEach(c => RT.match.add(c[0])); RT.line = L('Matching each comment to what was sent', 'Calculator v4.xlsm, 6 sheets'); });
    const T0 = M0 + 300, tl = () => L('Tracing 14 comments', `${RT.done.size} done${RT.open ? '　reading ' + RT.open : ''}`);
    at(T0, () => set('trace', tl()));
    OPEN.forEach(o => at(T0 + o[0], () => { RT.open = o[1]; RT.line = tl(); }));
    Object.keys(DEP).forEach(id => at(T0 + DEP[id], () => { RT.done.add(+id); RT.line = tl(); if (+id === 3) renderSide(); }));
    const G0 = T0 + 860; at(G0, () => set('group', L('Grouping by what each reply needs', '14 comments'))); at(G0 + 180, () => { RT.grouped = true; });
    at(G0 + 300, () => set('draft', L('Drafting 9 replies', 'each from its traced evidence')));
    ev.push([G0 + 560, () => { RT.ph = null; renderAll(); }]);
    play(ev.sort((a, b) => a[0] - b[0]));
  };
  RT.go = RT.start;
  /* ---------- 4. five runs read from EnergyPlus's own console: sizing, warming up N, then a line per month. The page can only know what that console says. ---------- */
  /* the four baselines are the same building turned, so they run at nearly the same speed; small differences in start, warm-up days and disk make them cross month lines at different moments */
  const RUNS = [['proposed', 1.00, .05, .17], ['baseline 0°', 1.31, .040, .118], ['baseline 90°', 1.27, .043, .131], ['baseline 180°', 1.33, .041, .112], ['baseline 270°', 1.25, .046, .127]];
  const WARM = [22, 14, 17, 13, 16], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  /* EnergyPlus prints "Continuing Simulation at mm/dd" each time it updates shading, every 20 days by default; that is all the page can know */
  const dd = d => { const t = new Date(Date.UTC(2026, 0, 1) + d * 864e5); return MON[t.getUTCMonth()] + ' ' + t.getUTCDate(); };
  function rs(g) { return RUNS.map(([nm, sp, sz, wu], i) => { const yr = Math.max(0, Math.min(1, (g - wu) / ((1 - RUNS[0][3]) / sp))); const d = yr >= 1 ? 365 : Math.floor(yr * 365 / 20) * 20; const ph = g < sz ? 'size' : g < wu ? 'warm' : d < 365 ? 'year' : 'done'; return { nm, a: d / 365, m: d, ph, sz: g / sz, wu: (g - sz) / (wu - sz) }; }); }
  runsState = f => rs(Math.min(1, f / .7)).map(r => r.a);
  const lab = (r, i) => r.ph === 'size' ? (r.sz < .55 ? 'sizing zones, 2 design days' : 'sizing systems') : r.ph === 'warm' ? `warming up ${Math.max(1, Math.ceil(r.wu * WARM[i]))}` : r.ph === 'year' ? `at ${dd(r.m)}` : 'finished, 0 severe errors';
  const rline = R => { const fin = R.filter(r => r.ph === 'done').length, h = R.reduce((t, r) => t + r.m * 24, 0), P = R[0];
    if (fin === 5) return '<span class="f">5 runs finished, 0 severe errors　reading eplusout.sql next</span>';
    if (R.every(r => r.ph === 'size')) return 'Sizing 5 models<span class="f">　zones, then systems, on 2 design days</span>';
    if (R.some(r => r.ph === 'warm') && !h) return 'Warming up 5 models<span class="f">　repeating the first day until it settles</span>';
    return `Simulating 5 models<span class="f">　${fin ? fin + ' of 5 finished　' : ''}proposed ${P.ph === 'year' ? 'at ' + dd(P.m) : P.ph === 'warm' ? 'warming up' : 'sizing'}　${nf(h)} of 43,800 h</span>`; };
  runsLive = function (f) {
    const R = rs(Math.min(1, f / .7)), img = m => `<img src="${carpetUri('cool', m, 1)}" style="width:100%;max-width:904px;height:auto;image-rendering:pixelated;display:block">`;
    const L = (i, r) => `<span id="rl${i}" style="width:210px;flex:none;color:#3D3D3D;font-variant-numeric:tabular-nums">${lab(r, i)}</span>`;
    return `<div class="sl" id="rn-s" style="margin-top:6px">${LD(18)}<span id="rn-st">${rline(R)}</span></div><div style="display:flex;gap:12px;margin-top:4px;font-size:11.5px;color:#6B6B6B;max-width:904px"><span style="width:86px;flex:none;color:#111;font-weight:600">proposed</span>${L(0, R[0])}</div><div style="position:relative;line-height:0;margin-top:5px;background:#F7F7F6"><div id="rc0" style="clip-path:inset(0 ${(100 - R[0].a * 100).toFixed(2)}% 0 0)">${img('p')}</div></div>`
      + [1, 2, 3, 4].map(i => `<div style="display:flex;align-items:center;gap:12px;margin-top:5px;font-size:11.5px;color:#6B6B6B;max-width:904px"><span style="width:86px;flex:none">${R[i].nm}</span><div style="flex:1;height:13px;overflow:hidden;background:#F4F4F3"><div id="rc${i}" style="line-height:0;margin-top:-62px;clip-path:inset(0 ${(100 - R[i].a * 100).toFixed(2)}% 0 0)">${img('b')}</div></div>${L(i, R[i])}</div>`).join('');
  };
  LIVEP.runs = () => { if (ST.ch !== 'A' || ST.run.done) return; const f = prodF('runs'), R = rs(Math.min(1, f / .7));
    R.forEach((r, i) => { const c = $('#rc' + i); if (c) c.style.clipPath = `inset(0 ${(100 - r.a * 100).toFixed(2)}% 0 0)`; const l = $('#rl' + i), s = lab(r, i); if (l && l.textContent !== s) l.textContent = s; });
    { const e = $('#rn-st'), t = rline(R); if (e && e.innerHTML !== t) e.innerHTML = t; const m = $('#rn-s .ldm'); if (m) m.style.display = R.every(r => r.ph === 'done') ? 'none' : ''; }
    const h = $('#sheet h2'); if (h && f < .7) { const P = R.reduce((s, r) => s + r.m * 24, 0), s = P ? `Simulating five models side by side. ${nf(P)} of 43,800 hours.` : R.some(r => r.ph === 'warm') ? 'Warming up five models.' : 'Sizing five models.'; if (h.textContent !== s) h.textContent = s; } };
  const _feedA = feedA; feedA = function (i, k) { if (i !== 9) return _feedA(i, k); const R = rs(Math.min(1, k / .7)); return [0, 1, 2].map(j => [R[j].nm, R[j].ph === 'year' ? 'at ' + dd(R[j].m) : R[j].ph === 'size' ? 'sizing' : R[j].ph === 'warm' ? 'warming up' : 'finished']); };
  /* results: read once from the run's database, then the whole table is there */
  resRows = function (f) {
    const mx = 5980, ready = f >= .3, ph = (w, h = 9) => `<i style="display:block;width:${w}px;height:${h}px;background:#E6E6E3"></i>`;
    const head = ready ? `<div class="sl"><span class="f">From eplusout.sql: End Uses, both models</span></div>` : `<div class="sl">${LD(18)}<span>Reading run 1<span class="f">　eplusout.sql, 2 models, End Uses</span></span></div>`;
    return head + EU1.map((e, i) => ready
      ? `<div class="rowl u" style="min-height:38px"><b style="width:190px">${e[0]}</b><span style="width:420px;flex:none"><i class="bar p" style="display:block;width:${(e[1] / mx * 400).toFixed(1)}px;height:6px"></i><i class="bar" style="display:block;width:${(e[2] / mx * 400).toFixed(1)}px;height:6px;margin-top:2px"></i></span><span class="n" style="width:60px">${nf(e[1])}</span><span class="n" style="width:60px">${nf(e[2])}</span><span class="n" style="width:56px;font-weight:400">${e[1] === e[2] ? '0%' : '−' + Math.round((1 - e[2] / e[1]) * 100) + '%'}</span><span class="g1"></span></div>`
      : `<div class="rowl u" style="min-height:38px"><b style="width:190px">${ph([120, 96, 104, 112, 48, 56, 138, 150, 76][i % 9])}</b><span style="width:420px;flex:none">${ph(400, 14)}</span><span class="n" style="width:60px;display:flex;justify-content:flex-end">${ph(38)}</span><span class="n" style="width:60px;display:flex;justify-content:flex-end">${ph(38)}</span><span class="n" style="width:56px;display:flex;justify-content:flex-end">${ph(30)}</span><span class="g1"></span></div>`).join('');
  };
})();
/* write the results only when what can be known changes, so the loader keeps turning */
LIVEP.results = () => { if (ST.ch !== 'A' || ST.run.done) return; const r = $('#res1'), k = prodF('results') < .3 ? 0 : 1; if (r && r.dataset.k !== String(k)) { r.dataset.k = k; r.innerHTML = resRows(prodF('results')); } };
/* the runs headline is written by the same code on first paint and on every update */
{ const _r = renderSheet; renderSheet = function (k) { _r(k); if (ST.ch === 'A' && ST.tab === 'runs' && !ST.run.done) LIVEP.runs(); }; }

/* ---------- the rest of the demo, the same rule: work-shaped timing instead of an even beat ---------- */
/* reading title blocks: a plan or a schedule takes longer than a cover or a legend, so the count comes in runs and pauses */
const SHEETW = (typeof SHEETS !== 'undefined' ? SHEETS : []).map(s => { const t = String(s[1] || '') + ' ' + String(s[0] || ''); return /schedule|table/i.test(t) ? 1.9 : /plan|layout/i.test(t) ? 1.4 : /detail|section|elevation/i.test(t) ? 1.0 : /legend|cover|index|note/i.test(t) ? .45 : .8; });
const SHEETC = SHEETW.reduce((a, w) => (a.push((a.length ? a[a.length - 1] : 0) + w), a), []);
function sheetsAt(p) { p = Math.max(0, Math.min(1, p)); if (!SHEETC.length) return Math.floor(312 * p); const g = p * SHEETC[SHEETC.length - 1]; let i = 0; while (i < SHEETC.length && SHEETC[i] <= g) i++; return p >= 1 ? 312 : Math.min(311, i); }
paintMatrix = function () {
  const t = ST.run.done ? 99 : ST.run.t, read = ST.run.done ? 312 : ST.run.on ? sheetsAt((t - 1.6) / 6) : 0, mx = $('#mx'); if (!mx) return;
  for (let k = 0; k < 312; k++) { const c = mx.querySelector('#c' + k); const f = k < read ? TONE[0] : PALE[0]; if (c.getAttribute('fill') !== f && c.dataset.no !== 'E-110') c.setAttribute('fill', f); }
  const e = mx.querySelector('[data-no="E-110"]'), hot = ST.run.need && !ST.done.a1; e.setAttribute('fill', hot ? '#EE5019' : (read > 140 ? TONE[0] : PALE[0]));
  $('#mxneed').style.display = hot ? '' : 'none'; $('#mxleg').style.display = hot || !(ST.run.on) ? 'none' : '';
  const ring = $('#mxring'); if (ST.run.on && read > 0 && read < 312) { const c = mx.querySelector('#c' + read); ring.setAttribute('x', c.getAttribute('x') - 2.2); ring.setAttribute('y', c.getAttribute('y') - 2.2); } else ring.setAttribute('x', -20);
  const s = $('#mxsum'); if (s && ST.run.on) s.textContent = read >= 312 ? '312 title blocks read' : read + ' of 312 title blocks read';
};
{ const _rd = readerState; readerState = function () { const S = _rd(), t = ST.run.t; if (t >= 1.6 && t < 7.6) { const q = Math.floor(t / .45) * .45; S.k = Math.min(311, sheetsAt((q - 1.6) / 6)); } return S; }; }
/* rows that an agent goes through one by one: a longer row has more to check, so the cursor does not keep an even beat */
liveApply = function () {
  if (ST.ch !== 'A' || ST.tab === 'setup' || ST.tab === 'results' || ST.run.done) return; const f = prodF(ST.tab), U = $$('#sheet .u');
  const W = U.map(u => .5 + Math.min(3, (u.textContent || '').length / 40)), T = W.reduce((a, b) => a + b, 0); let c = 0, n = 0; while (n < U.length && c + W[n] <= f * T) { c += W[n]; n++; }
  U.forEach((u, i) => { u.classList.toggle('pend', i > n || (i === n && f <= 0)); u.classList.toggle('now', f > 0 && f < 1 && i === n); });
};
