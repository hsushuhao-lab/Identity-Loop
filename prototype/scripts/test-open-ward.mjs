// The emergency observation ward is one room: from the glass doors to the hillside exit nothing
// but columns and half-height glass stands between the bed rows and the corridor. It is crowded,
// yet a lane of 1.2 m runs past every bed, and everybody who says something can be reached.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const {WARD_VOICES,speakInWard}=await import('../src/story/WardVoices.js'),{portraitFor}=await import('../src/ui/DialoguePortrait.js');
const camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),camera,c);
const zone=router.loadZone('first_campus_2f'),root=zone.zoneGroup,ward=zone.openWard;root.updateMatrixWorld(true);
const V=THREE.Vector3;
// 1. The beds: 01 to 22 without a gap, none in another or in anything solid, most of them taken.
assert.deepEqual(ward.beds.map(b=>b.number),Array.from({length:22},(_,i)=>i+1));
assert.equal(ward.beds.filter(b=>b.taken).length>=14,true,'most beds are taken');
const others=zone.colliders.filter(b=>!ward.beds.some(bed=>bed.box===b));
for(const {number,box} of ward.beds){
  const inner=box.clone().expandByScalar(-.02);
  for(const other of ward.beds)assert(other.number===number||!inner.intersectsBox(other.box),`${number} stands in ${other.number}`);
  const hit=others.find(b=>b.intersectsBox(inner));assert(!hit,`${number} stands in something at ${hit?.min.toArray().map(v=>v.toFixed(2))}`);
}
// 2. On foot from the triage corridor, 1.2 m wide, through doors that stand open.
assert.equal(zone.accessDoors.ER_BEDS.closed,false,'the ward stands open');
const step=.1,boxes=zone.colliders.filter(b=>b.min.y<1.7&&b.max.y>.36),floors=zone.walkables.map(m=>new THREE.Box3().setFromObject(m));
const reach=(from,r)=>{
  const key=(i,j)=>i+','+j,free=(x,z)=>floors.some(b=>x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z)&&!boxes.some(b=>Math.max(b.min.x-x,0,x-b.max.x)**2+Math.max(b.min.z-z,0,z-b.max.z)**2<r*r);
  const start=from.map(v=>Math.round(v/step)),seen=new Set([key(...start)]),queue=[start];
  for(let n=0;n<queue.length;n++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const i=queue[n][0]+a,j=queue[n][1]+b,k=key(i,j);if(!seen.has(k)&&free(i*step,j*step)){seen.add(k);queue.push([i,j]);}}
  return queue.map(([i,j])=>[i*step,j*step]);
};
const lane=reach([4,0],.6),near=(box,most)=>lane.some(([x,z])=>Math.hypot(Math.max(box.min.x-x,0,x-box.max.x),Math.max(box.min.z-z,0,z-box.max.z))<most);
for(const {number,box} of ward.beds)assert(near(box,.75),`no lane of 1.2 m runs past ${number}`);
assert(lane.some(([x,z])=>x>20.8&&Math.abs(z)<.3),'the way to the hillside exit is blocked');
assert(lane.some(([x,z])=>Math.abs(x-12.5)<.2&&z<-3&&z>-3.3),'the way to 208 is blocked');
// 3. One room: over the beds nothing closes the view between the three parts of it.
const ray=new THREE.Raycaster(),clear=(a,b)=>{const from=new V(...a),d=new V(...b).sub(from);ray.set(from,d.clone().normalize());ray.far=d.length();const hit=ray.intersectObject(root,true).find(h=>h.object.visible&&h.object.material?.opacity!==0&&!h.object.material?.transparent);assert(!hit,`${a} does not see ${b}: ${hit?.object.name} at ${hit?.point.toArray().map(v=>v.toFixed(2))}`);};
const along=[];for(let x=9.4;x<21.8;x+=.1)if(!root.getObjectByName('x')){const from=new V(x,1.75,0),d=new V(0,0,1);ray.set(from,d);ray.far=5.4;along.push(!ray.intersectObject(root,true).some(h=>h.object.visible&&!h.object.material?.transparent));}
assert(along.filter(Boolean).length/along.length>.8,'something like a wall stands between corridor and beds: '+(along.filter(Boolean).length/along.length).toFixed(2));
clear([8.8,1.7,.3],[21.4,1.7,.3]);clear([14.8,1.7,5.7],[19.8,1.7,-6]);clear([10.4,1.7,5.7],[21.4,1.7,5.8]);
// 4. The people: each in front of somebody who can stand there, one exchange, nobody named.
c.interactables=zone.interactables;const stand=reach([4,0],.3);
assert.equal(ward.people.length,Object.keys(WARD_VOICES).length);assert(ward.people.length>=5);
for(const who of ward.people){
  const {voice,label,id}=who.userData,at=new THREE.Box3().setFromObject(who).getCenter(new V());if(voice==='mate'||voice==='porter')at.y=1.25;
  assert(label&&zone.interactables.includes(who),id);
  const seen=stand.some(([x,z])=>{const from=new V(x,1.7,z),d=at.clone().sub(from);if(d.length()>2.4||d.length()<.5)return false;ray.set(from,d.normalize());ray.far=2.6;const hit=ray.intersectObject(root,true).find(h=>h.object.visible&&(h.object===who||h.object.material?.opacity!==0));let o=hit?.object;while(o&&o!==who)o=o.parent;return o===who;});
  assert(seen,id+' cannot be spoken to from anywhere');
  const shown=[],ui={showDialogue(lines){shown.push(lines);}};
  assert.equal(speakInWard(voice,ui),true);assert.equal(shown.length,1);const lines=shown[0];
  assert(lines.length<=3&&lines.every(l=>l.scripted&&[...l.text].length<=62),voice+' talks too long');
  assert.notEqual(portraitFor(lines[0].speaker),undefined,voice+' has no portrait rule');
  assert.doesNotMatch(lines.map(l=>l.text).join(''),/張守恆|李承禮|周啟文|陳柏勳|值班醫師|04:09/,voice);
  assert.equal(speakInWard(voice,{dialogueSequence:{},showDialogue(){throw Error('cuts in');}}),false);
}
const all=Object.values(WARD_VOICES).flatMap(v=>v.lines).join('');assert.match(all,/0217/);assert.match(all,/409/);assert.match(all,/志遠/);assert.match(all,/白袍，戴口罩/);
// 5. The evidence and the story bed are where they were promised.
assert(zone.interactables.some(o=>o.userData?.id==='WING_2F_WRISTBAND'));
assert(new THREE.Box3().setFromObject(zone.janeDoeHit).getCenter(new V()).distanceTo(new V(10.5,.9,10.3))<.3,'the story patient lies in 01');
// 6. It lives: heads turn, a hand lifts, somebody turns over, and nothing leaves its bed.
const eye=new V(14.8,1.7,5.7),before=ward.life.filter(l=>l.face).map(l=>[l,l.face.rotation.z,l.limb?.rotation.x]);let turned=0,lifted=0;
for(let t=0;t<30;t+=.05){ward.tick(.05,eye);for(const [l,z,x] of before){turned=Math.max(turned,Math.abs(l.face.rotation.z-z));if(l.limb)lifted=Math.max(lifted,Math.abs(l.limb.rotation.x-x));}}
assert(turned>1.5&&lifted>.4);
for(const l of ward.life)if(l.turns){l.over.geometry.computeBoundingBox();const b=l.over.geometry.boundingBox;assert(b.max.x-b.min.x<1&&b.max.y<.45);}
say(`PASS open ward: 22 beds, ${ward.beds.filter(b=>b.taken).length} taken, ${ward.people.length} people to speak to, lanes of 1.2 m past every bed`);process.exit(0);
