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

  function planejarConclusaoItemLista(item, itemState, recursos) {
    if (!item || typeof item !== 'object') return { ok: false, motivo: 'invalido', msg: 'Item inválido.' };
    var rec = recursos || {};
    var q = Math.max(1, Math.floor(num(item.qtd, 1)));
    var ofi = item.oficina || 'forja';
    var cartAtual = rec.carteira || { po: 0, pp: 0, pc: 0 };
    var estMatAtual = Array.isArray(rec.estoqueMateriais) ? rec.estoqueMateriais.map(function (e) { return Object.assign({}, e); }) : [];
    var estRamosAtual = rec.estoqueRamos && typeof rec.estoqueRamos === 'object' ? Object.assign({}, rec.estoqueRamos) : null;
    var estPolvAtual = typeof rec.estoquePolvora === 'number' && isFinite(rec.estoquePolvora) ? Math.max(0, Math.floor(rec.estoquePolvora)) : null;

    // 1) Carteira
    var valUnit = item.valor != null ? num(item.valor, 0) : num(item.po, 0);
    var deltaPc = valUnit > 0 ? Math.round((item.venda ? valUnit : -valUnit) * q * 100) : 0;
    var novoSaldo = pcParaMoedas(carteiraParaPc(cartAtual));
    if (deltaPc !== 0) {
      var resCart = aplicarDeltaCarteira(cartAtual, deltaPc);
      if (!resCart.ok) {
        return {
          ok: false,
          motivo: 'saldo',
          faltamPc: resCart.faltamPc,
          msg: 'Saldo insuficiente na Carteira para concluir ' + item.nome + ': faltam ' + fmtMoeda(resCart.faltamPc / 100) + '.'
        };
      }
      novoSaldo = resCart.novoSaldo;
    }

    // 2) Estoque de Matéria-Prima (Forja, exceto conserto)
    var estMatAplicado = false;
    var estMatKgTotal = 0;
    var estMatResumo = '';
    var novoEstMat = estMatAtual;
    if (ofi === 'forja' && !item.conserto && itemState && estMatAtual.length) {
      var cons = calcConsumoEstoquePure(itemState, estMatAtual);
      if (cons && cons.itens && cons.itens.length) {
        var reqQtd = cons.itens.map(function (x) {
          var precisa = Math.round(x.precisaKg * q * 100) / 100;
          return { key: x.key, nome: x.nome, precisaKg: precisa, temKg: x.temKg, faltaKg: Math.max(0, Math.round((precisa - x.temKg) * 100) / 100) };
        });
        var faltaAlgo = reqQtd.some(function (x) { return x.faltaKg > 0; });
        if (!faltaAlgo) {
          novoEstMat = abaterEstoquePure(estMatAtual, reqQtd);
          estMatAplicado = true;
          estMatKgTotal = Math.round(cons.totalKg * q * 100) / 100;
          estMatResumo = reqQtd.map(function (x) { return fmtKg(x.precisaKg) + ' de ' + x.nome; }).join(' + ');
        }
      }
    }

    // 3) Durabilidade (Forja com dureza, exceto venda/conserto)
    var durNovo = null;
    if (ofi === 'forja' && !item.venda && !item.conserto && item.dureza && (item.dureza === '∞' || DUR_ESCALA.indexOf(item.dureza) >= 1)) {
      var matsTxt = Array.isArray(item.mats) && item.mats.length ? ' de ' + item.mats.join(' + ') : '';
      durNovo = {
        nome: (item.nome || 'Item forjado') + matsTxt,
        maxDado: item.dureza,
        atualDado: item.dureza,
        snap: typeof item.snap === 'string' ? item.snap : '',
        estado: 'mochila',
        origem: 'Forjado'
      };
      if (item.pesoKg != null && num(item.pesoKg, -1) > 0) durNovo.pesoKg = Math.round(num(item.pesoKg, 0) * 100) / 100;
    }

    // 4) Herbalismo -> Estoque dos 8 Ramos (quando origem = 'estoque')
    var ramosAplicado = false;
    var ramosQtdTotal = 0;
    var novoEstRamos = estRamosAtual;
    if (ofi === 'herbalismo' && itemState && itemState.herbalOrigem === 'estoque' && itemState.herbalId && estRamosAtual && typeof herbalById === 'function') {
      var hRec = herbalById(itemState.herbalId);
      if (hRec && Array.isArray(hRec.ramos) && hRec.ramos.length) {
        var multQtd = q * Math.max(1, Math.floor(num(itemState.herbalQtd, 1)));
        var temTodosRamos = hRec.ramos.every(function (rm) {
          return Math.max(0, Math.floor(num(estRamosAtual[rm.id], 0))) >= rm.qtd * multQtd;
        });
        if (temTodosRamos) {
          novoEstRamos = Object.assign({}, estRamosAtual);
          hRec.ramos.forEach(function (rm) {
            novoEstRamos[rm.id] = Math.max(0, Math.floor(num(novoEstRamos[rm.id], 0)) - rm.qtd * multQtd);
            ramosQtdTotal += rm.qtd * multQtd;
          });
          ramosAplicado = true;
        }
      }
    }

    // 5) Bombas & Pólvora -> Estoque de Pólvora
    var polvoraDelta = 0;
    var novoEstPolv = estPolvAtual;
    if (ofi === 'bombas' && estPolvAtual != null) {
      if (item.subtipo === 'polvora') {
        var lotesP = q * Math.max(1, Math.floor(num(itemState && itemState.bmPolvQtd, 1)));
        polvoraDelta = lotesP * 2;
        novoEstPolv = estPolvAtual + polvoraDelta;
      } else if (!item.subtipo || item.subtipo === 'bomba') {
        var cargasUsadas = q * Math.max(1, Math.floor(num(itemState && itemState.bombaQtd, 1)));
        if (estPolvAtual >= cargasUsadas) {
          polvoraDelta = -cargasUsadas;
          novoEstPolv = estPolvAtual - cargasUsadas;
        }
      }
    }

    return {
      ok: true,
      deltaPc: deltaPc,
      novoSaldo: novoSaldo,
      estMatAplicado: estMatAplicado,
      estMatKgTotal: estMatKgTotal,
      estMatResumo: estMatResumo,
      novoEstMat: novoEstMat,
      durNovo: durNovo,
      ramosAplicado: ramosAplicado,
      ramosQtdTotal: ramosQtdTotal,
      novoEstRamos: novoEstRamos,
      polvoraDelta: polvoraDelta,
      novoEstPolv: novoEstPolv
    };
  }

  function planejarConclusaoLoteLista(itensPendentes, statesPorId, recursos) {
    var rec = {
      carteira: recursos && recursos.carteira ? Object.assign({}, recursos.carteira) : { po: 0, pp: 0, pc: 0 },
      estoqueMateriais: recursos && Array.isArray(recursos.estoqueMateriais) ? recursos.estoqueMateriais.map(function (e) { return Object.assign({}, e); }) : [],
      estoqueRamos: recursos && recursos.estoqueRamos ? Object.assign({}, recursos.estoqueRamos) : null,
      estoquePolvora: recursos && typeof recursos.estoquePolvora === 'number' ? recursos.estoquePolvora : null
    };
    var planos = [];
    var totalDeltaPc = 0;
    var totalKg = 0;
    var totalRamos = 0;
    var totalPolvoraDelta = 0;
    var durNovos = [];

    for (var i = 0; i < (itensPendentes || []).length; i++) {
      var it = itensPendentes[i];
      var st = statesPorId && it.id ? statesPorId[it.id] : null;
      var p = planejarConclusaoItemLista(it, st, rec);
      if (!p.ok) return p;
      planos.push({ item: it, plano: p });
      rec.carteira = Object.assign({}, rec.carteira, p.novoSaldo);
      rec.estoqueMateriais = p.novoEstMat;
      if (p.novoEstRamos) rec.estoqueRamos = p.novoEstRamos;
      if (p.novoEstPolv != null) rec.estoquePolvora = p.novoEstPolv;
      totalDeltaPc += p.deltaPc;
      totalKg = Math.round((totalKg + p.estMatKgTotal) * 100) / 100;
      totalRamos += p.ramosQtdTotal;
      totalPolvoraDelta += p.polvoraDelta;
      if (p.durNovo) durNovos.push(p.durNovo);
    }
    return {
      ok: true,
      count: planos.length,
      totalDeltaPc: totalDeltaPc,
      novoSaldo: pcParaMoedas(carteiraParaPc(rec.carteira)),
      novoEstMat: rec.estoqueMateriais,
      totalKg: totalKg,
      novoEstRamos: rec.estoqueRamos,
      totalRamos: totalRamos,
      novoEstPolv: rec.estoquePolvora,
      totalPolvoraDelta: totalPolvoraDelta,
      durNovos: durNovos,
      planos: planos
    };
  }

  function dividirSaquePc(totalPc, jogadores) {
    var tot = Math.max(0, Math.round(num(totalPc, 0)));
    var n = Math.max(2, Math.min(20, Math.floor(num(jogadores, 2))));
    var partePc = Math.floor(tot / n);
    var restoPc = tot - (partePc * n);
    return {
      totalPc: tot,
      jogadores: n,
      partePc: partePc,
      restoPc: restoPc,
      parteMoedas: pcParaMoedas(partePc)
    };
  }

  var ARQ_NOMES_RESUMO = {
    geral: 'Geral',
    batalha: 'Forjado na Batalha',
    arcano: 'Forja Arcana',
    alquimista: 'Forjador Alquimista'
  };

  function gerarResumoSessaoDiscord(dados) {
    var d = dados || {};
    var st = d.state || {};
    var nv = Math.max(1, Math.min(20, Math.floor(num(st.nivelForjador, 1))));
    var arq = ARQ_NOMES_RESUMO[st.arquetipoForjador] || 'Geral';
    var bp = typeof forjadorBp === 'function' ? forjadorBp(nv) : (2 + Math.floor((nv - 1) / 4));
    var nomePers = typeof st.nomePersonagem === 'string' && st.nomePersonagem.trim() ? st.nomePersonagem.trim() : '';
    var tituloPers = nomePers ? (nomePers + ' · Forjador Nv. ' + nv) : ('Forjador Nv. ' + nv);
    var linhas = ['**Resumo da Sessão — ' + tituloPers + ' (' + arq + ' · BP +' + bp + ')**'];

    // Carteira
    if (d.carteira) {
      var saldoPc = carteiraParaPc(d.carteira);
      var cartLinha = '💰 **Carteira:** ' + fmtMoeda(saldoPc / 100);
      if (Array.isArray(d.carteira.hist) && d.carteira.hist.length) {
        var rHist = resumoHistoricoCarteira(d.carteira.hist, 'todos', '');
        var movPartes = [];
        if (rHist.entradasPc > 0) movPartes.push('+' + fmtMoeda(rHist.entradasPc / 100));
        if (rHist.saidasPc > 0) movPartes.push('−' + fmtMoeda(rHist.saidasPc / 100));
        if (movPartes.length) cartLinha += ' *(recente: ' + movPartes.join(' / ') + ')*';
      }
      linhas.push(cartLinha);
    }

    // Lista da sessão
    if (Array.isArray(d.lista) && d.lista.length) {
      var feitos = 0, pend = 0, pendPo = 0, pendH = 0;
      d.lista.forEach(function (r) {
        var q = Math.max(1, Math.floor(num(r.qtd, 1)));
        var v = num(r.valor != null ? r.valor : r.po, 0) * q;
        if (r.feito) { feitos++; }
        else {
          pend++;
          pendPo += v;
          if (r.horas != null) pendH += Math.max(0, (r.horas * q) - Math.max(0, num(r.horasFeitas, 0)));
        }
      });
      var lTxt = '📋 **Lista da sessão:** ' + d.lista.length + (d.lista.length === 1 ? ' item' : ' itens');
      var subL = [];
      if (feitos > 0) subL.push(feitos + (feitos === 1 ? ' concluído' : ' concluídos'));
      if (pend > 0) subL.push(pend + (pend === 1 ? ' pendente' : ' pendentes') + ' (' + fmtMoeda(pendPo) + (pendH > 0 ? ' · ' + fmt(pendH) + 'h' : '') + ')');
      if (subL.length) lTxt += ' — ' + subL.join(' · ');
      linhas.push(lTxt);
    }

    // Estoque de Matéria-Prima
    if (Array.isArray(d.estoqueMateriais) && d.estoqueMateriais.length) {
      var totKg = d.estoqueMateriais.reduce(function (t, x) { return t + Math.max(0, num(x.kg, 0)); }, 0);
      var itensEst = d.estoqueMateriais.slice(0, 6).map(function (x) { return x.nome + ' (' + fmtKg(x.kg) + ')'; }).join(', ');
      if (d.estoqueMateriais.length > 6) itensEst += ' +' + (d.estoqueMateriais.length - 6);
      linhas.push('🎒 **Matéria-Prima:** ' + fmtKg(totKg) + ' — ' + itensEst);
    }

    // Manutenção Diária
    if (Array.isArray(d.manutGrupo) && d.manutGrupo.length) {
      var mItens = d.manutGrupo.slice(0, 5).map(function (m) { return m.nome; }).join(', ');
      if (d.manutGrupo.length > 5) mItens += ' +' + (d.manutGrupo.length - 5);
      linhas.push('🔧 **Manutenção Diária (24h):** ' + d.manutGrupo.length + (d.manutGrupo.length === 1 ? ' item' : ' itens') + ' — ' + mItens);
    }

    // Durabilidade
    if (Array.isArray(d.itensDurabilidade) && d.itensDurabilidade.length) {
      var avariados = d.itensDurabilidade.filter(function (it) {
        return it.maxDado !== '∞' && it.atualDado !== it.maxDado;
      });
      if (avariados.length) {
        var avTxt = avariados.map(function (it) { return it.nome + ' (' + it.atualDado + '/' + it.maxDado + ')'; }).join(', ');
        linhas.push('🛡️ **Durabilidade:** ' + avariados.length + ' com desgaste — ' + avTxt);
      } else {
        linhas.push('🛡️ **Durabilidade:** ' + d.itensDurabilidade.length + (d.itensDurabilidade.length === 1 ? ' item intacto' : ' itens intactos'));
      }
    }

    // Pólvora e Ramos
    var extras = [];
    if (typeof d.estoquePolvora === 'number' && d.estoquePolvora > 0) {
      extras.push('Pólvora: ' + d.estoquePolvora + (d.estoquePolvora === 1 ? ' carga' : ' cargas'));
    }
    if (d.estoqueRamos && typeof d.estoqueRamos === 'object') {
      var totR = Object.keys(d.estoqueRamos).reduce(function (t, k) { return t + Math.max(0, Math.floor(num(d.estoqueRamos[k], 0))); }, 0);
      if (totR > 0) extras.push('Ramos: ' + totR);
    }
    if (d.receitasDescobertas && typeof d.receitasDescobertas === 'object') {
      var nRaros = d.receitasDescobertas.raros ? Object.keys(d.receitasDescobertas.raros).length : 0;
      var nMag = Array.isArray(d.receitasDescobertas.magicos) ? d.receitasDescobertas.magicos.length : 0;
      if (nRaros > 0 || nMag > 0) extras.push('Receitas: ' + nRaros + ' raras' + (nMag > 0 ? ' · ' + nMag + ' mág.' : ''));
    }
    if (extras.length) linhas.push('📦 **Oficinas:** ' + extras.join(' · '));

    // Sintonização (p. 129)
    if (Array.isArray(d.itensSintonizados) && d.itensSintonizados.length) {
      var limSint = typeof getLimiteSintonizacao === 'function'
        ? getLimiteSintonizacao(nv, st.modoProgressao)
        : ((nv >= 10 || st.modoProgressao === false) ? 4 : 3);
      var sintNomes = d.itensSintonizados.map(function (s) { return s.nome; }).join(', ');
      linhas.push('✨ **Sintonizados (' + d.itensSintonizados.length + '/' + limSint + '):** ' + sintNomes);
    }

    // Lembretes pendentes do Caderno da Oficina
    if (d.notasOficina && Array.isArray(d.notasOficina.lembretes)) {
      var pendLemb = d.notasOficina.lembretes.filter(function (l) { return l && !l.feito && l.texto; });
      if (pendLemb.length) {
        var lembTxt = pendLemb.slice(0, 4).map(function (l) { return l.texto; }).join(' · ');
        if (pendLemb.length > 4) lembTxt += ' +' + (pendLemb.length - 4);
        linhas.push('📝 **Lembretes:** ' + lembTxt);
      }
    }

    return linhas.join('\n');
  }

  function calcularTrabalhoBracal(nivel, ganhoBrutoPo, carteiraAtual, custoInvestimentoPo) {
    var nv = Math.max(1, Math.min(20, Math.floor(num(nivel, 2))));
    var prog = typeof forjadorProgresso === 'function' ? forjadorProgresso(nv, 'geral', {}) : { trabalhoBracalDados: '1d100' };
    var padraoInv = typeof getTrabalhoBracalCusto === 'function' ? getTrabalhoBracalCusto() : 25;
    var investimentoPo = custoInvestimentoPo != null ? Math.max(0, num(custoInvestimentoPo, padraoInv)) : padraoInv;
    var investPc = Math.round(investimentoPo * 100);
    var ganhoPo = Math.max(0, num(ganhoBrutoPo, 0));
    var ganhoPc = Math.round(ganhoPo * 100);
    var atualPc = carteiraParaPc(carteiraAtual);
    if (atualPc < investPc) {
      return {
        ok: false,
        motivo: 'investimento',
        dados: prog.trabalhoBracalDados,
        investimentoPo: investimentoPo,
        faltamPc: investPc - atualPc,
        msg: 'Você precisa de ' + fmtMoeda(investimentoPo) + ' na Carteira para iniciar Trabalho Braçal (faltam ' + fmtMoeda((investPc - atualPc) / 100) + ').'
      };
    }
    var deltaPc = ganhoPc - investPc;
    var res = aplicarDeltaCarteira(carteiraAtual, deltaPc);
    if (!res.ok) {
      return {
        ok: false,
        motivo: 'saldo',
        dados: prog.trabalhoBracalDados,
        investimentoPo: investimentoPo,
        faltamPc: res.faltamPc,
        msg: 'Saldo insuficiente na Carteira.'
      };
    }
    return {
      ok: true,
      dados: prog.trabalhoBracalDados,
      investimentoPo: investimentoPo,
      ganhoPo: ganhoPo,
      liquidoPo: deltaPc / 100,
      deltaPc: deltaPc,
      novoSaldo: res.novoSaldo
    };
  }

  function avancarDiaOleoDurabilidade(itensDur) {
    var listaCopia = (Array.isArray(itensDur) ? itensDur : []).map(function (it) { return Object.assign({}, it); });
    var ativosAntes = 0;
    var expirados = [];
    listaCopia.forEach(function (it) {
      var dias = Math.max(0, Math.min(7, Math.floor(num(it.oleoDias, 0))));
      if (dias > 0) {
        ativosAntes++;
        var prox = dias - 1;
        it.oleoDias = prox;
        if (prox === 0) expirados.push(it.nome || 'Item');
      } else {
        it.oleoDias = 0;
      }
    });
    return {
      itens: listaCopia,
      ativosAntes: ativosAntes,
      expirados: expirados
    };
  }

  // Exportação da Lista da sessão em CSV (com BOM UTF-8 para Excel e Google Sheets)
  function _csvCell(val) {
    var s = val == null ? '' : String(val);
    if (/[",\r\n;]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function gerarCsvLista(listaArr) {
    var rows = Array.isArray(listaArr) ? listaArr : [];
    var header = ['Item', 'Oficina', 'Qtd', 'Custo Unitário (PO)', 'Total (PO)', 'Horas Totais', 'Peso Total (kg)', 'Status', 'Detalhes'];
    var linhas = [header.map(_csvCell).join(',')];
    rows.forEach(function (r) {
      if (!r || typeof r !== 'object') return;
      var q = Math.max(1, Math.floor(num(r.qtd, 1)));
      var unit = num(r.valor != null ? r.valor : r.po, 0);
      var tot = unit * q;
      var horas = r.horas != null ? (num(r.horas, 0) * q) : '';
      var peso = r.pesoKg != null ? (num(r.pesoKg, 0) * q) : '';
      var status = r.feito ? 'Concluído' : 'Pendente';
      var det = [];
      if (Array.isArray(r.mats) && r.mats.length) det.push(r.mats.join(' + '));
      if (Array.isArray(r.mods) && r.mods.length) det.push(r.mods.join(', '));
      if (r.detalhes) det.push(r.detalhes);
      linhas.push([
        r.nome || 'Item',
        r.oficina || 'forja',
        q,
        unit.toFixed(2),
        tot.toFixed(2),
        horas === '' ? '' : (Math.round(horas * 100) / 100),
        peso === '' ? '' : (Math.round(peso * 100) / 100),
        status,
        det.join(' · ')
      ].map(_csvCell).join(','));
    });
    return '\uFEFF' + linhas.join('\r\n');
  }

  // Exportação consolidada da Ficha da Oficina em Markdown (.md) para Obsidian / Notion
  function gerarFichaOficinaMarkdown(dados) {
    var d = dados || {};
    var st = d.state || {};
    var nv = Math.max(1, Math.min(20, Math.floor(num(st.nivelForjador, 1))));
    var arq = ARQ_NOMES_RESUMO[st.arquetipoForjador] || 'Geral';
    var bp = typeof forjadorBp === 'function' ? forjadorBp(nv) : (2 + Math.floor((nv - 1) / 4));
    var dataIso = d.dataIso || new Date().toISOString().slice(0, 10);
    var nomePersMd = typeof st.nomePersonagem === 'string' && st.nomePersonagem.trim() ? st.nomePersonagem.trim() : '';
    var cabMd = nomePersMd ? (nomePersMd + ' · Forjador Nv. ' + nv) : ('Forjador Nv. ' + nv);
    var out = [
      '# Ficha da Oficina — ' + cabMd + ' (' + arq + ')',
      '',
      '- **Data:** ' + dataIso,
      '- **Bônus de Proficiência:** +' + bp,
      '- **Oficina ativa:** ' + (st.oficina || 'forja')
    ];

    if (d.regrasCasa && typeof regrasCasaAtivas === 'function' && regrasCasaAtivas(d.regrasCasa)) {
      var rc = d.regrasCasa;
      var rcPartes = [];
      if (rc.horasDia !== 12) rcPartes.push(rc.horasDia + 'h/dia');
      if (rc.artesaoDesconto !== 20) rcPartes.push('Artesão ' + rc.artesaoDesconto + '%');
      if (rc.trabalhoBracalCusto !== 25) rcPartes.push('Trabalho Braçal ' + fmtMoeda(rc.trabalhoBracalCusto));
      if (rc.economiaMult !== 1) rcPartes.push('Economia ' + rc.economiaMult + '×');
      if (rc.sintonizacaoLimite !== 'padrao') rcPartes.push('Sintonização máx. ' + rc.sintonizacaoLimite);
      out.push('- **Regras da Casa ativas:** ' + rcPartes.join(' · '));
    }

    // Carteira
    out.push('', '## Carteira');
    if (d.carteira) {
      var saldoPc = carteiraParaPc(d.carteira);
      out.push('**Saldo atual:** ' + fmtMoeda(saldoPc / 100) + ' (' + (d.carteira.po || 0) + ' PO · ' + (d.carteira.pp || 0) + ' PP · ' + (d.carteira.pc || 0) + ' PC)');
      if (Array.isArray(d.carteira.hist) && d.carteira.hist.length) {
        out.push('', '### Últimas movimentações');
        d.carteira.hist.slice(0, 10).forEach(function (h) {
          var sinal = h.deltaPc >= 0 ? '+' : '−';
          out.push('- ' + sinal + fmtMoeda(Math.abs(h.deltaPc) / 100) + ' — ' + (h.motivo || 'Movimentação'));
        });
      }
    } else {
      out.push('_Sem saldo registrado._');
    }

    // Lista da sessão
    out.push('', '## Lista da Sessão');
    if (Array.isArray(d.lista) && d.lista.length) {
      out.push('| Status | Item | Oficina | Qtd | Total | Horas |', '| --- | --- | --- | ---: | ---: | ---: |');
      d.lista.forEach(function (r) {
        var q = Math.max(1, Math.floor(num(r.qtd, 1)));
        var tot = num(r.valor != null ? r.valor : r.po, 0) * q;
        var hTxt = r.horas != null ? (fmt(num(r.horas, 0) * q) + 'h') : '—';
        out.push('| ' + (r.feito ? '[x]' : '[ ]') + ' | ' + String(r.nome || 'Item').replace(/\|/g, '/') + ' | ' + (r.oficina || 'forja') + ' | ' + q + ' | ' + fmtMoeda(tot) + ' | ' + hTxt + ' |');
      });
    } else {
      out.push('_Lista vazia._');
    }

    // Estoque de Matéria-Prima
    if (Array.isArray(d.estoqueMateriais) && d.estoqueMateriais.length) {
      out.push('', '## Estoque de Matéria-Prima');
      d.estoqueMateriais.forEach(function (x) {
        out.push('- **' + x.nome + ':** ' + fmtKg(x.kg) + (x.notas ? ' — ' + x.notas : ''));
      });
    }

    // Durabilidade
    if (Array.isArray(d.itensDurabilidade) && d.itensDurabilidade.length) {
      out.push('', '## Durabilidade dos Itens');
      d.itensDurabilidade.forEach(function (it) {
        var oleo = it.oleoDias > 0 ? ' · Óleo (' + it.oleoDias + 'd)' : '';
        out.push('- **' + it.nome + ':** ' + it.atualDado + ' / ' + it.maxDado + oleo);
      });
    }

    // Manutenção Diária
    if (Array.isArray(d.manutGrupo) && d.manutGrupo.length) {
      out.push('', '## Manutenção Diária (24h)');
      d.manutGrupo.forEach(function (m) {
        var mels = Array.isArray(m.melhorias) && m.melhorias.length ? ' — ' + m.melhorias.join(', ') : '';
        out.push('- **' + m.nome + '**' + mels);
      });
    }

    // Itens Sintonizados
    if (Array.isArray(d.itensSintonizados) && d.itensSintonizados.length) {
      var limS = typeof getLimiteSintonizacao === 'function' ? getLimiteSintonizacao(nv, st.modoProgressao, d.regrasCasa) : 3;
      out.push('', '## Itens Mágicos Sintonizados (' + d.itensSintonizados.length + '/' + limS + ')');
      d.itensSintonizados.forEach(function (it) {
        out.push('- **' + it.nome + '** (' + (it.raridade || 'Raro') + ')' + (it.nota ? ' — ' + it.nota : ''));
      });
    }

    // Receitas Descobertas
    if (d.receitasDescobertas && typeof d.receitasDescobertas === 'object') {
      var rarosKeys = d.receitasDescobertas.raros ? Object.keys(d.receitasDescobertas.raros) : [];
      var magList = Array.isArray(d.receitasDescobertas.magicos) ? d.receitasDescobertas.magicos : [];
      if (rarosKeys.length || magList.length) {
        out.push('', '## Receitas Descobertas');
        rarosKeys.forEach(function (id) {
          var mat = typeof materialById === 'function' ? materialById(id) : null;
          var nm = mat ? (mat.nome + ' (Tier ' + mat.tier + ')') : id;
          var nota = d.receitasDescobertas.raros[id] && d.receitasDescobertas.raros[id].nota ? ' — ' + d.receitasDescobertas.raros[id].nota : '';
          out.push('- **Material raro:** ' + nm + nota);
        });
        magList.forEach(function (m) {
          out.push('- **Item mágico:** ' + m.nome + ' (' + (m.raridade || 'Raro') + ')' + (m.nota ? ' — ' + m.nota : ''));
        });
      }
    }

    // Caderno da Oficina
    if (d.notasOficina && (d.notasOficina.texto || (Array.isArray(d.notasOficina.lembretes) && d.notasOficina.lembretes.length))) {
      out.push('', '## Caderno da Oficina e Campanha');
      if (d.notasOficina.texto && d.notasOficina.texto.trim()) {
        out.push('', d.notasOficina.texto.trim());
      }
      if (Array.isArray(d.notasOficina.lembretes) && d.notasOficina.lembretes.length) {
        out.push('', '### Lembretes');
        d.notasOficina.lembretes.forEach(function (l) {
          out.push('- [' + (l.feito ? 'x' : ' ') + '] ' + l.texto);
        });
      }
    }

    // Diário de Campanha: as 3 sessões mais recentes
    if (Array.isArray(d.diario) && d.diario.length && typeof markdownSessao === 'function') {
      var recentes = d.diario.slice().sort(function (a, b) { return num(b.numero, 0) - num(a.numero, 0); }).slice(0, 3);
      out.push('', '## Diário de Campanha (últimas sessões)');
      recentes.forEach(function (e) { out.push('', markdownSessao(e).replace(/^## /, '### ')); });
    }

    return out.join('\n') + '\n';
  }

  // Detecção automática de ícone vetorial para o Cartão PNG (10 silhuetas)
  function detectarIconeCartao(dados, st) {
    var d = dados || {};
    var s = st || {};
    var ofi = d.oficina || s.oficina || 'forja';
    var texto = normalizeSearch((d.nome || '') + ' ' + (d.sub || '') + ' ' + (s.equipNome || ''));
    if (ofi === 'herbalismo' || /\b(pocao|elixir|veneno|oleo|pomada|antidoto|balsamo|tonico|frasco)\b/.test(texto)) return 'pocao';
    if (ofi === 'bombas' || /\b(bomba|polvora|granada|explosivo|foguete|mina|fumaca|estilhaco)\b/.test(texto)) return 'bomba';
    if (/\b(lira|alaude|flauta|harpa|tambor|corneta|gaita|violino|instrumento|bandolim)\b/.test(texto)) return 'instrumento';
    if (/\b(escudo|broquel|paves)\b/.test(texto)) return 'escudo';
    if (/\b(anel|amuleto|colar|pingente|broche|bracelete|tiara|coroa|talisma|joia)\b/.test(texto)) return 'anel';
    if (/\b(arco|besta|flecha|virote|municao|funda|zarabatana|dardo)\b/.test(texto) || s.tipoItem === 'municao') return 'arco';
    if (/\b(machado|martelo|maca|malho|mangual|marreta|alabarda|picareta|clava|bordao)\b/.test(texto)) return 'machado';
    if (/\b(armadura|peitoral|cota|gibao|couro|placa|brunea|elmo|capacete|greva|manopla|manto)\b/.test(texto) || s.tipoItem === 'armadura') return 'armadura';
    if (ofi === 'arcano' || /\b(cajado|varinha|bastao|orbe|grimorio|foco|cetro|pergaminho|runa)\b/.test(texto)) return 'cajado';
    return 'espada';
  }

  // JSON estruturado do Cartão para Foundry VTT / Roll20 / macros
  function gerarJsonVttCartao(item, opts) {
    var it = item || {};
    var o = opts || {};
    return JSON.stringify({
      schema: 'calculadora-forjador-vtt-v1',
      name: it.nome || 'Item',
      type: o.tipo || 'equipment',
      subtitle: it.sub || '',
      tier: it.tier || 'C',
      icon: o.icone || 'espada',
      accentColor: o.cor || 'tier',
      stats: {
        bonus: it.mod || '—',
        durability: it.dur || '—',
        weight: it.peso || '—',
        price: it.valor || '—'
      },
      materials: it.mats || '',
      advantages: Array.isArray(it.vant) ? it.vant.slice() : [],
      disadvantages: Array.isArray(it.desv) ? it.desv.slice() : [],
      notes: it.nota || '',
      craftedBy: it.autor || '',
      source: 'Guia de Xyleff Sualky'
    }, null, 2);
  }
