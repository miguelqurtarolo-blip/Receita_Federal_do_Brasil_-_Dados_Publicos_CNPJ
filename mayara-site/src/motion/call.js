// A chamada: os dois vídeos da hero. Pelo scroll, sobem de trás das colinas até o centro; a moldura do vídeo da
// psicóloga abre até virar o card de largura inteira (a sala dela, desfocada, aparece em volta e o vídeo fica nítido no
// meio) e o vídeo do paciente encolhe até o avatar "Você" no topo do app. Por marco, o card vira o palco dos três
// passos do "Como funciona"; no passo 3 o avatar abre de novo e os dois vídeos ficam lado a lado, como numa chamada.
// Os passos andam por tempo, em ciclo, até a pessoa mexer no app; aí ficam onde ela deixou.
import { gsap } from 'gsap';
import { G } from './geo.js';
import { M } from './timeline.js';
import { live, onFrame, onResize, stage, scrollToU } from './world.js';
import { clicavel } from './clicavel.js';
import { span, lerp, lerpRect } from './track.js';
import { inOut, outCubic, inCubic } from './ease.js';
import { OUT, IN, IO } from './ease.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const S = {
  tile: 0, // 0 = paciente no avatar do topo do app, 1 = vídeo dele na chamada (passo 3)
};

let el = {};
let geo = {};
let reduce = false;

export function initCall(opts) {
  reduce = opts.reduce;
  const root = $('[data-call]');
  el = {
    root,
    frame: $('[data-call-frame]', root),
    room: $('[data-call-room]', root),
    label: $('[data-call-label]', root),
    chip: $('[data-call-chip]', root),
    self: $('[data-call-self]', root),
    selfLabel: $('[data-self-label]', root),
    app: $('[data-app]', root),
    steps: $$('[data-app-steps] li', root),
    pill: $('[data-app-pill]', root),
    slot: $('[data-me-slot]', root),
    states: $$('[data-state]', root),
    chipsTema: $$('[data-chips="tema"] li', root),
    chipsCom: $$('[data-chips="com"] li', root),
    bar: $('[data-ask-bar]', root),
    picks: $$('[data-pick]', root),
    pickSlot: $('[data-pick="mayara"] [data-slot]', root),
    confirm: $('[data-pick-confirm]', root),
    time: $('[data-live-time]', root),
    controls: $('.live__controls', root),
    liveTime: $('.live__time', root),
  };
  // os estados do app partem zerados de verdade (opacidade 0, não só escondidos pelo CSS): senão o primeiro apagar
  // começa visível e os rostos do passo 2 e os controles da chamada piscam por cima do passo 1
  gsap.set([el.app, ...el.states, el.confirm, el.liveTime, el.controls, el.selfLabel], { autoAlpha: 0 });
  onResize(layout);
  layout();
  onFrame(update);
  // o card acorda pelo scroll; dali em diante os passos andam sozinhos, por tempo (e pelo clique)
  stage(M.como, (i) => (i < 0 ? para() : (passo < 0 ? vai(0) : null)));
  interacoes();
  vigia();
}

