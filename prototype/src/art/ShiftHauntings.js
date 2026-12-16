import * as THREE from 'three';
import {face,printed,wetSole,wallVisitor,sealDesign,torchHits} from './LiftLanding.js';
import {disposeZoneArt} from './ArtResources.js';
import {leaveMark} from './Afterimage.js';
import {soundManager} from '../audio/SoundManager.js';

export function areaAt(zone,id,{x,z}){
  if(id==='first_campus_2f')return 'er';
  if(id!=='first_campus_4f'&&id!=='second_campus_5f')return id;
  for(const room of zone.roomAreas){
    if(room.kind!=='ward')continue;
    const [left,back,right,front]=room.rect;
    if(x>left&&x<right&&z>back&&z<front)return room.id;
  }
  const local=x-zone.planOrigin;
  if((zone.planOrigin?local>8:local< -8)&&z>2&&z<10)return 'duty';
  if(Math.abs(local)<4.65&&z>=-8.6&&z<0)return 'station';
  return z< -9?'activity':'corridor';
}

const echoes={
  'promise:upstairs':'hands','promise:lobby':'child','line:echo':'shadow','line:patient':'exposure',
  'promise:secret':'hands','promise:watch':'shadow','er:carbon':'hands','er:brake':'trail',
  'er:listen':'shadow','er:paper':'seal','er:negative':'exposure','er:hold':'child',
  'er:extension':'hands','er:cut':'seal'
};
const personal={LI:'seal',ZHANG:'hands',ZHOU:'exposure',CHEN:'trail'};
const localEcho={station:'hands',er:'trail',duty:'shadow',activity:'child',first_campus_8f:'exposure',skybridge:'hands'};
export function drawHaunt(area,identity,time,evidence,last,roll){
  const hour=Number(time.slice(0,2));
  const recent=Object.keys(evidence).reverse().find(k=>echoes[k]);
  const motif=recent?echoes[recent]:personal[identity];
  const clock=hour<7?'shadow':hour>=21?'hands':'trail';
  const bag=[motif,motif,clock,clock,personal[identity],localEcho[area]||'shadow','seal','exposure','shadow'].filter(k=>k!==last);
  return bag[Math.floor(roll*bag.length)];
}

// Only use a wall when the entire apparition fits the same unbroken face.
function wallAt(zone,eye,forward,width,height,y){
  const walls=[],occupied=[];
  // Signs stand proud of the wallpaper. Collect them once per event, not per ray.
  zone.zoneGroup.traverseVisible(o=>{
    if(o.isMesh&&o.userData.wallpaper)walls.push(o);
    else if(o.userData.interactable||o.name.startsWith('Plaque_')||o.name.startsWith('EraPoster/'))
      occupied.push(new THREE.Box3().setFromObject(o));
  });
  // The ER treatment wall is 8.3 m beyond the triage counter.
  const ray=new THREE.Raycaster(undefined,undefined,.65,10.5);
  for(const angle of [.29,-.29,0,.51,-.51,.18,-.18]){
    ray.set(eye,forward.clone().applyAxisAngle(THREE.Object3D.DEFAULT_UP,angle));
    const hit=ray.intersectObjects(walls,false)[0];
    if(!hit)continue;
    const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    if(Math.abs(n.y)>.01||n.dot(ray.ray.direction)>-.38)continue;
    const box=new THREE.Box3().setFromObject(hit.object);
    const p=hit.point.clone();p.y=y;
    const side=new THREE.Vector3(n.z,0,-n.x).multiplyScalar(width/2);
    if(box.min.y>y-height/2||box.max.y<y+height/2)continue;
    if(![1,-1].every(sign=>box.containsPoint(p.clone().addScaledVector(n,-.002).addScaledVector(side,sign))))continue;
    const area=new THREE.Box3().setFromCenterAndSize(p,new THREE.Vector3(Math.abs(side.x)*2,height,Math.abs(side.z)*2)).expandByScalar(.1);
    if(occupied.some(bounds=>area.intersectsBox(bounds)))continue;
    return {p:p.addScaledVector(n,.012),yaw:Math.atan2(n.x,n.z)};
  }
}

