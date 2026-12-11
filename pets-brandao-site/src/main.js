import '@fontsource-variable/nunito';
import './style.css';

const NUM = '5519998561464';
const MSG = {
  geral: 'Oi! Vi o site do Pets Brandão e quero agendar um horário.',
  banho: 'Oi! Quero agendar banho e tosa.',
  festas: 'Oi! Quero reservar banho e tosa antes das festas de fim de ano.',
  creche: 'Oi! Quero saber como funciona a creche (day use).',
  levaetraz: 'Oi! Quero agendar com leva e traz.',
  hospedagem: 'Oi! Vou viajar nas festas e quero saber se vocês têm hospedagem e quais datas estão livres.',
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
  const v = (k) => String(f.get(k) || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const partes = [`Oi! Quero agendar: ${v('servico')}.`];
  if (v('pet')) partes.push(`Nome do pet: ${v('pet')}.`);
  if (v('raca')) partes.push(`Raça e porte: ${v('raca')}.`);
  if (v('dia')) partes.push(`Dia que prefiro: ${v('dia')}.`);
  if (f.get('leva')) partes.push('Quero leva e traz.');
  const url = link(partes.join(' '));
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
});
