  // v9.0: Comparador de Projetos A vs B, Cartão PNG do Personagem, Paleta de
  // Comandos (Ctrl+K) e a janela de atalhos (?).

  // ---- Comparador de Projetos ----
  var PROJETO_A_KEY = 'forjador-projeto-a-v1';
  var projetoA = null;
  try {
    var rawProjA = JSON.parse(localStorage.getItem(PROJETO_A_KEY) || 'null');
    if (rawProjA && rawProjA.state && typeof rawProjA.state === 'object') projetoA = rawProjA;
  } catch (e) { projetoA = null; }

  var compProjDetails = document.getElementById('comparar-details');
  var compProjBadge = document.getElementById('comp-proj-badge');
  var compProjTabela = document.getElementById('comp-proj-tabela');
  var compProjCorpo = document.getElementById('comp-proj-corpo');
  var compProjTrocar = document.getElementById('comp-proj-trocar');
  var compProjLimpar = document.getElementById('comp-proj-limpar');
  var compProjTimer = null;

  function saveProjetoA() {
    if (projetoA) { safeStorageSet(PROJETO_A_KEY, JSON.stringify(projetoA)); return; }
    if (window._storageFrozen) return;
    try { localStorage.removeItem(PROJETO_A_KEY); } catch (e) {}
  }

  // O estado salvo no A vem com o nível de quando foi salvo; vale o de agora
  function estadoDoProjetoA() {
    if (!projetoA) return null;
    var st = mergeEstado(JSON.parse(JSON.stringify(projetoA.state)));
    ['nivelForjador', 'arquetipoForjador', 'modoProgressao', 'modIntForjador', 'arquetiposExtras', 'arquetipoDuplo', 'nomePersonagem', 'forcaPersonagem'].forEach(function (k) {
      st[k] = state[k];
    });
    return st;
  }

  function renderCompProjetos() {
    if (compProjBadge) compProjBadge.textContent = projetoA ? 'A: ' + (projetoA.nome || 'salvo') : 'sem Projeto A';
    if (compProjTrocar) compProjTrocar.hidden = !projetoA;
    if (compProjLimpar) compProjLimpar.hidden = !projetoA;
    if (!compProjTabela || !compProjCorpo) return;
    compProjTabela.hidden = !projetoA;
    compProjCorpo.innerHTML = '';
    if (!projetoA) return;
    var linhas = compararProjetos(resumoProjeto(estadoDoProjetoA()), resumoProjeto(state));
    linhas.forEach(function (l) {
      var tr = document.createElement('tr');
      var th = document.createElement('th');
      th.scope = 'row';
      th.textContent = l.rotulo;
      tr.appendChild(th);
      ['a', 'b'].forEach(function (lado) {
        var td = document.createElement('td');
        td.textContent = l[lado];
        if (l.melhor === lado) {
          td.className = 'is-melhor';
          td.title = 'Melhor neste ponto';
        }
        tr.appendChild(td);
      });
      compProjCorpo.appendChild(tr);
    });
  }

  function agendarCompProjetos() {
    if (!compProjDetails || !compProjDetails.open || !projetoA) return;
    clearTimeout(compProjTimer);
    compProjTimer = setTimeout(renderCompProjetos, 150);
  }

  function carregarEstadoNaForja(st) {
    var keep = {};
    ['nivelForjador', 'arquetipoForjador', 'modoProgressao', 'modIntForjador', 'arquetiposExtras', 'arquetipoDuplo', 'nomePersonagem', 'forcaPersonagem'].forEach(function (k) {
      keep[k] = state[k];
    });
    state = mergeEstado(JSON.parse(JSON.stringify(st)));
    Object.assign(state, keep);
    state.oficina = 'forja';
    saveState();
    hydrateForm();
  }

  if (compProjDetails) {
    compProjDetails.addEventListener('toggle', function () { if (compProjDetails.open) renderCompProjetos(); });
    // B é sempre o que está na Forja: qualquer mudança na tela atualiza a tabela
    document.addEventListener('input', agendarCompProjetos, true);
    document.addEventListener('change', agendarCompProjetos, true);
    document.addEventListener('click', agendarCompProjetos, true);
    var compProjSalvar = document.getElementById('comp-proj-salvar');
    if (compProjSalvar) {
      compProjSalvar.addEventListener('click', function () {
        if (typeof abaPodeGravar === 'function' && !abaPodeGravar()) return;
        var anterior = projetoA ? JSON.stringify(projetoA) : null;
        var r = resumoProjeto(state);
        projetoA = {
          nome: (r.equip || 'Item') + (r.materiais.length ? ' de ' + r.materiais.join(' + ') : ''),
          salvoEm: new Date().toISOString(),
          state: JSON.parse(JSON.stringify(state))
        };
        saveProjetoA();
        renderCompProjetos();
        showToast('Projeto A salvo: ' + projetoA.nome + '. Agora mude a Forja para montar o B.', anterior ? 'Desfazer' : '', anterior ? function () {
          projetoA = JSON.parse(anterior);
          saveProjetoA();
          renderCompProjetos();
        } : null, 6000);
      });
    }
    if (compProjTrocar) {
      compProjTrocar.addEventListener('click', function () {
        if (!projetoA) return;
        if (typeof abaPodeGravar === 'function' && !abaPodeGravar()) return;
        var antigoA = estadoDoProjetoA();
        var r = resumoProjeto(state);
        projetoA = {
          nome: (r.equip || 'Item') + (r.materiais.length ? ' de ' + r.materiais.join(' + ') : ''),
          salvoEm: new Date().toISOString(),
          state: JSON.parse(JSON.stringify(state))
        };
        saveProjetoA();
        carregarEstadoNaForja(antigoA);
        renderCompProjetos();
        showToast('A e B trocados: o antigo Projeto A está na Forja.');
      });
    }
    if (compProjLimpar) {
      compProjLimpar.addEventListener('click', function () {
        if (typeof abaPodeGravar === 'function' && !abaPodeGravar()) return;
        var anterior = JSON.stringify(projetoA);
        projetoA = null;
        saveProjetoA();
        renderCompProjetos();
        showToast('Projeto A apagado.', 'Desfazer', function () {
          projetoA = JSON.parse(anterior);
          saveProjetoA();
          renderCompProjetos();
        });
      });
    }
    renderCompProjetos();
  }

  // ---- Cartão PNG do Personagem ----
  var cartaoPerfilDialog = document.getElementById('cartao-perfil-dialog');
  var cartaoPerfilCanvas = document.getElementById('cartao-perfil-canvas');

  function dadosDoCartaoAtual() {
    var idx = typeof indiceAtual === 'function' ? indiceAtual() : null;
    var perfil = null;
    var mesa = null;
    if (idx) {
      perfil = idx.perfis.filter(function (p) { return p.id === idx.perfilAtivoId; })[0] || null;
      if (perfil) mesa = idx.mesas.filter(function (m) { return m.id === perfil.mesaId; })[0] || null;
    }
    return dadosCartaoPersonagem(coletarSnapshotAtual(), {
      nomePerfil: perfil ? perfil.nome : '',
      mesa: mesa && idx.mesas.length > 1 ? mesa.nome : '',
      cor: perfil ? corPerfilHex(perfil.cor) : '#c9a25a'
    });
  }

  function textoCortado(ctx, txt, max) {
    var t = String(txt || '');
    if (ctx.measureText(t).width <= max) return t;
    while (t.length > 1 && ctx.measureText(t + '…').width > max) t = t.slice(0, -1);
    return t + '…';
  }

  // 600×380 desenhado em 2× (1200×760)
  function desenharCartaoPersonagem(cv, d) {
    var ctx = cv.getContext('2d');
    var W = 600;
    var H = 380;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    var fundo = ctx.createLinearGradient(0, 0, W, H);
    fundo.addColorStop(0, '#221b14');
    fundo.addColorStop(1, '#14100c');
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = d.cor || '#c9a25a';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.globalAlpha = 1;

    ctx.fillStyle = d.cor || '#c9a25a';
    ctx.beginPath();
    ctx.arc(44, 54, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4e8cf';
    ctx.font = '700 30px Georgia, serif';
    ctx.fillText(textoCortado(ctx, d.nome, W - 110), 62, 64);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#cdb88c';
    ctx.fillText(textoCortado(ctx, 'Nível ' + d.nivel + ' · ' + d.arquetipo + (d.mesa ? ' · ' + d.mesa : ''), W - 90), 36, 92);

    function bloco(x, y, rotulo, valor) {
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.fillStyle = '#9d8a66';
      ctx.fillText(rotulo.toUpperCase(), x, y);
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.fillStyle = '#f4e8cf';
      ctx.fillText(valor, x, y + 24);
    }
    bloco(36, 132, 'Carteira', d.saldo);
    bloco(206, 132, 'Arsenal', d.totalArsenal + (d.totalArsenal === 1 ? ' item' : ' itens'));
    bloco(356, 132, 'Estoque', fmtKg(d.estoqueKg));
    bloco(486, 132, 'Sessões', String(d.sessoes));

    var y = 196;
    function linha(rotulo, itens) {
      if (!itens.length || y > H - 40) return;
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.fillStyle = '#9d8a66';
      ctx.fillText(rotulo.toUpperCase(), 36, y);
      ctx.font = '15px system-ui, sans-serif';
      ctx.fillStyle = '#efe2c4';
      ctx.fillText(textoCortado(ctx, itens.join(' · '), W - 72), 36, y + 20);
      y += 50;
    }
    linha('Equipado', d.equipados);
    linha('Sintonizado', d.sintonizados);
    linha('Última sessão', d.ultimaSessao ? [d.ultimaSessao] : []);
    if (d.pendentes) linha('Na bancada', [d.pendentes + (d.pendentes === 1 ? ' item pendente na Lista' : ' itens pendentes na Lista')]);

    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#7d6c4f';
    ctx.textAlign = 'right';
    ctx.fillText('Calculadora do Forjador', W - 30, H - 28);
    ctx.textAlign = 'left';
  }

  function abrirCartaoPersonagem() {
    if (!cartaoPerfilDialog || !cartaoPerfilCanvas) return;
    if (typeof fecharPerfisDialog === 'function') fecharPerfisDialog();
    desenharCartaoPersonagem(cartaoPerfilCanvas, dadosDoCartaoAtual());
    if (typeof cartaoPerfilDialog.showModal === 'function') cartaoPerfilDialog.showModal();
    else cartaoPerfilDialog.setAttribute('open', '');
  }

  var cartaoPerfilBtn = document.getElementById('perfil-cartao-btn');
  if (cartaoPerfilBtn) cartaoPerfilBtn.addEventListener('click', abrirCartaoPersonagem);
  if (cartaoPerfilDialog) {
    var cpClose = document.getElementById('cartao-perfil-close');
    if (cpClose) cpClose.addEventListener('click', function () { cartaoPerfilDialog.close(); });
    var cpBaixar = document.getElementById('cartao-perfil-baixar');
    if (cpBaixar) {
      cpBaixar.addEventListener('click', function () {
        var d = dadosDoCartaoAtual();
        cartaoPerfilCanvas.toBlob(function (blob) {
          if (!blob) { showToast('Não consegui gerar a imagem.'); return; }
          baixarArquivo(blob, 'personagem-' + slugArquivo(d.nome) + '.png');
        }, 'image/png');
      });
    }
    var cpCopiar = document.getElementById('cartao-perfil-copiar');
    if (cpCopiar) {
      cpCopiar.addEventListener('click', function () {
        if (!navigator.clipboard || typeof window.ClipboardItem === 'undefined') {
          showToast('Este navegador não copia imagens. Use Baixar PNG.');
          return;
        }
        cartaoPerfilCanvas.toBlob(function (blob) {
          if (!blob) return;
          navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]).then(function () {
            if (typeof morphBtn === 'function') morphBtn(cpCopiar, 'Copiada!');
          }, function () { showToast('Não consegui copiar. Use Baixar PNG.'); });
        }, 'image/png');
      });
    }
  }

  // ---- Paleta de Comandos ----
  var paletaDialog = document.getElementById('paleta-dialog');
  var paletaInput = document.getElementById('paleta-input');
  var paletaLista = document.getElementById('paleta-lista');
  var paletaAchados = [];
  var paletaSel = 0;

  function cliqueEm(id) {
    return function () {
      var el = document.getElementById(id);
      if (el) el.click();
    };
  }
  function abrirPainel(id, oficina) {
    return function () {
      abrirSecao(id, oficina);
    };
  }
  function visivel(id) {
    var el = document.getElementById(id);
    return !!el && !el.hidden && !el.closest('[hidden]');
  }

  function comandosDisponiveis() {
    var cmds = [
      { id: 'of-forja', grupo: 'Oficina', rotulo: 'Ir para a Forja', palavras: '1 ferreiro', atalho: '1', run: function () { setOficina('forja'); } },
      { id: 'of-arcano', grupo: 'Oficina', rotulo: 'Ir para Arcano e Alquimia', palavras: '2 transmutar', atalho: '2', run: function () { setOficina('arcano'); } },
      { id: 'of-bombas', grupo: 'Oficina', rotulo: 'Ir para Bombas e Pólvora', palavras: '3 municao', atalho: '3', run: function () { setOficina('bombas'); } },
      { id: 'of-herb', grupo: 'Oficina', rotulo: 'Ir para Herbalismo', palavras: '4 pocao ramos', atalho: '4', run: function () { setOficina('herbalismo'); } },
      { id: 'enc', grupo: 'Forja', rotulo: 'Abrir a Enciclopédia de Materiais', palavras: 'material tier', atalho: 'Alt+E', run: cliqueEm('enciclo-open-btn') },
      { id: 'proj-a', grupo: 'Forja', rotulo: 'Salvar o item atual como Projeto A', palavras: 'comparar projetos a vs b', run: function () { abrirPainel('comparar-details', 'forja')(); cliqueEm('comp-proj-salvar')(); } },
      { id: 'proj-ver', grupo: 'Forja', rotulo: 'Comparar Projetos A vs B', palavras: 'comparador', run: abrirPainel('comparar-details', 'forja') },
      { id: 'cartao-item', grupo: 'Forja', rotulo: 'Cartão PNG do item', palavras: 'imagem discord', run: cliqueEm('cartao-item-btn') },
      { id: 'carteira', grupo: 'Personagem', rotulo: 'Abrir a Carteira', palavras: 'ouro po dinheiro', atalho: 'Alt+C', run: abrirPainel('carteira-details') },
      { id: 'ficha-pers', grupo: 'Personagem', rotulo: 'Abrir a Ficha do personagem', palavras: 'carteira arsenal caderno notas nivel', atalho: 'Alt+F', run: abrirFicha },
      { id: 'caderno', grupo: 'Personagem', rotulo: 'Abrir o Caderno da Oficina', palavras: 'notas lembretes anotacoes', run: abrirPainel('notas-oficina-details') },
      { id: 'regras-casa', grupo: 'Mesa', rotulo: 'Regras da Casa da mesa', palavras: 'ajustes horas desconto', run: abrirPainel('regras-casa-details') },
      { id: 'hb-mat', grupo: 'Mesa', rotulo: 'Materiais Homebrew da mesa', palavras: 'material proprio criar', run: abrirPainel('hb-mat-details') },
      { id: 'hb-equip', grupo: 'Mesa', rotulo: 'Equipamentos Homebrew da mesa', palavras: 'arma armadura escudo proprio', run: abrirPainel('hb-equip-details') },
      { id: 'editor-cat', grupo: 'Mesa', rotulo: 'Modo Editor do Catálogo da mesa', palavras: 'editar preco vantagem desvantagem livro override', run: abrirPainel('editor-catalogo-details') },
      { id: 'arsenal', grupo: 'Personagem', rotulo: 'Abrir o Arsenal', palavras: 'durabilidade itens carga equipado', run: abrirPainel('durabilidade-details') },
      { id: 'sessao', grupo: 'Sessão', rotulo: sessaoAtiva ? 'Encerrar a sessão' : 'Iniciar sessão', palavras: 'modo sessao', run: cliqueEm('forj-sessao-btn') },
      { id: 'diario', grupo: 'Sessão', rotulo: 'Abrir o Diário de Campanha', palavras: 'sessoes historico', run: cliqueEm('forj-diario-btn') },
      { id: 'resumo', grupo: 'Sessão', rotulo: 'Copiar Resumo p/ Mestre', palavras: 'discord', atalho: 'Alt+R', run: cliqueEm('forj-resumo-mestre-btn') },
      { id: 'descanso', grupo: 'Sessão', rotulo: 'Descanso longo (+1 dia)', palavras: 'dormir oleo manutencao', run: cliqueEm('forj-descanso-longo-btn') },
      { id: 'cartao-perfil', grupo: 'Personagem', rotulo: 'Cartão PNG do personagem', palavras: 'imagem discord ficha', run: abrirCartaoPersonagem },
      { id: 'perfis', grupo: 'Personagem', rotulo: 'Gerenciar personagens e mesas', palavras: 'perfil trocar', atalho: 'Alt+P', run: function () { abrirPerfisDialog(); } },
      { id: 'perfil-novo', grupo: 'Personagem', rotulo: 'Novo personagem', palavras: 'perfil criar', run: function () { abrirPerfisDialog({ focarNovo: true }); } },
      { id: 'ficha', grupo: 'Dados', rotulo: 'Baixar a Ficha da Oficina (.md)', palavras: 'markdown exportar', run: cliqueEm('ficha-md-export-btn') },
      { id: 'print-ficha', grupo: 'Dados', rotulo: 'Imprimir ficha limpa / PDF', palavras: 'imprimir pdf folha', run: cliqueEm('ficha-print-btn') },
      { id: 'bk-exp', grupo: 'Dados', rotulo: 'Exportar backup', palavras: 'salvar json', run: cliqueEm('backup-export-btn') },
      { id: 'bk-imp', grupo: 'Dados', rotulo: 'Importar backup', palavras: 'carregar json', run: cliqueEm('backup-import-btn') },
      { id: 'diag', grupo: 'Dados', rotulo: 'Diagnóstico e Ponto de Recuperação', palavras: 'reparar erro', run: cliqueEm('diag-open-btn') },
      { id: 'ponte-bancada', grupo: 'Dados', rotulo: 'Ponte Bancada Multiversal (Cozinheiro)', palavras: 'cozinheiro pacote sincronizar ramos carteira', run: cliqueEm('diag-open-btn') },
      { id: 'tema', grupo: 'Tela', rotulo: 'Alternar tema claro/escuro', palavras: 'noturno', run: cliqueEm('theme-btn') },
      { id: 'novidades', grupo: 'Tela', rotulo: 'Ver Novidades', palavras: 'versao changelog', run: cliqueEm('novidades-btn') },
      { id: 'tutorial', grupo: 'Tela', rotulo: 'Abrir Guia visual (tutorial com prints)', palavras: 'tutorial guia ajuda onde fica aprender', run: cliqueEm('tutorial-btn') },
      { id: 'atalhos', grupo: 'Tela', rotulo: 'Ver atalhos de teclado', palavras: 'teclas ajuda', atalho: '?', run: abrirAtalhos }
    ];
    if (visivel('lista-section')) {
      cmds.push(
        { id: 'lista', grupo: 'Lista', rotulo: 'Ir para a Lista da sessão', palavras: 'encomendas', atalho: 'Alt+L', run: abrirPainel('lista-section') },
        { id: 'planejar', grupo: 'Lista', rotulo: 'Planejar dias de downtime', palavras: 'folga agenda', run: cliqueEm('lista-planejar-btn') },
        { id: 'orcamento', grupo: 'Lista', rotulo: 'Fazer orçamento', palavras: 'recibo cliente preco', run: cliqueEm('lista-orcamento-btn') }
      );
    }
    var idx = typeof indiceAtual === 'function' ? indiceAtual() : null;
    if (idx) {
      idx.perfis.forEach(function (p) {
        if (p.id === idx.perfilAtivoId) return;
        cmds.push({ id: 'perfil-' + p.id, grupo: 'Trocar', rotulo: 'Trocar para ' + p.nome, palavras: 'personagem perfil', run: function () { trocarPerfilComSeguranca(p.id); } });
      });
    }
    return cmds;
  }

  function renderPaleta() {
    paletaAchados = filtrarComandos(comandosDisponiveis(), paletaInput ? paletaInput.value : '');
    if (paletaSel >= paletaAchados.length) paletaSel = Math.max(0, paletaAchados.length - 1);
    if (!paletaLista) return;
    paletaLista.innerHTML = '';
    if (!paletaAchados.length) {
      var vazio = document.createElement('li');
      vazio.className = 'paleta-vazio';
      vazio.textContent = 'Nenhum comando com esse nome.';
      paletaLista.appendChild(vazio);
      return;
    }
    paletaAchados.forEach(function (c, i) {
      var li = document.createElement('li');
      li.className = 'paleta-item' + (i === paletaSel ? ' is-sel' : '');
      li.id = 'paleta-op-' + i;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', i === paletaSel ? 'true' : 'false');
      var g = document.createElement('span');
      g.className = 'paleta-grupo';
      g.textContent = c.grupo;
      var r = document.createElement('span');
      r.className = 'paleta-rotulo';
      r.textContent = c.rotulo;
      li.appendChild(g);
      li.appendChild(r);
      if (c.atalho) {
        var k = document.createElement('kbd');
        k.textContent = c.atalho;
        li.appendChild(k);
      }
      li.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
      li.addEventListener('click', function () { executarComando(c); });
      paletaLista.appendChild(li);
    });
    if (paletaInput) paletaInput.setAttribute('aria-activedescendant', 'paleta-op-' + paletaSel);
    var sel = paletaLista.children[paletaSel];
    if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
  }

  function executarComando(c) {
    fecharPaleta();
    setTimeout(function () { c.run(); }, 0);
  }

  function abrirPaleta() {
    if (!paletaDialog) return;
    if (paletaDialog.open) return;
    var aberto = document.querySelector('dialog[open]');
    if (aberto && typeof aberto.close === 'function') aberto.close();
    if (paletaInput) paletaInput.value = '';
    paletaSel = 0;
    renderPaleta();
    if (typeof paletaDialog.showModal === 'function') paletaDialog.showModal();
    else paletaDialog.setAttribute('open', '');
    if (paletaInput) paletaInput.focus();
  }
  function fecharPaleta() {
    if (!paletaDialog) return;
    if (typeof paletaDialog.close === 'function') paletaDialog.close();
    else paletaDialog.removeAttribute('open');
  }

  var paletaBtn = document.getElementById('paleta-btn');
  if (paletaBtn) paletaBtn.addEventListener('click', abrirPaleta);
  if (paletaDialog) {
    paletaDialog.addEventListener('click', function (ev) { if (ev.target === paletaDialog) fecharPaleta(); });
  }
  if (paletaInput) {
    paletaInput.addEventListener('input', function () { paletaSel = 0; renderPaleta(); });
    paletaInput.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (!paletaAchados.length) return;
        paletaSel = (paletaSel + (ev.key === 'ArrowDown' ? 1 : -1) + paletaAchados.length) % paletaAchados.length;
        renderPaleta();
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        if (paletaAchados[paletaSel]) executarComando(paletaAchados[paletaSel]);
      }
    });
  }

  // ---- Janela de atalhos ----
  var atalhosDialog = document.getElementById('atalhos-dialog');
  function abrirAtalhos() {
    if (!atalhosDialog) return;
    if (typeof atalhosDialog.showModal === 'function') atalhosDialog.showModal();
    else atalhosDialog.setAttribute('open', '');
  }
  var atalhosClose = document.getElementById('atalhos-close');
  if (atalhosClose) atalhosClose.addEventListener('click', function () { atalhosDialog.close(); });

  document.addEventListener('keydown', function (ev) {
    var k = String(ev.key || '').toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && k === 'k') {
      ev.preventDefault();
      if (paletaDialog && paletaDialog.open) fecharPaleta();
      else abrirPaleta();
      return;
    }
    if (ev.key !== '?' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (ev.target && ev.target.isContentEditable)) return;
    if (document.querySelector('dialog[open]')) return;
    ev.preventDefault();
    abrirAtalhos();
  });
