// Who else is awake (src/art/NightFolk.js): every one of them stands on free floor off the doors, can be walked up to, aimed
// at and spoken to, has a figure, a face and three sentences of his own, and greets somebody else once the hospital has begun
// to take the player for a patient. node scripts/test-night-folk.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {existsSync} from 'node:fs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const {FOLK,moveFolk}=await import('../src/art/NightFolk.js'),{FOLK_VOICES,WARD_VOICES,SALON_VOICES,speakInWard,wardLines}=await import('../src/story/WardVoices.js'),{portraitFor}=await import('../src/ui/DialoguePortrait.js');
const {standing}=await import('../src/story/BedOrders.js'),{awakeTalk}=await import('../src/story/AwakeHouse.js');
const V=THREE.Vector3,B=THREE.Box3,all=Object.entries(FOLK).flatMap(([zone,list])=>list.map(one=>({zone,...one})));
assert(all.length>=12);assert.deepEqual(all.map(o=>o.id).sort(),Object.keys(FOLK_VOICES).sort());assert.equal(new Set(all.map(o=>o.id)).size,all.length);
for(const floor of ['first_campus_1f','first_campus_3f','first_campus_5f','first_campus_7f','first_campus_8f','second_campus_1f','second_campus_2f'])assert(FOLK[floor]?.length,floor+' has nobody new');
// ---- what they say
const said=new Set([...Object.values(WARD_VOICES),...Object.values(SALON_VOICES)].flatMap(v=>v.lines)),faces=new Set();
for(const [id,v] of Object.entries(FOLK_VOICES)){
  assert.match(v.speaker,/^[^・]+・[^・]+$/);assert([...v.label].length<=14,v.label);assert.equal(v.lines.length,3,id);
  for(const text of [...v.lines,v.later]){assert(text.length<=62&&/^「.*」$/.test(text),text);assert(!said.has(text),text);said.add(text);assert.doesNotMatch(text,/李承禮|張守恆|周啟文|陳柏勳|任務|玩家|選項/);}
  const face=portraitFor(v.speaker);assert.equal(face,'witnesses/'+id,v.speaker);assert(!faces.has(face));faces.add(face);assert(existsSync(new URL(`../public/assets/characters/${face}.webp`,import.meta.url)),face);assert(existsSync(new URL(`../public/assets/remaster/person-${id}.glb`,import.meta.url)),id+' has no figure');
  const shown=[],ui={showDialogue:lines=>shown.push(lines)};assert(speakInWard(id,ui));assert.deepEqual(shown[0].map(l=>l.text),[...v.lines]);assert(shown[0].every(l=>l.speaker===v.speaker));assert(!speakInWard(id,{...ui,dialogueSequence:{}}),'not into somebody else\'s words');
  // Two of them have an errand to give in a shift (story/AwakeHouse.js): then they speak of that, and the check of the errands reads it.
  const calm={evidence:{}},doubted={evidence:{}},now=awakeTalk(id,calm)?.lines||v.lines;assert.deepEqual(wardLines(id,calm),now);if(now!==v.lines)assert.equal(now[0],v.lines[0],id);
  // Whoever refused enough orders is a visitor, then a patient: they say so once, and then what they always say.
  for(const k of ['o1','o2','o3'])(doubted.orders??={})[k]='refused';
  if(standing(doubted)>=2){assert.equal(wardLines(id,doubted)[0],v.later);assert.deepEqual(wardLines(id,doubted),now);}else assert.fail('the hospital has not begun to doubt: '+standing(doubted));
}
// ---- where they are
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c),free=(x,z)=>!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null;let near=9;
for(const [zoneId,list] of Object.entries(FOLK)){
  const zone=router.loadZone(zoneId);c.position.y=1.7;for(const d of Object.values(zone.roomDoors||{}))d.setClosed(false);zone.zoneGroup.updateMatrixWorld(true);assert.equal(zone.folk?.length,list.length,zoneId);
  const doors=[...(zone.wings||[]).flatMap(w=>w.openings.filter(o=>!o.free)),...(zone.passages||[])].map(o=>o.axis==='x'?[o.center,o.at]:[o.at,o.center]);
  for(const one of list){
    const f=zone.folk.find(q=>q.id===one.id),data=f.actor.userData,p=f.actor.position;assert.equal(data.type,'ward_voice');assert.equal(data.voice,one.id);assert(data.interactable);assert(zone.interactables.includes(f.actor));
    for(const [x,z] of doors){const d=Math.hypot(p.x-x,p.z-z);near=Math.min(near,d);assert(d>1.25,`${one.id} stands in a doorway (${d.toFixed(2)} m)`);}
    // His body is in nobody's furniture; one can stand before him and he is what one sees.
    if(one.seat===undefined){const body=new B(new V(p.x-.16,.25,p.z-.16),new V(p.x+.16,1.6,p.z+.16));assert(!zone.colliders.some(b=>b.isBox3&&!b.isEmpty()&&!b.person&&b.intersectsBox(body)),one.id+' stands inside of something');}
    let seen=0;const ray=new THREE.Raycaster();ray.far=3.2;
    for(let a=0;a<24;a++)for(const far of [1.2,1.7,2.3]){const x=p.x+far*Math.sin(a*Math.PI/12),z=p.z+far*Math.cos(a*Math.PI/12);if(!free(x,z))continue;
      const eye=new V(x,1.7,z),aim=new V(p.x,one.seat===undefined?1.35:.98,p.z);ray.set(eye,aim.clone().sub(eye).normalize());const hits=ray.intersectObjects(zone.zoneGroup.children,true).filter(h=>{for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return h.object.isMesh&&!(h.object.material.transparent&&h.object.material.opacity<.3&&!h.object.parent?.name?.startsWith('NightFolk'));});
      let o=hits[0]?.object;while(o&&o!==f.actor)o=o.parent;if(o===f.actor)seen++;}
    assert(seen>=3,`${one.id} can be spoken to from ${seen} places only`);
    // Seated: the soles on the floor, not in it.
    const eye=new V(p.x+2,1.7,p.z+2);for(let i=0;i<8;i++)moveFolk(zone,.05,{eye,ui:{}});zone.zoneGroup.updateMatrixWorld(true);
    for(const side of [-1,1]){const shoe=f.actor.getObjectByName('Attendant_Shoe_'+side)||f.actor.getObjectByName('Attendant_Foot_'+side);if(!shoe)continue;const low=new B().setFromObject(shoe).min.y;assert(low>-.035&&low<.06,`${one.id}: a sole at ${low.toFixed(3)} m`);}
  }
}
say(`PASS ${all.length} more people on ${Object.keys(FOLK).length} floors, each with a face, a figure and three sentences; the nearest to a door ${near.toFixed(1)} m`);process.exit(0);
