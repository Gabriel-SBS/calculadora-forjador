  // Regras puras de Carteira (PO/PP/PC), Durabilidade (p. 172–173) e Estoque de Matéria-Prima
  var DUR_ESCALA = ['Quebrado', 'd4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'];

  function durabilidadePasso(atualDado, maxDado, delta) {
    if (maxDado === '∞') return '∞';
    var maxIdx = DUR_ESCALA.indexOf(maxDado);
    if (maxIdx < 1) maxIdx = 3;
    var curIdx = DUR_ESCALA.indexOf(atualDado);
    if (curIdx < 0) curIdx = maxIdx;
    var nextIdx = Math.max(0, Math.min(maxIdx, curIdx + (delta || 0)));
    return DUR_ESCALA[nextIdx];
  }

  function carteiraParaPc(c) {
    if (!c || typeof c !== 'object') return 0;
    return Math.max(0, Math.floor(num(c.po, 0))) * 100 +
      Math.max(0, Math.floor(num(c.pp, 0))) * 10 +
      Math.max(0, Math.floor(num(c.pc, 0)));
  }

  function pcParaMoedas(totalPc) {
    var t = Math.max(0, Math.round(num(totalPc, 0)));
    return {
      po: Math.floor(t / 100),
      pp: Math.floor((t % 100) / 10),
      pc: t % 10
    };
  }

  function aplicarDeltaCarteira(c, deltaPc) {
    var d = Math.round(num(deltaPc, 0));
    var atual = carteiraParaPc(c);
    if (d < 0 && atual + d < 0) {
      return { ok: false, atualPc: atual, faltamPc: Math.abs(atual + d), novoSaldo: pcParaMoedas(atual) };
    }
    return { ok: true, atualPc: atual, faltamPc: 0, novoSaldo: pcParaMoedas(atual + d) };
  }

  function calcConsumoEstoquePure(s, estoqueArr) {
    if (!s || !Array.isArray(estoqueArr)) return { ok: false, motivo: 'sem-estado', msg: '' };
    var peso = forjaPeso(s);
    if (!peso || !(peso.finalKg > 0)) {
      return {
        ok: false,
        motivo: 'sem-peso',
        msg: 'Selecione um equipamento com peso na Forja para descontar automaticamente (ou use −1 / −0,5 nos cards).'
      };
    }
    var mats = (s.materials || []).map(function (row) {
      var m = row.materialId ? materialById(row.materialId) : null;
      return m ? m.nome : (row.name || '').trim();
    }).filter(Boolean);
    if (!mats.length) {
      return {
        ok: false,
        motivo: 'sem-material',
        msg: 'Escolha ao menos um material na Forja para descontar do estoque.'
      };
    }
    var eff = estadoEfetivoProgressao(s);
    var dobro = !!(eff.melhorDosMelhores && s.tipoItem !== 'polvora');
    var totalKg = Math.round(peso.finalKg * (dobro ? 2 : 1) * 100) / 100;
    var porSlot = Math.round((totalKg / mats.length) * 100) / 100;
    var mapa = {};
    var ordem = [];
    mats.forEach(function (nm) {
      var key = normalizeSearch(nm);
      if (!mapa[key]) {
        mapa[key] = { key: key, nome: nm, precisaKg: 0 };
        ordem.push(key);
      }
      mapa[key].precisaKg = Math.round((mapa[key].precisaKg + porSlot) * 100) / 100;
    });
    var itens = ordem.map(function (key) {
      var req = mapa[key];
      var temKg = estoqueArr.reduce(function (acc, entry) {
        if (normalizeSearch(entry.nome || '') === key) return acc + Math.max(0, num(entry.kg, 0));
        return acc;
      }, 0);
      temKg = Math.round(temKg * 100) / 100;
      var faltaKg = Math.max(0, Math.round((req.precisaKg - temKg) * 100) / 100);
      return { key: key, nome: req.nome, precisaKg: req.precisaKg, temKg: temKg, faltaKg: faltaKg };
    });
    var faltando = itens.filter(function (x) { return x.faltaKg > 0; });
    return {
      ok: faltando.length === 0,
      motivo: faltando.length ? 'insuficiente' : null,
      equipNome: s.equipNome || 'Item atual',
      totalKg: totalKg,
      dobro: dobro,
      itens: itens,
      faltando: faltando
    };
  }

  function abaterEstoquePure(estoqueArr, itensReq) {
    var copia = (estoqueArr || []).map(function (e) { return Object.assign({}, e); });
    (itensReq || []).forEach(function (req) {
      var rest = req.precisaKg;
      for (var i = 0; i < copia.length && rest > 0; i++) {
        var entry = copia[i];
        if (normalizeSearch(entry.nome || '') !== req.key) continue;
        var disp = Math.max(0, num(entry.kg, 0));
        if (disp <= 0) continue;
        var usar = Math.min(disp, rest);
        entry.kg = Math.max(0, Math.round((disp - usar) * 100) / 100);
        rest = Math.max(0, Math.round((rest - usar) * 100) / 100);
      }
    });
    return copia;
  }

  function resumoHistoricoCarteira(hist, filtroTipo, termo) {
    var tipo = filtroTipo === 'entradas' || filtroTipo === 'saidas' ? filtroTipo : 'todos';
    var q = normalizeSearch(termo || '');
    var itens = [];
    var entradasPc = 0;
    var saidasPc = 0;
    (Array.isArray(hist) ? hist : []).forEach(function (h) {
      if (!h || typeof h !== 'object') return;
      var d = Math.round(num(h.deltaPc, 0));
      if (tipo === 'entradas' && !(d > 0)) return;
      if (tipo === 'saidas' && !(d < 0)) return;
      if (q && normalizeSearch(h.motivo || '').indexOf(q) === -1) return;
      itens.push(h);
      if (d > 0) entradasPc += d;
      else if (d < 0) saidasPc += Math.abs(d);
    });
    return {
      itens: itens,
      entradasPc: entradasPc,
      saidasPc: saidasPc,
      saldoPc: entradasPc - saidasPc
    };
  }
