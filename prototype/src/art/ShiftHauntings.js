import * as THREE from 'three';
import {face,printed,wetSole,wallVisitor,sealDesign,torchHits} from './LiftLanding.js';
import {buildEquipmentAttendant} from './EquipmentAttendant.js';
import {tailorWitness} from './WitnessTailoring.js';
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
const localEcho={station:'hands',er:'trail',duty:'shadow',activity:'child',first_campus_8f:'exposure'};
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

// A breach leaves a contact print rather than a solid actor in the player's path.
function bloodPrint(c){
  wallVisitor(c);
  c.filter='none';
  c.globalCompositeOperation='source-in';
  c.fillStyle='#921d16';c.fillRect(0,0,256,512);
  c.globalCompositeOperation='destination-out';
  for(let i=0;i<450;i++){
    c.fillStyle='rgba(0,0,0,.36)';
    c.fillRect(i*71%248,i*i*17%509,2+i%13,1+i%6);
  }
  c.globalCompositeOperation='source-over';
  c.fillStyle='#781111';
  for(let i=0;i<14;i++)c.fillRect(55+11*i,270+i*23%75,1+i%3,74+i*43%96);
}

function project(zone,camera,controller,kind,design){
  const root=new THREE.Group(),eye=camera.position,dir=camera.getWorldDirection(new THREE.Vector3());
  dir.y=0;dir.normalize();
  const breach=kind==='breach';
  const shadow=kind==='shadow'||kind==='child'||breach,small=kind==='child';
  const silhouette=breach?bloodPrint:wallVisitor;
  const height=shadow?(small?1.32:2.21):.76;
  const wall=kind!=='trail'&&wallAt(zone,eye,dir,shadow?height/2:.66,height,shadow?height/2+.06:1.51);
  if(wall){
    const {p,yaw}=wall;
    if(shadow)face(root,printed(256,512,silhouette),height/2,height,p.x,p.y,p.z,yaw);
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
      if(kind==='shadow'||breach){
        mark=face(root,printed(256,512,silhouette),.76,1.42,p.x,p.y,p.z);
      }else if(sole){
        map??=printed(128,256,wetSole);
        const size=small?.235:.356;
        mark=face(root,map,size/2,size,p.x,p.y,p.z);mark.scale.x=sign;
      }else if(kind==='seal')mark=face(root,printed(128,512,design),.11,.44,p.x,p.y,p.z);
      else mark=leaveMark(root,p,0,i,kind==='exposure');
      mark.rotation.set(-Math.PI/2,yaw+(sole||shadow?Math.PI:0),sign*.15,'YXZ');
      if(kind==='shadow'||breach)break;
    }
  }
  if(!root.children.length)return;
  root.name='ShiftHaunt_'+kind;
  for(const mark of root.children){mark.raycast=()=>{};mark.material.opacity=0;}
  zone.zoneGroup.add(root);
  return root;
}

// A second attendant walks up behind the player after a breach. Only spawn
// on continuous walkable floor. This echo never blocks movement or an E ray.
export function behindPlayer(zone,camera,controller){
  const back=camera.getWorldDirection(new THREE.Vector3()).negate();
  back.y=0;
  if(back.lengthSq()<.1)return;
  back.normalize();
  const p=new THREE.Vector3();
  for(let i=1;i<=12;i++){
    p.copy(camera.position).addScaledVector(back,i*.15);
    const ground=controller.supportedHeight(p.x,p.z);
    if(ground===null||Math.abs(ground)>.05||controller.checkCollision(p.x,p.z))return;
  }
  const root=new THREE.Group();
  root.name='NightShift_Double';
  root.position.copy(p);root.position.y=0;
  const rig=buildEquipmentAttendant(root);
  // The double is never identified. Preserve the mask and the stare.
  tailorWitness(root,rig,'bridge');
  root.getObjectByName('Attendant_ScrubTop').material.color.setHex(0x9aada1);
  root.getObjectByName('Attendant_FittedMask').material.color.setHex(0x80968d);
  root.traverse(o=>{if(o.isMesh)o.raycast=()=>{};});
  const heading=Math.atan2(back.x,back.z);
  rig.update(0,{z:0},camera.position,{heading});
  zone.zoneGroup.add(root);
  soundManager.playSpatialCue('step',root.position);
  let age=0,seen=false,seenElapsed=0;
  const viewDir=new THREE.Vector3(),toDouble=new THREE.Vector3();
  return (dt,enabled)=>{
    const stepDt=Number.isFinite(dt)?Math.max(0,Math.min(.15,dt)):0;
    age+=stepDt;
    toDouble.set(root.position.x-camera.position.x,0,root.position.z-camera.position.z);
    const dist=toDouble.length();
    if(!enabled||dist>16||!root.parent){
      root.removeFromParent();disposeZoneArt(root);return false;
    }
    const distance=.83*THREE.MathUtils.smoothstep(age,0,1.45);
    root.position.copy(p).addScaledVector(back,-distance);root.position.y=0;
    const faceHeading=age>=1.45?Math.atan2(root.position.x-camera.position.x,root.position.z-camera.position.z):heading;
    rig.update(stepDt,{z:distance},camera.position,{heading:faceHeading});
    rig.head.rotation.z=-.33*THREE.MathUtils.smoothstep(age,1.2,1.65);

    if(typeof camera.getWorldDirection==='function'){
      camera.getWorldDirection(viewDir);
      viewDir.y=0;
      if(viewDir.lengthSq()>1e-4)viewDir.normalize();
    }else{
      const yaw=controller?.yaw||0;
      viewDir.set(-Math.sin(yaw),0,-Math.cos(yaw)).normalize();
    }
    const gaze=dist>1e-4?viewDir.dot(toDouble.divideScalar(dist)):1;

    if(!seen){
      if(gaze>.60&&dist<8.5){
        seen=true;seenElapsed=0;
        soundManager.playJumpScareSting('guard');
        controller?.triggerCameraJolt?.(.045);
      }
      return true;
    }

    seenElapsed+=stepDt;
    if(gaze>=.15){
      rig.head.rotation.z=-.33+Math.sin(seenElapsed*3.1)*.03;
      return true;
    }
    if(seenElapsed>=.45&&gaze<.12){
      soundManager.playGuardVanishCue();
      root.removeFromParent();disposeZoneArt(root);return false;
    }
    return true;
  };
}

