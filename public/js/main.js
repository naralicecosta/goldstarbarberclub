/* =========================================================
   Gold Star Barber Club & Cuidados Masculinos | js/main.js
   Sem build e sem módulos: abre direto do arquivo.
   ========================================================= */

/* ---------- CONFIG: troque aqui ---------- */
var CONFIG = {
  whatsapp: '5584900000000', // TROCAR: DDI + DDD + número, só dígitos
  nome: 'Gold Star',         // como a barbearia é chamada nas mensagens ("Olá, Gold Star!")
  // 0 = domingo ... 6 = sábado. null = fechado.
  horarios: {
    0: null,
    1: ['09:00', '20:00'],
    2: ['09:00', '20:00'],
    3: ['09:00', '20:00'],
    4: ['09:00', '20:00'],
    5: ['09:00', '20:00'],
    6: ['08:00', '18:00']
  },
  // Serviços do agendamento (a chave é usada nos botões "Pôr na comanda" do pente: data-add)
  servicos: {
    corte:        { nome: 'Corte masculino',   preco: 45, min: 40, icone: 'tesoura', grupo: 'corte' },
    degrade:      { nome: 'Degradê',           preco: 40, min: 35, icone: 'maquina', grupo: 'corte' },
    barba:        { nome: 'Barba',             preco: 35, min: 30, icone: 'espuma' },
    limpeza:      { nome: 'Limpeza facial',    preco: 60, min: 40, icone: 'escova' },
    barboterapia: { nome: 'Barboterapia',      preco: 70, min: 45, icone: 'pente' }
  },
  // Corte (tesoura ou degradê) + barba no mesmo horário sai por este valor
  combo: { preco: 70, minutosAMenos: 5 },
  // Barbeiros apresentados pelo estilo (sem foto de rosto) — TROCAR: nomes e estilos reais
  barbeiros: [
    { id: 'prof1', nome: 'Profissional 1', estilo: 'Corte e degradê', icone: 'maquina' },
    { id: 'prof2', nome: 'Profissional 2', estilo: 'Barba e barboterapia', icone: 'espuma' },
    { id: 'prof3', nome: 'Profissional 3', estilo: 'Corte na tesoura e estilo', icone: 'tesoura' },
    { id: 'livre', nome: 'Quem estiver livre', estilo: 'O primeiro horário vago', icone: 'relogio' }
  ],
  // Faixas de horário: só aparecem as que cabem no horário do dia escolhido
  faixas: [
    { id: 'manha', nome: 'Manhã', de: '08:00', ate: '12:00' },
    { id: 'tarde', nome: 'Tarde', de: '13:00', ate: '17:00' },
    { id: 'noite', nome: 'Noite', de: '17:00', ate: '20:00' }
  ],
  diasNaAgenda: 12 // quantos dias abertos aparecem para escolher
};

