// Seções comuns: cada título entra por linha e cada bloco sobe e acende quando chega à tela, uma vez só (por tempo).
import { linesIn, blockIn, split } from './split.js';

export function reveal({ reduce }) {
  const secoes = [...document.querySelectorAll('.secao, .val, .fim')];
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const t = e.target;
      if (t.matches('[data-split]')) linesIn(t, { reduce });
      else blockIn([t], { reduce, y: 28, delay: Number(t.dataset.delay || 0) });
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  for (const s of secoes) {
    s.querySelectorAll('[data-split]').forEach((t) => { split(t); io.observe(t); });
    // cards de uma mesma grade entram em escada
    s.querySelectorAll('[data-reveal]').forEach((b) => {
      const irmaos = [...b.parentElement.querySelectorAll(':scope > [data-reveal]')];
      if (irmaos.length > 2) b.dataset.delay = String((irmaos.indexOf(b) % 4) * 0.08);
      io.observe(b);
    });
  }
}
