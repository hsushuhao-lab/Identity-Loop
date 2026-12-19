import {flatFloorCovers} from '../src/art/HallClearance.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,BoxGeometry,Group,Mesh,PerspectiveCamera,PlaneGeometry,Vector3} from 'three';
import {disposeZoneArt} from '../src/art/ArtResources.js';
import {ScareCast} from '../src/art/ScareCast.js';
import {BehindGuardStalker,findBehindFloorSpot} from '../src/art/NightScareDirector.js';
import {buildWetTrail} from '../src/art/HallFrights.js';
import {behindPlayer} from '../src/art/ShiftHauntings.js';
import {nightTransfer} from '../src/art/NightTransfer.js';
import {talkToPorter,patrolLine,porterAccount} from '../src/story/NightPorter.js';
import {hallOccupied,HallSchedule} from '../src/art/HallEncounter.js';
import {shoulderTap} from '../src/art/NightWitnesses.js';
import {SoundManager} from '../src/audio/SoundManager.js';

function floor(){return {zoneGroup:new Group(),colliders:[],interactables:[]};}
function createCast(){
  return new ScareCast({enabled:()=>false,opening:{discardBadge(){}}});
}

test('both guard events share one actor without leaking a light or allowing two encounters',()=>{
  const zone=floor(),cast=createCast(),camera=new PerspectiveCamera();
  camera.position.y=1.7;
  const player={position:camera.position,colliders:[],supportedHeight:()=>0,checkCollision:()=>false};
  const guard=new BehindGuardStalker();
  cast.enter(zone,'first_campus_3f');
  assert(!cast.patrol);
  assert(!guard.spawn(zone,camera,player));
  cast.schedule.tick(55,zone);
  assert(guard.spawn(zone,camera,player));
  const root=guard.root;
  assert.equal(behindPlayer(zone,camera,player),undefined);
  const corner=buildWetTrail();
  for(const actor of [root,corner])actor.traverse(obj=>assert(!obj.isLight));
  disposeZoneArt(corner);
  const face=root.getObjectByName('WitnessFace_patrol').material;
  guard.rimLight.intensity=2;
  assert.equal(face.emissiveIntensity,3);
  guard.clear();
  assert.equal(face.emissiveIntensity,1);
  assert(!hallOccupied(zone));
  assert(!behindPlayer(zone,camera,player));
  cast.schedule.tick(160,zone);
  const follow=behindPlayer(zone,camera,player);
  assert.equal(root.parent,zone.zoneGroup);
  assert.equal(root.position.y,0);
  assert(!guard.spawn(zone,camera,player));
  assert.equal(follow(.1,false),false);
  cast.schedule.tick(160,zone);
  assert(guard.spawn(zone,camera,player));
  assert.equal(guard.root,root);
  guard.clear();
});

test('actors survive disposal of the previous floor and reset on re-entry',()=>{
  const cast=createCast(),camera=new PerspectiveCamera(),zone=floor();
  cast.enter(zone,'first_campus_3f');
  const {hand,guard,porter}=cast;
  assert.equal(zone.zoneGroup.children.length+zone.colliders.length+zone.interactables.length,0);
  const tap=shoulderTap(zone,camera);
  tap(1);
  assert(!hand.parent);
  shoulderTap(zone,camera);
  zone.zoneGroup.add(guard.root,porter.pose.root);
  let disposed=0;
  zone.zoneGroup.traverse(o=>o.geometry?.addEventListener('dispose',()=>disposed++));
  cast.leave();
  assert.equal(zone.zoneGroup.children.length,0);
  disposeZoneArt(zone.zoneGroup);
  assert.equal(disposed,0);
  const next=floor();
  cast.enter(next,'first_campus_4f');
  shoulderTap(next,camera);
  for(const actor of [hand]){
    assert(actor.visible);
    assert.equal(actor.parent,next.zoneGroup);
  }
  assert.equal(cast.guard,guard);
  assert.equal(cast.porter,porter);
});

test('sound preparation reuses noise buffers and never carries them over to a new audio context',()=>{
  const audio=new SoundManager();
  let count=0;
  const ctx={state:'running',sampleRate:48000,createBuffer(channels,length,rate){
    count++;
    return {length,rate,getChannelData:()=>new Float32Array(length)};
  }};
  audio.ctx=ctx;
  audio.prepareScareSounds();
  assert.equal(count,8);
  const breath=audio.scareNoise(.96,'breath');
  assert.equal(breath.length,23040);
  assert.equal(breath.rate,24000);
  assert.notEqual(audio.scareNoise(.36,3.2),audio.scareNoise(.36,3.8));
  audio.prepareScareSounds();
  assert.equal(count,8);
  audio.ctx={...ctx};
  assert.notEqual(breath,audio.scareNoise(.96,'breath'));
});

