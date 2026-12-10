import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {build,preview} from 'vite';
import {chromium} from 'playwright';

// Exercise native module caching, event cancellation and competing inputs
// without booting the WebGL renderer or fabricating a failed import promise.
const out='qa-results/flask-lazy-probe';
await mkdir(out,{recursive:true});
await build({configFile:false,base:'./',publicDir:false,logLevel:'error',build:{outDir:out,rollupOptions:{
  input:'src/story/LoadFlaskStory.js',preserveEntrySignatures:'strict',output:{entryFileNames:'loader.js'}
}}});
const server=await preview({configFile:false,build:{outDir:out},preview:{host:'127.0.0.1',port:4288,strictPort:true}});
let browser;
try{
  browser=await chromium.launch({args:['--disable-gpu']});
  const rows=[];
  for(const scenario of ['failed-then-escape','two-rapid-inspections','mainline-interrupt']){
    const page=await browser.newPage();
    const urls=[],errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/probe.html',route=>route.fulfill({contentType:'text/html',body:`
      <button id="first">302</button><button id="second">316</button>
      <script type="module">
        import {withFlaskStory} from './loader.js';
        window.opened=[];window.messages=[];window.finished=0;window.available=true;
        for(const el of document.querySelectorAll('button'))el.onclick=()=>{
          const id=el.textContent;
          Promise.resolve(withFlaskStory(story=>{
            opened.push(story.flaskDocument('FLASK_'+id,'LI',{data:{journalNotes:[]}}).title);
          },()=>available,msg=>messages.push(msg))).then(()=>finished++);
        };
        window.ready=true;
      </script>`}));
    let release,started;
    const waiting=new Promise(resolve=>{started=resolve;});
    const gate=new Promise(resolve=>{release=resolve;});
    await page.route('**/FlaskRecords-*.js*',async route=>{
      urls.push(route.request().url());
      if(scenario==='failed-then-escape'&&urls.length===1){await route.abort();return;}
      started();await gate;await route.continue();
    });
    await page.goto('http://127.0.0.1:4288/probe.html');await page.waitForFunction(()=>window.ready);
    assert.equal(urls.length,0,'cold import must not request narrative');
    await page.locator('#first').click();
    if(scenario==='failed-then-escape'){
      await page.waitForFunction(()=>window.messages.some(s=>s.includes('重試')));
      await page.locator('#first').click();await waiting;
      await page.keyboard.press('Escape');release();
      await page.waitForFunction(()=>window.finished===2);
      assert.deepEqual(await page.evaluate(()=>window.opened),[]);
      assert.match(urls[1],/\?retry=1$/);
      await page.locator('#first').click();
      await page.waitForFunction(()=>window.opened.length===1);
      assert.equal(urls.length,2);
    }else{
      await waiting;
      if(scenario==='two-rapid-inspections')await page.locator('#second').click();
      else await page.evaluate(()=>{window.available=false;});
      release();
      await page.waitForFunction(n=>window.finished===n,scenario==='two-rapid-inspections'?2:1);
      const opened=await page.evaluate(()=>window.opened);
      assert.equal(opened.length,scenario==='two-rapid-inspections'?1:0);
      if(opened.length)assert.match(opened[0],/^316/);
      assert.equal(urls.length,1);
    }
    assert.deepEqual(errors,[]);
    rows.push({scenario,urls,opened:await page.evaluate(()=>window.opened)});
    await page.close();
  }
  await writeFile(out+'/checks.json',JSON.stringify(rows,null,2));
  console.log('PASS: no cold request, failed import retries at a fresh URL, Escape cancels, latest target wins, a mainline interrupt retains control.');
}finally{await browser?.close();await new Promise(resolve=>server.httpServer.close(resolve));}
