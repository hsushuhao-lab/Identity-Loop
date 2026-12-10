import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {chromium} from 'playwright';
import {preview} from 'vite';

const [dir='dist',out='qa-results/opening-styles']=process.argv.slice(2);
const html=await readFile(dir+'/index.html');
const assets=await readdir(dir+'/assets');
const sheets=[...html.toString().matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(hit=>hit[1]);
const cssBytes=await Promise.all(sheets.map(href=>readFile(dir+'/'+href)));
const gzipBytes=b=>gzipSync(b,{level:6}).length;
const bytes={html:gzipBytes(html),linkedCss:cssBytes.reduce((n,css)=>n+gzipBytes(css),0)};
const server=await preview({configFile:false,build:{outDir:dir},preview:{host:'127.0.0.1',port:4285,strictPort:true}});
let browser;
try{
  browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:960,height:600}});
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.resourceType()==='stylesheet')requests.push(r.url());});
  // Reproduce a slow first byte on the entry stylesheet alone.
  await page.route('**/assets/index-*.css',async route=>{
    await new Promise(resolve=>setTimeout(resolve,4000));
    await route.continue();
  });
  await page.goto('http://127.0.0.1:4285/?qa=story&identity=ZHOU',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__storyQA?.controller.enabled&&!document.querySelector('#asset-loading-mask'));
  const state=await page.evaluate(()=>{
    const zone=window.__storyQA.worldRouter.activeZoneId;
    const rules=Array.from(document.styleSheets,s=>Array.from(s.cssRules,r=>r.cssText)).flat();
    const marks=Object.fromEntries(performance.getEntriesByType('mark').filter(m=>m.name.startsWith('opening:')).map(m=>[m.name,Math.round(m.startTime)]));
    const settings=getComputedStyle(document.getElementById('quality-settings'));
    return {zone,rules,marks,settings:[settings.position,settings.zIndex,settings.fontSize]};
  });
  const {rules,...sample}=state;
  const report={...sample,errors,sheets,requests,bytes,ruleCount:rules.length,rulesHash:createHash('sha256').update(rules.join('\n')).digest('hex')};
  await mkdir(out,{recursive:true});
  await writeFile(out+'/opening.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report));
  assert.equal(state.zone,'first_campus_8f');
  assert.deepEqual(errors,[]);
  assert(rules.some(rule=>rule.startsWith('#touch-controls')));
  assert.deepEqual(state.settings,['fixed','90','14px']);
  for(const name of ['FlaskStampInspection','IdentityGoodEndingDirector']){
    assert(assets.some(f=>f.startsWith(name+'-')&&f.endsWith('.css')));
    assert(!requests.some(url=>url.includes(name)));
  }
  assert.equal(requests.length,0,'opening must not wait for a separate stylesheet response');
  const entrySheet=assets.find(name=>/^index-.*\.css$/.test(name));
  const compiled=await readFile(dir+'/assets/'+entrySheet,'utf8');
  assert(html.toString().includes(`<style>${compiled}</style>`),'the full compiled entry cascade must be preserved');
}finally{await browser?.close();await server.close();}
