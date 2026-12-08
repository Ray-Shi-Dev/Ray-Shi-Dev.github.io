/* The demo layer. One floating dot holds everything that is about the demo and not about enfilade:
   the four dates, the guide, the language of the guide, size, speed, the film, starting over. */
const DEMO = { lang: 'zh', zoom: 1, speed: 1, hot: false, asked: false, side: 'r', y: 0, open: false };
/* Address parameters, so a page that embeds the demo never has to edit this file:
   ?lang=en or ?lang=zh sets the language of the guide and the dot (it wins over what was stored);
   ?embed=1 is for an iframe: settings are kept under their own storage key, and the page never scrolls inside the frame. */
const QS = new URLSearchParams(location.search), EMBED = QS.get('embed') === '1', DKEY = EMBED ? 'enfilade-demo-embed' : 'enfilade-demo';
try { const s = JSON.parse(localStorage.getItem(DKEY) || '{}'); ['lang', 'zoom', 'asked'].forEach(k => { if (k in s) DEMO[k] = s[k]; }); } catch (e) { /* storage may be closed; then every visit is a first visit */ }
if (QS.get('lang') === 'en' || QS.get('lang') === 'zh') DEMO.lang = QS.get('lang');
if (EMBED) document.documentElement.classList.add('embed');
document.documentElement.lang = DEMO.lang === 'zh' ? 'zh-Hant' : 'en';
const dsave = () => { try { localStorage.setItem(DKEY, JSON.stringify({ lang: DEMO.lang, zoom: DEMO.zoom, asked: DEMO.asked })); } catch (e) { /* same */ } };
const L = (zh, en) => DEMO.lang === 'zh' ? zh : en;
const dnote = (zh, en) => `<p class="dnote">${L(zh, en)}</p>`;
const MOMS = [['A', '25 Oct', '第一天', 'Day one'], ['B', '4 Dec', '第六週', 'Week six'], ['C', '16 Dec', '送審前', 'Before submittal'], ['D', '12 Jan', '意見回來', 'Comments back']];
const STAT_EN = { '計畫中': 'Planned', '部分可用': 'Partly working', '今天可用': 'Works today' };
function dotSvg() {
  const cur = 'ABCD'.indexOf(ST.ch), tk = [-144, -108, -72, -36].map((a, i) => `<circle cx="${(24 + 17 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(24 + 17 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="1.8" fill="#fff" opacity="${i === cur ? 1 : .38}"/>`).join('');
  return `<svg width="48" height="48" viewBox="0 0 48 48"><circle cx="24" cy="24" r="9.5" fill="none" stroke="#fff" stroke-width="1.5" opacity=".9"/><circle cx="24" cy="24" r="4.6" fill="#fff"/>${tk}</svg>`;
}
function dotPanel() {
  const cur = 'ABCD'.indexOf(ST.ch), tg = on => `<span class="tg${on ? ' on' : ''}"><i></i></span>`, sg = (k, opts, v) => `<span class="sg">${opts.map(o => `<b data-${k}="${o[0]}" class="${String(o[0]) === String(v) ? 'on' : ''}">${o[1]}</b>`).join('')}</span>`;
  const row = (d, a, b) => `<div class="rw2"${d ? ` data-d="${d}"` : ''}><span>${a}</span>${b}</div>`;
  return `<div class="dh"><b>${L('示範控制', 'Demo controls')}</b><span>${L('不屬於 enfilade 本身', 'not part of enfilade')}</span></div>
  <div class="tl">${MOMS.map((m, i) => `<div data-m="${m[0]}" class="${i === cur ? 'on' : i < cur ? 'past' : ''}"><b>${m[1]}</b><i></i><span>${L(m[2], m[3])}</span></div>`).join('')}</div>
  ${row('guide', L('導覽', 'Guide'), tg(GUIDE.on))}${row('', L('語言', 'Language'), sg('lang', [['zh', '中文'], ['en', 'English']], DEMO.lang))}
  ${row('hot', L('顯示可以點的地方', 'Show what can be clicked'), tg(DEMO.hot))}${row('', L('畫面大小', 'Size'), sg('zoom', [[1, '100%'], [1.1, '110%'], [1.25, '125%']], DEMO.zoom))}
  ${row('', L('速度', 'Speed'), sg('speed', [[.5, L('慢', 'slow')], [1, L('正常', 'normal')], [3, L('快', 'fast')]], DEMO.speed))}
  ${ST.ch === 'A' && ST.run.on ? row('skip', L('直接跳到讀完', 'Skip to the end of the first pass'), '<em>›</em>') : ''}
  ${row('film', L('60 秒影片', 'The 60-second film'), `<em>${L('播放', 'play')}</em>`)}${row('reset', L('從頭重來', 'Start over'), `<em>${L('回到 25 Oct', 'back to 25 Oct')}</em>`)}
  <div class="df">${L('專案與數字皆為虛構。', 'The project and every number are invented.')}</div>`;
}
function placeDot() {
  const d = $('#dot'), p = $('#dotp'); if (!d) return; if (!DEMO.y) DEMO.y = innerHeight - 176;
  DEMO.y = Math.max(10, Math.min(innerHeight - 58, DEMO.y)); d.style.top = DEMO.y + 'px'; d.style.left = (DEMO.side === 'r' ? innerWidth - 62 : 14) + 'px';
  p.style.left = (DEMO.side === 'r' ? innerWidth - 330 - 18 : 18) + 'px'; p.style.top = ''; p.style.bottom = '';
  const ph = p.offsetHeight || 420; let top = DEMO.y - ph - 10; if (top < 10) top = Math.min(innerHeight - ph - 10, DEMO.y + 58); p.style.top = Math.max(10, top) + 'px';
}
let idleT = 0;
function dotWake() { const d = $('#dot'); d.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => { if (!DEMO.open) d.classList.add('idle'); }, 4000); }
function dotOpen(on) { DEMO.open = on; const p = $('#dotp'); p.classList.toggle('on', on); if (on) { p.innerHTML = dotPanel(); placeDot(); } dotWake(); }
function setLang(l) { DEMO.lang = l; dsave(); document.documentElement.lang = l === 'zh' ? 'zh-Hant' : 'en'; renderAll(true); }
function playFilm() { modal(dlgHead(L('60 秒影片', 'The 60-second film'), L('數字為虛構', 'invented numbers')) + `<div class="bd" style="padding:0;line-height:0"><video src="video/enfilade-demo-60s-${DEMO.lang}.mp4" controls autoplay style="width:100%;display:block;background:#000"></video></div>`, 'w'); }
renderBar = function () {
  const d = $('#dot'); if (d) d.innerHTML = dotSvg(); if (DEMO.open) $('#dotp').innerHTML = dotPanel();
  $('.top .quiet').innerHTML = `<b>${L('示範', 'Demo')}</b>${L('專案與數字皆為虛構', 'The project and every number are invented')}<i>Not affiliated with USGBC</i>`;
  $('#win').classList.toggle('hot', DEMO.hot);
};
fit = function () {
  const z = DEMO.zoom * Math.min(1, innerWidth / 1600), st = $('#stage');   // pages are drawn for a window at least 1,600 wide; a narrower one shows the same layout slightly smaller, never cut off
  st.style.zoom = z; st.style.width = innerWidth / z + 'px'; st.style.height = innerHeight / z + 'px';
  const h = innerHeight / z, w = $('#win'); w.classList.toggle('short', h < 1000); w.classList.toggle('tiny', h < 880); placeDot();
  if (typeof guidePlace === 'function') guidePlace();
};
exportMenu = function (el) {
  const m = $('#menu'), r = el.getBoundingClientRect(), wn = $('#win'), w = wn.getBoundingClientRect(), s = w.width / wn.offsetWidth;
  m.innerHTML = `<div class="mh">Export from ${NAME[ST.tab]}, into its own folder. Your files are not touched.</div>` + EXP[ST.tab].map((e, i) => `<div class="mi" data-act="export" data-i="${i}"><i class="ty">${e[0]}</i><b>${e[1]}</b><span>${e[2]}</span></div>`).join('');
  m.style.display = 'block'; m.style.left = Math.max(8, (r.right - w.left) / s - 450) + 'px'; m.style.top = ((r.bottom - w.top) / s + 6) + 'px';
};
function dotBoot() {
  const d = document.createElement('div'); d.id = 'dot'; const p = document.createElement('div'); p.id = 'dotp'; document.body.append(p, d);
  let drag = null;
  d.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: false }; d.setPointerCapture(e.pointerId); dotWake(); });
  d.addEventListener('pointermove', e => { if (!drag) return; if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 6) drag.moved = true; if (drag.moved) { d.style.left = e.clientX - 24 + 'px'; d.style.top = e.clientY - 24 + 'px'; if (DEMO.open) dotOpen(false); } });
  d.addEventListener('pointerup', e => { if (!drag) return; if (drag.moved) { DEMO.side = e.clientX > innerWidth / 2 ? 'r' : 'l'; DEMO.y = e.clientY - 24; placeDot(); } else dotOpen(!DEMO.open); drag = null; });
  d.addEventListener('pointerenter', dotWake);
  p.addEventListener('click', e => {
    const q = s => e.target.closest(s); let el; e.stopPropagation(); dotWake();
    if ((el = q('[data-m]'))) { dotOpen(false); return setCh(el.dataset.m); }
    if ((el = q('[data-lang]'))) return setLang(el.dataset.lang);
    if ((el = q('[data-zoom]'))) { DEMO.zoom = +el.dataset.zoom; dsave(); fit(); renderBar(); return placeDot(); }
    if ((el = q('[data-speed]'))) { DEMO.speed = +el.dataset.speed; return renderBar(); }
    if ((el = q('[data-d]'))) { const k = el.dataset.d;
      if (k === 'guide') { guideSet(!GUIDE.on); return renderBar(); }
      if (k === 'hot') { DEMO.hot = !DEMO.hot; return renderBar(); }
      if (k === 'skip') { dotOpen(false); return SA.runSkip(); }
      if (k === 'film') { dotOpen(false); return playFilm(); }
      if (k === 'reset') { try { localStorage.removeItem(DKEY); } catch (x) { /* nothing to clear */ } return location.reload(); } }
  });
  document.addEventListener('click', e => { if (DEMO.open && !e.target.closest('#dot,#dotp')) dotOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Alt' && !DEMO.hot) $('#win').classList.add('hot'); });
  document.addEventListener('keyup', e => { if (e.key === 'Alt') $('#win').classList.toggle('hot', DEMO.hot); });
  dotWake(); placeDot();
}
