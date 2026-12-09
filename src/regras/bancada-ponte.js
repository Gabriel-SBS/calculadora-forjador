  // v9.3: Ponte Bancada Multiversal (Forjador <-> Cozinheiro) e transferência entre personagens locais
  // Compartilha Carteira (PO/PP/PC), Estoque dos 8 Ramos (Herbalismo) e Regras de Economia/Artesão.

  var BANCADA_PACOTE_TIPO = 'bancada-pacote-v1';

  function calcBancadaChecksum(corpo) {
    var str = JSON.stringify(corpo || {});
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ('00000000' + (h >>> 0).toString(16)).slice(-8);
  }

  function _sanitizarRamosPonte(obj) {
    var out = {};
    RAMOS_DB.forEach(function (r) {
      var v = obj && typeof obj === 'object' ? Math.max(0, Math.floor(num(obj[r.id], 0))) : 0;
      if (v > 0) out[r.id] = v;
    });
    return out;
  }

  function _snapEconomiaMultForjador(v) {
    var allowed = [0.5, 1, 1.5, 2];
    var n = num(v, 1);
    var best = 1;
    var bestDist = Infinity;
    for (var i = 0; i < allowed.length; i++) {
      var d = Math.abs(n - allowed[i]);
      if (d < bestDist) { bestDist = d; best = allowed[i]; }
    }
    return best;
  }

  function montarPacoteBancada(ctx) {
    var cart = sanitizarCarteira(ctx && ctx.carteira);
    var est = _sanitizarRamosPonte(ctx && ctx.estoqueRamos);
    var rc = sanitizarRegrasCasa(ctx && ctx.regrasCasa);
    var corpo = {
      carteira: { po: cart.po, pp: cart.pp, pc: cart.pc },
      estoqueRamos: est,
      regrasEconomia: {
        artesaoDescPct: rc.artesaoDesconto,
        multEconomia: rc.economiaMult
      }
    };
    return {
      tipo: BANCADA_PACOTE_TIPO,
      v: 1,
      origem: APP_ID,
      exportadoEm: new Date().toISOString(),
      checksum: calcBancadaChecksum(corpo),
      carteira: corpo.carteira,
      estoqueRamos: corpo.estoqueRamos,
      regrasEconomia: corpo.regrasEconomia
    };
  }

  function validarPacoteBancada(data) {
    if (!data || typeof data !== 'object') {
      return { ok: false, erro: 'Arquivo JSON inválido.' };
    }
    var isPonte = data.tipo === BANCADA_PACOTE_TIPO;
    var isCozinheiro = data.app === 'cozinheiro' || data.origem === 'cozinheiro';
    if (!isPonte && !isCozinheiro) {
      return { ok: false, erro: 'Use um pacote bancada-pacote-v1 ou um backup do Cozinheiro.' };
    }

    var rawCart = data.carteira || (data.dados && data.dados.carteira) || null;
    var rawRamos = data.estoqueRamos || (data.dados && data.dados.estoqueRamos) || data.ramos || null;
    var rawEco = data.regrasEconomia || data.regrasCasa || (data.dados && data.dados.regrasCasa) || null;

    if (!rawCart && !rawRamos && !rawEco) {
      return { ok: false, erro: 'O arquivo não traz Carteira, Estoque de Ramos nem Regras de Economia.' };
    }

    var cart = rawCart ? sanitizarCarteira(rawCart) : null;
    var est = rawRamos ? _sanitizarRamosPonte(rawRamos) : null;
    var eco = null;
    if (rawEco && typeof rawEco === 'object') {
      var descRaw = rawEco.artesaoDescPct != null ? rawEco.artesaoDescPct : rawEco.artesaoDesconto;
      var multRaw = rawEco.multEconomia != null ? rawEco.multEconomia : rawEco.economiaMult;
      eco = {
        artesaoDescPct: Math.max(0, Math.min(50, Math.round(num(descRaw, 20)))),
        multEconomia: Math.max(0.5, Math.min(2, Math.round(num(multRaw, 1) * 20) / 20))
      };
    }

    var checksumOk = true;
    if (isPonte && data.checksum) {
      var esperado = calcBancadaChecksum({
        carteira: data.carteira,
        estoqueRamos: data.estoqueRamos,
        regrasEconomia: data.regrasEconomia
      });
      checksumOk = String(data.checksum) === esperado;
    }

    return {
      ok: true,
      origem: String(data.origem || data.app || 'bancada'),
      checksumOk: checksumOk,
      carteira: cart,
      estoqueRamos: est,
      regrasEconomia: eco
    };
  }

  function aplicarPacoteBancada(atual, pacote, modo) {
    var isMerge = modo === 'merge';
    var cartAt = sanitizarCarteira(atual && atual.carteira);
    var estAt = _sanitizarRamosPonte(atual && atual.estoqueRamos);
    var rcAt = sanitizarRegrasCasa(atual && atual.regrasCasa);

    var novaCart = cartAt;
    if (pacote.carteira) {
      novaCart = isMerge
        ? {
            po: cartAt.po + pacote.carteira.po,
            pp: cartAt.pp + pacote.carteira.pp,
            pc: cartAt.pc + pacote.carteira.pc,
            hist: (cartAt.hist || []).slice()
          }
        : {
            po: pacote.carteira.po,
            pp: pacote.carteira.pp,
            pc: pacote.carteira.pc,
            hist: (cartAt.hist || []).slice()
          };
    }

    var novoEst = Object.assign({}, estAt);
    if (pacote.estoqueRamos) {
      RAMOS_DB.forEach(function (r) {
        var vNovo = pacote.estoqueRamos[r.id] || 0;
        var vFinal = isMerge ? ((novoEst[r.id] || 0) + vNovo) : vNovo;
        if (vFinal > 0) novoEst[r.id] = vFinal;
        else delete novoEst[r.id];
      });
    }

    var novoRc = Object.assign({}, rcAt);
    if (pacote.regrasEconomia) {
      novoRc.artesaoDesconto = Math.max(0, Math.min(50, Math.round(num(pacote.regrasEconomia.artesaoDescPct, rcAt.artesaoDesconto))));
      novoRc.economiaMult = _snapEconomiaMultForjador(pacote.regrasEconomia.multEconomia);
    }

    return {
      carteira: novaCart,
      estoqueRamos: novoEst,
      regrasCasa: novoRc
    };
  }

  // v9.3: Transferência de PO, ramos ou itens do Arsenal entre personagens locais
  function transferirEntrePersonagensForjador(st, destinoPerfilId, opts) {
    var o = opts || {};
    var indice = lerIndicePerfis(st);
    if (!indice) return { ok: false, erro: 'Índice de perfis não encontrado.' };
    if (!destinoPerfilId || destinoPerfilId === indice.perfilAtivoId) {
      return { ok: false, erro: 'Escolha um personagem de destino diferente do atual.' };
    }
    var origMeta = indice.perfis.filter(function (p) { return p.id === indice.perfilAtivoId; })[0];
    var destMeta = indice.perfis.filter(function (p) { return p.id === destinoPerfilId; })[0];
    if (!origMeta || !destMeta) return { ok: false, erro: 'Personagem não encontrado.' };

    var destKey = gavetaPerfilKey(destinoPerfilId);
    var destGaveta = {};
    try { destGaveta = JSON.parse(_stGet(st, destKey) || '{}') || {}; } catch (e) { destGaveta = {}; }

    var origCart = sanitizarCarteira(parseJsonSegura(_stGet(st, 'forjador-carteira-v1'), null));
    var destCart = sanitizarCarteira(parseJsonSegura(destGaveta['forjador-carteira-v1'], null));
    var origRamos = _sanitizarRamosPonte(parseJsonSegura(_stGet(st, 'forjador-ramos-estoque-v1'), null));
    var destRamos = _sanitizarRamosPonte(parseJsonSegura(destGaveta['forjador-ramos-estoque-v1'], null));
    var origArsenal = sanitizarDurabilidade(parseJsonSegura(_stGet(st, 'forjador-durabilidade-v1'), []));
    var destArsenal = sanitizarDurabilidade(parseJsonSegura(destGaveta['forjador-durabilidade-v1'], []));

    var snapAntes = {
      origCart: JSON.stringify(origCart),
      origRamos: JSON.stringify(origRamos),
      origArsenal: JSON.stringify(origArsenal),
      destGaveta: JSON.stringify(destGaveta)
    };

    var acoes = [];
    var ouroPo = num(o.ouroPo, 0);
    if (ouroPo > 0) {
      var deltaPc = Math.round(ouroPo * 100);
      var origTotalPc = carteiraParaPc(origCart);
      if (deltaPc > origTotalPc) {
        return { ok: false, erro: 'Saldo insuficiente na Carteira (disponível: ' + fmtMoeda(origTotalPc / 100) + ').' };
      }
      var novoOrigPc = origTotalPc - deltaPc;
      var novoOrigCoins = pcParaMoedas(novoOrigPc);
      origCart.po = novoOrigCoins.po;
      origCart.pp = novoOrigCoins.pp;
      origCart.pc = novoOrigCoins.pc;
      origCart.hist = [{ id: 'tr_' + Date.now(), ts: new Date().toISOString(), deltaPc: -deltaPc, motivo: 'Enviado para ' + destMeta.nome }].concat(origCart.hist || []).slice(0, 20);

      var novoDestCoins = pcParaMoedas(carteiraParaPc(destCart) + deltaPc);
      destCart.po = novoDestCoins.po;
      destCart.pp = novoDestCoins.pp;
      destCart.pc = novoDestCoins.pc;
      destCart.hist = [{ id: 'tr_' + Date.now(), ts: new Date().toISOString(), deltaPc: deltaPc, motivo: 'Recebido de ' + origMeta.nome }].concat(destCart.hist || []).slice(0, 20);
      acoes.push(fmtMoeda(ouroPo));
    }

    if (o.ramoId && RAMOS_MAP[o.ramoId]) {
      var qtdR = Math.max(1, Math.floor(num(o.ramoQtd, 1)));
      var dispR = origRamos[o.ramoId] || 0;
      if (qtdR > dispR) {
        return { ok: false, erro: 'Ramos insuficientes (' + RAMOS_MAP[o.ramoId].nome + ': ' + dispR + ' disponíveis).' };
      }
      if (dispR - qtdR > 0) origRamos[o.ramoId] = dispR - qtdR;
      else delete origRamos[o.ramoId];
      destRamos[o.ramoId] = (destRamos[o.ramoId] || 0) + qtdR;
      acoes.push(qtdR + '× Ramo ' + RAMOS_MAP[o.ramoId].nome);
    }

    if (o.arsenalId) {
      var idxItem = -1;
      for (var i = 0; i < origArsenal.length; i++) {
        if (origArsenal[i].id === o.arsenalId) { idxItem = i; break; }
      }
      if (idxItem === -1) return { ok: false, erro: 'Item do Arsenal não encontrado.' };
      var movido = origArsenal.splice(idxItem, 1)[0];
      movido.estado = 'mochila';
      movido.sintonizado = false;
      movido.origem = ('Recebido de ' + origMeta.nome).slice(0, 80);
      destArsenal.push(movido);
      acoes.push(movido.nome);
    }

    if (!acoes.length) {
      return { ok: false, erro: 'Informe um valor em PO, um ramo ou um item do Arsenal para transferir.' };
    }

    _stSet(st, 'forjador-carteira-v1', JSON.stringify(origCart));
    _stSet(st, 'forjador-ramos-estoque-v1', JSON.stringify(origRamos));
    _stSet(st, 'forjador-durabilidade-v1', JSON.stringify(origArsenal));

    destGaveta['forjador-carteira-v1'] = JSON.stringify(destCart);
    destGaveta['forjador-ramos-estoque-v1'] = JSON.stringify(destRamos);
    destGaveta['forjador-durabilidade-v1'] = JSON.stringify(destArsenal);
    _stSet(st, destKey, JSON.stringify(destGaveta));

    return {
      ok: true,
      destinoKey: destKey,
      snapAntes: snapAntes,
      carteira: origCart,
      estoqueRamos: origRamos,
      itensDurabilidade: origArsenal,
      resumo: 'Transferido para ' + destMeta.nome + ': ' + acoes.join(' · ') + '.'
    };
  }

  function parseJsonSegura(raw, fallback) {
    if (!raw) return fallback;
    try { return JSON.parse(raw); } catch (e) { return fallback; }
  }

  // v9.4: Macros prontas para Roll20 e Foundry VTT no Cartão PNG
  function gerarMacrosVttForjador(it) {
    var d = it || {};
    var nome = String(d.nome || 'Item da Oficina').trim() || 'Item da Oficina';
    var escFoundry = function (s) {
      return String(s || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    };
    var camposR20 = ['{{name=' + nome + '}}'];
    if (d.sub) camposR20.push('{{Tipo=' + d.sub + '}}');
    if (d.tier) camposR20.push('{{Tier=' + d.tier + '}}');
    if (d.modTxt && d.modTxt !== '—') camposR20.push('{{Modificador=' + d.modTxt + '}}');
    if (d.durTxt && d.durTxt !== '—') camposR20.push('{{Dureza=' + d.durTxt + '}}');
    if (d.pesoTxt && d.pesoTxt !== '—') camposR20.push('{{Peso=' + d.pesoTxt + '}}');
    if (d.valorTxt && d.valorTxt !== '—') camposR20.push('{{Valor=' + d.valorTxt + '}}');
    if (d.matsTxt) camposR20.push('{{Materiais=' + d.matsTxt + '}}');
    if (Array.isArray(d.vant) && d.vant.length) camposR20.push('{{Vantagens=' + d.vant.join('; ') + '}}');
    if (Array.isArray(d.desv) && d.desv.length) camposR20.push('{{Desvantagens=' + d.desv.join('; ') + '}}');
    if (d.nota) camposR20.push('{{Nota=' + d.nota + '}}');

    var htmlParts = ['<h3>' + escFoundry(nome) + '</h3>'];
    var linhaMeta = [d.sub, d.tier ? ('Tier ' + d.tier) : '', d.valorTxt && d.valorTxt !== '—' ? d.valorTxt : ''].filter(Boolean).join(' · ');
    if (linhaMeta) htmlParts.push('<p><em>' + escFoundry(linhaMeta) + '</em></p>');
    var linhaStats = [
      d.modTxt && d.modTxt !== '—' ? ('<strong>Mod:</strong> ' + escFoundry(d.modTxt)) : '',
      d.durTxt && d.durTxt !== '—' ? ('<strong>Dureza:</strong> ' + escFoundry(d.durTxt)) : '',
      d.pesoTxt && d.pesoTxt !== '—' ? ('<strong>Peso:</strong> ' + escFoundry(d.pesoTxt)) : ''
    ].filter(Boolean).join(' · ');
    if (linhaStats) htmlParts.push('<p>' + linhaStats + '</p>');
    if (d.matsTxt) htmlParts.push('<p><strong>Materiais:</strong> ' + escFoundry(d.matsTxt) + '</p>');
    if (Array.isArray(d.vant) && d.vant.length) htmlParts.push('<p><strong>Vantagens:</strong> ' + escFoundry(d.vant.join('; ')) + '</p>');
    if (Array.isArray(d.desv) && d.desv.length) htmlParts.push('<p><strong>Desvantagens:</strong> ' + escFoundry(d.desv.join('; ')) + '</p>');
    if (d.nota) htmlParts.push('<p><strong>Nota:</strong> ' + escFoundry(d.nota) + '</p>');

    return {
      roll20: '&{template:default} ' + camposR20.join(' '),
      foundry: 'ChatMessage.create({ content: "' + htmlParts.join('') + '" });'
    };
  }

  // v9.4: Estatísticas da Oficina (resumo consolidado para a Ficha)
  function calcEstatisticasOficina(snap) {
    var s = snap || {};
    var cart = sanitizarCarteira(s.carteira);
    var entradasPc = 0;
    var saidasPc = 0;
    (cart.hist || []).forEach(function (h) {
      var d = num(h && h.deltaPc, 0);
      if (d >= 0) entradasPc += d;
      else saidasPc += Math.abs(d);
    });
    var arsenal = Array.isArray(s.itensDurabilidade) ? s.itensDurabilidade : [];
    var pesoArsenalKg = arsenal.reduce(function (acc, it) {
      if (it && it.estado === 'guardado') return acc;
      return acc + Math.max(0, num(it && it.pesoKg, 0));
    }, 0);
    var estMat = Array.isArray(s.estoqueMateriais) ? s.estoqueMateriais : [];
    var estoqueMatKg = estMat.reduce(function (acc, m) { return acc + Math.max(0, num(m && m.kg, 0)); }, 0);
    var estRamos = _sanitizarRamosPonte(s.estoqueRamos);
    var totalRamos = Object.keys(estRamos).reduce(function (acc, k) { return acc + (estRamos[k] || 0); }, 0);
    var rec = s.receitasDescobertas || {};
    var recRaros = rec.raros && typeof rec.raros === 'object' ? Object.keys(rec.raros).length : 0;
    var recMag = Array.isArray(rec.magicos) ? rec.magicos.length : 0;
    var listaArr = Array.isArray(s.lista) ? s.lista : [];
    var concluidos = listaArr.filter(function (it) { return !!(it && it.feito); }).length;

    var freqMat = {};
    estMat.forEach(function (m) {
      if (m && m.nome) freqMat[m.nome] = (freqMat[m.nome] || 0) + Math.max(1, num(m.kg, 1));
    });
    var topMat = '—';
    var topVal = 0;
    Object.keys(freqMat).forEach(function (k) {
      if (freqMat[k] > topVal) { topVal = freqMat[k]; topMat = k; }
    });

    return {
      sessoes: Array.isArray(s.diario) ? s.diario.length : 0,
      saldoPo: Math.round((carteiraParaPc(cart) / 100) * 100) / 100,
      totalEntradasPo: Math.round((entradasPc / 100) * 100) / 100,
      totalSaidasPo: Math.round((saidasPc / 100) * 100) / 100,
      itensArsenal: arsenal.length,
      pesoArsenalKg: Math.round(pesoArsenalKg * 100) / 100,
      estoqueMatKg: Math.round(estoqueMatKg * 100) / 100,
      totalRamos: totalRamos,
      receitasDescobertas: recRaros + recMag,
      itensLista: listaArr.length,
      concluidosLista: concluidos,
      topMaterial: topMat
    };
  }

  // v9.5: Envelope padrão de eventos postMessage para o Modo Embutido (?embed=1)
  function montarEventoBancada(tipo, dados) {
    return {
      fonte: 'bancada-forjador',
      app: APP_ID,
      schemaV: typeof BACKUP_SCHEMA_V !== 'undefined' ? BACKUP_SCHEMA_V : 4,
      tipo: String(tipo || 'info'),
      dados: dados || {},
      ts: new Date().toISOString()
    };
  }
