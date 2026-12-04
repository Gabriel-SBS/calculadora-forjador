  var SITE_URL = 'https://gabriel-sbs.github.io/calculadora-forjador/';
  var TIPO_NOME = { arma: 'Arma', armadura: 'Armadura', municao: 'Munição', polvora: 'Pólvora' };

  function fmtHorasForjador(h) {
    if (h == null || !isFinite(h)) return '';
    var hDia = getHorasDiaTrabalho();
    var dias = Math.ceil(h / hDia);
    return fmt(h) + 'h (' + dias + (dias === 1 ? ' dia' : ' dias') + ' de ' + hDia + 'h)';
  }
  function fmtMod(m) { return (m >= 0 ? '+' : '−') + Math.abs(m); }

  function resumoAtual() {
    var snap = encodeShareState();
    if (state.oficina === 'arcano') {
      var ra = typeof resumoArcanoAtual === 'function' ? resumoArcanoAtual() : null;
      if (ra) ra.snap = snap;
      return ra;
    }
    if (state.oficina === 'bombas') {
      var rb = resumoBombaAtual();
      if (rb) rb.snap = snap;
      return rb;
    }
    if (state.oficina === 'herbalismo') {
      var rh = resumoHerbalAtual();
      if (rh) rh.snap = snap;
      return rh;
    }
    var c = calculate();
    if (emptyReason(c)) return null;
    var soModMun = !!(c.modMun && c.modMun.existente);
    var props = soModMun ? null : itemProps();
    var w = state.tipoItem === 'polvora' || soModMun ? null : calcItemWeight();
    var mats = state.tipoItem === 'polvora' || soModMun ? [] : state.materials
      .filter(function (m) { return m.name || m.materialId; })
      .map(function (m) {
        var db = m.materialId ? materialById(m.materialId) : null;
        return (db ? db.nome : m.name) + (m.tier ? ' (' + m.tier + ')' : '');
      });
    return {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      oficina: 'forja',
      nome: state.equipNome || (TIPO_NOME[state.tipoItem] || 'Item') + ' (PDE ' + fmt(num(state.pde, 0)) + ')',
      mats: mats,
      mods: state.tipoItem === 'municao'
        ? (MUNICAO_MODS[state.municaoMod] ? [MUNICAO_MODS[state.municaoMod][0] + ' (' + Math.max(1, Math.floor(num(state.municaoModQtd, 5))) + ')'] : [])
        : (state.mods || []).map(function (i) { return MODS_DB[i] && MODS_DB[i][0]; }).filter(Boolean),
      valor: c.final,
      venda: state.modo === 'vendido',
      conserto: state.modo === 'conserto',
      excalibur: !!(state.excalibur && state.tipoItem === 'arma'),
      horas: lastForjadorHoras,
      dureza: props && state.mostrarDureza ? props.dureza : null,
      mod: props ? props.mod : null,
      pesoKg: w ? w.finalKg : null,
      snap: snap,
      obra: !!(props && props.obra),
      pressa: !!state.pressa,
      rende: soModMun || state.modo === 'conserto' ? '' : state.tipoItem === 'municao' ? '2d4 unidades' : state.tipoItem === 'polvora' ? '1d4 unidades' : ''
    };
  }

  function linhaTitulo(r) {
    return r.nome + (r.excalibur ? ' [Excalibur]' : '') + (r.mats && r.mats.length ? ' de ' + r.mats.join(' + ') : '');
  }

  function textoResumo(r) {
    var q = Math.max(1, r.qtd || 1);
    var prefixDone = r.feito ? '[✓] ' : '';
    var qPrefix = q > 1 ? q + '× ' : '';
    var valorTotal = (r.valor || 0) * q;
    var horasTotal = r.horas != null ? r.horas * q : null;
    if (r.oficina === 'arcano') {
      var la = [prefixDone + qPrefix + r.nome];
      la.push('Custo: ' + fmtMoeda(valorTotal));
      if (horasTotal != null) la.push('Tempo: ' + fmtHorasForjador(horasTotal));
      if (r.detalhes) la.push(r.detalhes);
      return la.join('\n');
    }
    if (r.oficina === 'bombas') {
      var lb = [prefixDone + qPrefix + r.nome];
      lb.push((r.venda ? 'Preço de venda: ' : 'Custo: ') + fmtMoeda(valorTotal) + (r.rende ? ' (' + r.rende + ')' : ''));
      if (horasTotal != null) lb.push('Tempo: ' + fmtHorasForjador(horasTotal));
      if (r.detalhes) lb.push(r.detalhes);
      if (r.receita) lb.push('Receita: ' + r.receita);
      return lb.join('\n');
    }
    if (r.oficina === 'herbalismo') {
      var lh = [prefixDone + qPrefix + r.nome];
      lh.push((r.venda ? 'Preço de venda: ' : 'Custo: ') + fmtMoeda(valorTotal) + (r.rende ? ' (rende ' + r.rende + ')' : ''));
      if (horasTotal != null) lh.push('Tempo: ' + fmt(horasTotal) + 'h');
      if (r.detalhes) lh.push(r.detalhes);
      return lh.join('\n');
    }
    var linhas = [prefixDone + qPrefix + linhaTitulo(r)];
    var prefixo = r.conserto ? 'Custo para consertar: ' : r.venda ? 'Preço de venda: ' : 'Custo para forjar: ';
    linhas.push(prefixo + fmtMoeda(valorTotal) + (r.rende ? ' (rende ' + r.rende + ')' : ''));
    if (horasTotal != null) linhas.push('Tempo do Forjador: ' + fmtHorasForjador(horasTotal));
    var props = [];
    var tags = [r.obra ? 'Obra-Prima' : '', r.pressa ? 'Pressa' : ''].filter(Boolean);
    if (r.mod != null) props.push('Modificador ' + fmtMod(r.mod) + (tags.length ? ' (' + tags.join(', ') + ')' : ''));
    if (r.dureza) props.push('Dureza ' + r.dureza);
    if (r.pesoKg != null) props.push('Peso ' + fmtKg(r.pesoKg));
    if (props.length) linhas.push(props.join(' · '));
    if (r.mods && r.mods.length) linhas.push('Modificações: ' + r.mods.join(', '));
    return linhas.join('\n');
  }

  function copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texto);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = texto;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) resolve(); else reject(new Error('copy'));
    });
  }

  function morphBtn(btn, confirmedHtml) {
    if (!btn) return;
    if (!btn._origHtml) btn._origHtml = btn.innerHTML;
    clearTimeout(btn._morphTimer);
    clearTimeout(btn._revertTimer);
    btn.classList.add('is-morphing');
    btn._morphTimer = setTimeout(function () {
      btn.innerHTML = confirmedHtml;
      btn.classList.remove('is-morphing');
      btn.classList.add('is-confirmed');
    }, 95);
    btn._revertTimer = setTimeout(function () {
      btn.classList.add('is-morphing');
      setTimeout(function () {
        btn.innerHTML = btn._origHtml;
        btn.classList.remove('is-morphing', 'is-confirmed');
      }, 95);
    }, 1500);
  }

  var copyBtnEl = document.getElementById('copy-btn');
  copyBtnEl.addEventListener('click', function () {
    var r = resumoAtual();
    if (!r) return;
    copiarTexto(textoResumo(r) + '\n' + SITE_URL).then(function () {
      morphBtn(copyBtnEl, ICON_CHECK + ' Copiado');
      showToast('Resultado copiado. É só colar no chat da mesa.');
    }, function () {
      showToast('Não consegui copiar automaticamente neste navegador.');
    });
  });

  var shareBtnEl = document.getElementById('share-btn');
  if (shareBtnEl) {
    shareBtnEl.addEventListener('click', function () {
      var r = resumoAtual();
      if (!r) return;
      var base = (window.location.protocol === 'http:' || window.location.protocol === 'https:')
        ? window.location.origin + window.location.pathname
        : SITE_URL;
      var url = base + '?s=' + encodeShareState();
      copiarTexto(url).then(function () {
        morphBtn(shareBtnEl, ICON_CHECK + ' Link copiado');
        showToast('Link da receita copiado. Quem abrir vê esta conta preenchida.');
      }, function () {
        showToast('Não consegui copiar o link automaticamente neste navegador.');
      });
    });
  }

  // Lista da sessão (itens salvos, quantidades e totais)
  var LISTA_KEY = 'forjador-lista-v1';
  var listaSection = document.getElementById('lista-section');
  var listaItemsEl = document.getElementById('lista-items');
  var listaTotalEl = document.getElementById('lista-total');
  var lista = [];
  try { lista = JSON.parse(localStorage.getItem(LISTA_KEY) || '[]'); } catch (e) { lista = []; }
  if (!Array.isArray(lista)) lista = [];

  function salvarLista() {
    safeStorageSet(LISTA_KEY, JSON.stringify(lista));
  }
  function totaisLista() {
    var po = 0, horas = 0, semTempo = 0, pendPo = 0, pendHoras = 0, feitasHoras = 0, feitos = 0, totalQtd = 0, kg = 0, pendKg = 0;
    lista.forEach(function (r) {
      var q = Math.max(1, r.qtd || 1);
      var v = (r.valor || 0) * q;
      var h = r.horas != null ? r.horas * q : null;
      var hf = h != null ? Math.min(h, Math.max(0, num(r.horasFeitas, 0))) : 0;
      var w = r.pesoKg != null ? r.pesoKg * q : 0;
      po += v;
      kg += w;
      totalQtd += q;
      if (h != null) {
        horas += h;
        feitasHoras += r.feito ? h : hf;
      } else {
        semTempo++;
      }
      if (r.feito) {
        feitos++;
      } else {
        pendPo += v;
        pendKg += w;
        if (h != null) pendHoras += Math.max(0, h - hf);
      }
    });
    return { po: po, horas: horas, semTempo: semTempo, pendPo: pendPo, pendHoras: pendHoras, feitasHoras: feitasHoras, feitos: feitos, totalQtd: totalQtd, kg: kg, pendKg: pendKg };
  }

  function renderLista() {
    listaSection.hidden = !lista.length;
    listaItemsEl.innerHTML = '';
    lista.forEach(function (r, idx) {
      var q = Math.max(1, r.qtd || 1);
      var li = document.createElement('li');
      li.className = 'lista-item' + (r.feito ? ' is-done' : '');

      var chk = document.createElement('button');
      chk.type = 'button';
      chk.className = 'li-check';
      chk.innerHTML = ICON_CHECK;
      chk.setAttribute('aria-pressed', r.feito ? 'true' : 'false');
      chk.setAttribute('aria-label', (r.feito ? 'Desmarcar ' : 'Marcar como fabricado: ') + r.nome);
      chk.title = r.feito ? 'Já fabricado (clique para reabrir)' : 'Marcar como fabricado';
      chk.addEventListener('click', function () {
        r.feito = !r.feito;
        salvarLista();
        renderLista();
      });

      var info = document.createElement('div');
      info.className = 'li-info';
      var nome = document.createElement('span');
      nome.className = 'li-nome';
      var ofi = r.oficina || 'forja';
      var tag = document.createElement('span');
      tag.className = 'li-tag li-tag-' + ofi;
      tag.textContent = ofi === 'arcano'
        ? (r.subtipo === 'transmutar' ? 'Alquimia' : 'Arcano')
        : ofi === 'bombas'
          ? (r.subtipo === 'municao' ? 'Munição' : r.subtipo === 'polvora' ? 'Pólvora' : 'Bomba')
          : ofi === 'herbalismo' ? 'Herbal' : 'Forja';
      nome.appendChild(tag);
      nome.appendChild(document.createTextNode(r.nome + (r.mod != null ? ' ' + fmtMod(r.mod) : '')));
      var sub = document.createElement('span');
      sub.className = 'li-sub';
      if (ofi === 'arcano' || ofi === 'bombas' || ofi === 'herbalismo') {
        sub.textContent = [r.rende ? 'rende ' + r.rende : '', r.detalhes || ''].filter(Boolean).join(' · ');
      } else {
        sub.textContent = [r.excalibur ? 'Excalibur' : '', (r.mats || []).join(' + '), r.obra ? 'Obra-Prima' : '', r.pressa ? 'Pressa' : '', (r.mods || []).length ? r.mods.length + (r.mods.length === 1 ? ' modificação' : ' modificações') : '', r.rende ? 'rende ' + r.rende : '']
          .filter(Boolean).join(' · ');
      }
      var qtyWrap = document.createElement('div');
      qtyWrap.className = 'li-qty';
      var btnDec = document.createElement('button');
      btnDec.type = 'button';
      btnDec.className = 'li-qty-btn';
      btnDec.textContent = '−';
      btnDec.disabled = q <= 1;
      btnDec.setAttribute('aria-label', 'Diminuir quantidade de ' + r.nome);
      btnDec.addEventListener('click', function () {
        if ((r.qtd || 1) <= 1) return;
        r.qtd = (r.qtd || 1) - 1;
        salvarLista();
        renderLista();
      });
      var qtyVal = document.createElement('span');
      qtyVal.className = 'li-qty-val';
      qtyVal.textContent = q + '×';
      var btnInc = document.createElement('button');
      btnInc.type = 'button';
      btnInc.className = 'li-qty-btn';
      btnInc.textContent = '+';
      btnInc.setAttribute('aria-label', 'Aumentar quantidade de ' + r.nome);
      btnInc.addEventListener('click', function () {
        r.qtd = Math.min(99, (r.qtd || 1) + 1);
        salvarLista();
        renderLista();
      });
      qtyWrap.appendChild(btnDec);
      qtyWrap.appendChild(qtyVal);
      qtyWrap.appendChild(btnInc);
      if (r.snap) {
        var btnOpen = document.createElement('button');
        btnOpen.type = 'button';
        btnOpen.className = 'btn-ghost li-open-btn';
        btnOpen.textContent = 'Abrir';
        btnOpen.title = 'Recarregar este item na calculadora mantendo seu perfil atual';
        btnOpen.addEventListener('click', function () {
          var parsed = decodeJsonB64(r.snap);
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
          saveState();
          hydrateForm();
          window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
          showToast(r.nome + ' carregado na calculadora.');
        });
        qtyWrap.appendChild(btnOpen);
        var btnCardItem = document.createElement('button');
        btnCardItem.type = 'button';
        btnCardItem.className = 'btn-ghost li-open-btn';
        btnCardItem.textContent = 'Cartão';
        btnCardItem.title = 'Gerar Cartão PNG deste item sem alterar a conta atual';
        btnCardItem.addEventListener('click', function () {
          var parsed = decodeJsonB64(r.snap);
          if (!linkDesteApp(parsed)) return;
          if (typeof abrirCartaoDeSnapshot === 'function') {
            abrirCartaoDeSnapshot(parsed, linhaTitulo(r), btnCardItem);
          }
        });
        qtyWrap.appendChild(btnCardItem);
      }
      var btnCopyItem = document.createElement('button');
      btnCopyItem.type = 'button';
      btnCopyItem.className = 'btn-ghost li-open-btn';
      btnCopyItem.textContent = 'Copiar';
      btnCopyItem.title = 'Copiar apenas este item para o chat';
      btnCopyItem.addEventListener('click', function () {
        copiarTexto(textoResumo(r)).then(function () {
          showToast(r.nome + ' copiado.');
        }, function () {
          showToast('Não consegui copiar automaticamente.');
        });
      });
      qtyWrap.appendChild(btnCopyItem);

      if (!r.feito) {
        var btnConcluir = document.createElement('button');
        btnConcluir.type = 'button';
        btnConcluir.className = 'btn-ghost btn-strong li-open-btn';
        btnConcluir.textContent = 'Concluir';
        btnConcluir.title = 'Marca como pronto e aplica Carteira, Estoques disponíveis e Durabilidade';
        btnConcluir.addEventListener('click', function () {
          concluirItensListaIntegrado([r]);
        });
        qtyWrap.appendChild(btnConcluir);
      }

      if (!r.feito && r.horas != null) {
        var btnDtItem = document.createElement('button');
        btnDtItem.type = 'button';
        btnDtItem.className = 'btn-ghost li-open-btn';
        btnDtItem.textContent = '+4h';
        btnDtItem.title = 'Avançar 4h de trabalho neste item específico';
        btnDtItem.addEventListener('click', function () {
          var prev = JSON.stringify(lista);
          var tot = r.horas * Math.max(1, r.qtd || 1);
          var ja = Math.max(0, num(r.horasFeitas, 0));
          r.horasFeitas = +Math.min(tot, ja + 4).toFixed(2);
          if (r.horasFeitas >= tot - 0.001) {
            r.horasFeitas = tot;
            r.feito = true;
          }
          salvarLista();
          renderLista();
          showToast('+4h aplicadas em ' + r.nome + (r.feito ? ' (concluído!)' : '') + '.', 'Desfazer', function () {
            lista = JSON.parse(prev);
            salvarLista();
            renderLista();
          });
        });
        qtyWrap.appendChild(btnDtItem);
      }

      info.appendChild(nome);
      if (sub.textContent) info.appendChild(sub);
      info.appendChild(qtyWrap);

      var nums = document.createElement('div');
      nums.className = 'li-nums';
      var v = document.createElement('span');
      v.className = 'li-valor';
      v.textContent = fmtMoeda((r.valor || 0) * q) + (r.conserto ? ' (conserto)' : r.venda ? ' (venda)' : '');
      var h = document.createElement('span');
      h.className = 'li-horas';
      var hTotal = r.horas != null ? r.horas * q : null;
      var hFeitas = hTotal != null ? Math.min(hTotal, Math.max(0, num(r.horasFeitas, 0))) : 0;
      h.textContent = hTotal != null ? fmt(hTotal) + 'h' : 'tempo: Mestre';
      nums.appendChild(v);
      nums.appendChild(h);
      if (!r.feito && hTotal != null && hFeitas > 0) {
        var progEl = document.createElement('span');
        progEl.className = 'li-prog';
        progEl.textContent = fmt(hFeitas) + '/' + fmt(hTotal) + 'h (faltam ' + fmt(Math.max(0, hTotal - hFeitas)) + 'h)';
        nums.appendChild(progEl);
      }
      var rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'btn-remove';
      rm.innerHTML = ICON_X;
      rm.setAttribute('aria-label', 'Tirar ' + r.nome + ' da lista');
      rm.addEventListener('click', function () {
        if (li.classList.contains('is-leaving')) return;
        function doRemoveItem() {
          var removido = lista.splice(idx, 1)[0];
          salvarLista();
          renderLista();
          showToast(removido.nome + ' saiu da lista.', 'Desfazer', function () {
            lista.splice(Math.min(idx, lista.length), 0, removido);
            salvarLista();
            renderLista();
          });
        }
        if (reduceMotion) { doRemoveItem(); return; }
        li.classList.add('is-leaving');
        setTimeout(doRemoveItem, 145);
      });
      li.appendChild(chk);
      li.appendChild(info);
      li.appendChild(nums);
      li.appendChild(rm);
      listaItemsEl.appendChild(li);
    });
    var t = totaisLista();
    var dtBar = document.getElementById('lista-downtime-bar');
    var dtReset = document.getElementById('lista-dt-reset');
    if (dtBar) dtBar.hidden = !(t.pendHoras > 0 || t.feitasHoras > 0);
    if (dtReset) dtReset.hidden = !lista.some(function (r) { return !r.feito && num(r.horasFeitas, 0) > 0; });
    var clearDoneBtnEl = document.getElementById('lista-clear-done-btn');
    if (clearDoneBtnEl) clearDoneBtnEl.hidden = t.feitos === 0;
    var pendentesCount = lista.length - t.feitos;
    var concluirTodosBtnEl = document.getElementById('lista-concluir-todos-btn');
    if (concluirTodosBtnEl) concluirTodosBtnEl.hidden = pendentesCount < 2;
    listaTotalEl.innerHTML = '';
    var tl = document.createElement('span');
    tl.className = 'lt-label';
    tl.textContent = 'Total · ' + t.totalQtd + (t.totalQtd === 1 ? ' item' : ' itens') + (t.kg > 0 ? ' · ' + fmtKg(t.kg) : '');
    var tv = document.createElement('span');
    tv.className = 'lt-valor';
    tv.textContent = fmtMoeda(t.po);
    var th = document.createElement('span');
    th.className = 'lt-horas';
    th.textContent = (t.horas ? fmtHorasForjador(t.horas) + ' de trabalho, um item após o outro' : '') +
      (t.semTempo ? (t.horas ? ' · ' : '') + t.semTempo + ' sem tempo definido' : '');
    listaTotalEl.appendChild(tl);
    listaTotalEl.appendChild(tv);
    if (th.textContent) listaTotalEl.appendChild(th);
    if (t.feitos > 0 || (t.feitasHoras > 0 && t.pendHoras > 0)) {
      var tp = document.createElement('span');
      tp.className = 'lt-pend';
      tp.textContent = t.feitos === lista.length
        ? 'Todos os itens marcados como fabricados.'
        : 'Pendente (' + pendentesCount + '): ' + fmtMoeda(t.pendPo) +
          (t.pendHoras ? ' · ' + fmtHorasForjador(t.pendHoras) + ' restantes' : '') +
          (t.pendKg > 0 ? ' · ' + fmtKg(t.pendKg) : '');
      listaTotalEl.appendChild(tp);
    }
    if (pendentesCount > 0 && typeof carteira !== 'undefined' && carteira && typeof calcPendenteListaPc === 'function') {
      var pendNet = calcPendenteListaPc();
      var saldoCartPc = carteiraParaPc(carteira);
      if (pendNet.netPc < 0 && Math.abs(pendNet.netPc) > saldoCartPc) {
        var faltamCart = Math.abs(pendNet.netPc) - saldoCartPc;
        var tWarn = document.createElement('span');
        tWarn.className = 'lt-pend';
        tWarn.textContent = 'Carteira: faltam ' + fmtMoeda(faltamCart / 100) + ' para quitar os itens pendentes.';
        listaTotalEl.appendChild(tWarn);
      }
    }
    if (typeof renderListaComprasHerbal === 'function') renderListaComprasHerbal();
    if (typeof renderCarteiraAcoes === 'function') renderCarteiraAcoes();
  }

  function decodificarEstadoItemLista(r) {
    if (!r || !r.snap) return null;
    var parsed = decodeJsonB64(r.snap);
    if (!linkDesteApp(parsed)) return null;
    var keep = {
      nivelForjador: state.nivelForjador,
      arquetipoForjador: state.arquetipoForjador,
      modoProgressao: state.modoProgressao,
      modIntForjador: state.modIntForjador,
      arquetiposExtras: state.arquetiposExtras,
      arquetipoDuplo: state.arquetipoDuplo
    };
    var st = typeof mergeEstado === 'function' ? mergeEstado(parsed) : Object.assign(JSON.parse(JSON.stringify(DEFAULTS)), parsed);
    return Object.assign(st, keep);
  }

  // opcoes.prevLista: foto da Lista para o Desfazer (o Planejador grava as
  // horas parciais antes e quer que o Desfazer volte tudo junto).
  function concluirItensListaIntegrado(itensAlvo, opcoes) {
    var pends = (itensAlvo || []).filter(function (r) { return r && !r.feito; });
    if (!pends.length) return false;
    var statesPorId = {};
    pends.forEach(function (r) {
      if (r.id) statesPorId[r.id] = decodificarEstadoItemLista(r);
    });
    var recursos = {
      carteira: typeof carteira !== 'undefined' ? carteira : { po: 0, pp: 0, pc: 0 },
      estoqueMateriais: typeof estoqueMateriais !== 'undefined' ? estoqueMateriais : [],
      estoqueRamos: typeof estoqueRamos !== 'undefined' ? estoqueRamos : null,
      estoquePolvora: typeof estoquePolvora !== 'undefined' ? estoquePolvora : null
    };
    var lote = planejarConclusaoLoteLista(pends, statesPorId, recursos);
    if (!lote.ok) {
      showToast(lote.msg || 'Não foi possível concluir os itens.');
      return false;
    }

    // Snapshot atômico para Desfazer
    var prevLista = opcoes && opcoes.prevLista ? opcoes.prevLista : JSON.stringify(lista);
    var prevCart = typeof carteira !== 'undefined' ? JSON.stringify(carteira) : null;
    var prevEstMat = typeof estoqueMateriais !== 'undefined' ? JSON.stringify(estoqueMateriais) : null;
    var prevEstRamos = typeof estoqueRamos !== 'undefined' ? JSON.stringify(estoqueRamos) : null;
    var prevEstPolv = typeof estoquePolvora !== 'undefined' ? estoquePolvora : null;
    var prevDur = typeof itensDurabilidade !== 'undefined' ? JSON.stringify(itensDurabilidade) : null;

    // Aplica marcação na Lista
    pends.forEach(function (r) {
      var q = Math.max(1, r.qtd || 1);
      r.feito = true;
      if (r.horas != null) r.horasFeitas = +(r.horas * q).toFixed(2);
    });
    salvarLista();

    // Aplica Carteira
    if (lote.totalDeltaPc !== 0 && typeof carteira !== 'undefined' && carteira) {
      carteira.po = lote.novoSaldo.po;
      carteira.pp = lote.novoSaldo.pp;
      carteira.pc = lote.novoSaldo.pc;
      var motivoCart = pends.length === 1
        ? (pends[0].venda ? 'Venda: ' : 'Concluído: ') + pends[0].nome
        : 'Lista concluída (' + pends.length + ' itens)';
      carteira.hist = [{ deltaPc: lote.totalDeltaPc, motivo: motivoCart }].concat(carteira.hist || []).slice(0, 20);
      if (typeof saveCarteira === 'function') saveCarteira();
      if (typeof renderCarteira === 'function') renderCarteira();
    }

    // Aplica Estoque de Matéria-Prima
    if (lote.totalKg > 0 && typeof estoqueMateriais !== 'undefined') {
      estoqueMateriais = lote.novoEstMat;
      if (typeof saveEstoqueMateriais === 'function') saveEstoqueMateriais();
      if (typeof renderEstoqueMateriais === 'function') renderEstoqueMateriais();
    }

    // Aplica Estoque de Ramos (Herbalismo)
    if (lote.totalRamos > 0 && lote.novoEstRamos && typeof estoqueRamos !== 'undefined') {
      estoqueRamos = lote.novoEstRamos;
      if (typeof saveEstoqueRamos === 'function') saveEstoqueRamos();
      if (typeof renderEstoqueRamos === 'function') renderEstoqueRamos();
    }

    // Aplica Estoque de Pólvora (Bombas/Pólvora)
    if (lote.totalPolvoraDelta !== 0 && lote.novoEstPolv != null && typeof estoquePolvora !== 'undefined') {
      estoquePolvora = lote.novoEstPolv;
      if (typeof saveEstoquePolvora === 'function') saveEstoquePolvora();
      if (typeof renderEstoquePolvora === 'function') renderEstoquePolvora(0);
    }

    // Registra novos itens em Durabilidade
    var durAdicionados = 0;
    if (lote.durNovos.length && typeof itensDurabilidade !== 'undefined') {
      lote.durNovos.forEach(function (dn) {
        itensDurabilidade.push(novoItemArsenal(dn));
        durAdicionados++;
      });
      if (typeof saveDurabilidade === 'function') saveDurabilidade();
      if (typeof renderDurabilidade === 'function') renderDurabilidade();
    }

    renderLista();

    var resumoPartes = [];
    if (lote.totalDeltaPc !== 0) {
      resumoPartes.push((lote.totalDeltaPc > 0 ? '+' : '−') + fmtMoeda(Math.abs(lote.totalDeltaPc) / 100));
    }
    if (lote.totalKg > 0) resumoPartes.push('−' + fmtKg(lote.totalKg) + ' do estoque');
    if (lote.totalRamos > 0) resumoPartes.push('−' + lote.totalRamos + (lote.totalRamos === 1 ? ' ramo' : ' ramos'));
    if (lote.totalPolvoraDelta !== 0) {
      resumoPartes.push((lote.totalPolvoraDelta > 0 ? '+' : '−') + Math.abs(lote.totalPolvoraDelta) + ' pólvora');
    }
    if (durAdicionados > 0) {
      resumoPartes.push(durAdicionados === 1 ? 'no Arsenal (' + lote.durNovos[0].maxDado + ')' : durAdicionados + ' no Arsenal');
    }
    var titulo = pends.length === 1 ? 'Concluído: ' + pends[0].nome : pends.length + ' itens concluídos';
    var msg = titulo + (resumoPartes.length ? ' · ' + resumoPartes.join(' · ') : '') + '.';

    showToast(msg, 'Desfazer', function () {
      lista = JSON.parse(prevLista);
      salvarLista();
      if (prevCart != null && typeof carteira !== 'undefined') {
        carteira = JSON.parse(prevCart);
        if (typeof saveCarteira === 'function') saveCarteira();
        if (typeof renderCarteira === 'function') renderCarteira();
      }
      if (prevEstMat != null && typeof estoqueMateriais !== 'undefined') {
        estoqueMateriais = JSON.parse(prevEstMat);
        if (typeof saveEstoqueMateriais === 'function') saveEstoqueMateriais();
        if (typeof renderEstoqueMateriais === 'function') renderEstoqueMateriais();
      }
      if (prevEstRamos != null && typeof estoqueRamos !== 'undefined') {
        estoqueRamos = JSON.parse(prevEstRamos);
        if (typeof saveEstoqueRamos === 'function') saveEstoqueRamos();
        if (typeof renderEstoqueRamos === 'function') renderEstoqueRamos();
      }
      if (prevEstPolv != null && typeof estoquePolvora !== 'undefined') {
        estoquePolvora = prevEstPolv;
        if (typeof saveEstoquePolvora === 'function') saveEstoquePolvora();
        if (typeof renderEstoquePolvora === 'function') renderEstoquePolvora(0);
      }
      if (prevDur != null && typeof itensDurabilidade !== 'undefined') {
        itensDurabilidade = JSON.parse(prevDur);
        if (typeof saveDurabilidade === 'function') saveDurabilidade();
        if (typeof renderDurabilidade === 'function') renderDurabilidade();
      }
      renderLista();
      showToast('Conclusão desfeita.');
    }, 8000);
    return true;
  }

  var listaConcluirTodosBtn = document.getElementById('lista-concluir-todos-btn');
  if (listaConcluirTodosBtn) {
    listaConcluirTodosBtn.addEventListener('click', function () {
      var pends = lista.filter(function (r) { return !r.feito; });
      concluirItensListaIntegrado(pends);
    });
  }

  var dtBarEl = document.getElementById('lista-downtime-bar');
  if (dtBarEl) {
    Array.prototype.forEach.call(dtBarEl.querySelectorAll('[data-dt-horas]'), function (btn) {
      btn.addEventListener('click', function () {
        var addH = Number(btn.getAttribute('data-dt-horas')) || 0;
        if (addH <= 0) return;
        var prev = JSON.stringify(lista);
        var restante = addH;
        var concluidos = 0;
        lista.forEach(function (r) {
          if (restante <= 0 || r.feito || r.horas == null) return;
          var tot = r.horas * Math.max(1, r.qtd || 1);
          var ja = Math.max(0, num(r.horasFeitas, 0));
          var falta = Math.max(0, tot - ja);
          if (falta <= 0) return;
          var usar = Math.min(falta, restante);
          r.horasFeitas = +(ja + usar).toFixed(2);
          restante -= usar;
          if (r.horasFeitas >= tot - 0.001) {
            r.horasFeitas = tot;
            r.feito = true;
            concluidos++;
          }
        });
        if (restante === addH) {
          showToast('Nenhum item pendente com tempo definido na lista.');
          return;
        }
        salvarLista();
        renderLista();
        var aplicadas = +(addH - restante).toFixed(2);
        var msg = 'Downtime: +' + fmt(aplicadas) + 'h aplicadas' + (concluidos ? ' (' + concluidos + (concluidos === 1 ? ' item concluído' : ' itens concluídos') + ')' : '') + '.';
        showToast(msg, 'Desfazer', function () {
          lista = JSON.parse(prev);
          salvarLista();
          renderLista();
        });
      });
    });
    var dtResetBtn = document.getElementById('lista-dt-reset');
    if (dtResetBtn) {
      dtResetBtn.addEventListener('click', function () {
        var prev = JSON.stringify(lista);
        lista.forEach(function (r) { if (!r.feito) r.horasFeitas = 0; });
        salvarLista();
        renderLista();
        showToast('Horas de downtime zeradas nos itens pendentes.', 'Desfazer', function () {
          lista = JSON.parse(prev);
          salvarLista();
          renderLista();
        });
      });
    }
  }

  var addListaBtnEl = document.getElementById('add-lista-btn');
  addListaBtnEl.addEventListener('click', function () {
    var r = resumoAtual();
    if (!r) return;
    lista.push(r);
    salvarLista();
    renderLista();
    morphBtn(addListaBtnEl, ICON_CHECK + ' Adicionado');
    var t = totaisLista();
    showToast('Adicionado. Lista: ' + t.totalQtd + (t.totalQtd === 1 ? ' item' : ' itens') + ' · ' + fmtMoeda(t.po) + '.', 'Ver lista', function () {
      listaSection.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }, 5000);
  });

  var listaCopyBtnEl = document.getElementById('lista-copy-btn');
  listaCopyBtnEl.addEventListener('click', function () {
    if (!lista.length) return;
    var t = totaisLista();
    var partes = lista.map(textoResumo);
    partes.push('Total: ' + t.totalQtd + (t.totalQtd === 1 ? ' item' : ' itens') + ' · ' + fmtMoeda(t.po) +
      (t.horas ? ' · ' + fmtHorasForjador(t.horas) : '') +
      (t.kg > 0 ? ' · ' + fmtKg(t.kg) : ''));
    copiarTexto(partes.join('\n\n') + '\n' + SITE_URL).then(function () {
      morphBtn(listaCopyBtnEl, ICON_CHECK + ' Copiada');
      showToast('Lista copiada.');
    }, function () {
      showToast('Não consegui copiar automaticamente neste navegador.');
    });
  });

  var listaCopyDiscordBtnEl = document.getElementById('lista-copy-discord-btn');
  if (listaCopyDiscordBtnEl) {
    listaCopyDiscordBtnEl.addEventListener('click', function () {
      if (!lista.length) return;
      var t = totaisLista();
      var linhas = ['**Lista da Sessão — Calculadora do Forjador**'];
      lista.forEach(function (r) {
        var q = Math.max(1, r.qtd || 1);
        var st = r.feito ? '✅' : '▫️';
        var nome = (q > 1 ? q + '× ' : '') + r.nome;
        var unitVal = r.valor != null ? r.valor : (r.po || 0);
        var valor = fmtMoeda(unitVal * q);
        var hrs = r.horas != null ? ' · ' + fmtHorasForjador(r.horas * q) : '';
        var det = r.sub || [
          (r.mats && r.mats.length) ? r.mats.join(' + ') : '',
          r.rende ? 'rende ' + r.rende : '',
          r.detalhes || ''
        ].filter(Boolean).join(' · ');
        var sub = det ? ' — *' + det + '*' : '';
        linhas.push(st + ' **' + nome + '** (' + valor + hrs + ')' + sub);
      });
      linhas.push('**Total:** ' + t.totalQtd + (t.totalQtd === 1 ? ' item' : ' itens') + ' · **' + fmtMoeda(t.po) + '**' +
        (t.horas ? ' · ' + fmtHorasForjador(t.horas) : '') +
        (t.kg > 0 ? ' · ' + fmtKg(t.kg) : ''));
      copiarTexto(linhas.join('\n')).then(function () {
        morphBtn(listaCopyDiscordBtnEl, ICON_CHECK + ' Copiada');
        showToast('Lista formatada para Discord copiada.');
      }, function () {
        showToast('Não consegui copiar automaticamente neste navegador.');
      });
    });
  }

  var listaShareBtnEl = document.getElementById('lista-share-btn');
  if (listaShareBtnEl) {
    listaShareBtnEl.addEventListener('click', function () {
      if (!lista.length) return;
      var base = (window.location.protocol === 'http:' || window.location.protocol === 'https:')
        ? window.location.origin + window.location.pathname
        : SITE_URL;
      var url = base + '?l=' + encodeJsonB64({ app: APP_ID, v: APP_LINK_V, itens: lista });
      copiarTexto(url).then(function () {
        morphBtn(listaShareBtnEl, ICON_CHECK + ' Link copiado');
        if (url.length > 6000) {
          showToast('Link copiado, mas está muito grande (' + url.length + ' caracteres) e pode cortar em mensageiros. Prefira o Backup .json no rodapé.', '', null, 7000);
        } else {
          showToast('Link da lista copiado. Quem abrir recebe todos os itens.');
        }
      }, function () {
        showToast('Não consegui copiar o link automaticamente neste navegador.');
      });
    });
  }

  var listaClearDoneBtn = document.getElementById('lista-clear-done-btn');
  if (listaClearDoneBtn) {
    listaClearDoneBtn.addEventListener('click', function () {
      var copia = lista.slice();
      var removidos = lista.filter(function (r) { return r.feito; }).length;
      if (!removidos) return;
      lista = lista.filter(function (r) { return !r.feito; });
      salvarLista();
      renderLista();
      showToast(removidos + (removidos === 1 ? ' item concluído removido.' : ' itens concluídos removidos.'), 'Desfazer', function () {
        lista = copia;
        salvarLista();
        renderLista();
      });
    });
  }

  document.getElementById('lista-clear-btn').addEventListener('click', function () {
    var copia = lista.slice();
    lista = [];
    salvarLista();
    renderLista();
    showToast('Lista limpa.', 'Desfazer', function () {
      lista = copia;
      salvarLista();
      renderLista();
    });
  });

  var listaCsvBtn = document.getElementById('lista-csv-btn');
  if (listaCsvBtn) {
    listaCsvBtn.addEventListener('click', function () {
      if (!lista.length) {
        showToast('A lista da sessão está vazia.');
        return;
      }
      var csv = gerarCsvLista(lista);
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'lista-sessao-forjador.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast('Lista exportada em CSV (Excel / Google Sheets).');
    });
  }

  (function loadSharedLista() {
    var q = window.location.search || '';
    if (!/[?&]l=/.test(q)) return;
    var limparUrl = function () {
      try {
        if (window.history && window.history.replaceState) window.history.replaceState(null, '', window.location.pathname);
      } catch (e) {}
    };
    var m = q.match(/[?&]l=([A-Za-z0-9_-]+)/);
    var parsed = m ? decodeJsonB64(m[1]) : null;
    if (!parsed || typeof parsed !== 'object') {
      limparUrl();
      setTimeout(function () {
        showToast('Este link de lista parece incompleto ou corrompido e foi ignorado.');
      }, 200);
      return;
    }
    if (!Array.isArray(parsed) && !linkDesteApp(parsed)) {
      limparUrl();
      setTimeout(function () {
        showToast('Este link pertence a outra calculadora e foi ignorado.');
      }, 200);
      return;
    }
    // Links antigos mandavam a lista pura; os novos vêm com app e versão
    var brutos = Array.isArray(parsed) ? parsed : (linkDesteApp(parsed) && Array.isArray(parsed.itens) ? parsed.itens : null);
    var itens = sanitizarLista(brutos);
    if (!itens.length) {
      limparUrl();
      setTimeout(function () {
        showToast('Este link de lista não contém itens válidos e foi ignorado.');
      }, 200);
      return;
    }
    var anterior = lista.slice();
    if (anterior.length) {
      lista = _mesclarPorChave(anterior, itens, function (x) {
        return x.id ? ('id:' + x.id) : ('n:' + normalizeSearch(x.nome) + ':' + (x.valor || 0));
      });
    } else {
      lista = itens;
    }
    salvarLista();
    limparUrl();
    setTimeout(function () {
      if (anterior.length) {
        var adicionados = lista.length - anterior.length;
        var msgSoma = adicionados > 0
          ? 'Lista compartilhada somada à sua (+' + adicionados + (adicionados === 1 ? ' item' : ' itens') + ').'
          : 'Os itens do link já estavam na sua lista.';
        showToast(msgSoma, 'Desfazer', function () {
          lista = anterior;
          salvarLista();
          renderLista();
        }, 7000);
      } else {
        showToast('Lista compartilhada carregada (' + lista.length + (lista.length === 1 ? ' item' : ' itens') + ').');
      }
    }, 200);
  })();

  renderLista();
