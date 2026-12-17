import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';

const [output, base, mode='desktop', order='forward'] = process.argv.slice(2);
const zones={LI:'first_campus_3f',ZHANG:'first_campus_4f',ZHOU:'first_campus_8f',CHEN:'skybridge'};
const identities=Object.keys(zones);
if(order==='reverse')identities.reverse();
else if(order!=='forward'){
  const first=identities.indexOf(order);
  assert(first>=0,'expected forward, reverse, or a starting identity');
  identities.push(...identities.splice(0,first));
}
const devices=mode==='matrix'?['desktop','mobile']:[mode];
const downloadMbps=Number(process.env.OPENING_DOWNLOAD_MBPS||10);
assert(downloadMbps>0&&Number.isFinite(downloadMbps),'expected a positive download rate in Mbps');
const cases=process.env.OPENING_ONLY_IDENTITY?[process.env.OPENING_ONLY_IDENTITY]:identities;
assert(cases.every(id=>Object.hasOwn(zones,id)),'unknown opening identity');
const server=base?null:await preview({preview:{host:'127.0.0.1',port:4251,strictPort:true}});
const url=base||'http://127.0.0.1:4251/';
const samples=[];
// Loading the renderer and opening assets overlaps. Use their common ready
// boundary, so each millisecond (including a prior reload) is counted once.
function openingPhases({marks,nav,gameMarks}) {
  const times=Object.fromEntries(gameMarks);
  const start=times['opening:renderer-start'];
  const world=times['opening:world-start'];
  const ready=times['opening:world-ready'];
  const submitted=times['opening:render-submitted'];
  return {
    priorDocument:marks.priorDocumentMs,
    firstByte:nav.responseStart,
    program:start-nav.responseStart,
    rendererAndAssets:world-start,
    world:ready-world,
    firstRender:submitted-ready,
    presentation:marks.frame-submitted
  };
}
try {
  for(const device of devices) {
    const mobile=device==='mobile';
    // Separate browser per device. Each visit has an empty HTTP cache and save.
    const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    try {
      for(const identity of cases) {
        const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:960,height:600},
          isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
        const errors=[];
        const pending=new Set(),failed=[],httpErrors=[];
        page.on('pageerror',error=>errors.push(error.message));
        page.on('request',r=>pending.add(r));
        page.on('requestfinished',r=>pending.delete(r));
        page.on('requestfailed',r=>{pending.delete(r);failed.push([r.url(),r.failure()?.errorText]);});
        page.on('response',r=>{if(r.status()>=400)httpErrors.push([r.status(),r.request().resourceType(),r.url()]);});
        const cdp=await page.context().newCDPSession(page);
        await cdp.send('Network.enable');
        let documentNetwork;
        cdp.on('Network.responseReceived',({type,response})=>{
          if(type!=='Document')return;
          const {timing,headers,protocol,connectionReused,fromDiskCache,status}=response;
          const fields=['proxyStart','proxyEnd','dnsStart','dnsEnd','connectStart','connectEnd','sslStart','sslEnd',
            'sendStart','sendEnd','receiveHeadersStart','receiveHeadersEnd'];
          const responseHeaders=['age','cache-control','server','server-timing','via','x-cache','x-cache-hits','x-served-by','x-timer'];
          documentNetwork={status,protocol,connectionReused,fromDiskCache,
            timing:timing?Object.fromEntries(fields.map(key=>[key,timing[key]])):null,
            headers:Object.fromEntries(Object.entries(headers).map(([key,value])=>[key.toLowerCase(),value])
              .filter(([key])=>responseHeaders.includes(key)))};
        });
        await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
        await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:downloadMbps*125000,uploadThroughput:625000});
        if(mobile)await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
        await page.addInitScript(()=>{
          performance.setResourceTimingBufferSize(1500);
          const marks=window.openingTrace={};
          // An automatic retry creates a new document and resets performance.now().
          const visitKey='qa:first-opening-origin';
          if(!sessionStorage.getItem(visitKey))sessionStorage.setItem(visitKey,String(performance.timeOrigin));
          marks.priorDocumentMs=Math.round(performance.timeOrigin-Number(sessionStorage.getItem(visitKey)));
          const getContext=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(type,...args) {
            if(type!=='webgl2'||marks.contextStart)return getContext.call(this,type,...args);
            marks.contextStart=performance.now();
            const result=getContext.call(this,type,...args);
            marks.contextEnd=performance.now();
            return result;
          };
          const info=console.info;
          console.info=(...args)=>{
            if(String(args[0]).includes('[WorldRouter] Loading Zone:'))marks.zoneStart=performance.now();
            info.apply(console,args);
          };
          let seen=false;
          const observer=new MutationObserver(()=>{
            if(document.getElementById('asset-loading-mask'))seen=true;
            else if(seen) {
              observer.disconnect();
              marks.maskRemoved=performance.now();
              requestAnimationFrame(()=>requestAnimationFrame(()=>{marks.frame=performance.now();}));
            }
          });
          observer.observe(document,{childList:true,subtree:true});
        });
        try{
          const documentResponse=await page.goto(url+'?qa=story&entryOnly=1&identity='+identity,{waitUntil:'domcontentloaded',timeout:150000});
          if(!documentResponse?.ok())throw Error('Opening document returned HTTP '+documentResponse?.status());
          await page.waitForFunction(()=>window.openingTrace.frame&&window.__storyQA?.worldRouter.activeZoneInstance,null,{timeout:150000});
        }catch(error){
          const state=await page.evaluate(()=>({
            message:document.querySelector('#asset-loading-message')?.textContent,
            retryVisible:!!document.querySelector('#asset-loading-retry')?.getClientRects().length,
            navigation:performance.getEntriesByType('navigation')[0]?.toJSON(),
            marks:performance.getEntriesByType('mark').map(m=>[m.name,m.startTime]),
            completed:performance.getEntriesByType('resource').map(r=>[r.name,r.responseEnd])
          })).catch(()=>null);
          await writeFile(output+'.failure.json',JSON.stringify({device,identity,order,error:String(error),state,documentNetwork,errors,failed,httpErrors,pending:[...pending].map(r=>r.url())},null,2));
          throw error;
        }
        const sample=await page.evaluate(()=>{
          const m=window.openingTrace,q=window.__storyQA,nav=performance.getEntriesByType('navigation')[0];
          const resources=performance.getEntriesByType('resource').filter(r=>r.startTime<=m.frame);
          const request=r=>({file:new URL(r.name).pathname.split('/').slice(-2).join('/'),start:Math.round(r.startTime),
            response:Math.round(r.responseStart),end:Math.round(r.responseEnd),bytes:r.encodedBodySize});
          return {
            zone:q.worldRouter.activeZoneId,identity:q.identityManager.currentIdentity,quality:q.qualitySettings.mode,
            firstFrameMs:m.priorDocumentMs+Math.round(m.frame),bytesCompleted:resources.filter(r=>r.responseEnd<=m.frame).reduce((n,r)=>n+r.encodedBodySize,0),
            nav:{dns:Math.round(nav.domainLookupEnd-nav.domainLookupStart),connect:Math.round(nav.connectEnd-nav.connectStart),
              requestStart:Math.round(nav.requestStart),responseStart:Math.round(nav.responseStart),
              responseEnd:Math.round(nav.responseEnd),dom:Math.round(nav.domContentLoadedEventEnd)},
            navigation:nav.toJSON(),
            marks:Object.fromEntries(Object.entries(m).map(([k,v])=>[k,Math.round(v)])),
            gameMarks:performance.getEntriesByType('mark').filter(x=>x.name.startsWith('opening:')).map(x=>[x.name,Math.round(x.startTime)]),
            resources:resources.map(request),drawCalls:q.qualitySettings.renderer.info.render.calls,
            pbrMeshes:window.__materialAudit().pbrMeshCount,
            environment:!!q.worldRouter.scene.environment,enabled:q.controller.enabled,dialogue:!!q.uiManager.dialogueSequence
          };
        });
        assert.equal(sample.identity,identity);
        assert.equal(sample.zone,zones[identity]);
        assert.equal(sample.quality,mobile?'performance':'quality');
        assert.ok(sample.drawCalls>0&&sample.pbrMeshes>0&&sample.environment&&(sample.enabled||sample.dialogue),'lit, textured and interactive opening');
        assert.deepEqual(errors,[]);
        const phaseMs=openingPhases(sample);
        samples.push({device,downloadMbps,processFirst:identity===cases[0],...sample,phaseMs,documentNetwork});
        await writeFile(output,JSON.stringify(samples,null,2));
        console.log(device,identity,sample.firstFrameMs,sample.nav,sample.marks,phaseMs);
        await page.close();
      }
    }finally{await browser.close();}
  }
}finally{await server?.close();}
