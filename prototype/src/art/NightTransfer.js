import {flatFloorCovers,hallBlocked,obstacles,pathClear} from './HallClearance.js';
import {hallReady,occupyHall} from './HallEncounter.js';
import * as T from 'three';
import {addModel} from './NightFurnishings.js';
import {addStaff} from './NightWitnesses.js';

// The attendant faces local -Z. His hands, the rail and the casters travel together.
function emptyTrolley(root){
 const steel=0x9fa9a0,enamel=0x456969,rubber=0x343737,linen=0xd2d0b6;
 const ends=[-.75,-2.04],sides=[-.28,.28];
 addModel(root,'TransferBed',s=>{
   s.rounded(0,.744,-1.4,.735,.09,1.72,.038,enamel);
   s.rounded(0,.843,-1.4,.68,.126,1.64,.055,linen);
   s.sheet(0,.905,-1.4,.65,1.56,0xe0deca,0,(x,z)=>.012+.009*Math.cos(x*29+z*7)+.01*Math.sin(z*20-x*14));
   s.rounded(0,.963,-.874,.535,.104,.38,.05,0xe7e2c9,-.085);
   s.rounded(0,.939,-1.95,.62,.042,.354,.019,0x789792);
   for(const z of ends){
     s.box(0,.215,z,.63,.06,.06,enamel);
     for(const x of sides)s.cylinder(x,.161,z,.037,.037,.083,steel);
   }
   for(const x of sides){
     s.box(x,.225,-1.4,.045,.052,1.37,steel);
     for(const sign of [-1,1])s.rounded(x+sign*.016,.475,-1.4,.028,.053,1.29,.009,steel,sign*.405);
     const edge=x*1.22;
     s.rounded(edge,1.078,-1.41,.038,.042,1.14,.017,steel);
     for(let i=0;i<5;i++)s.cylinder(edge,.92,-.86-i*.275,.011,.011,.32,steel);
   }
   for(const z of [-.534,-2.26]){
     for(const x of sides)s.cylinder(x,.925,z,.018,.018,.355,steel);
     s.rounded(0,1.1,z,.608,.044,.046,.018,z< -2?enamel:rubber);
   }
   s.box(0,.968,-2.255,.52,.2,.018,enamel);
   s.box(-.07,.966,-2.27,.225,.123,.008,linen);
   s.box(-.07,1.005,-2.278,.209,.021,.007,0x953d32);
   for(let i=0;i<3;i++)s.box(-.1,.972-i*.024,-2.278,.137,.005,.006,0x524b40);
 });
 const wheels=[];
 for(const x of sides)for(const z of ends){
   const wheel=addModel(root,'TransferCaster',s=>{
     s.ring(0,0,0,.06,.016,rubber);
     s.ring(0,0,0,.047,.007,steel);
     for(const angle of [0,Math.PI/3,-Math.PI/3])s.box(0,0,0,.1,.012,.012,steel,angle);
     s.box(0,0,0,.034,.034,.049,enamel);
   });
   wheel.position.set(x,.077,z);
   wheel.rotation.set(0,Math.PI/2,0,'YXZ');
   wheels.push(wheel);
 }
 return wheels;
}

const headings=[[1,0],[-1,0],[0,1],[0,-1]];
const travel=2.55;
function bounds(box,at,dir){
 const dx=Math.abs(dir.x),dz=Math.abs(dir.z);
 box.min.set(at.x+dir.x*1.02-1.34*dx-.43*dz,.01,at.z+dir.z*1.02-1.34*dz-.43*dx);
 box.max.set(at.x+dir.x*1.02+1.34*dx+.43*dz,1.82,at.z+dir.z*1.02+1.34*dz+.43*dx);
 return box;
}

