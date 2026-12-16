import * as THREE from 'three';
import {leaveMark} from './Afterimage.js';
import {bloodRule,noteRule,resolveMark,rulesByMark,galleryRules} from '../story/HospitalRules.js';
import {wardStop} from '../story/WardTape.js';
import {soundManager} from '../audio/SoundManager.js';

const hit=new THREE.Vector3(),target=new THREE.Vector3(),look=new THREE.Vector3();
const ray=new THREE.Raycaster(undefined,undefined,.48,5);
function blocked(zone,p,d,edge){
 return zone.colliders.some(box=>ray.ray.intersectBox(box,hit)&&hit.distanceTo(p)<d-edge);
}
export function wardWindows(zone){
 const result=[];
 zone.zoneGroup.traverseVisible(o=>{
   if(!o.isMesh||!(o.userData.wardPane||o.material===zone.gf?.materials.glass))return;
   const size=new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
   if(size.y>=1.1&&Math.max(size.x,size.z)>=1.25&&Math.min(size.x,size.z)<.12)result.push(o);
 });
 return result;
}
export function glassInSight(zone,camera,windows){
 camera.getWorldDirection(look);
 ray.set(camera.position,look);
 const pane=ray.intersectObjects(windows,false)[0];
 if(!pane)return;
 const gap=pane.object.userData.fracture;
 if(gap){
   const local=pane.object.worldToLocal(pane.point.clone());
   if(Math.hypot(local.x-gap.x,local.y-gap.y)<gap.radius)return;
 }
 const normal=pane.face.normal.clone().transformDirection(pane.object.matrixWorld);
 if(normal.dot(look)>0)normal.negate();
 if(Math.abs(normal.y)>.01||normal.dot(look)>-.5)return;
 const bounds=new THREE.Box3().setFromObject(pane.object);
 const side=Math.abs(normal.z)>.9?'x':'z';
 if(['y',side].some(a=>pane.point[a]-bounds.min[a]<.28||bounds.max[a]-pane.point[a]<.28))return;
 if(blocked(zone,camera.position,pane.distance,.18))return;
 return {point:pane.point.addScaledVector(normal,.012),yaw:Math.atan2(normal.x,normal.z),object:pane.object};
}
export function facingAnnie(zone,id,camera,item){
 if(id==='second_campus_5f')return item?.id==='SECOND_5F_STORAGE_ANNIE';
 if(id==='first_campus_3f'&&item?.id==='CPR_ANNE')return true;
 const doll=id==='first_campus_3f'?(zone.patrolAnnie?.visible?zone.patrolAnnie:zone.levelInstance?.anneGroup):id==='phantom_6f'?zone.annie:null;
 if(!doll?.visible)return false;
 const head=doll.getObjectByName('Annie_Head');
 if(!head)return false;
 head.getWorldPosition(target).sub(camera.position);
 const d=target.length();
 if(d>2.8||camera.getWorldDirection(look).dot(target.normalize())<.91)return false;
 ray.set(camera.position,target);
 return !blocked(zone,camera.position,d,.4);
}

// The shift keeps running. An ignored sighting expires without moving the player or changing a task.
export function ruleSightings(manager,world,camera,controller,ui,refresh){
 let floor,windows,pane,mark,wait=0,dwell=0,hand;
 const panel=document.getElementById('rule-prompt');
 function prompt(text){
   if(text&&document.body?.classList.contains('touch-mode')){
     text=text.replace(/^R　/,'點此　').replace('按 R','點此').replace('按 F ','').replace('E ','互動鍵 ');
   }
   if(panel.textContent!==text){panel.textContent=text;panel.hidden=!text;}
 }
 function observe(zone,kind,object){
   const e=manager.runSave.evidence;
   if(!rulesByMark[kind]||e['rule:'+kind]||e['archive:verdict']||mark)return;
   const dir=object.getWorldPosition(new THREE.Vector3()).sub(camera.position);
   if(camera.getWorldDirection(look).dot(dir.clone().normalize())<.44)return;
   ray.set(camera.position,dir.clone().normalize());
   if(blocked(zone,camera.position,dir.length(),.12))return;
   dir.y=0;
   mark={zone,kind,dir:dir.normalize(),remaining:14};
 }
 function action(){
   const run=manager.runSave,e=run.evidence,zone=world.activeZoneInstance,id=world.activeZoneId;
   if(!zone||run.runEnded||e['archive:verdict'])return;
   const item=controller.currentInteractable;
   if(item?.id==='NIGHT_NOTE_'+id&&galleryRules[id]&&!e['rule:gallery:'+id])
     return {stop:'gallery',hint:'R　核對本層守則　／　E 讀作品題記'};
   if(id==='first_campus_4f'){
     const stop=wardStop(run,item);
     if(stop)return {stop,hint:'R　核對值班守則　／　E 照常值班'};
   }
   if(e['rule:glass']&&!e['rule:annie']&&facingAnnie(zone,id,camera,item))return {stop:'annie',hint:'R　查看安妮的左手'};
   if(mark?.zone===zone)return {stop:'mark',hint:rulesByMark[mark.kind]};
 }
 function tick(dt,playing){
   if(!playing){prompt('');return;}
   const zone=world.activeZoneInstance,e=manager.runSave.evidence;
   if(!zone||e['archive:verdict']){prompt('');return;}
   if(floor!==zone){
     floor=zone;windows=null;pane=null;hand=null;dwell=0;wait=.6;
     if(mark?.zone!==zone)mark=null;
   }
   if(mark&&(mark.remaining-=dt)<=0)mark=null;
   if(hand){
     hand.material.opacity=e['rule:annie']?Math.max(0,hand.material.opacity-dt*.55):Math.min(.96,hand.material.opacity+dt*.9);
     if(!hand.material.opacity)hand=null;
   }
   if(!e['rule:glass']&&!mark&&!zone.returnBridgeActive&&(wait-=dt)<=0){
     wait=.24;
     windows??=wardWindows(zone);
     const current=windows.length&&glassInSight(zone,camera,windows);
     if(current&&pane===current.object)dwell+=wait;
     else {pane=current?.object;dwell=0;}
     if(dwell>=.48){
       hand=leaveMark(zone.zoneGroup,current.point,current.yaw,1,false,true);
       hand.name='Annie_BloodPrint';hand.scale.multiplyScalar(1.47);hand.material.opacity=.02;
       soundManager.playSpatialCue('knock',current.point);
       noteRule(manager,'glass',bloodRule);
       ui.showSubtitle('玻璃背面的字',bloodRule,6800);
       refresh();
     }
   }
   prompt(action()?.hint||'');
 }
 function listen(lit){
   const {kind,dir}=mark;
   camera.getWorldDirection(look);look.y=0;
   const turned=look.normalize().dot(dir)<-.5;
   const answer=resolveMark(manager,kind,turned,lit);
   if(answer&&manager.runSave.evidence['rule:'+kind]?.category!=='witness')breach();
   mark=null;
   soundManager[kind==='trail'?'playTrolleyWheelPass':'playIntercomBurst']();
   ui.showSubtitle('值班簿裡多出一行字',answer,6500);
 }
 function breach(){
   const zone=world.activeZoneInstance;
   zone.ruleBreach=8;
   zone.breachRetry=0;
   mark=null;
 }
 return {tick,observe,action,listen,breach};
}
