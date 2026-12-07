# Site premium de barbearia "o fio da navalha" com navalha 3D que corta a página e agendamento com comanda (Barbearia)

## PROMPT

Crie um site de uma página para uma barbearia de bairro (corte na tesoura, degradê, barba na navalha com toalha quente, acabamento e tratamentos de barba e pele), com nível de site premiado (Awwwards). Conceito central: "o fio da navalha". A paleta foge do clichê preto, dourado e bigode: verde-garrafa de loção, osso frio, laranja de cabo de celuloide e aço. O momento "uau" é uma navalha 3D feita com three.js, por código, que flutua entre as linhas do título e, com a rolagem, corta a página na diagonal. Nada de cara de template: sem degradê roxo, sem três cards iguais, sem emoji, sem foto de rosto de barbeiro inventado (barbeiros aparecem pelo estilo).

ANTES DE COMEÇAR, TENHA EM MÃOS (o site depende disso):
- Nome da barbearia, bairro, cidade/UF, endereço com ponto de referência, ano de abertura, razão social e CNPJ
- WhatsApp com DDD, telefone, Instagram e horário de cada dia
- Lista de serviços com preço e duração; preço do combo corte e barba
- Barbeiros (primeiro nome e no que cada um é bom), sem precisar de foto
- Fotos reais: salão largo, uma cadeira, ferramentas, detalhes de corte e barba (mãos, nuca, navalha), lavatório
Se algo faltar, use um espaço reservado bem marcado [FOTO: ...] ou [DADO: ...] e me avise no fim. Nunca invente depoimento ou nota de avaliação como se fosse real; se usar exemplos, escreva "Depoimentos de exemplo".

DADOS (troque antes de rodar):
- Nome: [Barbearia Fio] (nas mensagens: "Olá, Fio!") · Bairro/cidade: [Centro, Vila Serrana - MG] · Endereço: [Rua dos Tropeiros, 418], [porta verde na esquina com a Praça do Rosário, estacionamento conveniado a 40 m] · Desde: [1964 a esquina; 11 anos de barbearia]
- WhatsApp: [55DDDNUMERO] (comentário TROCAR no código) · Telefone: [(00) 0000-0000] · Instagram: [@perfil]
- Horários: [ter a sex 9h às 20h30 · sáb 8h30 às 17h · dom e seg fechado]
- Serviços: [corte na tesoura R$ 67, 45 min] · [degradê na máquina R$ 59, 40 min] · [barba na navalha R$ 54, 35 min] · [acabamento e pezinho R$ 27, 15 min] · [tratamento de barba e pele R$ 46, 30 min] · [combo corte + barba R$ 109]
- Barbeiros: [Davi, tesoura e cortes clássicos] · [Ícaro, degradê, risco e desenho] · [Moisés, barba na navalha e toalha quente] · [quem estiver livre]
- Números: [2.318 barbas feitas na navalha em 2025] · [atraso médio da agenda de 6 minutos] · [11 anos na mesma esquina]

