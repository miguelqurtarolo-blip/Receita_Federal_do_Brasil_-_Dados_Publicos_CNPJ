# Três Flores Cafés Especiais: prévia de site

Prévia feita pela Oficina em Conexão sobre a base Uvra (Profitize): filme preso à rolagem.
O filme são 8 trechos do Reel "Vire o celular" do próprio perfil (lavoura, fazenda, colheita, grãos, torra, cafés, xícara, pôr do sol).

- `npm ci && npm run build` gera `dist/` (os quadros já estão em `public/filme/`).
- Para refazer os quadros: os clipes ficam fora do git; `npm run quadros -- <pasta com c1.mp4..c8.mp4>`.
- Prévia: `noindex` no HTML, `X-Robots-Tag` no `vercel.json` e `robots.txt` bloqueando tudo. Tirar os três só na versão final.
- Textos com `[preencher]` aguardam dados da marca (preços, entrega, endereço e horário da cafeteria).
