// Nothing stands before a door. Every opening, room door and lift door on every floor, from both sides, with
// the furniture that is downloaded later in its place: a bench two steps before the laundry was only seen by
// the player. And whatever is seen standing on a floor has a body. node scripts/test-door-fronts.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {realModels} from './real-models.mjs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
await realModels();
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{HospitalSimulation}=await import('../src/core/HospitalSimulation.js');
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c);router.hospitalSimulation=new HospitalSimulation({storage:null,runKey:'x'});
/** [metres before the door, how much of its width may be covered there] */
const RULES=[[1.2,.16],[1.8,.50]],bad=[];let doors=0,things=0;
for(const id of Object.keys(router.zones)){
  const zone=router.loadZone(id);zone.zoneGroup.updateMatrixWorld(true);
  const leaves=[...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})],own=new Set(leaves.map(d=>d.closedBox)),list=[];
  for(const w of zone.wings||[])for(const o of w.openings||[])list.push([w.name||w.id,o.axis==='x'?o.center:o.at,o.axis==='x'?o.at:o.center,o.axis!=='x',o.width||1.2]);
  for(const d of leaves){const b=d.closedBox;if(!b||b.isEmpty())continue;const w=b.max.x-b.min.x,l=b.max.z-b.min.z;list.push([d.id||'door',(b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2,l>w,Math.max(w,l),d.fixed?Math.sign(l>w?Math.sin(d.root.rotation.y):Math.cos(d.root.rotation.y)):0]);}
  for(const r of zone.roomAreas||[])if(r.door&&r.rect&&!r.wing)list.push([r.name||r.id,r.door[0],r.door[2],Math.abs(r.door[0]-r.rect[0])<.3||Math.abs(r.door[0]-r.rect[2])<.3,1.2]);
  const seen=new Set();
  for(const [name,x,z,across,width,front=0] of list){
    const key=Math.round(x*2)+','+Math.round(z*2);if(seen.has(key))continue;seen.add(key);doors++;const half=Math.min(width,1.9)/2-.08;
    for(const side of front?[front]:[-1,1])for(const [deep,most] of RULES){ // behind one that never opens there is nothing
      const from=side>0?.12:-deep,to=side>0?deep:-.12,lane=new THREE.Box3(new THREE.Vector3(across?x+from:x-half,.2,across?z-half:z+from),new THREE.Vector3(across?x+to:x+half,1.9,across?z+half:z+to));
      const cover=new Array(40).fill(false);let who='';
      for(const b of zone.colliders){
        if(own.has(b)||b.person||b.isEmpty()||!b.intersectsBox(lane)||b.max.y>2.15&&(b.max.y-b.min.y>1.4||b.min.y>1.9))continue; // walls and lintels are the door
        const lo=(across?b.min.z-(z-half):b.min.x-(x-half))/(2*half)*40,hi=(across?b.max.z-(z-half):b.max.x-(x-half))/(2*half)*40;for(let i=0;i<40;i++)if(i+.5>lo&&i+.5<hi)cover[i]=true;
        who+=` [${[b.min.x,b.max.x,b.min.z,b.max.z].map(n=>n.toFixed(1))}]`;
      }
      const part=cover.filter(Boolean).length/40;if(part>most){bad.push(`${id} ${name} (${x.toFixed(1)},${z.toFixed(1)}): ${Math.round(part*100)} % covered within ${deep} m by${who}`);break;}
    }
  }
  zone.zoneGroup.traverse(o=>{
    if(!/^ArtAsset\/(officeChair|workDesk|storageCabinet|hospitalBed|bench)$/.test(o.name))return;for(let p=o;p;p=p.parent)if(!p.visible)return;
    const b=new THREE.Box3().setFromObject(o);if(b.isEmpty()||b.min.y>.3)return;things++;const middle=b.getCenter(new THREE.Vector3());middle.y=.4;
    if(!zone.colliders.some(q=>q.isBox3&&!q.isEmpty()&&q.clone().expandByScalar(.12).containsPoint(middle)))bad.push(`${id}: one walks through the ${o.name.slice(9)} at ${middle.x.toFixed(1)},${middle.z.toFixed(1)}`);
  });
}
assert.deepEqual(bad,[]);assert(doors>90&&things>50,`${doors} doors, ${things} pieces of furniture`);
say(`PASS ${doors} doors free on both sides, ${things} pieces of downloaded furniture one cannot walk through`);process.exit(0);
