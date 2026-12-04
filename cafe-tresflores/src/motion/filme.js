// O diretor do filme (v6, 04/12). O filme corre em trilhos: cada trilho é uma trilha alta com um palco preso na tela
// (sticky). A posição da rolagem, em telas, escolhe o capítulo; cada capítulo é um vídeo curto do Reel que TOCA
// SOZINHO, na velocidade dele, e a troca de capítulo é uma fusão. Até a v5 cada quadro do vídeo ficava preso à
// rolagem: com trackpad e dedo o ritmo do filme seguia o do gesto (acelera, para, recua um pouco ao reposicionar os
// dedos), e o filme parecia travar e ir e voltar mesmo com todos os quadros prontos. Com o vídeo tocando sozinho, a
// imagem anda sempre lisa, seja qual for o gesto, e pesa um terço (23 MB contra 80 MB de quadros).
// Os textos entram e saem por marco, por tempo, nunca presos ao scroll: quem para no meio de uma passagem vê o texto
// inteiro ou nenhum. Celular em pé: os mesmos capítulos recortados no meio em 9:16 (public/video/retrato).
import gsap from 'gsap';
import { clamp, REDUZIDO } from './ease.js';

// cada capítulo é um vídeo; telas = quanto de rolagem ele ocupa
const CAPITULOS = [
  // Três Flores: oito trechos do Reel da fazenda
  { trilha: 0, base: 'c1', telas: 2.0 }, // a lavoura vista do alto (o hero é o quadro 0)
  { trilha: 0, base: 'c2', telas: 1.7 }, // a fazenda: as fileiras ao sol, a colheitadeira ao fundo
  { trilha: 0, base: 'c3', telas: 1.7 }, // colheita: a mão no galho carregado
  { trilha: 0, base: 'c4', telas: 1.7 }, // grãos: da saca para a tigela
  { trilha: 0, base: 'c5', telas: 1.7 }, // torra: o tambor girando
  { trilha: 0, base: 'c6', telas: 1.9 }, // cafés: grãos caindo no escuro, com o botão da vitrine
  { trilha: 0, base: 'c7', telas: 1.9 }, // cafeteria: porta-filtro
  { trilha: 0, base: 'c8', telas: 1.9 }, // pedido: o pôr do sol sobre a lavoura
];
// telas paradas no último capítulo de cada trilho antes do que vem depois (o rodapé)
const PARADA = [0.8];
const SALTO = 1.5; // link para mais longe que isso (em telas) corta pelo véu
const HERO_SAI = 0.03; // telas: os textos do hero saem com o primeiro gesto
const PERTO = 1; // capítulos vizinhos (antes e depois) que já ficam baixados e prontos para tocar

const RETRATO = matchMedia('(max-aspect-ratio: 4/5)');
const fonte = (c) => (RETRATO.matches ? `video/retrato/${c.base}.mp4` : `video/${c.base}.mp4`);
// ?medir na URL: registra a cada quadro o capítulo pedido pela rolagem e o que está na tela (auditoria)
const MEDIR = /[?&]medir\b/.test(location.search) ? (window.__filme = []) : null;

