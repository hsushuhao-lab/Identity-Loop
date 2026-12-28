import * as THREE from 'three';
import {GRIP} from './HumanHand.js';
import {OwnArm} from './OwnArm.js';

// The player's own hand, for the moment in which it does something: it turns a knob, presses a
// reader or a button, takes a paper or a key. It is only a picture. What the action does has
// happened already; nothing waits for the hand, and it is gone within a second.

const {smoothstep,clamp}=THREE.MathUtils;
export const OWN_HANDS=Object.freeze({out:.20,hold:.20,back:.34,far:1.18,lean:.60});
const TURN=/^(duty_door|room_door|bathroom_door|office_316_door|exit_door|closed_door|b2_exit_door|hidden_service_door_1f|night_cabinet|locker_316|credential_drawer_316)$/;
const PRESS=/^(access_door|acute_gate|ward_gate|elevator|travel_selector|er_nurse_computer|workstation|office_302_keypad|hospital_system|legacy_terminal_316|b2_archive_terminal|ward_call|yellow_tag)$/;
const TAKE=/^(archive_document|key|spare_key_316|station_key|duty_log|memory_evidence|identity_photo|guard_book_2117|stalker_slip)$/;
export function handFor(item){
  const type=item?.type||'';
  if(TURN.test(type))return 'turn';if(PRESS.test(type))return 'press';
  if(TAKE.test(type)||/^FOUND_ITEM_/.test(item?.id||''))return 'take';
  return null;
}
const SHOULDER=new THREE.Vector3(.25,-.47,.04),POLE=new THREE.Vector3(.9,-1,.1),AWAY=new THREE.Vector3(.30,-.84,-.40);
const PALM={turn:new THREE.Vector3(-.35,-.55,-.75),press:new THREE.Vector3(-.15,-.35,-1),take:new THREE.Vector3(-.45,-1,-.15)};

export class OwnHands{
  constructor({camera,controller,still=()=>false}={}){
    Object.assign(this,{camera,controller,still});this.kind=null;this.t=0;
    this.arm=new OwnArm({side:1,near:true,upper:true,pose:'rest'});this.arm.root.name='OwnHands';this.arm.root.visible=false;camera.add(this.arm.root);
    this.shoulder=new THREE.Vector3();this.target=new THREE.Vector3();this.at=new THREE.Vector3();this.local=new THREE.Vector3();
  }
  get busy(){return !!this.kind;}
  /** item: what is being used. zone: to find the knob or the reader that belongs to it. */
  use(item,zone){
    const kind=handFor(item);if(!kind||this.still()||!this.controller?.enabled)return false;
    this.follow=null;
    const door=zone?.keyedDoors?.[item.doorId]||null,near=this.controller.position;
    if(door?.hinge){
      // The knob on the side the player stands on; the hand goes with it as the leaf gives way.
      door.root.updateWorldMatrix(true,true);const inside=door.root.worldToLocal(this.at.copy(near)).z>=0?1:-1;
      this.follow={object:door.hinge,point:new THREE.Vector3(door.width*.78,1.05,inside*.135)};
      this.target.copy(this.follow.point);door.hinge.localToWorld(this.target);
    }else{
      const d=this.controller.aimDistance;if(!(d>0))return false;
      this.camera.updateMatrixWorld();this.target.set(0,0,-1).transformDirection(this.camera.matrixWorld).multiplyScalar(d-.012).add(this.at.setFromMatrixPosition(this.camera.matrixWorld));
    }
    if(this.camera.worldToLocal(this.local.copy(this.target)).distanceTo(SHOULDER)>OWN_HANDS.far||this.local.z>-.12)return false;
    this.kind=kind;this.t=0;return true;
  }
  cancel(){this.kind=null;this.arm.root.visible=false;}
  update(dt,blocked=false){
    if(!this.kind)return;
    const {out,hold,back}=OWN_HANDS,total=out+hold+back;this.t+=dt;
    if(blocked||this.t>=total){this.cancel();return;}
    const {arm,kind,t}=this;
    if(this.follow){this.follow.object.updateWorldMatrix(true,false);this.follow.object.localToWorld(this.target.copy(this.follow.point));}
    this.camera.updateMatrixWorld();this.camera.worldToLocal(this.local.copy(this.target));
    const reach=smoothstep(t,0,out)*(1-smoothstep(t,out+hold*(kind==='take'?.55:.85),total)),shut=smoothstep(t,out*.72,out+hold*.4);
    // Whoever reaches for something further off leans after it.
    this.shoulder.subVectors(this.local,SHOULDER);const far=this.shoulder.length();
    this.shoulder.multiplyScalar(clamp(far-.56,0,OWN_HANDS.lean)/far*reach).add(SHOULDER);
    // The end of the sleeve stays under the lower edge of the picture.
    this.shoulder.y=Math.min(this.shoulder.y,.74*Math.min(0,this.shoulder.z)-.10);
    this.local.lerpVectors(AWAY,this.local,reach);this.local.y+=.035*Math.sin(Math.PI*reach);
    arm.wrist.rotation.set(0,0,0);
    if(kind==='turn'){arm.hand.set('splay','grip',.25+.75*shut);arm.wrist.rotation.y=-.55*smoothstep(t,out,out+hold*.8)*reach;}
    else if(kind==='press'){arm.hand.set('rest','point',clamp(reach*1.6,0,1));this.local.z+=.012*(1-shut);}
    else arm.hand.set('rest','pen',clamp(shut*1.1,0,1));
    arm.touch(kind==='turn'?GRIP_AT:'index',this.local,{shoulder:this.shoulder,palm:PALM[kind],pole:POLE});
    arm.root.visible=true;
  }
  dispose(){this.arm.dispose();}
}
const GRIP_AT=new THREE.Vector3(...GRIP.at);
