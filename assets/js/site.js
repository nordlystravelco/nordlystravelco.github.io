import { $, $$, reduced, root, toast, shareLinks } from './util.js';
import { initCart } from './cart.js';

const page = document.body.dataset.page;

/* ---------- ready / hero entrance ---------- */
requestAnimationFrame(() => setTimeout(() => document.body.classList.add('is-ready'), 60));

/* ---------- navigation ---------- */
const nav = $('[data-nav]');
const forceSolid = nav?.hasAttribute('data-solid');
const onScroll = () => {
  if (!nav) return;
  const y = window.scrollY;
  const threshold = (document.querySelector('.hero')?.offsetHeight || 400) - 80;
  nav.classList.toggle('nav--solid', forceSolid || y > Math.min(threshold, 520));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const menuBtn = $('[data-menu]');
menuBtn?.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  $('#mobile-menu').setAttribute('aria-hidden', !open);
});
$$('#mobile-menu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
$$('[data-reveal], .img-reveal, .lines:not(.hero .lines), .bar').forEach(el => io.observe(el));
$$('.bar').forEach(el => io.observe(el.parentElement));

/* ---------- hero video ---------- */
$$('video[autoplay]').forEach(v => {
  if (reduced) { v.removeAttribute('autoplay'); v.pause(); }
  const vo = new IntersectionObserver(([e]) => { if (reduced) return; e.isIntersecting ? v.play().catch(() => {}) : v.pause(); });
  vo.observe(v);
});
const vt = $('[data-video-toggle]');
if (vt) {
  const v = $('[data-hero-video]');
  const setIcon = () => {
    vt.innerHTML = v.paused ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>' : '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
    vt.setAttribute('aria-label', v.paused ? 'Play background video' : 'Pause background video');
  };
  vt.addEventListener('click', () => { v.paused ? v.play() : v.pause(); setIcon(); });
  v.addEventListener('play', setIcon); v.addEventListener('pause', setIcon);
}

/* ---------- scroll-driven text (Apple-style word highlight) ---------- */
const scrollTexts = $$('[data-scrolltext]').map(el => {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map(w => `<span class="w">${w}</span> `).join('');
  return { el, spans: [...el.querySelectorAll('.w')] };
});

/* ---------- zoom-on-scroll section ---------- */
const zoomer = $('[data-zoomer]');

let ticking = false;
function onFrame() {
  ticking = false;
  const vh = innerHeight;
  scrollTexts.forEach(({ el, spans }) => {
    const r = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const n = Math.round(p * spans.length);
    spans.forEach((s, i) => s.classList.toggle('on', reduced || i < n));
  });
  if (zoomer) {
    const r = zoomer.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
    const e = 1 - Math.pow(1 - p, 2);
    const m = zoomer.querySelector('.zoomer__media');
    m.style.setProperty('--ci', `${(1 - e) * 18}%`);
    m.style.setProperty('--cx', `${(1 - e) * 22}%`);
    m.style.setProperty('--cr', `${(1 - e) * 14}px`);
    m.style.setProperty('--zs', `${1.25 - e * 0.25}`);
    zoomer.querySelector('.zoomer__txt').style.setProperty('--zt', Math.max(0, (p - 0.45) * 2.2).toFixed(3));
  }
  const bar = $('[data-reading-bar]');
  if (bar) {
    const art = $('[data-article]');
    const r = art.getBoundingClientRect();
    bar.style.width = Math.min(100, Math.max(0, (-r.top + vh * 0.3) / r.height * 100)) + '%';
  }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }, { passive: true });
addEventListener('resize', onFrame);
onFrame();

/* ---------- table of contents highlight ---------- */
const toc = $('[data-toc]');
if (toc) {
  const links = $$('a', toc);
  const heads = links.map(a => $(a.getAttribute('href')));
  const to = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-20% 0px -70% 0px' });
  heads.forEach(h => h && to.observe(h));
}

/* ---------- draggable rails ---------- */
$$('[data-rail]').forEach(rail => {
  let down = false, sx = 0, sl = 0, moved = false;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 5) { moved = true; rail.classList.add('dragging'); }
    rail.scrollLeft = sl - dx;
  });
  addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => rail.classList.remove('dragging'), 0); });
  rail.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  const sec = rail.closest('section');
  const step = () => rail.firstElementChild?.getBoundingClientRect().width + 20 || 300;
  $('[data-rail-prev]', sec)?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
  $('[data-rail-next]', sec)?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
});

/* ---------- tabs ---------- */
$$('[role="tablist"]').forEach(list => {
  const tabs = $$('[role="tab"]', list);
  const scope = list.parentElement;
  const select = t => {
    tabs.forEach(x => x.setAttribute('aria-selected', x === t));
    $$('[data-panel]', scope).forEach(p => { p.hidden = p.dataset.panel !== t.dataset.tab; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); select(n); }
    });
  });
});

