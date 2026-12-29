// The review desk in B2: it opens once the main story is done with it, takes what the
// player has, and changes nothing about the route. Four doctors, new shifts and old ones.
import assert from 'node:assert/strict';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {IdentityRouteDirector} from '../src/story/IdentityRouteDirector.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {people} from '../src/story/NightInterviews.js';
import {conversation,arrivalMode,backupVoice} from '../src/story/WardWitnesses.js';
import {reviewDossier,fileReview,archiveEnding} from '../src/story/WardTape.js';
import {DUTY,DUTY_TEXT} from '../src/story/DutyRules.js';
// The card and the wall of 316 show the same five.
const rules=[...DUTY.map(({text})=>text),DUTY_TEXT.foot];
import {SIDE_IDS,basementVoices,guardRemarks,playSide,sideCaseReady,sideOffers} from '../src/story/SideReplies.js';
import {ruleSightings} from '../src/art/RuleSightings.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {Scene,PerspectiveCamera} from 'three';

const roles=['ZHANG','LI','ZHOU','CHEN'];
const paint=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({getContext:()=>paint,style:{},append(){}})};
const floor4=new WorldRouter(new Scene(),new PerspectiveCamera(),null).loadZone('first_campus_4f');
const bedBoard=floor4.interactables.find(o=>o.userData?.id==='BED33_BOARD');
assert(!floor4.interactables.some(o=>o.userData?.type==='ward4b_file'));
/** Sits down at the review desk the way the game does. free: the main story is done with it. */
async function atDesk(manager,{free=true,send=true}={}){
 const heard=[];let filed='';
 const offers=sideOffers({run:manager.runSave,step:manager.currentRouteStep,zone:'b2_archive',past:()=>free,current:()=>!free});
 const offer=offers.find(item=>item.id===SIDE_IDS.desk);
 if(offer)await playSide(offer.kind,{manager,ui:{showDialogue(lines,then){heard.push(...lines);then?.();}},review:async()=>{filed=fileReview(manager,send);}});
 return {answered:!!offer,heard,filed};
}
const findings={ZHANG:/409-A.*左手/,LI:/行政室/,ZHOU:/照片/,CHEN:/車次/};
const storage=()=>({setItem(k,v){this.json=v;},getItem(){return this.json;}});
function toB2(m){
 for(const step of m.route){
   if(step==='B2')break;
   assert(m.completeRouteStep(step),step);
 }
 assert.equal(m.currentRouteStep,'B2');
}
// The rule sheet every card can open says what should have been done for 0217.
assert.equal(new Set(rules).size,rules.length);
for(const word of [/名字/,/本人/,/名單/,/點名/,/回頭/,/簽/])assert(rules.some(rule=>word.test(rule)),String(word));
assert.doesNotMatch(rules.join(''),/404|408C|貨梯|小滿|林主任|冰箱/);
let paths=0;
for(const role of roles){
 // Nothing on the route, the bed board included, opens a second story any more.
 const field=IdentityManager.createForTest(role);
 assert.equal(bedBoard.userData.interactable,true);
 assert.equal(ruleSightings(field,{activeZoneId:'first_campus_4f',activeZoneInstance:floor4},new PerspectiveCamera(),{currentInteractable:bedBoard.userData},{},()=>{}).action(),undefined);
 const b2=getIdentityRouteScene('B2',role),desk=b2.findIndex(beat=>beat.bind.ids?.includes('B2_FINAL_TERMINAL'));
 assert(desk>0);
 assert.equal(SIDE_IDS.desk,'B2_FINAL_TERMINAL');

 for(const exhibits of [[],['archive:copy'],['archive:stamp'],['archive:copy','archive:stamp']])for(const send of [true,false]){
   const db=storage(),game=IdentityManager.createForTest(role,db);
   toB2(game);
   assert(game.enterB2());
   for(const id of exhibits)game.recordEvidence({id,category:'route',visibleText:id});
   const run=game.runSave,report=reviewDossier(run),proven=exhibits.length===2;
   assert.match(report.body,/1998/);
   assert.match(report.body,findings[role]);
   assert.doesNotMatch(report.body,/2018|404|小滿|林主任/);
   assert.equal(report.corroborated,proven,'only a matched pair of exhibits proves the case');
   assert.equal(/底聯證明/.test(report.body),exhibits.includes('archive:copy'));
   assert.equal(/移交簿上的出院章/.test(report.body),exhibits.includes('archive:stamp'));
   assert.equal(game.commitM9(role).reason,'M9_NOT_ACTIVE');
   assert.deepEqual(await atDesk(game,{free:false}),{answered:false,heard:[],filed:''},'the main story has the desk first');
   const visit=await atDesk(game,{send});
   assert.equal(visit.answered,proven,'an ordinary shift has an ordinary desk');
   if(proven){
     assert.match(visit.filed,send?/複查/:/保管/);
     assert.equal(run.wardTape.reopened,send);
     assert.equal((await atDesk(game)).answered,false,'filed once');
     assert.equal(archiveEnding(run),visit.filed);
   }else assert.equal(archiveEnding(run),'');
   assert(!guardRemarks(run).some(line=>/四樓的家屬|報床號/.test(line.text)));
   assert(game.completeRouteStep('B2'));
   const restored=new IdentityManager(db);
   assert.equal(restored.currentRouteStep,game.route[game.route.indexOf('B2')+1],'filing a side case skips nothing');
   assert.equal(archiveEnding(restored.runSave),archiveEnding(run));
   while(restored.currentRouteStep!=='M9')assert(restored.completeRouteStep(restored.currentRouteStep));
   assert.equal(restored.commitM9(role).type,'GOOD_END');
   paths++;
 }

 const old=storage(),legacy=IdentityManager.createForTest(role,old);
 legacy.runSave.wardTape={stage:'under',blue:true,mother:'search'};
 legacy.save();
 const resumed=new IdentityManager(old);
 assert.deepEqual(resumed.runSave.wardTape,legacy.runSave.wardTape);
 toB2(resumed);
 assert(resumed.completeRouteStep('B2'));
 assert.equal(new IdentityManager(old).currentRouteStep,resumed.route[resumed.route.indexOf('B2')+1],'legacy follow-up must survive');
}
const speakers=new Set();
for(const [index,zone] of Object.keys(people).entries()){
 const db=storage(),m=IdentityManager.createForTest('ZHANG',db);
 const p=conversation(zone,m.runSave);
 assert.equal(arrivalMode(7<<(index*3),index,true),'startle');
 assert.equal(arrivalMode(7<<(index*3),index,false),'late');
 assert.equal(arrivalMode(0,index,true),'fixed');
 assert(!p.options.some(([,key])=>['ask','ally','silence','call'].includes(key)));
 // A shift in which this witness had already agreed to come down to B2.
 m.recordEvidence({id:'ally:'+p.id,category:'route',visibleText:p.name});
 assert(!reviewDossier(m.runSave).corroborated);
 m.runSave.wardTape={stage:'done',partner:p.id};
 assert.equal(conversation(zone,m.runSave).state,'B2 接應人');
 assert(reviewDossier(m.runSave).corroborated);
 toB2(m);
 // Arriving puts nothing of the side case into the main story's mouth.
 const scene={manager:m,step:'B2',worldRouter:{},beats:getIdentityRouteScene('B2','ZHANG'),placeBeat(){},renderObjective(){}};
 const script=JSON.stringify(scene.beats[0].lines);
 await IdentityRouteDirector.prototype.onArriveTargetZone.call(scene);
 assert.equal(JSON.stringify(scene.beats[0].lines),script);
 assert(m.runSave.b2Entered);
 const voice=backupVoice(m.runSave.wardTape);
 assert.equal(voice.speaker,p.name);
 const visit=await atDesk(m);
 assert(visit.answered);
 assert(visit.heard.some(line=>line.speaker===voice.speaker&&line.text===voice.text),'the promised witness speaks before the papers are opened');
 assert.match(visit.filed,/複查/);
 // A reload before closing the filed receipt must not strand the player behind the one-way exit.
 const resumed=new IdentityManager(db);
 assert.equal(sideCaseReady(resumed.runSave),false);
 assert.equal(resumed.currentRouteStep,'B2');
 assert(resumed.completeRouteStep('B2'));
 assert.equal(resumed.currentRouteStep,'ZHANG_3F_ARCHIVE');
 speakers.add(voice.speaker);
}
assert.equal(speakers.size,7);
assert.equal(backupVoice({partner:'nobody'}),null);
// A shift without side business has an ordinary desk.
{
 const m=IdentityManager.createForTest('CHEN');toB2(m);m.enterB2();
 assert.equal(sideCaseReady(m.runSave),false);
 assert.deepEqual(basementVoices(m.runSave),[]);
 assert.equal((await atDesk(m)).answered,false);
 assert.deepEqual(guardRemarks(m.runSave),[]);
}
console.log('PASS 4 roles, '+paths+' review paths, 7 promised witnesses, evidence, legacy saves and M9');
