// A passagem da abertura (hero → card) é um evento com tempo e curva definidos aqui, nunca o scroll da pessoa.
// Existem dois estados: a hero (scroll 0) e o card (scroll P, onde o palco ainda está preso). O primeiro gesto para
// baixo na hero toca a ida inteira; um gesto para cima no card toca a volta. Durante o evento (e enquanto a inércia
// daquele gesto ainda chega) a roda e o toque não mexem em nada. Como o palco é sticky, o salto do scroll de 0 a P
// não se vê: quem anda na tela é só o valor visual (vis.u), animado por tempo.
// Teclado, barra de rolagem e links caem no mesmo esquema pelo evento de scroll.
import { gsap } from 'gsap';
import { G } from './geo.js';
import { M } from './timeline.js';

export const vis = { u: 0 };
const QUIETO = 220; // ms sem evento de roda = o gesto acabou
const IDA = 4.2; // s, hero → card
const VOLTA = 3.2; // s, card → hero
// curva senoidal: começa e chega devagar, sem disparar no meio
const manso = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

export function passagem({ reduce, lenis = null }) {
  // com o Lenis, saltar é parar a rolagem suave dele no lugar; sem ele, o scroll nativo
  const jump = (y) => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y));
  const P = () => Math.round(M.pin * G.H);
  let estado = 'hero';
  let busy = false;
  let cauda = false;
  let travaY = 0;
  let lastT = 0;
  let lastAbs = 0;
  let tween = null;
  let lastInput = -1e9; // último evento de roda ou toque

  // trava: o gesto (roda/dedo) pediu o evento; o scroll fica parado no estado até o fim. Sem trava (teclado, link,
  // barra, inércia), o scroll segue para onde ia e só a animação toca.
  let trava = false;
  const go = (alvo, { travar = true } = {}) => {
    if (alvo === estado) return;
    estado = alvo;
    busy = true;
    trava = travar;
    if (travar) {
      cauda = true;
      travaY = alvo === 'hero' ? 0 : P();
      jump(travaY);
    }
    tween?.kill();
    tween = gsap.to(vis, {
      u: alvo === 'card' ? M.riseEnd : 0,
      duration: reduce ? 0 : alvo === 'card' ? IDA : VOLTA,
      ease: manso,
      onComplete: () => { busy = false; },
    });
  };

  // roda: decide se o evento toca; nunca deixa o scroll atravessar o trecho preso. Devolve false para engolir o
  // evento (no Lenis, pelo virtualScroll; sem ele, preventDefault).
  const roda = (deltaY, ctrl) => {
    if (ctrl || !deltaY) return true;
    const now = performance.now();
    const abs = Math.abs(deltaY);
    const novo = now - lastT > QUIETO || (abs > lastAbs * 1.6 && abs > 12);
    lastT = now;
    lastAbs = abs;
    lastInput = now;
    if (novo && !busy) cauda = false;
    if ((busy && trava) || cauda) return false;
    const y = lenis ? lenis.targetScroll : scrollY;
    const p = P();
    if (estado === 'hero' && deltaY > 0) { go('card'); return false; }
    if (estado === 'card' && deltaY < 0) {
      if (y <= p + 2) { go('hero'); return false; }
      // subindo pela página: pousa no card (com o Lenis, devagar); o próximo gesto faz a volta
      if (y + deltaY < p) {
        if (lenis) lenis.scrollTo(p, { force: true, duration: 0.9 });
        else scrollTo(0, p);
        cauda = true;
        return false;
      }
    }
    return true;
  };
  if (lenis) {
    lenis.options.virtualScroll = ({ deltaY, event }) => (event.type === 'wheel' ? roda(deltaY, event.ctrlKey) : true);
  } else {
    addEventListener('wheel', (e) => { if (!roda(e.deltaY, e.ctrlKey)) e.preventDefault(); }, { passive: false });
  }

  // toque: o mesmo, pelo sentido do dedo
  let ty = 0;
  addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; lastInput = performance.now(); }, { passive: true });
  addEventListener('touchend', () => { lastInput = performance.now(); }, { passive: true });
  addEventListener('touchmove', (e) => {
    const dy = ty - e.touches[0].clientY; // > 0 = rolar para baixo
    lastInput = performance.now();
    if (busy && trava) { if (e.cancelable) e.preventDefault(); return; }
    if (Math.abs(dy) < 8) return;
    const p = P();
    if (estado === 'hero' && dy > 0) { if (e.cancelable) e.preventDefault(); go('card'); }
    else if (estado === 'card' && dy < 0 && scrollY <= p + 2) { if (e.cancelable) e.preventDefault(); go('hero'); }
  }, { passive: false });

  // qualquer outro caminho (teclado, barra, link, inércia do toque): o scroll diz o estado, o evento faz a animação
  addEventListener('scroll', () => {
    const y = scrollY;
    if (busy) {
      if (trava && Math.abs(y - travaY) > 1) jump(travaY);
      if (trava) return;
    }
    const p = P();
    // rolagem que ainda vem de um gesto (roda suave, inércia do dedo) para no card; a volta é só no gesto seguinte
    const doGesto = performance.now() - lastInput < 900;
    if (estado === 'card' && y < p - 2 && doGesto) { jump(p); cauda = true; return; }
    if (estado === 'hero' && y > 2) go('card', { travar: !doGesto ? false : true });
    else if (estado === 'card' && y < p - 2) go('hero', { travar: false });
  }, { passive: true });
}