/* ---------- lightbox ---------- */
let lb;
document.addEventListener('click', e => {
  const t = e.target.closest('[data-lightbox]');
  if (!t) return;
  const all = $$('[data-lightbox]');
  let idx = all.indexOf(t);
  if (!lb) {
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = `<img alt=""><p class="lightbox__cap"></p>
      <button class="icon-btn" style="top:16px;right:16px" data-x aria-label="Close">✕</button>
      <button class="icon-btn" style="left:12px;top:50%" data-p aria-label="Previous photo">‹</button>
      <button class="icon-btn" style="right:12px;top:50%" data-n aria-label="Next photo">›</button>`;
    document.body.appendChild(lb);
    lb.addEventListener('click', ev => {
      if (ev.target === lb || ev.target.closest('[data-x]')) close();
      if (ev.target.closest('[data-p]')) show(-1);
      if (ev.target.closest('[data-n]')) show(1);
    });
    document.addEventListener('keydown', ev => {
      if (!lb.classList.contains('open')) return;
      if (ev.key === 'Escape') close();
      if (ev.key === 'ArrowLeft') show(-1);
      if (ev.key === 'ArrowRight') show(1);
    });
  }
  function show(d) {
    const list = $$('[data-lightbox]');
    idx = (idx + d + list.length) % list.length;
    const el = list[idx];
    lb.querySelector('img').src = el.dataset.lightbox;
    lb.querySelector('img').alt = el.dataset.cap || '';
    lb.querySelector('.lightbox__cap').textContent = el.dataset.cap || '';
  }
  function close() { lb.classList.remove('open'); }
  show(0);
  lb.classList.add('open');
  lb.querySelector('[data-x]').focus();
});

/* ---------- share widgets ---------- */
document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-share] > button');
  $$('.share-menu.open').forEach(m => { if (!btn || m !== btn.nextElementSibling) { m.classList.remove('open'); m.previousElementSibling.setAttribute('aria-expanded', 'false'); } });
  if (btn) {
    const wrap = btn.parentElement;
    const menu = btn.nextElementSibling;
    const url = wrap.dataset.url || location.href.split('#')[0];
    const links = shareLinks(url, wrap.dataset.title || document.title, wrap.dataset.text || '');
    $$('a[data-act]', menu).forEach(a => { a.href = links[a.dataset.act]; });
    const r = btn.getBoundingClientRect();
    menu.classList.toggle('down', r.top < 300);
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    return;
  }
  const copy = e.target.closest('[data-act="copy"]');
  if (copy) {
    const wrap = copy.closest('[data-share]');
    const url = wrap.dataset.url || location.href.split('#')[0];
    try { await navigator.clipboard.writeText(url); toast('Link copied — ready to share'); }
    catch { prompt('Copy this link:', url); }
  }
});

/* ---------- 3D tilt on cards ---------- */
if (!reduced && matchMedia('(hover: hover)').matches) {
  $$('[data-tilt]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1200px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateZ(0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ---------- newsletter (demo) ---------- */
$$('[data-newsletter]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const input = f.querySelector('input');
  if (!input.checkValidity() || !input.value) { toast('Please enter a valid email address'); input.focus(); return; }
  input.value = '';
  toast('Thanks! (Demo — no email was stored or sent.)');
}));

/* ---------- stories, reels ---------- */
document.addEventListener('click', async e => {
  const s = e.target.closest('[data-story]');
  const r = e.target.closest('[data-reel]');
  const rs = e.target.closest('[data-reel-src]');
  if (!s && !r && !rs) return;
  const m = await import('./stories.js');
  if (s) m.openStory(s.dataset.story);
  else if (r) m.openReel(r.dataset.reel);
  else m.openSingleReel(rs.dataset.reelSrc, rs.dataset.reelTitle);
});
if (matchMedia('(hover: hover)').matches) {
  $$('[data-reel]').forEach(card => {
    let v;
    card.addEventListener('mouseenter', async () => {
      if (reduced) return;
      const { DATA } = await import('./data.js');
      const reel = DATA.reels.find(x => x.id === card.dataset.reel);
      if (!v) {
        v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
        v.src = DATA.videos[reel.video];
        card.insertBefore(v, card.children[1]);
      }
      v.play().then(() => card.classList.add('playing')).catch(() => {});
    });
    card.addEventListener('mouseleave', () => { if (v) { v.pause(); card.classList.remove('playing'); } });
  });
}

/* ---------- 3D maps (lazy) ---------- */
const explorer = $('[data-explorer]');
if (explorer) {
  import('./route-ui.js').then(m => m.mountExplorer(explorer));
}
$$('[data-map3d]').forEach(el => {
  if (el.closest('[data-explorer]')) return;
  const mo = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    mo.disconnect();
    import('./map3d.js').then(m => m.createMap(el, { mode: el.dataset.mode || 'preview', route: el.dataset.route, link: root + 'explore/' }));
  }, { rootMargin: '300px' });
  mo.observe(el);
});

/* ---------- page modules ---------- */
initCart();
const mods = {
  home: () => import('./pages/home.js'),
  journey: () => import('./pages/journey.js'),
  calendar: () => import('./pages/booking.js'),
  'weather-switch': () => import('./pages/passport.js'),
  contact: () => import('./pages/contact.js'),
  checkout: () => import('./pages/checkout.js'),
};
mods[page]?.().then(m => m.default?.());
