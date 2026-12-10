  // Regras puras de validação, sanitização e mesclagem de Backup (.json) e Lista compartilhada
  // v4 (v9.0): perfis[] e mesas[] com checksum próprio. A raiz continua igual à do v3
  // (personagem ativo + mesa dele), então um arquivo v4 ainda abre na v8.9.
  var BACKUP_SCHEMA_V = 4;
  var SECOES_DE_MESA = ['regrasCasa', 'homebrewMateriais', 'homebrewEquips', 'editorOverrides'];
  var SECOES_DO_NAVEGADOR = ['preferenciasCartao'];

  function gerarChecksumBackup(limpo) {
    var payload = [];
    BACKUP_SECOES.forEach(function (def) {
      if (limpo && def.key in limpo) {
        payload.push(def.key + ':' + JSON.stringify(limpo[def.key]));
      }
    });
    var str = payload.join('|');
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }

  var BACKUP_SECOES = [
    { key: 'state', label: 'Configuração atual da calculadora', escalar: true },
    { key: 'carteira', label: 'Carteira (PO / PP / PC)', escalar: true },
    { key: 'lista', label: 'Lista da sessão', escalar: false },
    { key: 'estoqueMateriais', label: 'Estoque de Matéria-Prima', escalar: false },
    { key: 'itensDurabilidade', label: 'Durabilidade dos Itens', escalar: false },
    { key: 'receitasDescobertas', label: 'Receitas Descobertas', escalar: false },
    { key: 'favoritos', label: 'Projetos Favoritos', escalar: false },
    { key: 'manutGrupo', label: 'Manutenção Diária no Grupo', escalar: false },
    { key: 'estoqueRamos', label: 'Estoque dos 8 Ramos', escalar: true },
    { key: 'estoquePolvora', label: 'Estoque de Pólvora', escalar: true },
    { key: 'usosDescanso', label: 'Usos por Descanso Longo', escalar: true },
    { key: 'homebrewMateriais', label: 'Materiais Homebrew', escalar: false },
    { key: 'homebrewEquips', label: 'Equipamentos Homebrew', escalar: false },
    { key: 'itensSintonizados', label: 'Itens Mágicos Sintonizados', escalar: false },
    { key: 'notasOficina', label: 'Caderno da Oficina e Lembretes', escalar: false },
    { key: 'diario', label: 'Diário de Campanha', escalar: false },
    { key: 'regrasCasa', label: 'Regras da Casa da mesa', escalar: true },
    { key: 'editorOverrides', label: 'Modo Editor do Catálogo', escalar: true },
    { key: 'preferenciasCartao', label: 'Preferências do Cartão PNG', escalar: true }
  ];

  function sanitizarLista(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (r) {
      if (!r || typeof r !== 'object' || typeof r.nome !== 'string') return;
      var nome = r.nome.trim();
      if (!nome) return;
      var item = Object.assign({}, r);
      item.nome = nome;
      item.id = (typeof item.id === 'string' && item.id) ? item.id : ('it_' + out.length + '_' + Math.random().toString(36).slice(2, 6));
      item.qtd = Math.max(1, Math.floor(num(item.qtd, 1)));
      var valBruto = item.valor != null ? item.valor : item.po;
      item.valor = Math.max(0, num(valBruto, 0));
      if (item.horas != null) {
        var h = num(item.horas, -1);
        item.horas = h >= 0 ? h : null;
      }
      if (item.horasFeitas != null) {
        item.horasFeitas = Math.max(0, num(item.horasFeitas, 0));
      }
      if (item.pesoKg != null) {
        var w = num(item.pesoKg, -1);
        item.pesoKg = w >= 0 ? w : null;
      }
      item.feito = !!item.feito;
      if (item.mats != null && !Array.isArray(item.mats)) item.mats = [];
      if (item.mods != null && !Array.isArray(item.mods)) item.mods = [];
      out.push(item);
    });
    return out;
  }

  function sanitizarEstoqueMateriais(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (x) {
      if (!x || typeof x !== 'object' || typeof x.nome !== 'string') return;
      var nome = x.nome.trim();
      var kg = Math.round(num(x.kg, 0) * 100) / 100;
      if (!nome || !(kg > 0)) return;
      out.push({
        id: (typeof x.id === 'string' && x.id) ? x.id : ('est_' + out.length + '_' + Math.random().toString(36).slice(2, 6)),
        nome: nome,
        kg: kg,
        notas: typeof x.notas === 'string' ? x.notas.trim() : ''
      });
    });
    return out;
  }

  function sanitizarDurabilidade(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (it) {
      if (!it || typeof it !== 'object' || typeof it.nome !== 'string') return;
      var nome = it.nome.trim();
      if (!nome) return;
      var maxDado = it.maxDado === '∞' ? '∞' : (DUR_ESCALA.indexOf(it.maxDado) >= 1 ? it.maxDado : 'd8');
      var atualDado = maxDado === '∞' ? '∞' : (DUR_ESCALA.indexOf(it.atualDado) >= 0 ? it.atualDado : maxDado);
      if (maxDado !== '∞' && DUR_ESCALA.indexOf(atualDado) > DUR_ESCALA.indexOf(maxDado)) {
        atualDado = maxDado;
      }
      var item = {
        id: (typeof it.id === 'string' && it.id) ? it.id : ('dur_' + out.length + '_' + Math.random().toString(36).slice(2, 6)),
        nome: nome,
        maxDado: maxDado,
        atualDado: atualDado,
        snap: typeof it.snap === 'string' ? it.snap : '',
        oleoDias: Math.max(0, Math.min(7, Math.floor(num(it.oleoDias, 0))))
      };
      // Campos do Arsenal (Etapa 4) já aceitos desde o Backup v4. Só entram se
      // vierem preenchidos, para não mudar o checksum de backups antigos.
      if (ARSENAL_ESTADOS.indexOf(it.estado) !== -1) item.estado = it.estado;
      if (it.pesoKg != null && num(it.pesoKg, -1) >= 0) item.pesoKg = Math.round(num(it.pesoKg, 0) * 100) / 100;
      if (typeof it.origem === 'string' && it.origem.trim()) item.origem = it.origem.trim().slice(0, 80);
      if (typeof it.efeitos === 'string' && it.efeitos.trim()) item.efeitos = it.efeitos.slice(0, 25000);
      if (it.sintonizado === true) item.sintonizado = true;
      out.push(item);
    });
    return out;
  }

  function sanitizarCarteira(c) {
    if (!c || typeof c !== 'object') return { po: 0, pp: 0, pc: 0, hist: [] };
    var hist = [];
    if (Array.isArray(c.hist)) {
      c.hist.slice(0, 20).forEach(function (h) {
        if (!h || typeof h !== 'object') return;
        hist.push({
          id: typeof h.id === 'string' ? h.id : '',
          deltaPc: Math.round(num(h.deltaPc, 0)),
          motivo: typeof h.motivo === 'string' ? h.motivo : '',
          ts: typeof h.ts === 'string' ? h.ts : ''
        });
      });
    }
    return {
      po: Math.max(0, Math.floor(num(c.po, 0))),
      pp: Math.max(0, Math.floor(num(c.pp, 0))),
      pc: Math.max(0, Math.floor(num(c.pc, 0))),
      hist: hist
    };
  }

  function sanitizarReceitas(r) {
    var raros = {};
    var magicos = [];
    if (r && typeof r === 'object') {
      if (r.raros && typeof r.raros === 'object') {
        Object.keys(r.raros).forEach(function (k) {
          var v = r.raros[k];
          if (!v) return;
          var nota = (typeof v === 'object' && typeof v.nota === 'string') ? v.nota.trim().slice(0, 140) : '';
          raros[k] = { nota: nota };
        });
      }
      if (Array.isArray(r.magicos)) {
        r.magicos.forEach(function (m) {
          if (!m || typeof m !== 'object' || typeof m.nome !== 'string') return;
          var nome = m.nome.trim();
          if (!nome) return;
          var notaMag = typeof m.nota === 'string' ? m.nota.trim() : (typeof m.notas === 'string' ? m.notas.trim() : '');
          magicos.push({
            id: (typeof m.id === 'string' && m.id) ? m.id : ('mag_' + magicos.length + '_' + Math.random().toString(36).slice(2, 6)),
            nome: nome,
            raridade: typeof m.raridade === 'string' ? m.raridade : 'Raro',
            nota: notaMag
          });
        });
      }
    }
    return { raros: raros, magicos: magicos };
  }

  function sanitizarFavoritos(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (f) {
      if (!f || typeof f !== 'object' || typeof f.nome !== 'string') return;
      var nome = f.nome.trim();
      if (!nome) return;
      var item = Object.assign({}, f);
      item.nome = nome;
      item.id = (typeof item.id === 'string' && item.id) ? item.id : ('fav_' + out.length + '_' + Math.random().toString(36).slice(2, 6));
      if (!item.snapshot || typeof item.snapshot !== 'object') item.snapshot = {};
      out.push(item);
    });
    return out;
  }

  function sanitizarManutGrupo(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (m) {
      if (!m || typeof m !== 'object' || typeof m.nome !== 'string') return;
      var nome = m.nome.trim();
      if (!nome) return;
      var item = Object.assign({}, m);
      item.nome = nome;
      item.id = (typeof item.id === 'string' && item.id) ? item.id : ('man_' + out.length + '_' + Math.random().toString(36).slice(2, 6));
      if (!Array.isArray(item.melhorias)) item.melhorias = [];
      out.push(item);
    });
    return out;
  }

  function sanitizarEstoqueRamos(obj) {
    var base = typeof estoqueRamosVazio === 'function' ? estoqueRamosVazio() : {};
    if (!obj || typeof obj !== 'object') return base;
    Object.keys(base).forEach(function (k) {
      base[k] = Math.max(0, Math.floor(num(obj[k], 0)));
    });
    return base;
  }

  function sanitizarUsosDescanso(obj) {
    var out = {};
    if (!obj || typeof obj !== 'object') return out;
    Object.keys(obj).forEach(function (k) {
      var v = Math.max(0, Math.floor(num(obj[k], 0)));
      if (v > 0) out[k] = v;
    });
    return out;
  }

  function sanitizarHomebrewMateriais(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (m) {
      if (!m || typeof m !== 'object' || typeof m.nome !== 'string') return;
      var nome = m.nome.trim();
      if (!nome) return;
      var pm = num(m.pesoMult, 1);
      if (pm !== 0.5 && pm !== 1 && pm !== 2) pm = 1;
      out.push({
        id: (typeof m.id === 'string' && m.id) ? m.id : ('hb_mat_' + out.length + '_' + Math.random().toString(36).slice(2, 6)),
        nome: nome,
        categoria: typeof m.categoria === 'string' && m.categoria ? m.categoria : 'Metais',
        tier: typeof m.tier === 'string' && m.tier ? m.tier : 'C',
        mult: Math.max(0, num(m.mult, 20)),
        mod: typeof m.mod === 'string' && m.mod ? m.mod : '+0',
        dureza: typeof m.dureza === 'string' && m.dureza ? m.dureza : 'd8',
        vantagens: typeof m.vantagens === 'string' ? m.vantagens : '',
        desvantagens: typeof m.desvantagens === 'string' ? m.desvantagens : '',
        pesoMult: pm,
        materialVivo: !!m.materialVivo,
        forcaPesado: !!m.forcaPesado,
        homebrew: true
      });
    });
    return out;
  }

  function sanitizarHomebrewEquips(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (e) {
      if (!e || typeof e !== 'object' || typeof e.nome !== 'string') return;
      var nome = e.nome.trim();
      if (!nome) return;
      out.push({
        id: (typeof e.id === 'string' && e.id) ? e.id : ('hb_eq_' + out.length + '_' + Math.random().toString(36).slice(2, 6)),
        nome: nome,
        tipo: e.tipo === 'armadura' ? 'armadura' : 'arma',
        pde: Math.max(0, num(e.pde, 0)),
        peso: Math.max(0, num(e.peso, 0)),
        homebrew: true
      });
    });
    return out;
  }

  function sanitizarSintonizados(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (it) {
      if (!it || typeof it !== 'object' || typeof it.nome !== 'string') return;
      var nome = it.nome.trim();
      if (!nome) return;
      out.push({
        id: (typeof it.id === 'string' && it.id) ? it.id : ('sint_' + out.length + '_' + Math.random().toString(36).slice(2, 6)),
        nome: nome.slice(0, 80),
        raridade: typeof it.raridade === 'string' && it.raridade ? it.raridade : 'Raro',
        nota: typeof it.nota === 'string' ? it.nota.trim().slice(0, 140) : ''
      });
    });
    return out;
  }

  function sanitizarNotasOficina(obj) {
    var texto = '';
    var lembretes = [];
    if (obj && typeof obj === 'object') {
      if (typeof obj.texto === 'string') texto = obj.texto.slice(0, 8000);
      if (Array.isArray(obj.lembretes)) {
        obj.lembretes.forEach(function (l) {
          if (!l || typeof l !== 'object' || typeof l.texto !== 'string') return;
          var t = l.texto.trim();
          if (!t) return;
          lembretes.push({
            id: (typeof l.id === 'string' && l.id) ? l.id : ('lem_' + lembretes.length + '_' + Math.random().toString(36).slice(2, 6)),
            texto: t.slice(0, 160),
            feito: !!l.feito
          });
        });
      }
    }
    return { texto: texto, lembretes: lembretes };
  }

  function sanitizarPrefsCartao(p) {
    if (!p || typeof p !== 'object') return null;
    var estilos = ['oficina', 'forja', 'arcano', 'bombas', 'herbalismo', 'pergaminho', 'carta', 'mitica'];
    var icones = ['auto', 'espada', 'machado', 'arco', 'armadura', 'escudo', 'cajado', 'anel', 'bomba', 'pocao', 'instrumento', 'nenhum'];
    var cores = ['tier', 'ouro', 'rubi', 'esmeralda', 'safira', 'ametista', 'obsidiana'];
    return {
      estilo: estilos.indexOf(p.estilo) !== -1 ? p.estilo : 'oficina',
      autor: typeof p.autor === 'string' ? p.autor.slice(0, 60) : '',
      efeitos: p.efeitos !== false,
      icone: icones.indexOf(p.icone) !== -1 ? p.icone : 'auto',
      cor: cores.indexOf(p.cor) !== -1 ? p.cor : 'tier'
    };
  }

  function sanitizarBackup(data) {
    var out = {};
    if (!data || typeof data !== 'object') return out;
    if (data.state && typeof data.state === 'object') out.state = data.state;
    if (Array.isArray(data.lista)) out.lista = sanitizarLista(data.lista);
    if (data.estoqueRamos && typeof data.estoqueRamos === 'object') out.estoqueRamos = sanitizarEstoqueRamos(data.estoqueRamos);
    if (typeof data.estoquePolvora === 'number' && isFinite(data.estoquePolvora)) {
      out.estoquePolvora = Math.max(0, Math.floor(data.estoquePolvora));
    }
    if (Array.isArray(data.favoritos)) out.favoritos = sanitizarFavoritos(data.favoritos);
    if (Array.isArray(data.manutGrupo)) out.manutGrupo = sanitizarManutGrupo(data.manutGrupo);
    if (Array.isArray(data.estoqueMateriais)) out.estoqueMateriais = sanitizarEstoqueMateriais(data.estoqueMateriais);
    if (data.carteira && typeof data.carteira === 'object') out.carteira = sanitizarCarteira(data.carteira);
    if (Array.isArray(data.itensDurabilidade)) out.itensDurabilidade = sanitizarDurabilidade(data.itensDurabilidade);
    if (data.usosDescanso && typeof data.usosDescanso === 'object') out.usosDescanso = sanitizarUsosDescanso(data.usosDescanso);
    if (data.receitasDescobertas && typeof data.receitasDescobertas === 'object') {
      out.receitasDescobertas = sanitizarReceitas(data.receitasDescobertas);
    }
    if (Array.isArray(data.homebrewMateriais)) out.homebrewMateriais = sanitizarHomebrewMateriais(data.homebrewMateriais);
    if (Array.isArray(data.homebrewEquips)) out.homebrewEquips = sanitizarHomebrewEquips(data.homebrewEquips);
    if (Array.isArray(data.itensSintonizados)) out.itensSintonizados = sanitizarSintonizados(data.itensSintonizados);
    if (data.notasOficina && typeof data.notasOficina === 'object') out.notasOficina = sanitizarNotasOficina(data.notasOficina);
    if (Array.isArray(data.diario)) out.diario = sanitizarDiario(data.diario);
    if (data.regrasCasa && typeof data.regrasCasa === 'object') {
      out.regrasCasa = sanitizarRegrasCasa(data.regrasCasa);
    }
    if (data.editorOverrides && typeof data.editorOverrides === 'object' && typeof sanitizarEditorOverrides === 'function') {
      out.editorOverrides = sanitizarEditorOverrides(data.editorOverrides);
    }
    if (data.preferenciasCartao && typeof data.preferenciasCartao === 'object') {
      out.preferenciasCartao = sanitizarPrefsCartao(data.preferenciasCartao);
    }
    return out;
  }

  function resumoSecaoBackup(key, limpo) {
    if (!(key in limpo)) return null;
    if (key === 'state') {
      var st = limpo.state;
      var nv = st && st.nivelForjador ? 'Nv. ' + Math.max(1, Math.min(20, Math.floor(num(st.nivelForjador, 1)))) : 'Padrão';
      return nv + (st && st.equipNome ? ' · ' + st.equipNome : '');
    }
    if (key === 'carteira') {
      var c = limpo.carteira;
      return fmtMoeda(carteiraParaPc(c) / 100);
    }
    if (key === 'lista') return limpo.lista.length + (limpo.lista.length === 1 ? ' item' : ' itens');
    if (key === 'estoqueMateriais') {
      var kg = limpo.estoqueMateriais.reduce(function (t, x) { return t + x.kg; }, 0);
      return limpo.estoqueMateriais.length + (limpo.estoqueMateriais.length === 1 ? ' lote' : ' lotes') + (kg > 0 ? ' (' + fmtKg(kg) + ')' : '');
    }
    if (key === 'itensDurabilidade') return limpo.itensDurabilidade.length + (limpo.itensDurabilidade.length === 1 ? ' item' : ' itens');
    if (key === 'receitasDescobertas') {
      var nR = Object.keys(limpo.receitasDescobertas.raros).length;
      var nM = limpo.receitasDescobertas.magicos.length;
      return nR + ' raros · ' + nM + ' mágicos';
    }
    if (key === 'favoritos') return limpo.favoritos.length + (limpo.favoritos.length === 1 ? ' salvo' : ' salvos');
    if (key === 'manutGrupo') return limpo.manutGrupo.length + (limpo.manutGrupo.length === 1 ? ' item' : ' itens');
    if (key === 'estoqueRamos') {
      var totR = Object.keys(limpo.estoqueRamos).reduce(function (t, k) { return t + limpo.estoqueRamos[k]; }, 0);
      return totR + (totR === 1 ? ' ramo' : ' ramos');
    }
    if (key === 'estoquePolvora') return limpo.estoquePolvora + (limpo.estoquePolvora === 1 ? ' carga' : ' cargas');
    if (key === 'usosDescanso') {
      var totU = Object.keys(limpo.usosDescanso).reduce(function (t, k) { return t + limpo.usosDescanso[k]; }, 0);
      return totU + (totU === 1 ? ' uso marcado' : ' usos marcados');
    }
    if (key === 'homebrewMateriais') return limpo.homebrewMateriais.length + (limpo.homebrewMateriais.length === 1 ? ' material' : ' materiais');
    if (key === 'homebrewEquips') return limpo.homebrewEquips.length + (limpo.homebrewEquips.length === 1 ? ' equipamento' : ' equipamentos');
    if (key === 'editorOverrides' && typeof contarEdicoesEditor === 'function') {
      var nEd = contarEdicoesEditor(limpo.editorOverrides);
      return nEd + (nEd === 1 ? ' item editado' : ' itens editados');
    }
    if (key === 'itensSintonizados') return limpo.itensSintonizados.length + (limpo.itensSintonizados.length === 1 ? ' item' : ' itens');
    if (key === 'notasOficina') {
      var nL = limpo.notasOficina.lembretes.length;
      var temTxt = !!limpo.notasOficina.texto.trim();
      return (temTxt ? 'notas' : 'sem texto') + (nL ? ' · ' + nL + (nL === 1 ? ' lembrete' : ' lembretes') : '');
    }
    if (key === 'diario') return limpo.diario.length + (limpo.diario.length === 1 ? ' sessão' : ' sessões');
    if (key === 'regrasCasa') {
      var rc = limpo.regrasCasa;
      return regrasCasaAtivas(rc)
        ? (rc.horasDia + 'h/dia · Artesão ' + rc.artesaoDesconto + '% · Eco ' + rc.economiaMult + '×')
        : 'Padrão do Guia';
    }
    if (key === 'preferenciasCartao') {
      var p = limpo.preferenciasCartao;
      return p.autor ? 'Autor: ' + p.autor : ('Tema: ' + p.estilo);
    }
    return '';
  }

  function validarBackup(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { ok: false, erro: 'O arquivo não contém um objeto JSON válido.' };
    }
    if (data.app !== APP_ID) {
      return { ok: false, erro: 'Este arquivo não é um backup válido da Calculadora do Forjador.' };
    }
    var versaoBackup = typeof data.versaoBackup === 'number' && isFinite(data.versaoBackup) ? Math.floor(data.versaoBackup) : 1;
    var statusVersao = versaoBackup > BACKUP_SCHEMA_V ? 'futuro' : (versaoBackup < BACKUP_SCHEMA_V ? 'antigo' : 'ok');
    var avisoVersao = statusVersao === 'futuro'
      ? 'Este backup veio de uma versão mais nova da calculadora (esquema v' + versaoBackup + '). Os dados compatíveis serão importados normalmente.'
      : (statusVersao === 'antigo' ? 'Backup de versão anterior (v' + versaoBackup + ') — totalmente compatível.' : '');

    // Ponte v9.0: se o backup trouxer perfis[] sem state na raiz, extrai o perfil ativo (ou o primeiro)
    var fonte = data;
    var perfilMeta = (data.perfilMeta && typeof data.perfilMeta === 'object') ? data.perfilMeta : null;
    if (Array.isArray(data.perfis) && data.perfis.length && !data.state) {
      var alvo = null;
      if (data.perfilAtivoId) {
        for (var pi = 0; pi < data.perfis.length; pi++) {
          if (data.perfis[pi] && data.perfis[pi].id === data.perfilAtivoId) { alvo = data.perfis[pi]; break; }
        }
      }
      if (!alvo) alvo = data.perfis[0];
      if (alvo && alvo.dados && typeof alvo.dados === 'object') {
        fonte = Object.assign({}, data, alvo.dados);
        perfilMeta = { id: alvo.id || 'perfil_1', nome: alvo.nome || 'Perfil 1', nivel: alvo.nivel || 1, arquetipo: alvo.arquetipo || 'geral' };
        avisoVersao = (avisoVersao ? avisoVersao + ' ' : '') + 'Backup multi-perfil detectado: carregando "' + perfilMeta.nome + '".';
      }
    }

    var limpo = sanitizarBackup(fonte);
    var secoes = [];
    BACKUP_SECOES.forEach(function (def) {
      if (!(def.key in limpo)) return;
      secoes.push({
        key: def.key,
        label: def.label,
        escalar: def.escalar,
        resumo: resumoSecaoBackup(def.key, limpo)
      });
    });
    if (!secoes.length) {
      return { ok: false, erro: 'O arquivo de backup não tem nenhuma seção reconhecível.' };
    }

    var checksumCalculado = gerarChecksumBackup(limpo);
    var checksumStatus = 'ausente';
    if (typeof data.checksum === 'string' && data.checksum.trim()) {
      checksumStatus = data.checksum.trim().toLowerCase() === checksumCalculado ? 'ok' : 'mismatch';
      if (checksumStatus === 'mismatch') {
        avisoVersao = (avisoVersao ? avisoVersao + ' ' : '') + 'Aviso: o checksum do arquivo não bate (pode ter sido editado manualmente). Confira as seções abaixo antes de importar.';
      }
    }

    var multi = lerPerfisEMesasDoBackup(data);
    if (multi.mismatches) {
      avisoVersao = (avisoVersao ? avisoVersao + ' ' : '') + 'Aviso: ' + multi.mismatches +
        (multi.mismatches === 1 ? ' personagem ou mesa tem checksum diferente' : ' personagens ou mesas têm checksum diferente') +
        ' (o arquivo pode ter sido editado à mão).';
    }

    return {
      ok: true,
      tipo: data.tipo === 'pacote-mesa' ? 'pacote-mesa' : 'backup',
      escopo: typeof data.escopo === 'string' ? data.escopo : '',
      mesaNome: typeof data.mesaNome === 'string' ? data.mesaNome.trim().slice(0, 60) : '',
      perfis: multi.perfis,
      mesas: multi.mesas,
      perfilAtivoId: typeof data.perfilAtivoId === 'string' ? data.perfilAtivoId : '',
      versaoBackup: versaoBackup,
      versaoApp: typeof data.versaoApp === 'string' ? data.versaoApp : '',
      exportadoEm: typeof data.exportadoEm === 'string' ? data.exportadoEm : '',
      perfilMeta: perfilMeta,
      checksumStatus: checksumStatus,
      checksumCalculado: checksumCalculado,
      statusVersao: statusVersao,
      avisoVersao: avisoVersao,
      secoes: secoes,
      limpo: limpo
    };
  }

  function _mesclarPorChave(atualArr, novoArr, keyFn) {
    var out = (Array.isArray(atualArr) ? atualArr : []).slice();
    var vistos = {};
    out.forEach(function (x) { vistos[keyFn(x)] = true; });
    (Array.isArray(novoArr) ? novoArr : []).forEach(function (x) {
      var k = keyFn(x);
      if (!vistos[k]) {
        vistos[k] = true;
        out.push(x);
      }
    });
    return out;
  }

  function mesclarBackup(atual, limpo, selecionados) {
    var sel = selecionados || {};
    var res = {};
    if (sel.state && limpo.state) res.state = limpo.state;
    if (sel.carteira && limpo.carteira) res.carteira = limpo.carteira;
    if (sel.estoqueRamos && limpo.estoqueRamos) res.estoqueRamos = limpo.estoqueRamos;
    if (sel.estoquePolvora && typeof limpo.estoquePolvora === 'number') res.estoquePolvora = limpo.estoquePolvora;
    if (sel.usosDescanso && limpo.usosDescanso) res.usosDescanso = limpo.usosDescanso;
    if (sel.regrasCasa && limpo.regrasCasa) res.regrasCasa = limpo.regrasCasa;
    if (sel.preferenciasCartao && limpo.preferenciasCartao) res.preferenciasCartao = limpo.preferenciasCartao;

    if (sel.lista && Array.isArray(limpo.lista)) {
      res.lista = _mesclarPorChave(atual.lista, limpo.lista, function (x) {
        return x.id ? ('id:' + x.id) : ('n:' + normalizeSearch(x.nome) + ':' + (x.valor || 0));
      });
    }
    if (sel.favoritos && Array.isArray(limpo.favoritos)) {
      res.favoritos = _mesclarPorChave(atual.favoritos, limpo.favoritos, function (x) {
        return 'n:' + normalizeSearch(x.nome) + ':' + (x.oficina || '');
      });
    }
    if (sel.manutGrupo && Array.isArray(limpo.manutGrupo)) {
      res.manutGrupo = _mesclarPorChave(atual.manutGrupo, limpo.manutGrupo, function (x) {
        return x.id ? ('id:' + x.id) : ('n:' + normalizeSearch(x.nome));
      });
    }
    if (sel.itensDurabilidade && Array.isArray(limpo.itensDurabilidade)) {
      res.itensDurabilidade = _mesclarPorChave(atual.itensDurabilidade, limpo.itensDurabilidade, function (x) {
        return x.id ? ('id:' + x.id) : ('n:' + normalizeSearch(x.nome) + ':' + x.maxDado);
      });
    }
    if (sel.estoqueMateriais && Array.isArray(limpo.estoqueMateriais)) {
      var lotes = (Array.isArray(atual.estoqueMateriais) ? atual.estoqueMateriais : []).map(function (e) { return Object.assign({}, e); });
      limpo.estoqueMateriais.forEach(function (novo) {
        var idx = -1;
        for (var i = 0; i < lotes.length; i++) {
          if (normalizeSearch(lotes[i].nome) === normalizeSearch(novo.nome) && normalizeSearch(lotes[i].notas || '') === normalizeSearch(novo.notas || '')) {
            idx = i;
            break;
          }
        }
        if (idx !== -1) {
          lotes[idx].kg = Math.round((lotes[idx].kg + novo.kg) * 100) / 100;
        } else {
          lotes.push(Object.assign({}, novo));
        }
      });
      res.estoqueMateriais = lotes;
    }
    if (sel.receitasDescobertas && limpo.receitasDescobertas) {
      var curRec = sanitizarReceitas(atual.receitasDescobertas);
      var raros = {};
      Object.keys(curRec.raros).forEach(function (k) { raros[k] = { nota: curRec.raros[k].nota || '' }; });
      Object.keys(limpo.receitasDescobertas.raros).forEach(function (k) {
        var incoming = limpo.receitasDescobertas.raros[k];
        var incNota = (incoming && typeof incoming === 'object' && incoming.nota) ? incoming.nota : '';
        if (!raros[k]) raros[k] = { nota: incNota };
        else if (!raros[k].nota && incNota) raros[k] = { nota: incNota };
      });
      var magicos = _mesclarPorChave(curRec.magicos, limpo.receitasDescobertas.magicos, function (x) {
        return 'n:' + normalizeSearch(x.nome) + ':' + (x.raridade || '');
      });
      res.receitasDescobertas = { raros: raros, magicos: magicos };
    }
    if (sel.homebrewMateriais && Array.isArray(limpo.homebrewMateriais)) {
      res.homebrewMateriais = _mesclarPorChave(atual.homebrewMateriais, limpo.homebrewMateriais, function (x) {
        return x.id ? ('id:' + x.id) : ('n:' + normalizeSearch(x.nome));
      });
    }
    if (sel.homebrewEquips && Array.isArray(limpo.homebrewEquips)) {
      res.homebrewEquips = _mesclarPorChave(atual.homebrewEquips, limpo.homebrewEquips, function (x) {
        return x.id ? ('id:' + x.id) : ('n:' + normalizeSearch(x.nome));
      });
    }
    if (sel.itensSintonizados && Array.isArray(limpo.itensSintonizados)) {
      res.itensSintonizados = _mesclarPorChave(atual.itensSintonizados, limpo.itensSintonizados, function (x) {
        return x.id ? ('id:' + x.id) : ('n:' + normalizeSearch(x.nome));
      });
    }
    if (sel.diario && Array.isArray(limpo.diario)) {
      res.diario = _mesclarPorChave(atual.diario, limpo.diario, function (x) { return 'id:' + x.id; });
    }
    if (sel.notasOficina && limpo.notasOficina) {
      var curN = sanitizarNotasOficina(atual.notasOficina);
      var incN = limpo.notasOficina;
      var txtMerged = curN.texto;
      if (incN.texto && incN.texto.trim() && curN.texto.indexOf(incN.texto.trim()) === -1) {
        txtMerged = curN.texto.trim() ? (curN.texto.trim() + '\n\n' + incN.texto.trim()) : incN.texto.trim();
      }
      var lemMerged = _mesclarPorChave(curN.lembretes, incN.lembretes, function (x) {
        return 't:' + normalizeSearch(x.texto);
      });
      res.notasOficina = { texto: txtMerged.slice(0, 8000), lembretes: lemMerged };
    }
    return res;
  }

  // ---------- Backup v4: personagens e mesas guardados nas gavetas ----------

  function _secoesDoBackup() {
    var m = {};
    BACKUP_SECOES.forEach(function (d) { m[d.key] = true; });
    return m;
  }

  // Gaveta (texto cru do localStorage) → seções do backup. Só as seções que o
  // backup conhece; Ponto de Recuperação, aba ativa e assinatura ficam de fora.
  function gavetaParaDados(gaveta, chaves) {
    var secoes = _secoesDoBackup();
    var out = {};
    var g = gaveta && typeof gaveta === 'object' ? gaveta : {};
    (chaves || []).forEach(function (def) {
      if (!def.secao || !secoes[def.secao]) return;
      var raw = g[def.key];
      if (raw == null || raw === '') return;
      if (def.secao === 'estoquePolvora') {
        out.estoquePolvora = Math.max(0, Math.floor(num(raw, 0)));
        return;
      }
      try { out[def.secao] = JSON.parse(raw); } catch (e) {}
    });
    return out;
  }

  // Seções do backup → gaveta, no mesmo formato que a tela grava cada chave
  function dadosParaGaveta(dados, chaves) {
    var secoes = _secoesDoBackup();
    var out = {};
    var d = dados && typeof dados === 'object' ? dados : {};
    (chaves || []).forEach(function (def) {
      if (!def.secao || !secoes[def.secao] || !(def.secao in d) || d[def.secao] == null) return;
      out[def.key] = def.secao === 'estoquePolvora' ? String(d.estoquePolvora) : JSON.stringify(d[def.secao]);
    });
    return out;
  }

  function soSecoesDoPerfil(dados) {
    var out = Object.assign({}, dados || {});
    SECOES_DE_MESA.concat(SECOES_DO_NAVEGADOR).forEach(function (k) { delete out[k]; });
    return out;
  }

  function soSecoesDaMesa(dados) {
    var out = {};
    var d = dados || {};
    SECOES_DE_MESA.forEach(function (k) { if (k in d) out[k] = d[k]; });
    return out;
  }

  function _lerGaveta(st, key) {
    try {
      var raw = typeof st.getItem === 'function' ? st.getItem(key) : st[key];
      return JSON.parse(raw || '{}') || {};
    } catch (e) { return {}; }
  }

  // escopo: 'perfil' (só o ativo), 'mesa' (todos da mesa do ativo) ou 'tudo'.
  // O ativo vem do snapshot em memória, que é mais novo que o storage.
  function montarBackupV4(st, snapAtivo, escopo, extras) {
    var ex = extras || {};
    var indice = lerIndicePerfis(st) || criarIndiceInicial(st).indice;
    var ativoId = indice.perfilAtivoId;
    var mesaAtivaId = indice.mesaAtivaId;
    var esc = escopo === 'perfil' || escopo === 'mesa' ? escopo : 'tudo';
    var perfisSel = indice.perfis.filter(function (p) {
      if (esc === 'perfil') return p.id === ativoId;
      if (esc === 'mesa') return p.mesaId === mesaAtivaId;
      return true;
    });
    var mesaIds = {};
    perfisSel.forEach(function (p) { mesaIds[p.mesaId] = true; });
    var mesasSel = indice.mesas.filter(function (m) { return esc === 'tudo' || mesaIds[m.id]; });

    var perfis = perfisSel.map(function (p) {
      var dados = p.id === ativoId
        ? soSecoesDoPerfil(snapAtivo)
        : gavetaParaDados(_lerGaveta(st, gavetaPerfilKey(p.id)), CHAVES_PERFIL);
      var limpo = soSecoesDoPerfil(sanitizarBackup(dados));
      return {
        id: p.id, nome: p.nome, cor: p.cor, nivel: p.nivel, arquetipo: p.arquetipo, mesaId: p.mesaId,
        checksum: gerarChecksumBackup(limpo), dados: limpo
      };
    });
    var mesas = mesasSel.map(function (m) {
      var dados = m.id === mesaAtivaId
        ? soSecoesDaMesa(snapAtivo)
        : gavetaParaDados(_lerGaveta(st, gavetaMesaKey(m.id)), CHAVES_MESA);
      var limpo = soSecoesDaMesa(sanitizarBackup(dados));
      return { id: m.id, nome: m.nome, checksum: gerarChecksumBackup(limpo), dados: limpo };
    });

    var snap = snapAtivo || {};
    return Object.assign({
      app: APP_ID,
      v: APP_LINK_V,
      versaoBackup: BACKUP_SCHEMA_V,
      escopo: esc,
      versaoApp: ex.versaoApp || '',
      exportadoEm: ex.exportadoEm || new Date().toISOString(),
      perfilMeta: perfilMetaAtual(snap, { id: ativoId, atualizadoEm: ex.exportadoEm }),
      checksum: gerarChecksumBackup(sanitizarBackup(snap)),
      perfilAtivoId: ativoId,
      mesaAtivaId: mesaAtivaId,
      perfis: perfis,
      mesas: mesas
    }, snap);
  }

  function lerPerfisEMesasDoBackup(data) {
    var perfis = [];
    var mesas = [];
    var mismatches = 0;
    function statusChecksum(item, limpo) {
      if (typeof item.checksum !== 'string' || !item.checksum) return 'ausente';
      var ok = item.checksum.trim().toLowerCase() === gerarChecksumBackup(limpo);
      if (!ok) mismatches++;
      return ok ? 'ok' : 'mismatch';
    }
    if (data && Array.isArray(data.mesas)) {
      data.mesas.forEach(function (m, i) {
        if (!m || typeof m !== 'object' || !m.dados || typeof m.dados !== 'object') return;
        var limpo = soSecoesDaMesa(sanitizarBackup(m.dados));
        mesas.push({
          id: typeof m.id === 'string' && m.id ? m.id : 'mesa_bk_' + i,
          nome: typeof m.nome === 'string' && m.nome.trim() ? m.nome.trim().slice(0, 60) : 'Mesa ' + (i + 1),
          checksumStatus: statusChecksum(m, limpo),
          limpo: limpo
        });
      });
    }
    if (data && Array.isArray(data.perfis)) {
      data.perfis.forEach(function (p, i) {
        if (!p || typeof p !== 'object' || !p.dados || typeof p.dados !== 'object') return;
        var limpo = soSecoesDoPerfil(sanitizarBackup(p.dados));
        if (!Object.keys(limpo).length) return;
        var st = limpo.state || {};
        var nome = typeof p.nome === 'string' && p.nome.trim() ? p.nome.trim()
          : (typeof st.nomePersonagem === 'string' && st.nomePersonagem.trim() ? st.nomePersonagem.trim() : 'Personagem ' + (i + 1));
        perfis.push({
          id: typeof p.id === 'string' && p.id ? p.id : 'perfil_bk_' + i,
          nome: nome.slice(0, 60),
          cor: typeof p.cor === 'string' ? p.cor : 'ouro',
          nivel: Math.max(1, Math.min(20, Math.floor(num(p.nivel != null ? p.nivel : st.nivelForjador, 1)))),
          arquetipo: typeof p.arquetipo === 'string' && p.arquetipo ? p.arquetipo : (st.arquetipoForjador || 'geral'),
          mesaId: typeof p.mesaId === 'string' ? p.mesaId : '',
          checksumStatus: statusChecksum(p, limpo),
          limpo: limpo
        });
      });
    }
    return { perfis: perfis, mesas: mesas, mismatches: mismatches };
  }

  function _novoIdLocal(prefixo) {
    return prefixo + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
  }

  // Traz personagens de um backup v4 para o navegador. Por padrão, quem já existe
  // (mesmo id) vira cópia; com substituir, a gaveta existente é trocada.
  function importarPerfisDoBackup(st, val, idsSelecionados, opcoes) {
    var op = opcoes || {};
    var indice = lerIndicePerfis(st) || criarIndiceInicial(st).indice;
    var sel = {};
    (idsSelecionados || []).forEach(function (id) { sel[id] = true; });
    var res = { ok: true, criados: [], substituidos: [], mesasCriadas: [], ignorados: [], precisaRecarregar: false };
    var mesaMap = {};

    function mesaLocalPara(mesaBackupId) {
      if (mesaBackupId in mesaMap) return mesaMap[mesaBackupId];
      var bm = (val.mesas || []).filter(function (m) { return m.id === mesaBackupId; })[0];
      var local = indice.mesas.filter(function (m) { return m.id === mesaBackupId; })[0];
      var destino = indice.mesaAtivaId;
      if (local) {
        destino = local.id;
        if (op.substituir && bm) {
          var gm = dadosParaGaveta(bm.limpo, CHAVES_MESA);
          _stSet(st, gavetaMesaKey(local.id), JSON.stringify(gm));
          if (local.id === indice.mesaAtivaId) {
            aplicarChavesAtivas(st, gm, CHAVES_MESA);
            res.precisaRecarregar = true;
          }
        }
      } else if (bm && indice.mesas.length < MAX_MESAS) {
        var nova = { id: _novoIdLocal('mesa_'), nome: bm.nome, criadaEm: new Date().toISOString() };
        _stSet(st, gavetaMesaKey(nova.id), JSON.stringify(dadosParaGaveta(bm.limpo, CHAVES_MESA)));
        indice.mesas.push(nova);
        res.mesasCriadas.push(nova.nome);
        destino = nova.id;
      }
      mesaMap[mesaBackupId] = destino;
      return destino;
    }

    (val.perfis || []).forEach(function (p) {
      if (!sel[p.id]) return;
      var gaveta = dadosParaGaveta(p.limpo, CHAVES_PERFIL);
      var local = indice.perfis.filter(function (x) { return x.id === p.id; })[0];
      var cor = PERFIL_CORES.some(function (c) { return c.id === p.cor; }) ? p.cor : 'ouro';
      var agora = new Date().toISOString();
      if (local && op.substituir) {
        // Mantém a mesa local: trocar a mesa do ativo aqui deixaria as chaves de mesa erradas
        _stSet(st, gavetaPerfilKey(local.id), JSON.stringify(gaveta));
        if (local.id === indice.perfilAtivoId) {
          aplicarChavesAtivas(st, gaveta, CHAVES_PERFIL);
          res.precisaRecarregar = true;
        }
        local.nome = p.nome;
        local.cor = cor;
        local.nivel = p.nivel;
        local.arquetipo = p.arquetipo;
        local.atualizadoEm = agora;
        res.substituidos.push(p.nome);
        return;
      }
      if (indice.perfis.length >= MAX_PERFIS) {
        res.ignorados.push(p.nome);
        return;
      }
      var mesaId = mesaLocalPara(p.mesaId);
      var id = local ? _novoIdLocal('perf_') : p.id;
      var nome = local ? (p.nome + ' (cópia)').slice(0, 60) : p.nome;
      try {
        var est = JSON.parse(gaveta['forjador-calc-v5'] || '{}') || {};
        est.nomePersonagem = nome;
        gaveta['forjador-calc-v5'] = JSON.stringify(est);
      } catch (e) {}
      _stSet(st, gavetaPerfilKey(id), JSON.stringify(gaveta));
      indice.perfis.push({
        id: id, mesaId: mesaId, nome: nome, cor: cor, nivel: p.nivel, arquetipo: p.arquetipo,
        criadoEm: agora, atualizadoEm: agora
      });
      res.criados.push(nome);
    });
    gravarIndicePerfis(st, indice);
    res.indice = indice;
    return res;
  }

  // Pacote da Mesa: só Regras da Casa e Homebrew, para mandar no Discord da mesa
  function montarPacoteMesa(snapAtivo, mesaNome, extras) {
    var ex = extras || {};
    var limpo = soSecoesDaMesa(sanitizarBackup(soSecoesDaMesa(snapAtivo)));
    return Object.assign({
      app: APP_ID,
      v: APP_LINK_V,
      tipo: 'pacote-mesa',
      versaoBackup: BACKUP_SCHEMA_V,
      versaoApp: ex.versaoApp || '',
      exportadoEm: ex.exportadoEm || new Date().toISOString(),
      mesaNome: typeof mesaNome === 'string' ? mesaNome.slice(0, 60) : '',
      checksum: gerarChecksumBackup(limpo)
    }, limpo);
  }

  // Link de personagem (?p=): só as seções do personagem, sem mesa nem cartão
  function montarPacotePerfilLink(meta, dados) {
    var m = meta || {};
    return {
      app: APP_ID,
      v: APP_LINK_V,
      tipo: 'perfil',
      nome: typeof m.nome === 'string' ? m.nome.slice(0, 60) : '',
      cor: typeof m.cor === 'string' ? m.cor : 'ouro',
      dados: (function () { var x = soSecoesDoPerfil(sanitizarBackup(dados)); delete x.diario; return x; })()
    };
  }

  function validarPacotePerfilLink(obj) {
    if (!obj || typeof obj !== 'object' || obj.app !== APP_ID || obj.tipo !== 'perfil' || !obj.dados) {
      return { ok: false, erro: 'Este link não traz um personagem da Calculadora do Forjador.' };
    }
    var limpo = soSecoesDoPerfil(sanitizarBackup(obj.dados));
    if (!Object.keys(limpo).length) return { ok: false, erro: 'O link de personagem está vazio.' };
    var st = limpo.state || {};
    var nome = (typeof obj.nome === 'string' && obj.nome.trim()) ? obj.nome.trim()
      : ((typeof st.nomePersonagem === 'string' && st.nomePersonagem.trim()) ? st.nomePersonagem.trim() : 'Personagem do link');
    return {
      ok: true,
      nome: nome.slice(0, 60),
      cor: typeof obj.cor === 'string' ? obj.cor : 'ouro',
      nivel: Math.max(1, Math.min(20, Math.floor(num(st.nivelForjador, 1)))),
      arquetipo: st.arquetipoForjador || 'geral',
      saldoPo: limpo.carteira ? carteiraParaPc(limpo.carteira) / 100 : 0,
      limpo: limpo
    };
  }
