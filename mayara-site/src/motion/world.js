// O palco da abertura: a paisagem, a hero e o card do "Como funciona", presos (sticky) dentro de .palco por M.pin telas.
// A cada quadro, u = telas roladas; as camadas vão para o plano daquele trecho (altura da crista em fração da tela)
// e as cenas registradas calculam o que é delas. Depois de M.pin o palco sobe como uma seção comum. Estados de texto e interface
// trocam por marcos (stages), nunca pelo scroll contínuo.
import { gsap } from 'gsap';
import { G, measure, layerSize, crestAt } from './geo.js';
import { M, quantize } from './timeline.js';
import { track } from './track.js';

const $ = (s, r = document) => r.querySelector(s);

export const live = {
  intro: { montanhas: 1, c1: 1, c2: 1, c3: 1, tiles: 1, nuvens: 1, c1a: 1 }, // 1 = no lugar (a abertura começa em 0)
  px: 0, py: 0, // ponteiro suavizado, −1 a 1
};

const frameFns = [];
const stageList = [];
export const onFrame = (fn) => frameFns.push(fn);
const resizeFns = [];
export const onResize = (fn) => resizeFns.push(fn);

// trava de segurança para texto que sai por tempo: fora de [a, b] ele some na hora. Rolando devagar ela nunca aparece
// (o texto já saiu); rolando rápido, impede que a saída de 0,4 s fique por cima da cena seguinte.
export function guard(els, a, b) {
  const arr = [els].flat().filter(Boolean);
  let last = null;
  onFrame((u) => {
    const on = u >= a && u <= b;
    if (on === last) return;
    last = on;
    arr.forEach((e) => { e.style.visibility = on ? 'visible' : 'hidden'; });
  });
}

// marcos: cada cena diz em que u começa cada estado; set(i, anterior) leva a cena ao estado i de onde estiver.
// i = −1 antes do primeiro marco. Rolando rápido, o salto vai direto ao estado de destino.
export function stage(marks, set) {
  const s = { marks, set, i: null };
  stageList.push(s);
  return s;
}
function runStages(u) {
  for (const s of stageList) {
    let i = -1;
    for (let k = 0; k < s.marks.length; k++) if (u >= s.marks[k]) i = k;
    if (i !== s.i) {
      const prev = s.i;
      s.i = i;
      s.set(i, prev);
    }
  }
}

// planos da paisagem: altura da crista (no centro da tela) em fração da altura da tela. Na subida para o app a câmera
// olha para o céu e a paisagem sai por baixo.
const D = {
  montanhas: [[0, 0.72], [M.heroEnd, 0.72], [M.riseEnd, 1.5]],
  c1: [[0, 0.77], [M.heroEnd, 0.77], [M.riseEnd, 1.4]],
  c2: [[0, 0.875], [M.heroEnd, 0.875], [M.riseEnd, 1.45]],
  c3: [[0, 0.96], [M.heroEnd, 0.96], [M.riseEnd, 1.5]],
};
// no celular a tela é alta: as cristas ficam mais baixas para sobrar céu para os textos
const Mob = {
  montanhas: [[0, 0.66], [M.heroEnd, 0.66], [M.riseEnd, 1.5]],
  c1: [[0, 0.73], [M.heroEnd, 0.73], [M.riseEnd, 1.4]],
  c2: [[0, 0.83], [M.heroEnd, 0.83], [M.riseEnd, 1.45]],
  c3: [[0, 0.92], [M.heroEnd, 0.92], [M.riseEnd, 1.5]],
};
const P = { montanhas: [[0, 0]], c1: [[0, 0]], c2: [[0, 0]], c3: [[0, 0]] };
const R = {};
// profundidade de cada camada para o ponteiro (px no desktop)
const DEPTH = { nuvens: 3, montanhas: 5, c1: 9, c2: 13, c3: 18 };
// a abertura sobe cada camada desta distância (fração da tela)
const INTRO = { montanhas: 0.06, c1: 0, c2: 0.34, c3: 0.46 };

const NAMES = ['montanhas', 'c1', 'c2', 'c3'];
const FILE = { montanhas: 'montanhas', c1: 'colina-1', c2: 'colina-2', c3: 'colina-3' };

const layers = {};
let nuvens, palco, world;
let tracks = {};

export function build() {
  world = $('[data-world]');
  nuvens = $('.layer--nuvens', world);
  palco = $('[data-palco]');
  for (const n of NAMES) {
    const el = $(`[data-layer="${n}"]`, world);
    layers[n] = { el, img: el?.querySelector('img'), last: '' };
  }
  layout();
}

