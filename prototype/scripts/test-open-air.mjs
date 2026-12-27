// The places under the open sky: from anywhere in them there is something to be seen in every direction. A gap in the
// printed night, or an outer wall left out because its room is not drawn from here, shows as a pale patch.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
console.info=console.warn=()=>{};const quiet=console.log;console.log=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{showWings}=await import('../src/world/shared/FloorWings.js');
const FLOORS=process.argv[2]?[process.argv[2]]:['first_campus_5f','first_campus_7f','first_campus_8f'],PITCH=[-24,-12,-4,1,6,14,30];
let places=0,looks=0;const size=new THREE.Vector3();
for(const id of FLOORS){
  const scene=new THREE.Scene(),router=new WorldRouter(scene,new THREE.PerspectiveCamera(),null),zone=router.loadZone(id),open=zone.wings.filter(w=>w.open);
  assert.ok(open.length,`${id} has a place under the open sky`);
  for(const door of Object.values(zone.accessDoors||{}))door.setClosed?.(false);
  scene.updateMatrixWorld(true);const ray=new THREE.Raycaster();ray.far=90;
  for(const wing of open){
    const [x1,z1,x2,z2]=wing.rect,gaps=[];places++;
    for(const fx of [.04,.35,.68,.96])for(const fz of [.08,.5,.92]){
      const eye=new THREE.Vector3(x1+(x2-x1)*fx,1.65,z1+(z2-z1)*fz),big=[];showWings(zone,eye);
      // Only what is large closes a direction: walls, floors, the night itself. A leaf in front of a gap does not count.
      scene.traverseVisible(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;o.geometry.boundingBox||o.geometry.computeBoundingBox();o.geometry.boundingBox.getSize(size);if(Math.max(size.x,size.y,size.z)>1.2)big.push(o);});
      for(let yaw=0;yaw<360;yaw+=4)for(const pitch of PITCH){
        const a=yaw*Math.PI/180,p=pitch*Math.PI/180;ray.set(eye,new THREE.Vector3(Math.cos(p)*Math.sin(a),Math.sin(p),Math.cos(p)*Math.cos(a)));looks++;
        if(!ray.intersectObjects(big,false).length)gaps.push(`from ${eye.x.toFixed(1)},${eye.z.toFixed(1)} yaw ${yaw} pitch ${pitch}`);
      }
      // Just over the top and just under the foot of the outer walls next to it the night goes on.
      for(const [axis,at,a,b] of wing.beside)for(let u=a+.2;u<b;u+=.7)for(const y of [3.215,-.015]){
        const to=new THREE.Vector3(axis==='x'?u:at,y,axis==='x'?at:u);ray.set(eye,to.sub(eye).normalize());looks++;
        if(!ray.intersectObjects(big,false).length)gaps.push(`from ${eye.x.toFixed(1)},${eye.z.toFixed(1)} past the wall at ${u.toFixed(1)}, ${y}`);
      }
    }
    assert.deepEqual(gaps,[],`${id} ${wing.name}: nothing is drawn in these directions`);
    // The night stays outside: none of it hangs in a room.
    if(wing.under){assert.ok(zone.wings.find(w=>w.id===wing.under)?.group.getObjectByName('WingSky'),`${wing.name}: whose night`);continue;}
    const sky=wing.group.getObjectByName('WingSky');assert.ok(sky,`${wing.name} has a night`);
    const at=sky.geometry.attributes.position,inside=[],mid=new THREE.Vector3(),v=new THREE.Vector3();
    for(let i=0;i<at.count;i+=3){mid.set(0,0,0);for(let k=0;k<3;k++)mid.add(v.fromBufferAttribute(at,i+k));mid.divideScalar(3).applyMatrix4(sky.matrixWorld);
      if(mid.y>.05&&mid.y<3.1)for(const w of zone.wings)if(!w.open&&mid.x>w.rect[0]+.1&&mid.x<w.rect[2]-.1&&mid.z>w.rect[1]+.1&&mid.z<w.rect[3]-.1)inside.push(`${w.name} at ${mid.toArray().map(n=>n.toFixed(1))}`);}
    assert.deepEqual([...new Set(inside)],[],`${id} ${wing.name}: the night hangs in a room`);
  }
}
console.log=quiet;console.log(`PASS ${places} open places, ${looks} looks: something is drawn in every direction, and no night in the rooms`);
