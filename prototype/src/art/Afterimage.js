import * as THREE from 'three';
import {soundManager} from '../audio/SoundManager.js';

// Paint only when the first trace is actually made. The same grain is used
// for both sides of a print, with a pale rim against the darker windows.
function traceMap(photo, dragged, blood) {
  const canvas=document.createElement('canvas');
  canvas.width=256; canvas.height=384;
  const c=canvas.getContext('2d');
  let seed=409;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  if(photo){
    // A second exposure sits in the unoccupied margin of the print.
    c.filter='blur(5px)';
    c.fillStyle='#211c16';
    c.beginPath();
    c.moveTo(8,384);c.quadraticCurveTo(3,240,65,221);
    c.lineTo(89,211);c.lineTo(89,175);
    c.bezierCurveTo(43,119,50,34,115,34);
    c.bezierCurveTo(181,29,182,129,156,169);
    c.lineTo(157,204);c.quadraticCurveTo(244,218,247,384);c.fill();
    c.strokeStyle='#dfd6bb9c';c.lineWidth=5;c.stroke();
    c.filter='none';
    c.fillStyle='#b8ae9470';
    c.beginPath();c.moveTo(61,224);c.lineTo(83,209);c.lineTo(118,261);c.lineTo(160,211);
    c.lineTo(184,223);c.lineTo(163,269);c.lineTo(132,280);c.lineTo(121,370);c.lineTo(98,278);c.fill();
    c.strokeStyle='#c9b78e85';c.lineWidth=2;
    c.beginPath();c.moveTo(72,154);c.quadraticCurveTo(53,61,107,47);
    c.moveTo(15,374);c.quadraticCurveTo(14,259,53,235);c.stroke();
    c.fillStyle='#0f100e';c.fillRect(79,120,126,78);c.fillRect(105,103,50,20);
    for(const [r,ink] of [[36,'#ab9675'],[33,'#1a1611'],[23,'#736858'],[20,'#0c100e'],[7,'#c8be99']]){
      c.fillStyle=ink;c.beginPath();c.arc(141,156,r,0,Math.PI*2);c.fill();
    }
    c.strokeStyle='#c5b38888';c.lineWidth=3;
    c.beginPath();c.moveTo(82,192);c.quadraticCurveTo(54,341,170,316);c.lineTo(200,196);c.stroke();
  }else{
    c.translate(0,dragged?0:28);
    const pad=(x,y,rx,ry,angle)=>{
      c.save();c.translate(x,y);c.rotate(angle);
      const ink=c.createRadialGradient(0,0,0,0,0,ry);
      ink.addColorStop(0,blood?'#a2160c':'#241f16');ink.addColorStop(.68,blood?'#610b09ef':'#382e22e6');ink.addColorStop(1,blood?'#34060000':'#55463100');
      c.scale(rx/ry,1);c.fillStyle=ink;c.beginPath();c.arc(0,0,ry,0,Math.PI*2);c.fill();
      c.restore();
    };
    for(const [x,y,len,tilt] of [[39,109,81,-.33],[79,58,114,-.17],[132,40,128,.04],[185,63,112,.24],[227,167,85,.63]]){
      pad(x-Math.sin(tilt)*len*.39,y+Math.cos(tilt)*len*.39,11,len*.57,tilt);
      for(let i=0;i<3;i++){
        const d=len*i/3;
        pad(x-Math.sin(tilt)*d,y+Math.cos(tilt)*d,14+i,len*.19,tilt);
      }
    }
    pad(109,185,80,33,0);pad(78,228,36,62,-.31);pad(150,231,40,71,.55);pad(114,269,45,23,0);
    c.globalCompositeOperation='destination-out';
    c.strokeStyle='#0009';c.lineWidth=2.2;
    for(const points of [[57,183,113,211,136,261],[158,177,96,210,74,242],[154,193,123,228,177,256]]){
      c.beginPath();c.moveTo(points[0],points[1]);c.quadraticCurveTo(...points.slice(2));c.stroke();
    }
    for(let i=0;i<12500;i++){
      c.fillStyle='rgba(0,0,0,'+random()*.88+')';c.fillRect(random()*256,random()*310,1+random()*3,random()*2);
    }
    c.globalCompositeOperation='destination-over';
    if(dragged){
      if(blood){
        for(const [x,y,len] of [[74,250,101],[115,233,63],[156,256,122],[198,171,74]]){
          c.fillStyle='#7a0b08d9';c.beginPath();c.moveTo(x-5,y);
          c.lineTo(x+3,y);c.lineTo(x+2,y+len);c.fill();
          c.beginPath();c.ellipse(x+2,y+len,3,6,0,0,Math.PI*2);c.fill();
        }
      }
      for(let i=0;i<160;i++){
        const x=60+random()*105,y=227+random()*40;
        c.strokeStyle='rgba(40,32,23,'+(.02+random()*.16)+')';
        c.lineWidth=random()*2.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+16,y+random()*110);c.stroke();
      }
    }
    c.filter='blur(3px)';c.shadowColor='#d3dfce9e';c.shadowBlur=7;
    c.drawImage(canvas,-2,-4);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

export function leaveMark(parent, position, yaw, stage, photo=false, blood=false) {
  const material=new THREE.MeshBasicMaterial({map:traceMap(photo,stage===1,blood),transparent:true,
    opacity:photo ? .8 : .76,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});
  const mark=new THREE.Mesh(new THREE.PlaneGeometry(photo?.43:.198,photo?.645:.297),material);
  mark.name=photo?'SecondExposure':'CondensationPrint';
  mark.position.copy(position);
  mark.rotation.set(0,yaw,photo?0:(stage ? .19 : -.12),'YXZ');
  if(stage===1)mark.scale.x=-1;
  mark.renderOrder=4;
  mark.raycast=()=>{};
  parent.add(mark);
  return mark;
}

// The patient side of the glass is empty on first inspection. Only change
// it once it is outside the player's view, then wait for a real second look.
export function watchedGlass(parent, centre, yaw, kind) {
  const isPhoto=kind==='gallery',isDoor=kind==='office';
  const direction=new THREE.Vector3(),toward=new THREE.Vector3();
  // In the photograph it is somebody else who appears (StalkerCues.js, watchPhoto); here only the hand on its glass.
  let watched=0,away=0,stage=isPhoto?1:0;
  return (camera,dt)=>{
    if(stage===2)return;
    const distance=toward.subVectors(centre,camera.position).length();
    if(distance>6 && watched<.38)return;
    const dot=camera.getWorldDirection(direction).dot(toward.normalize());
    if(dot>.86 && distance<5){
      watched+=dt;away=0;
    }else if(dot<.2 && watched>=.38){
      away+=dt;
      if(away<.48)return;
      const p=centre.clone();
      if(isDoor)p.set(stage?-.089:.072,stage ? .413 : .523,-.006);
      else if(isPhoto)p.add(new THREE.Vector3(0,-.62,-1.01));
      else if(kind==='window'&&stage)p.add(new THREE.Vector3(.24,-.43,0));
      else p.add(new THREE.Vector3(0,stage ? -.19 : 0,stage ? .32 : 0));
      leaveMark(parent,p,yaw,stage);
      if(isDoor && stage===1){
        const slip=parent.getObjectByName('ShiftSeal').material.map;
        const c=slip.image.getContext('2d');
        c.fillStyle='#c6ab7e';c.fillRect(35,81,72,389);
        c.font='bold 53px KaiTi, DFKai-SB, serif';c.fillStyle='#73251a';
        Array.from('我沒出去').forEach((letter,i)=>{
          c.save();c.translate(69+(i%2?6:-4),161+i*85);c.rotate(i%2?.105:-.07);
          c.fillText(letter,0,0);c.restore();
        });
        slip.needsUpdate=true;
      }
      soundManager.playSpatialCue(isPhoto?'paper':'knock',parent.localToWorld(p));
      stage++;watched=away=0;
    }else away=0;
  };
}

export function bridgeTraces(zone) {
  // Outbound only. Never ask the player to turn during the return crossing.
  const root=zone.zoneGroup;
  let next=0;
  return camera=>{
    if(next===3||zone.returnBridgeActive||zone.nightStation.returningBank)return;
    const x=34+next*4;
    if(camera.position.x<x-3.2)return;
    if(camera.position.x<x-1){
      const point=new THREE.Vector3(x,1.47+.26*next,-1.946);
      leaveMark(root,point,0,next);
      soundManager.playSpatialCue(next===1?'wheel':'knock',point);
    }
    next++;
  };
}
