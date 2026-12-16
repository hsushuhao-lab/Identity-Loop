import {Group} from 'three';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';
import {addModel} from './NightFurnishings.js';
import {printed,face} from './LiftLanding.js';
import {files} from '../story/WardWitnesses.js';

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
 s.rounded(-.295,.996,0,.457,.14,.342,.03,ink);
 s.ring(-.296,1.071,.03,.088,.016,brass,Math.PI/2);
 for(let i=0;i<10;i++)s.cylinder(-.296+.062*Math.cos(i*.628),1.069,.03+.062*Math.sin(i*.628),.011,.011,.009,ivory);
 for(let i=0;i<16;i++)s.ring(-.49-.081*Math.sin(i*.211),1.086-.153*Math.sin(i*.16),-.071+i*.014,.014,.005,ink);
 s.rounded(-.295,1.136,-.1,.486,.069,.095,.03,red);
 for(const x of [-.48,-.11])s.cylinder(x,1.097,-.097,.05,.069,.082,red);
 s.sheet(.224,.93,0,.307,.363,ivory,.14,(x,z)=>.004+.22*z*z);
 s.cylinder(.491,1.01,-.026,.073,.059,.168,ivory);
 s.cylinder(.491,1.096,-.026,.065,.065,.005,ink);
 s.ring(.414,1.014,-.026,.047,.01,ivory);
}
function evidenceArt(prop,id){
 if(id==='lift'){
   const seal=printed(280,224,c=>{
     c.fillStyle='#d1b98c';c.fillRect(0,0,280,224);
     c.strokeStyle='#883e2a';c.lineWidth=3;c.strokeRect(9,9,262,206);
     c.textAlign='center';c.fillStyle='#853627';c.font='bold 44px serif';c.fillText('封 存',140,62);
     c.fillStyle='#433429';c.font='bold 22px serif';c.fillText('四樓病房　運送專用',140,104);
     c.font='bold 20px monospace';c.fillText('MH-2018-09',140,135);
     c.fillText('2018 . 10 . 13',140,181);
     c.beginPath();c.arc(206,164,37,0,Math.PI*2);c.stroke();
   });
   face(prop,seal,.42,.336,-.014,1.13,.201).rotation.z=-.066;
 }else if(id==='news'){
   const clipping=printed(260,347,c=>{
     c.fillStyle='#cebd96';c.fillRect(0,0,260,347);
     c.fillStyle='#392e21';c.font='bold 18px serif';c.fillText('地方晚報　2018.10.14',18,26);
     c.font='bold 28px serif';c.fillText('昏迷病人自行出院？',17,70,228);
     c.fillRect(17,96,221,3);c.fillRect(18,114,110,82);
     c.fillStyle='#988a72';
     for(let i=0;i<4;i++)for(let j=0;j<3;j++)c.fillRect(24+i*26,120+j*25,15,15);
     c.fillStyle='#54483a';
     for(let i=0;i<24;i++)for(const x of [18,135])if(i>8||x>18)c.fillRect(x,115+i*9,81+i*17%19,4);
     c.save();c.translate(127,199);c.rotate(-.19);
     c.fillStyle='#e6d2a9';c.fillRect(-90,-37,180,74);
     c.strokeStyle='#8a251c';c.lineWidth=5;c.strokeRect(-87,-34,174,68);
     c.fillStyle='#8a251c';c.font='bold 48px serif';c.textAlign='center';c.fillText('撤 稿',0,16);c.restore();
   });
   face(prop,clipping,.366,.489,0,1.61,-.161).rotation.z=-.044;
 }else{
   const frost=printed(240,240,c=>{
     const gradient=c.createRadialGradient(118,97,66,120,117,156);
     gradient.addColorStop(0,'#cbe6de08');gradient.addColorStop(1,'#b8c9bd99');
     c.fillStyle=gradient;c.fillRect(0,0,240,240);
     c.fillStyle='#d8dfcb4a';
     for(let i=0;i<320;i++)c.fillRect(i*53%241,i*i*113%239,1,1+(i%8));
     c.fillStyle='#5b2d2499';
     for(const [x,y,w,h,a] of [[73,137,22,24,0],[91,110,5,18,.41],[78,96,4,23,.23],[65,99,4,21,.10],[53,109,4,17,-.12],[46,136,6,15,-.7]]){
       c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill();
     }
   });
   face(prop,frost,.87,.927,0,1.355,.517);
 }
}
export function buildWardArchive(zone,walls){
 const g=zone.zoneGroup,gf=zone.gf;
 // One continuous annex off the vestibule, with a separate cold room and a blind lift bay.
 walls.rect(8.3,2,14.7,9.8);walls.cut('x',2,9.65,1.74);
 walls.line('z',11.55,4.8,9.8);walls.cut('z',11.55,6.22,1.57);
 walls.line('x',4.8,11.55,14.7);
 gf.buildFloor(g,zone.walkables,11.5,0,5.9,6.4,7.8,gf.materials.floorTile);
 gf.buildCeiling(g,11.5,3.2,5.9,6.4,7.8);
 gf.buildCeilingLight(g,9.92,3.15,4,.57,6);
 gf.buildCeilingLight(g,13,3.15,7.5,.42,4);
 const lintel=addModel(g,'4b-lintel',s=>s.box(0,0,0,1.76,.73,.22,green));
 lintel.position.set(9.65,2.835,2);
 sign(g,'四樓病房・留件處','← 家屬留言與剪報　↑ 封存貨梯',1.67,9.65,2.69,1.86,Math.PI);
 const frame=addModel(g,'4b-dispensary-lintel',s=>s.box(0,0,0,.22,.93,1.59,green));
 frame.position.set(11.55,2.735,6.22);
 sign(g,'配藥室','退藥盤・停電處理單',1.12,11.416,2.62,6.22,-Math.PI/2);
 sign(g,'← 四樓病房留件處','選查　剪報・配藥室・封存貨梯',1.48,7.02,2.18,1.86,Math.PI);
 sign(g,'四樓病房留件處 →','選查　剪報・配藥室・封存貨梯',1.56,4.91,2.13,.142);
 const root=new Group();root.name='OldWard4B';g.add(root);
 for(const [id,build,x,z,yaw,w,d,h,sub] of [
   ['news',phone,13.04,4.36,Math.PI,1.42,.66,2.24,'撤稿剪報　／　2018.10.14'],
   ['lift',elevator,9.91,9.55,Math.PI,2.84,.48,2.47,'B2    /    02 : 15'],
   ['cooler',fridge,14.13,7.33,-Math.PI/2,1.21,1,2.28,'四樓病房　／　02 : 30']
 ]){
   const prop=addModel(root,'old4b-'+id,build);
   prop.position.set(x,0,z);prop.rotation.y=yaw;
   prop.name='Ward4B_'+id;
   evidenceArt(prop,id);
   prop.userData={type:'ward4b_file',interactable:true,id:'4b:'+id,label:'查閱　'+files[id][0]};
   zone.interactables.push(prop);
   CollisionFactory.addBox(zone.colliders,x,1,z,id==='cooler'?d:w,2,id==='cooler'?w:d);
   if(id!=='lift'){
     const post=addModel(prop,'4b-sign-post-'+id,s=>{
       for(const side of [-1,1])s.box(.466*side,h-.185,0,.031,.38,.03,brass);
       s.box(0,h,0,1.34,.34,.04,ink);
     });
     post.position.z=id==='news'?-.25:0;
   }
   sign(prop,files[id][0],sub,id==='lift'?1.21:1.32,0,h,id==='lift'?.141:id==='news'?-.226:.025);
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
 shelf.position.set(13.13,0,9.33);shelf.rotation.y=Math.PI;
 CollisionFactory.addBox(zone.colliders,13.13,.48,9.33,2.44,.96,.66);
 g.updateMatrixWorld(true);
}
