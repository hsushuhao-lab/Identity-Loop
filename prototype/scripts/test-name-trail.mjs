import assert from 'node:assert/strict';
import {IdentityManager,IDENTITY_PROFILES} from '../src/core/IdentityManager.js';
import {IDENTITY_ROUTES} from '../src/story/IdentityRoutes.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {portraitFor} from '../src/ui/DialoguePortrait.js';
import {redThread} from '../src/story/NameTrail.js';
import {notesFor,recordNote,requiredNotes} from '../src/story/CaseNotes.js';
import {answerKeepsake,readKeepsake,keepsakes} from '../src/story/XiaomanKeepsakes.js';
import {GuardCall,guardTopic} from '../src/story/GuardCall.js';
import {questionRoles,questionsFor,askWitness} from '../src/story/WitnessQuestions.js';
import {speakerRole} from '../src/ui/AskWitness.js';
import {SoundManager} from '../src/audio/SoundManager.js';

// Narrative descriptions, system notices and sound effects cannot answer.
const ambient=new Set(['現場','內心','值班醫師','電話','聲音','系統','316 連線回傳','316 舊資料終端','院內廣播','錄影帶標籤','傳真機','筆尖',
 // paper and screens read out on the page
 '紙條','便條','便條壓痕','門邊的便條','值班簿扉頁','班表第十四頁','分機表','桌墊底下的分機表','值勤簿','值勤簿 01:30','值勤簿 02:14','急診紀錄','四樓護理紀錄','紙本紀錄',
 '通報單','報修單','借用單','手圈','終端','316','監視器 02:16:54',
 // voices with nobody there to ask
 '錄音','沙啞男聲','門裡','聲音・玩家的嗓子','下午的聲音','他']);
const heard=new Set();
const cast=new Set();
for(const [role,steps] of Object.entries(IDENTITY_ROUTES)){
 for(const step of steps)for(const round of [1,2,3,4])for(const beat of getIdentityRouteScene(step,role,{round})){
   for(const {speaker} of beat.lines){
     heard.add(speaker);
     if(!speaker||ambient.has(speaker))continue;
     assert.notEqual(portraitFor(speaker),undefined,step+' missing portrait for '+speaker);
     assert(questionRoles.includes(speakerRole(speaker)),step+' missing response for '+speaker);
     cast.add(speaker);
   }
 }
}
// He is on the phone in three routes and at his desk in all four: one man, one face.
for(const line of ['王世榮','王世榮・電話','王世榮・分機'])assert.equal(portraitFor(line),'security/night-desk',line);
assert(['王世榮','林婉真','謝玉琴','劉志遠','趙志成','急診護理師'].every(name=>cast.has(name)));
for(const name of cast)assert(!['張守恆','李承禮','周啟文','陳柏勳'].some(own=>name.includes(own)),'none of the four answers as a witness: '+name);
console.log('PASS scene speakers across all routes,',cast.size,'dialogue labels with portraits and follow-ups');

