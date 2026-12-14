import * as T from 'three';
import {buildEquipmentAttendant} from './EquipmentAttendant.js';
import {addBedsidePatient} from './BedsidePatient.js';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';
import {createAnnieCharacter} from './AnnieCharacter.js';

const roster={
 '14':['lin','林婉真','夜班護理師',3.22,-4.13,2.18,0x92bab3],
 '13':['office','李承禮','夜間總醫師',3.93,1.25,.45,0xd6d0b9],
 '12':['er','張守恆','住院醫師',-1.04,-2.15,Math.PI,0xd9dfcc],
 '18':['history','謝玉琴','文史管理員',-10.64,-1.22,-1.98,0x884b42],
 B:['bridge','陳柏勳','跨院支援醫師',33,-1.13,1.9,0xbac6c4],
 '22':['monitor','劉志遠','工務技師',75.6,-3.82,Math.PI,0x636f8a],
 '21':['log','二院值勤員','夜班門禁',73.3,-3.42,2.62,0x42545b],
 '25':['second','周啟文','第二線醫師',73.6,-4.4,.1,0xcbd3be]
};
function mesh(parent,geo,color,x,y,z){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.65}));
 m.position.set(x,y,z);parent.add(m);return m;
}
function identify(zone,root,id,name){
 root.userData={...root.userData,interactable:true,id:'staff:'+id,type:'witness',label:'交談　'+name};
 zone.interactables.push(root);
}
function addStaff(zone,[id,name,job,x,z,yaw,color]){
 const root=new T.Group();root.name='NightWitness_'+name;
 // Keep the actor clear of door swings and the central passage.
 root.position.set(x,0,z);
 const rig=buildEquipmentAttendant(root);
 const hit=new T.Mesh(new T.CapsuleGeometry(.178,.54,4,10),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
 hit.position.y=1.26;root.add(hit);
 const nurse=id==='lin',woman=nurse||id==='history';
 root.scale.set(woman?.89:1,woman?.944:id==='office'?1.04:1,1);
 rig.head.scale.x=woman?.92:id==='office'?1.08:1;
 root.getObjectByName('Attendant_ScrubTop').material.color.setHex(color);
 const hair=root.getObjectByName('Attendant_CroppedHair').material;
 if(woman){
   mesh(rig.head,new T.SphereGeometry(.078,16,10),0x28211e,0,-.023,.093).scale.set(1,.87,1);
   if(nurse){
    const cap=mesh(rig.head,new T.CylinderGeometry(.119,.086,.072,12),0xe6e6d8,0,.113,.016);
    cap.rotation.x=.18;
    mesh(cap,new T.CylinderGeometry(.116,.113,.009,12),0x2d5b60,0,.023,0);
   }
 }else if(id==='office'||id==='monitor'){
   hair.color.setHex(0x66615c);
   for(const s of [-1,1])mesh(rig.head,new T.TorusGeometry(.027,.002,5,18),0x705b40,s*.034,.015,-.092).scale.y=.78;
   mesh(rig.head,new T.BoxGeometry(.019,.003,.004),0x705b40,0,.019,-.094);
 }
 const badge=mesh(rig.torso,new T.BoxGeometry(.084,.066,.005),0xeee6d8,.055,.292,-.112);
 mesh(badge,new T.BoxGeometry(.084,.014,.003),nurse?0x366a6c:0x803f31,0,.024,-.004);
 for(let i=0;i<3;i++)mesh(badge,new T.BoxGeometry(.05-i*.009,.003,.002),0x454644,0,.005-i*.01,-.004);
 if(id==='er'||id==='second'||id==='bridge'){
   const cord=new T.CatmullRomCurve3([[-.06,.49,-.06],[-.09,.39,-.12],[-.025,.32,-.12],[.062,.47,-.08]].map(a=>new T.Vector3(...a)));
   mesh(rig.torso,new T.TubeGeometry(cord,20,.006,6),0x23332f,0,0,0);
   mesh(rig.torso,new T.CylinderGeometry(.019,.019,.012,14),0x99988a,-.025,.32,-.125).rotation.x=Math.PI/2;
 }
 rig.update(0,{z},null,{heading:yaw});
 zone.zoneGroup.add(root);identify(zone,root,id,name+'・'+job);
 CollisionFactory.addBox(zone.colliders,x,.9,z,.42,1.8,.36);
 return (dt,p)=>rig.update(dt,{z},p,{heading:yaw});
}

export function installWitnesses(zone,floor){
 const animate=roster[floor]?addStaff(zone,roster[floor]):null;
 let patient;
 if(floor==='14'){
   const [x,,z]=zone.bedAreas.find(b=>b.id==='408C').position;
   patient=new T.Group();patient.name='Ward408C_Witness';
   patient.position.set(x,.83,z);patient.rotation.y=Math.PI;zone.zoneGroup.add(patient);
   addBedsidePatient(patient,new T.MeshStandardMaterial({color:0xb98e76}),-1,zone.gf.materials.lightWarm);
   identify(zone,patient,'bed','408C 病人');
   const radio=mesh(patient,new T.BoxGeometry(.106,.055,.148),0x47342a,.23,.012,-.04);
   mesh(radio,new T.BoxGeometry(.086,.008,.035),0xe3d5a1,0,.03,.037);
   for(let i=0;i<5;i++)mesh(radio,new T.BoxGeometry(.078,.005,.005),0x17181b,0,.029,-.052+i*.012);
 }
 if(floor==='11'){
   zone.setNightGuardOnDuty(true);
   zone.guardPostObject.userData.interactable=true;
   if(zone.nightGuard)identify(zone,zone.nightGuard,'guard','王世榮');
 }
 let time=0;
 return (dt,p)=>{
   animate?.(dt,p);
   if(patient){
     time+=dt;
     patient.position.y=.83+Math.sin(time*1.5)*.002;
     const cloth=patient.getObjectByName('Ward408C_Witness_Blanket');
     if(cloth)cloth.scale.y=1+Math.sin(time*1.5)*.028;
   }
 };
}

// The cuff enters from the left shoulder, taps twice and withdraws.
export function shoulderTap(zone,camera){
 const hand=new T.Group();zone.zoneGroup.add(hand);
 const glove=0x776c54;
 const sleeve=mesh(hand,new T.CylinderGeometry(.057,.067,.23,16),0x19282e,-.15,0,0);
 sleeve.rotation.z=-Math.PI/2;
 mesh(sleeve,new T.CylinderGeometry(.059,.059,.009,16),0xb79b5d,0,.087,0);
 mesh(hand,new T.SphereGeometry(.05,18,12),glove,0,0,0).scale.set(1.25,.59,.96);
 for(let i=0;i<4;i++){
   const finger=mesh(hand,new T.CapsuleGeometry(.011,.052-(i===3?.022:0),5,10),glove,.068-(i===3?.01:0),-.01,.032-.021*i);
   finger.rotation.z=1.18+i*.045;
 }
 mesh(hand,new T.CapsuleGeometry(.015,.042,5,10),glove,.025,-.022,.047).rotation.z=1;
 return t=>{
   const reach=T.MathUtils.smoothstep(t,0,.155)-T.MathUtils.smoothstep(t,.49,.77);
   const dip=Math.sin(Math.PI*T.MathUtils.clamp((t-.14)/.36,0,1)*2)**2;
   hand.position.set(-.21*camera.aspect-.19+.21*reach,-.25+.105*reach-.027*dip,-.31).applyQuaternion(camera.quaternion).add(camera.position);
   hand.quaternion.copy(camera.quaternion);hand.rotateZ(.33-.13*dip);
   hand.visible=t<.77;
 };
}

// The apparition is attached to the current floor so its materials leave with it.
export function revealAnnie(zone,camera){
 const mannequin=createAnnieCharacter(zone.zoneGroup,{posture:'standing',contactShadow:false});
 const view=new T.Vector3();camera.getWorldDirection(view);view.y=0;view.normalize();
 mannequin.position.copy(camera.position).addScaledVector(view,.89);mannequin.position.y=0;
 mannequin.rotation.y=Math.atan2(-view.x,-view.z);
 mannequin.userData.rig.head.rotation.z=-.24;
 return t=>{
   mannequin.scale.setScalar(1.035+Math.min(1,t*12)*.055);
   mannequin.userData.rig.head.rotation.z=-.24+Math.min(1,t*4)*.29;
   mannequin.visible=t<.78;
 };
}
