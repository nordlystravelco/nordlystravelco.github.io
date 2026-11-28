import { $, $$ } from '../util.js';

const TEXT = {
  a: ['<b>Plan A</b> — South Coast waterfalls in suitable weather and road conditions.', 'Plan A is the preferred route in suitable conditions: Seljalandsfoss, Skógafoss and the black sand coast.'],
  b: ['<b>Plan B</b> — Storm warning in the south-east? Head west to Snæfellsnes, often under different weather.', 'Plan B is a thoughtful alternative: when wind or road warnings affect the south, the journey turns west — and the waterfalls wait for a calmer day.'],
};

export default function () {
  const sw = $('[data-switch]');
  const stage = $('[data-ws-stage]');
  if (!sw || !stage) return;
  const thumb = $('.switch__thumb', sw);
  const set = plan => {
    $$('[data-plan]', sw).forEach(b => b.setAttribute('aria-pressed', b.dataset.plan === plan));
    const on = $(`[data-plan="${plan}"]`, sw);
    thumb.style.width = on.offsetWidth + 'px';
    thumb.style.transform = `translateX(${on.offsetLeft - 4}px)`;
    stage.classList.toggle('is-b', plan === 'b');
    $('[data-ws-cap]').innerHTML = TEXT[plan][0];
    $('[data-ws-text]').textContent = TEXT[plan][1];
  };
  sw.addEventListener('click', e => { const b = e.target.closest('[data-plan]'); if (b) set(b.dataset.plan); });
  addEventListener('resize', () => set($('[aria-pressed="true"]', sw).dataset.plan));
  set('a');
}
