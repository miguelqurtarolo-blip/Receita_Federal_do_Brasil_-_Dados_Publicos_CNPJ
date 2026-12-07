// Elementos da interface da demo que não são <button> (pílulas, cards, controles da chamada) viram clicáveis de
// verdade: entram no Tab, respondem a Enter e Espaço e anunciam o papel de botão.
export function clicavel(el, fn, { rotulo, pressionado } = {}) {
  if (!el) return;
  el.tabIndex = 0;
  el.setAttribute('role', 'button');
  if (rotulo) el.setAttribute('aria-label', rotulo);
  if (pressionado !== undefined) el.setAttribute('aria-pressed', String(pressionado));
  el.addEventListener('click', fn);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn(e);
    }
  });
}
