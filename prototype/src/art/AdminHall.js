// AdminHall.js - the foyer of the third floor, between the lifts, the classroom and the library: the chief residents,
// one a year, on the wall of the classroom, and a tree with a bench round it. The rooms themselves are in WingRooms.js and
// TeachingRooms.js, those south of the corridor in SouthRooms.js.
import * as K from './WingKit.js';
import {stand,hang,framed} from './CorridorKit.js';
import {foyerPieces} from './FoyerPieces.js';

const H=Math.PI/2,P=Math.PI,{sin,cos}=Math,{oak,walnut,brass,iron}=K.C;
/** The walls of the foyer, face to face; the middle of the tree. */
const WEST=-10.485,NORTH=-8.985,EAST=-1.115,TREE=Object.freeze([-4.35,-4.9]);
/** Eight slats of oak round a tub of terrazzo; one leaves enough room to walk round it on every side. */
const ringBench=s=>{
  s.of('plain');s.lathe(0,0,0,[[.50,0],[.56,.03],[.56,.50],[.60,.56],[.60,.62],[.52,.62],[.50,.55],[0,.55]],0x8b8f84,undefined,28);s.of('metal');s.ring(0,.36,0,.565,.012,brass,H);
  s.of('leaf');s.cylinder(0,.553,0,.49,.49,.02,0x2f2a1f,0,0,24);
  s.of('metal');for(let i=0;i<8;i++){const a=i*P/4+P/8;s.box(.98*sin(a),.20,.98*cos(a),.05,.40,.05,iron,0,a);s.box(.80*sin(a),.39,.80*cos(a),.05,.035,.50,iron,0,a);}
  s.of('wood');for(let i=0;i<8;i++){const a=i*P/4;for(let k=0;k<4;k++){const r=.70+k*.115;s.box(r*sin(a),.425,r*cos(a),2*r*Math.tan(P/8)-.022,.035,.095,(i+k)%3?oak:walnut,0,a);}}
  s.of();
};
const caption=(title,line)=>K.words(300,92,c=>{c.fillStyle='#3a3a30';c.font='bold 30px serif';c.fillText(title,18,40,264);c.font='22px serif';c.fillStyle='#5d5846';c.fillText(line,18,74,264);},'#d9d2ba');

export function adminHall(zone){
  // This year's frame hangs there already, and nobody is in it.
  for(const [z,cell,year] of [[-8.35,2,'民國八十四年'],[-7.25,1,'民國八十五年'],[-6.15,4,'民國八十六年']]){
    framed(zone,'heritage-portraits',{x:WEST,z,yaw:H,w:.72,h:.72,cell:[5,2,cell],name:'Admin_Chief'});hang(zone,caption('總醫師',year),.30,.092,WEST+.008,1.18,z,H);
  }
  framed(zone,'heritage-portraits',{x:WEST,z:-5.05,yaw:H,w:.72,h:.72,cell:[5,2,0],name:'Admin_ChiefEmpty'});
  hang(zone,K.words(128,128,c=>{c.fillStyle='#cfc6a8';c.fillRect(8,8,112,112);c.strokeStyle='#a99f80';c.strokeRect(20,20,88,88);}),.71,.71,WEST+.02,1.68,-5.05,H,{name:'Admin_NoPortrait'});
  hang(zone,caption('總醫師','民國八十七年　照片未送'),.30,.092,WEST+.008,1.18,-5.05,H);
  // Beside the door of the classroom: who reports in the morning.
  hang(zone,K.words(640,430,c=>{
    c.fillStyle='#355342';c.fillRect(0,0,640,66);c.fillStyle='#f0ead6';c.font='bold 34px sans-serif';c.fillText('晨會輪值　十月',26,45);
    c.font='26px sans-serif';[['十日','病例報告'],['十一日','文獻選讀'],['十二日','值班報告'],['十三日','']].forEach(([day,what],i)=>{const y=122+i*76;c.fillStyle=i%2?'#ded6bd':'#ece5cf';c.fillRect(24,y-44,592,66);c.fillStyle='#38423a';c.fillText(day,48,y);c.fillText(what,210,y);});
    c.fillStyle='#8d3b30';c.font='24px serif';c.fillText('報告人：未到',416,274);
  }),1.0,.67,WEST+.008,1.70,-3.93,H,{name:'Admin_Rota'});
  framed(zone,'patrol-ridge',{x:-3.1,z:NORTH,w:1.7,h:.85,name:'Admin_Ridge'});
  framed(zone,'night-prints',{x:EAST,z:-7.95,y:2.12,yaw:-H,w:.62,h:.62,cell:[2,2,1],name:'Admin_Pine'});
  const [x,z]=TREE;stand(zone,'ring-bench',ringBench,x,z,P/8,{name:'Foyer_RingBench'});
  stand(zone,'foyer-tree',K.plantTall('money',3),x,z,.6,{y:.45,solid:false,name:'Foyer_Tree'}).scale.setScalar(1.28);
  // What is taught with stands in the lift hall, before the glass of the classroom.
  foyerPieces(zone,'first_campus_3f');
  framed(zone,'reservoir-dusk',{x:-15.875,y:1.66,z:4.15,yaw:H,w:.96,h:.32,name:'Admin_Dusk'});
}
