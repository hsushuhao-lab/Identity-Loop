// EmergencyHall.js - the second floor round its waiting room: who is seen first, the way to the X-ray, the way to the
// consulting rooms. The rooms themselves are in WingRooms.js, ClinicWing.js and ClinicRooms.js.
import * as K from './WingKit.js';
import {stand,hang,framed} from './CorridorKit.js';
import {FLOOR_CORNERS,SKELETON} from '../world/shared/FloorSkeleton.js';

const H=Math.PI/2,P=Math.PI,[ox,oz]=FLOOR_CORNERS.first_campus_2f,NORTH=oz-16+.125,WEST=ox-8+.125,STONE=oz+SKELETON.box[1]-.125;
const triage=()=>K.words(560,720,c=>{
  c.fillStyle='#355342';c.fillRect(0,0,560,92);c.fillStyle='#f0ead6';c.font='bold 44px sans-serif';c.fillText('急診檢傷分類',36,62);
  [['一級','立即處理','#9e3022'],['二級','十分鐘內','#c07a2c'],['三級','三十分鐘內','#b59a3a'],['四級','依序等候','#5d7d5a']].forEach(([n,t,tone],i)=>{
    const y=124+i*112;c.fillStyle=tone;c.fillRect(36,y,120,92);c.fillStyle='#f6efda';c.font='bold 40px sans-serif';c.fillText(n,54,y+60);c.fillStyle='#ece5cf';c.fillRect(164,y,360,92);c.fillStyle='#38423a';c.font='34px sans-serif';c.fillText(t,190,y+58);});
  c.fillStyle='#5d5846';c.font='26px sans-serif';c.fillText('問不出姓名的，先給號碼。',36,622);c.fillStyle='#8d3b30';c.font='26px serif';c.fillText('號碼不是名字。',36,668);
});
export function emergencyHall(zone){
  // By the X-ray department: who is seen first, and a row of chairs for those who can sit.
  hang(zone,triage(),.92,1.18,-4.6,1.66,NORTH+.008,0,{name:'Emergency_Triage'});stand(zone,'row-xray',s=>K.seatRow(s,4,0x4d6a70),-11.6,-14.05,0);
  framed(zone,'patrol-ridge',{x:-11.6,z:NORTH,w:1.7,h:.85,name:'Emergency_Ridge'});
  // Behind the stone wall of the waiting room: wheelchairs, ready to be taken.
  stand(zone,'wheelchairs',s=>K.wheelchairBay(s,1,3),-9.9,STONE-.42,P);framed(zone,'heritage-portraits',{x:-5.2,z:STONE,yaw:P,w:.80,h:.80,cell:[5,2,9],name:'Emergency_Nurse'});
  // Before the consulting rooms, and the end of the cross corridor.
  framed(zone,'night-prints',{x:WEST,z:-8.0,yaw:H,w:.80,h:.80,cell:[2,2,1],name:'Emergency_Pine'});stand(zone,'row-clinic',s=>K.seatRow(s,3,0x3f625b),WEST+.38,-10.3,H);
  framed(zone,'reservoir-dusk',{x:ox-7+.125,y:1.66,z:oz+1,yaw:H,w:1.32,h:.44,name:'Emergency_Dusk'});
}
