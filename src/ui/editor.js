  // v9.6: UI do Modo Editor do Catálogo (dentro de Personagens e Mesas -> aba Mesas)
  (function initEditorCatalogo() {
    try {
      var rawEd = localStorage.getItem(EDITOR_OVERRIDES_KEY);
      if (rawEd) EDITOR_OVERRIDES = sanitizarEditorOverrides(JSON.parse(rawEd));
    } catch (e) { EDITOR_OVERRIDES = editorOverridesVazio(); }

    var catSel = document.getElementById('ed-cat-sel');
    var itemSel = document.getElementById('ed-item-sel');
    var countEl = document.getElementById('ed-count-badge');
    var hintEl = document.getElementById('ed-orig-hint');
    var fieldsMat = document.getElementById('ed-fields-mat');
    var fieldsEquip = document.getElementById('ed-fields-equip');
    var fieldsBomba = document.getElementById('ed-fields-bomba');
    var fieldsHerbal = document.getElementById('ed-fields-herbal');

    var matMultIn = document.getElementById('ed-mat-mult');
    var matDurSel = document.getElementById('ed-mat-dur');
    var matModIn = document.getElementById('ed-mat-mod');
    var matVantIn = document.getElementById('ed-mat-vant');
    var matDesvIn = document.getElementById('ed-mat-desv');

    var eqPdeIn = document.getElementById('ed-eq-pde');
    var eqPesoIn = document.getElementById('ed-eq-peso');

    var bmPrecoIn = document.getElementById('ed-bm-preco');
    var bmCdIn = document.getElementById('ed-bm-cd');
    var bmEfeitoIn = document.getElementById('ed-bm-efeito');

    var hbPrecoIn = document.getElementById('ed-hb-preco');
    var hbEfeitoIn = document.getElementById('ed-hb-efeito');

    var saveBtn = document.getElementById('ed-save-btn');
    var resetItemBtn = document.getElementById('ed-reset-item-btn');
    var resetAllBtn = document.getElementById('ed-reset-all-btn');
    var listEl = document.getElementById('ed-list');

    function salvarEditorStorage() {
      safeStorageSet(EDITOR_OVERRIDES_KEY, JSON.stringify(EDITOR_OVERRIDES));
    }

    function aplicarMudancasEditorNaTela() {
      if (typeof render === 'function') render();
      if (typeof renderBombas === 'function') renderBombas();
      if (typeof renderHerbal === 'function') renderHerbal();
      if (typeof renderEnciclopedia === 'function' && document.getElementById('enciclo-dialog') && document.getElementById('enciclo-dialog').open) {
        renderEnciclopedia();
      }
      renderEditorUI();
    }

    function popularItensCategoria() {
      if (!catSel || !itemSel) return;
      var cat = catSel.value || 'materiais';
      var prev = itemSel.value;
      itemSel.innerHTML = '';
      var arr = [];
      if (cat === 'materiais') {
        arr = MATERIALS_DB.map(function (m) { return { id: m.id, label: m.nome + ' (Tier ' + m.tier + ' · ×' + m.mult + ')' + (EDITOR_OVERRIDES.materiais[m.id] ? ' [Editado]' : '') }; });
      } else if (cat === 'equips') {
        arr = EQUIP_DB.map(function (e) { return { id: e.nome, label: e.nome + ' (' + e.pde + ' PO)' + (EDITOR_OVERRIDES.equips[e.nome] ? ' [Editado]' : '') }; });
      } else if (cat === 'bombas') {
        arr = BOMBAS_DB.map(function (b) { return { id: b.id, label: b.nome + ' (' + b.preco + ' PO)' + (EDITOR_OVERRIDES.bombas[b.id] ? ' [Editado]' : '') }; });
      } else if (cat === 'herbal') {
        arr = HERBAL_DB.map(function (h) { return { id: h.id, label: h.nome + ' (' + h.preco + ' PO)' + (EDITOR_OVERRIDES.herbal[h.id] ? ' [Editado]' : '') }; });
      }
      arr.forEach(function (it) {
        var o = document.createElement('option');
        o.value = it.id;
        o.textContent = it.label;
        itemSel.appendChild(o);
      });
      if (prev && arr.some(function (x) { return x.id === prev; })) itemSel.value = prev;
      preencherCamposItem();
    }

    function preencherCamposItem() {
      if (!catSel || !itemSel) return;
      var cat = catSel.value || 'materiais';
      var id = itemSel.value;
      if (fieldsMat) fieldsMat.hidden = cat !== 'materiais';
      if (fieldsEquip) fieldsEquip.hidden = cat !== 'equips';
      if (fieldsBomba) fieldsBomba.hidden = cat !== 'bombas';
      if (fieldsHerbal) fieldsHerbal.hidden = cat !== 'herbal';

      var ov = (EDITOR_OVERRIDES[cat] && EDITOR_OVERRIDES[cat][id]) || null;
      if (resetItemBtn) resetItemBtn.hidden = !ov;

      if (cat === 'materiais') {
        var origM = MATERIALS_DB.filter(function (m) { return m.id === id; })[0];
        if (hintEl && origM) hintEl.textContent = 'Padrão do Guia: ×' + origM.mult + ' · Dureza ' + origM.dureza + ' · Mod ' + origM.mod + ' (o nome "' + origM.nome + '" não muda).';
        if (matMultIn) matMultIn.value = ov && ov.mult !== undefined ? String(ov.mult) : '';
        if (matDurSel) matDurSel.value = (ov && ov.dureza) || '';
        if (matModIn) matModIn.value = (ov && ov.mod) || '';
        if (matVantIn) matVantIn.value = (ov && ov.vantExtra) || '';
        if (matDesvIn) matDesvIn.value = (ov && ov.desvExtra) || '';
      } else if (cat === 'equips') {
        var origE = EQUIP_DB.filter(function (e) { return e.nome === id; })[0];
        if (hintEl && origE) hintEl.textContent = 'Padrão do Guia: PDE ' + origE.pde + ' PO · Peso ' + (origE.pesoKg != null ? origE.pesoKg + ' kg' : '—') + ' (o nome "' + origE.nome + '" não muda).';
        if (eqPdeIn) eqPdeIn.value = ov && ov.pde !== undefined ? String(ov.pde) : '';
        if (eqPesoIn) eqPesoIn.value = ov && ov.pesoKg !== undefined ? String(ov.pesoKg) : '';
      } else if (cat === 'bombas') {
        var origB = BOMBAS_DB.filter(function (b) { return b.id === id; })[0];
        if (hintEl && origB) hintEl.textContent = 'Padrão do Guia: ' + origB.preco + ' PO · CD Fab. ' + origB.cd + ' (o nome "' + origB.nome + '" não muda).';
        if (bmPrecoIn) bmPrecoIn.value = ov && ov.preco !== undefined ? String(ov.preco) : '';
        if (bmCdIn) bmCdIn.value = ov && ov.cd !== undefined ? String(ov.cd) : '';
        if (bmEfeitoIn) bmEfeitoIn.value = (ov && ov.efeitoExtra) || '';
      } else if (cat === 'herbal') {
        var origH = HERBAL_DB.filter(function (h) { return h.id === id; })[0];
        if (hintEl && origH) hintEl.textContent = 'Padrão do Guia: ' + origH.preco + ' PO (o nome "' + origH.nome + '" não muda).';
        if (hbPrecoIn) hbPrecoIn.value = ov && ov.preco !== undefined ? String(ov.preco) : '';
        if (hbEfeitoIn) hbEfeitoIn.value = (ov && ov.efeitoExtra) || '';
      }
    }

    function renderEditorUI() {
      var total = contarEdicoesEditor(EDITOR_OVERRIDES);
      if (countEl) countEl.textContent = total === 0 ? 'padrão do Guia' : (total + (total === 1 ? ' editado' : ' editados'));
      if (resetAllBtn) resetAllBtn.hidden = total === 0;
      popularItensCategoria();

      if (!listEl) return;
      listEl.innerHTML = '';
      var entradas = [];
      Object.keys(EDITOR_OVERRIDES.materiais).forEach(function (id) {
        var m = MATERIALS_DB.filter(function (x) { return x.id === id; })[0];
        entradas.push({ cat: 'materiais', catLabel: 'Material', id: id, nome: m ? m.nome : id, ov: EDITOR_OVERRIDES.materiais[id] });
      });
      Object.keys(EDITOR_OVERRIDES.equips).forEach(function (nome) {
        entradas.push({ cat: 'equips', catLabel: 'Equipamento', id: nome, nome: nome, ov: EDITOR_OVERRIDES.equips[nome] });
      });
      Object.keys(EDITOR_OVERRIDES.bombas).forEach(function (id) {
        var b = BOMBAS_DB.filter(function (x) { return x.id === id; })[0];
        entradas.push({ cat: 'bombas', catLabel: 'Bomba', id: id, nome: b ? b.nome : id, ov: EDITOR_OVERRIDES.bombas[id] });
      });
      Object.keys(EDITOR_OVERRIDES.herbal).forEach(function (id) {
        var h = HERBAL_DB.filter(function (x) { return x.id === id; })[0];
        entradas.push({ cat: 'herbal', catLabel: 'Herbalismo', id: id, nome: h ? h.nome : id, ov: EDITOR_OVERRIDES.herbal[id] });
      });

      if (!entradas.length) {
        var p = document.createElement('p');
        p.className = 'mao-obra-note';
        p.textContent = 'Nenhum item oficial editado nesta mesa.';
        listEl.appendChild(p);
        return;
      }

      entradas.forEach(function (ent) {
        var card = document.createElement('div');
        card.className = 'forj-card';
        var info = document.createElement('div');
        info.className = 'forj-card-info';
        var tit = document.createElement('strong');
        tit.textContent = ent.nome + ' ';
        var tag = document.createElement('span');
        tag.className = 'forj-card-meta';
        tag.textContent = '(' + ent.catLabel + ' · Editado)';
        tit.appendChild(tag);
        var meta = document.createElement('span');
        meta.className = 'forj-card-meta';
        var resumo = [];
        if (ent.ov.mult !== undefined) resumo.push('×' + ent.ov.mult);
        if (ent.ov.dureza) resumo.push('Dureza ' + ent.ov.dureza);
        if (ent.ov.mod) resumo.push('Mod ' + ent.ov.mod);
        if (ent.ov.pde !== undefined) resumo.push('PDE ' + ent.ov.pde + ' PO');
        if (ent.ov.pesoKg !== undefined) resumo.push(ent.ov.pesoKg + ' kg');
        if (ent.ov.preco !== undefined) resumo.push(ent.ov.preco + ' PO');
        if (ent.ov.cd !== undefined) resumo.push('CD ' + ent.ov.cd);
        if (ent.ov.vantExtra) resumo.push('+Vantagem');
        if (ent.ov.desvExtra) resumo.push('+Desvantagem');
        if (ent.ov.efeitoExtra) resumo.push('+Efeito');
        meta.textContent = resumo.join(' · ');
        info.appendChild(tit);
        info.appendChild(meta);

        var acoes = document.createElement('div');
        acoes.className = 'forj-card-actions';
        var btnEd = document.createElement('button');
        btnEd.type = 'button';
        btnEd.className = 'btn-ghost';
        btnEd.textContent = 'Editar';
        btnEd.addEventListener('click', function () {
          if (catSel) catSel.value = ent.cat;
          popularItensCategoria();
          if (itemSel) itemSel.value = ent.id;
          preencherCamposItem();
        });
        var btnRest = document.createElement('button');
        btnRest.type = 'button';
        btnRest.className = 'btn-reset';
        btnRest.textContent = 'Restaurar livro';
        btnRest.addEventListener('click', function () {
          var prev = JSON.stringify(EDITOR_OVERRIDES);
          delete EDITOR_OVERRIDES[ent.cat][ent.id];
          salvarEditorStorage();
          aplicarMudancasEditorNaTela();
          showToast(ent.nome + ' voltou ao padrão do livro.', 'Desfazer', function () {
            EDITOR_OVERRIDES = sanitizarEditorOverrides(JSON.parse(prev));
            salvarEditorStorage();
            aplicarMudancasEditorNaTela();
          }, 8000);
        });
        acoes.appendChild(btnEd);
        acoes.appendChild(btnRest);
        card.appendChild(info);
        card.appendChild(acoes);
        listEl.appendChild(card);
      });
    }

    if (catSel) catSel.addEventListener('change', popularItensCategoria);
    if (itemSel) itemSel.addEventListener('change', preencherCamposItem);

    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        if (!catSel || !itemSel || !itemSel.value) return;
        var cat = catSel.value;
        var id = itemSel.value;
        var prev = JSON.stringify(EDITOR_OVERRIDES);
        var bruto = {};
        if (cat === 'materiais') {
          bruto = {
            mult: matMultIn ? matMultIn.value : '',
            dureza: matDurSel ? matDurSel.value : '',
            mod: matModIn ? matModIn.value : '',
            vantExtra: matVantIn ? matVantIn.value : '',
            desvExtra: matDesvIn ? matDesvIn.value : ''
          };
        } else if (cat === 'equips') {
          bruto = { pde: eqPdeIn ? eqPdeIn.value : '', pesoKg: eqPesoIn ? eqPesoIn.value : '' };
        } else if (cat === 'bombas') {
          bruto = { preco: bmPrecoIn ? bmPrecoIn.value : '', cd: bmCdIn ? bmCdIn.value : '', efeitoExtra: bmEfeitoIn ? bmEfeitoIn.value : '' };
        } else if (cat === 'herbal') {
          bruto = { preco: hbPrecoIn ? hbPrecoIn.value : '', efeitoExtra: hbEfeitoIn ? hbEfeitoIn.value : '' };
        }
        var temp = JSON.parse(JSON.stringify(EDITOR_OVERRIDES));
        temp[cat][id] = bruto;
        var sanit = sanitizarEditorOverrides(temp);
        if (!sanit[cat][id]) {
          showToast('Preencha ao menos um campo para salvar a edição.');
          return;
        }
        EDITOR_OVERRIDES = sanit;
        salvarEditorStorage();
        aplicarMudancasEditorNaTela();
        showToast('Edição da mesa salva.', 'Desfazer', function () {
          EDITOR_OVERRIDES = sanitizarEditorOverrides(JSON.parse(prev));
          salvarEditorStorage();
          aplicarMudancasEditorNaTela();
        }, 8000);
      });
    }

    if (resetItemBtn) {
      resetItemBtn.addEventListener('click', function () {
        if (!catSel || !itemSel || !itemSel.value) return;
        var cat = catSel.value;
        var id = itemSel.value;
        if (!EDITOR_OVERRIDES[cat][id]) return;
        var prev = JSON.stringify(EDITOR_OVERRIDES);
        delete EDITOR_OVERRIDES[cat][id];
        salvarEditorStorage();
        aplicarMudancasEditorNaTela();
        showToast('Item restaurado para o padrão do livro.', 'Desfazer', function () {
          EDITOR_OVERRIDES = sanitizarEditorOverrides(JSON.parse(prev));
          salvarEditorStorage();
          aplicarMudancasEditorNaTela();
        }, 8000);
      });
    }

    if (resetAllBtn) {
      resetAllBtn.addEventListener('click', function () {
        var prev = JSON.stringify(EDITOR_OVERRIDES);
        EDITOR_OVERRIDES = editorOverridesVazio();
        salvarEditorStorage();
        aplicarMudancasEditorNaTela();
        showToast('Todas as edições da mesa foram restauradas ao padrão do livro.', 'Desfazer', function () {
          EDITOR_OVERRIDES = sanitizarEditorOverrides(JSON.parse(prev));
          salvarEditorStorage();
          aplicarMudancasEditorNaTela();
        }, 8000);
      });
    }

    window.renderEditorCatalogoUI = renderEditorUI;
    renderEditorUI();
  })();
