// The fan in the service corridor, played with the keys: what to do next is always one
// thing that is really there, every press changes the room, and the wall can be answered.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
const listeners={};
globalThis.addEventListener=(type,fn)=>{(listeners[type]??=new Set()).add(fn);};
globalThis.removeEventListener=(type,fn)=>{listeners[type]?.delete(fn);};
function element(){
  const parts={};
  return {classList:{add(){},remove(){},toggle(){}},dataset:{},style:{},events:{},isConnected:true,textContent:'',width:0,height:0,getContext:()=>context,
    setAttribute(){},append(){},remove(){this.isConnected=false;},addEventListener(type,fn){this.events[type]=fn;},querySelector(key){return parts[key]??=element();}};
}
const made=[];
globalThis.document={body:{append(e){made.push(e);}},documentElement:{},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},exitPointerLock(){},createElement:()=>element()};
const {HospitalSimulation}=await import('../src/core/HospitalSimulation.js');
const {caseLead,caseTarget,KNOCKS}=await import('../src/core/HospitalSideCase.js');
const {VentCase}=await import('../src/story/VentCase.js');
const {WardServiceAnnex}=await import('../src/world/zones/WardServiceAnnex.js');
const {GeometryFactory}=await import('../src/world/shared/GeometryFactory.js');
const {objectivePoint}=await import('../src/art/NavGuide.js');

const settle=async()=>{for(let i=0;i<40;i++)await null;};
let clock=0;globalThis.performance={now:()=>clock*1000,mark(){},timeOrigin:0};
function room(key){
  const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
  const simulation=new HospitalSimulation({storage,runKey:key});
  const zone=new WardServiceAnnex(new THREE.Scene(),new GeometryFactory(new THREE.Scene()),{hospitalSimulation:simulation}).build();
  const said=[],sounds=[],tasks=[];let card=null;
  const controller={enabled:true,position:new THREE.Vector3(0,1.7,5),resetInput(){},requestPointerLock(){}};
  const router={activeZoneInstance:zone,activeZoneId:'ward_service_annex'};
  const game=new VentCase({simulation,controller,worldRouter:router,context:()=>({identity:'LI'}),pause:async()=>{},
    sound:new Proxy({},{get:(o,k)=>(...a)=>sounds.push(k)}),
    uiManager:{showSubtitle:(who,text)=>said.push(text),showDialogue:(lines,done)=>{said.push(...lines.map(l=>l.text));done();},
      openArchiveDocument:({pages})=>said.push(...pages),openStoryChoice:choice=>{card=choice;}}});
  game.onTasks=(text,target)=>tasks.push([text,target]);game.refreshTasks();
  const frame=(seconds=1)=>{for(let t=0;t<seconds;t+=1/30)zone.update(null,1/30);};
  const key_=(type,code)=>{for(const fn of [...listeners[type]||[]])fn({code,repeat:false,timeStamp:clock*1000+1,preventDefault(){},stopImmediatePropagation(){}});};
  const knock=async kinds=>{for(const kind of kinds){key_('keydown','KeyE');clock+=kind==='long'?.6:.12;key_('keyup','KeyE');await settle();}};
  return {simulation,zone,said,sounds,tasks,controller,router,game,frame,knock,key:key_,get card(){return card;},storage};
}
/** The task on the board, the arrows and a thing that can be pressed are one and the same. */
function pointed(r,id){
  const [text,target]=r.tasks.at(-1);
  assert.equal(target,id,text);
  const thing=r.zone.interactables.find(o=>o.userData.id===id);assert(thing?.userData.interactable,id);
  const at=objectivePoint({director:null,worldRouter:r.router,controller:r.controller},new THREE.Vector3());
  assert(at.distanceTo(thing.getWorldPosition(new THREE.Vector3()))<1e-6,'the arrows lead to '+id);
  assert(text.length<=22,text);
}

