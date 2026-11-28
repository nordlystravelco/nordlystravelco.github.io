import { DATA } from './data.js';
import { $, $$, esc, photo, vid, href, store, ICON, quickShare, reduced, root, dest } from './util.js';

let viewer, lastFocus;

function ensureViewer() {
  if (viewer) return viewer;
  viewer = document.createElement('div');
  viewer.className = 'viewer';
  viewer.setAttribute('role', 'dialog');
  viewer.setAttribute('aria-modal', 'true');
  viewer.setAttribute('aria-label', 'Story viewer');
  viewer.innerHTML = `
    <button class="viewer__nav viewer__nav--p" type="button" data-prev aria-label="Previous">${ICON.left}</button>
    <div class="viewer__frame" data-frame>
      <div class="viewer__media" data-media></div>
      <div class="viewer__shade"></div>
      <div class="viewer__bars" data-bars></div>
      <div class="viewer__head"><img alt="" data-avatar><span data-title></span><span class="muted" data-sub></span><span class="sp"></span>
        <button class="icon-btn" type="button" data-pp aria-label="Pause">${ICON.pause}</button>
        <button class="icon-btn" type="button" data-mute aria-label="Unmute" hidden>${ICON.mute}</button>
        <button class="icon-btn" type="button" data-close aria-label="Close">${ICON.close}</button></div>
      <button class="viewer__tap viewer__tap--l" type="button" data-tap="-1" aria-label="Previous slide"></button>
      <button class="viewer__tap viewer__tap--r" type="button" data-tap="1" aria-label="Next slide"></button>
      <div data-overlay></div>
      <div class="paused-ind"><span style="background:rgba(0,0,0,.4);border-radius:50%;width:70px;height:70px;display:grid;place-items:center">${ICON.pause}</span></div>
    </div>
    <button class="viewer__nav viewer__nav--n" type="button" data-next aria-label="Next">${ICON.right}</button>`;
  document.body.appendChild(viewer);
  return viewer;
}

/* =============== STORIES =============== */
const S = { group: 0, slide: 0, t0: 0, elapsed: 0, dur: 6000, paused: false, raf: 0, hold: false, mode: 'story' };

export function openStory(id) {
  ensureViewer();
  S.mode = 'story';
  viewer.classList.remove('reel-viewer');
  S.group = Math.max(0, DATA.stories.findIndex(s => s.id === id));
  S.slide = 0;
  open();
  showSlide();
}

function open() {
  lastFocus = document.activeElement;
  viewer.classList.add('open');
  document.body.style.overflow = 'hidden';
  bind();
  setTimeout(() => $('[data-close]', viewer).focus(), 50);
}
function close() {
  cancelAnimationFrame(S.raf);
  $$('video', viewer).forEach(v => v.pause());
  viewer.classList.remove('open', 'paused');
  document.body.style.overflow = '';
  lastFocus?.focus?.();
}

