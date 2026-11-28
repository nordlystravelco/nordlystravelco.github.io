import { $, $$, eur, root, esc, pkg } from '../util.js';
import { quote } from '../pricing.js';
import { addToCart } from '../cart.js';

export default function () {
  const form = $('[data-configurator]');
  if (!form) return;
  const slug = form.dataset.package;
  const sum = $('[data-summary]', form);
  const out = form.querySelector('output[name="travellers"]');
  let travellers = 2;
  let last = 0;

  const read = () => ({
    variant: form.variant.value,
    season: form.querySelector('input[name="season"]:checked')?.value,
    acc: form.acc.value,
    addons: $$('input[name="addon"]:checked', form).map(i => i.value),
    travellers,
  });

  function render() {
    const o = read();
    const q = quote(slug, o);
    out.textContent = travellers;
    sum.innerHTML = `
      <p class="eyebrow" style="color:var(--aurora)">Your journey · proposed price</p>
      <p class="h3" style="margin:0">${esc(q.pkg.short_name)}</p>
      ${q.lines.map(([l, v]) => `<div class="line"><span>${esc(l)}</span><span>${eur(v)}</span></div>`).join('')}
      <div class="line" style="border-top:1px solid var(--line-dark);padding-top:12px"><span>Per person</span><b>${eur(q.pp)}</b></div>
      <div class="line"><span>× ${travellers} traveller${travellers > 1 ? 's' : ''}</span><span></span></div>
      <p class="total${q.total !== last ? ' bump' : ''}">${eur(q.total)}</p>
      <p class="tiny" style="opacity:.6;margin:0">Proposed project price — not a verified commercial offer. ${slug === 'northern-lights-retreat' ? 'Northern lights sightings cannot be guaranteed.' : ''}</p>
      <button class="btn btn--light" type="button" data-add>Add to trip cart</button>
      <a class="btn btn--ghost" style="color:var(--ice)" href="${root}calendar/?package=${slug}&variant=${o.variant}&travellers=${travellers}">Choose dates in the calendar</a>`;
    last = q.total;
    const t = $('.total', sum);
    t.addEventListener('animationend', () => t.classList.remove('bump'), { once: true });
  }

  form.addEventListener('change', render);
  form.addEventListener('click', e => {
    const s = e.target.closest('[data-step]');
    if (s) { travellers = Math.max(1, Math.min(8, travellers + +s.dataset.step)); render(); }
    if (e.target.closest('[data-add]')) {
      const o = read();
      const q = quote(slug, o);
      addToCart({
        pkg: slug, name: q.pkg.name, photo: q.pkg.photo, variantLabel: q.variant.label, days: q.variant.days,
        travellers, season: q.season.name + ' season', acc: q.acc.label, addons: q.addons.map(a => a.label), pp: q.pp, total: q.total,
      });
    }
  });
  form.addEventListener('submit', e => e.preventDefault());
  render();
  void pkg;
}
