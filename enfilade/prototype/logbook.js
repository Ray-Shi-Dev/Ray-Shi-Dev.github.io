/* The project log as one set of entries: the chart and the list are drawn from the same rows,
   so a mark and its row are the same thing. Find entries by kind or by word; compare two runs from what lies between them. */
const LGK = { R: ['Run', 'Runs'], D: ['Drawing update', 'Drawing updates'], C: ['Decision', 'Decisions'], V: ['Agreed version', 'Agreed versions'] };
const LGE0 = [
  ['25 Oct', '09:26', 'D', 'agent', 'Issue 1 read: 312 sheets, all at Rev A', 'drawings'],
  ['25 Oct', '09:50', 'R', 'agent', 'Run 1 finished, saving 10.8%', 'runs', 10.8, 'First pair of models, from issue 1'],
  ['27 Oct', '10:14', 'C', 'you', 'E-110: the file in the issue folder counts; the other is kept, marked superseded', 'drawings', 0, '', 'E-110 A'],
  ['27 Oct', '10:15', 'D', 'agent', 'E-110 reread from the file that counts', 'drawings', 0, '', 'E-110 A'],
  ['28 Oct', '11:02', 'C', 'you', 'Wall insulation, tower: confirmed as read from the wall types', 'inputs'],
  ['29 Oct', '09:40', 'C', 'you', 'Chilled water supply temperature: confirmed as scheduled', 'inputs', 0, '', 'M-401 A'],
  ['29 Oct', '16:05', 'V', 'you', 'Inputs agreed as version 1', 'inputs'],
  ['1 Nov', '10:20', 'D', 'agent', 'calc 3 revised by the design team; reread', 'inputs', 0, '', 'calc 3'],
  ['1 Nov', '14:30', 'C', 'you', 'Lift motor power: confirmed from the lift traffic study', 'inputs', 0, '', 'calc 7'],
  ['2 Nov', '09:15', 'C', 'you', 'Weekend schedules: taken from the revised calc 3', 'inputs', 0, '', 'calc 3'],
  ['3 Nov', '11:48', 'C', 'you', 'Car park lighting: count on the plans confirmed', 'inputs'],
  ['4 Nov', '10:32', 'R', 'agent', 'Run 2 finished, saving 10.9%', 'runs', 10.9, 'Weekend schedules corrected, from calc 3'],
  ['5 Nov', '09:05', 'C', 'you', 'Stair and corridor lighting: count on the plans confirmed', 'inputs'],
  ['5 Nov', '15:20', 'V', 'you', 'Run 2 agreed as version 2', 'runs'],
  ['7 Nov', '10:10', 'C', 'you', 'Condenser water pump head: schedule and calculation agree; confirmed', 'inputs', 0, '', 'calc 6'],
  ['8 Nov', '14:02', 'C', 'you', 'Cooling tower approach: confirmed as scheduled', 'inputs'],
  ['9 Nov', '09:30', 'D', 'agent', 'Specification section 26 51 reissued; reread, no input changed', 'inputs'],
  ['9 Nov', '16:40', 'V', 'you', 'Inputs agreed as version 3', 'inputs'],
  ['11 Nov', '10:00', 'C', 'you', 'Supply air temperature, tower units: confirmed as scheduled', 'inputs', 0, '', 'M-405 A'],
  ['12 Nov', '11:25', 'C', 'you', 'Exterior lighting control: schedule accepted as evidence', 'compliance'],
  ['13 Nov', '09:50', 'C', 'you', 'Pipe insulation: specification accepted as evidence', 'compliance'],
  ['13 Nov', '15:10', 'V', 'you', 'Inputs agreed as version 4', 'inputs'],
  ['15 Nov', '10:45', 'C', 'you', 'Water heater efficiency: confirmed as scheduled', 'inputs'],
  ['16 Nov', '14:20', 'V', 'you', 'Inputs agreed as version 5', 'inputs'],
  ['20 Nov', '09:20', 'D', 'agent', 'Issue 2 read: 63 sheets revised, all reread', 'drawings'],
  ['20 Nov', '09:41', 'D', 'agent', 'A-201 Rev B: low-e glass, and fins on the south and west faces', 'drawings', 0, '', 'A-201 B'],
  ['20 Nov', '15:30', 'C', 'you', 'Issue 2: glass and fins accepted into the proposed model', 'models'],
  ['21 Nov', '10:12', 'R', 'agent', 'Run 3 finished, saving 15.3%', 'runs', 15.3, 'Issue 2: low-e glass, fins added'],
  ['21 Nov', '14:00', 'C', 'you', 'Duct insulation: specification accepted as evidence', 'compliance'],
  ['21 Nov', '16:30', 'V', 'you', 'Run 3 agreed as version 6', 'runs'],
  ['23 Nov', '10:05', 'D', 'agent', 'calc 7, the lift traffic study, revised; reread, no input changed', 'inputs', 0, '', 'calc 7'],
  ['23 Nov', '15:45', 'V', 'you', 'Inputs agreed as version 7', 'inputs'],
  ['25 Nov', '11:30', 'C', 'you', 'Question sent to the owner: does the HVAC run at weekends?', 'inputs'],
  ['26 Nov', '09:10', 'D', 'agent', 'Basis of design reissued; reread, no input changed', 'inputs'],
  ['26 Nov', '14:15', 'V', 'you', 'Inputs agreed as version 8', 'inputs'],
  ['27 Nov', '09:18', 'D', 'agent', 'Issue 3 read: 41 sheets revised, all reread', 'drawings'],
  ['27 Nov', '09:36', 'D', 'agent', 'M-401 Rev C: three chillers, new capacity and COP', 'drawings', 0, '', 'M-401 C'],
  ['27 Nov', '09:37', 'D', 'agent', 'L-301 Rev C: four lighting runs cross walls that moved on A-104 Rev B', 'drawings', 0, '', 'L-301 C'],
  ['27 Nov', '16:10', 'C', 'you', 'Issue 3: chillers accepted into the proposed model', 'models'],
  ['28 Nov', '09:02', 'D', 'agent', 'Pump and cooling tower schedules reread against M-401 Rev C', 'drawings', 0, '', 'M-401 C'],
  ['28 Nov', '09:40', 'D', 'agent', 'Cooling tower fan power: schedule and catalogue differ by 5 kW a fan; marked for you', 'inputs', 0, '', 'M-401 C'],
  ['28 Nov', '11:24', 'R', 'agent', 'Run 4 finished, saving 18.2%', 'runs', 18.2, 'Issue 3: three chillers, new capacity and COP'],
  ['28 Nov', '14:50', 'C', 'you', 'Occupancy hours, offices: confirmed from the brief', 'inputs'],
  ['28 Nov', '17:11', 'V', 'you', 'Run 4 agreed as version 9', 'runs'],
  ['30 Nov', '10:02', 'C', 'you', 'Question sent to the design team: should the lighting be laid out again on Rev B?', 'drawings', 0, '', 'L-301 C'],
  ['3 Dec', '15:38', 'D', 'agent', 'Lighting recounted from L-301 Rev C', 'drawings', 0, '', 'L-301 C'],
  ['3 Dec', '16:20', 'R', 'agent', 'Run 5 finished, saving 18.9%', 'runs', 18.9, 'Lighting recounted on the plan']];
