  // Perfis e Mesas (v9.0). Roda antes de ui/forja.js: se uma troca caiu no meio,
  // termina ela, e garante o índice antes de a tela ler o estado salvo.
  (function bootPerfis() {
    if (typeof localStorage === 'undefined') return;
    try {
      recuperarTrocaInterrompida(localStorage);
      criarIndiceInicial(localStorage);
    } catch (e) {}
  })();

  // Grava agora o que estava esperando debounce. Sem isso, um timer que dispara
  // depois da troca escreveria dados do personagem antigo nas chaves do novo.
  function descarregarSalvamentosPendentes() {
    if (typeof perfilNomeTimer !== 'undefined' && perfilNomeTimer) {
      clearTimeout(perfilNomeTimer);
      perfilNomeTimer = null;
      saveState();
    }
    if (typeof notasSaveTimer !== 'undefined' && notasSaveTimer) {
      clearTimeout(notasSaveTimer);
      notasSaveTimer = null;
      saveNotasOficina();
    }
  }

  // A tela guarda uns 15 estados em memória; em vez de reidratar um por um,
  // a troca grava tudo, congela a aba e recarrega a página do zero.
  function trocarPerfilComSeguranca(destinoPerfilId) {
    if (window._storageFrozen) {
      showToast('Esta aba está desatualizada. Recarregue antes de trocar de personagem.');
      return { ok: false, erro: 'aba congelada' };
    }
    descarregarSalvamentosPendentes();
    window._storageFrozen = true;
    var res = executarTrocaPerfil(localStorage, destinoPerfilId);
    if (!res.ok) {
      window._storageFrozen = false;
      showToast(res.erro || 'Não foi possível trocar de personagem.');
      return res;
    }
    if (!res.jaAtivo) window.location.reload();
    else window._storageFrozen = false;
    return res;
  }

  // ---------- Seletor no topo e gerenciador de Personagens e Mesas ----------
  var ARQ_LABEL = { geral: 'Sem arquétipo', batalha: 'Forjado na Batalha', arcano: 'Forja Arcana', alquimista: 'Alquimista' };
  var TITULO_BASE = document.title;
  var perfilSel = document.getElementById('perfil-sel');
  var perfilSelDot = document.getElementById('perfil-sel-dot');
  var perfisDlg = document.getElementById('perfis-dialog');
  var perfisLista = document.getElementById('perfis-lista');
  var mesasLista = document.getElementById('mesas-lista');
  var perfisNovoForm = document.getElementById('perfis-novo-form');
  var perfisNovoNome = document.getElementById('perfis-novo-nome');
  var perfisNovoMesa = document.getElementById('perfis-novo-mesa');
  var perfisLimite = document.getElementById('perfis-limite');
  var mesasNovoForm = document.getElementById('mesas-novo-form');
  var mesasNovoNome = document.getElementById('mesas-novo-nome');
  var mesasNovoCopiar = document.getElementById('mesas-novo-copiar');
  var mesasLimite = document.getElementById('mesas-limite');
  var lixeiraBox = document.getElementById('perfis-lixeira');
  var lixeiraMeta = document.getElementById('perfis-lixeira-meta');
  var lixeiraBtn = document.getElementById('perfis-lixeira-btn');
  var abaPerfisBtn = document.getElementById('perfis-aba-perfis');
  var abaMesasBtn = document.getElementById('perfis-aba-mesas');
  var painelPerfis = document.getElementById('perfis-painel-perfis');
  var painelMesas = document.getElementById('perfis-painel-mesas');

  function indiceAtual() {
    if (typeof localStorage === 'undefined') return null;
    return lerIndicePerfis(localStorage);
  }

  // Toda ação que grava passa por aqui: aba congelada não mexe em nada
  function abaPodeGravar() {
    if (window._storageFrozen) {
      showToast('Esta aba está desatualizada. Recarregue antes de mexer nos personagens.');
      return false;
    }
    return true;
  }

  function nomeMesa(indice, mesaId) {
    var m = indice.mesas.filter(function (x) { return x.id === mesaId; })[0];
    return m ? m.nome : 'Mesa';
  }

  function fmtPo(v) {
    return (Math.round(v * 100) / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' PO';
  }

  function elPerfil(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function botaoPerfil(txt, cls, fn, titulo) {
    var b = elPerfil('button', cls || 'btn-ghost', txt);
    b.type = 'button';
    if (titulo) b.title = titulo;
    b.addEventListener('click', fn);
    return b;
  }

  function renderSeletorPerfis() {
    var indice = indiceAtual();
    if (!perfilSel || !indice) return;
    perfilSel.innerHTML = '';
    var variasMesas = indice.mesas.length > 1;
    indice.mesas.forEach(function (mesa) {
      var perfisMesa = indice.perfis.filter(function (p) { return p.mesaId === mesa.id; });
      if (!perfisMesa.length) return;
      var alvo = perfilSel;
      if (variasMesas) {
        alvo = elPerfil('optgroup');
        alvo.label = mesa.nome;
        perfilSel.appendChild(alvo);
      }
      perfisMesa.forEach(function (p) {
        var o = elPerfil('option', null, p.nome + ' · Nv ' + (p.nivel || 1));
        o.value = p.id;
        alvo.appendChild(o);
      });
    });
    var acoes = elPerfil('optgroup');
    acoes.label = 'Ações';
    var oNovo = elPerfil('option', null, '+ Novo personagem');
    oNovo.value = '__novo';
    var oGer = elPerfil('option', null, 'Gerenciar personagens e mesas...');
    oGer.value = '__gerenciar';
    acoes.appendChild(oNovo);
    acoes.appendChild(oGer);
    perfilSel.appendChild(acoes);
    perfilSel.value = indice.perfilAtivoId;

    var ativo = indice.perfis.filter(function (p) { return p.id === indice.perfilAtivoId; })[0];
    var hex = corPerfilHex(ativo ? ativo.cor : 'ouro');
    if (perfilSelDot) perfilSelDot.style.setProperty('--perfil-cor', hex);
    document.documentElement.style.setProperty('--perfil-cor', hex);
    document.title = ativo ? ativo.nome + ' · ' + TITULO_BASE : TITULO_BASE;
  }

  function atualizarMetaAtivo() {
    if (window._storageFrozen || typeof localStorage === 'undefined') return;
    sincronizarMetaPerfilAtivo(localStorage);
    renderSeletorPerfis();
  }

  function renderListaPerfis() {
    var indice = indiceAtual();
    if (!perfisLista || !indice) return;
    perfisLista.innerHTML = '';

    perfisNovoMesa.innerHTML = '';
    indice.mesas.forEach(function (m) {
      var o = elPerfil('option', null, m.nome);
      o.value = m.id;
      perfisNovoMesa.appendChild(o);
    });
    perfisNovoMesa.value = indice.mesaAtivaId;
    perfisNovoMesa.hidden = indice.mesas.length < 2;

    var cheio = indice.perfis.length >= MAX_PERFIS;
    Array.prototype.forEach.call(perfisNovoForm.elements, function (x) { x.disabled = cheio; });
    perfisLimite.hidden = !cheio;
    perfisLimite.textContent = cheio ? 'Limite de ' + MAX_PERFIS + ' personagens atingido. Exclua um antigo para criar ou duplicar.' : '';

    var ordem = [];
    indice.mesas.forEach(function (m) {
      indice.perfis.forEach(function (p) { if (p.mesaId === m.id) ordem.push(p); });
    });

    ordem.forEach(function (p) {
      var ativo = p.id === indice.perfilAtivoId;
      var r = resumoRapidoPerfil(localStorage, p, ativo);
      var card = elPerfil('div', 'perfis-card' + (ativo ? ' is-ativo' : ''));
      card.style.setProperty('--perfil-cor', corPerfilHex(p.cor));
      card.setAttribute('data-perfil-id', p.id);

      var head = elPerfil('div', 'perfis-card-head');
      head.appendChild(elPerfil('span', 'perfis-card-nome', p.nome));
      if (ativo) head.appendChild(elPerfil('span', 'perfis-ativo-tag', 'Em uso'));
      var meta = ['Nv ' + r.nivel, ARQ_LABEL[r.arquetipo] || r.arquetipo, fmtPo(r.saldoPo),
        r.pendentes + (r.pendentes === 1 ? ' pendente' : ' pendentes')];
      if (indice.mesas.length > 1) meta.push(nomeMesa(indice, p.mesaId));
      head.appendChild(elPerfil('span', 'perfis-card-meta', meta.join(' · ')));
      card.appendChild(head);

      var acoes = elPerfil('div', 'perfis-card-acoes');
      if (!ativo) {
        acoes.appendChild(botaoPerfil('Usar', 'btn-ghost btn-strong', function () {
          fecharPerfisDialog();
          trocarPerfilComSeguranca(p.id);
        }));
      }
      acoes.appendChild(botaoPerfil('Renomear', 'btn-ghost', function () { abrirRenomear(card, p); }));

      var cores = elPerfil('span', 'perfis-cores');
      cores.setAttribute('role', 'group');
      cores.setAttribute('aria-label', 'Cor de ' + p.nome);
      PERFIL_CORES.forEach(function (c) {
        var b = botaoPerfil('', 'perfis-cor', function () {
          if (!abaPodeGravar()) return;
          atualizarPerfilNoStorage(localStorage, p.id, { cor: c.id });
          renderPerfisUi();
        }, c.label);
        b.style.setProperty('--cor', c.hex);
        b.setAttribute('aria-label', c.label);
        b.setAttribute('aria-pressed', p.cor === c.id ? 'true' : 'false');
        cores.appendChild(b);
      });
      acoes.appendChild(cores);

      if (indice.mesas.length > 1) {
        var selMesa = elPerfil('select');
        selMesa.setAttribute('aria-label', 'Mesa de ' + p.nome);
        indice.mesas.forEach(function (m) {
          var o = elPerfil('option', null, m.nome);
          o.value = m.id;
          selMesa.appendChild(o);
        });
        selMesa.value = p.mesaId;
        selMesa.addEventListener('change', function () { moverDeMesa(p, selMesa.value); });
        acoes.appendChild(selMesa);
      }

      var dup = botaoPerfil('Duplicar', 'btn-ghost', function () { duplicarPerfil(p); }, 'Cria uma cópia com os mesmos dados (útil para testar uma build)');
      dup.disabled = cheio;
      acoes.appendChild(dup);

      var exc = botaoPerfil('Excluir', 'btn-ghost', function () { abrirConfirmaExclusao(card, p); });
      if (ativo) {
        exc.disabled = true;
        exc.title = 'Troque para outro personagem antes de excluir este';
      } else if (indice.perfis.length <= 1) {
        exc.disabled = true;
      }
      acoes.appendChild(exc);
      card.appendChild(acoes);
      perfisLista.appendChild(card);
    });

    var lix = lerLixeiraPerfil(localStorage);
    lixeiraBox.hidden = !lix;
    if (lix) {
      var quando = new Date(lix.excluidoEm);
      lixeiraMeta.textContent = lix.perfil.nome + ' · excluído em ' +
        (isNaN(quando) ? '?' : quando.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }));
      lixeiraBtn.disabled = cheio;
    }
  }

  function abrirRenomear(card, p) {
    if (card.querySelector('.perfis-confirma')) return;
    var box = elPerfil('form', 'perfis-confirma');
    var inp = elPerfil('input');
    inp.type = 'text';
    inp.maxLength = 60;
    inp.value = p.nome;
    inp.setAttribute('aria-label', 'Novo nome de ' + p.nome);
    box.appendChild(inp);
    var salvar = elPerfil('button', 'btn-ghost btn-strong', 'Salvar');
    salvar.type = 'submit';
    box.appendChild(salvar);
    box.appendChild(botaoPerfil('Cancelar', 'btn-reset', function () { box.remove(); }));
    box.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!abaPodeGravar()) return;
      var nome = inp.value.trim().slice(0, 60);
      if (!nome) { inp.focus(); return; }
      var indice = indiceAtual();
      if (indice && p.id === indice.perfilAtivoId) {
        // O estado em memória salvaria o nome antigo por cima
        state.nomePersonagem = nome;
        saveState();
        var campo = document.getElementById('perfil-nome');
        if (campo) campo.value = nome;
      }
      var res = atualizarPerfilNoStorage(localStorage, p.id, { nome: nome });
      if (!res.ok) { showToast(res.erro); return; }
      renderPerfisUi();
    });
    card.appendChild(box);
    inp.focus();
    inp.select();
  }

  function abrirConfirmaExclusao(card, p) {
    if (card.querySelector('.perfis-confirma')) return;
    var box = elPerfil('div', 'perfis-confirma');
    var inp = elPerfil('input');
    inp.type = 'text';
    inp.placeholder = 'Digite ' + p.nome + ' para confirmar';
    inp.setAttribute('aria-label', 'Digite o nome ' + p.nome + ' para confirmar a exclusão');
    box.appendChild(inp);
    var ok = botaoPerfil('Excluir de vez', 'btn-ghost btn-perigo', function () {
      if (!abaPodeGravar()) return;
      var res = excluirPerfilNoStorage(localStorage, p.id);
      if (!res.ok) { showToast(res.erro); return; }
      renderPerfisUi();
      showToast(p.nome + ' foi excluído.', 'Desfazer', function () {
        if (!abaPodeGravar()) return;
        var rest = restaurarPerfilExcluido(localStorage);
        showToast(rest.ok ? rest.perfil.nome + ' voltou.' : rest.erro);
        renderPerfisUi();
      }, 10000);
    });
    ok.disabled = true;
    inp.addEventListener('input', function () { ok.disabled = inp.value.trim() !== p.nome; });
    box.appendChild(ok);
    box.appendChild(botaoPerfil('Cancelar', 'btn-reset', function () { box.remove(); }));
    card.appendChild(box);
    inp.focus();
  }

  function duplicarPerfil(p) {
    if (!abaPodeGravar()) return;
    descarregarSalvamentosPendentes();
    var res = criarNovoPerfilNoStorage(localStorage, { nome: p.nome + ' (cópia)', duplicarDeId: p.id, mesaId: p.mesaId, cor: p.cor });
    showToast(res.ok ? 'Cópia criada: ' + res.perfil.nome + '.' : res.erro);
    renderPerfisUi();
  }

  function moverDeMesa(p, mesaId) {
    if (!abaPodeGravar()) return;
    var indice = indiceAtual();
    var eraAtivo = indice && p.id === indice.perfilAtivoId;
    if (eraAtivo) {
      // As Regras da Casa e o Homebrew em memória são da mesa antiga
      descarregarSalvamentosPendentes();
      window._storageFrozen = true;
    }
    var res = moverPerfilDeMesa(localStorage, p.id, mesaId);
    if (!res.ok) {
      window._storageFrozen = false;
      showToast(res.erro);
      renderPerfisUi();
      return;
    }
    if (res.precisaRecarregar) { window.location.reload(); return; }
    if (eraAtivo) window._storageFrozen = false;
    renderPerfisUi();
  }

  function renderListaMesas() {
    var indice = indiceAtual();
    if (!mesasLista || !indice) return;
    mesasLista.innerHTML = '';
    var cheio = indice.mesas.length >= MAX_MESAS;
    Array.prototype.forEach.call(mesasNovoForm.elements, function (x) { x.disabled = cheio; });
    mesasLimite.hidden = !cheio;
    mesasLimite.textContent = cheio ? 'Limite de ' + MAX_MESAS + ' mesas atingido.' : '';

    indice.mesas.forEach(function (m) {
      var qtd = indice.perfis.filter(function (p) { return p.mesaId === m.id; }).length;
      var ativa = m.id === indice.mesaAtivaId;
      var card = elPerfil('div', 'perfis-card' + (ativa ? ' is-ativo' : ''));
      var head = elPerfil('div', 'perfis-card-head');
      head.appendChild(elPerfil('span', 'perfis-card-nome', m.nome));
      if (ativa) head.appendChild(elPerfil('span', 'perfis-ativo-tag', 'Em uso'));
      head.appendChild(elPerfil('span', 'perfis-card-meta', qtd + (qtd === 1 ? ' personagem' : ' personagens')));
      card.appendChild(head);

      var acoes = elPerfil('div', 'perfis-card-acoes');
      acoes.appendChild(botaoPerfil('Renomear', 'btn-ghost', function () {
        if (card.querySelector('.perfis-confirma')) return;
        var box = elPerfil('form', 'perfis-confirma');
        var inp = elPerfil('input');
        inp.type = 'text';
        inp.maxLength = 60;
        inp.value = m.nome;
        inp.setAttribute('aria-label', 'Novo nome da mesa ' + m.nome);
        box.appendChild(inp);
        var salvar = elPerfil('button', 'btn-ghost btn-strong', 'Salvar');
        salvar.type = 'submit';
        box.appendChild(salvar);
        box.appendChild(botaoPerfil('Cancelar', 'btn-reset', function () { box.remove(); }));
        box.addEventListener('submit', function (ev) {
          ev.preventDefault();
          if (!abaPodeGravar()) return;
          var res = renomearMesaNoStorage(localStorage, m.id, inp.value);
          if (!res.ok) { showToast(res.erro); return; }
          renderPerfisUi();
        });
        card.appendChild(box);
        inp.focus();
        inp.select();
      }));
      var exc = botaoPerfil('Excluir', 'btn-ghost', function () {
        if (!abaPodeGravar()) return;
        var res = excluirMesaNoStorage(localStorage, m.id);
        showToast(res.ok ? 'Mesa ' + m.nome + ' excluída.' : res.erro);
        renderPerfisUi();
      });
      if (qtd > 0 || indice.mesas.length <= 1) {
        exc.disabled = true;
        exc.title = qtd > 0 ? 'Mova ou exclua os personagens desta mesa antes' : 'É a única mesa';
      }
      acoes.appendChild(exc);
      card.appendChild(acoes);
      mesasLista.appendChild(card);
    });
  }

  function renderPerfisUi() {
    renderSeletorPerfis();
    if (perfisDlg && perfisDlg.open) {
      renderListaPerfis();
      renderListaMesas();
    }
  }

  function mostrarAbaPerfis(qual) {
    var mesas = qual === 'mesas';
    abaPerfisBtn.classList.toggle('active', !mesas);
    abaMesasBtn.classList.toggle('active', mesas);
    abaPerfisBtn.setAttribute('aria-selected', mesas ? 'false' : 'true');
    abaMesasBtn.setAttribute('aria-selected', mesas ? 'true' : 'false');
    painelPerfis.hidden = mesas;
    painelMesas.hidden = !mesas;
  }

  function abrirPerfisDialog(opts) {
    if (!perfisDlg) return;
    var o = opts || {};
    atualizarMetaAtivo();
    mostrarAbaPerfis(o.aba || 'perfis');
    if (!perfisDlg.open && perfisDlg.showModal) perfisDlg.showModal();
    renderListaPerfis();
    renderListaMesas();
    if (o.focarNovo && perfisNovoNome && !perfisNovoNome.disabled) perfisNovoNome.focus();
  }

  function fecharPerfisDialog() {
    if (perfisDlg && perfisDlg.open && perfisDlg.close) perfisDlg.close();
  }

  if (perfilSel) {
    renderSeletorPerfis();
    // Nível e nome podem ter mudado desde o último render: atualiza antes de abrir a lista
    perfilSel.addEventListener('focus', atualizarMetaAtivo);
    perfilSel.addEventListener('mousedown', atualizarMetaAtivo);
    perfilSel.addEventListener('change', function () {
      var v = perfilSel.value;
      var indice = indiceAtual();
      if (v === '__novo' || v === '__gerenciar') {
        if (indice) perfilSel.value = indice.perfilAtivoId;
        abrirPerfisDialog({ aba: 'perfis', focarNovo: v === '__novo' });
        return;
      }
      var res = trocarPerfilComSeguranca(v);
      if (!res.ok && indice) perfilSel.value = indice.perfilAtivoId;
    });
  }

  var perfilNomeCampo = document.getElementById('perfil-nome');
  if (perfilNomeCampo) {
    var perfilNomeMetaTimer = null;
    perfilNomeCampo.addEventListener('input', function () {
      clearTimeout(perfilNomeMetaTimer);
      // Depois do debounce de 200 ms do saveState
      perfilNomeMetaTimer = setTimeout(atualizarMetaAtivo, 260);
    });
  }
  ['perfil-nivel', 'perfil-arquetipo'].forEach(function (id) {
    var c = document.getElementById(id);
    if (c) c.addEventListener('change', function () { setTimeout(atualizarMetaAtivo, 0); });
  });

  if (perfisDlg) {
    document.getElementById('perfis-close').addEventListener('click', fecharPerfisDialog);
    perfisDlg.addEventListener('click', function (ev) { if (ev.target === perfisDlg) fecharPerfisDialog(); });
    abaPerfisBtn.addEventListener('click', function () { mostrarAbaPerfis('perfis'); });
    abaMesasBtn.addEventListener('click', function () { mostrarAbaPerfis('mesas'); });

    perfisNovoForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!abaPodeGravar()) return;
      var res = criarNovoPerfilNoStorage(localStorage, { nome: perfisNovoNome.value, mesaId: perfisNovoMesa.value });
      if (!res.ok) { showToast(res.erro); return; }
      perfisNovoNome.value = '';
      renderPerfisUi();
      showToast(res.perfil.nome + ' criado.', 'Usar agora', function () {
        fecharPerfisDialog();
        trocarPerfilComSeguranca(res.perfil.id);
      });
    });

    mesasNovoForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!abaPodeGravar()) return;
      var res = criarNovaMesaNoStorage(localStorage, { nome: mesasNovoNome.value, copiarAtual: mesasNovoCopiar.checked });
      if (!res.ok) { showToast(res.erro); return; }
      mesasNovoNome.value = '';
      mesasNovoCopiar.checked = false;
      renderPerfisUi();
      showToast('Mesa ' + res.mesa.nome + ' criada. Mova ou crie personagens nela na aba Personagens.');
    });

    lixeiraBtn.addEventListener('click', function () {
      if (!abaPodeGravar()) return;
      var res = restaurarPerfilExcluido(localStorage);
      showToast(res.ok ? res.perfil.nome + ' voltou.' : res.erro);
      renderPerfisUi();
    });
  }

  // Alt+P: abre a troca de personagem de qualquer lugar da página
  document.addEventListener('keydown', function (ev) {
    if (!ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (String(ev.key || '').toLowerCase() !== 'p') return;
    if (document.querySelector('dialog[open]') || !perfilSel) return;
    ev.preventDefault();
    atualizarMetaAtivo();
    perfilSel.focus();
    try { if (perfilSel.showPicker) perfilSel.showPicker(); } catch (e) {}
  });
