import { DATA } from './data.js';
import { createMap } from './map3d.js';
import { $, $$, esc, photo, srcset, vid, root, dest, pkg, toast, quickShare, isMobile } from './util.js';

const hours = km => {
  const h = km / 70;
  return h < 1 ? `${Math.round(h * 60)} min` : `${Math.floor(h)} h ${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
};
const kmOf = (p, plan) => p.days.reduce((t, d) => t + ((plan === 'b' && d.b) ? d.b : d.a).km, 0);

export async function mountExplorer(section) {
  const ui = $('[data-route-ui]', section);
  const panel = $('[data-dest-panel]', section);
  const mapEl = $('[data-map3d]', section);
  const fixed = section.dataset.routeFixed;
  const picker = section.dataset.picker === '1';
  const params = new URLSearchParams(location.search);
  const state = {
    route: fixed || params.get('route') || 'weather-switch-adventure',
    plan: params.get('plan') === 'b' ? 'b' : 'a',
    day: null,
  };
  if (!pkg(state.route)) state.route = DATA.packages[0].slug;

  ui.innerHTML = `
    <div class="glass ctrl-card">
      <p class="eyebrow" style="margin-bottom:12px">${fixed ? 'Illustrative route' : 'Explore Iceland, your way'}</p>
      ${picker ? `<div class="route-pick" role="group" aria-label="Choose a route">${DATA.packages.map(p => `
        <button type="button" data-route="${p.slug}" aria-pressed="false"><span>${esc(p.short_name)}</span><small>${p.variants[0].days}–${p.variants.at(-1).days} days</small></button>`).join('')}</div>` : `<p class="h3" style="margin-bottom:6px">${esc(pkg(fixed).short_name)}</p>`}
      <div class="row between" style="margin-top:14px">
        <div class="switch" role="group" aria-label="Choose plan"><span class="switch__thumb"></span>
          <button type="button" data-plan="a" aria-pressed="true">PLAN A</button><button type="button" data-plan="b" aria-pressed="false">PLAN B</button></div>
        <button class="icon-btn" type="button" data-share-view aria-label="Share this route view" title="Share this view"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg></button>
      </div>
      <div data-note></div>
      <div class="stats" data-stats></div>
    </div>
    <div class="glass" style="flex:1;display:flex;flex-direction:column;min-height:0">
      <div class="day-chips" data-days role="group" aria-label="Choose a day"></div>
      <div class="itin" data-itin aria-live="polite"></div>
    </div>`;

  const map = await createMap(mapEl, { mode: 'explore' });
  const insets = () => {
    if (isMobile() || !map.setInsets) return;
    const l = ui.getBoundingClientRect().right - section.getBoundingClientRect().left;
    const r = panel.classList.contains('open') ? panel.getBoundingClientRect().width + 20 : 0;
    map.setInsets(l, r);
  };
  addEventListener('resize', insets);
  const sw = $('.switch', ui);

  function syncURL() {
    if (fixed) return;
    const q = new URLSearchParams(location.search);
    q.set('route', state.route); q.set('plan', state.plan);
    if (state.open) q.set('d', state.open); else q.delete('d');
    history.replaceState(null, '', '?' + q.toString() + location.hash);
  }

  function renderSwitch() {
    $$('[data-plan]', sw).forEach(b => b.setAttribute('aria-pressed', b.dataset.plan === state.plan));
    const on = $(`[data-plan="${state.plan}"]`, sw);
    const th = $('.switch__thumb', sw);
    th.style.width = on.offsetWidth + 'px';
    th.style.transform = `translateX(${on.offsetLeft - 4}px)`;
  }

  function render(redraw = true) {
    const p = pkg(state.route);
    $$('[data-route]', ui).forEach(b => b.setAttribute('aria-pressed', b.dataset.route === state.route));
    renderSwitch();
    const km = kmOf(p, state.plan);
    const stops = state.plan === 'b' ? p.stops_b : p.stops_a;
    $('[data-note]', ui).innerHTML = state.plan === 'b'
      ? `<p class="planb-note"><b>Why Plan B?</b> ${esc(p.plan_b_reason)}</p>`
      : `<p class="small" style="opacity:.75;margin:12px 0 0">Plan A — the preferred route in suitable weather and road conditions.</p>`;
    $('[data-stats]', ui).innerHTML = `<div><b>${p.days.length}</b>days</div><div><b>~${km.toLocaleString('en-GB')}</b>km total</div><div><b>~${Math.round(km / 70)}</b>h driving</div><div><b>${stops.length}</b>stops</div>` +
      `<p class="tiny" style="flex-basis:100%;opacity:.6;margin:4px 0 0">Itinerary shown for the ${p.variants.at(-1).days}-day version${p.variants[0].days < p.days.length ? `; shorter versions (from ${p.variants[0].days} days) condense it` : ''}.</p>`;
    $('[data-days]', ui).innerHTML = `<button type="button" data-day="" aria-pressed="${state.day === null}">Whole route</button>` +
      p.days.map((d, i) => `<button type="button" data-day="${i}" aria-pressed="${state.day === i}">Day ${i + 1}${state.plan === 'b' && d.b ? ' •' : ''}</button>`).join('');
    $('[data-itin]', ui).innerHTML = p.days.map((d, i) => {
      const x = (state.plan === 'b' && d.b) ? d.b : d.a;
      const changed = state.plan === 'b' && d.b;
      return `<div class="itin-day${state.day !== null && state.day !== i ? ' dimmed' : ''}" data-day="${i}" tabindex="0" role="button" aria-label="Day ${i + 1}: ${esc(x.title)}">
        <span class="meta">DAY ${i + 1} · ${x.km} km · ~${hours(x.km)} driving${changed ? '<span class="changed">Plan B</span>' : ''}</span>
        <h4>${esc(x.title)}</h4><p>${esc(x.text)}</p>
        <p class="meta" style="margin-top:6px">${x.stops.map(s => esc(dest(s).name)).join(' → ')}</p>
        <p class="moment">Local moment — ${esc(x.moment)}</p></div>`;
    }).join('') + `<p class="tiny" style="opacity:.55;margin-top:14px">Distances and driving times are approximate estimates for an illustrative route. Not live navigation, weather or road data. Decisions are always based on official information, safety and local advice.</p>`;
    if (redraw) map.setRoute(state.route, state.plan);
    if (state.day !== null) {
      const d = p.days[state.day];
      map.setDay(((state.plan === 'b' && d.b) ? d.b : d.a).stops);
    } else {
      map.setDay(null);
      if (redraw) map.focusStops(stops);
    }
    syncURL();
  }

  ui.addEventListener('click', e => {
    const r = e.target.closest('[data-route]');
    const pl = e.target.closest('[data-plan]');
    const dy = e.target.closest('[data-day]');
    if (r && r.dataset.route !== state.route) { state.route = r.dataset.route; state.day = null; render(); }
    else if (pl && pl.dataset.plan !== state.plan) { state.plan = pl.dataset.plan; render(); }
    else if (dy) {
      const v = dy.dataset.day === '' ? null : +dy.dataset.day;
      state.day = state.day === v && dy.classList.contains('itin-day') ? null : v;
      render(false);
      if (isMobile() && state.day !== null) mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (e.target.closest('[data-share-view]')) quickShare(location.href, `${pkg(state.route).name} — ${state.plan === 'b' ? 'Plan B' : 'Plan A'} route`, 'Explore this Iceland route in 3D');
  });
  ui.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.itin-day')) { e.preventDefault(); e.target.click(); }
  });
  addEventListener('resize', renderSwitch);

  /* destination panel */
  function openDest(slug) {
    const d = dest(slug);
    if (!d) return;
    state.open = slug;
    map.select(slug);
    const tipSafety = /SAFETY/.test(d.tip);
    panel.innerHTML = `
      <button class="icon-btn close" type="button" data-close aria-label="Close destination panel">✕</button>
      <div class="media"><img src="${photo(d.photo, 1024)}" srcset="${srcset(d.photo, [640, 1024, 1600])}" sizes="440px" alt="${esc(d.name)}"></div>
      <div class="dest-panel__body">
        <div><p class="eyebrow">${esc(d.chapter)}</p><h2 class="serif" style="margin-top:8px">${esc(d.name)}</h2><p style="margin-top:8px">${esc(d.short)}</p></div>
        <div class="row" style="gap:8px"><span class="chip">${esc(d.region)}</span><span class="chip">Visit: ${esc(d.duration)}</span></div>
        <div><h3>The story</h3>${d.story.map(s => `<p style="margin-bottom:10px">${esc(s)}</p>`).join('')}</div>
        <div class="row" style="align-items:flex-start;flex-wrap:nowrap;gap:16px">
          <div style="flex:1"><h3>Why we recommend it</h3><p>${esc(d.why)}</p></div>
          <button class="reel-inline" type="button" data-reel-src="${d.video}" data-reel-title="${esc(d.name)}" aria-label="Watch ${esc(d.name)} reel full-screen"><video muted loop playsinline autoplay preload="metadata" src="${vid(d.video)}" poster="${photo(d.gallery[0], 480)}"></video><span class="reel-card__play" style="position:absolute;top:8px;right:8px">▶</span></button>
        </div>
        <div><h3>Recommended activities</h3><ul>${d.activities.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>
        <div><h3>Interesting facts</h3><ul>${d.facts.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>
        <div class="tip-box"><h3>Local moment</h3><p>${esc(d.local_moment)}</p></div>
        <div class="tip-box ${tipSafety ? 'safety' : ''}"><h3 style="${tipSafety ? 'color:var(--warn)' : ''}">Travel tip</h3><p>${esc(d.tip)}</p></div>
        <div class="mini-gallery">${d.gallery.map(g => `<button type="button" data-lightbox="${photo(g, 2200)}" data-cap="${esc(d.name)}" aria-label="Open photo"><img src="${photo(g, 480)}" alt="${esc(d.name)}" loading="lazy"></button>`).join('')}</div>
        <div><h3>Related routes</h3><div class="chips">${d.routes.map(r => `<button type="button" class="chip" data-goto-route="${r}">${esc(pkg(r).short_name)}</button>`).join('')}</div></div>
        <div class="row"><a class="btn btn--light" href="${root}destinations/${d.slug}/">Discover this experience</a><button class="btn btn--ghost" type="button" data-goto-route="${d.routes[0]}">Explore the route</button></div>
        <div class="row" style="gap:6px"><button class="btn btn--ghost btn--sm" type="button" data-share-dest>Share this destination</button></div>
      </div>`;
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    panel.scrollTop = 0;
    insets();
    panel.focus({ preventScroll: true });
    syncURL();
  }
  function closeDest() {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    state.open = null;
    map.select(null);
    insets();
    syncURL();
  }
  panel.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) closeDest();
    const g = e.target.closest('[data-goto-route]');
    if (g) {
      if (fixed && g.dataset.gotoRoute !== fixed) { location.href = `${root}journeys/${g.dataset.gotoRoute}/#route`; return; }
      state.route = g.dataset.gotoRoute; state.day = null; closeDest(); render();
      if (!picker) toast(`Showing ${pkg(state.route).short_name}`);
    }
    if (e.target.closest('[data-share-dest]')) {
      const d = dest(state.open);
      quickShare(new URL(`${root}destinations/${d.slug}/`, location.href).href, `${d.name} — Nordlys Travel Co.`, d.short);
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open') && !document.querySelector('.viewer.open, .lightbox.open')) closeDest(); });
  map.on('select', openDest);

  insets();
  render();
  const d0 = params.get('d');
  if (d0 && dest(d0)) setTimeout(() => openDest(d0), 600);
}
