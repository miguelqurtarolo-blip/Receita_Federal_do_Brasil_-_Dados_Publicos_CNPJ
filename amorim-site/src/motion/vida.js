// Prova viva: o vídeo de treino só baixa e toca quando aparece na tela, e pausa quando sai (poupa dados e bateria).
// Com movimento reduzido, não toca sozinho: ganha os controles.
import { REDUZIDO } from './smooth.js';

export function vida() {
  const video = document.querySelector('.vida video');
  if (!video) return;
  if (REDUZIDO) { video.controls = true; return; }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) video.play().catch(() => { video.controls = true; });
    else video.pause();
  }, { threshold: 0.25 }).observe(video);
}
