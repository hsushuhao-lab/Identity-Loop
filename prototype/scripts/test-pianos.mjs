// Two pianos: they stand in nobody's way, can be reached and pressed, sound by themselves only from afar, and
// one tune joins them. Nothing of it is needed for the shift. node scripts/test-pianos.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),F=await import('../src/story/FourHands.js'),{IdentityManager}=await import('../src/core/IdentityManager.js'),{CANDIDATES}=await import('../src/story/CaseNotes.js'),{caseStatus}=await import('../src/story/CaseStatus.js');
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),V=THREE.Vector3;
for(const which of ['lobby','hall']){
  const {id,zone:zoneId}=F.PIANOS[which],zone=router.loadZone(zoneId);for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);scene.updateMatrixWorld(true);
  const keys=zone.interactables.filter(o=>o.userData?.type==='piano');assert.equal(keys.length,1);assert.equal(keys[0].userData.id,id);
  const at=keys[0].getWorldPosition(new V()),root=keys[0].parent,box=new THREE.Box3();root.traverse(o=>{if(o.isMesh&&o.material.visible!==false)box.expandByObject(o);});
  assert(Math.abs(box.min.y)<.02,which+' stands on the floor: '+box.min.y);assert(box.max.y<(which==='lobby'?2.2:1.35),which+' '+box.max.y);
  // Nothing else is where it stands.
  for(const other of zone.colliders){if(!other?.isBox3||other.isEmpty()||other.max.y<.2)continue;const own=other.min.x>box.min.x-.12&&other.max.x<box.max.x+.12&&other.min.z>box.min.z-.12&&other.max.z<box.max.z+.12;if(own)continue;const inner=box.clone().expandByScalar(-.03);inner.max.y=1;assert(!inner.intersectsBox(other),`${which} stands in ${JSON.stringify([other.min,other.max].map(v=>v.toArray().map(n=>+n.toFixed(2))))}`);}
  // From where the lift lets one out there is a way to it, and from there it can be pressed.
  const s=.25,key=(i,j)=>i+','+j,start=[Math.round(c.position.x/s),Math.round(c.position.z/s)],seen=new Set([key(...start)]),queue=[start];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(seen.has(k)||c.checkCollision((i+a)*s,(j+b)*s)||c.supportedHeight((i+a)*s,(j+b)*s)===null)continue;seen.add(k);queue.push([i+a,j+b]);}}
  let near=0;for(const k of seen){const [i,j]=k.split(',').map(Number),d=Math.hypot(i*s-at.x,j*s-at.z);if(d>1.7)continue;const eye=new V(i*s,1.7,j*s),hit=new THREE.Raycaster(eye,at.clone().sub(eye).normalize(),0,2.4).intersectObject(zone.zoneGroup,true).find(h=>h.object===keys[0]||h.object.visible&&h.object.material.visible!==false&&h.object.material.opacity>.3);if(hit?.object===keys[0])near++;}
  assert(near>=5,`${which}: it can be pressed from ${near} places`);
  if(which==='hall'){
    const notes=[],sound={playPianoNote:(...a)=>notes.push(a)},go=(sec,x,z,quiet=true)=>{for(let t=0;t<sec;t+=.1)zone.pianoNight(.1,{position:{x,z},quiet,sound});};
    go(200,at.x+3,at.z-2);assert.equal(notes.length,0,'never while somebody stands beside it');go(200,at.x+12,at.z+4,false);assert.equal(notes.length,0,'nor into a conversation');
    assert.equal(zone.hallPiano.open,false);go(400,at.x+12,at.z+4);assert(notes.length>=2&&notes.length<=5,notes.length+' notes in seven minutes');assert(notes.every(([n,o])=>n===5&&o.point));assert(zone.hallPiano.open,'the lid is up');
  }
}
let json=null;const store={getItem:()=>json,setItem:(_,v)=>{json=v;}},shift=role=>{json=null;return IdentityManager.createForTest(role,store);};
const doc=readFileSync(new URL('../../docs/narrative-v3/shared.md',import.meta.url),'utf8'),strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];
for(const text of strings(F.PIANO_TEXT)){assert(!CANDIDATES.some(c=>text.includes(c.name)),text);assert([...text].length<=62,text);assert.doesNotMatch(text,/任務|玩家|通關/);assert(doc.includes(text),'not in the document: '+text);}
for(const role of ['ZHANG','LI','ZHOU','CHEN']){
  const m=shift(role),{first,second}=F.TUNE,before=JSON.stringify(caseStatus(m));
  assert.equal(F.heardTune(m,first.slice(1)),null);assert.equal(F.heardTune(m,[1,2,...first]),'first');assert(F.playedFirst(m)&&!F.playedFirst(m));assert.equal(F.heardTune(m,first),null,'answered once');
  assert.equal(F.heardTune(m,[...first,...second]),null,'nobody plays what they have not found');assert.match(F.pianoLead('first_campus_8f',m.runSave),/白布/);
  assert(F.findHalf(m));assert.equal(F.pianoLead('first_campus_1f',m.runSave),F.PIANO_TEXT.leads.back);assert.equal(F.heardTune(m,[...first,...second.slice(1)]),null);assert.equal(F.heardTune(m,[3,...first,...second]),'duet');
  assert.equal(F.duetPages(m).length,4);assert(F.playedDuet(m));assert.equal(F.pianoLead('first_campus_1f',m.runSave),'');assert.equal(JSON.stringify(caseStatus(m)),before,'no evidence for 04:09');
  const other=shift(role);assert(F.findHalf(other));assert.equal(F.heardTune(other,first),null,'whoever has the second half plays on');
}
console.log=say;console.log('PASS two pianos out of the way, one note at night, one tune for four hands');process.exit(0);
