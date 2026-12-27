// SecondRooms.js - ground floor of the second campus: what stands in the entrance hall round the guard's desk. The hall itself
// is in world/zones/SecondCampus1F.js, the rooms round it in WingRooms.js, ActivityRooms.js and Salon.js.
import * as THREE from 'three';
import * as K from './WingKit.js';
import {sofa} from './FinishPieces.js';
import {addModel} from './NightFurnishings.js';
import {trough} from './Greenery.js';
import {pillar,planted} from './LiftHalls.js';
import {stand,hang} from './CorridorKit.js';
import {board} from './UpperParts.js';

const H=Math.PI/2,P=Math.PI;
/** The hall, wall face to wall face on its east, north and south side; out: middle of the door to the landing. */
export const HALL=Object.freeze({x2:88.29,z1:-7.8,z2:1.8,out:83.3});
export const PARCEL_WALL=Object.freeze([85.3,1.58,P]);

/** Last bus of the night, for those who sit before it. */
const shuttleBoard=()=>K.words(900,420,c=>{
  c.fillStyle='#17332f';c.fillRect(0,0,900,420);c.fillStyle='#e0cb92';c.font='bold 50px sans-serif';c.fillText('跨院接駁　今晚',34,72);c.fillStyle='#e0cb9255';c.fillRect(34,98,832,3);
  c.font='46px sans-serif';[['末班　094','已到院'],['下一班','停駛']].forEach(([a,b],i)=>{c.fillStyle=i?'#c9c6a8':'#f0b765';c.fillText(a,50,178+i*78);c.fillText(b,600,178+i*78);});
  c.fillStyle='#efe6cb';c.font='bold 46px sans-serif';c.fillText('←　候車室',50,366);
});
export function entranceHall(zone){
  const {z1,z2}=HALL;
  for(const [x,z,color,power] of [[82.8,-2.6,0xf1ddb4,16],[69.6,-3.4,0xd3e0da,9]]){const lamp=new THREE.PointLight(color,power,10,2);lamp.position.set(x,2.7,z);lamp.name='HallLamp';zone.zoneGroup.add(lamp);}
  // Between the lifts and the shuttle room: green, with a seat on both sides.
  const green=stand(zone,'planted',s=>planted(s,{pillar:0x7d5a4d}),68.9,-.75,0,{name:'Hall_PlantedSeat'});addModel(green,'hall-greens-second',s=>trough(s,2.3,.36,.672,4,[.46,.46,1.24,1.24])).name='Garden_Foliage';
  for(const z of [-5.35,-.55])stand(zone,'pillar',s=>pillar(s,{pillar:0x7d5a4d,seam:0x644539}),78,z,0,{name:'Hall_Pillar'});
  // Waiting: two rows look at the board with the last bus.
  for(const z of [-1.75,-.35])stand(zone,'row-hall',s=>K.seatRow(s,4,0x6a4148),80.5,z,P);
  hang(zone,shuttleBoard(),1.75,.82,80.2,1.95,z1+.03,0,{glow:true,name:'Hall_ShuttleBoard'});stand(zone,'board-frame',s=>{s.of('metal');for(const e of [-1,1]){s.box(0,e*.435,0,1.83,.05,.05,0x4a5550);s.box(e*.90,0,0,.05,.87,.05,0x4a5550);}s.of();},80.2,z1+.025,0,{y:1.95,solid:false,name:'Hall_BoardFrame'});
  stand(zone,'planter-24',s=>K.planterBox(s,2.4),80.2,z1+.24);
  // The second counter: what visitors leave for the wards, and what nobody has fetched.
  stand(zone,'parcel-counter',s=>K.parcelCounter(s),85.3,-.10,P,{name:'Hall_ParcelCounter'});stand(zone,'parcel-wall',K.parcelWall,...PARCEL_WALL,{name:'Hall_ParcelWall'});
  hang(zone,board('代領物品','請登記全名。沒有寫名字的，\n先放格子裡。'),.84,.40,85.3,2.45,z2-.012,P,{name:'Hall_ParcelNotice'});
  stand(zone,'stool',K.stool,84.2,.72,0,{solid:false});
  // The corner by the laundry, for those who wait for their things.
  stand(zone,'sofa-hall',s=>sofa(s,2,0x6b4536),87.2,z1+.50);stand(zone,'plant-hall-a',K.plantTall('money',4),87.9,-5.3,-H);stand(zone,'plant-hall-b',K.plantTall('dracaena',6),87.85,1.35,P);
  hang(zone,board('運動場','借球請簽全名。\n九點熄燈，球自己放回車上。','#2f4a3c'),.80,.38,70.3,1.72,z1+.012,0,{name:'Hall_CourtNotice'});
}
