import {worldNarrative} from '../story/IdentityPrivacy.js';
import * as T from 'three';
import {dressWitness} from './WitnessWardrobe.js';
import {tailorWitness} from './WitnessTailoring.js';
import {fitWitnessFace} from './WitnessFace.js';
import {profileGeometry,mergedCharacterMesh,strokeGeometry} from './ClinicalCharacterGeometry.js';
import {buildEquipmentAttendant} from './EquipmentAttendant.js';
import {addBedsidePatient} from './BedsidePatient.js';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';
import {people,posts} from '../story/NightInterviews.js';
import {firstWorldSurface} from '../player/TapDestination.js';
import {dressAs,gripAt,WRAP} from './PeopleSkin.js';
import {HAND_POSES} from './HumanHand.js';

// Made in Blender: scripts/blender-people. The others are still the figure itself.
// Not the one who is suddenly behind the player: he is to stay as he is (docs/narrative-v3/keep.md).
const MODELLED=new Set(['lin','watch','office','resident','bridge','triage','ward5','mother','outpatient','pharmacist','salon',
  'volunteer','admin','log','rounds','technician','clerk','cleaner','history','monitor','second','er','patient']);
/** Who has a sheet of paper in the left hand: the fingers under it, the thumb on top. */
export const HOLDS=Object.freeze([{twist:1.9,hand:{pose:{index:[-.20,.04,.04,.10],middle:[-.18,.05,.05,.03],ring:[-.14,.06,.06,-.04],little:[-.10,.08,.08,-.12],thumb:[.66,.30,.20,0],wrap:WRAP.board}}},{twist:1.2}]);
/** Both hands closed round the bar at the head of the empty bed (NightTransfer.js), the thumbs towards each other. */
const BAR=[-1,1].map(side=>({hand:{pose:{...HAND_POSES.grip,wrap:WRAP.handle}},hold:{at:new T.Vector3(),q:new T.Quaternion()},side}));
function onTheBar(root){for(const {hold,side} of BAR)gripAt(hold,new T.Vector3(side*.19*root.scale.x,1.103*root.scale.y,-.534*root.scale.z),new T.Vector3(-side,0,0),new T.Vector3(side*.31,1.06,-.10),side);return BAR;}
/** On the open palm (it looks along -Z, the thumb is on the -X side), a little steeper than the hand, the near edge under
    the thumb and the writing to whoever stands before her. */
export function layInHand(paper,wrist){
 const c=Math.cos(.17),n=Math.sin(.17);wrist.add(paper);paper.position.set(.058,-.156,-.041);paper.scale.setScalar(1);
 paper.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(1,0,0),new T.Vector3(0,n,-c),new T.Vector3(0,c,n)));
}
/** Which model somebody wears: by the face he has here, and Wang by his name. */
const modelOf=(id,face,name)=>name==='王世榮'?'guard':MODELLED.has(id==='er'?face:id)?'person-'+(id==='er'?face:id):null;

export const roster={
 '14':['lin','林婉真','夜班護理師',2.55,-5.55,2.78,0x92bab3],
 '13':['office','李承禮','夜間總醫師',3.93,1.25,.45,0xd6d0b9],
 '12':['er','張守恆','住院醫師',-1.04,-2.15,Math.PI,0xd9dfcc],
 '18':['history','謝玉琴','文史管理員',-20.9,7.9,-1.98,0x884b42],
 '22':['monitor','劉志遠','工務技師',75.6,-3.82,Math.PI,0x636f8a],
 '21':['watch','趙志成','警衛',75.28,-5.35,Math.PI,0x344762],
 '25':['second','周啟文','第二線醫師',74.65,-4.4,.1,0xcbd3be]
};
function mesh(parent,geo,color,x,y,z){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.65}));
 m.position.set(x,y,z);parent.add(m);return m;
}
function identify(zone,root,id,name){
 root.userData={...root.userData,interactable:true,id:'staff:'+id,type:id==='admin'?'secretary':'witness',label:'交談　'+name};
 zone?.interactables.push(root);
}
// Check the whole approach once, including low furniture outside the player's collision map.
function rushLane(zone,actor,body,home,player){
 const direction=new T.Vector3(player.x-home.x,0,player.z-home.z);
 const length=direction.length()-.56;
 if(length<.52||length>2.3)return null;
 direction.normalize();
 const origin=home.clone().setY(.9),ray=new T.Ray(origin,direction);
 const bounds=new T.Box3(),margin=new T.Vector3(.31,.86,.31),hit=new T.Vector3();
 const blocks=box=>{
   bounds.copy(box).expandByVector(margin);
   return bounds.containsPoint(origin)||(ray.intersectBox(bounds,hit)&&hit.distanceTo(origin)<=length);
 };
 if(zone.colliders.some(box=>box!==body&&blocks(box)))return null;
 const worldBox=new T.Box3(),vertex=new T.Vector3();
 let blocked=false;
 zone.zoneGroup.traverseVisible(o=>{
   if(blocked||!o.isMesh||o.material.opacity===0)return;
   for(let parent=o;parent;parent=parent.parent)if(parent===actor)return;
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   if(!blocks(worldBox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)))return;
   // Some floors merge desks along opposite walls into a single mesh.
   const {index,attributes:{position}}=o.geometry;
   for(let i=0;i<(index||position).count;i+=3){
     worldBox.makeEmpty();
     for(let j=i;j<i+3;j++)worldBox.expandByPoint(vertex.fromBufferAttribute(position,index?index.getX(j):j).applyMatrix4(o.matrixWorld));
     if(blocks(worldBox)){blocked=true;break;}
   }
 });
 if(blocked)return null;
 return {direction,length};
}
// Local patrols keep the witness near the landmark named in the journal.
// The counter staff move along their own side of the desk.
export const rounds={
 admin:[[.37,1.32],[-.14,-.89]],
 clerk:[[-1.54,.21],[1.54,.21]],volunteer:[[-.81,.21],[.59,.47]],
 pharmacist:[[.21,-1.13],[.22,.85]],outpatient:[[.29,-1.45],[.11,.94]],
 er:[[1.05,.42],[-.68,.75],[.2,-.77]],cleaner:[[1.29,0],[.28,-.81]],
 // Never before the call plate under the glass.
 lin:[[.10,-1.35],[.62,-.55]],history:[[-1.2,.3],[0,-.9],[1.2,.3]],
 // Beside the group photograph she only steps forward and back: nobody walks across that picture.
 'history:post':[[0,.45]],
 triage:[[.48,.22],[-.5,.14]],ward5:[[.28,-1.18],[.48,.35]],
 mother:[[.43,-.43],[-.36,-.23]],
 watch:[[.35,-1.12],[.98,.62]],patient:[[0,1.12],[.15,-.61]],
 office:[[1.25,-.24],[.15,-.63]],
 monitor:[[-1.42,0],[.52,.51]],log:[[1.12,0],[-.79,0]],second:[[.14,-1.33],[.68,.84]],
 rounds:[[-1.26,.23],[1.42,-.28],[.32,1.11]]
};

