import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera,Vector3} from 'three';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {FPSController} from '../src/player/FPSController.js';
import {addShiftCast} from '../src/art/ShiftCast.js';
import {familyScene,recordFamily,familyLead} from '../src/story/FamilyRound.js';
import {wardScene,recordStop,reviewDossier} from '../src/story/WardTape.js';
import {portraitFor} from '../src/ui/DialoguePortrait.js';

for(const role of ['LI','ZHOU','ZHANG','CHEN']){
 for(const bad of [false,true]){
   const save={getItem(){return this.data},setItem(k,v){this.data=v}};
   let m=IdentityManager.createForTest(role,save);
   const start=m.currentRouteStep;
   const choose=bed=>{
     const scene=familyScene(m.runSave,bed);
     const answer=scene.choices[bad&&scene.choices.length>1?1:0];
     assert(answer);
     assert.equal(recordFamily(m,scene,answer),bad&&scene.choices.length>1);
     assert.equal(recordFamily(m,scene,answer),false);
   };
   if(bad)choose(true);else choose(false);
   const stops=bad?['lift','news','cooler']:['news','cooler','lift'];
   for(const stop of stops)recordStop(m,stop,wardScene(stop,m.runSave).options[0]);
   m=new IdentityManager(save);
   if(!bad){
     assert.match(familyLead(m.runSave),/404 A/);
     choose(true);
   }
   assert.match(familyLead(m.runSave),/杯子/);
   choose(false);
   assert(!familyLead(m.runSave));
   assert.equal(m.currentRouteStep,start);
   assert.equal(familyScene(m.runSave,false).choices.length,0);
   assert.match(reviewDossier(m.runSave).body,bad?/拍門/:/陪病椅/);
 }
}
for(const [name,id] of [['404 A 床病人','bed-404'],['碎花衫的母親','mother'],['林主任','director'],['第二院區護理師','ward5'],['急診護理師','triage']])assert.equal(portraitFor(name),'witnesses/'+id);
console.log('PASS family choices, four identities, both visit orders, persistence, portraits and final testimony');

const ctx=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={addEventListener(){},querySelector:()=>null,createElement:()=>({getContext:()=>ctx})};
const floors=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f','ward_service_annex'];
for(const floor of floors){
 const camera=new PerspectiveCamera(68,1.6,.05,100);
 const c=new FPSController(camera,{addEventListener(){}},[],[]);
 const zone=new WorldRouter(new Scene(),camera,c).loadZone(floor);
 const gardens=zone.zoneGroup.children.filter(o=>o.name.startsWith('Garden_'));
 assert(gardens.length>0);
 if(floor==='first_campus_3f'){
   zone.adminOfficeDoor.setClosed(false);
   for(const [x,z] of [[-17.5,8.86],[-18.37,7.68]])assert(!c.checkCollision(x,z),'Keep the office approach clear');
 }
 for(const o of gardens){
   const box=o.userData.footprint;
   assert(c.checkCollision(o.position.x,o.position.z));
   assert.notEqual(c.supportedHeight(o.position.x,o.position.z),null);
   assert(!zone.colliders.some(v=>v!==box&&v.intersectsBox(box)),floor+' occupied '+o.position.toArray());
 }
 if(!['first_campus_2f','first_campus_4f','second_campus_5f'].includes(floor))continue;
 const tick=addShiftCast(zone,floor);
 if(zone.keyedDoors?.room_404)zone.keyedDoors.room_404.setClosed(false);
 tick(.03,c.position,'',{evidence:{'4b:mother':{}}});
 if(floor==='first_campus_4f'){
   const cup=zone.zoneGroup.getObjectByName('Ward404A_Cup');
   assert(cup.visible);
   tick(.02,c.position,'',{evidence:{'4b:bed404':{}}});
   assert(!cup.visible,'The blue cup leaves the bed once the patient hands it over');
 }
 zone.zoneGroup.updateMatrixWorld(true);
 for(const o of zone.interactables.filter(o=>o.userData?.type==='round_staff'||o.userData?.type==='ward4b_file')){
   const id=o.userData.id;
   const p=o.getWorldPosition(new Vector3());
   p.y=id==='404A_PATIENT'?.91:o.userData.type==='ward4b_file'?1.3:1.47;
   let visible=0,from;
   for(let i=0;i<16;i++){
     const x=p.x+1.38*Math.cos(i*Math.PI/8),z=p.z+1.38*Math.sin(i*Math.PI/8);
     if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)continue;
     c.teleport(x,1.7,z);camera.lookAt(p);c.updateRaycast();
     if(c.currentInteractable===o.userData){visible++;from??=[x,z];}
   }
   console.log(id,visible,from);
   assert(visible,id+' not reachable');
 }
}
console.log('PASS garden foundations on clear floor, NPC and object raycasts');
