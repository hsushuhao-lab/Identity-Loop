// On the bridge he never vanishes in plain sight: after a cut, after a chase and after the
// scripted meeting he walks to the door at one end and leaves by it. Whoever goes after him
// is answered once a night; the words are those of docs/narrative-v3/shared.md 6.7.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController}=await import('../src/player/FPSController.js');
const {StalkerEncounters}=await import('../src/story/StalkerEncounters.js');
const {FAREWELL}=await import('../src/story/BridgeFarewell.js');
const DT=1/30;
function open({round=1,x=20}={}){
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c);
  const zone=router.loadZone('skybridge','bridge_from_first');scene.updateMatrixWorld(true);
  const said=[],lines=[],notes=[],choices=[];let pick=0;
  const ui={dialogueSequence:null,showSubtitle:(w,t)=>said.push(t),showDialogue(list,done){lines.push(...list);this.dialogueSequence={list,done};},
    openStoryChoice(o){choices.push(o);c.enabled=false;(pick?o.onSecondary:o.onPrimary)();},onTerminalClose:()=>{c.enabled=true;}};
  const run={currentRouteStep:'M5',runEnded:false,evidence:{},stalker:{glimpsed:true,seen:{first_sight:true},scratches:0,escapes:0}};
  const manager={runSave:run,currentRouteStep:'M4',save(){},...(round>1?{metaSave:{}}:{})};
  const d=new StalkerEncounters({controller:c,identityManager:manager,uiManager:ui,audio:new Proxy({},{get:()=>()=>true}),doc:null,random:()=>.5,
    isTorchOn:()=>true,isPaused:()=>!c.enabled||!!ui.dialogueSequence,journal:(id,text)=>notes.push([id,text]),routeProgress:()=>({index:9,length:16})});
  Object.defineProperty(d,'round',{get:()=>round});
  const trail=[];
  const step=(seconds,{until=()=>false,move=null}={})=>{for(let t=0;t<seconds;t+=DT){if(until())return true;move?.(DT);d.update(DT,zone,'skybridge',camera);const root=d.figure?.root;trail.push(root?.visible&&root.parent?root.position.x:null);}return until();};
  step(1.4);c.enabled=true;c.teleport(x,1.7,0,-Math.PI/2);
  const read=()=>{for(let n=0;n<6&&ui.dialogueSequence;n++){const s=ui.dialogueSequence;ui.dialogueSequence=null;s.done?.();}};
  return {zone,c,d,ui,said,lines,notes,choices,trail,step,read,choose:n=>{pick=n;}};
}
/** From the first moment he is seen walking off to the last, he moves without a jump and ends beyond a door. */
function leavesByADoor(f,from){
  const seen=f.trail.slice(from).filter(x=>x!==null);assert(seen.length>60,'he is not there to be seen');
  for(let i=1;i<seen.length;i++)assert(Math.abs(seen[i]-seen[i-1])<.2,'he jumps '+(seen[i]-seen[i-1]).toFixed(2)+' m');
  const last=seen.at(-1);assert(last<-.8||last>60.8,'he vanishes on the bridge at x '+last.toFixed(1));
  assert(f.said.includes(FAREWELL.door));assert.equal(f.d.state,'idle');
  assert(f.zone.accessDoors.BRIDGE_FIRST.closed&&f.zone.accessDoors.BRIDGE_SECOND.closed,'the doors are shut again');
  for(const door of Object.values(f.zone.accessDoors))assert.equal(f.zone.colliders.filter(b=>b===door.closedBox).length,1,'the way out stays a door for the player');
}
// 1. Caught: awake again, his back is still in sight, and he goes the whole way.
{
  const f=open();f.d.figure??=f.d.buildFigure();f.d.begin('bridge',{mode:'pursuit',sight:'behind',range:[1,3]},{x:17.5,z:0});f.d.brain.enter('chase');
  assert(f.step(30,{until:()=>f.d.state==='wake'}),'he catches a player who stands still');
  const from=f.trail.length;assert(f.step(4,{until:()=>f.d.state==='staged'}));
  assert(f.c.enabled,'the player can move again');assert(!f.d.busy&&f.d.active,'hands are free, other scares still wait');
  const start=f.trail.slice(from).filter(x=>x!==null)[0];assert(Math.abs(start-f.c.position.x)>4&&Math.abs(start-f.c.position.x)<9,'he is seen from where one wakes: '+start);
  f.step(70,{until:()=>f.d.state==='idle'});leavesByADoor(f,from);assert.equal(f.choices.length,0,'nobody followed, nobody is spoken to');
}
// 2. Followed: he stops, answers once, goes on. Three nights, both answers.
const written=readFileSync(new URL('../../docs/narrative-v3/shared.md',import.meta.url),'utf8');
for(const round of [1,2,3])for(const n of [0,1]){
  const f=open({round,x:20});f.choose(n);const from=f.trail.length;assert(f.d.cues.farewell({x:26,z:.2}));
  const chase=dt=>{const a=f.d.cues.actor;if(!a||f.ui.dialogueSequence||!f.c.enabled)return;const gap=a.x-f.c.position.x;if(Math.abs(gap)>2)f.c.position.x+=Math.sign(gap)*2.6*dt;};
  assert(f.step(30,{until:()=>!!f.ui.dialogueSequence,move:chase}),'he lets himself be caught up with');
  const at=f.d.cues.actor.x;f.step(2);assert.equal(f.d.cues.actor.x,at,'he waits while they talk');
  f.read();assert.equal(f.choices.length,1);assert(f.c.enabled);
  const words=FAREWELL.rounds[round],expected=[...words.open,...words.options[n].then,...(round===1?FAREWELL.after:[])].map(l=>l.text);
  assert.deepEqual(f.lines.map(l=>l.text),expected);assert.deepEqual(f.notes.map(x=>x[1]),[words.note]);
  f.step(60,{until:()=>f.d.state==='idle',move:chase});assert.equal(f.choices.length,1,'once a night');leavesByADoor(f,from);
  for(const text of [...expected,words.body,...words.options.map(o=>o.text)])assert(written.includes(text),'not in the script: '+text);
  for(const text of expected){assert([...text].length<=62,text);assert.doesNotMatch(text,/李承禮|張守恆|周啟文|陳柏勳|04:09|底聯/,'too early: '+text);}
}
// 3. The scripted meeting in the middle: he goes back the way he came, by the door.
{
  const f=open({x:30});const play=async(id,seconds)=>{let result=null;f.d.cues.play(id).then(r=>{result=r;});for(let t=0;t<seconds&&!result;t+=.1){f.step(.1);for(let n=0;n<8;n++)await null;}return result;};
  assert((await play('bridge',4))?.shown);assert((await play('rush',9))?.shown);
  const from=f.trail.length;f.step(70,{until:()=>f.d.state==='idle'});leavesByADoor(f,from);
}
// 4. In his way he waits; on the fourth night it is the same.
{
  const f=open({x:29});f.d.cues.farewell({x:26,z:0},{x:20,z:0});f.step(2,{until:()=>!!f.ui.dialogueSequence});f.read();f.step(4);const a=f.d.cues.actor;assert(a.x>=29||a.x<28.9,'on his way');assert(f.trail.length&&f.c.enabled&&f.d.state==='staged','one who has only been standing there is gone round, not cut down');assert(Math.hypot(a.x-29,a.z)>.6,'he does not walk through the player');f.c.position.z=1.5;f.step(3);assert(f.d.cues.actor.x>28.5);
  assert.equal(open({round:4}).d.cues.farewell({x:26,z:0}),true,'the fourth night is no exception');
}
// 5. Overtaken he does not walk along behind the player: he turns round, once, and leaves by the other door.
for(const [from,x,to] of [[22,26,40],[38,34,20]]){
  const f=open({x:from}),side=Math.sign(x-from),at=f.trail.length;assert(f.d.cues.farewell({x,z:.2}));f.step(1.2);
  const run=dt=>{if(f.ui.dialogueSequence||!f.c.enabled){f.read();return;}f.c.position.z=-1.2;f.c.position.x+=Math.sign(to-f.c.position.x)*Math.min(Math.abs(to-f.c.position.x),4.2*dt);};
  f.step(20,{until:()=>Math.abs(f.c.position.x-to)<.01,move:run});
  const seen=f.trail.length,a=f.d.cues.actor;assert(a.turned&&a.side===-side,'he goes on after a player who has passed him');
  f.step(70,{until:()=>f.d.state==='idle'});leavesByADoor(f,at);
  const back=f.trail.slice(seen).filter(v=>v!==null);assert((back.at(-1)-back[0])*side<-15,'he does not go back the way he came');
  assert(back.every(v=>Math.abs(v-to)>5),'he keeps away from whoever went past him');
}
// 6. The card between two chapters: whatever he was doing, he is not there when it is taken away, and he does
// not come again at once. The player stays as still behind it as the card has made them.
const gone=(f,what)=>{
  assert.equal(f.d.state,'idle',what);assert.equal(f.d.cues.actor,null,what);assert(!f.d.figure.root.visible&&!f.d.figure.root.parent,what+': he is still standing there');
  assert.equal(f.c.enabled,false,what+': the player walks about behind the card');assert.deepEqual(f.d.veilLevel,{red:0,black:0},what);assert(f.d.cooldown>=300,what);
  f.c.enabled=true;const from=f.trail.length;f.step(60);assert(f.trail.slice(from).every(v=>v===null),what+': he comes after the player');assert(!f.said.includes(FAREWELL.door),what);
  for(const door of Object.values(f.zone.accessDoors))assert(door.closed&&f.zone.colliders.filter(b=>b===door.closedBox).length===1,what);
};
for(const what of ['the run at the player','walking off','the chase','the cut','waking up']){
  const f=open({x:30});f.d.nightScareDirector={suspend(){this.held=true;},resume(){this.held=false;}};
  if(what==='the run at the player'){const play=async(id,seconds)=>{let r=null;f.d.cues.play(id).then(v=>{r=v;});for(let t=0;t<seconds&&!r;t+=.1){f.step(.1);for(let n=0;n<8;n++)await null;}};await play('bridge',4);await play('rush',9);assert.equal(f.d.state,'staged');}
  else if(what==='walking off'){assert(f.d.cues.farewell({x:36,z:0},{x:30,z:0}));f.step(1);}
  else{f.d.figure??=f.d.buildFigure();f.d.begin('bridge',{mode:'pursuit',sight:'seen',range:[1,3]},{x:26,z:0});f.d.brain.enter('chase');
    const state={'the chase':'live','the cut':'cut','waking up':'wake'}[what];assert(f.step(30,{until:()=>f.d.state===state}),what);f.step(state==='wake'?1:.2);assert.equal(f.d.state,state);}
  f.c.enabled=false;assert.equal(f.d.curtain(),true);gone(f,what);assert.equal(f.d.nightScareDirector.held,false,what+': no other fright ever comes again');
}
assert.equal(open().d.curtain(),false,'nobody there, nothing to clear');
{
  const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8'),at=main.indexOf('onNight=turn=>{'),card=main.slice(at,main.indexOf('};',at));
  assert(at>0&&card.indexOf('playNight(')>0&&card.indexOf('stalkerEncounters?.curtain()')>card.indexOf('playNight('),'the card is up before he goes');
}
console.log=log;console.log('PASS he leaves the bridge by its doors, answers whoever follows him, follows nobody, and is gone once a chapter is over');process.exit(0);
