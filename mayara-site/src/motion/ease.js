// Curvas da Colina. Entradas longas e macias, saídas curtas, passagens com aceleração dos dois lados.
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

export const OUT = CustomEase.create('colina-out', '0.16,1,0.3,1');
export const IN = CustomEase.create('colina-in', '0.6,0,0.8,0.2');
export const IO = CustomEase.create('colina-io', '0.76,0,0.24,1');

// as mesmas curvas como função pura, para o que o mundo calcula a cada quadro (scroll)
export const smooth = (t) => t * t * (3 - 2 * t);
export const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const outCubic = (t) => 1 - Math.pow(1 - t, 3);
export const inCubic = (t) => t * t * t;
export const outQuart = (t) => 1 - Math.pow(1 - t, 4);
export const inQuad = (t) => t * t;
export const linear = (t) => t;
