import * as T from 'three';
import {addStaff} from './NightWitnesses.js';
import {addBedsidePatient} from './BedsidePatient.js';

const staff={
 first_campus_2f:['triage','沈宜庭','急診護理師',2.54,4.49,0,0x4c9491],
 second_campus_5f:['ward5','陳淑華','第二院區護理師',74.54,-3.32,1.6,0x92b6cb],
 first_campus_4f:['mother','碎花衫的母親','404 家屬',13.14,3.46,1.49,0x773b51]
};
function bedside404(zone){
 const [x,,z]=zone.bedAreas.find(b=>b.id==='404A').position;
 const patient=new T.Group();patient.name='Ward404A';
 patient.position.set(x,.83,z);patient.rotation.y=Math.PI;
 zone.zoneGroup.add(patient);
 addBedsidePatient(patient,new T.MeshStandardMaterial({color:0xba8970}),-1,zone.gf.materials.lightWarm);
 patient.userData={interactable:true,id:'404A_PATIENT',type:'round_staff',label:'聽 404 A 床病人敲杯'};
 zone.interactables.push(patient);
 // The cup, the hand and the blanket all stay within the existing bed collision.
 const enamel=new T.MeshStandardMaterial({color:0x456e82,roughness:.29});
 const cup=new T.Mesh(new T.CylinderGeometry(.047,.039,.094,24),enamel);
 cup.name='Ward404A_Cup';
 cup.position.set(-.283,-.113,-.451);patient.add(cup);
 const hand=patient.getObjectByName('Ward404A_Hand_-1');
 const handle=new T.Mesh(new T.TorusGeometry(.031,.006,8,24),enamel);
 handle.position.x=-.049;cup.add(handle);
 const rim=new T.Mesh(new T.TorusGeometry(.046,.003,8,28),zone.gf.materials.lightWarm);
 rim.rotation.x=Math.PI/2;rim.position.y=.047;cup.add(rim);
 const head=patient.getObjectByName('Ward404A_Face');
 let t=0;
 return (dt,p,run)=>{
   cup.visible=!run.evidence['4b:bed404'];
   patient.visible=!zone.keyedDoors.room_404.closed||p.z< -16&&p.x> -8&&p.x< -3;
   if(!patient.visible)return;
   t+=dt;
   const near=p.distanceTo(patient.position)<2.8;
   const breath=Math.sin(t*1.78);
   patient.position.y=.83+breath*.002;
   const sheet=patient.getObjectByName('Ward404A_Blanket');
   if(sheet)sheet.scale.y=1+breath*.023;
   head.rotation.z=T.MathUtils.damp(head.rotation.z,near?.42:.09,3,dt);
   const beat=t%6;
   const tap=near&&cup.visible?Math.max(0,1-Math.abs(beat-.12)/.10,
     1-Math.abs(beat-.5)/.10,1-Math.abs(beat-1.06)/.29):0;
   hand.rotation.x=Math.PI/2-.105*tap;
   cup.rotation.x=.066*tap;
 };
}
export function addShiftCast(zone,floor){
 const post=staff[floor];
 if(!post)return;
 function place(def){
   const tick=addStaff(zone,def);
   const actor=zone.interactables.at(-1);
   actor.userData.type='round_staff';
   return tick;
 }
 const tick=place(post);
 if(post[0]==='triage'){
   // The physical safety glass and the computer's wide action box are in
   // front of the nurse. Leave both monitors free on either side.
   const window=new T.Mesh(new T.BoxGeometry(.82,.69,.034),
     new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:0}));
   window.position.set(2.54,1.65,2.98);
   window.userData=zone.interactables.at(-1).userData;
   zone.zoneGroup.add(window);zone.interactables.push(window);
 }
 const bed=floor==='first_campus_4f'&&bedside404(zone);
 let director;
 return (dt,p,speaking,run)=>{
   tick(dt,p,speaking===post[0],false);
   if(!bed)return;
   bed(dt,p,run);
   if(!director&&run.evidence['4b:mother']&&!run.evidence['4b:order']&&
      !run.b2Entered&&Math.hypot(p.x-6.39,p.z+1.11)>1.1){
     director=place(['director','林主任','白袍上的簽名',6.39,-1.11,.62,0xddd7c9]);
   }
   director?.(dt,p,speaking==='director',false);
 };
}
