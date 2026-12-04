  // Modo Sessão e Diário de Campanha (v9.0). As duas chaves moram na gaveta do
  // personagem, então trocar de perfil leva a sessão em andamento junto.
  var SESSAO_ATIVA_KEY = 'forjador-sessao-ativa-v1';
  var DIARIO_KEY = 'forjador-diario-v1';

  var sessaoAtiva = null;
  var diarioCampanha = [];
  try { sessaoAtiva = sanitizarSessaoAtiva(JSON.parse(localStorage.getItem(SESSAO_ATIVA_KEY) || 'null')); } catch (e) { sessaoAtiva = null; }
  try { diarioCampanha = sanitizarDiario(JSON.parse(localStorage.getItem(DIARIO_KEY) || '[]')); } catch (e) { diarioCampanha = []; }

  function saveSessaoAtiva() {
    if (sessaoAtiva) { safeStorageSet(SESSAO_ATIVA_KEY, JSON.stringify(sessaoAtiva)); return; }
    if (window._storageFrozen) return;
    try { localStorage.removeItem(SESSAO_ATIVA_KEY); } catch (e) {}
  }
  function saveDiarioCampanha() {
    safeStorageSet(DIARIO_KEY, JSON.stringify(diarioCampanha));
  }

  function nomeDoPersonagemAtual() {
    return state && typeof state.nomePersonagem === 'string' ? state.nomePersonagem.trim() : '';
  }

  function baixarTextoArquivo(texto, nomeArquivo) {
    var blob = new Blob([texto], { type: 'text/markdown;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = nomeArquivo;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // Chamado pelo Descanso longo e pelo Trabalho Braçal. Devolve uma função que
  // desfaz o registro (para o "Desfazer" do toast), ou null sem sessão ativa.
  function registrarNaSessao(tipo, texto) {
    if (!sessaoAtiva) return null;
    var antes = JSON.stringify(sessaoAtiva);
    sessaoAtiva = registrarEventoSessao(sessaoAtiva, tipo, texto);
    saveSessaoAtiva();
    return function () {
      if (!sessaoAtiva) return;
      sessaoAtiva = JSON.parse(antes);
      saveSessaoAtiva();
    };
  }

  var sessaoBtn = document.getElementById('forj-sessao-btn');
  var sessaoSelo = document.getElementById('forj-sessao-selo');
  var diarioBtn = document.getElementById('forj-diario-btn');

  function renderSessaoSelo() {
    if (sessaoBtn) {
      sessaoBtn.textContent = sessaoAtiva ? 'Encerrar sessão' : 'Iniciar sessão';
      sessaoBtn.title = sessaoAtiva
        ? 'Compara o personagem de agora com o início da sessão e monta o resumo'
        : 'Guarda uma foto do personagem agora para comparar no fim da sessão';
    }
    if (sessaoSelo) {
      sessaoSelo.hidden = !sessaoAtiva;
      sessaoSelo.textContent = sessaoAtiva ? 'Sessão ' + sessaoAtiva.numero + ' em andamento' : '';
    }
  }

  // ---- Encerrar sessão ----
  var sessaoDialog = document.getElementById('sessao-dialog');
  var sessaoTituloEl = document.getElementById('sessao-titulo');
  var sessaoNotasEl = document.getElementById('sessao-notas');
  var sessaoPreviaEl = document.getElementById('sessao-previa');
  var sessaoHeadEl = document.getElementById('sessao-dialog-title');

  function previaEntradaSessao() {
    if (!sessaoAtiva) return null;
    var resumo = compararSessao(sessaoAtiva, coletarSnapshotAtual());
    return criarEntradaDiario(sessaoAtiva, resumo,
      sessaoTituloEl ? sessaoTituloEl.value : '',
      sessaoNotasEl ? sessaoNotasEl.value : '');
  }
  function renderPreviaSessao() {
    var e = previaEntradaSessao();
    if (sessaoPreviaEl) sessaoPreviaEl.textContent = e ? textoDiscordSessao(e, nomeDoPersonagemAtual()) : '';
  }

  function abrirEncerrarSessao() {
    if (!sessaoAtiva || !sessaoDialog) return;
    if (sessaoHeadEl) sessaoHeadEl.textContent = 'Encerrar a Sessão ' + sessaoAtiva.numero;
    if (sessaoTituloEl) sessaoTituloEl.value = '';
    if (sessaoNotasEl) sessaoNotasEl.value = '';
    renderPreviaSessao();
    if (typeof sessaoDialog.showModal === 'function') sessaoDialog.showModal();
    else sessaoDialog.setAttribute('open', '');
  }
  function fecharSessaoDialog() {
    if (!sessaoDialog) return;
    if (typeof sessaoDialog.close === 'function') sessaoDialog.close();
    else sessaoDialog.removeAttribute('open');
  }

  if (sessaoBtn) {
    sessaoBtn.addEventListener('click', function () {
      if (typeof abaPodeGravar === 'function' && !abaPodeGravar()) return;
      if (sessaoAtiva) { abrirEncerrarSessao(); return; }
      sessaoAtiva = iniciarSessao(coletarSnapshotAtual(), diarioCampanha);
      saveSessaoAtiva();
      renderSessaoSelo();
      showToast('Sessão ' + sessaoAtiva.numero + ' começou. No fim, clique em Encerrar sessão para ver o que mudou.', 'Desfazer', function () {
        sessaoAtiva = null;
        saveSessaoAtiva();
        renderSessaoSelo();
      }, 8000);
    });
  }

  if (sessaoDialog) {
    [sessaoTituloEl, sessaoNotasEl].forEach(function (el) {
      if (el) el.addEventListener('input', renderPreviaSessao);
    });
    var bindSessao = function (id, fn) {
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', fn);
    };
    bindSessao('sessao-close', fecharSessaoDialog);
    bindSessao('sessao-continuar', fecharSessaoDialog);
    bindSessao('sessao-copiar', function (ev) {
      var e = previaEntradaSessao();
      if (!e) return;
      var btn = ev.currentTarget;
      copiarTexto(textoDiscordSessao(e, nomeDoPersonagemAtual())).then(function () {
        if (typeof morphBtn === 'function') morphBtn(btn, 'Copiado!');
        else showToast('Resumo copiado.');
      }, function () { showToast('Não consegui copiar. Selecione o texto da prévia.'); });
    });
    bindSessao('sessao-baixar', function () {
      var e = previaEntradaSessao();
      if (!e) return;
      var nome = nomeDoPersonagemAtual();
      baixarTextoArquivo(markdownSessao(e) + '\n', 'sessao-' + e.numero + (nome ? '-' + slugArquivo(nome) : '') + '.md');
    });
    bindSessao('sessao-salvar', function () {
      if (typeof abaPodeGravar === 'function' && !abaPodeGravar()) return;
      var e = previaEntradaSessao();
      if (!e) return;
      var prevSessao = JSON.stringify(sessaoAtiva);
      diarioCampanha = diarioCampanha.concat([e]).slice(-DIARIO_MAX);
      saveDiarioCampanha();
      sessaoAtiva = null;
      saveSessaoAtiva();
      renderSessaoSelo();
      renderDiarioCampanha();
      fecharSessaoDialog();
      showToast(tituloEntradaDiario(e) + ' guardada no Diário.', 'Desfazer', function () {
        diarioCampanha = diarioCampanha.filter(function (x) { return x.id !== e.id; });
        saveDiarioCampanha();
        sessaoAtiva = JSON.parse(prevSessao);
        saveSessaoAtiva();
        renderSessaoSelo();
        renderDiarioCampanha();
      }, 8000);
    });
    bindSessao('sessao-descartar', function () {
      if (typeof abaPodeGravar === 'function' && !abaPodeGravar()) return;
      var prevSessao = JSON.stringify(sessaoAtiva);
      sessaoAtiva = null;
      saveSessaoAtiva();
      renderSessaoSelo();
      fecharSessaoDialog();
      showToast('Sessão descartada sem ir para o Diário.', 'Desfazer', function () {
        sessaoAtiva = JSON.parse(prevSessao);
        saveSessaoAtiva();
        renderSessaoSelo();
      }, 8000);
    });
  }

  // ---- Diário de Campanha ----
  var diarioDialog = document.getElementById('diario-dialog');
  var diarioListaEl = document.getElementById('diario-lista');
  var diarioBuscaEl = document.getElementById('diario-busca');
  var diarioFiltroEl = document.getElementById('diario-filtro');
  var diarioContaEl = document.getElementById('diario-conta');

  function renderDiarioCampanha() {
    if (diarioBtn) diarioBtn.textContent = diarioCampanha.length ? 'Diário (' + diarioCampanha.length + ')' : 'Diário';
    if (!diarioListaEl) return;
    var achadas = filtrarDiario(diarioCampanha, diarioBuscaEl ? diarioBuscaEl.value : '', diarioFiltroEl ? diarioFiltroEl.value : 'todas');
    if (diarioContaEl) {
      diarioContaEl.textContent = diarioCampanha.length
        ? achadas.length + ' de ' + diarioCampanha.length + (diarioCampanha.length === 1 ? ' sessão' : ' sessões')
        : '';
    }
    diarioListaEl.innerHTML = '';
    if (!achadas.length) {
      var vazio = document.createElement('p');
      vazio.className = 'mao-obra-note';
      vazio.textContent = diarioCampanha.length
        ? 'Nenhuma sessão bate com a busca.'
        : 'Ainda não há sessões. Use Iniciar sessão no começo da mesa e Encerrar sessão no fim.';
      diarioListaEl.appendChild(vazio);
      return;
    }
    achadas.forEach(function (e) {
      var card = document.createElement('article');
      card.className = 'diario-card';
      card.setAttribute('data-sessao-id', e.id);
      var head = document.createElement('div');
      head.className = 'diario-card-head';
      var h = document.createElement('h3');
      h.textContent = tituloEntradaDiario(e);
      var data = document.createElement('span');
      data.className = 'forj-card-meta';
      data.textContent = _dataCurta(e.encerradaEm || e.iniciadaEm);
      head.appendChild(h);
      head.appendChild(data);
      card.appendChild(head);

      var linhas = linhasResumoSessao(e.resumo);
      var ul = document.createElement('ul');
      ul.className = 'diario-linhas';
      if (!linhas.length) {
        var li0 = document.createElement('li');
        li0.textContent = 'Nada mudou na oficina nesta sessão.';
        ul.appendChild(li0);
      }
      linhas.forEach(function (l) {
        var li = document.createElement('li');
        var b = document.createElement('strong');
        b.textContent = l.rotulo + ': ';
        li.appendChild(b);
        li.appendChild(document.createTextNode(l.texto));
        ul.appendChild(li);
      });
      card.appendChild(ul);
      if (e.notas) {
        var p = document.createElement('p');
        p.className = 'diario-notas';
        p.textContent = e.notas;
        card.appendChild(p);
      }

      var acoes = document.createElement('div');
      acoes.className = 'diario-acoes';
      var copiar = document.createElement('button');
      copiar.type = 'button';
      copiar.className = 'btn-ghost';
      copiar.textContent = 'Copiar p/ Discord';
      copiar.addEventListener('click', function () {
        copiarTexto(textoDiscordSessao(e, nomeDoPersonagemAtual())).then(function () {
          if (typeof morphBtn === 'function') morphBtn(copiar, 'Copiado!');
          else showToast('Sessão copiada.');
        }, function () { showToast('Não consegui copiar.'); });
      });
      var excluir = document.createElement('button');
      excluir.type = 'button';
      excluir.className = 'btn-reset';
      excluir.textContent = 'Excluir';
      excluir.addEventListener('click', function () {
        if (typeof abaPodeGravar === 'function' && !abaPodeGravar()) return;
        var antes = JSON.stringify(diarioCampanha);
        diarioCampanha = diarioCampanha.filter(function (x) { return x.id !== e.id; });
        saveDiarioCampanha();
        renderDiarioCampanha();
        showToast(tituloEntradaDiario(e) + ' saiu do Diário.', 'Desfazer', function () {
          diarioCampanha = JSON.parse(antes);
          saveDiarioCampanha();
          renderDiarioCampanha();
        }, 8000);
      });
      acoes.appendChild(copiar);
      acoes.appendChild(excluir);
      card.appendChild(acoes);
      diarioListaEl.appendChild(card);
    });
  }

  function abrirDiarioDialog() {
    if (!diarioDialog) return;
    renderDiarioCampanha();
    if (typeof diarioDialog.showModal === 'function') diarioDialog.showModal();
    else diarioDialog.setAttribute('open', '');
  }
  if (diarioBtn) diarioBtn.addEventListener('click', abrirDiarioDialog);
  if (diarioDialog) {
    var diarioClose = document.getElementById('diario-close');
    if (diarioClose) {
      diarioClose.addEventListener('click', function () {
        if (typeof diarioDialog.close === 'function') diarioDialog.close();
        else diarioDialog.removeAttribute('open');
      });
    }
    if (diarioBuscaEl) diarioBuscaEl.addEventListener('input', renderDiarioCampanha);
    if (diarioFiltroEl) diarioFiltroEl.addEventListener('change', renderDiarioCampanha);
    var diarioExportar = document.getElementById('diario-exportar');
    if (diarioExportar) {
      diarioExportar.addEventListener('click', function () {
        var nome = nomeDoPersonagemAtual();
        baixarTextoArquivo(markdownDiario(diarioCampanha, nome), 'diario' + (nome ? '-' + slugArquivo(nome) : '') + '.md');
      });
    }
  }

  renderSessaoSelo();
  renderDiarioCampanha();
