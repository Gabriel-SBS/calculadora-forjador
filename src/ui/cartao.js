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
  var cartaoEstilo = 'forja';
  var cartaoEstiloManual = false;
  var cartaoAutorSalvo = '';
  try {
    var stC = localStorage.getItem(CARTAO_ESTILO_KEY);
    if (stC && CARTAO_ESTILOS_VALIDOS[stC]) {
      cartaoEstilo = stC;
      cartaoEstiloManual = true;
    }
    cartaoAutorSalvo = localStorage.getItem(CARTAO_AUTOR_KEY) || '';
  } catch (e) {}

  var cartaoDialogEl = document.getElementById('cartao-dialog');
  var cartaoOpenBtn = document.getElementById('cartao-item-btn');
  var cartaoCloseBtn = document.getElementById('cartao-close');
  var cartaoCanvasEl = document.getElementById('cartao-canvas');
  var cartaoNomeEl = document.getElementById('cartao-nome-input');
  var cartaoAutorEl = document.getElementById('cartao-autor-input');
  var cartaoNotaEl = document.getElementById('cartao-nota-input');
  var cartaoDlBtn = document.getElementById('cartao-dl-btn');
  var cartaoMdDiscordBtn = document.getElementById('cartao-md-discord-btn');
  var cartaoMdVttBtn = document.getElementById('cartao-md-vtt-btn');
  var cartaoBaseAtual = null;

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

      matsObjs.forEach(function (m) {
        if (m.vantagens) {
          m.vantagens.split(';').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (s) {
            if (vant.indexOf(s) === -1) vant.push(s);
          });
        }
        if (m.desvantagens && m.desvantagens.indexOf('sem desvantagem') === -1) {
          m.desvantagens.split(';').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (s) {
            if (desv.indexOf(s) === -1) desv.push(s);
          });
        }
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
  }

  if (cartaoOpenBtn && cartaoDialogEl) {
    cartaoOpenBtn.addEventListener('click', function () {
      var dados = coletarDadosCartao();
      if (!dados) {
        showToast('Monte um item ou receita antes de gerar o cartão.');
        return;
      }
      cartaoBaseAtual = dados;
      if (!cartaoEstiloManual && state && CARTAO_ESTILOS_VALIDOS[state.oficina]) {
        cartaoEstilo = state.oficina;
      }
      if (cartaoNomeEl) cartaoNomeEl.value = dados.nome;
      if (cartaoAutorEl) cartaoAutorEl.value = dados.autor;
      if (cartaoNotaEl) cartaoNotaEl.value = '';
      syncCartaoEstiloBtns();
      atualizarPreviewCartao();
      if (typeof cartaoDialogEl.showModal === 'function') cartaoDialogEl.showModal();
      else cartaoDialogEl.setAttribute('open', '');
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