function layout() {
  const { W, H, mobile, g } = G;
  let big, small, card, liftTo;
  if (!mobile) {
    big = { x: 0.615 * W, y: 0.215 * H, w: 0.28 * W, r: 22 };
    big.h = big.w * 1.36;
    small = { x: 0.513 * W, y: 0.418 * H, w: 0.168 * W, r: 18 };
    small.h = small.w * 1.34;
    card = { x: g, y: 0.24 * H, w: W - 2 * g, h: 0.6 * H, r: 28 };
    liftTo = { x: 0.565 * W, y: 0.47 * H };
  } else {
    big = { x: 0.43 * W, y: 0.535 * H, w: 0.5 * W, r: 16 };
    big.h = big.w * 1.36;
    small = { x: 0.19 * W, y: 0.645 * H, w: 0.3 * W, r: 12 };
    small.h = small.w * 1.34;
    card = { x: g, y: 0.285 * H, w: W - 2 * g, h: 0.555 * H, r: 22 };
    liftTo = { x: 0.58 * W, y: 0.5 * H };
  }
  const lift = { x: liftTo.x - (big.x + big.w / 2), y: liftTo.y - (big.y + big.h / 2) };

  // a chamada do passo 3: no desktop, os dois vídeos 4:3 lado a lado; no celular, a psicóloga ocupa o card e o
  // paciente fica no canto
  const top = card.y + (mobile ? 58 : 80);
  const bottom = card.y + card.h - (mobile ? 0.11 : 0.15) * H;
  let roomCard, roomMid, selfTile;
  if (!mobile) {
    const th = bottom - top;
    const tw = Math.min(th * (4 / 3), (card.w - 64) / 2);
    const gap = 14;
    const x0 = card.x + card.w / 2 - tw - gap / 2;
    roomCard = { x: x0, y: top, w: tw, h: th, r: 18 };
    roomMid = { ...roomCard, x: card.x + card.w / 2 - tw / 2 };
    selfTile = { x: x0 + tw + gap, y: top, w: tw, h: th, r: 18 };
  } else {
    roomCard = { x: card.x + 10, y: top, w: card.w - 20, h: bottom - top, r: 14 };
    roomMid = roomCard;
    const pw = 0.27 * W;
    selfTile = { x: roomCard.x + roomCard.w - 10 - pw, y: roomCard.y + roomCard.h - 10 - pw * 1.3, w: pw, h: pw * 1.3, r: 12 };
  }

  // o avatar "Você": mede o encaixe com o app no tamanho do card
  const f = el.frame.style;
  const prev = [f.width, f.height];
  f.width = `${card.w}px`;
  f.height = `${card.h}px`;
  const sr = el.slot.getBoundingClientRect();
  const fr = el.frame.getBoundingClientRect();
  [f.width, f.height] = prev;
  const avatar = { x: card.x + (sr.left - fr.left), y: card.y + (sr.top - fr.top), w: sr.width, h: sr.height, r: sr.width / 2 };

  const cr = el.chip.getBoundingClientRect();
  geo = { big, small, card, lift, roomCard, roomMid, selfTile, avatar, chipW: cr.width, chipH: cr.height };
  el.root.style.transformOrigin = `${card.x + card.w / 2}px ${card.y + card.h * 0.6}px`;
  last = {};
}

const off = (r, dx, dy) => ({ ...r, x: r.x + dx, y: r.y + dy });
const box = (n, r) => {
  n.style.transform = `translate3d(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px,0)`;
  n.style.width = `${r.w.toFixed(1)}px`;
  n.style.height = `${r.h.toFixed(1)}px`;
  n.style.borderRadius = `${r.r.toFixed(1)}px`;
};
const key = (r) => `${r.x.toFixed(1)},${r.y.toFixed(1)},${r.w.toFixed(1)},${r.h.toFixed(1)},${r.r.toFixed(1)}`;

let last = {};
function set(node, k, val, fn) {
  if (last[k] === val) return;
  last[k] = val;
  fn(node, val);
}

function update(u) {
  const { big, small, card, lift, roomCard, roomMid, selfTile, avatar } = geo;
  const l = span(u, M.heroEnd, M.riseMid, inOut);
  const m = span(u, M.riseMid - 0.12, M.riseEnd, inOut);
  const introY = (1 - live.intro.tiles) * 0.82 * G.H;
  const dx = lift.x * l - live.px * 7;
  const dy = lift.y * l + introY;

  // moldura: vídeo grande → card. O vídeo nítido fica dentro dela, indo do vídeo inteiro ao vídeo da chamada.
  const frame = lerpRect(off(big, dx, dy), card, m);
  set(el.frame, 'frame', key(frame), (n) => {
    box(n, frame);
    n.style.setProperty('--ring', `${lerp(G.mobile ? 2 : 3, 1.5, m).toFixed(2)}px`);
  });
  // antes do passo 3 o vídeo dela fica no meio do card; na chamada, abre espaço para o do paciente
  const rm = lerpRect(off(big, dx, dy), S.tile > 0 ? lerpRect(roomMid, roomCard, S.tile) : roomMid, m);
  const rel = { x: rm.x - frame.x, y: rm.y - frame.y, w: rm.w, h: rm.h, r: rm.r };
  set(el.room, 'room', key(rel), (n) => box(n, rel));

  // paciente: vídeo pequeno → avatar (scroll) → vídeo da chamada (passo 3, por tempo). No caminho até o avatar ele
  // sobe primeiro pela esquerda do vídeo dela (onde na hero já cobria só o cabelo) e só depois corre pelo topo,
  // encolhendo cedo: nunca passa pelo rosto.
  const s0 = off(small, dx, dy);
  const a = {
    x: lerp(s0.x, avatar.x, inCubic(m)),
    y: lerp(s0.y, avatar.y, outCubic(m)),
    w: lerp(s0.w, avatar.w, outCubic(m)),
    h: lerp(s0.h, avatar.h, outCubic(m)),
    r: lerp(s0.r, avatar.r, outCubic(m)),
  };
  const s = S.tile > 0 ? lerpRect(a, selfTile, S.tile) : a;
  set(el.self, 'self', key(s), (n) => box(n, s));
  // o fio branco do vídeo afina quando ele vira avatar e fica fino na chamada, igual ao do vídeo dela
  const ring = lerp(G.mobile ? 2 : 3, 1.5, m);
  set(el.self, 'ring', ring.toFixed(2), (n, v) => n.style.setProperty('--ring', `${v}px`));

  // chip: acompanha o vídeo grande e some quando ele vira card
  const chipA = Math.max(0, 1 - m * 2.2) * live.intro.tiles;
  const cxp = big.x + big.w / 2 - geo.chipW / 2 + dx;
  const cyp = big.y - geo.chipH - (G.mobile ? 10 : 18) + dy - m * 30;
  set(el.chip, 'chip', `${cxp.toFixed(1)},${cyp.toFixed(1)},${chipA.toFixed(3)}`, (n) => {
    n.style.transform = `translate3d(${cxp.toFixed(1)}px,${cyp.toFixed(1)}px,0)`;
    n.style.opacity = chipA.toFixed(3);
    n.style.visibility = chipA < 0.01 ? 'hidden' : '';
  });

}

