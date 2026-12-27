// Eyes look down through a slit in a ceiling. Where there is none - on the roof, under a branch, beneath the
// pergola - nothing looks down, and everywhere else the slit is in the real one, on the real floors.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{stageScare}=await import('../src/art/ScareStagings.js');
const FLOORS=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_5f','first_campus_7f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f'];
const seeded=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/0x1_0000_0000;};
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(68,1.6,.1,200),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),ray=new THREE.Raycaster();ray.camera=camera;
let tried=0,came=0,roof=0;const out=[];
for(const zoneId of FLOORS){
  const zone=router.loadZone(zoneId);scene.updateMatrixWorld(true);c.position.y=1.7;const random=seeded(zoneId.length*11+5);
  const env={zone,zoneId,camera,controller:c,audio:new Proxy({},{get:()=>()=>true}),random,reduced:false,torchOn:true,evidence:9,lamp(){},shock(){},subtitle(){}};
  const open=(zone.wings||[]).filter(w=>w.open),areas=[...open.map(w=>[w.rect,110,true]),...(zone.wings||[]).filter(w=>!w.open).map(w=>[w.rect,14,false]),[[c.position.x-16,c.position.z-9,c.position.x+16,c.position.z+9],60,false]];let here=0;
  for(const [[x1,z1,x2,z2],n,sky] of areas)for(let k=0,left=n;left>0&&k<n*12;k++){
    const x=x1+(x2-x1)*random(),z=z1+(z2-z1)*random(),a=random()*Math.PI*2;if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)continue;
    left--;tried++;c.teleport(x,1.7,z,a);camera.position.set(x,1.7,z);camera.lookAt(x-Math.sin(a)*5,1.7,z-Math.cos(a)*5);camera.updateMatrixWorld(true);
    const staged=stageScare('ceiling_eyes',env);if(sky)roof++;if(!staged)continue;
    const at=staged.root.position.clone();staged.dispose();came++;here++;
    assert(!open.some(w=>at.x>w.rect[0]&&at.x<w.rect[2]&&at.z>w.rect[1]&&at.z<w.rect[3]),`${zoneId}: eyes out of the night at ${at.x.toFixed(1)},${at.z.toFixed(1)}`);
    ray.set(new THREE.Vector3(at.x,1.9,at.z),new THREE.Vector3(0,1,0));ray.far=4;
    const above=ray.intersectObject(zone.zoneGroup,true).find(h=>h.object.isMesh);assert(above&&Math.abs(above.point.y-at.y)<.06,`${zoneId}: no ceiling for the slit at ${at.x.toFixed(1)},${at.z.toFixed(1)}`);
  }
  if(here)out.push(zoneId);
}
assert(roof>=100,'only '+roof+' places on the roof tried');assert(out.length>=9,'the eyes come on '+out);
console.log=log;console.log(`PASS ${came} slits in a real ceiling on ${out.length} floors, none in ${roof} places under the sky`);process.exit(0);