let bound = false;
function bind() {
  if (bound) return;
  bound = true;
  viewer.addEventListener('click', e => {
    if (e.target === viewer || e.target.closest('[data-close]')) return close();
    if (e.target.closest('[data-pp]')) return togglePause();
    if (e.target.closest('[data-mute]')) return toggleMute();
    if (e.target.closest('[data-prev]')) return S.mode === 'story' ? step(-1) : reelStep(-1);
    if (e.target.closest('[data-next]')) return S.mode === 'story' ? step(1) : reelStep(1);
    const tap = e.target.closest('[data-tap]');
    if (tap && !S.hold) return S.mode === 'story' ? step(+tap.dataset.tap) : togglePause();
    const share = e.target.closest('[data-reel-share]');
    if (share) { const r = R.list[R.i]; quickShare(new URL(`${root}stories/#reels`, location.href).href, `${r.title} — Nordlys Reels`, r.caption); }
  });
  document.addEventListener('keydown', e => {
    if (!viewer.classList.contains('open')) return;
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'Escape') close();
    if (S.mode === 'story') { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }
    else { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') reelStep(1); if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') reelStep(-1); }
    if (e.key === ' ') { e.preventDefault(); togglePause(); }
  });
  // hold to pause + swipe
  const frame = $('[data-frame]', viewer);
  let ht, sx, sy, st;
  frame.addEventListener('pointerdown', e => {
    if (e.target.closest('button:not([data-tap]), a, input, [data-overlay] *')) return;
    sx = e.clientX; sy = e.clientY; st = Date.now(); S.hold = false;
    ht = setTimeout(() => { S.hold = true; if (!S.paused) setPaused(true, true); }, 220);
  });
  frame.addEventListener('pointerup', e => {
    clearTimeout(ht);
    if (S.hold) { setTimeout(() => { S.hold = false; }, 0); if (S.holdPaused) setPaused(false); }
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Date.now() - st < 600) {
      if (S.mode === 'story' && dy > 90 && Math.abs(dx) < 60) close();
      else if (S.mode === 'story' && Math.abs(dx) > 60) { S.hold = true; setTimeout(() => { S.hold = false; }, 0); step(dx < 0 ? 1 : -1); }
      else if (S.mode === 'reel' && Math.abs(dy) > 60) { S.hold = true; setTimeout(() => { S.hold = false; }, 0); reelStep(dy < 0 ? 1 : -1); }
    }
  });
  frame.addEventListener('wheel', e => {
    if (S.mode !== 'reel' || Math.abs(e.deltaY) < 30 || S.wheelLock) return;
    S.wheelLock = true; setTimeout(() => { S.wheelLock = false; }, 700);
    reelStep(e.deltaY > 0 ? 1 : -1);
  }, { passive: true });
}

function setPaused(p, byHold = false) {
  S.paused = p; S.holdPaused = byHold && p;
  viewer.classList.toggle('paused', p);
  const v = $('[data-media] video', viewer);
  if (v) p ? v.pause() : v.play().catch(() => {});
  $('[data-pp]', viewer).innerHTML = p ? ICON.play : ICON.pause;
  $('[data-pp]', viewer).setAttribute('aria-label', p ? 'Play' : 'Pause');
  if (!p) S.t0 = performance.now() - S.elapsed;
}
const togglePause = () => setPaused(!S.paused);
function toggleMute() {
  const v = $('[data-media] video', viewer);
  if (!v) return;
  v.muted = !v.muted;
  S.muted = v.muted;
  $('[data-mute]', viewer).innerHTML = v.muted ? ICON.mute : ICON.sound;
  $('[data-mute]', viewer).setAttribute('aria-label', v.muted ? 'Unmute' : 'Mute');
}

function step(d) {
  const g = DATA.stories[S.group];
  S.slide += d;
  if (S.slide >= g.slides.length) {
    seen(g.id);
    if (S.group < DATA.stories.length - 1) { S.group++; S.slide = 0; } else return close();
  } else if (S.slide < 0) {
    if (S.group > 0) { S.group--; S.slide = DATA.stories[S.group].slides.length - 1; } else S.slide = 0;
  }
  showSlide();
}
function seen(id) {
  const s = new Set(store.get('seen', [])); s.add(id); store.set('seen', [...s]);
  $$(`[data-story="${id}"]`).forEach(b => b.classList.add('seen'));
}

