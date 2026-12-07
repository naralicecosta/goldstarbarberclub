# Barbearia Fio: site modelo premium de barbearia

Site de uma página para barbearia com o conceito "o fio da navalha": verde-garrafa de loção, osso frio, laranja de cabo de celuloide e aço. No topo, uma navalha 3D (three.js) feita toda por código, com o nome da barbearia gravado na lâmina, flutua entre as duas linhas de um título enorme; com a rolagem ela abre, recua e atravessa a tela na diagonal, um fio de luz acende atrás da ponta e as duas metades da página se afastam, revelando o salão. Depois vêm a tabela de preços em forma de pente (cada dente abre com foto, preço e tempo de cadeira), a barba em quatro tempos com a cor do fundo mudando a cada tempo, e um agendamento em quatro passos (serviço, barbeiro por estilo, dia e faixa de horário) que imprime uma comanda ao vivo, com total estimado, desconto de combo e tempo de cadeira, e manda tudo pelo WhatsApp. A barbearia é fictícia: troque nome, textos, números e fotos pelos do seu cliente.

## Como abrir
Dê dois cliques no `index.html`. Não precisa instalar nada nem ter internet: fontes e bibliotecas (GSAP, ScrollTrigger, SplitText, Lenis e three.js) estão dentro das pastas `fonts/` e `vendor/`.

## O que trocar antes de publicar
1. `js/main.js`, bloco CONFIG no topo: número do WhatsApp (linha TROCAR), como a barbearia é chamada nas mensagens, horários de cada dia (alimentam o "Aberto agora", a etiqueta "hoje" e os dias e faixas do agendamento), serviços com preço e minutos, valor do combo corte e barba, barbeiros (nome e estilo) e faixas de horário.
2. `index.html`: nome da barbearia (no `<title>`, no topo, no logo e no rodapé; a gravação da navalha 3D lê o nome do próprio topo), textos, preços do pente (precisam bater com o CONFIG), depoimentos (são exemplos), números da seção "A casa", endereço, telefone, dúvidas, rodapé (razão social, CNPJ), `canonical`, `og:image` com URL absoluta e os dois blocos JSON-LD (`BarberShop` e `FAQPage`; o FAQPage repete as perguntas visíveis).
3. `img/`: troque as fotos de banco por fotos reais da barbearia, mantendo os nomes (ou atualize o HTML). O `og.jpg` é a imagem de compartilhamento e o `navalha-reserva.webp` aparece só em aparelhos sem WebGL.
4. Marca: o logo é o SVG no topo do `index.html` (o nome está em `<text>`) e o `favicon.svg`. As cores ficam no começo do `css/estilo.css` (`--verde`, `--osso`, `--laranja`); a cor do cabo da navalha fica em `texturaCabo()` no `js/navalha3d.js`.

## Publicar
Qualquer hospedagem estática serve (Vercel, Netlify, Cloudflare Pages, hospedagem comum): suba a pasta inteira.

Para editar com IA, peça para ela ler o `AGENTS.md` antes. O `PROMPT.md` recria este modelo do zero em qualquer IA.
