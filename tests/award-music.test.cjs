const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

test('each award keeps its own music and automatic music follows the stage theme', { timeout: 30000 }, async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://fonts.googleapis.com/**', route => route.abort());
    const ready = () => page.waitForFunction(() => window.app?.themeManager.current);
    await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    await ready();
    // Lists saved before this setting existed, or naming a removed track, use automatic music.
    await page.evaluate(() => localStorage.setItem('award_ceremony_data', JSON.stringify([
      { id: '1', category: 'A', team: '一', themeId: 'fireworks' },
      { id: '2', category: 'B', team: '二', themeId: 'neon', musicId: 'removed' },
      { id: '3', category: 'C', team: '三', themeId: 'fireworks' },
    ])));
    await page.reload();
    await ready();
    const selects = page.locator('.award-music-select');
    const values = () => selects.evaluateAll(items => items.map(item => item.value));
    assert.deepEqual(await values(), ['auto', 'auto', 'auto']);
    await selects.nth(2).selectOption('triomphe-eclatant');
    await page.reload();
    await ready();
    assert.deepEqual(await values(), ['auto', 'auto', 'triomphe-eclatant']);

    const expected = ['night-sky-fireworks', 'triomphe-eclatant', 'triomphe-eclatant'];
    for (const [index, track] of expected.entries()) {
      await page.locator('.test-award-btn').nth(index).click();
      await page.waitForFunction(() => app.music.active);
      assert.equal(await page.locator('audio').getAttribute('src'), `assets/audio/${track}.mp3`);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !app.music.active);
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});
