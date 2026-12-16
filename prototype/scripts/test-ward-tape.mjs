import assert from 'node:assert/strict';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {IdentityRouteDirector} from '../src/story/IdentityRouteDirector.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {people} from '../src/story/NightInterviews.js';
import {conversation,settleWitness,arrivalMode,files} from '../src/story/WardWitnesses.js';
import {answerCup,wardStop,wardScene,recordStop,reviewDossier,fileReview,wardOutcome,rules} from '../src/story/WardTape.js';

const roles=['ZHANG','LI','ZHOU','CHEN'];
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
 assert.deepEqual(stops,['ring','mother','order',undefined,'board']);
 assert.equal(ward.at(-2).completeFlag,'BED33_RESOLVED');
 assert.equal(ward.at(-1).id,'IDENTITY_4F_CLINICAL_CART');
 const b2=bindings('B2');
 assert.deepEqual(b2.map(b=>b.completeFlag),[undefined,'B2_FIRE_RECAP_SEEN','B2_REVIEW_FILED']);
 assert.equal(b2[2].id,'B2_FINAL_TERMINAL');
 assert(b2[2].passthrough);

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
   const result=fileReview(game,send);
   assert.equal(run.wardTape.reopened,send&&report.corroborated);
   assert.match(result,!send?/保管/:report.corroborated?/併查/:/旁證不足/);
   const outcome=wardOutcome(run);
   assert(outcome.ending.includes(result));
   assert.match(outcome.ending,board?/紅字/:/沒有床號/);
   assert.match(outcome.guard,ring?/別回話/:/電梯/);
   assert.match(outcome.reply,mother?/昨天出院/:/杯把/);
   assert(game.completeRouteStep('B2'));
   const restored=new IdentityManager(db);
   assert.equal(restored.currentRouteStep,'M9');
   assert.deepEqual(wardOutcome(restored.runSave),outcome);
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
 assert.equal(new IdentityManager(old).currentRouteStep,m.route.at(-2),'legacy follow-up must survive');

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
 const scene={manager:m,step:'B2',worldRouter:{},beats:getIdentityRouteScene('B2','ZHANG'),placeBeat(){},renderObjective(){}};
 await IdentityRouteDirector.prototype.onArriveTargetZone.call(scene);
 const after=wardOutcome(m.runSave);
 assert(scene.beats[0].lines.some(l=>l.text===after.backup.text));
 assert(after.ending.includes(p.name));
 assert.match(fileReview(m,true),/併查/);
 // A reload before closing the filed receipt must not strand the player behind the one-way exit.
 const flags={};
 const resume={...scene,manager:new IdentityManager(db),beats:getIdentityRouteScene('B2','ZHANG'),
   gameState:{setFlag:(key,value)=>{flags[key]=value;}}};
 await IdentityRouteDirector.prototype.onArriveTargetZone.call(resume);
 assert.equal(flags.B2_FIRE_RECAP_SEEN,true);
 assert.equal(flags.B2_REVIEW_FILED,true);
 assert(resume.manager.completeRouteStep('B2'));
 assert.equal(resume.manager.currentRouteStep,'M9');
 speakers.add(after.backup.speaker);
}
assert.equal(speakers.size,7);
console.log('PASS 4 roles, '+paths+' ward and review paths, 7 B2 witnesses, evidence, legacy saves and M9');
