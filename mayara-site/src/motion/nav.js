// Nav: some ao descer depois da hero e volta ao subir, com fundo de vidro. "Como funciona" leva ao card já assentado;
// os outros links levam ao topo de cada seção.
import { G } from './geo.js';
import { M } from './timeline.js';
import { scrollToU } from './world.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initNav() {
  const nav = $('[data-nav]');
  const menu = $('[data-menu]');
  const open = $('[data-menu-open]');
  // direção pela distância acumulada desde a última troca: o Lenis rola em passos pequenos no fim de cada gesto
  let anchor = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    const u = y / G.H;
    if (u < 0.04) {
      nav.classList.remove('is-hidden', 'is-glass');
      anchor = y;
      return;
    }
    nav.classList.add('is-glass');
    if (y > anchor + 14) {
      if (u > 0.1) nav.classList.add('is-hidden');
      anchor = y;
    } else if (y < anchor - 14) {
      nav.classList.remove('is-hidden');
      anchor = y;
    }
  }, { passive: true });

  const close = () => {
    if (menu.hidden) return;
    menu.hidden = true;
    open.setAttribute('aria-expanded', 'false');
    open.focus({ preventScroll: true });
  };
  open.addEventListener('click', () => {
    menu.hidden = false;
    open.setAttribute('aria-expanded', 'true');
    menu.querySelector('a').focus({ preventScroll: true });
  });
  $('[data-menu-close]').addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  $$('[data-go]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    close();
    const go = a.dataset.go;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ids = { esp: 'especialidades', psi: 'sobre', faq: 'duvidas', val: 'atendimento', fim: 'contato' };
    const top = go === 'topo' ? 0 : go === 'como' ? M.pin * G.H : document.getElementById(ids[go]).getBoundingClientRect().top + scrollY;
    scrollToU(top / G.H, { immediate: reduce });
  }));
}
