  // Backup completo (.json) v2 no rodapé: validação, prévia seletiva, Mesclar/Substituir e Desfazer
  var ULTIMO_BACKUP_KEY = 'forjador-ultimo-backup-v1';
  var backupExportBtn = document.getElementById('backup-export-btn');
  var fichaMdExportBtn = document.getElementById('ficha-md-export-btn');
  var backupImportBtn = document.getElementById('backup-import-btn');
  var backupFileInput = document.getElementById('backup-file-input');
  var backupLastMetaEl = document.getElementById('backup-last-meta');
  var backupDlg = document.getElementById('backup-import-dialog');
  var backupDlgClose = document.getElementById('backup-import-close');
  var backupDlgMeta = document.getElementById('backup-import-meta');
  var backupDlgWarn = document.getElementById('backup-import-warn');
  var backupDlgList = document.getElementById('backup-import-list');
  var backupSelAllBtn = document.getElementById('backup-sel-all');
  var backupSelColBtn = document.getElementById('backup-sel-col');
  var backupMergeBtn = document.getElementById('backup-apply-merge');
  var backupReplaceBtn = document.getElementById('backup-apply-replace');
  var backupCancelBtn = document.getElementById('backup-apply-cancel');

  // Aviso único se o localStorage falhar (cota cheia ou modo restrito)
  if (typeof window !== 'undefined') {
    window._onStorageError = function () {
      showToast('Não foi possível salvar no navegador (armazenamento cheio ou bloqueado). Exporte um Backup .json para não perder seus dados.', '', null, 8000);
    };
  }

  function fmtDataBackup(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var dd = String(d.getDate()).padStart(2, '0');
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var hh = String(d.getHours()).padStart(2, '0');
    var mi = String(d.getMinutes()).padStart(2, '0');
    return dd + '/' + mm + ' às ' + hh + ':' + mi;
  }

  function renderUltimoBackupMeta() {
    if (!backupLastMetaEl) return;
    var iso = '';
    try { iso = localStorage.getItem(ULTIMO_BACKUP_KEY) || ''; } catch (e) {}
    var txt = fmtDataBackup(iso);
    backupLastMetaEl.textContent = txt
      ? 'Último backup exportado: ' + txt
      : 'Nenhum backup exportado neste navegador ainda.';
  }
  renderUltimoBackupMeta();

  function lerPrefsCartaoAtuais() {
    var estilo = 'oficina', autor = '', efeitos = true, icone = 'auto', cor = 'tier';
    try {
      estilo = localStorage.getItem('forjador-cartao-estilo-v1') || 'oficina';
      autor = localStorage.getItem('forjador-cartao-autor-v1') || '';
      var ef = localStorage.getItem('forjador-cartao-efeitos-v1');
      efeitos = ef !== '0';
      icone = localStorage.getItem('forjador-cartao-icone-v1') || 'auto';
      cor = localStorage.getItem('forjador-cartao-cor-v1') || 'tier';
    } catch (e) {}
    return { estilo: estilo, autor: autor, efeitos: efeitos, icone: icone, cor: cor };
  }

  function gravarPrefsCartao(p) {
    if (!p || typeof p !== 'object') return;
    safeStorageSet('forjador-cartao-estilo-v1', p.estilo || 'oficina');
    safeStorageSet('forjador-cartao-autor-v1', p.autor || '');
    safeStorageSet('forjador-cartao-efeitos-v1', p.efeitos === false ? '0' : '1');
    safeStorageSet('forjador-cartao-icone-v1', p.icone || 'auto');
    safeStorageSet('forjador-cartao-cor-v1', p.cor || 'tier');
    if (typeof cartaoEstilo !== 'undefined') cartaoEstilo = p.estilo || 'oficina';
    if (typeof cartaoAutorSalvo !== 'undefined') cartaoAutorSalvo = p.autor || '';
    if (typeof cartaoEfeitosOn !== 'undefined') cartaoEfeitosOn = p.efeitos !== false;
    if (typeof cartaoIcone !== 'undefined') cartaoIcone = p.icone || 'auto';
    if (typeof cartaoCor !== 'undefined') cartaoCor = p.cor || 'tier';
  }

  function coletarSnapshotAtual() {
    return {
      state: JSON.parse(JSON.stringify(state)),
      lista: JSON.parse(JSON.stringify(lista)),
      estoqueRamos: JSON.parse(JSON.stringify(estoqueRamos)),
      estoquePolvora: estoquePolvora,
      favoritos: JSON.parse(JSON.stringify(favoritos)),
      manutGrupo: JSON.parse(JSON.stringify(manutGrupo)),
      estoqueMateriais: JSON.parse(JSON.stringify(estoqueMateriais)),
      carteira: JSON.parse(JSON.stringify(carteira)),
      itensDurabilidade: JSON.parse(JSON.stringify(itensDurabilidade)),
      usosDescanso: JSON.parse(JSON.stringify(usosDescanso)),
      receitasDescobertas: JSON.parse(JSON.stringify(typeof receitasDescobertas !== 'undefined' ? receitasDescobertas : { raros: {}, magicos: [] })),
      homebrewEquips: JSON.parse(JSON.stringify(HOMEBREW_EQUIPS)),
      homebrewMateriais: HOMEBREW_MATERIALS.map(function (m) {
        return {
          id: m.id, nome: m.nome, categoria: m.categoria, tier: m.tier,
          mult: m.mult, mod: m.mod, dureza: m.dureza, vantagens: m.vantagens || '',
          desvantagens: m.desvantagens || '', pesoMult: m.pesoMult || 1,
          materialVivo: !!m.materialVivo, forcaPesado: !!m.forcaPesado, homebrew: true
        };
      }),
      itensSintonizados: JSON.parse(JSON.stringify(typeof itensSintonizados !== 'undefined' ? itensSintonizados : [])),
      notasOficina: JSON.parse(JSON.stringify(typeof notasOficina !== 'undefined' ? notasOficina : { texto: '', lembretes: [] })),
      regrasCasa: JSON.parse(JSON.stringify(typeof REGRAS_CASA !== 'undefined' ? REGRAS_CASA : REGRAS_CASA_PADRAO)),
      preferenciasCartao: lerPrefsCartaoAtuais()
    };
  }

  function aplicarDadosBackup(dados) {
    if (!dados || typeof dados !== 'object') return;
    if (dados.state && typeof dados.state === 'object') {
      state = mergeEstado(dados.state);
      saveState();
    }
    if (Array.isArray(dados.lista)) {
      lista = dados.lista;
      salvarLista();
    }
    if (dados.estoqueRamos && typeof dados.estoqueRamos === 'object') {
      estoqueRamos = Object.assign(estoqueRamosVazio(), dados.estoqueRamos);
      saveEstoqueRamos();
      renderEstoqueRamos();
    }
    if (typeof dados.estoquePolvora === 'number' && isFinite(dados.estoquePolvora)) {
      estoquePolvora = Math.max(0, Math.floor(dados.estoquePolvora));
      saveEstoquePolvora();
      renderEstoquePolvora(0);
    }
    if (Array.isArray(dados.favoritos)) {
      favoritos = dados.favoritos;
      saveFavoritos();
      renderFavoritos();
    }
    if (Array.isArray(dados.manutGrupo)) {
      manutGrupo = dados.manutGrupo;
      saveManutGrupo();
      renderManutGrupo();
    }
    if (Array.isArray(dados.estoqueMateriais)) {
      estoqueMateriais = dados.estoqueMateriais;
      saveEstoqueMateriais();
      renderEstoqueMateriais();
    }
    if (dados.carteira && typeof dados.carteira === 'object') {
      carteira = sanitizarCarteira(dados.carteira);
      saveCarteira();
      renderCarteira();
    }
    if (Array.isArray(dados.itensDurabilidade)) {
      itensDurabilidade = dados.itensDurabilidade;
      saveDurabilidade();
      renderDurabilidade();
    }
    if (dados.usosDescanso && typeof dados.usosDescanso === 'object') {
      usosDescanso = dados.usosDescanso;
      saveUsosDescanso();
      renderEconomiaForjador();
    }
    if (dados.receitasDescobertas && typeof dados.receitasDescobertas === 'object' && typeof receitasDescobertas !== 'undefined') {
      receitasDescobertas = sanitizarReceitas(dados.receitasDescobertas);
      if (typeof saveReceitasDescobertas === 'function') saveReceitasDescobertas();
      if (typeof renderReceitasDescobertas === 'function') renderReceitasDescobertas();
    }
    if (Array.isArray(dados.homebrewEquips)) {
      HOMEBREW_EQUIPS.length = 0;
      dados.homebrewEquips.forEach(function (e) { if (e && e.nome) HOMEBREW_EQUIPS.push(e); });
      saveHomebrewEquips();
      renderHomebrewEquips();
    }
    if (Array.isArray(dados.homebrewMateriais)) {
      HOMEBREW_MATERIALS.length = 0;
      dados.homebrewMateriais.forEach(function (m) {
        if (!m || !m.nome) return;
        prepareMaterialBlob(m);
        HOMEBREW_MATERIALS.push(m);
      });
      saveHomebrewMaterials();
      renderHomebrewMaterials();
    }
    if (Array.isArray(dados.itensSintonizados) && typeof itensSintonizados !== 'undefined') {
      itensSintonizados = sanitizarSintonizados(dados.itensSintonizados);
      if (typeof saveSintonizados === 'function') saveSintonizados();
      if (typeof renderSintonizados === 'function') renderSintonizados();
    }
    if (dados.notasOficina && typeof dados.notasOficina === 'object' && typeof notasOficina !== 'undefined') {
      notasOficina = sanitizarNotasOficina(dados.notasOficina);
      if (typeof saveNotasOficina === 'function') saveNotasOficina();
      if (typeof renderNotasOficina === 'function') renderNotasOficina();
    }
    if (dados.regrasCasa && typeof dados.regrasCasa === 'object') {
      REGRAS_CASA = sanitizarRegrasCasa(dados.regrasCasa);
      if (typeof saveRegrasCasa === 'function') saveRegrasCasa();
      if (typeof renderRegrasCasa === 'function') renderRegrasCasa();
      if (typeof aplicarRegrasCasaEmTudo === 'function') aplicarRegrasCasaEmTudo();
    }
    if (dados.preferenciasCartao) {
      gravarPrefsCartao(dados.preferenciasCartao);
    }
    hydrateForm();
    renderLista();
    renderForjadorRef();
  }

  if (backupExportBtn) {
    backupExportBtn.addEventListener('click', function () {
      var agora = new Date();
      var iso = agora.toISOString();
      var dataNome = agora.getFullYear() + '-' + String(agora.getMonth() + 1).padStart(2, '0') + '-' + String(agora.getDate()).padStart(2, '0');
      var snap = coletarSnapshotAtual();
      var payload = Object.assign({
        app: APP_ID,
        v: APP_LINK_V,
        versaoBackup: BACKUP_SCHEMA_V,
        versaoApp: typeof NOVIDADES_VERSAO !== 'undefined' ? NOVIDADES_VERSAO : '',
        exportadoEm: iso
      }, snap);
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'calculadora-forjador-backup-' + dataNome + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      safeStorageSet(ULTIMO_BACKUP_KEY, iso);
      renderUltimoBackupMeta();
      showToast('Backup completo exportado (' + a.download + ').');
    });
  }

  var pendingBackupVal = null;

  function fecharBackupDialog() {
    pendingBackupVal = null;
    if (backupDlg) {
      if (backupDlg.close) backupDlg.close();
      else backupDlg.removeAttribute('open');
    }
    if (backupImportBtn && typeof backupImportBtn.focus === 'function') {
      backupImportBtn.focus();
    }
  }

  function lerSelecaoBackup() {
    var sel = {};
    if (!backupDlgList) return sel;
    Array.prototype.forEach.call(backupDlgList.querySelectorAll('input[type="checkbox"][data-bkey]'), function (cb) {
      if (cb.checked) sel[cb.getAttribute('data-bkey')] = true;
    });
    return sel;
  }

  function abrirModalImportacao(val) {
    pendingBackupVal = val;
    if (!backupDlg || !backupDlgList) {
      var anterior = coletarSnapshotAtual();
      aplicarDadosBackup(val.limpo);
      showToast('Backup restaurado com sucesso.', 'Desfazer', function () { aplicarDadosBackup(anterior); }, 8000);
      return;
    }
    var partesMeta = [];
    if (val.versaoApp) partesMeta.push('Versão ' + val.versaoApp);
    var dt = fmtDataBackup(val.exportadoEm);
    if (dt) partesMeta.push('Exportado em ' + dt);
    if (backupDlgMeta) {
      backupDlgMeta.textContent = partesMeta.length
        ? partesMeta.join(' · ') + ' · escolha os blocos para importar'
        : 'Escolha os blocos que deseja trazer do arquivo';
    }
    if (backupDlgWarn) {
      backupDlgWarn.textContent = val.avisoVersao || '';
      backupDlgWarn.hidden = !val.avisoVersao;
    }
    backupDlgList.innerHTML = '';
    val.secoes.forEach(function (sec) {
      var lbl = document.createElement('label');
      lbl.className = 'backup-import-row';
      var left = document.createElement('span');
      left.className = 'backup-import-row-left';
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = true;
      cb.setAttribute('data-bkey', sec.key);
      cb.setAttribute('data-bescalar', sec.escalar ? '1' : '0');
      var txt = document.createElement('span');
      txt.textContent = sec.label;
      left.appendChild(cb);
      left.appendChild(txt);
      var meta = document.createElement('span');
      meta.className = 'backup-import-row-meta';
      meta.textContent = sec.resumo;
      lbl.appendChild(left);
      lbl.appendChild(meta);
      backupDlgList.appendChild(lbl);
    });
    if (backupDlg.showModal) backupDlg.showModal();
    else backupDlg.setAttribute('open', '');
  }

  function executarImportacao(modo) {
    if (!pendingBackupVal) return;
    var sel = lerSelecaoBackup();
    var chaves = Object.keys(sel);
    if (!chaves.length) {
      showToast('Marque ao menos um bloco para importar.');
      return;
    }
    var anterior = coletarSnapshotAtual();
    var dadosAplicar = {};
    if (modo === 'mesclar') {
      dadosAplicar = mesclarBackup(anterior, pendingBackupVal.limpo, sel);
    } else {
      chaves.forEach(function (k) {
        if (k in pendingBackupVal.limpo) dadosAplicar[k] = pendingBackupVal.limpo[k];
      });
    }
    fecharBackupDialog();
    aplicarDadosBackup(dadosAplicar);
    var acaoTxt = modo === 'mesclar' ? 'Backup mesclado' : 'Backup restaurado';
    showToast(acaoTxt + ' (' + chaves.length + (chaves.length === 1 ? ' bloco' : ' blocos') + ').', 'Desfazer', function () {
      aplicarDadosBackup(anterior);
      showToast('Importação desfeita.');
    }, 8000);
  }

  if (backupSelAllBtn && backupDlgList) {
    backupSelAllBtn.addEventListener('click', function () {
      Array.prototype.forEach.call(backupDlgList.querySelectorAll('input[type="checkbox"]'), function (cb) { cb.checked = true; });
    });
  }
  if (backupSelColBtn && backupDlgList) {
    backupSelColBtn.addEventListener('click', function () {
      Array.prototype.forEach.call(backupDlgList.querySelectorAll('input[type="checkbox"]'), function (cb) {
        cb.checked = cb.getAttribute('data-bescalar') !== '1';
      });
    });
  }
  if (backupMergeBtn) backupMergeBtn.addEventListener('click', function () { executarImportacao('mesclar'); });
  if (backupReplaceBtn) backupReplaceBtn.addEventListener('click', function () { executarImportacao('substituir'); });
  if (backupCancelBtn) backupCancelBtn.addEventListener('click', fecharBackupDialog);
  if (backupDlgClose) backupDlgClose.addEventListener('click', fecharBackupDialog);
  if (backupDlg) {
    backupDlg.addEventListener('click', function (ev) {
      if (ev.target === backupDlg) fecharBackupDialog();
    });
    backupDlg.addEventListener('cancel', function (ev) {
      ev.preventDefault();
      fecharBackupDialog();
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
          var val = validarBackup(data);
          if (!val.ok) {
            showToast(val.erro);
            return;
          }
          abrirModalImportacao(val);
        } catch (e) {
          showToast('Não foi possível ler o arquivo de backup (JSON inválido).');
        }
      };
      reader.readAsText(file);
    });
  }

  // Sincronia automática entre abas abertas (evita sobrescrever Carteira/Lista/Estoque em sessões com 2 abas)
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('storage', function (ev) {
      if (!ev || !ev.key || ev.newValue == null) return;
      try {
        if (ev.key === STORAGE_KEY) {
          state = mergeEstado(JSON.parse(ev.newValue));
          hydrateForm();
        } else if (ev.key === LISTA_KEY) {
          lista = sanitizarLista(JSON.parse(ev.newValue));
          renderLista();
        } else if (ev.key === CARTEIRA_KEY) {
          carteira = sanitizarCarteira(JSON.parse(ev.newValue));
          renderCarteira();
        } else if (ev.key === EST_MAT_KEY) {
          estoqueMateriais = sanitizarEstoqueMateriais(JSON.parse(ev.newValue));
          renderEstoqueMateriais();
        } else if (ev.key === DUR_KEY) {
          itensDurabilidade = sanitizarDurabilidade(JSON.parse(ev.newValue));
          renderDurabilidade();
        } else if (ev.key === FAVORITOS_KEY) {
          favoritos = sanitizarFavoritos(JSON.parse(ev.newValue));
          renderFavoritos();
        } else if (ev.key === MANUT_KEY) {
          manutGrupo = sanitizarManutGrupo(JSON.parse(ev.newValue));
          renderManutGrupo();
        } else if (ev.key === USOS_KEY) {
          usosDescanso = sanitizarUsosDescanso(JSON.parse(ev.newValue));
          renderEconomiaForjador();
        } else if (typeof RECEITAS_KEY !== 'undefined' && ev.key === RECEITAS_KEY && typeof receitasDescobertas !== 'undefined') {
          receitasDescobertas = sanitizarReceitas(JSON.parse(ev.newValue));
          if (typeof renderReceitasDescobertas === 'function') renderReceitasDescobertas();
        } else if (ev.key === RAMOS_ESTOQUE_KEY) {
          estoqueRamos = sanitizarEstoqueRamos(JSON.parse(ev.newValue));
          renderEstoqueRamos();
        } else if (ev.key === POLVORA_ESTOQUE_KEY) {
          estoquePolvora = Math.max(0, Math.floor(num(ev.newValue, 0)));
          renderEstoquePolvora(0);
        } else if (typeof SINT_KEY !== 'undefined' && ev.key === SINT_KEY && typeof itensSintonizados !== 'undefined') {
          itensSintonizados = sanitizarSintonizados(JSON.parse(ev.newValue));
          if (typeof renderSintonizados === 'function') renderSintonizados();
        } else if (typeof NOTAS_KEY !== 'undefined' && ev.key === NOTAS_KEY && typeof notasOficina !== 'undefined') {
          notasOficina = sanitizarNotasOficina(JSON.parse(ev.newValue));
          if (typeof renderNotasOficina === 'function') renderNotasOficina();
        } else if (typeof REGRAS_CASA_KEY !== 'undefined' && ev.key === REGRAS_CASA_KEY) {
          REGRAS_CASA = sanitizarRegrasCasa(JSON.parse(ev.newValue));
          if (typeof renderRegrasCasa === 'function') renderRegrasCasa();
          if (typeof aplicarRegrasCasaEmTudo === 'function') aplicarRegrasCasaEmTudo();
        } else if (ev.key === ULTIMO_BACKUP_KEY) {
          renderUltimoBackupMeta();
        }
      } catch (e) {}
    });

    // Aviso leve de modo offline/online apenas quando aberta pela web (http/https)
    if (/^https?:$/.test(window.location.protocol)) {
      window.addEventListener('offline', function () {
        showToast('Sem internet — a calculadora continua funcionando offline.');
      });
      window.addEventListener('online', function () {
        showToast('Conexão restabelecida.');
      });
    }
  }

  if (fichaMdExportBtn) {
    fichaMdExportBtn.addEventListener('click', function () {
      var snap = coletarSnapshotAtual();
      var dataIso = new Date().toISOString().slice(0, 10);
      snap.dataIso = dataIso;
      var md = gerarFichaOficinaMarkdown(snap);
      var blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'oficina-forjador-' + dataIso + '.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast('Ficha da Oficina (.md) exportada para Obsidian / Notion.');
    });
  }
