import { DATA } from '../data.js';
import { $, $$, esc, photo, store, toast, isMobile } from '../util.js';
import { ICELAND } from '../iceland-outline.js';
import { proj } from '../map3d.js';

const crest = `<svg class="crest" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="14.5" opacity=".5"/><path d="M5 22 11 14l4 5 4-7 8 10"/><path d="M7 10c5-4 13-4 18 0" opacity=".8"/></svg>`;

function miniMap(collected) {
  const pts = ICELAND.map(([lo, la]) => proj(lo, la));
  const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
  const mx = Math.min(...xs), mz = Math.min(...zs), w = Math.max(...xs) - mx, h = Math.max(...zs) - mz;
  const d = 'M' + pts.map(([x, z]) => `${(x - mx).toFixed(2)},${(z - mz).toFixed(2)}`).join('L') + 'Z';
  const dots = DATA.destinations.map(ds => {
    const [x, z] = proj(ds.lon, ds.lat);
    const on = collected.includes(ds.slug);
    return `<circle cx="${(x - mx).toFixed(2)}" cy="${(z - mz).toFixed(2)}" r="${on ? 0.13 : 0.07}" fill="${on ? '#397A7B' : 'none'}" stroke="#397A7B" stroke-width="0.03"><title>${esc(ds.name)}</title></circle>`;
  }).join('');
  return `<svg viewBox="-0.2 -0.2 ${w + 0.4} ${h + 0.4}" style="width:100%;margin-top:8px"><path d="${d}" fill="#E9E7E0" stroke="#777C7B" stroke-width="0.025"/>${dots}</svg>`;
}

