import {hospitalPhone} from './HospitalPhone.js';
import {Box3,Group,PointLight} from 'three';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';
import {addModel} from './NightFurnishings.js';
import {printed,face} from './LiftLanding.js';
import * as K from './WingKit.js';

const ink=0x27332f,green=0x456862,ivory=0xc6c4ad,brass=0xa58b56,red=0x883b32;
function sign(parent,title,sub,w,x,y,z,yaw=0){
 const map=printed(512,124,c=>{
   c.fillStyle='#203b36';c.fillRect(0,0,512,124);
   c.strokeStyle='#b2a37c';c.lineWidth=3;c.strokeRect(6,6,500,112);
   c.fillStyle='#f0eacb';c.textAlign='center';c.font='bold 46px serif';c.fillText(title,256,60,482);
   c.fillStyle='#ffe0a3';c.font='bold 27px sans-serif';c.fillText(sub,256,101,478);
 });
 return face(parent,map,w,w*124/512,x,y,z,yaw);
}
function fridge(s){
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
function elevator(s){
 s.box(0,1.32,0,2.84,2.64,.22,ink);
 for(const side of [-1,1]){
   s.box(side*.567,1.16,.115,1.116,2.32,.046,0x6b746b);
   s.box(side*1.24,1.21,.126,.167,2.42,.14,0x917656);
   s.box(side*.56,1.86,.144,.59,.49,.022,ink);
   for(let i=-2;i<=2;i++)s.box(side*.56+i*.11,1.86,.16,.012,.49,.015,0x949788);
   s.box(side*.567,.27,.15,1.116,.51,.018,0x44524d);
   for(let j=0;j<6;j++)s.box(side*.567,.135+j*.058,.164,.63,.018,.008,ink);
   s.box(0,1.13,.182+side*.009,2.32,.067,.016,0xbeac80,side*.23);
   for(const h of [.69,1.56,2.22])s.box(side*1.24,h,.206,.032,.032,.019,brass);
 }
 s.box(1.23,1.2,.223,.185,.449,.065,ink);
 s.ring(1.23,1.2,.268,.046,.012,brass);
 s.box(0,.024,.17,2.33,.048,.2,0x919688);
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
function serviceSeal(prop){
 const seal=printed(280,224,c=>{
   c.fillStyle='#d1b98c';c.fillRect(0,0,280,224);
   c.strokeStyle='#883e2a';c.lineWidth=3;c.strokeRect(9,9,262,206);
   c.textAlign='center';c.fillStyle='#853627';c.font='bold 48px serif';c.fillText('停 用',140,92);
   c.fillStyle='#433429';c.font='bold 26px serif';c.fillText('請搭客用電梯',140,152);
 });
 face(prop,seal,.42,.336,-.014,1.13,.201).rotation.z=-.066;
}
/** Beside the goods lift, where the meal trolleys come up. */
function pantry(zone){
 const root=new Group();root.name='WardPantry';zone.zoneGroup.add(root);
 const put=(kind,build,x,z,yaw=0,{name,data}={})=>{
   const model=addModel(root,'wing-'+kind,build);model.name=name||'Pantry_'+kind;model.position.set(x,0,z);model.rotation.y=yaw;model.updateWorldMatrix(true,false);
   const box=new Box3().setFromObject(model);box.min.y=Math.max(0,box.min.y);zone.colliders.push(box);
   if(data){model.userData={interactable:true,...data,footprint:box};zone.interactables.push(model);}
   return model;
 };
 const H=Math.PI/2;
 put('kitchen-range',K.kitchenRange,15.79,7.25,-H);put('fridge',K.fridge,12.35,10.27,Math.PI);
 put('sink-unit',s=>K.sinkUnit(s),13.75,10.38,Math.PI);put('stock-shelf',s=>K.stockShelf(s,1.5),15.3,10.42,Math.PI);
 put('pantry-table',s=>K.steelTable(s,1.8,.7),13.9,5.32);
 put('food-cart',s=>K.foodCart(s),13.85,7.65,-H,{name:'Wing_FoodCart',data:{id:'WING_4F_TRAYS',type:'archive_document',label:'看看餐車上的名條',documentTitle:'餐車上的名條',pages:[
   '每個餐盤前面夾一張名條，床號加姓名。一張一張數，三十二張。',
   '第三十三個夾子是空的。夾子很乾淨，沒有積灰，看得出來有人一直在擦它。']}});
 put('food-cart',s=>K.foodCart(s),12.05,8.85,H);
 face(root,printed(420,300,c=>{
   c.fillStyle='#e4dcc3';c.fillRect(0,0,420,300);c.fillStyle='#284640';c.fillRect(0,0,420,64);
   c.fillStyle='#efe6cb';c.font='bold 34px sans-serif';c.fillText('配膳核對',22,45,380);
   c.fillStyle='#3a3a30';c.font='25px sans-serif';c.fillText('床號、姓名、飲食別。',22,108,380);c.fillText('三樣都對才能送。',22,146,380);
 }),.62,.44,13.9,1.66,4.925);
 // Next door the trays come back: washed, stacked, and counted once more.
 put('sink-unit-2',s=>K.sinkUnit(s,1.6),13.2,2.42);put('steel-table-2',s=>K.steelTable(s,1.2,.6),15.0,2.46);put('stock-shelf',s=>K.stockShelf(s,1.5),15.98,3.75,-H);
 put('food-cart',s=>K.foodCart(s),12.6,4.35,H);put('food-cart',s=>K.foodCart(s),9.6,2.48,H);
}
export function buildWardArchive(zone,walls){
 const g=zone.zoneGroup,gf=zone.gf;
 // The kitchen's wing: the meals come up here and the trays go back. It opens on the lift hall and has no way
 // through to the vestibule behind the gate. Families wait in the hall itself, beside the ward gate.
 walls.rect(8.3,2,16.3,10.8);
 walls.line('z',11.55,4.8,10.8);walls.cut('z',11.55,6.22,1.86);
 walls.line('x',4.8,11.55,16.3);
 walls.line('z',11.55,2,2.43);
 walls.line('z',11.55,4.36,4.8);
 gf.buildFloor(g,zone.walkables,12.3,0,6.4,8,8.8,gf.materials.floorTile);
 gf.buildCeiling(g,12.3,3.2,6.4,8,8.8);
 gf.buildCeilingLight(g,9.92,3.15,4,.57,6);
 gf.buildCeilingLight(g,14,3.15,7.5,.52,5);
 gf.buildCeilingLight(g,13.7,3.15,3.4,.67,4.5,0xffddaf);
 gf.buildCeilingLight(g,9.92,3.15,9,.36,4);
 for(const [x,z,color,power,reach] of [[9.95,6.3,0xe3ead9,11,7],[13.5,3.6,0xffd9a8,9,5.5],[13.7,7.4,0xe8ecd8,12,7]]){
   const lamp=new PointLight(color,power,reach,2);lamp.position.set(x,2.65,z);lamp.name='FamilyWingLamp';g.add(lamp);
 }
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
 // Brass-edged colour bands turn at the doors, away from the patient corridor.
 const inlay=addModel(g,'4f-wing-inlay',s=>{
   s.box(9.9,.006,6.44,.07,.008,6.03,green);s.box(9.16,.006,5.25,1.42,.008,.09,green);
   for(const [z,color] of [[3.46,brass],[6.22,green]]){
     s.box(10.98,.006,z,2.08,.008,.09,color);
     for(const side of [-1,1])s.box(11.91,.006,z+side*.09,.26,.008,.05,color,0,-side*.68);
   }
 });
 inlay.name='WardWingDirections';
 sign(g,'配膳區','配膳間・餐具清洗',1.5,7.86,2.66,5.25,-Math.PI/2);
 const frame=addModel(g,'4b-pantry-lintel',s=>s.box(0,0,0,.22,.93,1.88,green));
 frame.position.set(11.55,2.735,6.22);
 sign(g,'配膳間','送餐時間　請靠右',1.12,11.416,2.62,6.22,-Math.PI/2);
 sign(g,'電梯廳 →','值班室　／　家屬等候區',1.62,7.02,2.18,1.86,Math.PI);
 sign(g,'病房 401–409 ↑','護理站 ←　　復健室 →',1.5,4.4,2.06,.142);
 sign(g,'護理站 ↑　病房 →','右轉走玻璃門　／　復健室直行到底',2.54,2.85,2.58,.142);
 sign(g,'電梯廳・病房','出門右轉是病房大門',1.5,8.43,2.66,5.25,Math.PI/2);
 const familyFrame=addModel(g,'4f-washing-lintel',s=>s.box(0,0,0,.22,.93,1.96,green));
 familyFrame.position.set(11.55,2.735,3.395);
 sign(g,'餐具清洗間','餐盤請分類放',1.64,11.41,2.65,3.4,-Math.PI/2);
 sign(g,'電梯廳 ↑','出門直走',1.45,11.69,2.62,6.22,Math.PI/2);
 sign(g,'家屬等候區','夜間等候請坐這裡',1.7,5.42,2.12,2.115);
 sign(g,'配藥室','領藥請到護理站',1.12,17.105,2.60,1.05,-Math.PI/2); // in the corner of the therapy room, see WingRooms.js
 sign(g,'← 404 病房','405 病房 →',1.96,-4.17,2.50,-15.85);

 const root=new Group();root.name='OldWard4B';g.add(root);
 for(const [id,build,x,z,yaw,w,d,h,title,sub] of [
   ['phone',phone,7.02,2.43,0,1.42,.66,2.24,'家屬電話','撥 0 轉總機'],
   ['lift',elevator,9.91,10.55,Math.PI,2.84,.48,2.47,'貨梯','停用'],
   ['cooler',fridge,21.0,-.40,-Math.PI/2,1.21,1,2.28,'藥品冰箱','停用']
 ]){
   const prop=addModel(root,'old4b-'+id,build);
   prop.position.set(x,0,z);prop.rotation.y=yaw;
   prop.name='Ward4B_'+id;
   if(id==='phone')hospitalPhone(prop,'家屬等候區').root.position.set(-.29,.926,0);
   if(id==='lift')serviceSeal(prop);
   const sideways=Math.abs(Math.sin(yaw))>.5;
   CollisionFactory.addBox(zone.colliders,x,1,z,sideways?d:w,2,sideways?w:d);
   if(id!=='lift'){
     const post=addModel(prop,'4b-sign-post-'+id,s=>{
       for(const side of [-1,1])s.box(.466*side,h-.185,0,.031,.38,.03,brass);
       s.box(0,h,0,1.34,.34,.04,ink);
     });
     post.position.z=id==='phone'?-.25:0;
   }
   sign(prop,title,sub,id==='lift'?1.21:1.32,0,h,id==='lift'?.141:id==='phone'?-.226:.025);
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
 pantry(zone);
 g.updateMatrixWorld(true);
}
