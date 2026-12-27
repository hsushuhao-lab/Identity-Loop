// EmergencyHall.js - the second floor round the chairs where one waits: who is seen first, the way to the X-ray, the way to the
// consulting rooms. The rooms themselves are in WingRooms.js, ClinicRooms.js and EmergencyRooms.js.
import * as K from './WingKit.js';
import {stand,hang,framed} from './CorridorKit.js';
import {addModel} from './NightFurnishings.js';
import {FLOOR_CORNERS,SKELETON} from '../world/shared/FloorSkeleton.js';
import {door} from './ClinicKit.js';

const H=Math.PI/2,P=Math.PI,[ox,oz]=FLOOR_CORNERS.first_campus_2f,NORTH=oz-16+.125,WEST=ox-8+.125,STONE=oz+SKELETON.box[1]-.125;
const triage=()=>K.words(560,720,c=>{
  c.fillStyle='#355342';c.fillRect(0,0,560,92);c.fillStyle='#f0ead6';c.font='bold 44px sans-serif';c.fillText('急診檢傷分類',36,62);
  [['一級','立即處理','#9e3022'],['二級','十分鐘內','#c07a2c'],['三級','三十分鐘內','#b59a3a'],['四級','依序等候','#5d7d5a']].forEach(([n,t,tone],i)=>{
    const y=124+i*112;c.fillStyle=tone;c.fillRect(36,y,120,92);c.fillStyle='#f6efda';c.font='bold 40px sans-serif';c.fillText(n,54,y+60);c.fillStyle='#ece5cf';c.fillRect(164,y,360,92);c.fillStyle='#38423a';c.font='34px sans-serif';c.fillText(t,190,y+58);});
  c.fillStyle='#5d5846';c.font='26px sans-serif';c.fillText('問不出姓名的，先給號碼。',36,622);c.fillStyle='#8d3b30';c.font='26px serif';c.fillText('號碼不是名字。',36,668);
});
const plate=text=>K.words(300,130,c=>{c.fillStyle='#5b2f2a';c.fillRect(0,0,300,130);c.fillStyle='#ede4c6';c.font='bold 62px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,150,68);});
export function emergencyHall(zone){
  // By the X-ray department: who is seen first, and a row of chairs for those who can sit.
  hang(zone,triage(),.92,1.18,-4.6,1.66,NORTH+.008,0,{name:'Emergency_Triage'});stand(zone,'row-xray',s=>K.seatRow(s,4,0x4d6a70),-11.6,-14.05,0);
  framed(zone,'patrol-ridge',{x:-11.6,z:NORTH,w:1.7,h:.85,name:'Emergency_Ridge'});
  // Behind the stone wall of the waiting room: wheelchairs, ready to be taken.
  stand(zone,'wheelchairs',s=>K.wheelchairBay(s,1,3),-9.9,STONE-.42,P);framed(zone,'heritage-portraits',{x:-5.2,z:STONE,yaw:P,w:.80,h:.80,cell:[5,2,9],name:'Emergency_Nurse'});
  // Between the two: chairs back to back for the X-ray, and stretchers on their marks for whoever cannot sit.
  for(const [z,yaw] of [[-10.62,0],[-11.22,P]])stand(zone,'row-xray',s=>K.seatRow(s,4,0x4d6a70),-12.1,z,yaw);
  const marks=addModel(zone.zoneGroup,'hall-stretcher-marks',s=>{s.of('plain');for(const x of [-.72,.72,2.16]){s.box(x,.005,0,.05,.006,2.5,0xb0913c);}for(const x of [0,1.44])for(const z of [-1.22,1.22])s.box(x,.005,z,1.39,.006,.05,0xb0913c);s.of();});
  marks.name='Emergency_StretcherMarks_floor';marks.castShadow=false;marks.raycast=()=>{};marks.position.set(-4.75,0,-10.9);
  stand(zone,'cot',s=>K.cot(s),-4.75,-10.9,.04);stand(zone,'cot',s=>K.cot(s),-3.31,-10.85,-.05);
  // Where the hall of the lifts goes over into the waiting room: chairs back to back on both sides of the way in, a plant at
  // the end of the one, the bins (LandingServices.js) at the end of the other.
  for(const x of [-12.55,-3.75])for(const [z,yaw] of [[3.02,P],[3.62,0]])stand(zone,'row-entry',s=>K.seatRow(s,4,0x3f625b),x,z,yaw);
  stand(zone,'plant-er',K.plantTall('money',1),-11.0,3.32);
  // Before the consulting rooms.
  for(const z of [-1.08,-5.6,-10.08])stand(zone,'row-clinic',s=>K.seatRow(s,3,0x3f625b),WEST+.38,z,H);
  framed(zone,'reservoir-dusk',{x:WEST,y:1.72,z:-1.08,yaw:H,w:1.32,h:.44,name:'Emergency_Dusk'});framed(zone,'night-prints',{x:WEST,y:1.74,z:-10.08,yaw:H,w:.80,h:.80,cell:[2,2,1],name:'Emergency_Pine'});
  // Past the last of them a door that is not for patients.
  stand(zone,'door-blood',door(0x6b5a50),-14.55,NORTH+.05,0,{name:'Emergency_BloodDoor'});hang(zone,plate('血庫'),.40,.17,-14.55,2.40,NORTH+.10,0,{name:'Emergency_BloodPlate'});
}
