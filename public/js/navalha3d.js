/* =========================================================
   Gold Star Barber Club & Cuidados Masculinos | js/navalha3d.js
   A navalha 3D do topo (three.js), feita toda por código:
   lâmina de aço escovado com o fio polido e o nome da barbearia gravado
   (lido do próprio texto da página), cabo dourado em duas placas,
   calço, pinos e arruelas de aço. Reflexo de um estúdio montado
   aqui mesmo (paredes escuras, softboxes brancos e um filete dourado).
   Em repouso, ela flutua entre as duas linhas do título, quase aberta, e
   reage ao mouse. Com a rolagem: abre de vez, recua para fora da tela e
   atravessa a página na diagonal; o fio (no js/main.js) acende atrás da ponta
   e as duas metades da lona escura se afastam.
   Carrega o three.js só depois da página pronta e pausa fora da tela.
   ========================================================= */
(function () {
  'use strict';
  var alvo = document.querySelector('[data-navalha3d]');
  if (!alvo) return;
  var doc = document.documentElement;
  var calmo = doc.classList.contains('calmo');

  function temWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }
  if (!temWebGL()) { alvo.classList.add('sem3d'); return; }

  function carregar() {
    if (window.THREE) return iniciar();
    var s = document.createElement('script');
    s.src = 'vendor/three.min.js';
    s.onload = iniciar;
    s.onerror = function () { alvo.classList.add('sem3d'); };
    document.head.appendChild(s);
  }
  function agendar() { (window.requestIdleCallback || function (f) { setTimeout(f, 150); })(carregar, { timeout: 1200 }); }
  if (document.readyState === 'complete') agendar(); else window.addEventListener('load', agendar);

  function suave(x) { x = Math.min(Math.max(x, 0), 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function mistura(a, b, t) { return a + (b - a) * t; }
  function sorteio(semente) {
    var a = semente >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /* ---------- Medidas da navalha (unidades; o pino fica na origem, lâmina para +X, cabo para -X) ---------- */
  var PONTA = 4.62, CAUDA = 5.32, COMPR = PONTA + CAUDA, CENTRO = (PONTA - CAUDA) / 2;

  function formaLamina(T) {
    var b = new T.Shape();
    b.moveTo(-.55, .14);
    b.quadraticCurveTo(-.66, .12, -.66, .02);
    b.lineTo(-.6, -.12);
    b.lineTo(.2, -.17);
    b.quadraticCurveTo(.55, -.18, .72, -.36);
    b.lineTo(.8, -.4);
    b.quadraticCurveTo(2.6, -.47, 4.35, -.4);   // o fio, com uma leve barriga
    b.bezierCurveTo(4.56, -.38, 4.64, -.05, 4.52, .2); // ponta arredondada
    b.quadraticCurveTo(4.48, .28, 4.3, .28);
    b.lineTo(.9, .28);                          // lombo
    b.quadraticCurveTo(.55, .28, .4, .2);
    b.lineTo(-.2, .2);
    b.quadraticCurveTo(-.45, .2, -.55, .14);
    return b;
  }
  function formaCabo(T) {
    var s = new T.Shape();
    s.moveTo(0, -.36);
    s.lineTo(-5.0, -.3);
    s.absarc(-5.0, 0, .3, -Math.PI / 2, -Math.PI * 1.5, true);
    s.lineTo(0, .36);
    s.absarc(0, 0, .36, Math.PI / 2, -Math.PI / 2, true);
    return s;
  }
  function circulo(T, r) { var s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); return s; }

  /* ---------- Texturas pintadas em canvas ---------- */
  // Aço escovado: riscos finos na horizontal, o fio polido mais claro e o nome gravado em fosco.
  // A textura cobre x de -0.7 a 4.7 e y de -0.5 a 0.35 (coordenadas da forma).
  var LX0 = -.7, LX1 = 4.7, LY0 = -.5, LY1 = .35;
  function texturasLamina(T, w, nome, aniso) {
    var h = Math.round(w * (LY1 - LY0) / (LX1 - LX0));
    var cor = document.createElement('canvas'), rug = document.createElement('canvas');
    cor.width = rug.width = w; cor.height = rug.height = h;
    var g = cor.getContext('2d'), q = rug.getContext('2d'), r = sorteio(11);
    var px = function (x) { return (x - LX0) / (LX1 - LX0) * w; };
    var py = function (y) { return (LY1 - y) / (LY1 - LY0) * h; };
    g.fillStyle = '#e9eceb'; g.fillRect(0, 0, w, h);
    q.fillStyle = 'rgb(0,70,0)'; q.fillRect(0, 0, w, h); // rugosidade no canal verde
    for (var i = 0; i < w * 1.4; i++) {
      var y = r() * h, x = r() * w, l = w * (.05 + r() * .4), a = r() * .07;
      g.strokeStyle = r() < .5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(40,50,50,' + a + ')';
      g.lineWidth = r() * 1.2 + .3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (r() - .5) * .6); g.stroke();
      q.strokeStyle = 'rgba(0,' + (50 + r() * 60 | 0) + ',0,.5)'; q.lineWidth = 1; q.beginPath(); q.moveTo(x, y); q.lineTo(x + l, y); q.stroke();
    }
    // o fio polido: uma faixa acompanhando a curva da borda de baixo
    function faixaFio(ctx, estilo, larg) {
      ctx.fillStyle = estilo; ctx.beginPath();
      ctx.moveTo(px(.8), py(-.4)); ctx.quadraticCurveTo(px(2.6), py(-.47), px(4.35), py(-.4));
      ctx.lineTo(px(4.6), py(-.3)); ctx.lineTo(px(4.35), py(-.4 + larg));
      ctx.quadraticCurveTo(px(2.6), py(-.47 + larg), px(.8), py(-.4 + larg)); ctx.closePath(); ctx.fill();
    }
    faixaFio(g, '#ffffff', .1);
    faixaFio(q, 'rgb(0,22,0)', .1);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, py(-.33) - 1, w, 2);
    // gravação: o nome da barbearia, lido do texto da página
    var fs = h * .17;
    g.font = '800 ' + fs + 'px Panchang, Satoshi, sans-serif'; q.font = g.font;
    g.textBaseline = q.textBaseline = 'middle';
    var txt = nome.toUpperCase(), larg = g.measureText(txt).width, maxL = px(4.05) - px(1.25);
    if (larg > maxL) { fs *= maxL / larg; g.font = q.font = '800 ' + fs + 'px Panchang, Satoshi, sans-serif'; larg = g.measureText(txt).width; }
    var tx = (px(1.25) + px(4.05)) / 2 - larg / 2, ty = py(-.04);
    g.fillStyle = 'rgba(70,82,80,.55)'; g.fillText(txt, tx, ty);
    q.fillStyle = 'rgb(0,190,0)'; q.fillText(txt, tx, ty);
    g.strokeStyle = 'rgba(70,82,80,.4)'; g.lineWidth = Math.max(1, h * .008);
    g.beginPath(); g.moveTo(tx, ty + fs * .75); g.lineTo(tx + larg, ty + fs * .75); g.stroke();
    q.strokeStyle = 'rgb(0,190,0)'; q.lineWidth = g.lineWidth; q.beginPath(); q.moveTo(tx, ty + fs * .75); q.lineTo(tx + larg, ty + fs * .75); q.stroke();

    function tex(cv, srgb) {
      var t = new T.CanvasTexture(cv);
      t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
      t.anisotropy = aniso;
      t.repeat.set(1 / (LX1 - LX0), 1 / (LY1 - LY0));
      t.offset.set(-LX0 / (LX1 - LX0), -LY0 / (LY1 - LY0));
      return t;
    }
    return { map: tex(cor, true), rough: tex(rug, false) };
  }
  // Celuloide laranja: veios mais claros e mais escuros, compridos no sentido do cabo.
  var CX0 = -5.45, CX1 = .5, CY0 = -.5, CY1 = .5;
  function texturaCabo(T, w, aniso) {
    var h = Math.round(w * (CY1 - CY0) / (CX1 - CX0) * 2);
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var g = cv.getContext('2d'), r = sorteio(5);
    g.fillStyle = '#B8891E'; g.fillRect(0, 0, w, h);
    g.filter = 'blur(' + Math.max(2, w / 160) + 'px)';
    for (var i = 0; i < 90; i++) {
      var cx = r() * w, cy = r() * h, rx = w * (.04 + r() * .16), ry = h * (.02 + r() * .08);
      g.fillStyle = r() < .55 ? 'rgba(220,180,80,' + (.12 + r() * .25) + ')' : 'rgba(140,100,20,' + (.1 + r() * .22) + ')';
      g.beginPath(); g.ellipse(cx, cy, rx, ry, (r() - .5) * .3, 0, Math.PI * 2); g.fill();
    }
    g.filter = 'none';
    var t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso;
    t.repeat.set(1 / (CX1 - CX0), 1 / (CY1 - CY0));
    t.offset.set(-CX0 / (CX1 - CX0), -CY0 / (CY1 - CY0));
    return t;
  }

  /* ---------- Estúdio para o reflexo do aço ---------- */
  function estudio(T) {
    var c = new T.Scene(), geo = new T.PlaneGeometry(1, 1);
    function placa(cor, w, h, x, y, z, rx, ry) {
      var m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: cor, side: 2 }));
      m.scale.set(w, h, 1); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); c.add(m); return m;
    }
    var escuro = new T.Color(0x0a0a0a), escuroClaro = new T.Color(.15, .15, .14);
    placa(escuro, 30, 30, 0, 0, -12);                 // fundo
    placa(new T.Color(.55, .52, .46), 30, 30, 0, -10, 0, -Math.PI / 2); // chão claro quente (o aço reflete ele quando visto de cima)
    placa(escuroClaro, 30, 30, 0, 12, 0, Math.PI / 2);// teto
    placa(new T.Color(.08, .08, .07), 30, 30, -14, 0, 0, 0, Math.PI / 2); // paredes
    placa(new T.Color(.08, .08, .07), 30, 30, 14, 0, 0, 0, -Math.PI / 2);
    placa(new T.Color(4, 3.8, 3.2), 18, 2, 0, -9, 6, -Math.PI / 2);
    placa(new T.Color(.05, .05, .04), 30, 3.5, 0, -9.9, 1.5, -Math.PI / 2);   // faixa escura no chão: dá contraste ao reflexo
    placa(new T.Color(.3, .28, .24), 30, 30, 0, 0, 14, 0, Math.PI); // atrás da câmera
    placa(new T.Color(6, 5.8, 5.2), 16, 4, 0, 9, 3, Math.PI / 2);           // softbox de cima
    placa(new T.Color(3.2, 3.1, 2.8), 3, 9, -11, 2, 3, 0, Math.PI / 2);     // softbox da esquerda
    placa(new T.Color(2.8, 1.8, .5), 1.4, 10, 11, 0, 2, 0, -Math.PI / 2);   // filete dourado da direita
    placa(new T.Color(3, 2.9, 2.6), 14, 2.2, 0, 5, 12, 0, Math.PI);     // faixa de luz na frente, alta
    return c;
  }

  function iniciar() {
    var T = window.THREE;
    if (!T) return;
    var celular = window.matchMedia('(max-width: 760px)').matches || window.matchMedia('(pointer: coarse)').matches;
    var renderer;
    try { renderer = new T.WebGLRenderer({ antialias: !celular, alpha: true, powerPreference: 'high-performance' }); }
    catch (e) { alvo.classList.add('sem3d'); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, celular ? 1 : 1.5));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.NeutralToneMapping;
    renderer.toneMappingExposure = .95;
    renderer.setClearColor(0x000000, 0);
    var tela = renderer.domElement;
    tela.style.opacity = '0';
    tela.style.transition = 'opacity 1s ease';
    alvo.appendChild(tela);

    var cena = new T.Scene();
    var cam = new T.PerspectiveCamera(30, 1, .1, 200);
    var pm = new T.PMREMGenerator(renderer);
    cena.environment = pm.fromScene(estudio(T), .02).texture;
    pm.dispose();
    var luz = new T.DirectionalLight(0xfff4e8, 1.6); luz.position.set(-4, 6, 8); cena.add(luz);
    cena.add(new T.HemisphereLight(0xe8e0d0, 0x0a0a0a, .5));

    var aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    var nomeEl = document.querySelector('[data-nome]');
    var nome = (nomeEl && nomeEl.textContent.trim()) || 'Barbearia';
    var curvas = celular ? 8 : 20;

    // lâmina
    var tl = texturasLamina(T, celular ? 512 : 1536, nome, aniso);
    var aco = new T.MeshStandardMaterial({ color: 0xdfe5e4, metalness: 1, roughness: 1, map: tl.map, roughnessMap: tl.rough, envMapIntensity: 1.15 });
    var geoLamina = new T.ExtrudeGeometry(formaLamina(T), { depth: .045, bevelEnabled: true, bevelThickness: .01, bevelSize: .012, bevelSegments: 3, curveSegments: curvas });
    geoLamina.translate(0, 0, -.0225);
    geoLamina.scale(1, 1.16, 1);
    var lamina = new T.Mesh(geoLamina, aco);
    var giro = new T.Group(); giro.add(lamina); // gira no pino

    // cabo: duas placas de celuloide, calço escuro, pinos e arruelas de aço polido
    var celuloide = new T.MeshPhysicalMaterial({ color: 0xffffff, map: texturaCabo(T, celular ? 256 : 768, aniso), roughness: .5, metalness: 0, clearcoat: .55, clearcoatRoughness: .12, envMapIntensity: .3 });
    var polido = new T.MeshStandardMaterial({ color: 0xf2f4f3, metalness: 1, roughness: .12, envMapIntensity: 1.3 });
    var chifre = new T.MeshStandardMaterial({ color: 0x1b2420, metalness: 0, roughness: .45 });
    var geoCabo = new T.ExtrudeGeometry(formaCabo(T), { depth: .07, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 4, curveSegments: curvas });
    var cabo = new T.Group();
    var placa1 = new T.Mesh(geoCabo, celuloide); placa1.position.z = .075;
    var placa2 = new T.Mesh(geoCabo, celuloide); placa2.position.z = -.145;
    var calcoForma = new T.Shape(); calcoForma.moveTo(-5.08, -.2); calcoForma.lineTo(-4.5, -.22); calcoForma.lineTo(-4.5, .22); calcoForma.lineTo(-5.08, .2); calcoForma.closePath();
    var calco = new T.Mesh(new T.ExtrudeGeometry(calcoForma, { depth: .09, bevelEnabled: false }), chifre); calco.position.z = -.045;
    cabo.add(placa1, placa2, calco);
    var geoPino = new T.ExtrudeGeometry(circulo(T, .075), { depth: .36, bevelEnabled: true, bevelThickness: .02, bevelSize: .015, bevelSegments: 3, curveSegments: 16 });
    geoPino.translate(0, 0, -.18);
    var geoArruela = new T.ExtrudeGeometry(circulo(T, .13), { depth: .012, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2, curveSegments: 20 });
    [0, -4.95].forEach(function (x) {
      var p = new T.Mesh(geoPino, polido); p.position.x = x; cabo.add(p);
      var a1 = new T.Mesh(geoArruela, polido); a1.position.set(x, 0, .176); cabo.add(a1);
      var a2 = new T.Mesh(geoArruela, polido); a2.position.set(x, 0, -.188); cabo.add(a2);
    });

    var navalha = new T.Group(); navalha.add(cabo); navalha.add(giro);
    cena.add(navalha);

    // sombra macia atrás da navalha
    var sombraTex = (function () {
      var cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
      var g = cv.getContext('2d'); g.filter = 'blur(10px)'; g.fillStyle = 'rgba(5,5,5,.95)';
      g.beginPath(); g.ellipse(128, 32, 104, 12, 0, 0, Math.PI * 2); g.fill();
      var t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t;
    })();
    var sombra = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false, opacity: .5 }));
    cena.add(sombra);

    /* ---------- Medidas da tela ---------- */
    var W = 1, H = 1, L = 600, k = 1, centro = { x: 0, y: 0 }, c1 = .64, c2 = .36, alfa = 0;
    var banda = document.querySelector('[data-banda]');
    function paraMundo(sx, sy) { return { x: (sx - W / 2) / 100, y: -(sy - H / 2) / 100 }; }
    function montar() {
      W = alvo.clientWidth || window.innerWidth; H = alvo.clientHeight || window.innerHeight;
      renderer.setSize(W, H, false);
      cam.aspect = W / H; cam.fov = 30;
      cam.position.set(0, 0, (H / 100 / 2) / Math.tan(15 * Math.PI / 180));
      cam.near = .1; cam.far = cam.position.z + 60;
      cam.updateProjectionMatrix();
      var cs = getComputedStyle(doc);
      c1 = (parseFloat(cs.getPropertyValue('--c1')) || 64) / 100;
      c2 = (parseFloat(cs.getPropertyValue('--c2')) || 36) / 100;
      alfa = Math.atan2((c1 - c2) * H, W);
      var caixa = alvo.getBoundingClientRect(), b = banda ? banda.getBoundingClientRect() : null;
      var bw = b ? b.width : W * .8, bh = b ? b.height : H * .3;
      centro.x = b ? b.left - caixa.left + bw / 2 : W / 2;
      centro.y = b ? b.top - caixa.top + bh / 2 : H / 2;
      // a navalha aberta mede até 64% da largura (86% no celular) e cabe na faixa livre entre as linhas do título
      L = Math.min(W < 760 ? W * .9 : W * .62, 940, Math.max(bh, 120) * (W < 760 ? 3.6 : 3.1));
      k = L / 100 / COMPR;
      window.FIO_compr = L;
    }
    montar();

    var pronto = false;
    var mx = 0, my = 0, ax = 0, ay = 0;
    if (!calmo) window.addEventListener('pointermove', function (e) {
      mx = (e.clientX / window.innerWidth - .5) * 2;
      my = (e.clientY / window.innerHeight - .5) * 2;
    }, { passive: true });

    var entrada = calmo ? 1 : 0, entradaAlvo = calmo ? 1 : 0;
    function liberar() { entradaAlvo = 1; }
    if (window.FIO_hero || calmo) liberar(); else window.addEventListener('fio:hero', liberar, { once: true });
    setTimeout(liberar, 2600);

    var eu = new T.Euler();
    function pivoPelaPonta(pontaX) {
      // a ponta anda sobre a linha do corte; o pino fica atrás dela, no mesmo ângulo
      var sy = c1 * H - (c1 - c2) * H * (pontaX / W), m = paraMundo(pontaX, sy), d = PONTA * k;
      return { x: m.x - Math.cos(alfa) * d, y: m.y - Math.sin(alfa) * d };
    }
    function desenhar(agora) {
      var t = agora / 1000, bal = calmo ? 0 : 1;
      entrada += (entradaAlvo - entrada) * .035;
      ax += (mx - ax) * .05; ay += (my - ay) * .05;
      var P = calmo ? 0 : (window.FIO_rolagem || 0);
      var e = suave(entrada);
      var e1 = suave(P / .15), e2 = e1, varrendo = P >= .15;

      // repouso: quase aberta, respirando devagar, segue o mouse
      var aberturaRep = .52 + Math.sin(t * .55) * .045 * bal;
      var abertura = mistura(2.8, aberturaRep, e); // na entrada, a lâmina sai de dentro do cabo
      abertura = mistura(abertura, 0, e1);
      var rz = mistura(-.1 + Math.sin(t * .3) * .025 * bal - .25 * (1 - e), alfa, e1);
      var ry = mistura(Math.sin(t * .33) * .26 * bal + ax * .32, 0, e1);
      var rx = mistura(.34 + Math.sin(t * .27) * .05 * bal - ay * .16, .12, e1);

      // posição em repouso: o centro da navalha no meio da faixa livre (o pino fica deslocado)
      var c = paraMundo(centro.x, centro.y);
      var meio = CENTRO * k;
      var rep = { x: c.x - Math.cos(rz) * meio, y: c.y - Math.sin(rz) * meio + Math.sin(t * .7) * .05 * bal - (1 - e) * .8 };
      var ini = pivoPelaPonta(window.FIO_ponta ? window.FIO_ponta(.15, W, L) : W * .5 + L * .5);
      var pos = { x: mistura(rep.x, ini.x, e2), y: mistura(rep.y, ini.y, e2) };
      if (varrendo) pos = pivoPelaPonta(window.FIO_ponta(P, W, L));

      navalha.position.set(pos.x, pos.y, 0);
      eu.set(rx, ry, rz);
      navalha.rotation.copy(eu);
      var esc = k * (.92 + .08 * e);
      navalha.scale.set(esc, esc, esc);
      giro.rotation.z = abertura;

      // sombra: atrás e um pouco abaixo, some quando a navalha parte
      var sc = Math.cos(rz), ss = Math.sin(rz), comp = COMPR * k * (1 - .3 * (abertura / 2.8));
      sombra.position.set(c.x + sc * 0, rep.y - .55 * k * 2.4 - .25, -1.2);
      sombra.position.x = rep.x + sc * meio;
      sombra.rotation.z = rz * .85;
      sombra.scale.set(comp * .95, k * 2.2, 1);
      sombra.material.opacity = .42 * e * (1 - e2);
      renderer.render(cena, cam);
    }

    if (window.ResizeObserver) {
      var espera = 0;
      new ResizeObserver(function () { clearTimeout(espera); espera = setTimeout(function () { montar(); if (pronto) pedirRender(); }, 120); }).observe(alvo);
    }
    // para gerar a imagem reserva: window.FIO_png() devolve um PNG transparente do quadro atual
    window.FIO_png = function () { desenhar(performance.now()); return tela.toDataURL('image/png'); };

    pronto = true;
    tela.style.opacity = '1';
    alvo.classList.add('vivo');
    if (calmo) { desenhar(0); return; }

    // ---- Render sob demanda: sem loop contínuo no carregamento ----
    // Durante o Lighthouse (sem interação do utilizador) só é feito 1 render (quadro estático).
    // O loop de respiração arranca só na primeira interação real.
    var visivel = true, fora = false, rafPendente = 0, loopRespiro = 0, ultimaResp = 0, interagiu = false;
    var RESP_MS = 1000 / 15; // respiração a no máximo 15fps

    function pedirRender() {
      if (rafPendente || fora || document.hidden) return;
      rafPendente = requestAnimationFrame(function (agora) {
        rafPendente = 0;
        if (!fora && visivel) desenhar(agora);
      });
    }
    function iniciarRespiro() {
      if (loopRespiro || fora) return;
      interagiu = true;
      (function resp() {
        loopRespiro = requestAnimationFrame(function (agora) {
          if (!loopRespiro) return;
          resp();
          if (agora - ultimaResp >= RESP_MS) { ultimaResp = agora; pedirRender(); }
        });
      })();
    }
    function pararRespiro() { cancelAnimationFrame(loopRespiro); loopRespiro = 0; }

    // Primeira interação (toque, scroll) arranca a respiração
    window.addEventListener('pointerdown', iniciarRespiro, { once: true, passive: true });
    window.addEventListener('scroll', iniciarRespiro, { once: true, passive: true });
    setTimeout(iniciarRespiro, 8000); // fallback: arranca sozinha após 8s de inatividade
    // Mouse e atualizações de scroll disparam renders imediatos
    window.addEventListener('pointermove', pedirRender, { passive: true });
    window.addEventListener('fio:scroll', pedirRender);
    // Visibilidade da seção
    new IntersectionObserver(function (ents) {
      visivel = ents[0].isIntersecting;
      if (visivel) { pedirRender(); if (interagiu) iniciarRespiro(); } else pararRespiro();
    }).observe(alvo);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && visivel) { pedirRender(); if (interagiu) iniciarRespiro(); } else pararRespiro();
    });
    // Navalha saiu / voltou à tela (sinal do main.js)
    window.addEventListener('fio:fora', function (ev) {
      fora = !!ev.detail;
      if (fora) { desenhar(performance.now()); pararRespiro(); }
      else if (visivel) { pedirRender(); if (interagiu) iniciarRespiro(); }
    });
    pedirRender(); // quadro estático inicial
  }
})();
