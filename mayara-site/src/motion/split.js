// Títulos por linha: cada linha numa máscara com folga para acentos e descendentes. Entram subindo pela máscara
// (por tempo, ~1 s) e saem sem atravessar a máscara: somem no lugar, subindo um pouco. Nada disso segue o scroll.
//
// Um tween por elemento, com o atraso calculado aqui, em vez de `stagger`: um tween com stagger vira uma timeline
// interna que o killTweensOf não cancela antes de começar, e aí um título que entrou e saiu rápido (scroll rápido)
// voltava sozinho no fim do atraso.
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { OUT, IN } from './ease.js';

gsap.registerPlugin(SplitText);

const splits = new Map();
const list = (els) => (typeof els === 'string' ? [...document.querySelectorAll(els)] : [els].flat()).filter(Boolean);

export function split(el) {
  if (splits.has(el)) return splits.get(el);
  const s = SplitText.create(el, { type: 'lines', linesClass: 'ln', mask: 'lines' });
  gsap.set(s.lines, { autoAlpha: 0 });
  el.style.visibility = 'inherit';
  splits.set(el, s.lines);
  return s.lines;
}

function each(els, from, to, gap) {
  const arr = list(els);
  gsap.killTweensOf(arr);
  arr.forEach((e, i) => {
    const vars = { ...to, delay: (to.delay || 0) + i * gap };
    if (from) gsap.fromTo(e, from, vars);
    else gsap.to(e, vars);
  });
}

export function linesIn(el, { delay = 0, reduce = false } = {}) {
  const lines = split(el);
  if (reduce) return each(lines, { autoAlpha: 0, yPercent: 0 }, { autoAlpha: 1, duration: 0.3, delay }, 0);
  return each(lines, { yPercent: 165, autoAlpha: 1 }, { yPercent: 0, duration: 1.05, ease: OUT, delay }, 0.085);
}

export function linesOut(el, { reduce = false } = {}) {
  const lines = split(el);
  return each(lines, null, { yPercent: reduce ? 0 : -8, autoAlpha: 0, duration: reduce ? 0.2 : 0.42, ease: IN }, 0.03);
}

// blocos que não são título (parágrafo, botões): sobem pouco e acendem
export function blockIn(els, { delay = 0, y = 16, reduce = false, stagger = 0.07 } = {}) {
  return each(els, { y: reduce ? 0 : y, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: reduce ? 0.3 : 0.9, ease: OUT, delay }, reduce ? 0 : stagger);
}
export function blockOut(els, { reduce = false, y = -8 } = {}) {
  return each(els, null, { y: reduce ? 0 : y, autoAlpha: 0, duration: reduce ? 0.2 : 0.38, ease: IN }, reduce ? 0 : 0.03);
}
