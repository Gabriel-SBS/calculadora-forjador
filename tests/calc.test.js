'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SRC = path.join(__dirname, '..', 'src');
const ARQUIVOS = [
  'data/forja.js',
  'data/bombas.js',
  'core/ramos.js',
  'data/herbalismo.js',
  'core/util.js',
  'core/notas-md.js',
  'regras/estado.js',
  'regras/comum.js',
  'regras/editor.js',
  'regras/forja.js',
  'regras/bombas.js',
  'regras/herbalismo.js',
  'regras/inventario.js',
  'regras/arsenal.js',
  'regras/downtime.js',
  'regras/sessao.js',
  'regras/inteligente.js',
  'regras/perfis.js',
  'regras/backup.js',
  'regras/bancada-ponte.js',
];

// btoa/atob são da web e não existem num contexto vm vazio
const app = { btoa, atob };
vm.createContext(app);
for (const f of ARQUIVOS) {
  vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), app, { filename: f });
}

function approx(actual, expected, eps = 1e-6) {
  assert.ok(Math.abs(actual - expected) <= eps, `Esperado ${expected}, obtido ${actual}`);
}

function estado(mudancas = {}) {
  return Object.assign(app.estadoPadrao(), { modoProgressao: false }, mudancas);
}

function linhaMaterial(id) {
  const m = app.materialById(id);
  assert.ok(m, `Material ${id} não existe`);
  return { materialId: m.id, name: m.nome, mult: m.mult, tier: m.tier };
}