// ---- passos do app: por tempo ----
const DURA = [5.2, 5.6, 5.4]; // segundos em cada passo antes de ir para o próximo
let passo = -1;
let auto = true;
let timer = null;
const ouvintes = [];
export const onPasso = (fn) => ouvintes.push(fn);

function vai(i, { manual = false } = {}) {
  if (manual) auto = false;
  clearTimeout(timer);
  const prev = passo;
  if (i !== prev) {
    passo = i;
    setState(i, prev);
    ouvintes.forEach((fn) => fn(i, prev));
  }
  if (auto && !reduce) timer = setTimeout(() => vai((i + 1) % 3), DURA[i] * 1000);
}
function para() {
  clearTimeout(timer);
  if (passo === -1) return;
  const prev = passo;
  passo = -1;
  auto = true;
  setState(-1, prev);
  ouvintes.forEach((fn) => fn(-1, prev));
}
// fora da tela o ciclo para (e o cronômetro também); volta ao reaparecer
function vigia() {
  const io = new IntersectionObserver(([e]) => {
    if (passo < 0) return;
    if (!e.isIntersecting) { clearTimeout(timer); stopClock(); }
    else {
      if (auto) vai(passo);
      if (passo === 2) startClock();
    }
  });
  io.observe(el.frame);
}

// ---- estados do app ----
let seq = null;
let clock = null;

function pillTo(i, instant) {
  el.steps.forEach((li, k) => li.classList.toggle('is-on', k === i));
  const li = el.steps[i];
  gsap.to(el.pill, { x: li.offsetLeft, width: li.offsetWidth, duration: instant ? 0 : 0.75, ease: OUT });
}

function resetAsk() {
  el.chipsTema.concat(el.chipsCom).forEach((c) => c.classList.remove('is-on'));
  gsap.set(el.bar, { scaleX: 0.08 });
}
function playAsk() {
  resetAsk();
  const t = gsap.timeline({ delay: 0.55 });
  t.call(() => el.chipsTema[0].classList.add('is-on'))
    .to(el.bar, { scaleX: 0.18, duration: 0.5, ease: OUT }, '<')
    .call(() => el.chipsTema[4].classList.add('is-on'), null, '+=0.45')
    .to(el.bar, { scaleX: 0.27, duration: 0.5, ease: OUT }, '<')
    .call(() => el.chipsCom[2].classList.add('is-on'), null, '+=0.45')
    .to(el.bar, { scaleX: 0.34, duration: 0.5, ease: OUT }, '<');
  return t;
}
function resetPick() {
  el.picks.forEach((p) => {
    p.classList.remove('is-on');
    p.setAttribute('aria-pressed', 'false');
    p.querySelectorAll('.pick__slots li').forEach((li) => li.classList.remove('is-on'));
    p.querySelectorAll('.pick__check').forEach((c, i) => (p === el.picks[0] && i === 0 ? gsap.set(c, { scale: 0 }) : c.remove()));
  });
  el.confirm.querySelector('span').innerHTML = 'Preferência: <b>tarde</b>, com Mayara Freitas';
}
function playPick() {
  resetPick();
  const check = el.picks[0].querySelector('.pick__check');
  // estado inicial na hora (um set dentro de uma timeline com atraso só valeria depois do atraso)
  gsap.set(el.confirm, { autoAlpha: 0, y: 16 });
  gsap.set(check, { scale: 0 });
  const t = gsap.timeline({ delay: 0.3 });
  el.picks.forEach((p, k) => t.fromTo(p, { x: G.mobile ? 0 : 60, y: G.mobile ? 18 : 0, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.9, ease: OUT }, k * 0.08));
  t.call(() => el.picks[0].classList.add('is-on'), null, 1.05)
    .to(check, { scale: 1, duration: 0.5, ease: 'back.out(2)' }, 1.05)
    .call(() => el.pickSlot.classList.add('is-on'), null, 1.35)
    .to(el.confirm, { autoAlpha: 1, y: 0, duration: 0.7, ease: OUT }, 1.5);
  return t;
}
function startClock() {
  stopClock();
  let s = 0;
  el.time.textContent = '00:00';
  clock = setInterval(() => {
    s += 1;
    el.time.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }, 1000);
}
function stopClock() {
  if (clock) clearInterval(clock);
  clock = null;
}

