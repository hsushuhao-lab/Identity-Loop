// He is going, and somebody steps in front of him. The same on the bridge and on every floor: he
// stops, lifts the knife and says so once. Whoever steps aside in time lets him go. Whoever does not
// is cut down where he stands, and the shift fails: there is nothing to push off and no waking up.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController}=await import('../src/player/FPSController.js');
const {StalkerEncounters,STALKER_TIMING}=await import('../src/story/StalkerEncounters.js');
const {STALKER_TUNING:T}=await import('../src/art/KnifeStalker.js');
const DT=1/30,gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function open(zoneId,{calm=false}={}){
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),zone=router.loadZone(zoneId);
  for(const door of Object.values(zone.accessDoors||{}))if(!door.portal)door.setClosed?.(false);zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);scene.updateMatrixWorld(true);
  const said=[],fails=[],cuts=[],reds=[],ui={dialogueSequence:null,showSubtitle:(w,t)=>said.push(t),showDialogue(list,done){done?.();}};
  const run={currentRouteStep:9,runEnded:false,evidence:{},stalker:{glimpsed:true,seen:{first_sight:true},said:{'bridge:followed':true},scratches:0,escapes:0}};
  const d=new StalkerEncounters({controller:c,identityManager:{runSave:run,save(){}},uiManager:ui,doc:null,random:()=>.5,isTorchOn:()=>true,isPaused:()=>!!ui.dialogueSequence,reducedMotion:()=>calm,
    audio:new Proxy({},{get:(_,k)=>()=>{if(k==='slash')cuts.push(1);return true;}}),onFrenzy:()=>fails.push({enabled:c.enabled,veil:{...d.veilLevel}}),routeProgress:()=>({index:9,length:16})});
  d.firstTime=()=>false;const step=(seconds,{until=()=>false,move=null}={})=>{for(let t=0;t<seconds;t+=DT){if(until())return true;move?.(DT);d.update(DT,zone,zoneId,camera);if(d.state==='cut')reds.push(d.veilLevel.red);}return until();};
  step(1.4);c.enabled=true;return {zone,zoneId,c,d,run,said,fails,cuts,reds,step};
}
/** He walks off as he does after a cue; the player starts beside his way and runs round in front. */
function walkingOff(zoneId,options){
  const f=open(zoneId,options),{c,d}=f;let spot=null;
  const cells=d.nav.flood(c.position,40,16000).filter(p=>d.nav.clearance(p,.6)>=.55);
  for(const p of cells){
    if(gap(p,c.position)<5)continue;c.teleport(p.x,1.7,p.z);
    const at=cells.find(q=>gap(p,q)>3.2&&gap(p,q)<4.4&&d.nav.lineOfSight(p,q));if(!at)continue;
    if(zoneId==='skybridge'?!d.cues.farewell(at):!d.cues.place(at,{linger:0}))continue;
    if(zoneId!=='skybridge')d.cues.leave();
    const a=d.cues.actor;if(!a?.path||gap(a.path.at(-1),a)<5){d.cues.clear();continue;}
    // Whoever is about to do it comes from behind him.
    const to=a.path[a.index],n=gap(to,a)||1,back={x:a.x-(to.x-a.x)/n*2.4,z:a.z-(to.z-a.z)/n*2.4};if(!d.nav.canStand(back.x,back.z)){d.cues.clear();continue;}
    c.teleport(back.x,1.7,back.z);spot=at;break;
  }
  assert(spot,zoneId+': nowhere to try it');return f;
}
/** A step in front of him, wherever he turns. */
const ahead=(f,far=.8)=>{const a=f.d.cues.actor;if(!a?.path)return;const to=a.path[Math.min(a.index,a.path.length-1)],n=gap(to,a)||1;f.c.position.x=a.x+(to.x-a.x)/n*far;f.c.position.z=a.z+(to.z-a.z)/n*far;};
const floors=['skybridge','first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f'];
for(const zoneId of floors){
  const f=walkingOff(zoneId),{c,d}=f;f.step(.9);
  ahead(f);const from=f.said.length;assert(f.step(zoneId==='skybridge'?3:1,{until:()=>f.said.slice(from).includes('「讓開。」'),move:()=>ahead(f)}),zoneId+': he says nothing');
  assert(c.enabled,'there is time to step aside');const a=d.cues.actor,stood={x:a.x,z:a.z},hold={x:c.position.x,z:c.position.z};
  assert(!f.step(T.warnFor-.35,{until:()=>d.state==='cut',move:()=>Object.assign(c.position,hold)}),zoneId+': no time to step aside');assert(gap(a,stood)<.05,'he waits');
  assert(f.step(1,{until:()=>d.state==='cut',move:()=>Object.assign(c.position,hold)}),zoneId+': he lets himself be held up for ever');
  assert(!c.enabled&&d.busy);const scars=f.run.stalker.scratches;assert(f.step(4,{until:()=>f.fails.length>0}),zoneId+': the shift goes on');f.step(1);
  assert.equal(f.fails.length,1);assert.equal(f.fails[0].enabled,false,'nobody walks away from it');assert.equal(f.fails[0].veil.black,1);
  assert(f.cuts.length>=6,f.cuts.length+' blows');assert.equal(d.lastOutcome,'frenzy');assert.equal(f.run.stalker.scratches,scars,'not one more scratch: it is over');
  // The red only comes up; it never flickers.
  for(let i=1;i<f.reds.length;i++)assert(f.reds[i]>=f.reds[i-1]-1e-9||f.reds[i]===0&&i>f.reds.length-3,'the red flickers');
}
// Out of the way in time: he goes on, and that was all.
for(const zoneId of ['skybridge','first_campus_4f','second_campus_5f']){
  const f=walkingOff(zoneId),{c,d}=f;f.step(.9);ahead(f);f.step(3,{until:()=>f.said.includes('「讓開。」'),move:()=>ahead(f)});const a=d.cues.actor;
  const back={x:c.position.x,z:c.position.z};f.step(1.2,{move:()=>Object.assign(c.position,back)});c.position.x=a.x-(back.x-a.x)*2.4;c.position.z=a.z-(back.z-a.z)*2.4;
  const at={x:a.x,z:a.z};f.step(2);assert.equal(f.fails.length,0);assert(d.cues.actor!==a||gap(a,at)>1,zoneId+': he goes on');assert(c.enabled);
}
// One who has not moved is not in the way: he goes round him.
{
  const f=open('skybridge'),{c,d}=f;c.teleport(29,1.7,0);d.cues.farewell({x:25,z:0},{x:20,z:0});let near=9;
  f.step(25,{move:()=>{const a=d.cues.actor;if(a)near=Math.min(near,gap(a,c.position));}});assert.equal(f.fails.length,0,'cut down for standing still');assert(near>.55,'he walks through the player: '+near.toFixed(2));
}
// After a chase on an ordinary floor it is the same; from behind he only turns round, as before.
for(const front of [true,false]){
  const f=open('first_campus_4f'),{c,d}=f,cells=d.nav.flood(c.position,40,16000).filter(p=>d.nav.clearance(p,.6)>=.55),start=cells.find(p=>gap(p,c.position)>6&&gap(p,c.position)<9);
  d.figure??=d.buildFigure();d.begin('ward_4f',{mode:'lurk',sight:'seen',range:[4,22]},start);const b=d.brain;b.everChased=true;d.wasChased=true;b.planLeave({x:c.position.x,z:c.position.z});b.enter('leave');
  for(let i=0;i<40&&b.speed<.3;i++)f.step(DT);let warned=false;
  const place=()=>{const s=front?-.9:.9;c.position.x=b.position.x+Math.sin(b.heading)*s;c.position.z=b.position.z+Math.cos(b.heading)*s;};
  place();f.step(.4,{until:()=>b.state==='warn'||b.state==='notice'});warned=b.state==='warn';assert.equal(warned,front,b.state);
  if(front){const hold={x:c.position.x,z:c.position.z};assert(f.step(8,{until:()=>f.fails.length>0,move:()=>Object.assign(c.position,hold)}));assert(f.cuts.length>=6);}
}
// With reduced motion it is one slow fade; leaving the page in the middle of it leaves nothing behind.
{
  const f=walkingOff('first_campus_8f',{calm:true});f.step(.9);ahead(f);f.step(5,{until:()=>f.d.state==='cut',move:()=>f.d.cues.actor&&!f.d.cues.actor.barring&&ahead(f)});assert.equal(f.d.state,'cut');
  f.step(.6);assert(f.reds.every(r=>r===0));f.d.clearActive({reason:'disabled'});assert.equal(f.d.state,'idle');assert(f.c.enabled);assert.deepEqual(f.d.veilLevel,{red:0,black:0});assert.equal(f.fails.length,0);
}
assert(T.warnFor>=2,'told in time');assert(STALKER_TIMING.blows.length>=6&&STALKER_TIMING.blows.every((t,i,a)=>!i||i<2||t-a[i-1]<=a[i-1]-a[i-2]+1e-9),'faster and faster');
// The film it leads to is the one written for it, and the chapter begins again afterwards.
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');assert.match(main,/onFrenzy: \(\) => identityRouteDirector\.triggerPatientization\('STALKER_FRENZY'\)/);assert.match(main,/STALKER_FRENZY:'badge'/);
const {patientPages}=await import('../src/story/EndingScript.js'),film=patientPages('badge').map(p=>p.text||'');assert.match(film[0],/擋在他要走的那條線上/);assert(film.some(t=>/口罩拉下來/.test(t))&&film.some(t=>/換你/.test(t)));
console.log=log;console.log('PASS whoever bars his way is told once and then cut down, on '+floors.length+' floors alike');process.exit(0);