export default function () {
  const stage = $('[data-passport]');
  if (!stage) return;
  const sig = DATA.packages.find(p => p.slug === 'weather-switch-adventure');
  let flipped = 0;

  const leaves = () => {
    const st = store.get('passport', { name: '', note: '', stamps: ['reykjavik', 'snaefellsnes', 'jokulsarlon'] });
    return [
      {
        front: `<div class="book__face book__cover">${crest}<div><p class="tiny" style="letter-spacing:.3em;opacity:.7">NORDLYS TRAVEL CO.</p><h3>Digital Travel<br>Passport</h3></div><p class="tiny" style="opacity:.7">CONCEPT DEMONSTRATION<br>Click to open ›</p></div>`,
        back: `<div class="book__face book__face--back"><p class="pp-k">Passport holder</p><p class="pp-h">Iceland, ${new Date().getFullYear()}</p>
          <label class="tiny muted" for="pp-name">Your name (saved only on this device)</label>
          <input class="pp-input" id="pp-name" data-pp-field="name" value="${esc(st.name)}" placeholder="Write your name…" maxlength="40">
          <p class="pp-k" style="margin-top:18px">Journey</p><p style="margin:4px 0 0;font-size:14px">${esc(sig.name)}</p>
          <p class="pp-k" style="margin-top:14px">Plan</p><p style="margin:4px 0 0;font-size:14px">8 days · Plan A with 3 Plan B switches</p>
          <p class="pp-note" style="margin-top:18px">“The weather may change. Your sense of adventure doesn't.”</p></div>`,
      },
      {
        front: `<div class="book__face"><p class="pp-k">Places collected</p><p class="pp-h">Tap a stamp to collect</p>
          <div class="stamps">${DATA.destinations.slice(0, 9).map((d, i) => `<button type="button" class="stamp ${st.stamps.includes(d.slug) ? '' : 'empty'}" data-stamp="${d.slug}" style="--r:${[-8, 6, -3, 9, -10, 4, -6, 8, -2][i]}deg" aria-pressed="${st.stamps.includes(d.slug)}">${esc(d.name)}</button>`).join('')}</div>
          <p class="tiny muted" style="margin-top:10px">${st.stamps.length} of ${DATA.destinations.length} places</p></div>`,
        back: `<div class="book__face book__face--back"><p class="pp-k">Photographs</p>
          <div class="pp-photo"><img src="${photo('jokulsarlon2', 640)}" alt="Icebergs at Jökulsárlón"></div><p class="pp-note">Day 6 — icebergs older than cities.</p>
          <div class="pp-photo" style="transform:rotate(2deg);width:70%;margin-left:auto"><img src="${photo('kirkjufell2', 640)}" alt="Kirkjufell"></div></div>`,
      },
      {
        front: `<div class="book__face"><p class="pp-k">Memory entry · Day 3</p><p class="pp-h">The Plan B day</p>
          <div class="pp-photo" style="transform:rotate(1deg)"><img src="${photo('akureyri', 640)}" alt="Akureyri fjord"></div>
          <p class="pp-note">Storm in the south, so we drove north. Akureyri's heart-shaped traffic lights made us laugh. Best soup of the trip.</p>
          <p class="tiny muted">📍 Akureyri · ☁ Plan B · 330 km</p></div>`,
        back: `<div class="book__face book__face--back"><p class="pp-k">Local moments</p><p class="pp-h">One every day</p>
          <ul style="margin:0;padding:0;list-style:none;display:grid;gap:7px;font-size:clamp(11px,1.2vw,13px)">${sig.days.map((d, i) => `<li style="display:flex;gap:8px"><span style="color:var(--glacier);font-weight:700">${String(i + 1).padStart(2, '0')}</span>${esc(d.a.moment)}</li>`).join('')}</ul></div>`,
      },
      {
        front: `<div class="book__face"><p class="pp-k">Map locations</p><p class="pp-h">Your Iceland</p>${miniMap(st.stamps)}<p class="tiny muted">Filled circles = collected places</p></div>`,
        back: `<div class="book__face book__face--back"><p class="pp-k">Personal note</p><p class="pp-h">Write your own memory</p>
          <textarea class="pp-input" data-pp-field="note" rows="6" style="resize:none;border:1px dashed var(--volcanic);padding:10px;border-radius:6px" placeholder="What would you want to remember?" maxlength="280">${esc(st.note)}</textarea>
          <p class="tiny muted" style="margin-top:8px">Saved only in this browser. Digital Travel Passport concept — not a real app.</p></div>`,
      },
    ];
  };

  function render() {
    const L = leaves();
    stage.innerHTML = `<div class="book" data-book>${'<div class="book__base"></div>'}${L.map((l, i) => `<div class="book__page" data-leaf="${i}">${l.front}${l.back}</div>`).join('')}</div>`;
    layout();
  }
  function layout() {
    const pages = $$('[data-leaf]', stage);
    const n = pages.length;
    pages.forEach((p, i) => {
      const f = i < flipped;
      p.classList.toggle('flipped', f);
      p.style.zIndex = f ? i + 1 : n - i + 10;
    });
    const book = $('[data-book]', stage);
    book.style.transform = isMobile() ? '' : flipped === 0 ? 'rotateX(8deg) translateX(-25%)' : flipped === n ? 'rotateX(8deg) translateX(25%)' : 'rotateX(8deg)';
    $('.book__base', stage).style.opacity = flipped === 0 ? 0 : 1;
    $('[data-pp-count]').textContent = flipped === 0 ? 'Cover' : `Spread ${flipped} of ${n}`;
    $('[data-pp-prev]').disabled = flipped === 0;
    $('[data-pp-next]').disabled = flipped === n;
  }
  const go = d => { flipped = Math.max(0, Math.min(4, flipped + d)); layout(); };

  stage.addEventListener('click', e => {
    if (e.target.closest('input, textarea, button')) {
      const s = e.target.closest('[data-stamp]');
      if (s) {
        const st = store.get('passport', { name: '', note: '', stamps: [] });
        const set = new Set(st.stamps);
        set.has(s.dataset.stamp) ? set.delete(s.dataset.stamp) : set.add(s.dataset.stamp);
        st.stamps = [...set]; store.set('passport', st);
        if (set.has(s.dataset.stamp)) toast('Stamp collected ✦');
        const keep = flipped; render(); flipped = keep; layout();
      }
      return;
    }
    const leaf = e.target.closest('[data-leaf]');
    if (!leaf) return;
    const i = +leaf.dataset.leaf;
    go(i < flipped ? -1 : 1);
  });
  stage.addEventListener('input', e => {
    const f = e.target.dataset.ppField;
    if (!f) return;
    const st = store.get('passport', { name: '', note: '', stamps: [] });
    st[f] = e.target.value; store.set('passport', st);
  });
  $('[data-pp-prev]').addEventListener('click', () => go(-1));
  $('[data-pp-next]').addEventListener('click', () => go(1));
  addEventListener('resize', layout);
  render();
}
