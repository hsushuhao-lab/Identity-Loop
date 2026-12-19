import assert from 'node:assert/strict';
import {Box3,Scene,PerspectiveCamera,Vector3} from 'three';
import {HospitalSimulation} from '../src/core/HospitalSimulation.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {addClinicStaff,postWitness,installWitnesses,addStaff} from '../src/art/NightWitnesses.js';
import {people} from '../src/story/NightInterviews.js';
import {FPSController} from '../src/player/FPSController.js';
import {BehindGuardStalker} from '../src/art/NightScareDirector.js';
import {behindPlayer} from '../src/art/ShiftHauntings.js';
import {ScareCast} from '../src/art/ScareCast.js';
import {nightTransfer} from '../src/art/NightTransfer.js';
import {porterAccount,porterStops} from '../src/story/NightPorter.js';
import {clinicStaff} from '../src/story/WardWitnesses.js';

const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={addEventListener(){},querySelector:()=>null,createElement:()=>({getContext:()=>context})};
const far=new Vector3(-300,1.7,300),center=new Vector3();
const random=Math.random;
function exercise(zone,id,tick){
 const actor=zone.interactables.find(o=>o.userData?.id==='staff:'+id);
 const start=actor.position.clone();
 const body=zone.colliders.find(b=>b.getCenter(center).setY(0).distanceTo(start)<.001);
 assert(body,id+' body');
 const obstacles=zone.colliders.filter(b=>b!==body);
 const clear=()=>!obstacles.some(b=>b.intersectsBox(body));
 assert(clear(),id+' starts inside obstacle');
 let max=0;
 try{
   let cycle=0;
   Math.random=()=>[0,.12,.51,.64,.83,.91][cycle++%6];
   for(let i=0;i<640;i++){
     tick(.1,far,false,false);
     const pos=actor.position;
     assert(body.getCenter(center).setY(0).distanceTo(pos)<.001,id+' body drift');
     assert(clear(),id+' walked into obstacle');
     max=Math.max(max,pos.distanceTo(start));
   }
 }finally{Math.random=random;}
 assert(max>.4,id+' never left the starting position');
 const paused=actor.position.clone();
 for(let i=0;i<60;i++)tick(.1,far,true,false);
 assert(actor.position.equals(paused),id+' left during dialogue');
 const near=paused.clone().add(new Vector3(.2,1.7,.8));
 for(let i=0;i<60;i++)tick(.1,near,false,false);
 assert(actor.position.equals(paused),id+' bumped into player');
}
for(const key of Object.keys(people)){
 for(const seed of [0,127]){
   const router=new WorldRouter(new Scene(),new PerspectiveCamera(),null);
   // Include the full equipment shelf behind the medication cart.
   if(key==='first_campus_4f')router.hospitalSimulation=new HospitalSimulation({storage:null,runKey:seed});
   const zone=router.loadZone(key);
   const {tick}=postWitness(zone,key,seed);
   exercise(zone,people[key][0],tick);
   if(key==='first_campus_1f'){
     exercise(zone,'volunteer',zone.volunteer);
     for(const actor of addClinicStaff(zone,clinicStaff))exercise(zone,actor.clinicId,actor.tick);
   }
 }
}
{
 const zone=new WorldRouter(new Scene(),new PerspectiveCamera(),null).loadZone('second_campus_5f');
 const tick=installWitnesses(zone,'25');
 exercise(zone,'second',(dt,p,paused)=>tick(dt,p,paused?'second':null));
}
assert(!porterStops.skybridge);
{
 const zone=new WorldRouter(new Scene(),new PerspectiveCamera(),null).loadZone('skybridge');
 installWitnesses(zone,'B');
 assert(!zone.zoneGroup.getObjectByName('Annie_BRIDGE_MANIFEST')&&!zone.interactables.some(o=>o.userData?.id?.startsWith('staff:')));
}
for(const aspect of [390/844,844/390])for(const [key,stop] of Object.entries(porterStops)){
 const camera=new PerspectiveCamera(70,aspect,.05,100);
 const c=new FPSController(camera,{addEventListener(){}},[],[]);
 const zone=new WorldRouter(new Scene(),camera,c).loadZone(key);
 if(people[key])postWitness(zone,key,0);
 const blocks=zone.colliders.slice();
 const tick=nightTransfer(zone,stop,c,null,()=>.01);
 let porter;
 for(let i=0;i<4&&!porter;i++){
   c.teleport(stop.at[0],1.7,stop.at[1],-Math.PI/2*i);
   for(let t=0;t<380&&!porter;t++){
     tick(.1,true,false);
     porter=zone.interactables.find(o=>o.userData.type==='porter');
   }
 }
 assert(porter?.visible,key+' has no available lane at aspect '+aspect);
 const at=porter.position.clone();
 for(let i=0;i<40;i++){
   tick(.1,true,false);
   assert(!blocks.some(b=>b.intersectsBox(zone.colliders.at(-1))),key+' trolley collision');
 }
 assert(at.distanceTo(porter.position)>1.6,key+' cannot roll forward');
}
console.log('PASS',Object.keys(porterStops).length,'porter stops in portrait and landscape');
assert(!porterAccount({'porter:skybridge':true,'porter:first_campus_8f':true}));
assert(porterAccount({'porter:skybridge':true,'porter:second_campus_2f':true}));
{
 const camera=new PerspectiveCamera(70,1.6,.05,100);
 const c=new FPSController(camera,{addEventListener(){}},[],[]);
 const zone=new WorldRouter(new Scene(),camera,c).loadZone('second_campus_2f');
 c.teleport(69,1.7,0,-Math.PI/2);
 const original=zone.colliders.slice(),cues=[];
 const cast=new ScareCast({enabled:()=>false});
 cast.enter(zone,'second_campus_2f');
 cast.schedule.tick(60,zone);
 const waiting=cast.porter.pose.root;
 assert(!waiting.parent&&!zone.interactables.includes(waiting));
 assert.equal(zone.colliders.length,original.length);
 const tick=nightTransfer(zone,porterStops.second_campus_2f,c,{playSpatialCue:k=>cues.push(k)},()=>.01);
 const actor=()=>zone.interactables.find(o=>o.userData.type==='porter');
 const advance=(count,playing=true,scares=true)=>{
   for(let i=0;i<count;i++){
     if(playing)cast.schedule.tick(.1,zone);
     tick(.1,playing,scares);
     if(actor()?.visible){
       const body=zone.colliders.at(-1);
       assert(original.every(b=>!body.intersectsBox(b)));
       assert(body.distanceToPoint(c.position)>1);
     }
   }
 };
 const guard=new BehindGuardStalker();
 const otherTick=nightTransfer(zone,porterStops.second_campus_2f,c,{playSpatialCue(){}},()=>.01);
 assert(guard.spawn(zone,camera,c));
 for(let i=0;i<450;i++)otherTick(.1,true,true);
 assert(!actor(),'no porter during a patrol apparition');
 guard.clear();
 advance(600,false);advance(360);
 assert(!actor(),'no instant appearance or timer during a conversation');
 advance(10);
 assert(!actor(),'the guard and porter must share a long quiet interval');
 for(let i=0;i<1700&&!actor();i++)advance(1);
 const porter=actor();
 assert.equal(porter,waiting);
 assert.equal(guard.spawn(zone,camera,c),false,'no ambient guard alongside a porter');
 assert(!behindPlayer(zone,camera,c),'even a forced breach cannot spawn a guard alongside a porter');
 assert(porter?.visible&&porter.position.x<c.position.x,'appears behind player');
 const start=porter.position.clone();
 advance(12);
 assert(porter.position.distanceTo(start)>.65);
 const stopped=porter.position.clone();
 c.currentInteractable=porter.userData;
 advance(20);
 assert(porter.position.equals(stopped),'stops when addressed');
 c.currentInteractable=null;
 camera.lookAt(porter.position);
 advance(240);
 assert(porter.visible,'no visible despawn');
 assert.deepEqual(cues,['wheel','knock']);
 c.teleport(69,1.7,0,-Math.PI/2);
 advance(2);
 assert(!porter.visible&&!porter.userData.interactable&&zone.colliders.at(-1).isEmpty());
 advance(1100);
 assert(!porter.visible,'cooldown');
 for(let i=0;i<600&&!porter.visible;i++)advance(1,true,false);
 assert(porter.visible&&actor()===porter);
 assert.equal(zone.colliders.length,original.length+1);
 assert.deepEqual(cues,['wheel','knock'],'respect disabled scares');
}
console.log('PASS night staff patrols and dialogue pauses');

