import '@fontsource/instrument-serif/400.css';
import '@fontsource-variable/instrument-sans/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/world.css';
import './sections/nav.css';
import './sections/hero.css';
import './sections/call.css';
import './sections/app.css';
import './sections/como.css';
import './sections/secao.css';
import './sections/esp.css';
import './sections/psi.css';
import './sections/faq.css';
import './sections/val.css';
import './sections/fim.css';
import './sections/scrollbar.css';

import { gsap } from 'gsap';
import { build, start, scrollToU, current, setSource } from './motion/world.js';
import { passagem, vis } from './motion/passagem.js';
import { M } from './motion/timeline.js';
import { initCall } from './motion/call.js';
import { initHero } from './motion/hero.js';
import { initComo } from './motion/como.js';
import { initNav } from './motion/nav.js';
import { pointer } from './motion/pointer.js';
import { scrollbar } from './motion/scrollbar.js';
import { reveal } from './motion/reveal.js';
import { intro } from './motion/intro.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);

// rostos do app: carregam depois da primeira tela
const tarde = () => document.querySelectorAll('img[data-src]').forEach((im) => { im.src = im.dataset.src; im.removeAttribute('data-src'); });

// a abertura (hero → card) é um evento por tempo, disparado pelo scroll; o resto da página rola como página comum,
// com o scroll nativo
build();
setSource(() => vis.u);
// rolagem nativa: o Lenis atrapalhava a passagem por tempo
passagem({ reduce });
initCall({ reduce });
initHero({ reduce });
initComo({ reduce });
initNav();
pointer({ reduce });
intro({ reduce });
start({ reduce });
reveal({ reduce });
scrollbar({ lenis: null });
addEventListener('load', tarde);

// gancho para a revisão headless (prints em u exatos)
window.__site = { M, scrollToU, current, ready: true };
if (import.meta.env.DEV) window.__gsap = gsap;
