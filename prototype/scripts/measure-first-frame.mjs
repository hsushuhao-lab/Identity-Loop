import { chromium } from 'playwright';
import { preview } from 'vite';
import { writeFile } from 'node:fs/promises';

// Independent cold caches, equal bandwidth and latency for every identity.
const [output, base] = process.argv.slice(2);
const server = base ? null : await preview({preview:{host:'127.0.0.1',port:4251,strictPort:true}});
const browser = await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const samples = [];
try {
  for (const identity of ['LI','ZHANG','ZHOU','CHEN']) {
    const page = await browser.newPage({viewport:{width:960,height:600}});
    const session = await page.context().newCDPSession(page);
    await session.send('Network.enable');
    await session.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:1250000,uploadThroughput:625000});
    await page.addInitScript(() => {
      let seen = false;
      const observer = new MutationObserver(() => {
        if (document.getElementById('asset-loading-mask')) seen = true;
        else if (seen) {
          observer.disconnect();
          requestAnimationFrame(() => requestAnimationFrame(() => {
            window.firstGameFrame = performance.now();
          }));
        }
      });
      observer.observe(document,{childList:true,subtree:true});
    });
    await page.goto((base || 'http://127.0.0.1:4251/')+'?qa=story&identity='+identity,{waitUntil:'domcontentloaded',timeout:120000});
    await page.waitForFunction(() => window.firstGameFrame && window.worldRouter?.activeZoneInstance,null,{timeout:120000});
    const sample = await page.evaluate(() => ({
      zone:window.worldRouter.activeZoneId,
      firstFrameMs:Math.round(window.firstGameFrame),
      bytesCompleted:performance.getEntriesByType('resource').filter(r=>r.responseEnd<=window.firstGameFrame).reduce((n,r)=>n+r.encodedBodySize,0)
    }));
    samples.push({identity,...sample}); console.log(identity,sample);
    await page.close();
  }
  await writeFile(output,JSON.stringify(samples,null,2));
} finally {
  await browser.close();
  await server?.close();
}