for(const role of Object.keys(IDENTITY_PROFILES)){
 for(const variant of ['skip','ask','item','chalk']){
   let saved;
   const storage={getItem:()=>saved,setItem:(k,v)=>{saved=v}};
   let manager=IdentityManager.createForTest(role,storage);
   // The shift begins with an empty sheet and no thread. Nothing says who he is.
   assert.deepEqual(notesFor(manager),[]);
   assert.equal(redThread(manager.runSave),'');
   if(variant==='chalk'){
     manager.recordEvidence({id:'rule:chalk:office',category:'route'});
     assert.match(redThread(manager.runSave),/指印/);
     assert.match(questionsFor(manager.runSave,'admin')[1].reply,/替她簽/);
   }else if(variant!=='skip'){
     const fragments=new Set();
     for(const actor of ['clerk','admin','lin','watch']){
       const item=()=>readKeepsake(manager,actor).pages[0];
       if(variant==='item'){
         assert.match(item(),new RegExp(keepsakes[actor].person));
         assert(questionsFor(manager.runSave,actor).some(q=>q.id.endsWith(':object')));
       }
       assert(answerKeepsake(manager,actor,keepsakes[actor].right).correct);
       assert.equal(answerKeepsake(manager,actor,keepsakes[actor].right),undefined);
       assert(!item().includes('undefined'));
       fragments.add(redThread(manager.runSave));
       manager=new IdentityManager(storage);
       assert(questionsFor(manager.runSave,actor).some(q=>q.id.endsWith(':voice')));
     }
     assert.equal(fragments.size,4);
     assert.match(redThread(manager.runSave),/離院聯/);
   }
   assert.equal(manager.runSave.currentRouteStep,0);
   assert(!manager.runSave.runEnded);
   for(const step of manager.route){
     if(step==='M9')break;
     assert.equal(manager.currentRouteStep,step);
     assert(manager.completeRouteStep(step));
   }
   manager=new IdentityManager(storage);
   assert.equal(manager.currentRouteStep,'M9');
   // What he signs with is on the sheet, whichever way he went. It never names him,
   // and 小滿's thread stays what the hand remembers: no name in it at all.
   for(const note of requiredNotes(role))recordNote(manager,note.id);
   const sheet=notesFor(manager),thread=redThread(manager.runSave);
   assert.deepEqual(new Set(requiredNotes(role).map(note=>note.id)),new Set(sheet.map(note=>note.id)));
   assert(!sheet.some(note=>note.text.includes(IDENTITY_PROFILES[role].name)||note.text.includes(IDENTITY_PROFILES[role].employeeId)));
   assert.equal(!!thread,variant!=='skip');
   for(const {name,employeeId} of Object.values(IDENTITY_PROFILES))assert(!thread.includes(name)&&!thread.includes(employeeId));
   assert.equal(manager.commitM9(role).type,'GOOD_END');
   assert(manager.runSave.runEnded);
 }
}
console.log('PASS four roles × skip, chalk-first, witness-first and item-first through saved name selection');
for(const role of questionRoles){
 let saved;
 const storage={getItem:()=>saved,setItem:(k,v)=>{saved=v}};
 const manager=IdentityManager.createForTest('ZHANG',storage);
 const a=questionsFor(manager.runSave,role)[0];
 assert.equal(askWitness(manager,role,a),a.reply);
 const reload=new IdentityManager(storage);
 const b=questionsFor(reload.runSave,role)[0];
 assert.notEqual(a.reply,b.reply);
 assert.notEqual(a.label,b.label);
 assert.equal(askWitness(reload,role,a),undefined);
 assert.equal(askWitness(reload,role,b),b.reply);
 assert(!reload.runSave.evidence[b.id].visibleText.includes('undefined'));
 assert.equal(reload.runSave.currentRouteStep,0);
}
for(const [name,id] of [['404 A 床病人','bed-404'],['林佩文','admin'],['陳國安','log'],['趙志成','watch'],['王世榮','security'],['安妮','annie']])assert.equal(speakerRole(name),id);
for(const [actor,one,two] of [['lin','ally:lin','silence:lin'],['bed-504b','promise:boat','promise:sun']]){
 const answer=k=>questionsFor({evidence:{[k]:{}}},actor)[1].reply;
 assert.notEqual(answer(one),answer(two));
}
console.log('PASS saved follow-ups for',questionRoles.length,'roles, promises and conflicting testimony');
const sound=new SoundManager();
let pairs=0;
sound.playPhoneRingPattern=()=>{pairs++};
const run={evidence:{}};
const item={type:'keepsake',keeper:'admin'};
const topic=guardTopic(run,item);
assert(!guardTopic(run,{id:'DUTY_PHONE'}));
assert(!guardTopic({evidence:{'rule:keepsake:admin':{}}},item));
assert(!guardTopic({evidence:{},runEnded:true},item));
assert.notEqual(guardTopic(run,{id:'404A_PATIENT'}).text,topic.text);
for(const mode of ['decline','accept','timeout','leave','desk','modal','walk']){
 let display;
 const g=new GuardCall(sound,c=>{display=c;});
 const update=(t,z='3F',near=topic,active=true)=>g.update(t,z,near,active);
 try{
   update(0);update(500);
   assert(!display);
   update(760);
   assert.equal(sound.phoneRingOwner,'guard');
   assert(display&&!display.answered);
   if(mode==='desk'){
     sound.startPhoneRing();update(1100);
     assert.equal(sound.phoneRingOwner,'desk');
     assert(sound.phoneRingActive);
   }else if(mode==='leave')update(1100,'4F');
   else if(mode==='walk')update(3000,'3F',null);
   else if(mode==='modal')update(1100,'3F',topic,false);
   else if(mode==='timeout')update(9760);
   else{
     g.respond(mode==='accept',1200);
     if(mode==='accept'){
       assert(display.answered);
       assert(!sound.phoneRingActive);
       update(11200);
     }
   }
   assert(!display);
   sound.stopPhoneRing();
   update(60000);update(61000);
   assert(!display);
 }finally{sound.stopPhoneRing();}
}
assert.equal(pairs,8);
assert.equal(sound.phoneRingTimer,null);
console.log('PASS guard extension, ignored calls, floor changes, desk priority, cancellation and single ring owner');
