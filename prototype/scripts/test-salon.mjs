// 理髮部, second campus, ground floor: 寶珠姨 can be reached and spoken to from in front of her,
// says her piece in one go, has a face of her own in the room and in the dialogue, and works
// among chairs, mirrors and hair, not in a consulting room. Headless. node scripts/test-salon.mjs
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{CORE_ORIGINS}=await import('../src/world/shared/VerticalCore.js');
const {SALON_VOICES,WARD_VOICES,speakInWard}=await import('../src/story/WardVoices.js'),{portraitFor}=await import('../src/ui/DialoguePortrait.js'),{sculpt}=await import('../src/art/WitnessFace.js');
const V=THREE.Vector3,c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c);
const zone=router.loadZone('second_campus_1f'),wing=zone.wings.find(w=>w.id==='s1_salon'),[x1,z1,x2,z2]=wing.rect;zone.zoneGroup.updateMatrixWorld(true);c.position.y=1.7;
for(const door of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])door.setClosed?.(false);
// 1. On foot from the lift, in through the door and up to her.
const cell=.2,free=(x,z)=>!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null,key=(i,j)=>i+','+j,[lx,lz]=CORE_ORIGINS.second_campus_1f,queue=[[Math.round(lx/cell),Math.round((lz+1.5)/cell)]],seen=new Set();
for(let n=0;n<queue.length;n++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const i=queue[n][0]+a,j=queue[n][1]+b,k=key(i,j);if(!seen.has(k)&&free(i*cell,j*cell)){seen.add(k);queue.push([i,j]);}}
const inside=queue.map(([i,j])=>[i*cell,j*cell]).filter(([x,z])=>x>x1&&x<x2&&z>z1&&z<z2);assert(inside.length*cell*cell>18,'room to move: '+(inside.length*cell*cell).toFixed(1));
const [her]=zone.salon.people;assert.equal(zone.salon.people.length,1);assert(zone.interactables.includes(her));
const at=her.getWorldPosition(new V());assert(at.x>x1&&at.x<x2&&at.z>z1&&at.z<z2);at.y=1.35;
const ray=new THREE.Raycaster(),stands=inside.filter(([x,z])=>{const from=new V(x,1.7,z),d=at.clone().sub(from),far=d.length();if(far>2.4||far<.6)return false;ray.set(from,d.normalize());ray.far=far;
  const hit=ray.intersectObject(zone.zoneGroup,true).find(h=>h.object.visible&&(h.object.material?.opacity??1)>.3);for(let o=hit?.object;o;o=o.parent)if(o===her)return true;return !hit;});
assert(stands.length>=6,'she can be spoken to from '+stands.length+' places');
// 2. One exchange of two to four lines; pressed again she says the same; never over somebody else.
const {userData:data}=her,voice=SALON_VOICES[data.voice];assert.equal(data.type,'ward_voice');assert([...data.label].length<=14&&data.label.includes('寶珠姨'));
for(let n=0;n<2;n++){const shown=[];assert.equal(speakInWard(data.voice,{showDialogue:lines=>shown.push(lines)}),true);assert.equal(shown.length,1);assert(shown[0].length>=2&&shown[0].length<=4);
  assert(shown[0].every(l=>l.scripted&&l.speaker===voice.speaker&&[...l.text].length<=62));}
assert.equal(speakInWard(data.voice,{dialogueSequence:{},showDialogue(){throw Error('cuts in');}}),false);
const all=voice.lines.join('');assert.doesNotMatch(all,/張守恆|李承禮|周啟文|陳柏勳|值班醫師|04:09|白袍/,'she would give it away');assert.match(all,/不詳男/);assert.match(all,/天橋/);
// 3. A face of her own, the same one in both places.
assert.equal(portraitFor(voice.speaker),'witnesses/salon');assert(existsSync(new URL('../public/assets/characters/witnesses/salon.webp',import.meta.url)));assert(sculpt('salon').attributes.position.count>0);
const names=[];her.traverse(o=>{if(/^WitnessFace_/.test(o.name))names.push(o.name);});assert.deepEqual(names,['WitnessFace_salon']);{const perm=her.getObjectByName('Witness_HairLocks');assert(perm,'her perm');perm.geometry.computeBoundingBox();const {min,max}=perm.geometry.boundingBox;assert(max.x-min.x>.26&&max.y-min.y>.27,'it stands off her head all round');assert(!her.getObjectByName('Witness_Perm'),'and is not worn twice');}
for(const {speaker} of Object.values(WARD_VOICES))assert.notEqual(portraitFor(speaker),'witnesses/salon',speaker);
// 4. She moves and the pole turns, but not with reduced motion; nothing here is a clinic any more.
const glass=wing.group.getObjectByName('SalonPoleGlass'),y=()=>glass.material.map.offset?.y??0,eye=new V(at.x-1.4,1.7,at.z+.6);wing.group.visible=true;
const before=y();for(let t=0;t<1;t+=.05)zone.salon.tick(.05,eye,voice.speaker);const after=y();assert.notEqual(before,after);
zone.moments.calm=true;zone.salon.tick(.5,eye);assert.equal(y(),after,'the pole turns although motion is reduced');zone.moments.calm=false;
const kinds=new Set();wing.group.traverse(o=>kinds.add(o.name));for(const name of ['Wing_SalonMirror','Wing_SalonWash','Wing_SalonPerm','Wing_SalonTowels','Wing_SalonBroom','Moment_salon-seat','WingPaper_Prices'])assert(kinds.has(name),name);
assert(![...kinds].some(n=>/Clinic/.test(n)));
for(const file of ['src/art/LiftLanding.js','src/art/Salon.js','src/art/WingRooms.js'])assert.doesNotMatch(readFileSync(new URL('../'+file,import.meta.url),'utf8'),/內科門診|11–13/,file);
say(`PASS 理髮部: ${inside.length*cell*cell|0} m² to walk on, ${stands.length} places to speak to her from, one exchange of ${voice.lines.length} lines, her own face`);process.exit(0);
