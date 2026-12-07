// Medidas do palco: tamanho da tela, tamanho de cada camada da paisagem e a altura da crista em qualquer coluna.
// A crista vem de src/data/paisagem.json (gerado por fonte/scripts/camadas.py a partir do alfa de cada camada).
import paisagem from '../data/paisagem.json';

export const G = { W: 0, H: 0, mobile: false, g: 0 };

// No celular a barra do navegador muda a altura a cada rolagem; a altura só é relida quando a largura muda.
let lastW = 0;
export function measure(force = false) {
  const W = innerWidth;
  const H = innerHeight;
  if (!force && W === lastW && Math.abs(H - G.H) < 140 && G.mobile) return false;
  lastW = W;
  G.W = W;
  G.H = H;
  G.mobile = W <= 760;
  G.g = G.mobile ? 12 : Math.round(Math.min(48, Math.max(16, W * 0.028)));
  return true;
}

// largura de exibição de uma camada: cobre a tela com folga lateral para o parallax e a panorâmica
export function layerSize(name, zoom = 1) {
  const d = paisagem[name] || { w: 1600, h: 1067 };
  const ar = d.w / d.h;
  const w = (G.mobile ? Math.max(G.W * 1.16, G.H * 1.32) : Math.max(G.W * 1.18, G.H * 1.36)) * zoom;
  return { w, h: w / ar };
}

// altura da crista (fração da altura da imagem) na coluna fx (fração da largura da imagem)
export function crestAt(name, fx) {
  const c = paisagem[name]?.crista;
  if (!c) return 0.35;
  const p = Math.min(1, Math.max(0, fx)) * (c.length - 1);
  const i = Math.floor(p);
  const t = p - i;
  return i >= c.length - 1 ? c[c.length - 1] : c[i] * (1 - t) + c[i + 1] * t;
}

export const hasLayer = (name) => Boolean(paisagem[name]);