const ACO = linhaMaterial('metal_aco');
const MITHRAL = linhaMaterial('metal_mithral');
const REMOCAO_MAESTRIA = app.MODS_DB.findIndex((m) => /Remoção de Maestria \(−30/.test(m[0]));
const ESTRUTURA_LEVE = app.MODS_DB.findIndex((m) => m[0] === 'Estrutura Leve');

// Catálogos

test('Catálogos têm as quantidades exatas do Guia de Xyleff Sualky', () => {
  assert.equal(app.MATERIALS_DB.length, 69);
  assert.equal(app.BOMBAS_DB.length, 18);
  assert.equal(app.POLVORAS_BOMBA_DB.length, 11);
  assert.equal(app.HERBAL_DB.length, 23);
  assert.equal(app.RAMOS_DB.length, 8);
  assert.equal(app.MUNICAO_MODS.length, 8);
  assert.equal(app.MODS_DB.length, 26);
});

test('IDs únicos em todos os catálogos e ramos referenciados existem', () => {
  for (const [nome, lista] of [
    ['MATERIALS_DB', app.MATERIALS_DB],
    ['BOMBAS_DB', app.BOMBAS_DB],
    ['POLVORAS_BOMBA_DB', app.POLVORAS_BOMBA_DB],
    ['HERBAL_DB', app.HERBAL_DB],
    ['RAMOS_DB', app.RAMOS_DB],
  ]) {
    const ids = lista.map((x) => x.id);
    assert.equal(new Set(ids).size, ids.length, `IDs duplicados em ${nome}`);
  }
  const ramosValidos = new Set(app.RAMOS_DB.map((r) => r.id));
  ramosValidos.add('qualquer');
  for (const item of [...app.BOMBAS_DB, ...app.HERBAL_DB]) {
    for (const rm of item.ramos || []) {
      assert.ok(ramosValidos.has(rm.id), `Ramo inválido ${rm.id} em ${item.id}`);
    }
  }
});

test('Pesos em kg do Guia e materiais que mudam o peso', () => {
  const peso = (n) => app.equipByNome(n).pesoKg;
  assert.equal(peso('Adaga'), 0.5);
  assert.equal(peso('Espada Longa'), 2);
  assert.equal(peso('Placas'), 32);
  assert.equal(peso('Escudo de duas mãos'), 20);
  assert.equal(peso('Agulha'), null);
  assert.equal(app.materialById('metal_mithral').pesoMult, 0.5);
  assert.equal(app.materialById('metal_ouro').pesoMult, 2);
  assert.equal(app.materialById('veg_iron_wood').forcaPesado, true);
  assert.equal(app.MATERIALS_DB.filter((m) => m.materialVivo).length, 7);
});

test('Arquivos compartilhados com o Cozinheiro não dependem de nada da Forja', () => {
  const compartilhados = [
    'core/util.js',
  'core/notas-md.js', 'core/icones.js', 'core/combo.js', 'core/campo-moeda.js', 'core/menu-sel.js',
    'core/ramos.js', 'regras/comum.js', 'core/controles.js', 'core/tema.js',
  ];
  // Nomes que só existem na Forja: chaves e ids dela, constantes de classe e catálogos
  const daForja = /forjador|forja|FORJADOR_|MATERIALS_DB|EQUIP_DB|BOMBAS_DB|HERBAL_DB|MODS_DB|MUNICAO_|STORAGE_KEY|state/;
  for (const f of compartilhados) {
    const codigo = fs.readFileSync(path.join(SRC, f), 'utf8');
    const achado = codigo.match(daForja);
    assert.equal(achado, null, `${f} cita "${achado && achado[0]}"`);
  }
});

// Utilitários

test('Moedas: siglas PO, PP e PC, arredonda no PC e não usa electro nem platina', () => {
  assert.equal(app.fmtMoeda(0.05), '5 PC');
  assert.equal(app.fmtMoeda(9.6), '9 PO 6 PP');
  assert.equal(app.fmtMoeda(1500), '1.500 PO');
  assert.equal(app.fmtMoeda(0), '0 PO');
  assert.equal(app.fmtMoeda(-2.5), '−2 PO 5 PP');
  // Abaixo de 1 PC mostra a fração em vez de zero
  assert.equal(app.fmtMoeda(0.0032), '0,32 PC');
  assert.equal(app.fmtMoeda(0.000032), '0,0032 PC');
  // a chave interna continua minúscula, porque o CSS das cores depende dela
  assert.match(app.htmlMoeda(9.6), /data-coin="po".*>PO<.*data-coin="pp".*>PP</);
});

test('Campos de preço: PP e PC viram PO na conta e voltam na tela', () => {
  approx(app.paraPo(5, 'pc'), 0.05);
  approx(app.paraPo(5, 'pp'), 0.5);
  approx(app.paraPo(50, 'po'), 50);
  approx(app.dePo(0.05, 'pc'), 5);
  approx(app.dePo(50, 'pp'), 500);
  assert.equal(app.moedaValida('xx'), 'po');
  approx(app.paraPo(0.01, 'pc'), 0.0001);
  approx(app.paraPo(0.001, 'pc'), 0.00001);
  // Flecha de 5 PC digitada em PC dá o mesmo custo que 0,05 PO
  const emPc = app.municaoCalc(estado({ bmMunPde: app.paraPo(5, 'pc'), bmMunMatId: 'metal_ferro' }));
  const emPo = app.municaoCalc(estado({ bmMunPde: '0.05', bmMunMatId: 'metal_ferro' }));
  approx(emPc.final, emPo.final);
});

test('Busca ignora acento e acha por categoria e tier', () => {
  assert.ok(app.searchMaterials('aco').some((m) => m.id === 'metal_aco'));
  assert.ok(app.searchMaterials('tier s').every((m) => m.tier === 'S'));
  assert.ok(app.searchEquip('espada longa').some((e) => e.nome === 'Espada Longa'));
  assert.ok(app.searchEquip('flecha').length === 0, 'Munição fica na oficina de Bombas');
});

test('Links: ida e volta, links antigos valem e link de outro app é recusado', () => {
  const obj = { app: app.APP_ID, v: 1, pde: '50', nome: 'Aço' };
  // Objetos do vm têm outro protótipo; compara pelo conteúdo
  assert.equal(JSON.stringify(app.decodeJsonB64(app.encodeJsonB64(obj))), JSON.stringify(obj));
  assert.equal(app.decodeJsonB64('%%%lixo'), null);
  assert.equal(app.linkDesteApp({ pde: '50' }), true);
  assert.equal(app.linkDesteApp({ app: 'forjador' }), true);
  assert.equal(app.linkDesteApp({ app: 'cozinheiro' }), false);
  assert.equal(app.linkDesteApp(null), false);
});

// Forja

test('Forja: Espada Longa (PDE 50) de Aço, Artesão duplo e simples', () => {
  const duplo = app.forjaCalc(estado({ pde: '50', materials: [ACO] }));
  approx(duplo.cheio, 1500);
  approx(duplo.final, 480);
  const simples = app.forjaCalc(estado({ pde: '50', materials: [ACO], artesaoModo: 'simples' }));
  approx(simples.final, 600);
  const semArtesao = app.forjaCalc(estado({ pde: '50', materials: [ACO], artesao: false }));
  approx(semArtesao.final, 750);
});

test('Forja: tempo do Tier B, peso do item e Excalibur', () => {
  const t = app.forjaTempo(estado({ materials: [ACO] }));
  approx(t.baseHoras, 48);
  approx(t.forjadorHoras, 32);
  approx(t.comumHoras, 48);
  approx(app.forjaTempo(estado({ materials: [ACO], peso: 'leve' })).baseHoras, 40);
  approx(app.forjaTempo(estado({ materials: [ACO], peso: 'pesado' })).baseHoras, 56);
  approx(app.forjaTempo(estado({ materials: [ACO], ajudante: true })).horasEfetivas, 16);
  assert.equal(app.forjaTempo(estado()).semTempo, 'sem-tier');

  // Excalibur: até 6 materiais e o tempo de um único Tier S
  const exc = estado({ excalibur: true, materials: [ACO, MITHRAL] });
  assert.equal(app.forjaMaxMateriais(exc), 6);
  approx(app.forjaTempo(exc).baseHoras, 192);
  assert.equal(app.forjaMaxMateriais(estado()), 4);
});

test('Forja: Criações Automáticas só cortam o tempo de material raro (Tier A ou S)', () => {
  const aco = app.forjaTempo(estado({ materials: [ACO], criacoesAutomaticas: true }));
  assert.equal(aco.usaAuto, false);
  approx(aco.forjadorHoras, 32);
  const mithral = app.forjaTempo(estado({ materials: [MITHRAL], criacoesAutomaticas: true }));
  assert.equal(mithral.usaAuto, true);
  approx(mithral.forjadorHoras, 96 * 2 / 3 / 2);
});

test('Forja: fração fixa em armadura (Placas PDE 750, Aço, 20% sensível)', () => {
  const c = app.forjaCalc(estado({
    pde: '750', materials: [ACO], tipoItem: 'armadura', fracaoFixa: true, artesaoModo: 'simples',
  }));
  approx(c.cheio, 5100);
  approx(c.final, 2040);
});

test('Forja: venda, conserto e conserto de material vivo', () => {
  approx(app.forjaCalc(estado({ pde: '50', materials: [ACO], modo: 'vendido', lucro: 30 })).final, 624);
  approx(app.forjaCalc(estado({ pde: '50', materials: [ACO], modo: 'conserto' })).final, 240);
  const vivo = app.forjaCalc(estado({ pde: '50', materials: [linhaMaterial('metal_elementium')], modo: 'conserto' }));
  assert.equal(vivo.consertoVivo, true);
  assert.equal(vivo.final, 0);
});

test('Menor valor é 1 PC: osso de 1 PC (0,32 PC na conta) sai a 1 PC', () => {
  const osso = linhaMaterial(app.MATERIALS_DB.find((m) => /^Ossos/.test(m.nome) && m.mult === 1).id);
  for (const pdePc of [1, 0.01]) {
    const c = app.forjaCalc(estado({ pde: String(app.paraPo(pdePc, 'pc')), materials: [osso] }));
    approx(c.final, 0.01);
    assert.equal(c.subiuPara1pc, true);
    assert.equal(app.fmtMoeda(c.final), '1 PC');
  }
  // Zero continua zero (materiais em posse) e valor acima de 1 PC não muda
  assert.equal(app.forjaCalc(estado({ pde: '0.01', materials: [osso], materiaisPossuidos: true })).final, 0);
  approx(app.forjaCalc(estado({ pde: '50', materials: [ACO] })).final, 480);
  assert.equal(app.forjaCalc(estado({ pde: '50', materials: [ACO] })).subiuPara1pc, false);
  approx(app.municaoCalc(estado({ bmMunPde: '0.0001', bmMunMatId: 'metal_ferro' })).final, 0.01);
  approx(app.forjaMaterialUnico(estado({ pde: '0.01' }), app.materialById(osso.materialId)).final, 0.01);
});

test('Forja: PDE negativo vale zero e PDE abaixo de 1 po não vira 1 po', () => {
  assert.equal(app.forjaCalc(estado({ pde: '-50', materials: [ACO] })).final, 0);
  approx(app.forjaBase(estado({ pde: '0.1' })).valor, 0.1);
  approx(app.forjaCalc(estado({ pde: '0.1', materials: [ACO] })).final, 0.96);
});

test('Forja: Remoção de Maestria tem piso de 1 po (p. 163)', () => {
  assert.ok(REMOCAO_MAESTRIA >= 0);
  approx(app.forjaBase(estado({ pde: '20', mods: [REMOCAO_MAESTRIA] })).valor, 1);
  approx(app.forjaBase(estado({ pde: '50', mods: [REMOCAO_MAESTRIA] })).valor, 20);
});

test('Forja: Obra-Prima e O Melhor dos Melhores dão +1 e não somam; Pressa tira 1', () => {
  const base = { materials: [ACO] };
  assert.equal(app.forjaItemProps(estado(base)).mod, 1);
  assert.equal(app.forjaItemProps(estado({ ...base, obraPrima: true })).mod, 2);
  assert.equal(app.forjaItemProps(estado({ ...base, obraPrima: true, melhorDosMelhores: true })).mod, 2);
  assert.equal(app.forjaItemProps(estado({ ...base, obraPrima: true, pressa: true })).mod, 1);
  approx(app.forjaTempo(estado({ ...base, pressa: true })).forjadorHoras, 16);
});

test('Forja: peso final com Mithral e Estrutura Leve', () => {
  const w = app.forjaPeso(estado({ equipNome: 'Placas', materials: [MITHRAL], mods: [ESTRUTURA_LEVE] }));
  approx(w.finalKg, 12);
  assert.equal(app.forjaPeso(estado({ materials: [ACO] })), null);
});

test('Comparador de materiais dá o mesmo resultado que o painel para um material', () => {
  for (const mat of [ACO, MITHRAL]) {
    for (const extra of [{}, { obraPrima: true, melhorDosMelhores: true }, { criacoesAutomaticas: true }, { modo: 'vendido' }]) {
      const s = estado({ pde: '50', equipNome: 'Espada Longa', materials: [mat], ...extra });
      const painel = app.forjaCalc(s);
      const comp = app.forjaMaterialUnico(s, app.materialById(mat.materialId));
      approx(comp.final, painel.final);
      approx(comp.horas, app.forjaTempo(s).horasEfetivas);
      assert.equal(comp.modNum, app.forjaItemProps(s).mod);
    }
  }
});

// Bombas, munições e pólvoras

test('Bombas: Bomba de Pólvora com Artesão duplo e Forjador sai a 16 po', () => {
  const c = app.bombaCalc(estado({ bombaId: 'polvora' }));
  approx(c.final, 16);
  assert.equal(app.bombaCalc(estado()), null);
});

test('Bombas: carga especial custa a diferença por carga; bombinha não troca carga', () => {
  const poderosa = app.polvoraBombaById('poderosa');
  const c = app.bombaCalc(estado({ bombaId: 'empurrao', bombaPolvora: 'poderosa' }));
  approx(c.extraPolvoraUnit, (poderosa.preco - 5) * 2);
  const bombinha = app.bombaCalc(estado({ bombaId: 'empurrao', bombaPolvora: 'poderosa', bombaFormato: 'bombinha' }));
  assert.equal(bombinha.polvoraBloqueada, true);
  assert.equal(bombinha.extraPolvoraUnit, 0);
});

test('Bombas: CD de detonação = 8 + DES, + BP com Mestre das Bombas', () => {
  assert.equal(app.bombaCalc(estado({ bombaId: 'polvora', bombaDes: 3 })).cdDetonacao, 11);
  assert.equal(app.bombaCalc(estado({ bombaId: 'polvora', bombaDes: 3, bombaBp: 4, bombaMestre: true })).cdDetonacao, 15);
});

test('Munições: lote de 4 unidades × material (p. 171)', () => {
  const ferro = app.materialById('metal_ferro');
  const c = app.municaoCalc(estado({ bmMunPde: '0.05', bmMunMatId: 'metal_ferro' }));
  approx(c.cheioBase, 0.2 * ferro.mult);
  approx(c.final, 0.2 * ferro.mult * 0.64 / 2);
});

test('Pólvora: lote custa 2 unidades e leva 8h base (Forjador: 2/3)', () => {
  const c = app.polvoraCalc(estado({ bmPolvId: 'negra' }));
  approx(c.cheioTotal, 10);
  approx(c.horas, 16 / 3);
});

// Herbalismo

test('Herbalismo: Cura Menor comprando ramos com Artesão sai a 16 po', () => {
  const c = app.herbalCalc(estado({ herbalId: 'cura_menor' }));
  approx(c.custoRamosCheio, 20);
  approx(c.final, 16);
  approx(c.horas, 1);
});

test('Herbalismo: venda com ramos forrageados usa a base de mercado', () => {
  const c = app.herbalCalc(estado({ herbalId: 'oleo_linhaca', herbalOrigem: 'forragear', herbalModo: 'vendido', herbalLucro: 50 }));
  approx(c.final, c.custoRamosCheio * 0.8 * 1.5);
});

test('Herbalismo: origem estoque zera ramos, desconta estoque e gera lista de compras', () => {
  const est = app.estoqueRamosVazio();
  est.vermelho = 1;
  const c = app.herbalCalc(estado({ herbalId: 'cura_menor', herbalOrigem: 'estoque' }));
  approx(c.final, 0);
  const desc = app.descontarRamosEstoque(est, c.ramosNecessarios);
  assert.equal(desc.ok, false);
  assert.ok(desc.faltando.length >= 1);

  const lc = app.calcListaComprasHerbal([
    { oficina: 'herbalismo', herbalId: 'cura_menor', herbalQtd: 1, qtd: 1, feito: false },
    { oficina: 'herbalismo', herbalId: 'cura_menor', herbalQtd: 1, qtd: 1, feito: true }
  ], est, true);
  assert.equal(lc.qtdItens, 1);
  assert.ok(lc.faltando.length >= 1);
  assert.ok(lc.custoFaltando > 0);
});

test('Materiais Homebrew integram com materialById, searchMaterials e forjaCalc', () => {
  const hb = { id: 'hb_teste', nome: 'Aço Solar', categoria: 'Metais', tier: 'B', mult: 40, mod: '+2', dureza: 'd12', homebrew: true };
  app.prepareMaterialBlob(hb);
  app.HOMEBREW_MATERIALS.push(hb);
  try {
    assert.equal(app.materialById('hb_teste').nome, 'Aço Solar');
    assert.ok(app.searchMaterials('solar').some(m => m.id === 'hb_teste'));
    const s = estado({ pde: '50', materials: [{ materialId: 'hb_teste', name: 'Aço Solar', mult: '40', tier: 'B' }] });
    const calc = app.forjaCalc(s);
    approx(calc.cheio, 2000);
    assert.equal(app.forjaItemProps(s).mod, 2);
  } finally {
    app.HOMEBREW_MATERIALS.length = 0;
  }
});

test('Tabela de referência rápida do Forjador cobre os 20 níveis', () => {
  assert.equal(app.FORJADOR_NIVEIS.length, 20);
  assert.equal(app.FORJADOR_NIVEIS[0].bp, 2);
  assert.equal(app.FORJADOR_NIVEIS[19].bp, 6);
});

test('Progressão do Forjador libera habilidades conforme nível e arquétipo', () => {
  const nv3 = app.forjadorProgresso(3, 'alquimista');
  assert.equal(nv3.bp, 2);
  assert.equal(nv3.temTransmutacao, true);
  assert.equal(nv3.transmutNivelMax, 3);
  assert.equal(nv3.perito, false);
  assert.equal(nv3.temNivelAlto, false);

  const nv17Arc = app.forjadorProgresso(17, 'arcano');
  assert.equal(nv17Arc.bp, 6);
  assert.equal(nv17Arc.perito, true);
  assert.equal(nv17Arc.especialista, true);
  assert.equal(nv17Arc.melhorDosMelhores, true);
  assert.equal(nv17Arc.criacoesAutomaticas, true);
  assert.equal(nv17Arc.pedraFilosofal, false);
  assert.equal(nv17Arc.excalibur, false);

  const nv20Alq = app.forjadorProgresso(20, 'alquimista');
  assert.equal(nv20Alq.pedraFilosofal, true);
  assert.equal(nv20Alq.transmutNivelMax, 13);
  assert.equal(nv20Alq.excalibur, true);
});

test('Arcano & Alquimia: encantamento e transmutação calculam custo, tempo e avisos', () => {
  const enc = app.arcanoEncantarCalc(estado({
    pde: '50',
    materials: [ACO],
    magicoRaridade: 'raro',
    peritoItensMagicos: true,
    encantarExistente: true
  }));
  approx(enc.custoEnc, 1000);
  assert.equal(enc.faltaMaterial, true);

  const tr = app.arcanoTransmutCalc(estado({
    pde: '50',
    transmutNivel: '13',
    transmutOrigemId: 'metal_ferro',
    transmutDestinoId: 'metal_aco'
  }));
  assert.equal(tr.erro, null);
  approx(tr.custo, 0);
  assert.equal(tr.tempo, 8);
});

test('Progressão segura: flags de nível alto são ignoradas no cálculo quando nível é menor', () => {
  const s = estado({
    modoProgressao: true,
    nivelForjador: 5,
    arquetipoForjador: 'batalha',
    pde: '50',
    materials: [ACO],
    melhorDosMelhores: true,
    excalibur: true,
    peritoItensMagicos: true
  });
  const fc = app.forjaCalc(s);
  approx(fc.sumMat, 30); // Não dobrou com Melhor dos Melhores (nv. 14)
  assert.equal(app.forjaMaxMateriais(s), 4); // Não liberou Excalibur (nv. 20)
  const enc = app.arcanoEncantarCalc(Object.assign({}, s, { magicoRaridade: 'raro', encantarExistente: true }));
  approx(enc.custoEnc, 2000); // Não dividiu por 2 com Perito (nv. 10)
});

test('Talentos de Arquétipo (Extra p. 211 e Duplo p. 214) liberam recursos de outro arquétipo', () => {
  const extra = app.forjadorProgresso(6, 'arcano', { arquetiposExtras: ['alquimista'] });
  assert.equal(extra.temTransmutacao, true);
  assert.equal(extra.transmutNivelMax, 3);
  assert.equal(extra.itensPorHoraManut, 2);

  const duplo = app.forjadorProgresso(19, 'batalha', { arquetipoDuplo: 'alquimista' });
  assert.equal(duplo.pedraFilosofal, true);
  assert.equal(duplo.transmutNivelMax, 13);
  assert.equal(duplo.temArq('batalha', 17), true);
});

test('Equipamentos Homebrew e PDE avulso em Transmutação funcionam nas regras puras', () => {
  app.HOMEBREW_EQUIPS.push({ nome: 'Escudo Besouro', tipo: 'armadura', grupo: 'Homebrew da mesa', pde: 20, pesoKg: 1.5, homebrew: true });
  try {
    assert.equal(app.equipByNome('Escudo Besouro').pde, 20);
    assert.ok(app.searchEquip('besouro').some(e => e.nome === 'Escudo Besouro'));
  } finally {
    app.HOMEBREW_EQUIPS.length = 0;
  }
  const tr = app.arcanoTransmutCalc(estado({
    pde: '',
    transmutPdeCustom: '40',
    transmutNivel: '7',
    transmutOrigemId: 'metal_ferro',
    transmutDestinoId: 'metal_aco'
  }));
  assert.equal(tr.erro, null);
  approx(tr.custo, 600);
});

test('Resumo de Economia de Ação do Forjador inclui recursos do nível e arquétipo', () => {
  const res = app.calcResumoForjador(estado({ nivelForjador: 14, arquetipoForjador: 'batalha' }));
  assert.ok(res.acao.some(t => /Ataque Extra/i.test(t)));
  assert.ok(res.bonus.some(t => /Assistente de Campo/i.test(t)));
  assert.ok(res.descanso.some(t => /Aprimoramento Meticuloso/i.test(t)));
  assert.ok(res.passivo.some(t => /Prodígio/i.test(t)));
});

test('Venda com materiais já em posse mantém preço de venda de referência (não zera)', () => {
  const sForja = estado({
    pde: '50',
    materials: [ACO],
    materiaisPossuidos: true,
    modo: 'vendido',
    lucro: '50'
  });
  const fc = app.forjaCalc(sForja);
  approx(fc.proprio, 0);
  approx(fc.baseVenda, 480);
  approx(fc.final, 720);

  const comp = app.forjaMaterialUnico(sForja, app.materialById('metal_aco'));
  approx(comp.final, 720);

  const cb = app.bombaCalc(estado({
    bombaId: 'polvora',
    bombaPossuidos: true,
    bombaModo: 'vendido',
    bombaLucro: '50'
  }));
  approx(cb.proprio, 0);
  approx(cb.final, 24);
});

test('Carteira: soma em PC, conversão de troco e bloqueio de saldo negativo', () => {
  assert.equal(app.carteiraParaPc({ po: 12, pp: 5, pc: 3 }), 1253);
  assert.deepEqual({ ...app.pcParaMoedas(1253) }, { po: 12, pp: 5, pc: 3 });

  const gastoOk = app.aplicarDeltaCarteira({ po: 10, pp: 0, pc: 0 }, -155); // −1 PO, 5 PP, 5 PC
  assert.equal(gastoOk.ok, true);
  assert.deepEqual({ ...gastoOk.novoSaldo }, { po: 8, pp: 4, pc: 5 });

  const semSaldo = app.aplicarDeltaCarteira({ po: 1, pp: 0, pc: 0 }, -250);
  assert.equal(semSaldo.ok, false);
  assert.equal(semSaldo.faltamPc, 150);
  assert.deepEqual({ ...semSaldo.novoSaldo }, { po: 1, pp: 0, pc: 0 });
});

test('Durabilidade: degraus de d100 até Quebrado, reparo e trava de indestrutível', () => {
  assert.equal(app.durabilidadePasso('d20', 'd20', -1), 'd12');
  assert.equal(app.durabilidadePasso('d4', 'd8', -1), 'Quebrado');
  assert.equal(app.durabilidadePasso('Quebrado', 'd8', -1), 'Quebrado');
  assert.equal(app.durabilidadePasso('d6', 'd8', 1), 'd8');
  assert.equal(app.durabilidadePasso('d8', 'd8', 1), 'd8');
  assert.equal(app.durabilidadePasso('∞', '∞', -1), '∞');
});

test('Estoque: calcula consumo com Estrutura Leve e dobro em O Melhor dos Melhores', () => {
  const s = estado({
    equipNome: 'Espada Longa',
    materials: [ACO],
    mods: [ESTRUTURA_LEVE],
    melhorDosMelhores: true
  });
  // Espada Longa = 2 kg · Estrutura Leve (-25%) = 1.5 kg · Melhor dos Melhores (×2) = 3 kg
  const res = app.calcConsumoEstoquePure(s, [{ nome: 'Aço', kg: 5 }]);
  assert.equal(res.ok, true);
  approx(res.totalKg, 3);
  approx(res.itens[0].precisaKg, 3);
  approx(res.itens[0].temKg, 5);
});

test('Estoque: divide peso entre múltiplos materiais e abate lotes repetidos', () => {
  const s = estado({
    equipNome: 'Espada Longa',
    materials: [ACO, linhaMaterial('metal_ferro')]
  });
  // 2 kg divididos entre 2 materiais = 1 kg de cada
  const estoque = [
    { nome: 'Aço', kg: 0.5 },
    { nome: 'Aço', kg: 1 },
    { nome: 'Ferro', kg: 3 }
  ];
  const res = app.calcConsumoEstoquePure(s, estoque);
  assert.equal(res.ok, true);
  assert.equal(res.itens.length, 2);
  const abatido = app.abaterEstoquePure(estoque, res.itens);
  approx(abatido[0].kg, 0);
  approx(abatido[1].kg, 0.5);
  approx(abatido[2].kg, 2);
});

test('Venda com materiais em posse também mantém preço em Munições e Pólvora', () => {
  const cm = app.municaoCalc(estado({
    bmMunMatId: 'metal_aco',
    bmMunPde: '0.05',
    bombaPossuidos: true,
    bombaModo: 'vendido',
    bombaLucro: '50'
  }));
  approx(cm.proprio, 0);
  assert.ok(cm.final > 0);

  const cp = app.polvoraCalc(estado({
    bmPolvId: 'negra',
    bmPolvQtd: 1,
    bombaPossuidos: true,
    bombaModo: 'vendido',
    bombaLucro: '50'
  }));
  approx(cp.proprio, 0);
  assert.ok(cp.final > 0);
});

test('Build: todos os módulos de APP_PARTS em build.py existem em src/', () => {
  const buildPy = fs.readFileSync(path.join(__dirname, '..', 'build.py'), 'utf8');
  const re = /SRC\s*\/\s*"([^"]+)"\s*\/\s*"([^"]+)"/g;
  let m;
  let count = 0;
  while ((m = re.exec(buildPy)) !== null) {
    count++;
    const full = path.join(SRC, m[1], m[2]);
    assert.ok(fs.existsSync(full), `Arquivo listado em build.py não existe: ${m[1]}/${m[2]}`);
  }
  assert.ok(count >= 20, `Esperava ao menos 20 módulos em build.py, encontrei ${count}`);
});

test('Backup: validarBackup aceita v2, v1 legado e rejeita app errado ou inválido', () => {
  assert.equal(app.validarBackup(null).ok, false);
  assert.equal(app.validarBackup({ app: 'cozinheiro', lista: [] }).ok, false);
  const v1 = app.validarBackup({ app: 'forjador', v: 1, carteira: { po: 10, pp: 2, pc: 5 } });
  assert.equal(v1.ok, true);
  assert.equal(v1.statusVersao, 'antigo');
  assert.equal(v1.secoes.length, 1);

  const v2 = app.validarBackup({
    app: 'forjador',
    versaoBackup: 2,
    versaoApp: 'v8.3',
    carteira: { po: 50, pp: 0, pc: 0 },
    lista: [{ nome: 'Espada Longa', valor: 16, qtd: 2 }]
  });
  assert.equal(v2.ok, true);
  assert.equal(v2.statusVersao, 'antigo');
  assert.equal(v2.secoes.length, 2);

  const v3 = app.validarBackup({
    app: 'forjador',
    versaoBackup: 3,
    versaoApp: 'v8.9',
    carteira: { po: 50, pp: 0, pc: 0 }
  });
  assert.equal(v3.ok, true);
  assert.equal(v3.statusVersao, 'antigo', 'desde a v9.0 o esquema atual é o v4');

  const v4 = app.validarBackup({ app: 'forjador', versaoBackup: 4, carteira: { po: 50, pp: 0, pc: 0 } });
  assert.equal(v4.statusVersao, 'ok');

  const futuro = app.validarBackup({ app: 'forjador', versaoBackup: 99, lista: [{ nome: 'Item', valor: 5 }] });
  assert.equal(futuro.ok, true);
  assert.equal(futuro.statusVersao, 'futuro');
  assert.ok(futuro.avisoVersao.includes('v99'));
});

test('Backup: sanitizarBackup limpa itens quebrados, negativos, NaN e graus inválidos', () => {
  const limpo = app.sanitizarBackup({
    carteira: { po: -10, pp: 'NaN', pc: 7.9, hist: [{ deltaPc: 100, motivo: 'Venda' }, null] },
    estoqueMateriais: [
      { nome: 'Ferro', kg: 4.556 },
      { nome: '', kg: 10 },
      { nome: 'Aço', kg: -2 },
      null
    ],
    itensDurabilidade: [
      { nome: 'Espada', maxDado: 'd8', atualDado: 'd20' },
      { nome: 'Escudo Mítico', maxDado: '∞', atualDado: 'Quebrado' },
      { nome: 'Invalido', maxDado: 'd99', atualDado: 'xyz' },
      { nome: '   ', maxDado: 'd6', atualDado: 'd6' }
    ],
    receitasDescobertas: {
      raros: { metal_mithral: true, falso: false },
      magicos: [{ nome: 'Anel de Proteção', raridade: 'raro' }, { nome: '' }]
    },
    preferenciasCartao: { estilo: 'invalido', autor: 'Jordan', efeitos: false }
  });

  assert.equal(limpo.carteira.po, 0);
  assert.equal(limpo.carteira.pp, 0);
  assert.equal(limpo.carteira.pc, 7);
  assert.equal(limpo.carteira.hist.length, 1);

  assert.equal(limpo.estoqueMateriais.length, 1);
  assert.equal(limpo.estoqueMateriais[0].kg, 4.56);

  assert.equal(limpo.itensDurabilidade.length, 3);
  assert.equal(limpo.itensDurabilidade[0].atualDado, 'd8');
  assert.equal(limpo.itensDurabilidade[1].atualDado, '∞');
  assert.equal(limpo.itensDurabilidade[2].maxDado, 'd8');
  assert.equal(limpo.itensDurabilidade[2].atualDado, 'd8');

  assert.deepEqual(JSON.parse(JSON.stringify(limpo.receitasDescobertas.raros)), { metal_mithral: { nota: '' } });
  assert.equal(limpo.receitasDescobertas.magicos.length, 1);
  assert.equal(limpo.preferenciasCartao.estilo, 'oficina');
  assert.equal(limpo.preferenciasCartao.autor, 'Jordan');
  assert.equal(limpo.preferenciasCartao.efeitos, false);
});

test('Backup: mesclarBackup une coleções sem duplicar, soma lotes iguais e respeita seleção', () => {
  const atual = {
    carteira: { po: 100, pp: 0, pc: 0, hist: [] },
    lista: [{ id: 'a1', nome: 'Espada', valor: 16, qtd: 1 }],
    estoqueMateriais: [{ id: 'e1', nome: 'Ferro', kg: 5, notas: 'Tier D' }],
    receitasDescobertas: { raros: { metal_mithral: true }, magicos: [{ nome: 'Botas Élficas', raridade: 'incomum' }] },
    homebrewMateriais: [{ id: 'hb1', nome: 'Aço Negro', mult: 30, tier: 'B' }]
  };
  const recebido = app.sanitizarBackup({
    carteira: { po: 999, pp: 0, pc: 0, hist: [] },
    lista: [
      { id: 'a1', nome: 'Espada', valor: 16, qtd: 1 },
      { id: 'a2', nome: 'Escudo', valor: 10, qtd: 1 }
    ],
    estoqueMateriais: [
      { id: 'e2', nome: 'Ferro', kg: 3, notas: 'Tier D' },
      { id: 'e3', nome: 'Prata', kg: 2, notas: '' }
    ],
    receitasDescobertas: {
      raros: { metal_mithral: true, metal_adamante: true },
      magicos: [{ nome: 'Botas Élficas', raridade: 'incomum' }, { nome: 'Espada Flamejante', raridade: 'raro' }]
    },
    homebrewMateriais: [
      { id: 'hb1', nome: 'Aço Negro', mult: 30, tier: 'B' },
      { id: 'hb2', nome: 'Vidro Lunar', mult: 50, tier: 'A' }
    ]
  });

  // Carteira NÃO selecionada -> não deve vir no resultado mesclado
  const merged = app.mesclarBackup(atual, recebido, {
    lista: true,
    estoqueMateriais: true,
    receitasDescobertas: true,
    homebrewMateriais: true
  });

  assert.equal('carteira' in merged, false);
  assert.equal(merged.lista.length, 2);
  assert.equal(merged.estoqueMateriais.length, 2);
  assert.equal(merged.estoqueMateriais[0].kg, 8);
  assert.equal(merged.estoqueMateriais[1].nome, 'Prata');
  assert.deepEqual(JSON.parse(JSON.stringify(merged.receitasDescobertas.raros)), {
    metal_mithral: { nota: '' },
    metal_adamante: { nota: '' }
  });
  assert.equal(merged.receitasDescobertas.magicos.length, 2);
  assert.equal(merged.homebrewMateriais.length, 2);
});

test('Lista compartilhada: sanitizarLista aceita fallback po -> valor e descarta lixo', () => {
  const limpa = app.sanitizarLista([
    { nome: 'Bomba de Fumaça', po: 12, qtd: 0 },
    { nome: 'Adaga', valor: -5, qtd: 3, horas: -2 },
    { nome: '' },
    null
  ]);
  assert.equal(limpa.length, 2);
  assert.equal(limpa[0].valor, 12);
  assert.equal(limpa[0].qtd, 1);
  assert.equal(limpa[1].valor, 0);
  assert.equal(limpa[1].qtd, 3);
  assert.equal(limpa[1].horas, null);
});

test('safeStorageSet: dispara aviso uma única vez quando localStorage falha', () => {
  let avisos = 0;
  const mini = {
    btoa,
    atob,
    localStorage: { setItem() { throw new Error('QuotaExceededError'); } },
    window: { _onStorageError() { avisos++; } }
  };
  vm.createContext(mini);
  vm.runInContext(fs.readFileSync(path.join(SRC, 'core/util.js'), 'utf8'), mini);
  assert.equal(mini.safeStorageSet('k1', 'v1'), false);
  assert.equal(mini.safeStorageSet('k2', 'v2'), false);
  assert.equal(avisos, 1);
});

test('Carteira: resumoHistoricoCarteira filtra por tipo, motivo sem acento e soma líquido', () => {
  const hist = [
    { deltaPc: 5000, motivo: 'Venda de Armadura' },
    { deltaPc: -1600, motivo: 'Forja de Espada' },
    { deltaPc: 2500, motivo: 'Saque em Baldur' },
    { deltaPc: -500, motivo: 'Compra de Pólvora' }
  ];
  const todos = app.resumoHistoricoCarteira(hist, 'todos', '');
  assert.equal(todos.itens.length, 4);
  assert.equal(todos.entradasPc, 7500);
  assert.equal(todos.saidasPc, 2100);
  assert.equal(todos.saldoPc, 5400);

  const entradas = app.resumoHistoricoCarteira(hist, 'entradas', '');
  assert.equal(entradas.itens.length, 2);
  assert.equal(entradas.saidasPc, 0);
  assert.equal(entradas.saldoPc, 7500);

  const saidasPolv = app.resumoHistoricoCarteira(hist, 'saidas', 'polvora');
  assert.equal(saidasPolv.itens.length, 1);
  assert.equal(saidasPolv.saidasPc, 500);
  assert.equal(saidasPolv.saldoPc, -500);
});

test('Receitas Descobertas: sanitizarReceitas e mesclarBackup preservam anotações de origem', () => {
  const atual = {
    receitasDescobertas: {
      raros: { metal_mithral: { nota: 'Forja dos Anões' }, metal_adamante: { nota: '' } },
      magicos: [{ nome: 'Anel', raridade: 'Raro', nota: 'Sessão 4' }]
    }
  };
  const recebido = app.sanitizarBackup({
    receitasDescobertas: {
      raros: { metal_mithral: { nota: 'Outra nota' }, metal_adamante: { nota: 'Caverna Subterrânea' } },
      magicos: [{ nome: 'Espada Solar', raridade: 'Lendário', notas: 'Masmorra Antiga' }]
    }
  });
  assert.equal(recebido.receitasDescobertas.magicos[0].nota, 'Masmorra Antiga');
  const merged = app.mesclarBackup(atual, recebido, { receitasDescobertas: true });
  // Preserva nota local já preenchida e preenche onde estava vazia
  assert.equal(merged.receitasDescobertas.raros.metal_mithral.nota, 'Forja dos Anões');
  assert.equal(merged.receitasDescobertas.raros.metal_adamante.nota, 'Caverna Subterrânea');
  assert.equal(merged.receitasDescobertas.magicos.length, 2);
});

test('Lista integrada: planejarConclusaoItemLista aplica Carteira, Estoque e Durabilidade', () => {
  const sForja = estado({ equipNome: 'Espada Longa', pde: '50', peso: '2', materials: [ACO] });
  const item = { id: 'it1', oficina: 'forja', nome: 'Espada Longa', mats: ['Aço (B)'], valor: 16, qtd: 2, dureza: 'd8', snap: 'abc' };
  const plano = app.planejarConclusaoItemLista(item, sForja, {
    carteira: { po: 50, pp: 0, pc: 0 },
    estoqueMateriais: [{ nome: 'Aço', kg: 5 }]
  });
  assert.equal(plano.ok, true);
  assert.equal(plano.deltaPc, -3200);
  assert.equal(plano.novoSaldo.po, 18);
  assert.equal(plano.estMatAplicado, true);
  approx(plano.estMatKgTotal, 4);
  approx(plano.novoEstMat[0].kg, 1);
  assert.equal(plano.durNovo.maxDado, 'd8');
  assert.equal(plano.durNovo.snap, 'abc');

  // Saldo insuficiente bloqueia antes de alterar qualquer coisa
  const semSaldo = app.planejarConclusaoItemLista(item, sForja, { carteira: { po: 10, pp: 0, pc: 0 } });
  assert.equal(semSaldo.ok, false);
  assert.equal(semSaldo.motivo, 'saldo');
  assert.equal(semSaldo.faltamPc, 2200);

  // Venda soma na Carteira e não registra em Durabilidade
  const venda = app.planejarConclusaoItemLista(Object.assign({}, item, { venda: true, qtd: 1 }), sForja, {
    carteira: { po: 10, pp: 0, pc: 0 }
  });
  assert.equal(venda.ok, true);
  assert.equal(venda.novoSaldo.po, 26);
  assert.equal(venda.durNovo, null);
});

test('Lista integrada: Herbalismo abate ramos do estoque e Pólvora soma cargas', () => {
  const sHerb = estado({ oficina: 'herbalismo', herbalId: 'oleo_linhaca', herbalQtd: 2, herbalOrigem: 'estoque' });
  const pHerb = app.planejarConclusaoItemLista(
    { id: 'h1', oficina: 'herbalismo', nome: 'Óleo de Linhaça', valor: 0, qtd: 1 },
    sHerb,
    { carteira: { po: 0, pp: 0, pc: 0 }, estoqueRamos: { laranja: 5, roxo: 0 } }
  );
  assert.equal(pHerb.ok, true);
  assert.equal(pHerb.ramosAplicado, true);
  assert.equal(pHerb.ramosQtdTotal, 2);
  assert.equal(pHerb.novoEstRamos.laranja, 3);

  const sPolv = estado({ oficina: 'bombas', bmTipo: 'polvora', bmPolvId: 'negra', bmPolvQtd: 2 });
  const pPolv = app.planejarConclusaoItemLista(
    { id: 'p1', oficina: 'bombas', subtipo: 'polvora', nome: 'Pólvora Negra', valor: 5, qtd: 1 },
    sPolv,
    { carteira: { po: 20, pp: 0, pc: 0 }, estoquePolvora: 3 }
  );
  assert.equal(pPolv.ok, true);
  assert.equal(pPolv.polvoraDelta, 4);
  assert.equal(pPolv.novoEstPolv, 7);
});

test('Lista integrada: planejarConclusaoLoteLista valida saldo acumulado e consolida recursos', () => {
  const it1 = { id: 'l1', oficina: 'forja', nome: 'Adaga', valor: 10, qtd: 1, dureza: 'd6' };
  const it2 = { id: 'l2', oficina: 'arcano', nome: 'Encantar', valor: 25, qtd: 1 };
  const loteOk = app.planejarConclusaoLoteLista([it1, it2], {}, { carteira: { po: 40, pp: 0, pc: 0 } });
  assert.equal(loteOk.ok, true);
  assert.equal(loteOk.count, 2);
  assert.equal(loteOk.novoSaldo.po, 5);
  assert.equal(loteOk.durNovos.length, 1);

  const loteSem = app.planejarConclusaoLoteLista([it1, it2], {}, { carteira: { po: 20, pp: 0, pc: 0 } });
  assert.equal(loteSem.ok, false);
  assert.equal(loteSem.motivo, 'saldo');
});

test('Carteira: dividirSaquePc divide em partes inteiras de PC e calcula resto', () => {
  const d1 = app.dividirSaquePc(10000, 4);
  assert.equal(d1.partePc, 2500);
  assert.equal(d1.restoPc, 0);
  assert.equal(d1.parteMoedas.po, 25);

  const d2 = app.dividirSaquePc(1000, 3);
  assert.equal(d2.partePc, 333);
  assert.equal(d2.restoPc, 1);
  assert.deepEqual({ ...d2.parteMoedas }, { po: 3, pp: 3, pc: 3 });
});

test('Resumo p/ Mestre: gerarResumoSessaoDiscord formata blocos preenchidos e omite vazios', () => {
  const simples = app.gerarResumoSessaoDiscord({
    state: { nivelForjador: 5, arquetipoForjador: 'arcano' },
    carteira: { po: 42, pp: 5, pc: 0, hist: [] }
  });
  assert.ok(simples.includes('Forjador Nv. 5 (Forja Arcana · BP +3)'));
  assert.ok(simples.includes('42 PO 5 PP'));
  assert.ok(!simples.includes('Matéria-Prima'));

  const completo = app.gerarResumoSessaoDiscord({
    state: { nivelForjador: 9, arquetipoForjador: 'batalha' },
    carteira: { po: 120, pp: 0, pc: 0, hist: [{ deltaPc: 5000, motivo: 'Saque' }] },
    lista: [{ nome: 'Espada', valor: 16, qtd: 1, horas: 4, feito: false }],
    estoqueMateriais: [{ nome: 'Ferro', kg: 10 }],
    manutGrupo: [{ nome: 'Espada do Jordan' }],
    itensDurabilidade: [{ nome: 'Escudo', maxDado: 'd8', atualDado: 'd4' }],
    estoquePolvora: 4,
    estoqueRamos: { roxo: 2, verde: 1 },
    receitasDescobertas: { raros: { metal_mithral: { nota: '' } }, magicos: [{ nome: 'Anel' }] }
  });
  assert.ok(completo.includes('Lista da sessão'));
  assert.ok(completo.includes('Matéria-Prima'));
  assert.ok(completo.includes('Manutenção Diária'));
  assert.ok(completo.includes('1 com desgaste'));
  assert.ok(completo.includes('Pólvora: 4 cargas'));
  assert.ok(completo.includes('Ramos: 3'));
  assert.ok(completo.includes('Receitas: 1 raras · 1 mág.'));
});

test('Integridade HTML/JS: sem IDs duplicados e sem getElementById órfão em src/', () => {
  const html = fs.readFileSync(path.join(SRC, 'template.html'), 'utf8');
  const ids = new Map();
  for (const m of html.matchAll(/\bid="([^"]+)"/g)) {
    ids.set(m[1], (ids.get(m[1]) || 0) + 1);
  }
  const dups = [...ids.entries()].filter(([, c]) => c > 1);
  assert.deepEqual(dups, [], `IDs duplicados no template.html: ${JSON.stringify(dups)}`);

  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const jsFiles = walk(SRC).filter((f) => f.endsWith('.js'));
  const orfaos = [];
  for (const f of jsFiles) {
    const txt = fs.readFileSync(f, 'utf8');
    for (const m of txt.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)) {
      if (!ids.has(m[1])) orfaos.push(`${path.relative(SRC, f)}:#${m[1]}`);
    }
  }
  assert.deepEqual(orfaos, [], `getElementById órfãos: ${orfaos.join(', ')}`);
});

