import { $, $$, esc } from '../util.js';

export default function () {
  const f = $('[data-contact]');
  if (!f) return;
  f.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('[required]', f).forEach(i => {
      const bad = !i.value.trim() || !i.checkValidity();
      i.closest('.field').classList.toggle('invalid', bad);
      i.setAttribute('aria-invalid', bad);
      if (bad && ok) { i.focus(); ok = false; }
    });
    if (!ok) return;
    const name = f.name.value.trim().split(' ')[0];
    f.innerHTML = `<div class="success full"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="29"/><path d="M20 33l8 8 16-17"/></svg>
      <h2 class="h3">Thank you, ${esc(name)}.</h2>
      <p class="lead mx-auto" style="max-width:30rem">This is a demonstration form, so your enquiry has <b>not</b> been sent or stored. In a real launch, a Nordlys planner would reply within two working days.</p>
      <a class="btn btn--dark mt-1" href="../journeys/">Explore our journeys</a></div>`;
  });
  f.addEventListener('input', e => e.target.closest('.field')?.classList.remove('invalid'));
}
