import '@fontsource-variable/nunito';
import './style.css';

const NUM = '5519998561464';
const MSG = {
  geral: 'Oi! Vi o site do Pets Brandão e quero agendar. Meu pet é: ',
  banho: 'Oi! Quero agendar banho e tosa. Nome do pet: , raça e porte: , dia que prefiro: ',
  festas: 'Oi! Quero reservar banho e tosa antes das festas. Nome do pet: , raça e porte: , dia que prefiro: ',
  creche: 'Oi! Quero saber sobre a creche (day use). Meu pet é: ',
  levaetraz: 'Oi! Quero agendar com leva e traz. Meu bairro é: , meu pet é: ',
  hospedagem: 'Oi! Vou viajar e quero saber sobre hospedagem. Datas: , meu pet é: ',
};
const link = (t) => `https://wa.me/${NUM}?text=${encodeURIComponent(t)}`;

document.querySelectorAll('[data-wa]').forEach((a) => {
  a.href = link(MSG[a.dataset.wa] || MSG.geral);
  a.target = '_blank';
  a.rel = 'noopener';
});

const form = document.getElementById('form-wa');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(form);
  const v = (k) => String(f.get(k) || '').trim();
  const partes = [`Oi! Quero agendar: ${v('servico')}.`];
  if (v('pet')) partes.push(`Nome do pet: ${v('pet')}.`);
  if (v('raca')) partes.push(`Raça e porte: ${v('raca')}.`);
  if (v('dia')) partes.push(`Dia que prefiro: ${v('dia')}.`);
  if (f.get('leva')) partes.push('Quero leva e traz.');
  window.open(link(partes.join(' ')), '_blank', 'noopener');
});
