import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';

const output = process.argv[2] || 'qa-results/night-journal';
await mkdir(output, { recursive: true });
const server = await preview({ preview: { host: '127.0.0.1', port: 4229, strictPort: true } });
let browser;
try {
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const muralResponse = page.waitForResponse(response => response.url().endsWith('/patrol-ridge.webp'));
  await page.goto('http://127.0.0.1:4229/?qa=story&identity=LI');
  assert.equal((await muralResponse).status(), 200);
  await page.waitForFunction(() => window.__storyQA?.controller.enabled && !document.querySelector('#asset-loading-mask'));
  await page.screenshot({ path: output + '/316-door.png' });
  // Check native form navigation before the canvas captures the mouse.
  await page.locator('#quality-settings summary').click();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'SELECT');
  await page.locator('#quality-settings summary').click();
  await page.locator('#canvas-container canvas').click();
  await page.keyboard.press('Tab');
  const journal = page.locator('#journal-modal');
  await journal.waitFor({ state: 'visible', timeout: 4000 });
  assert.match(await journal.innerText(), /還沒有/);
  assert.equal(await page.evaluate(() => window.__storyQA.controller.enabled), false);
  await page.keyboard.press('Escape');
  await journal.waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => window.__storyQA.controller.enabled), true);
  // Aim the camera, then walk from the door using native W and the real collision controller.
  await page.evaluate(() => {
    const q = window.__storyQA;
    q.lookAt([22, q.controller.position.y, q.controller.position.z]);
  });
  await page.keyboard.down('w');
  const approached = await page.evaluate(() => {
    const c = window.__storyQA.controller;
    for (let i = 0; i < 720 && c.position.x < 17.8; i++) c.update(1/60);
    return c.position.x;
  });
  await page.keyboard.up('w');
  assert.ok(approached >= 17.8, 'unobstructed walk from 316 to the patrol station');
  const station = await page.evaluate(() => {
    const q = window.__storyQA, z = q.worldRouter.activeZoneInstance;
    const mesh = z.spareKeyMesh;
    return q.lookAt(mesh.position.toArray()).current;
  });
  assert.equal(station, '316_SPARE_KEY');
  await page.keyboard.press('e');
  await page.waitForFunction(() => window.__storyQA.identityManager.runSave.evidence['patrol:spare-key']);
  // Reload without the forced identity, as an ordinary returning player would.
  await page.goto('http://127.0.0.1:4229/?qa=story');
  await page.waitForFunction(() => window.__storyQA?.controller.enabled && !document.querySelector('#asset-loading-mask'));
  await page.keyboard.press('Tab');
  await journal.waitFor({ state: 'visible' });
  assert.match(await journal.innerText(), /查哨點｜拿到鑰匙/);
  await page.screenshot({ path: output + '/field-notes.png' });
  await page.locator('#btn-close-journal').click();
  await journal.waitFor({ state: 'hidden' });
  const sign = await page.evaluate(() => {
    const q = window.__storyQA;
    const landmark = q.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('PatrolRidgeMural');
    if (!landmark) return false;
    q.controller.teleport(16.7, 1.7, 0);
    q.lookAt(landmark.position.toArray());
    return true;
  });
  assert.ok(sign, 'patrol landmark exists on the 3F route');
  await page.screenshot({ path: output + '/patrol-gallery.png' });
  const windowColor = await page.evaluate(() => {
    const q = window.__storyQA, z = q.worldRouter.activeZoneInstance;
    const mural = z.zoneGroup.getObjectByName('PatrolRidgeMural');
    const ctx = mural.material.map.image.getContext('2d');
    const sample = () => ctx.getImageData(639, 210, 1, 1).data[0];
    const before = sample(), seed = q.identityManager.runSave.runSeed;
    q.gameState.setGameTime('21:17');
    z.syncStoryState();
    return { before, after: sample(), sameRun: seed === q.identityManager.runSave.runSeed };
  });
  assert.ok(windowColor.before > windowColor.after + 55 && windowColor.sameRun, 'the painted window goes dark on the late shift');
  await page.screenshot({ path: output + '/patrol-gallery-late.png' });
  assert.equal(await journal.isVisible(), false);
  assert.deepEqual(errors, []);
  console.log('PASS 316 entry, journal keyboard, input restoration, saved evidence and patrol landmark.');
} finally {
  await browser?.close();
  await server.close();
}
