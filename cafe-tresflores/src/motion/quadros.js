// Os quadros de um capítulo do filme (gerados a partir do Reel por scripts/quadros-reel.sh).
// Cada quadro fica guardado comprimido (Blob) e só uma janela em volta do quadro pedido vira ImageBitmap, decodificado
// fora da thread principal: centenas de quadros decodificados passam de 1 GB, e o navegador descartaria e
// redecodificaria no meio da rolagem.
//
// v5 (04/12): os downloads saem de UMA fila para o filme inteiro, não de uma fila por capítulo. Antes, um capítulo só
// começava a baixar quando a rolagem chegava a 1,5 tela dele: numa rolagem rápida de trackpad (~4 telas/s) a página
// chegava antes dos quadros, e o filme ficava parado num quadro antigo e depois pulava (o travamento do vídeo do
// Miguel). Agora a fila escolhe sempre o quadro mais valioso: primeiro a passada grossa (1 a cada 8) do filme todo,
// depois a cada 4, a cada 2 e o resto, e dentro de cada passada o que está mais perto à frente da posição do filme.
// Assim qualquer ponto do filme tem quadro a no máximo 4 de distância logo no começo, e a fusão entre quadros do
// diretor (filme.js) esconde a diferença enquanto os finos chegam. Antes do primeiro gesto só desce a passada grossa:
// quem sai sem rolar não baixa o filme.
const DECODES = 6; // decodificações ao mesmo tempo (fora da thread principal)
const TOQUE = matchMedia('(hover: none) and (pointer: coarse)').matches;
const SIMULTANEOS = TOQUE ? 4 : 6; // downloads ao mesmo tempo, para o filme inteiro
const PESO_PASSADA = 2.5; // telas: um quadro de uma passada mais fina vale como um da anterior 2,5 telas mais longe
const PESO_ATRAS = 3; // o que ficou para trás da posição custa o triplo (quem volta, volta pouco)

let livre = false;
let foco = 0; // posição do filme, em telas do trilho (o diretor avisa a cada quadro)
const capitulos = new Set();
let ativos = 0;

/** o primeiro gesto (ou um tempo parado na página): a fila passa a baixar também as passadas finas */
export function liberaQuadros() {
  if (livre) return;
  livre = true;
  bombeia();
}

/** a posição do filme, em telas: a fila puxa primeiro o que está logo à frente dela */
export function focaFilme(y) {
  foco = y;
  if (ativos < SIMULTANEOS && (fila.length || performance.now() - filaQuando > 1500)) bombeia(); // retoma a fila se ela secou (capítulo novo, quadro que falhou)
}

// passada de cada quadro: 0 = um a cada 8 (e o último), 1 = a cada 4, 2 = a cada 2, 3 = o resto
const passada = (i, n) => (i % 8 === 0 || i === n - 1 ? 0 : i % 4 === 0 ? 1 : i % 2 === 0 ? 2 : 3);

// a fila em ordem de custo é refeita só quando a posição anda um pouco ou de tempos em tempos (escolher quadro a
// quadro varrendo o filme todo a cada download pesava na thread principal durante a rolagem)
let fila = [], filaFoco = NaN, filaLivre = false, filaQuando = 0;
function refaz() {
  const lista = [];
  for (const c of capitulos) {
    const n = c.total;
    for (const i of c.falta) {
      const p = passada(i, n);
      if (!livre && p > 0) continue;
      const y = c.ini + (n > 1 ? i / (n - 1) : 0) * c.telas;
      const d = y >= foco ? y - foco : (foco - y) * PESO_ATRAS;
      lista.push([d + p * PESO_PASSADA, c, i]);
    }
  }
  lista.sort((a, b) => b[0] - a[0]); // o mais barato no fim (pop)
  fila = lista;
  filaFoco = foco; filaLivre = livre; filaQuando = performance.now();
}
function escolhe() {
  if (!(Math.abs(foco - filaFoco) < 0.5) || filaLivre !== livre || performance.now() - filaQuando > 1500) refaz();
  while (fila.length) {
    const [, c, i] = fila.pop();
    if (c.falta.has(i) && capitulos.has(c)) return [c, i];
  }
  return null;
}

function bombeia() {
  while (ativos < SIMULTANEOS) {
    const e = escolhe();
    if (!e) return;
    const [c, i] = e;
    c.falta.delete(i);
    ativos++;
    c.baixa(i).finally(() => { ativos--; bombeia(); });
  }
}

/**
 * janela: quadros decodificados de cada lado do pedido; sobra: além dela, o bitmap é liberado. No celular, menores:
 * o iPhone aguenta ~150 MB de imagens decodificadas ao mesmo tempo. ini/telas: onde o capítulo fica no trilho.
 */