function setState(i, prev) {
  seq?.kill();
  seq = null;
  const fast = reduce ? 0 : 1;
  const inApp = i >= 0;
  const glass = i === 0 || i === 1;
  gsap.to(el.app, { autoAlpha: inApp ? 1 : 0, duration: (inApp ? 0.6 : 0.35) * fast, ease: inApp ? OUT : IN });
  // o vídeo da psicóloga sai de cena enquanto o vidro do app está aberto e volta na chamada
  gsap.to(el.room, { autoAlpha: glass ? 0 : 1, duration: (glass ? 0.8 : 0.9) * fast, ease: glass ? 'sine.inOut' : OUT, delay: !glass && prev !== null && prev >= 0 ? 0.25 * fast : 0 });
  gsap.to(el.selfLabel, { autoAlpha: i === 2 ? 1 : 0, duration: 0.5 * fast, delay: i === 2 ? 0.9 * fast : 0 });
  // paciente: vídeo da chamada só no passo 3
  gsap.to(S, { tile: i === 2 ? 1 : 0, duration: 1.05 * fast, ease: IO, delay: i === 2 ? 0.15 * fast : 0, onUpdate: () => { last.self = null; last.room = null; } });
  if (i >= 0) pillTo(i, prev === null || prev < 0);
  el.app.classList.toggle('is-live', i === 2);
  el.root.classList.toggle('is-live', i === 2);

  el.states.forEach((node, k) => {
    if (k !== i) gsap.to(node, { autoAlpha: 0, duration: 0.4 * fast, ease: IN });
  });
  if (i === 0) {
    gsap.set(el.states[0], { autoAlpha: 1 });
    const ask = el.states[0].querySelector('.ask');
    gsap.fromTo(ask, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1 * fast, ease: OUT, delay: (prev === 1 ? 0.32 : 0.3) * fast });
    if (!reduce) seq = playAsk();
    else {
      el.chipsTema[0].classList.add('is-on');
      el.chipsTema[4].classList.add('is-on');
      el.chipsCom[2].classList.add('is-on');
      gsap.set(el.bar, { scaleX: 0.34 });
    }
  } else if (i === 1) {
    gsap.set(el.states[1], { autoAlpha: 1 });
    if (!reduce) seq = playPick();
    else {
      resetPick();
      gsap.set(el.picks, { autoAlpha: 1, x: 0, y: 0 });
      el.picks[0].classList.add('is-on');
      gsap.set(el.picks[0].querySelector('.pick__check'), { scale: 1 });
      el.pickSlot.classList.add('is-on');
      gsap.set(el.confirm, { autoAlpha: 1, y: 0 });
    }
  } else if (i === 2) {
    gsap.set(el.states[2], { autoAlpha: 1 });
    seq = gsap.timeline({ delay: 0.75 * fast })
      .fromTo(el.liveTime, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 * fast, ease: OUT }, 0)
      .fromTo(el.controls, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8 * fast, ease: OUT }, 0.08 * fast);
    startClock();
  }
  if (i !== 2) stopClock();
}

