// O roteiro da abertura. u é o progresso visual da passagem (hero → card), tocado por tempo em passagem.js, nunca
// pelo scroll: a hero sai, os dois vídeos sobem e viram o card do "Como funciona". M.pin é a distância de scroll (em
// telas) em que o card fica preso antes de subir como uma seção comum. Os passos do card andam por tempo (call.js).
export const M = {
  heroOut: 0.025, // primeiro toque: os textos da hero saem
  heroEnd: 0.1, // até aqui a hero fica parada
  riseMid: 0.62, // os vídeos chegam ao centro
  riseEnd: 1.05, // o vídeo da psicóloga virou o card
  como: [1.0], // o card acorda (passo 1) e os passos começam a andar
  pin: 0.35, // scroll (telas) em que o card ainda fica preso; o palco solta depois
};

// movimento reduzido: o scroll não anima a paisagem; a passagem corta para o plano de um dos lados
export function quantize(u) {
  const [a, b] = [M.heroEnd, M.riseEnd];
  if (u > a && u < b) return u < (a + b) / 2 ? a : b;
  return u;
}
