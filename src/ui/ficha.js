  // Ficha do personagem (v9.1). Carteira, Arsenal, Manutenção, Caderno e as
  // referências do nível saíram do fim das abas e moram neste diálogo, aberto
  // pelo botão "Ficha" na barra do personagem ou por Alt+F.
  var fichaDlg = document.getElementById('ficha-dialog');
  var fichaBtn = document.getElementById('ficha-btn');
  var fichaBtnOuro = document.getElementById('ficha-btn-ouro');
  var fichaClose = document.getElementById('ficha-close');
  var fichaSub = document.getElementById('ficha-sub');
  var fichaCarteiraBadge = document.getElementById('carteira-badge');

  function abrirFicha() {
    if (!fichaDlg) return;
    if (fichaSub && typeof nomeDoPersonagemAtual === 'function') {
      var nome = nomeDoPersonagemAtual();
      fichaSub.textContent = (nome ? nome + ': ' : '') + 'Carteira, Arsenal, anotações e o que o nível libera.';
    }
    if (!fichaDlg.open && fichaDlg.showModal) fichaDlg.showModal();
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
