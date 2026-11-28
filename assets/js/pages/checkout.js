import { $, eur, esc, photo, root } from '../util.js';
import { getCart, setCart, onCart, cartTotal, describe } from '../cart.js';

export default function () {
  const items = $('[data-checkout-items]');
  const sum = $('[data-checkout-summary]');
  let done = null;

  function render() {
    if (done) return;
    const c = getCart();
    if (!c.length) {
      items.innerHTML = `<div class="empty-state" style="text-align:left;padding:20px 0"><p class="h3 serif" style="color:var(--ink)">Your trip cart is empty.</p><p>Configure a journey or use the travel calendar to start.</p><div class="row mt-1"><a class="btn btn--dark" href="${root}journeys/">Explore journeys</a><a class="btn btn--ghost" href="${root}calendar/">Travel calendar</a></div></div>`;
      sum.innerHTML = `<p class="eyebrow" style="color:var(--aurora)">Demo checkout</p><p>No items yet.</p>`;
      return;
    }
    items.innerHTML = c.map(i => `<div class="cart-item" style="grid-template-columns:140px 1fr">
      <div class="media" style="aspect-ratio:4/3"><img src="${photo(i.photo, 480)}" alt=""></div>
      <div><h3 class="h4">${esc(i.name)}</h3><p class="small muted" style="margin:4px 0">${esc(describe(i))}</p>
      <p style="margin:0">${eur(i.pp)} pp × ${i.travellers} = <b>${eur(i.total)}</b> <span class="tiny muted">proposed</span></p>
      <button class="rm" type="button" data-rm="${i.uid}">Remove</button></div></div>`).join('') +
      `<form class="form-grid mt-3" data-order novalidate>
        <h2 class="h3 full">Traveller details</h2>
        <div class="demo-banner full">Demo checkout — no payment details are requested and no booking is created.</div>
        <div class="field"><label for="o-name">Full name</label><input class="input" id="o-name" required autocomplete="name"><span class="err">Please enter your name.</span></div>
        <div class="field"><label for="o-email">Email</label><input class="input" id="o-email" type="email" required autocomplete="email"><span class="err">Please enter a valid email.</span></div>
        <label class="full row" style="gap:10px;font-size:14px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" required id="o-ok" style="margin-top:4px"> I understand this is a university project demonstration and no real trip is booked.</label>
        <div class="full"><button class="btn btn--dark" type="submit">Place demo order</button></div>
      </form>`;
    sum.innerHTML = `<p class="eyebrow" style="color:var(--aurora)">Order summary · demo</p>
      ${c.map(i => `<div class="line"><span>${esc(i.name)}</span><span>${eur(i.total)}</span></div>`).join('')}
      <div class="line" style="border-top:1px solid var(--line-dark);padding-top:12px"><span>Total (proposed)</span><span></span></div>
      <p class="total">${eur(cartTotal())}</p>
      <p class="tiny" style="opacity:.6;margin:0">Proposed project prices. Plans may adapt to weather and road conditions.</p>`;
  }

  document.addEventListener('submit', e => {
    if (!e.target.matches('[data-order]')) return;
    e.preventDefault();
    const f = e.target;
    let ok = true;
    f.querySelectorAll('[required]').forEach(i => {
      const bad = i.type === 'checkbox' ? !i.checked : (!i.value.trim() || !i.checkValidity());
      i.closest('.field')?.classList.toggle('invalid', bad);
      if (bad && ok) { i.focus(); ok = false; }
    });
    if (!ok) return;
    const ref = 'NORD-DEMO-' + Math.random().toString(36).slice(2, 7).toUpperCase();
    const total = cartTotal();
    done = ref;
    setCart([]);
    items.innerHTML = `<div class="success" style="text-align:left;padding:0"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin:0 0 18px"><circle cx="32" cy="32" r="29"/><path d="M20 33l8 8 16-17"/></svg>
      <h2 class="h2">Takk fyrir — thank you!</h2>
      <p class="lead">Your demo order <b>${ref}</b> is complete. No payment was taken and no trip was booked.</p>
      <p class="muted">In a real launch, you'd now receive your Digital Travel Passport and a planning call invitation.</p>
      <div class="row mt-2"><a class="btn btn--dark" href="${root}weather-switch/#passport">Open the Passport demo</a><a class="btn btn--ghost" href="${root}">Back home</a></div></div>`;
    sum.innerHTML = `<p class="eyebrow" style="color:var(--aurora)">Demo order</p><p class="h3" style="margin:0">${ref}</p><p class="total">${eur(total)}</p><p class="tiny" style="opacity:.6;margin:0">Demonstration only.</p>`;
  });
  onCart(render);
  render();
}
