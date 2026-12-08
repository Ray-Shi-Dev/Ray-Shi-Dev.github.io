const circSvg = (x, y, n, s) => `<g transform="translate(${x},${y})"><circle r="${s * .46}" fill="#fff" stroke="#111" stroke-width="${s > 14 ? 1.4 : 1}"/><text y="${s * .17}" text-anchor="middle" font-size="${s * .48}" font-weight="600" fill="#111" font-family="Instrument Sans,sans-serif">${n}</text></g>`;
/* The guide. Where: a revision cloud and an index circle, as on a drawing. What: one line in a bar under the work area, like a subtitle.
   Nothing is dimmed or covered, and all of it disappears when the guide is off. */
const GUIDE = { on: false, mode: 'off', i: 0, taught: {}, shown: {} };
const GM = [
  { t: () => $('#sheet [data-act="chooseFolder"]') || $('.fdlg [data-n="2614-CYNG"]') || $('#selFolder'), zh: '把專案資料夾指給 enfilade：點「Choose folder」，選 2614-CYNG，再按 Select folder。enfilade 只讀，檔案不離開這台電腦。', en: 'Point enfilade at the project folder: press Choose folder, pick 2614-CYNG, then Select folder. enfilade only reads; nothing leaves this computer.', ok: () => ST.wz >= 1 },
  { t: () => $('#sheet [data-act="wzNext"]'), zh: 'enfilade 先猜每個資料夾的用途，再找出關鍵檔。看一眼，錯的才改，一路按 Continue。', en: 'enfilade guesses what each folder is for and finds the key files. Glance at it, correct only what is wrong, and keep pressing Continue.', ok: () => ST.wz >= 5 },
  { t: () => $('#start'), zh: '按「Start reading」。第一次讀取實際約 40 分鐘，這裡約 20 秒；圓點裡可以調快。', en: 'Press Start reading. The first pass takes about 40 minutes in use and about 20 seconds here; the dot can speed it up.', ok: () => ST.run.on || ST.run.done },
  { t: () => (ST.run.need && !ST.done.a1 ? $('#side .card.nd') : $('#mx') || $('#agent .s.run')), zh: '312 張圖一張一張讀，左欄看得到正在讀哪一張。只有需要判斷的事才會停下來，出現在右邊：選一個答案。', en: '312 sheets are read one by one; the left pane shows which. enfilade stops only where judgement is needed, on the right: choose an answer.', ok: () => ST.done.a1 },
  { t: () => (ST.run.done ? $('#dot') : $('#agent .s.run') || $('#agent .prog')), zh: '第一天結束會有第一個數字：10.8%。讀完以後，點右下角的圓點，切到 4 Dec 看六週後。', en: 'Day one ends with a first number: 10.8%. When the first pass is done, press the dot at the lower right and go to 4 Dec, six weeks on.', ok: () => ST.ch !== 'A' },
  { t: () => (ST.tab !== 'models' ? $('.tab[data-tab="models"]') : $('#modal.on .btn.p') || $('#modal.on .pick') || $('#menu .mi:nth-child(4)') || (ST.rt === 1 ? $('.xbtn[data-act="importDlg"]') : $('.xbtn[data-act="exportMenu"]'))), zh: '每一步都能接回工程師手上：到 Models，Export 選「gbXML, for IES VE」，在自己的軟體改完，再用 Import 匯回來逐項比對。', en: 'Every step can be handed back to the engineer: go to Models, Export as gbXML for IES VE, change it in your own software, then Import it and compare item by item.', ok: () => ST.rt === 2 || ST.rip }];
