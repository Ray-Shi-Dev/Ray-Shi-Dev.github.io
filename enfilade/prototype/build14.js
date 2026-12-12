/* The first build of the proposed model, shown as the work it is (12 Dec).
   A translator writes the model file in order: schedules and constructions first, then one level at a time
   (its zones, their surfaces, the windows in them, the fins on them), then the air systems floor by floor and
   the plant, then it checks the geometry. Each level appears whole when it is written, at the pace its zone
   count sets, not as bands sweeping up the tower. The baseline is generated from the finished proposed model
   and written once per orientation, so each turned copy appears whole.
   Loaded after the model views; it replaces only what is shown while the model is being built for the first time. */
'use strict';
(function () {
  const cl = v => Math.max(0, Math.min(1, v)), SHOW = { n: 0, t: 0 };
  const PH = { sched: .03, geo: .47, sys: .58, chk: .652 };           // shares of the models tab's time, in file order; the baseline step starts at .652
  const LEVELS = []; for (let n = 1; n <= 46; n++) LEVELS.push(n);
  const zc = n => n >= 46 ? 0 : zonesOf(n).filter(q => COND(q[4])).length;
  const sig = n => n >= 46 ? 'roof' : JSON.stringify(zonesOf(n).map(q => q.slice(0, 5)));
  /* a level with more zones takes longer to write; a level laid out like the one below it is copied, and goes by quickly */
  const W = LEVELS.map((n, i) => (n >= 46 ? 2 : i && sig(n) === sig(LEVELS[i - 1]) ? .7 : zc(n) + 3));
  const CUM = W.reduce((a, w) => (a.push((a.length ? a[a.length - 1] : 0) + w), a), []), WT = CUM[CUM.length - 1];
  const SURF = 9718, WIN = 2214, SYS = 152, SCHED = 46, ZTOT = typeof ZCOUNT === 'number' ? ZCOUNT : 826;
  const lab = n => n >= 46 ? 'roof' : 'L' + n;
  const surfAt = k => Math.round(SURF * CUM[k] / WT), winAt = k => Math.round(WIN * CUM[k] / WT);
  /* how far the writer has got at f (0..1 of the models step) */
  function at(f) {
    if (f < PH.sched) return { ph: 'sched', k: cl(f / PH.sched), lv: 0, sys: 0 };
    if (f < PH.geo) { const g = (f - PH.sched) / (PH.geo - PH.sched) * WT; let i = 0; while (i < CUM.length && CUM[i] <= g) i++; return { ph: 'geo', lv: i, sys: 0, cur: Math.min(46, i + 1) }; }
    if (f < PH.sys) { const s = (f - PH.geo) / (PH.sys - PH.geo); return { ph: 'sys', lv: 46, sys: Math.floor(s * 47), k: s }; }
    if (f < PH.chk) return { ph: 'chk', lv: 46, sys: 46, k: (f - PH.sys) / (PH.chk - PH.sys) };
    return { ph: 'base', lv: 46, sys: 46, k: (f - PH.chk) / (1 - PH.chk) };
  }
  const _state = m3State;
  m3State = function (f) {
    if (f >= 1) return _state(f);
    const A = at(f), g = A.lv / 46, s = Math.min(1, A.sys / 46), n = A.lv;
    const pass = { mass: n, zones: n, glass: n, shade: n, sys: A.sys };
    const bk = A.ph === 'base' ? A.k : 0, base = [.36, .58, .78, .94].map(t => bk >= t ? 1 : 0);
    return { built: false, p: [g, g, g, A.ph === 'sched' ? A.k : 1, s], pass, base, rings: [], brk: -1, at: A };
  };
  /* what was last written, in the model file's own words */
  function written(A) {
    const n = Math.max(1, Math.min(45, SHOW.ph === 'geo' && A.ph === 'geo' && SHOW.n ? SHOW.n : A.cur || 1)), zs = n < 46 ? zonesOf(n).filter(q => COND(q[4])) : [], per = zs.filter(q => q[6] !== 'I' && q[6] !== 'C'), L = lab(n);
    if (A.ph === 'sched') return [['Schedule:Compact', Math.round(A.k * SCHED) + ' of ' + SCHED], ['Construction', Math.round(A.k * 31) + ' of 31'], ['Material', Math.round(A.k * 58) + ' of 58']];
    if (A.ph === 'geo') return [['Zone', '×' + zs.length + ', on ' + L], ['BuildingSurface:Detailed', '×' + (zs.length * 6)], ['FenestrationSurface:Detailed', '×' + (per.length * 2)], ['Shading:Zone:Detailed', n >= 9 && n <= 42 ? '×' + Math.max(2, Math.round(per.length / 2)) + ', fins' : 'none on ' + L]];
    if (A.ph === 'sys') { const f = Math.max(1, Math.min(45, SHOW.ph === 'sys' && SHOW.n ? SHOW.n : A.sys)); return A.sys >= 46 ? [['Chiller:Electric:EIR', 'CH-1 to CH-3'], ['CoolingTower:VariableSpeed', 'CT-1 to CT-3'], ['PlantLoop', 'chilled water, condenser water']] : [['AirLoopHVAC', 'AHU-' + String(f).padStart(2, '0')], ['AirTerminal:SingleDuct:VAV:Reheat', '×' + Math.max(1, zc(f))], ['Fan:VariableVolume', 'supply, return']]; }
    if (A.ph === 'chk') return [['Surfaces matched', nf(Math.round(cl(A.k * 1.6) * SURF)) + ' of ' + nf(SURF)], ['Zones closed', nf(Math.round(cl(A.k * 1.6 - .3) * ZTOT)) + ' of ' + nf(ZTOT)], ['Floor areas against the drawings', A.k > .8 ? 'agree' : 'checking']];
    return [['Baseline written', ['0°', '90°', '180°', '270°'].filter((_, i) => A.k >= [.36, .58, .78, .94][i]).join(', ') || 'none yet'], ['Glazing', '58% → 40%'], ['Air systems', 'System 8, every floor']];
  }
  function head(f) {
    const A = at(f);
    if (A.ph === 'sched') return 'Building the proposed model. Schedules and constructions first.';
    if (A.ph === 'geo') { const n = SHOW.ph === 'geo' && SHOW.n ? SHOW.n : Math.min(46, A.cur); return `Building the proposed model. Writing ${lab(n)}: ${n >= 46 ? 'roof plant' : zc(n) + ' zones'}; ${nf(A.lv ? surfAt(A.lv - 1) : 0)} surfaces so far.`; }
    if (A.ph === 'sys') { const n = SHOW.ph === 'sys' && SHOW.n ? SHOW.n : Math.max(1, A.sys); return A.sys >= 46 ? 'Building the proposed model. The plant: three chillers, three cooling towers.' : `Building the proposed model. Air systems, AHU-${String(n).padStart(2, '0')} of 45.`; }
    if (A.ph === 'chk') return 'Building the proposed model. Checking the geometry: every surface matched, every zone closed.';
    return 'Deriving the baseline by rule, then writing it once per orientation.';
  }
  const _page = modelsPage;
  modelsPage = function (f) { const r = _page(f); if (f < 1) r.head = head(f); return r; };
  /* While the proposed model is being written, the model view shows the work, not a model that is not there yet:
     the plan being read for the level in hand, with each zone traced on it as it is found (or, for the systems, the
     terminal placed in each zone); one mark per level for what is done; the objects last written. The 3-D model
     is shown only once the geometry check has passed, whole, because a half-written model is not a model. */
  const now = () => (window.performance ? performance.now() : Date.now());
  const sheetOf = n => 'A-1' + String(n <= 12 ? n : n <= 26 ? 13 : n === 27 ? 14 : n <= 32 ? 15 : n <= 34 ? 16 : n <= 42 ? 17 : n <= 44 ? 18 : n === 45 ? 19 : 20).padStart(2, '0');
  const Tx = (x, y, t, sz, w, c, an) => `<text x="${x}" y="${y}" font-size="${sz || 12.5}" font-weight="${w || 400}" fill="${c || '#111'}" text-anchor="${an || 'start'}">${t}</text>`;
  const area = q => Math.abs((q[2] - q[0]) * (q[3] - q[1]));
  function planSvg(n, k, mode, ox, oy, sc) {
    const zs = zonesOf(n), E = r13foot(n), X = x => (ox + (x + 31.6) * sc).toFixed(1), Y = y => (oy + (18 - y) * sc).toFixed(1);
    const rect = (q, a) => `<rect x="${X(q[0])}" y="${Y(q[3])}" width="${((q[2] - q[0]) * sc).toFixed(1)}" height="${((q[3] - q[1]) * sc).toFixed(1)}" ${a}/>`;
    const hatch = `<pattern id="m3h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0V5" stroke="#C4C4C1" stroke-width=".7"/></pattern>`;
    let o = `<defs>${hatch}</defs>` + rect([E[0] - .35, E[1] - .35, E[2] + .35, E[3] + .35], 'fill="#fff" stroke="#6B6B6B" stroke-width="1"') + rect([E[0], E[1], E[2], E[3]], 'fill="none" stroke="#6B6B6B" stroke-width="1"');
    o += `<path d="M${X(E[0])},${(+Y(E[3]) - 14).toFixed(1)}H${X(E[2])}M${X(E[0])},${(+Y(E[3]) - 18).toFixed(1)}v8M${X(E[2])},${(+Y(E[3]) - 18).toFixed(1)}v8" stroke="#8C8C8A" stroke-width=".7"/>` + `<text x="${((+X(E[0]) + +X(E[2])) / 2).toFixed(1)}" y="${(+Y(E[3]) - 18).toFixed(1)}" font-size="10" fill="#8C8C8A" text-anchor="middle">${(E[2] - E[0]).toFixed(1)} m</text>`;
    for (let gx = -24.9; gx <= 25; gx += 8.3) for (let gy = -11.5; gy <= 12; gy += 7.67) o += `<circle cx="${X(gx)}" cy="${Y(gy)}" r="1.3" fill="#B8B8B5"/>`;
    zs.forEach(q => { o += rect(q, `fill="${COND(q[4]) ? 'none' : 'url(#m3h)'}" stroke="#B8B8B5" stroke-width=".7"`); });
    const cond = zs.filter(q => COND(q[4])), m = Math.floor(k * (cond.length + .999)); let cur = null;
    cond.forEach((q, i) => { if (i >= m) return;
      if (mode === 'geo') o += rect(q, `fill="rgba(17,17,17,${i === m - 1 ? .16 : .06})" stroke="#111" stroke-width="${i === m - 1 ? 1.6 : 1}"`);
      else { o += rect(q, 'fill="rgba(17,17,17,.05)" stroke="#111" stroke-width=".8"'); const cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2; o += `<rect x="${(+X(cx) - 3.5).toFixed(1)}" y="${(+Y(cy) - 3.5).toFixed(1)}" width="7" height="7" fill="#111"/>`; }
      cur = q; });
    if (mode === 'sys') { const ah = zs.find(q => q[4] === 'ahu'); if (ah) o += rect(ah, 'fill="none" stroke="#111" stroke-width="2"'); }
    return { svg: o, cur, m, total: cond.length };
  }
  function workView(f, A) {
    const HH = R13.HH, lx = 0, lw = 214, cx = 244, cw = 448, rx = 724, rw = 180; let h = '';
    /* left: what has been made, and the objects last written */
    const made = [['Thermal zones', ZTOT, 1], ['Surfaces', SURF, 0], ['Windows', WIN, 0], ['Systems and plant', SYS, 4], ['Schedules', SCHED, 3]], S = m3State(f), cnt = made.map(m => Math.round(m[1] * S.p[m[2]]));
    h += Tx(lx, 24, nf(cnt[0]), 22, 600) + Tx(lx, 42, 'thermal zones so far, of ' + nf(ZTOT), 11.5, 400, '#6B6B6B');
    h += Tx(lx, 74, 'Made so far', 11.5, 400, '#6B6B6B') + `<path d="M${lx},81.5h${lw}" stroke="#111" stroke-width="1.2"/>`;
    made.forEach((m, i) => { const y = 100 + i * 21; h += Tx(lx, y, m[0]) + Tx(lx + lw, y, nf(cnt[i]), 12.5, 600, '#111', 'end') + `<path d="M${lx},${y + 6.5}h${lw}" stroke="#ECECEA"/>`; });
    h += Tx(lx, 232, 'Last written to the model file', 11.5, 400, '#6B6B6B') + `<path d="M${lx},239.5h${lw}" stroke="#111" stroke-width="1.2"/>`;
    written(A).forEach((r, i) => { const y = 258 + i * 34; h += Tx(lx, y, r[0], 12, 600) + Tx(lx, y + 15, r[1], 11.5, 400, '#6B6B6B') + `<path d="M${lx},${y + 22.5}h${lw}" stroke="#ECECEA"/>`; });
    /* centre: the plan being read, or the systems being connected, or the check */
    if (A.ph === 'geo' || A.ph === 'sys') {
      const want = A.ph === 'geo' ? Math.max(1, Math.min(45, A.cur)) : Math.max(1, Math.min(45, A.sys || 1)), t = now();
      if (SHOW.n !== want && (t - SHOW.t > 260 || SHOW.ph !== A.ph)) { SHOW.n = want; SHOW.t = t; SHOW.ph = A.ph; }
      const n = SHOW.n || want, k = cl((t - SHOW.t) / 240), sc = 6.9, P = planSvg(n, k, A.ph, cx + 4, 58 + (HH - 160 - (Math.max(...zonesOf(n).map(q => q[3]).concat([r13foot(n)[3]])) - Math.min(...zonesOf(n).map(q => q[1]).concat([r13foot(n)[1]]))) * sc) / 2 - (18 - Math.max(...zonesOf(n).map(q => q[3]).concat([r13foot(n)[3]]))) * sc + 10, sc), sh = sheetOf(n);
      h += Tx(cx, 24, A.ph === 'geo' ? `Reading ${lab(n)} from ${sh}` : `Connecting ${lab(n)}: AHU-${String(n).padStart(2, '0')}`, 13, 600) + Tx(cx, 41, A.ph === 'geo' ? 'General arrangement plan; each zone is traced where its walls are, then written' : 'one VAV terminal for each conditioned zone, from the air-side schedules', 11.5, 400, '#6B6B6B');
      h += `<rect x="${cx - 12}" y="58" width="${cw}" height="${HH - 160}" fill="#FAFAF8" stroke="#ECECEA"/>` + P.svg;
      h += Tx(cx - 4, HH - 82, sh + '　' + lab(n), 11, 600, '#8C8C8A') + Tx(cx + cw - 20, HH - 82, 'scale 1:500 on the sheet', 11, 400, '#8C8C8A', 'end');
      if (P.cur) h += Tx(cx, HH - 52, (A.ph === 'geo' ? 'Found: ' : 'Terminal in: ') + P.cur[5], 12.5, 600) + Tx(cx + cw - 20, HH - 52, A.ph === 'geo' ? nf(Math.round(area(P.cur) * 10) / 10) + ' m², ' + P.m + ' of ' + P.total + ' zones on this level' : P.m + ' of ' + P.total + ' terminals', 12.5, 400, '#3D3D3D', 'end');
    } else {
      const rows = written(A); h += Tx(cx, 24, 'Checking the geometry before the model is shown', 13, 600) + Tx(cx, 41, 'a model with an open zone or an unmatched surface would not run, so it is not drawn', 11.5, 400, '#6B6B6B');
      rows.forEach((r, i) => { const y = 92 + i * 44, v = [cl(A.k * 1.6), cl(A.k * 1.6 - .3), A.k > .8 ? 1 : cl(A.k * 1.2)][i]; h += Tx(cx, y, r[0], 12.5, 600) + Tx(cx + cw - 20, y, r[1], 12.5, 400, '#3D3D3D', 'end') + `<rect x="${cx}" y="${y + 9}" width="${cw - 20}" height="2" fill="#ECECEA"/><rect x="${cx}" y="${y + 9}" width="${((cw - 20) * v).toFixed(1)}" height="2" fill="#111"/>`; });
    }
    /* right: one mark per level */
    h += Tx(rx, 24, 'Levels', 13, 600) + Tx(rx, 41, 'one mark each, B3 to the roof', 11.5, 400, '#6B6B6B');
    const LV = [-3, -2, -1].concat(LEVELS), sz = 22, gap = 6, cols = 6;
    LV.forEach((n, i) => { const c = i % cols, r = Math.floor(i / cols), x = rx + c * (sz + gap), y = 62 + r * (sz + gap + 12);
      const geo = n < 1 ? A.ph !== 'sched' : n <= A.lv, sys = n < 1 ? A.sys >= 46 : n <= A.sys, now2 = (A.ph === 'geo' && n === Math.min(46, A.cur)) || (A.ph === 'sys' && n === Math.max(1, A.sys));
      h += `<rect x="${x}.5" y="${y}.5" width="${sz - 1}" height="${sz - 1}" fill="${geo ? '#111' : '#fff'}" stroke="${now2 ? '#111' : geo ? '#111' : '#DADAD8'}" stroke-width="${now2 ? 2 : 1}"/>` + (sys && geo ? `<rect x="${x + 8}" y="${y + 8}" width="6" height="6" fill="#fff"/>` : '') + Tx(x + sz / 2, y + sz + 10, n < 1 ? 'B' + (-n) : n >= 46 ? 'R' : String(n), 9.5, 400, '#8C8C8A', 'middle'); });
    const ly = 62 + Math.ceil(LV.length / cols) * (sz + gap + 12) + 8;
    h += `<rect x="${rx}.5" y="${ly}.5" width="11" height="11" fill="#111"/>` + Tx(rx + 18, ly + 10, 'geometry written', 11.5, 400, '#3D3D3D') + `<rect x="${rx}.5" y="${ly + 20}.5" width="11" height="11" fill="#111"/><rect x="${rx + 4}" y="${ly + 24}" width="4" height="4" fill="#fff"/>` + Tx(rx + 18, ly + 30, 'systems connected', 11.5, 400, '#3D3D3D');
    return `<div class="m3wrap" style="position:relative;width:904px;height:${HH}px"><svg id="m3" viewBox="0 0 904 ${HH}" width="904" height="${HH}" font-family="Instrument Sans,sans-serif" style="display:block;user-select:none">${h}</svg></div>`;
  }
  const _view = m3View;
  m3View = function (f) {
    if (f < 1) { const A = at(f); if (A.ph !== 'base') return workView(f, A); }
    let h = _view(f); if (f >= 1) return h;
    const A = at(f), lx = 728, lw = 176, a = h.indexOf(`<text x="${lx}" y="262"`), b = a < 0 ? -1 : h.indexOf('<g transform="translate(', a);
    if (a >= 0 && b > a) { let o = Tx(lx, 262, 'Last written, baseline', 11.5, 400, '#6B6B6B') + `<path d="M${lx},269.5h${lw}" stroke="#111" stroke-width="1.2"/>`;
      written(A).forEach((r, i) => { const y = 288 + i * 34; o += Tx(lx, y, r[0], 12, 600) + Tx(lx, y + 15, r[1], 11.5, 400, '#6B6B6B') + `<path d="M${lx},${y + 22.5}h${lw}" stroke="#ECECEA"/>`; });
      h = h.slice(0, a) + o + h.slice(b); }
    return h.replace('As designed, being built', 'As designed').replace('laid on floor by floor, pass after pass', 'written and checked, shown whole');
  };
  /* the agent's list says the same thing as the drawing */
  if (typeof feedA === 'function') { const _feed = feedA;
    feedA = function (i, k) { if (i !== 7) return _feed(i, k); const f = cl(k * PH.chk), A = at(f); return written(A).slice(0, 3).map(r => [r[0], r[1]]); }; }
})();
