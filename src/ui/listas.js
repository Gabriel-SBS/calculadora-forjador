  // Listas do dia a dia com o menu do site (v9.1). As de configuração (Regras
  // da Casa, Homebrew) e os filtros da Enciclopédia seguem com a lista do
  // sistema. O tier de cada material e o estado do Arsenal são vestidos onde
  // são criados, em forja.js e inventario.js.
  [
    ['perfil-arquetipo', 'msel-arquetipo'],
    ['forj-arq-duplo-sel', 'msel-compacto'],
    ['magico-raridade', ''],
    ['transmut-nivel', ''],
    ['bm-mun-select', ''],
    ['dur-item-dado', 'msel-compacto'],
    ['carteira-div-n', 'msel-compacto'],
    ['manut-ap1-sel', 'msel-compacto'],
    ['manut-ap2-sel', 'msel-compacto']
  ].forEach(function (par) {
    var sel = document.getElementById(par[0]);
    if (sel) vestirSelect(sel, { classe: par[1] });
  });

  // Moedas: PO, PP e PC viram três botões grudados no campo de valor
  ['pde-moeda-sel', 'magico-custo-moeda', 'bm-mun-pde-moeda', 'carteira-delta-moeda'].forEach(function (id) {
    var sel = document.getElementById(id);
    if (sel) vestirSegmentado(sel, { classe: 'msel-moeda' });
  });
