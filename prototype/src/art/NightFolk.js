// NightFolk.js - who else is awake. Since the houses have grown there are whole floors on which nobody was to be met;
// here are twelve people who have a reason to be up: whoever cooks, sorts, waters, reads, waits. Each stands or sits where his
// work is, off every way, and talks when spoken to (story/WardVoices.js FOLK_VOICES). None of them belongs to a shift's errand.
//
// like: the figure one sees until the model has come (NightWitnesses.js); the model is assets/remaster/person-<id>.glb.
// seat: [how high the seat is]. yaw: he looks along -Z at 0.
import {addStaff} from './NightWitnesses.js';
import {FOLK_VOICES} from '../story/WardVoices.js';

const P=Math.PI,H=P/2;
export const FOLK=Object.freeze({
  first_campus_1f:[{id:'cook',like:'cleaner',x:7.40,z:15.22,yaw:.99,color:0xb0a78f}],
  first_campus_3f:[{id:'library',like:'log',x:-6.95,z:-10.55,yaw:-1.95,color:0x5a4632},{id:'student',like:'lin',x:-11.60,z:-.78,yaw:P,seat:.505,awake:true,color:0x2f4260}],
  first_campus_5f:[{id:'dialysis',like:'ward5',x:-12.85,z:2.80,yaw:-H,color:0x6b5270},{id:'theatre',like:'monitor',x:15.52,z:5.92,yaw:H,color:0x3f6650},{id:'waiting',like:'monitor',x:-4.06,z:5.45,yaw:H,seat:.470,color:0x5a4836}],
  first_campus_7f:[{id:'carer',like:'volunteer',x:1.22,z:1.12,yaw:P,color:0x3f6f64},{id:'grandpa',like:'patient',x:-4.84,z:-1.42,yaw:H,seat:.481,awake:true,color:0x8f9484},{id:'grandma',like:'volunteer',x:26.15,z:-8.80,yaw:0,seat:.497,awake:true,color:0x2f3650}],
  first_campus_8f:[{id:'gardener',like:'log',x:2.62,z:6.12,yaw:2.12,color:0x6a6044}],
  second_campus_1f:[{id:'mail',like:'rounds',x:62.78,z:-3.95,yaw:-H,color:0x55604c}],
  second_campus_2f:[{id:'lab',like:'pharmacist',x:88.70,z:.28,yaw:1.83,color:0xd6d3c4}]
});
/** Puts them on their floor. They are moved by moveFolk, once a frame. */
export function installFolk(zone,zoneId){
  if(zone.folk||!FOLK[zoneId])return zone.folk||null;
  zone.folk=FOLK[zoneId].map((one,i)=>{
    const voice=FOLK_VOICES[one.id],name=voice.speaker.split('・')[1],sits=one.seat!==undefined;
    const tick=addStaff(zone,[one.like,name,voice.speaker.split('・')[0],one.x,one.z,one.yaw,one.color],false,i*1.7+one.x%1,{model:one.id,still:true,seated:sits,seat:one.seat,awake:!!one.awake}),actor=zone.interactables.at(-1);
    actor.name='NightFolk_'+one.id;actor.userData={...actor.userData,id:'FOLK_'+one.id.toUpperCase(),type:'ward_voice',voice:one.id,label:voice.label};
    return {id:one.id,actor,tick,speaker:voice.speaker};
  });
  return zone.folk;
}
/** Nobody far away is moved: his breath cannot be seen. */
export function moveFolk(zone,dt,{eye,ui}={}){
  for(const one of zone.folk||[]){
    const p=one.actor.position,far=eye?Math.hypot(p.x-eye.x,p.z-eye.z):0;if(far>15&&one.moved)continue;one.moved=true;
    one.tick(dt,eye,ui?.dialogueSequence?.lines?.[0]?.speaker===one.speaker);
  }
}