(function () {
  'use strict';

  var doc = document.documentElement;
  var calmo = doc.classList.contains('calmo');
  var temGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var NOMES_DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var CURTO_DIA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  /* Onde está a ponta da navalha (em px, na horizontal) para um progresso P da rolagem do topo.
     Usada aqui (o fio que acende) e no js/navalha3d.js (a navalha), para os dois andarem juntos.
     L = comprimento da navalha aberta, em px. */
  window.FIO_ponta = function (P, W, L) {
    // a travessia começa com a navalha ainda no meio da tela (nunca some antes de cortar)
    var s = Math.min(Math.max((P - .15) / .35, 0), 1);
    var x0 = W * .5 + L * .5, x1 = W + L + .06 * W;
    return x0 + (x1 - x0) * s;
  };

  function linkWA(msg) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg); }
  function reais(v) { return 'R$ ' + v.toLocaleString('pt-BR'); }
  function minutos(h) { var p = h.split(':'); return +p[0] * 60 + +p[1]; }
  function hora(h) { var p = h.split(':'); return +p[0] + 'h' + (p[1] !== '00' ? p[1] : ''); }

  /* ---------- Links de WhatsApp ---------- */
  $$('[data-wa]').forEach(function (a) { a.href = linkWA(a.getAttribute('data-msg') || 'Olá, ' + CONFIG.nome + '!'); });

  /* ---------- Horários: hoje e aberto agora ---------- */
  (function () {
    var agora = new Date(), dia = agora.getDay();
    $$('[data-horas] li').forEach(function (li) {
      if (li.getAttribute('data-dias').split(',').indexOf(String(dia)) > -1) li.classList.add('hoje');
    });
    var selo = $('[data-aberto]');
    if (!selo) return;
    var min = agora.getHours() * 60 + agora.getMinutes(), hoje = CONFIG.horarios[dia], txt;
    if (hoje && min >= minutos(hoje[0]) && min < minutos(hoje[1])) {
      txt = 'Aberto agora, até ' + hora(hoje[1]) + '.';
    } else {
      for (var i = 0; i < 8; i++) {
        var d = (dia + i) % 7, h = CONFIG.horarios[d];
        if (!h) continue;
        if (i === 0 && min >= minutos(h[0])) continue;
        txt = 'Fechado agora. Abre ' + (i === 0 ? 'hoje' : i === 1 ? 'amanhã' : NOMES_DIA[d]) + ' às ' + hora(h[0]) + '.';
        break;
      }
    }
    if (txt) { selo.textContent = txt; selo.hidden = false; }
  })();

  /* ---------- Menu do celular ---------- */
  (function () {
    var botao = $('[data-abre-menu]'), menu = $('#menu'), main = $('#conteudo');
    if (!botao || !menu) return;
    function fechar() {
      menu.classList.remove('aberto'); doc.classList.remove('menu-aberto');
      botao.setAttribute('aria-expanded', 'false'); botao.querySelector('.topo__menu-txt').textContent = 'Menu';
      main.inert = false;
      if (window.lenis) window.lenis.start();
      setTimeout(function () { if (!menu.classList.contains('aberto')) menu.hidden = true; }, 750);
    }
    function abrir() {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('aberto'); });
      doc.classList.add('menu-aberto'); botao.setAttribute('aria-expanded', 'true');
      botao.querySelector('.topo__menu-txt').textContent = 'Fechar';
      main.inert = true;
      if (window.lenis) window.lenis.stop();
    }
    botao.addEventListener('click', function () { menu.classList.contains('aberto') ? fechar() : abrir(); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', fechar); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fechar(); botao.focus(); } });
  })();

  /* =========================================================
     Agendamento em passos + comanda
     ========================================================= */
  var agenda = (function () {
    var form = $('[data-passos]');
    if (!form) return null;
    var passos = $$('.passo', form), marcas = $$('.passos__marcas li', form);
    var btVoltar = $('[data-voltar]', form), btAvancar = $('[data-avancar]', form), passoTxt = $('[data-passo-txt]', form);
    var cItens = $('[data-comanda-itens]'), cBarb = $('[data-comanda-barbeiro]'), cDia = $('[data-comanda-dia]'), cFaixa = $('[data-comanda-faixa]');
    var cTotal = $('[data-comanda-total]'), cTempo = $('[data-comanda-tempo]'), cEnviar = $('[data-comanda-enviar]'), cAviso = $('[data-comanda-aviso]');
    var atual = 0;
    var numero = String(400 + (new Date().getDate() * 7 + new Date().getMonth() * 3) % 600).padStart(4, '0');
    $('[data-comanda-n]').textContent = numero;

    function opcao(tipo, nome, valor, titulo, sub, icone, extra) {
      var l = document.createElement('label');
      l.className = 'opcao' + (icone ? '' : ' opcao--simples');
      l.innerHTML = '<input type="' + tipo + '" name="' + nome + '" value="' + valor + '"' + (extra || '') + '>' +
        '<span class="opcao__caixa">' + (icone ? '<img src="img/icones/' + icone + '.webp" width="500" height="500" alt="" loading="lazy">' : '') +
        '<span class="opcao__t">' + titulo + '</span>' + (sub ? '<span class="opcao__s">' + sub + '</span>' : '') + '</span>';
      return l;
    }

    // Passo 1: serviços
    var boxServ = $('[data-opcoes-servicos]');
    Object.keys(CONFIG.servicos).forEach(function (k) {
      var s = CONFIG.servicos[k];
      boxServ.appendChild(opcao('checkbox', 'servico', k, s.nome, reais(s.preco) + ' · ' + s.min + ' min', s.icone));
    });
    // Passo 2: barbeiros
    var boxBarb = $('[data-opcoes-barbeiros]');
    CONFIG.barbeiros.forEach(function (b) { boxBarb.appendChild(opcao('radio', 'barbeiro', b.id, b.nome, b.estilo, b.icone)); });
    // Passo 3: input date nativo
    var inputDia = $('[data-input-dia]');
    var diaAviso = $('[data-dia-aviso]');
    (function () {
      var agora = new Date();
      var hoje = agora.getFullYear() + '-' + String(agora.getMonth() + 1).padStart(2, '0') + '-' + String(agora.getDate()).padStart(2, '0');
      var maxD = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 60);
      var maxStr = maxD.getFullYear() + '-' + String(maxD.getMonth() + 1).padStart(2, '0') + '-' + String(maxD.getDate()).padStart(2, '0');
      inputDia.setAttribute('min', hoje);
      inputDia.setAttribute('max', maxStr);
    })();
    function diaEscolhido() {
      var v = inputDia.value;
      if (!v) return null;
      var p = v.split('-');
      return new Date(+p[0], +p[1] - 1, +p[2]);
    }
    function validarDia() {
      var d = diaEscolhido();
      if (!d) { diaAviso.hidden = true; return; }
      var h = CONFIG.horarios[d.getDay()];
      if (!h) {
        diaAviso.textContent = 'Fechado nesse dia. Escolha outro.';
        diaAviso.hidden = false;
        inputDia.value = '';
        return;
      }
      var agora = new Date();
      if (d.toDateString() === agora.toDateString()) {
        var minAgora = agora.getHours() * 60 + agora.getMinutes();
        if (minAgora > minutos(h[1]) - 60) {
          diaAviso.textContent = 'Expediente de hoje já encerrou. Escolha outro dia.';
          diaAviso.hidden = false;
          inputDia.value = '';
          return;
        }
      }
      diaAviso.hidden = true;
    }
    inputDia.addEventListener('change', function () {
      validarDia();
      montarFaixas();
      atualizar();
      btAvancar.disabled = !respondido(atual);
      if (atual < passos.length - 1) {
        setTimeout(function () { if (respondido(atual)) mostrar(atual + 1); }, 360);
      }
    });
    // Passo 4: faixas (montadas conforme o dia)
    var boxFaixas = $('[data-opcoes-faixas]');
    function montarFaixas() {
      var escolhida = valor('faixa');
      boxFaixas.innerHTML = '';
      var d = diaEscolhido(), h = d ? CONFIG.horarios[d.getDay()] : null;
      var agora = new Date(), ehHoje = d && d.toDateString() === agora.toDateString(), minAgora = agora.getHours() * 60 + agora.getMinutes();
      CONFIG.faixas.forEach(function (f) {
        var de = h ? Math.max(minutos(f.de), minutos(h[0])) : minutos(f.de);
        var ate = h ? Math.min(minutos(f.ate), minutos(h[1])) : minutos(f.ate);
        var vale = !h || ate - de >= 45;
        if (ehHoje && ate - 30 < minAgora) vale = false;
        var faixaTxt = Math.floor(de / 60) + 'h' + (de % 60 ? de % 60 : '') + ' às ' + Math.floor(ate / 60) + 'h' + (ate % 60 ? ate % 60 : '');
        var l = opcao('radio', 'faixa', f.id, f.nome, vale ? faixaTxt : 'sem horário nesse dia', null, vale ? '' : ' disabled');
        l.setAttribute('data-faixa-txt', faixaTxt);
        boxFaixas.appendChild(l);
        if (escolhida === f.id && vale) l.querySelector('input').checked = true;
      });
    }
    montarFaixas();

    function valor(n) { var el = form.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : ''; }
    function servicosEscolhidos() { return $$('input[name="servico"]:checked', form).map(function (i) { return i.value; }); }
    function respondido(i) {
      if (i === 0) return servicosEscolhidos().length > 0;
      if (i === 1) return !!valor('barbeiro');
      if (i === 2) return !!inputDia.value;
      return !!valor('faixa');
    }

    function mostrar(i) {
      atual = i;
      passos.forEach(function (p, k) { p.classList.toggle('ativo', k === i); });
      marcas.forEach(function (b, k) { b.classList.toggle('feito', k <= i); });
      passoTxt.textContent = 'Passo ' + (i + 1) + ' de ' + passos.length;
      btVoltar.disabled = i === 0;
      btAvancar.disabled = !respondido(i);
      btAvancar.querySelector('span').textContent = i === passos.length - 1 ? 'Ver comanda' : 'Próximo';
      if (temGSAP && !calmo) gsap.fromTo(passos[i].children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .05, ease: 'power3.out', clearProps: 'transform,opacity' });
    }

    var anteriores = [];
    function contas() {
      var ids = servicosEscolhidos(), itens = [], total = 0, tempo = 0;
      ids.forEach(function (k) { var s = CONFIG.servicos[k]; itens.push({ id: k, nome: s.nome, valor: s.preco }); total += s.preco; tempo += s.min; });
      var corte = ids.filter(function (k) { return CONFIG.servicos[k].grupo === 'corte'; })[0];
      if (corte && ids.indexOf('barba') > -1) {
        var desc = CONFIG.servicos[corte].preco + CONFIG.servicos.barba.preco - CONFIG.combo.preco;
        if (desc > 0) { itens.push({ id: 'combo', nome: 'Combo corte e barba', valor: -desc, desconto: true }); total -= desc; }
        tempo -= CONFIG.combo.minutosAMenos;
      }
      return { ids: ids, itens: itens, total: total, tempo: tempo };
    }

    function atualizar() {
      var c = contas();
      cItens.innerHTML = '';
      if (!c.itens.length) {
        var v = document.createElement('li'); v.className = 'comanda__vazio';
        v.textContent = 'Nenhum serviço ainda. Escolha no passo 1 ou no pente de preços.'; cItens.appendChild(v);
      }
      c.itens.forEach(function (it) {
        var li = document.createElement('li');
        li.className = 'comanda__item' + (it.desconto ? ' comanda__item--desconto' : '') + (anteriores.indexOf(it.id) < 0 ? ' novo' : '');
        li.innerHTML = '<span></span><span></span>';
        li.firstChild.textContent = it.nome;
        li.lastChild.textContent = it.valor < 0 ? '- ' + reais(-it.valor) : reais(it.valor);
        cItens.appendChild(li);
      });
      anteriores = c.itens.map(function (i) { return i.id; });
      var b = CONFIG.barbeiros.filter(function (x) { return x.id === valor('barbeiro'); })[0];
      var d = diaEscolhido();
      var f = CONFIG.faixas.filter(function (x) { return x.id === valor('faixa'); })[0];
      var fl = f ? form.querySelector('[data-faixa-txt] input[value="' + f.id + '"]') : null;
      var fTxt = f ? f.nome.toLowerCase() + ' (' + fl.closest('[data-faixa-txt]').getAttribute('data-faixa-txt') + ')' : '';
      var dTxt = d ? NOMES_DIA[d.getDay()] + ', ' + d.getDate() + '/' + (d.getMonth() + 1) : '';
      cBarb.textContent = b ? b.nome : 'a escolher';
      cDia.textContent = d ? dTxt : 'a escolher';
      cFaixa.textContent = f ? fTxt : 'a escolher';
      cTotal.textContent = reais(c.total);
      cTempo.textContent = c.tempo ? 'cerca de ' + c.tempo + ' min de cadeira' : '0 min de cadeira';

      var nome = (form.nome.value || '').trim();
      var linhas = ['Olá, ' + CONFIG.nome + '! Montei meu horário pelo site.', 'Comanda ' + numero];
      c.itens.forEach(function (it) { linhas.push('- ' + it.nome + ': ' + (it.valor < 0 ? '-' + reais(-it.valor) : reais(it.valor))); });
      if (c.itens.length) linhas.push('Total estimado: ' + reais(c.total) + ' (cerca de ' + c.tempo + ' min)');
      if (b) linhas.push('Barbeiro: ' + b.nome + (b.id !== 'livre' ? ' (' + b.estilo.toLowerCase() + ')' : ''));
      if (d) linhas.push('Dia: ' + dTxt);
      if (f) linhas.push('Faixa: ' + fTxt);
      if (nome) linhas.push('Meu nome: ' + nome);
      linhas.push('Pode confirmar o horário exato?');
      cEnviar.href = linkWA(linhas.join('\n'));
      var pode = c.itens.length > 0 && !!d;
      cEnviar.setAttribute('aria-disabled', pode ? 'false' : 'true');
      cAviso.textContent = pode ? (f && b ? 'Tudo certo. A gente responde confirmando o horário.' : 'Já dá para mandar. Barbeiro e faixa ajudam a achar o horário.') : 'Escolha ao menos um serviço e um dia para mandar.';
      // os botões do pente acompanham a comanda
      $$('[data-add]').forEach(function (bt) {
        var k = bt.getAttribute('data-add'), dentro = k === 'combo' ? (c.ids.indexOf('barba') > -1 && c.ids.some(function (x) { return CONFIG.servicos[x].grupo === 'corte'; })) : c.ids.indexOf(k) > -1;
        bt.classList.toggle('feito', dentro);
        bt.querySelector('span').textContent = dentro ? 'Na comanda. Ver' : 'Pôr na comanda';
        bt.querySelector('use').setAttribute('href', dentro ? '#i-ok' : '#i-mais');
      });
    }

    form.addEventListener('change', function (e) {
      var t = e.target;
      // tesoura e degradê: um corte por vez
      if (t.name === 'servico' && t.checked && CONFIG.servicos[t.value].grupo === 'corte') {
        $$('input[name="servico"]', form).forEach(function (o) { if (o !== t && CONFIG.servicos[o.value].grupo === 'corte') o.checked = false; });
      }
      atualizar();
      btAvancar.disabled = !respondido(atual);
      if (t.name === 'barbeiro' && atual < passos.length - 1) {
        setTimeout(function () { if (respondido(atual)) mostrar(atual + 1); }, 360);
      }
    });
    form.nome.addEventListener('input', atualizar);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    btVoltar.addEventListener('click', function () { if (atual > 0) mostrar(atual - 1); });
    btAvancar.addEventListener('click', function () {
      if (atual < passos.length - 1) mostrar(atual + 1);
      else {
        cEnviar.focus();
        if (temGSAP && !calmo) gsap.fromTo('.comanda__papel', { rotate: 2, y: 14 }, { rotate: -1.4, y: 0, duration: .9, ease: 'elastic.out(1, .5)' });
      }
    });
    cEnviar.addEventListener('click', function (e) { if (cEnviar.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
    $('[data-limpar]').addEventListener('click', function () { form.reset(); montarFaixas(); anteriores = []; atualizar(); mostrar(0); });
    mostrar(0);
    atualizar();

    return {
      adicionar: function (ids) {
        ids.forEach(function (k) {
          var i = form.querySelector('input[name="servico"][value="' + k + '"]');
          if (i && !i.checked) { i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); }
        });
      },
      tem: function (k) {
        var c = servicosEscolhidos();
        if (k === 'combo') return c.indexOf('barba') > -1 && c.some(function (x) { return CONFIG.servicos[x].grupo === 'corte'; });
        return c.indexOf(k) > -1;
      }
    };
  })();

  /* ---------- Serviços: o pente ---------- */
  (function () {
    var dentes = $$('.dente');
    if (!dentes.length) return;
    var largo = window.matchMedia('(min-width: 901px)');
    dentes.forEach(function (d) {
      // título grande do dente aberto (o nome já está no botão, então fica escondido do leitor de tela)
      var t = document.createElement('p');
      t.className = 'dente__titulo-aberto'; t.setAttribute('aria-hidden', 'true');
      t.textContent = $('.dente__nome', d).textContent;
      $('.dente__corpo', d).appendChild(t);
    });
    function abrir(d, alternar) {
      var ja = d.classList.contains('aberto');
      if (ja && !(alternar && !largo.matches)) return;
      dentes.forEach(function (o) { o.classList.remove('aberto'); $('.dente__cab', o).setAttribute('aria-expanded', 'false'); });
      if (!ja) { d.classList.add('aberto'); $('.dente__cab', d).setAttribute('aria-expanded', 'true'); }
      if (temGSAP && !largo.matches) setTimeout(function () { ScrollTrigger.refresh(); }, 120);
    }
    dentes.forEach(function (d) {
      var cab = $('.dente__cab', d);
      cab.addEventListener('click', function () { abrir(d, true); });
      d.addEventListener('mouseenter', function () { if (largo.matches) abrir(d); });
      cab.addEventListener('focus', function () { if (largo.matches) abrir(d); });
    });
    $$('[data-add]').forEach(function (bt) {
      bt.addEventListener('click', function () {
        var k = bt.getAttribute('data-add');
        if (!agenda) return;
        if (agenda.tem(k)) {
          var alvo = $('#agendar');
          if (window.lenis) window.lenis.scrollTo(alvo, { offset: -20, duration: 1.4 }); else alvo.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' });
          return;
        }
        agenda.adicionar(k === 'combo' ? ['corte', 'barba'] : [k]);
        if (temGSAP && !calmo) gsap.fromTo(bt, { scale: .9 }, { scale: 1, duration: .6, ease: 'elastic.out(1, .45)' });
      });
    });
  })();

  /* ---------- Topo que some ao descer ---------- */
  var topo = $('[data-topo]');
  var hero = $('.hero');
  function estadoTopo(y, desce) {
    var limite = hero ? hero.offsetHeight - 80 : 30;
    topo.classList.toggle('rolou', y > limite);
    topo.classList.toggle('oculto', false);
  }

  // a foto da casa (debaixo da lona) vem depois que a página termina de carregar
  window.addEventListener('load', function () { setTimeout(function () { doc.classList.add('casa-a-vista'); }, 2500); });
  if (!temGSAP || calmo) {
    doc.classList.remove('mov'); // sem GSAP, o topo volta ao fluxo normal e a casa aparece logo abaixo
    var ultimoY = 0, pedido = false;
    window.addEventListener('scroll', function () {
      if (pedido) return; pedido = true;
      requestAnimationFrame(function () { var y = window.scrollY; estadoTopo(y, y > ultimoY); ultimoY = y; pedido = false; });
    }, { passive: true });
    doc.classList.add('pronto');
    window.FIO_hero = true;
    return;
  }

  /* =========================================================
     Movimento (GSAP + ScrollTrigger + SplitText + Lenis)
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  doc.classList.add('anim');

  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  // âncoras: rolagem suave e foco no destino
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var alvo = $(id);
      if (!alvo) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(alvo, { offset: id === '#inicio' ? 0 : -10, duration: 1.4 });
      else alvo.scrollIntoView();
      if (alvo.tabIndex < 0) alvo.setAttribute('tabindex', '-1');
      setTimeout(function () { alvo.focus({ preventScroll: true }); }, 900);
    });
  });

  // o cabeçalho fica claro só depois que a casa aparece por inteiro
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (s) {
      var y = s.scroll(), fim = heroFim();
      topo.classList.toggle('rolou', y > fim - 60);
      topo.classList.toggle('oculto', false);
    }
  });
  var stHero = null;
  function heroFim() { return stHero ? stHero.end : 60; }

  function movimento() {
    function dividir(el) {
      if (!window.SplitText) return null;
      return SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'linha' });
    }

    /* ---------- Topo: entrada ---------- */
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' }, onComplete: function () { doc.classList.add('pronto'); } });
    tl.from('.hero__titulo .r', { yPercent: 30, duration: 1.1, stagger: .1, ease: 'power3.out' }, 0)
      .to('.hero__onde', { opacity: 1, duration: .7 }, .3)
      .fromTo('.hero__rodape', { y: 26 }, { y: 0, opacity: 1, duration: .9 }, .5)
      .call(function () { window.FIO_hero = true; window.dispatchEvent(new Event('fio:hero')); }, null, .2);

    /* ---------- Topo: rolagem. A navalha abre, recua, atravessa a tela na diagonal
       e as duas metades da lona verde se afastam, revelando a casa ---------- */
    (function () {
      var palco = $('[data-palco]'), linha = $('[data-corte-linha]');
      if (!palco) return;
      function geometria() {
        var w = palco.clientWidth, h = palco.clientHeight;
        var c1 = parseFloat(getComputedStyle(doc).getPropertyValue('--c1')) / 100;
        var c2 = parseFloat(getComputedStyle(doc).getPropertyValue('--c2')) / 100;
        var dy = (c1 - c2) * h;
        linha.style.setProperty('--diag', Math.hypot(w, dy) + 'px');
        gsap.set(linha, { rotation: -Math.atan2(dy, w) * 180 / Math.PI, transformOrigin: '0% 50%' });
      }
      geometria();
      ScrollTrigger.addEventListener('refreshInit', geometria);

      var fora = false;
      var t = gsap.timeline({
        defaults: { ease: 'none' },
        // o progresso já suavizado da linha do tempo manda na navalha 3D e no fio
        onUpdate: function () {
          var P = this.progress(), w = palco.clientWidth;
          window.FIO_rolagem = P;
          window.dispatchEvent(new Event('fio:scroll'));
          var ponta = window.FIO_ponta(P, w, window.FIO_compr || w * .62);
          gsap.set(linha, { scaleX: Math.min(Math.max(ponta / w, 0), 1) });
          if (P > .04 && !doc.classList.contains('casa-a-vista')) doc.classList.add('casa-a-vista');
          var f = P > .55;
          if (f !== fora) { fora = f; window.dispatchEvent(new CustomEvent('fio:fora', { detail: f })); }
        },
        // sem pinSpacing: a altura extra já está reservada no CSS (.mov .hero { padding-bottom: 160vh })
        scrollTrigger: { trigger: '.hero', start: 'top top', end: function () { return '+=' + (window.innerHeight * 1.6); }, pin: palco, pinSpacing: false, scrub: .6, anticipatePin: 1 }
      });
      stHero = t.scrollTrigger;
      t.fromTo('.hero__rodape, .hero__onde', { y: 0, opacity: 1 }, { y: -30, opacity: 0, duration: .1, immediateRender: false }, 0)
        .to('.hero__l1', { xPercent: -10, opacity: 0, duration: .16 }, .02)
        .to('.hero__l2', { xPercent: 10, opacity: 0, duration: .16 }, .02)
        // antes do golpe, a lona inteira vira duas metades coladas
        .set('.lona--a, .lona--b', { opacity: 1 }, .13)
        .set('.lona--inteira', { opacity: 0 }, .14)
        // o fio acende atrás da ponta da navalha (scaleX no onUpdate acima)
        .fromTo(linha, { opacity: 0 }, { opacity: 1, duration: .04 }, .15)
        .to(linha, { opacity: 0, duration: .06 }, .4)
        // as metades se afastam, perpendiculares ao corte, já durante a travessia (a tela nunca fica só verde)
        .to('.lona--a', { yPercent: -78, xPercent: -4, rotation: -2.5, duration: .32, ease: 'power2.inOut' }, .27)
        .to('.lona--b', { yPercent: 78, xPercent: 4, rotation: 2.5, duration: .32, ease: 'power2.inOut' }, .27)
        .fromTo('.abertura__foto', { scale: 1.18 }, { scale: 1, duration: .45 }, .22)
        .fromTo('.abertura__titulo', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .14 }, .5)
        .fromTo('.abertura__fatos li', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .1, stagger: .02 }, .58)
        .fromTo('.abertura__wa', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .1 }, .66)
        .to({}, { duration: .1 }, .9);
    })();

    var etapas = [];
    etapas.push(function () {
      /* ---------- Títulos de seção ---------- */
      $$('[data-split]').forEach(function (el) {
        var sp = dividir(el);
        gsap.from(sp ? sp.lines : el, { yPercent: 105, duration: 1.1, stagger: .08, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 86%' } });
      });
    });
    etapas.push(function () {
      /* ---------- Pente: os dentes descem da lombada ---------- */
      gsap.from('.dente', { clipPath: 'inset(0% 0% 100% 0% round 0 0 44px 44px)', duration: 1.1, stagger: .07, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: { trigger: '.pente', start: 'top 80%' } });
    });
    etapas.push(function () {
      /* ---------- Ritual: seção fixa, a cor do fundo muda a cada tempo ---------- */
      var mm = gsap.matchMedia();
      mm.add('(min-width: 900px)', function () {
        var tempos = $$('.tempo'), regua = $$('.ritual__regua span');
        var partes = tempos.map(function (tp) {
          var p = $('.tempo__palavra', tp), sp = dividir(p);
          return { el: tp, cor: tp.style.getPropertyValue('--cor'), tc: tp.style.getPropertyValue('--tc'), linhas: sp ? sp.lines : [p], txt: $('.tempo__txt', tp), foto: $('.tempo__foto', tp), img: $('.tempo__foto img', tp) };
        });
        partes.forEach(function (p, i) {
          if (!i) return;
          gsap.set(p.linhas, { yPercent: 105 });
          gsap.set(p.txt, { opacity: 0, y: 20 });
          gsap.set(p.foto, { clipPath: 'inset(100% 0% 0% 0% round 6px)' });
        });
        gsap.set('.ritual', { backgroundColor: partes[0].cor, color: partes[0].tc });
        var t = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: '.ritual', start: 'top top', end: '+=' + (partes.length * 85) + '%', pin: '.ritual__fixo', scrub: .6, anticipatePin: 1,
            onUpdate: function (s) {
              var a = Math.min(partes.length - 1, Math.floor(s.progress * partes.length + .15));
              regua.forEach(function (r, k) { r.classList.toggle('ativa', k === a); });
            }
          }
        });
        partes.forEach(function (p, i) {
          t.fromTo(p.img, { scale: 1.2 }, { scale: 1, duration: 1 }, i === 0 ? 0 : i - .45);
          if (!i) return;
          var q = partes[i - 1], at = i - .4;
          t.to(q.linhas, { yPercent: -105, duration: .3, ease: 'power2.in' }, at)
            .to(q.txt, { opacity: 0, y: -16, duration: .2 }, at)
            .to('.ritual', { backgroundColor: p.cor, color: p.tc, duration: .35 }, at + .05)
            .to(p.foto, { clipPath: 'inset(0% 0% 0% 0% round 6px)', duration: .45, ease: 'power2.out' }, at + .05)
            .to(p.linhas, { yPercent: 0, duration: .35, ease: 'power3.out' }, at + .2)
            .to(p.txt, { opacity: 1, y: 0, duration: .3 }, at + .3);
        });
        t.to({}, { duration: .4 });
        regua[0] && regua[0].classList.add('ativa');
      });
      mm.add('(max-width: 899px)', function () {
        $$('.tempo').forEach(function (tp) {
          gsap.from([$('.tempo__palavra', tp), $('.tempo__txt', tp)], { y: 40, opacity: 0, duration: .9, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: tp, start: 'top 78%' } });
          gsap.from($('.tempo__foto', tp), { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: tp, start: 'top 70%' } });
        });
      });
    });
    etapas.push(function () {
      /* ---------- Faixa: acompanha a rolagem ---------- */
      var trilho = $('[data-faixa]');
      if (!trilho) return;
      var loop = gsap.to(trilho, { xPercent: -50, duration: 34, ease: 'none', repeat: -1 });
      ScrollTrigger.create({
        trigger: '.faixa', start: 'top bottom', end: 'bottom top',
        onToggle: function (s) { s.isActive ? loop.play() : loop.pause(); },
        onUpdate: function (s) {
          var v = Math.min(Math.abs(s.getVelocity()) / 300, 6);
          gsap.to(loop, { timeScale: s.direction * (1 + v), duration: .25, overwrite: true });
          gsap.to(loop, { timeScale: s.direction, duration: 1.2, delay: .25 });
        }
      });
    });
    etapas.push(function () {
      /* ---------- Agendar ---------- */
      gsap.from('.passos', { y: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.agendar__grade', start: 'top 80%' } });
      gsap.from('.comanda__papel', { yPercent: -18, rotate: 4, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.agendar__grade', start: 'top 72%' } });
      /* ---------- Depoimentos ---------- */
      gsap.from('.voz', { y: 80, rotate: function (i) { return [-3, 2, -2][i] || 0; }, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.vozes__grade', start: 'top 80%' } });
    });
    etapas.push(function () {
      /* ---------- A casa ---------- */
      gsap.from('.bento__c', { y: 60, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.bento', start: 'top 82%' } });
      $$('[data-conta]').forEach(function (el) {
        var fim = +el.getAttribute('data-conta'), o = { v: 0 };
        gsap.to(o, { v: fim, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString('pt-BR'); } });
      });
      gsap.from('.bento__c--icone img', { rotate: -30, scale: .5, duration: 1.2, ease: 'back.out(2)', scrollTrigger: { trigger: '.bento', start: 'top 60%' } });
      /* ---------- Visita ---------- */
      gsap.from('.visita__n', { rotate: 16, scale: .4, duration: 1, ease: 'back.out(2.2)', scrollTrigger: { trigger: '.visita', start: 'top 75%' } });
      gsap.from('.visita__pino', { y: -120, opacity: 0, duration: 1.2, ease: 'bounce.out', scrollTrigger: { trigger: '.visita', start: 'top 70%' } });
      gsap.from('.duvida', { y: 30, opacity: 0, duration: .8, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '.duvidas', start: 'top 82%' } });
      /* ---------- Final: abre a partir de um corte na diagonal, como o topo ---------- */
      gsap.fromTo('.final', { clipPath: 'polygon(0% 60%, 100% 40%, 100% 40%, 0% 60%)' }, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', ease: 'none', scrollTrigger: { trigger: '.final', start: 'top 92%', end: 'top 30%', scrub: true } });
      gsap.from('.rodape__nome', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.rodape', start: 'top 88%' } });
    });
    etapas.push(function () {
      /* ---------- Microinterações (só mouse) ---------- */
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      var cursor = $('.cursor'), txt = $('.cursor__txt');
      var cx = gsap.quickTo(cursor, 'x', { duration: .3, ease: 'power3' });
      var cy = gsap.quickTo(cursor, 'y', { duration: .3, ease: 'power3' });
      window.addEventListener('pointermove', function (e) { cursor.classList.add('mexeu'); cx(e.clientX); cy(e.clientY); });
      $$('[data-tilt]').forEach(function (el) { el.setAttribute('data-cursor', 'ver'); });
      document.addEventListener('pointerover', function (e) {
        var alvo = e.target.closest('[data-cursor]');
        var link = e.target.closest('a, button, label, summary');
        cursor.classList.toggle('ver', !!alvo);
        cursor.classList.toggle('clique', !alvo && !!link);
        if (alvo) txt.textContent = alvo.getAttribute('data-cursor');
      });
      $$('[data-magnetico]').forEach(function (b) {
        var bx = gsap.quickTo(b, 'x', { duration: .5, ease: 'elastic.out(1, .4)' });
        var by = gsap.quickTo(b, 'y', { duration: .5, ease: 'elastic.out(1, .4)' });
        b.addEventListener('pointermove', function (e) {
          var r = b.getBoundingClientRect();
          bx((e.clientX - r.left - r.width / 2) * .25); by((e.clientY - r.top - r.height / 2) * .35);
        });
        b.addEventListener('pointerleave', function () { bx(0); by(0); });
      });
      function inclinar(el, forca) {
        gsap.set(el, { transformPerspective: 900 });
        var rx = gsap.quickTo(el, 'rotationX', { duration: .6, ease: 'power3' });
        var ry = gsap.quickTo(el, 'rotationY', { duration: .6, ease: 'power3' });
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
          rx(-py * forca); ry(px * forca * 1.2);
        });
        el.addEventListener('pointerleave', function () { rx(0); ry(0); });
      }
      $$('[data-tilt]').forEach(function (el) { inclinar(el, 7); });
      var papel = $('.comanda');
      if (papel) inclinar(papel, 6);
    });
    (function proxima() {
      var f = etapas.shift();
      if (f) { f(); setTimeout(proxima, 0); } else ScrollTrigger.refresh();
    })();
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }
  // SplitText mede as linhas: espera as fontes (no máximo 1,5 s)
  var feito = false;
  function iniciar() { if (feito) return; feito = true; movimento(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(iniciar);
  setTimeout(iniciar, 1500);
})();
