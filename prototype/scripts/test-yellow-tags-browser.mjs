// The yellow tags with real hands: every sheet is opened, tried wrong, put down, opened again and solved, with mouse and
// keys, with a finger on a phone held upright and held sideways; the thumb is held, the control comes back each time, the
// tags are hung and the wires connected. Pictures of all of it. Where the things already stand on their floors they are
// used there (art/TagPlaces.js), otherwise the sheets are opened from the page. Run after a build:
// node scripts/test-yellow-tags-browser.mjs [url] [out] [desk|phone|wide] [1|2|3]
// The last number takes one third of the way, for a slow machine: three sheets, three sheets, the rest and the end. The
// third begins with the first six tags done. Without it the whole way is walked in one go.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {chromium,devices} from 'playwright';
import {preview} from 'vite';
const [base,out='qa-results/yellow-tags',only='',part='']=process.argv.slice(2);assert(['','1','2','3'].includes(part),'the part is 1, 2, 3 or nothing');mkdirSync(out,{recursive:true});
const server=base?null:await preview({preview:{host:'127.0.0.1',port:4283,strictPort:true}}),url=base||'http://127.0.0.1:4283/';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const VIEWS={desk:{viewport:{width:1100,height:680}},phone:{...devices['iPhone 13']},wide:{...devices['iPhone 13 landscape']}};
try{
  for(const [view,options] of Object.entries(VIEWS).filter(([name])=>!only||name===only)){
    const touch=view!=='desk',context=await browser.newContext(options),page=await context.newPage(),errors=[];
    page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/\[tags\]/.test(m.text()))errors.push(m.text());});
    await page.goto(url+'?qa=story&identity=ZHOU');await page.waitForFunction(()=>window.__storyQA?.worldRouter.activeZoneInstance&&!document.querySelector('#asset-loading-mask'));
    await page.evaluate(()=>{const q=window.__storyQA;clearTimeout(q.identityRouteDirector.autoTimer);q.uiManager.dialogueSequence=null;q.identityRouteDirector.busy=false;q.controller.enabled=true;q.nightScareDirector.cooldown=9e3;q.qualitySettings.render=()=>false;q.nightThreatDirector.isEnabled=()=>false;q.identityManager.recordEvidence({id:'route:M4:1',category:'route',milestone:'M4',visibleText:'x'});});
    // The room behind the sheets rests: it is not what is looked at here, and a machine without a graphics card needs a second for each picture of it.
    const press=(sel,n=0)=>touch?page.locator(sel).nth(n).tap():page.locator(sel).nth(n).click(),shot=name=>page.screenshot({path:`${out}/${name}-${view}.png`}),status=()=>page.locator('.hp-status').innerText();
    const use=async id=>{assert(await page.evaluate(()=>window.__storyQA.controller.enabled),'the player cannot move before '+id);await page.evaluate(id=>{const q=window.__storyQA;void q.controller.onInteract(q.worldRouter.activeZoneInstance.yellow?.objects.get(id)?.userData||{type:'yellow_tag',id,interactable:true});},id);};
    const back=async what=>{await page.waitForFunction(()=>window.__storyQA.controller.enabled&&!document.querySelector('#hand-panel,#hand-bar,#archive-modal.active')&&!window.__storyQA.uiManager.dialogueSequence).catch(()=>{throw Error(what+': the control does not come back');});};
    const paper=async id=>{await use(id);await page.locator('#archive-modal.active').waitFor();await shot('paper-'+id);for(let i=0;i<4&&await page.locator('#archive-modal.active').count();i++){await page.keyboard.press('Escape');await page.waitForTimeout(150);}await back(id);};
    const listen=async()=>{for(let i=0;i<30&&!await page.locator('#hand-panel[data-panel=thumb],#hand-bar').count();i++){if(await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence))await page.keyboard.press('KeyE');await page.waitForTimeout(160);}};
    const hold=async(sel,ms)=>{if(touch){await page.locator(sel).dispatchEvent('pointerdown',{pointerId:1,pointerType:'touch',isPrimary:true,bubbles:true});await page.waitForTimeout(ms);if(await page.locator(sel).count())await page.locator(sel).dispatchEvent('pointerup',{pointerId:1,pointerType:'touch',isPrimary:true,bubbles:true}).catch(()=>{});}else{const box=await page.locator(sel).boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(ms);await page.mouse.up();}};
    const thumb=async id=>{await listen();await page.locator('#hand-panel[data-panel=thumb]').waitFor();await fits(id+' thumb');if(['2f','s2'].includes(id))await shot('thumb-'+id);await hold('.hp-thumb',1500);await back(id+' thumb');};
    /** Everything on the sheet can be reached without scrolling and hit with a finger. */
    const fits=async what=>{const bad=await page.evaluate(()=>{const s=document.querySelector('#hand-panel section'),out=[];if(!s)return ['no sheet'];if(s.scrollHeight>s.clientHeight+2)out.push(`scrolls ${s.scrollHeight} in ${s.clientHeight}`);for(const b of s.querySelectorAll('button')){if(b.hidden||b.disabled)continue;const r=b.getBoundingClientRect();if(r.width<44||r.height<44)out.push(`${b.className} ${b.dataset.place||''} ${Math.round(r.width)}x${Math.round(r.height)}`);if(r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push(b.className+' is off the screen');}return out;});if(bad.length)console.log('  ',view,what,bad.join('; '));assert.deepEqual(bad,[],what+' on '+view);};
    const thing=id=>press(`.hp-tool[data-thing=${id}],.hp-film[data-thing=${id}],.hp-wire[data-thing=${id}]`),place=id=>press(`[data-place=${id}]`);
    const open=async(id,leave=true)=>{await use('TAG_'+id.toUpperCase());await page.locator('#hand-panel').waitFor();await page.waitForTimeout(id==='4f'?1400:150);await fits(id);if(leave){await shot('open-'+id);if(touch)await press('.hp-leave');else await page.keyboard.press('Escape');await back(id+' left');await use('TAG_'+id.toUpperCase());await page.locator('#hand-panel').waitFor();}};
    const SOLVE={
      async '2f'(){await thing('chest');await place('hand');assert.match(await status(),/對不上/);await shot('try-2f');for(const id of ['chest','small','knee']){if(id!=='chest')await thing(id);await place(id);}await shot('half-2f');await thing('hand');await place('hand');},
      async '3f'(){const tile=async(id,at)=>{if(await page.locator(`.hp-sheet[data-at="${at}"]`).getAttribute('data-sheet')===id)return;await press(`.hp-sheet[data-sheet=${id}]`);if(id==='A')await shot('try-3f');await press(`.hp-sheet[data-at="${at}"]`);};await tile('A',0);assert.match(await status(),/線還斷著/);await tile('B',1);await tile('C',2);await page.waitForTimeout(950);await shot('right-3f');},
      async '4f'(){for(const [n,says] of [[1,'杯子'],[0,'杯子'],[1,'湯匙'],[1,'椅子'],[0,'沙沙']]){await page.waitForFunction(w=>document.querySelector('.hp-says')?.textContent.includes(w)&&!document.querySelector('.hp-answer').disabled,says);if(n===0&&says==='沙沙')await shot('last-4f');await press('.hp-answer',n);}await page.waitForFunction(()=>/男人/.test(document.querySelector('.hp-status').textContent)&&!document.querySelector('.hp-answer').disabled);await press('.hp-answer',1);await page.waitForTimeout(4200);await shot('lamps-4f');},
      async '5f'(){await place('child');await shot('child-5f');await thing('hammer');await place('tape');assert.match(await status(),/掛不住/);for(const id of ['hammer','driver','torch','tape','pliers']){if(id!=='hammer')await thing(id);if(id==='torch')await shot('try-5f');await place(id);}await page.waitForTimeout(100);await shot('right-5f');},
      async '7f'(){await press('.hp-turn',0);await page.waitForFunction(()=>document.querySelector('.hp-status').textContent);assert.match(await status(),/對了一碗/);await press('.hp-turn',0);await page.waitForTimeout(900);await press('.hp-turn',0);await page.waitForTimeout(650);await shot('right-7f');},
      async s2(){await press('.hp-stop');assert.match(await status(),/還坐在這裡/);for(const n of [1,2,3,4]){await press('.hp-on');await page.waitForTimeout(650);await shot('frame'+n+'-s2');}await press('.hp-stop');await page.locator('.hp-tear').waitFor();await fits('the end of the tape');await shot('right-s2');await press('.hp-tear');}
    };
    const SHEETS=['2f','3f','4f','5f','7f','s2'],mine={'':SHEETS,1:SHEETS.slice(0,3),2:SHEETS.slice(3),3:[]}[part];
    for(const id of mine){await paper('TAG_'+id.toUpperCase());await open(id);await SOLVE[id]();await thumb(id);}
    const ended=async()=>{assert.deepEqual(errors,[]);await context.close();console.log('PASS',view,part&&'part '+part);};
    if(part==='1'||part==='2'){assert.deepEqual(await page.evaluate(()=>window.__storyQA.identityManager.metaSave.tags.done),mine);await ended();continue;}
    if(part==='3')await page.evaluate(ids=>{window.__storyQA.identityManager.metaSave.tags={read:[...ids],solved:[...ids],done:[...ids]};},SHEETS);
    // The three without a sheet, wherever they stand.
    await paper('TAG_S5');await use('TAG_S5');await back('the plug');await use('TAG_S5');await thumb('s5');
    await paper('TAG_8F');
    for(const n of [2,3,6]){await use('WINDOW_8F_'+n);await page.waitForTimeout(200);if(await page.locator('#hand-bar').count()){await shot('latch-8f');await hold('.hb-hit',1300);await thumb('8f');break;}}
    // The bag, hung under the picture; then the wires, the step back, and what she does herself.
    await use('PLAY_PICTURE');await page.waitForTimeout(1200);await use('TAG_1F').catch(()=>{});await page.locator('#archive-modal.active').waitFor();await page.keyboard.press('Escape');await back('the switch tag');
    await use('TAG_1F');await page.locator('#hand-panel').waitFor();await fits('1f');await shot('open-1f');await thing('green');assert.match(await status(),/火花/);await shot('spark-1f');for(const id of ['purple','red'])await thing(id);await shot('try-1f');for(const id of ['black','green'])await thing(id);
    await listen();await page.locator('#hand-bar').waitFor();await shot('step-1f');await press('.hb-hit');
    for(let i=0;i<20&&!await page.evaluate(()=>window.__storyQA.controller.enabled);i++){if(await page.evaluate(()=>!!window.__storyQA.uiManager.dialogueSequence))await page.keyboard.press('KeyE');await page.waitForTimeout(200);}await back('the end');
    const kept=await page.evaluate(()=>window.__storyQA.identityManager.metaSave.tags);assert.equal(kept.lit,true);assert.equal(kept.hung.length,8);
    await page.reload();await page.waitForFunction(()=>window.__storyQA?.identityManager);assert.deepEqual(await page.evaluate(()=>window.__storyQA.identityManager.metaSave.tags),kept,'it is there after the page has been loaded again');
    await ended();
  }
}finally{await browser.close();await server?.close();}
