  // Projetos Favoritos (todas as oficinas)
  var FAVORITOS_KEY = 'forjador-favoritos-v1';
  var favoritos = [];
  try {
    var rawFav = localStorage.getItem(FAVORITOS_KEY);
    if (rawFav) favoritos = JSON.parse(rawFav);
  } catch (e) {}
  if (!Array.isArray(favoritos)) favoritos = [];

  var favNomeInput = document.getElementById('favorito-nome');
  var favSaveBtn = document.getElementById('favorito-save-btn');
  var favBuscaInput = document.getElementById('favoritos-busca');
  var favListEl = document.getElementById('favoritos-list');
  var favCountEl = document.getElementById('favoritos-count');
  if (favBuscaInput) favBuscaInput.addEventListener('input', renderFavoritos);

  function saveFavoritos() {
    safeStorageSet(FAVORITOS_KEY, JSON.stringify(favoritos));
  }

  function renderFavoritos() {
    if (favCountEl) favCountEl.textContent = favoritos.length + (favoritos.length === 1 ? ' salvo' : ' salvos');
    if (favBuscaInput) favBuscaInput.hidden = favoritos.length < 2;
    if (!favListEl) return;
    favListEl.innerHTML = '';
    if (!favoritos.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum projeto favorito salvo ainda. Monte um item e clique em "Salvar item atual".';
      favListEl.appendChild(p);
      return;
    }
    var termo = favBuscaInput && favBuscaInput.value ? normalizeSearch(favBuscaInput.value) : '';
    var filtrados = [];
    favoritos.forEach(function (fav, idx) {
      if (!termo) { filtrados.push({ fav: fav, idx: idx }); return; }
      var hay = normalizeSearch((fav.nome || '') + ' ' + (fav.oficina || '') + ' ' + (fav.resumo || ''));
      if (hay.indexOf(termo) !== -1) filtrados.push({ fav: fav, idx: idx });
    });
    if (!filtrados.length) {
      var p2 = document.createElement('p');
      p2.className = 'mao-obra-note';
      p2.textContent = 'Nenhum favorito encontrado para "' + favBuscaInput.value.trim() + '".';
      favListEl.appendChild(p2);
      return;
    }
    filtrados.forEach(function (entry) {
      var fav = entry.fav;
      var idx = entry.idx;
      var card = document.createElement('div');
      card.className = 'forj-card';
      var head = document.createElement('div');
      head.className = 'forj-card-head';
      var title = document.createElement('span');
      title.className = 'forj-card-title';
      var tag = document.createElement('span');
      tag.className = 'li-tag li-tag-' + (fav.oficina || 'forja');
      tag.textContent = fav.oficina === 'bombas' ? 'Bombas' : fav.oficina === 'herbalismo' ? 'Herbal' : fav.oficina === 'arcano' ? 'Arcano' : 'Forja';
      title.appendChild(tag);
      title.appendChild(document.createTextNode(fav.nome));
      var acts = document.createElement('div');
      acts.className = 'forj-card-actions';
      var loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn-ghost li-open-btn';
      loadBtn.textContent = 'Carregar';
      loadBtn.addEventListener('click', function () {
        var keep = {
          nivelForjador: state.nivelForjador,
          arquetipoForjador: state.arquetipoForjador,
          modoProgressao: state.modoProgressao,
          modIntForjador: state.modIntForjador,
          arquetiposExtras: state.arquetiposExtras,
          arquetipoDuplo: state.arquetipoDuplo
        };
        state = mergeEstado(JSON.parse(JSON.stringify(fav.snapshot)));
        Object.assign(state, keep);
        saveState();
        hydrateForm();
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        showToast('Projeto carregado: ' + fav.nome);
      });
      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn-remove';
      rmBtn.innerHTML = ICON_X;
      rmBtn.setAttribute('aria-label', 'Remover projeto favorito ' + fav.nome);
      rmBtn.addEventListener('click', function () {
        var rem = favoritos.splice(idx, 1)[0];
        saveFavoritos();
        renderFavoritos();
        showToast('Projeto removido: ' + rem.nome, 'Desfazer', function () {
          favoritos.splice(idx, 0, rem);
          saveFavoritos();
          renderFavoritos();
        });
      });
      acts.appendChild(loadBtn);
      if (fav.snapshot && typeof fav.snapshot === 'object') {
        var addListFavBtn = document.createElement('button');
        addListFavBtn.type = 'button';
        addListFavBtn.className = 'btn-ghost li-open-btn';
        addListFavBtn.textContent = '+ Lista';
        addListFavBtn.title = 'Adicionar este favorito à Lista da sessão sem perder a conta atual';
        addListFavBtn.addEventListener('click', function () {
          var origState = state;
          var origHoras = lastForjadorHoras;
          var resItem = null;
          try {
            var keep = {
              nivelForjador: origState.nivelForjador,
              arquetipoForjador: origState.arquetipoForjador,
              modoProgressao: origState.modoProgressao,
              modIntForjador: origState.modIntForjador,
              arquetiposExtras: origState.arquetiposExtras,
              arquetipoDuplo: origState.arquetipoDuplo
            };
            state = mergeEstado(JSON.parse(JSON.stringify(fav.snapshot)));
            Object.assign(state, keep);
            if ((state.oficina || 'forja') === 'forja' && typeof forjaProducao === 'function') {
              var tp = forjaProducao(state);
              lastForjadorHoras = tp && !tp.semTempo ? tp.horasEfetivas : null;
            }
            resItem = resumoAtual();
          } finally {
            state = origState;
            lastForjadorHoras = origHoras;
          }
          if (!resItem) {
            showToast('Não foi possível montar este favorito para a Lista.');
            return;
          }
          lista.push(resItem);
          salvarLista();
          renderLista();
          showToast(fav.nome + ' adicionado à Lista da sessão.');
        });
        acts.appendChild(addListFavBtn);

        var cardFavBtn = document.createElement('button');
        cardFavBtn.type = 'button';
        cardFavBtn.className = 'btn-ghost li-open-btn';
        cardFavBtn.textContent = 'Cartão';
        cardFavBtn.title = 'Gerar Cartão PNG deste favorito sem perder a conta atual';
        cardFavBtn.addEventListener('click', function () {
          if (typeof abrirCartaoDeSnapshot === 'function') {
            abrirCartaoDeSnapshot(fav.snapshot, fav.nome, cardFavBtn);
          }
        });
        acts.appendChild(cardFavBtn);
      }
      acts.appendChild(rmBtn);
      head.appendChild(title);
      head.appendChild(acts);
      card.appendChild(head);
      if (fav.resumo) {
        var desc = document.createElement('p');
        desc.className = 'forj-card-desc';
        desc.textContent = fav.resumo;
        card.appendChild(desc);
      }
      favListEl.appendChild(card);
    });
  }

  function salvarItemAtualNosFavoritos(nomeCustom) {
    var r = resumoAtual();
    if (!r) { showToast('Preencha um item antes de salvar nos favoritos.'); return false; }
    var nome = (nomeCustom || '').trim() || linhaTitulo(r);
    var resumo = fmtMoeda(r.valor) + (r.horas != null ? ' · ' + fmt(r.horas) + 'h' : '') + (r.mats && r.mats.length ? ' · ' + r.mats.join(' + ') : '');
    favoritos.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      oficina: state.oficina || 'forja',
      nome: nome,
      resumo: resumo,
      snapshot: JSON.parse(JSON.stringify(state))
    });
    saveFavoritos();
    renderFavoritos();
    showToast('Projeto salvo nos favoritos: ' + nome);
    return true;
  }

  if (favSaveBtn) {
    favSaveBtn.addEventListener('click', function () {
      var nome = favNomeInput && favNomeInput.value ? favNomeInput.value : '';
      if (salvarItemAtualNosFavoritos(nome) && favNomeInput) favNomeInput.value = '';
    });
  }

  var quickFavBtn = document.getElementById('quick-fav-btn');
  if (quickFavBtn) {
    quickFavBtn.addEventListener('click', function () {
      if (salvarItemAtualNosFavoritos('')) {
        morphBtn(quickFavBtn, ICON_CHECK + ' Favoritado');
      }
    });
  }

  var resumoMestreBtn = document.getElementById('forj-resumo-mestre-btn');
  if (resumoMestreBtn) {
    resumoMestreBtn.addEventListener('click', function () {
      var txt = gerarResumoSessaoDiscord({
        state: state,
        carteira: typeof carteira !== 'undefined' ? carteira : null,
        lista: typeof lista !== 'undefined' ? lista : [],
        estoqueMateriais: typeof estoqueMateriais !== 'undefined' ? estoqueMateriais : [],
        manutGrupo: typeof manutGrupo !== 'undefined' ? manutGrupo : [],
        itensDurabilidade: typeof itensDurabilidade !== 'undefined' ? itensDurabilidade : [],
        estoquePolvora: typeof estoquePolvora !== 'undefined' ? estoquePolvora : 0,
        estoqueRamos: typeof estoqueRamos !== 'undefined' ? estoqueRamos : null,
        receitasDescobertas: typeof receitasDescobertas !== 'undefined' ? receitasDescobertas : null,
        itensSintonizados: typeof itensSintonizados !== 'undefined' ? itensSintonizados : [],
        notasOficina: typeof notasOficina !== 'undefined' ? notasOficina : null
      });
      copiarTexto(txt).then(function () {
        morphBtn(resumoMestreBtn, ICON_CHECK + ' Resumo copiado');
        showToast('Resumo da sessão copiado para o Discord do Mestre.');
      }, function () {
        showToast('Não consegui copiar automaticamente neste navegador.');
      });
    });
  }
  renderFavoritos();


  // Referência Rápida do Forjador (níveis 1–20)
  var refAplicarBtn = document.getElementById('forj-aplicar-nivel-btn');
  var refTbodyEl = document.getElementById('forj-ref-tbody');
  var refBadgeEl = document.getElementById('forj-ref-badge');

  function renderForjadorRef() {
    var nv = Math.max(1, Math.min(20, Math.floor(num(state.nivelForjador, 1))));
    state.nivelForjador = nv;
    var linAtual = FORJADOR_NIVEIS[nv - 1] || FORJADOR_NIVEIS[0];
    if (refBadgeEl) refBadgeEl.textContent = 'Nv. ' + nv + ' · BP +' + linAtual.bp;
    if (typeof renderSintonizados === 'function') renderSintonizados();
    if (typeof renderTrabalhoBracalUI === 'function') renderTrabalhoBracalUI();
    if (!refTbodyEl) return;
    refTbodyEl.innerHTML = '';
    FORJADOR_NIVEIS.forEach(function (lin) {
      var tr = document.createElement('tr');
      if (lin.nivel === nv) tr.className = 'is-cur';
      var td1 = document.createElement('td');
      td1.textContent = lin.nivel + 'º';
      var td2 = document.createElement('td');
      td2.textContent = '+' + lin.bp;
      var td3 = document.createElement('td');
      td3.textContent = lin.recursos;
      tr.appendChild(td1);
      tr.appendChild(td2);
      tr.appendChild(td3);
      refTbodyEl.appendChild(tr);
    });
  }

  if (refAplicarBtn) {
    refAplicarBtn.addEventListener('click', function () {
      var prev = JSON.stringify(state);
      var nv = Math.max(1, Math.min(20, Math.floor(num(state.nivelForjador, 1))));
      var bp = (FORJADOR_NIVEIS[nv - 1] || FORJADOR_NIVEIS[0]).bp;
      state.bombaBp = bp;
      state.peritoItensMagicos = nv >= 10;
      state.melhorDosMelhores = nv >= 14;
      state.versadoItensMagicos = nv >= 18;
      saveState();
      hydrateForm();
      renderForjadorRef();
      showToast('Opções sincronizadas para o ' + nv + 'º nível (BP +' + bp + ').', 'Desfazer', function () {
        state = JSON.parse(prev);
        saveState();
        hydrateForm();
        renderForjadorRef();
      });
    });
  }
  renderForjadorRef();


  // Manutenção Diária no Grupo (Aprimoramento Meticuloso, p. 126–127)
  var MANUT_KEY = 'forjador-manut-v1';
  var manutGrupo = [];
  try {
    var rawMan = localStorage.getItem(MANUT_KEY);
    if (rawMan) manutGrupo = JSON.parse(rawMan);
  } catch (e) {}
  if (!Array.isArray(manutGrupo)) manutGrupo = [];

  var manutNomeEl = document.getElementById('manut-item-nome');
  var manutAp1El = document.getElementById('manut-ap1-sel');
  var manutAp2El = document.getElementById('manut-ap2-sel');
  var manutAddBtn = document.getElementById('manut-add-btn');
  var manutImportForjaBtn = document.getElementById('manut-import-forja-btn');
  var manutCopyBtn = document.getElementById('manut-copy-btn');
  var manutClearBtn = document.getElementById('manut-clear-btn');
  var manutFilterEl = document.getElementById('manut-filter');
  var manutListEl = document.getElementById('manut-grupo-list');
  var manutBadgeEl = document.getElementById('manut-grupo-badge');
  var manutNoteEl = document.getElementById('manut-grupo-note');

  function saveManutGrupo() {
    safeStorageSet(MANUT_KEY, JSON.stringify(manutGrupo));
  }

  function renderManutOptions() {
    if (!manutAp1El || !manutAp2El || !state) return;
    var isProg = state.modoProgressao !== false;
    var prog = forjadorProgresso(state.nivelForjador, state.arquetipoForjador, state);
    var listaAp = isProg ? prog.aprimoramentos : APRIMORAMENTOS_DB;
    var cur1 = manutAp1El.value;
    var cur2 = manutAp2El.value;
    manutAp1El.innerHTML = '';
    manutAp2El.innerHTML = '<option value="">2º aprimoramento (opcional)</option>';
    listaAp.forEach(function (ap) {
      var o1 = document.createElement('option');
      o1.value = ap.id;
      o1.textContent = ap.nome;
      manutAp1El.appendChild(o1);
      var o2 = document.createElement('option');
      o2.value = ap.id;
      o2.textContent = ap.nome;
      manutAp2El.appendChild(o2);
    });
    if (cur1) manutAp1El.value = cur1;
    if (cur2) manutAp2El.value = cur2;
    if (manutNoteEl) {
      manutNoteEl.textContent = prog.itensPorHoraManut > 0
        ? 'No ' + prog.nivel + 'º nível você aprimora ' + prog.itensPorHoraManut + (prog.itensPorHoraManut === 1 ? ' item/hora' : ' itens/hora') + ' (máx. 2 aprimoramentos por item · dura 24h).'
        : 'Aprimoramento Meticuloso libera no 3º nível (1 item/h; 2/h no nv. 6; 3/h no nv. 9 · dura 24h).';
    }
    renderManutGrupo();
  }

  function apNomeById(id) {
    for (var i = 0; i < APRIMORAMENTOS_DB.length; i++) if (APRIMORAMENTOS_DB[i].id === id) return APRIMORAMENTOS_DB[i].nome;
    return id;
  }

  function renderManutGrupo() {
    if (!manutListEl) return;
    var prog = forjadorProgresso(state ? state.nivelForjador : 1, state ? state.arquetipoForjador : 'geral', state);
    var porHora = Math.max(1, prog.itensPorHoraManut || 1);
    var horasManut = manutGrupo.length ? Math.ceil(manutGrupo.length / porHora) : 0;
    if (manutBadgeEl) {
      manutBadgeEl.textContent = manutGrupo.length + (manutGrupo.length === 1 ? ' item' : ' itens') + (horasManut ? ' · ' + horasManut + 'h' : '');
    }
    if (manutClearBtn) manutClearBtn.hidden = !manutGrupo.length;
    if (manutFilterEl) manutFilterEl.hidden = manutGrupo.length < 2 && !(manutFilterEl.value);
    manutListEl.innerHTML = '';
    if (!manutGrupo.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum item em manutenção diária. Adicione as armas/armaduras do grupo para controlar os buffs de 24h.';
      manutListEl.appendChild(p);
      return;
    }
    var qMan = normalizeSearch(manutFilterEl ? manutFilterEl.value : '');
    var visMan = [];
    manutGrupo.forEach(function (it, idx) {
      if (qMan) {
        var hay = normalizeSearch((it.nome || '') + ' ' + (it.aps || []).map(apNomeById).join(' '));
        if (hay.indexOf(qMan) === -1) return;
      }
      visMan.push({ it: it, idx: idx });
    });
    if (!visMan.length) {
      var p2 = document.createElement('p');
      p2.className = 'mao-obra-note';
      p2.textContent = 'Nenhum item em manutenção bate com a busca.';
      manutListEl.appendChild(p2);
      return;
    }
    visMan.forEach(function (entry) {
      var it = entry.it;
      var idx = entry.idx;
      var card = document.createElement('div');
      card.className = 'forj-card';
      var head = document.createElement('div');
      head.className = 'forj-card-head';
      var title = document.createElement('span');
      title.className = 'forj-card-title';
      title.textContent = it.nome;
      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn-remove';
      rmBtn.innerHTML = ICON_X;
      rmBtn.setAttribute('aria-label', 'Remover ' + it.nome + ' da manutenção');
      rmBtn.addEventListener('click', function () {
        var rem = manutGrupo.splice(idx, 1)[0];
        saveManutGrupo();
        renderManutGrupo();
        showToast('Item removido da manutenção: ' + rem.nome, 'Desfazer', function () {
          manutGrupo.splice(idx, 0, rem);
          saveManutGrupo();
          renderManutGrupo();
        });
      });
      head.appendChild(title);
      head.appendChild(rmBtn);
      card.appendChild(head);
      var desc = document.createElement('p');
      desc.className = 'forj-card-desc';
      desc.textContent = (it.aps || []).map(apNomeById).join(' + ') + ' · dura 24h';
      card.appendChild(desc);
      manutListEl.appendChild(card);
    });
  }

  if (manutFilterEl) manutFilterEl.addEventListener('input', renderManutGrupo);
  if (manutImportForjaBtn) {
    manutImportForjaBtn.addEventListener('click', function () {
      if (!state || !manutNomeEl) return;
      var mats = (state.materials || []).map(function (m) {
        var db = m.materialId ? materialById(m.materialId) : null;
        return db ? db.nome : (m.name || '').trim();
      }).filter(Boolean);
      var baseNome = (state.equipNome || '').trim();
      if (!baseNome && !mats.length) {
        showToast('Escolha um equipamento ou material na Forja primeiro.');
        return;
      }
      manutNomeEl.value = (baseNome || 'Item da Forja') + (mats.length ? ' de ' + mats.join(' + ') : '');
      manutNomeEl.focus();
    });
  }
  if (manutAddBtn) {
    manutAddBtn.addEventListener('click', function () {
      var nome = (manutNomeEl && manutNomeEl.value ? manutNomeEl.value : '').trim();
      if (!nome) { showToast('Informe o item e dono para manutenção.'); return; }
      var aps = [];
      if (manutAp1El && manutAp1El.value) aps.push(manutAp1El.value);
      if (manutAp2El && manutAp2El.value) aps.push(manutAp2El.value);
      if (!aps.length) { showToast('Escolha ao menos 1 aprimoramento.'); return; }
      manutGrupo.push({ id: Date.now().toString(36), nome: nome, aps: aps });
      if (manutNomeEl) manutNomeEl.value = '';
      if (manutAp2El) manutAp2El.value = '';
      saveManutGrupo();
      renderManutGrupo();
      showToast('Manutenção registrada: ' + nome);
    });
  }
  if (manutCopyBtn) {
    manutCopyBtn.addEventListener('click', function () {
      if (!manutGrupo.length) { showToast('Adicione itens à manutenção antes de copiar.'); return; }
      var prog = forjadorProgresso(state.nivelForjador, state.arquetipoForjador, state);
      var horas = Math.ceil(manutGrupo.length / Math.max(1, prog.itensPorHoraManut || 1));
      var txt = '**Manutenção Diária (Aprimoramento Meticuloso · ' + horas + 'h · 24h)**\n' +
        manutGrupo.map(function (it) { return '• ' + it.nome + ': ' + (it.aps || []).map(apNomeById).join(' + '); }).join('\n');
      copiarTexto(txt).then(function () { showToast('Resumo de manutenção copiado.'); });
    });
  }
  if (manutClearBtn) {
    manutClearBtn.addEventListener('click', function () {
      var prev = JSON.stringify(manutGrupo);
      manutGrupo = [];
      saveManutGrupo();
      renderManutGrupo();
      showToast('Manutenção diária limpa.', 'Desfazer', function () {
        manutGrupo = JSON.parse(prev);
        saveManutGrupo();
        renderManutGrupo();
      });
    });
  }


  // Marcadores de usos por descanso + Economia de Ação e Habilidades Ativas
  var USOS_KEY = 'forjador-usos-v1';
  var usosDescanso = {};
  try {
    var rawUsos = localStorage.getItem(USOS_KEY);
    if (rawUsos) {
      var pu = JSON.parse(rawUsos);
      if (pu && typeof pu === 'object') usosDescanso = pu;
    }
  } catch (e) {}

  function saveUsosDescanso() {
    safeStorageSet(USOS_KEY, JSON.stringify(usosDescanso));
  }

  function listaUsosPorNivel(prog) {
    var out = [];
    if (prog.nivel >= 2) out.push({ id: 'trabalho_bracal', nome: 'Trabalho Braçal (8h + 25 PO)', total: 1 });
    if (prog.itensPorHoraManut > 0) out.push({ id: 'aprim_meticuloso', nome: 'Aprimoramento Meticuloso (24h)', total: 1 });
    if (prog.temArcano) {
      var nv = prog.nivel;
      var s1 = nv >= 7 ? 4 : (nv >= 4 ? 3 : 2);
      out.push({ id: 'slot_1', nome: 'Forja Arcana · Espaços de 1º círculo', total: s1 });
      if (nv >= 7) out.push({ id: 'slot_2', nome: 'Forja Arcana · Espaços de 2º círculo', total: nv >= 10 ? 3 : 2 });
      if (nv >= 13) out.push({ id: 'slot_3', nome: 'Forja Arcana · Espaços de 3º círculo', total: nv >= 16 ? 3 : 2 });
      if (nv >= 19) out.push({ id: 'slot_4', nome: 'Forja Arcana · Espaços de 4º círculo', total: 1 });
    }
    return out;
  }

  var ecoBodyEl = document.getElementById('forj-eco-body');
  function renderEconomiaForjador() {
    if (!ecoBodyEl || !state) return;
    if (!usosDescanso) usosDescanso = {};
    var res = calcResumoForjador(state);
    ecoBodyEl.innerHTML = '';

    var listaUsos = listaUsosPorNivel(res.prog);
    if (listaUsos.length) {
      var box = document.createElement('div');
      box.className = 'forj-usos-box';
      var hd = document.createElement('div');
      hd.className = 'forj-usos-head';
      var ttl = document.createElement('span');
      ttl.className = 'forj-eco-title';
      ttl.style.margin = '0';
      ttl.textContent = 'Usos por Descanso Longo';
      var rstBtn = document.createElement('button');
      rstBtn.type = 'button';
      rstBtn.className = 'btn-reset';
      rstBtn.textContent = 'recuperar usos';
      rstBtn.addEventListener('click', function () {
        var prev = JSON.stringify(usosDescanso);
        usosDescanso = {};
        saveUsosDescanso();
        renderEconomiaForjador();
        showToast('Usos de descanso longo recuperados.', 'Desfazer', function () {
          usosDescanso = JSON.parse(prev);
          saveUsosDescanso();
          renderEconomiaForjador();
        });
      });
      hd.appendChild(ttl);
      hd.appendChild(rstBtn);
      box.appendChild(hd);

      listaUsos.forEach(function (u) {
        var usados = Math.max(0, Math.min(u.total, Math.floor(num(usosDescanso[u.id], 0))));
        var row = document.createElement('div');
        row.className = 'forj-uso-row';
        var lbl = document.createElement('span');
        lbl.textContent = u.nome + ' (' + (u.total - usados) + '/' + u.total + ')';
        var checks = document.createElement('div');
        checks.className = 'forj-uso-checks';
        for (var i = 0; i < u.total; i++) {
          (function (idxDot) {
            var dot = document.createElement('button');
            dot.type = 'button';
            var marcado = idxDot < usados;
            dot.className = 'forj-uso-dot' + (marcado ? ' is-used' : '');
            dot.setAttribute('aria-pressed', marcado ? 'true' : 'false');
            dot.setAttribute('aria-label', u.nome + ' uso ' + (idxDot + 1));
            dot.addEventListener('click', function () {
              usosDescanso[u.id] = marcado ? idxDot : idxDot + 1;
              saveUsosDescanso();
              renderEconomiaForjador();
            });
            checks.appendChild(dot);
          })(i);
        }
        row.appendChild(lbl);
        row.appendChild(checks);
        box.appendChild(row);
      });
      ecoBodyEl.appendChild(box);
    }
    [
      { titulo: 'Ação', itens: res.acao },
      { titulo: 'Ação Bônus', itens: res.bonus },
      { titulo: 'Oficina e Descanso', itens: res.descanso },
      { titulo: 'Passivo / Permanente', itens: res.passivo }
    ].forEach(function (bl) {
      if (!bl.itens || !bl.itens.length) return;
      var wrap = document.createElement('div');
      wrap.className = 'forj-eco-group';
      var t = document.createElement('span');
      t.className = 'forj-eco-title';
      t.textContent = bl.titulo;
      var ul = document.createElement('ul');
      ul.className = 'forj-eco-list';
      bl.itens.forEach(function (txt) {
        var li = document.createElement('li');
        li.textContent = txt;
        ul.appendChild(li);
      });
      wrap.appendChild(t);
      wrap.appendChild(ul);
      ecoBodyEl.appendChild(wrap);
    });
  }


  renderEconomiaForjador();
  renderManutOptions();

  // Rastreador de Sintonização de Itens Mágicos (p. 129 · 3 slots padrão, 4 no nv. 10+)
  var SINT_KEY = 'forjador-sintonizacao-v1';
  var itensSintonizados = [];
  try {
    var rawSint = localStorage.getItem(SINT_KEY);
    if (rawSint) itensSintonizados = sanitizarSintonizados(JSON.parse(rawSint));
  } catch (e) {}

  var sintBadgeEl = document.getElementById('sint-badge');
  var sintNoteEl = document.getElementById('sint-note');
  var sintNomeEl = document.getElementById('sint-nome');
  var sintRarEl = document.getElementById('sint-rar');
  var sintNotaEl = document.getElementById('sint-nota');
  var sintAddBtn = document.getElementById('sint-add-btn');
  var sintListEl = document.getElementById('sint-list');

  function saveSintonizados() {
    safeStorageSet(SINT_KEY, JSON.stringify(itensSintonizados));
  }

  function limiteSintonizacao() {
    var nv = state ? Math.max(1, Math.min(20, Math.floor(num(state.nivelForjador, 1)))) : 1;
    return getLimiteSintonizacao(nv, state ? state.modoProgressao : true);
  }

  function renderSintonizados() {
    if (!Array.isArray(itensSintonizados)) return;
    var lim = limiteSintonizacao();
    var qtd = itensSintonizados.length;
    if (sintBadgeEl) {
      sintBadgeEl.textContent = qtd + '/' + lim + (qtd > lim ? ' (excedido!)' : '');
    }
    if (sintNoteEl) {
      if (REGRAS_CASA && REGRAS_CASA.sintonizacaoLimite !== 'padrao') {
        sintNoteEl.textContent = 'Limite ajustado por Regras da Casa: até ' + lim + ' itens mágicos sintonizados ao mesmo tempo.';
      } else {
        sintNoteEl.textContent = lim >= 4
          ? 'No 10º nível (Perito em Itens Mágicos, p. 129) você pode sintonizar até 4 itens mágicos ao mesmo tempo.'
          : 'Limite atual: até 3 itens mágicos sintonizados (sobe para 4 no 10º nível com Perito em Itens Mágicos, p. 129).';
      }
    }
    if (!sintListEl) return;
    sintListEl.innerHTML = '';
    if (!qtd) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum item mágico sintonizado ainda.';
      sintListEl.appendChild(p);
      return;
    }
    itensSintonizados.forEach(function (it, idx) {
      var card = document.createElement('div');
      card.className = 'forj-card';
      var head = document.createElement('div');
      head.className = 'forj-card-head';
      var title = document.createElement('span');
      title.className = 'forj-card-title';
      title.textContent = it.nome;
      var meta = document.createElement('span');
      meta.className = 'forj-card-meta';
      meta.textContent = it.raridade || 'Raro';
      title.appendChild(meta);
      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn-remove';
      rmBtn.innerHTML = ICON_X;
      rmBtn.setAttribute('aria-label', 'Remover sintonização de ' + it.nome);
      rmBtn.addEventListener('click', function () {
        var rem = itensSintonizados.splice(idx, 1)[0];
        saveSintonizados();
        renderSintonizados();
        showToast('Sintonização encerrada: ' + rem.nome, 'Desfazer', function () {
          itensSintonizados.splice(idx, 0, rem);
          saveSintonizados();
          renderSintonizados();
        });
      });
      head.appendChild(title);
      head.appendChild(rmBtn);
      card.appendChild(head);
      if (it.nota) {
        var desc = document.createElement('p');
        desc.className = 'forj-card-desc';
        desc.textContent = it.nota;
        card.appendChild(desc);
      }
      sintListEl.appendChild(card);
    });
  }

  if (sintAddBtn) {
    sintAddBtn.addEventListener('click', function () {
      var nome = (sintNomeEl && sintNomeEl.value ? sintNomeEl.value : '').trim();
      if (!nome) { showToast('Informe o nome do item mágico para sintonizar.'); return; }
      var lim = limiteSintonizacao();
      itensSintonizados.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        nome: nome.slice(0, 80),
        raridade: sintRarEl ? sintRarEl.value : 'Raro',
        nota: (sintNotaEl && sintNotaEl.value ? sintNotaEl.value : '').trim().slice(0, 140)
      });
      if (sintNomeEl) sintNomeEl.value = '';
      if (sintNotaEl) sintNotaEl.value = '';
      saveSintonizados();
      renderSintonizados();
      if (itensSintonizados.length > lim) {
        showToast('Item adicionado, mas você passou do limite de ' + lim + ' itens sintonizados.');
      } else {
        showToast('Sintonizado: ' + nome + ' (' + itensSintonizados.length + '/' + lim + ').');
      }
    });
  }
  renderSintonizados();

  // Caderno da Oficina e Campanha (anotações livres + checklist rápido)
  var NOTAS_KEY = 'forjador-notas-v1';
  var notasOficina = { texto: '', lembretes: [] };
  try {
    var rawNotas = localStorage.getItem(NOTAS_KEY);
    if (rawNotas) notasOficina = sanitizarNotasOficina(JSON.parse(rawNotas));
  } catch (e) {}

  var notasBadgeEl = document.getElementById('notas-badge');
  var notasCharsEl = document.getElementById('notas-chars');
  var notasTextoEl = document.getElementById('notas-texto');
  var notasToolbarEl = document.getElementById('notas-toolbar');
  var notasPreviewEl = document.getElementById('notas-preview');
  var notasPreviewBtn = document.getElementById('notas-preview-btn');
  var notasEditorCtrl = typeof ligarEditorNotas === 'function' ? ligarEditorNotas({
    textarea: notasTextoEl,
    toolbar: notasToolbarEl,
    preview: notasPreviewEl,
    toggleBtn: notasPreviewBtn
  }) : null;
  var notasCopyBtn = document.getElementById('notas-copy-btn');
  var lembInputEl = document.getElementById('lembrete-input');
  var lembAddBtn = document.getElementById('lembrete-add-btn');
  var lembClearDoneBtn = document.getElementById('lembrete-clear-done-btn');
  var lembListEl = document.getElementById('lembretes-list');

  function saveNotasOficina() {
    safeStorageSet(NOTAS_KEY, JSON.stringify(notasOficina));
  }

  function renderNotasOficina() {
    if (!notasOficina) return;
    var txt = notasOficina.texto || '';
    var lembs = Array.isArray(notasOficina.lembretes) ? notasOficina.lembretes : [];
    var pend = lembs.filter(function (l) { return !l.feito; }).length;
    var feitos = lembs.length - pend;
    if (notasTextoEl && document.activeElement !== notasTextoEl) notasTextoEl.value = txt;
    if (notasEditorCtrl) notasEditorCtrl.syncPreview();
    if (notasCharsEl) notasCharsEl.textContent = txt.length + (txt.length === 1 ? ' caractere' : ' caracteres');
    if (notasBadgeEl) {
      var partesB = [];
      if (pend > 0) partesB.push(pend + (pend === 1 ? ' lembrete' : ' lembretes'));
      if (txt.trim()) partesB.push('notas');
      notasBadgeEl.textContent = partesB.length ? partesB.join(' · ') : 'vazio';
    }
    if (lembClearDoneBtn) lembClearDoneBtn.hidden = feitos === 0;
    if (!lembListEl) return;
    lembListEl.innerHTML = '';
    if (!lembs.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum lembrete ainda. Use para registrar encomendas, compras pendentes ou NPCs para visitar.';
      lembListEl.appendChild(p);
      return;
    }
    lembs.forEach(function (l, idx) {
      var card = document.createElement('div');
      card.className = 'forj-card lembrete-row' + (l.feito ? ' is-done' : '');
      var head = document.createElement('div');
      head.className = 'forj-card-head';
      var left = document.createElement('span');
      left.className = 'backup-import-row-left';
      var chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = !!l.feito;
      chk.setAttribute('aria-label', (l.feito ? 'Reabrir lembrete: ' : 'Concluir lembrete: ') + l.texto);
      chk.addEventListener('change', function () {
        l.feito = chk.checked;
        saveNotasOficina();
        renderNotasOficina();
      });
      var title = document.createElement('span');
      title.className = 'forj-card-title';
      title.textContent = l.texto;
      left.appendChild(chk);
      left.appendChild(title);
      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn-remove';
      rmBtn.innerHTML = ICON_X;
      rmBtn.setAttribute('aria-label', 'Remover lembrete ' + l.texto);
      rmBtn.addEventListener('click', function () {
        var rem = notasOficina.lembretes.splice(idx, 1)[0];
        saveNotasOficina();
        renderNotasOficina();
        showToast('Lembrete removido.', 'Desfazer', function () {
          notasOficina.lembretes.splice(idx, 0, rem);
          saveNotasOficina();
          renderNotasOficina();
        });
      });
      head.appendChild(left);
      head.appendChild(rmBtn);
      card.appendChild(head);
      lembListEl.appendChild(card);
    });
  }

  if (notasTextoEl) {
    var notasSaveTimer = null;
    notasTextoEl.addEventListener('input', function () {
      notasOficina.texto = notasTextoEl.value.slice(0, 8000);
      clearTimeout(notasSaveTimer);
      notasSaveTimer = setTimeout(saveNotasOficina, 250);
      if (notasCharsEl) notasCharsEl.textContent = notasOficina.texto.length + (notasOficina.texto.length === 1 ? ' caractere' : ' caracteres');
      var pend = (notasOficina.lembretes || []).filter(function (l) { return !l.feito; }).length;
      if (notasBadgeEl) {
        var pb = [];
        if (pend > 0) pb.push(pend + (pend === 1 ? ' lembrete' : ' lembretes'));
        if (notasOficina.texto.trim()) pb.push('notas');
        notasBadgeEl.textContent = pb.length ? pb.join(' · ') : 'vazio';
      }
    });
  }
  if (notasCopyBtn) {
    notasCopyBtn.addEventListener('click', function () {
      var partes = [];
      if (notasOficina.texto && notasOficina.texto.trim()) partes.push(notasOficina.texto.trim());
      var lembs = notasOficina.lembretes || [];
      if (lembs.length) {
        partes.push('Lembretes:\n' + lembs.map(function (l) { return (l.feito ? '[✓] ' : '[ ] ') + l.texto; }).join('\n'));
      }
      if (!partes.length) { showToast('O caderno está vazio.'); return; }
      copiarTexto(partes.join('\n\n')).then(function () {
        morphBtn(notasCopyBtn, ICON_CHECK + ' Copiado');
        showToast('Anotações copiadas.');
      }, function () {
        showToast('Não consegui copiar automaticamente neste navegador.');
      });
    });
  }
  function adicionarLembrete() {
    var t = (lembInputEl && lembInputEl.value ? lembInputEl.value : '').trim();
    if (!t) { showToast('Digite o texto do lembrete.'); return; }
    if (!Array.isArray(notasOficina.lembretes)) notasOficina.lembretes = [];
    notasOficina.lembretes.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      texto: t.slice(0, 160),
      feito: false
    });
    if (lembInputEl) lembInputEl.value = '';
    saveNotasOficina();
    renderNotasOficina();
  }
  if (lembAddBtn) lembAddBtn.addEventListener('click', adicionarLembrete);
  if (lembInputEl) {
    lembInputEl.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); adicionarLembrete(); }
    });
  }
  if (lembClearDoneBtn) {
    lembClearDoneBtn.addEventListener('click', function () {
      var prev = JSON.stringify(notasOficina.lembretes);
      var remCount = notasOficina.lembretes.filter(function (l) { return l.feito; }).length;
      if (!remCount) return;
      notasOficina.lembretes = notasOficina.lembretes.filter(function (l) { return !l.feito; });
      saveNotasOficina();
      renderNotasOficina();
      showToast(remCount + (remCount === 1 ? ' lembrete concluído removido.' : ' lembretes concluídos removidos.'), 'Desfazer', function () {
        notasOficina.lembretes = JSON.parse(prev);
        saveNotasOficina();
        renderNotasOficina();
      });
    });
  }
  renderNotasOficina();

  // Regras da Casa opcionais (100% padrão do Guia quando não alterado)
  var REGRAS_CASA_KEY = 'forjador-regras-casa-v1';
  try {
    var rawRc = localStorage.getItem(REGRAS_CASA_KEY);
    if (rawRc) REGRAS_CASA = sanitizarRegrasCasa(JSON.parse(rawRc));
  } catch (e) {}

  var rcDetailsEl = document.getElementById('regras-casa-details');
  var rcBadgeTopEl = document.getElementById('regras-casa-badge');
  var rcCountEl = document.getElementById('regras-casa-count');
  var rcHorasEl = document.getElementById('rc-horas-dia');
  var rcArtesaoEl = document.getElementById('rc-artesao-desc');
  var rcTbCustoEl = document.getElementById('rc-tb-custo');
  var rcEcoMultEl = document.getElementById('rc-eco-mult');
  var rcSintLimEl = document.getElementById('rc-sint-lim');
  var rcResetBtn = document.getElementById('rc-reset-btn');

  function saveRegrasCasa() {
    safeStorageSet(REGRAS_CASA_KEY, JSON.stringify(REGRAS_CASA));
  }

  function aplicarRegrasCasaEmTudo() {
    if (typeof update === 'function') update();
    if (typeof updateMagicos === 'function') updateMagicos();
    if (typeof updateBombas === 'function') updateBombas();
    if (typeof updateHerbal === 'function') updateHerbal();
    if (typeof renderLista === 'function') renderLista();
    if (typeof renderForjadorRef === 'function') renderForjadorRef();
    if (typeof renderSintonizados === 'function') renderSintonizados();
    if (typeof renderTrabalhoBracalUI === 'function') renderTrabalhoBracalUI();
    if (typeof renderEconomiaForjador === 'function') renderEconomiaForjador();
  }

  function renderRegrasCasa() {
    var rc = sanitizarRegrasCasa(REGRAS_CASA);
    REGRAS_CASA = rc;
    var ativo = regrasCasaAtivas(rc);
    if (rcHorasEl) rcHorasEl.value = String(rc.horasDia);
    if (rcArtesaoEl) rcArtesaoEl.value = String(rc.artesaoDesconto);
    if (rcTbCustoEl) rcTbCustoEl.value = String(rc.trabalhoBracalCusto);
    if (rcEcoMultEl) {
      // Valor fora das 4 opções (ex.: 1,2× vindo do Cozinheiro pela ponte) ganha opção própria
      var ecoVal = String(rc.economiaMult);
      if (!Array.prototype.some.call(rcEcoMultEl.options, function (o) { return o.value === ecoVal; })) {
        var opt = document.createElement('option');
        opt.value = ecoVal;
        opt.textContent = ecoVal.replace('.', ',') + '× (personalizado)';
        rcEcoMultEl.appendChild(opt);
      }
      rcEcoMultEl.value = ecoVal;
    }
    if (rcSintLimEl) rcSintLimEl.value = String(rc.sintonizacaoLimite);
    if (rcBadgeTopEl) rcBadgeTopEl.hidden = !ativo;
    if (rcCountEl) {
      if (!ativo) {
        rcCountEl.textContent = 'Padrão do Guia';
      } else {
        var diffs = [];
        if (rc.horasDia !== 12) diffs.push(rc.horasDia + 'h/dia');
        if (rc.artesaoDesconto !== 20) diffs.push('Artesão ' + rc.artesaoDesconto + '%');
        if (rc.trabalhoBracalCusto !== 25) diffs.push('TB ' + rc.trabalhoBracalCusto + ' PO');
        if (rc.economiaMult !== 1) diffs.push('Eco ' + rc.economiaMult + '×');
        if (rc.sintonizacaoLimite !== 'padrao') diffs.push('Sint. ' + rc.sintonizacaoLimite);
        rcCountEl.textContent = diffs.join(' · ');
      }
    }
  }

  function onChangeRegraCasa() {
    REGRAS_CASA = sanitizarRegrasCasa({
      horasDia: rcHorasEl ? rcHorasEl.value : 12,
      artesaoDesconto: rcArtesaoEl ? rcArtesaoEl.value : 20,
      trabalhoBracalCusto: rcTbCustoEl ? rcTbCustoEl.value : 25,
      economiaMult: rcEcoMultEl ? rcEcoMultEl.value : 1,
      sintonizacaoLimite: rcSintLimEl ? rcSintLimEl.value : 'padrao'
    });
    saveRegrasCasa();
    renderRegrasCasa();
    aplicarRegrasCasaEmTudo();
  }

  [rcHorasEl, rcArtesaoEl, rcTbCustoEl, rcEcoMultEl, rcSintLimEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener('change', onChangeRegraCasa);
  });

  if (rcBadgeTopEl && rcDetailsEl) {
    rcBadgeTopEl.addEventListener('click', function () {
      abrirSecao('regras-casa-details');
    });
  }

  if (rcResetBtn) {
    rcResetBtn.addEventListener('click', function () {
      if (!regrasCasaAtivas(REGRAS_CASA)) {
        showToast('As regras já estão no padrão do Guia.');
        return;
      }
      var prev = JSON.stringify(REGRAS_CASA);
      REGRAS_CASA = Object.assign({}, REGRAS_CASA_PADRAO);
      saveRegrasCasa();
      renderRegrasCasa();
      aplicarRegrasCasaEmTudo();
      showToast('Regras restauradas para o padrão do Guia.', 'Desfazer', function () {
        REGRAS_CASA = sanitizarRegrasCasa(JSON.parse(prev));
        saveRegrasCasa();
        renderRegrasCasa();
        aplicarRegrasCasaEmTudo();
      });
    });
  }

  renderRegrasCasa();
  if (regrasCasaAtivas(REGRAS_CASA)) aplicarRegrasCasaEmTudo();
