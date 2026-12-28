import {hospitalPhone} from './HospitalPhone.js';
import {Group} from 'three';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';
import {addModel} from './NightFurnishings.js';
import {printed,face} from './LiftLanding.js';

const ink=0x27332f,green=0x456862,ivory=0xc6c4ad,brass=0xa58b56,red=0x883b32;
export function sign(parent,title,sub,w,x,y,z,yaw=0){
 const map=printed(512,124,c=>{
   c.fillStyle='#203b36';c.fillRect(0,0,512,124);
   c.strokeStyle='#b2a37c';c.lineWidth=3;c.strokeRect(6,6,500,112);
   c.fillStyle='#f0eacb';c.textAlign='center';c.font='bold 46px serif';c.fillText(title,256,60,482);
   c.fillStyle='#ffe0a3';c.font='bold 27px sans-serif';c.fillText(sub,256,101,478);
 });
 return face(parent,map,w,w*124/512,x,y,z,yaw);
}
/** For drugs that have to be kept cool: this one, and the one upstairs in the other house (Dispensary.js). */
export function drugFridge(s){
 s.rounded(0,1.01,0,1.2,2.02,.79,.045,green);
 s.rounded(0,1.30,.401,1.10,1.27,.076,.025,ivory);
 s.box(0,1.35,.441,.89,.94,.02,ink);
 for(let i=0;i<3;i++){
   const y=.927+i*.291;
   s.box(0,y,.454,.86,.018,.041,0x92aaa2);
   for(let j=0;j<5;j++){
     const x=(j-2)*.146;
     if((i===2&&j===1)||(i===0&&j===3))continue;
     s.cylinder(x,y+.11,.456,.048,.048,.2,i===2?0x879f93:0x784832);
     s.cylinder(x,y+.114,.456,.049,.049,.086,0xc6bea0);
     s.cylinder(x,y+.224,.456,.033,.033,.028,0x87928a);
     for(const k of [-1,0,1])s.box(x,y+.114+k*.021,.505,k===0?.044:.029,.006,.003,ink);
     s.box(x,y+.183,.501,.026,.014,.006,j===1?red:brass);
   }
 }
 for(let i=0;i<6;i++)s.box(0,.126+.035*i,.4,.89,.017,.025,ink);
 s.box(-.5,1.3,.47,.038,.423,.071,brass);
 s.box(0,.485,.43,.87,.22,.12,ink);
 s.box(0,.415,.52,.81,.05,.29,0x959989);
 s.box(.14,.445,.56,.141,.011,.12,ivory,0,.14);
 s.box(.14,.451,.56,.065,.002,.09,red,0,.14);
}
function phone(s){
 s.box(0,.43,0,1.35,.86,.58,0x624b36);
 for(const x of [-.331,.331]){
   s.box(x,.449,.299,.621,.78,.034,0x47362b);
   s.box(x,.446,.324,.545,.696,.023,0x6e543c);
   s.box(x*.32,.692,.351,.025,.172,.042,brass);
 }
 s.box(0,.893,0,1.41,.066,.635,0xad9265);
 s.box(0,1.46,-.25,1.37,1.07,.065,green);
 for(let j=0;j<5;j++){
   const x=-.49+.245*j;
   s.box(x,1.65-.038*(j%3),-.197,.22,.32,.016,j===2?0xc6a476:ivory,.075*(j-2));
   for(let k=0;k<4;k++)s.box(x,1.73-.038*(j%3)-k*.041,-.187,.14,.011,.004,0x555547);
   s.box(x,1.78-.038*(j%3),-.178,.025,.025,.016,red);
 }
 s.sheet(.224,.93,0,.307,.363,ivory,.14,(x,z)=>.004+.22*z*z);
 s.cylinder(.491,1.01,-.026,.073,.059,.168,ivory);
 s.cylinder(.491,1.096,-.026,.065,.065,.005,ink);
 s.ring(.414,1.014,-.026,.047,.01,ivory);
}
export function buildWardArchive(zone,walls){
 const g=zone.zoneGroup,gf=zone.gf;
 // The pantry (WardPantry.js) opens on the lift hall and has no way through to the vestibule behind the gate: one wall
 // from the lift hall to the outer wall. Families wait in the hall itself, beside the ward gate.
 walls.line('x',2,8,31.6);
 const bench=addModel(g,'4f-family-bench',s=>{
   for(const x of [-.72,.72])s.box(x,.22,0,.075,.44,.49,ink);
   for(const x of [-.49,.49]){
     s.rounded(x,.469,0,.966,.13,.57,.042,green);
     s.rounded(x,.737,-.234,.966,.48,.12,.038,green,-.09);
   }
 });
 // Across from the row against the wall, and clear of the straight way to the meal wing.
 bench.position.set(4.12,0,5.02);bench.rotation.y=Math.PI;
 CollisionFactory.addBox(zone.colliders,4.12,.49,5.02,1.96,.98,.65);
 // A band in the floor shows where one waits; it stops short of the way from the lifts to the gate.
 const place=addModel(g,'4f-waiting-inlay',s=>{
   for(const [x,z,w,d] of [[4.95,5.62,4.7,.07],[2.62,4.0,.07,3.2],[7.28,4.0,.07,3.2]])s.box(x,.005,z,w,.006,d,brass);
   for(const z of [3.2,4.4])s.box(2.80,.005,z,.10,.006,.42,green);
 });
 place.name='FamilyWaitingFloor';
 sign(g,'電梯廳 →','值班室　／　家屬等候區',1.62,7.02,2.18,1.86,Math.PI);
 sign(g,'病房 401–409 ↑','護理站 ←　　復健室 →',1.5,4.4,2.06,.142);
 sign(g,'護理站 ↑　病房 →','右轉走玻璃門　／　復健室直行到底',2.54,2.85,2.58,.142);
 sign(g,'家屬等候區','夜間等候請坐這裡',1.7,5.42,2.12,2.115);
 sign(g,'配藥室','領藥請到護理站',1.12,17.105,2.60,1.05,-Math.PI/2); // in the corner of the therapy room, see WingRooms.js
 sign(g,'← 404 病房','405 病房 →',1.96,-4.17,2.50,-15.85);

 const root=new Group();root.name='OldWard4B';g.add(root);
 for(const [id,build,x,z,yaw,w,d,h,title,sub] of [
   ['phone',phone,7.02,2.43,0,1.42,.66,2.24,'家屬電話','撥 0 轉總機'],
   ['cooler',drugFridge,21.0,-.40,-Math.PI/2,1.21,1,2.28,'藥品冰箱','停用']
 ]){
   const prop=addModel(root,'old4b-'+id,build);
   prop.position.set(x,0,z);prop.rotation.y=yaw;
   prop.name='Ward4B_'+id;
   if(id==='phone')hospitalPhone(prop,'家屬等候區').root.position.set(-.29,.926,0);
   const sideways=Math.abs(Math.sin(yaw))>.5;
   CollisionFactory.addBox(zone.colliders,x,1,z,sideways?d:w,2,sideways?w:d);
   const post=addModel(prop,'4b-sign-post-'+id,s=>{
     for(const side of [-1,1])s.box(.466*side,h-.185,0,.031,.38,.03,brass);
     s.box(0,h,0,1.34,.34,.04,ink);
   });
   post.position.z=id==='phone'?-.25:0;
   sign(prop,title,sub,1.32,0,h,id==='phone'?-.226:.025);
 }
 const shelf=addModel(root,'old4b-compounding',s=>{
   s.box(0,.45,0,2.36,.90,.61,green);
   s.box(0,.932,0,2.44,.064,.66,ivory);
   for(let i=0;i<4;i++){
     const x=-.87+i*.58;
     s.box(x,.5,.31,.55,.74,.027,0x798f7f);
     s.box(x,.765,.341,.164,.034,.04,brass);
     for(let j=0;j<3;j++)s.box(x,1.012+j*.096,0,.451,.096,.296,j%2?0xa6895d:ivory,0,i*.023);
   }
 });
 shelf.position.set(19.86,0,-2.33);
 CollisionFactory.addBox(zone.colliders,19.86,.48,-2.33,2.44,.96,.66);
 g.updateMatrixWorld(true);
}
