  // Registro de Receitas Descobertas (Tier A/S e Diagramas Mágicos, p. 128) + Enciclopédia de Materiais por Função
  var RECEITAS_KEY = 'forjador-receitas-v1';
  var receitasDescobertas = { raros: {}, magicos: [] };
  try {
    var rawRec = localStorage.getItem(RECEITAS_KEY);
    if (rawRec) {
      var pr = JSON.parse(rawRec);
      if (pr && typeof pr === 'object') {
        receitasDescobertas = {
          raros: (pr.raros && typeof pr.raros === 'object') ? pr.raros : {},
          magicos: Array.isArray(pr.magicos) ? pr.magicos : []
        };
      }
    }
  } catch (e) {}

  function saveReceitasDescobertas() {
    safeStorageSet(RECEITAS_KEY, JSON.stringify(receitasDescobertas));
  }

  function isReceitaConhecida(matId) {
    if (!matId) return false;
    return !!(receitasDescobertas && receitasDescobertas.raros && receitasDescobertas.raros[matId]);
  }

  function toggleReceitaRara(matId, nota) {
    if (!matId) return;
    if (!receitasDescobertas.raros) receitasDescobertas.raros = {};
    if (receitasDescobertas.raros[matId]) {
      delete receitasDescobertas.raros[matId];
    } else {
      receitasDescobertas.raros[matId] = { nota: nota || '' };
    }
    saveReceitasDescobertas();
    renderReceitasDescobertas();
    if (encDialogEl && encDialogEl.open) renderEnciclopedia();
  }

  // Classificação por função para o Explorador de Materiais
  function materialBateFuncao(m, funcao) {
    if (!funcao || funcao === 'todas') return true;
    var txt = normalizeSearch((m.vantagens || '') + ' ' + (m.desvantagens || ''));
    if (funcao === 'melee') return /arma|corpo a corpo|lamina|corte|perfuracao|concussao|empurrao|arremesso|critico|oleos|venenos/.test(txt);
    if (funcao === 'distancia') return /munic|alcance|distancia longa|disparo|flecha|ricochete|rastro/.test(txt);
    if (funcao === 'armadura') return /armadura|furtividade|dormir|resistencia|imunidade|exaustao|criticos sofridos|reducao|reduz|dano cortante/.test(txt);
    if (funcao === 'escudo') return /escudo|aparar|defletir|misseis magicos|empurra|reacao/.test(txt);
    if (funcao === 'foco') return /foco|magia|conjuracao|teletransporte|feiticaria|ki|necrotico|psiquic|escudo arcano|area/.test(txt);
    if (funcao === 'encantar') return m.id === 'veg_starwood' || m.id === 'geo_starstone' || m.id === 'metal_starmetal';
    return true;
  }

  // Elementos do bloco Receitas Descobertas
  var recBadgeEl = document.getElementById('receitas-desc-badge');
  var recNoteEl = document.getElementById('receitas-desc-note');
  var recFiltroEl = document.getElementById('receitas-desc-filtro');
  var recRarosListEl = document.getElementById('receitas-raros-list');
  var recRarosNotasWrap = document.getElementById('receitas-raros-notas-wrap');
  var recRarosNotasListEl = document.getElementById('receitas-raros-notas-list');
  var recFiltroStatus = 'todas';
  var recMagNomeEl = document.getElementById('rec-mag-nome');
  var recMagRarEl = document.getElementById('rec-mag-rar');
  var recMagNotaEl = document.getElementById('rec-mag-nota');
  var recMagAddBtn = document.getElementById('rec-mag-add-btn');
  var recMagListEl = document.getElementById('receitas-magicos-list');

  function getReceitaRaraNota(matId) {
    var v = receitasDescobertas && receitasDescobertas.raros ? receitasDescobertas.raros[matId] : null;
    return (v && typeof v === 'object' && typeof v.nota === 'string') ? v.nota : '';
  }

  function setReceitaRaraNota(matId, nota) {
    if (!matId || !isReceitaConhecida(matId)) return;
    receitasDescobertas.raros[matId] = { nota: String(nota || '').slice(0, 140) };
    saveReceitasDescobertas();
  }

  function renderReceitasDescobertas() {
    var rarosDb = todosMateriais().filter(function (m) { return m.tier === 'A' || m.tier === 'S'; });
    var conhecidasList = rarosDb.filter(function (m) { return isReceitaConhecida(m.id); });
    var conhecidas = conhecidasList.length;
    var qtdMag = (receitasDescobertas.magicos || []).length;
    if (recBadgeEl) {
      recBadgeEl.textContent = conhecidas + '/' + rarosDb.length + ' raros' + (qtdMag ? ' · ' + qtdMag + ' mág.' : '');
    }
    if (recNoteEl && state) {
      var prog = forjadorProgresso(state.nivelForjador, state.arquetipoForjador, state);
      recNoteEl.textContent = prog.melhorDosMelhores
        ? 'No 14º nível (O Melhor dos Melhores, p. 128) você já domina todas as receitas Tier A e S — use este registro para anotar origens e diagramas mágicos da campanha.'
        : 'Pelo Guia (p. 128), materiais Tier A e S exigem receitas secretas até o 14º nível. Marque abaixo quais você já descobriu na campanha.';
    }
    var q = normalizeSearch(recFiltroEl ? recFiltroEl.value : '');
    if (recRarosListEl) {
      recRarosListEl.innerHTML = '';
      var vis = rarosDb.filter(function (m) {
        var on = isReceitaConhecida(m.id);
        if (recFiltroStatus === 'descobertas' && !on) return false;
        if (recFiltroStatus === 'faltam' && on) return false;
        if (!q) return true;
        var nota = getReceitaRaraNota(m.id);
        return normalizeSearch(m.nome + ' ' + m.categoria + ' tier ' + m.tier + ' ' + nota).indexOf(q) !== -1;
      });
      if (!vis.length) {
        var p0 = document.createElement('p');
        p0.className = 'mao-obra-note';
        p0.textContent = recFiltroStatus === 'descobertas' && !conhecidas
          ? 'Nenhuma receita rara marcada ainda.'
          : 'Nenhum material raro bate com o filtro.';
        recRarosListEl.appendChild(p0);
      } else {
        vis.forEach(function (m) {
          var on = isReceitaConhecida(m.id);
          var nota = getReceitaRaraNota(m.id);
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'rec-pill' + (on ? ' is-known' : '');
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
          btn.title = on
            ? (nota ? 'Receita conhecida · ' + nota : 'Receita conhecida (clique para desmarcar)')
            : 'Clique para marcar como receita descoberta';
          var tb = document.createElement('span');
          tb.className = 'tier-badge';
          tb.setAttribute('data-tier', m.tier);
          tb.textContent = m.tier;
          btn.appendChild(tb);
          btn.appendChild(document.createTextNode(m.nome + (on && nota ? ' · ✎' : '')));
          btn.addEventListener('click', function () {
            toggleReceitaRara(m.id, '');
          });
          recRarosListEl.appendChild(btn);
        });
      }
    }
    if (recRarosNotasWrap && recRarosNotasListEl) {
      var notasVis = conhecidasList.filter(function (m) {
        if (!q) return true;
        var nota = getReceitaRaraNota(m.id);
        return normalizeSearch(m.nome + ' ' + m.categoria + ' tier ' + m.tier + ' ' + nota).indexOf(q) !== -1;
      });
      recRarosNotasWrap.hidden = !conhecidasList.length;
      recRarosNotasListEl.innerHTML = '';
      notasVis.forEach(function (m) {
        var card = document.createElement('div');
        card.className = 'forj-card';
        var head = document.createElement('div');
        head.className = 'forj-card-head';
        var title = document.createElement('span');
        title.className = 'forj-card-title';
        var tb = document.createElement('span');
        tb.className = 'tier-badge';
        tb.setAttribute('data-tier', m.tier);
        tb.textContent = m.tier;
        title.appendChild(tb);
        title.appendChild(document.createTextNode(m.nome));
        var rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'btn-remove';
        rmBtn.innerHTML = ICON_X;
        rmBtn.setAttribute('aria-label', 'Desmarcar receita ' + m.nome);
        rmBtn.addEventListener('click', function () {
          var prevNota = getReceitaRaraNota(m.id);
          toggleReceitaRara(m.id, '');
          showToast('Receita desmarcada: ' + m.nome, 'Desfazer', function () {
            if (!isReceitaConhecida(m.id)) toggleReceitaRara(m.id, prevNota);
          });
        });
        head.appendChild(title);
        head.appendChild(rmBtn);
        card.appendChild(head);
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'rec-nota-input';
        inp.maxLength = 140;
        inp.value = getReceitaRaraNota(m.id);
        inp.placeholder = 'Onde encontrou? (ex.: Forja anã, sessão 12)';
        inp.setAttribute('aria-label', 'Origem ou observação da receita de ' + m.nome);
        inp.addEventListener('input', function () {
          setReceitaRaraNota(m.id, inp.value);
        });
        inp.addEventListener('change', function () {
          setReceitaRaraNota(m.id, inp.value.trim());
          if (encDialogEl && encDialogEl.open) renderEnciclopedia();
        });
        card.appendChild(inp);
        recRarosNotasListEl.appendChild(card);
      });
    }
    if (recMagListEl) {
      recMagListEl.innerHTML = '';
      var mags = receitasDescobertas.magicos || [];
      if (!mags.length) {
        var pm = document.createElement('p');
        pm.className = 'mao-obra-note';
        pm.textContent = 'Nenhum diagrama de item mágico anotado ainda.';
        recMagListEl.appendChild(pm);
      } else {
        mags.forEach(function (it, idx) {
          var card = document.createElement('div');
          card.className = 'forj-card';
          var head = document.createElement('div');
          head.className = 'forj-card-head';
          var title = document.createElement('span');
          title.className = 'forj-card-title';
          title.textContent = it.nome;
          var meta = document.createElement('span');
          meta.className = 'forj-card-meta';
          meta.textContent = it.raridade || 'Raro';
          title.appendChild(meta);
          var rmBtn = document.createElement('button');
          rmBtn.type = 'button';
          rmBtn.className = 'btn-remove';
          rmBtn.innerHTML = ICON_X;
          rmBtn.setAttribute('aria-label', 'Remover diagrama ' + it.nome);
          rmBtn.addEventListener('click', function () {
            var rem = receitasDescobertas.magicos.splice(idx, 1)[0];
            saveReceitasDescobertas();
            renderReceitasDescobertas();
            showToast('Diagrama removido: ' + rem.nome, 'Desfazer', function () {
              receitasDescobertas.magicos.splice(idx, 0, rem);
              saveReceitasDescobertas();
              renderReceitasDescobertas();
            });
          });
          head.appendChild(title);
          head.appendChild(rmBtn);
          card.appendChild(head);
          if (it.nota) {
            var desc = document.createElement('p');
            desc.className = 'forj-card-desc';
            desc.textContent = it.nota;
            card.appendChild(desc);
          }
          recMagListEl.appendChild(card);
        });
      }
    }
  }

  if (recFiltroEl) recFiltroEl.addEventListener('input', renderReceitasDescobertas);
  Array.prototype.forEach.call(document.querySelectorAll('#receitas-desc-chips [data-recf]'), function (btn) {
    btn.addEventListener('click', function () {
      recFiltroStatus = btn.getAttribute('data-recf') || 'todas';
      Array.prototype.forEach.call(document.querySelectorAll('#receitas-desc-chips [data-recf]'), function (b) {
        var on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderReceitasDescobertas();
    });
  });
  if (recMagAddBtn) {
    recMagAddBtn.addEventListener('click', function () {
      var nome = (recMagNomeEl && recMagNomeEl.value ? recMagNomeEl.value : '').trim();
      if (!nome) { showToast('Informe o nome do diagrama mágico.'); return; }
      receitasDescobertas.magicos.push({
        id: Date.now().toString(36),
        nome: nome,
        raridade: recMagRarEl ? recMagRarEl.value : 'Raro',
        nota: (recMagNotaEl && recMagNotaEl.value ? recMagNotaEl.value : '').trim()
      });
      if (recMagNomeEl) recMagNomeEl.value = '';
      if (recMagNotaEl) recMagNotaEl.value = '';
      saveReceitasDescobertas();
      renderReceitasDescobertas();
      showToast('Diagrama mágico registrado: ' + nome);
    });
  }

  // Elementos da Enciclopédia / Explorador de Materiais
  var encDialogEl = document.getElementById('enciclo-dialog');
  var encOpenBtn = document.getElementById('enciclo-open-btn');
  var encCloseBtn = document.getElementById('enciclo-close');
  var encBuscaEl = document.getElementById('enc-busca');
  var encFuncaoEl = document.getElementById('enc-funcao');
  var encTierEl = document.getElementById('enc-tier');
  var encCatEl = document.getElementById('enc-cat');
  var encOrdemEl = document.getElementById('enc-ordem');
  var encCountEl = document.getElementById('enc-count');
  var encClearBtn = document.getElementById('enc-clear-btn');
  var encGridEl = document.getElementById('enc-grid');
  var encFlags = { leve: false, vivo: false, inf: false, conhecidas: false, carteira: false, estoque: false };

  function aplicarMaterialNaForja(mat) {
    if (!mat) return;
    var row = { materialId: mat.id, name: mat.nome, mult: String(mat.mult), tier: mat.tier };
    var slot = -1;
    for (var i = 0; i < state.materials.length; i++) {
      if (!state.materials[i].materialId && !state.materials[i].name) { slot = i; break; }
    }
    if (slot !== -1) state.materials[slot] = row;
    else if (state.materials.length < maxMaterials()) state.materials.push(row);
    else state.materials[state.materials.length - 1] = row;
    saveState();
    hydrateForm();
    setOficina('forja');
    if (encDialogEl && typeof encDialogEl.close === 'function') encDialogEl.close();
    showToast(mat.nome + ' (Tier ' + mat.tier + ') aplicado na Forja.');
  }

  function renderEnciclopedia() {
    if (!encGridEl) return;
    var q = normalizeSearch(encBuscaEl ? encBuscaEl.value : '');
    var fn = encFuncaoEl ? encFuncaoEl.value : 'todas';
    var tr = encTierEl ? encTierEl.value : '';
    var cat = encCatEl ? encCatEl.value : '';
    var ord = encOrdemEl ? encOrdemEl.value : 'tier-desc';

    // Custo de cada material no item montado agora na Forja (null sem item)
    var recursosEnc = {
      carteira: typeof carteira !== 'undefined' ? carteira : null,
      estoqueMateriais: typeof estoqueMateriais !== 'undefined' ? estoqueMateriais : []
    };
    var noItem = {};
    var temItemForja = false;
    todosMateriais().forEach(function (m) {
      var info = materialNoItemAtual(state, m, recursosEnc);
      noItem[m.id] = info;
      if (info) temItemForja = true;
    });
    var list = todosMateriais().filter(function (m) {
      if (tr && m.tier !== tr) return false;
      if (cat && m.categoria !== cat) return false;
      if (!materialBateFuncao(m, fn)) return false;
      if (encFlags.leve && m.pesoMult !== 0.5) return false;
      if (encFlags.vivo && !m.materialVivo) return false;
      if (encFlags.inf && m.dureza !== '∞') return false;
      if (encFlags.conhecidas) {
        if ((m.tier === 'A' || m.tier === 'S') && !isReceitaConhecida(m.id)) return false;
      }
      if (encFlags.carteira && temItemForja && !(noItem[m.id] && noItem[m.id].cabeCarteira)) return false;
      if (encFlags.estoque) {
        // Com item na Forja precisa cobrir o peso dele; sem item, basta ter algum kg
        var inf = noItem[m.id];
        if (inf) {
          if (!inf.temEstoque) return false;
        } else {
          var alvoEst = normalizeSearch(m.nome);
          var kgEst = (recursosEnc.estoqueMateriais || []).reduce(function (a, e) {
            return normalizeSearch(e.nome || '') === alvoEst ? a + num(e.kg, 0) : a;
          }, 0);
          if (!(kgEst > 0)) return false;
        }
      }
      if (q) {
        var blob = normalizeSearch(m.nome + ' ' + m.categoria + ' tier ' + m.tier + ' ' + (m.vantagens || '') + ' ' + (m.desvantagens || ''));
        if (blob.indexOf(q) === -1) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (ord === 'tier-asc') return (TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier)) || (a.mult - b.mult);
      if (ord === 'mult-asc') return (a.mult - b.mult) || (TIER_ORDER.indexOf(b.tier) - TIER_ORDER.indexOf(a.tier));
      if (ord === 'mult-desc') return (b.mult - a.mult) || (TIER_ORDER.indexOf(b.tier) - TIER_ORDER.indexOf(a.tier));
      if (ord === 'dur-desc') return ((DUREZA_RANK[b.dureza] || 0) - (DUREZA_RANK[a.dureza] || 0)) || (b.mult - a.mult);
      return (TIER_ORDER.indexOf(b.tier) - TIER_ORDER.indexOf(a.tier)) || (b.mult - a.mult);
    });

    if (encCountEl) {
      encCountEl.textContent = list.length + (list.length === 1 ? ' material encontrado' : ' materiais encontrados') +
        (encFlags.carteira && !temItemForja ? ' · monte um item na Forja (equipamento ou PDE) para usar "Cabe na minha Carteira"' : '');
    }
    if (encClearBtn) {
      var temFiltro = !!(q || (fn && fn !== 'todas') || tr || cat || encFlags.leve || encFlags.vivo || encFlags.inf || encFlags.conhecidas || encFlags.carteira || encFlags.estoque);
      encClearBtn.hidden = !temFiltro;
    }
    encGridEl.innerHTML = '';
    if (!list.length) {
      var p = document.createElement('p');
      p.className = 'mao-obra-note';
      p.textContent = 'Nenhum material corresponde aos filtros selecionados.';
      encGridEl.appendChild(p);
      return;
    }

    list.forEach(function (m) {
      var card = document.createElement('div');
      card.className = 'enc-card';
      var head = document.createElement('div');
      head.className = 'enc-card-head';

      var left = document.createElement('div');
      left.className = 'enc-card-title-wrap';
      var tb = document.createElement('span');
      tb.className = 'tier-badge';
      tb.setAttribute('data-tier', m.tier);
      tb.textContent = m.tier;
      var nm = document.createElement('strong');
      nm.textContent = m.nome;
      var meta = document.createElement('span');
      meta.className = 'forj-card-meta';
      meta.textContent = m.categoria + ' · ×' + m.mult + ' · ' + m.dureza + ' · ' + m.mod;
      left.appendChild(tb);
      left.appendChild(nm);
      if (m.editado) {
        var edTag = document.createElement('span');
        edTag.className = 'ed-badge-edited';
        edTag.textContent = 'Editado';
        left.appendChild(edTag);
      }
      left.appendChild(meta);

      var acts = document.createElement('div');
      acts.className = 'forj-card-actions';
      if (typeof isModoEditorAtivo === 'function' && isModoEditorAtivo() && !m.homebrew) {
        var edBtn = document.createElement('button');
        edBtn.type = 'button';
        edBtn.className = 'ed-pencil-btn' + (m.editado ? ' is-edited' : '');
        edBtn.title = 'Editar ' + m.nome + ' nesta mesa (Modo Editor)';
        edBtn.setAttribute('aria-label', 'Editar ' + m.nome);
        edBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg><span>Editar</span>';
        edBtn.addEventListener('click', function () {
          if (typeof abrirModalEditorItem === 'function') abrirModalEditorItem('materiais', m.id);
        });
        acts.appendChild(edBtn);
      }
      if (m.tier === 'A' || m.tier === 'S') {
        var known = isReceitaConhecida(m.id);
        var recBtn = document.createElement('button');
        recBtn.type = 'button';
        recBtn.className = 'btn-chip' + (known ? ' active' : '');
        recBtn.textContent = known ? '★ Conhecida' : '☆ Receita';
        recBtn.title = known ? 'Receita rara marcada como descoberta' : 'Marcar como receita descoberta';
        recBtn.addEventListener('click', function () { toggleReceitaRara(m.id, ''); });
        acts.appendChild(recBtn);
      }
      var compBtn = document.createElement('button');
      compBtn.type = 'button';
      compBtn.className = 'btn-ghost li-open-btn';
      compBtn.textContent = '+ Comparar';
      compBtn.title = 'Enviar material para o Comparador Lado a Lado';
      compBtn.addEventListener('click', function () {
        if (!state || !Array.isArray(state.compMats)) return;
        if (state.compMats.indexOf(m.id) !== -1) {
          showToast(m.nome + ' já está no Comparador.');
          return;
        }
        var slot = state.compMats.indexOf('');
        if (slot === -1) slot = 2;
        state.compMats[slot] = m.id;
        saveState();
        if (window._compMatCombos && window._compMatCombos[slot]) window._compMatCombos[slot]._sync();
        if (typeof renderCompMateriais === 'function') renderCompMateriais();
        showToast(m.nome + ' adicionado ao slot ' + (slot + 1) + ' do Comparador.');
      });
      acts.appendChild(compBtn);

      var useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'btn-ghost btn-strong li-open-btn';
      useBtn.textContent = 'Usar na Forja';
      useBtn.addEventListener('click', function () { aplicarMaterialNaForja(m); });
      acts.appendChild(useBtn);

      head.appendChild(left);
      head.appendChild(acts);
      card.appendChild(head);

      var tags = [];
      var infoItem = noItem[m.id];
      if (infoItem) {
        tags.push('No item atual: ' + fmtMoeda(infoItem.custoPo) + (infoItem.cabeCarteira ? '' : ' (falta ouro)'));
        if (infoItem.kgPrecisa != null && infoItem.kgTem > 0) {
          tags.push(infoItem.temEstoque ? 'Estoque cobre ' + fmtKg(infoItem.kgPrecisa) : 'Estoque: ' + fmtKg(infoItem.kgTem) + ' de ' + fmtKg(infoItem.kgPrecisa));
        }
      }
      if (typeof estoqueMateriais !== 'undefined' && Array.isArray(estoqueMateriais)) {
        var normM = normalizeSearch(m.nome);
        var kgMochila = estoqueMateriais.reduce(function (acc, entry) {
          return normalizeSearch(entry.nome || '') === normM ? acc + Math.max(0, num(entry.kg, 0)) : acc;
        }, 0);
        if (kgMochila > 0) tags.push('Mochila: ' + fmtKg(kgMochila));
      }
      if (m.pesoMult === 0.5) tags.push('Peso ÷2');
      if (m.pesoMult === 2) tags.push('Peso ×2');
      if (m.materialVivo) tags.push('Material Vivo');
      if (m.dureza === '∞') tags.push('Indestrutível');
      if (m.forcaPesado) tags.push('Pesado (+2 FOR)');
      if (m.id === 'veg_starwood') tags.push('Encantar: Raro');
      if (m.id === 'geo_starstone') tags.push('Encantar: Muito Raro');
      if (m.id === 'metal_starmetal') tags.push('Encantar: Lendário');
      if (tags.length) {
        var tRow = document.createElement('div');
        tRow.className = 'enc-tags';
        tags.forEach(function (tg) {
          var sp = document.createElement('span');
          sp.className = 'enc-tag';
          sp.textContent = tg;
          tRow.appendChild(sp);
        });
        card.appendChild(tRow);
      }

      if (m.vantagens) {
        var pv = document.createElement('p');
        pv.className = 'enc-desc';
        pv.textContent = '+ ' + m.vantagens;
        card.appendChild(pv);
      }
      if (m.desvantagens) {
        var pd = document.createElement('p');
        pd.className = 'enc-desc enc-desc-neg';
        pd.textContent = '− ' + m.desvantagens;
        card.appendChild(pd);
      }
      var notaRec = isReceitaConhecida(m.id) ? getReceitaRaraNota(m.id) : '';
      if (notaRec) {
        var pn = document.createElement('p');
        pn.className = 'enc-desc enc-desc-nota';
        pn.textContent = 'Receita: ' + notaRec;
        card.appendChild(pn);
      }
      encGridEl.appendChild(card);
    });
  }

  if (encOpenBtn && encDialogEl) {
    encOpenBtn.addEventListener('click', function () {
      renderEnciclopedia();
      if (typeof encDialogEl.showModal === 'function') encDialogEl.showModal();
      else encDialogEl.setAttribute('open', '');
      if (encBuscaEl) setTimeout(function () { encBuscaEl.focus(); }, 20);
    });
    encDialogEl.addEventListener('close', function () {
      if (encOpenBtn && encOpenBtn.offsetParent !== null) encOpenBtn.focus();
    });
  }
  if (encClearBtn) {
    encClearBtn.addEventListener('click', function () {
      if (encBuscaEl) encBuscaEl.value = '';
      if (encFuncaoEl) encFuncaoEl.value = 'todas';
      if (encTierEl) encTierEl.value = '';
      if (encCatEl) encCatEl.value = '';
      if (encOrdemEl) encOrdemEl.value = 'tier-desc';
      encFlags = { leve: false, vivo: false, inf: false, conhecidas: false, carteira: false, estoque: false };
      Array.prototype.forEach.call(document.querySelectorAll('#enc-flags [data-encflag]'), function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      renderEnciclopedia();
      if (encBuscaEl) encBuscaEl.focus();
    });
  }
  if (encCloseBtn && encDialogEl) {
    encCloseBtn.addEventListener('click', function () {
      if (typeof encDialogEl.close === 'function') encDialogEl.close();
      else encDialogEl.removeAttribute('open');
    });
    encDialogEl.addEventListener('click', function (ev) {
      if (ev.target === encDialogEl && typeof encDialogEl.close === 'function') encDialogEl.close();
    });
  }

  [encBuscaEl, encFuncaoEl, encTierEl, encCatEl, encOrdemEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', renderEnciclopedia);
  });
  Array.prototype.forEach.call(document.querySelectorAll('#enc-flags [data-encflag]'), function (btn) {
    btn.addEventListener('click', function () {
      var k = btn.getAttribute('data-encflag');
      encFlags[k] = !encFlags[k];
      btn.classList.toggle('active', encFlags[k]);
      btn.setAttribute('aria-pressed', encFlags[k] ? 'true' : 'false');
      renderEnciclopedia();
    });
  });

  renderReceitasDescobertas();
