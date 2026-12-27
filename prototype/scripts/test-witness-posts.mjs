import assert from 'node:assert/strict';
import {people,interviewLead,posts} from '../src/story/NightInterviews.js';
import {Scene,Mesh,BoxGeometry,PerspectiveCamera,Box3,Vector3,Raycaster} from 'three';
import {firstWorldSurface} from '../src/player/TapDestination.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {postWitness,witnessInView} from '../src/art/NightWitnesses.js';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,createElement:()=>({getContext:()=>context})};
const floors={
 first_campus_1f:[3,4.82,'call:desk',3,4],
 first_campus_2f:[12.2,-5.5,'ER_DOCTOR_CHARTING',13,-6.64],
 first_campus_3f:[16,-.2,'316_SPARE_KEY',19,.12],
 first_campus_4f:[.5,-3.2,'IDENTITY_4F_NURSE_STATION',-3.35,-4],
 first_campus_8f:[-16.35,-8.8,'IDENTITY_HISTORY_GROUP_PHOTO',-17.05,-8.8],
 second_campus_1f:[75.24,-3.15,'IDENTITY_SECOND_GUARD_LOGBOOK',75,-3.1],
 second_campus_5f:[66.5,-18.6,'SECOND_CHEST_PATIENT',67.9,-18.6]
};
for(const [key,[x,z,item,px,pz]] of Object.entries(floors)){
 const [id]=people[key],lead=interviewLead(key,'ZHANG',{});
 assert.doesNotMatch(lead,/電梯旁/);
 assert(lead.includes(posts[id][0]));
 const zone=new WorldRouter(new Scene(),new PerspectiveCamera(),null).loadZone(key);
 const spots=new Set(),poses=new Set();
 for(const seed of [0,127]){
   const {actor,tick}=postWitness(zone,key,seed);
   const box=zone.colliders.at(-1);
   const camera=new PerspectiveCamera();
   camera.position.set(x,1.7,z);
   camera.lookAt(actor.position.x,1.42,actor.position.z);
   const post=actor.position.clone();
   zone.zoneGroup.updateMatrixWorld(true);
   for(let i=0;i<20;i++)tick(.02,camera.position,false,false,.8-i*.02);
   if(id==='er'||id==='history'||id==='cleaner'&&!seed){
     assert(Math.abs(Math.hypot(actor.position.x-x,actor.position.z-z)-.56)<.01,id+' should approach and stop short');
     zone.zoneGroup.updateMatrixWorld(true);
     const sight=new Raycaster(camera.position,actor.position.clone().setY(1.42).sub(camera.position).normalize(),0,2.5);
     assert.equal(firstWorldSurface({navigationRoot:zone.zoneGroup,interactables:zone.interactables},sight)?.object,actor);
   }
   if(['clerk','watch','patient','lin'].includes(id))assert(actor.position.equals(post),id+' cannot cross the furniture');
   for(let i=20;i<=40;i++)tick(.02,camera.position,false,false,.8-i*.02);
   assert(actor.position.equals(post),id+' must return to post');
   if(id==='er'){
     const cart=new Mesh(new BoxGeometry(.45,.85,.45));
     cart.position.lerpVectors(camera.position,post,.5);cart.position.y=.425;
     zone.zoneGroup.add(cart);zone.zoneGroup.updateMatrixWorld(true);
     assert(witnessInView(zone,actor,camera),'low cart should not obscure face');
     tick(.02,camera.position,false,false,.4);
     assert(actor.position.equals(post),'do not cross uncollidable cart');
     tick(.02,camera.position,false,false,0);
     cart.removeFromParent();
     const barrier=new Box3().setFromObject(cart);
     zone.colliders.push(barrier);
     tick(.02,camera.position,false,false,.4);
     assert(actor.position.equals(post),'do not cross hidden collider');
     zone.colliders.pop();
     tick(.02,camera.position,false,false,0);
     const nearby=post.clone().lerp(camera.position,.3);
     tick(.02,nearby,false,false,.4);
     assert(actor.position.equals(post),'not enough room to move');
     tick(.02,camera.position,false,false,0);
     tick(.02,camera.position,false,false,.4);
     assert(!actor.position.equals(post));
     tick(.02,camera.position,false,false,0);
     assert(actor.position.equals(post),'disabling scares cancels rush');
   }
   zone.colliders.pop();
   zone.zoneGroup.updateMatrixWorld(true);
   spots.add(actor.position.toArray().join(','));
   poses.add(actor.getObjectByName('Attendant_ScrubTop').matrixWorld.elements.join(','));
   assert.equal(actor.userData.id,'staff:'+id);
   assert(zone.colliders.every(b=>!b.intersectsBox(box)),key+' overlaps furniture');
   assert(zone.colliders.every(b=>b.distanceToPoint(camera.position)>=.27),key+' approach blocked');
   assert(witnessInView(zone,actor,camera),key+' hidden');
   const eye=new Vector3(px,1.7,pz);
   assert(box.distanceToPoint(eye)>.32,item+' approach');
   const target=zone.interactables.find(o=>o.userData.id===item);
   const aim=new Box3().setFromObject(target).getCenter(new Vector3());
   const ray=new Raycaster(eye,aim.sub(eye).normalize(),0,2.5);
   const hit=firstWorldSurface({navigationRoot:zone.zoneGroup,interactables:zone.interactables},ray);
   assert.equal(hit?.object?.userData.id,item,item+' hidden by '+hit?.hit.object.name);
   zone.zoneGroup.traverseVisible(obj=>{
    if(!obj.isMesh||obj.material.transparent||obj.geometry.attributes.position.count>2000)return;
    for(let p=obj;p;p=p.parent)if(p===actor)return;
    const b=new Box3().setFromObject(obj);
    if(b.max.y>.08&&b.min.y<1.72&&b.max.x-b.min.x<8)assert(!b.intersectsBox(box),key+' intersects '+obj.name);
   });
   const wall=new Mesh(new BoxGeometry(.6,.6,.6));
   wall.position.lerpVectors(camera.position,actor.position,.5);wall.position.y=1.55;
   zone.zoneGroup.add(wall);wall.updateMatrixWorld(true);
   assert(!witnessInView(zone,actor,camera),key+' through wall');
   wall.removeFromParent();
   camera.rotateY(Math.PI);
   assert(!witnessInView(zone,actor,camera));
   actor.removeFromParent();zone.interactables.pop();
 }
 assert.equal(spots.size,posts[id].length-1,key);
 assert.equal(poses.size,2,key);
}
console.log('PASS seven workplaces, two shifts, rush and return, low furniture and collider fallback, occlusion and rear-view checks');
