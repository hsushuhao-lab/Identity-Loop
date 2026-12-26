import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Group,Vector3,Raycaster} from 'three';
import {firstWorldSurface} from '../src/player/TapDestination.js';
import {FirstCampus1F} from '../src/world/zones/FirstCampus1F.js';
import {GeometryFactory} from '../src/world/shared/GeometryFactory.js';
import {addClinicStaff} from '../src/art/NightWitnesses.js';
import {people} from '../src/story/NightInterviews.js';
import {clinicConversation,clinicStaff,conversation,showBottle,backupVoice} from '../src/story/WardWitnesses.js';

const has=(p,key)=>p.options.some(([,v])=>v===key);
for(const id of Object.keys(clinicStaff))assert(existsSync(new URL('../public/assets/characters/witnesses/'+id+'.webp',import.meta.url)),id);
for(const ids of [Object.keys(clinicStaff),Object.keys(clinicStaff).reverse()]){
 const evidence={},run={evidence,wardTape:{stage:'done'}};
 const m={runSave:run,currentRouteStep:'M7',recordEvidence(item){evidence[item.id]=item;}};
 const clerk=()=>conversation('first_campus_1f',run);
 assert(!has(clerk(),'found'));
 for(const id of ids){
   assert(!has(clinicConversation(id,evidence),'found'));
   assert(clinicConversation(id,evidence).opening.includes(clinicStaff[id].ask)&&!has(clinicConversation(id,evidence),'ask'),'the second half is easily missed');
   showBottle(id,m);
   assert(!evidence['clinic:'+id]);
 }
 evidence['found:first_campus_1f']={};
 for(const id of ids){
   assert(has(clinicConversation(id,evidence),'found'));
   assert.match(clerk().found,/去問藥師和門診醫師/);
   showBottle(id,m);
   assert(!has(clinicConversation(id,evidence),'found'));
 }
 assert.match(clerk().found,/七點五十.*八點十分[\s\S]*仍在等/);
 // The two hours are the ones the staff gave, and the child is the engineer's.
 assert.match(evidence['clinic:pharmacist'].visibleText,/20:10/);
 assert.match(evidence['clinic:pharmacist'].visibleText,/不詳男/);
 assert.match(evidence['clinic:outpatient'].visibleText,/一長一短/);
 // The old ward can no longer be asked about; a promise already made is still kept.
 for(const key of ['ask','ally','silence','call'])assert(!has(clerk(),key),key);
 assert(!clerk().canVouch);
 assert.match(backupVoice({partner:clerk().id}).speaker,/方秀蘭/);
}
for(const zone of Object.keys(people)){
 assert(!has(conversation(zone,{evidence:{}}),'found'));
 const p=conversation(zone,{evidence:{['found:'+zone]:{}}});
 assert.equal(has(p,'found'),zone==='first_campus_1f','only the bottle is left to show');
 assert(has(p,'case')&&has(p,'leave'));
 assert(p.opening.length>10);
}

// Isolate the two service counters; check both the low ledger and the standing speaker.
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={createElement:()=>({getContext:()=>context})};
const zone=new FirstCampus1F(new Group(),new GeometryFactory());
zone.build();
const actors=addClinicStaff(zone,clinicStaff);
for(const {clinicId,tick} of actors){
 const [x,z,yaw]=clinicStaff[clinicId].at,ahead=[-Math.sin(yaw),-Math.cos(yaw)];
 const actor=zone.interactables.find(o=>o.userData.clinicId===clinicId);
 assert.equal(actor.userData.type,'clinic_staff');
 assert(actor.getObjectByName('WitnessFace_'+clinicId));
 for(let i=0;i<90;i++)tick(.016,null,i>20,false);
 zone.zoneGroup.updateMatrixWorld(true);
 assert(!zone.interactables.some(o=>/^(CLINIC_|1F_PHARM|1F_OPD)/.test(o.userData?.id||'')),'an old slip is still on the counter');
 for(const [id,aim] of [['staff:'+clinicId,new Vector3(x,1.42,z)]]){
   const origin=new Vector3(x+ahead[0]*2.1,1.7,z+ahead[1]*2.1);
   const ray=new Raycaster(origin,aim.sub(origin).normalize(),0,2.5);
   const hit=firstWorldSurface({navigationRoot:zone.zoneGroup,interactables:zone.interactables},ray);
   assert.equal(hit?.object?.userData.id,id);
 }
}
console.log('PASS clinic staff sightlines, both evidence orders and seven conversations');
