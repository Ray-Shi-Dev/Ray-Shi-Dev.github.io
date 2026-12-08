/* Work that can be watched: the step that is running shows what it is making, in its own unit; an answer reruns what depends on it. */
const SQ = '<svg viewBox="0 0 14 14"><rect x="3" y="3" width="8" height="8" fill="#111"/></svg>';
function feedA(i, k) {
  const pick = (arr, n) => { const j = Math.min(arr.length - 1, Math.floor(k * arr.length)); return [0, 1, 2].map(d => arr[j - d]).filter(Boolean).map(n || (x => x)); };
  if (i === 0) return pick(SHEETS, s => [s[0] + '.pdf', 'fingerprinted']);
  if (i === 1) return pick(SHEETS, s => [s[0] + '　' + s[1], 'Rev A']);
  if (i === 3) return pick(SHEETS.filter((s, j) => j % 3 === 0), s => [s[0] + ' refers to ' + SHEETS[(SHEETS.indexOf(s) * 7 + 11) % 312][0], '']);
  if (i === 4) return pick(SHEETS.filter(s => /schedule/i.test(s[1])), s => [s[0] + '　' + s[1], 'read']);
  if (i === 5) return pick(['calc 1', 'calc 2', 'calc 4', 'calc 6', 'calc 9', 'spec 08 44', 'spec 23 64', 'spec 23 65', 'spec 23 73', 'spec 26 51'], x => [x, 'read']);
  if (i === 6) return pick(ICAT, c => [c[0], c[2] + ' of ' + c[1] + ' with a source']);
  if (i === 7) { const fl = Math.max(1, Math.round(k * 45)); return [['L' + fl + ' perimeter south', '5 surfaces, 2 windows'], ['L' + fl + ' perimeter west', '5 surfaces, 2 windows'], ['L' + fl + ' core', '5 surfaces']]; }
  if (i === 8) return pick(['0°', '90°', '180°', '270°'], x => ['baseline at ' + x, '40% glass, no fins']);
  if (i === 9) { const d = Math.max(1, Math.round(k * 365)); return [['proposed, day ' + d + ' of 365', '24 hours'], ['baseline 0°, day ' + d, '24 hours'], ['baseline 90°, day ' + Math.max(1, d - 1), '24 hours']]; }
  if (i === 10) return pick(['severe errors', 'warnings', 'unmet hours, proposed', 'unmet hours, baseline'], x => [x, 'checked']);
  if (i === 11) return pick(EU1, e => [e[0], nf(e[2]) + ' MWh']);
  if (i === 12) return pick(CSEC, c => ['Section ' + c[0] + '　' + c[1], c[2] + ' checked']);
  return [];
}
function runInfo() {
  if (ST.ch === 'A' && ST.run.on) { const t = ST.run.t, i = RUNT.findIndex(r => t < r[1]); if (i < 0) return null; const r = RUNT[i], k = r[1] > r[0] ? Math.max(0, Math.min(1, (t - r[0]) / (r[1] - r[0]))) : 1; return { i, k, feed: feedA(i, k), tab: VERBS[i][0], tk: prodF(VERBS[i][0]) }; }
  if (ST.rip) { const R = ST.rip, i = R.seq[R.j]; return { i, k: R.k, feed: (R.feed[i] || []).slice(0, Math.max(1, Math.ceil(R.k * 3))).reverse(), tab: VERBS[i][0], tk: R.k }; }
  return null;
}
const _stepsL = steps;
steps = function () { const S = _stepsL(); if (ST.ch === 'B' && ST.adopted) { const n = ST.rt === 2 ? '7' : '6'; S[9] = ['done', n + ' runs', '']; S[10] = ['done', n, '']; S[11] = ['done', saving(), '']; }
  if (ST.rip) { const R = ST.rip; R.seq.forEach((i, j) => { if (j === R.j) S[i] = ['run', R.cnt[i] || '', R.why && j === 0 ? R.why : '']; else if (j > R.j) S[i] = ['wait', '', '']; }); } return S; };
