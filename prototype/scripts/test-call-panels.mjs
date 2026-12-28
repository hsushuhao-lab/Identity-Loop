// A call panel is read from in front. No trolley, wheelchair or chair may stand between it and somebody who
// has come up to it: the treatment trolley once hid the lit plate under the glass of the 4F station, all of it.
// Every call panel of every floor, and on the fourth floor whatever hangs on a wall. node scripts/test-call-panels.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as THREE from 'three';
import {realModels} from './real-models.mjs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
await realModels();
const {roster,rounds}=await import('../src/art/NightWitnesses.js'),{WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{HospitalSimulation}=await import('../src/core/HospitalSimulation.js');
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c);router.hospitalSimulation=new HospitalSimulation({storage:null});
const V=(x,y,z)=>new THREE.Vector3(x,y,z),bad=[],line=new THREE.Ray(),hit=V();let panels=0,papers=0;
/** centre, the way it faces, half its width and height. A panel is free from the middle and from both sides; for a
    paper on the wall one good place to read it from is enough. */
function seen(zone,name,at,face,half,tall,own=()=>false,paper=false){
  const side=V(face.z,0,-face.x),boxes=zone.colliders.filter(b=>b.isBox3&&!b.isEmpty()&&!b.person&&!own(b)&&b.max.y>.1&&b.min.y<1.9);
  let good=0;
  for(const [far,off] of paper?[.7,1,1.35,1.7].flatMap(f=>[0,-.4,.4,-.8,.8].map(o=>[f,o])):[[1.0,0],[1.35,0],[1.35,-.45],[1.35,.45]]){
    const eye=at.clone().addScaledVector(face,far).addScaledVector(side,off);eye.y=1.7;
    const stands=!boxes.some(b=>Math.hypot(Math.max(b.min.x-eye.x,0,eye.x-b.max.x),Math.max(b.min.z-eye.z,0,eye.z-b.max.z))<c.playerRadius);
    let hidden=0,total=0;
    for(const u of [-.9,-.45,0,.45,.9])for(const v of [-.8,0,.8]){
      const to=at.clone().addScaledVector(side,u*half).addScaledVector(face,.05);to.y+=v*tall;const far=to.distanceTo(eye);line.set(eye,to.clone().sub(eye).normalize());total++;
      if(boxes.some(b=>line.intersectBox(b,hit)&&hit.distanceTo(eye)<far-.02))hidden++;
    }
    if(stands&&hidden<=total/5)good++;if(paper)continue;
    if(!stands&&!off)bad.push(`${name}: something stands where one reads it, ${far} m before it`);
    if(hidden>total/3)bad.push(`${name}: ${hidden} of ${total} points hidden from ${far} m, ${off} aside`);
  }
  if(!good)bad.push(`${name}: there is no place to read it from`);
}
for(const id of Object.keys(router.zones)){
  const zone=router.loadZone(id);zone.zoneGroup.updateMatrixWorld(true);
  for(const o of zone.interactables){
    if(o.userData?.type!=='night_station')continue;panels++;
    const size=new THREE.Box3().setFromObject(o).getSize(V()),face=o.getWorldDirection(V());seen(zone,`${id} ${o.userData.label}`,o.getWorldPosition(V()),face,Math.max(size.x,size.z)/2,size.y/2);
  }
  if(id!=='first_campus_4f')continue;
  // The plate under the glass comes with the downloaded station: its place is read from the model itself.
  let file=readFileSync(new URL('../public/assets/remaster/station4.glb',import.meta.url));if(file[0]===0x1f)file=gunzipSync(file);
  const bay=JSON.parse(file.subarray(20,20+file.readUInt32LE(12))).nodes.find(n=>n.name==='CallBay'),m=bay.matrix?new THREE.Matrix4().fromArray(bay.matrix):new THREE.Matrix4().compose(V(...bay.translation||[0,0,0]),new THREE.Quaternion(...bay.rotation||[0,0,0,1]),V(...bay.scale||[1,1,1])),at=V(-.82,.69,.235).applyMatrix4(m),face=V(0,0,1).transformDirection(m);
  panels++;seen(zone,'4F the lit call plate',at,face,.815,.285,b=>b.containsPoint(V(at.x-face.x*.25,at.y,at.z)));
  // Nor does she who works there: her post and the places she walks to are beside it, not before it.
  const [,,,x,z]=roster['14'];for(const [dx,dz] of [[0,0],...rounds.lin]){
    const along=Math.abs(z+dz-at.z),off=(x+dx-at.x)*face.x;assert(along>1.35||off<0||off>2.4,`林婉真 stands before the call plate at ${x+dx},${z+dz}`);
    const spot=V(x+dx,1,z+dz);assert(!zone.colliders.some(b=>b.isBox3&&!b.person&&!b.isEmpty()&&b.clone().expandByScalar(.2).containsPoint(spot)),`林婉真 has no room at ${x+dx},${z+dz}`);
  }
  for(const o of zone.interactables){
    const u=o.userData||{};if(!o.visible||!o.isMesh||!u.interactable||!/notice|poster|paper|document|report|sheet|plaque|board/i.test((u.type||'')+(u.id||''))||u.type==='night_station')continue;
    const box=new THREE.Box3().setFromObject(o),size=box.getSize(V()),mid=box.getCenter(V());if(size.y<.2||Math.min(size.x,size.z)>.12||mid.y<1)continue; // what lies on a desk is read from above
    const dir=o.getWorldDirection(V());if(Math.abs(dir.y)>.5)continue;dir.y=0;dir.normalize();papers++;
    seen(zone,`4F ${u.label||u.id}`,mid,dir,Math.max(size.x,size.z)/2,size.y/2,b=>b.containsPoint(V(mid.x-dir.x*.1,mid.y,mid.z-dir.z*.1)),true);
  }
}
say([...new Set(bad)].join('\n'));
assert.deepEqual(bad,[]);assert(panels>=4&&papers>=2,`${panels} panels, ${papers} papers`);
say(`PASS ${panels} call panels and ${papers} papers on the walls of the fourth floor: nothing stands before them`);process.exit(0);
