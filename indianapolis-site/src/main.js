// Prévia Indianápolis: site leve, sem 3D. Fonte local, revelar ao rolar e WhatsApp com mensagem pronta.
import '@fontsource-variable/archivo/standard.css';
import './estilo.css';

const WA = '5519971316234';
const linkWA = (texto) => `https://wa.me/${WA}?text=${encodeURIComponent(texto)}`;

document.querySelectorAll('[data-wa]').forEach((a) => {
  a.href = linkWA(a.dataset.wa || 'Olá, vim pelo site da Indianápolis. Meu carro é: ');
  a.target = '_blank';
  a.rel = 'noopener';
});

const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const els = document.querySelectorAll('.revela');
if (reduzido || !('IntersectionObserver' in window)) els.forEach((el) => el.classList.add('is-visivel'));
else {
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-visivel'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
}

// barra do celular: aparece depois dos botões da capa e some sobre o rodapé
const barra = document.querySelector('.barra');
const alvos = [document.querySelector('.hero__acoes'), document.querySelector('.rodape')].filter(Boolean);
if (barra && 'IntersectionObserver' in window) {
  const visiveis = new Set();
  barra.classList.add('is-oculta');
  const io2 = new IntersectionObserver((ents) => {
    ents.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
    barra.classList.toggle('is-oculta', visiveis.size > 0);
  });
  alvos.forEach((a) => io2.observe(a));
}
