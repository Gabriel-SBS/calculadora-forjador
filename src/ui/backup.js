  // Backup completo (.json) no rodapé
  var backupExportBtn = document.getElementById('backup-export-btn');
  var backupImportBtn = document.getElementById('backup-import-btn');
  var backupFileInput = document.getElementById('backup-file-input');

  if (backupExportBtn) {
    backupExportBtn.addEventListener('click', function () {
      var payload = {
        app: APP_ID,
        v: APP_LINK_V,
        exportadoEm: new Date().toISOString(),
        state: state,
        lista: lista,
        estoqueRamos: estoqueRamos,
        estoquePolvora: estoquePolvora,
        favoritos: favoritos,
        manutGrupo: manutGrupo,
        estoqueMateriais: estoqueMateriais,
        carteira: carteira,
        itensDurabilidade: itensDurabilidade,
        usosDescanso: usosDescanso,
        receitasDescobertas: typeof receitasDescobertas !== 'undefined' ? receitasDescobertas : { raros: {}, magicos: [] },
        homebrewEquips: HOMEBREW_EQUIPS,
        homebrewMateriais: HOMEBREW_MATERIALS.map(function (m) {
          return {
            id: m.id, nome: m.nome, categoria: m.categoria, tier: m.tier,
            mult: m.mult, mod: m.mod, dureza: m.dureza, vantagens: m.vantagens || '',
            desvantagens: m.desvantagens || '', pesoMult: m.pesoMult || 1,
            materialVivo: !!m.materialVivo, forcaPesado: !!m.forcaPesado, homebrew: true
          };
        })
      };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'calculadora-forjador-backup.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast('Backup completo exportado em JSON.');
    });
  }

  if (backupImportBtn && backupFileInput) {
    backupImportBtn.addEventListener('click', function () { backupFileInput.click(); });
    backupFileInput.addEventListener('change', function () {
      var file = backupFileInput.files && backupFileInput.files[0];
      backupFileInput.value = '';
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(String(reader.result || ''));
          if (!data || typeof data !== 'object' || data.app !== APP_ID) {
            showToast('Este arquivo não é um backup válido da Calculadora do Forjador.');
            return;
          }
          if (data.state && typeof data.state === 'object') {
            state = mergeEstado(data.state);
            saveState();
          }
          if (Array.isArray(data.lista)) {
            lista = data.lista;
            salvarLista();
          }
          if (data.estoqueRamos && typeof data.estoqueRamos === 'object') {
            estoqueRamos = Object.assign(estoqueRamosVazio(), data.estoqueRamos);
            saveEstoqueRamos();
            renderEstoqueRamos();
          }
          if (typeof data.estoquePolvora === 'number' && isFinite(data.estoquePolvora)) {
            estoquePolvora = Math.max(0, Math.floor(data.estoquePolvora));
            saveEstoquePolvora();
            renderEstoquePolvora(0);
          }
          if (Array.isArray(data.favoritos)) {
            favoritos = data.favoritos;
            saveFavoritos();
            renderFavoritos();
          }
          if (Array.isArray(data.manutGrupo)) {
            manutGrupo = data.manutGrupo;
            saveManutGrupo();
            renderManutGrupo();
          }
          if (Array.isArray(data.estoqueMateriais)) {
            estoqueMateriais = data.estoqueMateriais;
            saveEstoqueMateriais();
            renderEstoqueMateriais();
          }
          if (data.carteira && typeof data.carteira === 'object') {
            carteira = {
              po: Math.max(0, Math.floor(num(data.carteira.po, 0))),
              pp: Math.max(0, Math.floor(num(data.carteira.pp, 0))),
              pc: Math.max(0, Math.floor(num(data.carteira.pc, 0))),
              hist: Array.isArray(data.carteira.hist) ? data.carteira.hist.slice(0, 8) : []
            };
            saveCarteira();
            renderCarteira();
          }
          if (Array.isArray(data.itensDurabilidade)) {
            itensDurabilidade = data.itensDurabilidade;
            saveDurabilidade();
            renderDurabilidade();
          }
          if (data.usosDescanso && typeof data.usosDescanso === 'object') {
            usosDescanso = data.usosDescanso;
            saveUsosDescanso();
            renderEconomiaForjador();
          }
          if (data.receitasDescobertas && typeof data.receitasDescobertas === 'object' && typeof receitasDescobertas !== 'undefined') {
            receitasDescobertas = {
              raros: (data.receitasDescobertas.raros && typeof data.receitasDescobertas.raros === 'object') ? data.receitasDescobertas.raros : {},
              magicos: Array.isArray(data.receitasDescobertas.magicos) ? data.receitasDescobertas.magicos : []
            };
            if (typeof saveReceitasDescobertas === 'function') saveReceitasDescobertas();
            if (typeof renderReceitasDescobertas === 'function') renderReceitasDescobertas();
          }
          if (Array.isArray(data.homebrewEquips)) {
            HOMEBREW_EQUIPS.length = 0;
            data.homebrewEquips.forEach(function (e) { if (e && e.nome) HOMEBREW_EQUIPS.push(e); });
            saveHomebrewEquips();
            renderHomebrewEquips();
          }
          if (Array.isArray(data.homebrewMateriais)) {
            HOMEBREW_MATERIALS.length = 0;
            data.homebrewMateriais.forEach(function (m) {
              if (!m || !m.nome) return;
              prepareMaterialBlob(m);
              HOMEBREW_MATERIALS.push(m);
            });
            saveHomebrewMaterials();
            renderHomebrewMaterials();
          }
          hydrateForm();
          renderLista();
          renderForjadorRef();
          showToast('Backup restaurado com sucesso.');
        } catch (e) {
          showToast('Não foi possível ler o arquivo de backup.');
        }
      };
      reader.readAsText(file);
    });
  }

