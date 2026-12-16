import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera,Vector3} from 'three';
import {HospitalSimulation} from '../src/core/HospitalSimulation.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {addClinicStaff,postWitness,addStaff,installWitnesses} from '../src/art/NightWitnesses.js';
import {people} from '../src/story/NightInterviews.js';
import {porterStops} from '../src/story/NightPorter.js';
import {clinicStaff} from '../src/story/WardWitnesses.js';

const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={querySelector:()=>null,createElement:()=>({getContext:()=>context})};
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
for(const [key,stop] of Object.entries(porterStops)){
 const zone=new WorldRouter(new Scene(),new PerspectiveCamera(),null).loadZone(key);
 exercise(zone,'rounds',addStaff(zone,['rounds','推床員','運送組',...stop.at,0,0x687f82]));
}
console.log('PASS night staff patrols and dialogue pauses');
