// AdminHall.js - the third floor before and beside its classroom: the wall of the chief residents along the passage to
// the library, the way to 316. The rooms themselves are in WingRooms.js, ActivityRooms.js and TeachingRooms.js.
import * as K from './WingKit.js';
import {stand,hang,framed} from './CorridorKit.js';
import {FLOOR_CORNERS,SKELETON} from '../world/shared/FloorSkeleton.js';
import {foyerPieces} from './FoyerPieces.js';

const H=Math.PI/2,P=Math.PI,[ox,oz]=FLOOR_CORNERS.first_campus_3f,EAST=ox+7-.125,STONE=ox+SKELETON.box[2]+.125,NORTH=oz-16+.125;
const bench=s=>{s.of('wood');s.rounded(0,.42,0,1.6,.09,.46,.02,0x76543b);for(const x of [-.65,.65])s.box(x,.18,0,.08,.36,.4,0x2c3532);s.of();};
const caption=(title,line)=>K.words(300,92,c=>{c.fillStyle='#3a3a30';c.font='bold 30px serif';c.fillText(title,18,40,264);c.font='22px serif';c.fillStyle='#5d5846';c.fillText(line,18,74,264);},'#d9d2ba');

export function adminHall(zone){
  // East side: one chief resident a year. This year's frame hangs there already, and nobody is in it.
  for(const [z,cell,year] of [[-4.5,2,'民國八十四年'],[-5.85,1,'民國八十五年'],[-7.2,4,'民國八十六年']]){
    framed(zone,'heritage-portraits',{x:EAST,z,yaw:-H,w:.72,h:.72,cell:[5,2,cell],name:'Admin_Chief'});hang(zone,caption('總醫師',year),.30,.092,EAST-.008,1.18,z,-H);
  }
  framed(zone,'heritage-portraits',{x:EAST,z:-8.55,yaw:-H,w:.72,h:.72,cell:[5,2,0],name:'Admin_ChiefEmpty'});
  hang(zone,K.words(128,128,c=>{c.fillStyle='#cfc6a8';c.fillRect(8,8,112,112);c.strokeStyle='#a99f80';c.strokeRect(20,20,88,88);}),.71,.71,EAST-.02,1.68,-8.55,-H,{name:'Admin_NoPortrait'});
  hang(zone,caption('總醫師','民國八十七年　照片未送'),.30,.092,EAST-.008,1.18,-8.55,-H);
  // Outside of the blackboard's wall, where the corridor to 316 meets this one.
  stand(zone,'seat-n',bench,STONE+.27,-.35,H);
  hang(zone,K.words(640,430,c=>{
    c.fillStyle='#355342';c.fillRect(0,0,640,66);c.fillStyle='#f0ead6';c.font='bold 34px sans-serif';c.fillText('晨會輪值　十月',26,45);
    c.font='26px sans-serif';[['十日','病例報告'],['十一日','文獻選讀'],['十二日','值班報告'],['十三日','']].forEach(([day,what],i)=>{const y=122+i*76;c.fillStyle=i%2?'#ded6bd':'#ece5cf';c.fillRect(24,y-44,592,66);c.fillStyle='#38423a';c.fillText(day,48,y);c.fillText(what,210,y);});
    c.fillStyle='#8d3b30';c.font='24px serif';c.fillText('報告人：未到',416,274);
  }),1.05,.70,STONE+.008,1.72,-.35,H,{name:'Admin_Rota'});
  framed(zone,'night-prints',{x:STONE,z:-3.7,yaw:H,w:.80,h:.80,cell:[2,2,1],name:'Admin_Pine'});
  // Before the classroom, what is taught with in it.
  foyerPieces(zone,'first_campus_3f');
  // At the back of the classroom, left of 302; and the west wall of the foyer.
  framed(zone,'patrol-ridge',{x:-13.55,z:NORTH,w:1.7,h:.85,name:'Admin_Ridge'});
  framed(zone,'reservoir-dusk',{x:ox-8+.125,y:1.66,z:oz+1.72,yaw:H,w:1.32,h:.44,name:'Admin_Dusk'});
}
