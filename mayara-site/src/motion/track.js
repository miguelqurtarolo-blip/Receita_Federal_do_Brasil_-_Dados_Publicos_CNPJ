// Trilhas de quadros-chave no tempo do scroll (u = telas roladas). Cada trilha é uma lista [u, valor, curva?]:
// entre dois pontos, o valor anda com a curva do ponto de chegada. Antes do primeiro e depois do último, fica parado.
import { inOut } from './ease.js';

export function track(keys) {
  return (u) => {
    if (u <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [u1, v1, ease = inOut] = keys[i];
      if (u <= u1) {
        const [u0, v0] = keys[i - 1];
        const t = u1 === u0 ? 1 : (u - u0) / (u1 - u0);
        return v0 + (v1 - v0) * ease(t);
      }
    }
    return keys[keys.length - 1][1];
  };
}

// progresso 0–1 de u dentro de [a, b], com curva opcional
export const span = (u, a, b, ease) => {
  const t = Math.min(1, Math.max(0, (u - a) / (b - a)));
  return ease ? ease(t) : t;
};

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerpRect = (a, b, t) => ({
  x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t), r: lerp(a.r ?? 0, b.r ?? 0, t),
});