test('Trabalho Braçal (p. 126): calcula líquido, valida 25 PO iniciais e escala 1d100 -> 5d100', () => {
  const semOuro = app.calcularTrabalhoBracal(2, 80, { po: 10, pp: 0, pc: 0 }, 25);
  assert.equal(semOuro.ok, false);
  assert.equal(semOuro.motivo, 'investimento');
  assert.equal(semOuro.faltamPc, 1500);

  const lucro = app.calcularTrabalhoBracal(5, 112, { po: 30, pp: 0, pc: 0 }, 25);
  assert.equal(lucro.ok, true);
  assert.equal(lucro.dados, '2d100');
  assert.equal(lucro.liquidoPo, 87);
  assert.equal(lucro.novoSaldo.po, 117);

  const prejuizo = app.calcularTrabalhoBracal(17, 10, { po: 25, pp: 0, pc: 0 }, 25);
  assert.equal(prejuizo.ok, true);
  assert.equal(prejuizo.dados, '5d100');
  assert.equal(prejuizo.liquidoPo, -15);
  assert.equal(prejuizo.novoSaldo.po, 10);
});

test('Óleo de Linhaça (p. 149): avancarDiaOleoDurabilidade decrementa dias e lista expirados', () => {
  const res = app.avancarDiaOleoDurabilidade([
    { nome: 'Espada', maxDado: 'd8', atualDado: 'd8', oleoDias: 7 },
    { nome: 'Escudo', maxDado: 'd6', atualDado: 'd6', oleoDias: 1 },
    { nome: 'Adaga', maxDado: 'd4', atualDado: 'd4', oleoDias: 0 }
  ]);
  assert.equal(res.ativosAntes, 2);
  assert.equal(res.itens[0].oleoDias, 6);
  assert.equal(res.itens[1].oleoDias, 0);
  assert.equal(res.itens[2].oleoDias, 0);
  assert.deepEqual([...res.expirados], ['Escudo']);
});