export function shiftHauntings(manager,controller,blocked,onMark){
  let previous,area,wait=0,last='',active,elapsed=0,quiet=0,follower;
  return (zone,id,camera,dt,time)=>{
    if(previous!==zone){
      previous=zone;area=null;active=null;follower=null;quiet=Math.max(quiet,9+Math.random()*12); // Zone disposal owns any remaining marks.
    }
    // The crossing belongs to Annie. Never spawn an extra follower here.
    if(id==='skybridge')return;
    if(follower&&!follower(dt,document.getElementById('rounds-scares')?.checked&&!blocked()))follower=null;
    // Keep consequences local to the floor and out of dialogue/cutscenes.
    if(zone.ruleBreach&&!blocked()&&controller.enabled){
      zone.ruleBreach-=dt;
      if(zone.ruleBreach<=0)zone.ruleBreach=0;
      if((zone.breachRetry=(zone.breachRetry||0)-dt)<=0){
        zone.breachRetry=.25;
        const print=project(zone,camera,controller,'breach');
        if(print){
          if(active){active.removeFromParent();disposeZoneArt(active);}
          active=print;last='breach';elapsed=0;quiet=24;
          zone.ruleBreach=0;
          if(document.getElementById('rounds-scares')?.checked){
            zone.flinch=.8;
            follower??=behindPlayer(zone,camera,controller);
            soundManager.playDoorLockClack();
          }
        }
      }
    }
    if(active){
      elapsed+=dt;
      if((last==='shadow'||last==='child')&&torchHits(camera,active.children[0]))elapsed=6;
      active.children.forEach((mark,i)=>{
        const age=elapsed-i*.36;
        if(age>=0&&age<dt&&last!=='breach')soundManager.playSpatialCue(({hands:'knock',trail:'step',shadow:'wheel',child:'step'})[last]||'paper',mark.position);
        mark.material.opacity=.92*THREE.MathUtils.smoothstep(age,0,.55)*(1-THREE.MathUtils.smoothstep(elapsed,4,5.6));
      });
      if(elapsed>=5.6){
        active.removeFromParent();
        disposeZoneArt(active);
        active=null;
      }
      return;
    }
    if(blocked()||!controller.enabled)return;
    quiet-=dt;
    const next=areaAt(zone,id,camera.position);
    if(area!==next){area=next;wait=2.1+Math.random()*2.6;}
    wait-=dt;
    if(wait>0||quiet>0||controller.currentInteractable)return;
    const kind=drawHaunt(area,manager.currentIdentity,time,manager.runSave.evidence,last,Math.random());
    active=project(zone,camera,controller,kind,sealDesign(id));
    if(!active){wait=2;return;}
    last=kind;elapsed=0;quiet=42+Math.random()*34;
    // A trail can have an owner even on a shift with no broken rules.
    if(kind==='trail'&&!follower&&!zone.hadFollower&&controller.enabled&&
       document.getElementById('rounds-scares')?.checked&&Math.random()<.35){
      follower=behindPlayer(zone,camera,controller);
      if(follower)zone.hadFollower=true;
    }
    onMark?.(zone,kind,active.children[0]);
    wait=(Number(time.slice(0,2))<7?16:29)+Math.random()*16;
  };
}
