import '@fontsource-variable/newsreader/opsz.css'
import '@fontsource-variable/newsreader/opsz-italic.css'
import '@fontsource-variable/inter'
import './site.css'

// cabeçalho ganha fundo e linha depois do topo
const topo = document.querySelector('[data-topo]')
const marcar = () => topo.classList.toggle('is-rolado', window.scrollY > 12)
marcar()
window.addEventListener('scroll', marcar, { passive: true })

// botão flutuante só depois do início (no celular)
const hero = document.querySelector('.hero')
const flutuante = document.querySelector('.flutuante')
new IntersectionObserver(([e]) => flutuante.classList.toggle('is-visivel', !e.isIntersecting), { threshold: 0.1 }).observe(hero)

// entrada suave dos blocos, uma vez só
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const alvos = document.querySelectorAll('.secao__cab, .secao__corpo, .temas li, .citacao blockquote, .contato__in')
  const io = new IntersectionObserver((itens) => {
    for (const it of itens) if (it.isIntersecting) { it.target.classList.add('is-dentro'); io.unobserve(it.target) }
  }, { rootMargin: '0px 0px -8% 0px' })
  alvos.forEach((el) => { el.classList.add('entra'); io.observe(el) })
}
