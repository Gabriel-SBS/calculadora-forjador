  // Modo Sessão e Diário de Campanha (v9.0). No início da sessão guarda uma foto
  // do personagem; no fim compara com a tela e monta o resumo. Nada aqui rola
  // dado: só compara o que o jogador já registrou.
  var DIARIO_MAX = 200;
  var SESSAO_EVENTOS_MAX = 60;

  function fotografarSessao(dados) {
    var d = dados || {};
    return {
      carteiraPc: d.carteira ? carteiraParaPc(d.carteira) : 0,
      lista: (Array.isArray(d.lista) ? d.lista : []).map(function (r) {
        return { id: r.id, nome: r.nome, feito: !!r.feito, qtd: Math.max(1, Math.floor(num(r.qtd, 1))) };
      }),
      estoqueMateriais: (Array.isArray(d.estoqueMateriais) ? d.estoqueMateriais : []).map(function (x) {
        return { nome: x.nome, kg: num(x.kg, 0) };
      }),
      estoqueRamos: Object.assign({}, d.estoqueRamos || {}),
      estoquePolvora: Math.max(0, Math.floor(num(d.estoquePolvora, 0))),
      durabilidade: (Array.isArray(d.itensDurabilidade) ? d.itensDurabilidade : []).map(function (it) {
        return { id: it.id, nome: it.nome, atualDado: it.atualDado, maxDado: it.maxDado };
      })
    };
  }

  function proximoNumeroSessao(diario) {
    var maior = 0;
    (Array.isArray(diario) ? diario : []).forEach(function (e) {
      var n = Math.floor(num(e && e.numero, 0));
      if (n > maior) maior = n;
    });
    return maior + 1;
  }

  function iniciarSessao(dados, diario, agoraIso) {
    return {
      numero: proximoNumeroSessao(diario),
      iniciadaEm: agoraIso || new Date().toISOString(),
      foto: fotografarSessao(dados),
      eventos: []
    };
  }

  // tipo: 'descanso' ou 'bracal'. Devolve uma sessão nova (não mexe na original).
  function registrarEventoSessao(sessao, tipo, texto, agoraIso) {
    if (!sessao) return sessao;
    var ev = { tipo: String(tipo || 'nota'), texto: String(texto || '').slice(0, 240), ts: agoraIso || new Date().toISOString() };
    var out = Object.assign({}, sessao);
    out.eventos = (Array.isArray(sessao.eventos) ? sessao.eventos : []).concat([ev]).slice(-SESSAO_EVENTOS_MAX);
    return out;
  }

  function _somaPorNome(arr) {
    var m = {};
    (arr || []).forEach(function (x) {
      if (!x || !x.nome) return;
      m[x.nome] = Math.round(((m[x.nome] || 0) + num(x.kg, 0)) * 100) / 100;
    });
    return m;
  }

  function compararSessao(sessao, dadosAtuais) {
    var foto = (sessao && sessao.foto) || fotografarSessao({});
    var agora = fotografarSessao(dadosAtuais);
    var eventos = (sessao && Array.isArray(sessao.eventos)) ? sessao.eventos : [];

    var antesLista = {};
    foto.lista.forEach(function (r) { antesLista[r.id] = r; });
    var concluidos = agora.lista.filter(function (r) {
      var antes = antesLista[r.id];
      return r.feito && (!antes || !antes.feito);
    }).map(function (r) { return r.qtd > 1 ? r.nome + ' ×' + r.qtd : r.nome; });

    var matAntes = _somaPorNome(foto.estoqueMateriais);
    var matDepois = _somaPorNome(agora.estoqueMateriais);
    var materiais = [];
    Object.keys(matAntes).concat(Object.keys(matDepois)).forEach(function (nome) {
      if (materiais.some(function (m) { return m.nome === nome; })) return;
      var delta = Math.round(((matDepois[nome] || 0) - (matAntes[nome] || 0)) * 100) / 100;
      if (delta !== 0) materiais.push({ nome: nome, deltaKg: delta });
    });

    var ramos = [];
    var idsRamos = {};
    Object.keys(foto.estoqueRamos).concat(Object.keys(agora.estoqueRamos)).forEach(function (k) { idsRamos[k] = true; });
    Object.keys(idsRamos).forEach(function (id) {
      var delta = Math.floor(num(agora.estoqueRamos[id], 0)) - Math.floor(num(foto.estoqueRamos[id], 0));
      if (delta !== 0) ramos.push({ nome: (typeof RAMOS_MAP !== 'undefined' && RAMOS_MAP[id]) ? RAMOS_MAP[id].nome : id, delta: delta });
    });

    var durAntes = {};
    foto.durabilidade.forEach(function (it) { durAntes[it.id] = it; });
    var durabilidade = [];
    var arsenalNovos = [];
    agora.durabilidade.forEach(function (it) {
      var antes = durAntes[it.id];
      if (!antes) { arsenalNovos.push(it.nome); return; }
      if (antes.atualDado !== it.atualDado) durabilidade.push({ nome: it.nome, de: antes.atualDado, para: it.atualDado });
    });

    return {
      ouroDeltaPc: agora.carteiraPc - foto.carteiraPc,
      concluidos: concluidos,
      arsenalNovos: arsenalNovos,
      materiais: materiais,
      ramos: ramos,
      polvoraDelta: agora.estoquePolvora - foto.estoquePolvora,
      durabilidade: durabilidade,
      bracal: eventos.filter(function (e) { return e.tipo === 'bracal'; }).map(function (e) { return e.texto; }),
      descansos: eventos.filter(function (e) { return e.tipo === 'descanso'; }).map(function (e) { return e.texto; })
    };
  }

  function _sinal(n, txt) {
    return (n > 0 ? '+' : '−') + txt;
  }

  // Linhas do resumo sem formatação de Discord nem de Markdown; cada saída
  // decide como enfeitar. Seções vazias somem.
  function linhasResumoSessao(r) {
    var res = r || {};
    var linhas = [];
    if (res.ouroDeltaPc) linhas.push({ rotulo: 'Ouro', texto: _sinal(res.ouroDeltaPc, fmtMoeda(Math.abs(res.ouroDeltaPc) / 100)) });
    if (res.concluidos && res.concluidos.length) linhas.push({ rotulo: 'Concluídos', texto: res.concluidos.join(', ') });
    if (res.arsenalNovos && res.arsenalNovos.length) linhas.push({ rotulo: 'Itens novos na Durabilidade', texto: res.arsenalNovos.join(', ') });
    if (res.materiais && res.materiais.length) {
      linhas.push({ rotulo: 'Matéria-prima', texto: res.materiais.map(function (m) { return m.nome + ' ' + _sinal(m.deltaKg, fmtKg(Math.abs(m.deltaKg))); }).join(', ') });
    }
    if (res.ramos && res.ramos.length) {
      linhas.push({ rotulo: 'Ramos', texto: res.ramos.map(function (x) { return x.nome + ' ' + _sinal(x.delta, String(Math.abs(x.delta))); }).join(', ') });
    }
    if (res.polvoraDelta) {
      var abs = Math.abs(res.polvoraDelta);
      linhas.push({ rotulo: 'Pólvora', texto: _sinal(res.polvoraDelta, abs + (abs === 1 ? ' carga' : ' cargas')) });
    }
    if (res.durabilidade && res.durabilidade.length) {
      linhas.push({ rotulo: 'Durabilidade', texto: res.durabilidade.map(function (x) { return x.nome + ' ' + x.de + ' → ' + x.para; }).join(', ') });
    }
    if (res.bracal && res.bracal.length) linhas.push({ rotulo: 'Trabalho Braçal', texto: res.bracal.join('; ') });
    if (res.descansos && res.descansos.length) {
      linhas.push({ rotulo: res.descansos.length === 1 ? '1 descanso longo' : res.descansos.length + ' descansos longos', texto: res.descansos.join('; ') });
    }
    return linhas;
  }

  function _dataCurta(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }

  function tituloEntradaDiario(e) {
    var t = e && typeof e.titulo === 'string' && e.titulo.trim() ? e.titulo.trim() : '';
    var base = 'Sessão ' + (e && e.numero ? e.numero : '?');
    return t && t !== base ? base + ' — ' + t : base;
  }

  function textoDiscordSessao(entrada, nomePersonagem) {
    var e = entrada || {};
    var cab = '**' + tituloEntradaDiario(e) + '**' + (nomePersonagem ? ' · ' + nomePersonagem : '');
    var data = _dataCurta(e.encerradaEm || e.iniciadaEm);
    var out = [cab + (data ? ' (' + data + ')' : '')];
    var linhas = linhasResumoSessao(e.resumo);
    if (!linhas.length) out.push('Nada mudou na oficina nesta sessão.');
    linhas.forEach(function (l) { out.push('• **' + l.rotulo + ':** ' + l.texto); });
    if (e.notas && e.notas.trim()) out.push('', e.notas.trim());
    return out.join('\n');
  }

  function markdownSessao(entrada) {
    var e = entrada || {};
    var data = _dataCurta(e.encerradaEm || e.iniciadaEm);
    var out = ['## ' + tituloEntradaDiario(e) + (data ? ' (' + data + ')' : ''), ''];
    var linhas = linhasResumoSessao(e.resumo);
    if (!linhas.length) out.push('_Nada mudou na oficina nesta sessão._');
    linhas.forEach(function (l) { out.push('- **' + l.rotulo + ':** ' + l.texto); });
    if (e.notas && e.notas.trim()) out.push('', e.notas.trim());
    return out.join('\n');
  }

  function markdownDiario(diario, nomePersonagem) {
    var lista = (Array.isArray(diario) ? diario : []).slice().sort(function (a, b) { return num(b.numero, 0) - num(a.numero, 0); });
    var out = ['# Diário de Campanha' + (nomePersonagem ? ' — ' + nomePersonagem : ''), ''];
    if (!lista.length) out.push('_Nenhuma sessão registrada ainda._');
    lista.forEach(function (e) { out.push(markdownSessao(e), ''); });
    return out.join('\n').replace(/\n+$/, '') + '\n';
  }

  function criarEntradaDiario(sessao, resumo, titulo, notas, agoraIso) {
    var s = sessao || {};
    return {
      id: 'ses_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      numero: Math.max(1, Math.floor(num(s.numero, 1))),
      titulo: typeof titulo === 'string' ? titulo.trim().slice(0, 80) : '',
      notas: typeof notas === 'string' ? notas.trim().slice(0, 4000) : '',
      iniciadaEm: s.iniciadaEm || '',
      encerradaEm: agoraIso || new Date().toISOString(),
      resumo: resumo || {}
    };
  }

  function sanitizarSessaoAtiva(obj) {
    if (!obj || typeof obj !== 'object' || !obj.foto || typeof obj.foto !== 'object') return null;
    return {
      numero: Math.max(1, Math.floor(num(obj.numero, 1))),
      iniciadaEm: typeof obj.iniciadaEm === 'string' ? obj.iniciadaEm : '',
      foto: obj.foto,
      eventos: (Array.isArray(obj.eventos) ? obj.eventos : []).filter(function (e) {
        return e && typeof e === 'object' && typeof e.tipo === 'string';
      }).slice(-SESSAO_EVENTOS_MAX)
    };
  }

  function sanitizarDiario(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      out.push({
        id: typeof e.id === 'string' && e.id ? e.id : ('ses_' + out.length + '_' + Math.random().toString(36).slice(2, 6)),
        numero: Math.max(1, Math.floor(num(e.numero, out.length + 1))),
        titulo: typeof e.titulo === 'string' ? e.titulo.slice(0, 80) : '',
        notas: typeof e.notas === 'string' ? e.notas.slice(0, 4000) : '',
        iniciadaEm: typeof e.iniciadaEm === 'string' ? e.iniciadaEm : '',
        encerradaEm: typeof e.encerradaEm === 'string' ? e.encerradaEm : '',
        resumo: e.resumo && typeof e.resumo === 'object' ? e.resumo : {}
      });
    });
    return out.slice(-DIARIO_MAX);
  }

  // filtro: 'todas', 'notas' (com anotação), 'ouro' (mexeu no ouro) ou 'concluidos'
  function filtrarDiario(diario, busca, filtro) {
    var q = normalizeSearch(busca || '');
    return (Array.isArray(diario) ? diario : []).filter(function (e) {
      var r = e.resumo || {};
      if (filtro === 'notas' && !(e.notas && e.notas.trim())) return false;
      if (filtro === 'ouro' && !r.ouroDeltaPc) return false;
      if (filtro === 'concluidos' && !(r.concluidos && r.concluidos.length)) return false;
      if (!q) return true;
      return normalizeSearch(markdownSessao(e)).indexOf(q) !== -1;
    }).sort(function (a, b) { return num(b.numero, 0) - num(a.numero, 0); });
  }