function showSlide() {
  cancelAnimationFrame(S.raf);
  const g = DATA.stories[S.group];
  const s = g.slides[S.slide];
  $('[data-avatar]', viewer).src = photo(g.cover, 120);
  $('[data-title]', viewer).textContent = 'nordlys_travel';
  $('[data-sub]', viewer).textContent = g.title;
  $('[data-mute]', viewer).hidden = s.type !== 'video';
  $('[data-bars]', viewer).innerHTML = g.slides.map((_, i) => `<span><i style="width:${i < S.slide ? 100 : 0}%"></i></span>`).join('');
  const media = $('[data-media]', viewer);
  if (s.type === 'video') {
    media.innerHTML = `<video playsinline ${S.muted === false ? '' : 'muted'} preload="auto" src="${vid(s.src)}"></video>`;
    const v = media.querySelector('video');
    v.play().catch(() => {});
    S.dur = 9000;
    v.addEventListener('loadedmetadata', () => { S.dur = Math.min(15000, Math.max(5000, v.duration * 1000)); }, { once: true });
  } else {
    media.innerHTML = `<img src="${photo(s.src, 1080)}" alt="">`;
    S.dur = 6000;
  }
  const ov = $('[data-overlay]', viewer);
  let html = s.text ? `<p class="viewer__text">${esc(s.text)}</p>` : '';
  const interactive = ['poll', 'quiz', 'question'].includes(s.type);
  if (s.type === 'poll') {
    const votes = store.get('polls', {});
    const mine = votes[g.id + S.slide];
    html = `<div class="viewer__interactive" data-poll><p>${esc(s.text)}</p>${s.options.map((o, i) => `<button type="button" data-opt="${i}" class="${mine === i ? 'chosen' : ''}">${esc(o)}</button>`).join('')}<p class="tiny" style="margin:10px 0 0;font-weight:400;opacity:.6" data-msg>${mine !== undefined ? 'Your vote is saved on this device.' : 'Poll — tap to vote'}</p></div>`;
  } else if (s.type === 'quiz') {
    html = `<div class="viewer__interactive" data-quiz><p>${esc(s.text)}</p>${s.options.map((o, i) => `<button type="button" data-opt="${i}">${esc(o)}</button>`).join('')}<p class="tiny" style="margin:10px 0 0;font-weight:400;opacity:.6" data-msg>Quiz — choose an answer</p></div>`;
  } else if (s.type === 'question') {
    html = `<div class="viewer__interactive" data-question><p>${esc(s.text)}</p><input type="text" placeholder="Type something…" aria-label="Your answer"><button type="button" data-send>Send</button><p class="tiny" style="margin:10px 0 0;font-weight:400;opacity:.6" data-msg>Question sticker (demo — answers are not sent)</p></div>`;
  }
  if (s.cta) html += `<a class="viewer__cta" href="${href(s.cta.href)}">${esc(s.cta.label)} ›</a>`;
  ov.innerHTML = html;
  const box = $('.viewer__interactive', ov);
  if (box) {
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-opt]');
      if (b && s.type === 'poll') {
        const votes = store.get('polls', {}); votes[g.id + S.slide] = +b.dataset.opt; store.set('polls', votes);
        $$('[data-opt]', box).forEach(x => x.classList.toggle('chosen', x === b));
        $('[data-msg]', box).textContent = 'Thanks — your vote is saved on this device.';
        resumeSoon();
      }
      if (b && s.type === 'quiz') {
        $$('[data-opt]', box).forEach((x, i) => { x.classList.toggle('correct', i === s.answer); x.classList.toggle('wrong', x === b && i !== s.answer); });
        $('[data-msg]', box).textContent = +b.dataset.opt === s.answer ? 'Correct! ✦' : 'Not quite — see the right answer above.';
        resumeSoon();
      }
      if (e.target.closest('[data-send]')) {
        const inp = $('input', box);
        if (!inp.value.trim()) { inp.focus(); return; }
        inp.value = '';
        $('[data-msg]', box).textContent = 'Thanks for sharing! (Demo — not sent.)';
        resumeSoon();
      }
    });
    $('input', box)?.addEventListener('focus', () => setPaused(true));
  }
  S.elapsed = 0;
  S.paused = false;
  viewer.classList.remove('paused');
  $('[data-pp]', viewer).innerHTML = ICON.pause;
  S.waiting = interactive;
  S.t0 = performance.now();
  const bar = $$('[data-bars] i', viewer)[S.slide];
  const tick = now => {
    if (!S.paused && !S.waiting) {
      S.elapsed = now - S.t0;
      const k = Math.min(1, S.elapsed / S.dur);
      bar.style.width = (k * 100) + '%';
      if (k >= 1) return step(1);
    } else if (S.waiting || S.paused) {
      S.t0 = now - S.elapsed;
    }
    S.raf = requestAnimationFrame(tick);
  };
  S.raf = requestAnimationFrame(tick);
}
function resumeSoon() { setTimeout(() => { S.waiting = false; setPaused(false); }, 1600); }

