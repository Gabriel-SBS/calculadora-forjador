  // Arsenal do Personagem (v9.0): a antiga Durabilidade dos Itens ganhou onde o
  // item está, peso, origem e venda. Itens antigos não têm "estado" gravado e
  // contam como "Na mochila", assim nada precisa ser migrado no localStorage.
  var ARSENAL_ESTADOS = ['equipado', 'mochila', 'guardado'];
  var ARSENAL_ROTULOS = { equipado: 'Equipado', mochila: 'Na mochila', guardado: 'Guardado' };
  var KG_POR_FORCA = 7.5;

  function estadoArsenal(it) {
    return it && ARSENAL_ESTADOS.indexOf(it.estado) !== -1 ? it.estado : 'mochila';
  }

  // Guardado (no baú, na estalagem) não pesa. Sem Força informada não há limite.
  function cargaArsenal(itens, forca) {
    var porEstado = { equipado: 0, mochila: 0, guardado: 0 };
    var semPeso = 0;
    (Array.isArray(itens) ? itens : []).forEach(function (it) {
      var e = estadoArsenal(it);
      if (it.pesoKg == null || !(num(it.pesoKg, 0) >= 0)) { if (e !== 'guardado') semPeso++; return; }
      porEstado[e] = Math.round((porEstado[e] + num(it.pesoKg, 0)) * 100) / 100;
    });
    var carregadoKg = Math.round((porEstado.equipado + porEstado.mochila) * 100) / 100;
    var f = Math.max(0, Math.floor(num(forca, 0)));
    var limiteKg = f > 0 ? Math.round(f * KG_POR_FORCA * 100) / 100 : null;
    return {
      equipadoKg: porEstado.equipado,
      mochilaKg: porEstado.mochila,
      guardadoKg: porEstado.guardado,
      carregadoKg: carregadoKg,
      limiteKg: limiteKg,
      pct: limiteKg ? Math.round((carregadoKg / limiteKg) * 100) : null,
      excedeu: limiteKg != null && carregadoKg > limiteKg,
      semPeso: semPeso
    };
  }

  function contarArsenalPorEstado(itens) {
    var c = { equipado: 0, mochila: 0, guardado: 0 };
    (Array.isArray(itens) ? itens : []).forEach(function (it) { c[estadoArsenal(it)]++; });
    return c;
  }

  // Preço de venda sugerido a partir do estado salvo do item (o mesmo modo
  // "Vendido" da Forja). Devolve null quando não dá para calcular.
  function precoVendaDeEstado(st) {
    if (!st || typeof st !== 'object' || (st.oficina && st.oficina !== 'forja')) return null;
    try {
      var c = forjaCalc(Object.assign({}, st, { modo: 'vendido' }));
      return c && c.final > 0 ? Math.round(c.final * 100) / 100 : null;
    } catch (e) {
      return null;
    }
  }

  // Item novo vindo da Forja ou da Lista, já no formato do Arsenal.
  function novoItemArsenal(dados) {
    var d = dados || {};
    var item = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      nome: String(d.nome || 'Item').trim().slice(0, 120) || 'Item',
      maxDado: d.maxDado || 'd8',
      atualDado: d.atualDado || d.maxDado || 'd8',
      snap: typeof d.snap === 'string' ? d.snap : '',
      estado: ARSENAL_ESTADOS.indexOf(d.estado) !== -1 ? d.estado : 'mochila'
    };
    if (d.pesoKg != null && num(d.pesoKg, -1) >= 0) item.pesoKg = Math.round(num(d.pesoKg, 0) * 100) / 100;
    if (typeof d.origem === 'string' && d.origem.trim()) item.origem = d.origem.trim().slice(0, 80);
    if (typeof d.efeitos === 'string' && d.efeitos.trim()) item.efeitos = d.efeitos.slice(0, 25000);
    return item;
  }