for(const first of ['CASE_POWER','CASE_DAMPER']){
  const r=room(first),second=first==='CASE_POWER'?'CASE_DAMPER':'CASE_POWER';
  pointed(r,'CASE_POWER');
  r.game.open('CASE_FLOW');await settle();assert.match(r.said.at(-1),/風扇/,'touching it too early says what is missing');
  const angle=r.zone.fan.rotation.z;r.frame();assert.equal(r.zone.fan.rotation.z,angle,'still');
  r.game.open(first);pointed(r,second);assert(r.sounds.length>0);
  r.frame();assert(Math.abs(r.zone.fan.rotation.z-angle)<.1,'one of the two is not enough');
  assert.equal(r.zone.fanLamp.intensity>1,first==='CASE_POWER','the lamp shows the power');
  r.game.open(second);pointed(r,'CASE_FLOW');
  r.frame(2);assert(Math.abs(r.zone.fan.rotation.z-angle)>4,'it turns');assert(r.zone.paperStrip.rotation.x<-1.4,'and the slip is over');
  // Pressing again never undoes what the player has just managed.
  r.game.open('CASE_POWER');r.game.open('CASE_DAMPER');pointed(r,'CASE_FLOW');
}

const r=room('play');
r.game.open('CASE_POWER');r.game.open('CASE_DAMPER');r.game.open('CASE_REPORT');await settle();
assert.equal(r.card,null,'nothing to decide yet');assert.equal(r.zone.seal.visible,false);
r.game.open('CASE_FLOW');await settle();
const box=made.at(-1),line=box.querySelector('.vent-line');
assert.equal(r.controller.enabled,false);
assert(r.said.some(text=>text.includes('404')));
await r.knock(['short','short','short']);
assert.equal(r.simulation.data.sideCase.clues.includes('carbon404'),false,'the wrong answer costs nothing');
await r.knock(['long','short','short']);assert.match(line.textContent,/兩短，一長/,'after two tries it is spelled out');
r.key('keydown','Escape');await settle();
assert.equal(box.isConnected,false);assert.equal(r.controller.enabled,true,'leaving is always possible');pointed(r,'CASE_FLOW');
r.game.open('CASE_FLOW');await settle();
await r.knock(KNOCKS);await settle();
pointed(r,'CASE_REPORT');
assert.equal(r.zone.seal.visible,true,'a chop that was not there');
r.frame(.1);assert.equal(r.zone.fanLamp.intensity+r.zone.benchLamp.intensity,0,'the lights are out');r.frame(3);assert(r.zone.benchLamp.intensity>0,'and come back by themselves');
assert(r.said.some(text=>text.includes('第四聲在我背後')));
for(const type of ['keydown','keyup'])assert.equal(listeners[type].size,0,'no key is left captured');

r.game.open('CASE_REPORT');await settle();
assert.equal(r.card.required,true);assert(r.card.primaryText&&r.card.secondaryText);
r.card.onPrimary();await settle();
assert.equal(r.simulation.data.sideCase.outcome,'verify');pointed(r,'CASE_EXIT');
assert(r.zone.corner.visible&&r.zone.strike.visible);
assert(r.simulation.deliverReceipt(),'the mother can be given it');
assert.match(caseLead(r.simulation.data.sideCase),/沒有事/);

const other=room('take');
other.game.open('CASE_DAMPER');other.game.open('CASE_POWER');other.game.open('CASE_FLOW');await settle();await other.knock(KNOCKS);await settle();
other.game.open('CASE_REPORT');await settle();other.card.onSecondary();await settle();
assert.equal(other.simulation.data.sideCase.outcome,'archive');assert.equal(other.zone.seal.visible,false,'taken off the wall');
assert.equal(caseTarget(other.simulation.data.sideCase),'CASE_EXIT');

for(const text of [...r.said,...other.said,...r.tasks.flat(),...other.tasks.flat()])assert.doesNotMatch(text,/主線|支線|李承禮|張守恆|周啟文|陳柏勳|MED-|回路|低壓|驗收底聯/,text);
console.log('PASS the fan: lever and handle in either order, an answer knocked back, the fourth sound, two endings');