function corridor(){
  const zone=floor(),camera=new PerspectiveCamera(70,1.6,.05,100);
  camera.position.y=1.7;
  const player={camera,position:camera.position,eyeHeight:1.7,colliders:zone.colliders,
    supportedHeight:()=>0,checkCollision:()=>false};
  return {zone,camera,player};
}

test('the entire approach rejects an unregistered low desk, missing floor and shoulder-height shelf',()=>{
  for(const kind of ['desk','gap','shelf']){
    const {zone,camera,player}=corridor();
    if(kind==='desk'){
      const desk=new Mesh(new BoxGeometry(5,.06,.38));
      desk.name='OfficeDesk';desk.position.set(0,.7,1.05);
      zone.zoneGroup.add(desk);
    }else if(kind==='gap'){
      player.supportedHeight=(x,z)=>z>.7&&z<1.1?null:0;
    }else{
      // A ray through the centre passes this gap. A pair of shoulders cannot.
      for(const side of [-1,1])zone.colliders.push(new Box3().setFromCenterAndSize(
        new Vector3(side*1.4,1.42,1.6),new Vector3(2,.2,2)));
    }
    assert.equal(findBehindFloorSpot(player,camera,undefined,zone),null,kind);
    assert(!new BehindGuardStalker().spawn(zone,camera,player),kind);
    assert(!behindPlayer(zone,camera,player),kind);
    assert(!hallOccupied(zone));
  }
});

test('no approach through a trolley that has moved into the hall since the guard appeared',()=>{
  const {zone,camera,player}=corridor();
  const follow=behindPlayer(zone,camera,player);
  assert(follow(.1,true));
  zone.colliders.push(new Box3(new Vector3(-.6,.01,1.3),new Vector3(.6,.65,2)));
  assert.equal(follow(.1,true),false);
  assert(!hallOccupied(zone));
});

test('a porter cannot spawn through a low desk even when there is walkable floor under it',()=>{
  const {zone,player}=corridor();
  const desk=new Mesh(new BoxGeometry(11,.05,.2));
  desk.name='NursingStationCounter';desk.position.set(0,.8,3.4);
  zone.zoneGroup.add(desk);
  const tick=nightTransfer(zone,{at:[0,0]},player,null,()=>.1);
  for(let n=0;n<1800;n++)tick(.1,true,false);
  assert(!zone.interactables.length&&!zone.colliders.length&&!hallOccupied(zone));
});

test('quiet time starts at departure and follows the player across floors',()=>{
  const {zone,camera,player}=corridor(),cast=createCast();
  const guard=new BehindGuardStalker();
  cast.schedule=new HallSchedule(()=>0);
  cast.enter(zone,'first_campus_3f');
  cast.schedule.tick(32,zone);
  assert(guard.spawn(zone,camera,player));
  cast.schedule.tick(120,zone);
  assert.equal(cast.schedule.remaining,95);
  guard.clear();cast.leave();
  const next=floor();
  cast.enter(next,'first_campus_4f');
  cast.schedule.tick(94,next);
  assert(!guard.spawn(next,camera,player));
  cast.schedule.tick(1,next);
  assert(guard.spawn(next,camera,player));
  guard.clear();cast.leave();
  cast.enter(floor(),'skybridge');
  cast.schedule.tick(160,cast.zone);
  assert(!guard.spawn(cast.zone,camera,player));
});

test('two distinct transfer accounts can be compared in either order and revisited without gating a shift',()=>{
  for(const stops of [['first_campus_3f','first_campus_4f'],['first_campus_4f','first_campus_3f']]){
    const evidence={};
    let choice,closed=0;
    const ui={openStoryChoice:c=>{choice=c},showDialogue:(lines,next)=>next(),onTerminalClose:()=>closed++,showSubtitle(){}};
    const manager={runSave:{evidence},currentRouteStep:'M2',recordEvidence:entry=>{evidence[entry.id]=entry}};
    const hear=zone=>talkToPorter(zone,manager,ui,'巡房');
    hear(stops[0]);choice.onPrimary();
    assert.equal(closed,1);
    assert.equal(porterAccount(evidence),'');
    assert.match(patrolLine(evidence),/枕頭/);
    hear(stops[0]);assert.equal(closed,2);
    hear(stops[1]);choice.onPrimary();
    assert.match(choice.title,/04:09/);
    choice.onSecondary();
    assert(!evidence['porter:imprint']);
    hear(stops[0]);choice.onPrimary();
    assert.match(porterAccount(evidence),/員工編號/);
    assert.match(patrolLine(evidence),/簽退/);
    assert.equal(manager.currentRouteStep,'M2');
    assert.equal(closed,4);
  }
});

