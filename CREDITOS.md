# Créditos

## Fotos
Fotos do [Unsplash](https://unsplash.com), sob a [Licença Unsplash](https://unsplash.com/license) (uso comercial gratuito, sem atribuição obrigatória). Redimensionadas e convertidas para WebP, todas abaixo de 300 KB.

| Arquivo em img/ | Origem | Foto de |
|---|---|---|
| salao.webp | https://images.unsplash.com/photo-1792735207211-a96ca7e6ea77 | Waves Barbershop |
| cadeira-porta.webp | https://images.unsplash.com/photo-1775494165568-42c0fbb4c782 | Ten |
| ferramentas-laranja.webp | https://images.unsplash.com/photo-1596362601603-b74f6ef166e4 | Sinval Carvalho |
| barba-tesoura.webp | https://images.unsplash.com/photo-1517832606299-7ae9b720a186 | Nathon Oski |
| maquina-close.webp | https://images.unsplash.com/photo-1635273051839-003bf06a8751 | Salah Regouane |
| toalha-vapor.webp | https://images.unsplash.com/photo-1761148438883-e34e0289a214 | Antonio Reynoso |
| navalha-nuca.webp | https://images.unsplash.com/photo-1599351431202-1e0f0137899a | Agustin Fernandez |
| corte-maquina.webp | https://images.unsplash.com/photo-1493256338651-d82f7acb2b38 | Hai Phung |
| lavatorio.webp | https://images.unsplash.com/photo-1553265381-674034b34554 | Supply |
| navalha-pincel.webp | https://images.unsplash.com/photo-1524230616393-d6229fcd2eff | Josh Sorenson |
| bancada.webp | https://images.unsplash.com/photo-1675599193741-e6f078a65fbd | František Čaník |

`navalha-reserva.webp` (imagem reserva da navalha 3D, para aparelhos sem WebGL) e `og.jpg` foram gerados a partir deste próprio modelo.

## Ícones 3D
Ícones do [Thiings](https://www.thiings.co), em WebP transparente (500 px), com o crédito "Ícones 3D: thiings.co" no rodapé.

| Arquivo em img/icones/ | Ícone no Thiings |
|---|---|
| tesoura.webp | Scissors |
| maquina.webp | Hair Clipper |
| toalha.webp | Hand Towel |
| espuma.webp | Shaving Cream |
| pente.webp | Tooth Comb |
| escova.webp | Hairbrush |
| relogio.webp | Wall Clock |
| timer.webp | Timer |
| pino.webp | Location Pin |

## Fontes
[Panchang](https://www.fontshare.com/fonts/panchang) e [Satoshi](https://www.fontshare.com/fonts/satoshi), do Fontshare (Indian Type Foundry), sob a ITF Free Font License, que permite uso comercial. Arquivos woff2 auto-hospedados em `fonts/`.

## Bibliotecas (em vendor/)
- GSAP 3.13.0, ScrollTrigger e SplitText (GreenSock, licença padrão do GSAP, gratuita inclusive para uso comercial).
- Lenis 1.3.4 (darkroom.engineering, licença MIT).
- three.js r170 (licença MIT), com o `RoomEnvironment` dos exemplos, numa build IIFE (expõe `window.THREE`) só com as classes usadas, para funcionar por file://.

A navalha 3D não usa modelo nem textura baixados: lâmina, cabo, pinos, o aço escovado, os veios do celuloide, a gravação e o estúdio do reflexo são gerados por código no `js/navalha3d.js`.

## Marca e conteúdo
O logo (SVG no `index.html`), a navalha em SVG e o `favicon.svg` foram feitos para este modelo. A "Barbearia Fio", a Rua dos Tropeiros, a cidade de Vila Serrana, os barbeiros, os números e os depoimentos são fictícios. As pessoas das fotos não são clientes nem profissionais da barbearia: troque pelas fotos reais e use depoimentos só com autorização.