ESTRUTURA (seção por seção):
1. Cabeçalho fixo transparente com texto claro sobre o verde, que ganha fundo osso com desfoque depois do topo e some ao descer (sai inteiro da tela, sem sombra). Logo em SVG: "Fio" em `<text>` na fonte larga, uma navalha aberta pequena em laranja e "barbearia" pequeno. Links Serviços, A barba, A casa, Visita com sublinhado laranja que cresce; botão pílula laranja "Agendar horário" (leva ao agendamento). No celular, botão "Menu" que abre um menu laranja de tela cheia que entra como um corte diagonal.
2. Topo em tela cheia sobre verde-garrafa com grão leve: linha pequena "Barbearia Fio, no Centro de Vila Serrana - MG" dentro do h1; título gigante e largo em duas linhas, "Barba feita" à esquerda em cima e "no fio." em laranja à direita embaixo; entre elas, uma faixa livre onde flutua a navalha 3D, quase aberta, respirando e seguindo o mouse, com sombra macia embaixo (o título fica sempre legível, a navalha não encosta nas letras). No pé, texto curto à esquerda e botões "Agendar horário" e "Ver preços" à direita. Na entrada, a lâmina sai de dentro do cabo. A seção fica fixa por 160% da altura da tela (espaço já reservado no CSS para nada pular): o texto sai, a navalha abre de vez, gira para o ângulo de uma diagonal (de 64% da altura na esquerda a 36% na direita) e, sem sair da tela, atravessa a página sobre essa diagonal (em nenhum momento a tela fica só verde); um fio de luz osso para laranja acende atrás da ponta (mesma conta para o 3D e para o fio); então a lona verde, já dividida em duas metades pela diagonal, se afasta (metade de cima sobe girando, de baixo desce) e revela por baixo a foto do salão com "Hora marcada, cadeira de ferro e ninguém te apressando." e três etiquetas (café passado na hora, lâmina nova a cada cliente, estacionamento conveniado). Sem animação, a casa fica logo abaixo do topo.
3. Serviços: "Preço na parede, sem surpresa no caixa." A tabela é um pente: uma lombada verde e seis dentes verdes alternando dois tons, com a ponta arredondada, cada um com o nome em pé e o preço embaixo. O dente aberto (hover ou foco no computador, toque no celular) cresce, mostra a foto do serviço com degradê verde, nome grande, ícone 3D do Thiings, uma frase, tempo de cadeira, preço grande e o botão "Pôr na comanda", que marca o serviço no agendamento (no combo, marca corte e barba) e vira "Na comanda. Ver". Os dentes descem da lombada ao entrar na tela. No celular vira acordeão.
4. A barba em quatro tempos (Vapor, Espuma, Navalha, Loção), cada um com uma frase e uma foto. No computador a seção fica fixa e a cada tempo a palavra gigante sai por cima, a próxima sobe por uma máscara, a foto nova entra de baixo para cima e a cor do fundo muda (verde, osso esverdeado, laranja, verde escuro), com uma régua de quatro traços na lateral. No celular, um bloco de cor por tempo.
5. Faixa única com os serviços gigantes alternando cheio e só contorno, separados pela navalha em SVG laranja; acelera e inverte com a rolagem.
6. Agendamento: "Monte o horário. A comanda sai pronta." À esquerda, quatro passos com marcas no alto (Serviço, Barbeiro, Dia, Horário), um passo por vez, Voltar/Próximo e avanço automático: serviços como checkboxes com ícone 3D, preço e minutos (tesoura e degradê se excluem); barbeiros pelo estilo, com ícone 3D e sem foto, mais "Quem estiver livre"; os próximos 12 dias abertos como botões (hoje só se ainda der tempo); faixas manhã, tarde e noite recortadas pelo horário do dia, desativando as que não cabem; nome opcional. À direita, fixa ao rolar, uma comanda de papel picotado em cima e embaixo, levemente torta, que imprime cada linha ao vivo com pontilhado até o preço, aplica o desconto do combo quando há corte e barba, mostra barbeiro, dia e faixa, total estimado grande, tempo de cadeira com ampulheta 3D e o botão "Mandar comanda no WhatsApp" (ativo com ao menos um serviço e um dia). A mensagem traz o número da comanda, os itens, o total, o barbeiro, o dia, a faixa, o nome e "Pode confirmar o horário exato?".
7. Depoimentos de exemplo: "Quem senta, volta." Três citações curtas em grade desencontrada (uma verde, uma papel, uma laranja), com o aviso "Depoimentos de exemplo. Troque pelos de clientes reais, com autorização."
8. A casa: "Uma esquina de 1964, cadeiras de ferro restauradas." Grade irregular com foto vertical alta da cadeira na porta, número de barbas que conta ao aparecer, foto larga das ferramentas sobre laranja, relógio 3D com o atraso médio e bloco verde com os anos na esquina. Fotos inclinam com o mouse.
9. Visita e dúvidas: endereço grande com o número dentro de um bloco laranja inclinado e o pino 3D caindo ao lado, referência, horários com etiqueta "hoje" e "Aberto agora" calculado, botões "Como chegar" e telefone. Ao lado, "Antes de sentar" com cinco dúvidas em details/summary.
10. Chamada final verde que abre a partir de um corte diagonal fino (clip-path com scrub), "A cadeira está livre." e botões "Agendar horário" e "Chamar no WhatsApp". Rodapé verde escuro com "Fio" gigante em verde, endereço, contatos, razão social, CNPJ, "Ícones 3D: thiings.co", "Fotos: Unsplash", "Imagens ilustrativas" e o crédito discreto "modelo do Hub Sites com IA".

