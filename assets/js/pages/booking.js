import { DATA } from '../data.js';
import { $, $$, eur, esc, photo, root, pkg, toast } from '../util.js';
import { quote, allowedMonth, seasonOfMonth } from '../pricing.js';
import { addToCart } from '../cart.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmt = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString();

const SUGGEST = {
  winter: ['Northern lights evening outing (no guarantee)', 'Geothermal lagoon evening', 'Guided glacier walk'],
  spring: ['Puffin-watching viewpoints (from late April)', 'Waterfalls swollen with snowmelt', 'Local food walk'],
  summer: ['Midnight-sun photography', 'Icelandic horse experience', 'Highland day trips (when roads open)'],
  autumn: ['Réttir — the sheep round-up (September)', 'First aurora evenings', 'Autumn colours on Snæfellsnes'],
};

export default function () {
  const app = $('[data-booking]');
  const q0 = new URLSearchParams(location.search);
  const st = {
    step: 0,
    pkg: pkg(q0.get('package'))?.slug || 'weather-switch-adventure',
    variant: q0.get('variant'),
    start: null,
    travellers: Math.min(8, Math.max(1, +q0.get('travellers') || 2)),
    acc: 'guesthouse',
    addons: [],
    view: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  };
  const P = () => pkg(st.pkg);
  if (!P().variants.find(v => v.id === st.variant)) st.variant = P().variants[0].id;
  const V = () => P().variants.find(v => v.id === st.variant);
  const minDate = addDays(new Date(), 14);
  const maxView = new Date(new Date().getFullYear(), new Date().getMonth() + 18, 1);
  const STEPS = ['Journey', 'Dates', 'Travellers & stay', 'Experiences', 'Review'];

  const stepsEl = $('[data-steps]', app);
  const panels = $('[data-step-panels]', app);
  const sum = $('[data-summary]', app);

  function season() { return st.start ? seasonOfMonth(st.start.getMonth() + 1) : null; }
  function q() { return quote(st.pkg, { variant: st.variant, season: season()?.id || 'autumn', acc: st.acc, addons: st.addons, travellers: st.travellers }); }

  function renderSteps() {
    stepsEl.innerHTML = STEPS.map((s, i) => `<button type="button" role="listitem" data-go="${i}" ${i === st.step ? 'aria-current="step"' : ''} class="${i < st.step ? 'done' : ''}"><span>${i < st.step ? '✓' : i + 1}</span>${s}</button>`).join('');
  }

  function panelJourney() {
    return `<div class="stack-lg">
      <h3 class="h3">Choose your journey</h3>
      <div class="opts opts--3">${DATA.packages.map(p => `<label class="opt"><input type="radio" name="b-pkg" value="${p.slug}" ${p.slug === st.pkg ? 'checked' : ''}><span class="opt__box" style="padding:0;overflow:hidden"><img src="${photo(p.photo, 640)}" alt="" style="aspect-ratio:16/10;object-fit:cover;width:100%"><span style="padding:14px 16px;display:grid;gap:4px"><b>${esc(p.short_name)}</b><span class="muted small">${esc(p.category)}</span><span class="p">from ${eur(p.from)} pp</span></span></span></label>`).join('')}</div>
      <h3 class="h3">${esc(P().variant_label)}</h3>
      <div class="opts opts--3">${P().variants.map(v => `<label class="opt"><input type="radio" name="b-var" value="${v.id}" ${v.id === st.variant ? 'checked' : ''}><span class="opt__box"><b>${esc(v.label)}</b><span>${v.days} days</span><span class="muted small">${esc(v.note)}</span><span class="p">${eur(v.price)} pp</span></span></label>`).join('')}</div>
      ${P().disclaimer ? `<p class="disclaimer">${esc(P().disclaimer)} This journey runs September–April only.</p>` : ''}
    </div>`;
  }

  function month(d) {
    const y = d.getFullYear(), m = d.getMonth();
    const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
    const off = (first.getDay() + 6) % 7;
    const end = st.start ? addDays(st.start, V().days - 1) : null;
    const s = seasonOfMonth(m + 1);
    let cells = '';
    for (let i = 0; i < off; i++) cells += '<span></span>';
    for (let n = 1; n <= days; n++) {
      const dt = new Date(y, m, n);
      const ok = dt >= minDate && allowedMonth(st.pkg, m + 1);
      const cls = [sameDay(dt, st.start) ? 'start' : '', sameDay(dt, end) ? 'end' : '', st.start && dt > st.start && dt < end ? 'in' : '', sameDay(dt, new Date()) ? 'today' : ''].join(' ');
      cells += `<button type="button" class="cal__d ${cls}" data-date="${y}-${m + 1}-${n}" ${ok ? '' : 'disabled'} aria-label="${fmt(dt)}${ok ? '' : ' — unavailable'}" aria-pressed="${sameDay(dt, st.start)}">${n}</button>`;
    }
    return `<div class="cal__month"><h4>${MONTHS[m]} ${y} <small>${s.name} · ${DATA.daylight[m + 1]} daylight</small></h4>
      <div class="cal__grid">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => `<span class="cal__dow">${x}</span>`).join('')}${cells}</div></div>`;
  }

  function panelDates() {
    const v2 = new Date(st.view.getFullYear(), st.view.getMonth() + 1, 1);
    const s = season();
    const end = st.start ? addDays(st.start, V().days - 1) : null;
    const canPrev = st.view > new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    return `<div class="stack-lg">
      <div class="row between"><h3 class="h3">Select your departure date</h3>
        <div class="cal__nav"><button class="icon-btn" type="button" data-mon="-1" aria-label="Previous month" ${canPrev ? '' : 'disabled style="opacity:.3"'}>‹</button><button class="icon-btn" type="button" data-mon="1" aria-label="Next month" ${st.view < maxView ? '' : 'disabled style="opacity:.3"'}>›</button></div></div>
      <p class="muted small" style="margin:0">Your return date is set automatically from the trip duration (${V().days} days). Change the duration below or in step 1. Departures open from ${fmt(minDate)}.</p>
      <div class="cal">${month(st.view)}${month(v2)}</div>
      <div class="row"><span class="small muted">Trip duration:</span>${P().variants.map(v => `<button type="button" class="chip" data-dur="${v.id}" style="${v.id === st.variant ? 'background:var(--midnight);color:var(--ice);border-color:var(--midnight)' : ''}">${v.days} days</button>`).join('')}</div>
      <div class="grid g3" style="gap:1px;background:var(--line);border:1px solid var(--line)">
        <div style="background:var(--ice);padding:18px"><p class="tiny muted" style="margin:0">DEPARTURE</p><p class="serif" style="font-size:1.5rem;margin:4px 0 0">${st.start ? fmt(st.start) : '—'}</p></div>
        <div style="background:var(--ice);padding:18px"><p class="tiny muted" style="margin:0">RETURN</p><p class="serif" style="font-size:1.5rem;margin:4px 0 0">${end ? fmt(end) : '—'}</p></div>
        <div style="background:var(--ice);padding:18px"><p class="tiny muted" style="margin:0">DURATION</p><p class="serif" style="font-size:1.5rem;margin:4px 0 0">${V().days} days · ${V().days - 1} nights</p></div>
      </div>
      ${s ? `<div class="split" style="gap:24px;align-items:start;grid-template-columns:200px 1fr"><div class="media ratio-34" style="border-radius:6px"><img src="${photo(s.photo, 480)}" alt="${s.name} in Iceland"></div>
        <div class="stack"><p class="eyebrow">${s.name} in Iceland · ${DATA.daylight[st.start.getMonth() + 1]} daylight</p><p>${esc(s.text)}</p><p class="small"><b>Suggested experiences:</b> ${SUGGEST[s.id].map(esc).join(' · ')}</p></div></div>` : '<p class="demo-banner">Pick a date to see seasonal information, daylight hours and suggested experiences.</p>'}
    </div>`;
  }

  function panelTravellers() {
    return `<div class="stack-lg">
      <h3 class="h3">Who's travelling?</h3>
      <div class="stepper"><button type="button" data-trav="-1" aria-label="Fewer travellers">−</button><output aria-live="polite">${st.travellers}</output><button type="button" data-trav="1" aria-label="More travellers">+</button></div>
      <p class="muted small" style="margin:0">Designed for couples and small groups (1–8 travellers).</p>
      <h3 class="h3">Accommodation style</h3>
      <div class="opts opts--3">${DATA.accommodation.map(a => `<label class="opt"><input type="radio" name="b-acc" value="${a.id}" ${a.id === st.acc ? 'checked' : ''}><span class="opt__box"><b>${a.label}</b><span class="muted small">${a.note}</span><span class="p">${a.per_night ? '+' + eur(a.per_night) + ' pp / night' : 'Included'}</span></span></label>`).join('')}</div>
    </div>`;
  }

  function panelExtras() {
    const s = season();
    return `<div class="stack-lg">
      <h3 class="h3">Additional experiences</h3>
      ${s ? `<p class="muted small" style="margin:0">Recommended for ${s.name.toLowerCase()}: ${SUGGEST[s.id].map(esc).join(' · ')}</p>` : ''}
      <div class="opts" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">${DATA.addons.map(a => {
        const off = a.id === 'aurora' && s && s.id === 'summer';
        return `<label class="opt"><input type="checkbox" name="b-add" value="${a.id}" ${st.addons.includes(a.id) ? 'checked' : ''} ${off ? 'disabled' : ''}><span class="opt__box"><b>${esc(a.label)}</b><span class="p">+${eur(a.price)} pp</span>${off ? '<span class="tiny muted">Not available during the midnight sun</span>' : ''}</span></label>`;
      }).join('')}</div>
    </div>`;
  }

  function panelReview() {
    const x = q();
    const end = addDays(st.start, V().days - 1);
    return `<div class="stack-lg">
      <h3 class="h3">Review your journey</h3>
      <div class="split" style="gap:24px;grid-template-columns:1fr 1fr;align-items:start">
        <div class="media ratio-43" style="border-radius:6px"><img src="${photo(P().photo, 1024)}" alt="${esc(P().name)}"></div>
        <dl class="stack" style="margin:0">
          <div><dt class="tiny muted">JOURNEY</dt><dd style="margin:2px 0 0"><b>${esc(P().name)}</b> — ${esc(V().label)}</dd></div>
          <div><dt class="tiny muted">DATES</dt><dd style="margin:2px 0 0">${fmt(st.start)} → ${fmt(end)} (${V().days} days)</dd></div>
          <div><dt class="tiny muted">SEASON</dt><dd style="margin:2px 0 0">${x.season.name}</dd></div>
          <div><dt class="tiny muted">TRAVELLERS</dt><dd style="margin:2px 0 0">${st.travellers}</dd></div>
          <div><dt class="tiny muted">ACCOMMODATION</dt><dd style="margin:2px 0 0">${x.acc.label}</dd></div>
          <div><dt class="tiny muted">EXPERIENCES</dt><dd style="margin:2px 0 0">${x.addons.map(a => esc(a.label)).join(', ') || 'None selected'}</dd></div>
        </dl>
      </div>
      <p class="disclaimer">Demo booking: availability, inclusions and prices are concepts for a university project. Weather and road conditions may change the daily plan (Plan A / Plan B).${P().disclaimer ? ' ' + esc(P().disclaimer) : ''}</p>
    </div>`;
  }

  function renderPanel() {
    const fns = [panelJourney, panelDates, panelTravellers, panelExtras, panelReview];
    const nextLabel = st.step === 4 ? 'Continue to demo checkout' : 'Continue';
    panels.innerHTML = `<div class="step-panel tabpanel">${fns[st.step]()}</div>
      <div class="row between mt-3" style="border-top:1px solid var(--line);padding-top:24px">
        <button class="btn btn--ghost" type="button" data-back ${st.step === 0 ? 'disabled' : ''}>Back</button>
        <button class="btn btn--dark" type="button" data-next>${nextLabel}</button></div>`;
  }

  function renderSummary() {
    const x = q();
    const end = st.start ? addDays(st.start, V().days - 1) : null;
    sum.innerHTML = `<p class="eyebrow" style="color:var(--aurora)">Booking summary · demo</p>
      <p class="h3" style="margin:0">${esc(P().short_name)}</p>
      <div class="line"><span>${esc(V().label)}</span><span>${V().days} days</span></div>
      <div class="line"><span>Dates</span><span>${st.start ? `${fmt(st.start).replace(/ \d{4}$/, '')} – ${fmt(end)}` : 'Not selected'}</span></div>
      <div class="line"><span>Travellers</span><span>${st.travellers}</span></div>
      ${x.lines.map(([l, v]) => `<div class="line"><span>${esc(l)}</span><span>${eur(v)}</span></div>`).join('')}
      ${st.start ? '' : '<p class="tiny" style="opacity:.6;margin:0">Season adjustment applies once you choose dates.</p>'}
      <div class="line" style="border-top:1px solid var(--line-dark);padding-top:12px"><span>Per person</span><b>${eur(x.pp)}</b></div>
      <p class="total">${eur(x.total)}</p>
      <p class="tiny" style="opacity:.6;margin:0">Proposed project price · no payment taken</p>`;
  }

  function render() { renderSteps(); renderPanel(); renderSummary(); }

  function canLeave(step) {
    if (step === 1 && !st.start) { toast('Please choose a departure date'); return false; }
    return true;
  }
  function go(n) {
    if (n > st.step) { for (let s = st.step; s < n; s++) if (!canLeave(s)) { st.step = s; render(); return; } }
    st.step = Math.max(0, Math.min(4, n));
    render();
    app.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  app.addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'b-pkg') {
      st.pkg = t.value; st.variant = P().variants[0].id;
      if (st.start && !allowedMonth(st.pkg, st.start.getMonth() + 1)) { st.start = null; toast('This journey runs September–April — please choose new dates'); }
      if (!allowedMonth(st.pkg, st.view.getMonth() + 1)) st.view = new Date(st.view.getFullYear(), 8, 1) < st.view ? new Date(st.view.getFullYear() + 1, 8, 1) : new Date(st.view.getFullYear(), 8, 1);
    }
    if (t.name === 'b-var') st.variant = t.value;
    if (t.name === 'b-acc') st.acc = t.value;
    if (t.name === 'b-add') st.addons = $$('input[name="b-add"]:checked', app).map(i => i.value);
    render();
  });
  app.addEventListener('click', e => {
    const t = e.target;
    const g = t.closest('[data-go]'); if (g) return go(+g.dataset.go);
    if (t.closest('[data-back]')) return go(st.step - 1);
    if (t.closest('[data-next]')) {
      if (st.step < 4) return go(st.step + 1);
      const x = q();
      const end = addDays(st.start, V().days - 1);
      addToCart({ pkg: st.pkg, name: P().name, photo: P().photo, variantLabel: V().label, days: V().days, travellers: st.travellers,
        dates: `${fmt(st.start)} – ${fmt(end)}`, season: x.season.name + ' season', acc: x.acc.label, addons: x.addons.map(a => a.label), pp: x.pp, total: x.total });
      setTimeout(() => { location.href = root + 'checkout/'; }, 700);
      return;
    }
    const m = t.closest('[data-mon]'); if (m) { st.view = new Date(st.view.getFullYear(), st.view.getMonth() + +m.dataset.mon, 1); return render(); }
    const d = t.closest('[data-date]'); if (d) { const [y, mo, n] = d.dataset.date.split('-').map(Number); st.start = new Date(y, mo - 1, n); return render(); }
    const du = t.closest('[data-dur]'); if (du) { st.variant = du.dataset.dur; return render(); }
    const tr = t.closest('[data-trav]'); if (tr) { st.travellers = Math.max(1, Math.min(8, st.travellers + +tr.dataset.trav)); return render(); }
  });
  render();

  /* seasons explorer */
  const cards = $$('[data-season]');
  const det = $('[data-season-detail]');
  const day = $('[data-daylight]');
  const hrs = { 1: 4.5, 2: 8, 3: 11, 4: 15, 5: 18.5, 6: 21.5, 7: 20, 8: 16.5, 9: 13, 10: 10, 11: 6, 12: 4.2 };
  day.innerHTML = Object.entries(hrs).map(([m, h]) => `<div style="height:${h / 22 * 100}%" data-m="${m}" title="${MONTHS[m - 1]}: ${DATA.daylight[m]}"><span>${MONTHS[m - 1][0]}</span></div>`).join('');
  const pick = id => {
    const s = DATA.seasons.find(x => x.id === id);
    cards.forEach(c => c.setAttribute('aria-pressed', c.dataset.season === id));
    $$('div', day).forEach(b => b.classList.toggle('on', s.months.includes(+b.dataset.m)));
    det.innerHTML = `<p class="eyebrow">${s.name}</p><h3 class="h3">${s.name} in Iceland</h3><p class="lead">${esc(s.text)}</p>
      <p class="small"><b>Ideas:</b> ${SUGGEST[s.id].map(esc).join(' · ')}</p>
      <p class="small muted">Daylight: ${s.months.map(m => `${MONTHS[m - 1].slice(0, 3)} ${DATA.daylight[m]}`).join(' · ')}</p>
      <button class="btn btn--dark" type="button" data-plan-season="${s.months[0]}">Plan a ${s.name.toLowerCase()} trip</button>`;
  };
  cards.forEach(c => c.addEventListener('click', () => pick(c.dataset.season)));
  det.addEventListener('click', e => {
    const b = e.target.closest('[data-plan-season]');
    if (!b) return;
    const m = +b.dataset.planSeason - 1;
    const now = new Date();
    let y = now.getFullYear(); if (m < now.getMonth()) y++;
    st.view = new Date(y, m, 1);
    if (!allowedMonth(st.pkg, m + 1)) { st.pkg = 'south-coast-escape'; st.variant = P().variants[0].id; }
    st.step = 1; render();
    app.scrollIntoView({ behavior: 'smooth' });
  });
  pick(seasonOfMonth(new Date().getMonth() + 1).id);
}
