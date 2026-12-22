const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function openFireworks(browser, options = {}) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, ...options });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  // A manual frame clock keeps the timeline checks deterministic.
  await page.addInitScript(() => {
    let id = 0, now = 0;
    window.pendingFrames = new Map();
    window.requestAnimationFrame = callback => { pendingFrames.set(++id, callback); return id; };
    window.cancelAnimationFrame = key => pendingFrames.delete(key);
    window.advance = seconds => {
      for (let step = 0; step < Math.round(seconds * 50); step++) {
        now += 20;
        const callbacks = [...pendingFrames.values()];
        pendingFrames.clear();
        callbacks.forEach(callback => callback(now));
      }
    };
  });
  await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
  await page.waitForFunction(() => window.app?.themeManager.current, null, { polling: 50 });
  await page.locator('.award-theme-select').first().selectOption('fireworks');
  await page.evaluate(() => {
    app.awards[0].category = '創新組';
    app.awards[0].team = '一支名稱非常非常長而且還要繼續延伸下去的星際探索與煙火研究聯合隊伍 International Skyline Team';
  });
  await page.locator('.test-award-btn').first().click();
  await page.waitForFunction(() => app.themeManager.current.id === 'fireworks' && document.querySelector('#stage').getAttribute('aria-busy') === 'false', null, { polling: 50 });
  return { page, errors };
}

const phase = page => page.locator('[data-theme="fireworks"]').getAttribute('data-phase');
const inView = (page, selector) => page.locator(selector).evaluate(el => {
  const box = el.getBoundingClientRect();
  return box.bottom > 0 && box.top < innerHeight;
});

test('fireworks waits, lights the fuse, climbs above the city, and reveals the winner', { timeout: 45000 }, async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const { page, errors } = await openFireworks(browser);
    await page.evaluate(() => advance(3));
    assert.equal(await phase(page), 'waiting');
    assert.equal(await page.locator('.fw-result').isVisible(), false);
    assert.equal(await inView(page, '.fw-clawd image'), true);
    assert.equal(await inView(page, '.fw-moon > g'), false);

    await page.keyboard.press('Space');
    await page.evaluate(() => advance(1));
    assert.equal(await phase(page), 'fuse');
    await page.evaluate(() => advance(2.2));
    assert.equal(await phase(page), 'climb');
    assert.equal(await page.locator('.fw-result').isVisible(), false);
    await page.evaluate(() => advance(1.4));
    // At the apex only the moon and Taipei 101 remain.
    for (const selector of ['.fw-clawd image', '.fw-near > path:last-of-type']) assert.equal(await inView(page, selector), false);
    assert(await page.locator('.fw-far > path').evaluateAll(paths => paths.every(el => el.getBoundingClientRect().top >= innerHeight)));
    assert.equal(await inView(page, '.fw-moon > g'), true);
    assert(await page.locator('.fw-beacon').evaluate(el => el.getBoundingClientRect().top > 0));

    await page.evaluate(() => advance(1.6));
    assert.equal(await phase(page), 'burst');
    assert.equal(await page.locator('.fw-result').isVisible(), true);
    assert.equal(await page.locator('.fw-rocket').isVisible(), false);
    assert.match(await page.locator('.fw-team').textContent(), /International Skyline Team$/);
    assert(await page.locator('.fw-team').evaluate(el => el.scrollWidth <= el.clientWidth + 1 && el.offsetHeight <= innerHeight * .27));
    assert(await page.evaluate(() => document.querySelector('.fw-header').getBoundingClientRect().bottom < document.querySelector('.fw-result').getBoundingClientRect().top));

    await page.evaluate(() => app.themeManager.update({ category: '下一組', team: '下一隊' }));
    assert.equal(await phase(page), 'waiting');
    assert.equal(await page.locator('.fw-result').isVisible(), false);
    await page.evaluate(() => app.themeManager.setVisible(false));
    assert.equal(await page.evaluate(() => pendingFrames.size), 0);
    await page.evaluate(() => app.themeManager.setVisible(true));
    assert.equal(await page.evaluate(() => pendingFrames.size), 1);
    await page.evaluate(() => app.themeManager.destroy());
    assert.equal(await page.evaluate(() => pendingFrames.size), 0);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('fireworks shows the winner at once with reduced motion', { timeout: 30000 }, async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const { page, errors } = await openFireworks(browser, { reducedMotion: 'reduce' });
    assert.equal(await phase(page), 'waiting');
    await page.keyboard.press('Space');
    assert.equal(await phase(page), 'burst');
    assert.equal(await page.locator('.fw-result').evaluate(el => getComputedStyle(el).opacity), '1');
    assert.equal(await page.evaluate(() => pendingFrames.size), 0);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});
