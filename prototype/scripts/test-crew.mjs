// The many (src/art/HospitalCrew.js): in every room of the hospital somebody is at work, waits or sleeps; whoever has something to
// say can be walked up to, aimed at with the game's own reticle and spoken to; nobody stands in furniture, in a doorway or in the way.
// node scripts/test-crew.mjs [zone,zone…]
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import * as THREE from 'three';
import {realModels} from './real-models.mjs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};await realModels();
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const {CREW,moveCrew}=await import('../src/art/HospitalCrew.js'),{CREW_VOICES}=await import('../src/story/CrewVoices.js'),{speakInWard}=await import('../src/story/WardVoices.js');
const V=THREE.Vector3,B=THREE.Box3,only=process.argv[2]?.split(',');
// ---- what they say
const beds=plan=>Object.values(plan.beds||{}).flat(),voices=Object.values(CREW).flatMap(plan=>[...(plan.folk||[]),...beds(plan)].map(one=>one.voice).filter(Boolean));
assert.deepEqual([...voices].sort(),Object.keys(CREW_VOICES).sort(),'every voice belongs to one person');assert(voices.length>=50);
const said=new Set();
for(const [id,v] of Object.entries(CREW_VOICES)){
  assert([...v.label].length<=14,v.label);assert(v.lines.length>=1&&v.lines.length<=3,id);
  for(const text of v.lines){assert(text.length<=62&&/^「.*」/.test(text),text);assert.doesNotMatch(text,/李承禮|張守恆|周啟文|陳柏勳|值班醫師|任務|玩家|選項/);assert(!said.has(text),text);said.add(text);}
  const shown=[];assert(speakInWard(id,{showDialogue:lines=>shown.push(lines)}));assert.deepEqual(shown[0].map(l=>l.text),[...v.lines]);assert(shown[0].every(l=>l.speaker===v.speaker));
}
// ---- where they are. Rooms that nobody is in, and why.
const EMPTY={
  '5f_weigh':'three places nobody has had yet','5f_staffway':'a way through','7f_corridor':'a way through','6f_mirror':'the sixth floor is as it always was',
  '7f_701':'the four whose names are missing','7f_702':'the four whose names are missing','7f_703':'the four whose names are missing','7f_704':'the four whose names are missing',
  '7f_bath':'one bathes alone','7f_shower':'one bathes alone','7f_wc':'one is alone there','7f_707':'made up for the inspection, nobody found for it',
  '1f_prayer':'nobody is to be in a prayer room','1f_musalla':'nobody is to be in a prayer room'
};
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c),free=(x,z)=>!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null;
let people=0,sleeping=0,spoken=0,nearest=9;const bad=[];
for(const [zoneId,plan] of Object.entries(CREW)){
  if(only&&!only.includes(zoneId))continue;
  const zone=router.loadZone(zoneId);c.position.y=1.7;zone.zoneGroup.updateMatrixWorld(true);
  for(const d of [...Object.values(zone.roomDoors||{}),...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);
  const folk=zone.crew.folk,here=folk.filter(one=>!one.gone);assert.equal(folk.length,(plan.folk||[]).length,zoneId);people+=here.length;sleeping+=zone.crew.beds.reduce((n,row)=>n+row.covers.length,0);
  const ways=[...(zone.wings||[]).flatMap(w=>w.openings.filter(o=>!o.free)),...(zone.passages||[])].map(o=>o.axis==='x'?[o.center,o.at]:[o.at,o.center]);
  for(const one of here){
    const {who}=one;assert(existsSync(new URL(`../public/assets/remaster/person-${who.model}.glb`,import.meta.url)),who.model);
    for(const [x,z] of ways){const d=Math.hypot(who.x-x,who.z-z);nearest=Math.min(nearest,d);if(d<.85)bad.push(`${zoneId} ${who.id} stands in a doorway (${d.toFixed(2)} m)`);}
    // Who sits is one with his chair, who lies with his bed, and an operating table is leant over.
    if(who.solid===false||['asleep','operate','kneel','reclined'].includes(who.pose))continue;
    const body=new B(new V(who.x-.14,.25,who.z-.14),new V(who.x+.14,1.6,who.z+.14));if(zone.colliders.some(b=>b.isBox3&&!b.isEmpty()&&!b.person&&b.intersectsBox(body)))bad.push(`${zoneId} ${who.id} stands inside of something`);
  }
  // Every room of the floor has somebody in it: these, or whoever was there before them.
  zone.zoneGroup.updateMatrixWorld(true);const at=[],p=new V();
  zone.zoneGroup.traverse(o=>{if(/^(NightWitness_|NightFolk_|Patient|Crew_(?!Field|Chair|Blanket)|Sleeper_|Annie)/.test(o.name)&&o.visible){o.getWorldPosition(p);at.push([p.x,p.z]);}});
  for(const w of zone.wings||[]){if(w.outside)continue;const [a,b,e,d]=w.rect;if(!EMPTY[w.id]&&!at.some(([x,z])=>x>=a-.05&&x<=e+.05&&z>=b-.05&&z<=d+.05)&&!(zone.folk||[]).some(f=>f.actor.position.x>=a&&f.actor.position.x<=e&&f.actor.position.z>=b&&f.actor.position.z<=d))(bad.lonely??=[]).push(`${zoneId} ${w.id} ${w.name}`);}
  // The two prayer rooms are empty, and nobody is put there later either.
  for(const w of zone.wings||[])if(/^1f_(prayer|musalla)$/.test(w.id)){const [a,b,e,d]=w.rect;for(const [x,z] of at)if(x>a&&x<e&&z>b&&z<d)bad.push('somebody is in '+w.id);}
  // Speaking to them: three places from which the reticle finds them, or two for whoever lies or sits in a corner.
  const mouths=zone.interactables.filter(o=>/^CrewVoice_/.test(o.name||'')&&o.userData.interactable);
  for(const hit of mouths){
    const aim=new B().setFromObject(hit).getCenter(new V());let seen=0,tried=0;
    for(const far of [1.3,1.8,1.0,2.2])for(let k=0;k<16&&seen<3;k++){
      const x=aim.x+far*Math.sin(k*2.399963),z=aim.z+far*Math.cos(k*2.399963);if(!free(x,z))continue;tried++;
      c.position.set(x,1.7,z);c.camera.position.set(x,1.7,z);c.camera.lookAt(aim);c.camera.updateMatrixWorld(true);c.updateRaycast();if(c.currentInteractable?.id===hit.userData.id)seen++;
    }
    spoken++;if(seen<2)bad.push(`${zoneId} ${hit.userData.voice} can be spoken to from ${seen} of ${tried} places`);
  }
  for(let i=0;i<3;i++)moveCrew(zone,.05,{eye:new V(folk[0]?.who.x||0,1.7,(folk[0]?.who.z||0)+1),ui:{}});
}
if(bad.lonely)bad.push(...bad.lonely.map(name=>'nobody is in '+name));
assert.deepEqual([...bad],[]);
say(`PASS ${people} people and ${sleeping} sleepers on ${only?.length||Object.keys(CREW).length} floors, somebody in every room; ${spoken} can be spoken to; the nearest to a door ${nearest.toFixed(1)} m`);process.exit(0);
