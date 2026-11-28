// Phone layer. Desktop never sees these controls: every element added here is hidden above 860px in site.css.
//   rails     swipeable project and toolkit rows with a position readout
//   timeline  roles collapse to title and years; tap Details for the description
//   lists     long certificate and service lists show three, then Show all
//   code      the featured case leads with its chart; the code change opens on demand
//   dock      a thumb-reach bar with section links and Email, shown after the hero
(() => {
  const pad = n => String(n).padStart(2, '0');

  document.querySelectorAll('.sw-list, .pl-grid, .toolkit').forEach(rail => {
    const n = rail.children.length;
    if (n < 2) return;
    rail.classList.add('m-rail');
    const bar = document.createElement('div');
    bar.className = 'm-dots'; bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = `<span class="m-count">01 / ${pad(n)}</span><span class="m-track"><i></i></span><span class="m-hint">Swipe</span>`;
    rail.after(bar);
    const fill = bar.querySelector('i'), count = bar.querySelector('.m-count');
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth, f = max > 0 ? rail.scrollLeft / max : 0;
      fill.style.transform = `scaleX(${(1 / n + (1 - 1 / n) * f).toFixed(3)})`;
      count.textContent = `${pad(Math.round(f * (n - 1)) + 1)} / ${pad(n)}`;
      if (rail.scrollLeft > 8) bar.classList.add('used');
    };
    rail.addEventListener('scroll', update, { passive: true });
    update();
  });

  document.querySelectorAll('.tl').forEach((tl, i) => {
    const text = tl.querySelector('.tl-text');
    if (!text) return;
    text.id = text.id || `tl-text-${i}`;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'tl-more'; btn.setAttribute('aria-controls', text.id);
    const set = open => { tl.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); btn.innerHTML = `<span>${open ? 'Less' : 'Details'}</span><i aria-hidden="true"></i>`; };
    set(!tl.previousElementSibling);
    btn.addEventListener('click', () => set(!tl.classList.contains('is-open')));
    text.before(btn);
  });

  document.querySelectorAll('.about-side .pairs').forEach(ul => {
    const n = ul.children.length;
    if (n <= 3) return;
    ul.classList.add('m-clip');
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'm-showall'; btn.textContent = `Show all ${n}`;
    btn.addEventListener('click', () => { ul.classList.remove('m-clip'); btn.remove(); });
    ul.after(btn);
  });

  const ev = document.querySelector('.lead-evidence');
  if (ev && ev.querySelector('.diff-switch')) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'btn m-code'; btn.setAttribute('aria-expanded', 'false');
    btn.textContent = 'Show the code change';
    btn.addEventListener('click', () => {
      const open = ev.classList.toggle('code-open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Hide the code change' : 'Show the code change';
    });
    ev.appendChild(btn);
  }

  const dock = document.querySelector('.dock');
  if (dock) {
    const hero = document.querySelector('.hero'), cta = document.querySelector('.contact .hero-cta');
    const show = () => {
      const past = hero ? hero.getBoundingClientRect().bottom < innerHeight * 0.4 : scrollY > 120;
      let covered = false;
      if (cta) { const r = cta.getBoundingClientRect(); covered = r.top < innerHeight && r.bottom > 0; }
      dock.classList.toggle('is-on', past && !covered);
    };
    let ticking = false;
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; show(); }); } }, { passive: true });
    addEventListener('resize', show);
    show();
    dock.querySelectorAll('a[href^="/"]').forEach(a => { if (a.pathname === location.pathname && !a.hash) a.classList.add('is-here'); });
    const links = [...dock.querySelectorAll('[data-sec]')];
    const secs = ['work', 'experience', 'about', 'contact'].map(id => document.getElementById(id)).filter(Boolean);
    if (secs.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.classList.toggle('is-here', a.dataset.sec === en.target.id));
      }), { rootMargin: '-45% 0px -50% 0px' });
      secs.forEach(s => io.observe(s));
    }
  }
})();