test('Backup v8.7: sanitiza e mescla itensSintonizados e notasOficina sem perder dados locais', () => {
  const atual = {
    itensSintonizados: [{ id: 's1', nome: 'Anel de Proteção', raridade: 'Raro', nota: '+1 CA' }],
    notasOficina: { texto: 'Ferreiro anão em Baldur', lembretes: [{ id: 'l1', texto: 'Comprar Prata', feito: false }] }
  };
  const recebido = app.sanitizarBackup({
    itensSintonizados: [
      { id: 's1', nome: 'Anel de Proteção', raridade: 'Raro', nota: '+1 CA' },
      { id: 's2', nome: 'Botas Élficas', raridade: 'Incomum', nota: 'Furtividade' },
      { nome: '' }
    ],
    notasOficina: {
      texto: 'Pista de Adamante na mina',
      lembretes: [
        { texto: 'Comprar Prata', feito: false },
        { texto: 'Falar com o Mestre', feito: false }
      ]
    }
  });
  const merged = app.mesclarBackup(atual, recebido, { itensSintonizados: true, notasOficina: true });
  assert.equal(merged.itensSintonizados.length, 2);
  assert.ok(merged.notasOficina.texto.includes('Ferreiro anão em Baldur'));
  assert.ok(merged.notasOficina.texto.includes('Pista de Adamante na mina'));
  assert.equal(merged.notasOficina.lembretes.length, 2);
});

test('Resumo p/ Mestre: inclui itens sintonizados (3/4) e lembretes pendentes', () => {
  const txt = app.gerarResumoSessaoDiscord({
    state: { nivelForjador: 10, arquetipoForjador: 'arcano' },
    itensSintonizados: [{ nome: 'Anel de Proteção' }, { nome: 'Cajado Arcano' }],
    notasOficina: { texto: 'Nota', lembretes: [{ texto: 'Comprar Prata', feito: false }, { texto: 'Já feito', feito: true }] }
  });
  assert.ok(txt.includes('Sintonizados (2/4):** Anel de Proteção, Cajado Arcano'));
  assert.ok(txt.includes('Lembretes:** Comprar Prata'));
  assert.ok(!txt.includes('Já feito'));
});

test('Cartão PNG v8.8: detectarIconeCartao cobre todos os 10 ícones vetoriais', () => {
  assert.equal(app.detectarIconeCartao({ nome: 'Espada Longa de Prata', oficina: 'forja' }, {}), 'espada');
  assert.equal(app.detectarIconeCartao({ nome: 'Machado Grande de Aço', oficina: 'forja' }, {}), 'machado');
  assert.equal(app.detectarIconeCartao({ nome: 'Arco Longo Élfico', oficina: 'forja' }, {}), 'arco');
  assert.equal(app.detectarIconeCartao({ nome: 'Armadura de Placas', oficina: 'forja' }, { tipoItem: 'armadura' }), 'armadura');
  assert.equal(app.detectarIconeCartao({ nome: 'Escudo Pesado', oficina: 'forja' }, {}), 'escudo');
  assert.equal(app.detectarIconeCartao({ nome: 'Cajado Arcano de StarWood', oficina: 'arcano' }, {}), 'cajado');
  assert.equal(app.detectarIconeCartao({ nome: 'Anel de Proteção', oficina: 'arcano' }, {}), 'anel');
  assert.equal(app.detectarIconeCartao({ nome: 'Bomba de Estilhaços', oficina: 'bombas' }, {}), 'bomba');
  assert.equal(app.detectarIconeCartao({ nome: 'Poção de Cura Menor', oficina: 'herbalismo' }, {}), 'pocao');
  assert.equal(app.detectarIconeCartao({ nome: 'Lira de Mithral', oficina: 'forja' }, {}), 'instrumento');
});

test('Cartão PNG v8.8: gerarJsonVttCartao produz JSON estruturado para VTT', () => {
  const raw = app.gerarJsonVttCartao({
    nome: 'Espada Longa de Prata',
    sub: 'Arma Marcial · Obra-Prima',
    tier: 'C',
    mod: '+1',
    dur: 'd6',
    peso: '2 kg',
    valor: '992 PO',
    mats: 'Prata (C)',
    vant: ['+1 dano de fogo'],
    desv: ['Mais frágil'],
    nota: 'Forjada em campanha.',
    autor: 'Jordan'
  }, { tipo: 'forja', icone: 'espada', cor: 'ouro' });
  const parsed = JSON.parse(raw);
  assert.equal(parsed.schema, 'calculadora-forjador-vtt-v1');
  assert.equal(parsed.name, 'Espada Longa de Prata');
  assert.equal(parsed.icon, 'espada');
  assert.equal(parsed.accentColor, 'ouro');
  assert.equal(parsed.stats.bonus, '+1');
  assert.deepEqual(parsed.advantages, ['+1 dano de fogo']);
  assert.deepEqual(parsed.disadvantages, ['Mais frágil']);
});

test('Exportações v8.8: gerarCsvLista escapa vírgulas/aspas com BOM UTF-8 e gerarFichaOficinaMarkdown consolida seções', () => {
  const csv = app.gerarCsvLista([
    { nome: 'Espada "Solar", +1', oficina: 'forja', qtd: 2, valor: 150, horas: 16, pesoKg: 2, feito: false, mats: ['Prata (C)'] },
    { nome: 'Poção de Cura', oficina: 'herbalismo', qtd: 1, valor: 16, horas: 1, pesoKg: 0.25, feito: true }
  ]);
  assert.equal(csv[0], '\uFEFF');
  assert.ok(csv.includes('"Espada ""Solar"", +1"'));
  assert.ok(csv.includes('300.00'));
  assert.ok(csv.includes('Concluído'));

  const md = app.gerarFichaOficinaMarkdown({
    dataIso: '2026-12-03',
    state: { nivelForjador: 10, arquetipoForjador: 'arcano', oficina: 'forja' },
    carteira: { po: 120, pp: 5, pc: 0, hist: [{ deltaPc: 5000, motivo: 'Saque' }] },
    lista: [{ nome: 'Espada Longa', oficina: 'forja', qtd: 1, valor: 100, horas: 16, feito: false }],
    estoqueMateriais: [{ nome: 'Prata', kg: 3, notas: 'Mina' }],
    itensDurabilidade: [{ nome: 'Espada', atualDado: 'd8', maxDado: 'd8', oleoDias: 5 }],
    itensSintonizados: [{ nome: 'Anel de Proteção', raridade: 'Raro', nota: '+1 CA' }],
    notasOficina: { texto: 'Falar com o ferreiro', lembretes: [{ texto: 'Comprar óleo', feito: false }] }
  });
  assert.ok(md.includes('# Ficha da Oficina — Forjador Nv. 10'));
  assert.ok(md.includes('## Carteira'));
  assert.ok(md.includes('## Lista da Sessão'));
  assert.ok(md.includes('Óleo (5d)'));
  assert.ok(md.includes('## Itens Mágicos Sintonizados (1/4)'));
  assert.ok(md.includes('- [ ] Comprar óleo'));
});

test('Regras da Casa v8.8: sanitização, impacto nos cálculos e Backup v2', () => {
  const padrao = app.sanitizarRegrasCasa({});
  assert.equal(app.regrasCasaAtivas(padrao), false);

  const custom = app.sanitizarRegrasCasa({
    horasDia: 8,
    artesaoDesconto: 30,
    trabalhoBracalCusto: 10,
    economiaMult: 2,
    sintonizacaoLimite: '5'
  });
  assert.equal(app.regrasCasaAtivas(custom), true);
  assert.equal(app.getHorasDiaTrabalho(custom), 8);
  assert.equal(app.getArtesaoDesconto(custom), 30);
  assert.equal(app.getTrabalhoBracalCusto(custom), 10);
  assert.equal(app.getEconomiaMult(custom), 2);
  assert.equal(app.getLimiteSintonizacao(3, true, custom), 5);

  const prevRc = Object.assign({}, app.REGRAS_CASA);
  try {
    const baseSt = estado({ pde: 15, materials: [ACO], artesao: true, artesaoModo: 'simples' });
    const semRc = app.forjaCalc(baseSt);
    app.REGRAS_CASA = custom;
    const comRc = app.forjaCalc(baseSt);
    // Com Artesão 30% (fator 0.7), Aço (×30) e economia 2x: (15*0.7*30/2)*2 = 315 PO
    approx(comRc.final, 315);
    assert.notEqual(comRc.final, semRc.final);

    const tb = app.calcularTrabalhoBracal(2, 40, { po: 15, pp: 0, pc: 0 });
    assert.equal(tb.ok, true);
    assert.equal(tb.investimentoPo, 10);
    assert.equal(tb.liquidoPo, 30);
  } finally {
    app.REGRAS_CASA = prevRc;
  }

  const limpo = app.sanitizarBackup({
    regrasCasa: { horasDia: 6, artesaoDesconto: 99, economiaMult: 1.5, sintonizacaoLimite: '4' },
    preferenciasCartao: { estilo: 'forja', autor: 'Jordan', efeitos: true, icone: 'machado', cor: 'rubi' }
  });
  assert.equal(limpo.regrasCasa.horasDia, 6);
  assert.equal(limpo.regrasCasa.artesaoDesconto, 50);
  assert.equal(limpo.regrasCasa.economiaMult, 1.5);
  assert.equal(limpo.preferenciasCartao.icone, 'machado');
  assert.equal(limpo.preferenciasCartao.cor, 'rubi');
});

test('Perfis v8.9: catálogo CHAVES_PERFIL + CHAVES_GLOBAIS cobre todas as chaves forjador-* de src/', () => {
  const catalogadas = new Set([
    ...app.CHAVES_PERFIL.map((c) => c.key),
    ...app.CHAVES_GLOBAIS.map((c) => c.key),
  ]);
  const uiDir = path.join(SRC, 'ui');
  const achadas = new Set();
  for (const fname of fs.readdirSync(uiDir)) {
    if (!fname.endsWith('.js')) continue;
    const code = fs.readFileSync(path.join(uiDir, fname), 'utf8');
    let m;
    const re = /'(forjador-[a-z0-9-]+)'/g;
    while ((m = re.exec(code)) !== null) achadas.add(m[1]);
  }
  const faltando = [...achadas].filter((k) => !catalogadas.has(k));
  assert.deepEqual(faltando, [], 'Chaves fora do catálogo de perfis: ' + faltando.join(', '));
});

