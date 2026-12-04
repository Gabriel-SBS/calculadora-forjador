  // Planejador de Downtime e Orçamento da Oficina (v9.0). Tudo em cima da Lista:
  // o planejador distribui as horas pendentes pelos dias de folga e confere,
  // na ordem da fila, se o ouro e os estoques aguentam.

  function horasRestantesItemLista(r, fatorHoras) {
    if (!r || r.horas == null) return null;
    var q = Math.max(1, Math.floor(num(r.qtd, 1)));
    var f = num(fatorHoras, 1) > 0 ? num(fatorHoras, 1) : 1;
    var total = num(r.horas, 0) * q;
    var feitas = Math.min(total, Math.max(0, num(r.horasFeitas, 0)));
    return Math.round(Math.max(0, total - feitas) * f * 100) / 100;
  }

  // itens: pendentes da Lista já na ordem da fila.
  // opcoes: { dias, horasDia, fatores: { id: multiplicador de horas } }
  function planejarDowntime(itens, statesPorId, recursos, opcoes) {
    var o = opcoes || {};
    var dias = Math.max(1, Math.min(60, Math.floor(num(o.dias, 1))));
    var horasDia = Math.max(1, Math.min(24, num(o.horasDia, 8)));
    var fatores = o.fatores || {};
    var rec = {
      carteira: recursos && recursos.carteira ? Object.assign({}, recursos.carteira) : { po: 0, pp: 0, pc: 0 },
      estoqueMateriais: recursos && Array.isArray(recursos.estoqueMateriais) ? recursos.estoqueMateriais.map(function (e) { return Object.assign({}, e); }) : [],
      estoqueRamos: recursos && recursos.estoqueRamos ? Object.assign({}, recursos.estoqueRamos) : null,
      estoquePolvora: recursos && typeof recursos.estoquePolvora === 'number' ? recursos.estoquePolvora : null
    };
    var linhaDias = [];
    for (var d = 0; d < dias; d++) linhaDias.push({ dia: d + 1, horas: 0, entradas: [] });
    var horasDisponiveis = dias * horasDia;
    var usadas = 0;
    var saida = [];
    var alertas = [];
    var deltaPc = 0;

    (Array.isArray(itens) ? itens : []).forEach(function (r) {
      if (!r || r.feito) return;
      var st = statesPorId && r.id ? statesPorId[r.id] : null;
      var h = horasRestantesItemLista(r, fatores[r.id]);
      var item = { id: r.id, nome: r.nome, qtd: Math.max(1, Math.floor(num(r.qtd, 1))), horas: h, feitasNoPlano: 0, status: 'ok', alertas: [], inicioDia: null, fimDia: null };

      // Recursos, na ordem: quem vem antes na fila gasta primeiro
      var p = planejarConclusaoItemLista(r, st, rec);
      if (!p.ok) {
        item.alertas.push(p.motivo === 'saldo' ? 'Falta ' + fmtMoeda(p.faltamPc / 100) + ' na Carteira' : (p.msg || 'Não dá para concluir'));
        item.status = 'semRecurso';
      } else {
        var ofi = r.oficina || 'forja';
        if (ofi === 'forja' && !r.conserto && st && rec.estoqueMateriais.length && !p.estMatAplicado) {
          var cons = calcConsumoEstoquePure(st, rec.estoqueMateriais);
          if (cons && cons.itens && cons.itens.some(function (x) { return x.faltaKg > 0 || x.temKg < x.precisaKg * item.qtd; })) {
            item.alertas.push('Estoque de matéria-prima não cobre (compra à parte)');
          }
        }
        if (ofi === 'herbalismo' && st && st.herbalOrigem === 'estoque' && !p.ramosAplicado) {
          item.alertas.push('Faltam ramos no estoque');
        }
        if (ofi === 'bombas' && (!r.subtipo || r.subtipo === 'bomba') && rec.estoquePolvora != null && p.polvoraDelta === 0) {
          item.alertas.push('Falta pólvora no estoque');
        }
        rec.carteira = Object.assign({}, rec.carteira, p.novoSaldo);
        rec.estoqueMateriais = p.novoEstMat;
        if (p.novoEstRamos) rec.estoqueRamos = p.novoEstRamos;
        if (p.novoEstPolv != null) rec.estoquePolvora = p.novoEstPolv;
        deltaPc += p.deltaPc;
      }

      // Tempo: sem horas (compra pronta, tempo do Mestre) não ocupa a agenda
      if (h != null && h > 0) {
        var resta = h;
        for (var i = 0; i < linhaDias.length && resta > 0.0001; i++) {
          var livre = Math.round((horasDia - linhaDias[i].horas) * 100) / 100;
          if (livre <= 0) continue;
          var pega = Math.min(livre, resta);
          linhaDias[i].horas = Math.round((linhaDias[i].horas + pega) * 100) / 100;
          linhaDias[i].entradas.push({ id: r.id, nome: r.nome, horas: Math.round(pega * 100) / 100 });
          if (item.inicioDia == null) item.inicioDia = i + 1;
          item.fimDia = i + 1;
          resta = Math.round((resta - pega) * 100) / 100;
          item.feitasNoPlano = Math.round((item.feitasNoPlano + pega) * 100) / 100;
          usadas += pega;
        }
        if (resta > 0.0001) {
          // sem ouro o item já não fecha; o aviso de ouro vale mais que o de tempo
          if (item.status !== 'semRecurso') item.status = item.feitasNoPlano > 0 ? 'parcial' : 'fora';
          item.alertas.push(item.feitasNoPlano > 0 ? 'Faltam ' + fmt(resta) + 'h depois da folga' : 'Não cabe nesses dias');
        }
      }
      item.alertas.forEach(function (a) { alertas.push(r.nome + ': ' + a); });
      saida.push(item);
    });

    usadas = Math.round(usadas * 100) / 100;
    return {
      dias: dias,
      horasDia: horasDia,
      itens: saida,
      linhaDoTempo: linhaDias,
      horasDisponiveis: horasDisponiveis,
      horasUsadas: usadas,
      horasLivres: Math.round((horasDisponiveis - usadas) * 100) / 100,
      deltaPc: deltaPc,
      saldoFinal: rec.carteira,
      alertas: alertas,
      concluem: saida.filter(function (x) { return x.status === 'ok'; }).map(function (x) { return x.id; }),
      // sem ouro o item não fecha, mas as horas trabalhadas contam como progresso
      parciais: saida.filter(function (x) { return x.status !== 'ok' && x.feitasNoPlano > 0; })
        .map(function (x) { return { id: x.id, horas: x.feitasNoPlano }; })
    };
  }

  // Move um item da fila uma posição para cima (-1) ou para baixo (+1).
  function moverNaFila(ids, id, passo) {
    var out = (Array.isArray(ids) ? ids : []).slice();
    var i = out.indexOf(id);
    var j = i + (passo < 0 ? -1 : 1);
    if (i === -1 || j < 0 || j >= out.length) return out;
    var tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
    return out;
  }

  // ---- Orçamento / Recibo ----
  // Item marcado como venda já tem preço de venda; os outros recebem a margem
  // sobre o custo. Conserto entra pelo custo do conserto mais a margem.
  function montarOrcamento(itens, opcoes) {
    var o = opcoes || {};
    var margem = Math.max(0, Math.min(500, num(o.margemPct, 0)));
    var sinalPct = Math.max(0, Math.min(100, Math.round(num(o.sinalPct, 50))));
    var horasDia = Math.max(1, Math.min(24, num(o.horasDia, 8)));
    var linhas = [];
    var totalPc = 0;
    var horas = 0;
    var semTempo = 0;
    (Array.isArray(itens) ? itens : []).forEach(function (r) {
      if (!r) return;
      var q = Math.max(1, Math.floor(num(r.qtd, 1)));
      var unit = num(r.valor != null ? r.valor : r.po, 0);
      var unitVenda = r.venda ? unit : unit * (1 + margem / 100);
      var pc = Math.round(unitVenda * q * 100);
      totalPc += pc;
      var h = horasRestantesItemLista(r);
      if (h == null) semTempo++; else horas += h;
      linhas.push({ nome: r.nome + (Array.isArray(r.mats) && r.mats.length ? ' de ' + r.mats.join(' + ') : ''), qtd: q, precoPc: pc, conserto: !!r.conserto });
    });
    horas = Math.round(horas * 100) / 100;
    var sinalPc = Math.round(totalPc * sinalPct / 100);
    return {
      cliente: typeof o.cliente === 'string' ? o.cliente.trim().slice(0, 60) : '',
      oficina: typeof o.oficina === 'string' ? o.oficina.trim().slice(0, 60) : '',
      linhas: linhas,
      totalPc: totalPc,
      margemPct: margem,
      sinalPct: sinalPct,
      sinalPc: sinalPc,
      restantePc: totalPc - sinalPc,
      horas: horas,
      dias: horas > 0 ? Math.ceil(horas / horasDia) : 0,
      horasDia: horasDia,
      semTempo: semTempo
    };
  }

  function _prazoOrcamento(orc) {
    if (!orc.dias) return orc.semTempo ? 'combinar com o Mestre' : 'pronta entrega';
    return orc.dias + (orc.dias === 1 ? ' dia' : ' dias') + ' de trabalho (' + fmt(orc.horas) + 'h, ' + fmt(orc.horasDia) + 'h por dia)' +
      (orc.semTempo ? ' + itens com tempo do Mestre' : '');
  }

  function textoOrcamentoDiscord(orc) {
    var o = orc || { linhas: [] };
    var out = ['**Orçamento' + (o.oficina ? ' · ' + o.oficina : '') + '**' + (o.cliente ? ' para ' + o.cliente : '')];
    o.linhas.forEach(function (l) {
      out.push('• ' + (l.qtd > 1 ? l.qtd + '× ' : '') + l.nome + (l.conserto ? ' (conserto)' : '') + ': ' + fmtMoeda(l.precoPc / 100));
    });
    out.push('**Total:** ' + fmtMoeda(o.totalPc / 100));
    if (o.sinalPct > 0 && o.sinalPct < 100) {
      out.push('**Sinal (' + o.sinalPct + '%):** ' + fmtMoeda(o.sinalPc / 100) + ' agora, ' + fmtMoeda(o.restantePc / 100) + ' na entrega');
    } else if (o.sinalPct >= 100) {
      out.push('**Pagamento:** tudo adiantado');
    }
    out.push('**Prazo:** ' + _prazoOrcamento(o));
    return out.join('\n');
  }
