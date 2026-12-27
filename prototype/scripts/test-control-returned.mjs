// Whoever puts a paper down can walk on. Every kind of paper is opened with the real interaction and closed with the real
// button code; afterwards the player moves again, or a scene has taken over and gives the control back at its end.
// Headless. node scripts/test-control-returned.mjs
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('data:text/javascript,'+encodeURIComponent("export async function resolve(s,c,n){return s.endsWith('.css')?{url:'data:text/javascript,',shortCircuit:true}:n(s,c);}"));
const node=()=>new Proxy(function(){},{get:(t,k)=>k==='classList'?(t.cl??={s:new Set(),add(...c){c.forEach(x=>this.s.add(x));},remove(...c){c.forEach(x=>this.s.delete(x));},toggle(c,on){on?this.s.add(c):this.s.delete(c);},contains(c){return this.s.has(c);}}):k==='dataset'?(t.ds??={}):k==='style'?(t.st??={}):k===Symbol.toPrimitive?()=>'':k==='then'?undefined:k in t&&!['name','length'].includes(k)?t[k]:()=>node(),set:(t,k,v)=>{t[k]=v;return true;}});
const byId=new Map();
globalThis.window={location:{search:''},addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false})};globalThis.location=window.location;
globalThis.document={hidden:false,body:node(),head:node(),documentElement:node(),activeElement:null,querySelector:()=>null,querySelectorAll:()=>[],getElementById:id=>{if(!byId.has(id))byId.set(id,node());return byId.get(id);},addEventListener(){},removeEventListener(){},exitPointerLock(){},createElement:()=>node(),createTextNode:()=>node()};
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
// Nothing goes on by itself here: the arrows on the floor have no floor.
globalThis.setInterval=()=>0;
const say=console.log;console.log=console.info=console.warn=()=>{};
const {installInteractions}=await import('../src/InteractionRouter.js'),{UIManager}=await import('../src/ui/UIManager.js'),{IdentityManager}=await import('../src/core/IdentityManager.js'),{TRACES}=await import('../src/story/Xiaoman.js'),{FINDS}=await import('../src/story/UpperFloors.js');
const soft=base=>new Proxy(base,{get:(t,k)=>k in t?t[k]:(typeof k==='symbol'||k==='then'?undefined:()=>undefined),set:(t,k,v)=>{t[k]=v;return true;}});
function game(){
  const manager=IdentityManager.createForTest('LI'),controller=soft({enabled:true,position:{x:0,y:0,z:0}}),modal=node(),ui=Object.create(UIManager.prototype);let scene=null;
  Object.assign(ui,{archiveModal:modal,archiveTitleEl:node(),archivePageEl:node(),archiveIndicatorEl:node(),dialogueSequence:null,showSubtitle(){},showDialogue(lines,done){scene=done;},onTerminalClose(){controller.enabled=true;}});
  const runtime=soft({identityLoopMode:true,scene:{add(){},remove(){}},exploring:false,identityManager:manager,controller,uiManager:ui,cinematicDirector:{activeId:null},worldRouter:soft({activeZoneId:'first_campus_1f',activeZoneInstance:soft({interactables:[],exploration:null}),scene:{add(){},remove(){}}}),identityRouteDirector:soft({busy:false,step:'M1',side:soft({holdsOrder:()=>false}),handleInteract:()=>false,allowWorldInteraction:()=>true,matchesBinding:()=>false,bindingFor:()=>({})}),hospitalExcursion:{},sightings:null,persistentMemory:soft({data:{journalNotes:[]}}),stalkerEncounters:null,ownHands:null,rounds:null});
  installInteractions(runtime,soft({}));
  return {controller,async read(data){scene=null;await controller.onInteract(data);assert(modal.classList.contains('active'),data.id+' does not open');assert.equal(controller.enabled,false,data.id+': the player walks while reading');ui.closeArchiveDocument();if(scene){assert.equal(controller.enabled,false,data.id+': a scene is on and the player walks');scene();}assert.equal(controller.enabled,true,data.id+': the paper is put down and the player cannot move');}};
}
let papers=0;
{const g=game();for(const trace of TRACES){await g.read({type:'x17_trace',id:'X17_'+trace.id,traceId:trace.id});papers++;}
 // Once more, now that it is in the notebook.
 await g.read({type:'x17_trace',id:'X17_'+TRACES[0].id,traceId:TRACES[0].id});papers++;}
{const g=game();for(const item of FINDS){await g.read({type:'upper_find',id:'UPPER_'+item.id,find:item.id});papers++;}}
{const g=game();await g.read({type:'archive_document',id:'1F_SHOP_TAB',documentTitle:'t',pages:['p','q']});papers++;}
say(`PASS ${papers} papers are put down and the player can walk`);
// The yellow tags (TagActions.js): each is read, opened and put down again by both ways out, then done to the end. Nobody
// stands in a room here, so nothing has to be waited for; the sheets are pressed on the page of scripts/story/paper-dom.mjs.
const {openPage,key,byId:found,byData,byClass,pageTime}=await import('./story/paper-dom.mjs'),T=await import('../src/story/YellowTags.js'),{forgetPanels}=await import('../src/ui/HandPanels.js');
const bare=globalThis.document;openPage();const paged=globalThis.document,back=pageTime(60);
const tick=()=>new Promise(done=>setTimeout(done,20)),until=async(test,what)=>{for(let i=0;i<1500;i++){if(test())return;await tick();}throw Error('never: '+what);};
function tags(explore=false){
  const manager=IdentityManager.createForTest('LI'),modal=node(),controller=soft({enabled:true,currentInteractable:null,moveWithCollision:null,yaw:0,position:{x:0,y:0,z:0}}),ui=Object.create(UIManager.prototype),told=[];
  Object.assign(ui,{archiveModal:modal,archiveTitleEl:node(),archivePageEl:node(),archiveIndicatorEl:node(),dialogueSequence:null,showSubtitle(who,text){told.push(text);},showDialogue(lines,done){assert.equal(controller.enabled,false,'the player walks during a talk');told.push(...lines.map(l=>l.text));setTimeout(done,0);},onTerminalClose(){controller.enabled=true;}});
  const runtime=soft({identityLoopMode:!explore,scene:{add(){},remove(){}},exploring:explore,identityManager:manager,controller,uiManager:ui,cinematicDirector:{activeId:null},worldRouter:soft({activeZoneId:'first_campus_1f',activeZoneInstance:soft({interactables:[],exploration:null,yellow:null}),scene:{add(){},remove(){}}}),identityRouteDirector:soft({busy:false,hunting:false,step:'M1',side:soft({holdsOrder:()=>false}),handleInteract:()=>false,allowWorldInteraction:()=>true,matchesBinding:()=>false,bindingFor:()=>({})}),hospitalExcursion:{},sightings:null,persistentMemory:soft({data:{journalNotes:[]}}),stalkerEncounters:null,nightScareDirector:{cooldown:3},ownHands:null,rounds:null});
  globalThis.document=bare;installInteractions(runtime,soft({}));globalThis.document=paged;const keeper=explore?null:manager;
  const press=id=>controller.onInteract({type:T.TAG_TYPE,id,interactable:true}),free=(id,what)=>{assert.equal(controller.enabled,true,`${id}: ${what} and the player cannot move`);assert(!found('hand-panel')&&!found('hand-bar'),id+' is still open');};
  const paper=async id=>{const open=press(id);assert(modal.classList.contains('active'),id+' does not open');assert.equal(controller.enabled,false,id+': the player walks while reading');ui.closeArchiveDocument();await open;free(id,'the paper is put down');};
  return {manager,keeper,controller,ui,runtime,told,press,free,paper,modal};
}
const solve={'2f':async()=>{for(const id of ['knee','hand','chest','small']){byData('thing',id).click();byData('place',id).click();}},'5f':async()=>{for(const id of ['hammer','driver','torch','tape','pliers']){byData('thing',id).click();byData('place',id).click();}},'1f':async()=>{for(const id of ['purple','red','black','green'])byData('thing',id).click();},
  '3f':async()=>{const tile=id=>byData('sheet',id);for(const [id,at] of [['A',0],['B',1],['C',2]])if(tile(id).dataset.at!==String(at)){tile(id).click();byData('at',String(at)).click();}},'7f':async()=>{for(let i=0;i<3;i++){byData('turn','left').click();await tick();await tick();}},
  '4f':async()=>{for(const n of [0,1,1,1]){await until(()=>!byData('answer',String(n)).disabled,'an answer');byData('answer',String(n)).click();}},s2:async()=>{for(let i=0;i<4;i++){byClass('hp-on').click();await tick();await tick();}byClass('hp-stop').click();await until(()=>byClass('hp-tear'),'the sticker');byClass('hp-tear').click();}};
