'use strict';
// Teste ponta a ponta (Playwright) da Calculadora do Forjador.
// Rode via skill/playwright ou com Playwright instalado: node tests/e2e.js
// Para rodar só alguns fluxos: node tests/e2e.js --only=diagnostico,mobile
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const onlySet = onlyArg ? new Set(onlyArg.slice(7).split(',').map((s) => s.trim()).filter(Boolean)) : null;
const rodados = [];
async function runStage(nome, fn) {
  if (onlySet && !onlySet.has(nome)) return;
  await fn();
  rodados.push(nome);
}

// v9.1: Carteira, Arsenal, Manutenção e Caderno moram no diálogo da Ficha
async function abrirFicha(page) {
  if (!(await page.evaluate(() => document.getElementById('ficha-dialog').open))) await page.click('#ficha-btn');
}
async function fecharFicha(page) {
  if (await page.evaluate(() => document.getElementById('ficha-dialog').open)) await page.click('#ficha-close');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  // Contexto explícito para o teste de duas abas abrir a segunda no mesmo localStorage
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  // botão guardado no menu "Mais": o clique abre o menu antes, como a pessoa faria
  const clicarOrig = page.click.bind(page);
  const abrirMais = (sel) => page.evaluate((s) => { const d = document.querySelector(s); const m = d && d.closest('details.mais-acoes'); if (m) m.open = true; }, sel).catch(() => {});
  page.click = async (sel, ...r) => { await abrirMais(sel); return clicarOrig(sel, ...r); };
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  const fileUrl = 'file:///' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');
  await page.goto(fileUrl);
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  // 1) Enciclopédia + Receitas Descobertas + Aplicar na Forja
  await runStage('oficinas', async () => {
  await page.locator('#enciclo-open-btn').click();
  await page.locator('#enc-funcao').selectOption('armadura');
  await page.locator('#enc-flags [data-encflag="leve"]').click();
  const mithralCard = page.locator('#enc-grid .enc-card', { hasText: 'Mithral' }).first();
  await mithralCard.getByRole('button', { name: /Receita/ }).click();
  await mithralCard.getByRole('button', { name: 'Usar na Forja' }).click();

  await page.locator('#receitas-descobertas-details > summary').click();
  const recBadge = await page.locator('#receitas-desc-badge').textContent();
  if (!recBadge.startsWith('1/')) throw new Error('Receita rara não sincronizou: ' + recBadge);
  // v8.4: anotação de origem em receita rara + filtro Descobertas
  const notaInput = page.locator('#receitas-raros-notas-list .rec-nota-input').first();
  await notaInput.fill('Forja dos Anões, sessão 8');
  await page.locator('#receitas-desc-chips [data-recf="descobertas"]').click();
  const pillsDesc = await page.locator('#receitas-raros-list .rec-pill').count();
  if (pillsDesc !== 1) throw new Error('Filtro Descobertas em Receitas falhou: ' + pillsDesc);
  await page.locator('#receitas-desc-chips [data-recf="todas"]').click();

  // 2) Forja + Estoque (Forjar + Pagar) + Carteira + Desfazer
  await page.locator('#equip-wrap input').click();
  await page.locator('#equip-wrap input').fill('Espada Longa');
  await page.locator('#equip-wrap [role="option"]').first().click();
  await page.locator('#materials-wrap input').first().click();
  await page.locator('#materials-wrap input').first().fill('Ferro');
  await page.locator('#materials-wrap [role="option"]').first().click();

  await abrirFicha(page);
  await page.locator('#carteira-details > summary').click();
  await page.locator('#carteira-delta-val').fill('100');
  await page.locator('#carteira-add-btn').click();
  await fecharFicha(page);

  // v9.1: moeda em botões PO / PP / PC muda o select escondido e converte o valor
  const pdePO = Number(await page.inputValue('#pde'));
  await page.click('.input-moeda .msel-seg-btn[data-valor="pp"]');
  const pdePP = await page.evaluate(() => [document.getElementById('pde-moeda-sel').value, Number(document.getElementById('pde').value)]);
  if (pdePP[0] !== 'pp' || pdePP[1] !== pdePO * 10) throw new Error('Botão PP do PDE falhou: ' + pdePP + ' (era ' + pdePO + ' PO)');
  await page.click('.input-moeda .msel-seg-btn[data-valor="po"]');

  await page.locator('#estoque-mat-details > summary').click();
  await page.locator('#est-mat-kit-btn').click();
  await page.locator('#est-mat-forjar-pagar-btn').click();
  const cartAfter = await page.locator('#carteira-badge').textContent();
  const ferroAfter = await page.locator('#est-mat-list .forj-card').first().locator('.forj-card-meta').textContent();
  if (cartAfter !== '84 PO' || ferroAfter !== '8 kg') {
    throw new Error(`Forjar+Pagar falhou: carteira=${cartAfter}, ferro=${ferroAfter}`);
  }
  await page.locator('#toast-undo').click();
  const cartUndo = await page.locator('#carteira-badge').textContent();
  if (cartUndo !== '100 PO') throw new Error('Desfazer da Carteira falhou: ' + cartUndo);

  // 3) Durabilidade + Usos por Descanso + Descanso Longo
  await abrirFicha(page);
  await page.locator('#durabilidade-details > summary').click();
  await page.locator('#dur-import-forja-btn').click();
  await page.locator('#dur-list').getByRole('button', { name: '↓ Desgastar' }).click();
  const durBadge = await page.locator('#dur-list .dur-badge').first().textContent();
  if (durBadge !== 'd4 / d6') throw new Error('Durabilidade inesperada: ' + durBadge);
  // v8.4: Reparar todos + resumo da Carteira
  await page.locator('#dur-reparar-todos-btn').click();
  const durRep = await page.locator('#dur-list .dur-badge').first().textContent();
  if (durRep !== 'd6') throw new Error('Reparar todos em Durabilidade falhou: ' + durRep);
  // v8.5: Desgastar até Quebrado e confirmar botão Consertar na Forja
  await page.locator('#dur-list').getByRole('button', { name: '↓ Desgastar' }).click();
  await page.locator('#dur-list').getByRole('button', { name: '↓ Desgastar' }).click();
  const fixBtnVisible = await page.locator('#dur-list').getByRole('button', { name: 'Consertar na Forja' }).isVisible();
  if (!fixBtnVisible) throw new Error('Botão Consertar na Forja não apareceu para item quebrado');
  await page.locator('#dur-reparar-todos-btn').click();
  const cartResumoTxt = await page.locator('#carteira-hist-resumo').textContent();
  if (!/Entradas:.*100 PO/.test(cartResumoTxt)) throw new Error('Resumo da Carteira inesperado: ' + cartResumoTxt);

  await fecharFicha(page);
  await page.locator('#perfil-nivel').fill('7');
  await page.locator('#perfil-arquetipo').selectOption('arcano');
  // v8.4: Usar item da Forja em Manutenção Diária (visível a partir do nv. 3)
  await abrirFicha(page);
  await page.locator('#manut-grupo-details > summary').click();
  await page.locator('#manut-import-forja-btn').click();
  const manutVal = await page.locator('#manut-item-nome').inputValue();
  if (!/Espada Longa/.test(manutVal)) throw new Error('Usar item da Forja em Manutenção falhou: ' + manutVal);
  await page.locator('#forj-eco-details > summary').click();
  const firstDot = page.locator('#forj-eco-body .forj-uso-dot').first();
  await firstDot.click();
  // v8.7: Óleo (7d) em Durabilidade -> cai para 6d no Descanso longo (+1d)
  await page.locator('#dur-list').getByRole('button', { name: 'Óleo (7d)' }).first().click();
  const oleo7 = await page.locator('#dur-list .oleo-badge').first().textContent();
  if (oleo7 !== 'Óleo: 7d') throw new Error('Óleo (7d) não aplicou: ' + oleo7);
  await fecharFicha(page);
  await page.locator('#forj-descanso-longo-btn').click();
  const stillUsed = await firstDot.evaluate((el) => el.classList.contains('is-used'));
  if (stillUsed) throw new Error('Descanso longo não resetou os usos');
  const oleo6 = await page.locator('#dur-list .oleo-badge').first().textContent();
  if (oleo6 !== 'Óleo: 6d') throw new Error('Descanso longo não reduziu Óleo para 6d: ' + oleo6);

  // 4) Cartão PNG (6 estilos e canvas 2x HD)
  await page.click('#cartao-item-btn');
  await page.locator('#cartao-estilo-seg [data-cestilo="arcano"]').click();
  const dims = await page.evaluate(() => {
    const c = document.getElementById('cartao-canvas');
    return { w: c.width, h: c.height };
  });
  if (dims.w !== 1040 || dims.h < 400) throw new Error('Canvas do Cartão inválido: ' + JSON.stringify(dims));
  await page.locator('#cartao-close').click();

  // 5) Herbalismo: Comprar ramos pela Carteira
  await page.locator('[data-oficina="herbalismo"]').click();
  await page.locator('#herbal-combo-wrap input').click();
  await page.locator('#herbal-combo-wrap input').fill('Cura Menor');
  await page.locator('#herbal-combo-wrap [role="option"]').first().click();
  await page.locator('#add-lista-btn').click();
  await page.locator('#herbal-comprar-carteira-btn').click();
  const cartHerb = await page.locator('#carteira-badge').textContent();
  if (cartHerb !== '84 PO') throw new Error('Comprar ramos pela Carteira falhou: ' + cartHerb);
  // v8.6: receita rápida em Herbalismo + atalho de teclado para Bombas (3) e Arcano (2)
  await page.locator('#herbal-quick-recipes [data-hquick="oleo_linhaca"]').click();
  const herbValQuick = await page.locator('#herbal-combo-wrap input').inputValue();
  if (!/Linhaça/.test(herbValQuick)) throw new Error('Receita rápida em Herbalismo falhou: ' + herbValQuick);
  await page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); });
  await page.keyboard.press('3');
  const ofi3 = await page.evaluate(() => document.documentElement.getAttribute('data-oficina'));
  if (ofi3 !== 'bombas') throw new Error('Atalho de teclado 3 (Bombas) falhou: ' + ofi3);
  await page.keyboard.press('4');
  // v8.5.1: Manutenção visível em Herbalismo e Receitas Descobertas visível em Arcano
  // v9.1: a Manutenção mora na Ficha do personagem, que vale para todas as abas
  const manutVisHerb = await page.locator('#manut-grupo-details').evaluate((el) => !el.hidden && !!el.closest('#ficha-dialog'));
  if (!manutVisHerb) throw new Error('Manutenção Diária sumiu da Ficha do personagem');
  await page.locator('[data-oficina="arcano"]').click();
  const recVisArc = await page.locator('#receitas-descobertas-details').isVisible();
  if (!recVisArc) throw new Error('Receitas Descobertas não ficou visível na aba Arcano');
  // v8.6: Carteira rápida (+25 PO + Desfazer, Dividir saque ÷4 + Desfazer, Converter troco)
  await abrirFicha(page);
  await page.locator('#carteira-quick-chips [data-cquick="2500"]').click();
  const cartQ = await page.locator('#carteira-badge').textContent();
  if (cartQ !== '109 PO') throw new Error('Chip +25 PO na Carteira falhou: ' + cartQ);
  await page.locator('#toast-undo').click();
  await page.locator('#carteira-delta-val').fill('40');
  await page.locator('#carteira-div-btn').click();
  const cartDiv = await page.locator('#carteira-badge').textContent();
  if (cartDiv !== '94 PO') throw new Error('Dividir saque ÷4 na Carteira falhou: ' + cartDiv);
  await page.locator('#toast-undo').click();
  await page.locator('#carteira-pp').fill('15');
  await page.locator('#carteira-troco-btn').click();
  const cartTroco = await page.locator('#carteira-badge').textContent();
  if (cartTroco !== '85 PO 5 PP') throw new Error('Converter troco na Carteira falhou: ' + cartTroco);
  await page.locator('#toast-undo').click();
  await page.locator('#carteira-pp').fill('0');
  // v8.7: Trabalho Braçal na Carteira (100 PO rolado -> +75 PO líquidos -> 84 + 75 = 159 PO) + Desfazer
  await page.locator('#tb-ganho-input').fill('100');
  await page.locator('#tb-registrar-btn').click();
  const cartTb = await page.locator('#carteira-badge').textContent();
  if (cartTb !== '159 PO') throw new Error('Trabalho Braçal falhou: ' + cartTb);
  await page.locator('#toast-undo').click();
  // v8.7: Sintonização em Arcano + Caderno da Oficina
  await fecharFicha(page);
  await page.locator('#sintonizacao-details > summary').click();
  await page.locator('#sint-nome').fill('Anel de Proteção');
  await page.locator('#sint-add-btn').click();
  const sintBadge = await page.locator('#sint-badge').textContent();
  if (sintBadge !== '1/3') throw new Error('Sintonização falhou: ' + sintBadge);
  await abrirFicha(page);
  await page.locator('#notas-oficina-details > summary').click();
  await page.locator('#notas-texto').fill('Ferreiro anão em Baldur');
  await page.locator('#lembrete-input').fill('Comprar 5 kg de Prata');
  await page.locator('#lembrete-add-btn').click();
  await page.waitForFunction(() => /1 lembrete/.test(document.getElementById('notas-badge').textContent), null, { timeout: 3000 }).catch(() => {});
  const notasBadge = await page.locator('#notas-badge').textContent();
  if (!/1 lembrete/.test(notasBadge)) throw new Error('Caderno da Oficina falhou: ' + notasBadge);
  await fecharFicha(page);

  // v8.5: Favoritos (+ Lista e Cartão) + Concluir na Lista com Desfazer + Enciclopédia (Mochila + Comparar)
  await page.locator('[data-oficina="forja"]').click();
  await page.locator('#favoritos-details > summary').click();
  await page.locator('#favorito-save-btn').click();
  await page.locator('#favoritos-list').getByRole('button', { name: '+ Lista' }).first().click();
  const listBeforeConc = await page.locator('#lista-items .lista-item').count();
  if (listBeforeConc !== 2) throw new Error('Favorito + Lista falhou: ' + listBeforeConc);
  // Abre Cartão direto da Lista
  await page.locator('#lista-items .lista-item').last().getByRole('button', { name: 'Cartão' }).click();
  const cartaoListaOpen = await page.locator('#cartao-dialog').evaluate((el) => el.open);
  if (!cartaoListaOpen) throw new Error('Cartão direto da Lista não abriu');
  await page.locator('#cartao-close').click();
  // Concluir item da Forja na Lista (Carteira 84 -> 68 PO, Estoque 10 -> 8 kg, +1 Durabilidade) e Desfazer
  await page.locator('#lista-items .lista-item').last().getByRole('button', { name: 'Concluir' }).click();
  const cartPosConc = await page.locator('#carteira-badge').textContent();
  if (cartPosConc !== '68 PO') throw new Error('Concluir na Lista não descontou Carteira: ' + cartPosConc);
  await page.locator('#toast-undo').click();
  const cartUndoConc = await page.locator('#carteira-badge').textContent();
  if (cartUndoConc !== '84 PO') throw new Error('Desfazer de Concluir na Lista falhou: ' + cartUndoConc);
  // Remove o item extra da Lista para manter a contagem esperada no fluxo de backup logo abaixo
  await page.locator('#lista-items .lista-item').last().locator('.btn-remove').click();
  await page.waitForTimeout(200);
  // Enciclopédia: selo Mochila: X kg e + Comparar
  await page.locator('#enciclo-open-btn').click();
  await page.locator('#enc-clear-btn').click();
  await page.locator('#enc-busca').fill('Ferro');
  const ferroCard = page.locator('#enc-grid .enc-card', { hasText: 'Mochila: 10 kg' }).first();
  const ferroTxt = await ferroCard.textContent();
  if (!/Ferro/.test(ferroTxt)) throw new Error('Tag Mochila na Enciclopédia falhou: ' + ferroTxt);
  await ferroCard.getByRole('button', { name: '+ Comparar' }).click();
  await page.locator('#enciclo-close').click();
  });

  // 6) Backup .json: modal de prévia seletiva, Mesclar e Desfazer
  await runStage('backup', async () => {
  const backupJson = JSON.stringify({
    app: 'forjador',
    versaoBackup: 2,
    versaoApp: 'v8.3',
    exportadoEm: '2026-12-03T12:00:00.000Z',
    carteira: { po: 500, pp: 0, pc: 0, hist: [] },
    lista: [{ id: 'bk_item_1', oficina: 'forja', nome: 'Adaga de Prata', valor: 25, qtd: 1, horas: 2 }],
    receitasDescobertas: { raros: { metal_adamante: true }, magicos: [] }
  });
  await page.locator('#backup-file-input').setInputFiles({
    name: 'teste-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(backupJson, 'utf8')
  });
  const dlgOpen = await page.locator('#backup-import-dialog').evaluate((el) => el.open);
  if (!dlgOpen) throw new Error('Modal de importação de backup não abriu');
  // Desmarca Carteira para garantir que o saldo local (84 PO) não muda no merge
  await page.locator('#backup-import-list input[data-bkey="carteira"]').uncheck();
  await page.locator('#backup-apply-merge').click();
  const cartPosMerge = await page.locator('#carteira-badge').textContent();
  const listaCountPosMerge = await page.locator('#lista-items .lista-item').count();
  if (cartPosMerge !== '84 PO' || listaCountPosMerge !== 2) {
    throw new Error(`Merge seletivo falhou: carteira=${cartPosMerge}, lista=${listaCountPosMerge}`);
  }
  await page.locator('#toast-undo').click();
  const listaPosUndo = await page.locator('#lista-items .lista-item').count();
  if (listaPosUndo !== 1) throw new Error('Desfazer da importação de backup falhou: ' + listaPosUndo);

  // 7) Links compartilháveis (?s= corrompido, ?s= válido com Voltar, ?l= somando na lista)
  await page.goto(fileUrl + '?s=!!!link_quebrado!!!');
  await page.waitForTimeout(150);
  const toastBroken = await page.locator('#toast-msg').textContent();
  if (!/incompleto ou corrompido/i.test(toastBroken)) {
    throw new Error('Link ?s= corrompido não exibiu aviso: ' + toastBroken);
  }
  const b64Lista = Buffer.from(JSON.stringify({
    app: 'forjador',
    v: 1,
    itens: [{ id: 'sh_1', oficina: 'forja', nome: 'Escudo de Aço', valor: 30, qtd: 1 }]
  })).toString('base64url');
  await page.goto(fileUrl + '?l=' + b64Lista);
  await page.waitForFunction(() => document.querySelectorAll('#lista-items .lista-item').length >= 2, null, { timeout: 4000 }).catch(() => {});
  const listaMergedCount = await page.locator('#lista-items .lista-item').count();
  if (listaMergedCount !== 2) throw new Error('Link ?l= não somou à lista existente: ' + listaMergedCount);
  });

  // 8) PWA offline real via servidor HTTP local + Service Worker + context.setOffline(true)
  await runStage('pwa', async () => {
  const rootDir = path.resolve(__dirname, '..');
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
    const full = path.join(rootDir, rel);
    if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(full);
    const mime = ext === '.html' ? 'text/html; charset=utf-8'
      : ext === '.js' ? 'application/javascript; charset=utf-8'
      : ext === '.webmanifest' ? 'application/manifest+json; charset=utf-8'
      : 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime });
    fs.createReadStream(full).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const pwaPage = await ctx.newPage();
    const pwaErrors = [];
    pwaPage.on('pageerror', (e) => pwaErrors.push(e.message));
    await pwaPage.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load' });
    // Aguarda SW ativo e controlando a página
    await pwaPage.evaluate(() => navigator.serviceWorker.ready);
    // O app também recarrega sozinho no controllerchange do SW; se essa recarga
    // cruzar com a do teste, o Playwright perde a página por um instante. Em vez de
    // recarregar às cegas, espera até o SW estar no controle, tentando de novo.
    let hasCtrl = false;
    let ultimoErro = null;
    for (let tentativa = 1; tentativa <= 8 && !hasCtrl; tentativa++) {
      try {
        await pwaPage.waitForLoadState('load');
        hasCtrl = await pwaPage.evaluate(() => !!navigator.serviceWorker.controller);
        if (!hasCtrl) await pwaPage.reload({ waitUntil: 'load' });
      } catch (err) {
        ultimoErro = err;
        await new Promise((r) => setTimeout(r, 700));
      }
    }
    if (!hasCtrl) throw new Error('Service Worker não assumiu controle da página' + (ultimoErro ? ': ' + ultimoErro.message : ''));
    // Simula queda total de internet e recarrega a raiz '/'
    await ctx.setOffline(true);
    await pwaPage.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' });
    const titleOffline = await pwaPage.title();
    if (!/Forjador/i.test(titleOffline)) throw new Error('Página não carregou offline via SW: ' + titleOffline);
    if (pwaErrors.length) throw new Error('Erros no modo offline PWA: ' + pwaErrors.join(' | '));
    await ctx.close();
  } finally {
    if (server.closeAllConnections) server.closeAllConnections();
    server.close();
  }
  });

  // 9) v8.8: Cartão PNG (ícone + cor + JSON VTT), Regras da Casa (+ selo no topo + reset) e Homebrew (Desvantagens + Duplicar)
  await runStage('homebrew', async () => {
  await page.click('#tab-forja');
  await page.fill('#pde', '15');
  await page.click('#cartao-item-btn');
  await page.selectOption('#cartao-icone-sel', 'machado');
  await page.selectOption('#cartao-cor-sel', 'ouro');
  const jsonVttVis = await page.locator('#cartao-json-vtt-btn').isVisible();
  if (!jsonVttVis) throw new Error('Botão JSON (VTT) não apareceu no Cartão PNG');
  await page.click('#cartao-close');

  await page.selectOption('#perfil-sel', '__gerenciar');
  await page.locator('#perfis-dialog[open]').waitFor();
  await page.click('#perfis-aba-mesas');
  await page.locator('#regras-casa-details > summary').click();
  await page.selectOption('#rc-horas-dia', '8');
  const badgeAtivo = await page.locator('#regras-casa-badge').isVisible();
  if (!badgeAtivo) throw new Error('Selo Regras da casa não apareceu no topo ao mudar horas/dia');
  await page.click('#rc-reset-btn');
  const badgeOculto = await page.locator('#regras-casa-badge').isHidden();
  if (!badgeOculto) throw new Error('Selo Regras da casa não sumiu após restaurar padrão');

  await page.locator('#hb-mat-details > summary').click();
  await page.fill('#hb-mat-nome', 'Aço Lunar');
  await page.fill('#hb-mat-vant', '+1d4 radiante');
  await page.fill('#hb-mat-desv', 'Brilha no escuro');
  await page.click('#hb-mat-save-btn');
  const hbTxt = await page.locator('#hb-mat-list').innerText();
  if (!hbTxt.includes('Brilha no escuro')) throw new Error('Desvantagem do Material Homebrew não foi salva/renderizada: ' + hbTxt);
  await page.locator('#hb-mat-list button:has-text("Duplicar")').first().click();
  const hbCount = await page.locator('#hb-mat-list .forj-card').count();
  if (hbCount < 2) throw new Error('Botão Duplicar não duplicou Material Homebrew: ' + hbCount);
  await page.click('#perfis-close');
  });

  // 10) v8.9: Nome do personagem, modal de Diagnóstico (medidor de armazenamento, prontidão v9.0, reparar, limpar sessão + Ponto de Recuperação)
  await runStage('diagnostico', async () => {
  if ((await page.locator('#lista-items .lista-item').count()) === 0) {
    await page.evaluate(() => {
      localStorage.setItem('forjador-lista-v1', JSON.stringify([{ id: 'diag_1', oficina: 'forja', nome: 'Adaga de Ferro', valor: 2, horas: 1, qtd: 1 }]));
    });
    await page.reload();
  }
  await page.selectOption('#perfil-sel', '__gerenciar');
  await page.locator('#perfis-dialog[open]').waitFor();
  await page.locator('#perfis-lista .perfis-card').first().getByRole('button', { name: 'Renomear' }).click();
  await page.locator('#perfis-lista .perfis-confirma input').fill('Jordan');
  await page.locator('#perfis-lista .perfis-confirma button[type="submit"]').click();
  await page.click('#perfis-close');
  await page.click('#diag-open-btn');
  const storageMetaTxt = await page.locator('#diag-storage-meta').innerText();
  if (!/KB usados de 5\.120 KB/.test(storageMetaTxt)) {
    throw new Error('Medidor de armazenamento inesperado no Diagnóstico: ' + storageMetaTxt);
  }
  const v9Txt = await page.locator('#diag-v9-summary').innerText();
  if (!v9Txt.includes('Perfil ativo íntegro') || !v9Txt.includes('Jordan')) {
    throw new Error('Saúde do perfil ativo inesperada no Diagnóstico: ' + v9Txt);
  }
  await page.click('#diag-repair-btn');
  await page.click('#diag-clear-session-btn');
  const snapDisabled = await page.locator('#diag-snap-restore-btn').isDisabled();
  if (snapDisabled) throw new Error('Ponto de Recuperação não foi criado ao limpar sessão');
  await page.click('#diag-snap-restore-btn');
  await page.click('#diag-close');

  // v9.0: outra aba começa a trocar de personagem → esta congela antes de receber os dados dele
  const outraAba = await page.context().newPage();
  await outraAba.goto(page.url());
  await outraAba.evaluate(() => {
    localStorage.setItem('forjador-troca-lock-v1', JSON.stringify({ destinoPerfilId: 'perf_x', origemPerfilId: 'perfil_principal' }));
    localStorage.setItem('forjador-carteira-v1', JSON.stringify({ po: 999, pp: 0, pc: 0, hist: [] }));
  });
  await page.bringToFront(); // aba em segundo plano no headless às vezes atrasava o evento
  await page.locator('#perfil-tab-banner').waitFor({ state: 'visible', timeout: 3000 });
  const congelada = await page.evaluate(() => window._storageFrozen === true);
  if (!congelada) throw new Error('A aba não congelou ao ver a troca de perfil em outra aba');
  const poNaTela = await page.locator('#carteira-po').inputValue().catch(() => '');
  if (poNaTela === '999') throw new Error('A aba congelada recebeu a Carteira do outro personagem');
  await outraAba.evaluate(() => localStorage.removeItem('forjador-troca-lock-v1'));
  await outraAba.close();
  // Espera a recarga de verdade: sem isso a leitura logo abaixo às vezes pegava a página antiga
  await Promise.all([page.waitForEvent('load'), page.click('#perfil-tab-reload')]);
  if (await page.locator('#perfil-tab-banner').isVisible()) throw new Error('Banner de outra aba continuou após recarregar');
  });

  // v9.0 Etapa 1: criar Tharion, alternar sem misturar Carteira/Lista e criar segunda mesa
  await runStage('perfis', async () => {
  const lerStorage = () => page.evaluate(() => ({
    carteira: localStorage.getItem('forjador-carteira-v1'),
    lista: localStorage.getItem('forjador-lista-v1'),
    indice: JSON.parse(localStorage.getItem('forjador-indice-v1') || 'null'),
  }));
  const antes = await lerStorage();
  if (!antes.indice || antes.indice.perfis.length !== 1) throw new Error('Índice de perfis não foi criado no boot');
  const jordanId = antes.indice.perfilAtivoId;
  if (!(await page.title()).includes('Jordan')) throw new Error('Título da aba sem o nome do personagem: ' + await page.title());

  await page.selectOption('#perfil-sel', '__novo');
  await page.locator('#perfis-dialog[open]').waitFor();
  await page.fill('#perfis-novo-nome', 'Tharion');
  await page.click('#perfis-novo-form button[type="submit"]');
  const cardTharion = page.locator('#perfis-lista .perfis-card', { hasText: 'Tharion' });
  await cardTharion.waitFor();
  await Promise.all([
    page.waitForEvent('load'),
    cardTharion.getByRole('button', { name: 'Usar' }).click(),
  ]);
  const noTharion = await lerStorage();
  if (noTharion.indice.perfilAtivoId === jordanId) throw new Error('Não trocou para o Tharion');
  if (noTharion.carteira === antes.carteira && antes.carteira) throw new Error('Tharion herdou a Carteira do Jordan');
  if (noTharion.lista === antes.lista && antes.lista && antes.lista !== '[]') throw new Error('Tharion herdou a Lista do Jordan');
  if ((await page.textContent('#perfil-sel-nome')) !== 'Tharion') throw new Error('Placa do personagem não mostra Tharion');
  if (!(await page.title()).includes('Tharion')) throw new Error('Título da aba não mudou para Tharion');

  await Promise.all([page.waitForEvent('load'), page.selectOption('#perfil-sel', jordanId)]);
  const deVolta = await lerStorage();
  if (deVolta.carteira !== antes.carteira) throw new Error('A Carteira do Jordan não voltou igual: ' + antes.carteira + ' -> ' + deVolta.carteira);
  if (deVolta.lista !== antes.lista) throw new Error('A Lista do Jordan não voltou igual');

  await page.selectOption('#perfil-sel', '__gerenciar');
  await page.click('#perfis-aba-mesas');
  await page.fill('#mesas-novo-nome', 'Mesa do Caio');
  await page.click('#mesas-novo-form button[type="submit"]');
  await page.locator('#mesas-lista .perfis-card', { hasText: 'Mesa do Caio' }).waitFor();
  const grupos = await page.locator('#perfil-sel optgroup').count();
  if (grupos < 1) throw new Error('Seletor não foi atualizado depois de criar a mesa');

  // Modal em 390px: nada pode vazar para o lado
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#perfis-aba-perfis');
  const vazaModal = await page.evaluate(() => {
    const card = document.querySelector('#perfis-dialog .nov-card');
    return card.scrollWidth - card.clientWidth;
  });
  if (vazaModal > 2) throw new Error(`Modal de personagens vaza ${vazaModal}px em 390px`);
  await page.click('#perfis-close');
  await page.setViewportSize({ width: 1280, height: 900 });

  // v9.0 Etapa 2: Backup v4 com escopo, importar como personagens, Pacote da Mesa e link ?p=
  const qtdPerfis = async (p = page) => p.evaluate(() => JSON.parse(localStorage.getItem('forjador-indice-v1')).perfis.length);
  const qtdMesas = async () => page.evaluate(() => JSON.parse(localStorage.getItem('forjador-indice-v1')).mesas.length);
  const baixar = async (acao) => {
    const [dl] = await Promise.all([page.waitForEvent('download'), acao()]);
    return { caminho: await dl.path(), json: JSON.parse(fs.readFileSync(await dl.path(), 'utf8')) };
  };

  await page.click('#backup-export-btn');
  await page.locator('#backup-export-dialog[open]').waitFor();
  const bk = await baixar(() => page.click('#backup-export-go'));
  if (bk.json.versaoBackup !== 4 || bk.json.perfis.length !== 2 || bk.json.mesas.length !== 2) {
    throw new Error('Backup v4 "tudo" incompleto: ' + JSON.stringify({ v: bk.json.versaoBackup, p: bk.json.perfis.length, m: bk.json.mesas.length }));
  }
  if (!bk.json.state) throw new Error('Backup v4 perdeu a raiz compatível com o v3');

  await page.click('#backup-export-btn');
  await page.check('input[name="backup-escopo"][value="perfil"]');
  const bkUm = await baixar(() => page.click('#backup-export-go'));
  if (bkUm.json.perfis.length !== 1) throw new Error('Backup "só este personagem" levou ' + bkUm.json.perfis.length);

  const perfisAntes = await qtdPerfis();
  await page.setInputFiles('#backup-file-input', bk.caminho);
  await page.locator('#backup-import-dialog[open]').waitFor();
  if (!(await page.isVisible('#backup-apply-perfis'))) throw new Error('Backup com 2 personagens não sugeriu importar como personagens');
  await page.click('#backup-apply-perfis');
  if ((await qtdPerfis()) !== perfisAntes + 2) throw new Error('Importar personagens não criou as 2 cópias');

  const mesasAntes = await qtdMesas();
  await page.selectOption('#perfil-sel', '__gerenciar');
  await page.click('#perfis-aba-mesas');
  const pacote = await baixar(() => page.click('#mesas-pacote-export'));
  if (pacote.json.tipo !== 'pacote-mesa' || pacote.json.carteira) throw new Error('Pacote da Mesa levou dados do personagem');
  await page.setInputFiles('#mesas-pacote-file', pacote.caminho);
  await page.locator('#mesas-pacote-box').waitFor({ state: 'visible' });
  await page.click('#mesas-pacote-nova');
  if ((await qtdMesas()) !== mesasAntes + 1) throw new Error('Pacote da Mesa não criou a mesa nova');

  // Link do personagem: troca o clipboard por um gravador para ler o link gerado
  await page.click('#perfis-aba-perfis');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { window.__copiado = t; return Promise.resolve(); } } });
  });
  await page.locator('#perfis-lista .perfis-card', { hasText: 'Tharion' }).first().getByRole('button', { name: 'Link' }).click();
  await page.waitForFunction(() => !!window.__copiado, null, { timeout: 5000 });
  const linkPerfil = await page.evaluate(() => window.__copiado);
  if (!/[?]p=/.test(linkPerfil)) throw new Error('Link de personagem sem ?p=: ' + linkPerfil.slice(0, 80));
  await page.click('#perfis-close');

  const abaLink = await page.context().newPage();
  await abaLink.goto(linkPerfil);
  await abaLink.locator('#perfis-recebido').waitFor({ state: 'visible', timeout: 5000 });
  if (!(await abaLink.textContent('#perfis-recebido-meta')).includes('Tharion')) throw new Error('Link abriu sem o nome do Tharion');
  if (/[?&]p=/.test(abaLink.url())) throw new Error('O ?p= continuou na barra de endereço');
  const antesLink = await qtdPerfis(abaLink);
  await abaLink.click('#perfis-recebido-importar');
  if ((await qtdPerfis(abaLink)) !== antesLink + 1) throw new Error('Importar do link não criou o personagem');
  await abaLink.close();
  await page.reload();
  });

  // v9.0 Etapa 3: Modo Sessão sobrevive ao recarregar, registra descanso e vai para o Diário
  await runStage('sessao', async () => {
  await page.click('#forj-sessao-btn');
  const seloTxt = await page.textContent('#forj-sessao-selo');
  if (!/Sessão \d+ em andamento/.test(seloTxt)) throw new Error('Selo da sessão não apareceu: ' + seloTxt);
  await page.reload();
  if (!(await page.isVisible('#forj-sessao-selo'))) throw new Error('Sessão em andamento sumiu ao recarregar');
  await abrirFicha(page);
  await page.evaluate(() => { document.getElementById('carteira-details').open = true; });
  await page.fill('#carteira-delta-val', '37');
  await page.click('#carteira-add-btn');
  await page.evaluate(() => document.getElementById('forj-descanso-longo-btn').click());
  await fecharFicha(page);
  await page.click('#forj-sessao-btn');
  await page.locator('#sessao-dialog[open]').waitFor();
  await page.fill('#sessao-titulo', 'A ponte');
  await page.fill('#sessao-notas', 'Pagamos o barqueiro');
  const previa = await page.textContent('#sessao-previa');
  if (!/Ouro:\*\* \+37/.test(previa) || !/descanso longo/.test(previa) || !/barqueiro/.test(previa)) {
    throw new Error('Prévia da sessão incompleta: ' + previa);
  }
  await page.click('#sessao-salvar');
  if (await page.isVisible('#forj-sessao-selo')) throw new Error('Selo continuou depois de salvar no Diário');
  await page.click('#forj-diario-btn');
  await page.locator('#diario-dialog[open]').waitFor();
  if ((await page.locator('#diario-lista .diario-card').count()) !== 1) throw new Error('Diário não mostrou a sessão salva');
  await page.fill('#diario-busca', 'dragão inexistente');
  if ((await page.locator('#diario-lista .diario-card').count()) !== 0) throw new Error('Busca do Diário não filtrou');
  await page.fill('#diario-busca', 'barqueiro');
  if ((await page.locator('#diario-lista .diario-card').count()) !== 1) throw new Error('Busca do Diário não achou a nota');
  await page.setViewportSize({ width: 390, height: 844 });
  const vazaDiario = await page.evaluate(() => {
    const card = document.querySelector('#diario-dialog .nov-card');
    return card.scrollWidth - card.clientWidth;
  });
  if (vazaDiario > 2) throw new Error(`Diário vaza ${vazaDiario}px em 390px`);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.click('#diario-close');
  });

  // v9.0 Etapa 4: Arsenal (estado, carga, venda), Planejador de Downtime e Orçamento
  await runStage('arsenal', async () => {
  await abrirFicha(page);
  await page.evaluate(() => { document.getElementById('durabilidade-details').open = true; });
  await page.fill('#dur-item-nome', 'Martelo de Teste');
  await page.fill('#dur-item-peso', '40');
  await page.fill('#dur-item-origem', 'loot do ogro');
  await page.click('#dur-add-btn');
  const cardMartelo = page.locator('#dur-list .forj-card', { hasText: 'Martelo de Teste' });
  if (!(await cardMartelo.textContent()).includes('loot do ogro')) throw new Error('Arsenal não mostrou a origem');
  await page.fill('#arsenal-forca', '4');
  const cargaTxt = await page.textContent('#arsenal-carga-txt');
  if (!/de 30 kg/.test(cargaTxt) || !/acima da carga/.test(cargaTxt)) throw new Error('Carga do Arsenal errada: ' + cargaTxt);
  // v9.1: escolhe pelo menu do site, não pelo select escondido
  await cardMartelo.locator('.msel-btn').click();
  await cardMartelo.locator('.msel-op', { hasText: 'Guardado' }).click();
  const rotuloEstado = await page.locator('#dur-list .forj-card', { hasText: 'Martelo de Teste' }).locator('.msel-txt').textContent();
  if (rotuloEstado !== 'Guardado') throw new Error('Menu do Arsenal não atualizou o rótulo: ' + rotuloEstado);
  if (/acima da carga/.test(await page.textContent('#arsenal-carga-txt'))) throw new Error('Item guardado continuou pesando');
  const saldoAntesVenda = await page.evaluate(() => JSON.parse(localStorage.getItem('forjador-carteira-v1')));
  await cardMartelo.getByRole('button', { name: 'Vender' }).click();
  await cardMartelo.locator('.arsenal-venda-valor').fill('12');
  await cardMartelo.getByRole('button', { name: 'Confirmar venda' }).click();
  if (await page.locator('#dur-list .forj-card', { hasText: 'Martelo de Teste' }).count()) throw new Error('Item vendido continuou no Arsenal');
  const saldoDepoisVenda = await page.evaluate(() => JSON.parse(localStorage.getItem('forjador-carteira-v1')));
  const pc = (c) => c.po * 100 + c.pp * 10 + c.pc;
  if (pc(saldoDepoisVenda) - pc(saldoAntesVenda) !== 1200) throw new Error('Venda não entrou na Carteira');
  await fecharFicha(page);

  await page.evaluate(() => {
    localStorage.setItem('forjador-lista-v1', JSON.stringify([
      { id: 'pl1', oficina: 'arcano', nome: 'Anel de Teste', valor: 1, horas: 10, qtd: 1 },
      { id: 'pl2', oficina: 'arcano', nome: 'Capa de Teste', valor: 1, horas: 4, qtd: 1 }
    ]));
  });
  await page.reload();
  await page.click('#lista-planejar-btn');
  await page.locator('#downtime-dialog[open]').waitFor();
  await page.fill('#downtime-dias', '1');
  await page.fill('#downtime-horas', '8');
  if ((await page.locator('#downtime-fila .downtime-item').count()) !== 2) throw new Error('Fila do planejador incompleta');
  await page.locator('#downtime-fila .downtime-item', { hasText: 'Capa de Teste' }).getByRole('button', { name: /Subir/ }).click();
  const primeiro = await page.locator('#downtime-fila .downtime-item').first().textContent();
  if (!primeiro.includes('Capa de Teste') || !primeiro.includes('fica pronto')) throw new Error('Reordenar a fila não funcionou: ' + primeiro);
  await page.click('#downtime-aplicar');
  const listaAplicada = await page.evaluate(() => JSON.parse(localStorage.getItem('forjador-lista-v1')));
  const capa = listaAplicada.find((r) => r.id === 'pl2');
  const anel = listaAplicada.find((r) => r.id === 'pl1');
  if (!capa.feito || anel.feito || anel.horasFeitas !== 4) throw new Error('Aplicar dias errado: ' + JSON.stringify(listaAplicada));

  await page.click('#lista-orcamento-btn');
  await page.locator('#orcamento-dialog[open]').waitFor();
  await page.fill('#orcamento-cliente', 'Brann');
  const orcTxt = await page.textContent('#orcamento-previa');
  if (!/para Brann/.test(orcTxt) || !/Total/.test(orcTxt) || !/Sinal \(50%\)/.test(orcTxt)) throw new Error('Orçamento incompleto: ' + orcTxt);
  const [pngDl] = await Promise.all([page.waitForEvent('download'), page.click('#orcamento-png')]);
  if (!/^orcamento-brann\.png$/.test(pngDl.suggestedFilename())) throw new Error('Nome do PNG do orçamento: ' + pngDl.suggestedFilename());
  await page.setViewportSize({ width: 390, height: 844 });
  for (const dlg of ['#orcamento-dialog']) {
    const vaza = await page.evaluate((sel) => { const c = document.querySelector(sel + ' .nov-card'); return c.scrollWidth - c.clientWidth; }, dlg);
    if (vaza > 2) throw new Error(`${dlg} vaza ${vaza}px em 390px`);
  }
  await page.click('#orcamento-close');
  await page.click('#lista-planejar-btn');
  const vazaPlan = await page.evaluate(() => { const c = document.querySelector('#downtime-dialog .nov-card'); return c.scrollWidth - c.clientWidth; });
  if (vazaPlan > 2) throw new Error(`Planejador vaza ${vazaPlan}px em 390px`);
  await page.click('#downtime-close');
  await page.setViewportSize({ width: 1280, height: 900 });
  });

  // v9.0 Etapa 5: Ctrl+K, atalhos (?), Enciclopédia inteligente, Comparador A vs B e Cartão do Personagem
  await runStage('paleta', async () => {
  await page.click('body');
  await page.keyboard.press('Control+k');
  await page.locator('#paleta-dialog[open]').waitFor();
  await page.fill('#paleta-input', 'diario');
  const primeiroCmd = await page.locator('#paleta-lista .paleta-item').first().textContent();
  if (!/Diário/.test(primeiroCmd)) throw new Error('Paleta não achou o Diário: ' + primeiroCmd);
  await page.keyboard.press('Enter');
  await page.locator('#diario-dialog[open]').waitFor();
  await page.click('#diario-close');
  await page.click('body');
  await page.keyboard.press('Shift+?');
  await page.locator('#atalhos-dialog[open]').waitFor();
  await page.click('#atalhos-close');

  await page.click('#tab-forja');
  await page.click('#enciclo-open-btn');
  await page.locator('#enciclo-dialog[open]').waitFor();
  await page.click('#enc-flags [data-encflag="estoque"]');
  const contaEstoque = await page.textContent('#enc-count');
  if (!/^\d+ materia/.test(contaEstoque)) throw new Error('Filtro Tenho no Estoque quebrou: ' + contaEstoque);
  await page.click('#enc-flags [data-encflag="carteira"]');
  await page.click('#enciclo-close');

  await page.evaluate(() => { document.getElementById('comparar-details').open = true; });
  await page.click('#comp-proj-salvar');
  if (!/^A: /.test(await page.textContent('#comp-proj-badge'))) throw new Error('Projeto A não foi salvo');
  if ((await page.locator('#comp-proj-corpo tr').count()) !== 9) throw new Error('Tabela A vs B incompleta');
  const projSalvo = await page.evaluate(() => !!localStorage.getItem('forjador-projeto-a-v1'));
  if (!projSalvo) throw new Error('Projeto A não foi para o localStorage');

  await page.keyboard.press('Control+k');
  await page.fill('#paleta-input', 'cartao png do personagem');
  await page.keyboard.press('Enter');
  await page.locator('#cartao-perfil-dialog[open]').waitFor();
  const [cartaoDl] = await Promise.all([page.waitForEvent('download'), page.click('#cartao-perfil-baixar')]);
  if (!/^personagem-.+\.png$/.test(cartaoDl.suggestedFilename())) throw new Error('Nome do PNG do personagem: ' + cartaoDl.suggestedFilename());
  await page.setViewportSize({ width: 390, height: 844 });
  const vazaCartao = await page.evaluate(() => { const c = document.querySelector('#cartao-perfil-dialog .nov-card'); return c.scrollWidth - c.clientWidth; });
  if (vazaCartao > 2) throw new Error(`Cartão do personagem vaza ${vazaCartao}px em 390px`);
  await page.click('#cartao-perfil-close');
  await page.keyboard.press('Control+k');
  const vazaPaleta = await page.evaluate(() => { const c = document.querySelector('#paleta-dialog .nov-card'); return c.scrollWidth - c.clientWidth; });
  if (vazaPaleta > 2) throw new Error(`Paleta vaza ${vazaPaleta}px em 390px`);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1280, height: 900 });
  });

  // v9.3: Ponte Bancada Multiversal (exportar/importar pacote Cozinheiro) + Transferência entre Personagens com Desfazer
  await runStage('ponte', async () => {
  // Garante saldo e 2 personagens quando roda isolado via --only=ponte
  await page.evaluate(() => {
    const idx = JSON.parse(localStorage.getItem('forjador-indice-v1') || 'null');
    if (idx && idx.perfis.length < 2) {
      idx.perfis.push({ id: 'p_ponte_dest', mesaId: idx.mesaAtivaId, nome: 'Bardo Teste', cor: 'safira', nivel: 3, arquetipo: 'geral', criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString() });
      localStorage.setItem('forjador-indice-v1', JSON.stringify(idx));
    }
    const cart = JSON.parse(localStorage.getItem('forjador-carteira-v1') || '{"po":0,"pp":0,"pc":0,"hist":[]}');
    if ((cart.po || 0) < 50) {
      cart.po = 100;
      localStorage.setItem('forjador-carteira-v1', JSON.stringify(cart));
    }
  });
  await page.reload();

  // Exportar e importar pacote bancada-pacote-v1 vindo do Cozinheiro
  await page.click('#diag-open-btn');
  await page.locator('#diag-dialog[open]').waitFor();
  const [ponteDl] = await Promise.all([page.waitForEvent('download'), page.click('#ponte-export-btn')]);
  const ponteJson = JSON.parse(fs.readFileSync(await ponteDl.path(), 'utf8'));
  if (ponteJson.tipo !== 'bancada-pacote-v1' || ponteJson.origem !== 'forjador') {
    throw new Error('Pacote Bancada exportado inválido: ' + JSON.stringify(ponteJson));
  }
  const lerSaldoPo = () => page.evaluate(() => {
    const raw = localStorage.getItem('forjador-carteira-v1');
    return raw ? (JSON.parse(raw).po || 0) : 0;
  });
  const saldoAntesPonte = await lerSaldoPo();
  const pctCoz = JSON.stringify({
    tipo: 'bancada-pacote-v1',
    v: 1,
    origem: 'cozinheiro',
    carteira: { po: 25, pp: 0, pc: 0 },
    estoqueRamos: { verde: 3 },
    regrasEconomia: { artesaoDescPct: 20, multEconomia: 1 }
  });
  await page.locator('#ponte-file-input').setInputFiles({
    name: 'bancada-cozinheiro.json',
    mimeType: 'application/json',
    buffer: Buffer.from(pctCoz, 'utf8')
  });
  await page.locator('#ponte-preview-box').waitFor({ state: 'visible' });
  await page.click('#ponte-apply-merge');
  const saldoDepoisPonte = await lerSaldoPo();
  if (saldoDepoisPonte !== saldoAntesPonte + 25) {
    throw new Error(`Ponte Bancada merge falhou: ${saldoAntesPonte} -> ${saldoDepoisPonte}`);
  }
  await page.click('#toast-undo');
  const saldoUndoPonte = await lerSaldoPo();
  if (saldoUndoPonte !== saldoAntesPonte) {
    throw new Error(`Desfazer da Ponte Bancada falhou: ${saldoUndoPonte} !== ${saldoAntesPonte}`);
  }
  await page.click('#diag-close');

  // Transferência entre personagens locais com Desfazer
  await page.selectOption('#perfil-sel', '__gerenciar');
  await page.locator('#perfis-dialog[open]').waitFor();
  await page.locator('#perfis-transf-box').waitFor({ state: 'visible' });
  await page.fill('#transf-ouro-input', '20');
  await page.click('#transf-go-btn');
  const saldoPosTransf = await lerSaldoPo();
  if (saldoPosTransf !== saldoAntesPonte - 20) {
    throw new Error(`Transferência entre personagens falhou: ${saldoAntesPonte} -> ${saldoPosTransf}`);
  }
  await page.click('#toast-undo');
  const saldoUndoTransf = await lerSaldoPo();
  if (saldoUndoTransf !== saldoAntesPonte) {
    throw new Error(`Desfazer da transferência falhou: ${saldoUndoTransf} !== ${saldoAntesPonte}`);
  }
  await page.click('#perfis-close');
  });

  // v9.4: Macros Roll20/Foundry no Cartão PNG, Estatísticas da Oficina e Folha de Impressão limpa
  await runStage('v94', async () => {
  await page.click('#tab-forja');
  await page.fill('#pde', '15');
  await abrirMais('#cartao-item-btn');
  if (!(await page.locator('#cartao-item-btn').isVisible())) {
    await page.locator('#materials-wrap input').first().click();
    await page.locator('#materials-wrap input').first().fill('Ferro');
    await page.locator('#materials-wrap [role="option"]').first().click();
  }
  await page.click('#cartao-item-btn');
  await page.locator('#cartao-dialog[open]').waitFor();
  await page.evaluate(() => {
    window.__copiados = [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (t) => { window.__copiados.push(t); return Promise.resolve(); } }
    });
  });
  await page.click('#cartao-macro-roll20-btn');
  await page.click('#cartao-macro-foundry-btn');
  const macrosCop = await page.evaluate(() => window.__copiados);
  if (macrosCop.length < 2 || !macrosCop[0].startsWith('&{template:default}') || !macrosCop[1].startsWith('ChatMessage.create(')) {
    throw new Error('Macros VTT no Cartão PNG falharam: ' + JSON.stringify(macrosCop));
  }
  await page.click('#cartao-close');

  await abrirFicha(page);
  await page.evaluate(() => {
    window.__printed = false;
    window.print = () => { window.__printed = true; };
    document.getElementById('estat-oficina-details').open = true;
  });
  const estatCards = await page.locator('#estat-oficina-body .estat-card').count();
  if (estatCards < 8) throw new Error('Estatísticas da Oficina incompletas: ' + estatCards);
  await page.click('#ficha-print-btn');
  const printState = await page.evaluate(() => ({
    printed: window.__printed,
    html: document.getElementById('print-sheet').innerHTML
  }));
  if (!printState.printed || !/Ficha da Oficina/.test(printState.html)) {
    throw new Error('Folha limpa de impressão não foi gerada: ' + JSON.stringify(printState));
  }
  await fecharFicha(page);
  });

  // v9.5: Modo Embutido (?embed=1) e protocolo postMessage (bancada:tema e bancada:abrir-aba)
  await runStage('embed', async () => {
  const embedPage = await context.newPage();
  await embedPage.goto(fileUrl + '?embed=1');
  const dataEmbed = await embedPage.evaluate(() => document.documentElement.getAttribute('data-embed'));
  if (dataEmbed !== '1') throw new Error('Modo ?embed=1 não ativou data-embed="1"');
  const novVis = await embedPage.locator('#novidades-btn').isVisible();
  if (novVis) throw new Error('Botão Novidades continuou visível em ?embed=1');
  await embedPage.evaluate(() => {
    window.postMessage({ tipo: 'bancada:tema', tema: 'light' }, '*');
    window.postMessage({ tipo: 'bancada:abrir-aba', aba: 'herbalismo' }, '*');
  });
  await embedPage.waitForTimeout(100);
  const embedState = await embedPage.evaluate(() => ({
    tema: document.documentElement.getAttribute('data-theme'),
    ofi: document.documentElement.getAttribute('data-oficina')
  }));
  if (embedState.tema !== 'light' || embedState.ofi !== 'herbalismo') {
    throw new Error('postMessage em ?embed=1 falhou: ' + JSON.stringify(embedState));
  }
  await embedPage.close();
  });

  // v9.6: Modo Editor do Catálogo (toggle na Mesa -> lápis na Enciclopédia -> modal polido -> restaurar livro)
  await runStage('editor', async () => {
  await page.selectOption('#perfil-sel', '__gerenciar');
  await page.locator('#perfis-dialog[open]').waitFor();
  await page.click('#perfis-aba-mesas');
  await page.locator('#editor-catalogo-details > summary').click();
  // Liga o Modo Editor na aba Mesas
  await page.click('#ed-mode-switch');
  const pillTxt = await page.textContent('#ed-mode-pill');
  if (pillTxt !== 'Ativo') throw new Error('Toggle do Modo Editor não ativou: ' + pillTxt);
  // Abre a Enciclopédia direto pelo botão
  await page.click('#ed-open-enc-btn');
  await page.locator('#enciclo-dialog[open]').waitFor();
  const bannerVis = await page.locator('#enc-editor-banner').isVisible();
  if (!bannerVis) throw new Error('Banner do Modo Editor não apareceu na Enciclopédia');
  await page.locator('#enc-grid .enc-card', { hasText: 'Mithral' }).locator('.ed-pencil-btn').click();
  await page.locator('#editor-item-dialog[open]').waitFor();
  await page.fill('#ed-mat-mult', '250');
  await page.fill('#ed-mat-vant', 'Brilha perto de fadas');
  await page.fill('#ed-mat-desv', 'Atrai dragões');
  await page.click('#ed-save-btn');
  await page.waitForFunction(() => !document.getElementById('editor-item-dialog').open);
  const mithralCardTxt = await page.locator('#enc-grid .enc-card', { hasText: 'Mithral' }).innerText();
  if (!mithralCardTxt.includes('×250') || !/editado/i.test(mithralCardTxt) || !mithralCardTxt.includes('Brilha perto de fadas')) {
    throw new Error('Enciclopédia não refletiu edição em Mithral: ' + mithralCardTxt);
  }
  // Restaura ao padrão do livro pelo próprio modal polido
  await page.locator('#enc-grid .enc-card', { hasText: 'Mithral' }).locator('.ed-pencil-btn').click();
  await page.locator('#editor-item-dialog[open]').waitFor();
  await page.click('#ed-reset-item-btn');
  await page.waitForFunction(() => !document.getElementById('editor-item-dialog').open);
  const mithralRestTxt = await page.locator('#enc-grid .enc-card', { hasText: 'Mithral' }).innerText();
  if (!mithralRestTxt.includes('×175')) throw new Error('Restaurar padrão do livro falhou: ' + mithralRestTxt);
  // Desliga Modo Editor pelo banner
  await page.click('#enc-editor-off-btn');
  const pencilAfterOff = await page.locator('#enc-grid .ed-pencil-btn').count();
  if (pencilAfterOff !== 0) throw new Error('Lápis continuou aparecendo após desligar Modo Editor');
  await page.keyboard.press('Escape');
  });

  // v9.6: Caderno formatado (barra B/I/lista, Enter inteligente em tópicos e Visualizar/Editar)
  await runStage('notas', async () => {
  await abrirFicha(page);
  const detOpen = await page.locator('#notas-oficina-details').evaluate((el) => el.open);
  if (!detOpen) await page.locator('#notas-oficina-details > summary').click();
  await page.locator('#notas-texto').fill('Item 1');
  await page.locator('#notas-toolbar [data-nota-fmt="ul"]').click();
  await page.locator('#notas-texto').press('End');
  await page.locator('#notas-texto').press('Enter');
  await page.locator('#notas-texto').type('Item 2 ');
  await page.locator('#notas-toolbar [data-nota-fmt="bold"]').click();
  await page.locator('#notas-texto').press('End');
  await page.locator('#notas-texto').type(' ');
  await page.locator('#notas-toolbar [data-nota-fmt="italic"]').click();
  await page.click('#notas-preview-btn');
  const prevHtml = await page.locator('#notas-preview').innerHTML();
  if (!/<ul>/.test(prevHtml) || !/Item 1/.test(prevHtml) || !/<strong>negrito<\/strong>/.test(prevHtml) || !/<em>itálico<\/em>/.test(prevHtml)) {
    throw new Error('Pré-visualização formatada do Caderno falhou: ' + prevHtml);
  }
  await page.click('#notas-preview-btn');
  const taVisible = await page.locator('#notas-texto').isVisible();
  if (!taVisible) throw new Error('Voltar para Editar no Caderno não reexibiu o textarea');

  // v9.6: Ficha de Efeitos longa em card do Arsenal (ex.: Miragem)
  const arsOpen = await page.locator('#durabilidade-details').evaluate((el) => el.open);
  if (!arsOpen) await page.locator('#durabilidade-details > summary').click();
  await page.locator('#dur-item-nome').fill('Miragem');
  await page.locator('#dur-add-btn').click();
  await page.locator('#dur-list .forj-card', { hasText: 'Miragem' }).locator('button', { hasText: 'Efeitos' }).click();
  await page.locator('#arsenal-efeitos-dialog[open]').waitFor();
  const textoMiragem = '# Miragem\n\n*Revólver mágico — Requer sintonia*\n\n**Dano:** 3d8 perfurante\n\n# Mira Suspensa\n\n• Primeiro acerto causa +1d8 psíquico.\n• Ignora meia cobertura.';
  await page.locator('#arsenal-ef-texto').fill(textoMiragem);
  await page.click('#arsenal-ef-save-btn');
  const efPrevHtml = await page.locator('#arsenal-ef-preview').innerHTML();
  if (!/<h3>Miragem<\/h3>/.test(efPrevHtml) || !/<em>Revólver mágico/.test(efPrevHtml) || !/<strong>Dano:<\/strong>/.test(efPrevHtml) || !/<ul><li>Primeiro acerto/.test(efPrevHtml)) {
    throw new Error('Ficha de efeitos do Arsenal não renderizou formatada: ' + efPrevHtml);
  }
  await page.click('#arsenal-ef-close');
  const btnVerEf = await page.locator('#dur-list .forj-card', { hasText: 'Miragem' }).locator('button', { hasText: 'Ver efeitos' }).count();
  if (btnVerEf < 1) throw new Error('Botão do card do Arsenal não mudou para Ver efeitos após salvar');
  await fecharFicha(page);
  });

  // Dados: rolar no app preenche o campo e copia o resultado para o Discord
  await runStage('dados', async () => {
  await page.evaluate(() => { window._copiado = ''; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { window._copiado = t; return Promise.resolve(); } } }); });
  await abrirFicha(page);
  await page.evaluate(() => { document.getElementById('carteira-details').open = true; });
  await page.click('#tb-rolar');
  const tbV = Number(await page.inputValue('#tb-ganho-input'));
  if (!(tbV >= 1)) throw new Error('Rolar o Trabalho Braçal não preencheu o campo: ' + tbV);
  await page.waitForFunction(() => window._copiado);
  const tbTxt = await page.evaluate(() => window._copiado);
  if (!/^🎲 \*\*Trabalho Braçal\*\*: \d+d100 .*= \*\*\d+\*\*$/.test(tbTxt)) throw new Error('Texto copiado do Trabalho Braçal: ' + tbTxt);
  await page.locator('#tb-ganho-input').fill('');
  await fecharFicha(page);
  // Pólvora: o rendimento (1d4) rolado vai para o estoque
  await page.click('#tab-bombas');
  await page.click('[data-bmtipo="polvora"]');
  await page.click('#bm-polv-wrap input');
  await page.fill('#bm-polv-wrap input', 'refinada');
  await page.keyboard.press('Enter');
  await page.locator('#bm-rende').waitFor({ state: 'visible' });
  const estoque = () => page.evaluate(() => Number(localStorage.getItem('forjador-polvora-estoque-v1') || 0));
  const antes = await estoque();
  await page.evaluate(() => { window._copiado = ''; });
  await page.click('#bm-rende-rolar');
  const rv = Number(await page.inputValue('#bm-rende-val'));
  if (!(rv >= 1 && rv <= 4)) throw new Error('Rendimento de 1d4 fora da faixa: ' + rv);
  await page.waitForFunction(() => window._copiado);
  await page.click('#bm-rende-somar');
  const depois = await estoque();
  if (depois !== antes + rv) throw new Error('Rendimento não foi para o estoque de pólvora: ' + antes + ' + ' + rv + ' → ' + depois);
  await page.click('#toast-undo');
  await page.click('#tab-forja');
  if (await page.locator('#bm-rende').isVisible()) throw new Error('Linha de rendimento ficou na Forja');
  });

  // Auditoria mobile 390px sem overflow horizontal nas 4 abas
  await runStage('mobile', async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const tabId of ['#tab-forja', '#tab-arcano', '#tab-bombas', '#tab-herbalismo']) {
    await page.click(tabId);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 2) {
      const culprits = await page.evaluate(() => {
        const cw = document.documentElement.clientWidth;
        return Array.from(document.querySelectorAll('*'))
          .filter((el) => { const r = el.getBoundingClientRect(); return r.right > cw + 2 && r.width > 0 && r.height > 0; })
          .slice(0, 8)
          .map((el) => `${el.tagName}#${el.id}.${String(el.className || '').replace(/\s+/g, '.')}(right=${Math.round(el.getBoundingClientRect().right)})`);
      });
      throw new Error(`Overflow horizontal de ${overflow}px em 390px na aba ${tabId}: ${culprits.join(', ')}`);
    }
  }
  });

  if (errors.length) {
    throw new Error('Erros no console/página: ' + errors.join(' | '));
  }
  console.log(`E2E OK — ${rodados.length} blocos (${rodados.join(', ')}) verificados com 0 erros.`);
  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
