  // Materiais Homebrew (cadastrar, editar, usar, exportar e importar JSON deduplicado)
  var HB_MAT_KEY = 'forjador-homebrew-mats-v1';
  var hbEditIdx = -1;
  try {
    var rawHb = localStorage.getItem(HB_MAT_KEY);
    var parsedHb = rawHb ? JSON.parse(rawHb) : [];
    if (Array.isArray(parsedHb)) {
      HOMEBREW_MATERIALS.length = 0;
      parsedHb.forEach(function (m) {
        if (!m || !m.nome) return;
        prepareMaterialBlob(m);
        HOMEBREW_MATERIALS.push(m);
      });
    }
  } catch (e) {}

  var hbNomeEl = document.getElementById('hb-mat-nome');
  var hbCatEl = document.getElementById('hb-mat-cat');
  var hbTierEl = document.getElementById('hb-mat-tier');
  var hbMultEl = document.getElementById('hb-mat-mult');
  var hbModEl = document.getElementById('hb-mat-mod');
  var hbDurEl = document.getElementById('hb-mat-dur');
  var hbPesoEl = document.getElementById('hb-mat-peso');
  var hbVivoEl = document.getElementById('hb-mat-vivo');
  var hbPesadoEl = document.getElementById('hb-mat-pesado');
  var hbVantEl = document.getElementById('hb-mat-vant');
  var hbDesvEl = document.getElementById('hb-mat-desv');
  var hbSearchWrapEl = document.getElementById('hb-mat-search-wrap');
  var hbSearchEl = document.getElementById('hb-mat-search');
  var hbSaveBtn = document.getElementById('hb-mat-save-btn');
  var hbExportBtn = document.getElementById('hb-mat-export-btn');
  var hbImportBtn = document.getElementById('hb-mat-import-btn');
  var hbFileInput = document.getElementById('hb-mat-file-input');
  var hbListEl = document.getElementById('hb-mat-list');
  var hbCountEl = document.getElementById('hb-mat-count');

  function saveHomebrewMaterials() {
    try {
      var clean = HOMEBREW_MATERIALS.map(function (m) {
        return {
          id: m.id, nome: m.nome, categoria: m.categoria, tier: m.tier,
          mult: m.mult, mod: m.mod, dureza: m.dureza, vantagens: m.vantagens || '',
          desvantagens: m.desvantagens || '', pesoMult: m.pesoMult || 1,
          materialVivo: !!m.materialVivo, forcaPesado: !!m.forcaPesado, homebrew: true
        };
      });
      safeStorageSet(HB_MAT_KEY, JSON.stringify(clean));
    } catch (e) {}
  }

  function aplicarMaterialHomebrew(m) {
    var slot = -1;
    for (var i = 0; i < state.materials.length; i++) {
      if (!state.materials[i].materialId && !state.materials[i].name) { slot = i; break; }
    }
    var row = { materialId: m.id, name: m.nome, mult: String(m.mult), tier: m.tier };
    if (slot !== -1) state.materials[slot] = row;
    else if (state.materials.length < maxMaterials()) state.materials.push(row);
    else state.materials[state.materials.length - 1] = row;
    saveState();
    renderMaterials();
    update();
    updateMagicos();
    showToast('Material aplicado: ' + m.nome);
  }

  function renderHomebrewMaterials() {
    if (hbCountEl) hbCountEl.textContent = HOMEBREW_MATERIALS.length + (HOMEBREW_MATERIALS.length === 1 ? ' salvo' : ' salvos');
    if (hbSearchWrapEl) hbSearchWrapEl.hidden = HOMEBREW_MATERIALS.length < 3;
    if (!hbListEl) return;
    hbListEl.innerHTML = '';
    if (!HOMEBREW_MATERIALS.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum material homebrew cadastrado ainda. Materiais salvos aparecem na busca de Materiais e no Comparador.';
      hbListEl.appendChild(p);
      return;
    }
    var qHb = hbSearchEl && HOMEBREW_MATERIALS.length >= 3 ? normalizeSearch(hbSearchEl.value || '') : '';
    var exibidos = 0;
    HOMEBREW_MATERIALS.forEach(function (m, idx) {
      if (qHb) {
        var alvo = normalizeSearch((m.nome || '') + ' ' + (m.categoria || '') + ' tier ' + (m.tier || '') + ' ' + (m.vantagens || '') + ' ' + (m.desvantagens || ''));
        if (alvo.indexOf(qHb) === -1) return;
      }
      exibidos++;
      var card = document.createElement('div');
      card.className = 'forj-card';
      var head = document.createElement('div');
      head.className = 'forj-card-head';
      var title = document.createElement('span');
      title.className = 'forj-card-title';
      title.textContent = m.nome;
      var meta = document.createElement('span');
      meta.className = 'forj-card-meta';
      meta.textContent = 'Tier ' + m.tier + ' · ×' + m.mult + ' · ' + m.mod + ' · ' + m.dureza + ' · ' + m.categoria;
      title.appendChild(meta);
      var acts = document.createElement('div');
      acts.className = 'forj-card-actions';
      var editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-ghost li-open-btn';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', function () {
        hbEditIdx = idx;
        if (hbNomeEl) hbNomeEl.value = m.nome || '';
        if (hbCatEl) hbCatEl.value = m.categoria || 'Metais';
        if (hbTierEl) hbTierEl.value = m.tier || 'C';
        if (hbMultEl) hbMultEl.value = m.mult != null ? m.mult : 20;
        if (hbModEl) hbModEl.value = m.mod || '+0';
        if (hbDurEl) hbDurEl.value = m.dureza || 'd8';
        if (hbPesoEl) hbPesoEl.value = String(m.pesoMult || 1);
        if (hbVivoEl) hbVivoEl.value = m.materialVivo ? '1' : '0';
        if (hbPesadoEl) hbPesadoEl.value = m.forcaPesado ? '1' : '0';
        if (hbVantEl) hbVantEl.value = m.vantagens || '';
        if (hbDesvEl) hbDesvEl.value = m.desvantagens || '';
        if (hbSaveBtn) hbSaveBtn.textContent = 'Atualizar material';
        if (hbNomeEl) hbNomeEl.focus();
      });
      var dupBtn = document.createElement('button');
      dupBtn.type = 'button';
      dupBtn.className = 'btn-ghost li-open-btn';
      dupBtn.textContent = 'Duplicar';
      dupBtn.addEventListener('click', function () {
        var copia = Object.assign({}, m, {
          id: 'hb_mat_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
          nome: m.nome + ' (cópia)'
        });
        prepareMaterialBlob(copia);
        HOMEBREW_MATERIALS.splice(idx + 1, 0, copia);
        saveHomebrewMaterials();
        renderHomebrewMaterials();
        showToast('Material duplicado: ' + copia.nome);
      });
      var useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'btn-ghost li-open-btn';
      useBtn.textContent = 'Usar';
      useBtn.addEventListener('click', function () { aplicarMaterialHomebrew(m); });
      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn-remove';
      rmBtn.innerHTML = ICON_X;
      rmBtn.setAttribute('aria-label', 'Remover material homebrew ' + m.nome);
      rmBtn.addEventListener('click', function () {
        var rem = HOMEBREW_MATERIALS.splice(idx, 1)[0];
        if (hbEditIdx === idx) {
          hbEditIdx = -1;
          if (hbSaveBtn) hbSaveBtn.textContent = 'Salvar material';
        } else if (hbEditIdx > idx) {
          hbEditIdx--;
        }
        saveHomebrewMaterials();
        renderHomebrewMaterials();
        showToast('Material removido: ' + rem.nome, 'Desfazer', function () {
          HOMEBREW_MATERIALS.splice(idx, 0, rem);
          saveHomebrewMaterials();
          renderHomebrewMaterials();
        });
      });
      acts.appendChild(editBtn);
      acts.appendChild(dupBtn);
      acts.appendChild(useBtn);
      acts.appendChild(rmBtn);
      head.appendChild(title);
      head.appendChild(acts);
      card.appendChild(head);
      if (m.vantagens) {
        var desc = document.createElement('p');
        desc.className = 'forj-card-desc';
        desc.textContent = '+ ' + m.vantagens;
        card.appendChild(desc);
      }
      if (m.desvantagens) {
        var descD = document.createElement('p');
        descD.className = 'forj-card-desc';
        descD.textContent = '− ' + m.desvantagens;
        card.appendChild(descD);
      }
      hbListEl.appendChild(card);
    });
    if (!exibidos && qHb) {
      var pEmpty = document.createElement('p');
      pEmpty.className = 'mao-obra-note';
      pEmpty.textContent = 'Nenhum material homebrew corresponde à busca.';
      hbListEl.appendChild(pEmpty);
    }
  }
  if (hbSearchEl) hbSearchEl.addEventListener('input', renderHomebrewMaterials);

  if (hbSaveBtn) {
    hbSaveBtn.addEventListener('click', function () {
      var nome = (hbNomeEl && hbNomeEl.value ? hbNomeEl.value : '').trim();
      if (!nome) { showToast('Informe o nome do material homebrew.'); return; }
      var editando = hbEditIdx >= 0 && HOMEBREW_MATERIALS[hbEditIdx];
      var mult = Math.max(0, num(hbMultEl ? hbMultEl.value : 20, 20));
      var modTxt = (hbModEl && hbModEl.value ? hbModEl.value : '+0').trim() || '+0';
      var reg = {
        id: editando ? HOMEBREW_MATERIALS[hbEditIdx].id : ('hb_mat_' + Date.now().toString(36)),
        nome: nome,
        categoria: hbCatEl ? hbCatEl.value : 'Metais',
        tier: hbTierEl ? hbTierEl.value : 'C',
        mult: mult,
        mod: modTxt,
        dureza: hbDurEl ? hbDurEl.value : 'd8',
        pesoMult: hbPesoEl ? (Number(hbPesoEl.value) || 1) : 1,
        materialVivo: hbVivoEl ? hbVivoEl.value === '1' : false,
        forcaPesado: hbPesadoEl ? hbPesadoEl.value === '1' : false,
        vantagens: (hbVantEl && hbVantEl.value ? hbVantEl.value : '').trim(),
        desvantagens: (hbDesvEl && hbDesvEl.value ? hbDesvEl.value : '').trim(),
        homebrew: true
      };
      prepareMaterialBlob(reg);
      if (editando) {
        HOMEBREW_MATERIALS[hbEditIdx] = reg;
        hbEditIdx = -1;
        hbSaveBtn.textContent = 'Salvar material';
      } else {
        HOMEBREW_MATERIALS.push(reg);
      }
      if (hbNomeEl) hbNomeEl.value = '';
      if (hbVantEl) hbVantEl.value = '';
      if (hbDesvEl) hbDesvEl.value = '';
      saveHomebrewMaterials();
      renderHomebrewMaterials();
      showToast((editando ? 'Material homebrew atualizado: ' : 'Material homebrew salvo e disponível na busca: ') + nome);
    });
  }

  if (hbExportBtn) {
    hbExportBtn.addEventListener('click', function () {
      if (!HOMEBREW_MATERIALS.length) { showToast('Cadastre ao menos 1 material homebrew para exportar.'); return; }
      var payload = { app: APP_ID, tipo: 'homebrew-materiais', v: APP_LINK_V, materiais: HOMEBREW_MATERIALS };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'forjador-homebrew-materiais.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast('Materiais homebrew exportados em JSON.');
    });
  }

  if (hbImportBtn && hbFileInput) {
    hbImportBtn.addEventListener('click', function () { hbFileInput.click(); });
    hbFileInput.addEventListener('change', function () {
      var file = hbFileInput.files && hbFileInput.files[0];
      hbFileInput.value = '';
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(String(reader.result || ''));
          var arr = Array.isArray(data) ? data : (data && Array.isArray(data.materiais) ? data.materiais : null);
          if (!arr || !arr.length) { showToast('Arquivo JSON sem materiais válidos.'); return; }
          var added = 0, updated = 0;
          arr.forEach(function (c) {
            if (!c || !c.nome) return;
            var nomeStr = String(c.nome).trim();
            if (!nomeStr) return;
            var norm = normalizeSearch(nomeStr);
            var existingIdx = -1;
            for (var i = 0; i < HOMEBREW_MATERIALS.length; i++) {
              if ((c.id && HOMEBREW_MATERIALS[i].id === c.id) || normalizeSearch(HOMEBREW_MATERIALS[i].nome) === norm) {
                existingIdx = i;
                break;
              }
            }
            var entry = {
              id: existingIdx !== -1 ? HOMEBREW_MATERIALS[existingIdx].id : (c.id || ('hb_mat_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5))),
              nome: nomeStr,
              categoria: CATEGORIA_ORDER.indexOf(c.categoria) !== -1 ? c.categoria : 'Metais',
              tier: TIER_ORDER.indexOf(c.tier) !== -1 ? c.tier : 'C',
              mult: Math.max(0, num(c.mult, 20)),
              mod: String(c.mod || '+0'),
              dureza: DUREZA_RANK[c.dureza] ? c.dureza : 'd8',
              pesoMult: Number(c.pesoMult) || 1,
              materialVivo: !!c.materialVivo,
              forcaPesado: !!c.forcaPesado,
              vantagens: String(c.vantagens || ''),
              desvantagens: String(c.desvantagens || ''),
              homebrew: true
            };
            prepareMaterialBlob(entry);
            if (existingIdx !== -1) { HOMEBREW_MATERIALS[existingIdx] = entry; updated++; }
            else { HOMEBREW_MATERIALS.push(entry); added++; }
          });
          saveHomebrewMaterials();
          renderHomebrewMaterials();
          var parts = [];
          if (added) parts.push(added + ' importado(s)');
          if (updated) parts.push(updated + ' atualizado(s)');
          showToast('Materiais homebrew: ' + (parts.length ? parts.join(', ') : 'nenhuma alteração') + '.');
        } catch (e) {
          showToast('Não foi possível ler o JSON de materiais.');
        }
      };
      reader.readAsText(file);
    });
  }
  renderHomebrewMaterials();


  // Equipamentos Homebrew (cadastrar, editar, usar, exportar e importar JSON deduplicado)
  var HB_EQ_KEY = 'forjador-homebrew-equips-v1';
  var hbEqEditIdx = -1;
  try {
    var rawHbEq = localStorage.getItem(HB_EQ_KEY);
    var parsedHbEq = rawHbEq ? JSON.parse(rawHbEq) : [];
    if (Array.isArray(parsedHbEq)) {
      HOMEBREW_EQUIPS.length = 0;
      parsedHbEq.forEach(function (e) { if (e && e.nome) HOMEBREW_EQUIPS.push(e); });
    }
  } catch (e) {}

  var hbEqNomeEl = document.getElementById('hb-eq-nome');
  var hbEqTipoEl = document.getElementById('hb-eq-tipo');
  var hbEqPdeEl = document.getElementById('hb-eq-pde');
  var hbEqPesoEl = document.getElementById('hb-eq-peso');
  var hbEqSaveBtn = document.getElementById('hb-eq-save-btn');
  var hbEqExportBtn = document.getElementById('hb-eq-export-btn');
  var hbEqImportBtn = document.getElementById('hb-eq-import-btn');
  var hbEqFileInput = document.getElementById('hb-eq-file-input');
  var hbEqListEl = document.getElementById('hb-eq-list');
  var hbEqCountEl = document.getElementById('hb-equip-count');

  function saveHomebrewEquips() {
    safeStorageSet(HB_EQ_KEY, JSON.stringify(HOMEBREW_EQUIPS));
  }

  function renderHomebrewEquips() {
    if (hbEqCountEl) hbEqCountEl.textContent = HOMEBREW_EQUIPS.length + (HOMEBREW_EQUIPS.length === 1 ? ' salvo' : ' salvos');
    if (!hbEqListEl) return;
    hbEqListEl.innerHTML = '';
    if (!HOMEBREW_EQUIPS.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum equipamento homebrew cadastrado ainda. Itens salvos aparecem na busca de Equipamentos da Forja.';
      hbEqListEl.appendChild(p);
      return;
    }
    HOMEBREW_EQUIPS.forEach(function (eq, idx) {
      var card = document.createElement('div');
      card.className = 'forj-card';
      var head = document.createElement('div');
      head.className = 'forj-card-head';
      var title = document.createElement('span');
      title.className = 'forj-card-title';
      title.textContent = eq.nome;
      var meta = document.createElement('span');
      meta.className = 'forj-card-meta';
      meta.textContent = (eq.tipo === 'armadura' ? 'Armadura/Escudo' : 'Arma/Foco') + ' · PDE ' + fmtMoeda(eq.pde) + (eq.pesoKg != null ? ' · ' + fmtKg(eq.pesoKg) : '');
      title.appendChild(meta);
      var acts = document.createElement('div');
      acts.className = 'forj-card-actions';
      var editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-ghost li-open-btn';
      editBtn.textContent = 'Editar';
      editBtn.addEventListener('click', function () {
        hbEqEditIdx = idx;
        if (hbEqNomeEl) hbEqNomeEl.value = eq.nome || '';
        if (hbEqTipoEl) hbEqTipoEl.value = eq.tipo === 'armadura' ? 'armadura' : 'arma';
        if (hbEqPdeEl) hbEqPdeEl.value = eq.pde != null ? eq.pde : 15;
        if (hbEqPesoEl) hbEqPesoEl.value = eq.pesoKg != null ? eq.pesoKg : 1.5;
        if (hbEqSaveBtn) hbEqSaveBtn.textContent = 'Atualizar equipamento';
        if (hbEqNomeEl) hbEqNomeEl.focus();
      });
      var dupEqBtn = document.createElement('button');
      dupEqBtn.type = 'button';
      dupEqBtn.className = 'btn-ghost li-open-btn';
      dupEqBtn.textContent = 'Duplicar';
      dupEqBtn.addEventListener('click', function () {
        var copia = Object.assign({}, eq, { nome: eq.nome + ' (cópia)' });
        HOMEBREW_EQUIPS.splice(idx + 1, 0, copia);
        saveHomebrewEquips();
        renderHomebrewEquips();
        showToast('Equipamento duplicado: ' + copia.nome);
      });
      var useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'btn-ghost li-open-btn';
      useBtn.textContent = 'Usar';
      useBtn.addEventListener('click', function () {
        state.equipNome = eq.nome;
        state.pde = eq.pde;
        state.pdeMoeda = 'po';
        state.tipoItem = eq.tipo === 'armadura' ? 'armadura' : 'arma';
        saveState();
        hydrateForm();
        showToast('Equipamento aplicado: ' + eq.nome);
      });
      var rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn-remove';
      rmBtn.innerHTML = ICON_X;
      rmBtn.setAttribute('aria-label', 'Remover equipamento homebrew ' + eq.nome);
      rmBtn.addEventListener('click', function () {
        var rem = HOMEBREW_EQUIPS.splice(idx, 1)[0];
        if (hbEqEditIdx === idx) { hbEqEditIdx = -1; if (hbEqSaveBtn) hbEqSaveBtn.textContent = 'Salvar equipamento'; }
        else if (hbEqEditIdx > idx) hbEqEditIdx--;
        saveHomebrewEquips();
        renderHomebrewEquips();
        showToast('Equipamento removido: ' + rem.nome, 'Desfazer', function () {
          HOMEBREW_EQUIPS.splice(idx, 0, rem);
          saveHomebrewEquips();
          renderHomebrewEquips();
        });
      });
      acts.appendChild(editBtn);
      acts.appendChild(dupEqBtn);
      acts.appendChild(useBtn);
      acts.appendChild(rmBtn);
      head.appendChild(title);
      head.appendChild(acts);
      card.appendChild(head);
      hbEqListEl.appendChild(card);
    });
  }

  if (hbEqSaveBtn) {
    hbEqSaveBtn.addEventListener('click', function () {
      var nome = (hbEqNomeEl && hbEqNomeEl.value ? hbEqNomeEl.value : '').trim();
      if (!nome) { showToast('Informe o nome do equipamento homebrew.'); return; }
      var editando = hbEqEditIdx >= 0 && HOMEBREW_EQUIPS[hbEqEditIdx];
      var reg = {
        nome: nome,
        tipo: hbEqTipoEl && hbEqTipoEl.value === 'armadura' ? 'armadura' : 'arma',
        grupo: 'Homebrew da mesa',
        pde: Math.max(0, num(hbEqPdeEl ? hbEqPdeEl.value : 15, 15)),
        pesoKg: Math.max(0, num(hbEqPesoEl ? hbEqPesoEl.value : 1.5, 1.5)),
        peso: '',
        homebrew: true
      };
      if (editando) {
        HOMEBREW_EQUIPS[hbEqEditIdx] = reg;
        hbEqEditIdx = -1;
        hbEqSaveBtn.textContent = 'Salvar equipamento';
      } else {
        HOMEBREW_EQUIPS.push(reg);
      }
      if (hbEqNomeEl) hbEqNomeEl.value = '';
      saveHomebrewEquips();
      renderHomebrewEquips();
      showToast((editando ? 'Equipamento homebrew atualizado: ' : 'Equipamento homebrew salvo na busca: ') + nome);
    });
  }
  if (hbEqExportBtn) {
    hbEqExportBtn.addEventListener('click', function () {
      if (!HOMEBREW_EQUIPS.length) { showToast('Cadastre ao menos 1 equipamento homebrew para exportar.'); return; }
      var blob = new Blob([JSON.stringify({ app: APP_ID, tipo: 'homebrew-equips', v: APP_LINK_V, equipamentos: HOMEBREW_EQUIPS }, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'forjador-homebrew-equipamentos.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast('Equipamentos homebrew exportados em JSON.');
    });
  }
  if (hbEqImportBtn && hbEqFileInput) {
    hbEqImportBtn.addEventListener('click', function () { hbEqFileInput.click(); });
    hbEqFileInput.addEventListener('change', function () {
      var file = hbEqFileInput.files && hbEqFileInput.files[0];
      hbEqFileInput.value = '';
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(String(reader.result || ''));
          var arr = Array.isArray(data) ? data : (data && Array.isArray(data.equipamentos) ? data.equipamentos : null);
          if (!arr || !arr.length) { showToast('Arquivo JSON sem equipamentos válidos.'); return; }
          var added = 0, updated = 0;
          arr.forEach(function (c) {
            if (!c || !c.nome) return;
            var nm = String(c.nome).trim();
            if (!nm) return;
            var norm = normalizeSearch(nm);
            var idx = -1;
            for (var i = 0; i < HOMEBREW_EQUIPS.length; i++) {
              if (normalizeSearch(HOMEBREW_EQUIPS[i].nome) === norm) { idx = i; break; }
            }
            var entry = {
              nome: nm,
              tipo: c.tipo === 'armadura' ? 'armadura' : 'arma',
              grupo: 'Homebrew da mesa',
              pde: Math.max(0, num(c.pde, 15)),
              pesoKg: Math.max(0, num(c.pesoKg, 1)),
              peso: '',
              homebrew: true
            };
            if (idx !== -1) { HOMEBREW_EQUIPS[idx] = entry; updated++; }
            else { HOMEBREW_EQUIPS.push(entry); added++; }
          });
          saveHomebrewEquips();
          renderHomebrewEquips();
          showToast('Equipamentos homebrew: ' + [added ? added + ' importado(s)' : '', updated ? updated + ' atualizado(s)' : ''].filter(Boolean).join(', ') + '.');
        } catch (e) {
          showToast('Não foi possível ler o JSON de equipamentos.');
        }
      };
      reader.readAsText(file);
    });
  }
  renderHomebrewEquips();

