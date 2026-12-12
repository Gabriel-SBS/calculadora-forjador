  var herbalComboWrap = document.getElementById('herbal-combo-wrap');
  var herbalEquipInfo = document.getElementById('herbal-equip-info');
  var herbalInfoBtn = document.getElementById('herbal-info-btn');
  var herbalTipoInfo = document.getElementById('herbal-tipo-info');
  var herbalQtdInput = document.getElementById('herbal-qtd');
  var herbalInfoCard = document.getElementById('herbal-info-card');
  var herbalDetalhesSection = document.getElementById('herbal-detalhes-section');
  var herbalOrigemSeg = document.getElementById('herbal-origem-seg');
  var herbalOrigemBtns = Array.prototype.slice.call(herbalOrigemSeg.querySelectorAll('.seg-btn'));
  var herbalArtesaoSwitch = document.getElementById('herbal-artesao-switch');
  var herbalArtesaoSub = document.getElementById('herbal-artesao-sub');
  var herbalAjudanteSetting = document.getElementById('herbal-ajudante-setting');
  var herbalAjudanteSwitch = document.getElementById('herbal-ajudante-switch');
  var herbalModoSeg = document.getElementById('herbal-modo-seg');
  var herbalModoBtns = Array.prototype.slice.call(herbalModoSeg.querySelectorAll('.seg-btn'));
  var herbalLucroWrap = document.getElementById('herbal-lucro-wrap');
  var herbalLucroInput = document.getElementById('herbal-lucro');
  var herbalQtdPresetBtns = Array.prototype.slice.call(document.querySelectorAll('#herbal-qtd-presets .btn-chip'));
  var herbalLucroPresetBtns = Array.prototype.slice.call(document.querySelectorAll('#herbal-lucro-presets .btn-chip'));
  var ramosGridEl = document.getElementById('ramos-grid');
  var herbalEstoqueBar = document.getElementById('herbal-estoque-bar');
  var herbalEstoqueMsg = document.getElementById('herbal-estoque-msg');
  var herbalDescontarBtn = document.getElementById('herbal-descontar-btn');
  var herbalEstoqueBadge = document.getElementById('herbal-estoque-badge');
  var herbalEstoqueGrid = document.getElementById('herbal-estoque-grid');
  var herbalEstoqueClearBtn = document.getElementById('herbal-estoque-clear');
  var herbalComprasMsg = document.getElementById('herbal-compras-msg');
  var herbalComprasPills = document.getElementById('herbal-compras-pills');
  var herbalCopiarComprasBtn = document.getElementById('herbal-copiar-compras-btn');
  var herbalComprarCarteiraBtn = document.getElementById('herbal-comprar-carteira-btn');
  var herbalComboEl = null;
  var ultimaListaComprasHerbal = null;
  var herbalEstoqueFiltro = 'todos';

  var RAMOS_ESTOQUE_KEY = 'forjador-ramos-estoque-v1';
  var estoqueRamos = estoqueRamosVazio();
  try {
    var rawEst = localStorage.getItem(RAMOS_ESTOQUE_KEY);
    if (rawEst) estoqueRamos = Object.assign(estoqueRamosVazio(), JSON.parse(rawEst));
  } catch (e) {}

  function saveEstoqueRamos() {
    safeStorageSet(RAMOS_ESTOQUE_KEY, JSON.stringify(estoqueRamos));
  }

  function renderListaComprasHerbal() {
    if (!herbalComprasMsg || !herbalComprasPills) return;
    herbalComprasPills.innerHTML = '';
    var lc = calcListaComprasHerbal(typeof lista !== 'undefined' ? lista : [], estoqueRamos, state ? state.herbalArtesao !== false : true);
    ultimaListaComprasHerbal = lc;
    var temFalta = !!(lc && lc.faltando && lc.faltando.length);
    if (herbalCopiarComprasBtn) herbalCopiarComprasBtn.hidden = !temFalta;
    if (herbalComprarCarteiraBtn) {
      herbalComprarCarteiraBtn.hidden = !temFalta;
      if (temFalta) herbalComprarCarteiraBtn.textContent = 'Comprar pela Carteira (−' + fmtMoeda(lc.custoFaltando) + ')';
    }
    if (!lc.qtdItens || !lc.ramosTotais.length) {
      herbalComprasMsg.textContent = 'Adicione receitas herbáceas à Lista da sessão para calcular quantos ramos faltam comprar.';
      return;
    }
    if (!lc.faltando.length) {
      herbalComprasMsg.textContent = 'Seu estoque já cobre todos os ramos das ' + lc.qtdItens + (lc.qtdItens === 1 ? ' receita pendente' : ' receitas pendentes') + ' na Lista da sessão.';
    } else {
      herbalComprasMsg.textContent = 'Faltam comprar para ' + lc.qtdItens + (lc.qtdItens === 1 ? ' receita pendente' : ' receitas pendentes') + ' (' + fmtMoeda(lc.custoFaltando) + (state && state.herbalArtesao !== false ? ' com Artesão −20%' : '') + '):';
      lc.faltando.forEach(function (f) {
        herbalComprasPills.appendChild(makeRamoPill(f.id, f.falta));
      });
    }
  }

  function renderEstoqueRamos() {
    if (!herbalEstoqueGrid) return;
    var total = 0;
    var faltamMap = {};
    if (herbalEstoqueFiltro === 'faltam') {
      var lcCur = calcListaComprasHerbal(typeof lista !== 'undefined' ? lista : [], estoqueRamos, state ? state.herbalArtesao !== false : true);
      (lcCur && lcCur.faltando || []).forEach(function (f) { faltamMap[f.id] = f.falta; });
    }
    herbalEstoqueGrid.innerHTML = '';
    var exibidos = 0;
    RAMOS_DB.forEach(function (r) {
      var val = Math.max(0, Math.floor(num(estoqueRamos[r.id], 0)));
      estoqueRamos[r.id] = val;
      total += val;
      if (herbalEstoqueFiltro === 'mochila' && val <= 0) return;
      if (herbalEstoqueFiltro === 'faltam' && !faltamMap[r.id]) return;
      exibidos++;
      var card = document.createElement('div');
      card.className = 'forj-ramo-stock';
      var nm = document.createElement('span');
      nm.className = 'forj-ramo-stock-name';
      var dot = document.createElement('span');
      dot.className = 'ramo-dot ramo-' + r.id;
      nm.appendChild(dot);
      nm.appendChild(document.createTextNode(r.nome));
      var ctrl = document.createElement('span');
      ctrl.className = 'forj-ramo-stock-ctrl';
      var bDec = document.createElement('button');
      bDec.type = 'button';
      bDec.className = 'li-qty-btn';
      bDec.textContent = '−';
      bDec.disabled = val <= 0;
      bDec.setAttribute('aria-label', 'Remover 1 ramo ' + r.nome);
      bDec.addEventListener('click', function () {
        if (estoqueRamos[r.id] <= 0) return;
        estoqueRamos[r.id]--;
        saveEstoqueRamos();
        renderEstoqueRamos();
        if (state && state.oficina === 'herbalismo') updateHerbalismo();
      });
      var vEl = document.createElement('span');
      vEl.className = 'forj-ramo-stock-val';
      vEl.textContent = String(val);
      var bInc = document.createElement('button');
      bInc.type = 'button';
      bInc.className = 'li-qty-btn';
      bInc.textContent = '+';
      bInc.setAttribute('aria-label', 'Adicionar 1 ramo ' + r.nome);
      bInc.addEventListener('click', function () {
        estoqueRamos[r.id] = Math.min(999, (estoqueRamos[r.id] || 0) + 1);
        saveEstoqueRamos();
        renderEstoqueRamos();
        if (state && state.oficina === 'herbalismo') updateHerbalismo();
      });
      var bFor = document.createElement('button');
      bFor.type = 'button';
      bFor.className = 'li-qty-btn li-qty-btn-wide';
      bFor.textContent = '+2';
      bFor.title = 'Forragear (+2 ramos por teste CD 14)';
      bFor.setAttribute('aria-label', 'Forragear +2 ramos ' + r.nome);
      bFor.addEventListener('click', function () {
        estoqueRamos[r.id] = Math.min(999, (estoqueRamos[r.id] || 0) + 2);
        saveEstoqueRamos();
        renderEstoqueRamos();
        if (state && state.oficina === 'herbalismo') updateHerbalismo();
      });
      ctrl.appendChild(bDec);
      ctrl.appendChild(vEl);
      ctrl.appendChild(bInc);
      ctrl.appendChild(bFor);
      card.appendChild(nm);
      card.appendChild(ctrl);
      herbalEstoqueGrid.appendChild(card);
    });
    if (!exibidos) {
      var pV = document.createElement('p');
      pV.className = 'mao-obra-note';
      pV.style.gridColumn = '1 / -1';
      pV.textContent = herbalEstoqueFiltro === 'mochila'
        ? 'Nenhum ramo na mochila ainda.'
        : 'Nenhum ramo faltando para a Lista da sessão.';
      herbalEstoqueGrid.appendChild(pV);
    }
    if (herbalEstoqueBadge) herbalEstoqueBadge.textContent = total + (total === 1 ? ' ramo' : ' ramos');
    renderListaComprasHerbal();
  }

  Array.prototype.forEach.call(document.querySelectorAll('#herbal-estoque-chips [data-herbf]'), function (btn) {
    btn.addEventListener('click', function () {
      herbalEstoqueFiltro = btn.getAttribute('data-herbf') || 'todos';
      Array.prototype.forEach.call(document.querySelectorAll('#herbal-estoque-chips [data-herbf]'), function (b) {
        var on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderEstoqueRamos();
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('#herbal-quick-recipes [data-hquick]'), function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-hquick') || '';
      if (!id || !herbalById(id)) return;
      state.herbalId = id;
      saveState();
      if (herbalComboEl) herbalComboEl._sync();
      update();
    });
  });

  if (herbalEstoqueClearBtn) {
    herbalEstoqueClearBtn.addEventListener('click', function () {
      var prev = Object.assign({}, estoqueRamos);
      estoqueRamos = estoqueRamosVazio();
      saveEstoqueRamos();
      renderEstoqueRamos();
      if (state && state.oficina === 'herbalismo') updateHerbalismo();
      showToast('Estoque de ramos zerado.', 'Desfazer', function () {
        estoqueRamos = prev;
        saveEstoqueRamos();
        renderEstoqueRamos();
        if (state && state.oficina === 'herbalismo') updateHerbalismo();
      });
    });
  }

  if (herbalDescontarBtn) {
    herbalDescontarBtn.addEventListener('click', function () {
      var ch = calcHerbal();
      if (!ch || !ch.ramosNecessarios.length) return;
      var prev = Object.assign({}, estoqueRamos);
      var res = descontarRamosEstoque(estoqueRamos, ch.ramosNecessarios);
      if (!res.ok) {
        var faltas = res.faltando.map(function (f) {
          var r = RAMOS_MAP[f.id];
          return f.falta + '× ' + (r ? r.nome : f.id);
        }).join(', ');
        showToast('Faltam ramos no estoque: ' + faltas + '.');
        return;
      }
      estoqueRamos = res.novoEstoque;
      saveEstoqueRamos();
      renderEstoqueRamos();
      updateHerbalismo();
      showToast('Ramos descontados do estoque.', 'Desfazer', function () {
        estoqueRamos = prev;
        saveEstoqueRamos();
        renderEstoqueRamos();
        updateHerbalismo();
      });
    });
  }

  herbalTipoInfo.innerHTML =
    '<p class="ti-head">Sistema de Herbalismo · p. 148–150</p>' +
    '<ul>' +
    '<li><strong>Preparo:</strong> criar qualquer item herbáceo exige 1 hora e um Kit de Herbalismo (ou Kit de Venenos para venenos).</li>' +
    '<li><strong>Forragear ramos:</strong> 1 hora em ambiente não-urbano + teste de Natureza ou Sobrevivência CD 14 → role 1d20 na tabela e ganhe 2 ramos.</li>' +
    '<li><strong>Receitas memorizadas (p. 148–149):</strong> sem proficiência: máx. 2 · Natureza: 2 iniciais (máx. 4) · Kit de Herbalismo: 3 iniciais (máx. 6) · Curandeiro nv. 1+: sabe todas e ensina em 1 minuto (normalmente 1h).</li>' +
    '<li><strong>Ação bônus:</strong> a regra recomenda tomar poções e aplicar venenos com ação bônus (D&amp;D 2024).</li>' +
    '</ul>';
  herbalInfoBtn.addEventListener('click', function () {
    var open = herbalTipoInfo.hidden;
    herbalTipoInfo.hidden = !open;
    herbalInfoBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  if (herbalCopiarComprasBtn) {
    herbalCopiarComprasBtn.addEventListener('click', function () {
      var lc = ultimaListaComprasHerbal;
      if (!lc || !lc.faltando || !lc.faltando.length) return;
      var linhas = ['**Lista de Compras (Herbalismo)** — ' + fmtMoeda(lc.custoFaltando) + (state && state.herbalArtesao !== false ? ' (Artesão −20%)' : '')];
      lc.faltando.forEach(function (f) {
        var r = RAMOS_MAP[f.id];
        var nomeR = r ? r.nome : f.id;
        var precoR = r ? fmtMoeda(r.preco * f.falta * (state && state.herbalArtesao !== false ? 0.8 : 1)) : '';
        linhas.push('• ' + f.falta + '× Ramo ' + nomeR + (precoR ? ' (' + precoR + ')' : ''));
      });
      copiarTexto(linhas.join('\n')).then(function () {
        morphBtn(herbalCopiarComprasBtn, ICON_CHECK + ' Copiada');
        showToast('Lista de compras copiada.');
      }, function () {
        showToast('Não consegui copiar automaticamente neste navegador.');
      });
    });
  }

  if (herbalComprarCarteiraBtn) {
    herbalComprarCarteiraBtn.addEventListener('click', function () {
      var lc = ultimaListaComprasHerbal;
      if (!lc || !lc.faltando || !lc.faltando.length) return;
      if (typeof aplicarMovimentoCarteira !== 'function') return;
      var prevEst = Object.assign({}, estoqueRamos);
      var custoPc = Math.round(lc.custoFaltando * 100);
      var qtdTotal = lc.faltando.reduce(function (s, f) { return s + f.falta; }, 0);
      var ok = aplicarMovimentoCarteira(-custoPc, 'Compra de ' + qtdTotal + ' ramo(s)', function () {
        estoqueRamos = prevEst;
        saveEstoqueRamos();
        renderEstoqueRamos();
        if (state && state.oficina === 'herbalismo') updateHerbalismo();
      });
      if (!ok) return;
      lc.faltando.forEach(function (f) {
        estoqueRamos[f.id] = Math.min(999, (estoqueRamos[f.id] || 0) + f.falta);
      });
      saveEstoqueRamos();
      renderEstoqueRamos();
      if (state && state.oficina === 'herbalismo') updateHerbalismo();
    });
  }

  function renderRamosTable(usedMap) {
    ramosGridEl.innerHTML = '';
    var used = usedMap || {};
    RAMOS_DB.forEach(function (r) {
      var qtdUsada = used[r.id] || 0;
      var row = document.createElement('div');
      row.className = 'ramo-row' + (qtdUsada > 0 ? ' is-used' : '');
      var top = document.createElement('div');
      top.className = 'ramo-row-top';
      var nm = document.createElement('span');
      nm.className = 'ramo-row-name';
      var dot = document.createElement('span');
      dot.className = 'ramo-dot ramo-' + r.id;
      nm.appendChild(dot);
      nm.appendChild(document.createTextNode('Ramo ' + r.nome));
      if (qtdUsada > 0) {
        var badge = document.createElement('span');
        badge.className = 'ramo-used-badge';
        badge.textContent = 'Na receita (' + qtdUsada + '×)';
        nm.appendChild(badge);
      }
      var meta = document.createElement('span');
      meta.className = 'ramo-row-meta';
      meta.textContent = 'd20: ' + (r.min === r.max ? r.min : r.min + '–' + r.max) + ' · ' + fmtMoeda(r.preco) + ' (venda ' + fmtMoeda(r.preco / 2) + ')';
      top.appendChild(nm);
      top.appendChild(meta);
      var desc = document.createElement('p');
      desc.className = 'ramo-row-desc';
      desc.textContent = r.desc;
      row.appendChild(top);
      row.appendChild(desc);
      ramosGridEl.appendChild(row);
    });
  }
  renderRamosTable();

  montarRamosMesa(document.getElementById('herbal-ramos-mesa'), function (lista, texto) {
    var prev = Object.assign({}, estoqueRamos);
    lista.forEach(function (x) { estoqueRamos[x.id] = Math.min(999, (estoqueRamos[x.id] || 0) + x.qtd); });
    saveEstoqueRamos();
    renderEstoqueRamos();
    if (state && state.oficina === 'herbalismo') updateHerbalismo();
    showToast(texto + '.', 'Desfazer', function () {
      estoqueRamos = prev;
      saveEstoqueRamos();
      renderEstoqueRamos();
      if (state && state.oficina === 'herbalismo') updateHerbalismo();
    });
  });

  function calcHerbal() { return herbalCalc(state); }

  var ICON_STAR = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
  var lastHerbalVantKey = '';

  function syncHerbalPresets() {
    var hq = String(state.herbalQtd || 1);
    herbalQtdPresetBtns.forEach(function (b) {
      var on = b.dataset.qtd === hq;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var hl = String(state.herbalLucro == null ? 50 : state.herbalLucro).trim();
    herbalLucroPresetBtns.forEach(function (b) {
      var on = b.dataset.lucro === hl;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderHerbalInfo(ch) {
    herbalDetalhesSection.hidden = false;
    var kitCurto = ch.h.categoria === 'Venenos' ? 'Kit de Venenos' : 'Kit de Herbalismo';
    var hChips = [
      { txt: 'Loja ' + fmtMoeda(ch.h.preco), main: true },
      { txt: 'Rende ' + ch.h.rende },
      { txt: '1h · ' + kitCurto }
    ];
    if (state.herbalOrigem === 'comprar-ramos' && ch.custoRamosCheio > ch.precoLojaTotal) {
      hChips.push({ txt: 'Mais barato comprar pronto (' + fmtMoeda(ch.precoLojaTotal) + ')', warn: true });
    }
    renderEquipChips(herbalEquipInfo, hChips);

    var enter = ch.h.id !== lastHerbalVantKey;
    lastHerbalVantKey = ch.h.id;

    // Mostra os detalhes da receita abaixo do formulário
    herbalInfoCard.innerHTML = '';

    var item = document.createElement('div');
    item.className = 'v-item' + (enter ? ' is-entering' : '');
    var head = document.createElement('div');
    head.className = 'v-head';
    var nm = document.createElement('span');
    nm.className = 'v-name';
    nm.textContent = ch.h.nome;
    var tg = document.createElement('span');
    tg.className = 'v-tag';
    tg.textContent = 'Loja ' + fmtMoeda(ch.h.preco) + ' · Rende ' + ch.h.rende;
    head.appendChild(nm);
    head.appendChild(tg);
    item.appendChild(head);

    var ingLbl = document.createElement('p');
    ingLbl.className = 'v-pills-label';
    ingLbl.textContent = 'Ramos necessários' + (ch.qtd > 1 ? ' (' + ch.qtd + ' lotes)' : '');
    item.appendChild(ingLbl);

    var ing = document.createElement('div');
    ing.className = 'recipe-ing v-pills-row-y';
    ch.h.ramos.forEach(function (rm) {
      var lbl = rm.label ? (ch.qtd > 1 ? ch.qtd + '× (' + rm.label + ')' : rm.label) : '';
      ing.appendChild(makeRamoPill(rm.id, rm.qtd * ch.qtd, lbl));
    });
    if (ch.h.extraText) {
      var ex = document.createElement('span');
      ex.className = 'ramo-pill';
      ex.textContent = (ch.qtd > 1 && ch.h.extraCusto > 0) ? (ch.qtd + '× ' + ch.h.extraText) : ch.h.extraText;
      ing.appendChild(ex);
    }
    item.appendChild(ing);

    var eff = document.createElement('div');
    eff.className = 'v-row v-pro';
    eff.innerHTML = '<span class="v-icon">' + ICON_PLUS + '</span><span class="v-text"></span>';
    eff.querySelector('.v-text').textContent = ch.h.efeito;
    item.appendChild(eff);

    if (ch.h.destaque === 'Forjador') {
      var fRow = document.createElement('div');
      fRow.className = 'v-row v-pro';
      fRow.innerHTML = '<span class="v-icon">' + ICON_STAR + '</span><span class="v-text"></span>';
      fRow.querySelector('.v-text').textContent = 'Essencial para o Forjador (p. 150): protege armas e armaduras contra ferrugem, umidade e a primeira tentativa de quebra durante 1 semana inteira.';
      item.appendChild(fRow);
    }
    herbalInfoCard.appendChild(item);
  }

  function updateHerbalismo() {
    herbalLucroWrap.hidden = state.herbalModo !== 'vendido';
    if (herbalAjudanteSetting) herbalAjudanteSetting.hidden = state.herbalOrigem === 'comprar-pronto';
    if (herbalArtesaoSub) {
      herbalArtesaoSub.textContent = (state.herbalOrigem === 'forragear' || state.herbalOrigem === 'estoque')
        ? 'Vale só na venda ou se a receita tiver item base extra'
        : 'Desconto na compra de ramos ou itens herbáceos não-mágicos';
    }
    syncHerbalPresets();
    var ch = calcHerbal();
    if (herbalEstoqueBar) {
      var showEstBar = state.herbalOrigem === 'estoque' && ch && ch.ramosNecessarios.length > 0;
      herbalEstoqueBar.hidden = !showEstBar;
      if (showEstBar) {
        var chkEst = descontarRamosEstoque(estoqueRamos, ch.ramosNecessarios);
        herbalEstoqueBar.classList.toggle('is-warn', !chkEst.ok);
        if (chkEst.ok) {
          herbalEstoqueMsg.textContent = 'Todos os ramos necessários estão disponíveis no estoque.';
        } else {
          var flt = chkEst.faltando.map(function (f) {
            var r = RAMOS_MAP[f.id];
            return f.falta + '× ' + (r ? r.nome : f.id);
          }).join(', ');
          herbalEstoqueMsg.textContent = 'Faltam no estoque: ' + flt + '.';
        }
      }
    }
    renderListaComprasHerbal();
    var usedRamosMap = {};
    if (ch && ch.ramosNecessarios) {
      ch.ramosNecessarios.forEach(function (rn) {
        usedRamosMap[rn.id] = (usedRamosMap[rn.id] || 0) + rn.qtd;
      });
    }
    renderRamosTable(usedRamosMap);
    var labelTxt = state.herbalModo === 'vendido'
      ? 'Preço de venda'
      : state.herbalOrigem === 'forragear'
        ? 'Custo (ramos forrageados)'
        : state.herbalOrigem === 'estoque'
          ? 'Custo (ramos do estoque)'
          : state.herbalOrigem === 'comprar-pronto'
            ? 'Custo para comprar pronto'
            : 'Custo comprando os ramos';
    if (!ch) {
      herbalEquipInfo.hidden = true;
      herbalDetalhesSection.hidden = true;
      resultCard.classList.add('is-empty');
      resultEmptyEl.textContent = 'Escolha uma receita herbácea do Guia para calcular o custo.';
      resultEmptyEl.hidden = false;
      document.getElementById('cost-bar').classList.add('is-empty');
      compareSection.hidden = true;
      animateResult(0);
      resultLabel.textContent = labelTxt;
      cbLabel.textContent = labelTxt;
      if (kpiTimeLabelEl) kpiTimeLabelEl.textContent = state.herbalOrigem === 'comprar-pronto' ? 'Aquisição' : 'Tempo de preparo';
      resultTimeEl.textContent = '—';
      resultTimeSubEl.textContent = '';
      cbTime.textContent = '';
      formulaNote.textContent = 'Herbalismo (p. 148–150) · 1h por item · venda de ramos para herbolários por metade do preço';
      return;
    }
    renderHerbalInfo(ch);

    resultCard.classList.remove('is-empty');
    resultEmptyEl.hidden = true;
    document.getElementById('cost-bar').classList.remove('is-empty');
    compareSection.hidden = false;

    animateResult(ch.final);
    resultLabel.textContent = labelTxt;
    cbLabel.textContent = labelTxt;

    var kitNome = ch.h.categoria === 'Venenos' ? 'Kit de Venenos' : 'Kit de Herbalismo';
    if (kpiTimeLabelEl) kpiTimeLabelEl.textContent = state.herbalOrigem === 'comprar-pronto' ? 'Aquisição' : 'Tempo de preparo';
    resultTimeEl.textContent = state.herbalOrigem === 'comprar-pronto' ? 'Imediato' : (fmt(ch.horas) + 'h');
    resultTimeSubEl.textContent = state.herbalOrigem === 'comprar-pronto'
      ? '· compra em herbolário'
      : '· ' + kitNome + (state.herbalAjudante ? ' (ajudante)' : '');
    cbTime.textContent = resultTimeEl.textContent + ' ' + resultTimeSubEl.textContent;

    resultPropsEl.innerHTML = '';
    resultPropsEl.hidden = false;
    resultPropsEl.appendChild(propChip('Rende', ch.qtd > 1 ? ch.qtd + '× (' + ch.h.rende + ')' : ch.h.rende));
    resultPropsEl.appendChild(propChip('Valor de loja', fmtMoeda(ch.precoLojaTotal)));
    if (ch.h.destaque) {
      var dChip = propChip('Destaque', ch.h.destaque);
      dChip.classList.add('chip-obra');
      resultPropsEl.appendChild(dChip);
    }
    if (state.herbalModo === 'vendido' && ch.lucroValor > 0) {
      var hlChip = propChip('Lucro líquido', '+' + fmtMoeda(ch.lucroValor));
      hlChip.classList.add('chip-lucro');
      resultPropsEl.appendChild(hlChip);
    }

    breakdownEl.innerHTML = '';
    if (state.herbalOrigem === 'comprar-pronto') {
      breakdownEl.appendChild(bRow('Preço em loja (' + ch.qtd + '× ' + fmtMoeda(ch.h.preco) + ')', fmtMoeda(ch.precoLojaTotal)));
    } else {
      breakdownEl.appendChild(bRow(
        state.herbalOrigem === 'forragear'
          ? 'Ramos forrageados (1h / teste CD 14)'
          : state.herbalOrigem === 'estoque'
            ? 'Ramos do seu estoque'
            : 'Ramos necessários (' + ch.qtd + '× ' + fmtMoeda(ch.ramosUnit) + ')',
        (state.herbalOrigem === 'forragear' || state.herbalOrigem === 'estoque') ? 'grátis' : fmtMoeda(ch.ramosUnit * ch.qtd)
      ));
      if (ch.extraUnit > 0) {
        breakdownEl.appendChild(bRow('Item base adicional (' + ch.h.extraText + ')', fmtMoeda(ch.extraUnit * ch.qtd)));
      }
    }
    if (state.herbalArtesao && (ch.proprio > 0 || (state.herbalModo === 'vendido' && ch.baseVenda > 0))) {
      breakdownEl.appendChild(bRow('Talento Artesão (−20%)', '× 80%'));
    }
    if (state.herbalModo === 'vendido') {
      if (ch.proprio === 0) {
        breakdownEl.appendChild(bRow('Base de mercado dos ramos p/ venda', fmtMoeda(ch.baseVenda)));
      }
      breakdownEl.appendChild(bRow('+ margem de lucro (' + fmt(ch.lucroPct) + '%)', '+' + fmtMoeda(ch.lucroValor)));
    }
    if (ch.subiuPara1pc) breakdownEl.appendChild(bRow('Menor valor possível (não existe moeda abaixo de 1 PC)', '1 PC'));
    breakdownEl.appendChild(bRow(state.herbalModo === 'vendido' ? 'Preço de venda' : 'Custo final', fmtMoeda(ch.final), true));

    formulaNote.textContent = 'Herbalismo (p. 148–150) · 1h por item · venda de ramos para herbolários por metade do preço';

    var refMax = Math.max(ch.precoLojaTotal, ch.custoRamosCheio);
    compareRowsEl.innerHTML = '';
    compareRowsEl.appendChild(cRow('Comprar pronto em loja (sem desconto)', fmtMoeda(ch.h.preco) + '/un.', ch.precoLojaTotal, ''));
    compareRowsEl.appendChild(cRow('Criar comprando ramos (sem desconto)', fmtMoeda(ch.ramosUnit + ch.extraUnit) + '/un.', ch.custoRamosCheio, deltaPct(ch.custoRamosCheio, refMax), false, 'loja'));
    compareRowsEl.appendChild(cRow(
      state.herbalModo === 'vendido' ? 'Seu preço de venda' : 'Sua escolha atual',
      state.herbalOrigem === 'forragear' ? 'forrageando ramos' : (state.herbalArtesao ? 'com Artesão (−20%)' : 'sem desconto'),
      ch.final,
      deltaPct(ch.final, refMax),
      true,
      'loja'
    ));
    scaleCompareBars();

    clearTimeout(liveTimer);
    liveTimer = setTimeout(function () {
      liveEl.textContent = labelTxt + ': ' + fmtMoeda(ch.final) + '. Tempo: ' + resultTimeEl.textContent;
    }, 600);
  }

  function resumoHerbalAtual() {
    var ch = calcHerbal();
    if (!ch) return null;
    return {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      oficina: 'herbalismo',
      herbalId: ch.h.id,
      herbalQtd: ch.qtd,
      nome: (ch.qtd > 1 ? ch.qtd + '× ' : '') + ch.h.nome,
      mats: [],
      mods: [],
      valor: ch.final,
      venda: state.herbalModo === 'vendido',
      horas: ch.horas,
      rende: ch.qtd > 1 ? ch.qtd + '× (' + ch.h.rende + ')' : ch.h.rende,
      detalhes: state.herbalOrigem === 'forragear' ? 'Ramos forrageados' : state.herbalOrigem === 'estoque' ? 'Ramos do estoque' : state.herbalOrigem === 'comprar-pronto' ? 'Comprado pronto' : 'Ramos comprados'
    };
  }
  renderEstoqueRamos();

  herbalQtdInput.addEventListener('input', function () { state.herbalQtd = Math.max(1, Math.floor(num(herbalQtdInput.value, 1))); saveState(); update(); });
  herbalOrigemBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.herbalOrigem = btn.getAttribute('data-horigem');
      herbalOrigemBtns.forEach(function (x) {
        var on = x === btn;
        x.classList.toggle('active', on);
        x.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      saveState();
      update();
    });
  });
  herbalArtesaoSwitch.addEventListener('click', function () {
    setArtesao(!state.artesao);
  });
  if (herbalAjudanteSwitch) {
    herbalAjudanteSwitch.addEventListener('click', function () {
      state.herbalAjudante = !state.herbalAjudante;
      herbalAjudanteSwitch.setAttribute('aria-checked', state.herbalAjudante ? 'true' : 'false');
      saveState();
      update();
    });
  }
  herbalQtdPresetBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      state.herbalQtd = Number(b.dataset.qtd);
      herbalQtdInput.value = state.herbalQtd;
      saveState();
      update();
    });
  });
  herbalLucroPresetBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      state.herbalLucro = Number(b.dataset.lucro);
      herbalLucroInput.value = state.herbalLucro;
      saveState();
      update();
    });
  });
  herbalModoBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.herbalModo = btn.getAttribute('data-hmodo');
      herbalModoBtns.forEach(function (x) {
        var on = x === btn;
        x.classList.toggle('active', on);
        x.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      saveState();
      update();
    });
  });
  herbalLucroInput.addEventListener('input', function () {
    state.herbalLucro = Math.max(0, num(herbalLucroInput.value, 0));
    saveState();
    update();
  });
