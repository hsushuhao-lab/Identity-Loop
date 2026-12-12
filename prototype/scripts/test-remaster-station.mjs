import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {preview} from 'vite';

const [source='dist',out='qa-results/remaster-station']=process.argv.slice(2);
const local=!source.startsWith('https://')&&await preview({configFile:false,build:{outDir:source},preview:{host:'127.0.0.1',port:0}});
const base=local?'http://127.0.0.1:'+local.httpServer.address().port+'/':source;
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={base,checks:[],errors:[]};
await mkdir(out,{recursive:true});
try{
  for(const mobile of [false,true]){
    const device=mobile?'mobile':'desktop';
    const ctx=await browser.newContext({viewport:mobile?{width:844,height:390}:{width:1120,height:700},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
    try{
      const page=await ctx.newPage();
      page.on('pageerror',e=>report.errors.push(e.message));
      await page.goto(base+'?qa=story&identity=ZHANG',{waitUntil:'domcontentloaded',timeout:120000});
      await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.getElementById('asset-loading-mask'),null,{timeout:120000});
      await page.evaluate(()=>{
        const q=window.__storyQA,quality=q.qualitySettings,render=quality.render.bind(quality);
        quality.render=()=>false;
        window.drawStation=()=>{quality.lastRender=0;render(performance.now());};
      });
      async function seed(step,beat=0){
        await page.evaluate(async({step,beat})=>{
          const q=window.__storyQA,d=q.identityRouteDirector,m=q.identityManager,u=q.uiManager;
          d.removeInteractionTarget();u.closeAllTransientOverlays();u.dialogueSequence=null;u.closeStoryChoice(false);
          m.runSave.currentRouteStep=m.route.indexOf(step);
          m.runSave.completedStoryModules=m.route.slice(0,m.runSave.currentRouteStep);
          m.runSave.currentMilestone=step;m.save();d.busy=false;
          await d.loadCurrentStep({forceLoad:true});
          if(beat){d.beatIndex=beat;await d.placeBeat({forceLoad:true});}
          if(step==='M2'){
            q.task('P1_4F_REPORT');q.task('P1_NORMAL_EVENT_DONE');
            q.setFlag('BED33_RESOLVED',false);q.setFlag('FOURF_409_SEAL_CHECKED_AFTER_408C',true);
          }
          q.controller.enabled=true;q.touchControls.refresh();
        },{step,beat});
      }
      async function aim(id){
        return page.evaluate(id=>{
          const q=window.__storyQA,c=q.controller,z=q.worldRouter.activeZoneInstance;
          const object=z.interactables.find(o=>o.userData?.id===id);
          const center=object.getWorldPosition(c.position.clone());
          for(const dy of [0,.12,.28,.42])for(const r of [.75,1.10,1.45,1.8,2.15])for(let i=0;i<36;i++){
            const a=i*Math.PI/18,x=center.x+Math.cos(a)*r,zz=center.z+Math.sin(a)*r;
            if(c.checkCollision(x,zz)||c.supportedHeight(x,zz)===null)continue;
            c.teleport(x,1.7,zz);
            if(q.lookAt([center.x,center.y+dy,center.z]).current===id)return c.position.toArray();
          }
          throw Error('No supported, unobstructed approach to '+id);
        },id);
      }
      async function shot(name,eye,target){
        await page.evaluate(({eye,target})=>{
          const q=window.__storyQA,c=q.controller;
          if(eye){
            if(c.checkCollision(eye[0],eye[2])||c.supportedHeight(eye[0],eye[2])===null)throw Error('Blocked camera '+eye);
            c.teleport(...eye);q.lookAt(target);
          }
          window.drawStation();
        },{eye,target});
        await page.screenshot({path:`${out}/${device}-${name}.png`});
      }
      async function use(){
        if(mobile)await page.locator('#touch-interact').tap();
        else await page.keyboard.press('KeyE');
      }
      async function continueDialogue(){
        for(let n=0;n<20;n++){
          if(!await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence))return;
          if(mobile)await page.locator('#touch-continue').tap();
          else await page.keyboard.press('KeyE');
        }
        throw Error('Dialogue did not complete');
      }
      const ready=async()=>page.waitForFunction(()=>!!window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('CallBay'),null,{timeout:20000});
      await ready();
      // Check actual base vertices of the four new lathed bottles against
      // the load-bearing deck retained by the standard ward.
      const contacts=await page.evaluate(()=>{
        const mesh=window.__storyQA.worldRouter.activeZoneInstance.zoneGroup.getObjectByName('MedicineCart');
        const p=mesh.geometry.attributes.position;
        const deck=mesh.parent.children[1];
        deck.geometry.computeBoundingBox();
        const top=deck.geometry.boundingBox.max.y+deck.position.y;
        return [-.24,-.08,.08,.24].map(x=>{
          let n=0,maxGap=0;
          for(let i=0;i<p.count;i++){
            const r=Math.hypot(p.getX(i)-x,p.getZ(i)-.05);
            if(Math.abs(r-.034)>.0001)continue;
            n++;maxGap=Math.max(maxGap,Math.abs(p.getY(i)-top));
          }
          return {x,n,maxGap};
        });
      });
      assert(contacts.every(row=>row.n>=18&&row.maxGap<.0015),JSON.stringify(contacts));
      await shot('opening');
      await shot('bay',[3.08,1.7,-3.74],[4.6,.89,-3.8]);
      await shot('door',[5.5,1.7,-3],[7,1.4,-3]);
      await page.evaluate(()=>window.__storyQA.gameState.setGameTime('02:17'));
      await shot('night',[1.6,1.7,-3],[7,1.7,-3]);
      await page.evaluate(()=>window.__storyQA.gameState.setGameTime('16:50'));
      await seed('M2',2);
      await ready();
      const paper=await aim('BED33_ASSIGNMENT');
      await shot('4F-assignment');
      await use();await page.locator('#btn-bed33-reject').waitFor();
      await page.locator('#btn-bed33-reject').click();
      await page.waitForFunction(()=>window.__storyQA.identityRouteDirector.currentBeat?.cartCheck);
      await ready();const cart=await aim('IDENTITY_4F_CLINICAL_CART');
      await shot('4F-cart');
      await use();await page.waitForFunction(()=>!!window.__storyQA.uiManager.dialogueSequence);
      await continueDialogue();
      await page.waitForFunction(()=>window.__storyQA.gameState.getFlag('M2_CART_CHECKED'));
      report.checks.push({device,paper,cart,contacts,cartChecked:true});
      await page.waitForFunction(()=>!window.__storyQA.identityRouteDirector.busy);
    }finally{await ctx.close();}
  }
  assert.deepEqual(report.errors,[]);
  console.log(report);
} catch(error){report.failure=String(error);throw error;}
finally{await writeFile(out+'/result.json',JSON.stringify(report,null,2));await browser.close();await local?.close?.();}