export function layout() {
  measure(true);
  const src = G.mobile ? Mob : D;
  tracks = {};
  for (const n of NAMES) {
    tracks[n] = { y: track(src[n]), x: track(P[n]), r: R[n] ? track(R[n]) : null };
    const L = layers[n];
    if (!L.el) continue;
    const s = layerSize(FILE[n]);
    L.w = s.w;
    L.h = s.h;
    L.img.style.width = `${s.w}px`;
    L.img.style.height = `${s.h}px`;
  }
  const nw = Math.max(G.W * 1.1, G.H * 1.2);
  nuvens.querySelector('img').style.width = `${nw}px`;
  nuvens.querySelector('img').style.height = `${nw / 1.5}px`;
  // o palco fica preso por M.pin telas e depois sobe junto com a página
  palco.style.height = `${(M.pin + 1) * G.H}px`;
  world.style.height = `${G.H}px`;
  for (const fn of resizeFns) fn();
}

// posição de cada camada: a crista na coluna do centro da tela vai para a altura do plano
export function layerY(n, u) {
  const L = layers[n];
  const pan = tracks[n].x(u);
  const fx = 0.5 + (pan * G.W) / L.w;
  return { y: tracks[n].y(u) * G.H - crestAt(FILE[n], fx) * L.h, pan };
}
// altura da crista de uma camada (px na tela) numa coluna x da tela, no u atual
export function crestScreenY(n, u, x) {
  const L = layers[n];
  const { y, pan } = layerY(n, u);
  const left = (G.W - L.w) / 2 - pan * G.W;
  const fx = (x - left) / L.w;
  return y + crestAt(FILE[n], fx) * L.h;
}

function placeLayers(u) {
  for (const n of NAMES) {
    const L = layers[n];
    if (!L.el) continue;
    const { y, pan } = layerY(n, u);
    const intro = (1 - (live.intro[n] ?? 1)) * INTRO[n] * G.H;
    const d = DEPTH[n];
    const x = (G.W - L.w) / 2 - pan * G.W - live.px * d;
    const yy = y + intro - live.py * d * 0.4;
    // fora da tela (abaixo), a camada some do compositor
    const hidden = yy > G.H + 4;
    const rot = tracks[n].r ? tracks[n].r(u) : 0;
    const t = hidden ? 'hidden' : `translate3d(${x.toFixed(1)}px,${yy.toFixed(1)}px,0)${rot ? ` rotate(${rot.toFixed(2)}deg)` : ''}`;
    if (t !== L.last) {
      L.last = t;
      if (hidden) L.el.style.visibility = 'hidden';
      else {
        L.el.style.visibility = '';
        L.img.style.transform = t;
      }
    }
  }
  layers.c1.el.style.opacity = live.intro.c1a;
  layers.montanhas.el.style.opacity = live.intro.montanhas;
  // nuvens: andam com as montanhas, mais devagar
  const ny = layerY('montanhas', u).y + layers.montanhas.h * 0.08 - G.H * 0.2;
  nuvens.style.transform = `translate3d(${(-live.px * DEPTH.nuvens).toFixed(1)}px,${(ny * 0.55).toFixed(1)}px,0)`;
  nuvens.style.opacity = live.intro.nuvens;
}

// u: telas roladas. No toque (sem Lenis) o valor é suavizado aqui; com Lenis ele já chega suave.
let uS = 0;
let lenisRef = null;
let reduceRef = false;
let tPrev = 0;
export function current() {
  return uS;
}
// o valor visual vem da passagem (por tempo), não do scroll
let source = null;
export const setSource = (fn) => { source = fn; };
export function rawU() {
  if (source) return source();
  const y = lenisRef ? lenisRef.scroll : scrollY;
  return y / G.H;
}

export function attachLenis(lenis) {
  lenisRef = lenis;
}

export function start({ lenis = null, reduce }) {
  lenisRef = lenis;
  reduceRef = reduce;
  uS = rawU();
  let lastW = innerWidth;
  addEventListener('resize', () => {
    if (G.mobile && innerWidth === lastW && Math.abs(innerHeight - G.H) < 140) return;
    lastW = innerWidth;
    layout();
    lenisRef?.resize();
  });
  gsap.ticker.add((time) => {
    const dt = Math.min(0.05, time - tPrev || 0.016);
    tPrev = time;
    const target = rawU();
    if (lenisRef || reduce || source) uS = target;
    else uS += (target - uS) * (1 - Math.exp(-dt * 11));
    if (Math.abs(target - uS) < 0.0004) uS = target;
    frame(uS, target);
  });
}

let ready = false;
export function frame(u, uRaw = u) {
  if (reduceRef) u = quantize(u);
  // depois que o palco saiu da tela, nada dele precisa ser recalculado
  if (ready && scrollY > (M.pin + 1.05) * G.H) return;
  placeLayers(u);
  for (const fn of frameFns) fn(u);
  runStages(uRaw);
  if (!ready) {
    ready = true;
    world.classList.add('is-ready');
  }
}

export const scrollToU = (u, opts = {}) => {
  const y = u * G.H;
  if (lenisRef) lenisRef.scrollTo(y, { duration: opts.immediate ? 0 : Math.min(2.4, 0.9 + Math.abs(y - lenisRef.scroll) / G.H / 6), immediate: opts.immediate, force: true });
  else scrollTo({ top: y, behavior: reduceRef || opts.immediate ? 'auto' : 'smooth' });
};

