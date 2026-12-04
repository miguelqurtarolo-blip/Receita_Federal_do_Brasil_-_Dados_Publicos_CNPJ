# Três Flores Cafés Especiais: prévia de site

Prévia feita pela Oficina em Conexão sobre a base Uvra (Profitize). Desde a v6 (04/12) cada cena é um vídeo curto que toca sozinho e a rolagem troca de cena numa fusão (antes, cada quadro ficava preso à rolagem e travava no trackpad).
O filme são 8 trechos do Reel "Vire o celular" do próprio perfil (lavoura, fazenda, colheita, grãos, torra, cafés, xícara, pôr do sol).

- `npm ci && npm run build` gera `dist/` (os vídeos já estão em `public/video/`).
- Para refazer os vídeos: `npm run videos -- <reel.mp4>` (o Reel fica fora do git; o c1 sai de `fonte-c1/`).
- Prévia: `noindex` no HTML, `X-Robots-Tag` no `vercel.json` e `robots.txt` bloqueando tudo. Tirar os três só na versão final.
- Textos com `[preencher]` aguardam dados da marca (preços, entrega, endereço e horário da cafeteria).
