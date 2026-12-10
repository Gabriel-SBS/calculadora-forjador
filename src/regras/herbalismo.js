  function herbalById(id) {
    if (!id) return null;
    for (var i = 0; i < HERBAL_DB.length; i++) {
      if (HERBAL_DB[i].id === id) {
        return typeof aplicarOverrideHerbal === 'function' ? aplicarOverrideHerbal(HERBAL_DB[i]) : HERBAL_DB[i];
      }
    }
    return null;
  }

  function estoqueRamosVazio() {
    var est = {};
    RAMOS_DB.forEach(function (r) { est[r.id] = 0; });
    return est;
  }

  function descontarRamosEstoque(estoque, ramosNecessarios) {
    var novo = Object.assign(estoqueRamosVazio(), estoque || {});
    var faltando = [];
    var lista = Array.isArray(ramosNecessarios)
      ? ramosNecessarios
      : Object.keys(ramosNecessarios || {}).map(function (id) { return { id: id, qtd: ramosNecessarios[id] }; });
    lista.forEach(function (rm) {
      if (!rm || !rm.id || !(rm.qtd > 0)) return;
      if (!(rm.id in novo)) return;
      var tem = Math.max(0, Math.floor(num(novo[rm.id], 0)));
      if (tem < rm.qtd) {
        faltando.push({ id: rm.id, falta: rm.qtd - tem, precisa: rm.qtd, tem: tem });
        novo[rm.id] = 0;
      } else {
        novo[rm.id] = tem - rm.qtd;
      }
    });
    return { ok: faltando.length === 0, faltando: faltando, novoEstoque: novo };
  }

  function calcListaComprasHerbal(itensLista, estoque, artesao) {
    var est = Object.assign(estoqueRamosVazio(), estoque || {});
    var totais = {};
    var qtdItens = 0;
    (itensLista || []).forEach(function (it) {
      if (!it || it.feito || it.oficina !== 'herbalismo' || !it.herbalId) return;
      var h = herbalById(it.herbalId);
      if (!h) return;
      var q = Math.max(1, Math.floor(num(it.qtd, 1))) * Math.max(1, Math.floor(num(it.herbalQtd, 1)));
      qtdItens++;
      h.ramos.forEach(function (rm) {
        if (!RAMOS_MAP[rm.id]) return;
        totais[rm.id] = (totais[rm.id] || 0) + rm.qtd * q;
      });
    });
    var disc = artesao ? (1 - getArtesaoDesconto() / 100) : 1;
    var ecoMultH = getEconomiaMult();
    var ramosTotais = [];
    var faltando = [];
    var custoTotal = 0;
    var custoFaltando = 0;
    RAMOS_DB.forEach(function (r) {
      var precisa = totais[r.id] || 0;
      if (!precisa) return;
      var tem = Math.max(0, Math.floor(num(est[r.id], 0)));
      var falta = Math.max(0, precisa - tem);
      ramosTotais.push({ id: r.id, nome: r.nome, qtd: precisa, tem: tem, falta: falta, preco: r.preco });
      custoTotal += precisa * r.preco * disc;
      if (falta > 0) {
        faltando.push({ id: r.id, nome: r.nome, falta: falta, preco: r.preco });
        custoFaltando += falta * r.preco * disc;
      }
    });
    return {
      qtdItens: qtdItens,
      ramosTotais: ramosTotais,
      faltando: faltando,
      custoTotal: minimoPc(custoTotal * ecoMultH),
      custoFaltando: minimoPc(custoFaltando * ecoMultH)
    };
  }

  function herbalCalc(s) {
    var h = herbalById(s.herbalId);
    if (!h) return null;
    var qtd = Math.max(1, Math.floor(num(s.herbalQtd, 1)));
    var ramosUnit = h.ramos.reduce(function (t, rm) {
      var pUnit = rm.precoUnit != null ? rm.precoUnit : (RAMOS_MAP[rm.id] ? RAMOS_MAP[rm.id].preco : 5);
      return t + pUnit * rm.qtd;
    }, 0);
    var ramosNecessarios = h.ramos
      .filter(function (rm) { return !!RAMOS_MAP[rm.id]; })
      .map(function (rm) { return { id: rm.id, qtd: rm.qtd * qtd }; });
    var extraUnit = h.extraCusto || 0;
    var custoRamosCheio = (ramosUnit + extraUnit) * qtd;
    var precoLojaTotal = h.preco * qtd;
    var disc = s.herbalArtesao ? (1 - getArtesaoDesconto() / 100) : 1;

    var proprio = 0;
    if (s.herbalOrigem === 'comprar-ramos') {
      proprio = custoRamosCheio * disc;
    } else if (s.herbalOrigem === 'forragear' || s.herbalOrigem === 'estoque') {
      proprio = extraUnit * qtd * disc;
    } else {
      proprio = precoLojaTotal * disc;
    }
    var lucroPct = Math.max(0, num(s.herbalLucro, 50));
    var baseVenda = proprio > 0 ? proprio : custoRamosCheio * disc;
    var lucroValor = s.herbalModo === 'vendido' ? baseVenda * (lucroPct / 100) : 0;
    var final = s.herbalModo === 'vendido' ? baseVenda + lucroValor : proprio;
    var ecoH = getEconomiaMult();
    if (ecoH !== 1) final *= ecoH;
    var horas = s.herbalOrigem === 'comprar-pronto' ? 0 : qtd * (s.herbalAjudante ? 0.5 : 1);
    return {
      h: h, qtd: qtd, ramosUnit: ramosUnit, extraUnit: extraUnit,
      ramosNecessarios: ramosNecessarios,
      custoRamosCheio: custoRamosCheio, precoLojaTotal: precoLojaTotal,
      disc: disc, proprio: proprio, baseVenda: baseVenda, lucroPct: lucroPct, lucroValor: lucroValor,
      final: minimoPc(final), subiuPara1pc: minimoPc(final) !== final, horas: horas, economiaMult: ecoH
    };
  }