export function criarFilme({ lenis }) {
  const veu = document.querySelector('.veu');
  const heroPartes = [...document.querySelectorAll('.hero__logo, .hero__texto, .hero__produtos, .hero__titulo')];

  // ---- trilhos: cada um com a sua tela, o seu palco e os seus capítulos (ini/fim em telas, dentro do trilho)
  const trilhos = [...document.querySelectorAll('.trilha')].map((el, k) => ({
    k, el, tela: el.querySelector('.tela'), sombra: el.querySelector('.sombra'), palco: el.querySelector('.palco'),
    caps: [], total: 0, topo: 0, y: 0, atual: null,
  }));
  const caps = CAPITULOS.map((c, n) => {
    const t = trilhos[c.trilha];
    const v = document.createElement('video');
    v.className = 'palco__video';
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.preload = 'none';
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('aria-hidden', 'true');
    v.disablePictureInPicture = true;
    t.palco.append(v);
    const o = { ...c, n, t, v, ini: t.total, fim: t.total + c.telas, fonte: '' };
    t.total += c.telas;
    t.caps.push(o);
    return o;
  });
  for (const t of trilhos) t.el.style.setProperty('--telas', t.total + PARADA[t.k]);

  let alturaTela = trilhos[0].tela.offsetHeight;
  const rolagem = () => (lenis ? lenis.scroll : scrollY);
  const local = (t) => (rolagem() - t.topo) / alturaTela; // posição da rolagem dentro do trilho, em telas

  // janelas dos textos (data-cap, data-de, data-ate em fração do capítulo; "fim" = até o fim do trilho). data-pouso
  // (opcional, fração do capítulo): onde um link para a cena para
  const cenas = [...document.querySelectorAll('[data-cap]')].map((el) => {
    const c = caps[Number(el.dataset.cap) - 1];
    const de = c.ini + Number(el.dataset.de) * c.telas;
    const ate = el.dataset.ate === 'fim' ? Infinity : c.ini + Number(el.dataset.ate) * c.telas;
    const pouso = el.dataset.pouso ? c.ini + Number(el.dataset.pouso) * c.telas : de + 0.12;
    return { el, t: c.t, de, ate, pouso, on: false };
  });

  // destino de cada link interno, em px da página (medido na hora: a página muda de altura com a tela)
  const destinos = { topo: () => 0 };
  for (const s of cenas) {
    const id = s.el.id || s.el.closest('[id]')?.id;
    if (id && !(id in destinos)) destinos[id] = () => s.t.topo + s.pouso * alturaTela;
  }
  for (const el of document.querySelectorAll('main > section[id]')) destinos[el.id] = () => el.offsetTop;
  const indice = [...document.querySelectorAll('.indice__item, .menu__item')].map((a) => ({ a, id: a.getAttribute('href').slice(1) }));
  const ids = [...new Set(indice.map((it) => it.id))];

  function mede() {
    alturaTela = trilhos[0].tela.offsetHeight;
    for (const t of trilhos) t.topo = t.el.offsetTop;
  }

  // ---- os vídeos: só o capítulo da tela e os vizinhos têm fonte; os de longe soltam a memória
  function prepara(c, sim) {
    if (sim) {
      const f = fonte(c);
      if (c.fonte !== f) { c.fonte = f; c.v.src = f; c.v.preload = 'auto'; c.v.load(); }
    } else if (c.fonte && c !== c.t.atual) {
      c.fonte = '';
      c.v.pause();
      c.v.removeAttribute('src');
      c.v.load();
    }
  }

  // entra um capítulo: o vídeo começa do início (ou continua, se a pessoa só voltou um pouco) e aparece por cima do
  // anterior numa fusão; o anterior para depois que some
  function entra(t, c) {
    const antes = t.atual;
    if (antes === c) return;
    t.atual = c;
    prepara(c, true);
    const v = c.v;
    if (v.ended || v.currentTime > v.duration - 0.3 || v.paused) {
      try { v.currentTime = 0; } catch { /* sem metadados ainda: começa do 0 de qualquer jeito */ }
    }
    // play() direto, pronto ou não: o vídeo começa assim que tiver dados (esperar loadeddata falhava, porque voltar ao
    // 0 com seek baixa o readyState e o evento não se repete). O modo de economia do iPhone bloqueia: fica o 1º quadro
    v.play().catch(() => {});
    v.classList.add('is-on');
    if (antes) {
      antes.v.classList.remove('is-on');
      const sai = antes.v;
      setTimeout(() => { if (t.atual?.v !== sai) sai.pause(); }, 700);
    }
  }

  function onde(t, y) {
    for (const c of t.caps) if (y < c.fim) return c;
    return t.caps[t.caps.length - 1];
  }

  // ---- marcos: hero, textos de cena e índice trocam de estado por tempo, só quando cruzam a fronteira
  let heroOn = true;
  let secao = null;

  function hero(sim, imediato) {
    if (imediato || REDUZIDO) { gsap.set(heroPartes, { autoAlpha: sim ? 1 : 0, y: 0 }); return; }
    if (sim) gsap.to(heroPartes, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'uv-out', stagger: 0.05, overwrite: true });
    else gsap.to(heroPartes, { autoAlpha: 0, y: (k) => (k === 3 ? 28 : -10), duration: 0.4, ease: 'uv-in', stagger: 0.03, overwrite: true });
  }

  function cena(el, sim, imediato) {
    const partes = el.children;
    if (imediato || REDUZIDO) {
      gsap.set(el, { autoAlpha: sim ? 1 : 0 });
      gsap.set(partes, { autoAlpha: sim ? 1 : 0, y: 0 });
      return;
    }
    if (sim) {
      gsap.set(el, { autoAlpha: 1 });
      gsap.fromTo(partes, { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.8, ease: 'uv-out', stagger: 0.09, overwrite: true });
    } else {
      gsap.to(partes, { autoAlpha: 0, y: -8, duration: 0.3, ease: 'uv-in', overwrite: true,
        onComplete: () => gsap.set(el, { autoAlpha: 0 }) });
    }
  }

  function marcos(imediato = false) {
    const h = trilhos[0].y < HERO_SAI;
    if (h !== heroOn) { heroOn = h; hero(h, imediato); }
    for (const t of trilhos) t.sombra.classList.toggle('is-on', t.k > 0 || !h);
    for (const s of cenas) {
      const v = s.t.y >= s.de && s.t.y < s.ate;
      if (v !== s.on) {
        s.on = v;
        cena(s.el, v, imediato);
        const veuCena = s.el.dataset.veu;
        if (veuCena && v) s.t.tela.dataset.veu = veuCena;
        else if (veuCena && s.t.tela.dataset.veu === veuCena) delete s.t.tela.dataset.veu;
      }
    }
    const agora = rolagem() + 0.4 * alturaTela;
    let atual = ids[0];
    for (const id of ids) if (destinos[id] && destinos[id]() <= agora) atual = id;
    if (atual !== secao) {
      secao = atual;
      for (const it of indice) {
        const sim = it.id === atual;
        it.a.classList.toggle('is-atual', sim);
        if (sim) it.a.setAttribute('aria-current', 'true'); else it.a.removeAttribute('aria-current');
      }
    }
  }

  // ---- a cada quadro: em que capítulo a rolagem está, quem fica pronto e quem solta a memória
  function tique() {
    for (const t of trilhos) {
      t.y = local(t);
      const y = clamp(t.y, 0, t.total);
      const c = onde(t, y);
      for (const o of t.caps) prepara(o, Math.abs(o.n - c.n) <= PERTO);
      // parado no topo, quem aparece é a foto do hero (o mesmo quadro 0); o vídeo entra com o primeiro gesto
      if (t.k === 0 && t.y < HERO_SAI) {
        if (t.atual) { t.atual.v.classList.remove('is-on'); t.atual.v.pause(); t.atual = null; }
      } else if (t.y > -1 && t.y < t.total + PARADA[t.k] + 1) entra(t, c);
      if (MEDIR && t.k === 0) MEDIR.push([performance.now(), c.n, t.atual ? t.atual.n : -1, t.atual ? t.atual.v.currentTime : 0, t.atual ? t.atual.v.paused : true]);
    }
    if (!pulando) marcos();
  }

  // ---- links internos: perto rola até lá; longe corta pelo véu e assenta tudo no destino sem animar
  let pulando = false;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  async function vaiPara(alvo) {
    if (Math.abs(alvo - rolagem()) <= SALTO * alturaTela || REDUZIDO) {
      if (lenis) lenis.scrollTo(alvo, { duration: 1.1 });
      else scrollTo({ top: alvo, behavior: REDUZIDO ? 'auto' : 'smooth' });
      return;
    }
    pulando = true;
    await gsap.to(veu, { autoAlpha: 1, duration: 0.3, ease: 'uv-in', overwrite: true });
    if (lenis) lenis.scrollTo(alvo, { immediate: true, force: true });
    else scrollTo(0, alvo);
    tique();
    marcos(true);
    const v = trilhos[0].atual?.v;
    if (v && v.readyState < 2) await Promise.race([new Promise((r) => v.addEventListener('loadeddata', r, { once: true })), espera(700)]);
    pulando = false;
    gsap.to(veu, { autoAlpha: 0, duration: 0.55, ease: 'uv-out', overwrite: true });
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    const id = a?.getAttribute('href').slice(1);
    if (!a || id === 'conteudo') return;
    e.preventDefault();
    if (destinos[id]) vaiPara(destinos[id]());
  });

  // virar o aparelho troca o conjunto de vídeos (deitado/em pé); a foto do hero troca sozinha (<picture>)
  RETRATO.addEventListener('change', () => {
    for (const c of caps) { if (c.fonte) { c.fonte = ''; prepara(c, true); } }
    for (const t of trilhos) { const a = t.atual; t.atual = null; if (a) entra(t, a); }
    mede();
  });

  // a página escondida (outra aba) não gasta: o vídeo da tela para e volta quando ela volta
  document.addEventListener('visibilitychange', () => {
    for (const t of trilhos) if (t.atual) (document.hidden ? t.atual.v.pause() : t.atual.v.play().catch(() => {}));
  });

  mede();
  new ResizeObserver(mede).observe(document.body);
  addEventListener('resize', mede);
  const inicial = location.hash.slice(1);
  if (inicial && inicial !== 'topo' && destinos[inicial]) {
    const salta = () => {
      mede();
      const alvo = destinos[inicial]();
      if (lenis) { lenis.resize(); lenis.scrollTo(alvo, { immediate: true, force: true }); }
      else scrollTo(0, alvo);
      tique();
      marcos(true);
    };
    if (document.readyState === 'complete') requestAnimationFrame(salta);
    else addEventListener('load', () => requestAnimationFrame(salta), { once: true });
  }
  tique();
  marcos(true);
  gsap.ticker.add(tique);
}