VISUAL:
- Cores: verde-garrafa #0F3A2D, verde #174B3B, verde escuro #0B2A21, menta #A8C9B8 (texto secundário no verde), osso #ECEEE7 (fundo claro, frio), osso esverdeado #DCE2DA, papel #F8F9F4, tinta #111A16, cinza #4B5852, laranja #E5532A (única cor de destaque; texto escuro por cima), laranja escuro #B23A16 para texto laranja pequeno no claro.
- Fontes do Fontshare, auto-hospedadas em woff2: Panchang 800 (larga, para títulos; font-display block no 800) e 500 para a ênfase dos títulos; Satoshi 400/500/700 para texto. Ênfase troca peso e cor, nunca a família.
- Botões em pílula com preenchimento que entra como um corte diagonal no hover e efeito magnético; fotos e cartões com 6 px; dentes do pente com a ponta arredondada. Cursor discreto (ponto laranja que vira anel em links e círculo "ver" nas fotos), só com mouse.
- Ícones 3D do Thiings (thiings.co) em WebP transparente: tesoura, máquina, toalha, espuma, pente, escova, relógio, ampulheta de ovo, pino de local.

ANIMAÇÕES E INTERAÇÕES:
- GSAP 3 + ScrollTrigger + SplitText e Lenis, todos copiados em /vendor (nada de CDN). three.js r170 numa build IIFE que expõe window.THREE (para abrir por file://), carregada só depois da página pronta.
- Navalha 3D por código: lâmina em ExtrudeGeometry (lombo reto, fio com leve barriga, ponta arredondada, espiga com apoio do dedo), aço escovado com riscos, fio polido e o nome da barbearia gravado em fosco, desenhados em canvas (mapa de cor e de rugosidade) a partir do texto do topo; cabo em duas placas de celuloide laranja com veios (MeshPhysicalMaterial com clearcoat), calço escuro, pinos e arruelas de aço polido. Reflexo de um estúdio montado por código (paredes verdes, chão claro com faixa escura, softboxes brancos e um filete laranja) com PMREM; tone mapping neutro. devicePixelRatio no máximo 2 (1,75 no celular), antialias ligado, texturas menores no celular; pausa fora da tela, com a aba escondida e depois que a navalha sai; sem WebGL mostra uma imagem da navalha.
- Só animar transform, opacity e clip-path. Estado final sempre no CSS; o GSAP só anima "a partir de". Com prefers-reduced-motion: sem Lenis, sem GSAP, navalha parada, tudo visível.

TÉCNICO:
- HTML, CSS e JavaScript puros, sem build e sem type="module"; caminhos relativos. Pastas: css/estilo.css, js/main.js, js/navalha3d.js, img/ (img/icones/ para o Thiings), vendor/, fonts/.
- Bloco CONFIG no topo do js/main.js com WhatsApp (linha TROCAR), nome nas mensagens, horários por dia, serviços com preço e minutos, combo, barbeiros e faixas.
- Responsivo em 360, 390, 820, 1024 e 1440 px sem rolagem horizontal.
- Acessível: link "pular para o conteúdo", foco visível, alvos de 44 px, campos com 16 px, dentes com aria-expanded, checkbox/radio reais com fieldset/legend, aria-live na comanda, menu com inert e Esc, alt descritivo, contraste AA.
- SEO: title, description, canonical, Open Graph com og.jpg, lang pt-BR, JSON-LD BarberShop (endereço, horários, ofertas com preço) e FAQPage igual às dúvidas visíveis.
- Desempenho: a foto que fica debaixo da lona só entra quando o corte se aproxima; a imagem reserva da navalha só baixa sem WebGL; espaço da rolagem do topo reservado no CSS (sem pulo de layout). Lighthouse mobile 85+ em desempenho e 95+ no resto.
- Fotos WebP até 300 KB com width/height e loading="lazy". Origem das fotos e dos ícones em CREDITOS.md.

ENTREGA:
- index.html, css/, js/, img/, vendor/, fonts/, favicon.svg, README.md, AGENTS.md, CLAUDE.md (cópia do AGENTS), PROMPT.md e CREDITOS.md.
- Antes de entregar, teste por http e por file://, em 1440, 820 e 390 px: navalha flutuando e reagindo ao mouse, abertura, corte com o fio acompanhando a ponta, lona se abrindo, pente, ritual com troca de cor, faixa, agendamento completo até a mensagem do WhatsApp (com combo), menu do celular, pulos pelas âncoras do menu e console sem erros.
- No fim, me liste os espaços reservados que ficaram e o que preciso trocar antes de publicar.

## COMO USAR

Serve para barbearias, barber shops e salões masculinos que querem passar cuidado e hora marcada, com agendamento pelo WhatsApp.
Antes de gerar, peça ao cliente: endereço e horários, tabela de serviços com preço e duração, combo, os barbeiros e o estilo de cada um e fotos reais do salão e das ferramentas.
Depois de gerar: troque o WhatsApp, os horários e os serviços no CONFIG do js/main.js, confira se os preços do pente batem com o CONFIG, revise os números da seção "A casa" com o cliente e atualize os blocos JSON-LD.