test('Perfis v8.9: estimarUsoStorage, simularMigracaoV9 e diagnosticarDadosOficina', () => {
  const fakeStorage = {
    'forjador-calc-v5': JSON.stringify({ nomePersonagem: 'Jordan', nivelForjador: 7 }),
    'forjador-carteira-v1': JSON.stringify({ po: 250, pp: 0, pc: 0, hist: [] }),
    'tema': 'dark',
  };
  const uso = app.estimarUsoStorage(fakeStorage);
  assert.ok(uso.totalBytes > 0);
  assert.equal(uso.itens.length, 3);

  const snap = {
    state: { nomePersonagem: 'Jordan', nivelForjador: 7, arquetipoForjador: 'batalha' },
    carteira: { po: 250, pp: 0, pc: 0, hist: [] },
    lista: [{ id: '1', nome: 'Espada Longa', qtd: 1, valor: 100 }, { nome: '' }],
    estoqueMateriais: [],
  };
  const sim = app.simularMigracaoV9(snap, fakeStorage);
  assert.equal(sim.pronto, true);
  assert.equal(sim.perfilNome, 'Jordan');
  assert.equal(sim.nivel, 7);

  const diag = app.diagnosticarDadosOficina(snap);
  assert.equal(diag.ok, false);
  assert.equal(diag.totalProblemas, 1);
  assert.equal(diag.limpo.lista.length, 1);
});

test('Backup v3 (v8.9): checksum íntegro, aviso em adulteração e extração de perfis[] futuros (v9.0)', () => {
  const dados = {
    state: { nomePersonagem: 'Jordan', nivelForjador: 7 },
    carteira: { po: 120, pp: 0, pc: 0, hist: [] },
    lista: [{ id: 'a1', nome: 'Adaga', qtd: 1, valor: 10 }],
  };
  const limpo = app.sanitizarBackup(dados);
  const checksum = app.gerarChecksumBackup(limpo);

  const valOk = app.validarBackup(Object.assign({
    app: 'forjador', versaoBackup: 3, versaoApp: 'v8.9', checksum,
    perfilMeta: { id: 'p1', nome: 'Jordan', nivel: 7 },
  }, dados));
  assert.equal(valOk.ok, true);
  assert.equal(valOk.checksumStatus, 'ok');
  assert.equal(valOk.perfilMeta.nome, 'Jordan');

  const valBad = app.validarBackup(Object.assign({
    app: 'forjador', versaoBackup: 3, checksum: 'deadbeef',
  }, dados));
  assert.equal(valBad.ok, true);
  assert.equal(valBad.checksumStatus, 'mismatch');
  assert.ok(valBad.avisoVersao.includes('checksum'));

  const valV9 = app.validarBackup({
    app: 'forjador',
    versaoBackup: 4,
    perfilAtivoId: 'p2',
    perfis: [
      { id: 'p1', nome: 'Jordan', nivel: 7, dados: { state: { nomePersonagem: 'Jordan', nivelForjador: 7 } } },
      { id: 'p2', nome: 'Tharion', nivel: 12, dados: { state: { nomePersonagem: 'Tharion', nivelForjador: 12 }, carteira: { po: 500, pp: 0, pc: 0, hist: [] } } },
    ],
  });
  assert.equal(valV9.ok, true);
  assert.equal(valV9.perfilMeta.nome, 'Tharion');
  assert.equal(valV9.limpo.carteira.po, 500);
});

test('Nome do personagem (v8.9): aparece no Resumo p/ Mestre e na Ficha da Oficina (.md)', () => {
  const st = { nomePersonagem: 'Jordan', nivelForjador: 7, arquetipoForjador: 'batalha' };
  const resumo = app.gerarResumoSessaoDiscord({ state: st });
  const md = app.gerarFichaOficinaMarkdown({ state: st, dataIso: '2026-12-03' });
  assert.ok(resumo.includes('Jordan · Forjador Nv. 7'));
  assert.ok(md.includes('# Ficha da Oficina — Jordan · Forjador Nv. 7'));
});

test('Perfis v9.0: Ponto de Recuperação fica na gaveta de cada personagem', () => {
  assert.ok(app.CHAVES_PERFIL.some((c) => c.key === 'forjador-autosnapshot-v1'));
  assert.ok(!app.CHAVES_GLOBAIS.some((c) => c.key === 'forjador-autosnapshot-v1'));

  const st = {
    'forjador-calc-v5': JSON.stringify({ nomePersonagem: 'Jordan', nivelForjador: 7 }),
    'forjador-autosnapshot-v1': JSON.stringify({ motivo: 'foto do Jordan', snapshot: {} }),
  };
  const ini = app.criarIndiceInicial(st).indice;
  const tharion = app.criarNovoPerfilNoStorage(st, { nome: 'Tharion' }).perfil;

  app.executarTrocaPerfil(st, tharion.id);
  assert.equal(st['forjador-autosnapshot-v1'], undefined, 'Tharion não pode herdar a foto do Jordan');

  app.executarTrocaPerfil(st, ini.perfilAtivoId);
  assert.ok(String(st['forjador-autosnapshot-v1']).includes('foto do Jordan'));

  const copia = app.criarNovoPerfilNoStorage(st, { nome: 'Teste de Build', duplicarDeId: ini.perfilAtivoId }).perfil;
  const gaveta = JSON.parse(st['forjador-perfil-' + copia.id + '-v1']);
  assert.ok(gaveta['forjador-calc-v5'], 'a cópia leva o estado');
  assert.equal(gaveta['forjador-autosnapshot-v1'], undefined, 'a cópia não leva o Ponto de Recuperação');
});

test('Perfis v9.0: evento de outra aba que indica troca de personagem', () => {
  const idx = (id) => JSON.stringify({ perfilAtivoId: id, perfis: [{ id }] });
  const f = app.eventoIndicaTrocaDePerfil;
  // O lock chega antes das chaves ativas: é ele que congela a aba
  assert.equal(f('forjador-troca-lock-v1', null, '{"destinoPerfilId":"p2"}'), true);
  assert.equal(f('forjador-troca-lock-v1', '{"destinoPerfilId":"p2"}', null), false);
  assert.equal(f('forjador-indice-v1', idx('p1'), idx('p2')), true);
  assert.equal(f('forjador-indice-v1', idx('p1'), idx('p1')), false, 'renomear não é troca');
  assert.equal(f('forjador-indice-v1', null, idx('p1')), false, 'índice criado agora não é troca');
  assert.equal(f('forjador-indice-v1', '{quebrado', idx('p2')), false);
  assert.equal(f('forjador-carteira-v1', '{}', '{"po":1}'), false);
});

// Perfis e Mesas (v9.0 — Etapa 1)

function storageJordan() {
  return {
    'forjador-calc-v5': JSON.stringify({ nomePersonagem: 'Jordan', nivelForjador: 7, arquetipoForjador: 'batalha' }),
    'forjador-carteira-v1': JSON.stringify({ po: 120, pp: 5, pc: 0, hist: [] }),
    'forjador-lista-v1': JSON.stringify([{ id: 'a', nome: 'Espada', feito: false }, { id: 'b', nome: 'Adaga', feito: true }]),
    'forjador-regras-casa-v1': JSON.stringify({ horasDia: 10 }),
    'tema': 'dark',
  };
}

test('Perfis v9.0: índice inicial migra o personagem que já existia', () => {
  const st = storageJordan();
  const r = app.criarIndiceInicial(st);
  assert.equal(r.migrado, true);
  assert.equal(r.indice.perfis.length, 1);
  assert.equal(r.indice.perfis[0].nome, 'Jordan');
  assert.equal(r.indice.perfis[0].nivel, 7);
  assert.equal(app.criarIndiceInicial(st).migrado, false, 'a segunda chamada não recria');
});

test('Perfis v9.0: trocar não mistura Carteira, Lista nem Regras da Casa', () => {
  const st = storageJordan();
  const jordanId = app.criarIndiceInicial(st).indice.perfilAtivoId;
  const mesa2 = app.criarNovaMesaNoStorage(st, { nome: 'Mesa do Caio' }).mesa;
  const tharion = app.criarNovoPerfilNoStorage(st, { nome: 'Tharion', mesaId: mesa2.id }).perfil;

  const res = app.executarTrocaPerfil(st, tharion.id);
  assert.equal(res.ok, true);
  assert.equal(res.trocouMesa, true);
  assert.equal(st['forjador-carteira-v1'], undefined, 'Tharion começa sem a Carteira do Jordan');
  assert.equal(st['forjador-lista-v1'], undefined);
  assert.equal(st['forjador-regras-casa-v1'], undefined, 'a mesa nova não herda as Regras da Casa');
  assert.equal(JSON.parse(st['forjador-calc-v5']).nomePersonagem, 'Tharion');
  assert.equal(st.tema, 'dark', 'chaves do navegador não mudam');

  st['forjador-carteira-v1'] = JSON.stringify({ po: 3, pp: 0, pc: 0, hist: [] });
  app.executarTrocaPerfil(st, jordanId);
  assert.equal(JSON.parse(st['forjador-carteira-v1']).po, 120);
  assert.equal(JSON.parse(st['forjador-regras-casa-v1']).horasDia, 10);
  app.executarTrocaPerfil(st, tharion.id);
  assert.equal(JSON.parse(st['forjador-carteira-v1']).po, 3);
  assert.equal(st['forjador-troca-lock-v1'], undefined, 'o lock some no fim da troca');
});

test('Perfis v9.0: troca interrompida no meio é concluída no próximo boot', () => {
  const st = storageJordan();
  app.criarIndiceInicial(st);
  const tharion = app.criarNovoPerfilNoStorage(st, { nome: 'Tharion' }).perfil;
  // Simula a queda logo depois de gravar o lock e a gaveta do Jordan
  const idx = app.lerIndicePerfis(st);
  st['forjador-troca-lock-v1'] = JSON.stringify({
    origemPerfilId: idx.perfilAtivoId, destinoPerfilId: tharion.id,
    origemMesaId: idx.mesaAtivaId, destinoMesaId: idx.mesaAtivaId,
  });
  st['forjador-perfil-' + idx.perfilAtivoId + '-v1'] = JSON.stringify({ 'forjador-calc-v5': st['forjador-calc-v5'] });

  assert.equal(app.recuperarTrocaInterrompida(st).recuperado, true);
  assert.equal(app.lerIndicePerfis(st).perfilAtivoId, tharion.id);
  assert.equal(JSON.parse(st['forjador-calc-v5']).nomePersonagem, 'Tharion');
  assert.equal(st['forjador-troca-lock-v1'], undefined);
});

test('Perfis v9.0: limites de 12 personagens e 6 mesas', () => {
  const st = storageJordan();
  app.criarIndiceInicial(st);
  for (let i = 0; i < 11; i++) assert.equal(app.criarNovoPerfilNoStorage(st, { nome: 'P' + i }).ok, true);
  const extra = app.criarNovoPerfilNoStorage(st, { nome: 'Demais' });
  assert.equal(extra.ok, false);
  assert.ok(extra.erro.includes('12'));
  for (let i = 0; i < 5; i++) assert.equal(app.criarNovaMesaNoStorage(st, { nome: 'M' + i }).ok, true);
  assert.equal(app.criarNovaMesaNoStorage(st, { nome: 'Demais' }).ok, false);
});

test('Perfis v9.0: renomear, trocar cor e sincronizar nível com o estado', () => {
  const st = storageJordan();
  const ini = app.criarIndiceInicial(st).indice;
  const tharion = app.criarNovoPerfilNoStorage(st, { nome: 'Tharion' }).perfil;

  app.atualizarPerfilNoStorage(st, tharion.id, { nome: 'Tharion Pedraforte', cor: 'safira' });
  const gav = JSON.parse(st['forjador-perfil-' + tharion.id + '-v1']);
  assert.equal(JSON.parse(gav['forjador-calc-v5']).nomePersonagem, 'Tharion Pedraforte', 'nome vai para a gaveta');
  assert.equal(app.lerIndicePerfis(st).perfis[1].cor, 'safira');
  assert.equal(app.atualizarPerfilNoStorage(st, tharion.id, { nome: '   ' }).ok, false);
  assert.equal(app.atualizarPerfilNoStorage(st, tharion.id, { cor: 'neon' }).perfil.cor, 'safira', 'cor inválida é ignorada');

  app.atualizarPerfilNoStorage(st, ini.perfilAtivoId, { nome: 'Jordan Martelo' });
  assert.equal(JSON.parse(st['forjador-calc-v5']).nomePersonagem, 'Jordan Martelo', 'ativo: grava na chave solta');

  st['forjador-calc-v5'] = JSON.stringify({ nomePersonagem: 'Jordan Martelo', nivelForjador: 9, arquetipoForjador: 'arcano' });
  const idx = app.sincronizarMetaPerfilAtivo(st);
  assert.equal(idx.perfis[0].nivel, 9);
  assert.equal(idx.perfis[0].arquetipo, 'arcano');
});

test('Perfis v9.0: mover de mesa e renomear/excluir mesa', () => {
  const st = storageJordan();
  const ini = app.criarIndiceInicial(st).indice;
  const mesa2 = app.criarNovaMesaNoStorage(st, { nome: 'Mesa 2', copiarAtual: true }).mesa;
  assert.equal(JSON.parse(JSON.parse(st['forjador-mesa-' + mesa2.id + '-v1'])['forjador-regras-casa-v1']).horasDia, 10, 'copiou as Regras da Casa');

  const tharion = app.criarNovoPerfilNoStorage(st, { nome: 'Tharion' }).perfil;
  const inativo = app.moverPerfilDeMesa(st, tharion.id, mesa2.id);
  assert.equal(inativo.ok, true);
  assert.equal(inativo.precisaRecarregar, false);

  // Mover o ativo troca as Regras da Casa em uso e guarda as da mesa antiga
  st['forjador-regras-casa-v1'] = JSON.stringify({ horasDia: 6 });
  const mesa3 = app.criarNovaMesaNoStorage(st, { nome: 'Mesa 3' }).mesa;
  const ativo = app.moverPerfilDeMesa(st, ini.perfilAtivoId, mesa3.id);
  assert.equal(ativo.precisaRecarregar, true);
  assert.equal(st['forjador-regras-casa-v1'], undefined);
  assert.equal(JSON.parse(JSON.parse(st['forjador-mesa-mesa_principal-v1'])['forjador-regras-casa-v1']).horasDia, 6);
  assert.equal(app.lerIndicePerfis(st).mesaAtivaId, mesa3.id);

  assert.equal(app.renomearMesaNoStorage(st, mesa2.id, 'Mesa do Caio').mesa.nome, 'Mesa do Caio');
  assert.equal(app.excluirMesaNoStorage(st, mesa2.id).ok, false, 'mesa com personagem não sai');
  const vazia = app.excluirMesaNoStorage(st, 'mesa_principal');
  assert.equal(vazia.ok, true);
  assert.equal(st['forjador-mesa-mesa_principal-v1'], undefined);
});