const LGE1 = [['4 Dec', '14:00', 'C', 'outside', 'Model file changed outside, in IES VE', 'models'], ['4 Dec', '14:01', 'C', 'you', 'Revised model imported from IES VE: 3 inputs changed', 'models'], ['4 Dec', '14:42', 'R', 'agent', 'Run 6 finished after the import: saving 18.7%', 'runs', 18.7, 'Three inputs changed by you in IES VE']];
ST.lg = { k: 'all', q: '', sel: 0, a: 0, b: 0, btw: false };
const lgDay = d => { const [n, m] = d.split(' '); return m === 'Oct' ? +n - 25 : m === 'Nov' ? 6 + +n : 36 + +n; };
const lgX = d => 150 + lgDay(d) * 734 / 54;
function lgEntries() {
  let e = LGE0.slice();
  if (ST.ch !== 'B') e = e.concat(LGE1);
  else e = e.concat(ST.log.filter(x => x.ch === 'B').slice().reverse().map(x => { const run = x.who === 'agent' && /^Run \d/.test(x.text), v = (x.text.match(/saving ([\d.]+)%/) || [])[1];
    return [x.when.split(',')[0], (x.when.split(', ')[1] || ''), run ? 'R' : 'C', x.who, x.text, run ? 'runs' : 'log', run && v ? +v : 0, run ? (/import/.test(x.text) ? 'Three inputs changed by you in IES VE' : 'Option C adopted with A') : '']; }));
  let r = 0; return e.map((x, i) => ({ n: i + 1, d: x[0], t: x[1], k: x[2], who: x[3], text: x[4], tab: x[5], v: x[6] || 0, why: x[7] || '', src: x[8] || '', run: x[2] === 'R' ? ++r : 0, after: r }));
}
const lgRuns = E => E.filter(e => e.k === 'R');
function lgPair(E) {                      /* the two runs being compared; the later one is b */
  const R = lgRuns(E); let a = ST.lg.a, b = ST.lg.b;
  if (!b || b > R.length) b = R.length; if (!a || a >= b) a = Math.max(1, b - 1); if (a === b && b < R.length) b++;
  return [R[a - 1], R[b - 1]];
}
const lgHit = (e, P) => (ST.lg.k === 'all' || e.k === ST.lg.k) && (!ST.lg.q || (e.text + ' ' + e.d + ' ' + e.who + ' ' + LGK[e.k][0] + ' ' + e.src).toLowerCase().includes(ST.lg.q.toLowerCase())) && (!ST.lg.btw || (e.n > P[0].n && e.n <= P[1].n));
const lgGly = (k, on) => `<svg class="fix" width="12" height="12" viewBox="0 0 12 12" style="vertical-align:-2px">${k === 'R' ? '<circle cx="6" cy="6" r="3.6" fill="#fff" stroke="#111" stroke-width="1.5"/>' : k === 'D' ? '<rect x="2.5" y="2.5" width="7" height="7" rx="1" fill="#6B6B6B"/>' : k === 'C' ? '<circle cx="6" cy="6" r="2.6" fill="#6B6B6B"/>' : '<path d="M6 1.5l4.5 4.5-4.5 4.5-4.5-4.5z" fill="#6B6B6B"/>'}</svg>`;
function lgMarks(E, P) {
  const last = {}, row = { D: 142, C: 166, V: 190 }; let h = '';
  E.forEach(e => {
    const hit = lgHit(e, P), op = hit ? 1 : .2, sel = ST.lg.sel === e.n; let x = lgX(e.d), y;
    if (e.k === 'R') { y = 30 + (20 - e.v) * 8.2; if (e.run > 5) { const pr = E.filter(r => r.k === 'R' && r.run === e.run - 1)[0]; h += `<path d="M${lgX(pr.d).toFixed(1)} ${(30 + (20 - pr.v) * 8.2).toFixed(1)}H${x.toFixed(1)}V${y.toFixed(1)}" fill="none" stroke="#111" stroke-width="1.8" pointer-events="none"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="#fff" stroke="#111" stroke-width="1.5" opacity="${op}"/>`; }
      h += `<circle data-le="${e.n}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#fff" fill-opacity="${hit ? 0 : .78}" stroke="#111" stroke-width="${sel ? 1.2 : 0}"><title>${e.n}. ${e.text}, ${e.d}</title></circle>`; }
    else { y = row[e.k]; if (last[e.k] != null && x < last[e.k] + 7.5) x = last[e.k] + 7.5; last[e.k] = x; const X = x.toFixed(1), big = e.k === 'D' && /^Issue \d read/.test(e.text), t = `<title>${e.n}. ${e.text}, ${e.d}</title>`;
      if (e.k === 'D') { if (big) { const i = +e.text[6]; h += `<rect data-le="${e.n}" x="${(x - 5).toFixed(1)}" y="${y - 5}" width="10" height="10" rx="1" fill="${['#D0D0CE', '#8C8C8A', '#2B2B2B'][i - 1]}" opacity="${op}">${t}</rect><text x="${X}" y="${y - 9}" font-size="11" fill="#6B6B6B" text-anchor="middle" opacity="${op}">issue ${i}</text>`; last.D = x + 3; }
        else h += `<rect data-le="${e.n}" x="${(x - 2.8).toFixed(1)}" y="${y - 2.8}" width="5.6" height="5.6" rx=".6" fill="#6B6B6B" opacity="${op}">${t}</rect>`; }
      else if (e.k === 'C') h += `<circle data-le="${e.n}" cx="${X}" cy="${y}" r="2.6" fill="#6B6B6B" opacity="${op}">${t}</circle>`;
      else h += `<path data-le="${e.n}" d="M${X} ${y - 5}l5 5-5 5-5-5z" fill="#6B6B6B" opacity="${op}">${t}</path>`;
      if (sel) h += `<circle cx="${X}" cy="${y}" r="8.5" fill="none" stroke="#111" stroke-width="1.2" pointer-events="none"/>`; }
    if (sel) h += `<path d="M${x.toFixed(1)} ${(y + 9).toFixed(1)}V282" stroke="#111" stroke-width=".8" pointer-events="none"/><text x="${(x + 4).toFixed(1)}" y="278" font-size="11" font-weight="600" fill="#111" pointer-events="none">no. ${e.n}</text>`;
  });
  P.forEach(r => { h += `<circle cx="${lgX(r.d).toFixed(1)}" cy="${(30 + (20 - r.v) * 8.2).toFixed(1)}" r="3.6" fill="#111" stroke="#111" stroke-width="1.5" pointer-events="none"/>`; });   /* the two runs being compared are filled */
  return h;
}
function lgRows(E, P) {
  const hit = E.filter(e => lgHit(e, P)).reverse();
  return `<table class="t"><tr><th style="width:38px">No.</th><th style="width:62px">Date</th><th style="width:46px">Time</th><th style="width:136px">Kind</th><th style="width:66px">Who</th><th>What</th><th class="r" style="width:64px">Saving</th><th class="r" style="width:92px">Opens</th></tr>`
    + (hit.map(e => `<tr data-le="${e.n}" class="${ST.lg.sel === e.n ? 'on' : ''}${e.n > P[0].n && e.n <= P[1].n ? ' lgb' : ''}"><td class="m">${e.n}</td><td>${e.d}</td><td class="m">${e.t}</td><td>${lgGly(e.k)}　${LGK[e.k][0]}</td><td${e.who === 'you' ? '><b>you</b>' : ' class="m">' + e.who}</td><td>${e.text}${e.src ? ' ' + chip(e.src) : ''}</td><td class="r">${e.k === 'R' ? '<b>' + e.v.toFixed(1) + '%</b>' : ''}</td><td class="r">${e.tab === 'log' ? '' : `<span class="tb" data-tab="${e.tab}">${NAME[e.tab]}</span>`}</td></tr>`).join('') || `<tr><td colspan="8" class="m">No entry matches. Clear the search box or choose All.</td></tr>`) + '</table>';
}
function lgCompare(E, P) {
  const R = lgRuns(E), [a, b] = P, btw = E.filter(e => e.n > a.n && e.n < b.n), c = k => btw.filter(e => e.k === k).length, d = b.v - a.v;
  const seg = (which, cur) => `<span class="seg" data-lgseg="${which}">${R.map(r => `<span data-lgrun="${r.run}" class="${r.run === cur ? 'on' : ''}${which === 'a' ? (r.run >= b.run ? ' off' : '') : (r.run <= a.run ? ' off' : '')}">${r.run}</span>`).join('')}</span>`;
  const why = R.filter(r => r.run > a.run && r.run <= b.run).map(r => r.why).join('; ');
  return `<div class="lgc"><span class="m">Compare run</span>${seg('a', a.run)}<span class="m">with run</span>${seg('b', b.run)}<b style="margin-left:6px">${a.v.toFixed(1)}% → ${b.v.toFixed(1)}%, ${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(1)} points</b><span class="g1"></span><span class="tb${ST.lg.btw ? ' on' : ''}" data-lgbtw="1">${ST.lg.btw ? 'Show all entries' : `Show only the ${btw.length + 1} entries from run ${a.run} to run ${b.run}`}</span></div>`
    + `<div class="lgc"><span class="m" style="width:86px">What changed</span><span style="overflow:hidden;text-overflow:ellipsis">${why}</span><span class="g1"></span><span class="m">${btw.length} entries between: ${c('D')} drawing updates, ${c('C')} decisions, ${c('V')} agreed versions</span></div>`;
}
function lgCount(E) { const c = k => E.filter(e => e.k === k).length; return `${c('R')} runs, ${c('D')} drawing updates, ${c('C')} decisions, ${c('V')} agreed versions`; }
function lgList(E, P) {
  const c = k => E.filter(e => e.k === k).length, n = E.filter(e => lgHit(e, P)).length;
  return `<div class="lgf"><span class="seg">${[['all', 'All ' + E.length]].concat(Object.keys(LGK).map(k => [k, LGK[k][1] + ' ' + c(k)])).map(s => `<span data-lgk="${s[0]}" class="${ST.lg.k === s[0] ? 'on' : ''}">${s[1]}</span>`).join('')}</span><input class="lgq" id="lgq" type="text" placeholder="Find a sheet, an input, a word" value="${ST.lg.q.replace(/"/g, '&quot;')}" autocomplete="off" spellcheck="false"><span class="m" id="lgn" style="color:#6B6B6B;font-size:12.5px">${n} of ${E.length} shown</span></div><div class="lgl" id="lgl">${lgRows(E, P)}</div><div id="lgc">${lgCompare(E, P)}</div>`;
}
function lgSheet(html) {
  const E = lgEntries(), P = lgPair(E);
  html = html.replace(/<circle cx="[\d.]+" cy="166" r="2\.6" fill="#6B6B6B"\/>/g, '').replace(/<path d="M[\d.]+ 185l5 5-5 5-5-5z" fill="#6B6B6B"\/>/g, '')
    .replace(/<rect x="[\d.]+" y="137" width="10" height="10" rx="1" fill="#[0-9A-F]+"\/><text x="[\d.]+" y="146"[^>]*>issue \d<\/text>/g, '')
    .replace(/<text x="[\d.]+" y="[\d.]+"([^>]*)>18\.7%<\/text>/, '<text x="687.7" y="57" text-anchor="end"$1>18.7%</text>').replace('>Drawing issues<', '>Drawing updates<').replace('M190.77777777777777 105.44H', 'M150 105.44H').replace('cx="190.77777777777777"', 'cx="150"').replace('<text x="196.77777777777777" y="97.44"', '<text x="156" y="97.44"')
    .replace(/<span>\d+ entries:[^<]*<\/span>/, `<span>${ST.ch === 'B' ? E.length + ' entries' : 'entries to 4 Dec, ' + E.length + ' of ' + nlog()}: ${lgCount(E)}; every mark is a row below</span>`)
    .replace('<i>3</i>Left to do', '<i>4</i>Left to do').replace('<i>2</i>Holding things up now', '<i>3</i>Holding things up now');
  if (ST.ch !== 'B') {                   /* later dates: both questions were answered, nothing is held up any more */
    const g = html.indexOf('<div style="display:grid;grid-template-columns:1fr 1fr;gap:28px"><div class="sec" style="margin-top:8px"><header><b><i>3</i>Holding'); if (g > 0) html = html.slice(0, g);
    html = html.replace('>Today, 4 Dec<', '>4 Dec<').replace('>Waiting: owner<', '>Asked: owner<').replace('>Waiting: design team<', '>Asked: design team<').replace('>asked 25 Nov, 9 days<', '>asked 25 Nov, answered 8 Dec<').replace('>asked 30 Nov, 4 days<', '>asked 30 Nov, answered 9 Dec<')
      .replace(/(<rect x="571\.[\d]+" y="217" width=")[\d.]+/, '$1176.8').replace(/(<rect x="639\.[\d]+" y="241" width=")[\d.]+/, '$1122.4')
      .replace(/<text x="874" y="214"[^>]*>then 3 h at your desk<\/text><text x="874" y="229"[^>]*>45 min of agent time<\/text>/, '').replace(/<text x="[\d.]+" y="62"[^>]*>answers needed<\/text><text x="[\d.]+" y="76"[^>]*>by 11 Dec<\/text>/, '').replace(/<path d="M788\.[\d]+ 6V282" stroke="#111111" stroke-dasharray="3 3"\/>/, '');
  }
  const i = html.indexOf('</svg>', html.indexOf('viewBox="0 0 904 306"'));
  html = html.slice(0, i) + `<g id="lgm">${lgMarks(E, P)}</g>` + html.slice(i);
  const j = html.indexOf('</div>', i) + 6;
  return html.slice(0, j) + secH(2, 'Every entry, to find and to compare', 'click a mark above or a row here; filled circles are the two runs compared', lgList(E, P), 8) + html.slice(j);
}
function lgRefresh(scroll) {
  const E = lgEntries(), P = lgPair(E), g = $('#lgm'), l = $('#lgl'); if (!g || !l) return;
  g.innerHTML = lgMarks(E, P); const top = l.scrollTop; l.innerHTML = lgRows(E, P); l.scrollTop = top; $('#lgc').innerHTML = lgCompare(E, P);
  $('#lgn').textContent = E.filter(e => lgHit(e, P)).length + ' of ' + E.length + ' shown';
  $$('#sheet [data-lgk]').forEach(s => s.classList.toggle('on', s.dataset.lgk === ST.lg.k));
  const oc = $('#lgcard'); if (oc) oc.remove(); if (ST.lg.sel) { const first = $('#side .card'); if (first) first.insertAdjacentHTML('afterend', lgCard()); }
  if (scroll) { const r = $('#lgl tr.on'); if (r && (r.offsetTop < l.scrollTop + 22 || r.offsetTop + 21 > l.scrollTop + l.clientHeight)) l.scrollTop = Math.max(0, r.offsetTop - 24 - 4 * r.offsetHeight); }
}
function lgSide() {
  const E = lgEntries().slice(-4).reverse(), all = lgEntries().length;
  return `<div class="card "><h6>Entries up to 4 Dec<span>${all} of ${nlog()}, each chained to the last</span></h6>${E.map(e => `<div class="en"><i>${e.n}</i><div>${e.text}<span>${e.d}, ${e.t} · ${e.who}</span></div></div>`).join('')}</div>`;
}
document.addEventListener('click', e => {
  if (ST.tab !== 'log' || ST.ch === 'A') return;
  const q = s => e.target.closest(s); let el;
  if (q('#sheet .lgl .tb') || q('#sheet .lgl .src')) return;                       /* the row's own links keep their meaning */
  if ((el = q('#sheet [data-lgk]'))) { e.stopPropagation(); ST.lg.k = el.dataset.lgk; return lgRefresh(); }
  if ((el = q('#sheet [data-lgbtw]'))) { e.stopPropagation(); ST.lg.btw = !ST.lg.btw; return lgRefresh(); }
  if ((el = q('#sheet [data-lgrun]'))) { e.stopPropagation(); if (el.classList.contains('off')) return; ST.lg[el.parentElement.dataset.lgseg] = +el.dataset.lgrun; return lgRefresh(); }
  if ((el = q('#sheet [data-le]'))) { e.stopPropagation(); const n = +el.dataset.le, E = lgEntries(), x = E[n - 1]; ST.lg.sel = ST.lg.sel === n ? 0 : n;
    if (ST.lg.sel && x) { const R = lgRuns(E), b = x.k === 'R' ? x.run : Math.min(R.length, x.after + 1); if (b > 1) { ST.lg.b = b; ST.lg.a = b - 1; } }
    if (ST.lg.sel && !lgHit(x, lgPair(E))) { ST.lg.k = 'all'; ST.lg.q = ''; ST.lg.btw = false; const i = $('#lgq'); if (i) i.value = ''; }
    return lgRefresh(true); }
}, true);
document.addEventListener('input', e => { if (e.target.id !== 'lgq') return; ST.lg.q = e.target.value.trim(); lgRefresh(); });
const _pageLg = page;
page = function () { const p = _pageLg(); if (ST.tab === 'log' && ST.ch !== 'A' && p && p.html && p.html.includes('viewBox="0 0 904 306"')) p.html = lgSheet(p.html); return p; };
function lgCard() {
  const E = lgEntries(), e = E[ST.lg.sel - 1]; if (!e) return '';
  const R = lgRuns(E), before = R[e.after - (e.k === 'R' ? 2 : 1)], next = e.k === 'R' ? e : R[e.after], row = (a, b, c) => `<div class="kvr"><span>${a}</span><b>${b}${c ? ' ' + chip(c) : ''}</b></div>`;
  return `<div class="card" id="lgcard"><h6>Selected<span>entry ${e.n} of ${E.length}</span></h6><p class="q" style="font-size:14px">${e.text}</p>${row('When', e.d + (e.t ? ', ' + e.t : ''))}${row('Who', e.who)}${row('Kind', LGK[e.k][0])}${e.src ? row('Source', '', e.src) : ''}${before ? row(e.k === 'R' ? 'Run before' : 'Latest run then', `Run ${before.run}, ${before.v.toFixed(1)}%`) : ''}${next && next !== e ? row('Next run', `Run ${next.run}, ${next.v.toFixed(1)}%`) : ''}${e.k === 'R' ? row('What changed', e.why) : ''}</div>`;
}
const _renderSideLg = renderSide;
renderSide = function () { _renderSideLg(); if (ST.tab !== 'log' || ST.ch === 'A' || !ST.lg.sel) return; const old = $('#lgcard'); if (old) old.remove(); const first = $('#side .card'); if (first) first.insertAdjacentHTML('afterend', lgCard()); };
