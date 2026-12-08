/* Round 7. Two views added to Compliance from 4 Dec on:
   "Check a baseline from another tool": a baseline built in IES VE is read and checked rule by rule, each line with its section and the field to change.
   "Which rule applies": building type and systems in; the baseline system, the exceptions that apply, the sections, and what needs a person, out.
   Sections are those of ASHRAE 90.1-2010 Appendix G (LEED v4), as cited by the checker in the enfilade repo. Wording is ours, never the standard's. */
const BLC = [
  // [group, check, section, status 0 complies / 1 does not / 2 needs a person, what was found, field to change or what to decide]
  ['Simulation general', 'Floor area and number of floors match the proposed model', 'Table G3.1 #1', 0, '84,600 m², 45 floors in both', ''],
  ['Simulation general', 'Simulated at four orientations, results averaged', 'Table G3.1 #5(a)', 0, '0°, 90°, 180°, 270°; average reported', ''],
  ['Simulation general', 'Unmet load hours within 300, proposed and each baseline', 'G3.1.2.3', 1, 'Baseline at 270°: 412 h. The other three: 96 to 188 h', 'Baseline 270° › AHU-B3 › cooling coil capacity, then rerun the sizing run'],
  ['Building envelope', 'Window-to-wall ratio: the proposed, or 40% if lower', 'Table G3.1 #5(c)', 0, 'Proposed 46%; baseline 40%, spread evenly', ''],
  ['Building envelope', 'Opaque and glazing values from the climate-zone table', 'Table G3.1 #5(b), Tables 5.5-1 to 5.5-8', 1, 'Glazing SHGC 0.40 entered; the zone 2 table gives 0.25', 'Baseline glazing construction › SHGC'],
  ['Building envelope', 'Skylights: the proposed, or 5% of the roof if lower', 'Table G3.1 #5(e)', 0, 'No skylights in either model', ''],
  ['Lighting, interior', 'Lighting power from the building-area table', 'Table G3.1 #6, Table 9.5.1', 2, 'The whole tower uses the office value, including the 3-floor retail podium', 'Split the podium as retail, or keep one building type: a person decides, with the floor areas'],
  ['Plug and process loads', 'Receptacle and process loads the same as the proposed', 'Table G3.1 #12', 0, 'Same values and schedules', ''],
  ['Schedules', 'Occupancy, lighting, HVAC and setpoint schedules the same', 'Table G3.1 #4', 0, 'All 14 schedules identical', ''],
  ['Service water heating', 'Same energy source as the proposed', 'Table G3.1 #11', 0, 'Electric in both', ''],
  ['Airside HVAC', 'Baseline system type from building size and heating source', 'G3.1.1, Tables G3.1.1A and B', 0, 'System 8: over 5 floors, non-residential, electric heat', ''],
  ['Airside HVAC', 'Separate systems for areas whose loads or schedules differ', 'G3.1.1, exceptions', 2, 'The level-12 server room, 24 hours a day, is on the main System 8', 'Give it its own single-zone system, or show its loads do not differ enough: see “Which rule applies”'],
  ['Airside HVAC', 'Equipment sized 15% over cooling and 25% over heating loads', 'G3.1.2.2', 0, 'Ratios 1.15 and 1.25 from the sizing runs', ''],
  ['Airside HVAC', 'Fan power within the allowance', 'G3.1.2.10, Table G3.1.2.9', 1, 'Supply fans 11% over; an allowance for MERV 13 filters was taken, but the proposed AHUs have MERV 8', 'Baseline AHU-B1 to B4 › fan power, without the filter allowance'],
  ['Airside HVAC', 'Economizer only where the climate-zone table asks for one', 'G3.1.2.6, Table G3.1.2.6A', 0, 'None in zone 2A, as the table gives', ''],
  ['Waterside HVAC', 'Chilled-water pump power', 'G3.1.3.10', 0, '22 W/gpm', ''],
  ['Waterside HVAC', 'Condenser-water pump power', 'G3.1.3.11', 0, '19 W/gpm', '']
];
const RQ = {
  dc: { t: 'District cooling', h: 'District cooling: System 8, with bought chilled water.', in: [['Building', 'Office, 45 floors, 84,600 m²'], ['Heating', 'Electric'], ['Cooling', 'Chilled water bought from a district plant'], ['Edition', 'ASHRAE 90.1-2010 Appendix G, LEED v4']],
    sys: 'System 8, with purchased chilled water as its cooling source', sec: 'G3.1.1, Tables G3.1.1A and B; G3.1.1.3',
    rows: [['The system type is chosen as usual', 'Size and heating source still decide it: System 8.', 'G3.1.1, Tables G3.1.1A and B'], ['The cooling source changes in both models', 'Chilled water is modelled as bought, not made by chillers, in the proposed and the baseline alike.', 'G3.1.1.3'], ['LEED adds its own district-energy rules', 'LEED v4 has separate guidance for district energy, with more than one way to account for the plant.', 'LEED v4 district energy guidance']],
    you: ['Which way of accounting for the district plant to use under LEED v4', 'The plant\'s efficiency and rate, from its operator: no file in the folder has them'] },
  dt: { t: 'Server room', h: 'Server room: its own system, if its loads differ enough.', in: [['Building', 'Office, 45 floors, 84,600 m²'], ['Space', 'Level 12 server room, 180 m², 24 hours a day'], ['Heating', 'Electric'], ['Edition', 'ASHRAE 90.1-2010 Appendix G, LEED v4']],
    sys: 'Its own single-zone system if its loads or hours differ enough from the rest; otherwise the main System 8', sec: 'G3.1.1, exceptions',
    rows: [['2010 has no system type for computer rooms', 'The room is handled like any area whose loads or schedule differ from the rest of the building.', 'G3.1.1, exceptions'], ['The test is a difference in peak load or in hours', 'If the room clears the threshold, it gets its own single-zone baseline system (System 3 or 4, by heating source).', 'G3.1.1, exceptions'], ['Later editions are different', '90.1-2016 adds a system type for large computer rooms. It does not apply to a LEED v4 project on 2010.', '90.1-2016, G3.1.1']],
    you: ['Whether the room clears the threshold: its design load is in the mechanical calculations, not yet confirmed', 'Whether to keep the room inside the LEED boundary at all'] },
  ho: { t: 'Heated-only storage', h: 'Heated-only storage: System 9 or 10, no cooling.', in: [['Building', 'Warehouse beside an office, 6,000 m²'], ['Space', 'Storage, heated, not cooled'], ['Heating', 'Gas'], ['Edition', 'ASHRAE 90.1-2010 Appendix G, LEED v4']],
    sys: 'System 9 (gas heat) for the heated-only storage; System 10 if the heat were electric', sec: 'G3.1.1, exception (e); Tables G3.1.1A and B',
    rows: [['Heated-only storage has its own baseline', 'A heating and ventilating system, with no cooling.', 'G3.1.1, exception (e)'], ['The heating source picks 9 or 10', 'Gas or other fossil fuel: System 9. Electric: System 10.', 'Table G3.1.1A'], ['Only some spaces qualify', 'Storage, stairwells, vestibules, plant rooms and toilets that do not take air from cooled zones.', 'G3.1.1, exception (e)']],
    you: ['Whether every heated-only space is on that list; anything else is modelled as heated and cooled'], note: 'Not in this project. Shown as an example from another building.' }
};
const blMark = s => s === 0 ? '<svg width="14" height="14" viewBox="0 0 14 14" class="blm"><path d="M3 7.4l2.6 2.6L11 4.6" fill="none" stroke="#111" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  : s === 1 ? '<svg width="14" height="14" viewBox="0 0 14 14" class="blm"><circle cx="7" cy="7" r="5" fill="#EE5019"/></svg>' : '<svg width="14" height="14" viewBox="0 0 14 14" class="blm"><circle cx="7" cy="7" r="4.5" fill="#fff" stroke="#111" stroke-width="1.4"/></svg>';
function blCheckPage(P) {
  const late = ST.ch === 'C' || ST.ch === 'D';
  const L8 = late ? BLC.map(r => r[3] === 1 ? [r[0], r[1], r[2], 0, 'Fixed in IES VE; rechecked 8 Dec', ''] : r[3] === 2 ? [r[0], r[1], r[2], 3, r[4], r[1].startsWith('Lighting') ? 'Decided 8 Dec: podium split as retail, with its floor areas' : 'Decided 8 Dec: own single-zone system, from the design load in calc 4'] : r) : BLC;
  const n = [0, 1, 2, 3].map(s => L8.filter(r => r[3] === s).length);
  let g = '', last = '';
  const rows = L8.map((r, i) => { const h = r[0] !== last ? `<tr class="blg"><td colspan="5">${r[0]}</td></tr>` : ''; last = r[0];
    return h + `<tr class="${r[3] === 1 ? 'blx' : r[3] === 2 ? 'blq' : ''}"><td>${blMark(r[3] === 3 ? 0 : r[3])}</td><td><b>${r[1]}</b></td><td class="blsec">${r[2]}</td><td>${r[4]}</td><td class="blfix">${r[5] || '<span class="g1">nothing to change</span>'}</td></tr>`; }).join('');
  g = `<div class="blsum"><div><b>${n[0]}</b><span>comply</span></div>${late ? `<div><b>${n[3]}</b><span>decided by you</span></div>` : `<div class="x"><b>${n[1]}</b><span>do not comply</span></div><div class="q"><b>${n[2]}</b><span>need a person</span></div>`}<p>Grouped as in the DOE/PNNL review manual for Appendix G submittals. Sections are ASHRAE 90.1-2010, the edition LEED v4 uses. enfilade checks this baseline; it does not rebuild it.</p></div>`;
  const src = strip('<b>Baseline from IES VE, read 3 Dec.</b> Built by the mechanical consultant. enfilade read its BPRM report and room data; the model itself stays in IES VE.', `<span class="btn" data-act="toast" data-msg="${late ? 'Rechecked 8 Dec: all 17 comply or have a person’s decision.' : 'Nothing new yet. Fix the three lines in IES VE, export the report again, and drop it here.'}">Check again</span>`);
  const html = src + secH(1, 'Checked rule by rule', 'each line: the section it rests on, what was found, and the field to change', g + `<table class="t blt"><tr><th></th><th>Check</th><th>Section</th><th>Found</th><th>Change, or decide</th></tr>${rows}</table>`, 10)
    + secH(2, 'What happens next', '', `<div class="rowl"><b>Do not comply</b><span class="g1">Each fix is made in IES VE, where the model lives. enfilade never edits another tool's file.</span></div><div class="rowl"><b>Need a person</b><span class="g1">Two judgements, each with the facts it needs. Your answer is logged with your name and its basis.</span></div><div class="rowl"><b>Then</b><span class="g1">Export the report again; enfilade rechecks only what changed.</span></div>`, 10);
  return { cap: 'Compliance　›　Baseline from IES VE', head: late ? `The IES VE baseline: ${n[0]} comply, ${n[3]} decided by you.` : `The IES VE baseline: ${n[1]} lines do not comply, ${n[2]} need you.`, html };
}
function blRulePage() {
  const k = ST.rq || 'dc', q = RQ[k];
  const chips = `<div class="viewseg rqseg"><span class="lab">Try:</span><span class="seg">${Object.keys(RQ).map(x => `<span data-rq="${x}" class="${x === k ? 'on' : ''}">${RQ[x].t}</span>`).join('')}</span></div>`;
  const form = `<div class="rqf">${q.in.map(([a, b]) => `<label><span>${a}</span><i>${b}</i></label>`).join('')}</div>`;
  const ans = `<div class="rqa"><p class="lab">Baseline</p><p class="rqs">${q.sys}</p><p class="blsec">${q.sec}</p></div>`;
  const why = `<table class="t blt rqt"><tr><th>Why</th><th></th><th>Section</th></tr>${q.rows.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td class="blsec">${r[2]}</td></tr>`).join('')}</table>`;
  const you = `<div class="rqy">${q.you.map(x => `<div class="rowl">${blMark(2)}<span>${x}</span></div>`).join('')}</div>`;
  const html = chips + (q.note ? strip(q.note) : '') + secH(1, 'Asked', 'building type and systems; change any of them', form, 10) + secH(2, 'Answer', 'the baseline, the rule it comes from, and what is left to a person', ans + why, 10)
    + secH(3, 'Left to a person', 'enfilade does not decide these', you, 10) + `<p class="dnote">Section numbers point to the standard; its text is not reproduced. Answers are for ASHRAE 90.1-2010 Appendix G unless a line says otherwise.</p>`;
  return { cap: 'Compliance　›　Which rule applies', head: q.h, html };
}
const _pageBL = page;
page = function () {
  if (ST.tab !== 'compliance' || ST.ch === 'A') return _pageBL();
  const v = ST.view.compliance || 'all', P = _pageBL();
  const seg = `<div class="viewseg"><span class="seg"><span data-view="all" class="${v === 'all' ? 'on' : ''}">All 243 provisions</span><span data-view="bl" class="${v === 'bl' ? 'on' : ''}">Check a baseline from another tool</span><span data-view="rq" class="${v === 'rq' ? 'on' : ''}">Which rule applies</span></span></div>`;
  const R = v === 'bl' ? blCheckPage(P) : v === 'rq' ? blRulePage() : P;
  return Object.assign({}, R, { html: seg + R.html, cls: v === 'all' ? P.cls : '' });
};
document.addEventListener('click', e => { const el = e.target.closest('[data-rq]'); if (!el) return; e.stopPropagation(); ST.rq = el.dataset.rq; renderSheet(true); }, true);
const _renderSheetBL = renderSheet;
renderSheet = function (keep) { _renderSheetBL(keep); const v = ST.view.compliance; if (ST.tab === 'compliance' && ST.ch !== 'A' && (v === 'bl' || v === 'rq')) { const s = $('#sheet .cap .stat'); if (s) s.textContent = L('計畫中', 'Planned'); } };
