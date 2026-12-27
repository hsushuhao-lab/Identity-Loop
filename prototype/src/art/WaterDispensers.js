// 飲水機: a steel cabinet with a hot and a cold tap, a grid that never dries, paper cones in
// a tube, and a spout for people who drink standing. Every floor has one near the lifts.
import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {T,rnd} from './FinishPieces.js';
import {printed} from './LiftLanding.js';

const {steel,chrome,iron,black,bone,white}=T,Q=Math.PI/2;
/** Back to the wall at the origin, front towards +Z; 52 cm wide. */
export function dispenser(s){
  s.of('metal');s.rounded(0,.505,.21,.52,.87,.40,.018,steel);s.rounded(0,1.29,.17,.52,.34,.32,.018,steel);s.box(0,1.475,.17,.53,.025,.33,chrome);
  s.of('rubber');s.box(0,.035,.21,.48,.07,.36,black);for(const x of [-.2,.2])s.cylinder(x,.012,.36,.022,.024,.024,black);
  // Doors below, vents, a padlock of wire where the lock broke.
  s.of('metal');for(const x of [-.128,.128]){s.rounded(x,.46,.413,.245,.72,.010,.005,0x8d9791);s.box(x*.16,.52,.424,.012,.09,.012,chrome);}s.tube([[-.02,.50,.43],[0,.47,.445],[.02,.50,.43],[0,.525,.437],[-.02,.50,.43]],.0022,iron,8);
  for(let r=0;r<2;r++)for(let i=0;i<6;i++)s.box(-.215+i*.017+(r?.265:0),.17,.4195,.007,.085,.002,iron);
  // The bay: splash plate, sunk basin with its grid, drain, scale round it.
  s.box(0,1.125,.045,.46,.03,.05,chrome);s.of('metal');s.box(0,.945,.215,.47,.012,.35,chrome);for(let i=0;i<14;i++)s.box(-.195+i*.03,.956,.225,.008,.007,.29,steel);for(const z of [.085,.365])s.box(0,.956,z,.42,.007,.010,steel);s.of('rubber');s.box(0,.951,.225,.41,.004,.28,0x232b29);
  s.of('plain');for(let i=0;i<7;i++)s.oval(-.17+.34*rnd(i),.9525,.12+.22*rnd(i+5),.018+.012*rnd(i+2),.0012,.012,0xa9a892);
  s.of('metal');for(const x of [-.245,.245])s.shell(x,0,0,[[.012,.93],[.40,.93],[.33,1.13],[.012,1.13]],.022,steel);s.box(0,1.04,.028,.48,.20,.012,0xaab2ac);
  // Taps with paddles: red for hot, blue for cold; a bubbler at the side.
  [[-.115,0x8a3a2c],[.075,0x35596b]].forEach(([x,c])=>{s.of('metal');s.cylinder(x,1.135,.30,.020,.020,.055,chrome,Q);s.tube([[x,1.135,.33],[x,1.135,.365],[x,1.10,.378],[x,1.065,.378]],.0125,chrome,9);s.box(x,1.158,.345,.026,.012,.05,chrome,0,0,-.2);s.of('rubber');s.rounded(x,1.172,.375,.036,.014,.045,.006,c,-.2);});
  s.of('metal');s.lathe(.205,.95,.33,[[.045,0],[.048,.010],[.018,.018],[.015,.055]],chrome,undefined,14);s.tube([[.205,1.0,.33],[.205,1.03,.33],[.198,1.045,.315],[.185,1.045,.30]],.010,chrome,7);
  // Panel: thermometer window, three little lamps, a switch taped over.
  s.of('rubber');s.rounded(-.10,1.345,.333,.24,.11,.010,.004,0x141a18);s.of('lamp');s.box(-.155,1.345,.3395,.085,.055,.002,0x5a2418);s.box(-.045,1.345,.3395,.085,.055,.002,0x1d3640);
  s.of('lamp');[0x9a4a34,0xa58b47,0x6f9a66].forEach((c,i)=>s.cylinder(.06+i*.035,1.375,.334,.006,.006,.006,c,Q));s.of('rubber');s.box(.095,1.325,.336,.05,.028,.012,black);s.of('plain');s.box(.10,1.322,.3435,.075,.040,.001,0xb5ab88,.12);
  // Cone cups in a tube on the side, the last few crooked; a tray for the used ones.
  s.of('metal');s.box(-.275,1.22,.20,.012,.30,.05,chrome);s.of('plain');for(let i=0;i<5;i++)s.cylinder(-.325,1.03+i*.012,.20,.037,.004,.082,white,0,i===0?.10:0,14);s.of('paint');s.cylinder(-.325,1.23,.20,.043,.043,.30,0x8fa39b,0,0,18);s.of('metal');s.cylinder(-.325,1.385,.20,.045,.045,.014,steel,0,0,18);
  s.of('metal');s.tube([[.12,.62,.0],[.12,.62,-.012],[.34,.62,-.012],[.34,.18,-.012]],.011,chrome,10);s.of();
}
let label;
const plate=()=>{
  if(label)return label;
  label=printed(256,96,c=>{c.fillStyle='#1d4a44';c.fillRect(0,0,256,96);c.strokeStyle='#cbb98a';c.lineWidth=3;c.strokeRect(6,6,244,84);c.fillStyle='#efe6c8';c.textAlign='center';c.textBaseline='middle';c.font='bold 54px sans-serif';c.fillText('飲水機',128,51);});
  label.userData.sharedAsset=true;return label;
};
let paper;
/** Stands one with its back at x,z facing yaw. zone.dispensers knows them all. */
export function addDispenser(root,zone,x,z,yaw,{id}){
  const body=addModel(root,'water-dispenser',dispenser);body.name='WaterDispenser';body.position.set(x,0,z);body.rotation.y=yaw;
  paper??=Object.assign(new THREE.MeshStandardMaterial({map:plate(),roughness:.8}),{name:'DispenserPlate'});paper.userData.sharedAsset=true;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(.36,.135),paper);sign.position.set(0,1.66,.012);sign.name='DispenserPlate';body.add(sign);
  body.updateWorldMatrix(true,true);
  const at=(u,v)=>body.localToWorld(new THREE.Vector3(u,0,v)),a=at(-.30,-.01),b=at(.28,.42);
  const box=new THREE.Box3(new THREE.Vector3(Math.min(a.x,b.x),0,Math.min(a.z,b.z)),new THREE.Vector3(Math.max(a.x,b.x),1.48,Math.max(a.z,b.z)));zone.colliders.push(box);
  body.userData={interactable:true,id:'WATER_'+id,type:'room_fixture',act:'water',label:'倒一杯水',footprint:box};zone.interactables.push(body);
  (zone.dispensers??=[]).push(body);return body;
}
let jet,glow,cone,water,lit;
/** The cold tap runs for a moment: a thread of water, a paper cone under it if someone holds one, the heater lamp. */
export function runWater(body,ms=1500,cup=true){
  if(!body.userData.flow){
    jet??=new THREE.CylinderGeometry(.0034,.0024,.108,7).translate(0,1.011,0);cone??=new THREE.ConeGeometry(.036,.080,14,1,true).rotateX(Math.PI).translate(0,.998,0);glow??=new THREE.CircleGeometry(.0075,10);
    water??=new THREE.MeshStandardMaterial({color:0xb9cfcb,roughness:.12,transparent:true,opacity:.62});lit??=new THREE.MeshBasicMaterial({color:0xe0603a});
    for(const shared of [jet,cone,glow,water,lit])shared.userData.sharedAsset=true;
    const flow=body.userData.flow=new THREE.Group();flow.name='DispenserFlow';
    const cup=new THREE.Mesh(cone,cupPaper());cup.name='DispenserCup';
    const lamp=new THREE.Mesh(glow,lit);lamp.position.set(.06,1.375,.3385);const stream=new THREE.Mesh(jet,water);
    for(const part of [cup,stream])part.position.set(.075,0,.378);flow.add(stream,cup,lamp);for(const part of flow.children)part.raycast=()=>{};body.add(flow);
  }
  const flow=body.userData.flow;flow.visible=true;flow.children[1].visible=cup;
  clearTimeout(flow.userData.stop);flow.userData.stop=setTimeout(()=>{flow.visible=false;},ms);flow.userData.stop.unref?.();return flow;
}
let card;const cupPaper=()=>{card??=new THREE.MeshStandardMaterial({color:0xc9c6b8,roughness:.9,side:THREE.DoubleSide});card.userData.sharedAsset=true;return card;};
/** Where they stand on the older floors: [x,z,quarter turns,id]. */
export const DISPENSERS=Object.freeze({
  first_campus_1f:[[-15.8,6.75,1,'1F_LOBBY']],first_campus_2f:[[-0.2,6.75,3,'2F_LIFT']],first_campus_3f:[[-10.08,11.39,2,'3F_LIFT']],first_campus_4f:[[-2.08,9.89,2,'4F_LIFT'],[5.13,1.89,2,'4F_WARD'],[11.43,4.83,3,'4F_FAMILY']],
  first_campus_5f:[[-2.08,9.89,2,'5F_LIFT']],first_campus_7f:[[-2.08,9.89,2,'7F_LIFT']],
  first_campus_8f:[[-13.08,13.39,2,'8F_LIFT']],second_campus_1f:[[69.9,9.89,2,'S1_LIFT']],second_campus_2f:[[69.9,12.39,2,'S2_LIFT']],
  second_campus_5f:[[69.9,9.89,2,'S5_LIFT'],[77.13,1.89,2,'S5_WARD']],second_campus_std:[[69.9,9.89,2,'SS_LIFT'],[77.13,1.89,2,'SS_WARD']],second_campus_4f_story:[[69.9,9.89,2,'S4_LIFT'],[77.13,1.89,2,'S4_WARD']],
  b1_dispatch_hub:[[-7.0,2.85,2,'B1']]
});
export function installDispensers(zone,zoneId){for(const [x,z,turns,id] of DISPENSERS[zoneId]||[])addDispenser(zone.zoneGroup,zone,x,z,turns*Math.PI/2,{id});}
