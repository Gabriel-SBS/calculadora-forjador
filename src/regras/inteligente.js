  // Forja inteligente (v9.0): Enciclopédia que olha a Carteira e o Estoque,
  // Comparador de Projetos A vs B, Paleta de Comandos e Cartão do Personagem.

  // Quanto custa o item montado na Forja se for feito só com este material,
  // e se a Carteira e o Estoque dão conta. Sem equipamento/PDE devolve null.
  function materialNoItemAtual(s, mat, recursos) {
    if (!s || !mat) return null;
    var base = Object.assign({}, s, { modo: s.modo === 'vendido' ? 'proprio' : s.modo });
    if (!(forjaBase(estadoEfetivoProgressao(base)).valor > 0)) return null;
    var r = forjaMaterialUnico(base, mat);
    var rec = recursos || {};
    var saldoPc = rec.carteira ? carteiraParaPc(rec.carteira) : 0;
    var custoPc = Math.round(num(r.final, 0) * 100);
    var alvo = normalizeSearch(mat.nome);
    var kgTem = (Array.isArray(rec.estoqueMateriais) ? rec.estoqueMateriais : []).reduce(function (acc, e) {
      return e && normalizeSearch(e.nome || '') === alvo ? acc + Math.max(0, num(e.kg, 0)) : acc;
    }, 0);
    kgTem = Math.round(kgTem * 100) / 100;
    var kgPrecisa = r.pesoKg != null ? Math.round(r.pesoKg * (s.melhorDosMelhores ? 2 : 1) * 100) / 100 : null;
    return {
      custoPo: custoPc / 100,
      cabeCarteira: custoPc <= saldoPc,
      kgTem: kgTem,
      kgPrecisa: kgPrecisa,
      // Sem peso conhecido, qualquer quantidade no estoque conta
      temEstoque: kgTem > 0 && (kgPrecisa == null || kgTem >= kgPrecisa),
      horas: r.horas
    };
  }

  // ---- Comparador de Projetos A vs B ----
  function resumoProjeto(s) {
    if (!s || typeof s !== 'object') return null;
    var c = forjaCalc(s);
    var t = forjaTempo(s);
    var props = forjaItemProps(s);
    var peso = forjaPeso(s);
    var mats = (s.materials || []).map(function (m) {
      var db = m.materialId ? materialById(m.materialId) : null;
      return db ? db.nome : (m.name || '').trim();
    }).filter(Boolean);
    return {
      equip: s.equipNome || (s.tipoItem ? s.tipoItem : 'Item') + (s.pde ? ' (PDE ' + s.pde + ')' : ''),
      materiais: mats,
      mods: (s.mods || []).map(function (i) { return MODS_DB[i] && MODS_DB[i][0]; }).filter(Boolean),
      obraPrima: !!(s.obraPrima || s.melhorDosMelhores),
      custo: c ? num(c.final, 0) : 0,
      horas: t && !t.semTempo ? Math.round(t.horasEfetivas * 100) / 100 : null,
      dureza: props ? props.dureza : null,
      bonus: props ? props.mod : null,
      pesoKg: peso ? Math.round(peso.finalKg * 100) / 100 : null
    };
  }

  function _melhor(a, b, menorVence) {
    if (a == null || b == null || a === b) return null;
    return (menorVence ? a < b : a > b) ? 'a' : 'b';
  }

  function compararProjetos(a, b) {
    if (!a || !b) return [];
    var rankA = a.dureza === '∞' ? 99 : (DUREZA_RANK[a.dureza] || 0);
    var rankB = b.dureza === '∞' ? 99 : (DUREZA_RANK[b.dureza] || 0);
    var bonusA = a.bonus != null ? parseInt(a.bonus, 10) : null;
    var bonusB = b.bonus != null ? parseInt(b.bonus, 10) : null;
    return [
      { rotulo: 'Equipamento', a: a.equip, b: b.equip, melhor: null },
      { rotulo: 'Materiais', a: a.materiais.join(' + ') || '—', b: b.materiais.join(' + ') || '—', melhor: null },
      { rotulo: 'Modificações', a: a.mods.join(', ') || '—', b: b.mods.join(', ') || '—', melhor: null },
      { rotulo: 'Obra-Prima', a: a.obraPrima ? 'Sim' : 'Não', b: b.obraPrima ? 'Sim' : 'Não', melhor: null },
      { rotulo: 'Custo', a: fmtMoeda(a.custo), b: fmtMoeda(b.custo), melhor: _melhor(a.custo, b.custo, true) },
      { rotulo: 'Tempo', a: a.horas != null ? fmt(a.horas) + 'h' : '—', b: b.horas != null ? fmt(b.horas) + 'h' : '—', melhor: _melhor(a.horas, b.horas, true) },
      { rotulo: 'Dureza', a: a.dureza || '—', b: b.dureza || '—', melhor: a.dureza && b.dureza ? _melhor(rankA, rankB, false) : null },
      { rotulo: 'Bônus', a: a.bonus != null ? String(a.bonus) : '—', b: b.bonus != null ? String(b.bonus) : '—', melhor: isNaN(bonusA) || isNaN(bonusB) ? null : _melhor(bonusA, bonusB, false) },
      { rotulo: 'Peso', a: a.pesoKg != null ? fmtKg(a.pesoKg) : '—', b: b.pesoKg != null ? fmtKg(b.pesoKg) : '—', melhor: _melhor(a.pesoKg, b.pesoKg, true) }
    ];
  }

  // ---- Paleta de Comandos ----
  // Comando: { id, rotulo, grupo, palavras }. Começo de palavra vale mais que
  // trecho no meio; sem busca, a ordem original fica.
  function filtrarComandos(comandos, busca) {
    var q = normalizeSearch(busca || '').trim();
    var lista = Array.isArray(comandos) ? comandos : [];
    if (!q) return lista.slice();
    var termos = q.split(/\s+/);
    var pontuados = [];
    lista.forEach(function (c, i) {
      var alvo = normalizeSearch((c.rotulo || '') + ' ' + (c.grupo || '') + ' ' + (c.palavras || ''));
      var pontos = 0;
      for (var t = 0; t < termos.length; t++) {
        var pos = alvo.indexOf(termos[t]);
        if (pos === -1) return;
        pontos += pos === 0 ? 3 : (alvo.charAt(pos - 1) === ' ' ? 2 : 1);
      }
      if (normalizeSearch(c.rotulo || '').indexOf(q) === 0) pontos += 5;
      pontuados.push({ c: c, p: pontos, i: i });
    });
    pontuados.sort(function (x, y) { return (y.p - x.p) || (x.i - y.i); });
    return pontuados.map(function (x) { return x.c; });
  }

  // ---- Cartão do Personagem ----
  var ARQUETIPO_NOMES = { geral: 'Forjador', batalha: 'Forjado na Batalha', arcano: 'Forja Arcana', alquimista: 'Forjador Alquimista' };

  function dadosCartaoPersonagem(d, extras) {
    var dados = d || {};
    var st = dados.state || {};
    var ex = extras || {};
    var arsenal = Array.isArray(dados.itensDurabilidade) ? dados.itensDurabilidade : [];
    var equipados = arsenal.filter(function (it) { return estadoArsenal(it) === 'equipado'; }).map(function (it) { return it.nome; });
    var estoqueKg = (Array.isArray(dados.estoqueMateriais) ? dados.estoqueMateriais : []).reduce(function (a, e) { return a + Math.max(0, num(e.kg, 0)); }, 0);
    var diario = Array.isArray(dados.diario) ? dados.diario : [];
    var ultima = diario.slice().sort(function (a, b) { return num(b.numero, 0) - num(a.numero, 0); })[0];
    var pendentes = (Array.isArray(dados.lista) ? dados.lista : []).filter(function (r) { return r && !r.feito; }).length;
    return {
      nome: (typeof st.nomePersonagem === 'string' && st.nomePersonagem.trim()) || ex.nomePerfil || 'Personagem',
      nivel: Math.max(1, Math.min(20, Math.floor(num(st.nivelForjador, 1)))),
      arquetipo: ARQUETIPO_NOMES[st.arquetipoForjador] || 'Forjador',
      mesa: ex.mesa || '',
      cor: ex.cor || '',
      saldo: fmtMoeda((dados.carteira ? carteiraParaPc(dados.carteira) : 0) / 100),
      equipados: equipados,
      totalArsenal: arsenal.length,
      sintonizados: (Array.isArray(dados.itensSintonizados) ? dados.itensSintonizados : []).map(function (x) { return x.nome; }),
      estoqueKg: Math.round(estoqueKg * 100) / 100,
      pendentes: pendentes,
      sessoes: diario.length,
      ultimaSessao: ultima ? tituloEntradaDiario(ultima) : ''
    };
  }
