  // v9.6: Modo Editor do Catálogo (camada de overrides por Mesa — nunca altera o nome nem o catálogo original do Guia)
  var EDITOR_OVERRIDES_KEY = 'forjador-editor-v1';

  function editorOverridesVazio() {
    return { materiais: {}, equips: {}, bombas: {}, herbal: {} };
  }

  var EDITOR_OVERRIDES = editorOverridesVazio();

  function _limparTextoExtra(v) {
    return typeof v === 'string' ? v.trim().slice(0, 320) : '';
  }

  function sanitizarEditorOverrides(obj) {
    var out = editorOverridesVazio();
    if (!obj || typeof obj !== 'object') return out;

    if (obj.materiais && typeof obj.materiais === 'object') {
      Object.keys(obj.materiais).forEach(function (id) {
        var o = obj.materiais[id];
        if (!id || !o || typeof o !== 'object') return;
        var limpo = {};
        if (o.mult !== undefined && o.mult !== '' && o.mult !== null) {
          var m = num(o.mult, -1);
          if (m >= 0) limpo.mult = Math.round(m * 100) / 100;
        }
        if (typeof o.dureza === 'string' && ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100', '∞'].indexOf(o.dureza) !== -1) {
          limpo.dureza = o.dureza;
        }
        if (typeof o.mod === 'string' && o.mod.trim()) {
          limpo.mod = o.mod.trim().slice(0, 8);
        }
        var ve = _limparTextoExtra(o.vantExtra);
        if (ve) limpo.vantExtra = ve;
        var de = _limparTextoExtra(o.desvExtra);
        if (de) limpo.desvExtra = de;
        if (Object.keys(limpo).length) out.materiais[id] = limpo;
      });
    }

    if (obj.equips && typeof obj.equips === 'object') {
      Object.keys(obj.equips).forEach(function (nome) {
        var o = obj.equips[nome];
        if (!nome || !o || typeof o !== 'object') return;
        var limpo = {};
        if (o.pde !== undefined && o.pde !== '' && o.pde !== null) {
          var p = num(o.pde, -1);
          if (p >= 0) limpo.pde = Math.round(p * 100) / 100;
        }
        if (o.pesoKg !== undefined && o.pesoKg !== '' && o.pesoKg !== null) {
          var kg = num(o.pesoKg, -1);
          if (kg >= 0) limpo.pesoKg = Math.round(kg * 100) / 100;
        }
        if (Object.keys(limpo).length) out.equips[nome] = limpo;
      });
    }

    if (obj.bombas && typeof obj.bombas === 'object') {
      Object.keys(obj.bombas).forEach(function (id) {
        var o = obj.bombas[id];
        if (!id || !o || typeof o !== 'object') return;
        var limpo = {};
        if (o.preco !== undefined && o.preco !== '' && o.preco !== null) {
          var pr = num(o.preco, -1);
          if (pr >= 0) limpo.preco = Math.round(pr * 100) / 100;
        }
        if (o.cd !== undefined && o.cd !== '' && o.cd !== null) {
          var cd = Math.floor(num(o.cd, -1));
          if (cd >= 1 && cd <= 40) limpo.cd = cd;
        }
        var ee = _limparTextoExtra(o.efeitoExtra);
        if (ee) limpo.efeitoExtra = ee;
        if (Object.keys(limpo).length) out.bombas[id] = limpo;
      });
    }

    if (obj.herbal && typeof obj.herbal === 'object') {
      Object.keys(obj.herbal).forEach(function (id) {
        var o = obj.herbal[id];
        if (!id || !o || typeof o !== 'object') return;
        var limpo = {};
        if (o.preco !== undefined && o.preco !== '' && o.preco !== null) {
          var pr = num(o.preco, -1);
          if (pr >= 0) limpo.preco = Math.round(pr * 100) / 100;
        }
        var ee = _limparTextoExtra(o.efeitoExtra);
        if (ee) limpo.efeitoExtra = ee;
        if (Object.keys(limpo).length) out.herbal[id] = limpo;
      });
    }

    return out;
  }

  function contarEdicoesEditor(ov) {
    var e = ov || EDITOR_OVERRIDES;
    if (!e || typeof e !== 'object') return 0;
    return Object.keys(e.materiais || {}).length +
      Object.keys(e.equips || {}).length +
      Object.keys(e.bombas || {}).length +
      Object.keys(e.herbal || {}).length;
  }

  function aplicarOverrideMaterial(m, ov) {
    if (!m || m.homebrew) return m;
    var map = (ov || EDITOR_OVERRIDES).materiais;
    var o = map && map[m.id];
    if (!o) return m;
    var copia = Object.assign({}, m, { editado: true });
    if (o.mult !== undefined) copia.mult = o.mult;
    if (o.dureza) copia.dureza = o.dureza;
    if (o.mod) copia.mod = o.mod;
    if (o.vantExtra) copia.vantagens = (m.vantagens ? m.vantagens + ' · ' : '') + '[Mesa] ' + o.vantExtra;
    if (o.desvExtra) copia.desvantagens = (m.desvantagens ? m.desvantagens + ' · ' : '') + '[Mesa] ' + o.desvExtra;
    return copia;
  }

  function aplicarOverrideEquip(e, ov) {
    if (!e || e.homebrew) return e;
    var map = (ov || EDITOR_OVERRIDES).equips;
    var o = map && map[e.nome];
    if (!o) return e;
    var copia = Object.assign({}, e, { editado: true });
    if (o.pde !== undefined) copia.pde = o.pde;
    if (o.pesoKg !== undefined) copia.pesoKg = o.pesoKg;
    return copia;
  }

  function aplicarOverrideBomba(b, ov) {
    if (!b) return b;
    var map = (ov || EDITOR_OVERRIDES).bombas;
    var o = map && map[b.id];
    if (!o) return b;
    var copia = Object.assign({}, b, { editado: true });
    if (o.preco !== undefined) copia.preco = o.preco;
    if (o.cd !== undefined) copia.cd = o.cd;
    if (o.efeitoExtra) copia.efeito = (b.efeito ? b.efeito + ' · ' : '') + '[Mesa] ' + o.efeitoExtra;
    return copia;
  }

  function aplicarOverrideHerbal(h, ov) {
    if (!h) return h;
    var map = (ov || EDITOR_OVERRIDES).herbal;
    var o = map && map[h.id];
    if (!o) return h;
    var copia = Object.assign({}, h, { editado: true });
    if (o.preco !== undefined) copia.preco = o.preco;
    if (o.efeitoExtra) copia.efeito = (h.efeito ? h.efeito + ' · ' : '') + '[Mesa] ' + o.efeitoExtra;
    return copia;
  }
