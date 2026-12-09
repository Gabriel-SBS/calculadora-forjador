  // Ficha do personagem (v9.1). Carteira, Arsenal, Manutenção, Caderno e as
  // referências do nível saíram do fim das abas e moram neste diálogo, aberto
  // pelo botão "Ficha" na barra do personagem ou por Alt+F.
  var fichaDlg = document.getElementById('ficha-dialog');
  var fichaBtn = document.getElementById('ficha-btn');
  var fichaBtnOuro = document.getElementById('ficha-btn-ouro');
  var fichaClose = document.getElementById('ficha-close');
  var fichaSub = document.getElementById('ficha-sub');
  var fichaCarteiraBadge = document.getElementById('carteira-badge');
  var fichaPrintBtn = document.getElementById('ficha-print-btn');
  var estatDetails = document.getElementById('estat-oficina-details');
  var estatBadge = document.getElementById('estat-oficina-badge');
  var estatBody = document.getElementById('estat-oficina-body');
  var printSheetEl = document.getElementById('print-sheet');

  function renderEstatisticasOficina() {
    if (!estatBody || typeof calcEstatisticasOficina !== 'function' || typeof coletarSnapshotAtual !== 'function') return;
    var snap = coletarSnapshotAtual();
    var st = calcEstatisticasOficina(snap);
    if (estatBadge) {
      estatBadge.textContent = st.sessoes + (st.sessoes === 1 ? ' sessão' : ' sessões');
    }
    var cards = [
      { label: 'Sessões no Diário', val: String(st.sessoes) },
      { label: 'Saldo atual', val: fmtMoeda(st.saldoPo) },
      { label: 'Entradas / Saídas', val: '+' + fmtMoeda(st.totalEntradasPo) + ' / −' + fmtMoeda(st.totalSaidasPo) },
      { label: 'Itens no Arsenal', val: st.itensArsenal + ' (' + fmtKg(st.pesoArsenalKg) + ')' },
      { label: 'Matéria-prima', val: fmtKg(st.estoqueMatKg) },
      { label: 'Ramos de Herbalismo', val: st.totalRamos + ' un.' },
      { label: 'Receitas descobertas', val: String(st.receitasDescobertas) },
      { label: 'Lista da sessão', val: st.concluidosLista + '/' + st.itensLista + ' concluídos' },
      { label: 'Material mais estocado', val: st.topMaterial }
    ];
    estatBody.innerHTML = '';
    var grid = document.createElement('div');
    grid.className = 'estat-grid';
    cards.forEach(function (c) {
      var card = document.createElement('div');
      card.className = 'estat-card';
      var lbl = document.createElement('span');
      lbl.className = 'estat-label';
      lbl.textContent = c.label;
      var val = document.createElement('span');
      val.className = 'estat-val';
      val.textContent = c.val;
      card.appendChild(lbl);
      card.appendChild(val);
      grid.appendChild(card);
    });
    estatBody.appendChild(grid);
  }

  function montarFolhaImpressao() {
    var el = printSheetEl || document.getElementById('print-sheet');
    if (!el || typeof coletarSnapshotAtual !== 'function') return '';
    var snap = coletarSnapshotAtual();
    var st = typeof calcEstatisticasOficina === 'function' ? calcEstatisticasOficina(snap) : null;
    var nome = (typeof nomeDoPersonagemAtual === 'function' && nomeDoPersonagemAtual()) || (snap.state && snap.state.nomePersonagem) || 'Forjador';
    var nv = (snap.state && snap.state.nivelForjador) || 1;
    var arq = (snap.state && snap.state.arquetipoForjador) || 'geral';
    var arqLabel = (typeof ARQ_LABEL !== 'undefined' && ARQ_LABEL[arq]) ? ARQ_LABEL[arq] : arq;
    var esc = function (t) {
      return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    };
    var html = [];
    html.push('<h1>' + esc(nome) + ' — Ficha da Oficina</h1>');
    html.push('<p class="ps-meta">Forjador Nv. ' + esc(nv) + ' · ' + esc(arqLabel) + ' · Saldo: ' + esc(fmtMoeda(carteiraParaPc(snap.carteira) / 100)) + '</p>');

    if (st) {
      html.push('<h2>Resumo da Campanha</h2>');
      html.push('<p>Sessões: ' + st.sessoes + ' · Arsenal: ' + st.itensArsenal + ' itens (' + esc(fmtKg(st.pesoArsenalKg)) + ') · Estoque: ' + esc(fmtKg(st.estoqueMatKg)) + ' · Ramos: ' + st.totalRamos + ' un. · Receitas descobertas: ' + st.receitasDescobertas + '</p>');
    }

    var ars = Array.isArray(snap.itensDurabilidade) ? snap.itensDurabilidade : [];
    if (ars.length) {
      html.push('<h2>Arsenal (' + ars.length + ')</h2><ul>');
      ars.forEach(function (it) {
        html.push('<li><strong>' + esc(it.nome) + '</strong> — ' + esc(it.atualDado || 'd8') + (it.pesoKg ? (' · ' + esc(fmtKg(it.pesoKg))) : '') + (it.estado ? (' · ' + esc(it.estado)) : '') + (it.origem ? (' (' + esc(it.origem) + ')') : '') + '</li>');
      });
      html.push('</ul>');
    }

    var mats = Array.isArray(snap.estoqueMateriais) ? snap.estoqueMateriais : [];
    if (mats.length) {
      html.push('<h2>Estoque de Matéria-Prima</h2><ul>');
      mats.forEach(function (m) {
        html.push('<li>' + esc(m.nome) + ': ' + esc(fmtKg(m.kg)) + (m.notas ? (' (' + esc(m.notas) + ')') : '') + '</li>');
      });
      html.push('</ul>');
    }

    var pendentes = (Array.isArray(snap.lista) ? snap.lista : []).filter(function (it) { return !it.feito; });
    if (pendentes.length) {
      html.push('<h2>Lista pendente (' + pendentes.length + ')</h2><ul>');
      pendentes.forEach(function (it) {
        html.push('<li>' + esc(it.nome) + (it.qtd > 1 ? (' ×' + it.qtd) : '') + ' — ' + esc(fmtMoeda(it.valor || 0)) + (it.horas ? (' · ' + it.horas + 'h') : '') + '</li>');
      });
      html.push('</ul>');
    }

    var diarioArr = Array.isArray(snap.diario) ? snap.diario.slice(0, 3) : [];
    if (diarioArr.length) {
      html.push('<h2>Últimas sessões do Diário</h2><ul>');
      diarioArr.forEach(function (d) {
        html.push('<li><strong>Sessão ' + esc(d.numero || '') + (d.titulo ? (' — ' + esc(d.titulo)) : '') + '</strong>' + (d.notas ? (': ' + esc(d.notas)) : '') + '</li>');
      });
      html.push('</ul>');
    }

    var out = html.join('');
    el.innerHTML = out;
    return out;
  }

  function abrirFicha() {
    if (!fichaDlg) return;
    if (fichaSub && typeof nomeDoPersonagemAtual === 'function') {
      var nome = nomeDoPersonagemAtual();
      fichaSub.textContent = (nome ? nome + ': ' : '') + 'Carteira, Arsenal, anotações e o que o nível libera.';
    }
    renderEstatisticasOficina();
    if (!fichaDlg.open && fichaDlg.showModal) fichaDlg.showModal();
  }

  if (estatDetails) {
    estatDetails.addEventListener('toggle', function () {
      if (estatDetails.open) renderEstatisticasOficina();
    });
  }

  if (fichaPrintBtn) {
    fichaPrintBtn.addEventListener('click', function () {
      montarFolhaImpressao();
      if (typeof window !== 'undefined' && typeof window.print === 'function') window.print();
    });
  }

  function fecharFicha() {
    if (fichaDlg && fichaDlg.open && fichaDlg.close) fichaDlg.close();
  }

  // Abre uma seção onde quer que ela esteja: troca de oficina, abre o diálogo
  // que a contém (Ficha ou aba Mesas) e expande o <details>.
  function abrirSecao(id, oficina) {
    if (oficina && typeof setOficina === 'function') setOficina(oficina);
    var el = document.getElementById(id);
    if (!el) return null;
    var dlg = el.closest('dialog');
    if (dlg && dlg.id === 'perfis-dialog') {
      if (!dlg.open && typeof abrirPerfisDialog === 'function') abrirPerfisDialog({ aba: 'mesas' });
      else if (typeof mostrarAbaPerfis === 'function') mostrarAbaPerfis('mesas');
    } else if (dlg && dlg.id === 'ficha-dialog') {
      abrirFicha();
    } else if (dlg && !dlg.open && dlg.showModal) {
      dlg.showModal();
    }
    if (el.tagName === 'DETAILS') el.open = true;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    return el;
  }

  function sincronizarOuroDaFicha() {
    if (fichaBtnOuro && fichaCarteiraBadge) fichaBtnOuro.textContent = fichaCarteiraBadge.textContent;
  }

  if (fichaBtn) fichaBtn.addEventListener('click', abrirFicha);
  if (fichaClose) fichaClose.addEventListener('click', fecharFicha);
  if (fichaCarteiraBadge && typeof MutationObserver !== 'undefined') {
    new MutationObserver(sincronizarOuroDaFicha).observe(fichaCarteiraBadge, { childList: true, characterData: true, subtree: true });
  }
  sincronizarOuroDaFicha();