/* =============== REELS =============== */
const R = { list: [], i: 0 };

export function openReel(id) {
  R.list = DATA.reels;
  R.i = Math.max(0, R.list.findIndex(r => r.id === id));
  startReels();
}
export function openSingleReel(videoKey, title) {
  const d = DATA.destinations.find(x => x.video === videoKey);
  R.list = [{ id: 'single', title, video: videoKey, poster: d?.gallery[0] || 'jokulsarlon', caption: d?.short || '', dest: d?.slug }];
  R.i = 0;
  startReels();
}
function startReels() {
  ensureViewer();
  S.mode = 'reel';
  viewer.classList.add('reel-viewer');
  viewer.setAttribute('aria-label', 'Reels viewer');
  open();
  showReel();
}
function reelStep(d) {
  const n = R.i + d;
  if (n < 0 || n >= R.list.length) return;
  R.i = n;
  const fr = $('[data-frame]', viewer);
  if (!reduced) fr.animate([{ transform: `translateY(${d * 40}px)`, opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.7,.1,1)' });
  showReel();
}
function showReel() {
  cancelAnimationFrame(S.raf);
  const r = R.list[R.i];
  const d = r.dest ? dest(r.dest) : null;
  $('[data-avatar]', viewer).src = photo(r.poster, 120);
  $('[data-title]', viewer).textContent = 'nordlys_travel';
  $('[data-sub]', viewer).textContent = R.list.length > 1 ? `Reel ${R.i + 1}/${R.list.length}` : 'Reel';
  $('[data-mute]', viewer).hidden = false;
  $('[data-mute]', viewer).innerHTML = S.muted === false ? ICON.sound : ICON.mute;
  $('[data-bars]', viewer).innerHTML = '<span><i></i></span>';
  const media = $('[data-media]', viewer);
  media.innerHTML = `<video playsinline loop ${S.muted === false ? '' : 'muted'} preload="auto" poster="${photo(r.poster, 720)}" src="${vid(r.video)}"></video>`;
  const v = media.querySelector('video');
  v.play().catch(() => {});
  $('[data-overlay]', viewer).innerHTML = `
    <div class="viewer__side">
      ${R.list.length > 1 ? `<button type="button" data-prev aria-label="Previous reel" ${R.i === 0 ? 'disabled style="opacity:.3"' : ''}>${ICON.up}</button><button type="button" data-next aria-label="Next reel" ${R.i === R.list.length - 1 ? 'disabled style="opacity:.3"' : ''}>${ICON.down}</button>` : ''}
      <button type="button" data-reel-share aria-label="Share reel">${ICON.share}</button>
      ${d ? `<a href="${root}destinations/${d.slug}/" aria-label="Open ${esc(d.name)}">${ICON.pin}</a>` : ''}
    </div>
    <div class="viewer__caption"><b>${esc(r.title)}</b>${esc(r.caption)}${d ? `<br><a href="${root}destinations/${d.slug}/">📍 ${esc(d.name)}</a>` : ''}</div>`;
  S.paused = false;
  viewer.classList.remove('paused');
  $('[data-pp]', viewer).innerHTML = ICON.pause;
  const bar = $('[data-bars] i', viewer);
  const tick = () => {
    if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%';
    S.raf = requestAnimationFrame(tick);
  };
  S.raf = requestAnimationFrame(tick);
}

// mark seen bubbles on load
const seenIds = store.get('seen', []);
seenIds.forEach(id => $$(`[data-story="${id}"]`).forEach(b => b.classList.add('seen')));
