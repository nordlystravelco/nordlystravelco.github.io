import { DATA } from './data.js';
import { pkg as getPkg } from './util.js';

/** Months in which a package can depart (Northern Lights retreat is seasonal: Sep–Apr). */
export function allowedMonth(slug, month /* 1-12 */) {
  if (slug === 'northern-lights-retreat') return month >= 9 || month <= 4;
  return true;
}
export const seasonOfMonth = m => DATA.seasons.find(s => s.months.includes(m));

/**
 * Proposed-price calculator (concept pricing for the university project).
 * per person = variant price + season adjustment + accommodation upgrade × nights + add-ons
 */
export function quote(slug, opts) {
  const p = getPkg(slug);
  const v = p.variants.find(x => x.id === opts.variant) || p.variants[0];
  const s = DATA.seasons.find(x => x.id === opts.season) || DATA.seasons[3];
  const a = DATA.accommodation.find(x => x.id === opts.acc) || DATA.accommodation[0];
  const travellers = Math.max(1, Math.min(8, opts.travellers || 1));
  const nights = Math.max(1, v.days - 1);
  const addons = DATA.addons.filter(x => (opts.addons || []).includes(x.id));
  const seasonAdj = Math.round(v.price * (s.factor - 1));
  const accAdj = a.per_night * nights;
  const addTotal = addons.reduce((t, x) => t + x.price, 0);
  const pp = v.price + seasonAdj + accAdj + addTotal;
  return {
    pkg: p, variant: v, season: s, acc: a, addons, travellers, nights, pp, total: pp * travellers,
    lines: [
      [`${v.label} (${v.days} days)`, v.price],
      ...(seasonAdj ? [[`${s.name} season`, seasonAdj]] : []),
      ...(accAdj ? [[`${a.label} × ${nights} nights`, accAdj]] : []),
      ...addons.map(x => [x.label, x.price]),
    ],
  };
}
