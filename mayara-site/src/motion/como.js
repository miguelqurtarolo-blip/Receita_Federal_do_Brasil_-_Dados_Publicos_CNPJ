// "Como funciona": o título entra quando o card acorda; o parágrafo da direita troca a cada passo (por tempo).
import { onPasso } from './call.js';
import { gsap } from 'gsap';
import { linesIn, linesOut, blockIn, blockOut, split } from './split.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initComo({ reduce }) {
  const root = $('[data-scene="como"]');
  const title = $('.como__titulo', root);
  const passos = $$('[data-passo]', root);
  root.inert = true;
  gsap.set(split(title), { autoAlpha: 0 });
  gsap.set(passos, { autoAlpha: 0 });
  onPasso((i, prev) => {
    const on = i >= 0;
    const was = prev >= 0;
    root.inert = !on;
    if (on && !was) linesIn(title, { reduce, delay: 0.1 });
    if (!on && was) linesOut(title, { reduce });
    passos.forEach((p, k) => {
      if (k === i) blockIn([p], { delay: was ? 0.32 : 0.35, reduce, y: 14 });
      else if (k === prev) blockOut([p], { reduce });
    });
  });
}
