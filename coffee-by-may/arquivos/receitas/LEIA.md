# Receitas das fotos da Drip

Todas as fotos da demo foram geradas com os prompts desta pasta (`prompts/`, em inglês, que é como os geradores de
imagem respondem melhor). Servem para refazer uma foto, criar a de um serviço novo ou montar a série inteira de outra
esmalteria. Qualquer gerador de imagem que aceite texto e uma imagem de referência serve (o do ChatGPT, o Gemini, o
Midjourney); nenhum passo depende de uma conta específica. O site não usa vídeo nem 3D: são só fotos. Cada imagem sai
por alguns centavos a poucos reais, conforme o gerador e o plano.

**Numa esmalteria de verdade, o melhor material são as fotos dos seus trabalhos.** Uma tarde com um celular bom, o
flash ligado e uma folha de papel colorido atrás da mão resolve o baralho inteiro (veja "O estilo" abaixo). Use estas
receitas para a demo, para completar o que faltar ou para testar uma ideia antes de fotografar.

## O estilo (o que deixa a série coerente)

- `_mao.txt` é o parágrafo de estilo das fotos de mão, repetido no começo de todo prompt de mão: filme 35 mm com
  flash direto, sombra dura atrás da mão, granulado, **papel de uma cor só como fundo**, pele de verdade e roupa
  aparecendo no pulso. Ele também traz as duas regras de anatomia que mais erram nos geradores: cinco dedos em cada
  mão, nas proporções certas, e dedos de comprimento comum (com unha longa, o comprimento está na unha, não no dedo).
- `_retrato.txt` é o estilo dos retratos da coleção (flash, papel colorido, a mão perto do rosto mostrando as unhas).
- `_local.txt` é o estilo das fotos do salão e da equipe: foto de celular, luz misturada da janela e das lâmpadas,
  roupa comum (nada de jaleco nem uniforme).
- `_pose.txt` só vale quando você anexa uma foto de referência de pose (ver "Quando a mão sai estranha").
- Cada carta do baralho tem **uma cor de esmalte e um fundo de outra cor da paleta** (cereja sobre chiclete,
  chiclete sobre tangerina, limão com lilás...). É isso que faz o leque parecer uma cartela de cores.

## Ordem

1. **As oito cartas** (`carta-*.txt`), uma por serviço: são as fotos que mais aparecem (o leque do topo, a escada, a
   pilha e a grade do cardápio). Gere uma, confira, e use-a como imagem de referência de estilo nas outras sete.
2. **A coleção** (`colecao-*.txt`): três retratos deitados (3:2), a pessoa de um lado e papel livre do outro.
3. **A equipe** (`equipe-*.txt`): quatro fotos em pé (2:3), de celular, no salão.
4. **A galeria** (`galeria-*.txt`): mais quatro nail arts, quadradas.
5. **As de apoio**: `fio-de-esmalte` (o frasco virado e o fio caindo na unha), `autoclave-kit`, `salao-bancada`,
   `vale-presente` e `agende-celular`.

Cada arquivo de prompt já diz o formato (quadrado, deitado ou em pé). Salve cada foto em `arquivos/fonte/bruto/` com
o nome do prompt (`carta-gel-cereja.png`, `equipe-carol.jpg`...) e rode `node arquivos/fonte/imagens.mjs`: ele grava
em `public/img/` cada recorte que o site usa.

## Quando a mão sai estranha

Mão é o que os geradores mais erram, e numa esmalteria a mão é o produto. Antes de usar qualquer foto, abra em tamanho
grande e confira: cinco dedos (o polegar e mais quatro), o mindinho o menor, o médio o maior, o polegar saindo do lado
da palma, perto do pulso, e dedos de comprimento comum (não os dedos finos e compridos de modelo de mão).

- Peça a pose calma: mão apoiada ou relaxada, com os dedos levemente dobrados e as unhas para a câmera. Duas mãos
  juntas, mão fazendo coração, punho e mão segurando um objeto pelo cabinho são as que mais saem com dedo a mais ou
  a menos; deixe o objeto solto no papel, ao lado da mão.
- Gere duas versões e fique com a melhor.
- Se ainda sair estranha, anexe uma **foto real** de uma mão na pose que você quer (de um banco de imagens gratuito,
  como o Unsplash ou o Pexels, ou uma foto sua) e cole o parágrafo de `_pose.txt` antes do prompt: o gerador copia
  só a pose e a proporção da mão, e o resto (fundo, luz, unhas, roupa) vem do prompt. Na demo, a francesinha e o
  baby boomer foram feitos assim, cada um a partir de uma foto gratuita de mão de verdade; essas fotos não vêm no
  pacote, porque o uso delas aqui foi só de referência.

## Para outra esmalteria

- Troque nos prompts a cor de cada esmalte e o serviço de cada carta pelos seus, mantendo o par "esmalte de uma cor,
  fundo de outra cor da paleta".
- A cartela de cores, os ícones, o mock da agenda e todas as formas da página são código: não precisam de imagem.
- Sem fotos da equipe, use as da demo até ter as suas, ou tire do site a seção Equipe (o guia diz como).
