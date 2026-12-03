  // Camada de preparação para Múltiplos Perfis (v9.0): inventário de chaves,
  // diagnóstico de armazenamento e simulador dry-run de migração.
  var CHAVES_PERFIL = [
    { key: 'forjador-calc-v5', secao: 'state', label: 'Configuração da calculadora' },
    { key: 'forjador-carteira-v1', secao: 'carteira', label: 'Carteira (PO / PP / PC)' },
    { key: 'forjador-lista-v1', secao: 'lista', label: 'Lista da sessão' },
    { key: 'forjador-estoque-mat-v1', secao: 'estoqueMateriais', label: 'Estoque de Matéria-Prima' },
    { key: 'forjador-durabilidade-v1', secao: 'itensDurabilidade', label: 'Durabilidade dos Itens' },
    { key: 'forjador-receitas-v1', secao: 'receitasDescobertas', label: 'Receitas Descobertas' },
    { key: 'forjador-favoritos-v1', secao: 'favoritos', label: 'Projetos Favoritos' },
    { key: 'forjador-manut-v1', secao: 'manutGrupo', label: 'Manutenção Diária' },
    { key: 'forjador-ramos-estoque-v1', secao: 'estoqueRamos', label: 'Estoque dos 8 Ramos' },
    { key: 'forjador-polvora-estoque-v1', secao: 'estoquePolvora', label: 'Estoque de Pólvora' },
    { key: 'forjador-usos-v1', secao: 'usosDescanso', label: 'Usos por Descanso Longo' },
    { key: 'forjador-sintonizacao-v1', secao: 'itensSintonizados', label: 'Itens Mágicos Sintonizados' },
    { key: 'forjador-notas-v1', secao: 'notasOficina', label: 'Caderno da Oficina' },
    { key: 'forjador-cartao-autor-v1', secao: 'cartaoAutor', label: 'Assinatura do Cartão' },
    { key: 'forjador-oficina', secao: 'oficina', label: 'Aba ativa' }
  ];

  var CHAVES_GLOBAIS = [
    { key: 'forjador-regras-casa-v1', label: 'Regras da Casa da mesa' },
    { key: 'forjador-homebrew-mats-v1', label: 'Materiais Homebrew' },
    { key: 'forjador-homebrew-equips-v1', label: 'Equipamentos Homebrew' },
    { key: 'forjador-cartao-estilo-v1', label: 'Estilo do Cartão PNG' },
    { key: 'forjador-cartao-efeitos-v1', label: 'Efeitos do Cartão PNG' },
    { key: 'forjador-cartao-icone-v1', label: 'Ícone do Cartão PNG' },
    { key: 'forjador-cartao-cor-v1', label: 'Cor do Cartão PNG' },
    { key: 'forjador-modo-forja', label: 'Animação de partículas' },
    { key: 'forjador-ultimo-backup-v1', label: 'Data do último backup' },
    { key: 'forjador-novidades-visto', label: 'Versão vista em Novidades' },
    { key: 'forjador-autosnapshot-v1', label: 'Ponto de Recuperação' },
    { key: 'tema', label: 'Tema (claro / escuro)' }
  ];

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
      var val = null;
      try {
        if (st && typeof st.getItem === 'function') val = st.getItem(key);
        else if (st && typeof st === 'object' && key in st) val = st[key];
      } catch (e) {}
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
    CHAVES_GLOBAIS.forEach(function (c) { medir(c.key, c.label, 'global'); });

    // Detecta chaves extras do app que não estejam no catálogo
    try {
      var keys = [];
      if (st && typeof st.length === 'number' && typeof st.key === 'function') {
        for (var i = 0; i < st.length; i++) keys.push(st.key(i));
      } else if (st && typeof st === 'object') {
        keys = Object.keys(st);
      }
      keys.forEach(function (k) {
        if (k && !vistos[k] && k.indexOf('forjador-') === 0) {
          medir(k, k, 'extra');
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
