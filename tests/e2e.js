'use strict';
// Teste ponta a ponta (Playwright) da Calculadora do Forjador.
// Rode via skill/playwright ou com Playwright instalado: node tests/e2e.js
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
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
  await page.locator('#enciclo-open-btn').click();
  await page.locator('#enc-funcao').selectOption('armadura');
  await page.locator('#enc-flags [data-encflag="leve"]').click();
  const mithralCard = page.locator('#enc-grid .enc-card', { hasText: 'Mithral' }).first();
  await mithralCard.getByRole('button', { name: /Receita/ }).click();
  await mithralCard.getByRole('button', { name: 'Usar na Forja' }).click();

  await page.locator('#receitas-descobertas-details > summary').click();
  const recBadge = await page.locator('#receitas-desc-badge').textContent();
  if (!recBadge.startsWith('1/')) throw new Error('Receita rara não sincronizou: ' + recBadge);

  // 2) Forja + Estoque (Forjar + Pagar) + Carteira + Desfazer
  await page.locator('#equip-wrap input').click();
  await page.locator('#equip-wrap input').fill('Espada Longa');
  await page.locator('#equip-wrap [role="option"]').first().click();
  await page.locator('#materials-wrap input').first().click();
  await page.locator('#materials-wrap input').first().fill('Ferro');
  await page.locator('#materials-wrap [role="option"]').first().click();

  await page.locator('#carteira-details > summary').click();
  await page.locator('#carteira-delta-val').fill('100');
  await page.locator('#carteira-add-btn').click();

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
  await page.locator('#durabilidade-details > summary').click();
  await page.locator('#dur-import-forja-btn').click();
  await page.locator('#dur-list').getByRole('button', { name: '↓ Desgastar' }).click();
  const durBadge = await page.locator('#dur-list .dur-badge').first().textContent();
  if (durBadge !== 'd4 / d6') throw new Error('Durabilidade inesperada: ' + durBadge);

  await page.locator('#perfil-nivel').fill('7');
  await page.locator('#perfil-arquetipo').selectOption('arcano');
  await page.locator('#forj-eco-details > summary').click();
  const firstDot = page.locator('#forj-eco-body .forj-uso-dot').first();
  await firstDot.click();
  await page.locator('#forj-descanso-longo-btn').click();
  const stillUsed = await firstDot.evaluate((el) => el.classList.contains('is-used'));
  if (stillUsed) throw new Error('Descanso longo não resetou os usos');

  // 4) Cartão PNG (6 estilos e canvas 2x HD)
  await page.locator('#cartao-item-btn').click();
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
  await page.locator('#herbal-estoque-details > summary').click();
  await page.locator('#herbal-comprar-carteira-btn').click();
  const cartHerb = await page.locator('#carteira-badge').textContent();
  if (cartHerb !== '84 PO') throw new Error('Comprar ramos pela Carteira falhou: ' + cartHerb);

  if (errors.length) {
    throw new Error('Erros no console/página: ' + errors.join(' | '));
  }
  console.log('E2E v8.1 OK — 5 fluxos verificados com 0 erros.');
  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
