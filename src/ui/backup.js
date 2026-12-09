  // Backup completo (.json) v3 no rodapé: validação, checksum, prévia seletiva, Mesclar/Substituir, Ponto de Recuperação e Diagnóstico
  var ULTIMO_BACKUP_KEY = 'forjador-ultimo-backup-v1';
  var AUTOSNAP_KEY = 'forjador-autosnapshot-v1';
  var errosSessao = [];
  if (typeof window !== 'undefined') {
    window.addEventListener('error', function (ev) {
      var msg = (ev && ev.message) ? String(ev.message) : 'Erro inesperado';
      errosSessao.unshift({ ts: new Date().toISOString(), msg: msg.slice(0, 180) });
      if (errosSessao.length > 5) errosSessao.length = 5;
    });
    window.addEventListener('unhandledrejection', function (ev) {
      var r = ev && ev.reason;
      var msg = r && r.message ? String(r.message) : String(r || 'Promessa rejeitada');
      errosSessao.unshift({ ts: new Date().toISOString(), msg: msg.slice(0, 180) });
      if (errosSessao.length > 5) errosSessao.length = 5;
    });
  }

  function salvarPontoRecuperacao(motivo, snapCustom) {
    try {
      var snap = snapCustom || coletarSnapshotAtual();
      var registro = {
        ts: new Date().toISOString(),
        motivo: String(motivo || 'Alteração importante'),
        versaoApp: typeof NOVIDADES_VERSAO !== 'undefined' ? NOVIDADES_VERSAO : '',
        snapshot: snap
      };
      safeStorageSet(AUTOSNAP_KEY, JSON.stringify(registro));
    } catch (e) {}
  }

  function lerPontoRecuperacao() {
    try {
      var raw = localStorage.getItem(AUTOSNAP_KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (obj && obj.snapshot && typeof obj.snapshot === 'object') return obj;
    } catch (e) {}
    return null;
  }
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
      diario: JSON.parse(JSON.stringify(typeof diarioCampanha !== 'undefined' ? diarioCampanha : [])),
      regrasCasa: JSON.parse(JSON.stringify(typeof REGRAS_CASA !== 'undefined' ? REGRAS_CASA : REGRAS_CASA_PADRAO)),
      editorOverrides: JSON.parse(JSON.stringify(typeof EDITOR_OVERRIDES !== 'undefined' ? EDITOR_OVERRIDES : { materiais: {}, equips: {}, bombas: {}, herbal: {} })),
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
    if (Array.isArray(dados.diario) && typeof diarioCampanha !== 'undefined') {
      diarioCampanha = sanitizarDiario(dados.diario);
      saveDiarioCampanha();
      renderDiarioCampanha();
    }
    if (dados.regrasCasa && typeof dados.regrasCasa === 'object') {
      REGRAS_CASA = sanitizarRegrasCasa(dados.regrasCasa);
      if (typeof saveRegrasCasa === 'function') saveRegrasCasa();
      if (typeof renderRegrasCasa === 'function') renderRegrasCasa();
      if (typeof aplicarRegrasCasaEmTudo === 'function') aplicarRegrasCasaEmTudo();
    }
    if (dados.editorOverrides && typeof dados.editorOverrides === 'object' && typeof sanitizarEditorOverrides === 'function') {
      EDITOR_OVERRIDES = sanitizarEditorOverrides(dados.editorOverrides);
      safeStorageSet(EDITOR_OVERRIDES_KEY, JSON.stringify(EDITOR_OVERRIDES));
      if (typeof window.renderEditorCatalogoUI === 'function') window.renderEditorCatalogoUI();
    }
    if (dados.preferenciasCartao) {
      gravarPrefsCartao(dados.preferenciasCartao);
    }
    hydrateForm();
    renderLista();
    renderForjadorRef();
  }

  function baixarArquivoJson(obj, nomeArquivo) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    baixarArquivo(blob, nomeArquivo);
  }

  function dataParaNomeArquivo(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function slugArquivo(txt) {
    return normalizeSearch(String(txt || '')).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'mesa';
  }

  var backupExportDlg = document.getElementById('backup-export-dialog');

  function exportarBackupEscopo(escopo) {
    var agora = new Date();
    var iso = agora.toISOString();
    descarregarSalvamentosPendentes();
    if (!window._storageFrozen) sincronizarMetaPerfilAtivo(localStorage);
    var payload = montarBackupV4(localStorage, coletarSnapshotAtual(), escopo, {
      versaoApp: typeof NOVIDADES_VERSAO !== 'undefined' ? NOVIDADES_VERSAO : '',
      exportadoEm: iso
    });
    var sufixo = escopo === 'perfil' ? '-' + slugArquivo(payload.perfilMeta && payload.perfilMeta.nome)
      : (escopo === 'mesa' ? '-mesa' : '');
    var nomeArq = 'calculadora-forjador-backup' + sufixo + '-' + dataParaNomeArquivo(agora) + '.json';
    baixarArquivoJson(payload, nomeArq);
    safeStorageSet(ULTIMO_BACKUP_KEY, iso);
    renderUltimoBackupMeta();
    var qtd = payload.perfis.length;
    showToast('Backup exportado com ' + qtd + (qtd === 1 ? ' personagem' : ' personagens') + ' (' + nomeArq + ').');
  }

  function fecharExportDialog() {
    if (backupExportDlg && backupExportDlg.open && backupExportDlg.close) backupExportDlg.close();
  }

  if (backupExportBtn) {
    backupExportBtn.addEventListener('click', function () {
      var indice = typeof localStorage !== 'undefined' ? lerIndicePerfis(localStorage) : null;
      if (!indice || !backupExportDlg || (indice.perfis.length <= 1 && indice.mesas.length <= 1)) {
        exportarBackupEscopo('tudo');
        return;
      }
      var ativo = indice.perfis.filter(function (p) { return p.id === indice.perfilAtivoId; })[0];
      var naMesa = indice.perfis.filter(function (p) { return p.mesaId === indice.mesaAtivaId; }).length;
      var mesaAtiva = indice.mesas.filter(function (m) { return m.id === indice.mesaAtivaId; })[0];
      document.getElementById('backup-escopo-perfil-label').textContent = 'Só ' + (ativo ? ativo.nome : 'este personagem');
      document.getElementById('backup-escopo-mesa-label').textContent = (mesaAtiva ? mesaAtiva.nome : 'Esta mesa') +
        ' (' + naMesa + (naMesa === 1 ? ' personagem)' : ' personagens)');
      document.getElementById('backup-escopo-tudo-label').textContent = 'Tudo (' + indice.perfis.length + ' personagens, ' +
        indice.mesas.length + (indice.mesas.length === 1 ? ' mesa)' : ' mesas)');
      backupExportDlg.querySelector('input[name="backup-escopo"][value="tudo"]').checked = true;
      if (backupExportDlg.showModal) backupExportDlg.showModal();
    });
  }
  if (backupExportDlg) {
    document.getElementById('backup-export-go').addEventListener('click', function () {
      var marcado = backupExportDlg.querySelector('input[name="backup-escopo"]:checked');
      fecharExportDialog();
      exportarBackupEscopo(marcado ? marcado.value : 'tudo');
    });
    document.getElementById('backup-export-cancel').addEventListener('click', fecharExportDialog);
    document.getElementById('backup-export-close').addEventListener('click', fecharExportDialog);
    backupExportDlg.addEventListener('click', function (ev) { if (ev.target === backupExportDlg) fecharExportDialog(); });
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
    if (val.perfilMeta && val.perfilMeta.nome) partesMeta.push('Perfil: ' + val.perfilMeta.nome);
    var dt = fmtDataBackup(val.exportadoEm);
    if (dt) partesMeta.push('Exportado em ' + dt);
    if (val.checksumStatus === 'ok') partesMeta.push('Integridade verificada');
    if (backupDlgMeta) {
      backupDlgMeta.textContent = partesMeta.length
        ? partesMeta.join(' · ') + ' · escolha o que importar'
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
    prepararDestinoImportacao(val);
    if (backupDlg.showModal) backupDlg.showModal();
    else backupDlg.setAttribute('open', '');
  }

  // ---------- Destino da importação (v9.0) ----------
  var destinoBox = document.getElementById('backup-import-destino');
  var perfisImportBox = document.getElementById('backup-import-perfis');
  var perfisImportList = document.getElementById('backup-import-perfis-list');
  var substituirCb = document.getElementById('backup-import-substituir');
  var aplicarNovoBtn = document.getElementById('backup-apply-novo');
  var aplicarPerfisBtn = document.getElementById('backup-apply-perfis');

  function destinoMarcado() {
    var r = destinoBox ? destinoBox.querySelector('input[name="backup-destino"]:checked') : null;
    return r ? r.value : 'atual';
  }

  function mostrarDestino(destino) {
    var secoes = destino !== 'perfis';
    ['backup-import-toolbar', 'backup-import-list'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e) e.hidden = !secoes;
    });
    document.getElementById('backup-import-modos-nota').hidden = destino !== 'atual';
    document.getElementById('backup-import-novo-nota').hidden = destino !== 'novo';
    if (backupMergeBtn) backupMergeBtn.hidden = destino !== 'atual';
    if (backupReplaceBtn) backupReplaceBtn.hidden = destino !== 'atual';
    aplicarNovoBtn.hidden = destino !== 'novo';
    aplicarPerfisBtn.hidden = destino !== 'perfis';
    perfisImportBox.hidden = destino !== 'perfis';
  }

  function prepararDestinoImportacao(val) {
    if (!destinoBox) return;
    var indice = typeof localStorage !== 'undefined' ? lerIndicePerfis(localStorage) : null;
    var ativo = indice ? indice.perfis.filter(function (p) { return p.id === indice.perfilAtivoId; })[0] : null;
    document.getElementById('backup-destino-atual-label').textContent = 'No personagem atual' + (ativo ? ' (' + ativo.nome + ')' : '');
    var temPerfis = val.perfis && val.perfis.length > 0;
    var pacote = val.tipo === 'pacote-mesa';
    destinoBox.hidden = pacote;
    document.getElementById('backup-destino-novo-wrap').hidden = temPerfis || pacote;
    document.getElementById('backup-destino-perfis-wrap').hidden = !temPerfis;
    var padrao = temPerfis && val.perfis.length > 1 ? 'perfis' : 'atual';
    destinoBox.querySelector('input[value="' + padrao + '"]').checked = true;
    substituirCb.checked = false;

    perfisImportList.innerHTML = '';
    if (temPerfis) {
      var existentes = {};
      if (indice) indice.perfis.forEach(function (p) { existentes[p.id] = true; });
      var nomesMesa = {};
      (val.mesas || []).forEach(function (m) { nomesMesa[m.id] = m.nome; });
      val.perfis.forEach(function (p) {
        var lbl = document.createElement('label');
        lbl.className = 'backup-import-row';
        var left = document.createElement('span');
        left.className = 'backup-import-row-left';
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = true;
        cb.setAttribute('data-perfil-bk', p.id);
        var txt = document.createElement('span');
        txt.textContent = p.nome + (existentes[p.id] ? ' (já existe aqui)' : '');
        left.appendChild(cb);
        left.appendChild(txt);
        var meta = document.createElement('span');
        meta.className = 'backup-import-row-meta';
        var partes = ['Nv ' + p.nivel];
        if (nomesMesa[p.mesaId]) partes.push(nomesMesa[p.mesaId]);
        if (p.checksumStatus === 'mismatch') partes.push('checksum diferente');
        meta.textContent = partes.join(' · ');
        lbl.appendChild(left);
        lbl.appendChild(meta);
        perfisImportList.appendChild(lbl);
      });
    }
    mostrarDestino(pacote ? 'atual' : padrao);
  }

  if (destinoBox) {
    destinoBox.addEventListener('change', function () { mostrarDestino(destinoMarcado()); });

    aplicarNovoBtn.addEventListener('click', function () {
      if (!pendingBackupVal || !abaPodeGravar()) return;
      var sel = lerSelecaoBackup();
      var dados = {};
      Object.keys(sel).forEach(function (k) { if (k in pendingBackupVal.limpo) dados[k] = pendingBackupVal.limpo[k]; });
      dados = soSecoesDoPerfil(dados);
      if (!Object.keys(dados).length) {
        showToast('Marque ao menos um bloco do personagem (Regras da Casa e Homebrew ficam com a mesa).');
        return;
      }
      var st0 = dados.state || {};
      var nome = (pendingBackupVal.perfilMeta && pendingBackupVal.perfilMeta.nome) ||
        (typeof st0.nomePersonagem === 'string' && st0.nomePersonagem.trim()) || 'Personagem importado';
      var res = criarNovoPerfilNoStorage(localStorage, { nome: nome, dadosIniciais: dadosParaGaveta(dados, CHAVES_PERFIL) });
      if (!res.ok) { showToast(res.erro); return; }
      fecharBackupDialog();
      renderPerfisUi();
      showToast(res.perfil.nome + ' entrou como personagem novo.', 'Usar agora', function () {
        trocarPerfilComSeguranca(res.perfil.id);
      }, 10000);
    });

    aplicarPerfisBtn.addEventListener('click', function () {
      if (!pendingBackupVal || !abaPodeGravar()) return;
      var ids = [];
      Array.prototype.forEach.call(perfisImportList.querySelectorAll('input[data-perfil-bk]'), function (cb) {
        if (cb.checked) ids.push(cb.getAttribute('data-perfil-bk'));
      });
      if (!ids.length) {
        showToast('Marque ao menos um personagem para importar.');
        return;
      }
      var substituir = substituirCb.checked;
      if (substituir) {
        descarregarSalvamentosPendentes();
        salvarPontoRecuperacao('Antes de importar personagens (Substituir)');
        window._storageFrozen = true;
      }
      var res = importarPerfisDoBackup(localStorage, pendingBackupVal, ids, { substituir: substituir });
      fecharBackupDialog();
      if (res.precisaRecarregar) {
        window.location.reload();
        return;
      }
      window._storageFrozen = false;
      renderPerfisUi();
      var partes = [];
      if (res.criados.length) partes.push(res.criados.length + (res.criados.length === 1 ? ' personagem novo' : ' personagens novos'));
      if (res.substituidos.length) partes.push(res.substituidos.length + ' substituído' + (res.substituidos.length === 1 ? '' : 's'));
      if (res.mesasCriadas.length) partes.push(res.mesasCriadas.length + (res.mesasCriadas.length === 1 ? ' mesa nova' : ' mesas novas'));
      if (res.ignorados.length) partes.push(res.ignorados.length + ' ficaram de fora pelo limite de ' + MAX_PERFIS);
      showToast('Importado: ' + (partes.join(', ') || 'nada') + '. Troque pelo seletor de personagem.', '', null, 8000);
    });
  }

  function executarImportacao(modo) {
    if (!pendingBackupVal || !abaPodeGravar()) return;
    var sel = lerSelecaoBackup();
    var chaves = Object.keys(sel);
    if (!chaves.length) {
      showToast('Marque ao menos um bloco para importar.');
      return;
    }
    var anterior = coletarSnapshotAtual();
    if (modo === 'substituir') {
      salvarPontoRecuperacao('Antes de importar backup (Substituir)', anterior);
    }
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

  // Outra aba trocou de personagem: as chaves ativas agora são dele. Esta aba para de
  // gravar (safeStorageSet respeita _storageFrozen) e pede para recarregar.
  function congelarAbaPorTrocaDePerfil() {
    if (window._storageFrozen) return;
    window._storageFrozen = true;
    var banner = document.getElementById('perfil-tab-banner');
    if (banner) {
      banner.hidden = false;
      var btn = document.getElementById('perfil-tab-reload');
      if (btn) btn.onclick = function () { window.location.reload(); };
    } else {
      showToast('Outra aba trocou de personagem. Recarregue esta aba antes de continuar.', '', null, 15000);
    }
  }

  // Sincronia automática entre abas abertas (evita sobrescrever Carteira/Lista/Estoque em sessões com 2 abas)
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('storage', function (ev) {
      if (!ev || !ev.key || window._storageFrozen) return;
      // Antes de qualquer chave ativa: se a outra aba está trocando de perfil, os próximos
      // eventos trazem dados de outro personagem e não podem entrar nesta tela.
      if (eventoIndicaTrocaDePerfil(ev.key, ev.oldValue, ev.newValue)) {
        congelarAbaPorTrocaDePerfil();
        return;
      }
      if (ev.key === SESSAO_ATIVA_KEY) {
        try { sessaoAtiva = ev.newValue == null ? null : sanitizarSessaoAtiva(JSON.parse(ev.newValue)); } catch (e) { sessaoAtiva = null; }
        renderSessaoSelo();
        return;
      }
      if (ev.newValue == null) return;
      if (ev.key === DIARIO_KEY) {
        try { diarioCampanha = sanitizarDiario(JSON.parse(ev.newValue)); renderDiarioCampanha(); } catch (e) {}
        return;
      }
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
      baixarArquivo(blob, 'oficina-forjador-' + dataIso + '.md');
      showToast('Ficha da Oficina (.md) exportada para Obsidian / Notion.');
    });
  }

  // Guarda automática antes do botão "restaurar padrão" no rodapé
  var resetBtnHook = document.getElementById('reset-btn');
  if (resetBtnHook) {
    resetBtnHook.addEventListener('click', function () {
      salvarPontoRecuperacao('Antes de restaurar padrão');
    }, true);
  }

  // Modal de Diagnóstico & Saúde dos Dados (ponte para v9.0)
  var diagOpenBtn = document.getElementById('diag-open-btn');
  var diagDlg = document.getElementById('diag-dialog');
  var diagCloseBtn = document.getElementById('diag-close');
  var diagStorageMetaEl = document.getElementById('diag-storage-meta');
  var diagStorageBarEl = document.getElementById('diag-storage-bar');
  var diagStorageListEl = document.getElementById('diag-storage-list');
  var diagStatusEl = document.getElementById('diag-status-summary');
  var diagV9El = document.getElementById('diag-v9-summary');
  var diagSnapMetaEl = document.getElementById('diag-snap-meta');
  var diagSnapRestoreBtn = document.getElementById('diag-snap-restore-btn');
  var diagRepairBtn = document.getElementById('diag-repair-btn');
  var diagClearSessBtn = document.getElementById('diag-clear-session-btn');
  var diagCopyBtn = document.getElementById('diag-copy-report-btn');

  function renderDiagnostico() {
    var snap = coletarSnapshotAtual();
    var uso = typeof estimarUsoStorage === 'function' ? estimarUsoStorage(localStorage) : { totalKb: 0, cotaKb: 5120, percentual: 0, itens: [] };
    if (diagStorageMetaEl) {
      diagStorageMetaEl.textContent = uso.totalKb.toFixed(2).replace('.', ',') + ' KB usados de 5.120 KB (' + uso.percentual.toFixed(1).replace('.', ',') + '%) · ' + uso.itens.length + ' chaves salvas';
    }
    if (diagStorageBarEl) {
      diagStorageBarEl.style.width = Math.max(2, Math.min(100, uso.percentual)) + '%';
    }
    if (diagStorageListEl) {
      diagStorageListEl.innerHTML = '';
      if (!uso.itens.length) {
        var pV = document.createElement('p');
        pV.className = 'mao-obra-note';
        pV.textContent = 'Nenhum dado gravado no navegador ainda.';
        diagStorageListEl.appendChild(pV);
      } else {
        uso.itens.slice(0, 12).forEach(function (it) {
          var row = document.createElement('div');
          row.className = 'backup-import-row';
          var l = document.createElement('span');
          l.textContent = it.label + (it.escopo === 'perfil' ? ' (perfil)' : (it.escopo === 'global' ? ' (mesa)' : ''));
          var r = document.createElement('span');
          r.className = 'backup-import-row-meta';
          r.textContent = it.kb.toFixed(2).replace('.', ',') + ' KB';
          row.appendChild(l);
          row.appendChild(r);
          diagStorageListEl.appendChild(row);
        });
      }
    }
    if (diagStatusEl) {
      var versaoTxt = typeof NOVIDADES_VERSAO !== 'undefined' ? NOVIDADES_VERSAO : 'v8.9';
      var ultIso = '';
      try { ultIso = localStorage.getItem(ULTIMO_BACKUP_KEY) || ''; } catch (e) {}
      var ultTxt = fmtDataBackup(ultIso) || 'nunca exportado';
      var swTxt = (typeof navigator !== 'undefined' && navigator.serviceWorker && navigator.serviceWorker.controller) ? 'ativo offline' : 'modo local/direto';
      diagStatusEl.textContent = 'Versão ' + versaoTxt + ' · PWA: ' + swTxt + ' · Último backup: ' + ultTxt + ' · ' + errosSessao.length + (errosSessao.length === 1 ? ' erro nesta sessão' : ' erros nesta sessão');
    }
    if (diagV9El && typeof simularMigracaoV9 === 'function') {
      var sim = simularMigracaoV9(snap, localStorage);
      diagV9El.textContent = (sim.pronto ? 'Perfil ativo íntegro: ' : 'Atenção: ') +
        sim.perfilNome + ' (Nv. ' + sim.nivel + ') · ' + sim.blocosValidos + '/' + sim.blocosTotal + ' blocos válidos (~' + sim.tamanhoEstimadoKb.toFixed(1).replace('.', ',') + ' KB)' +
        (sim.avisos.length ? ' · ' + sim.avisos.join(' ') : '');
    }
    var rec = lerPontoRecuperacao();
    if (diagSnapMetaEl) {
      if (rec) {
        diagSnapMetaEl.textContent = (rec.motivo || 'Ponto salvo') + ' — ' + (fmtDataBackup(rec.ts) || rec.ts);
      } else {
        diagSnapMetaEl.textContent = 'Nenhum ponto de recuperação salvo ainda. Ele é criado automaticamente antes de substituições ou limpezas.';
      }
    }
    if (diagSnapRestoreBtn) diagSnapRestoreBtn.disabled = !rec;
  }

  function fecharDiagDialog() {
    if (diagDlg) {
      if (diagDlg.close) diagDlg.close();
      else diagDlg.removeAttribute('open');
    }
    if (diagOpenBtn && typeof diagOpenBtn.focus === 'function') diagOpenBtn.focus();
  }

  if (diagOpenBtn && diagDlg) {
    diagOpenBtn.addEventListener('click', function () {
      renderDiagnostico();
      if (diagDlg.showModal) diagDlg.showModal();
      else diagDlg.setAttribute('open', '');
    });
  }
  if (diagCloseBtn) diagCloseBtn.addEventListener('click', fecharDiagDialog);
  if (diagDlg) {
    diagDlg.addEventListener('click', function (ev) { if (ev.target === diagDlg) fecharDiagDialog(); });
    diagDlg.addEventListener('cancel', function (ev) { ev.preventDefault(); fecharDiagDialog(); });
  }

  if (diagSnapRestoreBtn) {
    diagSnapRestoreBtn.addEventListener('click', function () {
      var rec = lerPontoRecuperacao();
      if (!rec || !rec.snapshot) { showToast('Nenhum ponto de recuperação disponível.'); return; }
      var atual = coletarSnapshotAtual();
      aplicarDadosBackup(sanitizarBackup(rec.snapshot));
      renderDiagnostico();
      showToast('Ponto de recuperação restaurado.', 'Desfazer', function () {
        aplicarDadosBackup(atual);
        renderDiagnostico();
      }, 8000);
    });
  }

  if (diagRepairBtn) {
    diagRepairBtn.addEventListener('click', function () {
      var atual = coletarSnapshotAtual();
      var diag = typeof diagnosticarDadosOficina === 'function' ? diagnosticarDadosOficina(atual) : { ok: true, totalProblemas: 0, limpo: atual };
      if (diag.ok) {
        showToast('Tudo íntegro! Nenhum dado corrompido encontrado.');
      } else {
        salvarPontoRecuperacao('Antes de reparar dados', atual);
        aplicarDadosBackup(diag.limpo);
        showToast('Dados reparados: ' + diag.totalProblemas + (diag.totalProblemas === 1 ? ' registro inválido corrigido.' : ' registros inválidos corrigidos.'), 'Desfazer', function () {
          aplicarDadosBackup(atual);
          renderDiagnostico();
        }, 8000);
      }
      renderDiagnostico();
    });
  }

  if (diagClearSessBtn) {
    diagClearSessBtn.addEventListener('click', function () {
      var atual = coletarSnapshotAtual();
      if (!lista.length && !Object.keys(usosDescanso || {}).length) {
        showToast('A lista da sessão e os usos de descanso já estão vazios.');
        return;
      }
      salvarPontoRecuperacao('Antes de limpar sessão', atual);
      lista = [];
      salvarLista();
      renderLista();
      usosDescanso = {};
      saveUsosDescanso();
      renderEconomiaForjador();
      renderDiagnostico();
      showToast('Sessão limpa (Lista e usos de descanso). Ficha, Carteira e Estoques mantidos.', 'Desfazer', function () {
        lista = atual.lista || [];
        salvarLista();
        renderLista();
        usosDescanso = atual.usosDescanso || {};
        saveUsosDescanso();
        renderEconomiaForjador();
        renderDiagnostico();
      }, 8000);
    });
  }

  if (diagCopyBtn) {
    diagCopyBtn.addEventListener('click', function () {
      var snap = coletarSnapshotAtual();
      var uso = typeof estimarUsoStorage === 'function' ? estimarUsoStorage(localStorage) : { totalKb: 0, percentual: 0, itens: [] };
      var sim = typeof simularMigracaoV9 === 'function' ? simularMigracaoV9(snap, localStorage) : null;
      var linhas = [
        '=== Diagnóstico — Calculadora do Forjador (' + (typeof NOVIDADES_VERSAO !== 'undefined' ? NOVIDADES_VERSAO : 'v8.9') + ') ===',
        'Armazenamento: ' + uso.totalKb.toFixed(2) + ' KB (' + uso.percentual.toFixed(1) + '%) em ' + uso.itens.length + ' chaves',
        sim ? ('Perfil ativo: ' + (sim.pronto ? 'OK' : 'ATENÇÃO') + ' — ' + sim.perfilNome + ' (Nv. ' + sim.nivel + ', ' + sim.blocosValidos + '/' + sim.blocosTotal + ' blocos)') : '',
        'Erros na sessão: ' + errosSessao.length + (errosSessao.length ? (' — ' + errosSessao.map(function (e) { return e.msg; }).join(' | ')) : ''),
        'User-Agent: ' + (typeof navigator !== 'undefined' ? navigator.userAgent : 'desconhecido')
      ].filter(Boolean);
      copiarTexto(linhas.join('\n')).then(function () {
        morphBtn(diagCopyBtn, ICON_CHECK + ' Copiado');
        showToast('Relatório de diagnóstico copiado.');
      });
    });
  }

  // v9.3: Ponte Bancada Multiversal (Forjador <-> Cozinheiro)
  var ponteExportBtn = document.getElementById('ponte-export-btn');
  var ponteImportBtn = document.getElementById('ponte-import-btn');
  var ponteFileInput = document.getElementById('ponte-file-input');
  var pontePreviewBox = document.getElementById('ponte-preview-box');
  var pontePreviewMeta = document.getElementById('ponte-preview-meta');
  var ponteApplyMerge = document.getElementById('ponte-apply-merge');
  var ponteApplyReplace = document.getElementById('ponte-apply-replace');
  var ponteCancelBtn = document.getElementById('ponte-cancel-btn');
  var pontePendente = null;

  if (ponteExportBtn && typeof montarPacoteBancada === 'function') {
    ponteExportBtn.addEventListener('click', function () {
      var snap = coletarSnapshotAtual();
      var pacote = montarPacoteBancada({
        carteira: snap.carteira,
        estoqueRamos: snap.estoqueRamos,
        regrasCasa: snap.regrasCasa
      });
      var nomeSlug = slugArquivo((state && state.nomePersonagem) || 'forjador');
      var arq = 'bancada-forjador-' + nomeSlug + '.json';
      baixarArquivoJson(pacote, arq);
      showToast('Pacote Bancada exportado (' + arq + '). Importe no Cozinheiro.');
    });
  }

  if (ponteImportBtn && ponteFileInput) {
    ponteImportBtn.addEventListener('click', function () { ponteFileInput.click(); });
    ponteFileInput.addEventListener('change', function () {
      var file = ponteFileInput.files && ponteFileInput.files[0];
      ponteFileInput.value = '';
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var val;
        try { val = validarPacoteBancada(JSON.parse(String(reader.result || ''))); } catch (e) { val = { ok: false, erro: 'Arquivo JSON inválido.' }; }
        if (!val.ok) { showToast(val.erro); return; }
        pontePendente = val;
        var partes = ['Origem: ' + val.origem];
        if (val.carteira) partes.push('Carteira: ' + fmtMoeda(carteiraParaPc(val.carteira) / 100));
        if (val.estoqueRamos) {
          var totR = Object.keys(val.estoqueRamos).reduce(function (a, k) { return a + (val.estoqueRamos[k] || 0); }, 0);
          partes.push('Ramos: ' + totR + ' un.');
        }
        if (val.regrasEconomia) partes.push('Artesão ' + val.regrasEconomia.artesaoDescPct + '% · Eco ' + val.regrasEconomia.multEconomia + '×');
        partes.push(val.checksumOk ? 'Integridade OK' : 'Aviso: checksum diferente');
        if (pontePreviewMeta) pontePreviewMeta.textContent = partes.join(' · ');
        if (pontePreviewBox) pontePreviewBox.hidden = false;
      };
      reader.readAsText(file);
    });
  }

  function aplicarPontePendente(modo) {
    if (!pontePendente || typeof aplicarPacoteBancada !== 'function') return;
    var anterior = coletarSnapshotAtual();
    salvarPontoRecuperacao('Antes de importar pacote Bancada', anterior);
    var res = aplicarPacoteBancada(anterior, pontePendente, modo);
    var novoSnap = Object.assign({}, anterior, {
      carteira: res.carteira,
      estoqueRamos: res.estoqueRamos,
      regrasCasa: res.regrasCasa
    });
    aplicarDadosBackup(novoSnap);
    pontePendente = null;
    if (pontePreviewBox) pontePreviewBox.hidden = true;
    renderDiagnostico();
    showToast(modo === 'merge' ? 'Pacote Bancada somado aos seus dados.' : 'Pacote Bancada aplicado.', 'Desfazer', function () {
      aplicarDadosBackup(anterior);
      renderDiagnostico();
    }, 8000);
  }

  if (ponteApplyMerge) ponteApplyMerge.addEventListener('click', function () { aplicarPontePendente('merge'); });
  if (ponteApplyReplace) ponteApplyReplace.addEventListener('click', function () { aplicarPontePendente('replace'); });
  if (ponteCancelBtn) {
    ponteCancelBtn.addEventListener('click', function () {
      pontePendente = null;
      if (pontePreviewBox) pontePreviewBox.hidden = true;
    });
  }
