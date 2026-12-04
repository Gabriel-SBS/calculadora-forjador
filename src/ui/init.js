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
    if (prevStateBeforeShare) {
      var backupPrevState = prevStateBeforeShare;
      showToast('Receita carregada do link compartilhado.', 'Voltar à minha conta', function () {
        state = mergeEstado(backupPrevState);
        saveState();
        hydrateForm();
        showToast('Sua conta anterior foi restaurada.');
      }, 8000);
    } else {
      showToast('Receita carregada do link compartilhado.');
    }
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
  } else if (brokenShareRejected) {
    showToast('Este link parece incompleto ou corrompido e foi ignorado.');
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
  var trSwapBtn = document.getElementById('transmut-swap-btn');
  if (trSwapBtn) {
    trSwapBtn.addEventListener('click', function () {
      if (!state.transmutOrigemId && !state.transmutDestinoId) {
        showToast('Escolha ao menos um material em Transmutação para inverter.');
        return;
      }
      var tmp = state.transmutOrigemId;
      state.transmutOrigemId = state.transmutDestinoId;
      state.transmutDestinoId = tmp;
      saveState();
      initTransmutCombos();
      updateMagicos();
      update();
      showToast('Materiais de origem e destino invertidos.');
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('#pde-presets [data-pde]'), function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-pde') || '';
      state.pde = val;
      state.pdeMoeda = 'po';
      pdeCampo.mostrar(val, 'po');
      saveState();
      update();
      updateMagicos();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('#magico-custo-presets [data-mcusto]'), function (btn) {
    btn.addEventListener('click', function () {
      if (magicoCustoInput && magicoCustoInput.disabled) return;
      var val = btn.getAttribute('data-mcusto') || '';
      state.magicoCustoBase = val;
      state.magicoCustoMoeda = 'po';
      magicoCampo.mostrar(val, 'po');
      saveState();
      updateMagicos();
      update();
    });
  });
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
      var prevDur = typeof itensDurabilidade !== 'undefined' ? JSON.stringify(itensDurabilidade) : null;
      var tinhaManut = manutGrupo.length;
      var tinhaUsos = Object.keys(usosDescanso).some(function (k) { return usosDescanso[k] > 0; });
      manutGrupo = [];
      usosDescanso = {};
      saveManutGrupo();
      saveUsosDescanso();
      renderManutGrupo();
      renderEconomiaForjador();
      var resOleo = null;
      if (typeof itensDurabilidade !== 'undefined' && typeof avancarDiaOleoDurabilidade === 'function') {
        resOleo = avancarDiaOleoDurabilidade(itensDurabilidade);
        if (resOleo.ativosAntes > 0) {
          itensDurabilidade = resOleo.itens;
          if (typeof saveDurabilidade === 'function') saveDurabilidade();
          if (typeof renderDurabilidade === 'function') renderDurabilidade();
        }
      }
      var partes = [];
      if (tinhaManut) {
        var nomesManut = JSON.parse(prevManut).map(function (m) { return m && m.nome; }).filter(Boolean);
        partes.push('venceu o aprimoramento de ' + (nomesManut.length ? nomesManut.join(', ') : tinhaManut + ' item(ns)'));
      }
      if (tinhaUsos) partes.push('usos de descanso recuperados');
      if (resOleo && resOleo.ativosAntes > 0) {
        partes.push(resOleo.expirados.length
          ? 'Óleo de Linhaça expirou em: ' + resOleo.expirados.join(', ')
          : 'Óleo de Linhaça: −1 dia em ' + resOleo.ativosAntes + (resOleo.ativosAntes === 1 ? ' item' : ' itens'));
      }
      var msg = 'Descanso longo (+1 dia): ' + (partes.length ? partes.join(' · ') + '.' : 'lembre de reaplicar Aprimoramento Meticuloso.');
      var desfazerSessao = typeof registrarNaSessao === 'function'
        ? registrarNaSessao('descanso', partes.length ? partes.join('; ') : 'sem nada vencendo')
        : null;
      if (desfazerSessao) msg += ' Anotado na sessão.';
      var podeDesfazer = !!(tinhaManut || tinhaUsos || (resOleo && resOleo.ativosAntes > 0) || desfazerSessao);
      showToast(msg, podeDesfazer ? 'Desfazer' : '', podeDesfazer ? function () {
        if (desfazerSessao) desfazerSessao();
        manutGrupo = JSON.parse(prevManut);
        usosDescanso = JSON.parse(prevUsos);
        saveManutGrupo();
        saveUsosDescanso();
        renderManutGrupo();
        renderEconomiaForjador();
        if (prevDur != null && typeof itensDurabilidade !== 'undefined') {
          itensDurabilidade = JSON.parse(prevDur);
          if (typeof saveDurabilidade === 'function') saveDurabilidade();
          if (typeof renderDurabilidade === 'function') renderDurabilidade();
        }
      } : null, 8000);
    });
  }