const thumb=async()=>{await until(()=>found('hand-panel')?.dataset.panel==='thumb','the thumb');byClass('hp-thumb').emit('pointerdown');};
let ways=0;
for(const explore of [false,true]){
  const g=tags(explore);T.forgetLoose();forgetPanels();if(!explore)g.manager.recordEvidence({id:'route:M4:1',category:'route',milestone:'M4',visibleText:'x'});
  for(const item of T.STOPS.filter(i=>i.id!=='1f')){
    const id=item.object;await g.paper(id);ways++;
    if(item.id==='8f'){const right='WINDOW_8F_'+T.looseWindow(explore?undefined:g.manager.runSave.runSeed),wrong=['WINDOW_8F_1','WINDOW_8F_4'];for(const w of wrong){await g.press(w);assert.equal(g.told.at(-1),item.wrong);g.free(w,'a shut window');}
      let open=g.press(right);assert.equal(g.controller.enabled,false);key('keydown','Escape');await open;g.free(right,'the latch is let go');open=g.press(right);byClass('hb-hit').emit('pointerdown');await thumb();await open;g.free(right,'the latch is tight');ways+=2;continue;}
    if(item.id==='s1'){let open=g.press(id);await open;g.free(id,'the rail stands');open=g.press(id);assert(g.modal.classList.contains('active'));g.ui.closeArchiveDocument();await thumb();await open;g.free(id,'the pocket is empty');ways+=2;continue;}
    if(item.id==='s5'){await g.press(id);g.free(id,'the plug is in');const open=g.press(id);await thumb();await open;g.free(id,'he has answered');ways+=2;continue;}
    for(const how of ['key','button']){const open=g.press(id);assert(found('hand-panel'),id+' opens nothing');assert.equal(g.controller.enabled,false,id+': the player walks behind the sheet');if(how==='key')key('keydown','Escape');else byClass('hp-leave').click();await open;g.free(id,'the sheet is put down ('+how+')');ways++;}
    let open=g.press(id);await solve[item.id]();await until(()=>found('hand-panel')?.dataset.panel==='thumb',id+' comes to the thumb');byClass('hp-leave').click();await open;g.free(id,'the thumb is put off');assert.equal(T.stepOf(g.keeper,id),'thumb');
    open=g.press(id);await thumb();await open;g.free(id,'the thumb is in the wax');assert.equal(T.stepOf(g.keeper,id),'after');await g.press(id);g.free(id,'it is looked at again');ways+=3;
  }
  await g.press('PLAY_PICTURE');g.free('PLAY_PICTURE','the tags hang');await tick();assert.equal(T.tagState(g.keeper).hung.length,9);await g.paper('PLAY_PICTURE');await g.paper('1F_PLAY_BOOK');await g.paper('RED_TAG_S5');await g.press('PLAY_HIGH_SWITCH');g.free('PLAY_HIGH_SWITCH','nothing happens');await g.paper('TAG_1F');
  let open=g.press('TAG_1F');key('keydown','Escape');await open;g.free('TAG_1F','the wires are left');open=g.press('TAG_1F');await solve['1f']();await until(()=>found('hand-bar'),'the step back');byClass('hb-hit').click();await open;g.free('TAG_1F','she has done it');assert(T.tagState(g.keeper).lit&&T.tagState(g.keeper).nine);assert(g.runtime.nightScareDirector.cooldown>=75,'a quiet minute');ways+=8;
  // Nothing of it while somebody is after the player, during a talk or in a scene.
  for(const [holder,name,value] of [[g.runtime.identityRouteDirector,'hunting',true],[g.runtime.identityRouteDirector,'busy',true],[g.ui,'dialogueSequence',{}],[g.runtime.cinematicDirector,'activeId','x']]){const was=holder[name];holder[name]=value;await g.press('PLAY_PICTURE');assert(!g.modal.classList.contains('active'),name);holder[name]=was;}
  if(explore)assert.deepEqual(Object.keys(g.manager.runSave.evidence).filter(k=>k.startsWith('tag:')),[]);
}
back();say(`PASS ${ways} ways through the yellow tags, in the shift and on the free walk: afterwards the player can walk`);process.exit(0);