test('Perfis v9.0: excluir vai para a lixeira e dá para restaurar', () => {
  const st = storageJordan();
  app.criarIndiceInicial(st);
  const tharion = app.criarNovoPerfilNoStorage(st, { nome: 'Tharion' }).perfil;
  st['forjador-perfil-' + tharion.id + '-v1'] = JSON.stringify({ 'forjador-carteira-v1': JSON.stringify({ po: 77, pp: 0, pc: 0, hist: [] }) });

  assert.equal(app.excluirPerfilNoStorage(st, tharion.id).ok, true);
  assert.equal(app.lerIndicePerfis(st).perfis.length, 1);
  assert.equal(app.lerLixeiraPerfil(st).perfil.nome, 'Tharion');

  const rest = app.restaurarPerfilExcluido(st);
  assert.equal(rest.ok, true);
  const gav = JSON.parse(st['forjador-perfil-' + rest.perfil.id + '-v1']);
  assert.equal(JSON.parse(gav['forjador-carteira-v1']).po, 77, 'a Carteira volta junto');
  assert.equal(app.lerLixeiraPerfil(st), null);
  assert.equal(app.restaurarPerfilExcluido(st).ok, false);

  const unico = storageJordan();
  const idx = app.criarIndiceInicial(unico).indice;
  assert.equal(app.excluirPerfilNoStorage(unico, idx.perfilAtivoId).ok, false, 'não exclui o único personagem');
});

// Backup v4, Pacote da Mesa e link de personagem (v9.0 — Etapa 2)

function storageDuasMesas() {
  const st = storageJordan();
  const jordanId = app.criarIndiceInicial(st).indice.perfilAtivoId;
  const mesa2 = app.criarNovaMesaNoStorage(st, { nome: 'Mesa do Caio' }).mesa;
  st['forjador-mesa-' + mesa2.id + '-v1'] = JSON.stringify({
    'forjador-homebrew-mats-v1': JSON.stringify([{ id: 'hb1', nome: 'Aço Lunar', mult: 30 }]),
  });
  const tharion = app.criarNovoPerfilNoStorage(st, {
    nome: 'Tharion', mesaId: mesa2.id, cor: 'safira',
    dadosIniciais: {
      'forjador-calc-v5': JSON.stringify({ nivelForjador: 12, arquetipoForjador: 'arcano' }),
      'forjador-carteira-v1': JSON.stringify({ po: 500, pp: 0, pc: 0, hist: [] }),
      'forjador-polvora-estoque-v1': '7',
      'forjador-autosnapshot-v1': '{"motivo":"não deve ir junto"}',
    },
  }).perfil;
  const snapJordan = {
    state: { nomePersonagem: 'Jordan', nivelForjador: 7, arquetipoForjador: 'batalha' },
    carteira: { po: 120, pp: 5, pc: 0, hist: [] },
    lista: [{ id: 'a', nome: 'Espada', valor: 10 }],
    regrasCasa: app.sanitizarRegrasCasa({ horasDia: 8 }),
    homebrewMateriais: [],
    preferenciasCartao: { estilo: 'forja', autor: 'Gabriel' },
  };
  return { st, jordanId, mesa2, tharion, snapJordan };
}

test('Perfis v9.0: personagem criado com dados importados herda nível e arquétipo', () => {
  const { st, tharion } = storageDuasMesas();
  assert.equal(tharion.nivel, 12);
  assert.equal(tharion.arquetipo, 'arcano');
  const gav = JSON.parse(st['forjador-perfil-' + tharion.id + '-v1']);
  assert.equal(JSON.parse(gav['forjador-calc-v5']).nomePersonagem, 'Tharion');
  assert.equal(gav['forjador-autosnapshot-v1'], undefined);
});

test('Backup v4: gaveta e seções vão e voltam sem perder dados', () => {
  const gaveta = {
    'forjador-calc-v5': JSON.stringify({ nivelForjador: 3 }),
    'forjador-carteira-v1': JSON.stringify({ po: 9, pp: 0, pc: 0, hist: [] }),
    'forjador-polvora-estoque-v1': '4',
    'forjador-oficina': 'bombas',
    'forjador-autosnapshot-v1': '{}',
  };
  const dados = app.gavetaParaDados(gaveta, app.CHAVES_PERFIL);
  assert.equal(dados.state.nivelForjador, 3);
  assert.equal(dados.estoquePolvora, 4);
  assert.equal(dados.pontoRecuperacao, undefined, 'Ponto de Recuperação não entra no backup');
  assert.equal(dados.oficina, undefined);
  const volta = app.dadosParaGaveta(dados, app.CHAVES_PERFIL);
  assert.equal(volta['forjador-polvora-estoque-v1'], '4');
  assert.deepEqual(JSON.parse(volta['forjador-carteira-v1']), { po: 9, pp: 0, pc: 0, hist: [] });
});

test('Backup v4: escopos perfil, mesa e tudo + raiz compatível com o v3', () => {
  const { st, jordanId, tharion, snapJordan } = storageDuasMesas();

  const tudo = app.montarBackupV4(st, snapJordan, 'tudo', { versaoApp: 'v9.0' });
  assert.equal(tudo.versaoBackup, 4);
  assert.equal(tudo.perfis.length, 2);
  assert.equal(tudo.mesas.length, 2);
  assert.equal(tudo.state.nomePersonagem, 'Jordan', 'a raiz é o ativo, como no v3');
  const pTharion = tudo.perfis.find((p) => p.id === tharion.id);
  assert.equal(pTharion.dados.carteira.po, 500);
  assert.equal(pTharion.dados.estoquePolvora, 7);
  assert.equal(pTharion.dados.regrasCasa, undefined, 'seções de mesa ficam em mesas[]');
  assert.equal(tudo.perfis.find((p) => p.id === jordanId).dados.preferenciasCartao, undefined);
  const mesaCaio = tudo.mesas.find((m) => m.nome === 'Mesa do Caio');
  assert.equal(mesaCaio.dados.homebrewMateriais[0].nome, 'Aço Lunar');
  assert.equal(tudo.mesas.find((m) => m.id === 'mesa_principal').dados.regrasCasa.horasDia, 8, 'mesa ativa sai da memória');

  assert.equal(app.montarBackupV4(st, snapJordan, 'perfil').perfis.length, 1);
  const soMesa = app.montarBackupV4(st, snapJordan, 'mesa');
  assert.deepEqual([...soMesa.perfis.map((p) => p.nome)], ['Jordan']);
  assert.equal(soMesa.mesas.length, 1);

  const val = app.validarBackup(JSON.parse(JSON.stringify(tudo)));
  assert.equal(val.ok, true);
  assert.equal(val.statusVersao, 'ok');
  assert.equal(val.checksumStatus, 'ok');
  assert.equal(val.perfis.length, 2);
  assert.ok(val.perfis.every((p) => p.checksumStatus === 'ok'));
  assert.equal(val.mesas.length, 2);

  const mexido = JSON.parse(JSON.stringify(tudo));
  mexido.perfis[1].dados.carteira.po = 99999;
  const valMexido = app.validarBackup(mexido);
  assert.equal(valMexido.perfis[1].checksumStatus, 'mismatch');
  assert.ok(valMexido.avisoVersao.includes('checksum diferente'));
});

test('Backup v4: importar personagens cria cópia por padrão ou substitui quando pedido', () => {
  const origem = storageDuasMesas();
  const arquivo = app.validarBackup(JSON.parse(JSON.stringify(app.montarBackupV4(origem.st, origem.snapJordan, 'tudo'))));

  // Outro navegador, só com o Jordan dele
  const st = storageJordan();
  app.criarIndiceInicial(st);
  const res = app.importarPerfisDoBackup(st, arquivo, arquivo.perfis.map((p) => p.id));
  assert.deepEqual([...res.criados].sort(), ['Jordan (cópia)', 'Tharion'].sort(), 'mesmo id vira cópia');
  assert.deepEqual([...res.mesasCriadas], ['Mesa do Caio']);
  assert.equal(res.precisaRecarregar, false);
  const idx = app.lerIndicePerfis(st);
  assert.equal(idx.perfis.length, 3);
  const thLocal = idx.perfis.find((p) => p.nome === 'Tharion');
  assert.equal(idx.mesas.find((m) => m.id === thLocal.mesaId).nome, 'Mesa do Caio');
  const gav = JSON.parse(st['forjador-perfil-' + thLocal.id + '-v1']);
  assert.equal(JSON.parse(gav['forjador-carteira-v1']).po, 500);
  const gavMesa = JSON.parse(st['forjador-mesa-' + thLocal.mesaId + '-v1']);
  assert.equal(JSON.parse(gavMesa['forjador-homebrew-mats-v1'])[0].nome, 'Aço Lunar');

  // Substituir o ativo troca as chaves soltas e pede recarga
  const st2 = storageJordan();
  app.criarIndiceInicial(st2);
  const jordanBk = arquivo.perfis.find((p) => p.nome === 'Jordan');
  jordanBk.limpo.carteira.po = 42;
  const sub = app.importarPerfisDoBackup(st2, arquivo, [jordanBk.id], { substituir: true });
  assert.deepEqual([...sub.substituidos], ['Jordan']);
  assert.equal(sub.precisaRecarregar, true);
  assert.equal(JSON.parse(st2['forjador-carteira-v1']).po, 42);
  assert.equal(app.lerIndicePerfis(st2).perfis.length, 1);
});

test('Backup v4: limite de 12 personagens na importação', () => {
  const origem = storageDuasMesas();
  const arquivo = app.validarBackup(JSON.parse(JSON.stringify(app.montarBackupV4(origem.st, origem.snapJordan, 'tudo'))));
  const st = storageJordan();
  app.criarIndiceInicial(st);
  for (let i = 0; i < 11; i++) app.criarNovoPerfilNoStorage(st, { nome: 'P' + i });
  const res = app.importarPerfisDoBackup(st, arquivo, arquivo.perfis.map((p) => p.id));
  assert.equal(res.criados.length, 0);
  assert.equal(res.ignorados.length, 2);
});

test('Backup v4: Durabilidade já aceita os campos do Arsenal (só quando preenchidos)', () => {
  const [com, sem] = app.sanitizarDurabilidade([
    { nome: 'Espada', maxDado: 'd8', estado: 'equipado', pesoKg: '1.5', origem: ' Forja ', sintonizado: true },
    { nome: 'Escudo', maxDado: 'd6', estado: 'voando', pesoKg: -2 },
  ]);
  assert.equal(com.estado, 'equipado');
  assert.equal(com.pesoKg, 1.5);
  assert.equal(com.origem, 'Forja');
  assert.equal(com.sintonizado, true);
  assert.deepEqual(Object.keys(sem).sort(), ['atualDado', 'id', 'maxDado', 'nome', 'oleoDias', 'snap'].sort());
});

test('Pacote da Mesa e link de personagem: só o que cada um deve levar', () => {
  const { snapJordan } = storageDuasMesas();
  const pacote = app.montarPacoteMesa(snapJordan, 'Mesa Principal', { versaoApp: 'v9.0' });
  assert.equal(pacote.tipo, 'pacote-mesa');
  assert.equal(pacote.carteira, undefined);
  assert.equal(pacote.state, undefined);
  const valPacote = app.validarBackup(JSON.parse(JSON.stringify(pacote)));
  assert.equal(valPacote.tipo, 'pacote-mesa');
  assert.equal(valPacote.mesaNome, 'Mesa Principal');
  assert.equal(valPacote.checksumStatus, 'ok');
  assert.deepEqual([...valPacote.secoes.map((s) => s.key)].sort(), ['homebrewMateriais', 'regrasCasa']);

  const link = app.montarPacotePerfilLink({ nome: 'Jordan', cor: 'rubi' }, snapJordan);
  assert.equal(link.dados.regrasCasa, undefined);
  assert.equal(link.dados.preferenciasCartao, undefined);
  const valLink = app.validarPacotePerfilLink(JSON.parse(JSON.stringify(link)));
  assert.equal(valLink.ok, true);
  assert.equal(valLink.nivel, 7);
  assert.equal(valLink.saldoPo, 120.5);
  assert.equal(app.validarPacotePerfilLink({ app: 'cozinheiro', tipo: 'perfil', dados: {} }).ok, false);
});

// Modo Sessão e Diário de Campanha (v9.0)

function dadosSessao(m = {}) {
  return Object.assign({
    carteira: { po: 100, pp: 0, pc: 0 },
    lista: [{ id: 'a', nome: 'Espada Longa', feito: false, qtd: 1 }, { id: 'b', nome: 'Flecha', feito: false, qtd: 20 }],
    estoqueMateriais: [{ nome: 'Aço', kg: 5 }],
    estoqueRamos: { ramo_x: 3 },
    estoquePolvora: 4,
    itensDurabilidade: [{ id: 'd1', nome: 'Escudo', atualDado: 'd8', maxDado: 'd8' }]
  }, m);
}

test('Modo Sessão: compara a foto do início com o personagem no fim', () => {
  const sessao = app.iniciarSessao(dadosSessao(), [{ numero: 4 }], '2026-12-01T20:00:00Z');
  assert.equal(sessao.numero, 5);
  let s = app.registrarEventoSessao(sessao, 'bracal', '2d6 = +7 po líquidos');
  s = app.registrarEventoSessao(s, 'descanso', 'venceu o aprimoramento de Espada');
  assert.equal(sessao.eventos.length, 0, 'registrar não mexe na sessão original');

  const fim = dadosSessao({
    carteira: { po: 80, pp: 5, pc: 0 },
    lista: [{ id: 'a', nome: 'Espada Longa', feito: true, qtd: 1 }, { id: 'b', nome: 'Flecha', feito: true, qtd: 20 }],
    estoqueMateriais: [{ nome: 'Aço', kg: 2.5 }, { nome: 'Mithral', kg: 1 }],
    estoqueRamos: { ramo_x: 1 },
    estoquePolvora: 6,
    itensDurabilidade: [{ id: 'd1', nome: 'Escudo', atualDado: 'd6', maxDado: 'd8' }, { id: 'd2', nome: 'Espada Longa', atualDado: 'd8', maxDado: 'd8' }]
  });
  const r = app.compararSessao(s, fim);
  assert.equal(r.ouroDeltaPc, -1950);
  assert.deepEqual([...r.concluidos], ['Espada Longa', 'Flecha ×20']);
  assert.deepEqual([...r.arsenalNovos], ['Espada Longa']);
  assert.deepEqual([...r.materiais.map((m) => m.nome + ':' + m.deltaKg)], ['Aço:-2.5', 'Mithral:1']);
  assert.equal(r.ramos[0].delta, -2);
  assert.equal(r.polvoraDelta, 2);
  assert.equal(r.durabilidade[0].para, 'd6');
  assert.equal(r.bracal.length, 1);
  assert.equal(r.descansos.length, 1);

  const rotulos = app.linhasResumoSessao(r).map((l) => l.rotulo);
  assert.ok(rotulos.includes('Ouro') && rotulos.includes('Pólvora') && rotulos.includes('1 descanso longo'));
  assert.equal(app.linhasResumoSessao(app.compararSessao(app.iniciarSessao(dadosSessao(), []), dadosSessao())).length, 0, 'sessão parada não gera linhas');
});