const GT = { setup: [['#sheet .sec', '這一頁是「上次打開之後」：資料夾多了什麼、enfilade 做了什麼、有什麼在等工程師。每一列都能點到對應的分頁。', 'This page is “since you last opened”: what arrived, what enfilade did, what is waiting. Every row opens its tab.']],
  drawings: [['#sheet .sec svg', '一格是一張圖，共 312 格。游標移上去看縮圖，點下去打開那張圖。顏色越深是越新的版次。', 'One mark is one sheet, 312 in all. Hover for a thumbnail, click to open the sheet. Darker means a newer revision.'], ['#side .card', '需要工程師判斷的事在右欄，每一件都有選項；enfilade 只擬稿，不替工程師送出。', 'What needs the engineer is on the right, each with options; enfilade drafts and never sends for the engineer.']],
  inputs: [['#sheet .sec', '每一個輸入值都有出處。點任何一個來源標籤，會打開那張圖並圈出讀到數字的位置。', 'Every input has a source. Click any source tag to open the sheet with the spot outlined.']],
  models: [['#m3', '模型是用樓層和平面尺寸算出來的：拖著轉、點任一面看那個區的值。基準模型由規則推出來，不是另外建的。', 'The model is computed from the floors and the plate: drag to turn, click a face for that zone. The baseline is derived by rule, not built by hand.'], ['.xbar', 'Export 把這一步交到工程師自己的軟體；Import 把改過的檔案帶回來，enfilade 逐項比對。', 'Export hands this step to the engineer’s own software; Import brings the changed file back and enfilade compares item by item.']],
  runs: [['#sheet .sec', '每一次模擬都記下改了什麼、數字為什麼動。下面那張圖是一年 8,760 小時，可以換成照明、風機、溫度。', 'Each run records what changed and why the number moved. The picture below is the 8,760 hours of a year; switch it to lighting, fans or temperature.']],
  results: [['#sheet .sec', '節能從哪裡來，一個用途一列。上方可以切到「Options」，看哪個方案補得上目標。', 'Where the saving comes from, one end use per row. Switch to Options above to see which measure closes the gap.']],
  compliance: [['#sheet .sec', '243 條逐條核對。enfilade 能判斷的自己核，不能判斷的列給工程師，附上條文在問什麼。', '243 provisions, checked one by one. What enfilade can judge it checks; the rest are listed for the engineer with what the provision asks.']],
  submittal: [['.xv, #sheet .sec', '這是工程師自己那份 Calculator，照它在試算表裡的樣子。黑線是 enfilade 寫的，空心是工程師填的，橘色是還沒填的。點一格看出處。', 'This is the engineer’s own calculator, laid out as in the spreadsheet. A black bar is written by enfilade, a hollow one typed by the engineer, orange is still open. Click a cell for its source.']],
  review: [['#sheet .sec svg, #sheet .sec', '每一則審查意見連到「回覆還缺什麼」，再連到「工程師要做什麼」。點任一則看證據和草稿回覆。', 'Each comment is linked to what its reply still needs, and to what the engineer does. Click one for its evidence and draft reply.']],
  log: [['#sheet .sec', '每一個決定都記下是誰做的、什麼時候。之後任何數字都能追回來。', 'Every decision is logged with who made it and when, so any number can be traced back later.']] };
const HINTS = [['mark', '#sheet svg rect[data-no]:not([fill="none"]), #sheet svg rect[id^="c-"]', '點一格：打開那張圖', 'Click a mark: opens that sheet'], ['chip', '#sheet .src, #side .src', '點來源：打開出處，圈出位置', 'Click a source: opens it at the spot'], ['face', '#m3 [data-fl]', '點一面：看那個區', 'Click a face: shows that zone'], ['cell', '.xv td[data-x]', '點一格：這個數字從哪來', 'Click a cell: where the number is from'],
  ['row', '#sheet [data-sel], #sheet [data-cm2], #sheet .rowl[data-tab]', '點一列：打開它', 'Click a row: opens it'], ['seg', '#sheet .seg span:not(.on)', '切換：同一份資料換個看法', 'Switch: the same data, another view'], ['opt', '#side .opt', '選一個答案，再按下面的按鈕', 'Pick an answer, then the button below']];
