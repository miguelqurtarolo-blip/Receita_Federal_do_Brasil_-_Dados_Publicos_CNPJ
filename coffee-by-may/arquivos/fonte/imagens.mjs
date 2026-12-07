// Converte as fotos de origem (PNG ou JPG) nos arquivos que o site usa (public/img/*.webp), cada uma no recorte de cada
// uso (o cartão do baralho, o quadrado da galeria, o ladrilho do mural, a foto larga da coleção e o recorte em pé dela
// para o celular, as miniaturas redondas do meio do texto).
// uso, da raiz do projeto: node <pasta deste script>/imagens.mjs [nomes...]
// As fotos de origem ficam numa pasta ao lado deste script (bruto/, ou fotos/), com os nomes de arquivos/receitas/prompts/.
// Com nomes na linha de comando, só essas fotos são convertidas; sem nomes, todas as que existirem. Precisa do sharp
// (npm install -D -E sharp@0.35.5).
//
// Cada recorte é o maior retângulo na proporção pedida em torno de um ponto (fx, fy de 0 a 1); "zoom" aperta o recorte
// (as miniaturas redondas tiram duas unhas de uma foto maior).
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const fotos = existsSync(join(aqui, 'bruto')) ? join(aqui, 'bruto') : join(aqui, 'fotos');
const saida = 'public/img'; // rode da raiz do projeto
await mkdir(saida, { recursive: true });
const origemDe = (nome) => ['png', 'jpg', 'jpeg', 'webp'].map((e) => join(fotos, `${nome}.${e}`)).find((p) => existsSync(p));
const pedidos = process.argv.slice(2);
const quer = (nome) => !pedidos.length || pedidos.includes(nome);

async function corta(nome, alvo, w, h, { fx = 0.5, fy = 0.5, zoom = 1, q = 80 } = {}) {
  if (!quer(nome)) return;
  const src = origemDe(nome);
  if (!src) return console.log(`falta ${nome} (em ${fotos})`);
  const { width: W, height: H } = await sharp(src).metadata();
  let cw = W;
  let ch = (W * h) / w;
  if (ch > H) {
    ch = H;
    cw = (H * w) / h;
  }
  cw /= zoom;
  ch /= zoom;
  const left = Math.round(Math.min(W - cw, Math.max(0, fx * W - cw / 2)));
  const top = Math.round(Math.min(H - ch, Math.max(0, fy * H - ch / 2)));
  await sharp(src)
    .extract({ left, top, width: Math.round(cw), height: Math.round(ch) })
    .resize(w, h)
    .webp({ quality: q, effort: 5 })
    .toFile(join(saida, `${alvo}.webp`));
  console.log(`${alvo}.webp`);
}

// as oito cartas do baralho: o cartão (480 × 558), o quadrado da galeria (600) e o ladrilho do mural (400 × 500).
// fx, fy: onde está a mão na foto
const CARTAS = {
  'carta-gel-cereja': { fx: 0.55, fy: 0.45 },
  'carta-francesinha': { fx: 0.5, fy: 0.5 },
  'carta-alongamento-chiclete': { fx: 0.47, fy: 0.5 },
  'carta-blindagem-nude': { fx: 0.5, fy: 0.55 },
  'carta-nail-art-lilas': { fx: 0.5, fy: 0.45 },
  'carta-pe-chiclete': { fx: 0.5, fy: 0.4 },
  'carta-baby-boomer': { fx: 0.6, fy: 0.5 },
  'carta-cromado': { fx: 0.55, fy: 0.45 },
};
for (const [n, f] of Object.entries(CARTAS)) {
  await corta(n, `${n}-480`, 480, 558, f);
  await corta(n, `${n}-600`, 600, 600, f);
  await corta(n, `${n}-400`, 400, 500, f);
}
// a galeria e o mural
for (const n of ['galeria-cerejas', 'galeria-xadrez', 'galeria-tartaruga', 'galeria-flores']) {
  await corta(n, `${n}-600`, 600, 600);
  await corta(n, `${n}-400`, 400, 500);
}
// a coleção: a foto larga do palco e um recorte em pé para o celular, centrado na pessoa (fx)
const COLECAO = { 'colecao-limao': 0.38, 'colecao-tangerina': 0.5, 'colecao-cereja': 0.8 };
for (const [n, fx] of Object.entries(COLECAO)) {
  await corta(n, `${n}-1600`, 1600, 700, { fy: 0.4, q: 74 });
  await corta(n, `${n}-900`, 900, 394, { fy: 0.4 });
  await corta(n, `${n}-cel`, 720, 880, { fx, fy: 0.5 });
}
// a equipe: o destaque grande e os ladrilhos (o rosto fica no terço de cima)
await corta('equipe-carol', 'equipe-carol-1000', 1000, 1500, { q: 72 });
for (const n of ['equipe-bia', 'equipe-lu', 'equipe-dani']) await corta(n, `${n}-400`, 400, 500, { fy: 0.36 });
// as fotos de apoio
await corta('fio-de-esmalte', 'fio-de-esmalte-900', 900, 1100);
await corta('autoclave-kit', 'autoclave-kit-900', 900, 563);
await corta('salao-bancada', 'salao-bancada-900', 900, 563);
await corta('vale-presente', 'vale-presente-1000', 1000, 1000, { q: 78 });
await corta('agende-celular', 'agende-celular-1000', 1000, 1000, { q: 78 });
// as miniaturas redondas do meio do texto (manifesto e faixa): unhas tiradas das cartas
await corta('carta-gel-cereja', 'miudo-cereja-96', 96, 96, { fx: 0.72, fy: 0.17, zoom: 3.2 });
await corta('carta-nail-art-lilas', 'miudo-lilas-96', 96, 96, { fx: 0.42, fy: 0.33, zoom: 3 });
await corta('carta-cromado', 'miudo-cromado-96', 96, 96, { fx: 0.6, fy: 0.45, zoom: 3 });
console.log('pronto');
