import '@fontsource-variable/fraunces';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource-variable/dm-sans';
import './style.css';

const NUM = '5514998974311';
const MSG = {
  geral: 'Oi! Vi o site da Tali e queria falar com vocês.',
  encomenda: 'Oi! Vi o site da Tali e quero fazer uma encomenda.',
  natal: 'Oi! Quero receber o cardápio de Natal da Tali (chocotones e pães de mel).',
};
const link = (t) => `https://wa.me/${NUM}?text=${encodeURIComponent(t)}`;

document.querySelectorAll('[data-wa]').forEach((a) => {
  a.href = link(MSG[a.dataset.wa] || MSG.geral);
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
});

const form = document.getElementById('form-wa');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(form);
  const v = (k, n = 60) => String(f.get(k) || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const partes = [`Oi! Quero fazer uma encomenda: ${v('item')}.`];
  if (v('nome')) partes.push(`Meu nome é ${v('nome')}.`);
  if (v('qtd')) partes.push(`Quantidade e sabor: ${v('qtd')}.`);
  if (v('dia')) partes.push(`Quero retirar: ${v('dia')}.`);
  if (v('obs', 200)) partes.push(`Observações: ${v('obs', 200)}`);
  const a = document.createElement('a');
  a.href = link(partes.join(' '));
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
});