function gScale() { const w = $('#win'); return w.getBoundingClientRect().width / w.offsetWidth; }
function gRect(el) { const w = $('#win').getBoundingClientRect(), r = el.getBoundingClientRect(), s = gScale(); return { x: (r.left - w.left) / s, y: (r.top - w.top) / s, w: r.width / s, h: r.height / s }; }
function guideStep() {
  if (GUIDE.mode === 'ask') return { ask: true, zh: '第一次看 enfilade？從選資料夾開始，全程大約兩分鐘。', en: 'New to enfilade? It starts with choosing a folder and takes about two minutes.' };
  if (GUIDE.mode === 'main') { while (GUIDE.i < GM.length && GM[GUIDE.i].ok()) GUIDE.i++; if (GUIDE.i >= GM.length) return { end: true, zh: '走完了：全流程，而且每一步都能接回工程師手上。其他分頁可以自己逛，導覽開著時每頁會有一兩句說明。', en: 'That is the whole path: the full workflow, with every step open to the engineer. Look around the other tabs; with the guide on, each has a line or two.' }; const g = GM[GUIDE.i]; return { n: GUIDE.i + 1, of: GM.length, t: g.t(), zh: g.zh, en: g.en, main: true }; }
  if (GUIDE.mode === 'tab') { const L0 = GT[ST.tab] || []; if (!L0.length) return null; const i = Math.min(GUIDE.ti || 0, L0.length - 1), g = L0[i]; return { n: i + 1, of: L0.length, t: $(g[0]), zh: g[1], en: g[2], tabm: true }; }
  return null;
}
function guidePlace() {
  const cl = $('#cloud'), bar = $('#capbar'), work = $('.work'); if (!cl) return; const st = GUIDE.on || GUIDE.mode === 'ask' ? guideStep() : null;
  work.classList.toggle('cap', !!st); bar.style.display = st ? 'flex' : 'none'; cl.style.display = st ? 'block' : 'none'; $$('.gtag').forEach(t => t.remove()); if (!st) { cl.innerHTML = ''; return; }
  const btn = (a, t, p) => `<span class="gb${p ? ' p' : ''}" data-g="${a}">${t}</span>`, tri = n => `<svg width="30" height="30" viewBox="-15 -15 30 30" style="flex:none">${circSvg(0, 0, n, 24).replace(/<g transform="translate\(0,0\)">|<\/g>/g, '')}</svg>`;
  const key = [GUIDE.mode, GUIDE.i, GUIDE.ti, ST.tab, DEMO.lang, st.n].join('|');
  if (bar.dataset.k !== key) { bar.dataset.k = key; bar.innerHTML = `${tri(st.ask ? '?' : st.end ? '✓' : st.n)}<b>${st.ask || st.end ? L('導覽', 'Guide') : L('導覽', 'Guide') + ' ' + st.n + ' / ' + st.of}</b><span class="gt">${L(st.zh, st.en)}</span><span class="gbs">${st.ask ? btn('main', L('帶我走一遍　6 步', 'Walk me through, 6 steps'), 1) + btn('film', L('看 60 秒影片', 'Watch the 60-second film')) + btn('self', L('自己逛', 'Look around myself')) : st.end ? btn('tabs', L('好', 'OK'), 1) + btn('off', L('關掉導覽', 'Turn the guide off')) : st.tabm ? (st.of > 1 ? btn('prev', L('上一句', 'Back')) + btn('next', L('下一句', 'Next'), 1) : '') + btn('off', L('關掉導覽', 'Turn the guide off')) : btn('off', L('關掉導覽', 'Turn the guide off'))}</span><i class="gl">${L('只在導覽時出現', 'only while the guide is on')}</i>`; }
  let h = '';
  if (st.t && st.t.getClientRects().length) { const r = gRect(st.t), W = $('#win').offsetWidth, H = $('#win').offsetHeight, p = 7, x = Math.max(4, r.x - p), y = Math.max(4, r.y - p), w = Math.min(W - x - 4, r.w + 2 * p), hh = Math.min(H - y - 4, r.h + 2 * p);
    if (w > 6 && hh > 6) h += `<path d="${cloudPath(x, y, w, hh, Math.max(4, Math.min(8, Math.min(w, hh) / 5)))}" fill="none" stroke="#111" stroke-width="1.5"/>` + circSvg(Math.min(W - 16, x + w + 13), Math.max(16, y - 2), st.n || '', 22); }
  cl.setAttribute('viewBox', `0 0 ${$('#win').offsetWidth} ${$('#win').offsetHeight}`); cl.innerHTML = h;
  if (GUIDE.on && !st.ask && !$('#modal.on')) { let shown = 0; HINTS.forEach(([k, sel, zh, en]) => { if (GUIDE.taught[k] || shown >= 2) return; const el = $$(sel).find(e => { const r = e.getBoundingClientRect(), s = $('#sheet').getBoundingClientRect(); return r.width > 0 && r.top > s.top + 40 && r.bottom < innerHeight - 140; }); if (!el) return; const r = gRect(el), t = document.createElement('div'); t.className = 'gtag'; t.textContent = L(zh, en); const tw = t.textContent.length * (DEMO.lang === 'zh' ? 13.5 : 7.2) + 20, Wn = $('#win').offsetWidth; t.style.left = (r.x + r.w + 10 + tw > Wn - 8 ? Math.max(8, r.x - tw - 10) : r.x + r.w + 10) + 'px'; t.style.top = (r.y + r.h / 2 - 11) + 'px'; $('#win').appendChild(t); shown++; }); }
}
function guideSet(v) { GUIDE.on = v; GUIDE.mode = v ? (ST.ch === 'A' && !ST.run.done && !GUIDE.walked ? 'main' : 'tab') : 'off'; GUIDE.ti = 0; if (v) GUIDE.taught = {}; DEMO.asked = true; dsave(); guidePlace(); }
function tourShow() {} function tourHide() {}
function guideBoot() {
  if (!DEMO.asked) GUIDE.mode = 'ask';
  $('#capbar').addEventListener('click', e => { const el = e.target.closest('[data-g]'); if (!el) return; const g = el.dataset.g;
    if (g === 'main') { DEMO.asked = true; dsave(); GUIDE.on = true; GUIDE.mode = 'main'; GUIDE.i = 0; } else if (g === 'film') { playFilm(); } else if (g === 'self' || g === 'off') { DEMO.asked = true; dsave(); GUIDE.on = false; GUIDE.mode = 'off'; }
    else if (g === 'tabs') { GUIDE.walked = true; GUIDE.mode = 'tab'; GUIDE.ti = 0; } else if (g === 'next') GUIDE.ti = Math.min((GT[ST.tab] || []).length - 1, (GUIDE.ti || 0) + 1); else if (g === 'prev') GUIDE.ti = Math.max(0, (GUIDE.ti || 0) - 1);
    renderBar(); guidePlace(); });
  document.addEventListener('click', e => { HINTS.forEach(([k, sel]) => { if (e.target.closest(sel)) GUIDE.taught[k] = true; }); }, true);
  let lastTab = ''; setInterval(() => { if (GUIDE.mode === 'tab' && lastTab !== ST.ch + ST.tab) { lastTab = ST.ch + ST.tab; GUIDE.ti = 0; } if (GUIDE.on || GUIDE.mode === 'ask') guidePlace(); }, 220);
  guidePlace();
}
/* what can be clicked: a preview on hover, and once per page the page shows its hand */
function peekShow(el, e) {
  const no = el.dataset.no || (el.id || '').replace(/^c-/, ''); if (!/^[A-Z]+-\d+$/.test(no)) return; let p = $('#peek'); if (!p) { p = document.createElement('div'); p.id = 'peek'; $('#win').appendChild(p); }
  if (p.dataset.no !== no) { const b = DRW.body(no), rv = b.sh[2]; p.dataset.no = no; p.innerHTML = `<div class="pk">${DRW.svg(no, { w: 150, thumb: true })}</div><div><b>${no}　Rev ${'ABC'[rv]}</b><br><span>${b.title}</span><br><em>${['issue 1, 25 Oct', 'revised 20 Nov, issue 2', 'revised 27 Nov, issue 3'][ST.ch === 'A' ? 0 : rv]}</em><div>Click to open the sheet</div></div>`; }
  const r = gRect(el), W = $('#win').offsetWidth; p.style.display = 'flex'; p.style.left = Math.min(W - 350, r.x + 16) + 'px'; p.style.top = (r.y + r.h + 10) + 'px';
}
document.addEventListener('mouseover', e => { const el = e.target.closest && e.target.closest('#sheet svg rect[data-no], #sheet svg rect[id^="c-"]'); if (el && el.getAttribute('fill') !== 'none') peekShow(el, e); else { const p = $('#peek'); if (p) p.style.display = 'none'; } });
document.addEventListener('click', () => { const p = $('#peek'); if (p) p.style.display = 'none'; }, true);
const _renderAllG = renderAll;
renderAll = function (keep) { _renderAllG(keep); const p = $('#peek'); if (p) p.style.display = 'none';
  $$('#sheet .sec header span').forEach(s => { if (/click any mark/.test(s.textContent)) s.innerHTML = HOT + '312 marks, each opens its sheet'; });
  const k = ST.ch + ST.tab, has = $('#sheet .sec'); if (has && !GUIDE.shown[k] && !(ST.ch === 'A' && !ST.run.done)) { GUIDE.shown[k] = 1; const w = $('#win'); w.classList.add('hotonce'); setTimeout(() => w.classList.remove('hotonce'), 1300); }
  guidePlace(); };