function project(zone,camera,controller,kind,design){
  const root=new THREE.Group(),eye=camera.position,dir=camera.getWorldDirection(new THREE.Vector3());
  dir.y=0;dir.normalize();
  const shadow=kind==='shadow'||kind==='child',small=kind==='child';
  const height=shadow?(small?1.32:2.21):.76;
  const wall=kind!=='trail'&&wallAt(zone,eye,dir,shadow?height/2:.66,height,shadow?height/2+.06:1.51);
  if(wall){
    const {p,yaw}=wall;
    if(shadow)face(root,printed(256,512,wallVisitor),height/2,height,p.x,p.y,p.z,yaw);
    else if(kind==='seal')face(root,printed(128,512,design),.15,.60,p.x,p.y,p.z,yaw);
    else if(kind==='exposure')leaveMark(root,p,yaw,0,true);
    else for(const sign of [-1,1]){
      const palm=p.clone().add(new THREE.Vector3(Math.cos(yaw)*sign*.14,sign*.09,-Math.sin(yaw)*sign*.14));
      leaveMark(root,palm,yaw,sign===1?1:0);
    }
  }else{
    // No free wall in a glass passage or doorway. Lay the same motif flat on supported ground.
    const yaw=Math.atan2(-dir.x,-dir.z);
    const sole=kind==='trail'||small;
    // Stop at the first closed door or piece of furniture, even across a narrow partition.
    let reach=0;
    while(reach<3.45&&!controller.checkCollision(eye.x+dir.x*(reach+.15),eye.z+dir.z*(reach+.15)))reach+=.15;
    if(reach<.85)return;
    let map;
    for(let i=0;i<(sole?6:2);i++){
      const sign=i%2?1:-1;
      const distance=Math.min(sole?3.45:2.65,reach)-(sole?i*.43:i*.55);
      if(distance<.72)break;
      const p=eye.clone().addScaledVector(dir,distance);
      p.x+=dir.z*sign*.125;p.z-=dir.x*sign*.125;
      const ground=controller.supportedHeight(p.x,p.z);
      if(ground===null||controller.checkCollision(p.x,p.z))continue;
      p.y=ground+.009;
      let mark;
      if(kind==='shadow'){
        mark=face(root,printed(256,512,wallVisitor),.76,1.42,p.x,p.y,p.z);
      }else if(sole){
        map??=printed(128,256,wetSole);
        const size=small?.235:.356;
        mark=face(root,map,size/2,size,p.x,p.y,p.z);mark.scale.x=sign;
      }else if(kind==='seal')mark=face(root,printed(128,512,design),.11,.44,p.x,p.y,p.z);
      else mark=leaveMark(root,p,0,i,kind==='exposure');
      mark.rotation.set(-Math.PI/2,yaw+(sole||shadow?Math.PI:0),sign*.15,'YXZ');
      if(kind==='shadow')break;
    }
  }
  if(!root.children.length)return;
  root.name='ShiftHaunt_'+kind;
  for(const mark of root.children){mark.raycast=()=>{};mark.material.opacity=0;}
  zone.zoneGroup.add(root);
  return root;
}

export function shiftHauntings(manager,controller,blocked,onMark){
  let previous,area,wait=0,last='',active,elapsed=0,quiet=0;
  return (zone,id,camera,dt,time)=>{
    if(previous!==zone){
      previous=zone;area=null;active=null; // Zone disposal owns any remaining marks.
    }
    if(active){
      elapsed+=dt;
      if((last==='shadow'||last==='child')&&torchHits(camera,active.children[0]))elapsed=6;
      active.children.forEach((mark,i)=>{
        const age=elapsed-i*.36;
        if(age>=0&&age<dt)soundManager.playSpatialCue(({hands:'knock',trail:'step',shadow:'wheel',child:'step'})[last]||'paper',mark.position);
        mark.material.opacity=.92*THREE.MathUtils.smoothstep(age,0,.55)*(1-THREE.MathUtils.smoothstep(elapsed,4,5.6));
      });
      if(elapsed>=5.6){
        active.removeFromParent();
        disposeZoneArt(active);
        active=null;
      }
      return;
    }
    if(blocked())return;
    quiet-=dt;
    const next=areaAt(zone,id,camera.position);
    if(area!==next){area=next;wait=2.1+Math.random()*2.6;}
    wait-=dt;
    if(wait>0||quiet>0)return;
    const kind=drawHaunt(area,manager.currentIdentity,time,manager.runSave.evidence,last,Math.random());
    active=project(zone,camera,controller,kind,sealDesign(id));
    if(!active){wait=2;return;}
    last=kind;elapsed=0;quiet=24;
    onMark?.(zone,kind,active.children[0]);
    wait=(Number(time.slice(0,2))<7?16:29)+Math.random()*16;
  };
}
