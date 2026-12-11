// Felix: site leve, sem 3D. Só fonte, revelar ao rolar e o link do WhatsApp com a mensagem pronta.
import '@fontsource-variable/archivo/standard.css';
import './estilo.css';

const WA = '5519998576067';
const linkWA = (texto) => `https://wa.me/${WA}?text=${encodeURIComponent(texto)}`;

document.querySelectorAll('[data-wa]').forEach((a) => {
  a.href = linkWA(a.dataset.wa || 'Olá, vim pelo site da Felix. Meu veículo é: ');
  a.target = '_blank';
  a.rel = 'noopener';
});

// revelar ao rolar (só opacidade e deslocamento curto; nada preso à rolagem)
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const els = document.querySelectorAll('.revela');
if (reduzido || !('IntersectionObserver' in window)) els.forEach((el) => el.classList.add('is-visivel'));
else {
  const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visivel'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
}

// barra do celular some sobre o rodapé, para não cobrir o contato
const barra = document.querySelector('.barra');
const rodape = document.querySelector('.rodape');
if (barra && rodape && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => barra.classList.toggle('is-oculta', e.isIntersecting)).observe(rodape);
}
