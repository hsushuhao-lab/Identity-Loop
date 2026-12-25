import assert from 'node:assert/strict';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {IdentityRouteDirector} from '../src/story/IdentityRouteDirector.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {people} from '../src/story/NightInterviews.js';
import {conversation,settleWitness,arrivalMode,files} from '../src/story/WardWitnesses.js';
import {answerCup,wardStop,wardScene,recordStop,reviewDossier,fileReview,wardOutcome,rules} from '../src/story/WardTape.js';
import {SIDE_IDS,basementVoices,guardRemarks,playSide,sideCaseReady,sideOffers} from '../src/story/SideReplies.js';
import {ruleSightings} from '../src/art/RuleSightings.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {Scene,PerspectiveCamera} from 'three';

const roles=['ZHANG','LI','ZHOU','CHEN'];
const paint=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
global.document={getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({getContext:()=>paint,style:{},append(){}})};
const floor4=new WorldRouter(new Scene(),new PerspectiveCamera(),null).loadZone('first_campus_4f');
const bedBoard=floor4.interactables.find(o=>o.userData?.id==='BED33_BOARD');
/** Sits down at the review desk the way the game does. free: the main story is done with it. */
async function atDesk(manager,{free=true,send=true}={}){
 const heard=[];let filed='';
 const offers=sideOffers({run:manager.runSave,step:manager.currentRouteStep,zone:'b2_archive',past:()=>free,current:()=>!free});
 const offer=offers.find(item=>item.id===SIDE_IDS.desk);
 if(offer)await playSide(offer.kind,{manager,ui:{showDialogue(lines,then){heard.push(...lines);then?.();}},review:async()=>{filed=fileReview(manager,send);}});
 return {answered:!!offer,heard,filed};
}
const traces=new Set(),speakers=new Set();
const findings={ZHANG:/409-A.*左手/,LI:/行政室/,ZHOU:/照片/,CHEN:/車次/};
const storage=()=>({setItem(k,v){this.json=v;},getItem(){return this.json;}});
const has=(m,stop,key)=>wardScene(stop,m.runSave).options.some(([,change])=>change[key]);
function choose(m,stop,index){
 const scene=wardScene(stop,m.runSave),choice=scene.options[index];
 assert(scene.body&&scene.title&&choice,stop);
 assert(!/4B/.test(scene.body+scene.title));
 const response=recordStop(m,stop,choice);
 assert(m.runSave.evidence['4b:'+stop].visibleText.includes(response));
}
function toB2(m){
 for(const step of m.route){
   if(step==='B2')break;
   assert(m.completeRouteStep(step),step);
 }
 assert.equal(m.currentRouteStep,'B2');
}
assert.equal(rules.length,8);
assert(rules.some(rule=>rule.includes('408C')&&rule.includes('二短一長')));
{
 const db=storage(),m=IdentityManager.createForTest('LI',db),step=m.currentRouteStep;
 assert(!answerCup(m,['long','short','short']));
 assert(!m.runSave.evidence['4b:cup']);
 assert(answerCup(m,['short','short','long']));
 const restored=new IdentityManager(db);
 assert.equal(restored.currentRouteStep,step);
 assert.match(reviewDossier(restored.runSave).body,/杯底的床號是 404/);
}
let paths=0;
for(const role of roles){
 const m=IdentityManager.createForTest(role);
 const bindings=step=>{
   const beats=getIdentityRouteScene(step,role);
   return beats.map((_,beatIndex)=>IdentityRouteDirector.prototype.bindingFor.call({manager:m,step,beatIndex,beats}));
 };
 const ward=bindings('M2');
 if(role==='ZHANG')ward.unshift(bindings('ZHANG_OPEN_4F')[0]);
 const field=IdentityManager.createForTest(role);
 const stops=ward.map(b=>{
   const stop=wardStop(field.runSave,b);
   if(stop)choose(field,stop,0);
   return stop;
 });
 // The route itself passes three of the four. The script checks the cart at the station
 // together with the order, and Zhou never asks for the order at all.
 assert.deepEqual(stops,['ring','mother','order',undefined].slice(0,role==='ZHOU'?3:4));
 if(role!=='ZHOU')assert.equal(ward.at(-1).id,'BED33_ASSIGNMENT');
 // The fourth is on the wall of the real station, and one press opens it.
 assert.equal(bedBoard.userData.interactable,true);
 assert.equal(wardStop(field.runSave,bedBoard.userData),'board');
 const aimed=ruleSightings(field,{activeZoneId:'first_campus_4f',activeZoneInstance:floor4},new PerspectiveCamera(),{currentInteractable:bedBoard.userData},{},()=>{}).action();
 assert.deepEqual([aimed.stop,aimed.direct],['board',true]);
 choose(field,'board',0);
 assert.equal(field.runSave.wardTape.stage,'done');
 // B2: the main story reads at the review desk first. Until it has, the desk is not free.
 const b2=getIdentityRouteScene('B2',role),desk=b2.findIndex(beat=>beat.bind.ids?.includes('B2_FINAL_TERMINAL'));
 assert(desk>0);
 assert.equal(SIDE_IDS.desk,'B2_FINAL_TERMINAL');

 // Exercise each choice on the optional ward stops without optional witnesses.
 for(const ring of [0,1])for(const mother of [0,1])for(const order of [0,1,2])
 for(const board of [0,1])for(const send of [true,false]){
   const db=storage(),game=IdentityManager.createForTest(role,db);
   choose(game,'ring',ring);
   assert.match(wardScene('mother',game.runSave).body,ring?/床底下/:/錄音/);
   assert(!has(game,'mother','family'));
   choose(game,'mother',mother);
   const scene=wardScene('order',game.runSave);
   traces.add(scene.options[0][0]);
   assert.match(scene.body,mother?/昨天你也/:/杯把/);
   choose(game,'order',order);
   assert(!has(game,'board','erased'));
   choose(game,'board',board);
   const run=game.runSave;
   const report=reviewDossier(run);
   assert.match(report.body,/1998.*2018/);
   assert.match(report.body,findings[role]);
   assert.equal(report.corroborated,ring===0&&order===0);
   assert.equal(report.body.includes('副署是我的筆跡'),order===2);
   toB2(game);
   assert(game.enterB2());
   assert.equal(game.commitM9(role).reason,'M9_NOT_ACTIVE');
   assert.deepEqual(await atDesk(game,{free:false}),{answered:false,heard:[],filed:''},'the main story has the desk first');
   const visit=await atDesk(game,{send}),result=visit.filed;
   assert(visit.answered&&result);
   assert.equal(visit.heard.at(-1).text,'「'+wardOutcome(run).reply+'」','the family answers before the papers are opened');
   assert.equal((await atDesk(game)).answered,false,'filed once');
   assert.equal(run.wardTape.reopened,send&&report.corroborated);
   assert.match(result,!send?/保管/:report.corroborated?/併查/:/旁證不足/);
   const outcome=wardOutcome(run);
   assert(outcome.ending.includes(result));
   assert.match(outcome.ending,board?/紅字/:/沒有床號/);
   assert.match(outcome.guard,ring?/別回話/:/電梯/);
   assert(guardRemarks(run).some(line=>line.speaker==='王世榮'&&line.text==='「'+outcome.guard+'」'),'the guard passes it on');
   assert.match(outcome.reply,mother?/昨天出院/:/杯把/);
   assert(game.completeRouteStep('B2'));
   const restored=new IdentityManager(db);
   assert.equal(restored.currentRouteStep,game.route[game.route.indexOf('B2')+1],'filing a side case skips nothing');
   assert.deepEqual(wardOutcome(restored.runSave),outcome);
   while(restored.currentRouteStep!=='M9')assert(restored.completeRouteStep(restored.currentRouteStep));
   assert.equal(restored.commitM9(role).type,'GOOD_END');
   paths++;
 }

 const old=storage(),legacy=IdentityManager.createForTest(role,old);
 legacy.runSave.wardTape={stage:'under',blue:true,mother:'search'};
 legacy.save();
 const resumed=new IdentityManager(old);
 assert.deepEqual(resumed.runSave.wardTape,legacy.runSave.wardTape);
 choose(resumed,'board',0);
 assert.match(wardOutcome(resumed.runSave).guard,/別回話/);
 toB2(resumed);
 assert(resumed.completeRouteStep('B2'));
 assert.equal(new IdentityManager(old).currentRouteStep,m.route[m.route.indexOf('B2')+1],'legacy follow-up must survive');

 // Without audio or witnesses, only a matched pair of exhibits proves the case.
 for(const id of ['archive:copy','archive:stamp']){
   assert(!reviewDossier(m.runSave).corroborated);
   m.recordEvidence({id});
 }
 assert(reviewDossier(m.runSave).corroborated);
 assert.match(reviewDossier(m.runSave).body,/底聯[\s\S]*出院章/);
}
assert.equal(traces.size,4);

