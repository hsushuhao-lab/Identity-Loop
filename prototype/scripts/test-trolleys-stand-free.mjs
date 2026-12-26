// A trolley, a wheelchair or a bed on wheels stands in nothing: not in a desk, a shelf or another trolley. With the
// equipment of the night shift and the furniture that is downloaded later in their places: the medicine trolley of
// the 4F station once stood thirty centimetres in the telephone table. node scripts/test-trolleys-stand-free.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {realModels} from './real-models.mjs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
await realModels();
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{HospitalSimulation}=await import('../src/core/HospitalSimulation.js');
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c);router.hospitalSimulation=new HospitalSimulation({storage:null});
const ROLLS=/cart|trolley|gurney|wheelchair|stretcher|linen|HOSPITAL_WHEELCHAIR/i,NOT=/caster|wheel_|fork|sling|trim|contact|label|tray|bottle|handle|flag|shadow|floor|sign|paper|hit|interaction/i,SKIP=/light|lamp|ceiling|wall|inlay|numeral|zone|backdrop|(?:^|_)art$|fittings|glass|door|gate|haze|rail|skirting/i;
const V=()=>new THREE.Vector3(),bad=[];let count=0;
/** The furniture of a floor: whole things, not their parts; what is flat, vast or up on the wall is none. */
function things(zone){
  const out=[];
  const visit=(o,depth)=>{
    if(!o.visible)return;const name=o.name||'';
    if(name&&!SKIP.test(name)&&depth>0){
      const b=new THREE.Box3();let any=false;o.traverse(m=>{if(m.isMesh&&m.visible&&m.material?.opacity!==0&&m.geometry?.attributes?.position){m.geometry.boundingBox||m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));any=true;}});
      if(any){const s=b.getSize(V());if(s.y>.35&&b.min.y<.35&&b.max.y<2.3&&s.x<3.2&&s.z<3.2&&s.x>.12&&s.z>.12){out.push({name,b,o});return;}}
    }
    if(depth<5)for(const k of o.children)visit(k,depth+1);
  };
  visit(zone.zoneGroup,0);return out;
}
for(const id of Object.keys(router.zones)){
  const zone=router.loadZone(id);zone.zoneGroup.updateMatrixWorld(true);const all=things(zone);
  for(const t of all){
    if(!ROLLS.test(t.name)||NOT.test(t.name))continue;count++;
    for(const u of all){
      if(u===t||t.o.getObjectById(u.o.id)||u.o.getObjectById(t.o.id)||u.o.parent===t.o.parent&&u.name.split('_')[0]===t.name.split('_')[0]&&!/\d$/.test(t.name))continue; // parts of one chair
      const i=t.b.clone().intersect(u.b);if(i.isEmpty())continue;const s=i.getSize(V());
      if(Math.min(s.x,s.z)>.05&&s.y>.05)bad.push(`${id}: ${t.name} stands ${Math.round(Math.min(s.x,s.z)*100)} cm in ${u.name} at ${((i.min.x+i.max.x)/2).toFixed(1)}, ${((i.min.z+i.max.z)/2).toFixed(1)}`);
    }
  }
}
const list=[...new Set(bad)];say(list.join('\n'));
assert.deepEqual(list,[]);assert(count>=10,count+' things on wheels');
say(`PASS ${count} trolleys, wheelchairs and beds on wheels stand free of every other piece`);process.exit(0);
