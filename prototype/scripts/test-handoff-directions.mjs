import assert from 'node:assert/strict';
import {IdentityRouteDirector} from '../src/story/IdentityRouteDirector.js';
import {ROUTE_STEPS} from '../src/story/IdentityRoutes.js';
const d=Object.create(IdentityRouteDirector.prototype);
d.controller={position:{x:0,z:0},yaw:-Math.PI*8};
d.anchor={position:{x:0,z:-2}};
d.worldRouter={activeZoneId:'first_campus_3f'};
d.gameState={getFlag:()=>false};
const beat={review:'先查看並簽署值班本'};
assert.match(d.taskGuide({},beat),/正前方/);
d.controller.yaw+=.9;
assert.match(d.taskGuide({},beat),/右前方/);
d.step='M1';d.beatIndex=0;
assert.match(d.taskGuide({officeEntry:true},beat),/查哨/);
d.gameState.getFlag=k=>k==='FOUND_316_SPARE_KEY';
assert.match(d.taskGuide({officeEntry:true},beat),/316.*門/);
d.awaitingZone='second_campus_5f';d.worldRouter.activeZoneId='second_campus_2f';
assert.match(d.taskGuide({},beat),/203.*電梯/);
d.awaitingZone='first_campus_3f';d.worldRouter.activeZoneId='first_campus_4f';
assert.match(d.taskGuide({},beat),/雙扇門.*電梯.*玻璃門/);
d.awaitingZone=null;
assert.match(d.taskGuide({id:'SECOND_2F_CCTV_DESK'},beat),/01/);
d.step='M4';d.beatIndex=2;d.beats=[];d.manager={currentIdentity:'LI'};
assert.ok(d.matchesBinding({id:'SECOND_CHEST_PATIENT'}));
assert.ok(d.matchesBinding({id:'SECOND_CHEST_TRANSFER'}));
d.step='LI_3F_EVIDENCE';
d.worldRouter.activeZoneId='first_campus_3f';
d.gameState.getFlag=k=>k==='ADMIN_OFFICE_ENTERED';
assert.match(d.taskGuide({evidenceSweep:true},beat),/林佩文.*文史館鑰匙/);
d.gameState.getFlag=k=>['ADMIN_OFFICE_ENTERED','ARCHIVE_ACCESS_KEY'].includes(k);
assert.match(d.taskGuide({evidenceSweep:true},beat),/查哨.*文史館/);
d.gameState.getFlag=k=>k==='ARCHIVE_ROOM_ENTERED';
assert.match(d.taskGuide({evidenceSweep:true},beat),/電梯.*行政辦公室/);
assert.equal(ROUTE_STEPS.LI_RETURN_DUTY_2117.zoneId,ROUTE_STEPS.LI_ER_2005.zoneId);
d.step='LI_RETURN_DUTY_2117';
for(const i of [0,1]){
  d.beatIndex=i;
  assert.equal(d.bindingFor().auto,true);
}
d.step='B2';d.worldRouter.activeZoneId='b2_archive';
assert.match(d.taskGuide({id:'B2_ARCHIVE_TERMINAL'},beat),/黑底綠字/);
d.step='M6';d.worldRouter.activeZoneId='first_campus_3f';d.awaitingZone='phantom_6f';
assert.match(d.taskGuide({},beat),/四樓值班室/);
d.step='LI_ER_2005';d.worldRouter.activeZoneId='first_campus_4f';d.awaitingZone='first_campus_2f';
assert.doesNotMatch(d.taskGuide({},beat),/刷卡回護理站/);
d.step='M1';d.awaitingZone=null;d.worldRouter.activeZoneId='first_campus_3f';
assert.match(d.taskGuide({id:'316_PHONE'},beat),/桌燈/);
assert.equal(d.matchesBinding({id:'302_CODE_BOARD'}),false);
for(const step of ['LI_2117_PATROL','ZHOU_2117_RETURN']){
  d.step=step;
  assert.equal(d.matchesBinding({id:'302_CODE_BOARD'}),true);
  assert.equal(d.matchesBinding({id:'GUARD_SIGN_2117'}),true);
  assert.match(d.taskGuide(d.bindingFor(),beat),/電梯.*聯絡/);
}
d.worldRouter.activeZoneId='first_campus_8f';d.awaitingZone='phantom_6f';
assert.match(d.taskGuide({},beat),/四樓值班室/);
d.worldRouter.activeZoneId='b2_archive';d.awaitingZone='first_campus_3f';
assert.match(d.taskGuide({},beat),/EXIT.*按 E 離開.*無法返回/);
assert.doesNotMatch(d.taskGuide({},beat),/開門.*再按/);
assert.match(d.taskGuide({id:'B2_FINAL_TERMINAL'},beat),/右轉.*黃線.*覆核室/);
d.awaitingZone=null;
assert.match(d.taskGuide({id:'FLOOR6_STETHOSCOPE_SEARCH'},beat),/托盤/);
d.step='CHEN_4F_DESTINATION_CHECK';
assert.match(d.taskGuide({id:'BED33_409_SEALED'},beat),/藥車.*409/);
d.step='ZHANG_4F_WITNESS_RETURN';
d.manager.currentIdentity='ZHANG';assert(d.bindingFor().auto);
d.step='M2';d.beatIndex=0;
assert(d.matchesBinding({id:'408C_PATIENT'}));assert(d.matchesBinding({id:'408C_BED_PLAQUE'}));
d.beatIndex=1;assert(!d.matchesBinding({id:'408C_PATIENT'}));
d.step='M9';
assert.match(d.taskGuide(d.bindingFor(),beat),/黑底綠字/);
let redirect;
d.uiManager={showSubtitle:(_,text)=>redirect=text};
d.bindingFor=()=>({id:'BED33_ASSIGNMENT'});
assert.equal(d.handleInteract({id:'IDENTITY_4F_NURSE_STATION'}),true);
assert.match(redirect,/醫囑單/);
delete d.bindingFor;
for(const role of ['LI','ZHOU','ZHANG','CHEN']){
  d.manager.currentIdentity=role;
  d.step=role==='ZHANG'?'ZHANG_OPEN_4F':'M2';d.beatIndex=0;
  assert.ok(d.matchesBinding({id:'WARD_CALL_QL32'}));
  d.step='M2';d.beatIndex=role==='ZHANG'?0:1;
  assert.equal(d.matchesBinding({id:'WARD_CALL_QL32'}),false);
}
for(const role of ['CHEN','ZHOU','LI','ZHANG']){
 let talked=0;
 const ward=Object.assign(Object.create(IdentityRouteDirector.prototype),{step:'M4',beatIndex:0,manager:{currentIdentity:role},
   worldRouter:{activeZoneId:'second_campus_5f'},beats:[{lines:[]}],inspect(){talked++;this.beatIndex++;}});
 ward.meetWardNurse('second_ward');
 assert.equal(talked,0);
 ward.meetWardNurse('second_ward_inner');
 ward.meetWardNurse('second_ward_glass');
 assert.equal(talked,1);
 assert.match(ward.beats[0].lines[0].text,/刷卡/);
}
console.log('PASS directions, door order, cross-campus lift, bedside transfer and ER phone');
