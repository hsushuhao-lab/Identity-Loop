// The shelf at the 4F station: every piece does something in the shift.
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {NightEquipment,CALL_LOG,LURE_TEXT} from '../src/story/NightEquipment.js';
import {StalkerEncounters} from '../src/story/StalkerEncounters.js';
import {CLAIMS,COPIED_PAPERS} from '../src/story/Confrontation.js';
const rig=(him=null)=>{
  const seen={docs:[],choice:null,said:[],lines:[],pushed:0,rings:0};
  const manager={currentRouteStep:'M3',runSave:{evidence:{},notes:[]},recordEvidence(e){this.runSave.evidence[e.id]=e;}};
  const ui={openArchiveDocument:d=>seen.docs.push(d),openStoryChoice:c=>seen.choice=c,showSubtitle:(w,t)=>seen.said.push(t),showDialogue:l=>seen.lines.push(...l),onTerminalClose:()=>{controller.enabled=true;}};
  const controller={enabled:true,position:{x:0,z:0},playerRadius:.3},chair={position:{x:1,z:0}};
  const zone={hospitalSystems:{wheelchair:chair,blocked:false,wheelchairPathOccupied(){return this.blocked;},synchronize(){}}};
  const kit=new NightEquipment({ui,manager,controller,worldRouter:{activeZoneInstance:zone},simulation:{moveWheelchair:()=>seen.pushed++},stalker:()=>him,sound:{playPhoneRingPattern:()=>seen.rings++}});
  return {kit,seen,manager,controller,chair,zone};
};
test('the call log is read, copied, and is an answer to somebody',()=>{
  const {kit,seen,manager}=rig();kit.open('HOSPITAL_TERMINAL');
  assert.equal(seen.docs[0].title,CALL_LOG.title);assert.match(seen.docs[0].pages.join(''),/409[\s\S]*空的/);
  assert(manager.runSave.evidence['paper:'+CALL_LOG.id]);assert(COPIED_PAPERS[CALL_LOG.id]);assert(CLAIMS.some(c=>c.keys.all.includes(CALL_LOG.id)));
});
test('the extension rings upstairs away from here, or is answered by 409',()=>{
  let state='live',asked=[];
  const him={get state(){return state;},lure:s=>{asked.push(s);return state==='live'?'live':'away';}};
  const {kit,seen,controller}=rig(him);kit.open('HOSPITAL_PHONE');
  assert.equal(seen.choice,null,'no menu while he is on the floor');assert.equal(seen.said.at(-1),LURE_TEXT.live);assert.deepEqual(asked,['M3']);assert.equal(seen.rings,1);
  state='idle';kit.open('HOSPITAL_PHONE');assert.equal(controller.enabled,false);
  seen.choice.onPrimary();assert.equal(controller.enabled,true);assert.equal(seen.said.at(-1),LURE_TEXT.away);
  kit.open('HOSPITAL_PHONE');seen.choice.onSecondary();assert.equal(controller.enabled,true);assert.equal(seen.lines.length,3);
});
test('a ringing phone ends his chase once a chapter, and keeps him off for four minutes',()=>{
  const him=Object.create(StalkerEncounters.prototype);Object.assign(him,{state:'live',cooldown:0,ended:[],finish(o){this.ended.push(o);this.state='idle';this.cooldown=1;}});
  assert.equal(him.lure('M3'),'live');assert.deepEqual(him.ended,['escaped']);assert(him.cooldown>=240);
  assert.equal(him.lure('M3'),'used');him.cooldown=600;assert.equal(him.lure('M4'),'away');assert.equal(him.cooldown,600,'never shortens a longer rest');assert.equal(him.ended.length,1);
});
test('the wheelchair moves at once, unless one stands in its way or too far off',()=>{
  const {kit,seen,chair,zone}=rig();kit.open('HOSPITAL_WHEELCHAIR');assert.equal(seen.pushed,1);
  zone.hospitalSystems.blocked=true;kit.open('HOSPITAL_WHEELCHAIR');assert.equal(seen.pushed,1);
  zone.hospitalSystems.blocked=false;chair.position.x=5;kit.open('HOSPITAL_WHEELCHAIR');assert.equal(seen.pushed,1);
});
test('the old instrument panels are gone from the building',()=>{
  const src=['world/shared/HospitalSystems','art/HospitalAtmosphere','art/EchoSurveyProps','InteractionRouter','main'].map(f=>readFileSync(new URL(`../src/${f}.js`,import.meta.url),'utf8')).join('\n');
  assert.doesNotMatch(src,/HOSPITAL_BADGE|SIGNAL_LEDGER|HospitalPanel|EchoSurveyPanel|回聲巡檢|夜間設備'|隔離插片/);
});