{
 const zone=new WorldRouter(new Scene(),new PerspectiveCamera(),null).loadZone('first_campus_4f');
 const tick=addStaff(zone,['mother','碎花衫的母親','404 家屬',13.14,3.46,1.49,0x773b51]);
 const actor=zone.interactables.at(-1);
 const copy=actor.getObjectByName('Shift_Carbon');
 assert.equal(copy.parent.name,'Attendant_Hand_-1');
 const fingers=actor.getObjectByName('Witness_Fingers_-1'),thumb=actor.getObjectByName('Shift_Grip');
 for(let i=0;i<90;i++){
   tick(.1,far,i>=60,false);
   actor.updateMatrixWorld(true);
   const paper=new Box3().setFromObject(copy,true);
   assert(paper.intersectsBox(new Box3().setFromObject(fingers,true)));
   assert(paper.intersectsBox(new Box3().setFromObject(thumb,true)));
 }
 console.log('PASS mother grips paper while walking and speaking');
}
{
 const zone=new WorldRouter(new Scene(),new PerspectiveCamera(),null).loadZone('ward_service_annex');
 const find=id=>zone.interactables.find(a=>a.userData.id===id);
 const panel=find('CASE_REPORT');
 assert(Math.abs(panel.position.x-5.89)<.033);
 for(const id of ['CASE_POWER','CASE_RELAY','CASE_PAPER']){
   const prop=find(id),base=new Box3().setFromObject(prop).min.y;
   assert(zone.colliders.some(b=>b.min.x<=prop.position.x&&b.max.x>=prop.position.x&&
     b.min.z<=prop.position.z&&b.max.z>=prop.position.z&&Math.abs(b.max.y-base)<.003),id+' lacks a work surface');
 }
 const pivot=zone.paperStrip.getWorldPosition(new Vector3());
 zone.paperStrip.rotation.x=-1;
 assert(pivot.equals(zone.paperStrip.getWorldPosition(new Vector3())));
 console.log('PASS annex worktop, hinged strip and wall mounts');
}
