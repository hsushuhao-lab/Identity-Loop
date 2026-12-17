import * as THREE from 'three';
import {leaveMark} from './Afterimage.js';
import {bloodRule,noteRule,resolveMark,rulesByMark,galleryRules} from '../story/HospitalRules.js';
import {shiftWarning} from '../story/ShiftWarning.js';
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
export function ruleSightings(manager,world,camera,controller,ui,refresh,reserved=()=>false,warning){
 let floor,windows,pane,mark,wait=0,dwell=0,hand;
 let focused,focusTime=0,quiet=0;
 const whispers={
   ring:'綠燈旁邊，還有一個人在呼吸。',mother:'杯沿響了兩短一長。',
   order:'封條下夾了一張空白單。',board:'住院欄多了一行紅字。'
 };
 const panel=document.getElementById('rule-prompt');
 function prompt(text){
   if(text&&document.body?.classList.contains('touch-mode')){
     text=text.replace(/長?按 E/g,'點此').replace('按 F ','');
   }
   if(panel.textContent!==text){panel.textContent=text;panel.hidden=!text;}
 }
 function observe(zone,kind,object){
   const e=manager.runSave.evidence;
   if(quiet>0||controller.currentInteractable||!rulesByMark[kind]||e['rule:'+kind]||e['archive:verdict']||mark)return;
   const dir=object.getWorldPosition(new THREE.Vector3()).sub(camera.position);
   if(camera.getWorldDirection(look).dot(dir.clone().normalize())<.44)return;
   ray.set(camera.position,dir.clone().normalize());
   if(blocked(zone,camera.position,dir.length(),.12))return;
   dir.y=0;
   mark={zone,kind,dir:dir.normalize(),origin:camera.position.clone(),remaining:12};
 }
 function action(){
   const run=manager.runSave,e=run.evidence,zone=world.activeZoneInstance,id=world.activeZoneId;
   if(!zone||run.runEnded||e['archive:verdict'])return;
   const item=controller.currentInteractable;
   if(item&&reserved(item))return;
   if(item?.id==='NIGHT_NOTE_'+id&&galleryRules[id]&&!e['rule:gallery:'+id])
     return {stop:'gallery',shared:true,hint:'按 E 翻看題記，或長按 E 直接聽畫框背後的敲擊聲。'};
   if(id==='first_campus_4f'&&item){
     const stop=wardStop(run,item);
     if(stop){
       const direct=item.id==='408C_PATIENT'||item.id==='BED33_BOARD'&&stop==='board';
       return {stop,shared:true,direct,hint:whispers[stop]+(direct?'按 E 查看。':'長按 E 查看。')};
     }
   }
   // An ambient sound must never take a keypress from an unrelated object.
   if(item&&!['CPR_ANNE','SECOND_5F_STORAGE_ANNIE'].includes(item.id))return;
   if(e['rule:glass']&&!e['rule:annie']&&facingAnnie(zone,id,camera,item))return {stop:'annie',hint:'她把左手伸了出來。按 E 查看。'};
   if(!item&&mark?.zone===zone)return {stop:'mark',kind:mark.kind,hint:rulesByMark[mark.kind]};
 }
 function tick(dt,playing){
   const zone=world.activeZoneInstance,run=manager.runSave,e=run.evidence;
   playing=playing&&!!zone&&!run.runEnded&&!e['archive:verdict'];
   if(run.xiaomanMistakes%4===3)warning?.prepare?.();
   warning?.update(zone,playing);
   if(!playing){prompt('');mark=null;focused=null;dwell=0;return;}
   quiet=Math.max(0,quiet-dt);
   if(floor!==zone){
     floor=zone;windows=null;pane=null;hand=null;dwell=0;wait=.85;focused=null;
     if(mark?.zone!==zone)mark=null;
   }
   if(mark&&((mark.remaining-=dt)<=0||mark.origin.distanceTo(camera.position)>5))mark=null;
   if(hand){
     hand.material.opacity=e['rule:annie']?Math.max(0,hand.material.opacity-dt*.55):Math.min(.96,hand.material.opacity+dt*.9);
     if(!hand.material.opacity)hand=null;
   }
   const occupied=controller.currentInteractable||ui.subtitleEl?.classList.contains('visible');
   if(occupied||quiet>0)dwell=0;
   if(!occupied&&!quiet&&!e['rule:glass']&&!mark&&!zone.returnBridgeActive&&(wait-=dt)<=0){
     wait=.24;
     windows??=wardWindows(zone);
     const current=windows.length&&glassInSight(zone,camera,windows);
     if(current&&pane===current.object)dwell+=wait;
     else {pane=current?.object;dwell=0;}
     if(dwell>=1.2){
       hand=leaveMark(zone.zoneGroup,current.point,current.yaw,1,false,true);
       hand.name='Annie_BloodPrint';hand.scale.multiplyScalar(1.47);hand.material.opacity=.02;
       soundManager.playSpatialCue('knock',current.point);
       noteRule(manager,'glass',bloodRule);
       ui.showSubtitle('玻璃背面',bloodRule,4300);quiet=12;
       refresh();
     }
   }
   const next=action();
   if(focused!==next?.stop){focused=next?.stop;focusTime=0;}
   focusTime+=dt;
   // A deliberate look uncovers a single whisper. Passing the lift or
   // continuing a round never posts a persistent second objective.
   const glimpsed=focusTime>=1.35&&focusTime<7.35&&quiet<=0;
   const visible=next&&(!next.shared||glimpsed);
   prompt(visible?next.hint:'');
 }
 function listen(lit){
   const {kind,dir}=mark;
   quiet=22;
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
   const kind=shiftWarning(manager);
   warning?.start(zone,kind);
   // A single consequence per incident. Do not spawn a double behind the portrait.
   zone.ruleBreach=kind==='visit'?0:8;
   quiet=22;
   zone.breachRetry=0;
   mark=null;
 }
 function visit(){
   const zone=world.activeZoneInstance;
   quiet=22;mark=null;
   zone.ruleBreach=0;
   warning?.start(zone,'answer');
 }
 // Keep the same aim and occlusion rules for the optional reminder. A player
 // walking past a drawing need not aim at the exact centre of its hit box.
 function nearby(){
   const item=controller.currentInteractable;
   if(item)return reserved(item)?null:{item,action:action()};
   const cue=action();
   if(cue)return {action:cue};
   const zone=world.activeZoneInstance;
   if(!zone)return;
   camera.getWorldDirection(look);
   for(const obj of [zone.chalkPage,...(zone.keepsakes||[]).map(v=>v.root)]){
     if(!obj?.visible)continue;
     obj.getWorldPosition(target).sub(camera.position);
     const d=target.length();
     if(d>2.65||d<.1||look.dot(target.normalize())<.43)continue;
     ray.set(camera.position,target);
     if(!blocked(zone,camera.position,d,.32))return {item:obj.userData};
   }
 }
 return {tick,observe,action,listen,breach,visit,nearby};
}
