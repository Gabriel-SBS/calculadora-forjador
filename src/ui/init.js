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
  var favListEl = document.getElementById('favoritos-list');
  var favCountEl = document.getElementById('favoritos-count');

  function saveFavoritos() {
    try { localStorage.setItem(FAVORITOS_KEY, JSON.stringify(favoritos)); } catch (e) {}
  }

  function renderFavoritos() {
    if (favCountEl) favCountEl.textContent = favoritos.length + (favoritos.length === 1 ? ' salvo' : ' salvos');
    if (!favListEl) return;
    favListEl.innerHTML = '';
    if (!favoritos.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum projeto favorito salvo ainda. Monte um item e clique em "Salvar item atual".';
      favListEl.appendChild(p);
      return;
    }
    favoritos.forEach(function (fav, idx) {
      var card = document.createElement('div');
      card.className = 'forj-card';
      var head = document.createElement('div');
      head.className = 'forj-card-head';
      var title = document.createElement('span');
      title.className = 'forj-card-title';
      var tag = document.createElement('span');
      tag.className = 'li-tag li-tag-' + (fav.oficina || 'forja');
      tag.textContent = fav.oficina === 'bombas' ? 'Bombas' : fav.oficina === 'herbalismo' ? 'Herbal' : 'Forja';
      title.appendChild(tag);
      title.appendChild(document.createTextNode(fav.nome));
      var acts = document.createElement('div');
      acts.className = 'forj-card-actions';
      var loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn-ghost li-open-btn';
      loadBtn.textContent = 'Carregar';
      loadBtn.addEventListener('click', function () {
        state = mergeEstado(JSON.parse(JSON.stringify(fav.snapshot)));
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
          desvantagens: m.desvantagens || '', homebrew: true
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
        favoritos: favoritos,
        homebrewMateriais: HOMEBREW_MATERIALS.map(function (m) {
          return {
            id: m.id, nome: m.nome, categoria: m.categoria, tier: m.tier,
            mult: m.mult, mod: m.mod, dureza: m.dureza, vantagens: m.vantagens || '',
            desvantagens: m.desvantagens || '', homebrew: true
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
          if (Array.isArray(data.favoritos)) {
            favoritos = data.favoritos;
            saveFavoritos();
            renderFavoritos();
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
