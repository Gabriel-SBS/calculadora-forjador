  // UI do Modo Editor do Catálogo (toggle na aba Mesas + lápis na Enciclopédia + modal polido de edição)
  var EDITOR_ATIVO_KEY = 'forjador-editor-ativo-v1';
  var modoEditorAtivo = false;
  try {
    modoEditorAtivo = localStorage.getItem(EDITOR_ATIVO_KEY) === '1';
  } catch (e) {}

  function isModoEditorAtivo() {
    return !!modoEditorAtivo;
  }

  var edModeSwitch = document.getElementById('ed-mode-switch');
  var edModePill = document.getElementById('ed-mode-pill');
  var edOpenEncBtn = document.getElementById('ed-open-enc-btn');
  var edEncBanner = document.getElementById('enc-editor-banner');
  var edEncOffBtn = document.getElementById('enc-editor-off-btn');

  var edCatSel = document.getElementById('ed-cat-sel');
  var edItemSel = document.getElementById('ed-item-sel');
  var edOpenItemBtn = document.getElementById('ed-open-item-btn');
  var edBadgeEl = document.getElementById('ed-count-badge');
  var edListEl = document.getElementById('ed-list');
  var edResetAllBtn = document.getElementById('ed-reset-all-btn');

  // Modal polido de edição do item
  var edDlg = document.getElementById('editor-item-dialog');
  var edDlgClose = document.getElementById('ed-dlg-close');
  var edDlgCancel = document.getElementById('ed-dlg-cancel-btn');
  var edDlgCat = document.getElementById('ed-dlg-cat');
  var edDlgEditedPill = document.getElementById('ed-dlg-edited-pill');
  var edDlgName = document.getElementById('ed-dlg-name');
  var edOrigHint = document.getElementById('ed-orig-hint');
  var edSaveBtn = document.getElementById('ed-save-btn');
  var edResetItemBtn = document.getElementById('ed-reset-item-btn');

  var edFieldsMat = document.getElementById('ed-fields-mat');
  var edFieldsEquip = document.getElementById('ed-fields-equip');
  var edFieldsBomba = document.getElementById('ed-fields-bomba');
  var edFieldsHerbal = document.getElementById('ed-fields-herbal');

  var edMatMult = document.getElementById('ed-mat-mult');
  var edMatDur = document.getElementById('ed-mat-dur');
  var edMatMod = document.getElementById('ed-mat-mod');
  var edMatVant = document.getElementById('ed-mat-vant');
  var edMatDesv = document.getElementById('ed-mat-desv');
  var edEqPde = document.getElementById('ed-eq-pde');
  var edEqPeso = document.getElementById('ed-eq-peso');
  var edBmPreco = document.getElementById('ed-bm-preco');
  var edBmCd = document.getElementById('ed-bm-cd');
  var edBmEfeito = document.getElementById('ed-bm-efeito');
  var edHbPreco = document.getElementById('ed-hb-preco');
  var edHbEfeito = document.getElementById('ed-hb-efeito');

  var edModalCat = 'materiais';
  var edModalChave = '';

  function _edCatalogoOriginal(cat) {
    if (cat === 'materiais') return typeof MATERIALS_DB !== 'undefined' ? MATERIALS_DB : [];
    if (cat === 'equips') return typeof EQUIP_DB !== 'undefined' ? EQUIP_DB : [];
    if (cat === 'bombas') return typeof BOMBAS_DB !== 'undefined' ? BOMBAS_DB : [];
    if (cat === 'herbal') return typeof HERBAL_DB !== 'undefined' ? HERBAL_DB : [];
    return [];
  }

  function _edChaveItem(cat, item) {
    return cat === 'equips' ? item.nome : item.id;
  }

  function _edBuscarOriginal(cat, chave) {
    var lista = _edCatalogoOriginal(cat);
    for (var i = 0; i < lista.length; i++) {
      if (_edChaveItem(cat, lista[i]) === chave) return lista[i];
    }
    return null;
  }

  function _edCatLabel(cat) {
    return cat === 'materiais' ? 'Material' : (cat === 'equips' ? 'Equipamento' : (cat === 'bombas' ? 'Bomba' : 'Herbalismo'));
  }

  function saveEditorOverrides() {
    safeStorageSet(EDITOR_OVERRIDES_KEY, JSON.stringify(EDITOR_OVERRIDES));
  }

  function sincronizarToggleModoEditor() {
    var on = isModoEditorAtivo();
    if (edModeSwitch) {
      edModeSwitch.setAttribute('aria-checked', on ? 'true' : 'false');
      edModeSwitch.classList.toggle('is-on', on);
    }
    if (edModePill) {
      edModePill.textContent = on ? 'Ativo' : 'Desligado';
      edModePill.classList.toggle('is-on', on);
    }
    if (edEncBanner) edEncBanner.hidden = !on;
  }

  function setModoEditorAtivo(on, silencioso) {
    modoEditorAtivo = !!on;
    safeStorageSet(EDITOR_ATIVO_KEY, modoEditorAtivo ? '1' : '0');
    sincronizarToggleModoEditor();
    if (typeof renderEnciclopedia === 'function') renderEnciclopedia();
    if (!silencioso) {
      showToast(modoEditorAtivo
        ? 'Modo Editor ligado: clique no lápis em qualquer item da Enciclopédia para editar.'
        : 'Modo Editor desligado (as edições já salvas nesta mesa continuam valendo).');
    }
  }

  function _reaplicarTudoAposEditor() {
    saveEditorOverrides();
    if (typeof update === 'function') update();
    if (typeof renderEnciclopedia === 'function') renderEnciclopedia();
    if (typeof renderComparador === 'function') renderComparador();
    if (typeof renderBombas === 'function') renderBombas();
    if (typeof renderHerbalismo === 'function') renderHerbalismo();
    renderEditorUI();
  }

  function _preencherItensSelect() {
    if (!edCatSel || !edItemSel) return;
    var cat = edCatSel.value || 'materiais';
    var lista = _edCatalogoOriginal(cat);
    var ovCat = (EDITOR_OVERRIDES && EDITOR_OVERRIDES[cat]) || {};
    var prev = edItemSel.value;
    edItemSel.innerHTML = '';
    lista.forEach(function (it) {
      var ch = _edChaveItem(cat, it);
      var opt = document.createElement('option');
      opt.value = ch;
      var suf = ovCat[ch] ? ' · editado' : '';
      if (cat === 'materiais') opt.textContent = it.nome + ' (Tier ' + it.tier + ' · ×' + it.mult + ')' + suf;
      else if (cat === 'equips') opt.textContent = it.nome + ' (' + it.pde + ' PO)' + suf;
      else opt.textContent = it.nome + ' (' + it.preco + ' PO)' + suf;
      edItemSel.appendChild(opt);
    });
    if (prev && Array.prototype.some.call(edItemSel.options, function (o) { return o.value === prev; })) {
      edItemSel.value = prev;
    }
  }

  function abrirModalEditorItem(cat, chave) {
    if (!edDlg) return;
    var orig = _edBuscarOriginal(cat, chave);
    if (!orig) { showToast('Item não encontrado no catálogo do Guia.'); return; }
    edModalCat = cat;
    edModalChave = chave;
    var ov = (EDITOR_OVERRIDES[cat] && EDITOR_OVERRIDES[cat][chave]) || null;

    if (edDlgCat) edDlgCat.textContent = _edCatLabel(cat);
    if (edDlgName) edDlgName.textContent = orig.nome;
    if (edDlgEditedPill) edDlgEditedPill.hidden = !ov;
    if (edResetItemBtn) edResetItemBtn.hidden = !ov;

    if (edFieldsMat) edFieldsMat.hidden = cat !== 'materiais';
    if (edFieldsEquip) edFieldsEquip.hidden = cat !== 'equips';
    if (edFieldsBomba) edFieldsBomba.hidden = cat !== 'bombas';
    if (edFieldsHerbal) edFieldsHerbal.hidden = cat !== 'herbal';

    if (edOrigHint) {
      if (cat === 'materiais') {
        edOrigHint.innerHTML = '<strong>Padrão do Guia:</strong> Tier ' + orig.tier + ' · Multiplicador ×' + orig.mult + ' · Dureza ' + orig.dureza + ' · Modificador ' + orig.mod;
      } else if (cat === 'equips') {
        edOrigHint.innerHTML = '<strong>Padrão do Guia:</strong> PDE ' + orig.pde + ' PO · Peso ' + (orig.pesoKg || 0) + ' kg';
      } else if (cat === 'bombas') {
        edOrigHint.innerHTML = '<strong>Padrão do Guia:</strong> Preço ' + orig.preco + ' PO · CD ' + orig.cd + ' · Duração/Efeito padrão do livro';
      } else {
        edOrigHint.innerHTML = '<strong>Padrão do Guia:</strong> Preço ' + orig.preco + ' PO · Efeito padrão do livro';
      }
    }

    if (cat === 'materiais') {
      if (edMatMult) { edMatMult.value = ov && ov.mult !== undefined ? String(ov.mult) : ''; edMatMult.placeholder = 'Manter ×' + orig.mult; }
      if (edMatDur) edMatDur.value = ov && ov.dureza ? ov.dureza : '';
      if (edMatMod) { edMatMod.value = ov && ov.mod ? ov.mod : ''; edMatMod.placeholder = 'Manter ' + orig.mod; }
      if (edMatVant) edMatVant.value = ov && ov.vantExtra ? ov.vantExtra : '';
      if (edMatDesv) edMatDesv.value = ov && ov.desvExtra ? ov.desvExtra : '';
    } else if (cat === 'equips') {
      if (edEqPde) { edEqPde.value = ov && ov.pde !== undefined ? String(ov.pde) : ''; edEqPde.placeholder = 'Manter ' + orig.pde + ' PO'; }
      if (edEqPeso) { edEqPeso.value = ov && ov.pesoKg !== undefined ? String(ov.pesoKg) : ''; edEqPeso.placeholder = 'Manter ' + (orig.pesoKg || 0) + ' kg'; }
    } else if (cat === 'bombas') {
      if (edBmPreco) { edBmPreco.value = ov && ov.preco !== undefined ? String(ov.preco) : ''; edBmPreco.placeholder = 'Manter ' + orig.preco + ' PO'; }
      if (edBmCd) { edBmCd.value = ov && ov.cd !== undefined ? String(ov.cd) : ''; edBmCd.placeholder = 'Manter CD ' + orig.cd; }
      if (edBmEfeito) edBmEfeito.value = ov && ov.efeitoExtra ? ov.efeitoExtra : '';
    } else if (cat === 'herbal') {
      if (edHbPreco) { edHbPreco.value = ov && ov.preco !== undefined ? String(ov.preco) : ''; edHbPreco.placeholder = 'Manter ' + orig.preco + ' PO'; }
      if (edHbEfeito) edHbEfeito.value = ov && ov.efeitoExtra ? ov.efeitoExtra : '';
    }

    if (!edDlg.open) edDlg.showModal();
  }

  function fecharModalEditorItem() {
    if (edDlg && edDlg.open) edDlg.close();
  }

  function _resumoOverride(cat, ov) {
    var p = [];
    if (cat === 'materiais') {
      if (ov.mult !== undefined) p.push('×' + ov.mult);
      if (ov.dureza) p.push('Dureza ' + ov.dureza);
      if (ov.mod) p.push('Mod ' + ov.mod);
      if (ov.vantExtra) p.push('+ ' + ov.vantExtra);
      if (ov.desvExtra) p.push('− ' + ov.desvExtra);
    } else if (cat === 'equips') {
      if (ov.pde !== undefined) p.push('PDE ' + ov.pde + ' PO');
      if (ov.pesoKg !== undefined) p.push(ov.pesoKg + ' kg');
    } else if (cat === 'bombas') {
      if (ov.preco !== undefined) p.push(ov.preco + ' PO');
      if (ov.cd !== undefined) p.push('CD ' + ov.cd);
      if (ov.efeitoExtra) p.push('+ ' + ov.efeitoExtra);
    } else if (cat === 'herbal') {
      if (ov.preco !== undefined) p.push(ov.preco + ' PO');
      if (ov.efeitoExtra) p.push('+ ' + ov.efeitoExtra);
    }
    return p.join(' · ');
  }

  function renderEditorUI() {
    sincronizarToggleModoEditor();
    var total = contarEdicoesEditor(EDITOR_OVERRIDES);
    if (edBadgeEl) {
      edBadgeEl.textContent = total ? (total + (total === 1 ? ' editado' : ' editados')) : 'padrão do Guia';
    }
    if (edResetAllBtn) edResetAllBtn.hidden = total === 0;
    _preencherItensSelect();
    if (!edListEl) return;
    edListEl.innerHTML = '';
    if (!total) {
      var p0 = document.createElement('p');
      p0.className = 'mao-obra-note';
      p0.textContent = 'Nenhum item oficial editado nesta mesa.';
      edListEl.appendChild(p0);
      return;
    }
    ['materiais', 'equips', 'bombas', 'herbal'].forEach(function (cat) {
      var mapa = EDITOR_OVERRIDES[cat] || {};
      Object.keys(mapa).forEach(function (chave) {
        var ov = mapa[chave];
        var orig = _edBuscarOriginal(cat, chave);
        var card = document.createElement('div');
        card.className = 'forj-card';
        var head = document.createElement('div');
        head.className = 'forj-card-head';
        var title = document.createElement('span');
        title.className = 'forj-card-title';
        title.textContent = (orig ? orig.nome : chave) + ' ';
        var tag = document.createElement('span');
        tag.className = 'forj-card-meta';
        tag.textContent = '(' + _edCatLabel(cat) + ')';
        title.appendChild(tag);

        var acts = document.createElement('div');
        acts.className = 'forj-card-actions';
        var btnEdit = document.createElement('button');
        btnEdit.type = 'button';
        btnEdit.className = 'btn-ghost li-open-btn';
        btnEdit.textContent = '✎ Editar';
        btnEdit.addEventListener('click', function () {
          abrirModalEditorItem(cat, chave);
        });
        var btnDel = document.createElement('button');
        btnDel.type = 'button';
        btnDel.className = 'btn-reset';
        btnDel.textContent = 'Restaurar livro';
        btnDel.addEventListener('click', function () {
          var prev = JSON.stringify(EDITOR_OVERRIDES);
          delete EDITOR_OVERRIDES[cat][chave];
          _reaplicarTudoAposEditor();
          showToast((orig ? orig.nome : chave) + ' voltou ao padrão do livro.', 'Desfazer', function () {
            EDITOR_OVERRIDES = sanitizarEditorOverrides(JSON.parse(prev));
            _reaplicarTudoAposEditor();
          });
        });
        acts.appendChild(btnEdit);
        acts.appendChild(btnDel);
        head.appendChild(title);
        head.appendChild(acts);
        card.appendChild(head);
        var meta = document.createElement('p');
        meta.className = 'forj-card-meta';
        meta.style.margin = '4px 0 0';
        meta.textContent = _resumoOverride(cat, ov);
        card.appendChild(meta);
        edListEl.appendChild(card);
      });
    });
  }

  if (edModeSwitch) {
    edModeSwitch.addEventListener('click', function () {
      setModoEditorAtivo(!isModoEditorAtivo());
    });
  }
  if (edEncOffBtn) {
    edEncOffBtn.addEventListener('click', function () {
      setModoEditorAtivo(false);
    });
  }
  if (edOpenEncBtn) {
    edOpenEncBtn.addEventListener('click', function () {
      var perfisDlg = document.getElementById('perfis-dialog');
      if (perfisDlg && perfisDlg.open) perfisDlg.close();
      var encBtn = document.getElementById('enciclo-open-btn');
      if (encBtn) encBtn.click();
    });
  }
  if (edCatSel) edCatSel.addEventListener('change', _preencherItensSelect);
  if (edOpenItemBtn) {
    edOpenItemBtn.addEventListener('click', function () {
      var cat = edCatSel ? edCatSel.value : 'materiais';
      var chave = edItemSel ? edItemSel.value : '';
      if (!chave) { showToast('Escolha um item para editar.'); return; }
      abrirModalEditorItem(cat, chave);
    });
  }

  if (edDlgClose) edDlgClose.addEventListener('click', fecharModalEditorItem);
  if (edDlgCancel) edDlgCancel.addEventListener('click', fecharModalEditorItem);
  if (edDlg) {
    edDlg.addEventListener('click', function (ev) {
      if (ev.target === edDlg) fecharModalEditorItem();
    });
  }

  if (edSaveBtn) {
    edSaveBtn.addEventListener('click', function () {
      var cat = edModalCat;
      var chave = edModalChave;
      if (!chave) return;
      var raw = {};
      if (cat === 'materiais') {
        raw = {
          mult: edMatMult ? edMatMult.value : '',
          dureza: edMatDur ? edMatDur.value : '',
          mod: edMatMod ? edMatMod.value : '',
          vantExtra: edMatVant ? edMatVant.value : '',
          desvExtra: edMatDesv ? edMatDesv.value : ''
        };
      } else if (cat === 'equips') {
        raw = {
          pde: edEqPde ? edEqPde.value : '',
          pesoKg: edEqPeso ? edEqPeso.value : ''
        };
      } else if (cat === 'bombas') {
        raw = {
          preco: edBmPreco ? edBmPreco.value : '',
          cd: edBmCd ? edBmCd.value : '',
          efeitoExtra: edBmEfeito ? edBmEfeito.value : ''
        };
      } else if (cat === 'herbal') {
        raw = {
          preco: edHbPreco ? edHbPreco.value : '',
          efeitoExtra: edHbEfeito ? edHbEfeito.value : ''
        };
      }
      var testeObj = editorOverridesVazio();
      testeObj[cat][chave] = raw;
      var limpo = sanitizarEditorOverrides(testeObj)[cat][chave] || null;
      var prev = JSON.stringify(EDITOR_OVERRIDES);
      var orig = _edBuscarOriginal(cat, chave);
      if (!limpo) {
        if (EDITOR_OVERRIDES[cat] && EDITOR_OVERRIDES[cat][chave]) {
          delete EDITOR_OVERRIDES[cat][chave];
          _reaplicarTudoAposEditor();
          fecharModalEditorItem();
          showToast((orig ? orig.nome : chave) + ' voltou ao padrão do livro.', 'Desfazer', function () {
            EDITOR_OVERRIDES = sanitizarEditorOverrides(JSON.parse(prev));
            _reaplicarTudoAposEditor();
          });
        } else {
          showToast('Preencha ao menos um campo para salvar uma edição.');
        }
        return;
      }
      if (!EDITOR_OVERRIDES[cat]) EDITOR_OVERRIDES[cat] = {};
      EDITOR_OVERRIDES[cat][chave] = limpo;
      _reaplicarTudoAposEditor();
      fecharModalEditorItem();
      showToast('Edição salva em ' + (orig ? orig.nome : chave) + '.', 'Desfazer', function () {
        EDITOR_OVERRIDES = sanitizarEditorOverrides(JSON.parse(prev));
        _reaplicarTudoAposEditor();
      });
    });
  }

  if (edResetItemBtn) {
    edResetItemBtn.addEventListener('click', function () {
      var cat = edModalCat;
      var chave = edModalChave;
      if (!chave || !EDITOR_OVERRIDES[cat] || !EDITOR_OVERRIDES[cat][chave]) return;
      var orig = _edBuscarOriginal(cat, chave);
      var prev = JSON.stringify(EDITOR_OVERRIDES);
      delete EDITOR_OVERRIDES[cat][chave];
      _reaplicarTudoAposEditor();
      fecharModalEditorItem();
      showToast((orig ? orig.nome : chave) + ' voltou ao padrão do livro.', 'Desfazer', function () {
        EDITOR_OVERRIDES = sanitizarEditorOverrides(JSON.parse(prev));
        _reaplicarTudoAposEditor();
      });
    });
  }

  if (edResetAllBtn) {
    edResetAllBtn.addEventListener('click', function () {
      if (!contarEdicoesEditor(EDITOR_OVERRIDES)) return;
      var prev = JSON.stringify(EDITOR_OVERRIDES);
      EDITOR_OVERRIDES = editorOverridesVazio();
      _reaplicarTudoAposEditor();
      showToast('Todas as edições da mesa voltaram ao padrão do livro.', 'Desfazer', function () {
        EDITOR_OVERRIDES = sanitizarEditorOverrides(JSON.parse(prev));
        _reaplicarTudoAposEditor();
      });
    });
  }

  renderEditorUI();
