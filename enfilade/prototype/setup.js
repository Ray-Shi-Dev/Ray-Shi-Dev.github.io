/* First day: choose the folder, scan, confirm what each part is for, key files, targets, then let enfilade read.
   Every guess shows what it is based on; the engineer confirms or corrects. */
'use strict';
const USES = ['Drawings', 'Calculations', 'Specifications', 'Correspondence', 'LEED forms', 'Weather file'];
const FOLDERS = [['01 Drawings', 0, 'file names carry sheet numbers: A-101, M-203, E-110…', 'PDF 336　DWG 164', 500, 1, ''], ['02 Calculations', 1, 'names contain “calc”, “load”, “hydraulic”', 'PDF 4　XLSX 6', 10, 1, 'two of the ten look like cost estimates; enfilade will skip those unless you say otherwise'],
  ['03 Specifications', 2, 'PDF names start with section numbers: 08 44, 23 64…', 'PDF 12', 12, 1, ''], ['04 Correspondence', 3, 'e-mail exports, .msg and .eml', '31 files', 31, 0, 'left unread: e-mails can hold things you may not want read. Tick it to include them'],
  ['05 LEED', 4, 'holds a Calculator workbook and credit forms', 'XLSM 2　PDF 1', 3, 1, ''], ['06 Weather', 5, 'one .epw file', 'EPW 1', 1, 1, '']];
