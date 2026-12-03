  // Cartão de Item Pronto (PNG 2x HD em <canvas> + Markdown para Discord e Obsidian/VTT)
  var CARTAO_TIER_COLORS = {
    D: { main: '#8c857d', soft: 'rgba(140,133,125,0.22)', text: '#d8d2ca' },
    C: { main: '#6495c4', soft: 'rgba(100,149,196,0.22)', text: '#c7e1fa' },
    B: { main: '#4fa876', soft: 'rgba(79,168,118,0.22)', text: '#c1f0d5' },
    A: { main: '#d49a3a', soft: 'rgba(212,154,58,0.22)', text: '#fce2b0' },
    S: { main: '#d9534f', soft: 'rgba(217,83,79,0.22)', text: '#ffc9c7' },
    Artefato: { main: '#a86be8', soft: 'rgba(168,107,232,0.25)', text: '#e5cffc' }
  };

  var CARTAO_ESTILOS_VALIDOS = { forja: 1, arcano: 1, bombas: 1, herbalismo: 1, pergaminho: 1, carta: 1 };
  var CARTAO_ESTILO_KEY = 'forjador-cartao-estilo-v1';
  var CARTAO_AUTOR_KEY = 'forjador-cartao-autor-v1';
  var CARTAO_EFEITOS_KEY = 'forjador-cartao-efeitos-v1';
  var cartaoEstilo = 'forja';
  var cartaoEstiloManual = false;
  var cartaoEfeitosOn = true;
  var cartaoAutorSalvo = '';
  try {
    var stC = localStorage.getItem(CARTAO_ESTILO_KEY);
    if (stC && CARTAO_ESTILOS_VALIDOS[stC]) {
      cartaoEstilo = stC;
      cartaoEstiloManual = true;
    }
    var efC = localStorage.getItem(CARTAO_EFEITOS_KEY);
    if (efC === '0') cartaoEfeitosOn = false;
    cartaoAutorSalvo = localStorage.getItem(CARTAO_AUTOR_KEY) || '';
  } catch (e) {}

  var cartaoDialogEl = document.getElementById('cartao-dialog');
  var cartaoOpenBtn = document.getElementById('cartao-item-btn');
  var cartaoCloseBtn = document.getElementById('cartao-close');
  var cartaoCanvasEl = document.getElementById('cartao-canvas');
  var cartaoNomeEl = document.getElementById('cartao-nome-input');
  var cartaoAutorEl = document.getElementById('cartao-autor-input');
  var cartaoNotaEl = document.getElementById('cartao-nota-input');
  var cartaoEfeitosBtn = document.getElementById('cartao-efeitos-btn');
  var cartaoDlBtn = document.getElementById('cartao-dl-btn');
  var cartaoMdDiscordBtn = document.getElementById('cartao-md-discord-btn');
  var cartaoMdVttBtn = document.getElementById('cartao-md-vtt-btn');
  var cartaoBaseAtual = null;
  var cartaoReturnFocusEl = null;

  function cartaoWrapText(ctx, text, maxWidth) {
    var words = String(text || '').split(/\s+/).filter(Boolean);
    var lines = [];
    var line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function cartaoRoundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function coletarDadosCartao() {
    var r = typeof resumoAtual === 'function' ? resumoAtual() : null;
    if (!r) return null;
    var tier = 'C';
    var sub = '';
    var modTxt = '—';
    var durTxt = '—';
    var pesoTxt = r.pesoKg != null ? fmtKg(r.pesoKg) : '—';
    var valorTxt = r.valor != null ? fmtMoeda(r.valor) : '—';
    var matsTxt = '';
    var vant = [];
    var desv = [];

    if (r.oficina === 'forja') {
      var eq = state.equipNome ? equipByNome(state.equipNome) : null;
      var matsObjs = (state.materials || []).map(function (m) { return m.materialId ? materialById(m.materialId) : null; }).filter(Boolean);
      var maxIdx = -1;
      (state.materials || []).forEach(function (m) {
        var idx = TIER_ORDER.indexOf(m.tier);
        if (idx > maxIdx) { maxIdx = idx; tier = m.tier; }
      });
      if (r.excalibur) tier = 'Artefato';
      var partesSub = [];
      if (eq && eq.grupo) partesSub.push(eq.grupo.replace(/s$/, ''));
      else partesSub.push(TIPO_NOME[state.tipoItem] || 'Equipamento');
      if (eq && eq.maestria) partesSub.push('Maestria: ' + eq.maestria);
      if (r.obra) partesSub.push('Obra-Prima');
      if (r.pressa) partesSub.push('Pressa');
      if (r.excalibur) partesSub.push('Excalibur');
      sub = partesSub.join(' · ');
      if (r.mod != null) modTxt = (r.mod >= 0 ? '+' : '−') + Math.abs(r.mod);
      if (r.dureza) durTxt = r.dureza;
      var matsStr = (r.mats || []).join(' + ');
      var modsStr = (r.mods || []).join(', ');
      matsTxt = [matsStr, modsStr].filter(Boolean).join(' · ');

      var itemCtx = typeof currentForjaCtx === 'function' ? currentForjaCtx() : null;
      matsObjs.forEach(function (m) {
        var pros = typeof filterMaterialClauses === 'function'
          ? filterMaterialClauses(m.vantagens, itemCtx)
          : (m.vantagens ? m.vantagens.split(';').map(function (s) { return s.trim(); }).filter(Boolean) : []);
        pros.forEach(function (s) {
          if (vant.indexOf(s) === -1) vant.push(s);
        });
        var cons = typeof filterMaterialClauses === 'function'
          ? filterMaterialClauses(m.desvantagens, itemCtx)
          : (m.desvantagens ? m.desvantagens.split(';').map(function (s) { return s.trim(); }).filter(Boolean) : []);
        cons.forEach(function (s) {
          if (s.indexOf('sem desvantagem') === -1 && desv.indexOf(s) === -1) desv.push(s);
        });
      });
    } else if (r.oficina === 'arcano') {
      tier = state.magicoRaridade === 'lendario' ? 'Artefato' : (state.magicoRaridade === 'muitoRaro' ? 'S' : (state.magicoRaridade === 'raro' ? 'A' : 'B'));
      sub = 'Arcano & Alquimia';
      if (r.detalhes) vant.push(r.detalhes);
    } else if (r.oficina === 'bombas') {
      tier = 'B';
      sub = 'Bombas e Munições' + (r.rende ? ' · ' + r.rende : '');
      if (r.detalhes) vant.push(r.detalhes);
      if (r.receita) matsTxt = r.receita;
    } else if (r.oficina === 'herbalismo') {
      tier = 'B';
      sub = 'Herbalismo' + (r.rende ? ' · rende ' + r.rende : '');
      if (r.detalhes) vant.push(r.detalhes);
      if (r.receita) matsTxt = r.receita;
    }

    var nomeAuto = r.nome + (r.oficina === 'forja' && r.mats && r.mats.length ? ' de ' + r.mats.map(function (x) { return x.replace(/\s*\([A-Z]\)$/, ''); }).join(' + ') : '');
    var autorPadrao = cartaoAutorSalvo || ('Forjador Nv. ' + (state.nivelForjador || 1));

    return {
      nome: nomeAuto,
      sub: sub,
      tier: tier,
      mod: modTxt,
      dur: durTxt,
      peso: pesoTxt,
      valor: valorTxt,
      autor: autorPadrao,
      mats: matsTxt,
      vant: vant.slice(0, 6),
      desv: desv.slice(0, 4)
    };
  }

  function itemCartaoComEdicao() {
    if (!cartaoBaseAtual) return null;
    var copy = Object.assign({}, cartaoBaseAtual);
    copy.nome = (cartaoNomeEl && cartaoNomeEl.value.trim()) || cartaoBaseAtual.nome;
    copy.autor = (cartaoAutorEl && cartaoAutorEl.value.trim()) || '';
    var notaExtra = cartaoNotaEl && cartaoNotaEl.value.trim();
    copy.desv = cartaoBaseAtual.desv.slice();
    if (notaExtra) copy.desv.push(notaExtra);
    return copy;
  }

  function cartaoSeededRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  var CARTAO_SMOKE_PUFF = null;
  function getCartaoSmokePuff() {
    if (CARTAO_SMOKE_PUFF) return CARTAO_SMOKE_PUFF;
    var s = document.createElement('canvas');
    s.width = s.height = 128;
    var g = s.getContext('2d');
    var lobes = [
      [64, 64, 44, 0.55],
      [44, 58, 34, 0.42],
      [84, 60, 34, 0.42],
      [58, 44, 30, 0.38],
      [70, 82, 32, 0.36]
    ];
    for (var i = 0; i < lobes.length; i++) {
      var lb = lobes[i];
      var grd = g.createRadialGradient(lb[0], lb[1], 0, lb[0], lb[1], lb[2]);
      grd.addColorStop(0, 'rgba(164,156,168,' + lb[3] + ')');
      grd.addColorStop(0.55, 'rgba(164,156,168,' + (lb[3] * 0.42) + ')');
      grd.addColorStop(1, 'rgba(164,156,168,0)');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(lb[0], lb[1], lb[2], 0, Math.PI * 2);
      g.fill();
    }
    CARTAO_SMOKE_PUFF = s;
    return s;
  }

  function cartaoDrawStar4(ctx, x, y, s, alpha, col) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ',' + alpha.toFixed(3) + ')';
    ctx.beginPath();
    var inner = s * 0.22;
    for (var i = 0; i < 8; i++) {
      var r = i % 2 === 0 ? s : inner;
      var a = (i * Math.PI) / 4;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function cartaoRampForja(k) {
    var r = [
      [0.00, 70, 14, 6],
      [0.20, 150, 30, 8],
      [0.42, 225, 70, 14],
      [0.62, 255, 128, 30],
      [0.80, 255, 186, 82],
      [0.92, 255, 226, 160],
      [1.00, 255, 248, 228]
    ];
    k = Math.max(0, Math.min(1, k));
    for (var i = 1; i < r.length; i++) {
      if (k <= r[i][0]) {
        var a = r[i - 1], b = r[i], f = (k - a[0]) / (b[0] - a[0]);
        return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f];
      }
    }
    return [255, 248, 228];
  }

  function desenharEfeitosModoCartao(ctx, W, H, estilo, tc) {
    var rng = cartaoSeededRng(estilo === 'forja' ? 7101 : estilo === 'arcano' ? 8209 : estilo === 'bombas' ? 9311 : estilo === 'herbalismo' ? 6421 : 5503);
    ctx.save();
    cartaoRoundRect(ctx, 2, 2, W - 4, H - 4, 15);
    ctx.clip();

    function rgbaC(c, a) {
      return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a.toFixed(3) + ')';
    }

    if (estilo === 'forja') {
      // Brilho de fornalha na base (igual .forge-glow)
      var gBase = ctx.createRadialGradient(W * 0.5, H + 40, 10, W * 0.5, H + 10, W * 0.92);
      gBase.addColorStop(0, 'rgba(232, 92, 28, 0.30)');
      gBase.addColorStop(0.5, 'rgba(182, 54, 16, 0.11)');
      gBase.addColorStop(1, 'transparent');
      ctx.fillStyle = gBase;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Bokeh desfocado em primeiro/segundo plano (com borda luminosa, igual BOKEH de particulas.js)
      for (var m = 0; m < 8; m++) {
        var mx = rng() * W;
        var my = H * (0.2 + rng() * 0.85);
        var mr = 14 + rng() * 24;
        var mc = cartaoRampForja(0.45 + rng() * 0.4);
        var ma = 0.08 + rng() * 0.11;
        var bgrd = ctx.createRadialGradient(mx, my, 0, mx, my, mr);
        bgrd.addColorStop(0, rgbaC(mc, ma * 0.55));
        bgrd.addColorStop(0.7, rgbaC(mc, ma * 0.45));
        bgrd.addColorStop(0.86, rgbaC(mc, ma * 0.52));
        bgrd.addColorStop(1, rgbaC(mc, 0));
        ctx.fillStyle = bgrd;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Brasas reais com rampa de temperatura, halo suave e núcleo alongado na direção da subida
      for (var i = 0; i < 40; i++) {
        var z = 0.35 + rng() * 0.65;
        var ex = rng() * W;
        var ey = H * (0.06 + rng() * 0.94);
        var temp = 0.42 + rng() * 0.58;
        var col = cartaoRampForja(temp);
        var er = (rng() < 0.15 ? 1.5 + rng() * 1.1 : 0.65 + rng() * 0.95) * (0.65 + z * 0.55);
        var haloR = er * (5.5 + temp * 6.5);
        var ea = (0.35 + z * 0.5) * (0.55 + temp * 0.45);

        var hgrd = ctx.createRadialGradient(ex, ey, 0, ex, ey, haloR);
        hgrd.addColorStop(0, rgbaC(col, ea * 0.72));
        hgrd.addColorStop(0.18, rgbaC(col, ea * 0.42));
        hgrd.addColorStop(0.45, rgbaC(col, ea * 0.12));
        hgrd.addColorStop(1, rgbaC(col, 0));
        ctx.fillStyle = hgrd;
        ctx.beginPath();
        ctx.arc(ex, ey, haloR, 0, Math.PI * 2);
        ctx.fill();

        // Núcleo quente esticado no sentido da brisa ascendente
        var angle = -Math.PI / 2 + (rng() - 0.5) * 0.55;
        var stretch = 1.6 + rng() * 2.2;
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(angle);
        ctx.scale(stretch, 0.85);
        ctx.fillStyle = rgbaC(cartaoRampForja(Math.min(1, temp + 0.18)), Math.min(0.95, ea * 1.05));
        ctx.beginPath();
        ctx.arc(0, 0, er, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } else if (estilo === 'arcano') {
      // Paleta oficial do Modo Arcano: violeta + dourado
      var cViolet = [184, 138, 245];
      var cGold = [242, 200, 108];

      // Névoa suave de éter nas bordas (violeta e dourado)
      var nuvens = [
        { x: W * 0.12, y: H * 0.86, r: 170, gold: false },
        { x: W * 0.88, y: H * 0.18, r: 160, gold: true },
        { x: W * 0.84, y: H * 0.82, r: 145, gold: false },
        { x: W * 0.16, y: H * 0.20, r: 130, gold: true }
      ];
      nuvens.forEach(function (n) {
        var ncol = n.gold ? cGold : cViolet;
        var ngrd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
        ngrd.addColorStop(0, rgbaC(ncol, 0.16));
        ngrd.addColorStop(1, rgbaC(ncol, 0));
        ctx.fillStyle = ngrd;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Micro-cristais lapidados com 4 facetas sombreadas + halo + brilho especular (exato de particulas.js)
      for (var c = 0; c < 11; c++) {
        var side = rng() < 0.72;
        var cx = side ? (rng() < 0.5 ? 16 + rng() * (W * 0.22) : W * 0.78 + rng() * (W * 0.20)) : (W * 0.22 + rng() * (W * 0.56));
        var cy = 28 + rng() * (H - 56);
        var sz = 5.5 + rng() * 6.5;
        var ratio = 0.46 + rng() * 0.16;
        var cw = sz * ratio, ch = sz;
        var rot = rng() * Math.PI * 2;
        var gold = rng() < 0.34;
        var ccol = gold ? cGold : cViolet;
        var glint = 0.62 + rng() * 0.38;

        var chalo = ctx.createRadialGradient(cx, cy, 0, cx, cy, sz * 2.4);
        chalo.addColorStop(0, rgbaC(ccol, 0.24 * glint));
        chalo.addColorStop(1, rgbaC(ccol, 0));
        ctx.fillStyle = chalo;
        ctx.beginPath();
        ctx.arc(cx, cy, sz * 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);

        ctx.fillStyle = rgbaC([255, 255, 255], 0.52 * glint);
        ctx.beginPath(); ctx.moveTo(0, -ch); ctx.lineTo(0, 0); ctx.lineTo(-cw, 0); ctx.closePath(); ctx.fill();

        ctx.fillStyle = rgbaC(ccol, 0.46 * glint);
        ctx.beginPath(); ctx.moveTo(0, -ch); ctx.lineTo(cw, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();

        ctx.fillStyle = rgbaC(ccol, 0.34 * glint);
        ctx.beginPath(); ctx.moveTo(-cw, 0); ctx.lineTo(0, 0); ctx.lineTo(0, ch); ctx.closePath(); ctx.fill();

        ctx.fillStyle = rgbaC([ccol[0] * 0.6, ccol[1] * 0.6, ccol[2] * 0.7], 0.42 * glint);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cw, 0); ctx.lineTo(0, ch); ctx.closePath(); ctx.fill();

        ctx.strokeStyle = rgbaC([255, 255, 255], 0.5 * glint);
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(0, -ch); ctx.lineTo(cw, 0); ctx.lineTo(0, ch); ctx.lineTo(-cw, 0); ctx.closePath();
        ctx.stroke();

        if (glint > 0.84) {
          cartaoDrawStar4(ctx, 0, -ch * 0.65, sz * 0.52, 0.85, [255, 255, 255]);
        }
        ctx.restore();
      }

      // Estrelas preenchidas de 4 pontas (violeta e dourado)
      for (var st = 0; st < 20; st++) {
        var sx = 18 + rng() * (W - 36);
        var sy = 22 + rng() * (H - 44);
        var ss = 3.5 + rng() * 6.5;
        var spulse = 0.35 + rng() * 0.65;
        cartaoDrawStar4(ctx, sx, sy, ss, spulse * 0.78, rng() < 0.42 ? cGold : cViolet);
      }
    } else if (estilo === 'bombas') {
      // Clarões âmbar e carmesim atrás da névoa (exato de particulas.js)
      var claroes = [
        { x: W * 0.86, y: H * 0.16, r: 125, amber: true },
        { x: W * 0.14, y: H * 0.84, r: 140, amber: false },
        { x: W * 0.88, y: H * 0.78, r: 95, amber: true }
      ];
      claroes.forEach(function (cw) {
        var grad = ctx.createRadialGradient(cw.x, cw.y, 0, cw.x, cw.y, cw.r);
        if (cw.amber) {
          grad.addColorStop(0, 'rgba(255,184,82,0.32)');
          grad.addColorStop(0.45, 'rgba(220,76,42,0.16)');
          grad.addColorStop(1, 'rgba(220,76,42,0)');
        } else {
          grad.addColorStop(0, 'rgba(236,72,56,0.30)');
          grad.addColorStop(0.5, 'rgba(156,32,36,0.14)');
          grad.addColorStop(1, 'rgba(156,32,36,0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cw.x, cw.y, cw.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Névoa orgânica de 5 lóbulos girando
      var smokeImg = getCartaoSmokePuff();
      for (var si = 0; si < 7; si++) {
        var smx = rng() * W;
        var smy = rng() * H;
        var smr = 46 + rng() * 68;
        ctx.save();
        ctx.translate(smx, smy);
        ctx.rotate(rng() * Math.PI * 2);
        ctx.globalAlpha = 0.09 + rng() * 0.08;
        ctx.drawImage(smokeImg, -smr * 1.25, -smr * 1.25, smr * 2.5, smr * 2.5);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // Ondas de choque dos clarões (anel largo suave)
      claroes.forEach(function (cw, idx) {
        var rgbSw = cw.amber ? '255,196,104' : '238,88,72';
        ctx.strokeStyle = 'rgba(' + rgbSw + ',0.30)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cw.x, cw.y, cw.r * (0.58 + idx * 0.08), 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(' + rgbSw + ',0.13)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(cw.x, cw.y, cw.r * (0.86 + idx * 0.06), 0, Math.PI * 2);
        ctx.stroke();
      });

      // Grãos de pólvora (escuros, metálicos e alguns acendendo com clarão + micro-onda + micro-faíscas)
      for (var gi = 0; gi < 32; gi++) {
        var gx = 16 + rng() * (W - 32);
        var gy = 20 + rng() * (H - 40);
        if (gi < 5) {
          var fr = 12 + rng() * 10;
          var fg = ctx.createRadialGradient(gx, gy, 0, gx, gy, fr);
          fg.addColorStop(0, 'rgba(255,240,186,0.92)');
          fg.addColorStop(0.38, 'rgba(232,88,46,0.58)');
          fg.addColorStop(1, 'rgba(232,88,46,0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(gx, gy, fr, 0, Math.PI * 2);
          ctx.fill();

          // Micro-onda de choque nítida do grão
          ctx.strokeStyle = 'rgba(255,196,104,0.45)';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(gx, gy, fr * 1.18, 0, Math.PI * 2);
          ctx.stroke();

          // Micro-faíscas radiais
          for (var ms = 0; ms < 4; ms++) {
            var ma = rng() * Math.PI * 2;
            var md = fr * (0.55 + rng() * 0.75);
            ctx.fillStyle = 'rgba(255,214,120,0.88)';
            ctx.beginPath();
            ctx.arc(gx + Math.cos(ma) * md, gy + Math.sin(ma) * md, 1.15, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          var gr = 1.1 + rng() * 1.7;
          ctx.fillStyle = rng() < 0.3 ? 'rgba(204,192,182,0.50)' : 'rgba(146,138,150,0.48)';
          ctx.beginPath();
          ctx.arc(gx, gy, gr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (estilo === 'herbalismo') {
      // Luz botânica suave nas bordas + folhas com paleta oficial de 5 tons, flip 3D e nervura central
      var gH1 = ctx.createRadialGradient(W * 0.14, H * 0.86, 8, W * 0.14, H * 0.86, 210);
      gH1.addColorStop(0, 'rgba(98, 178, 122, 0.20)');
      gH1.addColorStop(1, 'transparent');
      ctx.fillStyle = gH1;
      ctx.fillRect(0, 0, W, H);

      var gH2 = ctx.createRadialGradient(W * 0.88, H * 0.15, 8, W * 0.88, H * 0.15, 190);
      gH2.addColorStop(0, 'rgba(152, 206, 118, 0.14)');
      gH2.addColorStop(1, 'transparent');
      ctx.fillStyle = gH2;
      ctx.fillRect(0, 0, W, H);

      var leafCols = [
        [98, 178, 122],
        [126, 196, 134],
        [152, 206, 118],
        [76, 148, 102],
        [194, 182, 102]
      ];
      for (var lf = 0; lf < 18; lf++) {
        var lz = 0.45 + rng() * 0.65;
        var sideL = rng() < 0.68;
        var lx = sideL ? (rng() < 0.5 ? 14 + rng() * (W * 0.22) : W * 0.78 + rng() * (W * 0.20)) : (W * 0.20 + rng() * (W * 0.60));
        var ly = 22 + rng() * (H - 44);
        var ls = (7.5 + rng() * 9.5) * lz;
        var lcol = leafCols[Math.floor(rng() * leafCols.length)];
        var lalpha = 0.34 * (0.55 + lz * 0.45);
        var lflip = rng() * Math.PI * 2;

        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(rng() * Math.PI * 2);
        ctx.scale(1, 0.32 + 0.68 * Math.abs(Math.cos(lflip)));
        ctx.globalAlpha = lalpha;
        ctx.fillStyle = rgbaC(lcol, 1);
        ctx.beginPath();
        ctx.moveTo(0, -ls);
        ctx.quadraticCurveTo(ls * 0.72, -ls * 0.15, 0, ls);
        ctx.quadraticCurveTo(-ls * 0.72, -ls * 0.15, 0, -ls);
        ctx.fill();

        ctx.globalAlpha = lalpha * 0.6;
        ctx.strokeStyle = 'rgba(220,245,215,0.75)';
        ctx.lineWidth = Math.max(0.65, ls * 0.075);
        ctx.beginPath();
        ctx.moveTo(0, -ls * 0.75);
        ctx.lineTo(0, ls * 1.15);
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    } else if (estilo === 'carta') {
      // Estrelas de 4 pontas na cor do Tier para a Carta Mítica
      for (var km = 0; km < 18; km++) {
        var kmx = 18 + rng() * (W - 36);
        var kmy = 22 + rng() * (H - 44);
        var kms = 3 + rng() * 5;
        cartaoDrawStar4(ctx, kmx, kmy, kms, 0.28 + rng() * 0.4, [255, 255, 255]);
      }
    } else if (estilo === 'pergaminho') {
      var gP = ctx.createRadialGradient(W * 0.1, H * 0.9, 10, W * 0.1, H * 0.9, 220);
      gP.addColorStop(0, 'rgba(166, 124, 62, 0.14)');
      gP.addColorStop(1, 'transparent');
      ctx.fillStyle = gP;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }

  function desenharCartaoCanvas(item, estilo) {
    if (!cartaoCanvasEl || !item) return;
    var ctx = cartaoCanvasEl.getContext('2d');
    var scale = 2;
    var W = 520;
    var pad = 28;
    var innerW = W - pad * 2;
    var tc = CARTAO_TIER_COLORS[item.tier] || CARTAO_TIER_COLORS.B;

    var palettes = {
      forja: {
        bg1: '#1c1714', bg2: '#13100e', card: '#241e1a', border: '#46382d',
        text: '#f5efe6', dim: '#b0a396', plus: '#6ed497', minus: '#f0827a',
        pillBg: '#2c241e', headerGlow: 'rgba(212,116,56,0.24)', topBar: '#d47438', serif: 'Georgia, serif'
      },
      arcano: {
        bg1: '#17152b', bg2: '#0e0c1c', card: '#201d3a', border: '#473e78',
        text: '#f2efff', dim: '#aba3cf', plus: '#78e0b8', minus: '#f58c9c',
        pillBg: '#28244a', headerGlow: 'rgba(154,107,242,0.28)', topBar: '#9a6bf2', serif: 'Georgia, serif'
      },
      bombas: {
        bg1: '#1f1612', bg2: '#120d0a', card: '#291d17', border: '#5c3c28',
        text: '#faf0e6', dim: '#bfa694', plus: '#83d98c', minus: '#ff826c',
        pillBg: '#332219', headerGlow: 'rgba(232,126,36,0.28)', topBar: '#e87e24', serif: 'Georgia, serif'
      },
      herbalismo: {
        bg1: '#131f18', bg2: '#0b140f', card: '#1a2b21', border: '#335742',
        text: '#edf7f0', dim: '#9cb8a6', plus: '#7ce3a5', minus: '#f08c84',
        pillBg: '#203629', headerGlow: 'rgba(77,168,112,0.26)', topBar: '#4da870', serif: 'Georgia, serif'
      },
      pergaminho: {
        bg1: '#f5ecd9', bg2: '#e9dcc0', card: '#fbf5e8', border: '#bfa985',
        text: '#2a2016', dim: '#6d5c49', plus: '#1f6f43', minus: '#a12f2a',
        pillBg: '#efe3ca', headerGlow: 'rgba(138,98,45,0.12)', topBar: tc.main, serif: 'Georgia, serif'
      },
      carta: {
        bg1: '#141724', bg2: '#0d0f18', card: '#1b1f31', border: tc.main,
        text: '#f2f4fb', dim: '#9aa4bf', plus: '#6be5a2', minus: '#ff8a8a',
        pillBg: '#232942', headerGlow: tc.soft, topBar: tc.main, serif: 'Georgia, serif'
      }
    };
    var pal = palettes[estilo] || palettes.forja;

    ctx.font = 'bold 25px ' + pal.serif;
    var titleLines = cartaoWrapText(ctx, item.nome, innerW - 96);
    ctx.font = '600 13px system-ui, sans-serif';
    var matLines = item.mats ? cartaoWrapText(ctx, item.mats, innerW - 24) : [];
    ctx.font = '14px system-ui, sans-serif';
    var vantWrapped = (item.vant || []).map(function (v) { return cartaoWrapText(ctx, v, innerW - 42); });
    var desvWrapped = (item.desv || []).map(function (d) { return cartaoWrapText(ctx, d, innerW - 42); });

    var H = 36 + titleLines.length * 31 + (item.sub ? 24 : 0) + 14;
    H += 66;
    if (matLines.length) H += matLines.length * 19 + 32;
    if (vantWrapped.length) {
      H += 22;
      vantWrapped.forEach(function (ls) { H += ls.length * 20 + 6; });
      H += 8;
    }
    if (desvWrapped.length) {
      H += 22;
      desvWrapped.forEach(function (ls) { H += ls.length * 20 + 6; });
      H += 8;
    }
    H += 46;

    cartaoCanvasEl.width = W * scale;
    cartaoCanvasEl.height = H * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, pal.bg1);
    grad.addColorStop(1, pal.bg2);
    cartaoRoundRect(ctx, 0, 0, W, H, 16);
    ctx.fillStyle = grad;
    ctx.fill();

    var hGlow = ctx.createRadialGradient(W * 0.85, 20, 10, W * 0.85, 20, 280);
    hGlow.addColorStop(0, pal.headerGlow);
    hGlow.addColorStop(1, 'transparent');
    cartaoRoundRect(ctx, 0, 0, W, H, 16);
    ctx.fillStyle = hGlow;
    ctx.fill();

    if (cartaoEfeitosOn) {
      desenharEfeitosModoCartao(ctx, W, H, estilo, tc);
    }

    cartaoRoundRect(ctx, 1, 1, W - 2, H - 2, 16);
    ctx.strokeStyle = estilo === 'carta' ? tc.main : pal.border;
    ctx.lineWidth = estilo === 'carta' ? 2.5 : 1.5;
    ctx.stroke();

    cartaoRoundRect(ctx, 8, 8, W - 16, H - 16, 11);
    ctx.strokeStyle = estilo === 'pergaminho' ? 'rgba(150,120,76,0.45)' : 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 1;
    ctx.stroke();

    cartaoRoundRect(ctx, 20, 16, innerW + 16, 4, 2);
    ctx.fillStyle = pal.topBar || tc.main;
    ctx.fill();

    var y = 36;
    var tierTxt = item.tier === 'Artefato' ? 'ARTEFATO' : 'TIER ' + item.tier;
    ctx.font = 'bold 11.5px system-ui, sans-serif';
    var tw = ctx.measureText(tierTxt).width + 20;
    cartaoRoundRect(ctx, W - pad - tw, y, tw, 24, 12);
    ctx.fillStyle = tc.main;
    ctx.fill();
    ctx.fillStyle = '#14110f';
    ctx.textBaseline = 'middle';
    ctx.fillText(tierTxt, W - pad - tw + 10, y + 12.5);

    ctx.fillStyle = pal.text;
    ctx.font = 'bold 25px ' + pal.serif;
    ctx.textBaseline = 'top';
    titleLines.forEach(function (line) {
      ctx.fillText(line, pad, y);
      y += 31;
    });

    if (item.sub) {
      ctx.fillStyle = pal.dim;
      ctx.font = '13.5px system-ui, sans-serif';
      ctx.fillText(item.sub, pad, y + 2);
      y += 24;
    }
    y += 14;

    var kpis = [
      { k: 'BÔNUS', v: item.mod, hi: true },
      { k: 'DUREZA', v: item.dur },
      { k: 'PESO', v: item.peso },
      { k: 'VALOR', v: item.valor }
    ];
    var gap = 8;
    var kw = (innerW - gap * 3) / 4;
    kpis.forEach(function (kp, i) {
      var x = pad + i * (kw + gap);
      cartaoRoundRect(ctx, x, y, kw, 52, 9);
      ctx.fillStyle = kp.hi ? tc.soft : pal.pillBg;
      ctx.fill();
      ctx.strokeStyle = kp.hi ? tc.main : pal.border;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = pal.dim;
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.fillText(kp.k, x + 10, y + 9);

      ctx.fillStyle = kp.hi && estilo !== 'pergaminho' ? tc.text : pal.text;
      ctx.font = 'bold 14.5px system-ui, sans-serif';
      var valTxt = String(kp.v || '—');
      if (valTxt.length > 13) valTxt = valTxt.slice(0, 12) + '…';
      ctx.fillText(valTxt, x + 10, y + 26);
    });
    y += 66;

    if (matLines.length) {
      var mh = matLines.length * 19 + 18;
      cartaoRoundRect(ctx, pad, y, innerW, mh, 9);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = pal.dim;
      ctx.font = '600 13px system-ui, sans-serif';
      matLines.forEach(function (ln, idx) {
        ctx.fillText(ln, pad + 12, y + 10 + idx * 19);
      });
      y += mh + 14;
    }

    if (vantWrapped.length) {
      ctx.fillStyle = pal.plus;
      ctx.font = 'bold 11.5px system-ui, sans-serif';
      ctx.fillText('PROPRIEDADES & VANTAGENS', pad, y);
      y += 20;
      vantWrapped.forEach(function (ls) {
        ctx.fillStyle = pal.plus;
        ctx.font = 'bold 15px system-ui, sans-serif';
        ctx.fillText('+', pad + 2, y - 1);
        ctx.fillStyle = pal.text;
        ctx.font = '14px system-ui, sans-serif';
        ls.forEach(function (ln) {
          ctx.fillText(ln, pad + 18, y);
          y += 20;
        });
        y += 6;
      });
      y += 6;
    }

    if (desvWrapped.length) {
      ctx.fillStyle = pal.minus;
      ctx.font = 'bold 11.5px system-ui, sans-serif';
      ctx.fillText('DESVANTAGENS & NOTAS', pad, y);
      y += 20;
      desvWrapped.forEach(function (ls) {
        ctx.fillStyle = pal.minus;
        ctx.font = 'bold 15px system-ui, sans-serif';
        ctx.fillText('−', pad + 2, y - 1);
        ctx.fillStyle = pal.dim;
        ctx.font = '14px system-ui, sans-serif';
        ls.forEach(function (ln) {
          ctx.fillText(ln, pad + 18, y);
          y += 20;
        });
        y += 6;
      });
      y += 6;
    }

    ctx.strokeStyle = pal.border;
    ctx.beginPath();
    ctx.moveTo(pad, H - 36);
    ctx.lineTo(W - pad, H - 36);
    ctx.stroke();

    ctx.fillStyle = pal.dim;
    ctx.font = '11.5px system-ui, sans-serif';
    ctx.fillText(item.autor || 'Guia de Xyleff Sualky', pad, H - 24);
    var tagRight = 'Calculadora do Forjador';
    ctx.fillText(tagRight, W - pad - ctx.measureText(tagRight).width, H - 24);
  }

  function cartaoMarkdownDiscord(item) {
    var lines = [
      '**' + item.nome + '** — `' + (item.tier === 'Artefato' ? 'Artefato' : 'Tier ' + item.tier) + '`',
      item.sub ? '*' + item.sub + '*' : '',
      '> **Bônus:** ' + item.mod + ' · **Dureza:** ' + item.dur + ' · **Peso:** ' + item.peso + ' · **Valor:** ' + item.valor,
      item.mats ? '> **Materiais:** ' + item.mats : ''
    ].filter(Boolean);
    if (item.vant && item.vant.length) {
      lines.push('');
      item.vant.forEach(function (v) { lines.push('+ ' + v); });
    }
    if (item.desv && item.desv.length) {
      lines.push('');
      item.desv.forEach(function (d) { lines.push('- ' + d); });
    }
    if (item.autor) lines.push('', '*Forjado por ' + item.autor + '*');
    return lines.join('\n');
  }

  function cartaoMarkdownVtt(item) {
    var lines = [
      '> [!info] ' + item.nome + ' (' + (item.tier === 'Artefato' ? 'Artefato' : 'Tier ' + item.tier) + ')',
      item.sub ? '> *' + item.sub + '*' : '',
      '> | Bônus | Dureza | Peso | Valor |',
      '> | :---: | :---: | :---: | :---: |',
      '> | **' + item.mod + '** | ' + item.dur + ' | ' + item.peso + ' | ' + item.valor + ' |',
      item.mats ? '> **Materiais:** ' + item.mats : ''
    ].filter(Boolean);
    (item.vant || []).forEach(function (v) { lines.push('> - **(+)** ' + v); });
    (item.desv || []).forEach(function (d) { lines.push('> - **(−)** ' + d); });
    if (item.autor) lines.push('> — *' + item.autor + '*');
    return lines.join('\n');
  }

  function atualizarPreviewCartao() {
    var it = itemCartaoComEdicao();
    if (!it) return;
    desenharCartaoCanvas(it, cartaoEstilo);
  }

  function syncCartaoEstiloBtns() {
    Array.prototype.forEach.call(document.querySelectorAll('#cartao-estilo-seg [data-cestilo]'), function (b) {
      var on = b.getAttribute('data-cestilo') === cartaoEstilo;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (cartaoEfeitosBtn) {
      var nomesEf = {
        forja: 'Modo Forja (brasas)',
        arcano: 'Modo Arcano (éter)',
        bombas: 'Modo Pólvora (ondas)',
        herbalismo: 'Modo Jardim (folhas)',
        pergaminho: 'Textura de pergaminho',
        carta: 'Brilho mítico'
      };
      cartaoEfeitosBtn.classList.toggle('active', cartaoEfeitosOn);
      cartaoEfeitosBtn.setAttribute('aria-pressed', cartaoEfeitosOn ? 'true' : 'false');
      cartaoEfeitosBtn.textContent = (nomesEf[cartaoEstilo] || 'Efeitos do modo') + ': ' + (cartaoEfeitosOn ? 'Ligado' : 'Desligado');
    }
  }

  if (cartaoEfeitosBtn) {
    cartaoEfeitosBtn.addEventListener('click', function () {
      cartaoEfeitosOn = !cartaoEfeitosOn;
      try { localStorage.setItem(CARTAO_EFEITOS_KEY, cartaoEfeitosOn ? '1' : '0'); } catch (e) {}
      syncCartaoEstiloBtns();
      atualizarPreviewCartao();
    });
  }

  function abrirCartaoComDados(dados, oficinaRef, nomeOverride, triggerEl) {
    if (!dados || !cartaoDialogEl) {
      showToast('Monte um item ou receita antes de gerar o cartão.');
      return;
    }
    cartaoBaseAtual = dados;
    cartaoReturnFocusEl = triggerEl || cartaoOpenBtn;
    if (!cartaoEstiloManual && oficinaRef && CARTAO_ESTILOS_VALIDOS[oficinaRef]) {
      cartaoEstilo = oficinaRef;
    }
    if (cartaoNomeEl) cartaoNomeEl.value = nomeOverride || dados.nome;
    if (cartaoAutorEl) cartaoAutorEl.value = dados.autor;
    if (cartaoNotaEl) cartaoNotaEl.value = '';
    syncCartaoEstiloBtns();
    atualizarPreviewCartao();
    if (typeof cartaoDialogEl.showModal === 'function') cartaoDialogEl.showModal();
    else cartaoDialogEl.setAttribute('open', '');
  }

  function abrirCartaoDeSnapshot(snapObj, nomeOverride, triggerEl) {
    if (!snapObj || typeof snapObj !== 'object') {
      showToast('Este item não tem dados salvos para gerar o cartão.');
      return;
    }
    var origState = state;
    var origHoras = lastForjadorHoras;
    var dados = null;
    var ofiRef = 'forja';
    try {
      var keep = {
        nivelForjador: origState.nivelForjador,
        arquetipoForjador: origState.arquetipoForjador,
        modoProgressao: origState.modoProgressao,
        modIntForjador: origState.modIntForjador,
        arquetiposExtras: origState.arquetiposExtras,
        arquetipoDuplo: origState.arquetipoDuplo
      };
      state = typeof mergeEstado === 'function' ? mergeEstado(JSON.parse(JSON.stringify(snapObj))) : Object.assign(JSON.parse(JSON.stringify(DEFAULTS)), snapObj);
      Object.assign(state, keep);
      ofiRef = state.oficina || 'forja';
      if (ofiRef === 'forja' && typeof forjaProducao === 'function') {
        var tp = forjaProducao(state);
        lastForjadorHoras = tp && !tp.semTempo ? tp.horasEfetivas : null;
      }
      dados = coletarDadosCartao();
    } finally {
      state = origState;
      lastForjadorHoras = origHoras;
    }
    abrirCartaoComDados(dados, ofiRef, nomeOverride, triggerEl);
  }

  if (cartaoOpenBtn && cartaoDialogEl) {
    cartaoOpenBtn.addEventListener('click', function () {
      var dados = coletarDadosCartao();
      abrirCartaoComDados(dados, state ? state.oficina : 'forja', '', cartaoOpenBtn);
    });
  }

  if (cartaoCloseBtn && cartaoDialogEl) {
    cartaoCloseBtn.addEventListener('click', function () {
      if (typeof cartaoDialogEl.close === 'function') cartaoDialogEl.close();
      else cartaoDialogEl.removeAttribute('open');
    });
    cartaoDialogEl.addEventListener('click', function (ev) {
      if (ev.target === cartaoDialogEl && typeof cartaoDialogEl.close === 'function') cartaoDialogEl.close();
    });
    cartaoDialogEl.addEventListener('close', function () {
      var alvo = cartaoReturnFocusEl || cartaoOpenBtn;
      if (alvo && alvo.offsetParent !== null && typeof alvo.focus === 'function') alvo.focus();
      cartaoReturnFocusEl = null;
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('#cartao-estilo-seg [data-cestilo]'), function (btn) {
    btn.addEventListener('click', function () {
      cartaoEstilo = btn.getAttribute('data-cestilo') || 'forja';
      cartaoEstiloManual = true;
      try { localStorage.setItem(CARTAO_ESTILO_KEY, cartaoEstilo); } catch (e) {}
      syncCartaoEstiloBtns();
      atualizarPreviewCartao();
    });
  });

  [cartaoNomeEl, cartaoNotaEl].forEach(function (el) {
    if (el) el.addEventListener('input', atualizarPreviewCartao);
  });
  if (cartaoAutorEl) {
    cartaoAutorEl.addEventListener('input', function () {
      cartaoAutorSalvo = cartaoAutorEl.value.trim();
      try { localStorage.setItem(CARTAO_AUTOR_KEY, cartaoAutorSalvo); } catch (e) {}
      atualizarPreviewCartao();
    });
  }

  if (cartaoDlBtn) {
    cartaoDlBtn.addEventListener('click', function () {
      var it = itemCartaoComEdicao();
      if (!it || !cartaoCanvasEl) return;
      atualizarPreviewCartao();
      var slug = normalizeSearch(it.nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item-forjado';
      var a = document.createElement('a');
      a.download = slug + '-' + cartaoEstilo + '.png';
      a.href = cartaoCanvasEl.toDataURL('image/png');
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('Cartão PNG baixado: ' + a.download);
    });
  }

  if (cartaoMdDiscordBtn) {
    cartaoMdDiscordBtn.addEventListener('click', function () {
      var it = itemCartaoComEdicao();
      if (!it) return;
      copiarTexto(cartaoMarkdownDiscord(it)).then(function () {
        morphBtn(cartaoMdDiscordBtn, ICON_CHECK + ' Copiado');
        showToast('Cartão copiado em Markdown para Discord.');
      });
    });
  }

  if (cartaoMdVttBtn) {
    cartaoMdVttBtn.addEventListener('click', function () {
      var it = itemCartaoComEdicao();
      if (!it) return;
      copiarTexto(cartaoMarkdownVtt(it)).then(function () {
        morphBtn(cartaoMdVttBtn, ICON_CHECK + ' Copiado');
        showToast('Cartão copiado em Markdown para Obsidian / VTT.');
      });
    });
  }