test('Diário de Campanha: entrada, Discord, Markdown, busca e filtro', () => {
  const sessao = app.iniciarSessao(dadosSessao(), [], '2026-12-01T20:00:00Z');
  const r = app.compararSessao(sessao, dadosSessao({ carteira: { po: 110, pp: 0, pc: 0 } }));
  const e1 = app.criarEntradaDiario(sessao, r, 'A ponte', 'Pagamos o barqueiro', '2026-12-02T01:00:00Z');
  const e2 = app.criarEntradaDiario(Object.assign({}, sessao, { numero: 2 }), app.compararSessao(sessao, dadosSessao()), '', '', '2026-12-09T01:00:00Z');

  assert.equal(app.tituloEntradaDiario(e1), 'Sessão 1 — A ponte');
  assert.equal(app.tituloEntradaDiario(e2), 'Sessão 2');
  const discord = app.textoDiscordSessao(e1, 'Tharion');
  assert.match(discord, /^\*\*Sessão 1 — A ponte\*\* · Tharion/);
  assert.match(discord, /\*\*Ouro:\*\* \+/);
  assert.match(discord, /Pagamos o barqueiro/);
  assert.match(app.markdownSessao(e2), /Nada mudou na oficina/);

  const diario = [e1, e2];
  const md = app.markdownDiario(diario, 'Tharion');
  assert.ok(md.indexOf('Sessão 2') < md.indexOf('Sessão 1'), 'mais recente primeiro');
  assert.equal(app.filtrarDiario(diario, '', 'todas').length, 2);
  assert.equal(app.filtrarDiario(diario, '', 'notas')[0].id, e1.id);
  assert.equal(app.filtrarDiario(diario, '', 'ouro').length, 1);
  assert.equal(app.filtrarDiario(diario, 'barqueiro', 'todas').length, 1);
  assert.equal(app.proximoNumeroSessao(diario), 3);

  assert.equal(app.sanitizarSessaoAtiva({ numero: 2 }), null, 'sem foto não vale');
  assert.equal(app.sanitizarDiario('x').length, 0);
  assert.equal(app.sanitizarDiario(new Array(250).fill(0).map((_, i) => ({ id: 'x' + i, numero: i + 1 }))).length, app.DIARIO_MAX);
});