const W = ST.wzd; W.use = FOLDERS.map(f => f[1]); W.on = FOLDERS.map(f => f[5]); W.calc = 0; W.model = false; W.t = ['', '', '']; W.scan = 0;
const WZ = ['Choose folder', 'Scan', 'Confirm uses', 'Key files', 'Targets', 'Start'];
const wzs = () => `<div class="wzs">${WZ.map((n, i) => `<span class="${i < ST.wz ? 'dn2' : i === ST.wz ? 'on' : ''}" data-act="wzGo" data-i="${i}"><i>${i < ST.wz ? '✓' : i + 1}</i>${n}</span>`).join('')}</div>`;
const tyc = s => s.split('　').map(x => { const [a, b] = x.split(' '); return /^[A-Z]+$/.test(a) ? `<span><i class="ty">${a}</i>${b}</span>` : `<span>${x}</span>`; }).join('　');
const RUNT = [[0, 1.6, 557, 'files'], [1.6, 7.6, 312, 'sheets'], [7.6, 7.6, 0, ''], [7.6, 10.6, 1362, ''], [10.6, 11.8, 171, ''], [11.8, 12.8, 43, ''], [12.8, 13.8, 183, ''], [13.8, 15.3, 1947, ''], [15.3, 16.1, 4, ''], [16.1, 17.9, 1, ''], [17.9, 18.7, 1, ''], [18.7, 19.5, 0, ''], [19.5, 20.5, 243, ''], [20.5, 21.1, 0, '']];
const TEND = 21.1, TNEED = 9.4;
function extraA() { const t = ST.run.done ? 99 : ST.run.on ? ST.run.t : -1; return (t >= 13.8 ? 31 : 0) + (t >= 20.5 ? 9 : 0); }
function stepsA() {
  const t = ST.run.done ? 99 : ST.run.t, on = ST.run.on || ST.run.done, S = [], cl = v => Math.max(0, Math.min(1, v));
  RUNT.forEach(([a, b, n], i) => {
    if (!on || t < a) return S.push(['wait', '', '']);
    const k = b > a ? cl((t - a) / (b - a)) : 1, fin = t >= b; let cnt = '', sub = '', kind = fin ? 'done' : 'run';
    if (i === 0) cnt = fin ? '557' : Math.round(557 * k) + ' / 557';
    if (i === 1) { cnt = fin ? '312' : Math.floor(312 * k) + ' / 312'; if (!fin) { const s = SHEETS[Math.min(311, Math.floor(312 * k))]; sub = `${s[0]}　${s[1]}`; } }
    if (i === 2) cnt = 'first issue';
    if (i === 3) { cnt = fin ? '1,362' : Math.round(1362 * k).toLocaleString('en-US') + ' / 1,362'; if (t >= TNEED && !ST.done.a1) { sub = '<em>1 needs you</em>　two files say they are E-110'; if (fin) kind = 'need'; } }
    if (i === 4) cnt = fin ? '171' : String(Math.round(171 * k)); if (i === 5) cnt = fin ? '43' : String(Math.round(43 * k));
    if (i === 6) { cnt = fin ? '183 / 214' : Math.round(183 * k) + ' / 214'; if (fin) { kind = 'need'; sub = '<em>31 need you</em>　to confirm, or with no source'; } }
    if (i === 7) cnt = fin ? '14,062' : Math.round(14062 * k).toLocaleString('en-US'); if (i === 8) cnt = fin ? '4 rotations' : ''; if (i === 9) cnt = fin ? '1 run' : 'run 1'; if (i === 10) cnt = fin ? '1' : ''; if (i === 11) cnt = fin ? '10.8%' : '';
    if (i === 12) { cnt = '243'; if (fin) { kind = 'need'; sub = '<em>9 need you</em>　your judgement'; } }
    S.push([kind, cnt, sub]);
  });
  const end = ST.run.done; S.push([end ? 'held' : 'wait', '', '']); S.push([end ? 'held' : 'wait', '', '']); S.push([end ? 'held' : 'wait', '', end ? 'held until the open items are settled' : '']); S.push(['wait', '', '']); S.push(on ? ['done', String(Math.min(38, Math.round(t * 1.9))), ''] : ['wait', '', '']);
  return S;
}
function tabCountA(k) { const t = ST.run.done ? 99 : ST.run.on ? ST.run.t : -1; const at = { drawings: [1.6, t >= 7.6 ? '312' : String(Math.floor(312 * Math.max(0, Math.min(1, (t - 1.6) / 6))))], inputs: [10.6, '214'], models: [13.8, '2'], runs: [16.1, '1'], results: [19.5, '10.8%'], compliance: [19.5, '243'], log: [0, String(Math.min(38, Math.round(t * 1.9)))] }[k]; return at && t >= at[0] ? at[1] : ''; }
function setupPage() {
  const z = ST.wz, cap = 'Setup';
  if (z === 0) return { cap, head: 'Step 1 of 6: point enfilade at the project folder. It only reads your files.', html: wzs() + `<div class="wzb"><p class="lead">Nothing is connected yet. Choose the folder where this project's files already live. enfilade reads them where they are. enfilade does not copy, move or change them.</p><div class="wzf"><span class="btn p" data-act="chooseFolder" style="padding:0 18px">Choose folder</span><span class="note">or drag the folder onto this window</span></div>
    <div class="sec" style="margin-top:34px;max-width:640px"><header><b>What happens after you choose</b><span>about two minutes of your time</span></header>${[['enfilade lists what is in the folder', 'names, sizes and dates only; no file is opened'], ['You confirm what each part is for', 'enfilade guesses and shows why; you correct it'], ['enfilade finds the key files', 'the Calculator workbook, the weather file, a model if you already have one'], ['You give it what no file holds', 'the deadline, the target, the budget']].map((r, i) => `<div class="rw${i ? '' : ' f'}" style="grid-template-columns:26px 250px 1fr;height:38px"><span class="m">${i + 1}</span><b>${r[0]}</b><span class="m">${r[1]}</span></div>`).join('')}</div></div>` };
  if (z === 1) { const k = W.scan, tot = FOLDERS.slice(0, k).reduce((a, f) => a + f[4], 0), fin = k >= 6;
    return { cap, head: fin ? '557 files in 6 folders. None of them has been opened.' : 'Looking through the folder…', html: wzs() + `<div class="wzb"><div class="path" style="max-width:640px">${FOLD}<span style="color:#6B6B6B">D:</span><span class="ch">›</span><span style="color:#6B6B6B">Projects</span><span class="ch">›</span><b>2614-CYNG</b><span class="sp"></span><span class="lock">read only</span></div>
    <div class="scan" style="max-width:640px">${FOLDERS.map((f, i) => i < k ? `<div class="sr">${FOLD}<b>${f[0]}</b><span>${tyc(f[3])}</span><span>${f[4]} files</span></div>` : i === k ? `<div class="sr">${FOLD}<b style="color:#A3A3A3">${f[0]}</b><span>listing…</span><span></span></div>` : '').join('')}<div class="sr tot"><span></span><span>${fin ? 'Finished in 4 seconds' : 'So far'}</span><span style="color:#111">names, sizes and dates only; 0 files opened</span><span style="color:#111">${tot} files</span></div></div>
    <div class="wzf"><span class="btn p${fin ? '' : ' dis'}" data-act="wzNext">Continue</span><span class="btn" data-act="chooseFolder">Choose another folder</span></div></div>` }; }
  if (z === 2) return { cap, head: 'enfilade guessed the use of all 6 folders. Correct anything that is wrong.', html: wzs() + `<div class="wzb"><table class="wt"><tr><th>Read</th><th>Folder</th><th>Used as</th><th>Why enfilade thinks so</th><th>Holds</th></tr>${FOLDERS.map((f, i) => `<tr class="${W.on[i] ? '' : 'off'}"><td><input type="checkbox" data-wz="on" data-i="${i}" ${W.on[i] ? 'checked' : ''}></td><td>${f[6] ? '<i class="od"></i>' : ''}<b>${f[0]}</b></td><td><select data-wz="use" data-i="${i}">${USES.map((u, j) => `<option ${j === W.use[i] ? 'selected' : ''}>${u}</option>`).join('')}</select></td><td><span class="why">${f[2]}${f[6] ? '<br><span style="color:#111">' + f[6] + '</span>' : ''}</span></td><td class="m">${tyc(f[3])}</td></tr>`).join('')}</table>
    <div class="wzf"><span class="btn p" data-act="wzNext">These are right</span><span class="note"><i class="od"></i>two it is not sure about. Nothing is read until you start it.</span></div></div>` };
  if (z === 3) { const cands = [['Calculator v4.xlsm', '21 Oct, 1.9 MB', 'newer; the project name is already filled in'], ['Calculator v4 - copy.xlsm', '2 Oct, 1.8 MB', 'older; empty']];
    return { cap, head: 'enfilade found the key files. One needs your choice.', html: wzs() + `<div class="wzb"><table class="wt"><tr><th>enfilade needs</th><th>Found</th><th>Why this one</th><th></th></tr>
    <tr><td><i class="od"></i><b>Calculator workbook</b><br><span class="why">two candidates in 05 LEED</span></td><td>${cands.map((c, i) => `<label style="display:flex;gap:8px;align-items:center;height:26px;cursor:pointer"><input type="radio" name="calc" data-wz="calc" data-i="${i}" ${W.calc === i ? 'checked' : ''}><b style="font-weight:${W.calc === i ? 600 : 400}">${c[0]}</b><span class="m">${c[1]}</span></label>`).join('')}</td><td><span class="why">${cands[W.calc][2]}</span></td><td><span class="tag${W.calc === 0 ? '' : ' you'}">${W.calc === 0 ? 'picked by enfilade' : 'your pick'}</span></td></tr>
    <tr><td><b>Weather file</b></td><td><b>TWN_Taipei.epw</b>　<span class="m">in 06 Weather</span></td><td><span class="why">the only weather file in the folder</span></td><td><span class="tag">found</span></td></tr>
    <tr><td><b>A model you already have</b><br><span class="why">optional: pick up from the middle</span></td><td>${W.model ? '<b>CYNG_SD_massing.idf</b>　<span class="m">12 Sep, schematic design</span>' : '<span class="m">none in the folder</span>'}</td><td><span class="why">${W.model ? '233 zones, no systems. enfilade reuses the geometry and builds the systems from the drawings.' : 'drop an .idf, .osm or gbXML file, from IES VE, OpenStudio or EnergyPlus'}</span></td><td>${W.model ? '<span class="tag you">added by you</span>' : '<span class="btn s" data-act="browseModel">Browse</span>'}</td></tr>
    <tr><td><b>Your price book</b><br><span class="why">optional: for comparing options</span></td><td><b>3 past projects</b>　<span class="m">kept in enfilade</span></td><td><span class="why">unit prices you entered before</span></td><td><span class="tag">found</span></td></tr>
    <tr class="off"><td><b>LEED Online form</b></td><td>not connected</td><td><span class="why">planned: drop the form you download from LEED Online</span></td><td><span class="tag">planned</span></td></tr></table>
    <div class="wzf"><span class="btn p" data-act="wzNext">Continue</span></div></div>` }; }
  if (z === 4) { const inp = (i, ph) => `<input type="text" data-wz="t" data-i="${i}" placeholder="${ph}" value="${W.t[i]}">`;
    return { cap, head: 'Three things no file holds. The rest enfilade read.', html: wzs() + `<div class="wzb"><table class="wt" style="max-width:780px"><tr><th>What</th><th>Value</th><th>Where it came from</th></tr>
    <tr><td><b>Rating system</b></td><td>LEED v4, Core and Shell</td><td><span class="tag">read</span>　<span class="why">Calculator workbook, General tab</span></td></tr>
    <tr><td><b>Tenant office lighting</b></td><td>the owner installs it and the lease requires it, so it counts as drawn</td><td><span class="tag">read</span>　<span class="why">file name “Tenant lease requirements”; confirmed when it is read</span></td></tr>
    <tr><td><b>Location and climate</b></td><td>Taipei, climate zone 2</td><td><span class="tag">read</span>　<span class="why">header of the weather file</span></td></tr>
    <tr><td><b>Gross floor area</b></td><td>84,600 m²</td><td><span class="tag">read</span>　<span class="why">file name “A-001 Area schedule”; confirmed when the sheet is read</span></td></tr>
    <tr><td><b>Submittal deadline</b></td><td>${inp(0, 'for example 18 Dec 2026')}</td><td><span class="tag you">from you</span></td></tr>
    <tr><td><b>Saving target</b></td><td>${inp(1, 'for example 20%')}</td><td><span class="tag you">from you</span></td></tr>
    <tr><td><b>Budget for measures</b></td><td>${inp(2, 'for example NT$ 25 M')}</td><td><span class="tag you">from you</span></td></tr></table>
    <div class="wzf"><span class="btn p" data-act="wzNext">Continue</span><span class="btn" data-act="wzExample">Use the example values</span><span class="note">All three can be changed later. They are logged as yours.</span></div></div>` }; }
  const t = ST.run.t, on = ST.run.on, dn = ST.run.done, read = dn ? 312 : on ? Math.floor(312 * Math.max(0, Math.min(1, (t - 1.6) / 6))) : 0;
  const head = dn ? 'First pass done in 41 minutes. First number: 10.8%.' : on ? (ST.run.need && !ST.done.a1 ? 'Reading the folder. One thing needs you.' : 'Reading the folder. Nothing needs you yet.') : 'Ready: 557 files, 6 folders, 3 targets. Press Start reading; enfilade will only read.';
  const rows = FOLDERS.map((f, i) => `<div class="rw${i ? '' : ' f'}${W.on[i] ? '' : ' dim'}" style="grid-template-columns:26px 142px 1fr auto 18px">${FOLD}<b>${f[0]}</b><span class="m">${W.on[i] ? ['read and compared', 'inputs not drawn', 'equipment, glass', 'read, by your choice', 'workbook to fill in', 'for both models'][W.use[i]] : 'not opened'}</span><span class="r">${tyc(f[3])}</span><span class="ok">${(on || dn) && W.on[i] && t > 1.6 * (i + 1) / 6 ? GLY.done : ''}</span></div>`).join('');
  const srcs = [['Project folder', 'D:\\Projects\\2614-CYNG', 1], ['Calculator workbook', W.calc ? 'Calculator v4 - copy.xlsm' : 'Calculator v4.xlsm', 1], ['Weather file', 'TWN_Taipei.epw', 1], ['Deadline and targets', `${W.t[0] || '18 Dec'} · ≥ ${W.t[1] || '20%'} · ≤ ${W.t[2] || 'NT$ 25 M'}`, 1], [W.model ? 'Starting model' : 'Your price book', W.model ? 'CYNG_SD_massing.idf' : '3 past projects', 1], ['LEED Online form', 'drop the form file', 0]];
  return { cap, head, html: wzs() + `<div class="two"><div class="sec"><header><b><i>1</i>The folder</b><span>6 folders, 557 files${t > 1.6 || dn ? ', all fingerprinted' : ''}</span></header><div class="path">${FOLD}<span style="color:#6B6B6B">D:</span><span class="ch">›</span><span style="color:#6B6B6B">Projects</span><span class="ch">›</span><b>2614-CYNG</b><span class="sp"></span><span class="lock">read only</span></div><div class="hd" style="grid-template-columns:26px 142px 1fr auto 18px;column-gap:8px"><i></i><span>Name</span><span>Used for</span><span class="r">Contains</span><i></i></div>${rows}</div>
    <div class="sec"><header><b><i>2</i>What enfilade works from</b><span>5 of 6 ready</span></header><div class="path dash">Found in the folder, or set by you.<span class="sp"></span><b data-act="wzGo" data-i="2" style="cursor:pointer">Change</b></div><div class="hd" style="grid-template-columns:150px 1fr auto;column-gap:8px"><span>Source</span><span>Using</span><i></i></div>${srcs.map((s, i) => `<div class="rw${i ? '' : ' f'}${s[2] ? '' : ' dim2'}" style="grid-template-columns:150px 1fr auto;padding-right:2px"><b>${s[0]}</b><span class="m">${s[1]}</span><span class="r">${s[2] ? '<span class="ok">' + GLY.done + '</span>' : 'planned'}</span></div>`).join('')}</div></div>
    <div class="sec"><header><b><i>3</i>The drawing set, sheet by sheet</b><span id="mxsum">${dn || read >= 312 ? '312 title blocks read' : on ? read + ' of 312 title blocks read' : 'from file names and dates; nothing has been opened yet'}</span></header>${FR['a.matrix'].sheet}</div>
    <div class="sec" style="margin-top:8px"><header><b><i>4</i>Who holds the work, from here to the package you upload</b><span>hollow marks are yours</span></header>${FR['a.lanes'].sheet}</div>` };
}
function paintMatrix() {
  const t = ST.run.done ? 99 : ST.run.t, read = ST.run.done ? 312 : ST.run.on ? Math.floor(312 * Math.max(0, Math.min(1, (t - 1.6) / 6))) : 0, mx = $('#mx'); if (!mx) return;
  for (let k = 0; k < 312; k++) { const c = mx.querySelector('#c' + k); const f = k < read ? TONE[0] : PALE[0]; if (c.getAttribute('fill') !== f && c.dataset.no !== 'E-110') c.setAttribute('fill', f); }
  const e = mx.querySelector('[data-no="E-110"]'), hot = ST.run.need && !ST.done.a1; e.setAttribute('fill', hot ? '#EE5019' : (read > 140 ? TONE[0] : PALE[0]));
  $('#mxneed').style.display = hot ? '' : 'none'; $('#mxleg').style.display = hot || !(ST.run.on) ? 'none' : '';
  const ring = $('#mxring'); if (ST.run.on && read > 0 && read < 312) { const c = mx.querySelector('#c' + read); ring.setAttribute('x', c.getAttribute('x') - 2.2); ring.setAttribute('y', c.getAttribute('y') - 2.2); } else ring.setAttribute('x', -20);
  const s = $('#mxsum'); if (s && ST.run.on) s.textContent = read >= 312 ? '312 title blocks read' : read + ' of 312 title blocks read';
}
function setupAfter() {
  if (ST.wz === 1 && W.scan < 6 && !W.timer) W.timer = setInterval(() => { W.scan++; if (W.scan >= 6) { clearInterval(W.timer); W.timer = 0; } if (ST.ch === 'A' && ST.tab === 'setup' && ST.wz === 1) renderSheet(true); }, 600);
  if (ST.wz === 5) paintMatrix();
}
function setupSide() {
  const pm = (ok, a, b, f) => `<div class="pm${f ? ' f' : ''}">${ok ? POK : PNO}<div><b>${a}</b><span>${b}</span></div></div>`;
  return `<div class="pt">Before enfilade starts</div><div class="card"><h6>What enfilade may touch</h6>${pm(1, 'Read the project folder', ST.wz ? 'D:\\Projects\\2614-CYNG, opened read only' : 'the one you choose, opened read only', 1)}${pm(1, 'Write to its own folder', '2614-CYNG.enfilade, next to yours')}${pm(0, 'Change or move your files', 'never')}${pm(0, 'Send anything out', 'no upload, no account, works offline')}${pm(0, 'Speak for you', 'questions and replies are drafts; you send them')}</div>
  <div class="card"><h6>What you can always do</h6>${pm(1, 'Open the source', 'every value opens the sheet and the spot it was read from', 1)}${pm(1, 'Repeat it', 'the same files give the same result')}${pm(1, 'Take a step over', 'export it, work in your own software, bring it back')}</div>
  <div class="acts">${ST.wz === 5 ? '<span id="start" class="btn p" data-act="runStart">Start reading</span><span class="btn" data-act="wzGo" data-i="0">Change the setup</span>' : ST.wz === 0 ? '<span class="btn p" data-act="chooseFolder">Choose folder</span>' : `<span class="btn dis">Start reading</span><span class="lab" style="text-align:center">finish the ${5 - ST.wz} ${5 - ST.wz === 1 ? 'step' : 'steps'} on the left first</span>`}</div>`;
}
function runSide() {
  const t = ST.run.t, o = open('setup'); let h = '';
  if (o.length) h += needCard(o[0]);
  else if (!ST.run.done) h += '<div class="card em"><p>Nothing yet.</p><span>When a step needs your judgement enfilade stops here and waits. Everything else keeps going.</span></div>';
  if (ST.run.done) h += `<div class="card"><h6>First pass<span>41 min</span></h6><p class="q" style="font-size:14px">Day one ends with a first number and a list.</p>${kvr('Saving, run 1', '10.8%')}${kvr('Waiting for you', (extraA() + o.length) + ' items')}${kvr('In Inputs', '31')}${kvr('In Compliance', '9')}<p class="t2" style="margin-top:10px">Six weeks, two more drawing issues and four runs later, most of them are settled.</p><div class="bt"><span class="btn p s" data-ch="B">Go to 4 Dec</span></div></div>`;
  else if (t >= 1.6 && t < 7.6) { const s = SHEETS[Math.min(311, Math.floor(312 * (t - 1.6) / 6))]; h += `<div class="card"><h6>Reading now<span>${s[0]}.pdf</span></h6><div class="capn">Title block, bottom right of the sheet</div>${TB[s[0]]}<div class="capn" style="margin-top:10px">Read from it</div>${kvr('Sheet', s[0])}${kvr('Title', s[1])}${kvr('Agrees with the file name', 'yes')}</div>`; }
  else { const i = RUNT.findIndex(r => t < r[1]); h += `<div class="card"><h6>Working on<span>step ${Math.max(1, i + 1)} of 19</span></h6><p class="t2">${VERBS[Math.max(0, i)][1]}. Each step leaves its result in the tab named above it.</p></div>`; }
  if (ST.run.on) h += `<div class="card"><h6>This is a demo</h6><p class="t2">The first pass is played in 20 seconds. In use it takes about 40 minutes.</p><div class="bt"><span class="btn s" data-act="runSkip">Skip to the end</span></div></div>`;
  return h;
}
let rafT = 0, lastUI = 0;
function runLoop(now) {
  if (!ST.run.on) return; if (!rafT) rafT = now; ST.run.t += (now - rafT) / 1000; rafT = now;
  if (ST.run.t >= TNEED) ST.run.need = true;
  if (ST.run.t >= TEND) { ST.run.on = false; ST.run.done = true; rafT = 0; logAdd('First pass finished: run 1, saving 10.8%', 'agent'); renderAll(true); return; }
  if (ST.ch === 'A') { if (ST.tab === 'setup') paintMatrix(); if (now - lastUI > 110) { lastUI = now; renderAgent(); renderTabs(); renderFoot(); if (ST.tab === 'setup') { const h2 = $('#sheet h2'); if (h2) h2.textContent = ST.run.need && !ST.done.a1 ? 'Reading the folder. One thing needs you.' : 'Reading the folder. Nothing needs you yet.'; renderSide(); } } }
  requestAnimationFrame(runLoop);
}
const SA = {
  wzGo: d => { if (ST.run.on) return toast('enfilade is reading. Change the setup when the first pass has finished.'); if (+d.i <= Math.max(ST.wz, W.max || 0)) { W.max = Math.max(W.max || 0, ST.wz); ST.wz = +d.i; if (ST.wz < 5) { ST.run = { on: false, t: 0, done: false, need: false }; } renderAll(); } else toast('Finish the step before it first.'); },
  wzNext: () => { if (ST.wz === 1 && W.scan < 6) return; if (ST.wz === 4 && W.t.some(v => !v)) { W.t = W.t.map((v, i) => v || ['18 Dec 2026', '20%', 'NT$ 25 M'][i]); toast('Empty fields were filled with the example values. You can change them later.'); } ST.wz++; renderAll(); },
  wzExample: () => { W.t = ['18 Dec 2026', '20%', 'NT$ 25 M']; renderSheet(true); },
  chooseFolder: () => { const P = [['2598-NHKJ', '14 Aug'], ['2603-XYQB', '2 Sep'], ['2609-ZSBL', '30 Sep'], ['2611-BQTC', '9 Oct'], ['2614-CYNG', '25 Oct'], ['2617-LKYQ', '21 Oct']];
    modal(dlgHead('Select the project folder') + `<div class="bd fdlg"><div class="pathb">D:\\Projects</div><div class="tree">${P.map(p => `<div class="tr" data-act="pickFolder" data-n="${p[0]}">${FOLD}<b style="font-weight:500">${p[0]}</b><span>changed ${p[1]}</span></div>`).join('')}</div>${dnote('這裡代替電腦自己的資料夾視窗。示範的專案是 2614-CYNG。', 'This stands in for your computer’s own folder window. The demo project is 2614-CYNG.')}</div><footer><span class="btn" data-act="close">Cancel</span><span class="btn p dis" id="selFolder" data-act="folderOK">Select folder</span></footer>`, 'n'); },
  pickFolder: (d, el) => { $$('.fdlg .tr').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); W.pick = d.n; $('#selFolder').classList.remove('dis'); if (d.n !== '2614-CYNG') toast(L('○ 實際使用時任何資料夾都可以；示範只有 2614-CYNG 的資料。', '○ Any folder would do in use; the demo only carries data for 2614-CYNG.')); },
  folderOK: () => { if (!W.pick) return; W.pick = '2614-CYNG'; closeModal(); W.scan = 0; ST.wz = 1; renderAll(); },
  browseModel: () => modal(dlgHead('Add a model you already have') + `<div class="bd"><div class="fcard pick" data-act="pickModel"><i class="ty">IDF</i><div><b>CYNG_SD_massing.idf</b><br><span>D:\\Projects\\2614-CYNG\\_old　·　12 Sep, from schematic design</span></div><span class="btn s p">Add</span></div><p class="lab" style="margin-top:12px">Works the same for a model made in IES VE (gbXML) or OpenStudio (.osm), and for work that is half done: enfilade reads what is there and carries on from that point.</p></div><footer><span class="btn" data-act="close">Cancel</span></footer>`, 'n'),
  pickModel: () => { W.model = true; closeModal(); renderSheet(true); toast('Added. enfilade will reuse the geometry and build the systems from the drawings.'); },
  runStart: () => { ST.run = { on: true, t: 0, done: false, need: false }; rafT = 0; renderAll(true); requestAnimationFrame(runLoop); },
  runSkip: () => { ST.run.on = false; ST.run.done = true; ST.run.need = true; rafT = 0; renderAll(true); },
};
document.addEventListener('change', e => { const d = e.target.dataset; if (!d.wz) return; if (d.wz === 'on') W.on[+d.i] = e.target.checked ? 1 : 0; if (d.wz === 'use') W.use[+d.i] = e.target.selectedIndex; if (d.wz === 'calc') W.calc = +d.i; if (d.wz !== 't') renderSheet(true); });
document.addEventListener('input', e => { const d = e.target.dataset; if (d.wz === 't') W.t[+d.i] = e.target.value; });