// Check the swept bed and a parallel strip wide enough for the player to pass.
// Keep both on the same floor, outside doors, furniture and other staff.
function findLane(zone,controller,view,random){
 const {position:p,camera}=controller,colliders=obstacles(zone,controller);
 const facing=camera.getWorldDirection(new T.Vector3());
 facing.y=0;
 if(facing.lengthSq()<.01)return;
 facing.normalize();
 const first=Math.floor(random()*4),offset=(random()<.5?1:-1)*1.35;
 const start=new T.Vector3(),dir=new T.Vector3(),sweep=new T.Box3(),end=new T.Box3();
 const from=new T.Vector3(),to=new T.Vector3(),radius=controller.playerRadius??.35;
 for(let i=0;i<4;i++){
   const [x,z]=headings[(first+i)%4];
   // Off-screen is insufficient: the entire bed must start behind the player.
   if(facing.x*x+facing.z*z<.43)continue;
   dir.set(x,0,z);
   const range=5.95+random()*.7;
   for(const side of [offset,-offset,0,.72,-.72,1.9,-1.9,3.35,-3.35]){
     start.set(p.x-range*x-side*z,0,p.z-range*z+side*x);
     bounds(sweep,start,dir);
     if(view.intersectsBox(sweep))continue;
     const frontX=facing.x>0?sweep.max.x:sweep.min.x;
     const frontZ=facing.z>0?sweep.max.z:sweep.min.z;
     if((frontX-p.x)*facing.x+(frontZ-p.z)*facing.z>-.5)continue;
     if(!pathClear(colliders,p,start,.22))continue;
     sweep.union(bounds(end,to.copy(start).addScaledVector(dir,travel),dir));
     if(colliders.some(b=>sweep.intersectsBox(b)))continue;
     function clear(shift){
       from.set(start.x-.3*x-shift*z,0,start.z-.3*z+shift*x);
       to.copy(from).addScaledVector(dir,5.2);
       if(shift&&!pathClear(colliders,from,to,radius))return false;
       // Prove support for this strip independently. The spare walking
       // lane can be on the opposite side of the bed from a wall or seam.
       if(flatFloorCovers(controller,from.x,from.z,to.x,to.z,radius))return true;
       for(let i=0;i<=26;i++){
         const a=from.x+i*.2*x,b=from.z+i*.2*z;
         if(shift&&controller.checkCollision(a,b))return false;
         const y=controller.supportedHeight(a,b);
         if(!Number.isFinite(y)||Math.abs(y)>.08)return false;
       }
       return true;
     }
     if(!clear(0)||!clear(.34)||!clear(-.34)||(!clear(.96)&&!clear(-.96)))continue;
     // Do not cue a bed on the other side of a wall.
     if([.25,.5,.75].some(t=>controller.checkCollision(p.x+(start.x-p.x)*t,p.z+(start.z-p.z)*t)))continue;
     return {start,dir};
   }
 }
}

// Prepare the actor off the floor. Register its hitbox and dialogue only
// when a free lane has been found and the patrol has released the hall.
export function buildPorter(onFaceReady){
 const pose={pushing:true,onFaceReady};
 const animate=addStaff(null,['rounds','推床員','運送組',0,0,0,0x687f82],false,0,pose);
 pose.root.userData.type='porter';
 return {pose,animate,wheels:emptyTrolley(pose.root)};
}

export function nightTransfer(zone,stop,controller,sound,random=Math.random){
 const {camera,position:player}=controller;
 const view=new T.Frustum(),matrix=new T.Matrix4(),next=new T.Vector3(),box=new T.Box3();
 // Sometimes the first pass is late enough to miss the player entirely.
 let pose,animate,wheels,dir,age,wait=36+random()*45+(random()<.55?0:40);
 function hide(){
   pose.root.visible=pose.root.userData.interactable=false;
   if(controller.currentInteractable===pose.root.userData){
     controller.currentInteractable=null;
     controller.onHoverChange?.(null);
   }
   pose.body.makeEmpty();
   dir=null;
   wait=135+random()*80;
 }
 function updateView(){
   camera.updateWorldMatrix(true,false);
   view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 }
 return (dt,playing,scares)=>{
   if(!playing)return;
   if(!dir){
     if((wait-=dt)>0||Math.hypot(player.x-stop.at[0],player.z-stop.at[1])>14)return;
     if(!hallReady(zone)){wait=12+random()*25;return;}
     updateView();
     const lane=findLane(zone,controller,view,random);
     if(!lane){wait=7+random()*8;return;}
     dir=lane.dir;
     if(!animate){
       ({pose,animate,wheels}=zone.scareCast?.porter??buildPorter());
       zone.zoneGroup.add(pose.root);
       zone.interactables.push(pose.root);
       zone.colliders.push(pose.body);
     }
     pose.root.position.copy(lane.start);
     pose.root.visible=pose.root.userData.interactable=true;
     occupyHall(zone,pose.root);
     pose.yaw=Math.atan2(-dir.x,-dir.z);
     bounds(pose.body,pose.root.position,dir);
     age=pose.distance=0;
     if(scares)sound.playSpatialCue('wheel',pose.root.position);
   }
   // A door or a moving trolley may have entered the lane after the initial sweep.
   if(hallBlocked(zone,controller,pose.body,pose.body)){
     hide();
     return;
   }
   const aimed=controller.currentInteractable===pose.root.userData;
   age+=dt;
   if(age>22&&!aimed){
     updateView();
     if(!view.intersectsBox(pose.body)){
       hide();
       return;
     }
   }
   const step=Math.min(.67*dt,travel-pose.distance);
   if(!aimed&&step>0){
     next.copy(pose.root.position).addScaledVector(dir,step);
     bounds(box,next,dir).union(pose.body);
     if(box.distanceToPoint(player)>1.1&&!hallBlocked(zone,controller,box,pose.body)){
       bounds(pose.body,next,dir);
       pose.root.position.copy(next);
       pose.distance+=step;
       for(const wheel of wheels)wheel.rotation.z=pose.distance/.076;
       if(scares&&pose.distance>=1.95&&pose.distance-step<1.95)sound.playSpatialCue('knock',next);
     }
   }
   animate(dt,player,aimed,false);
   pose.root.updateMatrixWorld(true);
 };
}
