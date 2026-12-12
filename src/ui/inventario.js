  // Estoque de Matéria-Prima (Mochila de Forja)
  var EST_MAT_KEY = 'forjador-estoque-mat-v1';
  var estoqueMateriais = [];
  try {
    var rawEm = localStorage.getItem(EST_MAT_KEY);
    if (rawEm) estoqueMateriais = JSON.parse(rawEm);
  } catch (e) {}
  if (!Array.isArray(estoqueMateriais)) estoqueMateriais = [];

  var estMatWrapEl = document.getElementById('est-mat-nome-wrap');
  var estMatKgEl = document.getElementById('est-mat-kg');
  var estMatNotasEl = document.getElementById('est-mat-notas');
  var estMatAddBtn = document.getElementById('est-mat-add-btn');
  var estMatForjarBtn = document.getElementById('est-mat-forjar-btn');
  var estMatForjarPagarBtn = document.getElementById('est-mat-forjar-pagar-btn');
  var estMatForjarInfoEl = document.getElementById('est-mat-forjar-info');
  var estMatKitBtn = document.getElementById('est-mat-kit-btn');
  var estMatFilterEl = document.getElementById('est-mat-filter');
  var estMatListEl = document.getElementById('est-mat-list');
  var estMatBadgeEl = document.getElementById('estoque-mat-badge');
  var estMatNomeVal = '';
  var estMatComboEl = null;

  if (estMatWrapEl) {
    estMatComboEl = createCombo({
      placeholder: 'Buscar material (Ferro, Prata, Quitina...)',
      labelId: 'est-mat-nome-label',
      value: '',
      search: searchMaterials,
      group: function (m) { return { key: m.categoria + ' · Tier ' + m.tier, tier: m.tier }; },
      meta: function (m) {
        var modTxt = m.mod && m.mod !== '+0' && m.mod !== '0' ? ' · ' + m.mod : '';
        return '×' + m.mult + modTxt;
      },
      emptyText: 'Material fora do Guia — você pode clicar em Guardar mesmo assim.',
      selectOnFocus: true,
      openOnFocus: true,
      openEmpty: true,
      onInput: function (texto) { estMatNomeVal = texto || ''; },
      onClear: function () { estMatNomeVal = ''; },
      onPick: function (m) {
        estMatNomeVal = m.nome;
        if (estMatNotasEl && !estMatNotasEl.value.trim()) {
          estMatNotasEl.value = 'Tier ' + m.tier + ' · ' + m.categoria;
        }
      }
    });
    estMatWrapEl.appendChild(estMatComboEl);
  }

  function saveEstoqueMateriais() {
    safeStorageSet(EST_MAT_KEY, JSON.stringify(estoqueMateriais));
  }

  function renderEstoqueMateriais() {
    var totalKg = estoqueMateriais.reduce(function (t, x) { return t + Math.max(0, num(x.kg, 0)); }, 0);
    if (estMatBadgeEl) estMatBadgeEl.textContent = fmtKg(totalKg);
    if (!estMatListEl) return;
    estMatListEl.innerHTML = '';
    var q = normalizeSearch(estMatFilterEl ? estMatFilterEl.value : '');
    var vis = estoqueMateriais.filter(function (x) {
      if (!q) return true;
      var mat = searchMaterials(x.nome || '')[0] || null;
      var extra = mat ? (' ' + mat.categoria + ' tier ' + mat.tier + ' ' + mat.tier) : '';
      return normalizeSearch((x.nome || '') + ' ' + (x.notas || '') + extra).indexOf(q) !== -1;
    });
    if (!vis.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = estoqueMateriais.length ? 'Nenhum material bate com o filtro.' : 'Mochila vazia. Use "Kit nv. 1" para adicionar os 15 kg iniciais (p. 124).';
      estMatListEl.appendChild(p);
      renderEstoqueForjarResumo();
      return;
    }
    vis.forEach(function (it) {
      var idx = estoqueMateriais.indexOf(it);
      var matDb = searchMaterials(it.nome || '')[0] || null;
      var card = document.createElement('div');
      card.className = 'forj-card';
      var head = document.createElement('div');
      head.className = 'forj-card-head';
      var title = document.createElement('span');
      title.className = 'forj-card-title';
      if (matDb && matDb.tier) {
        var tb = document.createElement('span');
        tb.className = 'tier-badge';
        tb.setAttribute('data-tier', matDb.tier);
        tb.textContent = matDb.tier;
        title.appendChild(tb);
      }
      title.appendChild(document.createTextNode(it.nome));
      var meta = document.createElement('span');
      meta.className = 'forj-card-meta';
      meta.textContent = fmtKg(it.kg || 0);
      title.appendChild(meta);
      var acts = document.createElement('div');
      acts.className = 'forj-card-actions';
      var qtyWrap = document.createElement('span');
      qtyWrap.className = 'li-qty';
      var curKg = Math.max(0, num(it.kg, 0));
      [
        { d: -1, lbl: '−1', title: 'Remover 1 kg de ' + it.nome },
        { d: -0.5, lbl: '−0,5', title: 'Remover 0,5 kg de ' + it.nome },
        { d: 0.5, lbl: '+0,5', title: 'Adicionar 0,5 kg de ' + it.nome },
        { d: 1, lbl: '+1', title: 'Adicionar 1 kg de ' + it.nome }
      ].forEach(function (step) {
        var sb = document.createElement('button');
        sb.type = 'button';
        sb.className = 'li-qty-btn li-qty-btn-wide';
        sb.textContent = step.lbl;
        sb.title = step.title;
        sb.setAttribute('aria-label', step.title);
        if (step.d < 0 && curKg <= 0) sb.disabled = true;
        sb.addEventListener('click', function () {
          it.kg = Math.max(0, Math.round((num(it.kg, 0) + step.d) * 100) / 100);
          saveEstoqueMateriais();
          renderEstoqueMateriais();
        });
        qtyWrap.appendChild(sb);
      });
      acts.appendChild(qtyWrap);
      var useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'btn-ghost li-open-btn';
      useBtn.textContent = 'Usar na Forja';
      useBtn.addEventListener('click', function () {
        var found = searchMaterials(it.nome)[0] || null;
        var row = found
          ? { materialId: found.id, name: found.nome, mult: String(found.mult), tier: found.tier }
          : { materialId: '', name: it.nome, mult: '', tier: 'C' };
        var slot = -1;
        for (var i = 0; i < state.materials.length; i++) {
          if (!state.materials[i].materialId && !state.materials[i].name) { slot = i; break; }
        }
        if (slot !== -1) state.materials[slot] = row;
        else if (state.materials.length < maxMaterials()) state.materials.push(row);
        else state.materials[state.materials.length - 1] = row;
        state.materiaisPossuidos = true;
        saveState();
        hydrateForm();
        setOficina('forja');
        showToast(it.nome + ' aplicado na Forja ("Já tenho os materiais" ligado).');
      });
      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn-remove';
      rmBtn.innerHTML = ICON_X;
      rmBtn.setAttribute('aria-label', 'Remover ' + it.nome + ' do estoque');
      rmBtn.addEventListener('click', function () {
        var rem = estoqueMateriais.splice(idx, 1)[0];
        saveEstoqueMateriais();
        renderEstoqueMateriais();
        showToast('Removido do estoque: ' + rem.nome, 'Desfazer', function () {
          estoqueMateriais.splice(idx, 0, rem);
          saveEstoqueMateriais();
          renderEstoqueMateriais();
        });
      });
      acts.appendChild(useBtn);
      acts.appendChild(rmBtn);
      head.appendChild(title);
      head.appendChild(acts);
      card.appendChild(head);
      if (it.notas) {
        var desc = document.createElement('p');
        desc.className = 'forj-card-desc';
        desc.textContent = it.notas;
        card.appendChild(desc);
      }
      estMatListEl.appendChild(card);
    });
    renderEstoqueForjarResumo();
  }

  function calcConsumoEstoqueForja() {
    return calcConsumoEstoquePure(state, estoqueMateriais);
  }

  function renderEstoqueForjarResumo() {
    if (!estMatForjarBtn && !estMatForjarInfoEl) return;
    var res = calcConsumoEstoqueForja();
    var rAtual = (typeof resumoAtual === 'function' && state && state.oficina === 'forja') ? resumoAtual() : null;
    if (estMatForjarBtn) {
      if (res.itens && res.itens.length) {
        estMatForjarBtn.textContent = 'Forjar ' + res.equipNome + ' (−' + fmtKg(res.totalKg) + ')';
        estMatForjarBtn.disabled = false;
      } else {
        estMatForjarBtn.textContent = 'Forjar item atual';
        estMatForjarBtn.disabled = false;
      }
    }
    if (estMatForjarPagarBtn) {
      var podePagar = !!(res.ok && rAtual && rAtual.oficina === 'forja' && !rAtual.venda && rAtual.valor > 0);
      estMatForjarPagarBtn.hidden = !podePagar;
      if (podePagar) {
        estMatForjarPagarBtn.textContent = 'Forjar + Pagar (−' + fmtKg(res.totalKg) + ' · −' + fmtMoeda(rAtual.valor) + ')';
      }
    }
    if (estMatForjarInfoEl) {
      if (!res.itens || !res.itens.length) {
        estMatForjarInfoEl.textContent = res.msg || '';
      } else if (res.ok) {
        var resumoOk = res.itens.map(function (x) {
          return fmtKg(x.precisaKg) + ' de ' + x.nome + ' (em estoque: ' + fmtKg(x.temKg) + ')';
        }).join(' + ');
        estMatForjarInfoEl.textContent = 'Pronto para forjar ' + res.equipNome + (res.dobro ? ' (2× Melhor dos Melhores)' : '') + ': desconta ' + resumoOk + '.';
      } else {
        var resumoFalta = res.faltando.map(function (x) {
          return x.nome + ' (precisa ' + fmtKg(x.precisaKg) + ', tem ' + fmtKg(x.temKg) + ')';
        }).join('; ');
        estMatForjarInfoEl.textContent = 'Estoque insuficiente para ' + res.equipNome + ': falta ' + resumoFalta + '.';
      }
    }
  }

  if (estMatForjarBtn) {
    estMatForjarBtn.addEventListener('click', function () {
      var res = calcConsumoEstoqueForja();
      if (!res.ok) {
        if (res.motivo === 'insuficiente') {
          var falt = res.faltando.map(function (x) {
            return x.nome + ' (precisa ' + fmtKg(x.precisaKg) + ', você tem ' + fmtKg(x.temKg) + ')';
          }).join('; ');
          showToast('Material insuficiente no estoque: ' + falt + '.');
        } else {
          showToast(res.msg || 'Configure um equipamento e material na Forja primeiro.');
        }
        return;
      }
      var prev = JSON.stringify(estoqueMateriais);
      estoqueMateriais = abaterEstoquePure(estoqueMateriais, res.itens);
      saveEstoqueMateriais();
      renderEstoqueMateriais();
      var desc = res.itens.map(function (x) { return '−' + fmtKg(x.precisaKg) + ' de ' + x.nome; }).join(', ');
      showToast('Forjado: ' + res.equipNome + ' (' + desc + ').', 'Desfazer', function () {
        estoqueMateriais = JSON.parse(prev);
        saveEstoqueMateriais();
        renderEstoqueMateriais();
      });
    });
  }

  if (estMatForjarPagarBtn) {
    estMatForjarPagarBtn.addEventListener('click', function () {
      var res = calcConsumoEstoqueForja();
      var rAtual = typeof resumoAtual === 'function' ? resumoAtual() : null;
      if (!res.ok) {
        showToast('Material insuficiente no estoque para forjar ' + (res.equipNome || 'o item') + '.');
        return;
      }
      if (!rAtual || !(rAtual.valor > 0) || rAtual.venda) {
        showToast('Nenhum valor de custo para pagar na Forja atual.');
        return;
      }
      var custoPc = Math.round(rAtual.valor * 100);
      if (carteiraTotalPc() < custoPc) {
        showToast('Saldo insuficiente na carteira: precisa de ' + fmtMoeda(rAtual.valor) + ', você tem ' + fmtMoeda(carteiraTotalPc() / 100) + '.');
        return;
      }
      var prevEst = JSON.stringify(estoqueMateriais);
      var prevCart = JSON.stringify(carteira);
      estoqueMateriais = abaterEstoquePure(estoqueMateriais, res.itens);
      var novoSaldo = pcParaMoedas(carteiraTotalPc() - custoPc);
      carteira.po = novoSaldo.po;
      carteira.pp = novoSaldo.pp;
      carteira.pc = novoSaldo.pc;
      carteira.hist = [{ deltaPc: -custoPc, motivo: 'Forja: ' + res.equipNome }].concat(carteira.hist || []).slice(0, 8);
      saveEstoqueMateriais();
      saveCarteira();
      renderEstoqueMateriais();
      renderCarteira();
      showToast('Forjado e pago: ' + res.equipNome + ' (−' + fmtKg(res.totalKg) + ' · −' + fmtMoeda(rAtual.valor) + ').', 'Desfazer', function () {
        estoqueMateriais = JSON.parse(prevEst);
        carteira = JSON.parse(prevCart);
        saveEstoqueMateriais();
        saveCarteira();
        renderEstoqueMateriais();
        renderCarteira();
      });
    });
  }

  if (estMatAddBtn) {
    estMatAddBtn.addEventListener('click', function () {
      var inputEl = estMatComboEl ? estMatComboEl.querySelector('input') : null;
      var nome = (inputEl ? inputEl.value : estMatNomeVal || '').trim();
      if (!nome) { showToast('Informe o nome do material.'); return; }
      estoqueMateriais.push({
        id: Date.now().toString(36),
        nome: nome,
        kg: Math.max(0, num(estMatKgEl ? estMatKgEl.value : 1, 1)),
        notas: (estMatNotasEl && estMatNotasEl.value ? estMatNotasEl.value : '').trim()
      });
      estMatNomeVal = '';
      if (estMatComboEl && estMatComboEl.setValue) estMatComboEl.setValue('');
      else if (inputEl) inputEl.value = '';
      if (estMatNotasEl) estMatNotasEl.value = '';
      saveEstoqueMateriais();
      renderEstoqueMateriais();
      showToast('Guardado no estoque: ' + nome);
    });
  }
  if (estMatKitBtn) {
    estMatKitBtn.addEventListener('click', function () {
      estoqueMateriais.push({ id: Date.now().toString(36), nome: 'Ferro', kg: 10, notas: 'Kit inicial nv. 1 (Tier C, p. 124)' });
      estoqueMateriais.push({ id: Date.now().toString(36) + 'b', nome: 'Cobre', kg: 5, notas: 'Kit inicial nv. 1 (Tier D, p. 124)' });
      saveEstoqueMateriais();
      renderEstoqueMateriais();
      showToast('Kit inicial nv. 1 (15 kg) adicionado ao estoque.');
    });
  }
  if (estMatFilterEl) estMatFilterEl.addEventListener('input', renderEstoqueMateriais);
  renderEstoqueMateriais();

  // Carteira (Ouro na bolsa · PO, PP e PC)
  var CARTEIRA_KEY = 'forjador-carteira-v1';
  var carteira = { po: 0, pp: 0, pc: 0, hist: [] };
  try {
    var rawCart = localStorage.getItem(CARTEIRA_KEY);
    if (rawCart) {
      var parsedCart = JSON.parse(rawCart);
      if (parsedCart && typeof parsedCart === 'object') {
        carteira = {
          po: Math.max(0, Math.floor(num(parsedCart.po, 0))),
          pp: Math.max(0, Math.floor(num(parsedCart.pp, 0))),
          pc: Math.max(0, Math.floor(num(parsedCart.pc, 0))),
          hist: Array.isArray(parsedCart.hist) ? parsedCart.hist.slice(0, 20) : []
        };
      }
    }
  } catch (e) {}

  var carteiraPoEl = document.getElementById('carteira-po');
  var carteiraPpEl = document.getElementById('carteira-pp');
  var carteiraPcEl = document.getElementById('carteira-pc');
  var carteiraBadgeEl = document.getElementById('carteira-badge');
  var carteiraDeltaValEl = document.getElementById('carteira-delta-val');
  var carteiraDeltaMoedaEl = document.getElementById('carteira-delta-moeda');
  var carteiraDeltaNotaEl = document.getElementById('carteira-delta-nota');
  var carteiraAddBtn = document.getElementById('carteira-add-btn');
  var carteiraSubBtn = document.getElementById('carteira-sub-btn');
  var carteiraDivNEl = document.getElementById('carteira-div-n');
  var carteiraDivBtn = document.getElementById('carteira-div-btn');
  var carteiraTrocoBtn = document.getElementById('carteira-troco-btn');
  var carteiraItemBtn = document.getElementById('carteira-item-btn');
  var carteiraListaBtn = document.getElementById('carteira-lista-btn');
  var carteiraHistClearBtn = document.getElementById('carteira-hist-clear');
  var carteiraInfoEl = document.getElementById('carteira-info');
  var tbBoxEl = document.getElementById('trabalho-bracal-box');
  var tbDadosBadgeEl = document.getElementById('tb-dados-badge');
  var tbGanhoInputEl = document.getElementById('tb-ganho-input');
  var tbRegistrarBtnEl = document.getElementById('tb-registrar-btn');
  var tbPreviewNoteEl = document.getElementById('tb-preview-note');
  var carteiraHistControlsEl = document.getElementById('carteira-hist-controls');
  var carteiraHistBuscaEl = document.getElementById('carteira-hist-busca');
  var carteiraHistResumoEl = document.getElementById('carteira-hist-resumo');
  var carteiraHistListEl = document.getElementById('carteira-hist-list');
  var carteiraHistFiltro = 'todos';

  function saveCarteira() {
    safeStorageSet(CARTEIRA_KEY, JSON.stringify(carteira));
  }

  function carteiraTotalPc() {
    return carteiraParaPc(carteira);
  }

  function aplicarMovimentoCarteira(deltaPc, motivo, extraUndo) {
    var d = Math.round(deltaPc);
    if (!d) return false;
    var res = aplicarDeltaCarteira(carteira, d);
    if (!res.ok) {
      showToast('Saldo insuficiente na carteira: precisa de ' + fmtMoeda(Math.abs(d) / 100) + ', você tem ' + fmtMoeda(res.atualPc / 100) + '.');
      return false;
    }
    var prev = JSON.stringify(carteira);
    carteira.po = res.novoSaldo.po;
    carteira.pp = res.novoSaldo.pp;
    carteira.pc = res.novoSaldo.pc;
    carteira.hist = [{
      deltaPc: d,
      motivo: motivo || (d > 0 ? 'Recebido' : 'Gasto')
    }].concat(carteira.hist || []).slice(0, 20);
    saveCarteira();
    renderCarteira();
    var sinal = d > 0 ? '+' : '−';
    showToast('Carteira: ' + sinal + fmtMoeda(Math.abs(d) / 100) + (motivo ? ' (' + motivo + ')' : '') + '.', 'Desfazer', function () {
      carteira = JSON.parse(prev);
      saveCarteira();
      renderCarteira();
      if (typeof extraUndo === 'function') extraUndo();
    });
    return true;
  }

  function calcPendenteListaPc() {
    if (!Array.isArray(lista) || !lista.length) return { count: 0, netPc: 0 };
    var count = 0;
    var netPo = 0;
    lista.forEach(function (r) {
      if (r.feito) return;
      count++;
      var v = (r.valor || 0) * Math.max(1, r.qtd || 1);
      netPo += r.venda ? v : -v;
    });
    return { count: count, netPc: Math.round(netPo * 100) };
  }

  function renderCarteiraAcoes() {
    if (!carteira) return;
    var totalPc = carteiraTotalPc();
    var r = typeof resumoAtual === 'function' ? resumoAtual() : null;
    if (carteiraItemBtn) {
      if (r && r.valor > 0) {
        carteiraItemBtn.textContent = (r.venda ? 'Receber venda (+' : 'Pagar item atual (−') + fmtMoeda(r.valor) + ')';
        carteiraItemBtn.disabled = false;
      } else {
        carteiraItemBtn.textContent = 'Pagar item atual';
        carteiraItemBtn.disabled = true;
      }
    }
    var pend = calcPendenteListaPc();
    if (carteiraListaBtn) {
      if (pend.count > 0 && pend.netPc !== 0) {
        carteiraListaBtn.hidden = false;
        carteiraListaBtn.textContent = (pend.netPc > 0 ? 'Receber Lista (+' : 'Pagar Lista (−') + fmtMoeda(Math.abs(pend.netPc) / 100) + ')';
      } else {
        carteiraListaBtn.hidden = true;
      }
    }
    if (carteiraInfoEl) {
      var saldoTxt = 'Saldo equivalente: ' + fmtMoeda(totalPc / 100);
      if (r && r.valor > 0 && !r.venda) {
        var precisaPc = Math.round(r.valor * 100);
        if (totalPc >= precisaPc) {
          saldoTxt += ' · dá para pagar ' + r.nome + ' (sobra ' + fmtMoeda((totalPc - precisaPc) / 100) + ').';
        } else {
          saldoTxt += ' · faltam ' + fmtMoeda((precisaPc - totalPc) / 100) + ' para ' + r.nome + '.';
        }
      } else if (r && r.valor > 0 && r.venda) {
        saldoTxt += ' · vender ' + r.nome + ' sobe o saldo para ' + fmtMoeda((totalPc + Math.round(r.valor * 100)) / 100) + '.';
      }
      carteiraInfoEl.textContent = saldoTxt;
    }
    renderTrabalhoBracalUI();
  }

  function renderTrabalhoBracalUI() {
    if (!tbBoxEl) return;
    var nv = state ? Math.max(1, Math.min(20, Math.floor(num(state.nivelForjador, 1)))) : 1;
    var progOn = !state || state.modoProgressao !== false;
    var liberado = !progOn || nv >= 2;
    tbBoxEl.hidden = !liberado;
    if (!liberado) return;
    var prog = forjadorProgresso(nv, state ? state.arquetipoForjador : 'geral', state);
    var custoInv = getTrabalhoBracalCusto();
    if (tbDadosBadgeEl) tbDadosBadgeEl.textContent = prog.trabalhoBracalDados + ' PO';
    if (tbGanhoInputEl) tbGanhoInputEl.setAttribute('data-dados', prog.trabalhoBracalDados);
    if (tbPreviewNoteEl) {
      var rawG = tbGanhoInputEl ? tbGanhoInputEl.value : '';
      if (rawG !== '' && isFinite(parseFloat(rawG))) {
        var g = Math.max(0, num(rawG, 0));
        var liq = g - custoInv;
        var sinal = liq > 0 ? '+' : (liq < 0 ? '−' : '');
        tbPreviewNoteEl.textContent = 'Investe ' + fmtMoeda(custoInv) + ', recebe ' + fmtMoeda(g) + ' → líquido: ' + sinal + fmtMoeda(Math.abs(liq)) + '.';
      } else {
        tbPreviewNoteEl.textContent = 'Role ' + prog.trabalhoBracalDados + ' na mesa e digite o total, ou role aqui (investe ' + fmtMoeda(custoInv) + '). O líquido vai para a Carteira.';
      }
    }
  }

  if (tbGanhoInputEl) tbGanhoInputEl.addEventListener('input', renderTrabalhoBracalUI);
  if (tbRegistrarBtnEl) {
    tbRegistrarBtnEl.addEventListener('click', function () {
      var raw = tbGanhoInputEl ? tbGanhoInputEl.value.trim() : '';
      if (raw === '' || !isFinite(parseFloat(raw)) || parseFloat(raw) < 0) {
        showToast('Digite o total em PO rolado na mesa, ou role aqui, para registrar o Trabalho Braçal.');
        if (tbGanhoInputEl) tbGanhoInputEl.focus();
        return;
      }
      var nv = state ? state.nivelForjador : 2;
      var ganho = num(raw, 0);
      var custoInv = getTrabalhoBracalCusto();
      var res = calcularTrabalhoBracal(nv, ganho, carteira, custoInv);
      if (!res.ok) {
        showToast(res.msg);
        return;
      }
      var prevCart = JSON.stringify(carteira);
      var prevUsos = typeof usosDescanso !== 'undefined' ? JSON.stringify(usosDescanso) : null;
      carteira.po = res.novoSaldo.po;
      carteira.pp = res.novoSaldo.pp;
      carteira.pc = res.novoSaldo.pc;
      var motivo = 'Trabalho Braçal (8h · ' + res.dados + ' = ' + fmtMoeda(res.ganhoPo) + ' − ' + fmtMoeda(custoInv) + ')';
      if (res.deltaPc !== 0) {
        carteira.hist = [{ deltaPc: res.deltaPc, motivo: motivo }].concat(carteira.hist || []).slice(0, 20);
      }
      saveCarteira();
      if (typeof usosDescanso !== 'undefined') {
        usosDescanso.trabalho_bracal = 1;
        if (typeof saveUsosDescanso === 'function') saveUsosDescanso();
        if (typeof renderEconomiaForjador === 'function') renderEconomiaForjador();
      }
      if (tbGanhoInputEl) tbGanhoInputEl.value = '';
      renderCarteira();
      var sinal = res.deltaPc > 0 ? '+' : (res.deltaPc < 0 ? '−' : '');
      var desfazerSessao = typeof registrarNaSessao === 'function'
        ? registrarNaSessao('bracal', res.dados + ' = ' + sinal + fmtMoeda(Math.abs(res.deltaPc) / 100) + ' líquidos')
        : null;
      showToast('Trabalho Braçal registrado: ' + sinal + fmtMoeda(Math.abs(res.deltaPc) / 100) + ' líquidos.', 'Desfazer', function () {
        if (desfazerSessao) desfazerSessao();
        carteira = JSON.parse(prevCart);
        saveCarteira();
        if (prevUsos != null && typeof usosDescanso !== 'undefined') {
          usosDescanso = JSON.parse(prevUsos);
          if (typeof saveUsosDescanso === 'function') saveUsosDescanso();
          if (typeof renderEconomiaForjador === 'function') renderEconomiaForjador();
        }
        renderCarteira();
      }, 8000);
    });
  }

  function renderCarteira() {
    var totalPc = carteiraTotalPc();
    if (carteiraBadgeEl) carteiraBadgeEl.textContent = fmtMoeda(totalPc / 100);
    if (carteiraPoEl && document.activeElement !== carteiraPoEl) carteiraPoEl.value = carteira.po;
    if (carteiraPpEl && document.activeElement !== carteiraPpEl) carteiraPpEl.value = carteira.pp;
    if (carteiraPcEl && document.activeElement !== carteiraPcEl) carteiraPcEl.value = carteira.pc;
    if (carteiraTrocoBtn) carteiraTrocoBtn.hidden = !(carteira.pp >= 10 || carteira.pc >= 10);
    var temHist = !!(carteira.hist && carteira.hist.length);
    if (carteiraHistClearBtn) carteiraHistClearBtn.hidden = !temHist;
    if (carteiraHistControlsEl) carteiraHistControlsEl.hidden = !temHist;
    var resumoHist = resumoHistoricoCarteira(carteira.hist || [], carteiraHistFiltro, carteiraHistBuscaEl ? carteiraHistBuscaEl.value : '');
    if (carteiraHistResumoEl) {
      carteiraHistResumoEl.hidden = !temHist;
      if (temHist) {
        var liqSinal = resumoHist.saldoPc > 0 ? '+' : (resumoHist.saldoPc < 0 ? '−' : '');
        carteiraHistResumoEl.innerHTML =
          '<span>Entradas: <span class="is-in">+' + fmtMoeda(resumoHist.entradasPc / 100) + '</span></span>' +
          '<span>Saídas: <span class="is-out">−' + fmtMoeda(resumoHist.saidasPc / 100) + '</span></span>' +
          '<span>Líquido: <span class="is-net">' + liqSinal + fmtMoeda(Math.abs(resumoHist.saldoPc) / 100) + '</span></span>';
      }
    }
    if (carteiraHistListEl) {
      carteiraHistListEl.innerHTML = '';
      if (temHist && !resumoHist.itens.length) {
        var pVazio = document.createElement('p');
        pVazio.className = 'mao-obra-note';
        pVazio.textContent = 'Nenhuma movimentação bate com o filtro.';
        carteiraHistListEl.appendChild(pVazio);
      } else {
        resumoHist.itens.forEach(function (h) {
          var card = document.createElement('div');
          card.className = 'forj-card';
          var head = document.createElement('div');
          head.className = 'forj-card-head';
          var title = document.createElement('span');
          title.className = 'forj-card-title';
          title.textContent = h.motivo || (h.deltaPc > 0 ? 'Recebido' : 'Gasto');
          var meta = document.createElement('span');
          meta.className = 'forj-card-meta ' + (h.deltaPc > 0 ? 'is-in' : 'is-out');
          meta.textContent = (h.deltaPc > 0 ? '+' : '−') + fmtMoeda(Math.abs(h.deltaPc) / 100);
          head.appendChild(title);
          head.appendChild(meta);
          card.appendChild(head);
          carteiraHistListEl.appendChild(card);
        });
      }
    }
    renderCarteiraAcoes();
  }

  if (carteiraHistBuscaEl) carteiraHistBuscaEl.addEventListener('input', renderCarteira);
  Array.prototype.forEach.call(document.querySelectorAll('#carteira-hist-chips [data-chist]'), function (btn) {
    btn.addEventListener('click', function () {
      carteiraHistFiltro = btn.getAttribute('data-chist') || 'todos';
      Array.prototype.forEach.call(document.querySelectorAll('#carteira-hist-chips [data-chist]'), function (b) {
        var on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderCarteira();
    });
  });

  [
    [carteiraPoEl, 'po'],
    [carteiraPpEl, 'pp'],
    [carteiraPcEl, 'pc']
  ].forEach(function (pair) {
    if (!pair[0]) return;
    pair[0].addEventListener('input', function () {
      carteira[pair[1]] = Math.max(0, Math.floor(num(pair[0].value, 0)));
      saveCarteira();
      var totalPc = carteiraTotalPc();
      if (carteiraBadgeEl) carteiraBadgeEl.textContent = fmtMoeda(totalPc / 100);
      if (carteiraTrocoBtn) carteiraTrocoBtn.hidden = !(carteira.pp >= 10 || carteira.pc >= 10);
      renderCarteiraAcoes();
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('#carteira-quick-chips [data-cquick]'), function (btn) {
    btn.addEventListener('click', function () {
      var deltaPc = Math.round(Number(btn.getAttribute('data-cquick')) || 0);
      if (!deltaPc) return;
      aplicarMovimentoCarteira(deltaPc, deltaPc > 0 ? 'Saque rápido' : 'Gasto rápido');
    });
  });

  if (carteiraDivBtn) {
    carteiraDivBtn.addEventListener('click', function () {
      var totalPc = lerDeltaCarteiraPc();
      if (!totalPc) { showToast('Informe o valor total do saque para dividir pelo grupo.'); return; }
      var n = carteiraDivNEl ? Math.max(2, Math.floor(num(carteiraDivNEl.value, 4))) : 4;
      var div = dividirSaquePc(totalPc, n);
      if (!div.partePc) { showToast('O valor é pequeno demais para dividir entre ' + n + ' jogadores.'); return; }
      var notaBase = carteiraDeltaNotaEl && carteiraDeltaNotaEl.value.trim() ? carteiraDeltaNotaEl.value.trim() + ' ' : 'Saque ';
      if (aplicarMovimentoCarteira(div.partePc, notaBase + '(÷' + n + ')')) {
        if (carteiraDeltaValEl) carteiraDeltaValEl.value = '';
        if (carteiraDeltaNotaEl) carteiraDeltaNotaEl.value = '';
      }
    });
  }

  if (carteiraTrocoBtn) {
    carteiraTrocoBtn.addEventListener('click', function () {
      if (!(carteira.pp >= 10 || carteira.pc >= 10)) return;
      var prev = JSON.stringify(carteira);
      var conv = pcParaMoedas(carteiraTotalPc());
      carteira.po = conv.po;
      carteira.pp = conv.pp;
      carteira.pc = conv.pc;
      saveCarteira();
      renderCarteira();
      showToast('Troco convertido para ' + fmtMoeda(carteiraTotalPc() / 100) + '.', 'Desfazer', function () {
        carteira = JSON.parse(prev);
        saveCarteira();
        renderCarteira();
      });
    });
  }

  function lerDeltaCarteiraPc() {
    var val = Math.max(0, num(carteiraDeltaValEl ? carteiraDeltaValEl.value : 0, 0));
    var moeda = carteiraDeltaMoedaEl ? carteiraDeltaMoedaEl.value : 'po';
    var po = paraPo(val, moeda);
    return Math.round(po * 100);
  }

  if (carteiraAddBtn) {
    carteiraAddBtn.addEventListener('click', function () {
      var pc = lerDeltaCarteiraPc();
      if (!(pc > 0)) { showToast('Informe um valor maior que zero para receber.'); return; }
      var nota = (carteiraDeltaNotaEl && carteiraDeltaNotaEl.value ? carteiraDeltaNotaEl.value : '').trim() || 'Recebido';
      if (aplicarMovimentoCarteira(pc, nota)) {
        if (carteiraDeltaValEl) carteiraDeltaValEl.value = '';
        if (carteiraDeltaNotaEl) carteiraDeltaNotaEl.value = '';
      }
    });
  }
  if (carteiraSubBtn) {
    carteiraSubBtn.addEventListener('click', function () {
      var pc = lerDeltaCarteiraPc();
      if (!(pc > 0)) { showToast('Informe um valor maior que zero para gastar.'); return; }
      var nota = (carteiraDeltaNotaEl && carteiraDeltaNotaEl.value ? carteiraDeltaNotaEl.value : '').trim() || 'Gasto';
      if (aplicarMovimentoCarteira(-pc, nota)) {
        if (carteiraDeltaValEl) carteiraDeltaValEl.value = '';
        if (carteiraDeltaNotaEl) carteiraDeltaNotaEl.value = '';
      }
    });
  }
  if (carteiraItemBtn) {
    carteiraItemBtn.addEventListener('click', function () {
      var r = typeof resumoAtual === 'function' ? resumoAtual() : null;
      if (!r || !(r.valor > 0)) { showToast('Calcule um item com valor maior que zero primeiro.'); return; }
      var pc = Math.round(r.valor * 100);
      aplicarMovimentoCarteira(r.venda ? pc : -pc, (r.venda ? 'Venda: ' : '') + r.nome);
    });
  }
  if (carteiraListaBtn) {
    carteiraListaBtn.addEventListener('click', function () {
      var pend = calcPendenteListaPc();
      if (!pend.count || !pend.netPc) { showToast('Nenhum item pendente com valor na Lista da sessão.'); return; }
      aplicarMovimentoCarteira(pend.netPc, 'Lista da sessão (' + pend.count + (pend.count === 1 ? ' item)' : ' itens)'));
    });
  }
  if (carteiraHistClearBtn) {
    carteiraHistClearBtn.addEventListener('click', function () {
      var prev = JSON.stringify(carteira.hist);
      carteira.hist = [];
      saveCarteira();
      renderCarteira();
      showToast('Histórico da carteira limpo.', 'Desfazer', function () {
        carteira.hist = JSON.parse(prev);
        saveCarteira();
        renderCarteira();
      });
    });
  }
  renderCarteira();

  // Rastreador de Durabilidade dos Itens (p. 172–173)
  var DUR_KEY = 'forjador-durabilidade-v1';
  var itensDurabilidade = [];
  try {
    var rawDur = localStorage.getItem(DUR_KEY);
    if (rawDur) itensDurabilidade = JSON.parse(rawDur);
  } catch (e) {}
  if (!Array.isArray(itensDurabilidade)) itensDurabilidade = [];

  var durNomeEl = document.getElementById('dur-item-nome');
  var durDadoEl = document.getElementById('dur-item-dado');
  var durAddBtn = document.getElementById('dur-add-btn');
  var durImportBtn = document.getElementById('dur-import-forja-btn');
  var durRepararTodosBtn = document.getElementById('dur-reparar-todos-btn');
  var durFilterControlsEl = document.getElementById('dur-filter-controls');
  var durFilterEl = document.getElementById('dur-filter');
  var durListEl = document.getElementById('dur-list');
  var durCountEl = document.getElementById('dur-count');
  var durFiltroStatus = 'todos';
  var durPesoEl = document.getElementById('dur-item-peso');
  var durOrigemEl = document.getElementById('dur-item-origem');
  var arsenalForcaEl = document.getElementById('arsenal-forca');
  var arsenalCargaTxtEl = document.getElementById('arsenal-carga-txt');
  var arsenalVendendoId = null;
  var arsenalEditandoId = null;

  function renderCargaArsenal() {
    if (arsenalForcaEl && document.activeElement !== arsenalForcaEl) {
      var f = state ? Math.floor(num(state.forcaPersonagem, 0)) : 0;
      arsenalForcaEl.value = f > 0 ? String(f) : '';
    }
    if (!arsenalCargaTxtEl) return;
    var c = cargaArsenal(itensDurabilidade, state ? state.forcaPersonagem : 0);
    var partes = ['Carregando ' + fmtKg(c.carregadoKg)];
    if (c.limiteKg != null) partes[0] += ' de ' + fmtKg(c.limiteKg) + ' (' + c.pct + '%)';
    if (c.guardadoKg > 0) partes.push(fmtKg(c.guardadoKg) + ' guardados');
    if (c.semPeso > 0) partes.push(c.semPeso + (c.semPeso === 1 ? ' item sem peso' : ' itens sem peso'));
    arsenalCargaTxtEl.textContent = partes.join(' · ') + (c.excedeu ? ' · acima da carga!' : '');
    arsenalCargaTxtEl.classList.toggle('is-warn', !!c.excedeu);
  }
  if (arsenalForcaEl) {
    arsenalForcaEl.addEventListener('input', function () {
      if (!state) return;
      var v = Math.max(0, Math.min(30, Math.floor(num(arsenalForcaEl.value, 0))));
      state.forcaPersonagem = v;
      saveState();
      renderCargaArsenal();
    });
  }

  function alternarSintonizacaoArsenal(it) {
    if (typeof itensSintonizados === 'undefined') return;
    var sintId = 'ars_' + it.id;
    var idx = -1;
    itensSintonizados.forEach(function (x, i) { if (x.id === sintId) idx = i; });
    var prev = JSON.stringify(itensSintonizados);
    var desfazer = function () {
      itensSintonizados = JSON.parse(prev);
      saveSintonizados();
      renderSintonizados();
      renderDurabilidade();
    };
    if (idx !== -1) {
      itensSintonizados.splice(idx, 1);
      saveSintonizados();
      renderSintonizados();
      renderDurabilidade();
      showToast('Sintonização encerrada: ' + it.nome, 'Desfazer', desfazer);
      return;
    }
    var lim = limiteSintonizacao();
    itensSintonizados.push({ id: sintId, nome: it.nome.slice(0, 80), raridade: 'Raro', nota: 'Do Arsenal' });
    saveSintonizados();
    renderSintonizados();
    renderDurabilidade();
    showToast(itensSintonizados.length > lim
      ? 'Sintonizado, mas você passou do limite de ' + lim + ' itens.'
      : 'Sintonizado: ' + it.nome + ' (' + itensSintonizados.length + '/' + lim + ').', 'Desfazer', desfazer);
  }

  function formVendaArsenal(it, idx) {
    var box = document.createElement('div');
    box.className = 'arsenal-form';
    var sugerido = null;
    if (it.snap && typeof decodificarEstadoItemLista === 'function') {
      sugerido = precoVendaDeEstado(decodificarEstadoItemLista({ snap: it.snap }));
    }
    var lbl = document.createElement('label');
    lbl.textContent = 'Vender por (po)';
    var inp = document.createElement('input');
    inp.type = 'number';
    inp.min = '0';
    inp.step = '0.01';
    inp.inputMode = 'decimal';
    inp.className = 'arsenal-venda-valor';
    if (sugerido != null) inp.value = String(sugerido);
    lbl.appendChild(inp);
    box.appendChild(lbl);
    var nota = document.createElement('span');
    nota.className = 'forj-card-meta';
    nota.textContent = sugerido != null ? 'Sugestão: preço de venda da Forja.' : 'Combine o preço com o Mestre.';
    box.appendChild(nota);
    var ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'btn-ghost btn-strong li-open-btn';
    ok.textContent = 'Confirmar venda';
    ok.addEventListener('click', function () {
      var po = num(String(inp.value).replace(',', '.'), 0);
      if (!(po > 0)) { showToast('Informe o valor da venda.'); inp.focus(); return; }
      var prevItens = JSON.stringify(itensDurabilidade);
      var prevSint = typeof itensSintonizados !== 'undefined' ? JSON.stringify(itensSintonizados) : null;
      var feito = aplicarMovimentoCarteira(Math.round(po * 100), 'Venda: ' + it.nome, function () {
        itensDurabilidade = JSON.parse(prevItens);
        saveDurabilidade();
        if (prevSint != null) { itensSintonizados = JSON.parse(prevSint); saveSintonizados(); renderSintonizados(); }
        renderDurabilidade();
      });
      if (!feito) return;
      itensDurabilidade.splice(idx, 1);
      if (prevSint != null) {
        itensSintonizados = itensSintonizados.filter(function (x) { return x.id !== 'ars_' + it.id; });
        saveSintonizados();
        renderSintonizados();
      }
      arsenalVendendoId = null;
      saveDurabilidade();
      renderDurabilidade();
    });
    box.appendChild(ok);
    return box;
  }

  function formEdicaoArsenal(it) {
    var box = document.createElement('div');
    box.className = 'arsenal-form';
    var lp = document.createElement('label');
    lp.textContent = 'Peso (kg)';
    var ip = document.createElement('input');
    ip.type = 'number';
    ip.min = '0';
    ip.step = '0.1';
    ip.inputMode = 'decimal';
    ip.className = 'arsenal-edit-peso';
    if (it.pesoKg != null) ip.value = String(it.pesoKg);
    lp.appendChild(ip);
    var lo = document.createElement('label');
    lo.textContent = 'Origem';
    var io = document.createElement('input');
    io.type = 'text';
    io.maxLength = 80;
    io.className = 'arsenal-edit-origem';
    io.value = it.origem || '';
    lo.appendChild(io);
    var ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'btn-ghost btn-strong li-open-btn';
    ok.textContent = 'Salvar';
    ok.addEventListener('click', function () {
      if (ip.value === '') delete it.pesoKg;
      else it.pesoKg = Math.max(0, Math.round(num(String(ip.value).replace(',', '.'), 0) * 100) / 100);
      var o = io.value.trim().slice(0, 80);
      if (o) it.origem = o; else delete it.origem;
      arsenalEditandoId = null;
      saveDurabilidade();
      renderDurabilidade();
    });
    box.appendChild(lp);
    box.appendChild(lo);
    box.appendChild(ok);
    return box;
  }

  function saveDurabilidade() {
    safeStorageSet(DUR_KEY, JSON.stringify(itensDurabilidade));
  }

  function renderDurabilidade() {
    if (durCountEl) durCountEl.textContent = itensDurabilidade.length + (itensDurabilidade.length === 1 ? ' item' : ' itens');
    renderCargaArsenal();
    var desgastadosCount = itensDurabilidade.filter(function (it) {
      if (it.maxDado === '∞') return false;
      var c = DUR_ESCALA.indexOf(it.atualDado);
      var m = DUR_ESCALA.indexOf(it.maxDado);
      return m >= 1 && c >= 0 && c < m;
    }).length;
    if (durRepararTodosBtn) durRepararTodosBtn.hidden = desgastadosCount === 0;
    if (durFilterControlsEl) durFilterControlsEl.hidden = itensDurabilidade.length < 2 && durFiltroStatus === 'todos' && !(durFilterEl && durFilterEl.value);
    if (!durListEl) return;
    durListEl.innerHTML = '';
    if (!itensDurabilidade.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Arsenal vazio. Registre armas e armaduras, importe o item montado na Forja ou conclua um item da Lista.';
      durListEl.appendChild(p);
      return;
    }
    var qDur = normalizeSearch(durFilterEl ? durFilterEl.value : '');
    var visDur = [];
    itensDurabilidade.forEach(function (it, idx) {
      var isInf = it.maxDado === '∞';
      var curIdx = isInf ? 99 : DUR_ESCALA.indexOf(it.atualDado);
      var maxIdx = isInf ? 99 : DUR_ESCALA.indexOf(it.maxDado);
      if (!isInf && maxIdx < 1) maxIdx = 3;
      if (!isInf && curIdx < 0) curIdx = maxIdx;
      if (durFiltroStatus === 'desgastados' && (isInf || curIdx >= maxIdx)) return;
      if (durFiltroStatus === 'quebrados' && (isInf || curIdx !== 0)) return;
      if (ARSENAL_ESTADOS.indexOf(durFiltroStatus) !== -1 && estadoArsenal(it) !== durFiltroStatus) return;
      if (qDur && normalizeSearch((it.nome || '') + ' ' + (it.atualDado || '') + ' ' + (it.maxDado || '') + ' ' + (it.origem || '') + ' ' + (it.efeitos || '') + ' ' + ARSENAL_ROTULOS[estadoArsenal(it)]).indexOf(qDur) === -1) return;
      visDur.push({ it: it, idx: idx });
    });
    if (!visDur.length) {
      var p2 = document.createElement('p');
      p2.className = 'mao-obra-note';
      p2.textContent = 'Nenhum item do Arsenal bate com o filtro.';
      durListEl.appendChild(p2);
      return;
    }
    visDur.forEach(function (entry) {
      var it = entry.it;
      var idx = entry.idx;
      var card = document.createElement('div');
      card.className = 'forj-card';
      var head = document.createElement('div');
      head.className = 'forj-card-head';
      var title = document.createElement('span');
      title.className = 'forj-card-title';
      title.textContent = it.nome;

      var isInf = it.maxDado === '∞';
      var curIdx = isInf ? 99 : DUR_ESCALA.indexOf(it.atualDado);
      var maxIdx = isInf ? 99 : DUR_ESCALA.indexOf(it.maxDado);
      if (!isInf && maxIdx < 1) maxIdx = 3;
      if (!isInf && curIdx < 0) curIdx = maxIdx;

      var badge = document.createElement('span');
      badge.className = 'dur-badge' + (!isInf && curIdx === 0 ? ' is-broken' : (!isInf && curIdx < maxIdx ? ' is-warn' : ''));
      badge.textContent = isInf ? '∞ Indestrutível' : (curIdx === 0 ? 'Quebrado (máx. ' + it.maxDado + ')' : it.atualDado + (curIdx < maxIdx ? ' / ' + it.maxDado : ''));
      title.appendChild(badge);
      var oleoD = Math.max(0, Math.min(7, Math.floor(num(it.oleoDias, 0))));
      if (oleoD > 0) {
        var ob = document.createElement('span');
        ob.className = 'oleo-badge';
        ob.textContent = 'Óleo: ' + oleoD + 'd';
        ob.title = 'Protegido com Óleo de Linhaça (p. 149 · cai 1 dia a cada Descanso longo)';
        title.appendChild(ob);
      }
      var estadoIt = estadoArsenal(it);
      var sintId = 'ars_' + it.id;
      var estaSintonizado = typeof itensSintonizados !== 'undefined' && itensSintonizados.some(function (x) { return x.id === sintId; });
      var metaTxt = [];
      if (it.pesoKg != null) metaTxt.push(fmtKg(it.pesoKg));
      if (it.origem) metaTxt.push(it.origem);
      if (estaSintonizado) metaTxt.push('sintonizado');
      if (it.efeitos && it.efeitos.trim()) metaTxt.push('efeitos');
      var metaAr = document.createElement('span');
      metaAr.className = 'forj-card-meta arsenal-meta';
      metaAr.textContent = metaTxt.join(' · ');
      if (metaTxt.length) title.appendChild(metaAr);

      var acts = document.createElement('div');
      acts.className = 'forj-card-actions';

      var selEstado = document.createElement('select');
      selEstado.className = 'arsenal-estado-sel';
      selEstado.setAttribute('aria-label', 'Onde está ' + it.nome);
      ARSENAL_ESTADOS.forEach(function (e) {
        var op = document.createElement('option');
        op.value = e;
        op.textContent = ARSENAL_ROTULOS[e];
        if (e === estadoIt) op.selected = true;
        selEstado.appendChild(op);
      });
      selEstado.addEventListener('change', function () {
        it.estado = selEstado.value;
        saveDurabilidade();
        renderDurabilidade();
      });
      acts.appendChild(vestirSelect(selEstado, { classe: 'msel-compacto' }));

      if (!isInf) {
        var bDown = document.createElement('button');
        bDown.type = 'button';
        bDown.className = 'btn-ghost li-open-btn';
        bDown.textContent = '↓ Desgastar';
        bDown.disabled = curIdx <= 0;
        bDown.addEventListener('click', function () {
          if (curIdx <= 0) return;
          it.atualDado = durabilidadePasso(it.atualDado, it.maxDado, -1);
          saveDurabilidade();
          renderDurabilidade();
        });
        var bUp = document.createElement('button');
        bUp.type = 'button';
        bUp.className = 'btn-ghost li-open-btn';
        bUp.textContent = '↑ Reparar';
        bUp.disabled = curIdx >= maxIdx;
        bUp.addEventListener('click', function () {
          if (curIdx >= maxIdx) return;
          it.atualDado = durabilidadePasso(it.atualDado, it.maxDado, 1);
          saveDurabilidade();
          renderDurabilidade();
        });
        acts.appendChild(bDown);
        acts.appendChild(bUp);
        if (curIdx < maxIdx) {
          var bFull = document.createElement('button');
          bFull.type = 'button';
          bFull.className = 'btn-ghost li-open-btn';
          bFull.textContent = 'Restaurar';
          bFull.addEventListener('click', function () {
            it.atualDado = it.maxDado;
            saveDurabilidade();
            renderDurabilidade();
          });
          acts.appendChild(bFull);
        }
        if (curIdx === 0 && it.snap) {
          var bFix = document.createElement('button');
          bFix.type = 'button';
          bFix.className = 'btn-ghost btn-strong li-open-btn';
          bFix.textContent = 'Consertar na Forja';
          bFix.title = 'Abre este item na Forja já no modo Consertar quebrado (p. 173)';
          bFix.addEventListener('click', function () {
            var parsed = decodeJsonB64(it.snap);
            if (!linkDesteApp(parsed)) return;
            var keep = {
              nivelForjador: state.nivelForjador,
              arquetipoForjador: state.arquetipoForjador,
              modoProgressao: state.modoProgressao,
              modIntForjador: state.modIntForjador,
              arquetiposExtras: state.arquetiposExtras,
              arquetipoDuplo: state.arquetipoDuplo
            };
            state = typeof mergeEstado === 'function' ? mergeEstado(parsed) : Object.assign(JSON.parse(JSON.stringify(DEFAULTS)), parsed);
            Object.assign(state, keep);
            state.oficina = 'forja';
            state.modo = 'conserto';
            saveState();
            hydrateForm();
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
            showToast(it.nome + ' aberto na Forja em modo Consertar quebrado.');
          });
          acts.appendChild(bFix);
        }
      }

      var bOleo = document.createElement('button');
      bOleo.type = 'button';
      bOleo.className = 'btn-ghost li-open-btn';
      bOleo.textContent = oleoD > 0 ? 'Renovar Óleo' : 'Óleo (7d)';
      bOleo.title = 'Aplica proteção de Óleo de Linhaça por 7 dias (p. 149)';
      bOleo.addEventListener('click', function () {
        it.oleoDias = 7;
        saveDurabilidade();
        renderDurabilidade();
        showToast('Óleo de Linhaça aplicado em ' + it.nome + ' (7 dias).');
      });
      acts.appendChild(bOleo);

      var manutDetEl = document.getElementById('manut-grupo-details');
      if (manutDetEl && !manutDetEl.hidden) {
        var bMan = document.createElement('button');
        bMan.type = 'button';
        bMan.className = 'btn-ghost li-open-btn';
        bMan.textContent = '+ Manut.';
        bMan.title = 'Enviar este item para Manutenção Diária no Grupo';
        bMan.addEventListener('click', function () {
          manutDetEl.open = true;
          var mInp = document.getElementById('manut-item-nome');
          if (mInp) {
            mInp.value = it.nome;
            mInp.focus();
          }
          manutDetEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
          showToast(it.nome + ' enviado para Manutenção Diária.');
        });
        acts.appendChild(bMan);
      }

      var bSint = document.createElement('button');
      bSint.type = 'button';
      bSint.className = 'btn-ghost li-open-btn';
      bSint.textContent = estaSintonizado ? 'Dessintonizar' : 'Sintonizar';
      bSint.title = 'Liga este item ao Rastreador de Sintonização (p. 129)';
      bSint.addEventListener('click', function () {
        alternarSintonizacaoArsenal(it);
      });
      acts.appendChild(bSint);

      if (it.snap) {
        var bCard = document.createElement('button');
        bCard.type = 'button';
        bCard.className = 'btn-ghost li-open-btn';
        bCard.textContent = 'Cartão PNG';
        bCard.addEventListener('click', function () {
          var parsedCard = decodeJsonB64(it.snap);
          if (!linkDesteApp(parsedCard)) { showToast('Este item não tem dados salvos para gerar o cartão.'); return; }
          if (typeof abrirCartaoDeSnapshot === 'function') abrirCartaoDeSnapshot(parsedCard, it.nome, bCard);
        });
        acts.appendChild(bCard);
      }

      var temEfeitos = !!(it.efeitos && it.efeitos.trim());
      var bEfeitos = document.createElement('button');
      bEfeitos.type = 'button';
      bEfeitos.className = 'btn-ghost' + (temEfeitos ? ' btn-strong' : '') + ' li-open-btn';
      bEfeitos.textContent = temEfeitos ? 'Ver efeitos' : 'Efeitos';
      bEfeitos.title = 'Abrir ficha de efeitos, encantamentos e descrição completa deste item (até 25.000 caracteres)';
      bEfeitos.addEventListener('click', function () {
        abrirModalEfeitosArsenal(it);
      });
      acts.appendChild(bEfeitos);

      var bVender = document.createElement('button');
      bVender.type = 'button';
      bVender.className = 'btn-ghost li-open-btn';
      bVender.textContent = 'Vender';
      bVender.addEventListener('click', function () {
        arsenalVendendoId = arsenalVendendoId === it.id ? null : it.id;
        renderDurabilidade();
      });
      acts.appendChild(bVender);

      var bEditar = document.createElement('button');
      bEditar.type = 'button';
      bEditar.className = 'btn-ghost li-open-btn';
      bEditar.textContent = 'Editar';
      bEditar.title = 'Peso e origem';
      bEditar.addEventListener('click', function () {
        arsenalEditandoId = arsenalEditandoId === it.id ? null : it.id;
        renderDurabilidade();
      });
      acts.appendChild(bEditar);

      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn-remove';
      rmBtn.innerHTML = ICON_X;
      rmBtn.setAttribute('aria-label', 'Remover ' + it.nome + ' do Arsenal');
      rmBtn.addEventListener('click', function () {
        var rem = itensDurabilidade.splice(idx, 1)[0];
        saveDurabilidade();
        renderDurabilidade();
        showToast('Item removido do Arsenal: ' + rem.nome, 'Desfazer', function () {
          itensDurabilidade.splice(idx, 0, rem);
          saveDurabilidade();
          renderDurabilidade();
        });
      });
      acts.appendChild(rmBtn);
      head.appendChild(title);
      head.appendChild(acts);
      card.appendChild(head);
      if (arsenalVendendoId === it.id) card.appendChild(formVendaArsenal(it, idx));
      if (arsenalEditandoId === it.id) card.appendChild(formEdicaoArsenal(it));
      durListEl.appendChild(card);
    });
  }

  if (durAddBtn) {
    durAddBtn.addEventListener('click', function () {
      var nome = (durNomeEl && durNomeEl.value ? durNomeEl.value : '').trim();
      if (!nome) { showToast('Informe o nome do item para acompanhar a durabilidade.'); return; }
      var dado = durDadoEl ? durDadoEl.value : 'd8';
      var pesoTxt = durPesoEl && durPesoEl.value !== '' ? durPesoEl.value : null;
      itensDurabilidade.push(novoItemArsenal({
        nome: nome, maxDado: dado, atualDado: dado,
        pesoKg: pesoTxt != null ? num(pesoTxt.replace(',', '.'), null) : null,
        origem: durOrigemEl ? durOrigemEl.value : ''
      }));
      if (durNomeEl) durNomeEl.value = '';
      if (durPesoEl) durPesoEl.value = '';
      if (durOrigemEl) durOrigemEl.value = '';
      saveDurabilidade();
      renderDurabilidade();
      showToast('Item registrado no Arsenal: ' + nome + ' (' + dado + ').');
    });
  }
  if (durImportBtn) {
    durImportBtn.addEventListener('click', function () {
      var props = forjaItemProps(state);
      if (!props || !props.dureza) {
        showToast('Escolha um equipamento e ao menos um material do Guia na Forja para importar.');
        return;
      }
      var mats = (state.materials || []).map(function (m) {
        var db = m.materialId ? materialById(m.materialId) : null;
        return db ? db.nome : (m.name || '').trim();
      }).filter(Boolean);
      var nome = (state.equipNome || 'Item da Forja') + (mats.length ? ' de ' + mats.join(' + ') : '');
      var snapAtual = typeof encodeShareState === 'function' ? encodeShareState() : '';
      var pesoForja = typeof forjaPeso === 'function' ? forjaPeso(state) : null;
      itensDurabilidade.push(novoItemArsenal({
        nome: nome, maxDado: props.dureza, atualDado: props.dureza, snap: snapAtual,
        pesoKg: pesoForja ? pesoForja.finalKg : null, origem: 'Forjado'
      }));
      saveDurabilidade();
      renderDurabilidade();
      showToast('Importado da Forja: ' + nome + ' (' + props.dureza + ').');
    });
  }
  if (durRepararTodosBtn) {
    durRepararTodosBtn.addEventListener('click', function () {
      var prev = JSON.stringify(itensDurabilidade);
      var reparados = 0;
      itensDurabilidade.forEach(function (it) {
        if (it.maxDado !== '∞' && it.atualDado !== it.maxDado) {
          it.atualDado = it.maxDado;
          reparados++;
        }
      });
      if (!reparados) return;
      saveDurabilidade();
      renderDurabilidade();
      showToast(reparados + (reparados === 1 ? ' item restaurado ao máximo.' : ' itens restaurados ao máximo.'), 'Desfazer', function () {
        itensDurabilidade = JSON.parse(prev);
        saveDurabilidade();
        renderDurabilidade();
      });
    });
  }
  if (durFilterEl) durFilterEl.addEventListener('input', renderDurabilidade);
  Array.prototype.forEach.call(document.querySelectorAll('#dur-filter-chips [data-durf]'), function (btn) {
    btn.addEventListener('click', function () {
      durFiltroStatus = btn.getAttribute('data-durf') || 'todos';
      Array.prototype.forEach.call(document.querySelectorAll('#dur-filter-chips [data-durf]'), function (b) {
        var on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderDurabilidade();
    });
  });
  renderDurabilidade();

  // Modal de Efeitos / Ficha longa do item no Arsenal (até 25.000 caracteres com Markdown)
  var arsEfDialog = document.getElementById('arsenal-efeitos-dialog');
  var arsEfTitle = document.getElementById('arsenal-ef-title');
  var arsEfSub = document.getElementById('arsenal-ef-sub');
  var arsEfClose = document.getElementById('arsenal-ef-close');
  var arsEfToolbar = document.getElementById('arsenal-ef-toolbar');
  var arsEfTexto = document.getElementById('arsenal-ef-texto');
  var arsEfPreview = document.getElementById('arsenal-ef-preview');
  var arsEfPreviewBtn = document.getElementById('arsenal-ef-preview-btn');
  var arsEfChars = document.getElementById('arsenal-ef-chars');
  var arsEfCopyBtn = document.getElementById('arsenal-ef-copy-btn');
  var arsEfClearBtn = document.getElementById('arsenal-ef-clear-btn');
  var arsEfSaveBtn = document.getElementById('arsenal-ef-save-btn');
  var arsEfItemId = null;

  var arsEfEditorCtrl = typeof ligarEditorNotas === 'function' ? ligarEditorNotas({
    textarea: arsEfTexto,
    toolbar: arsEfToolbar,
    preview: arsEfPreview,
    toggleBtn: arsEfPreviewBtn
  }) : null;

  function _arsEfAtualizarContador() {
    var len = arsEfTexto ? arsEfTexto.value.length : 0;
    if (arsEfChars) arsEfChars.textContent = len.toLocaleString('pt-BR') + ' / 25.000 caracteres';
    if (arsEfClearBtn) arsEfClearBtn.hidden = len === 0;
  }

  function _arsEfItemAtual() {
    if (!arsEfItemId) return null;
    for (var i = 0; i < itensDurabilidade.length; i++) {
      if (itensDurabilidade[i].id === arsEfItemId) return itensDurabilidade[i];
    }
    return null;
  }

  function abrirModalEfeitosArsenal(it) {
    if (!arsEfDialog || !it) return;
    arsEfItemId = it.id;
    if (arsEfTitle) arsEfTitle.textContent = it.nome;
    var subPartes = [ARSENAL_ROTULOS[estadoArsenal(it)]];
    if (it.maxDado) subPartes.push(it.maxDado === '∞' ? '∞ Indestrutível' : ('Durabilidade ' + (it.atualDado || it.maxDado)));
    if (it.origem) subPartes.push(it.origem);
    if (arsEfSub) arsEfSub.textContent = subPartes.join(' · ');
    if (arsEfTexto) arsEfTexto.value = it.efeitos || '';
    _arsEfAtualizarContador();
    var temTexto = !!(it.efeitos && it.efeitos.trim());
    if (arsEfEditorCtrl) arsEfEditorCtrl.setModoPreview(temTexto);
    if (!arsEfDialog.open) arsEfDialog.showModal();
    if (!temTexto && arsEfTexto) setTimeout(function () { arsEfTexto.focus(); }, 20);
  }

  function fecharModalEfeitosArsenal() {
    if (arsEfDialog && arsEfDialog.open) arsEfDialog.close();
  }

  if (arsEfTexto) arsEfTexto.addEventListener('input', _arsEfAtualizarContador);
  if (arsEfClose) arsEfClose.addEventListener('click', fecharModalEfeitosArsenal);
  if (arsEfDialog) {
    arsEfDialog.addEventListener('click', function (ev) {
      if (ev.target === arsEfDialog) fecharModalEfeitosArsenal();
    });
  }
  if (arsEfCopyBtn) {
    arsEfCopyBtn.addEventListener('click', function () {
      var txt = arsEfTexto ? arsEfTexto.value.trim() : '';
      if (!txt) { showToast('Nenhum efeito escrito para copiar.'); return; }
      copiarTexto(txt).then(function () {
        morphBtn(arsEfCopyBtn, ICON_CHECK + ' Copiado');
        showToast('Efeitos copiados.');
      }, function () {
        showToast('Não consegui copiar automaticamente neste navegador.');
      });
    });
  }
  if (arsEfSaveBtn) {
    arsEfSaveBtn.addEventListener('click', function () {
      var it = _arsEfItemAtual();
      if (!it || !arsEfTexto) return;
      var novo = arsEfTexto.value.slice(0, 25000);
      if (novo.trim()) it.efeitos = novo;
      else delete it.efeitos;
      saveDurabilidade();
      renderDurabilidade();
      if (arsEfEditorCtrl && novo.trim()) arsEfEditorCtrl.setModoPreview(true);
      showToast('Efeitos salvos em ' + it.nome + '.');
    });
  }
  if (arsEfClearBtn) {
    arsEfClearBtn.addEventListener('click', function () {
      var it = _arsEfItemAtual();
      if (!it || !arsEfTexto) return;
      var anterior = it.efeitos || '';
      arsEfTexto.value = '';
      delete it.efeitos;
      _arsEfAtualizarContador();
      if (arsEfEditorCtrl) arsEfEditorCtrl.setModoPreview(false);
      saveDurabilidade();
      renderDurabilidade();
      showToast('Efeitos limpos em ' + it.nome + '.', 'Desfazer', function () {
        if (anterior) it.efeitos = anterior;
        saveDurabilidade();
        renderDurabilidade();
        if (arsEfItemId === it.id && arsEfTexto) {
          arsEfTexto.value = anterior;
          _arsEfAtualizarContador();
          if (arsEfEditorCtrl) arsEfEditorCtrl.setModoPreview(!!anterior.trim());
        }
      });
    });
  }

