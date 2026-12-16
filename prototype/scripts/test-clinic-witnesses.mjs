import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Group,Vector3,Raycaster} from 'three';
import {firstWorldSurface} from '../src/player/TapDestination.js';
import {FirstCampus1F} from '../src/world/zones/FirstCampus1F.js';
import {GeometryFactory} from '../src/world/shared/GeometryFactory.js';
import {addClinicStaff} from '../src/art/NightWitnesses.js';
import {people} from '../src/story/NightInterviews.js';
import {clinicConversation,clinicStaff,conversation,showBottle,settleWitness,backupVoice} from '../src/story/WardWitnesses.js';

const has=(p,key)=>p.options.some(([,v])=>v===key);
for(const id of Object.keys(clinicStaff))assert(existsSync(new URL('../public/assets/characters/witnesses/'+id+'.webp',import.meta.url)),id);
for(const ids of [Object.keys(clinicStaff),Object.keys(clinicStaff).reverse()]){
 const evidence={},run={evidence,wardTape:{stage:'done'}};
 const m={runSave:run,currentRouteStep:'M7',recordEvidence(item){evidence[item.id]=item;}};
 const clerk=()=>conversation('first_campus_1f',run);
 settleWitness(clerk(),'silence',m);
 for(const id of ids){
   assert(!has(clinicConversation(id,evidence),'found'));
   showBottle(id,m);
   assert(!evidence['clinic:'+id]);
 }
 evidence['found:first_campus_1f']={};
 for(const id of ids){
   assert(has(clinicConversation(id,evidence),'found'));
   assert(!clerk().canVouch);
   showBottle(id,m);
   assert(!has(clinicConversation(id,evidence),'found'));
 }
 assert(clerk().canVouch);
 assert.match(clerk().found,/更正/);
 settleWitness(clerk(),'ally',m);
 assert(has(clerk(),'call'));
 assert.match(backupVoice({partner:clerk().id}).speaker,/批價存根/);
}
for(const zone of Object.keys(people)){
 assert(!has(conversation(zone,{evidence:{}}),'found'));
 const p=conversation(zone,{evidence:{['found:'+zone]:{}}});
 assert(has(p,'found')&&has(p,'case')&&has(p,'leave'));
 assert(p.found.length>15);
}

// Isolate the two service counters; check both the low ledger and the standing speaker.
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={createElement:()=>({getContext:()=>context})};
const zone=new FirstCampus1F(new Group(),new GeometryFactory());
zone.build();
const actors=addClinicStaff(zone,clinicStaff);
for(const {clinicId,tick} of actors){
 const {z}=clinicStaff[clinicId];
 const actor=zone.interactables.find(o=>o.userData.clinicId===clinicId);
 assert.equal(actor.userData.type,'clinic_staff');
 assert(actor.getObjectByName('WitnessFace_'+clinicId));
 for(let i=0;i<90;i++)tick(.016,null,i>20,false);
 zone.zoneGroup.updateMatrixWorld(true);
 for(const [id,aim] of [['staff:'+clinicId,new Vector3(23.4,1.42,z+.22)],
   [z<0?'1F_PHARM_GATE':'1F_OPD_GATE',new Vector3(22.18,z<0?1.11:.874,z-.58)]]){
   const origin=new Vector3(21.3,1.7,z);
   const ray=new Raycaster(origin,aim.sub(origin).normalize(),0,2.5);
   const hit=firstWorldSurface({navigationRoot:zone.zoneGroup,interactables:zone.interactables},ray);
   assert.equal(hit?.object?.userData.id,id);
 }
}
console.log('PASS clinic staff and ledger sightlines, both evidence orders and seven lost property conversations');
