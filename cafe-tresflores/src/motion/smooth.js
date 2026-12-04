// Lenis no relógio do GSAP. Sem Lenis com movimento reduzido.
// v6: o toque volta a ser a rolagem nativa do celular (sem syncTouch) e a roda não tem mais freio (guia.js saiu): com
// o filme tocando sozinho, a velocidade do gesto não muda o ritmo das imagens, e a rolagem pode ser solta.
import gsap from 'gsap';
import Lenis from 'lenis';
import { REDUZIDO } from './ease.js';

export function criarScroll() {
  if (REDUZIDO) return null;
  const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
