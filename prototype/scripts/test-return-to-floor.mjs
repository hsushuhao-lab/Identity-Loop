// A floor is built anew every time it is entered. Whoever leaves in the middle of a beat and
// comes back finds it where they left it: for every beat of the four routes the thing is there
// again, carries its line, and starts the beat. Also the second time, when the floor is rebuilt
// under the player's feet, and after the service annex.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const log=console.log;console.log=console.info=console.warn=()=>{};
const ctx=new Proxy({measureText:s=>({width:s.length*18})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
let overlay=null;
global.document={querySelector:()=>overlay,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({width:0,height:0,dataset:{},style:{},getContext:()=>ctx})};
global.window={location:{search:'?qa=story'},addEventListener(){},removeEventListener(){}};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController}=await import('../src/player/FPSController.js');
const {gameState}=await import('../src/core/GameState.js');
const {soundManager}=await import('../src/audio/SoundManager.js');
const {IdentityManager}=await import('../src/core/IdentityManager.js');
const {IdentityRouteDirector}=await import('../src/story/IdentityRouteDirector.js');
const {IDENTITY_ROUTES,ROUTE_STEPS}=await import('../src/story/IdentityRoutes.js');
const {getIdentityRouteScene}=await import('../src/story/IdentityRouteScenes.js');
soundManager.ensureRunning=async()=>false;
soundManager.startPhoneRing=()=>{soundManager.phoneRingActive=true;};
soundManager.stopPhoneRing=()=>{soundManager.phoneRingActive=false;};
// As in main.js: the bell follows the flag.
gameState.addListener((event,data)=>{if(event==='flag_changed'&&data.flag==='PHONE_RING_ACTIVE')data.val?soundManager.startPhoneRing():soundManager.stopPhoneRing();});

const camera=new THREE.PerspectiveCamera(68,1,.1,220),scene=new THREE.Scene();
const controller=new FPSController(camera,{addEventListener(){}},[],[],[]),world=new WorldRouter(scene,camera,controller);
const quiet=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='dialogueSequence'?null:k.endsWith?.('Modal')?undefined:()=>undefined,set:(o,k,v)=>(o[k]=v,true)});
let live=[];
function director(identity,step,index){
  gameState.setFlag('PHONE_RING_ACTIVE',false);gameState.setFlag('PHONE_ANSWERED',false);gameState.setFlag('PHONE_CALL_KIND',null);
  const m=IdentityManager.createForTest(identity);m.save=()=>{};m.runSave.currentRouteStep=m.route.indexOf(step);
  const d=new IdentityRouteDirector({manager:m,worldRouter:world,controller,gameState,uiManager:quiet,panel:quiet});
  d.step=step;d.beats=getIdentityRouteScene(step,identity);d.beatIndex=index;
  d.started=0;d.inspect=()=>{d.started++;};d.playerThere=()=>false;d.signal=null;
  live.push(d);controller.enabled=true;quiet.dialogueSequence=null;overlay=null;
  return d;
}
const enter=id=>{world.loadZone(id);world.activeZoneInstance.syncStoryState?.();controller.enabled=true;};
const frames=(d,n=3)=>{for(let i=0;i<n;i++)d.update();};
const anchors=()=>{let n=0;scene.traverse(o=>{if(o.name?.startsWith('IdentityContextTarget_'))n++;});return n;};
/** What the player can do about the beat on this floor, by id and line. */
const offer=d=>({
  things:world.activeZoneInstance.interactables.filter(o=>d.matchesBinding(o.userData)&&o.userData.interactable).map(o=>o.userData.id+'|'+o.userData.label).sort(),
  target:(d.boundTarget?.object||d.anchor)?.userData?.label||null,
  anchors:anchors(),listed:controller.interactables.filter(o=>o===d.anchor||o.name?.startsWith('IdentityContextTarget_')).length,
  ringing:gameState.getFlag('PHONE_RING_ACTIVE')===true,armed:!!d.autoTimer
});
const starts=(d,what)=>{
  const target=d.boundTarget?.object||d.anchor;
  if(!target)return;
  // It hangs in the floor the player is standing in, not in the one that was torn down.
  if(d.boundTarget)assert(world.activeZoneInstance.interactables.includes(target),what+': bound to the old build');
  const before=d.started,cupboard=target.userData.type==='locker_316'||d.bindingFor().officeGate;
  if(cupboard)return;
  assert.equal(d.handleInteract(target),true,what+': pressing does nothing');
  assert.equal(d.started,before+1,what+': the beat does not start');
};