renderAgent = function () {
  const S = steps(), T = total(), done = S.filter(s => s[0] === 'done').length, running = S.some(s => s[0] === 'run'), info = runInfo();
  const state = ST.ch === 'A' && !ST.run.on && !ST.run.done ? '<i class="dot" style="background:none;border-color:#A8A8A6"></i>' + (ST.wz < 5 ? 'not connected' : 'ready') : running ? `<i class="sq14">${SQ}</i>working` + (T ? `, <b>${T} for you</b>` : '') : `<i class="dot"${T ? '' : ' style="background:none;border-color:#A8A8A6"'}></i>` + (T ? `waiting, <b>${T} for you</b>` : 'nothing needs you');
  const note = ST.ch === 'A' ? (ST.run.done ? 'first pass, 41 min' : ST.run.on ? 'first pass' : 'first pass, about 40 min') : ST.ch === 'B' ? (T ? '3 steps held' : 'ready for the workbook') : ST.ch === 'C' ? '2 days to submittal' : 'reply due 26 Jan';
  let h = `<div class="ph"><b>Agent</b><span class="state">${state}</span></div><div class="prog"><div class="pl"><span><b>${done}</b> of 19 steps</span><span>${note}</span></div><div class="bar"><i style="width:${done / 19 * 100}%"></i></div></div><div class="steps">`, last = '';
  S.forEach((s, i) => { const g = VERBS[i][0];
    if (g !== last) { last = g; const gw = S.filter((x, j) => VERBS[j][0] === g).every(x => x[0] === 'wait' || x[0] === 'held'); h += `<div class="g${gw ? ' w' : ''}${g === ST.tab ? ' cur' : ''}" data-tab="${g}">${ic(g)}<b>${NAME[g]}</b><span>${g === ST.tab ? 'you are here' : ''}</span></div>`; }
    const live = s[0] === 'run' && info && info.i === i;
    h += `<div class="s ${s[0]}" data-tab="${g}"><i>${s[0] === 'run' ? SQ : GLY[s[0]]}</i><p>${VERBS[i][1]}</p><span>${s[1]}</span></div>` + (live ? `<div class="pbar"><i style="width:${(info.k * 100).toFixed(1)}%"></i></div>` + info.feed.map((f, j) => `<div class="feed" style="opacity:${[1, .62, .34][j]}"><span>${f[0]}</span><span>${f[1] || ''}</span></div>`).join('') : '') + (s[2] ? `<div class="sub">${s[2]}</div>` : ''); });
  $('#agent').innerHTML = h + '</div>';
};
const _renderTabs = renderTabs;
renderTabs = function () { _renderTabs(); const info = runInfo(); if (!info) return; const t = $(`#tabs .tab[data-tab="${info.tab}"]`); if (t) t.insertAdjacentHTML('beforeend', `<u class="tpb"><u style="width:${(info.tk * 100).toFixed(1)}%"></u></u>`); };
let lastSheet = 0;
runLoop = function (now) {
  if (!ST.run.on) return; if (!rafT) rafT = now; ST.run.t += (now - rafT) / 1000 * DEMO.speed; rafT = now;
  if (ST.run.t >= TNEED) ST.run.need = true;
  if (ST.run.t >= TEND) { ST.run.on = false; ST.run.done = true; rafT = 0; logAdd('First pass finished: run 1, saving 10.8%', 'agent'); renderAll(true); return; }
  if (ST.ch === 'A') { if (ST.tab === 'setup' || ST.tab === 'drawings') paintMatrix();
    if (now - lastUI > 110) { lastUI = now; renderAgent(); renderTabs(); renderFoot(); if (ST.tab === 'setup') { const h2 = $('#sheet h2'); if (h2) h2.textContent = ST.run.need && !ST.done.a1 ? 'Reading the folder. One thing needs you.' : 'Reading the folder. Nothing needs you yet.'; renderSide(); } }
    if (ST.tab !== 'setup' && now - lastSheet > 260 && !$('#modal.on')) { lastSheet = now; if (ST.tab === 'drawings') { const h2 = $('#sheet h2'), rd = Math.floor(312 * Math.max(0, Math.min(1, (ST.run.t - 1.6) / 6))); if (h2 && ST.run.t > 0 && rd < 312) h2.textContent = `Reading the drawings. ${rd} of 312 title blocks so far.`; else renderSheet(true); liveApply(); } else renderSheet(true); renderSide(); } }
  requestAnimationFrame(runLoop);
};
/* an answer that changes an input reruns everything downstream, one step after the other, and only then do the numbers change */
function ripple(o) {
  ST.rip = { seq: o.seq, j: 0, k: 0, why: o.why, feed: o.feed || {}, cnt: o.cnt || {} }; ST.rerun = 0; ST.queued = ''; renderAll(true); let t0 = 0;
  const per = o.per || 760, tick = now => { if (!ST.rip) return; if (!t0) t0 = now; const R = ST.rip, e = (now - t0) * DEMO.speed; R.j = Math.min(R.seq.length, Math.floor(e / per)); R.k = (e % per) / per;
    if (R.j >= R.seq.length) { ST.rip = null; o.done(); return; } renderAgent(); renderTabs(); const st = $('#ripstrip'); if (st) st.innerHTML = ripText(); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
function ripText() { const info = runInfo(); if (!info) return ''; const f = info.feed[0] || ['', '']; return `<b>${ST.rip.why}.</b>　${VERBS[info.i][1]}: ${f[0]}${f[1] ? ', ' + f[1] : ''}<i class="rb"><i style="width:${((ST.rip.j + ST.rip.k) / ST.rip.seq.length * 100).toFixed(1)}%"></i></i>`; }
const _renderSheetL = renderSheet;
renderSheet = function (keep) { _renderSheetL(keep); if (ST.rip) { const h2 = $('#sheet h2'); if (h2) h2.insertAdjacentHTML('afterend', `<div class="strip" id="ripstrip">${ripText()}</div>`); } };
const RIPFEED = { 6: [['Supply fan pressure, AHU-T1 to T4', '1,400 Pa'], ['Return fan pressure, tower', '400 Pa'], ['Fan efficiency, tower units', '62%']], 7: [['AHU-T1 and T2 rebuilt', '2 systems'], ['AHU-T3 and T4 rebuilt', '2 systems'], ['1,944 objects kept as they were', '']], 8: [['baseline at 0° and 90°', 'fan power by rule'], ['baseline at 180° and 270°', 'fan power by rule']],
  9: [['proposed, 8,760 hours', 'run 6'], ['baseline, four orientations', 'run 6'], ['both finished cleanly', '']], 10: [['0 severe errors', ''], ['unmet hours inside the limits', '']], 11: [['fans, pumps and cooling recalculated', ''], ['saving on cost', 'new number']], 12: [['fan power, AHU-T1', 'checked again'], ['242 others unchanged', '']] };
rerun = function () {
  ripple({ seq: [6, 7, 8, 9, 10, 11, 12], why: 'Rerunning from the revised model', feed: RIPFEED, cnt: { 9: 'run 6' }, done: () => { ST.rt = 2; logAdd('Run 6 finished after the import: saving 18.7%', 'agent'); renderAll(true); toast('Run 6 finished. Saving 18.9% → 18.7%. Every tab now shows run 6.'); } });
};
const ADFEED = { 6: [['Office lighting', '6.9 → 5.9 W/m²']], 7: [['180 office zones updated', 'lights'], ['everything else kept', '']], 8: [['baseline unchanged by rule', 'allowance, not the design']], 9: [['proposed, 8,760 hours', 'new run'], ['baseline, four orientations', 'new run']], 10: [['0 severe errors', ''], ['unmet hours inside the limits', '']], 11: [['lighting and cooling recalculated', ''], ['saving on cost', 'new number']], 12: [['lighting power, offices', 'checked again'], ['242 others unchanged', '']] };
const _settle = settle;
settle = function (it, k) {
  if (it.id === 'r1' && k === 0) { ST.done[it.id] = 'Option C adopted with A.'; logAdd('Option C adopted with A: office lighting 6.9 → 5.9 W/m²'); ST.sel[ST.tab] = null; closeModal();
    return ripple({ seq: [6, 7, 8, 9, 10, 11, 12], why: 'Rerunning with option C adopted', feed: ADFEED, cnt: { 9: ST.rt === 2 ? 'run 7' : 'run 6' }, done: () => { ST.adopted = true; logAdd(`Run ${ST.rt === 2 ? 7 : 6} finished: A with C, saving ${saving()}`, 'agent'); renderAll(true); toast(`Run ${ST.rt === 2 ? 7 : 6} finished. Saving ${saving()}: the target is met.`); } }); }
  return _settle(it, k);
};
const _tabCount = tabCount;
tabCount = function (k) { if (ST.ch === 'B' && ST.adopted) { if (k === 'runs') return ST.rt === 2 ? '7' : '6'; if (k === 'results') return saving(); } return _tabCount(k); };
const _pageL = page;
page = function () { const P = _pageL(); if (ST.ch === 'B' && ST.adopted && ST.tab === 'results' && ST.view.results === 'opts') P.head = 'A with C is adopted. The target is met.';
  if (ST.ch === 'B' && ST.adopted && (ST.tab === 'results' || ST.tab === 'runs') && ST.rt !== 2) { P.head = ST.tab === 'runs' ? 'Six runs so far. Run 6 has option C adopted: 20.3%.' : 'A with C is adopted. Run 6 gives 20.3%: the target is met.'; P.html = strip(`<b>Run 6 finished: A with C, ${saving()}.</b> Office lighting is now 5.9 W/m². The tables below are being redrawn from run 6.`) + P.html; } return P; };