function patrol(zone,id,post,body,yaw){
 const origin=post.clone(),goal=post.clone(),next=post.clone(),step=new T.Vector3();
 const clearance=new T.Box3(),size=new T.Vector3(.48,1.74,.48);
 let wait=1.5+Math.random()*2,heading=yaw,distance=0,returning=false;
 return (dt,player,paused)=>{
   const near=!player||Math.hypot(player.x-post.x,player.z-post.z)<1.35;
   if(paused||near||!rounds[id])return {distance,heading:yaw};
   if(wait>0){
     wait-=dt;
     if(wait>0)return {distance,heading:yaw};
     goal.copy(origin);
     if(!returning){
       const options=rounds[id];
       const [x,z]=options[Math.floor(Math.random()*options.length)];
       goal.x+=x;goal.z+=z;
     }
     returning=!returning;
   }
   step.subVectors(goal,post);
   const travel=Math.min(.64*dt,step.length());
   heading=Math.atan2(-step.x,-step.z);
   next.copy(post).addScaledVector(step.normalize(),travel);
   clearance.setFromCenterAndSize(next,size);
   clearance.min.y=.07;clearance.max.y=1.8;
   if(zone.colliders.some(b=>b!==body&&b.intersectsBox(clearance))){
     returning=true;wait=1.2;
   }else{
     body.translate(step.multiplyScalar(travel));
     post.copy(next);
     distance+=travel;
     if(post.distanceToSquared(goal)<.0001)wait=1.8+Math.random()*3.3;
   }
   return {distance,heading};
 };
}

function printBadge(badge,job,name,color){
 if(typeof document==='undefined')return;
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=192;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#f2ebd6';ctx.fillRect(0,0,256,192);
 ctx.fillStyle=color;ctx.fillRect(0,0,256,48);
 ctx.fillStyle='#fff7dd';ctx.font='bold 30px sans-serif';ctx.fillText('青嶺 醫療中心',21,34);
 ctx.fillStyle='#303735';ctx.font='bold 48px serif';ctx.fillText(worldNarrative(name),16,105,220);
 ctx.font='32px sans-serif';ctx.fillText(job,18,145,217);
 for(let i=0;i<48;i++)ctx.fillRect(18+i*4.5,157,1+i%3,22);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const card=mesh(badge,new T.PlaneGeometry(.084,.066),0xffffff,0,0,-.003);
 card.material.map=map;card.rotation.y=Math.PI;
 mesh(badge,new T.BoxGeometry(.018,.015,.005),0x69655e,0,.035,-.004);
}

export function addRestingGuard(zone){
 const tick=addStaff(zone,['log','陳國安','休班警衛',67.29,-11.24,Math.PI,0x35495a],false,0,{seated:true});
 const guard=zone.interactables.at(-1);
 guard.userData.type='rest_guard';
 guard.userData.label='輕聲叫醒警衛・陳國安';
 tick(0,null,false);
 return tick;
}

