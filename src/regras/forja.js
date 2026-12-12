  var CATEGORIA_ORDER = ['Metais', 'Vegetais', 'Geológicos', 'Orgânicos'];
  var TIER_ORDER = ['D', 'C', 'B', 'A', 'S'];
  var CATEGORIA_ALIASES = {
    'Metais': ['metal', 'metais'],
    'Vegetais': ['vegetal', 'vegetais', 'madeira'],
    'Geológicos': ['geologico', 'geologicos', 'pedra', 'mineral', 'cristal'],
    'Orgânicos': ['organico', 'organicos']
  };

  var FORJADOR_DIVISOR = 2;
  var ARMADURA_FRACAO = 0.2;
  var DUREZA_RANK = { 'd4': 1, 'd6': 2, 'd8': 3, 'd10': 4, 'd12': 5, 'd20': 6, 'd100': 7, '∞': 8 };
  var TIER_HOURS = { D: 24, C: 24, B: 48, A: 96, S: 192 };
  var COMUM_HORAS_DIA = 8;
  var FORJADOR_HORAS_DIA = 12;
  // "Materiais exóticos e raros do mundo ... tier A e tier S" (p. 128)
  var TIERS_RAROS = { A: 1, S: 1 };

  var HOMEBREW_MATERIALS = [];
  var HOMEBREW_EQUIPS = [];

  var FORJADOR_NIVEIS = [
    { nivel: 1, bp: 2, recursos: 'Trabalhador Itinerante (÷2 custo, 2/3 tempo, 12h/dia), Itens Iniciais Bônus, Maestria e Proficiência em Armas' },
    { nivel: 2, bp: 2, recursos: 'Trabalho Braçal (8h + 25 PO → 1d100 PO), Prodígio (2× BP ferramentas, crít. 17–20 em obras-primas)' },
    { nivel: 3, bp: 2, recursos: 'Aprimoramento Meticuloso (1 item/h, 24h), Arquétipo de Forjador (Batalha / Arcana / Alquimista)' },
    { nivel: 4, bp: 2, recursos: 'Incremento no Valor de Habilidade (ou Talento)' },
    { nivel: 5, bp: 3, recursos: 'Ataque Extra · Trabalho Braçal sobe para 2d100 PO' },
    { nivel: 6, bp: 3, recursos: 'Aprimoramento Avançado (2 itens/h · Embalsamento, Aprimoramento Ferramenteiro)' },
    { nivel: 7, bp: 3, recursos: 'Recurso de Arquétipo (Batalha: Assistente de Campo · Arcana: Aprimoramento Mágico · Alquimista: Transmutação Avançada até Tier B)' },
    { nivel: 8, bp: 3, recursos: 'Incremento no Valor de Habilidade' },
    { nivel: 9, bp: 4, recursos: 'Aprimoramento Sublime (3 itens/h · Melhoria Sublime +1 somável) · Trabalho Braçal 3d100 PO' },
    { nivel: 10, bp: 4, recursos: 'Perito em Itens Mágicos (custo ÷2, até 4 itens sintonizados)' },
    { nivel: 11, bp: 4, recursos: 'Aprimoramento Reluzente (4 itens/h · até 3 efeitos/item · Aprimoramento de CA +1)' },
    { nivel: 12, bp: 4, recursos: 'Incremento no Valor de Habilidade' },
    { nivel: 13, bp: 5, recursos: 'Recurso de Arquétipo (Batalha: Aprimorar Aprimoramento · Arcana: Especialista ÷4 · Alquimista: Transmutação Suprema) · Trabalho Braçal 4d100 PO' },
    { nivel: 14, bp: 5, recursos: 'O Melhor dos Melhores (2× material → Obra-Prima +1; domina receitas Tier A e S)' },
    { nivel: 15, bp: 5, recursos: 'Aprimoramento de Maestria Dupla (5 itens/h · Sinergia de Maestria)' },
    { nivel: 16, bp: 5, recursos: 'Incremento no Valor de Habilidade' },
    { nivel: 17, bp: 6, recursos: 'Recurso de Arquétipo (Batalha: Aprimorar Velocidade · Arcana: Criações Automáticas ÷2 · Alquimista: Pedra Filosofal) · Trabalho Braçal 5d100 PO' },
    { nivel: 18, bp: 6, recursos: 'Versado em Itens Mágicos (tempo de criação de itens mágicos ÷2 · até 5 itens sintonizados)' },
    { nivel: 19, bp: 6, recursos: 'Incremento no Valor de Habilidade / Dádiva Épica' },
    { nivel: 20, bp: 6, recursos: 'Excalibur (até 6 materiais em arma/foco, tempo de 1 Tier S, Lendário sem StarMetal)' }
  ];

  var APRIMORAMENTOS_DB = [
    { id: 'dano', nome: 'Aumento de Dano', nivel: 3, arq: '', alvo: 'Qualquer arma', desc: 'Sobe 1 degrau no dado de dano base (repetível; Batalha nv. 13 sobe até 2d12).' },
    { id: 'critico', nome: 'Aprimoramento de Crítico', nivel: 3, arq: '', alvo: 'Qualquer arma', desc: 'Crítico 19–20 (ou 18–20; Batalha nv. 13 chega a 17–20).' },
    { id: 'defesa', nome: 'Aprimoramento de Defesa', nivel: 3, arq: '', alvo: 'Armadura ou Escudo', desc: 'RD −1 em dano físico (Batalha nv. 13: RD −2; repetível).' },
    { id: 'arcano', nome: 'Aprimoramento Arcano', nivel: 3, arq: '', alvo: 'Foco de Conjuração', desc: 'Foco passa a aceitar críticos em magias (e permite Crítico).' },
    { id: 'alcance', nome: 'Alcance Aumentado', nivel: 3, arq: 'batalha', alvo: 'Arma à distância / Arremesso', desc: 'Distância longa passa a ser distância normal.' },
    { id: 'embalsamento', nome: 'Embalsamento', nivel: 6, arq: '', alvo: 'Qualquer item', desc: '0,25 kg de material adiciona o efeito dele por 24h (até 5 materiais; Alquimista nv. 13 troca efeitos).' },
    { id: 'ferramenteiro', nome: 'Aprimoramento Ferramenteiro', nivel: 6, arq: '', alvo: 'Ferramentas de artesão', desc: 'Vantagem em todos os testes com o conjunto aprimorado.' },
    { id: 'elemental_arcano', nome: 'Aprimoramento Elemental (+1d4)', nivel: 7, arq: 'arcano', alvo: 'Qualquer arma', desc: 'Adiciona +1d4 de dano de Fogo, Frio, Ácido ou Elétrico por 24h (p. 130).' },
    { id: 'conjuracao_arcano', nome: 'Aprimoramento de Conjuração', nivel: 7, arq: 'arcano', alvo: 'Foco de Conjuração', desc: 'Soma o modificador do atributo de conjuração ao dano de magias lançadas com o foco (p. 130).' },
    { id: 'sublime', nome: 'Melhoria Sublime (+1)', nivel: 9, arq: '', alvo: 'Qualquer item', desc: 'Item recebe +1 somável a qualquer outro bônus (pode chegar a +4).' },
    { id: 'ca_11', nome: 'Aprimoramento de CA (+1)', nivel: 11, arq: '', alvo: 'Qualquer armadura', desc: 'Armadura recebe +1 de CA durante 24h (p. 128).' },
    { id: 'ca_batalha', nome: 'Aprimoramento de CA (+2)', nivel: 13, arq: 'batalha', alvo: 'Qualquer armadura', desc: 'Armadura recebe +2 de CA durante 24h.' },
    { id: 'sinergia_maestria', nome: 'Sinergia de Maestria', nivel: 15, arq: '', alvo: 'Qualquer arma', desc: 'Adiciona 1 propriedade de Maestria extra à arma durante 24h (p. 128).' },
    { id: 'ataque_batalha', nome: 'Aprimoramento de Ataque', nivel: 17, arq: 'batalha', alvo: 'Qualquer arma', desc: 'Concede 1 ataque extra ao usar a ação de Ataque com esta arma.' },
    { id: 'automatizar_arcano', nome: 'Automatizar Ferramentas', nivel: 17, arq: 'arcano', alvo: 'Ferramentas de artesão', desc: 'Ferramentas ganham vida para construir, modificar ou reparar sozinhas (p. 130).' }
  ];

  function forjadorProgresso(nivel, arquetipo, opts) {
    var nv = Math.max(1, Math.min(20, Math.floor(num(nivel, 1))));
    var arq = arquetipo || 'geral';
    if (arq === 'bombas') arq = 'geral';
    var extras = (opts && Array.isArray(opts.arquetiposExtras)) ? opts.arquetiposExtras : [];
    var duplo = (opts && nv >= 19 && opts.arquetipoDuplo) ? opts.arquetipoDuplo : '';
    var lin = FORJADOR_NIVEIS[nv - 1] || FORJADOR_NIVEIS[0];

    function temArq(id, minNivel) {
      if (nv < minNivel) return false;
      if (arq === id) return true;
      if (duplo === id) return true;
      if (minNivel <= 3 && nv >= 4 && extras.indexOf(id) !== -1) return true;
      return false;
    }

    var isBatalha3 = temArq('batalha', 3);
    var isArcano3 = temArq('arcano', 3);
    var isAlq3 = temArq('alquimista', 3);
    var isAlq7 = temArq('alquimista', 7);
    var isAlq13 = temArq('alquimista', 13);
    var transmutNivelMax = !isAlq3 ? 0 : (isAlq13 ? 13 : (isAlq7 ? 7 : 3));
    var itensPorHoraManut = nv < 3 ? 0 : (nv >= 15 ? 5 : (nv >= 11 ? 4 : (nv >= 9 ? 3 : (nv >= 6 ? 2 : 1))));
    var trabalhoBracalDados = nv >= 17 ? '5d100' : (nv >= 13 ? '4d100' : (nv >= 9 ? '3d100' : (nv >= 5 ? '2d100' : '1d100')));
    var modInt = opts ? Math.floor(num(opts.modIntForjador, 0)) : 0;

    var aprimoramentos = APRIMORAMENTOS_DB.filter(function (ap) {
      if (nv < ap.nivel) return false;
      if (ap.arq && !temArq(ap.arq, ap.nivel)) return false;
      return true;
    });

    return {
      nivel: nv,
      bp: lin.bp,
      arquetipo: arq,
      temArq: temArq,
      perito: nv >= 10,
      especialista: temArq('arcano', 13),
      melhorDosMelhores: nv >= 14,
      criacoesAutomaticas: temArq('arcano', 17),
      pedraFilosofal: temArq('alquimista', 17),
      versado: nv >= 18,
      excalibur: nv >= 20,
      transmutNivelMax: transmutNivelMax,
      temTransmutacao: transmutNivelMax > 0,
      temNivelAlto: nv >= 14,
      temBatalha: isBatalha3,
      temArcano: isArcano3,
      magiaArcana: isArcano3 ? { cd: 8 + lin.bp + modInt, ataque: lin.bp + modInt, modInt: modInt } : null,
      itensPorHoraManut: itensPorHoraManut,
      trabalhoBracalDados: trabalhoBracalDados,
      aprimoramentos: aprimoramentos
    };
  }

  // Quando o Modo Progressão está ativo, garante que flags acima do nível/arquétipo não vazem para as contas
  function estadoEfetivoProgressao(s) {
    if (!s || s.modoProgressao === false) return s;
    var prog = forjadorProgresso(s.nivelForjador, s.arquetipoForjador, s);
    return Object.assign({}, s, {
      peritoItensMagicos: !!(s.peritoItensMagicos && prog.perito),
      especialistaItensMagicos: !!(s.especialistaItensMagicos && prog.especialista),
      melhorDosMelhores: !!(s.melhorDosMelhores && prog.melhorDosMelhores),
      criacoesAutomaticas: !!(s.criacoesAutomaticas && prog.criacoesAutomaticas),
      versadoItensMagicos: !!(s.versadoItensMagicos && prog.versado),
      excalibur: !!(s.excalibur && prog.excalibur)
    });
  }

  function calcResumoForjador(s) {
    var prog = forjadorProgresso(s.nivelForjador, s.arquetipoForjador, s);
    var acao = ['Atacar com arma' + (prog.nivel >= 5 ? ' (Ataque Extra: 2 ataques, nv. 5)' : '')];
    if (prog.temArq('batalha', 17)) acao.push('Aprimoramento de Ataque: +1 ataque extra com a arma aprimorada (nv. 17)');
    if (prog.temArcano) acao.push('Conjurar magia da Forja Arcana (CD ' + prog.magiaArcana.cd + ' · Atq ' + (prog.magiaArcana.ataque >= 0 ? '+' : '') + prog.magiaArcana.ataque + ')');
    if (prog.pedraFilosofal) acao.push('Pedra Filosofal: trocar material não-vivo do item por outro do mesmo tier/categoria (nv. 17)');

    var bonus = [];
    if (prog.temArq('batalha', 7)) bonus.push('Assistente de Campo: Ajudar como ação bônus (inclusive em TR, nv. 7)');
    bonus.push('Tomar poção ou aplicar veneno herbáceo (recomendação D&D 2024, p. 149)');

    var descanso = [
      'Trabalhador Itinerante: paga só matéria-prima (÷2), trabalha em 2/3 do tempo e até ' + getHorasDiaTrabalho() + 'h/dia sem exaustão (p. 125)',
      'Desencantar item mágico: 8h → próximo item mágico da mesma raridade leva metade do tempo (p. 125)'
    ];
    if (prog.nivel >= 2) descanso.push('Trabalho Braçal: 8h + ' + fmt(getTrabalhoBracalCusto()) + ' PO em cidade → ' + prog.trabalhoBracalDados + ' PO (p. 126)');
    if (prog.itensPorHoraManut > 0) descanso.push('Aprimoramento Meticuloso: ' + prog.itensPorHoraManut + (prog.itensPorHoraManut === 1 ? ' item/hora' : ' itens/hora') + ', até ' + (prog.nivel >= 11 ? 3 : 2) + ' aprimoramentos/item por 24h (p. 126–128)');
    if (prog.temTransmutacao) descanso.push('Transmutação (Alquimista nv. ' + prog.transmutNivelMax + '): 1h–8h para mudar material até 30 cm³ (p. 130–131)');

    var passivo = [
      'Lupa de Inspeção: 1 min de exame = Identificação sem gastar espaço (p. 125)',
      'Braseiro Eterno: forja portátil em qualquer lugar (p. 125)'
    ];
    if (prog.nivel >= 2) passivo.push('Prodígio: 2× BP (+' + (prog.bp * 2) + ') em ferramentas, substitui perícia, detalhes sem teste e crít. 17–20 em obras-primas (p. 126)');
    if (prog.versado) passivo.push('Versado em Itens Mágicos: tempo ÷2 e até 5 sintonizações (nv. 18)');
    else if (prog.perito) passivo.push('Perito em Itens Mágicos: custo ÷2 e até 4 sintonizações (nv. 10)');
    if (prog.melhorDosMelhores) passivo.push('O Melhor dos Melhores: domina receitas Tier A/S e faz Obra-Prima com 2× material (nv. 14)');
    if (prog.excalibur) passivo.push('Excalibur: até 6 materiais em arma/foco e Lendário sem StarMetal (nv. 20)');

    return { prog: prog, acao: acao, bonus: bonus, descanso: descanso, passivo: passivo };
  }

  function arcanoEncantarCalc(s) {
    s = estadoEfetivoProgressao(s);
    var raridadeAtual = s.magicoRaridade || 'comum';
    var t = RARIDADE_TABELA[raridadeAtual] || null;
    var elegivelEspecialista = raridadeAtual === 'comum' || raridadeAtual === 'incomum';
    var excaliburLendario = !!(s.excalibur && s.tipoItem === 'arma' && raridadeAtual === 'lendario');

    var custoBase = t ? t.custo : num(s.magicoCustoBase, 0);
    var tempoBase = t ? t.horas : num(s.magicoTempoBase, 0);

    var custoEnc = Math.max(0, custoBase);
    if (s.peritoItensMagicos) custoEnc /= 2;
    var ecoMult = getEconomiaMult();
    if (ecoMult !== 1) custoEnc *= ecoMult;
    custoEnc = minimoPc(custoEnc);

    var horasEnc = Math.max(0, tempoBase);
    var notasTempo = [];
    if (excaliburLendario) {
      horasEnc = 0;
      notasTempo.push('Excalibur: +0h para o efeito lendário (p. 128)');
    } else {
      if (s.especialistaItensMagicos && elegivelEspecialista) { horasEnc /= 4; notasTempo.push('÷4 Especialista'); }
      if (s.criacoesAutomaticas) { horasEnc /= 2; notasTempo.push('÷2 Criações Automáticas'); }
      if (s.versadoItensMagicos) { horasEnc /= 2; notasTempo.push('÷2 Versado'); }
      if (s.desencantado) { horasEnc /= 2; notasTempo.push('÷2 item desencantado'); }
    }

    var fc = forjaCalc(s);
    var ft = forjaTempo(s);
    var temItemForja = fc.pde > 0 && fc.sumMat > 0;
    var custoItem = s.encantarExistente ? 0 : (temItemForja ? fc.final : 0);
    var horasItem = s.encantarExistente ? 0 : (ft && !ft.semTempo ? ft.horasEfetivas : null);
    var total = minimoPc(custoEnc + custoItem);
    var horasTotal = s.encantarExistente ? horasEnc : (horasItem != null ? horasItem + horasEnc : horasEnc);

    var faltaMaterial = false;
    var materialExigido = '';
    if (t && t.material && !excaliburLendario) {
      var temMaterial = (s.materials || []).some(function (m) { return t.material.indexOf(m.materialId) !== -1; });
      if (!temMaterial) {
        faltaMaterial = true;
        materialExigido = RARIDADE_MATERIAL_NOME[raridadeAtual] || '';
      }
    }

    return {
      raridade: raridadeAtual,
      tabela: t,
      custoEnc: custoEnc,
      custoItem: custoItem,
      temItemForja: temItemForja,
      total: total,
      horasEnc: horasEnc,
      horasItem: horasItem,
      horasTotal: horasTotal,
      notasTempo: notasTempo,
      excaliburLendario: excaliburLendario,
      faltaMaterial: faltaMaterial,
      materialExigido: materialExigido
    };
  }

  function arcanoTransmutCalc(s) {
    var nivel = parseInt(s.transmutNivel, 10) || 3;
    var origem = materialById(s.transmutOrigemId);
    var destino = materialById(s.transmutDestinoId);
    if (!origem || !destino) {
      return { erro: 'Escolha o material de origem e o material de destino.', origem: origem, destino: destino, nivel: nivel };
    }
    var rOrigem = TIER_ORDER.indexOf(origem.tier);
    var rDestino = TIER_ORDER.indexOf(destino.tier);
    var maxTier = nivel >= 13 ? 3 : (nivel >= 7 ? 2 : 1);
    if (nivel < 7 && origem.categoria !== destino.categoria) {
      return {
        erro: 'No 3º nível os materiais precisam ser da mesma categoria (' + origem.categoria + ' → ' + destino.categoria + '). A Transmutação Avançada (7º) libera isso.',
        origem: origem, destino: destino, nivel: nivel
      };
    }
    if (rOrigem > maxTier || rDestino > maxTier) {
      return { erro: 'Neste nível o limite é Tier ' + TIER_ORDER[maxTier] + '.', origem: origem, destino: destino, nivel: nivel };
    }
    if (rDestino < rOrigem) {
      return { erro: 'Só é possível manter o tier ou subir, não regredir.', origem: origem, destino: destino, nivel: nivel };
    }
    var pdeForja = forjaBase(s).valor;
    var pdeCustom = Math.max(0, num(s.transmutPdeCustom, 0));
    var pde = pdeCustom > 0 ? pdeCustom : pdeForja;
    var custo = 0.5 * pde * destino.mult;
    var ecoMultT = getEconomiaMult();
    if (ecoMultT !== 1) custo *= ecoMultT;
    var complexa = rOrigem >= 2 || rDestino >= 2;
    var tempo = complexa ? 8 : 1 + (rDestino - rOrigem);
    var notaCusto = 'metade do valor do equipamento no material de destino';
    if (nivel >= 13 && rDestino <= 2 && rOrigem <= 2) {
      custo = 0;
      notaCusto = 'Transmutação Suprema: grátis até Tier B';
    }
    return {
      erro: null,
      origem: origem,
      destino: destino,
      nivel: nivel,
      pde: pde,
      custo: minimoPc(custo),
      tempo: tempo,
      complexa: complexa,
      notaCusto: notaCusto
    };
  }

  function todosMateriais() {
    var base = MATERIALS_DB.map(function (m) {
      return typeof aplicarOverrideMaterial === 'function' ? aplicarOverrideMaterial(m) : m;
    });
    return HOMEBREW_MATERIALS.concat(base);
  }

  function materialById(id) {
    if (!id) return null;
    for (var h = 0; h < HOMEBREW_MATERIALS.length; h++) {
      if (HOMEBREW_MATERIALS[h].id === id) return HOMEBREW_MATERIALS[h];
    }
    for (var i = 0; i < MATERIALS_DB.length; i++) {
      if (MATERIALS_DB[i].id === id) {
        return typeof aplicarOverrideMaterial === 'function' ? aplicarOverrideMaterial(MATERIALS_DB[i]) : MATERIALS_DB[i];
      }
    }
    return null;
  }

  function todosEquips() {
    var base = EQUIP_DB.map(function (e) {
      return typeof aplicarOverrideEquip === 'function' ? aplicarOverrideEquip(e) : e;
    });
    return HOMEBREW_EQUIPS.concat(base);
  }

  function equipByNome(nome) {
    if (!nome) return null;
    for (var h = 0; h < HOMEBREW_EQUIPS.length; h++) if (HOMEBREW_EQUIPS[h].nome === nome) return HOMEBREW_EQUIPS[h];
    for (var i = 0; i < EQUIP_DB.length; i++) {
      if (EQUIP_DB[i].nome === nome) {
        return typeof aplicarOverrideEquip === 'function' ? aplicarOverrideEquip(EQUIP_DB[i]) : EQUIP_DB[i];
      }
    }
    return null;
  }

  function prepareMaterialBlob(m) {
    var aliases = CATEGORIA_ALIASES[m.categoria] || [];
    m._blob = normalizeSearch((m.nome || '') + ' ' + (m.categoria || '') + ' tier ' + (m.tier || '') + ' ' + aliases.join(' ') + (m.homebrew ? ' homebrew' : ''));
  }

  MATERIALS_DB.forEach(prepareMaterialBlob);

  function searchMaterials(query) {
    var q = normalizeSearch(query);
    var out = [];
    HOMEBREW_MATERIALS.forEach(function (m) {
      if (!m._blob) prepareMaterialBlob(m);
      if (!q || m._blob.indexOf(q) !== -1) out.push(m);
    });
    CATEGORIA_ORDER.forEach(function (categoria) {
      TIER_ORDER.forEach(function (tier) {
        MATERIALS_DB.forEach(function (m) {
          if (m.categoria === categoria && m.tier === tier && (!q || m._blob.indexOf(q) !== -1)) {
            out.push(typeof aplicarOverrideMaterial === 'function' ? aplicarOverrideMaterial(m) : m);
          }
        });
      });
    });
    return out;
  }

  // Armas e armaduras do Guia + Homebrew (munições ficam na oficina de Bombas)
  function searchEquip(q) {
    q = normalizeSearch(q);
    return todosEquips().filter(function (e) {
      if (e.tipo !== 'arma' && e.tipo !== 'armadura') return false;
      return !q || normalizeSearch(e.nome + ' ' + (e.grupo || '') + (e.homebrew ? ' homebrew' : '')).indexOf(q) !== -1;
    });
  }

  function forjaMaxMateriais(s) {
    s = estadoEfetivoProgressao(s);
    return s && s.excalibur && s.tipoItem === 'arma' ? 6 : 4;
  }

  function forjaModsSoma(s) {
    return (s.mods || []).reduce(function (t, i) { return t + (MODS_DB[i] ? MODS_DB[i][1] : 0); }, 0);
  }

  // Valor-base efetivo: PDE + modificações (p. 163).
  // PDE negativo conta como zero. O piso de 1 po só vale quando uma modificação
  // reduz o valor (Remoção de Maestria: "mínimo 1 po"); um PDE digitado abaixo
  // de 1 po, como o de uma clava, fica como está.
  function forjaBase(s) {
    var pdeItem = Math.max(0, num(s.pde, 0));
    var mods = forjaModsSoma(s);
    if (s.modExistente) return { valor: Math.max(0, mods), nota: 'só as modificações (item já existe)' };
    var v = pdeItem + mods;
    if (mods < 0 && pdeItem > 0) v = Math.max(Math.min(1, pdeItem), v);
    v = Math.max(0, v);
    return { valor: v, nota: mods ? 'PDE ' + fmt(pdeItem) + ' + modificações ' + fmt(mods) : '' };
  }

  function forjaCalc(s) {
    s = estadoEfetivoProgressao(s);
    var base = forjaBase(s);
    var pde = base.valor;
    var sumMat = s.materials.reduce(function (t, m) { return t + Math.max(0, num(m.mult, 0)); }, 0);
    if (s.melhorDosMelhores) sumMat *= 2;
    var desconto = s.artesao ? getArtesaoDesconto() : 0;
    var divisor = FORJADOR_DIVISOR;
    var lucro = Math.max(0, num(s.lucro, 0));
    var discFactor = 1 - (desconto / 100);
    var duplo = !!s.artesao && s.artesaoModo !== 'simples';
    var possuidos = !!s.materiaisPossuidos;
    var conserto = s.modo === 'conserto';

    var cheioPadrao = pde * sumMat;
    var usaFracaoFixa = s.tipoItem === 'armadura' && !!s.fracaoFixa;

    var cheio, pdeDesc, matDesc, subtotal, proprio, proprioRef;
    if (usaFracaoFixa) {
      cheio = pde * (1 - ARMADURA_FRACAO) + pde * ARMADURA_FRACAO * sumMat;
      pdeDesc = null;
      matDesc = null;
      subtotal = cheio * discFactor * (duplo ? discFactor : 1);
      proprioRef = subtotal / divisor;
      proprio = possuidos ? 0 : proprioRef;
    } else {
      cheio = cheioPadrao;
      pdeDesc = pde * discFactor;
      matDesc = duplo ? sumMat * discFactor : sumMat;
      subtotal = pdeDesc * matDesc;
      proprioRef = subtotal / divisor;
      proprio = possuidos ? 0 : proprioRef;
    }

    // Mod de munição soma por unidade, fora do multiplicador do material
    var proprioItem = proprio;
    var modMun = null;
    var mm = s.tipoItem === 'municao' ? MUNICAO_MODS[s.municaoMod] : null;
    if (mm && !conserto) {
      var qtdMun = Math.max(1, Math.floor(num(s.municaoModQtd, 5)));
      var cheioMod = mm[1] * Math.ceil(qtdMun / mm[2]);
      var pagoModRef = cheioMod * discFactor / divisor;
      var pagoMod = possuidos ? 0 : pagoModRef;
      modMun = { nome: mm[0], custo: mm[1], por: mm[2], qtd: qtdMun, cheio: cheioMod, pago: pagoMod, existente: !!s.municaoModExistente };
      proprio = modMun.existente ? pagoMod : proprio + pagoMod;
      proprioRef = modMun.existente ? pagoModRef : proprioRef + pagoModRef;
    }

    var temMaterialVivo = (s.materials || []).some(function (row) {
      var m = row.materialId ? materialById(row.materialId) : null;
      return !!(m && m.materialVivo);
    });
    var consertoVivo = conserto && temMaterialVivo;
    var consertoCheio = consertoVivo ? 0 : cheio / 2;
    var baseVenda = possuidos ? proprioRef : proprio;
    var lucroValor = 0;
    var final = proprio;
    if (conserto) {
      final = consertoVivo ? 0 : proprio / 2;
    } else if (s.modo === 'vendido') {
      lucroValor = baseVenda * (lucro / 100);
      final = baseVenda + lucroValor;
    }
    var ecoMult = getEconomiaMult();
    if (ecoMult !== 1) {
      final *= ecoMult;
    }
    var subiuPara1pc = minimoPc(final) !== final;
    final = minimoPc(final);

    return {
      pde: pde, sumMat: sumMat, desconto: desconto, divisor: divisor, lucro: lucro,
      pdeDesc: pdeDesc, matDesc: matDesc, subtotal: subtotal, proprio: proprio,
      baseVenda: baseVenda, cheio: cheio, cheioPadrao: cheioPadrao, usaFracaoFixa: usaFracaoFixa,
      lucroValor: lucroValor, final: final, possuidos: possuidos, baseNota: base.nota,
      duplo: duplo, modMun: modMun, proprioItem: proprioItem, conserto: conserto,
      consertoCheio: consertoCheio, consertoVivo: consertoVivo, subiuPara1pc: subiuPara1pc,
      economiaMult: ecoMult
    };
  }

  // Tempo de produção (p. 125, 130 e 171–172)
  function forjaTempo(s) {
    s = estadoEfetivoProgressao(s);
    var tipo = s.tipoItem;
    var totalHoras, nota;

    if (tipo === 'municao' && s.municaoModExistente && MUNICAO_MODS[s.municaoMod]) {
      return { semTempo: 'mod-existente' };
    }

    if (tipo === 'polvora') {
      totalHoras = 8;
      nota = 'Pólvora: 8h de base, rende 1d4 unidades (p. 171).';
    } else {
      var tabela = tipo === 'municao' ? MUNICAO_HORAS : TIER_HOURS;
      var tiers = s.materials
        .map(function (m) { return m.tier; })
        .filter(function (t) { return t && tabela[t]; });

      if (!tiers.length) return { semTempo: 'sem-tier' };

      if (s.excalibur && tipo === 'arma') {
        totalHoras = TIER_HOURS.S;
        nota = 'Excalibur (20º nível, p. 128): forjar do zero leva o mesmo tempo de uma arma de um único material Tier S (' + totalHoras + 'h de base), mesmo combinando até 6 materiais.';
      } else {
        totalHoras = tiers.reduce(function (sum, t) { return sum + tabela[t]; }, 0);
        var tiersDesc = tiers.map(function (t) { return 'Tier ' + t + ' = ' + tabela[t] + 'h'; }).join(' + ');
        nota = (tipo === 'municao' ? 'Munições, rendem 2d4 unidades (p. 171). ' : '') +
          'Tempo somado por material, regra de Junção de Materiais (' + tiersDesc + ' = ' + fmt(totalHoras) + 'h de base).';
      }

      if (tipo === 'arma' || tipo === 'armadura') {
        var matForcaPesado = (s.materials || []).some(function (row) {
          var m = row.materialId ? materialById(row.materialId) : null;
          return !!(m && m.forcaPesado);
        });
        var pesoEfetivoTempo = matForcaPesado ? 'pesado' : s.peso;
        if (pesoEfetivoTempo === 'leve') {
          totalHoras = Math.max(0, totalHoras - 8);
          nota += ' Leve: −8h.';
        } else if (pesoEfetivoTempo === 'pesado') {
          totalHoras += 8;
          nota += ' Pesado: +8h.';
        }
      }
    }

    var timeFactor = 1;
    var temMaterialRaro = tipo !== 'polvora' && s.materials.some(function (m) { return !!TIERS_RAROS[m.tier]; });
    var usaAuto = !!(s.criacoesAutomaticas && temMaterialRaro);
    if (usaAuto) {
      timeFactor *= 0.5;
      nota += ' Criações Automáticas (p. 130): ÷2 com ajuda da ferramenta automatizada em material raro (Tier A ou S).';
    }
    if (s.pressa) { timeFactor *= 0.5; nota += ' Pressa: ÷2, item sai com −1 no modificador.'; }
    if (tipo === 'municao' && MUNICAO_MODS[s.municaoMod]) nota += ' A modificação de munição não muda o tempo (o Guia não define um tempo para ela).';

    var forjadorHoras = totalHoras * 2 / 3 * timeFactor;
    var comumHoras = totalHoras * timeFactor;
    return {
      semTempo: null, nota: nota, usaAuto: usaAuto, baseHoras: totalHoras,
      forjadorHoras: forjadorHoras, forjadorAjudanteHoras: forjadorHoras / 2,
      comumHoras: comumHoras, comumAjudanteHoras: comumHoras / 2,
      horasEfetivas: s.ajudante ? forjadorHoras / 2 : forjadorHoras
    };
  }

  // Obra-Prima e O Melhor dos Melhores dão o mesmo +1 (até +3) e não somam:
  // o segundo "torna o item uma obra-prima" (p. 128)
  function modFinal(modBase, s) {
    var m = modBase;
    if (s.obraPrima || s.melhorDosMelhores) m = Math.min(3, m + 1);
    if (s.pressa) m -= 1;
    return m;
  }

  function forjaItemProps(s) {
    s = estadoEfetivoProgressao(s);
    var known = s.materials
      .map(function (m) { return m.materialId ? materialById(m.materialId) : null; })
      .filter(Boolean);
    if (!known.length) return null;

    var bestDureza = known[0].dureza;
    var bestRank = DUREZA_RANK[bestDureza] || 0;
    var bestMod = parseInt(known[0].mod, 10) || 0;

    known.forEach(function (m) {
      var r = DUREZA_RANK[m.dureza] || 0;
      if (r > bestRank) { bestRank = r; bestDureza = m.dureza; }
      var modNum = parseInt(m.mod, 10) || 0;
      if (modNum > bestMod) bestMod = modNum;
    });

    return { dureza: bestDureza, mod: modFinal(bestMod, s), obra: !!(s.obraPrima || s.melhorDosMelhores) };
  }

  // Material leve: metade do peso, arredondado para baixo (p. 177-197). A tabela anda de 0,5 em 0,5 kg (1 lb).
  function metadeParaBaixo(kg) { return Math.floor(kg) / 2; }

  function forjaPeso(s) {
    var e = equipByNome(s.equipNome);
    if (!e || e.pesoKg == null) return null;
    var mult = 1;
    var notas = [];
    var forcaPesado = false;
    var jaAplicouLeve = false;
    (s.materials || []).forEach(function (row) {
      var m = row.materialId ? materialById(row.materialId) : null;
      if (!m) return;
      if (m.pesoMult && m.pesoMult !== 1) {
        if (m.pesoMult === 0.5) {
          if (!jaAplicouLeve) {
            mult *= 0.5;
            jaAplicouLeve = true;
            notas.push(m.nome + ' ÷2');
          }
        } else {
          mult *= m.pesoMult;
          notas.push(m.nome + ' ×2');
        }
      }
      if (m.forcaPesado) forcaPesado = true;
    });
    var leveMod = (s.mods || []).indexOf(1) !== -1;
    if (leveMod) {
      mult *= 0.75;
      notas.push('Estrutura Leve −25%');
    }
    var finalKg = jaAplicouLeve ? metadeParaBaixo(e.pesoKg) * (mult / 0.5) : e.pesoKg * mult;
    return { baseKg: e.pesoKg, finalKg: finalKg, mult: mult, leveMod: leveMod, forcaPesado: forcaPesado, notas: notas };
  }

  // Comparador: o mesmo item feito só com um material
  function forjaMaterialUnico(s, mat) {
    s = estadoEfetivoProgressao(s);
    var pde = forjaBase(s).valor;
    var sumMat = mat.mult * (s.melhorDosMelhores ? 2 : 1);
    var disc = s.artesao ? (1 - getArtesaoDesconto() / 100) : 1;
    var duplo = !!s.artesao && s.artesaoModo !== 'simples';
    var usaFracao = s.tipoItem === 'armadura' && !!s.fracaoFixa;
    var cheio = usaFracao ? pde * ((1 - ARMADURA_FRACAO) + ARMADURA_FRACAO * sumMat) : pde * sumMat;
    var conserto = s.modo === 'conserto';
    var proprioRef = (cheio * disc * (duplo ? disc : 1)) / FORJADOR_DIVISOR;
    var proprio = s.materiaisPossuidos ? 0 : proprioRef;
    if (conserto && mat.materialVivo) proprio = 0;
    else if (conserto && !s.materiaisPossuidos) proprio /= 2;
    var lucroPct = Math.max(0, num(s.lucro, 0));
    var baseVenda = s.materiaisPossuidos ? proprioRef : proprio;
    var finalRaw = s.modo === 'vendido' ? baseVenda * (1 + lucroPct / 100) : proprio;
    var ecoMultU = getEconomiaMult();
    if (ecoMultU !== 1) finalRaw *= ecoMultU;
    var final = minimoPc(finalRaw);

    var baseHoras = TIER_HOURS[mat.tier] || 24;
    var pesoEfetivo = mat.forcaPesado ? 'pesado' : s.peso;
    var adj = pesoEfetivo === 'leve' ? -8 : pesoEfetivo === 'pesado' ? 8 : 0;
    var horas = Math.max(1, baseHoras + adj) * (2 / 3);
    if (s.criacoesAutomaticas && TIERS_RAROS[mat.tier]) horas /= 2;
    if (s.pressa) horas /= 2;
    if (s.ajudante) horas /= 2;

    var eq = equipByNome(s.equipNome);
    var leveMod = (s.mods || []).indexOf(1) !== -1;
    var pesoKg = eq && eq.pesoKg != null ? (mat.pesoMult === 0.5 ? metadeParaBaixo(eq.pesoKg) : eq.pesoKg * (mat.pesoMult || 1)) * (leveMod ? 0.75 : 1) : null;

    return { mat: mat, final: final, horas: horas, modNum: modFinal(parseInt(mat.mod, 10) || 0, s), dureza: mat.dureza, pesoKg: pesoKg, forcaPesado: !!mat.forcaPesado };
  }
