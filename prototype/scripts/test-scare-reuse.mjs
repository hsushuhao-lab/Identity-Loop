import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera} from 'three';
import {disposeZoneArt} from '../src/art/ArtResources.js';
import {ScareCast} from '../src/art/ScareCast.js';
import {BehindGuardStalker} from '../src/art/NightScareDirector.js';
import {buildCornerStalkerMesh} from '../src/art/NightThreatDirector.js';
import {behindPlayer} from '../src/art/ShiftHauntings.js';
import {hallOccupied} from '../src/art/HallEncounter.js';
import {shoulderTap,revealAnnie} from '../src/art/NightWitnesses.js';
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
  assert(guard.spawn(zone,camera,player));
  const root=guard.root;
  assert.equal(behindPlayer(zone,camera,player),undefined);
  const corner=buildCornerStalkerMesh();
  for(const actor of [root,corner])actor.traverse(obj=>assert(!obj.isLight));
  disposeZoneArt(corner);
  const face=root.getObjectByName('WitnessFace_patrol').material;
  guard.rimLight.intensity=2;
  assert.equal(face.emissiveIntensity,3);
  guard.clear();
  assert.equal(face.emissiveIntensity,1);
  assert(!hallOccupied(zone));
  const follow=behindPlayer(zone,camera,player);
  assert.equal(root.parent,zone.zoneGroup);
  assert.equal(root.position.y,0);
  assert(!guard.spawn(zone,camera,player));
  assert.equal(follow(.1,false),false);
  assert(guard.spawn(zone,camera,player));
  assert.equal(guard.root,root);
  guard.clear();
});

test('actors survive disposal of the previous floor and reset on re-entry',()=>{
  const cast=createCast(),camera=new PerspectiveCamera(),zone=floor();
  cast.enter(zone,'first_campus_3f');
  const {hand,annie,guard,porter}=cast;
  assert.equal(zone.zoneGroup.children.length+zone.colliders.length+zone.interactables.length,0);
  const tap=shoulderTap(zone,camera),appear=revealAnnie(zone,camera);
  tap(1);appear(1);
  assert(!hand.parent&&!annie.parent);
  shoulderTap(zone,camera);revealAnnie(zone,camera);
  zone.zoneGroup.add(guard.root,porter.pose.root);
  let disposed=0;
  zone.zoneGroup.traverse(o=>o.geometry?.addEventListener('dispose',()=>disposed++));
  cast.leave();
  assert.equal(zone.zoneGroup.children.length,0);
  disposeZoneArt(zone.zoneGroup);
  assert.equal(disposed,0);
  const next=floor();
  cast.enter(next,'first_campus_4f');
  shoulderTap(next,camera);revealAnnie(next,camera);
  for(const actor of [hand,annie]){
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