test('Diário de Campanha: backup mescla por id e a Ficha .md traz as 3 últimas', () => {
  const mk = (n) => ({ id: 's' + n, numero: n, titulo: '', notas: 'nota ' + n, iniciadaEm: '', encerradaEm: '2026-12-0' + n + 'T10:00:00Z', resumo: {} });
  const limpo = app.sanitizarBackup({ v: 4, diario: [mk(2), mk(3)] });
  assert.equal(limpo.diario.length, 2);
  const merged = app.mesclarBackup({ diario: [mk(1), mk(2)] }, limpo, { diario: true });
  assert.deepEqual([...merged.diario.map((e) => e.id).sort()], ['s1', 's2', 's3']);

  const ficha = app.gerarFichaOficinaMarkdown({ state: estado(), dataIso: '2026-12-05', diario: [mk(1), mk(2), mk(3), mk(4)] });
  assert.match(ficha, /## Diário de Campanha \(últimas sessões\)/);
  assert.match(ficha, /### Sessão 4/);
  assert.match(ficha, /### Sessão 2/);
  assert.doesNotMatch(ficha, /### Sessão 1/);
});

test('Diário e sessão em andamento ficam na gaveta do personagem', () => {
  const chaves = app.CHAVES_PERFIL.map((c) => c.key);
  assert.ok(chaves.includes('forjador-sessao-ativa-v1'));
  assert.ok(chaves.includes('forjador-diario-v1'));
  assert.ok(app.CHAVES_SO_DO_PROPRIO_PERFIL.includes('forjador-sessao-ativa-v1'), 'duplicar não copia sessão em andamento');
});

// Arsenal, Planejador de Downtime e Orçamento (v9.0)

test('Arsenal: itens antigos contam como "Na mochila" e a carga segue Força × 7,5 kg', () => {
  const itens = [
    { id: 'a', nome: 'Espada', pesoKg: 1.5, estado: 'equipado' },
    { id: 'b', nome: 'Escudo antigo', pesoKg: 3 },
    { id: 'c', nome: 'Armadura de placas', pesoKg: 30, estado: 'guardado' },
    { id: 'd', nome: 'Anel' }
  ];
  assert.equal(app.estadoArsenal(itens[1]), 'mochila');
  const semForca = app.cargaArsenal(itens, 0);
  assert.equal(semForca.carregadoKg, 4.5);
  assert.equal(semForca.guardadoKg, 30);
  assert.equal(semForca.limiteKg, null);
  assert.equal(semForca.semPeso, 1);
  const fraco = app.cargaArsenal(itens.concat([{ id: 'e', nome: 'Bigorna', pesoKg: 70 }]), 10);
  assert.equal(fraco.limiteKg, 75);
  assert.equal(fraco.excedeu, false);
  assert.equal(app.cargaArsenal(itens.concat([{ id: 'e', nome: 'Bigorna', pesoKg: 71 }]), 10).excedeu, true);
  assert.deepEqual({ ...app.contarArsenalPorEstado(itens) }, { equipado: 1, mochila: 2, guardado: 1 });

  const novo = app.novoItemArsenal({ nome: 'Machado', maxDado: 'd10', pesoKg: 2.345, origem: '  loot  ' });
  assert.equal(novo.estado, 'mochila');
  assert.equal(novo.pesoKg, 2.35);
  assert.equal(novo.origem, 'loot');
  const limpo = app.sanitizarDurabilidade([novo, { nome: 'Velho', maxDado: 'd8' }]);
  assert.equal(limpo[0].estado, 'mochila');
  assert.equal(limpo[1].estado, undefined, 'item antigo continua igual (checksum dos backups antigos)');
});

test('Arsenal: preço de venda sugerido sai do modo Vendido da Forja', () => {
  const st = estado({ pde: '50', materials: [ACO], lucro: 30 });
  const preco = app.precoVendaDeEstado(st);
  assert.ok(preco > 0, 'tem preço');
  approx(preco, app.forjaCalc(Object.assign({}, st, { modo: 'vendido' })).final, 0.01);
  assert.equal(app.precoVendaDeEstado(null), null);
  assert.equal(app.precoVendaDeEstado({ oficina: 'herbalismo' }), null);
});

test('Concluir na Lista manda o item forjado para a mochila do Arsenal com peso', () => {
  const p = app.planejarConclusaoItemLista(
    { id: 'x', oficina: 'forja', nome: 'Espada Longa', mats: ['Aço'], valor: 0, dureza: 'd10', pesoKg: 1.5, snap: 'abc' },
    null, { carteira: { po: 0, pp: 0, pc: 0 } });
  assert.equal(p.durNovo.estado, 'mochila');
  assert.equal(p.durNovo.origem, 'Forjado');
  assert.equal(p.durNovo.pesoKg, 1.5);
});

test('Planejador de Downtime: distribui as horas pelos dias e respeita a ordem da fila', () => {
  const itens = [
    { id: 'a', oficina: 'arcano', nome: 'Anel', valor: 8, horas: 10, qtd: 1 },
    { id: 'b', oficina: 'arcano', nome: 'Capa', valor: 5, horas: 4, qtd: 1 },
    { id: 'c', oficina: 'arcano', nome: 'Elmo', valor: 0, horas: 6, qtd: 1, horasFeitas: 2 }
  ];
  const rec = { carteira: { po: 10, pp: 0, pc: 0 } };
  const plano = app.planejarDowntime(itens, {}, rec, { dias: 2, horasDia: 8 });
  assert.equal(plano.horasDisponiveis, 16);
  assert.equal(plano.itens[0].status, 'ok');
  assert.equal(plano.itens[0].inicioDia, 1);
  assert.equal(plano.itens[0].fimDia, 2);
  assert.equal(plano.itens[1].status, 'semRecurso', 'o ouro acabou no Anel');
  assert.match(plano.alertas.join(' '), /Capa: Falta/);
  assert.equal(plano.itens[2].horas, 4, 'já tinha 2h feitas');
  assert.equal(plano.horasUsadas, 16);
  assert.deepEqual([...plano.concluem], ['a']);
  assert.equal(plano.linhaDoTempo[1].entradas.length, 3, 'dia 2: fim do Anel, Capa e Elmo');

  // Trocar a ordem muda quem fica sem ouro
  const fila = app.moverNaFila(['a', 'b', 'c'], 'b', -1);
  assert.deepEqual([...fila], ['b', 'a', 'c']);
  const plano2 = app.planejarDowntime([itens[1], itens[0], itens[2]], {}, rec, { dias: 2, horasDia: 8 });
  assert.equal(plano2.itens[0].status, 'ok');
  assert.equal(plano2.itens[1].status, 'semRecurso');
  assert.ok(plano2.parciais.some((x) => x.id === 'a'), 'sem ouro, as horas ainda contam como progresso');

  // Ajudante corta o tempo pela metade e itens que não cabem avisam
  const curto = app.planejarDowntime([itens[0]], {}, { carteira: { po: 50, pp: 0, pc: 0 } }, { dias: 1, horasDia: 8, fatores: { a: 0.5 } });
  assert.equal(curto.itens[0].horas, 5);
  assert.equal(curto.itens[0].status, 'ok');
  const longo = app.planejarDowntime([itens[0]], {}, { carteira: { po: 50, pp: 0, pc: 0 } }, { dias: 1, horasDia: 8 });
  assert.equal(longo.itens[0].status, 'parcial');
  assert.deepEqual([...longo.parciais.map((x) => x.horas)], [8]);
});

test('Orçamento: margem, sinal e prazo em dias', () => {
  const itens = [
    { nome: 'Espada', mats: ['Aço'], valor: 100, horas: 10, qtd: 1 },
    { nome: 'Flecha', valor: 1, horas: 1, qtd: 10 },
    { nome: 'Escudo vendido', valor: 50, venda: true, horas: null, qtd: 1 }
  ];
  const orc = app.montarOrcamento(itens, { margemPct: 20, sinalPct: 50, horasDia: 8, cliente: 'Brann' });
  assert.equal(orc.linhas[0].precoPc, 12000);
  assert.equal(orc.linhas[1].precoPc, 1200);
  assert.equal(orc.linhas[2].precoPc, 5000, 'venda já tem preço próprio');
  assert.equal(orc.totalPc, 18200);
  assert.equal(orc.sinalPc, 9100);
  assert.equal(orc.horas, 20);
  assert.equal(orc.dias, 3);
  assert.equal(orc.semTempo, 1);
  const txt = app.textoOrcamentoDiscord(orc);
  assert.match(txt, /para Brann/);
  assert.match(txt, /Espada de Aço/);
  assert.match(txt, /Sinal \(50%\)/);
  assert.match(txt, /3 dias de trabalho/);
});

// Forja inteligente, Comparador A vs B, Paleta e Cartão do Personagem (v9.0)

test('Enciclopédia inteligente: custo no item atual, Carteira e Estoque', () => {
  const st = estado({ pde: '50', equipNome: 'Espada longa', materials: [ACO] });
  const aco = app.materialById('metal_aco');
  const mithral = app.materialById('metal_mithral');
  const rec = { carteira: { po: 60, pp: 0, pc: 0 }, estoqueMateriais: [{ nome: 'Aço', kg: 50 }] };
  const iAco = app.materialNoItemAtual(st, aco, rec);
  const iMit = app.materialNoItemAtual(st, mithral, rec);
  approx(iAco.custoPo, app.forjaMaterialUnico(st, aco).final, 0.01);
  assert.ok(iMit.custoPo > iAco.custoPo, 'Mithral custa mais que Aço');
  assert.equal(iAco.cabeCarteira, iAco.custoPo <= 60);
  assert.equal(iMit.temEstoque, false);
  assert.equal(iAco.kgTem, 50);
  if (iAco.kgPrecisa != null) assert.equal(iAco.temEstoque, iAco.kgPrecisa <= 50);
  // Modo Vendido não engana o filtro: a conta é sempre do custo próprio
  approx(app.materialNoItemAtual(Object.assign({}, st, { modo: 'vendido', lucro: 100 }), aco, rec).custoPo, iAco.custoPo, 0.01);
  assert.equal(app.materialNoItemAtual(estado({ pde: '0', materials: [] }), aco, rec), null, 'sem item na Forja não calcula');
});

test('Comparador de Projetos A vs B aponta o melhor em cada linha', () => {
  const a = app.resumoProjeto(estado({ pde: '50', materials: [ACO] }));
  const b = app.resumoProjeto(estado({ pde: '50', materials: [MITHRAL], obraPrima: true }));
  assert.deepEqual([...a.materiais], ['Aço']);
  assert.equal(b.obraPrima, true);
  const linhas = app.compararProjetos(a, b);
  const custo = linhas.find((l) => l.rotulo === 'Custo');
  assert.equal(custo.melhor, a.custo < b.custo ? 'a' : 'b');
  assert.equal(linhas.find((l) => l.rotulo === 'Obra-Prima').melhor, null);
  assert.equal(app.compararProjetos(a, a).filter((l) => l.melhor).length, 0, 'projetos iguais não têm vencedor');
  assert.equal(app.compararProjetos(null, b).length, 0);
});

test('Paleta de comandos: busca sem acento, por palavra e com prioridade no começo', () => {
  const cmds = [
    { id: 'a', rotulo: 'Abrir o Diário de Campanha', grupo: 'Sessão', palavras: 'historico' },
    { id: 'b', rotulo: 'Fazer orçamento', grupo: 'Lista', palavras: 'recibo cliente' },
    { id: 'c', rotulo: 'Trocar para Tharion', grupo: 'Trocar', palavras: 'personagem' },
    { id: 'd', rotulo: 'Diagnóstico e Ponto de Recuperação', grupo: 'Dados', palavras: '' }
  ];
  assert.equal(app.filtrarComandos(cmds, '').length, 4);
  assert.deepEqual([...app.filtrarComandos(cmds, 'orcamento').map((c) => c.id)], ['b']);
  assert.deepEqual([...app.filtrarComandos(cmds, 'recibo').map((c) => c.id)], ['b']);
  assert.deepEqual([...app.filtrarComandos(cmds, 'thar').map((c) => c.id)], ['c']);
  assert.equal(app.filtrarComandos(cmds, 'dia')[0].id, 'd', 'começo do rótulo vale mais');
  assert.equal(app.filtrarComandos(cmds, 'xyz').length, 0);
});

test('Cartão do Personagem junta nível, ouro, equipados e a última sessão', () => {
  const d = app.dadosCartaoPersonagem({
    state: { nomePersonagem: 'Jordan', nivelForjador: 7, arquetipoForjador: 'batalha' },
    carteira: { po: 12, pp: 5, pc: 0 },
    itensDurabilidade: [{ nome: 'Espada', estado: 'equipado' }, { nome: 'Escudo' }],
    itensSintonizados: [{ nome: 'Anel' }],
    estoqueMateriais: [{ nome: 'Aço', kg: 2.5 }, { nome: 'Ferro', kg: 1 }],
    lista: [{ feito: false }, { feito: true }],
    diario: [{ numero: 1 }, { numero: 3, titulo: 'A ponte' }]
  }, { mesa: 'Mesa do Caio' });
  assert.equal(d.nome, 'Jordan');
  assert.equal(d.nivel, 7);
  assert.equal(d.arquetipo, 'Forjado na Batalha');
  assert.deepEqual([...d.equipados], ['Espada']);
  assert.equal(d.totalArsenal, 2);
  assert.equal(d.estoqueKg, 3.5);
  assert.equal(d.pendentes, 1);
  assert.equal(d.ultimaSessao, 'Sessão 3 — A ponte');
  assert.equal(app.dadosCartaoPersonagem({}, { nomePerfil: 'Teste' }).nome, 'Teste');
});

test('Ponte Bancada v9.3: exporta bancada-pacote-v1, valida Cozinheiro e aplica merge/replace', () => {
  const pct = app.montarPacoteBancada({
    carteira: { po: 42, pp: 5, pc: 3, hist: [] },
    estoqueRamos: { amarelo: 3, vermelho: 1 },
    regrasCasa: { artesaoDesconto: 25, economiaMult: 1.5 }
  });
  assert.equal(pct.tipo, 'bancada-pacote-v1');
  assert.equal(pct.origem, 'forjador');
  assert.equal(pct.regrasEconomia.artesaoDescPct, 25);
  assert.equal(pct.regrasEconomia.multEconomia, 1.5);

  const val = app.validarPacoteBancada(pct);
  assert.equal(val.ok, true);
  assert.equal(val.checksumOk, true);

  // Aceita também backup nativo do Cozinheiro
  const valCoz = app.validarPacoteBancada({
    app: 'cozinheiro',
    carteira: { po: 10, pp: 2, pc: 0 },
    estoqueRamos: { verde: 4 },
    regrasCasa: { artesaoDescPct: 15, multEconomia: 2 }
  });
  assert.equal(valCoz.ok, true);
  assert.equal(valCoz.origem, 'cozinheiro');

  // Rejeita app desconhecido
  assert.equal(app.validarPacoteBancada({ app: 'outro', carteira: { po: 1 } }).ok, false);

  const atual = {
    carteira: { po: 100, pp: 0, pc: 0, hist: [{ id: 'h1', deltaPc: 10000, motivo: 'Inicio', ts: '' }] },
    estoqueRamos: { amarelo: 2 },
    regrasCasa: { horasDia: 12, artesaoDesconto: 20, trabalhoBracalCusto: 25, economiaMult: 1, sintonizacaoLimite: 'padrao' }
  };
  const merged = app.aplicarPacoteBancada(atual, valCoz, 'merge');
  assert.equal(merged.carteira.po, 110);
  assert.equal(merged.carteira.pp, 2);
  assert.equal(merged.carteira.hist.length, 1);
  assert.equal(merged.estoqueRamos.amarelo, 2);
  assert.equal(merged.estoqueRamos.verde, 4);
  assert.equal(merged.regrasCasa.artesaoDesconto, 15);
  assert.equal(merged.regrasCasa.economiaMult, 2);

  const replaced = app.aplicarPacoteBancada(atual, valCoz, 'replace');
  assert.equal(replaced.carteira.po, 10);
  assert.equal(replaced.estoqueRamos.amarelo, undefined);
  assert.equal(replaced.estoqueRamos.verde, 4);

  // Multiplicador fracionário do Cozinheiro (1,2×) chega inteiro, sem virar 1×
  const valFrac = app.validarPacoteBancada({ app: 'cozinheiro', regrasCasa: { multEconomia: 1.2 } });
  assert.equal(app.aplicarPacoteBancada(atual, valFrac, 'merge').regrasCasa.economiaMult, 1.2);
  assert.equal(app.sanitizarRegrasCasa({ economiaMult: 3 }).economiaMult, 1);
});

test('Transferência entre Personagens v9.3: envia PO, ramos e item do Arsenal sem perder dados', () => {
  const st = {};
  app.criarIndiceInicial(st);
  const criado = app.criarNovoPerfilNoStorage(st, { nome: 'Tharion' });
  assert.equal(criado.ok, true);
  st['forjador-carteira-v1'] = JSON.stringify({ po: 80, pp: 0, pc: 0, hist: [] });
  st['forjador-ramos-estoque-v1'] = JSON.stringify({ amarelo: 5 });
  st['forjador-durabilidade-v1'] = JSON.stringify([{ id: 'it_1', nome: 'Adaga de Prata', maxDado: 'd8', atualDado: 'd8', estado: 'equipado', sintonizado: true }]);

  const res = app.transferirEntrePersonagensForjador(st, criado.perfil.id, {
    ouroPo: 30,
    ramoId: 'amarelo',
    ramoQtd: 2,
    arsenalId: 'it_1'
  });
  assert.equal(res.ok, true);
  assert.equal(res.carteira.po, 50);
  assert.equal(res.estoqueRamos.amarelo, 3);
  assert.equal(res.itensDurabilidade.length, 0);

  const gavDest = JSON.parse(st[res.destinoKey]);
  const cartDest = JSON.parse(gavDest['forjador-carteira-v1']);
  const ramDest = JSON.parse(gavDest['forjador-ramos-estoque-v1']);
  const arsDest = JSON.parse(gavDest['forjador-durabilidade-v1']);
  assert.equal(cartDest.po, 30);
  assert.equal(ramDest.amarelo, 2);
  assert.equal(arsDest.length, 1);
  assert.equal(arsDest[0].nome, 'Adaga de Prata');
  assert.equal(arsDest[0].estado, 'mochila');
  assert.equal(arsDest[0].sintonizado, false);

  // Bloqueia saldo insuficiente
  const falha = app.transferirEntrePersonagensForjador(st, criado.perfil.id, { ouroPo: 500 });
  assert.equal(falha.ok, false);
});

test('Envelope postMessage montarEventoBancada usa fonte bancada-forjador', () => {
  const ev = app.montarEventoBancada('bancada:pronto', { versao: 'v9.3' });
  assert.equal(ev.fonte, 'bancada-forjador');
  assert.equal(ev.app, 'forjador');
  assert.equal(ev.tipo, 'bancada:pronto');
  assert.equal(ev.dados.versao, 'v9.3');
});

test('Macros VTT v9.4: gera Roll20 e Foundry a partir do item do Cartão', () => {
  const m = app.gerarMacrosVttForjador({
    nome: 'Espada Longa de Mithral',
    sub: 'Arma · Obra-Prima',
    tier: 'A',
    modTxt: '+2',
    durTxt: 'd12',
    pesoTxt: '0,75 kg',
    valorTxt: '320 PO',
    matsTxt: 'Mithral',
    vant: ['Peso reduzido pela metade'],
    desv: [],
    nota: 'Forjada para o paladino'
  });
  assert.ok(m.roll20.startsWith('&{template:default}'));
  assert.ok(m.roll20.includes('{{name=Espada Longa de Mithral}}'));
  assert.ok(m.roll20.includes('{{Dureza=d12}}'));
  assert.ok(m.foundry.startsWith('ChatMessage.create('));
  assert.ok(m.foundry.includes('Espada Longa de Mithral'));
});

test('Estatísticas da Oficina v9.4: consolida sessões, ouro, Arsenal, estoques e receitas', () => {
  const st = app.calcEstatisticasOficina({
    diario: [{ numero: 1 }, { numero: 2 }],
    carteira: { po: 75, pp: 0, pc: 0, hist: [{ deltaPc: 10000 }, { deltaPc: -2500 }] },
    itensDurabilidade: [{ nome: 'Espada', pesoKg: 1.5, estado: 'equipado' }, { nome: 'Baú', pesoKg: 10, estado: 'guardado' }],
    estoqueMateriais: [{ nome: 'Aço', kg: 4 }, { nome: 'Ferro', kg: 1.5 }],
    estoqueRamos: { amarelo: 3, verde: 2 },
    receitasDescobertas: { raros: { metal_mithral: { nota: '' } }, magicos: [{ nome: 'Anel' }] },
    lista: [{ nome: 'A', feito: true }, { nome: 'B', feito: false }]
  });
  assert.equal(st.sessoes, 2);
  assert.equal(st.saldoPo, 75);
  assert.equal(st.totalEntradasPo, 100);
  assert.equal(st.totalSaidasPo, 25);
  assert.equal(st.itensArsenal, 2);
  assert.equal(st.pesoArsenalKg, 1.5);
  assert.equal(st.estoqueMatKg, 5.5);
  assert.equal(st.totalRamos, 5);
  assert.equal(st.receitasDescobertas, 2);
  assert.equal(st.itensLista, 2);
  assert.equal(st.concluidosLista, 1);
  assert.equal(st.topMaterial, 'Aço');
});

test('Vistoria do livro v9.5.4: sintonização nv. 18 (5), Aprimoramento Meticuloso (4/5 itens/h), Peso Leve não acumula, forcaPesado e Material Vivo', () => {
  assert.equal(app.getLimiteSintonizacao(18, true), 5);
  assert.equal(app.getLimiteSintonizacao(10, true), 4);
  assert.equal(app.getLimiteSintonizacao(9, true), 3);

  const p11 = app.forjadorProgresso(11, 'geral');
  assert.equal(p11.itensPorHoraManut, 4);
  assert.ok(p11.aprimoramentos.some((a) => a.id === 'ca_11'));
  const p15 = app.forjadorProgresso(15, 'geral');
  assert.equal(p15.itensPorHoraManut, 5);
  assert.ok(p15.aprimoramentos.some((a) => a.id === 'sinergia_maestria'));
  const pArc7 = app.forjadorProgresso(7, 'arcano');
  assert.ok(pArc7.aprimoramentos.some((a) => a.id === 'elemental_arcano'));
  assert.ok(pArc7.aprimoramentos.some((a) => a.id === 'conjuracao_arcano'));

  // Dois materiais leves (Mithral + Ébano) não acumulam ÷2 -> ÷4 (p. 177-197)
  const peso2Leves = app.forjaPeso(estado({
    equipNome: 'Espada Longa',
    materials: [linhaMaterial('metal_mithral'), linhaMaterial('metal_ebano')]
  }));
  approx(peso2Leves.mult, 0.5);
  // ...e a metade arredonda para baixo: 1,5 kg vira 0,5 kg, não 0,75
  const espLonga = app.equipByNome('Espada Longa').pesoKg;
  approx(peso2Leves.finalKg, Math.floor(espLonga) / 2);
  const leve15 = app.EQUIP_DB.find((e) => e.pesoKg === 1.5);
  approx(app.forjaPeso(estado({ equipNome: leve15.nome, materials: [linhaMaterial('metal_mithral')] })).finalKg, 0.5);

  // forcaPesado (+8h) entra em forjaTempo mesmo se s.peso estiver vazio
  const tIron = app.forjaTempo(estado({
    tipoItem: 'arma',
    peso: '',
    materials: [linhaMaterial('veg_iron_wood')]
  }));
  assert.equal(tIron.baseHoras, 96 + 8);

  // Comparador zera conserto para Material Vivo
  const matVivo = app.materialById('org_coral');
  const compVivo = app.forjaMaterialUnico(estado({ pde: '50', modo: 'conserto' }), matVivo);
  assert.equal(compVivo.final, 0);
});

test('Modo Editor v9.6: edita preço/vantagem/desvantagem sem mudar nome e restaura ao padrão do livro', () => {
  const mithralOrig = app.materialById('metal_mithral');
  assert.equal(mithralOrig.mult, 175);
  assert.equal(mithralOrig.nome, 'Mithral');

  app.EDITOR_OVERRIDES = app.sanitizarEditorOverrides({
    materiais: {
      metal_mithral: { mult: 250, vantExtra: 'Brilha perto de fadas', desvExtra: 'Atrai dragões' }
    },
    bombas: {
      polvora: { preco: 120, cd: 18, efeitoExtra: 'Incendeia o chão por 1 rodada' }
    }
  });
  const mithralEd = app.materialById('metal_mithral');
  assert.equal(mithralEd.nome, 'Mithral');
  assert.equal(mithralEd.mult, 250);
  assert.equal(mithralEd.editado, true);
  assert.ok(mithralEd.vantagens.includes('[Mesa] Brilha perto de fadas'));
  assert.ok(mithralEd.desvantagens.includes('[Mesa] Atrai dragões'));

  const polvEd = app.bombaById('polvora');
  assert.equal(polvEd.preco, 120);
  assert.equal(polvEd.cd, 18);
  assert.ok(polvEd.efeito.includes('[Mesa] Incendeia o chão'));

  // Excluir edição devolve exatamente o padrão do livro
  app.EDITOR_OVERRIDES = app.editorOverridesVazio();
  const mithralRest = app.materialById('metal_mithral');
  assert.equal(mithralRest.mult, 175);
  assert.equal(mithralRest.editado, undefined);
  assert.equal(app.bombaById('polvora').preco, 50);
});

test('Anotações formatadas (renderMarkdownNotas): títulos, listas, estilos, quebras e escape XSS', () => {
  const md = [
    '## Ferreiros da Capital',
    'Linha 1',
    'Linha 2 com **negrito**, *itálico*, ~~tachado~~ e `código`',
    '',
    '- Comprar **Prata**',
    '- Falar com *Bran*',
    '',
    '1. Primeiro passo',
    '2. Segundo passo',
    '',
    '> Dica do mestre',
    '---',
    '<script>alert(1)</script>'
  ].join('\n');
  const html = app.renderMarkdownNotas(md);
  assert.match(html, /<h4>Ferreiros da Capital<\/h4>/);
  assert.match(html, /Linha 1<br>Linha 2 com <strong>negrito<\/strong>, <em>itálico<\/em>, <del>tachado<\/del> e <code>código<\/code>/);
  assert.match(html, /<ul><li>Comprar <strong>Prata<\/strong><\/li><li>Falar com <em>Bran<\/em><\/li><\/ul>/);
  assert.match(html, /<ol><li>Primeiro passo<\/li><li>Segundo passo<\/li><\/ol>/);
  assert.match(html, /<blockquote>Dica do mestre<\/blockquote>/);
  assert.match(html, /<hr>/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
});

test('Arsenal Efeitos (v9.6): suporta ficha longa (5k+ chars) com #, negrito, itálico, • e sanitização no Backup', () => {
  const bloco = '# Miragem\n\n*Revólver mágico — Requer sintonia*\n\n**Dano:** 3d8 perfurante\n\n# Mira Suspensa\n\n• Primeiro acerto causa +1d8 psíquico.\n• Ignora meia cobertura.\n\n';
  const longo = bloco + 'Parágrafo extra de campanha. '.repeat(220); // > 6.000 caracteres
  assert.ok(longo.length > 5000);
  const it = app.novoItemArsenal({ nome: 'Miragem', maxDado: 'd12', efeitos: longo });
  assert.equal(it.efeitos, longo);
  const san = app.sanitizarDurabilidade([it]);
  assert.equal(san.length, 1);
  assert.equal(san[0].efeitos, longo);
  const html = app.renderMarkdownNotas(san[0].efeitos);
  assert.match(html, /<h3>Miragem<\/h3>/);
  assert.match(html, /<em>Revólver mágico — Requer sintonia<\/em>/);
  assert.match(html, /<strong>Dano:<\/strong> 3d8 perfurante/);
  assert.match(html, /<ul><li>Primeiro acerto causa \+1d8 psíquico\.<\/li><li>Ignora meia cobertura\.<\/li><\/ul>/);
});