// ---- interações: a interface da demo responde ao clique (o scroll continua mandando nos passos) ----
const DIAS = { Seg: 'Segunda', Ter: 'Terça', Qua: 'Quarta', Qui: 'Quinta', Sex: 'Sexta', Sáb: 'Sábado', Dom: 'Domingo' };

function escolhe(card, slot) {
  auto = false;
  clearTimeout(timer);
  seq?.kill();
  seq = null;
  el.picks.forEach((p) => {
    const on = p === card;
    p.classList.toggle('is-on', on);
    p.setAttribute('aria-pressed', String(on));
    const check = p.querySelector('.pick__check');
    if (check) gsap.to(check, { scale: on ? 1 : 0, duration: on ? 0.5 : 0.25, ease: on ? 'back.out(2)' : IN });
  });
  // o card escolhido ganha o visto (só o da Júlia tem um no HTML; os outros recebem uma cópia)
  if (!card.querySelector('.pick__check')) {
    const c = el.picks[0].querySelector('.pick__check').cloneNode(true);
    card.append(c);
    gsap.fromTo(c, { scale: 0 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' });
  }
  const slots = [...card.querySelectorAll('.pick__slots li')];
  const s = slot || slots[0];
  el.picks.forEach((p) => p.querySelectorAll('.pick__slots li').forEach((li) => li.classList.toggle('is-on', li === s)));
  const nome = card.querySelector('h3').textContent;
  el.confirm.querySelector('span').innerHTML = `Preferência: <b>${s.textContent.toLowerCase()}</b>, com ${nome}`;
  gsap.to(el.confirm, { autoAlpha: 1, y: 0, duration: 0.6, ease: OUT });
}

function interacoes() {
  // passos do app: levam ao marco do passo
  el.steps.forEach((li, k) => clicavel(li, () => vai(k, { manual: true }), { rotulo: `Passo ${k + 1}: ${li.textContent.trim().slice(1).trim()}` }));
  // pílulas do passo 1: tema marca várias; "prefere conversar com" marca uma
  el.chipsTema.forEach((c) => clicavel(c, () => {
    seq?.kill();
    vai(0, { manual: true });
    c.classList.toggle('is-on');
    c.setAttribute('aria-pressed', String(c.classList.contains('is-on')));
    const n = el.chipsTema.filter((x) => x.classList.contains('is-on')).length;
    gsap.to(el.bar, { scaleX: Math.min(0.34, 0.1 + n * 0.08), duration: 0.5, ease: OUT });
  }, { pressionado: false }));
  el.chipsCom.forEach((c) => clicavel(c, () => {
    seq?.kill();
    vai(0, { manual: true });
    el.chipsCom.forEach((x) => { x.classList.toggle('is-on', x === c); x.setAttribute('aria-pressed', String(x === c)); });
  }, { pressionado: false }));
  clicavel(el.root.querySelector('.ask__go'), () => vai(1, { manual: true }));
  // passo 2: escolher o psicólogo e o horário
  el.picks.forEach((card) => {
    clicavel(card, (e) => { if (!e.target.closest('.pick__slots li')) escolhe(card); }, { rotulo: `Escolher ${card.querySelector('h3').textContent}`, pressionado: false });
    card.querySelectorAll('.pick__slots li').forEach((li) => clicavel(li, (e) => { e.stopPropagation(); escolhe(card, li); }, { rotulo: `${card.querySelector('h3').textContent}, ${li.textContent}` }));
  });
  clicavel(el.root.querySelector('.pick__go'), () => vai(2, { manual: true }));
  // passo 3: microfone e câmera ligam e desligam; o chat dá um toque; encerrar leva aos valores
  const [mic, cam, chat, fim] = el.controls.querySelectorAll('.live__btn');
  el.controls.removeAttribute('aria-hidden');
  const alterna = (b, nome) => clicavel(b, () => {
    b.classList.toggle('is-off');
    b.setAttribute('aria-pressed', String(b.classList.contains('is-off')));
  }, { rotulo: `Desligar ${nome}`, pressionado: false });
  alterna(mic, 'microfone');
  alterna(cam, 'câmera');
  clicavel(chat, () => gsap.fromTo(chat.querySelector('svg'), { y: 0 }, { y: -4, duration: 0.18, ease: 'power2.out', yoyo: true, repeat: 1 }), { rotulo: 'Abrir o chat' });
  clicavel(fim, () => scrollToU((document.getElementById('atendimento').getBoundingClientRect().top + scrollY) / G.H, { immediate: reduce }), { rotulo: 'Encerrar e ver o atendimento' });
}