// The two guard encounters share a face and uniform, but own their timing and movement.
export function makePatrolGuard(x=0,z=0,heading=0,onFaceReady){
 const pose={apparition:true,distance:0,heading,onFaceReady};
 const tick=addStaff(null,['patrol','','巡夜警衛',x,z,heading,0x24374a],false,0,pose);
 const {root,head}=pose;
 return {root,head,animate(dt,eye,yaw,distance=0){
   pose.distance=distance;
   pose.heading=yaw;
   tick(dt,eye,false,false);
 }};
}

export function addStaff(zone,[id,name,job,x,z,yaw,color],interview=false,shift=0,pose={}){
 const root=new T.Group();root.name='NightWitness_'+name;
 // Keep the actor clear of door swings and the central passage.
 root.position.set(x,0,z);
 const rig=buildEquipmentAttendant(root);
 const hit=new T.Mesh(new T.CapsuleGeometry(id==='admin'?.245:.178,.54,4,10),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
 hit.position.y=pose.seated?.96:1.26;root.add(hit);
 const nurse=['lin','triage','ward5'].includes(id),woman=nurse||id==='mother'||['history','cleaner','clerk','admin','pharmacist','volunteer','salon'].includes(id);
 root.scale.set(woman?.89:1,woman?.944:id==='office'?1.04:1,1);
 rig.head.scale.x=woman?1.035:id==='office'?1.08:1;
 root.getObjectByName('Attendant_ScrubTop').material.color.setHex(color);
 const hair=root.getObjectByName('Attendant_CroppedHair').material;
 // Open rounds has a different resident on the ER post.
 const faceId=id==='er'&&!interview?'resident':id;
 for(const s of [-1,1]){
   const sleeve=root.getObjectByName('Attendant_Sleeve_'+s);
   sleeve.geometry.dispose();
   sleeve.geometry=profileGeometry([[-.25,.044,.045],[-.235,.048,.049],[-.225,.044,.045],[-.2,.050,.051],[-.17,.048,.050],[-.085,.053,.060],[-.039,.054,.066],[-.006,.050,.060],[.010,.038,.046],[.018,.018,.020]],{
     segments:24,warp:(p,a)=>{
       const roll=Math.max(0,p[1]+.09);
       p[0]-=s*roll*roll*4.2;
       p[2]+=.003*Math.cos(a*6+p[1]*47);
       return p;
     }
   });
   // Keep the shoulder cap centred on the curved sleeve's top ring.
   const vertices=sleeve.geometry.attributes.position;
   vertices.setX(vertices.count-1,vertices.getX(vertices.count-3));
   sleeve.geometry.computeVertexNormals();
   // Four individually tapered fingers join the existing palm and angled thumb.
   const hand=root.getObjectByName('Attendant_Hand_'+s);
   const fingers=[.054,.061,.056,.043].map((length,i)=>{
     const g=profileGeometry([[-length,.003,.004],[-length+.006,.006,.007],[-.023,.007,.008],[.004,.008,.01]],{
       segments:8,color:()=>[1,.96,.93],warp:p=>{p[2]-=p[1]*p[1]*(id==='patrol'?8:4);return p;}
     });
     g.translate(s*(.021-.014*i),-.087,0);
     return g;
   });
   mergedCharacterMesh(hand.parent,fingers,hand.material,'Witness_Fingers_'+s);
 }
 const skin=root.getObjectByName('Attendant_AdultFace').material;
 skin.color.setHex(({patient:0x996f5e,patrol:0x825c4d,watch:0x906655,er:0xa87962,cleaner:0x996e57})[id]||0xb2846c);
 skin.roughness=.92;
 root.getObjectByName('Attendant_FittedMask').material.color.setHex(0x99aaa3);
 hair.color.setHex(({patient:0x65615b,history:0x514e4a,log:0x403934,monitor:0x504e4a,volunteer:0x514941,salon:0x472a1f})[id]||0x272221);
 const outfit=({mother:'history',ward5:'lin',triage:'lin',patrol:'watch',technician:'monitor'})[id]||id;
 if(outfit==='history'||outfit==='office'||id==='patrol')hair.color.setHex(0x504943);
 tailorWitness(root,rig,outfit,faceId);
 dressWitness(root,rig,outfit);
 if(outfit!==id)root.getObjectByName('Witness_Coat_'+outfit).material.color.setHex(color);
 if(id==='watch'||id==='clerk')root.scale.x*=1.13;
 if(id==='patrol'){
   root.scale.x*=1.09;
   // A lapel mic on the same side as the belt radio, with a ridged grille.
   const mic=mesh(rig.torso,new T.BoxGeometry(.061,.083,.034),0x141c20,-.106,.396,-.105);
   mic.name='Patrol_ShoulderMic';
   mic.rotation.set(-.06,.28,.15);
   const grille=[];
   for(let row=0;row<6;row++){
     const rib=new T.BoxGeometry(.041,.003,.003);
     rib.translate(0,.016-row*.007,-.018);
     grille.push(rib);
   }
   mergedCharacterMesh(mic,grille,new T.MeshStandardMaterial({color:0x606565}),'Patrol_Grille');
   const light=mesh(mic,new T.SphereGeometry(.003,6,5),0xff8965,.018,.029,-.019);
   light.material.emissive.setHex(0x991a0c);
   mesh(rig.torso,strokeGeometry([[-.116,.362,-.123],[-.16,.321,-.09],[-.177,.223,-.061],[-.146,.182,-.094]],.005),0x10151d,0,0,0);
   // The fingers on the free hand turn towards the trouser seam.
   for(const side of [-1,1]){
     const wrist=root.getObjectByName('Attendant_Hand_'+side).parent;
     wrist.rotation.y=side*1.16;
     wrist.rotation.x=side===1?.12:-.21;
   }
 }
 if(id==='mother'){
   const scarf=root.getObjectByName('Witness_WoolScarf');
   scarf.material.color.setHex(0x553549);
   const fabric=root.getObjectByName('Witness_Coat_history').material;
   const tile=document.createElement('canvas');tile.width=tile.height=128;
   const brush=tile.getContext('2d');
   brush.fillStyle='#a58486';brush.fillRect(0,0,128,128);
   for(const [x,y] of [[29,34],[97,89]]){
     for(let j=0;j<5;j++){
       const a=j*1.257;
       brush.fillStyle=j%2?'#ffdbb9':'#ffc6c1';brush.beginPath();
       brush.ellipse(x+9*Math.sin(a),y+9*Math.cos(a),6,10,-a,0,Math.PI*2);brush.fill();
     }
     brush.fillStyle='#c6c08c';brush.beginPath();brush.ellipse(x-12,y+19,5,13,.85,0,Math.PI*2);brush.fill();
   }
   const map=new T.CanvasTexture(tile);map.wrapS=map.wrapT=T.RepeatWrapping;
   map.repeat.set(7,5);map.colorSpace=T.SRGBColorSpace;fabric.map=map;
   fabric.color.setHex(0xcd8893);
   // The same flowers down the arms; a sleeve has no shading of its own to multiply.
   const sleeves=fabric.clone();sleeves.vertexColors=false;
   for(const side of [-1,1])for(const part of ['Sleeve_','Forearm_'])root.getObjectByName('Attendant_'+part+side).material=sleeves;
 }
 let paper=null;
 if(['mother','ward5','triage'].includes(id)){
   // The edge lies on the fingertips, with the thumb folded over the top.
   // Local -Y points out along the forearm. All motion inherits the palm pose.
   const palm=root.getObjectByName('Attendant_Hand_-1');
   const copy=mesh(palm,new T.BoxGeometry(.18,.005,.226),0xdbcbaa,.04,-.186,-.033);
   paper=copy;copy.name='Shift_Carbon';copy.rotation.x=-Math.PI/2+.115;
   const thumb=new T.Mesh(strokeGeometry([[-.042,-.055,-.008],[-.045,-.072,-.029],
     [-.031,-.087,-.035],[-.012,-.098,-.033]],.011),palm.material.clone());
   thumb.material.vertexColors=false;
   thumb.name='Shift_Grip';palm.add(thumb);
   const lines=[];
   for(let i=0;i<6;i++)lines.push(new T.BoxGeometry(.144,.001,.002).translate(0,.0045,.042-.018*i));
   mergedCharacterMesh(copy,lines,new T.MeshStandardMaterial({color:0x766456}),'Shift_Rulings');
   mesh(copy,new T.BoxGeometry(.041,.002,.014),0x93473d,-.041,.005,-.092);
 }
 if(id==='patient')root.scale.y=.94;
 if(id==='pharmacist'){
   root.scale.y=.973;
   rig.head.scale.set(1.01,.985,1);
   hair.color.setHex(0x422d24);
 }
 if(id==='outpatient'){
   root.scale.set(1.065,.963,1);
   rig.head.scale.set(1.04,.97,1);
   hair.color.setHex(0x211f1d);
   const frames=[];
   for(const s of [-1,1]){
     frames.push(new T.TorusGeometry(.029,.0024,6,24).scale(1,.65,1).translate(s*.031,.014,-.092));
     frames.push(new T.BoxGeometry(.003,.004,.112).rotateY(s*.24).translate(s*.077,.018,-.038));
   }
   frames.push(new T.BoxGeometry(.019,.004,.004).translate(0,.018,-.095));
   mergedCharacterMesh(rig.head,frames,new T.MeshStandardMaterial({color:0x303738,metalness:.42}),'Witness_ReadingGlasses');
 }
 // Bun, perm and fringe belong to each head's own hair (HairStyles.js); glasses only where the portrait has them.
 if(nurse){
   const cap=mesh(rig.head,profileGeometry([[-.032,.085,.072],[.016,.115,.078],[.017,.116,.079],[.024,.119,.08],[.025,.12,.08],[.034,.122,.08]],{
     segments:36,warp:p=>{p[1]-=1.7*p[0]**2;return p;},
     color:(p,a,i)=>i===2||i===3?[.03,.17,.19]:[1,1,1]
   }),0xe6e6d8,0,.124,.012);
   cap.rotation.x=.24;
   cap.material.vertexColors=true;
 }
 const badge=mesh(rig.torso,new T.BoxGeometry(.084,.066,.005),0xeee6d8,.055,.292,-.112);
 badge.position.set(.071,.279,-.114);badge.rotation.y=-.41;badge.scale.set(.79,.85,1);
 if(id!=='patient'&&id!=='mother'&&id!=='patrol')printBadge(badge,job,name,id==='volunteer'?'#ac4623':nurse?'#23635d':'#793634');
 if(id==='volunteer'||id==='admin'){
   badge.position.set(0,.282,-.127);
   badge.rotation.set(.04,0,-.057);
   badge.scale.set(1.04,1,1);
   const cords=[];
   for(const side of [-1,1]){
     cords.push(strokeGeometry([[side*.060,.522,-.025],[side*.081,.478,-.09],
       [side*.065,.425,-.122],[side*.013,.321,-.133],[0,.318,-.133]],.006));
   }
   mergedCharacterMesh(rig.torso,cords,new T.MeshStandardMaterial({color:id==='admin'?0x2e655e:0xd79a39}),'Volunteer_Lanyard');
 }
 if(id==='watch'||id==='patrol'){
   mesh(rig.head,profileGeometry([[-.031,.102,.104],[-.009,.105,.107],[.015,.122,.117],[.029,.12,.115],[.041,.091,.094]],{
     segments:36,warp:p=>{p[1]-=.13*p[2];return p;}
   }),color,0,.101,.003);
   mesh(rig.head,new T.SphereGeometry(.096,18,10),0x252731,0,.074,-.086).scale.set(1,.078,.81);
   mesh(rig.head,new T.CircleGeometry(.017,16),0xc39b4f,0,.117,-.115).rotation.y=Math.PI;
   mesh(rig.head,new T.TorusGeometry(.013,.0016,6,20),0x745736,0,.117,-.116);
   mesh(rig.head,new T.BoxGeometry(.004,.021,.003),0x745736,0,.117,-.117);
 }
 if(['watch','log','patrol'].includes(id)){
   for(const s of [-1,1]){
     const strap=mesh(rig.torso,new T.BoxGeometry(.084,.015,.058),0x263243,s*.137,.479,0);
     strap.rotation.z=-s*.23;
     mesh(strap,new T.CylinderGeometry(.008,.008,.005,12),0xb39152,-s*.027,.009,0);
   }
 }
 if(['patient','mother','patrol'].includes(id)){
   badge.visible=false;
 }
 if(id==='cleaner'){
   // An elasticated cap over all of her hair: gathered at the band, full above it.
   const bonnet=profileGeometry([[-.030,.096,.099],[-.024,.103,.105],[-.017,.100,.102],[-.004,.114,.116],[.024,.122,.125],[.052,.114,.118],[.076,.086,.092],[.090,.046,.052],[.094,.014,.016]],{
     segments:96,warp:(p,a,i)=>{
       const band=i<3?1:Math.max(0,1-(i-2)/5),fold=1+band*(.030*Math.sin(a*29)+.014*Math.sin(a*47+1))+(1-band)*(.020*Math.sin(a*7+i*.9)+.012*Math.sin(a*13-i*1.7));
       p[0]*=fold;p[2]*=fold;
       // High on the forehead, low in the neck, and a little of it hanging back.
       p[1]+=(-Math.cos(a)*.030-.012)*Math.max(0,1-i/6)+.004*Math.sin(a*5+i);p[2]+=.010*Math.min(1,i/4);
       return p;
     },color:(p,a,i)=>{const k=.86+.10*Math.sin(a*29)*(i<4?1:.3)+.07*Math.sin(a*7+i*.9);return [k,k,k*.99];}
   });
   const bonnetMesh=mesh(rig.head,bonnet,0x9db3a6,0,.048,.004);bonnetMesh.material.vertexColors=true;
 }
 if(id==='er'||id==='second'||id==='bridge'){
   const cord=new T.CatmullRomCurve3([[-.061,.493,-.033],[-.10,.45,-.104],[-.091,.371,-.124],[-.025,.32,-.126],[.051,.401,-.13],[.081,.457,-.104],[.065,.503,-.047]].map(a=>new T.Vector3(...a)));
   mesh(rig.torso,new T.TubeGeometry(cord,20,.006,6),0x23332f,0,0,0);
   mesh(rig.torso,new T.CylinderGeometry(.019,.019,.012,14),0x99988a,-.025,.32,-.125).rotation.x=Math.PI/2;
 }
 rig.update(0,{z},null,{heading:yaw});
 if(zone)zone.zoneGroup.add(root);
 if(pose.apparition){
   pose.root=root;pose.head=rig.head;
   root.traverse(o=>{if(o.isMesh)o.raycast=()=>{};});
 }else identify(zone,root,id,name+'・'+job);
 // The sofa already blocks the seat. Only the shins protrude into the aisle.
 const body=pose.apparition?null:pose.pushing&&!zone?new T.Box3():pose.seated?CollisionFactory.addBox(zone.colliders,x-.43*Math.sin(yaw),.38,z-.43*Math.cos(yaw),Math.abs(Math.sin(yaw))>.7?.36:.48,.76,Math.abs(Math.sin(yaw))>.7?.48:.36):
   CollisionFactory.addBox(zone.colliders,x,.9,z,.42,1.8,.36);
 if(body)body.person=true;
 if(pose.pushing)Object.assign(pose,{root,body});
 const home=root.position.clone();
 const stroll=patrol(zone,interview&&rounds[id+':post']?id+':post':id,home,body,yaw);
 const canRush=interview&&['cleaner','history','er'].includes(id);
 let lane;
 const expression=fitWitnessFace(rig.head,id,faceId,pose.onFaceReady);
 const mask=root.getObjectByName('Attendant_FittedMask');
 const lids=rig.eyes.geometry.attributes.position,rest=lids.array.slice();
 const [incline,hand,tilt,tempo]=({
   mother:[-.105,1.06,-.046,.86],
   triage:[-.027,.53,-.03,1.08],ward5:[-.041,.47,.02,.95],patrol:[-.043,.83,.036,.97],
   volunteer:[-.054,.66,.076,.91],rounds:[-.05,.21,-.032,1.03],
   office:[-.04,.5,.033,.86],bridge:[-.08,.36,.03,1.12],monitor:[-.07,.4,-.034,.91],
   second:[-.042,.28,.05,.93],log:[-.044,.33,-.04,.92],
   lin:[-.032,.72,.09,1.06],er:[-.061,.31,-.06,1.15],patient:[-.146,.93,-.11,.77],
   pharmacist:[-.046,.81,.034,1.12],outpatient:[-.087,.55,-.032,.88],
   clerk:[-.024,.48,.04,.94],salon:[-.046,.74,.05,1.02],history:[.03,.12,-.04,.84],cleaner:[-.071,.39,.11,.93],watch:[-.018,.59,-.02,1.02]
 })[id]||[0,0,0,1];
 let time=shift,attention=0,lastBlink=0,tension=0;
 const model=(!pose.apparition||pose.film)&&(pose.model?'person-'+pose.model:modelOf(id,faceId,name)),person=model?dressAs(root,rig,model,{reach:!!paper||!!pose.pushing,onReady(dressed){
   if(paper)layInHand(paper,dressed.getObjectByName('WristL'));
   hit.scale.set(1.25,1.9,1.25);hit.position.y=.93;}}):null;
 // In a film nobody moves her but the film, and that says where her hands are.
 if(pose.film&&pose.hands)person?.wear(0,{hands:pose.hands});
 return (dt,p,speaking,avoiding,flinch=0)=>{
   let stride=0;
   const walk=stroll(dt,p,speaking||flinch>0||pose.seated||pose.pushing||pose.still);
   if(!pose.pushing&&!pose.apparition)root.position.copy(home);
   if(canRush){
     if(!flinch){lane=undefined;root.position.copy(home);}
     else{
       if(lane===undefined)lane=rushLane(zone,root,body,home,p);
       if(lane){
         const {direction,length}=lane;
         const space=(p.x-home.x)*direction.x+(p.z-home.z)*direction.z-.56;
         const surge=T.MathUtils.smoothstep(.8-flinch,0,.26)*T.MathUtils.smoothstep(flinch,0,.36);
         stride=Math.max(0,Math.min(space,length*surge));
         root.position.copy(home).addScaledVector(direction,stride);
       }
     }
   }
   rig.update(dt,{z:z+(pose.distance??walk.distance)+stride},p,{heading:stride?Math.atan2(-lane.direction.x,-lane.direction.z):pose.heading??walk.heading});
   if(pose.seated||pose.pushing)root.rotation.y=pose.yaw??yaw;
   time+=dt*tempo;
   attention=T.MathUtils.damp(attention,speaking?1:0,5,dt);
   const blink=Math.max(0,1-Math.abs((time+Math.abs(z))%4.17-.13)/.12);
   if(blink||lastBlink){
     for(let i=1;i<rest.length;i+=3)lids.array[i]=rest[i]>.026?rest[i]-.002*blink:rest[i]+(.016-rest[i])*blink;
     lids.needsUpdate=true;lastBlink=blink;
   }
   mask.position.y=-attention*.004*Math.abs(Math.sin(time*11));
   tension=T.MathUtils.damp(tension,avoiding?1:0,3,dt);
   const phrase=.5+.32*Math.sin(time*2.8)+.18*Math.sin(time*4.13);
   const nod=attention*Math.sin(time*5.2)*phrase;
   expression[0]=pose.seated&&!pose.awake?Math.max(blink,1-attention):blink;
   expression[1]=attention*phrase*Math.abs(Math.sin(time*12)+.22*Math.sin(time*19))*.8;
   expression[2]=.14+.54*tension+.3*attention*phrase;
   const reach=Math.sin(Math.PI*flinch/.8)**3;
   const check=(1-attention)*Math.max(0,Math.sin(time*.55))**4;
   rig.torso.rotation.x=incline-.032*attention+.006*Math.sin(time*2.14)-.08*reach-.04*check;
   rig.torso.rotation.y=.03*Math.sin(time*.85)+tension*.16+attention*.055*phrase;
   rig.elbows[0].rotation.x=hand+.13*phrase-.09*tension+.35*check;
   rig.elbows[1].rotation.x=.18+attention*(.36+.46*phrase)+.35*tension;
   rig.arms[1].rotation.x=-.05+attention*(.17+.12*phrase)+reach*.46;
   rig.arms[1].rotation.z=.065+attention*(.06+.1*phrase);
   rig.arms[0].rotation.z=-.075-.022*Math.sin(time*1.4);
   rig.elbows[1].rotation.y=-.08-attention*(.14+.42*phrase);
   rig.elbows[0].rotation.y=.34*hand+.13*tension;
   rig.head.rotation.z=tilt*(.45+attention*.55)+.016*Math.sin(time*.81);
   rig.head.rotation.x+=dt*(nod*.73-tension*.78-check*.82+reach*1.1);
   rig.head.rotation.y+=dt*(tension*-1.38+.18*Math.sin(time*1.47));
   if(['mother','triage','ward5'].includes(id)){
     const offer=.03;
     rig.arms[0].rotation.x=.14+offer+.042*phrase;
     rig.elbows[0].rotation.set(1.08+.10*phrase+offer,-.28,.19);
     rig.arms[1].rotation.x=.06+.12*attention;
     rig.elbows[1].rotation.set(.53+.32*phrase,.3,-.16);
   }
   if(['watch','log','patrol'].includes(id)){
     const scan=Math.sin(time*1.04);
     rig.torso.rotation.z+=.019*scan;
     rig.head.rotation.y+=dt*.46*scan*(1-attention);
     rig.head.rotation.z+=.021*Math.sin(time*1.84);
     expression[2]+=.13*(1+scan);
   }
   if(pose.apparition){
     // The right hand rises to the shoulder as his step ends. The head
     // follows the player while the torso remains turned and slightly stooped.
     const settle=T.MathUtils.smoothstep(time,.47,1.27);
     const breath=Math.sin(time*2.13);
     rig.torso.rotation.set(-.079+.014*breath,.18+.022*Math.sin(time*.64),-.039+.012*breath);
     const eyeAngle=Math.atan2(root.position.x-p.x,root.position.z-p.z)-root.rotation.y;
     rig.head.rotation.y=T.MathUtils.clamp(Math.atan2(Math.sin(eyeAngle),Math.cos(eyeAngle)),-.5,.5)-rig.torso.rotation.y;
     rig.head.rotation.z=-.035-.055*settle+.011*breath;
     rig.head.rotation.x=.082+.014*breath;
     rig.arms[0].rotation.set(.095-.03*settle,0,-.101-.034*settle);
     rig.elbows[0].rotation.set(1.05+1.48*settle+.02*breath,-.2,-.03+.25*settle);
     rig.arms[1].rotation.set(-.13+.045*breath,0,.089);
     rig.elbows[1].rotation.set(.35+.12*phrase,.16,-.07);
     expression[2]=.23+.51*settle;
   }
   if(pose.pushing){
     rig.torso.rotation.x=-.105+.014*Math.sin(time*3);
     for(let i=0;i<2;i++){
       rig.arms[i].rotation.set(.84,0,(i?1:-1)*.07);
       rig.elbows[i].rotation.set(.69,0,0);
     }
   }
   if(pose.seated){
     // The settee cushion tops out at .516 m. Bend at hips and knees while
     // keeping both soles on the tiles as the guard stirs.
     // seat: how high the one he sits on is; on a lower one the feet come forward.
     const nap=(1-attention)*(pose.awake?.22:1),low=Math.max(0,.516-(pose.seat??.516)),open=low?Math.acos(1-low/.43)+.09:0;
     rig.hips.position.y=.595-low;
     rig.torso.rotation.x=-.08-nap*.16+.012*Math.sin(time*1.4);
     rig.head.rotation.x=-nap*(.33+.055*Math.sin(time*.91))+.09*attention;
     rig.head.rotation.z=nap*.14;
     for(let i=0;i<2;i++){
       rig.legs[i].rotation.x=1.36;
       rig.knees[i].rotation.x=-1.45+open;
       rig.feet[i].rotation.x=.09-open;
       rig.contacts[i].position.z=-.403-.43*Math.sin(Math.max(0,open-.09));
       rig.arms[i].rotation.x=.57;
       rig.elbows[i].rotation.x=.47;
       rig.elbows[i].rotation.y=i?-.39:.39;
     }
   }
   person?.wear(dt,{lids:expression[0],jaw:expression[1],brow:expression[2],hands:pose.hands||(paper?HOLDS:pose.pushing?onTheBar(root):null)});
 };
}

export function postWitness(zone,key,seed){
 const [id,name,job,color]=people[key];
 const [,first,second]=posts[id];
 const shift=(seed>>>Object.keys(people).indexOf(key))&1;
 const spot=shift&&second?second:first;
 const tick=addStaff(zone,[id,name,job,...spot,color],true,shift*4);
 return {tick,actor:zone.interactables.at(-1)};
}

export function witnessInView(zone,actor,camera){
 const aim=actor.position.clone();
 aim.y=1.42;
 const direction=aim.sub(camera.position),distance=direction.length();
 if(distance<1.1||distance>2.85)return false;
 direction.normalize();
 if(camera.getWorldDirection(new T.Vector3()).dot(direction)<.92)return false;
 const ray=new T.Raycaster(camera.position,direction,0,distance+.1);
 return firstWorldSurface({navigationRoot:zone.zoneGroup,interactables:zone.interactables},ray)?.object===actor;
}

export function addClinicStaff(zone,staff){
 return Object.entries(staff).map(([clinicId,person])=>{
   // The pharmacist behind the counter, clear of its monitor; the doctor in consulting room 05.
   const tick=addStaff(zone,[clinicId,person.name,person.job,...person.at,person.color],true);
   const actor=zone.interactables.at(-1);
   Object.assign(actor.userData,{type:'clinic_staff',clinicId});
   return {clinicId,tick};
 });
}

export function installWitnesses(zone,floor,patientOnly=false){
 const animate=!patientOnly&&roster[floor]?addStaff(zone,roster[floor]):null;
 let patient,bedFace;
 if(floor==='14'){
   const [x,,z]=zone.bedAreas.find(b=>b.id==='408C').position;
   patient=new T.Group();patient.name='Ward408C_Witness';
   patient.position.set(x,.83,z);patient.rotation.y=Math.PI;zone.zoneGroup.add(patient);
   addBedsidePatient(patient,new T.MeshStandardMaterial({color:0xb98e76}),-1,zone.gf.materials.lightWarm);bedFace=patient.userData.lying.face;
   if(patientOnly){
     patient.userData={interactable:true,id:'408C_PATIENT',type:'ward_call',bed:'408C',label:'與 408C 病人說話'};
     zone.interactables.push(patient);
   }else identify(zone,patient,'bed','408C 病人');
   const chest=new T.Mesh(new T.BoxGeometry(.52,.23,.71),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
   chest.name='408C_Interaction';chest.position.set(0,.015,.13);patient.add(chest);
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
 let turn=0;
 const beds=patient&&zone.zoneGroup.getObjectByName('StaticWardBedBatches');
 const doors=patient&&zone.roomAreas.filter(r=>/^40[1-8]$/.test(r.id)).map(r=>zone.keyedDoors[r.accessDoorId]);
 let concealed=!!beds&&doors.length===8&&doors.every(d=>d?.closed);
 if(concealed)beds.visible=patient.visible=false;
 return (dt,p,speaker,avoids)=>{
   animate?.(dt,p,speaker===roster[floor]?.[0],avoids===roster[floor]?.[0]&&!!avoids);
   if(patient){
     // All eight bedroom doors are opaque. Unhide before the first open-door frame.
     if(concealed){
       if(doors.every(d=>d.closed))return;
       concealed=false;beds.visible=patient.visible=true;
     }
     time+=dt;
     const face=bedFace;
     turn=T.MathUtils.damp(turn,avoids==='bed'?-.44:speaker==='bed'?.35:p.distanceTo(patient.position)<2?.16:0,3,dt);
     face.rotation.z=.065-turn*Math.sign(p.x-patient.position.x);
     face.rotation.x=-.10+.025*Math.sin(time*1.5)+turn*.18;
     patient.position.y=.83+Math.sin(time*1.5)*.002;
     const cloth=patient.getObjectByName('Ward408C_Witness_Blanket');
     if(cloth)cloth.scale.y=1+Math.sin(time*1.5)*.028;
   }
 };
}

// The cuff enters from the left shoulder, taps twice and withdraws.
export function buildTapHand(){
 const hand=new T.Group();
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
 hand.traverse(node=>{node.raycast=()=>{};});
 return hand;
}

export function shoulderTap(zone,camera){
 const hand=zone.scareCast?.hand??buildTapHand();
 zone.zoneGroup.add(hand);
 function tick(t){
   const reach=T.MathUtils.smoothstep(t,0,.155)-T.MathUtils.smoothstep(t,.49,.77);
   const dip=Math.sin(Math.PI*T.MathUtils.clamp((t-.14)/.36,0,1)*2)**2;
   hand.position.set(-.21*camera.aspect-.19+.21*reach,-.25+.105*reach-.027*dip,-.31).applyQuaternion(camera.quaternion).add(camera.position);
   hand.quaternion.copy(camera.quaternion);hand.rotateZ(.33-.13*dip);
   hand.visible=t<.77;
   if(!hand.visible&&zone.scareCast)hand.removeFromParent();
 }
 tick(0);
 return tick;
}