let beatsSeen=0,bound=0,rung=0,autos=0;
for(const identity of Object.keys(IDENTITY_ROUTES))for(const step of IDENTITY_ROUTES[identity]){
  const beats=getIdentityRouteScene(step,identity);
  for(let index=0;index<beats.length;index++){
    const home=beats[index].zoneId||ROUTE_STEPS[step].zoneId,what=`${identity} ${step}:${beats[index].id||index+1}`;
    const away=home==='skybridge'?'first_campus_8f':'skybridge';
    enter(home);
    const d=director(identity,step,index);
    await d.placeBeat();frames(d);
    const first=offer(d);beatsSeen++;
    if(first.target)bound++;if(first.ringing)rung++;if(first.armed)autos++;
    for(const trip of ['once','twice']){
      enter(away);frames(d);
      if(first.ringing)assert.equal(soundManager.phoneRingActive,false,what+': it rings on the wrong floor');
      enter(home);frames(d);
      assert.deepEqual(offer(d),first,`${what}, back ${trip}`);
      assert.equal(soundManager.phoneRingActive,first.ringing,what+': the bell');
    }
    enter(home);frames(d);
    assert.deepEqual(offer(d),first,what+', rebuilt in place');
    starts(d,what);
    d.removeInteractionTarget();
    assert.equal(anchors(),0,what+': a hit area stays behind');
  }
}

// It is only put off, never lost: by a line, an open page, a chase, a closed door to the controls.
{
  const at=()=>{const d=director('ZHOU','ZHOU_1F_PHOTO',0);return d;};
  enter('first_campus_1f');const d=at();await d.placeBeat();
  const again=()=>{enter('skybridge');frames(d);enter('first_campus_1f');};
  const post=()=>d.boundTarget?.object&&world.activeZoneInstance.interactables.includes(d.boundTarget.object);
  for(const [name,on,off] of [
    ['a line',()=>{quiet.dialogueSequence={};},()=>{quiet.dialogueSequence=null;}],
    ['an open page',()=>{overlay={};},()=>{overlay=null;}],
    ['the journal',()=>{quiet.journalModal={classList:{contains:()=>true}};},()=>{delete quiet.journalModal;}],
    ['a chase',()=>{d.hunting=true;},()=>{d.hunting=false;}],
    ['a running beat',()=>{d.busy=true;},()=>{d.busy=false;}],
    ['stopped controls',()=>{controller.enabled=false;},()=>{controller.enabled=true;}]
  ]){
    again();on();frames(d,5);assert(!post(),name+' is not a moment to hang things up');
    off();frames(d,1);assert(post(),name+' is over and nothing comes back');
  }
  // Waiting for another floor, or with the shift over, nothing is hung up here at all.
  again();d.awaitingZone='first_campus_4f';frames(d);assert(!post());d.awaitingZone=null;
  d.manager.runSave.runEnded=true;frames(d);assert(!post());
  d.removeInteractionTarget();
}
// A beat that waits in the middle goes on from there, and a call that was taken does not ring again.
{
  enter('first_campus_2f');const d=director('LI','LI_RETURN_DUTY_2117',0);
  await d.placeBeat();assert.equal(gameState.getFlag('PHONE_RING_ACTIVE'),true);
  d.silencePhone();const cursor=d.cursor={from:3};await d.placeBeat();
  for(let i=0;i<2;i++){enter('first_campus_1f');frames(d);enter('first_campus_2f');frames(d);}
  assert.equal(d.cursor,cursor);assert.equal(gameState.getFlag('PHONE_RING_ACTIVE'),false);assert.equal(gameState.getFlag('PHONE_ANSWERED'),true);
  assert.equal(d.boundTarget.object.userData.id,'ER_DESK_PHONE');d.removeInteractionTarget();
}
// Through the annex and back.
{
  enter('first_campus_4f');const d=director('ZHANG','M2',0);await d.placeBeat();const first=offer(d);
  d.removeInteractionTarget();enter('ward_service_annex');enter('first_campus_4f');frames(d);
  assert.deepEqual(offer(d),first,'the annex');starts(d,'the annex');d.removeInteractionTarget();
}
// A beat that begins by itself begins once.
{
  let found=null;
  for(const identity of Object.keys(IDENTITY_ROUTES))for(const step of IDENTITY_ROUTES[identity])getIdentityRouteScene(step,identity).forEach((beat,index)=>{
    if(!found&&!beat.bind.ids&&!beat.bind.walk&&!beat.bind.dutyRoom&&!beat.bind.archiveDoor&&!beat.bind.proximityBridge)found=[identity,step,index,beat.zoneId||ROUTE_STEPS[step].zoneId];
  });
  if(found){
    const [identity,step,index,home]=found;enter(home);const d=director(identity,step,index);await d.placeBeat();
    if(d.bindingFor().auto){
      enter('skybridge');enter(home);frames(d,6);enter(home);frames(d,6);
      await new Promise(done=>setTimeout(done,420));
      assert.equal(d.started,1,`${identity} ${step}: started ${d.started} times`);
    }
    d.removeInteractionTarget();
  }
}
console.log=log;
assert(beatsSeen>100&&bound>80&&rung>=4);
console.log(`PASS ${beatsSeen} beats on four routes: left, returned, returned again and rebuilt in place; ${bound} things bound, ${rung} calls, ${autos} that begin by themselves`);
process.exit(0);
