// Hero: os textos entram ao carregar a página, saem no primeiro toque e voltam ao subir até o topo (por tempo).
import { M } from './timeline.js';
import { stage, guard } from './world.js';
import { gsap } from 'gsap';
import { linesIn, linesOut, blockIn, blockOut, split } from './split.js';

const $ = (s, r = document) => r.querySelector(s);

let entra = () => {};
export const heroEntra = () => entra();

export function initHero({ reduce }) {
  const copy = $('[data-hero-copy]');
  const title = $('.hero__titulo', copy);
  const rest = [$('.hero__lead', copy), $('.hero__cta', copy)];
  const esp = $('[data-hero-esp]');
  guard([copy, esp], -1, M.riseMid - 0.22);
  entra = () => {
    copy.inert = false;
    linesIn(title, { reduce });
    blockIn(rest, { delay: 0.35, reduce });
    blockIn([esp], { delay: 0.5, reduce, y: 10 });
  };
  // na carga, os textos esperam a abertura (intro.js chama heroEntra)
  gsap.set(split(title), { autoAlpha: 0 });
  gsap.set([...rest, esp], { autoAlpha: 0 });
  stage([M.heroOut], (i, prev) => {
    if (prev === null) return;
    if (i < 0) {
      copy.inert = false;
      linesIn(title, { reduce });
      blockIn(rest, { delay: prev === null ? 0.35 : 0.2, reduce });
      blockIn([esp], { delay: 0.3, reduce, y: 10 });
    } else {
      copy.inert = true;
      linesOut(title, { reduce });
      blockOut(rest, { reduce });
      blockOut([esp], { reduce, y: 6 });
    }
  });
}
