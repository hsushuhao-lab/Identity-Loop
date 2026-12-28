// AdminHall.js - the passage of the third floor from the lifts to the library: the chief residents, one a year, on the
// wall of the meeting rooms, between their doors. The rooms themselves are in WingRooms.js, MeetingRooms.js and
// TeachingRooms.js, those south of the corridor in SouthRooms.js.
import * as THREE from 'three';
import * as K from './WingKit.js';
import {stand,hang,framed} from './CorridorKit.js';
import {foyerPieces} from './FoyerPieces.js';

const H=Math.PI/2;
/** The walls of the passage to the library, face to face. */
const WEST=-5.185,NORTH=-8.985,EAST=-1.115;
const caption=(title,line)=>K.words(300,92,c=>{c.fillStyle='#3a3a30';c.font='bold 30px serif';c.fillText(title,18,40,264);c.font='22px serif';c.fillStyle='#5d5846';c.fillText(line,18,74,264);},'#d9d2ba');

export function adminHall(zone){
  // Whoever is in the passage is in none of the rooms: a lamp of the stacks comes over.
  (zone.loans??=[]).push({rect:[-5.2,-9,-1,3.4],bias:2,borrowed:[{from:'3f_reading',nth:0,home:null,here:{position:new THREE.Vector3(-3.15,2.75,-3.9),color:new THREE.Color(0xe2e6d2),power:17,reach:10.5}}]});
  // This year's frame hangs there already, and nobody is in it.
  for(const [z,cell,year] of [[-8.02,2,'民國八十四年'],[-7.20,1,'民國八十五年'],[-4.70,4,'民國八十六年']]){
    framed(zone,'heritage-portraits',{x:WEST,z,yaw:H,w:.72,h:.72,cell:[5,2,cell],name:'Admin_Chief'});hang(zone,caption('總醫師',year),.30,.092,WEST+.008,1.18,z,H);
  }
  framed(zone,'heritage-portraits',{x:WEST,z:-3.88,yaw:H,w:.72,h:.72,cell:[5,2,0],name:'Admin_ChiefEmpty'});
  hang(zone,K.words(128,128,c=>{c.fillStyle='#cfc6a8';c.fillRect(8,8,112,112);c.strokeStyle='#a99f80';c.strokeRect(20,20,88,88);}),.71,.71,WEST+.02,1.68,-3.88,H,{name:'Admin_NoPortrait'});
  hang(zone,caption('總醫師','民國八十七年　照片未送'),.30,.092,WEST+.008,1.18,-3.88,H);
  // Between the doors of the meeting rooms: who reports in the morning.
  hang(zone,K.words(640,430,c=>{
    c.fillStyle='#355342';c.fillRect(0,0,640,66);c.fillStyle='#f0ead6';c.font='bold 34px sans-serif';c.fillText('晨會輪值　十月',26,45);
    c.font='26px sans-serif';[['十日','病例報告'],['十一日','文獻選讀'],['十二日','值班報告'],['十三日','']].forEach(([day,what],i)=>{const y=122+i*76;c.fillStyle=i%2?'#ded6bd':'#ece5cf';c.fillRect(24,y-44,592,66);c.fillStyle='#38423a';c.fillText(day,48,y);c.fillText(what,210,y);});
    c.fillStyle='#8d3b30';c.font='24px serif';c.fillText('報告人：未到',416,274);
  }),1.0,.67,WEST+.008,1.70,-2.85,H,{name:'Admin_Rota'});
  framed(zone,'patrol-ridge',{x:-9.9,z:3.625,w:1.7,h:.85,name:'Admin_Ridge'});
  framed(zone,'night-prints',{x:EAST,z:-7.95,y:2.12,yaw:-H,w:.62,h:.62,cell:[2,2,1],name:'Admin_Pine'});
  // What is taught with stands in the lift hall, before the wall of the second meeting room.
  foyerPieces(zone,'first_campus_3f');
  framed(zone,'reservoir-dusk',{x:-15.875,y:1.66,z:4.15,yaw:H,w:.96,h:.32,name:'Admin_Dusk'});
}