test('neither encounter constructs a model while a new floor is warming up',()=>{
  const {zone,camera,player}=corridor(),cast=createCast();
  cast.enter(zone,'first_campus_3f');
  cast.schedule.tick(180,zone);
  cast.preparing=true;
  const tick=nightTransfer(zone,{at:[0,0]},player,null,()=>.01);
  tick(150,true,false);
  assert(!cast.transfer);
  const stalker=new BehindGuardStalker();
  assert(!stalker.spawn(zone,camera,player));
  assert(!cast.patrol);
  cast.preparing=false;
  assert(stalker.spawn(zone,camera,player));
  player.colliders=[new Box3(new Vector3(-1,.3,1.7),new Vector3(1,.7,2.1))];
  stalker.update(.05,zone,camera,player);
  assert(!stalker.active);
});

test('floor shortcut accepts only one continuous flat rectangle, with room for the whole sweep',()=>{
  const {player}=corridor();
  const floor=new Mesh(new PlaneGeometry(4,10));
  floor.rotation.x=-Math.PI/2;floor.updateMatrixWorld();
  player.walkables=[floor];
  assert(flatFloorCovers(player,0,-3,0,4,.8));
  assert(!flatFloorCovers(player,0,-3,1.3,4,.8));
  const next=floor.clone();next.position.z=10.1;next.updateMatrixWorld();
  player.walkables.push(next);
  assert(!flatFloorCovers(player,0,4,0,6,.5));
  floor.rotation.x+=.015;floor.updateMatrixWorld();
  assert(!flatFloorCovers(player,0,-3,0,4,.8));
});

test('the raised shower floor only rules out the shortcut inside its own footprint',()=>{
  const {player}=corridor();
  const floor=new Mesh(new PlaneGeometry(12,12)),step=new Mesh(new PlaneGeometry(1,1));
  floor.rotation.x=step.rotation.x=-Math.PI/2;
  step.position.set(4,.05,0);
  for(const o of [floor,step])o.updateMatrixWorld();
  player.walkables=[floor,step];
  assert(flatFloorCovers(player,0,-3,0,4,.8));
  assert(!flatFloorCovers(player,3,-3,3,4,.8));
});

test('a legacy cart can roll into the path of an already approaching guard',()=>{
  const {zone,camera,player}=corridor();
  const cart=new Mesh(new BoxGeometry(.54,.75,.4));
  cart.name='NursingWorkCart';cart.position.set(4,.4,1.65);zone.zoneGroup.add(cart);
  const follow=behindPlayer(zone,camera,player);
  assert(follow(.1,true));
  cart.position.x=0;
  assert.equal(follow(.1,true),false);
  assert(!hallOccupied(zone));
});

test('bed brakes and resumes for moving carts and independently registered doors',()=>{
  for(const kind of ['cart','door']){
    const {zone,player}=corridor();
    player.colliders=[];
    const block=new Mesh(new BoxGeometry(.6,.75,.2));
    const door=new Box3();
    block.position.set(10,.4,0);
    if(kind==='cart'){
      block.name='工作車';zone.zoneGroup.add(block);
    }else player.colliders.push(door);
    const tick=nightTransfer(zone,{at:[0,0]},player,null,()=>.01);
    for(let i=0;i<440&&!hallOccupied(zone);i++)tick(.1,true,false);
    const actor=zone.interactables[0],body=zone.colliders.at(-1);
    assert(actor?.visible,kind);
    const start=actor.position.clone();
    block.position.set(start.x,.4,body.min.z-.18);
    if(kind==='door')door.setFromObject(block);
    for(let i=0;i<20;i++){
      tick(.1,true,false);
      assert(actor.visible&&!body.intersectsBox(new Box3().setFromObject(block)));
    }
    assert(start.distanceTo(actor.position)<.09,'stopped at '+kind);
    block.position.x=10;door.makeEmpty();
    for(let i=0;i<15;i++)tick(.1,true,false);
    assert(start.distanceTo(actor.position)>.95,'resumed after '+kind);
  }
});

test('wheel, halt and knock samples are ready before the first spatial cue',()=>{
  const audio=new SoundManager();
  let buffers=0;
  audio.ctx={createBuffer:(_,length)=>{buffers++;return {getChannelData:()=>new Float32Array(length)};}};
  for(let pass=0;pass<2;pass++)for(const kind of ['step','wheel','knock'])audio.prepareSpatialCue(kind);
  assert.equal(buffers,3);
});
