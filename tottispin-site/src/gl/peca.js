// A peça: imagens prontas (renderizadas uma vez a partir do antigo traçado de raios, em public/pecas) que voam
// pela página. Antes era WebGL2 ao vivo, que travava placas de vídeo fracas e chegava a derrubar o navegador.
// Agora é só <img> com transform e opacidade: a GPU só compõe camadas, sem shader.
import { FORMAS } from './formas.js';

const COM_IMAGEM = ['tenis', 'raquete', 'trofeu', 'medalha'];

export function criarPeca(caixa) {
  const imgs = FORMAS.map((nome) => {
    if (!COM_IMAGEM.includes(nome)) return null;
    const img = document.createElement('img');
    img.src = `/pecas/${nome}.webp`;
    img.alt = '';
    img.decoding = 'async';
    img.width = 768; img.height = 768;
    img.style.cssText = 'position:absolute;left:0;top:0;width:100px;height:100px;opacity:0;will-change:transform,opacity;transform-origin:50% 50%';
    caixa.appendChild(img);
    return img;
  });
  const visto = new Float32Array(FORMAS.length);
  const material = { passos: 0, halo: [0, 0, 0, 0] };

  function desenhar(itens) {
    const usados = new Set();
    for (const it of itens) {
      if (!(it.alfa > 0.003) || !(it.raio > 1)) continue;
      const lado = it.raio * 2.68;   // a imagem foi feita com a peça em raio/1.34 do meio lado
      const esc = 1 - 0.06 * (it.agito || 0);
      for (let k = 0; k < 3; k++) {
        const f = it.formas[k], img = imgs[f], w = it.pesos[k] * it.alfa;
        if (!img || w < 0.01 || usados.has(f)) continue;
        usados.add(f);
        img.style.width = img.style.height = `${lado.toFixed(1)}px`;
        img.style.transform = `translate3d(${(it.x - lado / 2).toFixed(1)}px,${(it.y - lado / 2).toFixed(1)}px,0) rotate(${(it.ang || 0).toFixed(2)}deg) scale(${esc.toFixed(3)})`;
        if (Math.abs(visto[f] - w) > 0.004) { img.style.opacity = w.toFixed(3); visto[f] = w; }
      }
    }
    imgs.forEach((img, f) => { if (img && !usados.has(f) && visto[f] !== 0) { img.style.opacity = '0'; visto[f] = 0; } });
  }

  return { medir() {}, desenhar, material, definirQualidade() {}, qualidade: 1 };
}

// ---- rotação: quatérnios [x, y, z, w] -------------------------------------------------------------------------
export const quat = {
  deEuler(x, y, z) {   // gira em z, depois x, depois y (graus)
    const k = Math.PI / 360;
    const [sx, cx, sy, cy, sz, cz] = [Math.sin(x * k), Math.cos(x * k), Math.sin(y * k), Math.cos(y * k), Math.sin(z * k), Math.cos(z * k)];
    const qz = [0, 0, sz, cz], qx = [sx, 0, 0, cx], qy = [0, sy, 0, cy];
    return quat.mul(qy, quat.mul(qx, qz));
  },
  mul(a, b) {
    return [
      a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
      a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
      a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
      a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
    ];
  },
  /** mistura normalizada pelo caminho curto */
  mistura(a, b, t) {
    const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
    const q = [a[0] + (b[0] * s - a[0]) * t, a[1] + (b[1] * s - a[1]) * t, a[2] + (b[2] * s - a[2]) * t, a[3] + (b[3] * s - a[3]) * t];
    const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
    return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
  },
  /** matriz 3×3 por coluna, do jeito que o WebGL recebe */
  matriz(q, out = new Float32Array(9)) {
    const [x, y, z, w] = q;
    out[0] = 1 - 2 * (y * y + z * z); out[1] = 2 * (x * y + z * w); out[2] = 2 * (x * z - y * w);
    out[3] = 2 * (x * y - z * w); out[4] = 1 - 2 * (x * x + z * z); out[5] = 2 * (y * z + x * w);
    out[6] = 2 * (x * z + y * w); out[7] = 2 * (y * z - x * w); out[8] = 1 - 2 * (x * x + y * y);
    return out;
  },
};
