import { $, $$, store, eur, photo, esc, root, toast } from './util.js';

const KEY = 'cart';
const listeners = new Set();
export const getCart = () => store.get(KEY, []);
export function setCart(items) {
  store.set(KEY, items);
  render();
  listeners.forEach(f => f(items));
}
export const onCart = f => listeners.add(f);

export function addToCart(item) {
  const items = getCart();
  items.push({ ...item, uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });
  setCart(items);
  toast(`${item.name} added to your trip cart`);
  openCart();
}
export const removeFromCart = uid => setCart(getCart().filter(i => i.uid !== uid));
export const cartTotal = () => getCart().reduce((t, i) => t + i.total, 0);

export function describe(i) {
  const parts = [`${i.variantLabel}`, `${i.travellers} traveller${i.travellers > 1 ? 's' : ''}`];
  if (i.dates) parts.push(i.dates);
  else if (i.season) parts.push(i.season);
  if (i.acc) parts.push(i.acc);
  if (i.addons?.length) parts.push(i.addons.join(', '));
  return parts.join(' · ');
}

function render() {
  const items = getCart();
  $$('[data-cart-count]').forEach(el => { el.textContent = items.length; el.classList.toggle('has', items.length > 0); });
  const body = $('[data-cart-items]');
  const foot = $('[data-cart-foot]');
  if (!body) return;
  if (!items.length) {
    body.innerHTML = `<div class="empty-state"><p class="h3 serif" style="color:var(--ink)">Your cart is empty</p><p>Choose a journey to start planning.</p><a class="btn btn--dark mt-1" href="${root}journeys/">Explore journeys</a></div>`;
    foot.innerHTML = '';
    return;
  }
  body.innerHTML = items.map(i => `
    <div class="cart-item">
      <div class="media"><img src="${photo(i.photo, 320)}" alt="" loading="lazy"></div>
      <div><h4>${esc(i.name)}</h4><p class="small muted" style="margin:0">${esc(describe(i))}</p>
      <p style="margin:6px 0 0"><b>${eur(i.total)}</b> <span class="tiny muted">proposed</span></p>
      <button class="rm" type="button" data-rm="${i.uid}">Remove</button></div>
    </div>`).join('');
  foot.innerHTML = `<div class="row between"><span>Total (proposed)</span><b class="serif" style="font-size:1.8rem;font-weight:400">${eur(cartTotal())}</b></div>
    <a class="btn btn--dark" href="${root}checkout/">Continue to demo checkout</a>
    <p class="tiny muted" style="margin:0">Demo checkout — no payment is taken.</p>`;
}

export function openCart() {
  $('[data-drawer]')?.classList.add('open');
  $('[data-scrim]')?.classList.add('open');
  $('[data-drawer]')?.setAttribute('aria-hidden', 'false');
  setTimeout(() => $('[data-cart-close]')?.focus(), 50);
}
export function closeCart() {
  $('[data-drawer]')?.classList.remove('open');
  $('[data-scrim]')?.classList.remove('open');
  $('[data-drawer]')?.setAttribute('aria-hidden', 'true');
}

export function initCart() {
  render();
  document.addEventListener('click', e => {
    if (e.target.closest('[data-cart-open]')) openCart();
    if (e.target.closest('[data-cart-close]') || e.target.matches('[data-scrim]')) closeCart();
    const rm = e.target.closest('[data-rm]');
    if (rm) { removeFromCart(rm.dataset.rm); toast('Removed from your cart'); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });
  window.addEventListener('storage', e => { if (e.key === 'nordlys:cart') render(); });
}
