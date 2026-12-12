// Run from prototype/ against the isolated release build of unity-web-probe.
import assert from 'node:assert/strict';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const build = resolve('../unity-web-probe/Build/Web');
const output = 'qa-results/unity-web';
await access(resolve(build, 'index.html'));
await mkdir(output, { recursive: true });
const server = await preview({
  configFile: false, base: './', build: { outDir: build },
  preview: { host: '127.0.0.1', port: 0 }
});
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/';
const samples = [];

async function measure(device, round) {
  const mobile = device === 'mobile';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 960, height: 600 },
      isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 40, downloadThroughput: 1250000, uploadThroughput: 625000
    });
    if (mobile) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.body.dataset.door === 'closed' || !document.querySelector('#retry').hidden,
      null, { timeout: 150000 });
    assert.equal(await page.locator('#retry').isVisible(), false, 'Unity failed to start');
    const timing = await page.evaluate(() => {
      const firstFrameMs = performance.getEntriesByName('trial:ready')[0].startTime;
      const firstByteMs = performance.getEntriesByType('navigation')[0].responseStart;
      const resources = performance.getEntriesByType('resource').filter(entry => entry.responseEnd <= firstFrameMs);
      return {
        firstFrameMs, firstByteMs, afterHtmlMs: firstFrameMs - firstByteMs,
        encodedResourceBytes: resources.reduce((sum, entry) => sum + entry.encodedBodySize, 0),
        wasmCapacityBytes: Number(document.body.dataset.wasmBytes)
      };
    });
    assert(timing.wasmCapacityBytes > 0);
    const action = page.locator('#action');
    const canvas = page.locator('#unity-canvas');
    assert.match(await action.innerText(), /開門/);
    const waitForDoor = state => page.waitForFunction(expected => document.body.dataset.door === expected,
      state, { timeout: 7000 });
    // Only compare the part of the canvas clear of the status bar and the heading.
    const { width, height } = page.viewportSize();
    const clip = { x: width / 2 - 70, y: height / 2 - 80, width: 140, height: 160 };
    // A wall tap must leave the latch alone. Allow Unity to process the raycast.
    const wall = { position: { x: 4, y: height / 2 } };
    if (mobile) await canvas.tap(wall);
    else await canvas.click(wall);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await page.locator('body').getAttribute('data-door'), 'closed');
    const before = await page.screenshot({ clip });
    if (mobile) await canvas.tap();
    else await canvas.click();
    await waitForDoor('moving');
    await page.keyboard.press('KeyE');
    await waitForDoor('open');
    assert(!before.equals(await page.screenshot({ clip })), 'The door did not visibly move');
    if (round === 1) await page.screenshot({ path: output + '/' + device + '-open.png' });
    if (mobile) await action.tap();
    else await page.keyboard.press('KeyE');
    await waitForDoor('closed');
    assert.deepEqual(errors, []);
    return { device, round, ...timing };
  } finally {
    await browser.close();
  }
}

try {
  for (let round = 1; round <= 4; round++) {
    for (const device of ['desktop', 'mobile']) {
      samples.push(await measure(device, round));
      await writeFile(output + '/openings.json', JSON.stringify(samples, null, 2));
    }
  }
} finally {
  await server.close();
}
