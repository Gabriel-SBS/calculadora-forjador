  // Camada de Múltiplos Perfis e Mesas (v9.0): inventário de chaves em 3 níveis,
  // índice + gavetas, troca segura em duas etapas, diagnóstico e simulador de migração.
  var INDICE_PERFIS_KEY = 'forjador-indice-v1';
  var TROCA_LOCK_KEY = 'forjador-troca-lock-v1';
  var LIXEIRA_PERFIL_KEY = 'forjador-lixeira-v1';
  var MAX_PERFIS = 12;
  var MAX_MESAS = 6;

  var PERFIL_CORES = [
    { id: 'ouro',      label: 'Ouro',      hex: '#d9a441' },
    { id: 'rubi',      label: 'Rubi',      hex: '#d94f57' },
    { id: 'esmeralda', label: 'Esmeralda', hex: '#3fb37f' },
    { id: 'safira',    label: 'Safira',    hex: '#4d8ee6' },
    { id: 'ametista',  label: 'Ametista',  hex: '#a569e8' },
    { id: 'obsidiana', label: 'Obsidiana', hex: '#9aa0a8' }
  ];

  var CHAVES_PERFIL = [
    { key: 'forjador-calc-v5', secao: 'state', label: 'Configuração da calculadora' },
    { key: 'forjador-carteira-v1', secao: 'carteira', label: 'Carteira (PO / PP / PC)' },
    { key: 'forjador-lista-v1', secao: 'lista', label: 'Lista da sessão' },
    { key: 'forjador-estoque-mat-v1', secao: 'estoqueMateriais', label: 'Estoque de Matéria-Prima' },
    { key: 'forjador-durabilidade-v1', secao: 'itensDurabilidade', label: 'Durabilidade / Arsenal' },
    { key: 'forjador-receitas-v1', secao: 'receitasDescobertas', label: 'Receitas Descobertas' },
    { key: 'forjador-favoritos-v1', secao: 'favoritos', label: 'Projetos Favoritos' },
    { key: 'forjador-manut-v1', secao: 'manutGrupo', label: 'Manutenção Diária' },
    { key: 'forjador-ramos-estoque-v1', secao: 'estoqueRamos', label: 'Estoque dos 8 Ramos' },
    { key: 'forjador-polvora-estoque-v1', secao: 'estoquePolvora', label: 'Estoque de Pólvora' },
    { key: 'forjador-usos-v1', secao: 'usosDescanso', label: 'Usos por Descanso Longo' },
    { key: 'forjador-sintonizacao-v1', secao: 'itensSintonizados', label: 'Itens Mágicos Sintonizados' },
    { key: 'forjador-notas-v1', secao: 'notasOficina', label: 'Caderno da Oficina' },
    { key: 'forjador-cartao-autor-v1', secao: 'cartaoAutor', label: 'Assinatura do Cartão' },
    { key: 'forjador-oficina', secao: 'oficina', label: 'Aba ativa' },
    // Fica na gaveta do perfil: se fosse do navegador, restaurar no Tharion
    // poderia trazer a foto que o Jordan salvou por último.
    { key: 'forjador-autosnapshot-v1', secao: 'pontoRecuperacao', label: 'Ponto de Recuperação' },
    { key: 'forjador-sessao-ativa-v1', secao: 'sessaoAtiva', label: 'Sessão em andamento' },
    { key: 'forjador-diario-v1', secao: 'diario', label: 'Diário de Campanha' },
    { key: 'forjador-projeto-a-v1', secao: 'projetoA', label: 'Projeto A do Comparador' }
  ];
  var CHAVES_SO_DO_PROPRIO_PERFIL = ['forjador-autosnapshot-v1', 'forjador-sessao-ativa-v1'];

  var CHAVES_MESA = [
    { key: 'forjador-regras-casa-v1', secao: 'regrasCasa', label: 'Regras da Casa da mesa' },
    { key: 'forjador-homebrew-mats-v1', secao: 'homebrewMateriais', label: 'Materiais Homebrew' },
    { key: 'forjador-homebrew-equips-v1', secao: 'homebrewEquips', label: 'Equipamentos Homebrew' },
    { key: 'forjador-editor-v1', secao: 'editorOverrides', label: 'Modo Editor do Catálogo' }
  ];

  var CHAVES_NAVEGADOR = [
    { key: 'forjador-cartao-estilo-v1', label: 'Estilo do Cartão PNG' },
    { key: 'forjador-cartao-efeitos-v1', label: 'Efeitos do Cartão PNG' },
    { key: 'forjador-cartao-icone-v1', label: 'Ícone do Cartão PNG' },
    { key: 'forjador-cartao-cor-v1', label: 'Cor do Cartão PNG' },
    { key: 'forjador-modo-forja', label: 'Animação de partículas' },
    { key: 'forjador-ultimo-backup-v1', label: 'Data do último backup' },
    { key: 'forjador-novidades-visto', label: 'Versão vista em Novidades' },
    { key: 'forjador-editor-ativo-v1', label: 'Modo Editor na Enciclopédia' },
    { key: INDICE_PERFIS_KEY, label: 'Índice de Perfis e Mesas' },
    { key: TROCA_LOCK_KEY, label: 'Marcador de troca segura' },
    { key: LIXEIRA_PERFIL_KEY, label: 'Último personagem excluído' },
    { key: 'tema', label: 'Tema (claro / escuro)' }
  ];

  // Mantido para compatibilidade com diagnósticos e testes da v8.9
  var CHAVES_GLOBAIS = CHAVES_MESA.concat(CHAVES_NAVEGADOR);

  function _stGet(st, key) {
    if (!st) return null;
    try {
      if (typeof st.getItem === 'function') return st.getItem(key);
      return key in st ? st[key] : null;
    } catch (e) { return null; }
  }

  function _stSet(st, key, val) {
    if (!st) return false;
    try {
      if (typeof st.setItem === 'function') st.setItem(key, val);
      else st[key] = val;
      return true;
    } catch (e) { return false; }
  }

  function _stRemove(st, key) {
    if (!st) return;
    try {
      if (typeof st.removeItem === 'function') st.removeItem(key);
      else delete st[key];
    } catch (e) {}
  }

  function gavetaPerfilKey(id) { return 'forjador-perfil-' + id + '-v1'; }
  function gavetaMesaKey(id) { return 'forjador-mesa-' + id + '-v1'; }

  function corPerfilHex(corId) {
    for (var i = 0; i < PERFIL_CORES.length; i++) {
      if (PERFIL_CORES[i].id === corId) return PERFIL_CORES[i].hex;
    }
    return PERFIL_CORES[0].hex;
  }

  function extrairChavesAtivas(st, listaChaves) {
    var out = {};
    (listaChaves || []).forEach(function (def) {
      var v = _stGet(st, def.key);
      if (v != null) out[def.key] = v;
    });
    return out;
  }

  function aplicarChavesAtivas(st, mapa, listaChaves) {
    var dados = mapa && typeof mapa === 'object' ? mapa : {};
    (listaChaves || []).forEach(function (def) {
      if (def.key in dados && dados[def.key] != null) {
        _stSet(st, def.key, String(dados[def.key]));
      } else {
        _stRemove(st, def.key);
      }
    });
  }

  function lerIndicePerfis(st) {
    var raw = _stGet(st, INDICE_PERFIS_KEY);
    if (!raw) return null;
    try {
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object' || !Array.isArray(obj.perfis) || !obj.perfis.length) return null;
      if (!Array.isArray(obj.mesas) || !obj.mesas.length) {
        obj.mesas = [{ id: 'mesa_principal', nome: 'Mesa Principal', criadaEm: new Date().toISOString() }];
      }
      obj.perfis.forEach(function (p) {
        if (!p.mesaId) p.mesaId = obj.mesas[0].id;
        if (!p.cor) p.cor = 'ouro';
      });
      var temAtivo = obj.perfis.some(function (p) { return p.id === obj.perfilAtivoId; });
      if (!temAtivo) obj.perfilAtivoId = obj.perfis[0].id;
      var perfilAtivo = obj.perfis.filter(function (p) { return p.id === obj.perfilAtivoId; })[0];
      obj.mesaAtivaId = perfilAtivo ? perfilAtivo.mesaId : obj.mesas[0].id;
      return obj;
    } catch (e) { return null; }
  }

  function gravarIndicePerfis(st, indice) {
    return _stSet(st, INDICE_PERFIS_KEY, JSON.stringify(indice));
  }

  function criarIndiceInicial(st) {
    var existente = lerIndicePerfis(st);
    if (existente) return { indice: existente, migrado: false };
    var nome = 'Forjador Principal';
    var nv = 1;
    var arq = 'geral';
    var rawState = _stGet(st, 'forjador-calc-v5');
    if (rawState) {
      try {
        var parsed = JSON.parse(rawState);
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.nomePersonagem === 'string' && parsed.nomePersonagem.trim()) {
            nome = parsed.nomePersonagem.trim().slice(0, 60);
          }
          nv = Math.max(1, Math.min(20, Math.floor(num(parsed.nivelForjador, 1))));
          if (typeof parsed.arquetipoForjador === 'string' && parsed.arquetipoForjador) {
            arq = parsed.arquetipoForjador;
          }
        }
      } catch (e) {}
    }
    var agora = new Date().toISOString();
    var indice = {
      v: 1,
      perfilAtivoId: 'perfil_principal',
      mesaAtivaId: 'mesa_principal',
      mesas: [
        { id: 'mesa_principal', nome: 'Mesa Principal', criadaEm: agora }
      ],
      perfis: [
        {
          id: 'perfil_principal',
          mesaId: 'mesa_principal',
          nome: nome,
          cor: 'ouro',
          nivel: nv,
          arquetipo: arq,
          criadoEm: agora,
          atualizadoEm: agora
        }
      ]
    };
    gravarIndicePerfis(st, indice);
    return { indice: indice, migrado: true };
  }

  function recuperarTrocaInterrompida(st) {
    var rawLock = _stGet(st, TROCA_LOCK_KEY);
    if (!rawLock) return { recuperado: false };
    try {
      var lock = JSON.parse(rawLock);
      if (lock && lock.destinoPerfilId) {
        var indice = lerIndicePerfis(st);
        if (indice) {
          var destino = indice.perfis.filter(function (p) { return p.id === lock.destinoPerfilId; })[0];
          if (destino) {
            var rawDest = _stGet(st, gavetaPerfilKey(destino.id));
            if (rawDest) {
              aplicarChavesAtivas(st, JSON.parse(rawDest), CHAVES_PERFIL);
              indice.perfilAtivoId = destino.id;
              if (lock.destinoMesaId && lock.destinoMesaId !== lock.origemMesaId) {
                var rawMesa = _stGet(st, gavetaMesaKey(lock.destinoMesaId));
                if (rawMesa) aplicarChavesAtivas(st, JSON.parse(rawMesa), CHAVES_MESA);
                indice.mesaAtivaId = lock.destinoMesaId;
              }
              gravarIndicePerfis(st, indice);
            }
          }
        }
      }
    } catch (e) {}
    _stRemove(st, TROCA_LOCK_KEY);
    return { recuperado: true };
  }

  function executarTrocaPerfil(st, destinoPerfilId) {
    var indice = lerIndicePerfis(st);
    if (!indice) return { ok: false, erro: 'Índice de perfis não encontrado.' };
    if (indice.perfilAtivoId === destinoPerfilId) return { ok: true, jaAtivo: true, indice: indice };
    var destino = null;
    for (var i = 0; i < indice.perfis.length; i++) {
      if (indice.perfis[i].id === destinoPerfilId) { destino = indice.perfis[i]; break; }
    }
    if (!destino) return { ok: false, erro: 'Perfil de destino não encontrado.' };

    var origemId = indice.perfilAtivoId;
    var origemMesaId = indice.mesaAtivaId;
    var destinoMesaId = destino.mesaId || indice.mesas[0].id;

    // 1) Marca troca em andamento (proteção contra queda no meio)
    _stSet(st, TROCA_LOCK_KEY, JSON.stringify({
      ts: new Date().toISOString(),
      origemPerfilId: origemId,
      destinoPerfilId: destinoPerfilId,
      origemMesaId: origemMesaId,
      destinoMesaId: destinoMesaId
    }));

    // 2) Salva o perfil atual na gaveta dele
    var dadosOrigem = extrairChavesAtivas(st, CHAVES_PERFIL);
    _stSet(st, gavetaPerfilKey(origemId), JSON.stringify(dadosOrigem));

    // Se trocou de mesa, salva a mesa atual na gaveta dela
    if (destinoMesaId !== origemMesaId) {
      var dadosMesaOrigem = extrairChavesAtivas(st, CHAVES_MESA);
      _stSet(st, gavetaMesaKey(origemMesaId), JSON.stringify(dadosMesaOrigem));
    }

    // 3) Carrega a gaveta do destino nas chaves ativas
    var rawDest = _stGet(st, gavetaPerfilKey(destinoPerfilId));
    var dadosDest = {};
    if (rawDest) {
      try { dadosDest = JSON.parse(rawDest) || {}; } catch (e) { dadosDest = {}; }
    }
    aplicarChavesAtivas(st, dadosDest, CHAVES_PERFIL);

    // Se trocou de mesa, carrega a gaveta da mesa de destino
    if (destinoMesaId !== origemMesaId) {
      var rawMesaDest = _stGet(st, gavetaMesaKey(destinoMesaId));
      var dadosMesaDest = {};
      if (rawMesaDest) {
        try { dadosMesaDest = JSON.parse(rawMesaDest) || {}; } catch (e) { dadosMesaDest = {}; }
      }
      aplicarChavesAtivas(st, dadosMesaDest, CHAVES_MESA);
    }

    // 4) Atualiza o índice e remove o marcador de lock
    indice.perfilAtivoId = destinoPerfilId;
    indice.mesaAtivaId = destinoMesaId;
    destino.atualizadoEm = new Date().toISOString();
    gravarIndicePerfis(st, indice);
    _stRemove(st, TROCA_LOCK_KEY);

    return { ok: true, trocouMesa: destinoMesaId !== origemMesaId, destino: destino, indice: indice };
  }

  // Lê um evento 'storage' vindo de outra aba e diz se ela começou ou concluiu
  // uma troca de perfil. A troca grava o lock antes de mexer nas chaves ativas,
  // então quem ouve o lock congela a aba antes de receber os dados do outro personagem.
  function eventoIndicaTrocaDePerfil(key, oldValue, newValue) {
    if (key === TROCA_LOCK_KEY) return newValue != null;
    if (key !== INDICE_PERFIS_KEY || oldValue == null || newValue == null) return false;
    try {
      var antes = JSON.parse(oldValue);
      var depois = JSON.parse(newValue);
      if (!antes || !depois || !antes.perfilAtivoId) return false;
      return antes.perfilAtivoId !== depois.perfilAtivoId;
    } catch (e) { return false; }
  }

  function criarNovoPerfilNoStorage(st, opts) {
    var indice = lerIndicePerfis(st) || criarIndiceInicial(st).indice;
    if (indice.perfis.length >= MAX_PERFIS) {
      return { ok: false, erro: 'Limite de ' + MAX_PERFIS + ' personagens atingido. Exclua um antigo antes de criar outro.' };
    }
    var o = opts || {};
    var nome = (typeof o.nome === 'string' && o.nome.trim()) ? o.nome.trim().slice(0, 60) : ('Personagem ' + (indice.perfis.length + 1));
    var mesaId = o.mesaId || indice.mesaAtivaId || indice.mesas[0].id;
    var cor = PERFIL_CORES.some(function (c) { return c.id === o.cor; }) ? o.cor : PERFIL_CORES[indice.perfis.length % PERFIL_CORES.length].id;
    var id = 'perf_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
    var agora = new Date().toISOString();

    var gavetaDados = {};
    var nv = 1;
    var arq = 'geral';
    if (o.duplicarDeId) {
      var srcDados = o.duplicarDeId === indice.perfilAtivoId
        ? extrairChavesAtivas(st, CHAVES_PERFIL)
        : (function () {
          try { return JSON.parse(_stGet(st, gavetaPerfilKey(o.duplicarDeId)) || '{}'); } catch (e) { return {}; }
        })();
      gavetaDados = Object.assign({}, srcDados);
      CHAVES_SO_DO_PROPRIO_PERFIL.forEach(function (k) { delete gavetaDados[k]; });
      if (gavetaDados['forjador-calc-v5']) {
        try {
          var stObj = JSON.parse(gavetaDados['forjador-calc-v5']);
          stObj.nomePersonagem = nome;
          nv = Math.max(1, Math.min(20, Math.floor(num(stObj.nivelForjador, 1))));
          arq = stObj.arquetipoForjador || 'geral';
          gavetaDados['forjador-calc-v5'] = JSON.stringify(stObj);
        } catch (e) {}
      }
    } else if (o.dadosIniciais && typeof o.dadosIniciais === 'object') {
      // Vindo de backup ou link: o nome escolhido vale também dentro do estado
      gavetaDados = Object.assign({}, o.dadosIniciais);
      CHAVES_SO_DO_PROPRIO_PERFIL.forEach(function (k) { delete gavetaDados[k]; });
      try {
        var stIni = JSON.parse(gavetaDados['forjador-calc-v5'] || '{}') || {};
        stIni.nomePersonagem = nome;
        nv = Math.max(1, Math.min(20, Math.floor(num(stIni.nivelForjador, 1))));
        arq = stIni.arquetipoForjador || 'geral';
        gavetaDados['forjador-calc-v5'] = JSON.stringify(stIni);
      } catch (e) {}
    } else {
      var baseState = typeof estadoPadrao === 'function' ? estadoPadrao() : { nivelForjador: 1, arquetipoForjador: 'geral' };
      baseState.nomePersonagem = nome;
      gavetaDados['forjador-calc-v5'] = JSON.stringify(baseState);
    }

    _stSet(st, gavetaPerfilKey(id), JSON.stringify(gavetaDados));
    var novo = {
      id: id,
      mesaId: mesaId,
      nome: nome,
      cor: cor,
      nivel: nv,
      arquetipo: arq,
      criadoEm: agora,
      atualizadoEm: agora
    };
    indice.perfis.push(novo);
    gravarIndicePerfis(st, indice);
    return { ok: true, perfil: novo, indice: indice };
  }

  function criarNovaMesaNoStorage(st, opts) {
    var indice = lerIndicePerfis(st) || criarIndiceInicial(st).indice;
    if (indice.mesas.length >= MAX_MESAS) {
      return { ok: false, erro: 'Limite de ' + MAX_MESAS + ' mesas atingido.' };
    }
    var o = opts || {};
    var nome = (typeof o.nome === 'string' && o.nome.trim()) ? o.nome.trim().slice(0, 60) : ('Mesa ' + (indice.mesas.length + 1));
    var id = 'mesa_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
    var mesa = { id: id, nome: nome, criadaEm: new Date().toISOString() };
    var dadosMesa = {};
    if (o.dados && typeof o.dados === 'object') {
      dadosMesa = Object.assign({}, o.dados);
    } else if (o.copiarAtual) {
      dadosMesa = extrairChavesAtivas(st, CHAVES_MESA);
    }
    _stSet(st, gavetaMesaKey(id), JSON.stringify(dadosMesa));
    indice.mesas.push(mesa);
    gravarIndicePerfis(st, indice);
    return { ok: true, mesa: mesa, indice: indice };
  }

  function excluirPerfilNoStorage(st, id) {
    var indice = lerIndicePerfis(st);
    if (!indice) return { ok: false, erro: 'Índice não encontrado.' };
    if (indice.perfis.length <= 1) return { ok: false, erro: 'Não é possível excluir o único personagem restante.' };
    var idx = -1;
    for (var i = 0; i < indice.perfis.length; i++) {
      if (indice.perfis[i].id === id) { idx = i; break; }
    }
    if (idx === -1) return { ok: false, erro: 'Personagem não encontrado.' };

    // Se for o perfil ativo, troca primeiro para o primeiro outro disponível
    var eraAtivo = indice.perfilAtivoId === id;
    if (eraAtivo) {
      var substituto = indice.perfis[idx === 0 ? 1 : 0];
      var resTroca = executarTrocaPerfil(st, substituto.id);
      if (!resTroca.ok) return resTroca;
      indice = resTroca.indice;
    }

    var removido = indice.perfis.filter(function (p) { return p.id === id; })[0];
    var gavetaBackup = _stGet(st, gavetaPerfilKey(id));
    // A lixeira guarda só o último excluído: é o que dá para desfazer mesmo depois
    // de o aviso sumir ou de a página recarregar.
    _stSet(st, LIXEIRA_PERFIL_KEY, JSON.stringify({
      excluidoEm: new Date().toISOString(),
      perfil: removido,
      gaveta: gavetaBackup || '{}'
    }));
    indice.perfis = indice.perfis.filter(function (p) { return p.id !== id; });
    _stRemove(st, gavetaPerfilKey(id));
    gravarIndicePerfis(st, indice);
    return { ok: true, eraAtivo: eraAtivo, removido: removido, gavetaBackup: gavetaBackup, indice: indice };
  }

  function lerLixeiraPerfil(st) {
    try {
      var obj = JSON.parse(_stGet(st, LIXEIRA_PERFIL_KEY) || 'null');
      if (obj && obj.perfil && obj.perfil.id) return obj;
    } catch (e) {}
    return null;
  }

  function restaurarPerfilExcluido(st) {
    var lix = lerLixeiraPerfil(st);
    if (!lix) return { ok: false, erro: 'Nenhum personagem excluído para restaurar.' };
    var indice = lerIndicePerfis(st) || criarIndiceInicial(st).indice;
    if (indice.perfis.length >= MAX_PERFIS) {
      return { ok: false, erro: 'Limite de ' + MAX_PERFIS + ' personagens atingido. Exclua outro antes de restaurar.' };
    }
    var perfil = Object.assign({}, lix.perfil);
    if (indice.perfis.some(function (p) { return p.id === perfil.id; })) {
      perfil.id = 'perf_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
    }
    if (!indice.mesas.some(function (m) { return m.id === perfil.mesaId; })) {
      perfil.mesaId = indice.mesaAtivaId || indice.mesas[0].id;
    }
    _stSet(st, gavetaPerfilKey(perfil.id), typeof lix.gaveta === 'string' ? lix.gaveta : JSON.stringify(lix.gaveta || {}));
    indice.perfis.push(perfil);
    gravarIndicePerfis(st, indice);
    _stRemove(st, LIXEIRA_PERFIL_KEY);
    return { ok: true, perfil: perfil, indice: indice };
  }

  // Lê e grava o forjador-calc-v5 de um perfil, esteja ele ativo (chave solta) ou na gaveta
  function _editarEstadoDoPerfil(st, indice, id, fn) {
    if (id === indice.perfilAtivoId) {
      try {
        var atual = JSON.parse(_stGet(st, 'forjador-calc-v5') || '{}') || {};
        fn(atual);
        _stSet(st, 'forjador-calc-v5', JSON.stringify(atual));
      } catch (e) {}
      return;
    }
    try {
      var gaveta = JSON.parse(_stGet(st, gavetaPerfilKey(id)) || '{}') || {};
      var est = JSON.parse(gaveta['forjador-calc-v5'] || '{}') || {};
      fn(est);
      gaveta['forjador-calc-v5'] = JSON.stringify(est);
      _stSet(st, gavetaPerfilKey(id), JSON.stringify(gaveta));
    } catch (e) {}
  }

  function _acharPerfil(indice, id) {
    for (var i = 0; i < indice.perfis.length; i++) if (indice.perfis[i].id === id) return indice.perfis[i];
    return null;
  }

  // Renomear e trocar a cor. O nome também vai para o estado do personagem,
  // que é o que aparece no campo "Personagem", no Cartão e na Ficha .md.
  function atualizarPerfilNoStorage(st, id, campos) {
    var indice = lerIndicePerfis(st);
    if (!indice) return { ok: false, erro: 'Índice não encontrado.' };
    var perfil = _acharPerfil(indice, id);
    if (!perfil) return { ok: false, erro: 'Personagem não encontrado.' };
    var c = campos || {};
    if (typeof c.nome === 'string') {
      var nome = c.nome.trim().slice(0, 60);
      if (!nome) return { ok: false, erro: 'O nome não pode ficar vazio.' };
      perfil.nome = nome;
      _editarEstadoDoPerfil(st, indice, id, function (est) { est.nomePersonagem = nome; });
    }
    if (typeof c.cor === 'string' && PERFIL_CORES.some(function (x) { return x.id === c.cor; })) {
      perfil.cor = c.cor;
    }
    perfil.atualizadoEm = new Date().toISOString();
    gravarIndicePerfis(st, indice);
    return { ok: true, perfil: perfil, indice: indice };
  }

  // Copia nome, nível e arquétipo do estado ativo para o índice, para o seletor
  // mostrar o que está na tela. Roda antes de trocar e quando o nome muda.
  function sincronizarMetaPerfilAtivo(st) {
    var indice = lerIndicePerfis(st);
    if (!indice) return null;
    var perfil = _acharPerfil(indice, indice.perfilAtivoId);
    if (!perfil) return null;
    try {
      var est = JSON.parse(_stGet(st, 'forjador-calc-v5') || '{}') || {};
      if (typeof est.nomePersonagem === 'string' && est.nomePersonagem.trim()) perfil.nome = est.nomePersonagem.trim().slice(0, 60);
      perfil.nivel = Math.max(1, Math.min(20, Math.floor(num(est.nivelForjador, perfil.nivel || 1))));
      if (typeof est.arquetipoForjador === 'string' && est.arquetipoForjador) perfil.arquetipo = est.arquetipoForjador;
    } catch (e) {}
    gravarIndicePerfis(st, indice);
    return indice;
  }

  // Mover de mesa. Se o personagem for o ativo, as Regras da Casa e o Homebrew
  // em uso também trocam, então a tela precisa recarregar.
  function moverPerfilDeMesa(st, id, mesaId) {
    var indice = lerIndicePerfis(st);
    if (!indice) return { ok: false, erro: 'Índice não encontrado.' };
    var perfil = _acharPerfil(indice, id);
    if (!perfil) return { ok: false, erro: 'Personagem não encontrado.' };
    if (!indice.mesas.some(function (m) { return m.id === mesaId; })) return { ok: false, erro: 'Mesa não encontrada.' };
    if (perfil.mesaId === mesaId) return { ok: true, precisaRecarregar: false, indice: indice };
    var eraAtivo = id === indice.perfilAtivoId;
    if (eraAtivo) {
      _stSet(st, gavetaMesaKey(indice.mesaAtivaId), JSON.stringify(extrairChavesAtivas(st, CHAVES_MESA)));
      var dados = {};
      try { dados = JSON.parse(_stGet(st, gavetaMesaKey(mesaId)) || '{}') || {}; } catch (e) { dados = {}; }
      aplicarChavesAtivas(st, dados, CHAVES_MESA);
      indice.mesaAtivaId = mesaId;
    }
    perfil.mesaId = mesaId;
    perfil.atualizadoEm = new Date().toISOString();
    gravarIndicePerfis(st, indice);
    return { ok: true, precisaRecarregar: eraAtivo, indice: indice };
  }

  function renomearMesaNoStorage(st, mesaId, nome) {
    var indice = lerIndicePerfis(st);
    if (!indice) return { ok: false, erro: 'Índice não encontrado.' };
    var n = typeof nome === 'string' ? nome.trim().slice(0, 60) : '';
    if (!n) return { ok: false, erro: 'O nome da mesa não pode ficar vazio.' };
    var mesa = indice.mesas.filter(function (m) { return m.id === mesaId; })[0];
    if (!mesa) return { ok: false, erro: 'Mesa não encontrada.' };
    mesa.nome = n;
    gravarIndicePerfis(st, indice);
    return { ok: true, mesa: mesa, indice: indice };
  }

  function excluirMesaNoStorage(st, mesaId) {
    var indice = lerIndicePerfis(st);
    if (!indice) return { ok: false, erro: 'Índice não encontrado.' };
    if (indice.mesas.length <= 1) return { ok: false, erro: 'Não é possível excluir a única mesa restante.' };
    var temPerfis = indice.perfis.some(function (p) { return p.mesaId === mesaId; });
    if (temPerfis) return { ok: false, erro: 'Mova ou exclua os personagens desta mesa antes de removê-la.' };
    indice.mesas = indice.mesas.filter(function (m) { return m.id !== mesaId; });
    _stRemove(st, gavetaMesaKey(mesaId));
    gravarIndicePerfis(st, indice);
    return { ok: true, indice: indice };
  }

  function resumoRapidoPerfil(st, perfil, isAtivo) {
    var mapa = isAtivo
      ? extrairChavesAtivas(st, CHAVES_PERFIL)
      : (function () {
        try { return JSON.parse(_stGet(st, gavetaPerfilKey(perfil.id)) || '{}'); } catch (e) { return {}; }
      })();
    var po = 0, pp = 0, pc = 0, pendentes = 0, nivel = perfil.nivel || 1, arq = perfil.arquetipo || 'geral';
    try {
      if (mapa['forjador-calc-v5']) {
        var cs = JSON.parse(mapa['forjador-calc-v5']);
        if (cs.nivelForjador) nivel = Math.max(1, Math.min(20, Math.floor(num(cs.nivelForjador, 1))));
        if (cs.arquetipoForjador) arq = cs.arquetipoForjador;
      }
    } catch (e) {}
    try {
      if (mapa['forjador-carteira-v1']) {
        var ct = JSON.parse(mapa['forjador-carteira-v1']);
        po = num(ct.po, 0); pp = num(ct.pp, 0); pc = num(ct.pc, 0);
      }
    } catch (e) {}
    try {
      if (mapa['forjador-lista-v1']) {
        var ls = JSON.parse(mapa['forjador-lista-v1']);
        if (Array.isArray(ls)) pendentes = ls.filter(function (x) { return x && !x.feito; }).length;
      }
    } catch (e) {}
    var saldoPo = (Math.floor(po) * 100 + Math.floor(pp) * 10 + Math.floor(pc)) / 100;
    return { nivel: nivel, arquetipo: arq, saldoPo: saldoPo, pendentes: pendentes };
  }

  function perfilMetaAtual(snapshot, metaExtra) {
    var snap = snapshot || {};
    var st = snap.state || {};
    var extra = metaExtra || {};
    var nomeBruto = (typeof extra.nome === 'string' && extra.nome.trim())
      ? extra.nome.trim()
      : ((typeof st.nomePersonagem === 'string' && st.nomePersonagem.trim()) ? st.nomePersonagem.trim() : 'Forjador Principal');
    var nv = Math.max(1, Math.min(20, Math.floor(num(st.nivelForjador, 1))));
    var arq = typeof st.arquetipoForjador === 'string' && st.arquetipoForjador ? st.arquetipoForjador : 'geral';
    return {
      id: (typeof extra.id === 'string' && extra.id) ? extra.id : 'perfil_principal',
      nome: nomeBruto.slice(0, 60),
      nivel: nv,
      arquetipo: arq,
      atualizadoEm: extra.atualizadoEm || new Date().toISOString()
    };
  }

  function empacotarPerfilAtual(snapshot, metaExtra) {
    var meta = perfilMetaAtual(snapshot, metaExtra);
    return {
      id: meta.id,
      nome: meta.nome,
      nivel: meta.nivel,
      arquetipo: meta.arquetipo,
      atualizadoEm: meta.atualizadoEm,
      dados: snapshot || {}
    };
  }

  function estimarUsoStorage(storageObj) {
    var st = storageObj || null;
    var itens = [];
    var totalBytes = 0;
    var vistos = {};

    function medir(key, label, escopo) {
      if (vistos[key]) return;
      vistos[key] = true;
      var val = _stGet(st, key);
      if (val == null || val === '') return;
      var str = String(val);
      var bytes = (key.length + str.length) * 2;
      totalBytes += bytes;
      itens.push({
        key: key,
        label: label,
        escopo: escopo,
        bytes: bytes,
        kb: Math.round((bytes / 1024) * 100) / 100
      });
    }

    CHAVES_PERFIL.forEach(function (c) { medir(c.key, c.label, 'perfil'); });
    CHAVES_MESA.forEach(function (c) { medir(c.key, c.label, 'mesa'); });
    CHAVES_NAVEGADOR.forEach(function (c) { medir(c.key, c.label, 'global'); });

    try {
      var keys = [];
      if (st && typeof st.length === 'number' && typeof st.key === 'function') {
        for (var i = 0; i < st.length; i++) keys.push(st.key(i));
      } else if (st && typeof st === 'object') {
        keys = Object.keys(st);
      }
      keys.forEach(function (k) {
        if (k && !vistos[k] && k.indexOf('forjador-') === 0) {
          var esc = k.indexOf('forjador-perfil-') === 0 ? 'gaveta-perfil' : (k.indexOf('forjador-mesa-') === 0 ? 'gaveta-mesa' : 'extra');
          medir(k, k, esc);
        }
      });
    } catch (e) {}

    itens.sort(function (a, b) { return b.bytes - a.bytes; });
    var totalKb = Math.round((totalBytes / 1024) * 100) / 100;
    var cotaKb = 5120;
    var percentual = Math.min(100, Math.round((totalKb / cotaKb) * 1000) / 10);
    return {
      totalBytes: totalBytes,
      totalKb: totalKb,
      cotaKb: cotaKb,
      percentual: percentual,
      itens: itens
    };
  }

  function simularMigracaoV9(snapshot, storageObj) {
    var snap = snapshot || {};
    var pacote = empacotarPerfilAtual(snap);
    var avisos = [];
    var blocosValidos = 0;
    var secoesChecar = [
      'state', 'carteira', 'lista', 'estoqueMateriais', 'itensDurabilidade',
      'receitasDescobertas', 'favoritos', 'manutGrupo', 'estoqueRamos',
      'estoquePolvora', 'usosDescanso', 'itensSintonizados', 'notasOficina',
      'regrasCasa', 'preferenciasCartao'
    ];
    secoesChecar.forEach(function (k) {
      if (k in snap && snap[k] != null) blocosValidos++;
    });
    if (storageObj) {
      var uso = estimarUsoStorage(storageObj);
      if (uso.percentual > 75) {
        avisos.push('Armazenamento acima de 75% da cota — recomenda-se exportar um Backup .json antes de criar novos perfis.');
      }
    }
    var tamanhoEstimadoBytes = 0;
    try { tamanhoEstimadoBytes = JSON.stringify(pacote).length * 2; } catch (e) {}
    return {
      pronto: blocosValidos > 0,
      perfilNome: pacote.nome,
      nivel: pacote.nivel,
      arquetipo: pacote.arquetipo,
      blocosValidos: blocosValidos,
      blocosTotal: secoesChecar.length,
      tamanhoEstimadoKb: Math.round((tamanhoEstimadoBytes / 1024) * 100) / 100,
      avisos: avisos,
      pacotePreview: pacote
    };
  }

  function diagnosticarDadosOficina(snapshot) {
    var snap = snapshot || {};
    var limpo = typeof sanitizarBackup === 'function' ? sanitizarBackup(snap) : snap;
    var detalhes = [];
    var totalProblemas = 0;

    function checarLista(chave, label) {
      var orig = Array.isArray(snap[chave]) ? snap[chave] : [];
      var clean = Array.isArray(limpo[chave]) ? limpo[chave] : [];
      var diff = orig.length - clean.length;
      if (diff > 0) {
        totalProblemas += diff;
        detalhes.push({ secao: label, status: 'reparavel', msg: diff + (diff === 1 ? ' registro inválido removido' : ' registros inválidos removidos') });
      } else {
        detalhes.push({ secao: label, status: 'ok', msg: clean.length + (clean.length === 1 ? ' item válido' : ' itens válidos') });
      }
    }

    checarLista('lista', 'Lista da sessão');
    checarLista('estoqueMateriais', 'Estoque de Matéria-Prima');
    checarLista('itensDurabilidade', 'Durabilidade');
    checarLista('favoritos', 'Favoritos');
    checarLista('manutGrupo', 'Manutenção Diária');
    checarLista('itensSintonizados', 'Sintonizados');
    checarLista('homebrewMateriais', 'Materiais Homebrew');
    checarLista('homebrewEquips', 'Equipamentos Homebrew');

    return {
      ok: totalProblemas === 0,
      totalProblemas: totalProblemas,
      detalhes: detalhes,
      limpo: limpo
    };
  }
