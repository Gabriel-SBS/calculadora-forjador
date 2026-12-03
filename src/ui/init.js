  function hydrateOficinas() {
    if (!bombaComboEl) {
      bombaComboEl = buildCatalogCombo(
        BOMBAS_DB,
        function () { return bombaById(state.bombaId); },
        'Buscar bomba (ex.: estilhaço, fumaça, santa granada)',
        'bomba-combo-label',
        function (b) { return fmtMoeda(b.preco) + ' · CD ' + b.cd + ' · ' + b.raio; },
        function (b) { state.bombaId = b.id; saveState(); update(); },
        function () { state.bombaId = ''; saveState(); update(); },
        { openEmpty: true }
      );
      bombaComboWrap.innerHTML = '';
      bombaComboWrap.appendChild(bombaComboEl);
    } else {
      bombaComboEl._sync();
    }

    if (!herbalComboEl) {
      herbalComboEl = buildCatalogCombo(
        HERBAL_DB,
        function () { return herbalById(state.herbalId); },
        'Buscar receita (ex.: óleo de linhaça, cura, veneno)',
        'herbal-combo-label',
        function (h) { return fmtMoeda(h.preco) + ' · ' + h.rende; },
        function (h) { state.herbalId = h.id; saveState(); update(); },
        function () { state.herbalId = ''; saveState(); update(); },
        { openEmpty: true }
      );
      herbalComboWrap.innerHTML = '';
      herbalComboWrap.appendChild(herbalComboEl);
    } else {
      herbalComboEl._sync();
    }

    if (!bmMunMatComboEl) {
      bmMunMatComboEl = buildCatalogCombo(
        todosMateriais,
        function () { return state.bmMunMatId ? materialById(state.bmMunMatId) : null; },
        'Buscar material (ex.: aço, prata, tier b, metal)',
        'bm-mun-mat-label',
        function (m) { return 'Tier ' + m.tier + ' · ×' + m.mult + ' · ' + m.mod; },
        function (m) { state.bmMunMatId = m.id; saveState(); update(); },
        function () { state.bmMunMatId = ''; saveState(); update(); }
      );
      bmMunMatWrap.innerHTML = '';
      bmMunMatWrap.appendChild(bmMunMatComboEl);
    } else {
      bmMunMatComboEl._sync();
    }

    if (!bmPolvComboEl) {
      bmPolvComboEl = buildCatalogCombo(
        POLVORAS_BOMBA_DB,
        function () { return polvoraBombaById(state.bmPolvId); },
        'Buscar pólvora (ex.: negra, elukiana, vermelha)',
        'bm-polv-label',
        function (p) { return fmtMoeda(p.preco) + '/carga'; },
        function (p) { state.bmPolvId = p.id; saveState(); update(); },
        function () { state.bmPolvId = ''; saveState(); update(); },
        { openEmpty: true }
      );
      bmPolvWrap.innerHTML = '';
      bmPolvWrap.appendChild(bmPolvComboEl);
    } else {
      bmPolvComboEl._sync();
    }

    if (state.bmMunId === 'Bala (1 unidade)') state.bmMunId = 'Bala — funda / arma de fogo (1 unidade)';
    bmMunSelect.value = state.bmMunId || '';
    bmMunCampo.mostrar(state.bmMunPde, state.bmMunPdeMoeda);
    bmAmmoQtdInput.value = state.bmMunModQtd == null ? 5 : state.bmMunModQtd;
    bmAmmoExistenteSwitch.setAttribute('aria-checked', state.bmMunModExistente ? 'true' : 'false');
    bmPressaSwitch.setAttribute('aria-checked', state.bmPressa ? 'true' : 'false');
    bmObraSwitch.setAttribute('aria-checked', state.bmObra ? 'true' : 'false');
    bmAjudanteSwitch.setAttribute('aria-checked', state.bmAjudante ? 'true' : 'false');
    bmPolvQtdInput.value = state.bmPolvQtd || 1;
    renderBmAmmoMods();
    setBmTipo(state.bmTipo || 'bomba', true);

    if (!bombaPolvoraComboEl) {
      bombaPolvoraComboEl = buildCatalogCombo(
        POLVORAS_BOMBA_DB,
        function () { return polvoraBombaById(state.bombaPolvora); },
        'Buscar carga de pólvora (padrão: Pólvora Negra)',
        'bomba-polvora-label',
        function (p) { return p.id === 'negra' ? 'Padrão' : '+' + fmtMoeda(p.preco - 5) + '/carga'; },
        function (p) { state.bombaPolvora = p.id; saveState(); update(); },
        function () { state.bombaPolvora = ''; saveState(); update(); },
        { openEmpty: true }
      );
      bombaPolvoraWrap.innerHTML = '';
      bombaPolvoraWrap.appendChild(bombaPolvoraComboEl);
    } else {
      bombaPolvoraComboEl._sync();
    }

    bombaQtdInput.value = state.bombaQtd || 1;
    bombaDesInput.value = state.bombaDes == null ? 0 : state.bombaDes;
    bombaBpInput.value = state.bombaBp || 2;
    bombaLucroInput.value = state.bombaLucro == null ? 50 : state.bombaLucro;
    bombaForjadorSwitch.setAttribute('aria-checked', state.bombaForjador !== false ? 'true' : 'false');
    bombaArtesaoSwitch.setAttribute('aria-checked', state.bombaArtesao !== false ? 'true' : 'false');
    bombaPossuidosSwitch.setAttribute('aria-checked', state.bombaPossuidos ? 'true' : 'false');
    bombaMestreSwitch.setAttribute('aria-checked', state.bombaMestre ? 'true' : 'false');
    bombaFormatoBtns.forEach(function (x) {
      var on = x.getAttribute('data-bformato') === (state.bombaFormato || 'bomba');
      x.classList.toggle('active', on);
      x.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    bombaModoBtns.forEach(function (x) {
      var on = x.getAttribute('data-bmodo') === (state.bombaModo || 'proprio');
      x.classList.toggle('active', on);
      x.setAttribute('aria-checked', on ? 'true' : 'false');
    });

    herbalQtdInput.value = state.herbalQtd || 1;
    herbalArtesaoSwitch.setAttribute('aria-checked', state.herbalArtesao !== false ? 'true' : 'false');
    if (herbalAjudanteSwitch) herbalAjudanteSwitch.setAttribute('aria-checked', state.herbalAjudante ? 'true' : 'false');
    herbalOrigemBtns.forEach(function (x) {
      var on = x.getAttribute('data-horigem') === (state.herbalOrigem || 'comprar-ramos');
      x.classList.toggle('active', on);
      x.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    herbalLucroInput.value = state.herbalLucro == null ? 50 : state.herbalLucro;
    herbalModoBtns.forEach(function (x) {
      var on = x.getAttribute('data-hmodo') === (state.herbalModo || 'proprio');
      x.classList.toggle('active', on);
      x.setAttribute('aria-checked', on ? 'true' : 'false');
    });

    // Comparador de materiais lado a lado (Forja)
    if (!Array.isArray(state.compMats) || state.compMats.length !== 3) state.compMats = ['', '', ''];
    if (!window._compMatCombos) window._compMatCombos = [null, null, null];
    [0, 1, 2].forEach(function (slot) {
      var host = document.getElementById('comp-mat-' + slot);
      if (!host) return;
      if (!window._compMatCombos[slot]) {
        window._compMatCombos[slot] = buildCatalogCombo(
          todosMateriais,
          function () { return state.compMats[slot] ? materialById(state.compMats[slot]) : null; },
          'Buscar material ' + (slot + 1) + ' (ex.: aço, mithral, tier b)',
          'comp-mat-' + slot + '-label',
          function (m) { return 'Tier ' + m.tier + ' · ×' + m.mult + (m.mod && m.mod !== '+0' && m.mod !== '0' ? ' · ' + m.mod : ''); },
          function (m) { state.compMats[slot] = m.id; saveState(); renderCompMateriais(); },
          function () { state.compMats[slot] = ''; saveState(); renderCompMateriais(); }
        );
        host.innerHTML = '';
        host.appendChild(window._compMatCombos[slot]);
      } else {
        window._compMatCombos[slot]._sync();
      }
    });
  }

  function hydrateForm() {
    if (state.mostrarDureza === undefined) state.mostrarDureza = true;
    if (!state.magicoRaridade) state.magicoRaridade = 'comum';
    pdeCampo.mostrar(state.pde, state.pdeMoeda);
    artesaoSwitch.setAttribute('aria-checked', state.artesao ? 'true' : 'false');
    materiaisSwitch.setAttribute('aria-checked', state.materiaisPossuidos ? 'true' : 'false');
    durezaSwitch.setAttribute('aria-checked', state.mostrarDureza ? 'true' : 'false');
    pressaSwitch.setAttribute('aria-checked', state.pressa ? 'true' : 'false');
    fracaoSwitch.setAttribute('aria-checked', state.fracaoFixa ? 'true' : 'false');
    lucroInput.value = state.lucro;
    syncLucroPresets();
    magicoRaridadeSelect.value = state.magicoRaridade || 'comum';
    peritoSwitch.setAttribute('aria-checked', state.peritoItensMagicos ? 'true' : 'false');
    especialistaSwitch.setAttribute('aria-checked', state.especialistaItensMagicos ? 'true' : 'false');
    syncAutoSwitches();
    excaliburSwitch.setAttribute('aria-checked', state.excalibur ? 'true' : 'false');
    SIMPLE_SWITCHES.forEach(function (sw) {
      document.getElementById(sw[0]).setAttribute('aria-checked', state[sw[1]] ? 'true' : 'false');
    });
    transmutNivelSelect.value = state.transmutNivel || '3';
    equipWrap.innerHTML = '';
    equipWrap.appendChild(buildEquipCombo());
    showEquipInfo();
    renderMods();
    syncMagicoRaridade();
    renderMaterials();
    setMode(state.modo || 'proprio');
    setTipo(state.tipoItem || 'arma');
    setPeso(state.peso || '');
    setArtesaoModo(state.artesaoModo || 'duplo');
    initTransmutCombos();
    hydrateOficinas();
    setArtesao(state.artesao !== false, true);
    setOficina(state.oficina || 'forja', true);
    if (typeof syncArcanoModoBtns === 'function') syncArcanoModoBtns();
    update();
    updateMagicos();
  }

  state = loadState();
  hydrateForm();
  if (loadedFromShare) {
    showToast('Receita carregada do link compartilhado.');
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch (e) {}
  } else if (foreignShareRejected) {
    showToast('Este link pertence a outra calculadora e foi ignorado.');
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch (e) {}
  }

  // Barra de custo (celular): aparece quando o resultado sai da tela; toque leva até ele
  var costBar = document.getElementById('cost-bar');
  function setCostBar(show) {
    costBar.classList.toggle('show', show);
    costBar.tabIndex = show ? 0 : -1;
    costBar.setAttribute('aria-hidden', show ? 'false' : 'true');
  }
  setCostBar(false);
  costBar.addEventListener('click', function () {
    resultCard.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      setCostBar(!entries[0].isIntersecting);
    }, { threshold: 0.15 }).observe(resultCard);
  }

  // Exemplos clicáveis dentro de "Como funciona a pesquisa?"
  var SEARCH_INFO_TARGET = {
    'equip-search-info': '#equip-wrap .mat-search',
    'mat-search-info': '#materials-wrap .mat-search',
    'bomba-search-info': '#bomba-combo-wrap .mat-search',
    'bomba-polvora-search-info': '#bomba-polvora-wrap .mat-search',
    'bm-mat-search-info': '#bm-mun-mat-wrap .mat-search',
    'polv-search-info': '#bm-polv-wrap .mat-search',
    'herbal-search-info': '#herbal-combo-wrap .mat-search'
  };
  Object.keys(SEARCH_INFO_TARGET).forEach(function (infoId) {
    var box = document.getElementById(infoId);
    if (!box) return;
    Array.prototype.forEach.call(box.querySelectorAll('code'), function (codeEl) {
      codeEl.classList.add('search-ex');
      codeEl.setAttribute('role', 'button');
      codeEl.setAttribute('tabindex', '0');
      codeEl.title = 'Clique para buscar "' + codeEl.textContent + '"';
      function runExample() {
        var target = document.querySelector(SEARCH_INFO_TARGET[infoId]);
        if (!target) return;
        target.value = codeEl.textContent;
        target.focus();
        target.dispatchEvent(new Event('input', { bubbles: true }));
      }
      codeEl.addEventListener('click', runExample);
      codeEl.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); runExample(); }
      });
    });
  });

  // Atalho '/' foca a busca principal da aba ativa
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var tag = ev.target && ev.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ev.target && ev.target.isContentEditable)) return;
    var sel = state.oficina === 'herbalismo'
      ? '#herbal-combo-wrap .mat-search'
      : state.oficina === 'arcano'
        ? '#transmut-origem-wrap .mat-search'
        : state.oficina === 'bombas'
          ? (state.bmTipo === 'municao' ? '#bm-mun-mat-wrap .mat-search' : state.bmTipo === 'polvora' ? '#bm-polv-wrap .mat-search' : '#bomba-combo-wrap .mat-search')
          : '#equip-wrap .mat-search';
    var input = document.querySelector(sel);
    if (!input || input.offsetParent === null) return;
    ev.preventDefault();
    input.focus();
    input.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  });

  // Perfil do Forjador (Nível + Arquétipo) e Modo Progressão no topo
  var progSwitchEl = document.getElementById('prog-switch');
  var perfilNivelEl = document.getElementById('perfil-nivel');
  var perfilArqEl = document.getElementById('perfil-arquetipo');
  var arcanoModoBtns = Array.prototype.slice.call(document.querySelectorAll('#arcano-modo-seg .seg-btn'));
  var arcanoIrForjaBtn = document.getElementById('arcano-ir-forja-btn');

  function syncArcanoModoBtns() {
    var m = state.arcanoModo || 'encantar';
    Array.prototype.forEach.call(document.querySelectorAll('#arcano-modo-seg .seg-btn'), function (b) {
      var on = b.getAttribute('data-amodo') === m;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }
  syncArcanoModoBtns();

  if (progSwitchEl) {
    progSwitchEl.addEventListener('click', function () {
      state.modoProgressao = state.modoProgressao === false;
      saveState();
      update();
      showToast(state.modoProgressao ? 'Modo Progressão ativado (mostra só o liberado no seu nível).' : 'Modo livre ativado (todas as opções visíveis).');
    });
  }
  if (perfilNivelEl) {
    perfilNivelEl.addEventListener('input', function () {
      state.nivelForjador = Math.max(1, Math.min(20, Math.floor(num(perfilNivelEl.value, 1))));
      var prog = forjadorProgresso(state.nivelForjador, state.arquetipoForjador);
      if (state.modoProgressao !== false && prog.temTransmutacao) {
        state.transmutNivel = String(prog.transmutNivelMax);
        if (transmutNivelSelect) transmutNivelSelect.value = state.transmutNivel;
      }
      saveState();
      if (typeof renderForjadorRef === 'function') renderForjadorRef();
      update();
    });
  }
  if (perfilArqEl) {
    perfilArqEl.addEventListener('change', function () {
      state.arquetipoForjador = perfilArqEl.value || 'geral';
      var prog = forjadorProgresso(state.nivelForjador, state.arquetipoForjador);
      if (state.modoProgressao !== false && prog.temTransmutacao) {
        state.transmutNivel = String(prog.transmutNivelMax);
        if (transmutNivelSelect) transmutNivelSelect.value = state.transmutNivel;
      }
      saveState();
      update();
    });
  }
  arcanoModoBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.arcanoModo = btn.getAttribute('data-amodo') === 'transmutar' ? 'transmutar' : 'encantar';
      syncArcanoModoBtns();
      saveState();
      update();
    });
  });
  if (arcanoIrForjaBtn) {
    arcanoIrForjaBtn.addEventListener('click', function () {
      setOficina('forja');
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  // Limpar apenas o item atual sem mexer nas opções do personagem
  var limparForjaBtn = document.getElementById('limpar-forja-btn');
  if (limparForjaBtn) {
    limparForjaBtn.addEventListener('click', function () {
      var prev = JSON.stringify({
        pde: state.pde, pdeMoeda: state.pdeMoeda, equipNome: state.equipNome,
        materials: state.materials, mods: state.mods, modExistente: state.modExistente,
        peso: state.peso, tipoItem: state.tipoItem, modo: state.modo,
        magicoRaridade: state.magicoRaridade, magicoCustoBase: state.magicoCustoBase,
        magicoTempoBase: state.magicoTempoBase
      });
      state.pde = '';
      state.pdeMoeda = 'po';
      state.equipNome = '';
      state.materials = [{ materialId: '', name: '', mult: '', tier: '' }];
      state.mods = [];
      state.modExistente = false;
      state.peso = '';
      state.modo = 'proprio';
      saveState();
      hydrateForm();
      showToast('Item limpo (opções do Forjador mantidas).', 'Desfazer', function () {
        Object.assign(state, JSON.parse(prev));
        saveState();
        hydrateForm();
      });
    });
  }
  var limparBombaBtn = document.getElementById('limpar-bomba-btn');
  if (limparBombaBtn) {
    limparBombaBtn.addEventListener('click', function () {
      var prev = JSON.stringify({
        bombaId: state.bombaId, bombaFormato: state.bombaFormato, bombaQtd: state.bombaQtd, bombaPolvora: state.bombaPolvora,
        bmMunId: state.bmMunId, bmMunPde: state.bmMunPde, bmMunPdeMoeda: state.bmMunPdeMoeda, bmMunMatId: state.bmMunMatId,
        bmMunMod: state.bmMunMod, bmMunModQtd: state.bmMunModQtd, bmMunModExistente: state.bmMunModExistente,
        bmPolvId: state.bmPolvId, bmPolvQtd: state.bmPolvQtd
      });
      state.bombaId = '';
      state.bombaFormato = 'bomba';
      state.bombaQtd = 1;
      state.bombaPolvora = '';
      state.bmMunId = '';
      state.bmMunPde = '';
      state.bmMunPdeMoeda = 'po';
      state.bmMunMatId = '';
      state.bmMunMod = -1;
      state.bmMunModQtd = 5;
      state.bmMunModExistente = false;
      state.bmPolvId = '';
      state.bmPolvQtd = 1;
      saveState();
      hydrateForm();
      showToast('Item de Bombas/Munições limpo.', 'Desfazer', function () {
        Object.assign(state, JSON.parse(prev));
        saveState();
        hydrateForm();
      });
    });
  }
  var limparHerbalBtn = document.getElementById('limpar-herbal-btn');
  if (limparHerbalBtn) {
    limparHerbalBtn.addEventListener('click', function () {
      var prev = JSON.stringify({ herbalId: state.herbalId, herbalQtd: state.herbalQtd, herbalModo: state.herbalModo });
      state.herbalId = '';
      state.herbalQtd = 1;
      state.herbalModo = 'proprio';
      saveState();
      hydrateForm();
      showToast('Receita herbal limpa.', 'Desfazer', function () {
        Object.assign(state, JSON.parse(prev));
        saveState();
        hydrateForm();
      });
    });
  }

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
    try { localStorage.setItem(FAVORITOS_KEY, JSON.stringify(favoritos)); } catch (e) {}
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

  if (favSaveBtn) {
    favSaveBtn.addEventListener('click', function () {
      var r = resumoAtual();
      if (!r) { showToast('Preencha um item antes de salvar nos favoritos.'); return; }
      var nome = (favNomeInput && favNomeInput.value ? favNomeInput.value : '').trim() || linhaTitulo(r);
      var resumo = fmtMoeda(r.valor) + (r.horas != null ? ' · ' + fmt(r.horas) + 'h' : '') + (r.mats && r.mats.length ? ' · ' + r.mats.join(' + ') : '');
      favoritos.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        oficina: state.oficina || 'forja',
        nome: nome,
        resumo: resumo,
        snapshot: JSON.parse(JSON.stringify(state))
      });
      if (favNomeInput) favNomeInput.value = '';
      saveFavoritos();
      renderFavoritos();
      showToast('Projeto salvo nos favoritos: ' + nome);
    });
  }
  renderFavoritos();

  // Materiais Homebrew (cadastrar, editar, usar, exportar e importar JSON deduplicado)
  var HB_MAT_KEY = 'forjador-homebrew-mats-v1';
  var hbEditIdx = -1;
  try {
    var rawHb = localStorage.getItem(HB_MAT_KEY);
    var parsedHb = rawHb ? JSON.parse(rawHb) : [];
    if (Array.isArray(parsedHb)) {
      HOMEBREW_MATERIALS.length = 0;
      parsedHb.forEach(function (m) {
        if (!m || !m.nome) return;
        prepareMaterialBlob(m);
        HOMEBREW_MATERIALS.push(m);
      });
    }
  } catch (e) {}

  var hbNomeEl = document.getElementById('hb-mat-nome');
  var hbCatEl = document.getElementById('hb-mat-cat');
  var hbTierEl = document.getElementById('hb-mat-tier');
  var hbMultEl = document.getElementById('hb-mat-mult');
  var hbModEl = document.getElementById('hb-mat-mod');
  var hbDurEl = document.getElementById('hb-mat-dur');
  var hbPesoEl = document.getElementById('hb-mat-peso');
  var hbVivoEl = document.getElementById('hb-mat-vivo');
  var hbPesadoEl = document.getElementById('hb-mat-pesado');
  var hbVantEl = document.getElementById('hb-mat-vant');
  var hbSaveBtn = document.getElementById('hb-mat-save-btn');
  var hbExportBtn = document.getElementById('hb-mat-export-btn');
  var hbImportBtn = document.getElementById('hb-mat-import-btn');
  var hbFileInput = document.getElementById('hb-mat-file-input');
  var hbListEl = document.getElementById('hb-mat-list');
  var hbCountEl = document.getElementById('hb-mat-count');

  function saveHomebrewMaterials() {
    try {
      var clean = HOMEBREW_MATERIALS.map(function (m) {
        return {
          id: m.id, nome: m.nome, categoria: m.categoria, tier: m.tier,
          mult: m.mult, mod: m.mod, dureza: m.dureza, vantagens: m.vantagens || '',
          desvantagens: m.desvantagens || '', pesoMult: m.pesoMult || 1,
          materialVivo: !!m.materialVivo, forcaPesado: !!m.forcaPesado, homebrew: true
        };
      });
      localStorage.setItem(HB_MAT_KEY, JSON.stringify(clean));
    } catch (e) {}
  }

  function aplicarMaterialHomebrew(m) {
    var slot = -1;
    for (var i = 0; i < state.materials.length; i++) {
      if (!state.materials[i].materialId && !state.materials[i].name) { slot = i; break; }
    }
    var row = { materialId: m.id, name: m.nome, mult: String(m.mult), tier: m.tier };
    if (slot !== -1) state.materials[slot] = row;
    else if (state.materials.length < maxMaterials()) state.materials.push(row);
    else state.materials[state.materials.length - 1] = row;
    saveState();
    renderMaterials();
    update();
    updateMagicos();
    showToast('Material aplicado: ' + m.nome);
  }

  function renderHomebrewMaterials() {
    if (hbCountEl) hbCountEl.textContent = HOMEBREW_MATERIALS.length + (HOMEBREW_MATERIALS.length === 1 ? ' salvo' : ' salvos');
    if (!hbListEl) return;
    hbListEl.innerHTML = '';
    if (!HOMEBREW_MATERIALS.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum material homebrew cadastrado ainda. Materiais salvos aparecem na busca de Materiais e no Comparador.';
      hbListEl.appendChild(p);
      return;
    }
    HOMEBREW_MATERIALS.forEach(function (m, idx) {
      var card = document.createElement('div');
      card.className = 'forj-card';
      var head = document.createElement('div');
      head.className = 'forj-card-head';
      var title = document.createElement('span');
      title.className = 'forj-card-title';
      title.textContent = m.nome;
      var meta = document.createElement('span');
      meta.className = 'forj-card-meta';
      meta.textContent = 'Tier ' + m.tier + ' · ×' + m.mult + ' · ' + m.mod + ' · ' + m.dureza + ' · ' + m.categoria;
      title.appendChild(meta);
      var acts = document.createElement('div');
      acts.className = 'forj-card-actions';
      var editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-ghost li-open-btn';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', function () {
        hbEditIdx = idx;
        if (hbNomeEl) hbNomeEl.value = m.nome || '';
        if (hbCatEl) hbCatEl.value = m.categoria || 'Metais';
        if (hbTierEl) hbTierEl.value = m.tier || 'C';
        if (hbMultEl) hbMultEl.value = m.mult != null ? m.mult : 20;
        if (hbModEl) hbModEl.value = m.mod || '+0';
        if (hbDurEl) hbDurEl.value = m.dureza || 'd8';
        if (hbPesoEl) hbPesoEl.value = String(m.pesoMult || 1);
        if (hbVivoEl) hbVivoEl.value = m.materialVivo ? '1' : '0';
        if (hbPesadoEl) hbPesadoEl.value = m.forcaPesado ? '1' : '0';
        if (hbVantEl) hbVantEl.value = m.vantagens || '';
        if (hbSaveBtn) hbSaveBtn.textContent = 'Atualizar material';
        if (hbNomeEl) hbNomeEl.focus();
      });
      var useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'btn-ghost li-open-btn';
      useBtn.textContent = 'Usar';
      useBtn.addEventListener('click', function () { aplicarMaterialHomebrew(m); });
      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn-remove';
      rmBtn.innerHTML = ICON_X;
      rmBtn.setAttribute('aria-label', 'Remover material homebrew ' + m.nome);
      rmBtn.addEventListener('click', function () {
        var rem = HOMEBREW_MATERIALS.splice(idx, 1)[0];
        if (hbEditIdx === idx) {
          hbEditIdx = -1;
          if (hbSaveBtn) hbSaveBtn.textContent = 'Salvar material';
        } else if (hbEditIdx > idx) {
          hbEditIdx--;
        }
        saveHomebrewMaterials();
        renderHomebrewMaterials();
        showToast('Material removido: ' + rem.nome, 'Desfazer', function () {
          HOMEBREW_MATERIALS.splice(idx, 0, rem);
          saveHomebrewMaterials();
          renderHomebrewMaterials();
        });
      });
      acts.appendChild(editBtn);
      acts.appendChild(useBtn);
      acts.appendChild(rmBtn);
      head.appendChild(title);
      head.appendChild(acts);
      card.appendChild(head);
      if (m.vantagens) {
        var desc = document.createElement('p');
        desc.className = 'forj-card-desc';
        desc.textContent = m.vantagens;
        card.appendChild(desc);
      }
      hbListEl.appendChild(card);
    });
  }

  if (hbSaveBtn) {
    hbSaveBtn.addEventListener('click', function () {
      var nome = (hbNomeEl && hbNomeEl.value ? hbNomeEl.value : '').trim();
      if (!nome) { showToast('Informe o nome do material homebrew.'); return; }
      var editando = hbEditIdx >= 0 && HOMEBREW_MATERIALS[hbEditIdx];
      var mult = Math.max(0, num(hbMultEl ? hbMultEl.value : 20, 20));
      var modTxt = (hbModEl && hbModEl.value ? hbModEl.value : '+0').trim() || '+0';
      var reg = {
        id: editando ? HOMEBREW_MATERIALS[hbEditIdx].id : ('hb_mat_' + Date.now().toString(36)),
        nome: nome,
        categoria: hbCatEl ? hbCatEl.value : 'Metais',
        tier: hbTierEl ? hbTierEl.value : 'C',
        mult: mult,
        mod: modTxt,
        dureza: hbDurEl ? hbDurEl.value : 'd8',
        pesoMult: hbPesoEl ? (Number(hbPesoEl.value) || 1) : 1,
        materialVivo: hbVivoEl ? hbVivoEl.value === '1' : false,
        forcaPesado: hbPesadoEl ? hbPesadoEl.value === '1' : false,
        vantagens: (hbVantEl && hbVantEl.value ? hbVantEl.value : '').trim(),
        desvantagens: '',
        homebrew: true
      };
      prepareMaterialBlob(reg);
      if (editando) {
        HOMEBREW_MATERIALS[hbEditIdx] = reg;
        hbEditIdx = -1;
        hbSaveBtn.textContent = 'Salvar material';
      } else {
        HOMEBREW_MATERIALS.push(reg);
      }
      if (hbNomeEl) hbNomeEl.value = '';
      if (hbVantEl) hbVantEl.value = '';
      saveHomebrewMaterials();
      renderHomebrewMaterials();
      showToast((editando ? 'Material homebrew atualizado: ' : 'Material homebrew salvo e disponível na busca: ') + nome);
    });
  }

  if (hbExportBtn) {
    hbExportBtn.addEventListener('click', function () {
      if (!HOMEBREW_MATERIALS.length) { showToast('Cadastre ao menos 1 material homebrew para exportar.'); return; }
      var payload = { app: APP_ID, tipo: 'homebrew-materiais', v: APP_LINK_V, materiais: HOMEBREW_MATERIALS };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'forjador-homebrew-materiais.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast('Materiais homebrew exportados em JSON.');
    });
  }

  if (hbImportBtn && hbFileInput) {
    hbImportBtn.addEventListener('click', function () { hbFileInput.click(); });
    hbFileInput.addEventListener('change', function () {
      var file = hbFileInput.files && hbFileInput.files[0];
      hbFileInput.value = '';
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(String(reader.result || ''));
          var arr = Array.isArray(data) ? data : (data && Array.isArray(data.materiais) ? data.materiais : null);
          if (!arr || !arr.length) { showToast('Arquivo JSON sem materiais válidos.'); return; }
          var added = 0, updated = 0;
          arr.forEach(function (c) {
            if (!c || !c.nome) return;
            var nomeStr = String(c.nome).trim();
            if (!nomeStr) return;
            var norm = normalizeSearch(nomeStr);
            var existingIdx = -1;
            for (var i = 0; i < HOMEBREW_MATERIALS.length; i++) {
              if ((c.id && HOMEBREW_MATERIALS[i].id === c.id) || normalizeSearch(HOMEBREW_MATERIALS[i].nome) === norm) {
                existingIdx = i;
                break;
              }
            }
            var entry = {
              id: existingIdx !== -1 ? HOMEBREW_MATERIALS[existingIdx].id : (c.id || ('hb_mat_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5))),
              nome: nomeStr,
              categoria: CATEGORIA_ORDER.indexOf(c.categoria) !== -1 ? c.categoria : 'Metais',
              tier: TIER_ORDER.indexOf(c.tier) !== -1 ? c.tier : 'C',
              mult: Math.max(0, num(c.mult, 20)),
              mod: String(c.mod || '+0'),
              dureza: DUREZA_RANK[c.dureza] ? c.dureza : 'd8',
              pesoMult: Number(c.pesoMult) || 1,
              materialVivo: !!c.materialVivo,
              forcaPesado: !!c.forcaPesado,
              vantagens: String(c.vantagens || ''),
              desvantagens: String(c.desvantagens || ''),
              homebrew: true
            };
            prepareMaterialBlob(entry);
            if (existingIdx !== -1) { HOMEBREW_MATERIALS[existingIdx] = entry; updated++; }
            else { HOMEBREW_MATERIALS.push(entry); added++; }
          });
          saveHomebrewMaterials();
          renderHomebrewMaterials();
          var parts = [];
          if (added) parts.push(added + ' importado(s)');
          if (updated) parts.push(updated + ' atualizado(s)');
          showToast('Materiais homebrew: ' + (parts.length ? parts.join(', ') : 'nenhuma alteração') + '.');
        } catch (e) {
          showToast('Não foi possível ler o JSON de materiais.');
        }
      };
      reader.readAsText(file);
    });
  }
  renderHomebrewMaterials();

  // Referência Rápida do Forjador (níveis 1–20)
  var refNivelInput = document.getElementById('forj-nivel-input');
  var refAplicarBtn = document.getElementById('forj-aplicar-nivel-btn');
  var refTbodyEl = document.getElementById('forj-ref-tbody');
  var refBadgeEl = document.getElementById('forj-ref-badge');

  function renderForjadorRef() {
    var nv = Math.max(1, Math.min(20, Math.floor(num(state.nivelForjador, 1))));
    state.nivelForjador = nv;
    if (refNivelInput && document.activeElement !== refNivelInput) refNivelInput.value = nv;
    var linAtual = FORJADOR_NIVEIS[nv - 1] || FORJADOR_NIVEIS[0];
    if (refBadgeEl) refBadgeEl.textContent = 'Nv. ' + nv + ' · BP +' + linAtual.bp;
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

  if (refNivelInput) {
    refNivelInput.addEventListener('input', function () {
      state.nivelForjador = Math.max(1, Math.min(20, Math.floor(num(refNivelInput.value, 1))));
      saveState();
      renderForjadorRef();
      update();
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

  // Equipamentos Homebrew (cadastrar, editar, usar, exportar e importar JSON deduplicado)
  var HB_EQ_KEY = 'forjador-homebrew-equips-v1';
  var hbEqEditIdx = -1;
  try {
    var rawHbEq = localStorage.getItem(HB_EQ_KEY);
    var parsedHbEq = rawHbEq ? JSON.parse(rawHbEq) : [];
    if (Array.isArray(parsedHbEq)) {
      HOMEBREW_EQUIPS.length = 0;
      parsedHbEq.forEach(function (e) { if (e && e.nome) HOMEBREW_EQUIPS.push(e); });
    }
  } catch (e) {}

  var hbEqNomeEl = document.getElementById('hb-eq-nome');
  var hbEqTipoEl = document.getElementById('hb-eq-tipo');
  var hbEqPdeEl = document.getElementById('hb-eq-pde');
  var hbEqPesoEl = document.getElementById('hb-eq-peso');
  var hbEqSaveBtn = document.getElementById('hb-eq-save-btn');
  var hbEqExportBtn = document.getElementById('hb-eq-export-btn');
  var hbEqImportBtn = document.getElementById('hb-eq-import-btn');
  var hbEqFileInput = document.getElementById('hb-eq-file-input');
  var hbEqListEl = document.getElementById('hb-eq-list');
  var hbEqCountEl = document.getElementById('hb-equip-count');

  function saveHomebrewEquips() {
    try { localStorage.setItem(HB_EQ_KEY, JSON.stringify(HOMEBREW_EQUIPS)); } catch (e) {}
  }

  function renderHomebrewEquips() {
    if (hbEqCountEl) hbEqCountEl.textContent = HOMEBREW_EQUIPS.length + (HOMEBREW_EQUIPS.length === 1 ? ' salvo' : ' salvos');
    if (!hbEqListEl) return;
    hbEqListEl.innerHTML = '';
    if (!HOMEBREW_EQUIPS.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum equipamento homebrew cadastrado ainda. Itens salvos aparecem na busca de Equipamentos da Forja.';
      hbEqListEl.appendChild(p);
      return;
    }
    HOMEBREW_EQUIPS.forEach(function (eq, idx) {
      var card = document.createElement('div');
      card.className = 'forj-card';
      var head = document.createElement('div');
      head.className = 'forj-card-head';
      var title = document.createElement('span');
      title.className = 'forj-card-title';
      title.textContent = eq.nome;
      var meta = document.createElement('span');
      meta.className = 'forj-card-meta';
      meta.textContent = (eq.tipo === 'armadura' ? 'Armadura/Escudo' : 'Arma/Foco') + ' · PDE ' + fmtMoeda(eq.pde) + (eq.pesoKg != null ? ' · ' + fmtKg(eq.pesoKg) : '');
      title.appendChild(meta);
      var acts = document.createElement('div');
      acts.className = 'forj-card-actions';
      var editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-ghost li-open-btn';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', function () {
        hbEqEditIdx = idx;
        if (hbEqNomeEl) hbEqNomeEl.value = eq.nome || '';
        if (hbEqTipoEl) hbEqTipoEl.value = eq.tipo === 'armadura' ? 'armadura' : 'arma';
        if (hbEqPdeEl) hbEqPdeEl.value = eq.pde != null ? eq.pde : 15;
        if (hbEqPesoEl) hbEqPesoEl.value = eq.pesoKg != null ? eq.pesoKg : 1.5;
        if (hbEqSaveBtn) hbEqSaveBtn.textContent = 'Atualizar equipamento';
        if (hbEqNomeEl) hbEqNomeEl.focus();
      });
      var useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'btn-ghost li-open-btn';
      useBtn.textContent = 'Usar';
      useBtn.addEventListener('click', function () {
        state.equipNome = eq.nome;
        state.pde = eq.pde;
        state.pdeMoeda = 'po';
        state.tipoItem = eq.tipo === 'armadura' ? 'armadura' : 'arma';
        saveState();
        hydrateForm();
        showToast('Equipamento aplicado: ' + eq.nome);
      });
      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn-remove';
      rmBtn.innerHTML = ICON_X;
      rmBtn.setAttribute('aria-label', 'Remover equipamento homebrew ' + eq.nome);
      rmBtn.addEventListener('click', function () {
        var rem = HOMEBREW_EQUIPS.splice(idx, 1)[0];
        if (hbEqEditIdx === idx) { hbEqEditIdx = -1; if (hbEqSaveBtn) hbEqSaveBtn.textContent = 'Salvar equipamento'; }
        else if (hbEqEditIdx > idx) hbEqEditIdx--;
        saveHomebrewEquips();
        renderHomebrewEquips();
        showToast('Equipamento removido: ' + rem.nome, 'Desfazer', function () {
          HOMEBREW_EQUIPS.splice(idx, 0, rem);
          saveHomebrewEquips();
          renderHomebrewEquips();
        });
      });
      acts.appendChild(editBtn);
      acts.appendChild(useBtn);
      acts.appendChild(rmBtn);
      head.appendChild(title);
      head.appendChild(acts);
      card.appendChild(head);
      hbEqListEl.appendChild(card);
    });
  }

  if (hbEqSaveBtn) {
    hbEqSaveBtn.addEventListener('click', function () {
      var nome = (hbEqNomeEl && hbEqNomeEl.value ? hbEqNomeEl.value : '').trim();
      if (!nome) { showToast('Informe o nome do equipamento homebrew.'); return; }
      var editando = hbEqEditIdx >= 0 && HOMEBREW_EQUIPS[hbEqEditIdx];
      var reg = {
        nome: nome,
        tipo: hbEqTipoEl && hbEqTipoEl.value === 'armadura' ? 'armadura' : 'arma',
        grupo: 'Homebrew da mesa',
        pde: Math.max(0, num(hbEqPdeEl ? hbEqPdeEl.value : 15, 15)),
        pesoKg: Math.max(0, num(hbEqPesoEl ? hbEqPesoEl.value : 1.5, 1.5)),
        peso: '',
        homebrew: true
      };
      if (editando) {
        HOMEBREW_EQUIPS[hbEqEditIdx] = reg;
        hbEqEditIdx = -1;
        hbEqSaveBtn.textContent = 'Salvar equipamento';
      } else {
        HOMEBREW_EQUIPS.push(reg);
      }
      if (hbEqNomeEl) hbEqNomeEl.value = '';
      saveHomebrewEquips();
      renderHomebrewEquips();
      showToast((editando ? 'Equipamento homebrew atualizado: ' : 'Equipamento homebrew salvo na busca: ') + nome);
    });
  }
  if (hbEqExportBtn) {
    hbEqExportBtn.addEventListener('click', function () {
      if (!HOMEBREW_EQUIPS.length) { showToast('Cadastre ao menos 1 equipamento homebrew para exportar.'); return; }
      var blob = new Blob([JSON.stringify({ app: APP_ID, tipo: 'homebrew-equips', v: APP_LINK_V, equipamentos: HOMEBREW_EQUIPS }, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'forjador-homebrew-equipamentos.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast('Equipamentos homebrew exportados em JSON.');
    });
  }
  if (hbEqImportBtn && hbEqFileInput) {
    hbEqImportBtn.addEventListener('click', function () { hbEqFileInput.click(); });
    hbEqFileInput.addEventListener('change', function () {
      var file = hbEqFileInput.files && hbEqFileInput.files[0];
      hbEqFileInput.value = '';
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(String(reader.result || ''));
          var arr = Array.isArray(data) ? data : (data && Array.isArray(data.equipamentos) ? data.equipamentos : null);
          if (!arr || !arr.length) { showToast('Arquivo JSON sem equipamentos válidos.'); return; }
          var added = 0, updated = 0;
          arr.forEach(function (c) {
            if (!c || !c.nome) return;
            var nm = String(c.nome).trim();
            if (!nm) return;
            var norm = normalizeSearch(nm);
            var idx = -1;
            for (var i = 0; i < HOMEBREW_EQUIPS.length; i++) {
              if (normalizeSearch(HOMEBREW_EQUIPS[i].nome) === norm) { idx = i; break; }
            }
            var entry = {
              nome: nm,
              tipo: c.tipo === 'armadura' ? 'armadura' : 'arma',
              grupo: 'Homebrew da mesa',
              pde: Math.max(0, num(c.pde, 15)),
              pesoKg: Math.max(0, num(c.pesoKg, 1)),
              peso: '',
              homebrew: true
            };
            if (idx !== -1) { HOMEBREW_EQUIPS[idx] = entry; updated++; }
            else { HOMEBREW_EQUIPS.push(entry); added++; }
          });
          saveHomebrewEquips();
          renderHomebrewEquips();
          showToast('Equipamentos homebrew: ' + [added ? added + ' importado(s)' : '', updated ? updated + ' atualizado(s)' : ''].filter(Boolean).join(', ') + '.');
        } catch (e) {
          showToast('Não foi possível ler o JSON de equipamentos.');
        }
      };
      reader.readAsText(file);
    });
  }
  renderHomebrewEquips();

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
  var manutCopyBtn = document.getElementById('manut-copy-btn');
  var manutClearBtn = document.getElementById('manut-clear-btn');
  var manutListEl = document.getElementById('manut-grupo-list');
  var manutBadgeEl = document.getElementById('manut-grupo-badge');
  var manutNoteEl = document.getElementById('manut-grupo-note');

  function saveManutGrupo() {
    try { localStorage.setItem(MANUT_KEY, JSON.stringify(manutGrupo)); } catch (e) {}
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
    manutListEl.innerHTML = '';
    if (!manutGrupo.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum item em manutenção diária. Adicione as armas/armaduras do grupo para controlar os buffs de 24h.';
      manutListEl.appendChild(p);
      return;
    }
    manutGrupo.forEach(function (it, idx) {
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
    try { localStorage.setItem(EST_MAT_KEY, JSON.stringify(estoqueMateriais)); } catch (e) {}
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
    if (!state || !Array.isArray(estoqueMateriais)) return { ok: false, motivo: 'sem-estado', msg: '' };
    var peso = forjaPeso(state);
    if (!peso || !(peso.finalKg > 0)) {
      return {
        ok: false,
        motivo: 'sem-peso',
        msg: 'Selecione um equipamento com peso na Forja para descontar automaticamente (ou use −1 / −0,5 nos cards).'
      };
    }
    var mats = (state.materials || []).map(function (row) {
      var m = row.materialId ? materialById(row.materialId) : null;
      var nome = m ? m.nome : (row.name || '').trim();
      return nome;
    }).filter(Boolean);
    if (!mats.length) {
      return {
        ok: false,
        motivo: 'sem-material',
        msg: 'Escolha ao menos um material na Forja para descontar do estoque.'
      };
    }
    var eff = estadoEfetivoProgressao(state);
    var dobro = !!(eff.melhorDosMelhores && state.tipoItem !== 'polvora');
    var totalKg = Math.round(peso.finalKg * (dobro ? 2 : 1) * 100) / 100;
    var porSlot = Math.round((totalKg / mats.length) * 100) / 100;
    var mapa = {};
    var ordem = [];
    mats.forEach(function (nm) {
      var key = normalizeSearch(nm);
      if (!mapa[key]) {
        mapa[key] = { key: key, nome: nm, precisaKg: 0 };
        ordem.push(key);
      }
      mapa[key].precisaKg = Math.round((mapa[key].precisaKg + porSlot) * 100) / 100;
    });
    var itens = ordem.map(function (key) {
      var req = mapa[key];
      var temKg = estoqueMateriais.reduce(function (acc, entry) {
        if (normalizeSearch(entry.nome || '') === key) return acc + Math.max(0, num(entry.kg, 0));
        return acc;
      }, 0);
      temKg = Math.round(temKg * 100) / 100;
      var faltaKg = Math.max(0, Math.round((req.precisaKg - temKg) * 100) / 100);
      return { key: key, nome: req.nome, precisaKg: req.precisaKg, temKg: temKg, faltaKg: faltaKg };
    });
    var faltando = itens.filter(function (x) { return x.faltaKg > 0; });
    return {
      ok: faltando.length === 0,
      motivo: faltando.length ? 'insuficiente' : null,
      equipNome: state.equipNome || 'Item atual',
      totalKg: totalKg,
      dobro: dobro,
      itens: itens,
      faltando: faltando
    };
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
      res.itens.forEach(function (req) {
        var rest = req.precisaKg;
        for (var i = 0; i < estoqueMateriais.length && rest > 0; i++) {
          var entry = estoqueMateriais[i];
          if (normalizeSearch(entry.nome || '') !== req.key) continue;
          var disp = Math.max(0, num(entry.kg, 0));
          if (disp <= 0) continue;
          var usar = Math.min(disp, rest);
          entry.kg = Math.max(0, Math.round((disp - usar) * 100) / 100);
          rest = Math.max(0, Math.round((rest - usar) * 100) / 100);
        }
      });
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
      res.itens.forEach(function (req) {
        var rest = req.precisaKg;
        for (var i = 0; i < estoqueMateriais.length && rest > 0; i++) {
          var entry = estoqueMateriais[i];
          if (normalizeSearch(entry.nome || '') !== req.key) continue;
          var disp = Math.max(0, num(entry.kg, 0));
          if (disp <= 0) continue;
          var usar = Math.min(disp, rest);
          entry.kg = Math.max(0, Math.round((disp - usar) * 100) / 100);
          rest = Math.max(0, Math.round((rest - usar) * 100) / 100);
        }
      });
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
          hist: Array.isArray(parsedCart.hist) ? parsedCart.hist.slice(0, 8) : []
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
  var carteiraItemBtn = document.getElementById('carteira-item-btn');
  var carteiraListaBtn = document.getElementById('carteira-lista-btn');
  var carteiraHistClearBtn = document.getElementById('carteira-hist-clear');
  var carteiraInfoEl = document.getElementById('carteira-info');
  var carteiraHistListEl = document.getElementById('carteira-hist-list');

  function saveCarteira() {
    try { localStorage.setItem(CARTEIRA_KEY, JSON.stringify(carteira)); } catch (e) {}
  }

  function carteiraTotalPc() {
    if (!carteira) return 0;
    return Math.max(0, Math.floor(num(carteira.po, 0))) * 100 +
      Math.max(0, Math.floor(num(carteira.pp, 0))) * 10 +
      Math.max(0, Math.floor(num(carteira.pc, 0)));
  }

  function pcParaMoedas(totalPc) {
    var t = Math.max(0, Math.round(totalPc));
    return {
      po: Math.floor(t / 100),
      pp: Math.floor((t % 100) / 10),
      pc: t % 10
    };
  }

  function aplicarMovimentoCarteira(deltaPc, motivo, extraUndo) {
    var d = Math.round(deltaPc);
    if (!d) return false;
    var atual = carteiraTotalPc();
    if (d < 0 && atual + d < 0) {
      showToast('Saldo insuficiente na carteira: precisa de ' + fmtMoeda(Math.abs(d) / 100) + ', você tem ' + fmtMoeda(atual / 100) + '.');
      return false;
    }
    var prev = JSON.stringify(carteira);
    var novo = pcParaMoedas(atual + d);
    carteira.po = novo.po;
    carteira.pp = novo.pp;
    carteira.pc = novo.pc;
    carteira.hist = [{
      deltaPc: d,
      motivo: motivo || (d > 0 ? 'Recebido' : 'Gasto')
    }].concat(carteira.hist || []).slice(0, 8);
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
  }

  function renderCarteira() {
    var totalPc = carteiraTotalPc();
    if (carteiraBadgeEl) carteiraBadgeEl.textContent = fmtMoeda(totalPc / 100);
    if (carteiraPoEl && document.activeElement !== carteiraPoEl) carteiraPoEl.value = carteira.po;
    if (carteiraPpEl && document.activeElement !== carteiraPpEl) carteiraPpEl.value = carteira.pp;
    if (carteiraPcEl && document.activeElement !== carteiraPcEl) carteiraPcEl.value = carteira.pc;
    if (carteiraHistClearBtn) carteiraHistClearBtn.hidden = !(carteira.hist && carteira.hist.length);
    if (carteiraHistListEl) {
      carteiraHistListEl.innerHTML = '';
      (carteira.hist || []).forEach(function (h) {
        var card = document.createElement('div');
        card.className = 'forj-card';
        var head = document.createElement('div');
        head.className = 'forj-card-head';
        var title = document.createElement('span');
        title.className = 'forj-card-title';
        title.textContent = h.motivo || (h.deltaPc > 0 ? 'Recebido' : 'Gasto');
        var meta = document.createElement('span');
        meta.className = 'forj-card-meta';
        meta.textContent = (h.deltaPc > 0 ? '+' : '−') + fmtMoeda(Math.abs(h.deltaPc) / 100);
        head.appendChild(title);
        head.appendChild(meta);
        card.appendChild(head);
        carteiraHistListEl.appendChild(card);
      });
    }
    renderCarteiraAcoes();
  }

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
      renderCarteiraAcoes();
    });
  });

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
  var DUR_ESCALA = ['Quebrado', 'd4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'];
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
  var durListEl = document.getElementById('dur-list');
  var durCountEl = document.getElementById('dur-count');

  function saveDurabilidade() {
    try { localStorage.setItem(DUR_KEY, JSON.stringify(itensDurabilidade)); } catch (e) {}
  }

  function renderDurabilidade() {
    if (durCountEl) durCountEl.textContent = itensDurabilidade.length + (itensDurabilidade.length === 1 ? ' item' : ' itens');
    if (!durListEl) return;
    durListEl.innerHTML = '';
    if (!itensDurabilidade.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum item registrado. Cadastre armas/armaduras ou clique em "Importar da Forja atual" para acompanhar o desgaste.';
      durListEl.appendChild(p);
      return;
    }
    itensDurabilidade.forEach(function (it, idx) {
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

      var acts = document.createElement('div');
      acts.className = 'forj-card-actions';

      if (!isInf) {
        var bDown = document.createElement('button');
        bDown.type = 'button';
        bDown.className = 'btn-ghost li-open-btn';
        bDown.textContent = '↓ Desgastar';
        bDown.disabled = curIdx <= 0;
        bDown.addEventListener('click', function () {
          if (curIdx <= 0) return;
          it.atualDado = DUR_ESCALA[curIdx - 1];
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
          it.atualDado = DUR_ESCALA[curIdx + 1];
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
      }

      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn-remove';
      rmBtn.innerHTML = ICON_X;
      rmBtn.setAttribute('aria-label', 'Remover ' + it.nome + ' do rastreador');
      rmBtn.addEventListener('click', function () {
        var rem = itensDurabilidade.splice(idx, 1)[0];
        saveDurabilidade();
        renderDurabilidade();
        showToast('Item removido do rastreador: ' + rem.nome, 'Desfazer', function () {
          itensDurabilidade.splice(idx, 0, rem);
          saveDurabilidade();
          renderDurabilidade();
        });
      });
      acts.appendChild(rmBtn);
      head.appendChild(title);
      head.appendChild(acts);
      card.appendChild(head);
      durListEl.appendChild(card);
    });
  }

  if (durAddBtn) {
    durAddBtn.addEventListener('click', function () {
      var nome = (durNomeEl && durNomeEl.value ? durNomeEl.value : '').trim();
      if (!nome) { showToast('Informe o nome do item para acompanhar a durabilidade.'); return; }
      var dado = durDadoEl ? durDadoEl.value : 'd8';
      itensDurabilidade.push({ id: Date.now().toString(36), nome: nome, maxDado: dado, atualDado: dado });
      if (durNomeEl) durNomeEl.value = '';
      saveDurabilidade();
      renderDurabilidade();
      showToast('Item registrado em Durabilidade: ' + nome + ' (' + dado + ').');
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
      itensDurabilidade.push({ id: Date.now().toString(36), nome: nome, maxDado: props.dureza, atualDado: props.dureza });
      saveDurabilidade();
      renderDurabilidade();
      showToast('Importado da Forja: ' + nome + ' (' + props.dureza + ').');
    });
  }
  renderDurabilidade();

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
    try { localStorage.setItem(USOS_KEY, JSON.stringify(usosDescanso)); } catch (e) {}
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

  // Talentos de Arquétipo, Mod INT Forja Arcana, Transmutação PDE avulso, Comparador e Descanso Longo
  Array.prototype.forEach.call(document.querySelectorAll('#forj-arq-extras-chips [data-extra-arq]'), function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-extra-arq');
      var arr = Array.isArray(state.arquetiposExtras) ? state.arquetiposExtras.slice() : [];
      var i = arr.indexOf(id);
      if (i !== -1) arr.splice(i, 1); else arr.push(id);
      state.arquetiposExtras = arr;
      saveState();
      update();
    });
  });
  var talDuploSelEl = document.getElementById('forj-arq-duplo-sel');
  if (talDuploSelEl) {
    talDuploSelEl.addEventListener('change', function () {
      state.arquetipoDuplo = talDuploSelEl.value || '';
      saveState();
      update();
    });
  }
  var modIntInputEl = document.getElementById('perfil-mod-int');
  if (modIntInputEl) {
    modIntInputEl.addEventListener('input', function () {
      state.modIntForjador = Math.floor(num(modIntInputEl.value, 0));
      saveState();
      update();
    });
  }
  var trPdeCustomEl = document.getElementById('transmut-pde-custom');
  if (trPdeCustomEl) {
    trPdeCustomEl.value = state.transmutPdeCustom || '';
    trPdeCustomEl.addEventListener('input', function () {
      state.transmutPdeCustom = trPdeCustomEl.value;
      saveState();
      update();
    });
  }
  var trIrForjaBtn = document.getElementById('transmut-ir-forja-btn');
  if (trIrForjaBtn) {
    trIrForjaBtn.addEventListener('click', function () {
      setOficina('forja');
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }
  var compUsarAtualBtn = document.getElementById('comp-usar-atual-btn');
  if (compUsarAtualBtn) {
    compUsarAtualBtn.addEventListener('click', function () {
      var firstMat = (state.materials || []).filter(function (m) { return !!m.materialId; })[0];
      if (!firstMat) { showToast('Escolha um material na Forja primeiro.'); return; }
      state.compMats[0] = firstMat.materialId;
      saveState();
      if (window._compMatCombos && window._compMatCombos[0]) window._compMatCombos[0]._sync();
      renderCompMateriais();
      showToast('Material atual colocado no slot 1 do Comparador.');
    });
  }
  var descansoLongoBtn = document.getElementById('forj-descanso-longo-btn');
  if (descansoLongoBtn) {
    descansoLongoBtn.addEventListener('click', function () {
      var prevManut = JSON.stringify(manutGrupo);
      var prevUsos = JSON.stringify(usosDescanso);
      var tinhaManut = manutGrupo.length;
      var tinhaUsos = Object.keys(usosDescanso).some(function (k) { return usosDescanso[k] > 0; });
      manutGrupo = [];
      usosDescanso = {};
      saveManutGrupo();
      saveUsosDescanso();
      renderManutGrupo();
      renderEconomiaForjador();
      var partes = [];
      if (tinhaManut) partes.push(tinhaManut + ' item(ns) de manutenção (24h) limpos');
      if (tinhaUsos) partes.push('usos de descanso recuperados');
      var msg = 'Descanso longo (+1 dia): ' + (partes.length ? partes.join(' · ') + ' · ' : '') + 'lembre de reaplicar Aprimoramento Meticuloso e checar Óleo de Linhaça (7 dias).';
      var podeDesfazer = !!(tinhaManut || tinhaUsos);
      showToast(msg, podeDesfazer ? 'Desfazer' : '', podeDesfazer ? function () {
        manutGrupo = JSON.parse(prevManut);
        usosDescanso = JSON.parse(prevUsos);
        saveManutGrupo();
        saveUsosDescanso();
        renderManutGrupo();
        renderEconomiaForjador();
      } : null, 8000);
    });
  }

  renderEconomiaForjador();
  renderManutOptions();

  // Backup completo (.json) no rodapé
  var backupExportBtn = document.getElementById('backup-export-btn');
  var backupImportBtn = document.getElementById('backup-import-btn');
  var backupFileInput = document.getElementById('backup-file-input');

  if (backupExportBtn) {
    backupExportBtn.addEventListener('click', function () {
      var payload = {
        app: APP_ID,
        v: APP_LINK_V,
        exportadoEm: new Date().toISOString(),
        state: state,
        lista: lista,
        estoqueRamos: estoqueRamos,
        estoquePolvora: estoquePolvora,
        favoritos: favoritos,
        manutGrupo: manutGrupo,
        estoqueMateriais: estoqueMateriais,
        carteira: carteira,
        itensDurabilidade: itensDurabilidade,
        usosDescanso: usosDescanso,
        receitasDescobertas: typeof receitasDescobertas !== 'undefined' ? receitasDescobertas : { raros: {}, magicos: [] },
        homebrewEquips: HOMEBREW_EQUIPS,
        homebrewMateriais: HOMEBREW_MATERIALS.map(function (m) {
          return {
            id: m.id, nome: m.nome, categoria: m.categoria, tier: m.tier,
            mult: m.mult, mod: m.mod, dureza: m.dureza, vantagens: m.vantagens || '',
            desvantagens: m.desvantagens || '', pesoMult: m.pesoMult || 1,
            materialVivo: !!m.materialVivo, forcaPesado: !!m.forcaPesado, homebrew: true
          };
        })
      };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'calculadora-forjador-backup.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast('Backup completo exportado em JSON.');
    });
  }

  if (backupImportBtn && backupFileInput) {
    backupImportBtn.addEventListener('click', function () { backupFileInput.click(); });
    backupFileInput.addEventListener('change', function () {
      var file = backupFileInput.files && backupFileInput.files[0];
      backupFileInput.value = '';
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(String(reader.result || ''));
          if (!data || typeof data !== 'object' || data.app !== APP_ID) {
            showToast('Este arquivo não é um backup válido da Calculadora do Forjador.');
            return;
          }
          if (data.state && typeof data.state === 'object') {
            state = mergeEstado(data.state);
            saveState();
          }
          if (Array.isArray(data.lista)) {
            lista = data.lista;
            salvarLista();
          }
          if (data.estoqueRamos && typeof data.estoqueRamos === 'object') {
            estoqueRamos = Object.assign(estoqueRamosVazio(), data.estoqueRamos);
            saveEstoqueRamos();
            renderEstoqueRamos();
          }
          if (typeof data.estoquePolvora === 'number' && isFinite(data.estoquePolvora)) {
            estoquePolvora = Math.max(0, Math.floor(data.estoquePolvora));
            saveEstoquePolvora();
            renderEstoquePolvora(0);
          }
          if (Array.isArray(data.favoritos)) {
            favoritos = data.favoritos;
            saveFavoritos();
            renderFavoritos();
          }
          if (Array.isArray(data.manutGrupo)) {
            manutGrupo = data.manutGrupo;
            saveManutGrupo();
            renderManutGrupo();
          }
          if (Array.isArray(data.estoqueMateriais)) {
            estoqueMateriais = data.estoqueMateriais;
            saveEstoqueMateriais();
            renderEstoqueMateriais();
          }
          if (data.carteira && typeof data.carteira === 'object') {
            carteira = {
              po: Math.max(0, Math.floor(num(data.carteira.po, 0))),
              pp: Math.max(0, Math.floor(num(data.carteira.pp, 0))),
              pc: Math.max(0, Math.floor(num(data.carteira.pc, 0))),
              hist: Array.isArray(data.carteira.hist) ? data.carteira.hist.slice(0, 8) : []
            };
            saveCarteira();
            renderCarteira();
          }
          if (Array.isArray(data.itensDurabilidade)) {
            itensDurabilidade = data.itensDurabilidade;
            saveDurabilidade();
            renderDurabilidade();
          }
          if (data.usosDescanso && typeof data.usosDescanso === 'object') {
            usosDescanso = data.usosDescanso;
            saveUsosDescanso();
            renderEconomiaForjador();
          }
          if (data.receitasDescobertas && typeof data.receitasDescobertas === 'object' && typeof receitasDescobertas !== 'undefined') {
            receitasDescobertas = {
              raros: (data.receitasDescobertas.raros && typeof data.receitasDescobertas.raros === 'object') ? data.receitasDescobertas.raros : {},
              magicos: Array.isArray(data.receitasDescobertas.magicos) ? data.receitasDescobertas.magicos : []
            };
            if (typeof saveReceitasDescobertas === 'function') saveReceitasDescobertas();
            if (typeof renderReceitasDescobertas === 'function') renderReceitasDescobertas();
          }
          if (Array.isArray(data.homebrewEquips)) {
            HOMEBREW_EQUIPS.length = 0;
            data.homebrewEquips.forEach(function (e) { if (e && e.nome) HOMEBREW_EQUIPS.push(e); });
            saveHomebrewEquips();
            renderHomebrewEquips();
          }
          if (Array.isArray(data.homebrewMateriais)) {
            HOMEBREW_MATERIALS.length = 0;
            data.homebrewMateriais.forEach(function (m) {
              if (!m || !m.nome) return;
              prepareMaterialBlob(m);
              HOMEBREW_MATERIALS.push(m);
            });
            saveHomebrewMaterials();
            renderHomebrewMaterials();
          }
          hydrateForm();
          renderLista();
          renderForjadorRef();
          showToast('Backup restaurado com sucesso.');
        } catch (e) {
          showToast('Não foi possível ler o arquivo de backup.');
        }
      };
      reader.readAsText(file);
    });
  }