export function capitulo(base, { janela: JANELA = 14, sobra: SOBRA = 26, ini = 0, telas = 1 } = {}) {
  const c = { total: 0, largura: 0, altura: 0, cum: null, pronto: null, ini, telas, falta: new Set() };
  const bitmaps = new Map();
  const decodificando = new Set();
  let blobs = [];
  let url = null;
  let pedido = 0;
  let agendado = false;
  let vivo = true;

  // mantém decodificada a janela em volta do pedido, do mais perto para o mais longe, e solta o que ficou longe
  function janela() {
    agendado = false;
    if (!vivo) return;
    for (const [i, b] of bitmaps) if (Math.abs(i - pedido) > SOBRA) { b.close(); bitmaps.delete(i); }
    for (let d = 0; d <= JANELA && decodificando.size < DECODES; d++) {
      for (const i of d ? [pedido + d, pedido - d] : [pedido]) {
        if (i < 0 || i >= c.total || bitmaps.has(i) || decodificando.has(i) || !blobs[i]) continue;
        decodificando.add(i);
        createImageBitmap(blobs[i])
          .then((b) => {
            if (!vivo || Math.abs(i - pedido) > SOBRA) b.close();
            else bitmaps.set(i, b);
          }, () => {})
          .finally(() => { decodificando.delete(i); agenda(); });
        if (decodificando.size >= DECODES) break;
      }
    }
  }
  const agenda = () => { if (!agendado) { agendado = true; queueMicrotask(janela); } };

  /** pede o quadro i: a janela de decodificação passa a girar em volta dele */
  c.pede = (i) => {
    if (i === pedido) return;
    pedido = i;
    agenda();
  };

  /** o bitmap do quadro i, se já estiver decodificado */
  c.exato = (i) => bitmaps.get(i) || null;

  /** [índice, bitmap] do quadro pronto mais perto de i, ou null */
  c.melhor = (i) => {
    if (bitmaps.has(i)) return [i, bitmaps.get(i)];
    for (let d = 1; d < c.total; d++) {
      if (bitmaps.has(i - d)) return [i - d, bitmaps.get(i - d)];
      if (bitmaps.has(i + d)) return [i + d, bitmaps.get(i + d)];
    }
    return null;
  };

  /** libera os bitmaps (capítulo longe da tela); os Blobs ficam, para voltar sem baixar de novo */
  c.solta = () => {
    for (const b of bitmaps.values()) b.close();
    bitmaps.clear();
  };

  /** descarta o capítulo inteiro (a tela virou de pé para deitada e o filme trocou de conjunto de quadros) */
  c.descarta = () => {
    vivo = false;
    capitulos.delete(c);
    c.falta.clear();
    c.solta();
    blobs = [];
  };

  /** progresso 0..1 do capítulo → quadro (fracionário), pela curva de movimento: a câmera anda em ritmo constante */
  c.quadro = (p) => {
    const n = c.total - 1;
    if (p <= 0) return 0;
    if (p >= 1) return n;
    const cum = c.cum;
    if (!cum) return p * n;
    let lo = 0, hi = n;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= p) lo = m; else hi = m; }
    return lo + (p - cum[lo]) / (cum[hi] - cum[lo] || 1);
  };

  c.baixa = (i) => (vivo ? fetch(url(i), { priority: Math.abs(i - pedido) < 8 ? 'high' : 'low' }) : Promise.resolve(null))
    .then((r) => (r?.ok ? r.blob() : null))
    .then((b) => {
      if (!b || !vivo) return;
      blobs[i] = b;
      if (Math.abs(i - pedido) <= JANELA) agenda();
    }, () => { if (vivo) { c.falta.add(i); filaQuando = 0; } }); // a rede caiu: o quadro volta para a fila

  /** baixa o manifest e o quadro pedido agora, fora da fila (a promessa resolve com ele pronto); o resto vem pela fila */
  c.carrega = () => {
    if (c.pronto) return c.pronto;
    c.pronto = fetch(`${base}/manifest.json`).then((r) => r.json()).then(async (m) => {
      c.total = m.count;
      c.largura = m.width;
      c.altura = m.height;
      c.cum = m.cum || null;
      blobs = new Array(m.count);
      url = (i) => `${base}/${String(i + 1).padStart(4, '0')}.${m.ext}`;
      for (let i = 0; i < m.count; i++) if (i !== pedido) c.falta.add(i);
      await c.baixa(pedido);
      if (vivo && blobs[pedido] && !bitmaps.has(pedido)) bitmaps.set(pedido, await createImageBitmap(blobs[pedido]));
      if (vivo) { capitulos.add(c); filaQuando = 0; bombeia(); }
      return c;
    }).catch(() => c); // sem os quadros (rede fora), o capítulo fica vazio e o palco segura o último quadro desenhado
    return c.pronto;
  };

  return c;
}
