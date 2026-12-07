// A abertura: espera o CSS, as fontes e as imagens da hero (o corpo fica invisível sobre a cor do céu até lá, pelo
// <style> do index.html) e monta a paisagem de trás para a frente, por tempo: nuvens e montanhas acendem, as colinas
// sobem do pé da tela (as de trás primeiro), os dois vídeos sobem por trás delas, o título entra por linha e a nav
// desce. Rolar durante a abertura não estraga nada: a passagem anda por cima dela.
import { gsap } from 'gsap';
import { live } from './world.js';
import { heroEntra } from './hero.js';
import { OUT } from './ease.js';
import { vis } from './passagem.js';
import { M } from './timeline.js';

const TETO = 3500; // ms: com rede ruim, a página aparece mesmo sem tudo carregado

function carregou() {
  const imgs = [...document.querySelectorAll('.world .layer img, .call__room-img, .call__self img, .call__fill')];
  const espera = [document.fonts?.ready, ...imgs.map((im) => (im.decode ? im.decode() : Promise.resolve()).catch(() => {}))];
  return Promise.race([Promise.all(espera), new Promise((r) => setTimeout(r, TETO))]);
}

export function intro({ reduce }) {
  const I = live.intro;
  const nav = document.querySelector('[data-nav]');
  if (!reduce) {
    Object.assign(I, { nuvens: 0, montanhas: 0, c1: 0, c1a: 0, c2: 0, c3: 0, tiles: 0 });
    gsap.set(nav, { yPercent: -60, autoAlpha: 0 });
  }
  carregou().then(() => {
    // dois quadros para o motor pôr tudo no lugar antes de mostrar o corpo
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.documentElement.classList.add('is-pronto');
      if (reduce) { heroEntra(); return; }
      if (vis.u > 0) { gsap.set(nav, { clearProps: 'transform,opacity,visibility' }); }
      gsap.timeline()
        .to(I, { nuvens: 1, duration: 2.2, ease: 'sine.out' }, 0)
        .to(I, { montanhas: 1, duration: 2.0, ease: OUT }, 0.05)
        .to(I, { c1: 1, c1a: 1, duration: 1.8, ease: OUT }, 0.3)
        .to(I, { c2: 1, duration: 2.0, ease: OUT }, 0.45)
        .to(I, { c3: 1, duration: 2.1, ease: OUT }, 0.6)
        .to(I, { tiles: 1, duration: 2.0, ease: OUT }, 0.8)
        // se a pessoa já rolou para o card, os textos da hero não voltam
        .call(() => { if (vis.u < M.heroOut) heroEntra(); }, null, 1.0)
        // a nav devolve o transform para as classes dela (is-hidden) quando chega
        .to(nav, { yPercent: 0, autoAlpha: 1, duration: 1.1, ease: OUT, clearProps: 'transform,opacity,visibility' }, 1.4);
    }));
  });
}
