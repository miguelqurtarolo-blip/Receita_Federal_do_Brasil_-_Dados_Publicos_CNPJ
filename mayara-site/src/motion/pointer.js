// Profundidade no mouse: as camadas se deslocam um pouco com o ponteiro, a da frente mais que a do fundo.
import { gsap } from 'gsap';
import { live } from './world.js';

export function pointer({ reduce }) {
  if (reduce || !matchMedia('(pointer: fine)').matches) return;
  let tx = 0;
  let ty = 0;
  addEventListener('pointermove', (e) => {
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  gsap.ticker.add((t, dt) => {
    const k = 1 - Math.exp((-dt / 1000) * 2.6);
    live.px += (tx - live.px) * k;
    live.py += (ty - live.py) * k;
  });
}
