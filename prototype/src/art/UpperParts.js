// UpperParts.js - what the fifth and the seventh floor of the first campus share: how a sheet is written, how
// a thing is stood in a corridor that is no room, and which walls a room finds standing already.
import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {written,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import {FIND_BY_ID} from '../story/UpperFloors.js';

const {words}=K;
export const loose={solid:false};
/** Both floors have all their walls before the first room is furnished (world/zones/FirstCampusUpper.js). */
export const ALL=['north','south','east','west'];
export const read=id=>({id:'UPPER_'+id.toUpperCase(),type:'upper_find',find:id,label:FIND_BY_ID[id].label});
export const seat=(n,tone)=>s=>K.seatRow(s,n,tone);
export const board=(title,sub,ink='#284640')=>words(420,200,c=>{
  c.fillStyle=ink;c.fillRect(0,0,420,74);c.fillStyle='#efe6cb';c.font='bold 36px sans-serif';c.fillText(title,22,51,380);
  c.fillStyle='#3a3a30';c.font='27px sans-serif';sub.split('\n').forEach((line,i)=>c.fillText(line,22,118+i*42,380));
});
export const plate=(text,w=.30,h=.13,ink='#17403b')=>[words(300,130,c=>{c.fillStyle=ink;c.fillRect(0,0,300,130);c.fillStyle='#ede4c6';c.font='bold 66px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,150,68,280);}),w,h];
export const whiteboard=(title,rows,ink)=>written(900,560,(c,w,h)=>{
  c.fillStyle='#d9dcd2';c.fillRect(0,0,w,h);for(let i=0;i<60;i++){c.fillStyle=`rgba(90,104,100,${.03+.03*(i%3)})`;c.fillRect(i*137%w,i*i*31%h,60+i*7%160,6+i%9);}
  c.fillStyle=ink;c.fillRect(0,0,w,86);pen(c,title,34,60,44,'#efe6cb');
  rows.forEach(([a,b,off],i)=>{const y=142+i*46;pen(c,a,40,y,30,'#2b3a4a');pen(c,b,170,y,30,off?'#8d3b30':'#26332d');if(off==='cut'){c.strokeStyle='#8d3b30';c.lineWidth=4;c.beginPath();c.moveTo(36,y-10);c.lineTo(w-60,y-16);c.stroke();}c.strokeStyle='rgba(60,72,68,.28)';c.lineWidth=2;c.beginPath();c.moveTo(30,y+13);c.lineTo(w-30,y+13);c.stroke();});
});
/** The night behind a window that is not one. */
export const nightPane=seed=>words(512,340,c=>{const g=c.createLinearGradient(0,0,0,340);g?.addColorStop?.(0,'#0b1722');g?.addColorStop?.(1,'#1d3540');c.fillStyle=g||'#12232d';c.fillRect(0,0,512,340);for(let i=0;i<40;i++){c.fillStyle='#b9cfd066';c.fillRect(i*97%512,(i*53+seed*29)%180,2,2);}c.fillStyle='#0a1619';c.beginPath();c.moveTo(0,340);for(let x=0;x<=512;x+=8)c.lineTo(x,232+20*Math.sin(x*.017+seed)+9*Math.sin(x*.05+seed*2));c.lineTo(512,340);c.fill();c.fillStyle='#0c1417';c.fillRect(250,0,12,340);});
/** Furniture in the corridor: no room of its own to stand in. */
export function stand(zone,kind,build,x,z,yaw=0,{y=0,solid=true,data,name}={}){
  const model=addModel(zone.zoneGroup,'upper-'+kind,build);model.name=name||'Upper_'+kind;model.position.set(x,y,z);model.rotation.y=yaw;model.updateWorldMatrix(true,false);
  if(solid){const box=new THREE.Box3().setFromObject(model);box.min.y=Math.max(0,box.min.y);zone.colliders.push(box);}
  if(data){model.userData={interactable:true,...data};zone.interactables.push(model);}
  return model;
}
export function hang(zone,map,w,h,x,y,z,yaw=0,{data,name='Upper_Sheet'}={}){
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,roughness:.86}));sheet.name=name;sheet.position.set(x,y,z);sheet.rotation.y=yaw;zone.zoneGroup.add(sheet);
  if(data){sheet.userData={interactable:true,...data};zone.interactables.push(sheet);}
  return sheet;
}
/** Where a point of a piece is in the room: the piece stands at x,z turned by yaw. */
export const on=(x,z,yaw,[u,y,v])=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),y,z-u*Math.sin(yaw)+v*Math.cos(yaw)];
/** A sheet of glass one looks through, w wide along x until it is turned. */
export function pane(wing,w,h,x,y,z,yaw=0){
  const glass=wing.zone.pane??=Object.assign(wing.materials.glass.clone(),{side:THREE.DoubleSide,transparent:true,opacity:.09,depthWrite:false});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glass);mesh.position.set(x,y,z);mesh.rotation.y=yaw;mesh.name='WingPane';wing.group.add(mesh);return mesh;
}
/** Frame of a window that is hung on a wall, w by h, drawn round the middle of the pane; its bar is in the print. */
export const paneFrame=(w,h,tone=0x4a3528)=>s=>{s.of('wood');for(const x of [-w/2-.027,w/2+.027])s.box(x,0,.012,.05,h+.06,.04,tone);for(const y of [-h/2-.027,h/2+.027])s.box(0,y,.012,w+.09,.05,.04,tone);s.box(0,-h/2-.055,.04,w+.16,.03,.11,tone);s.of();};
