import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera,Vector3} from 'three';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {FPSController} from '../src/player/FPSController.js';
import {addShiftCast} from '../src/art/ShiftCast.js';
import {familyScene,recordFamily,familyLead} from '../src/story/FamilyRound.js';
import {reviewDossier} from '../src/story/WardTape.js';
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
   // An older shift may also hold the three files of the old ward. They change nothing.
   if(bad)for(const stop of ['lift','news','cooler'])m.recordEvidence({id:'4b:'+stop,category:'route',visibleText:'舊存檔'});
   m=new IdentityManager(save);
   if(!bad){
     assert.match(familyLead(m.runSave),/404 A/);
     choose(true);
   }
   assert.match(familyLead(m.runSave),/等候的母親/);
   assert.doesNotMatch(familyLead(m.runSave),/剪報|退藥|貨梯/);
   choose(false);
   assert(!familyLead(m.runSave));
   assert.equal(m.currentRouteStep,start);
   assert.equal(familyScene(m.runSave,false).choices.length,0);
   assert.match(reviewDossier(m.runSave).body,bad?/先簽，明天再改/:/409/);
 }
}
for(const [name,id] of [['404 A 床病人','bed-404'],['碎花衫的母親','mother'],['第二院區護理師','ward5'],['急診護理師','triage']])assert.equal(portraitFor(name),'witnesses/'+id);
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
 if(floor==='first_campus_2f'){
   // From the lifts across the hall, along the doors of the consulting rooms, and into each of them.
   const walk=(from,to,why)=>{for(let i=0;i<=40;i++){const x=from[0]+(to[0]-from[0])*i/40,z=from[1]+(to[1]-from[1])*i/40;assert(!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null,why);}};
   walk([-8,0],[-14.5,0],'access to west wing');walk([-14.5,1.2],[-14.5,-12.3],'the way past the consulting rooms');
   for(const z of [1.2,-3.3,-7.8,-12.3])walk([-14.5,z],[-17.2,z],'clear clinic doorway');
 }
 if(floor==='first_campus_4f'||floor==='second_campus_5f'){
   const art=zone.zoneGroup.getObjectByName('NightWardJoinery');
   const prints=art.children.find(o=>o.material?.name==='hospital/framed-night-print');
   const points=prints.geometry.attributes.position;
   let corner=0;
   for(let i=0;i<points.count;i++){
     const x=points.getX(i)-zone.planOrigin,z=points.getZ(i);
     if(x<4||z>-14)continue;
     // Clearance for the mat, timber frame, corner wall and door jamb.
     assert(x>5.49&&x<6.79&&z>-15.79&&z<-15.7,'ward print clips through corner or door');
     corner++;
   }
   assert.equal(corner,4,'all corners of the print beside room 06');
   // A visible canvas alone can miss a lamp, a frame or a shadow cut off
   // by the adjoining wall. Check all of the joinery in the 06/07 corner.
   let lamp=false;
   for(const piece of art.children){
     const vertices=piece.geometry.attributes.position;
     for(let i=0;i<vertices.count;i++){
       const x=vertices.getX(i)-zone.planOrigin,z=vertices.getZ(i);
       if(x<4||z>-14)continue;
       assert(x>5.4&&x<6.9&&z>-15.9&&z<-15.5,floor+' 06/07 frame, trim or light crosses the wall');
       if(vertices.getY(i)>2.3&&z>-15.7)lamp=true;
     }
   }
   assert(lamp,floor+' corner picture light is mounted above the frame');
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
 for(const o of zone.interactables.filter(o=>o.userData?.type==='round_staff')){
   const id=o.userData.id;
   const p=o.getWorldPosition(new Vector3());
   p.y=id==='404A_PATIENT'?.91:1.47;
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
