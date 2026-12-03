  var OFICINA_KEY = 'forjador-oficina';
  var OFICINA_META = {
    forja: {
      title: 'Forja de Equipamento',
      sub: 'Armas, armaduras, escudos, focos e instrumentos do Guia, com cálculo de custo, materiais e tempo de forja.',
      forjaLabel: 'Modo forja'
    },
    arcano: {
      title: 'Arcano & Alquimia',
      sub: 'Criação e encantamento de Itens Mágicos (p. 169) e Transmutação de Materiais do Alquimista (p. 130–131).',
      forjaLabel: 'Modo arcano'
    },
    bombas: {
      title: 'Bombas e Munições',
      sub: 'As 16 bombas e bombinhas (p. 216–220), munições com modificações (p. 160) e as 11 pólvoras do Guia.',
      forjaLabel: 'Modo pólvora'
    },
    herbalismo: {
      title: 'Herbalismo e Poções',
      sub: 'As 23 receitas herbáceas e os 8 ramos do Guia (p. 148–150), com cálculo de custo, tempo e venda.',
      forjaLabel: 'Modo jardim'
    }
  };

  var heroTitleEl = document.getElementById('hero-title');
  var heroSubEl = document.getElementById('hero-sub');
  var durezaViewWrap = document.getElementById('dureza-view-wrap');
  var forjaLabelEl = document.getElementById('forja-label');
  var oficinaSegEl = document.getElementById('oficina-segmented');
  var oficinaBtns = Array.prototype.slice.call(oficinaSegEl.querySelectorAll('.seg-btn'));
  var oficinaPanels = Array.prototype.slice.call(document.querySelectorAll('[data-oficina-panel]'));

  function setOficina(ofi, silent) {
    if (ofi !== 'forja' && ofi !== 'arcano' && ofi !== 'bombas' && ofi !== 'herbalismo') ofi = 'forja';
    state.oficina = ofi;
    document.documentElement.setAttribute('data-oficina', ofi);
    try { localStorage.setItem(OFICINA_KEY, ofi); } catch (e) {}

    var meta = OFICINA_META[ofi];
    heroTitleEl.textContent = meta.title;
    heroSubEl.textContent = meta.sub;
    forjaLabelEl.textContent = meta.forjaLabel;
    durezaViewWrap.hidden = ofi !== 'forja';

    oficinaBtns.forEach(function (b) {
      var on = b.getAttribute('data-oficina') === ofi;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    oficinaPanels.forEach(function (p) {
      var alvos = (p.getAttribute('data-oficina-panel') || '').split(/\s+/).filter(Boolean);
      p.hidden = alvos.indexOf(ofi) === -1;
    });

    // Notifica o canvas de partículas e a barra de tema
    window.dispatchEvent(new CustomEvent('oficina-change', { detail: { oficina: ofi } }));
    if (!silent) {
      saveState();
      update();
    }
  }

  oficinaBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      setOficina(b.getAttribute('data-oficina'));
    });
  });

  // Atalhos de teclado rápidos na mesa (ignorados quando foco está em campo ou modal aberto)
  document.addEventListener('keydown', function (ev) {
    if (ev.ctrlKey || ev.metaKey) return;
    if (document.querySelector('dialog[open]')) return;
    var tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (ev.target && ev.target.isContentEditable)) return;

    if (!ev.altKey && !ev.shiftKey) {
      var mapa = { '1': 'forja', '2': 'arcano', '3': 'bombas', '4': 'herbalismo' };
      if (mapa[ev.key]) {
        ev.preventDefault();
        setOficina(mapa[ev.key]);
        return;
      }
    }
    if (ev.altKey) {
      var k = String(ev.key || '').toLowerCase();
      if (k === 'c') {
        var cDet = document.getElementById('carteira-details');
        if (cDet) {
          ev.preventDefault();
          cDet.open = true;
          cDet.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }
      } else if (k === 'l') {
        var lSec = document.getElementById('lista-section');
        if (lSec && !lSec.hidden) {
          ev.preventDefault();
          lSec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }
      } else if (k === 'e') {
        var eBtn = document.getElementById('enciclo-open-btn');
        if (eBtn) {
          ev.preventDefault();
          eBtn.click();
        }
      } else if (k === 'r') {
        var rBtn = document.getElementById('forj-resumo-mestre-btn');
        if (rBtn) {
          ev.preventDefault();
          rBtn.click();
        }
      }
    }
  });

  // Selos dos ramos de herbalismo
  function makeRamoPill(id, qtd, extraLabel) {
    var r = RAMOS_MAP[id];
    var sp = document.createElement('span');
    sp.className = 'ramo-pill';
    if (r) {
      var dot = document.createElement('span');
      dot.className = 'ramo-dot ramo-' + r.id;
      sp.appendChild(dot);
      sp.appendChild(document.createTextNode(qtd + '× ' + r.nome + ' (' + fmtMoeda(r.preco * qtd) + ')' + (extraLabel ? ' ' + extraLabel : '')));
    } else {
      sp.textContent = extraLabel || (qtd + '× ramo');
    }
    return sp;
  }

  // Busca nos catálogos do Guia (bombas, pólvoras, receitas e materiais).
  // A lista só abre com texto digitado; Esc ou sair do campo volta ao item salvo.
  function catalogSearchBlob(it) {
    if (it._blob) return it._blob;
    if (it._catBlob) return it._catBlob;
    var parts = [it.nome, it.categoria || '', it.efeito || '', it.receita || ''];
    if (it.cd != null) parts.push('cd ' + it.cd);
    if (it.tr) parts.push(it.tr);
    if (it.ramos && it.ramos.length) {
      it.ramos.forEach(function (rm) {
        if (RAMOS_MAP[rm.id]) parts.push('ramo ' + RAMOS_MAP[rm.id].nome);
        if (rm.alt) parts.push(rm.alt);
      });
    }
    it._catBlob = normalizeSearch(parts.join(' '));
    return it._catBlob;
  }

  function buildCatalogCombo(items, getInitial, placeholder, labelId, formatMeta, onPick, onClear, optsExtra) {
    function nomeSalvo() {
      var cur = getInitial();
      return cur ? cur.nome : '';
    }
    var getLista = typeof items === 'function' ? items : function () { return items; };
    var wrap = createCombo({
      placeholder: placeholder,
      labelId: labelId,
      value: nomeSalvo(),
      search: function (q) {
        var nq = normalizeSearch(q);
        var arr = getLista();
        if (!nq) return arr;
        return arr.filter(function (it) { return catalogSearchBlob(it).indexOf(nq) !== -1; });
      },
      group: function (it) {
        if (!it.categoria) return null;
        return { key: it.tier ? it.categoria + ' · Tier ' + it.tier : it.categoria, tier: it.tier };
      },
      meta: formatMeta,
      emptyText: 'Nenhum item encontrado.',
      selectOnFocus: true,
      openOnFocus: true,
      openEmpty: true,
      restore: nomeSalvo,
      sparks: function (it) {
        if (it.tier === 'S' || it.id === 'santa_granada') return 'purple';
        return (it.tier === 'A' || it.destaque || it.preco >= 100) ? true : null;
      },
      onInput: function (texto) {
        if (!texto.trim() && onClear) { onClear(); }
      },
      onClear: onClear,
      onPick: onPick
    });
    return wrap;
  }

  // Abre e fecha os blocos de ajuda da pesquisa
  Array.prototype.forEach.call(document.querySelectorAll('[data-info-toggle]'), function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-info-toggle'));
      if (!target) return;
      var open = target.hidden;
      target.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