for(const seed of [0,128])for(const action of [0,1]){
 const m=IdentityManager.createForTest('LI');
 m.runSave.runSeed=seed;
 assert.match(wardScene('lift',m.runSave).title,seed?/藍袖/:/綠色/);
 choose(m,'lift',action);
 assert.equal(m.runSave.wardTape.wrong,seed?!!action:!action);
 choose(m,'news',action);
 assert(has(m,'mother','family'));
 choose(m,'mother',2);
 assert(reviewDossier(m.runSave).corroborated);
 choose(m,'cooler',action);
 assert(has(m,'board','erased'));
 choose(m,'board',0);
 assert.match(wardOutcome(m.runSave).ending,m.runSave.wardTape.wrong||action?/兩張/:/下班卡/);
}
for(const board of [0,1]){
 const m=IdentityManager.createForTest('ZHOU');
 choose(m,'board',board);
 choose(m,'cooler',0);
 assert.equal(!!m.runSave.wardTape.erased,!board,'a late swab cannot restore smeared ink');
}
for(const [index,zone] of Object.keys(people).entries()){
 const db=storage(),m=IdentityManager.createForTest('ZHANG',db);
 const p=conversation(zone,m.runSave);
 assert.equal(arrivalMode(7<<(index*3),index,true),'startle');
 assert.equal(arrivalMode(7<<(index*3),index,false),'late');
 assert.equal(arrivalMode(0,index,true),'fixed');
 settleWitness(p,'silence',m);
 const can=answer=>conversation(zone,m.runSave).options.some(([,key])=>key===answer);
 assert(!can('ally'));
 for(const file in files)m.recordEvidence({id:'4b:'+file});
 assert(can('ally'));
 settleWitness(p,'ally',m);
 assert(!can('call'));
 choose(m,'order',2);
 choose(m,'board',0);
 assert(can('call'));
 assert(!reviewDossier(m.runSave).corroborated);
 m.runSave.wardTape.partner=p.id;
 assert(!can('call'));
 assert(reviewDossier(m.runSave).corroborated);
 toB2(m);
 // Arriving puts nothing of the side case into the main story's mouth.
 const scene={manager:m,step:'B2',worldRouter:{},beats:getIdentityRouteScene('B2','ZHANG'),placeBeat(){},renderObjective(){}};
 const script=JSON.stringify(scene.beats[0].lines);
 await IdentityRouteDirector.prototype.onArriveTargetZone.call(scene);
 assert.equal(JSON.stringify(scene.beats[0].lines),script);
 assert(m.runSave.b2Entered);
 const after=wardOutcome(m.runSave);
 assert(basementVoices(m.runSave).some(l=>l.text===after.backup.text&&l.speaker===after.backup.speaker));
 assert(after.ending.includes(p.name));
 const visit=await atDesk(m);
 assert(visit.heard.some(l=>l.text===after.backup.text));
 assert.match(visit.filed,/併查/);
 // A reload before closing the filed receipt must not strand the player behind the one-way exit.
 const resumed=new IdentityManager(db);
 assert.equal(sideCaseReady(resumed.runSave),false);
 assert.equal(resumed.currentRouteStep,'B2');
 assert(resumed.completeRouteStep('B2'));
 assert.equal(resumed.currentRouteStep,'ZHANG_3F_ARCHIVE');
 speakers.add(after.backup.speaker);
}
assert.equal(speakers.size,7);
// A shift without side business has an ordinary desk.
{
 const m=IdentityManager.createForTest('CHEN');toB2(m);m.enterB2();
 assert.equal(sideCaseReady(m.runSave),false);
 assert.equal((await atDesk(m)).answered,false);
 assert.deepEqual(guardRemarks(m.runSave),[]);
}
console.log('PASS 4 roles, '+paths+' ward and review paths, 7 B2 witnesses, evidence, legacy saves and M9');
