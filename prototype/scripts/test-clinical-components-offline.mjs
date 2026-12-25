// Offline component integration. No network navigation, production-game mocks or QA teleport.
import {build} from 'esbuild';
import {chromium} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out=process.argv[2]||'qa-results/closure/components';await mkdir(out,{recursive:true});
const entry=`import {storyAct,openBPanel} from './src/ui/StoryAct.js';
import {HospitalScore} from './src/audio/HospitalScore.js';
import {playElevatorGlimpse} from './src/story/ElevatorGlimpseScene.js';
import {soundManager} from './src/audio/SoundManager.js';
window.components={storyAct,openBPanel,HospitalScore,playElevatorGlimpse,soundManager};`;
const built=await build({stdin:{contents:entry,resolveDir:process.cwd()},bundle:true,format:'iife',write:false,define:{'import.meta.env':'{}','import.meta.url':'"file:///offline/"'},logLevel:'silent'});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1280,height:860}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
const report={kind:'OFFLINE_REAL_COMPONENTS_NOT_FULL_GAME',views:[],errors};
try{
 await page.setContent('<!doctype html><meta charset="UTF-8"><style>'+await readFile('style.css','utf8')+'</style>');
 await page.addScriptTag({content:built.outputFiles[0].text});
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:860});
  // What the script asks the hands to do. Every one of them answers once, however often it is pressed.
  const act=options=>page.evaluate(options=>{window.answers=[];window.presses=0;void window.components.storyAct({...options,onPress:()=>window.presses++}).then(()=>window.answers.push('done'));},options);
  const answers=()=>page.evaluate(()=>window.answers),fits=async selector=>{
   const rect=await page.locator(selector).boundingBox();assert(rect.x>=0&&rect.x+rect.width<=width&&rect.y>=0&&rect.y+rect.height<=860,selector+' fits the screen');assert(rect.height>=44,'large enough for a thumb');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  };
  const button='#story-act [data-story-act]';
  // A key still on its way up from the last page is not an answer; the next one is.
  await act({act:'press',label:'把借用單從夾板上拿下來'});await fits(button);await page.keyboard.press('KeyE');assert.deepEqual(await answers(),[],'too early');
  await page.waitForTimeout(300);await page.keyboard.press('KeyE');await page.keyboard.press('KeyE');assert.deepEqual(await answers(),['done']);assert.equal(await page.locator('#story-act').count(),0);
  // Held down until the bar is full. Letting go too soon starts over.
  await act({act:'hold',label:'對著錄音機按住'});await fits(button);await page.screenshot({path:`${out}/hold-${width}.png`});
  await page.waitForTimeout(300);await page.keyboard.down('KeyE');await page.waitForTimeout(350);await page.keyboard.up('KeyE');await page.waitForTimeout(900);assert.deepEqual(await answers(),[],'let go too soon');
  const box=await page.locator(button).boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(1150);await page.mouse.up();assert.deepEqual(await answers(),['done']);
  // Four, a gap, nine. Whoever stops is helped to the end.
  await act({act:'knock',label:'敲四下，停，敲九下',idle:0});await fits(button);await page.waitForTimeout(300);
  for(let i=0;i<13;i++)await page.locator(button).click();
  assert.deepEqual(await answers(),['done']);assert.equal(await page.evaluate(()=>window.presses),13);
  await act({act:'knock',label:'敲四下，停，敲九下',idle:.05});await page.waitForFunction(()=>window.answers.length===1,{},{timeout:9000});assert.equal(await page.evaluate(()=>window.presses),13);
  // The panel: three levers are the wrong way, and only all three. The purple key is the right one, once.
  const panel=()=>page.evaluate(()=>{window.answers=[];window.levers=[];void window.components.openBPanel({right:'十字鑰匙插進紫色旋鈕',wrong:'拉下 1→3→4',onLever:n=>window.levers.push(n)}).then(answer=>window.answers.push(answer));});
  await panel();for(const lever of ['1','3','4','key'])await fits(`#story-act [data-lever="${lever}"]`);await page.screenshot({path:`${out}/b-panel-${width}.png`});
  await page.locator('#story-act [data-lever="1"]').click();await page.locator('#story-act [data-lever="1"]').click();await page.keyboard.press('Digit3');await page.waitForTimeout(400);assert.deepEqual(await answers(),[],'two levers decide nothing');assert.deepEqual(await page.evaluate(()=>window.levers),['1','3']);
  await page.locator('#story-act [data-lever="4"]').click();await page.evaluate(()=>document.querySelector('#story-act [data-lever=key]')?.click());await page.waitForFunction(()=>window.answers.length>0);await page.waitForTimeout(300);assert.deepEqual(await answers(),['wrong']);
  await panel();await page.evaluate(()=>{const key=document.querySelector('#story-act [data-lever=key]');key.click();key.click();});await page.waitForTimeout(50);assert.deepEqual(await answers(),['right']);assert.equal(await page.locator('#story-act').count(),0);
  report.views.push({width,press:'PASS',hold:'PASS',knock:'PASS',panel:'PASS',doubleSubmit:'PASS',overflow:'PASS'});
 }
 if(!process.env.SKIP_WEBGL_COMPONENT){
 await page.setViewportSize({width:1280,height:860});
 await page.evaluate(()=>{window.glimpseDone=false;window.components.playElevatorGlimpse(document.body).then(()=>window.glimpseDone=true);});
 await page.waitForTimeout(1300);await page.screenshot({path:`${out}/elevator-seam-component.png`});
 await page.waitForFunction(()=>window.glimpseDone);assert.equal(await page.locator('.elevator-glimpse-canvas').count(),0);report.glimpseCleanup='PASS';
 }else report.glimpseCleanup='NOT_RUN_LOCAL_WEBGL_UNAVAILABLE';
 // Render 48s of the actual new composer, then analyse/export PCM for review.
 for(const [identity,mood]of [['LI','threat'],['ZHOU','rest']]){
  const result=await page.evaluate(async ({identity,mood})=>{
   const rate=22050,length=48*rate,ctx=new OfflineAudioContext(2,length,rate),score=new window.components.HospitalScore(ctx,identity,'M2');
   const plans=[];for(let i=0;i<4;i++)plans.push(score.playPhrase(mood,i*12));
   const b=await ctx.startRendering(),pcm=new Int16Array(length*2);let peak=0,total=0;const windows=[];
   for(let i=0;i<length;i++){for(let ch=0;ch<2;ch++){const v=b.getChannelData(ch)[i];peak=Math.max(peak,Math.abs(v));total+=v*v;pcm[2*i+ch]=Math.max(-32767,Math.min(32767,Math.round(v*32767)));}}
   for(let second=0;second<48;second++){let sum=0;for(let i=second*rate;i<(second+1)*rate;i++)sum+=b.getChannelData(0)[i]**2;windows.push(Math.sqrt(sum/rate));}
   let binary='';const bytes=new Uint8Array(pcm.buffer);for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
   return {rate,peak,rms:Math.sqrt(total/(length*2)),windows,events:plans.map(x=>x.events.length),data:btoa(binary)};
  },{identity,mood});
  const {data,...stats}=result;assert(stats.peak<1&&stats.rms>.001);assert(new Set(stats.windows.map(x=>x.toFixed(5))).size>20,'time-varying music');
  const pcm=Buffer.from(data,'base64'),header=Buffer.alloc(44);header.write('RIFF');header.writeUInt32LE(36+pcm.length,4);header.write('WAVEfmt ',8);header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(2,22);header.writeUInt32LE(result.rate,24);header.writeUInt32LE(result.rate*4,28);header.writeUInt16LE(4,32);header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40);
  await writeFile(`${out}/score-${identity}-${mood}.wav`,Buffer.concat([header,pcm]));(report.audio??=[]).push({identity,mood,...stats});
 }
 assert.deepEqual(errors,[]);report.verdict='PASS';
}catch(e){report.verdict='FAIL';report.failure=e.stack;process.exitCode=1;console.error(e);}
finally{await writeFile(out+'/result.json',JSON.stringify(report,null,2));await browser.close();console.log(JSON.stringify({...report,audio:report.audio?.map(({windows,...x})=>x)}));}
