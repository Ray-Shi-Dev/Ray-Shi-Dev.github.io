/* Compliance › Values the model lacks (round 13, work package C).
   EnergyPlus holds no field for some things the 229 rules ask (is this wall new or existing, what is the room used for, what does
   the fan schedule say). The data here is real: the pipeline run on the public DOE large-office prototype (params-data.js).
   Borrowed interface: a spreadsheet filled down a column. One row per kind of value, one small mark per value; a kind is answered
   once and the answer is laid on every object of that kind. Dark: read from the model. Outline: drafted, yours to confirm with one
   click. Orange: a number only a schedule or a test report holds. */
'use strict';
ST.cp = ST.cp || {}; ST.cpsel = ST.cpsel || 'construction.classification';
const cpK = () => window.CPD.kinds;
const cpState = k => k.sure === k.n ? 'read' : ST.cp[k.t] ? 'done' : k.need ? 'need' : 'draft';
function cpTally() { const c = { read: 0, done: 0, draft: 0, need: 0, kd: 0, kn: 0 }; cpK().forEach(k => { const s = cpState(k); c[s] += k.n; if (s === 'draft') c.kd++; if (s === 'need') c.kn++; }); return c; }
const cpMark = (x, y, s) => s === 'need' ? `<rect x="${x}" y="${y}" width="3.4" height="3.4" fill="${K.or}"/>` : s === 'draft' ? `<rect x="${x + .35}" y="${y + .35}" width="2.7" height="2.7" fill="#fff" stroke="#8C8C8A" stroke-width=".7"/>` : `<rect x="${x}" y="${y}" width="3.4" height="3.4" fill="${K.dark}"/>`;
const cpGuess = k => k.guess.map(([v, n]) => k.guess.length > 1 ? `${v} ${n}` : v).join(', ');
const cpCut = (t, n) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
const CPON = { 'miscellaneous equipment': 'loads', 'interior lighting': 'lighting', 'zone infiltration': 'zones', 'building segment': 'segment', 'HVAC system': 'systems', 'heat rejection': 'towers', 'window/door': 'windows, doors', 'fan system': 'fan systems', model: 'model', building: 'building', weather: 'file', lighting: 'lighting' };
const cpOn = k => { const b = CPON[k.on]; return b || (k.n === 1 ? k.on : k.on + 's'); };
function cpSheet() {
  const c = cpTally(), D = window.CPD, X = { on: 262, mk: 372, dr: 612, act: 904 }, pitch = 21;
  let o = kT(0, 25, nf(D.counts.values), { s: 22, w: 600, ls: '-.4' }) + kT(0, 42, `values, of ${D.counts.types} kinds`, { s: 11.5, c: K.mute });
  [['read', `${nf(c.read + c.done)} settled`, 0], ['draft', `${nf(c.draft)} drafted, ${c.kd} answers to confirm`, 1], ['need', `${c.need} need a number`, 1]].reduce((x, [m, t, b]) => { o += (m === 'need' ? `<rect x="${x}" y="12" width="9" height="9" rx="1" fill="${K.or}"/>` : m === 'draft' ? `<rect x="${x + .5}" y="12.5" width="8" height="8" rx="1" fill="#fff" stroke="#8C8C8A"/>` : `<rect x="${x}" y="12" width="9" height="9" rx="1" fill="${K.dark}"/>`) + kT(x + 16, 21, t, { w: b ? 600 : 400, c: b ? K.ink : K.mute }); return x + 16 + t.length * 6.5 + 26; }, 216);
  o += kT(216, 42, `A real run: the DOE large office prototype, EnergyPlus ${D.energyplus}, converter ${D.converter}. A 45-storey tower asks for thousands.`, { s: 11.5, c: K.mute });
  o += kT(0, 80, 'Kind of value', { s: 11.5, c: K.mute }) + kT(X.on, 80, 'On', { s: 11.5, c: K.mute }) + kT(X.mk, 80, 'One mark per value', { s: 11.5, c: K.mute }) + kT(X.dr, 80, 'Answer drafted', { s: 11.5, c: K.mute }) + kT(X.act, 80, 'Yours', { s: 11.5, c: K.mute, a: 'end' }) + `<path d="M0 88.5H904" stroke="${K.ink}" stroke-width="1.2"/>`;
  let y = 110, last = '';
  cpK().forEach(k => { if (k.g !== last) { if (last) { o += `<path d="M0 ${y - 9.5}H904" stroke="${K.rule}"/>`; y += 8; } last = k.g; }
    const s = cpState(k), sel = ST.cpsel === k.t, cols = Math.ceil(k.n / 3);
    o += `<g data-cpsel="${k.t}" style="cursor:pointer"><rect x="-6" y="${y - 14}" width="916" height="${pitch}" fill="${sel ? K.row : 'transparent'}"/>` + kT(0, y, k.name, { w: sel || s === 'need' ? 600 : 400 }) + kT(X.on, y, `${nf(k.n)} ${cpOn(k)}`, { s: 11.5, c: K.mute });
    for (let i = 0; i < k.n; i++) o += cpMark(X.mk + Math.floor(i / 3) * 4.4, y - 12 + (i % 3) * 4.4, s === 'done' ? 'read' : s === 'need' && i >= k.need ? 'draft' : s);
    o += kT(X.dr, y, s === 'need' ? 'none: ' + (k.what || 'a number from a schedule') : cpCut(cpGuess(k), s === 'draft' ? 29 : 42), { s: s === 'need' ? 11.5 : 12.5, c: s === 'need' ? K.mute : s === 'read' || s === 'done' ? K.ink : K.ink });
    o += s === 'draft' ? `</g><g data-cp="${k.t}" style="cursor:pointer"><rect x="${X.act - 92}" y="${y - 13.5}" width="92" height="19" rx="3" fill="#fff" stroke="#BDBDBB"/>` + kT(X.act - 46, y, `Confirm ${nf(k.n)}`, { s: 11.5, a: 'middle', w: 600 }) + '</g>'
      : kT(X.act, y, s === 'need' ? `${k.need} from you` : s === 'done' ? 'confirmed by you' : 'read from the model', { s: 11.5, a: 'end', c: s === 'need' ? K.ord : K.mute, w: s === 'need' ? 600 : 400 }) + '</g>';
    y += pitch; });
  const H = y + 2; return `<svg viewBox="0 0 904 ${H}" width="904" height="${H}" font-family="Instrument Sans,sans-serif" style="display:block">${o}</svg>`;
}
function cpPage() {
  const c = cpTally(), D = window.CPD;
  const strip = `<div style="height:6px"></div>`;
  const html = strip + secH(1, 'Every value the rules ask for and EnergyPlus cannot hold', 'answer a kind once; it is laid on every object of that kind, floor by floor', cpSheet(), 10)
    + secH(2, 'What this does to the check', `the same model, ${D.rules.applicable} rules that apply`, `<table class="bltodo"><thead><tr><th>Rules</th><th>Now</th><th>Why it matters</th></tr></thead><tbody>
      <tr><td style="width:250px"><b>Decided by enfilade</b></td><td style="width:120px">${D.rules.decided} of ${D.rules.applicable}</td><td class="mute">with the drafted answers unconfirmed; the checker will not rule on a value nobody has stood behind</td></tr>
      <tr><td><b>Waiting for a value</b></td><td>${D.rules.missing}</td><td class="mute">each names the field it lacks; the orange rows above are among them</td></tr>
      <tr><td><b>Left to a person by the rule itself</b></td><td>${D.rules.person}</td><td class="mute">no value changes these; they are listed in the report with what to look at</td></tr></tbody></table>`, 12)
    + `<p class="dnote">The model is a public DOE prototype, not a project. Kind names and descriptions are ours; the field names behind them are those of ASHRAE 229.</p>`;
  return { cap: 'Compliance　›　Values the model lacks', head: c.kd || c.need ? `${c.kd} answers to confirm, ${c.need} numbers to find. ${nf(c.read + c.done)} of ${nf(D.counts.values)} values are settled.` : `All ${nf(D.counts.values)} values are settled.`, html };
}
const _pageCP = page;
page = function () { if (ST.tab !== 'compliance' || ST.ch === 'A') return _pageCP();
  const v = ST.view.compliance || 'all'; let R;
  if (v === 'cp') { const keep = ST.view.compliance; ST.view.compliance = 'all'; const P = _pageCP(); ST.view.compliance = keep; const seg = (P.html.match(/<div class="viewseg">[^]*?<\/span><\/span><\/div>/) || [''])[0].replace(' class="on"', ' class=""'); R = Object.assign({}, cpPage()); R.html = seg + R.html; R.cls = ''; }
  else R = _pageCP();
  R.html = R.html.replace(/(<span data-view="rq" class="[^"]*">Which rule applies<\/span>)/, `$1<span data-view="cp" class="${v === 'cp' ? 'on' : ''}">Values the model lacks</span>`); return R; };
const _renderSheetCP = renderSheet;
renderSheet = function (keep) { _renderSheetCP(keep); if (ST.tab === 'compliance' && ST.ch !== 'A' && ST.view.compliance === 'cp') { const s = $('#sheet .cap .stat'); if (s) s.textContent = L('部分可用', 'Partly working'); } };
document.addEventListener('click', e => { const a = e.target.closest('[data-cp]'), b = e.target.closest('[data-cpsel]'); if (!a && !b) return; e.stopPropagation(); const sc = $('#sheet').scrollTop;
  if (a) { ST.cp[a.dataset.cp] = 1; ST.cpsel = a.dataset.cp; } else ST.cpsel = b.dataset.cpsel; renderAll(true); $('#sheet').scrollTop = sc; }, true);
/* the side panel: the selected kind, its draft, where the draft came from, floor by floor */
const _renderSideCP = renderSide;
renderSide = function () { _renderSideCP(); if (ST.tab !== 'compliance' || ST.ch === 'A' || ST.view.compliance !== 'cp') return;
  const k = cpK().find(x => x.t === ST.cpsel) || cpK()[0], s = cpState(k), c = cpTally(), side = $('#side'), pin = side.querySelector('.pin'), T = total();
  const fl = k.floors.length ? `<div style="margin-top:2px">${k.floors.map(([f, n]) => `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #ECECEA;font-size:12.5px"><span>${f.replace('level', 'Level')}</span><b style="font-weight:600">${n}</b></div>`).join('')}</div>` : '';
  const card = `<div class="card${s === 'need' ? ' nd' : ''}"><h6>${s === 'need' ? '<span class="ndt"><i class="d"></i>A number to find</span>' : 'Selected'}<span>${k.g.toLowerCase()}</span></h6><p class="q">${k.name}</p><p class="b">${k.what ? k.what.charAt(0).toUpperCase() + k.what.slice(1) + '. ' : ''}${nf(k.n)} in this model.</p>
    <div style="margin-top:10px"><div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid #ECECEA;font-size:12.5px"><span style="color:#6B6B6B;flex:none">Draft</span><span style="text-align:right"><b style="font-weight:600">${s === 'need' ? 'none' : cpGuess(k)}</b></span></div><div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid #ECECEA;font-size:12.5px"><span style="color:#6B6B6B;flex:none">From</span><span style="text-align:right">${k.src || 'the model'}</span></div><div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid #ECECEA;font-size:12.5px"><span style="color:#6B6B6B;flex:none">229 field</span><span style="text-align:right">${k.t.split('.').pop().replace(/_/g, ' ')}</span></div></div>${k.floors.length ? `<p class="t2" style="margin:12px 0 0;color:#6B6B6B;font-size:11.5px">By floor</p>` : ''}${fl}
    <div class="bt">${s === 'draft' ? `<span class="btn p s" data-cp="${k.t}">Confirm for all ${nf(k.n)}</span><span class="btn s" data-act="toast" data-msg="In the full tool the answer can be changed for a floor, a zone or one object; the rest keep the draft.">Change some</span>` : s === 'need' ? `<span class="btn p s" data-act="toast" data-msg="In the full tool you point at the schedule sheet; enfilade reads the column and shows what it took.">Point at the schedule</span>` : `<span class="btn s dis">${s === 'done' ? 'Confirmed by you' : 'Read from the model'}</span>`}</div></div>`;
  side.innerHTML = `<div class="pt">Needs you<span>${c.kd + c.kn} here, ${T} in all</span></div>` + card + (pin ? pin.outerHTML : ''); };
/* preview: #params opens this view */
(function () { const go = () => { if (location.hash.slice(1) === 'params') { ST.ch = 'B'; ST.tab = 'compliance'; ST.view.compliance = 'cp'; try { renderAll(true); } catch (e) { renderAll(); } } }; window.addEventListener('hashchange', go); go(); })();
