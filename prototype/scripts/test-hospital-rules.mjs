import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {induction,shiftChapter,fileChalk,chalkEnding} from '../src/story/ShiftStory.js';
import {fileReview,reviewDossier,wardOutcome,recordStop,wardScene,wardLead,wardStop} from '../src/story/WardTape.js';
const director=readFileSync('src/story/IdentityRouteDirector.js','utf8');
assert.doesNotMatch(director,/await onWardFloor\(/,'A routine round must never open the optional 404 story.');
assert.doesNotMatch(director,/step==='M2'&&this.manager.runSave.wardTape/,'Optional findings cannot complete a shift.');
const main=readFileSync('src/main.js','utf8');
assert.doesNotMatch(main,/\?mode=explore/);
assert.match(main,/get\('mode'\)==='explore'/);
assert.match(main,/get\('mode'\)!=='linear'/);
assert.equal(induction.length,5);
assert.doesNotMatch(induction.flat().join(''),/主線|支線|逃離|輪迴/);
for(const role of ['LI','ZHOU','ZHANG','CHEN']){
 const m=IdentityManager.createForTest(role),run=m.runSave;
 let revealed=false;
 for(const step of m.route){
   assert.equal(shiftChapter(run,step).revealed,revealed);
   if(step==='B2')break;
   assert(m.completeRouteStep(step));
   if(step==='M2')revealed=true;
 }
 assert(m.enterB2());
 assert.doesNotMatch(reviewDossier(run).body,/小滿|2018|404|林主任/);
 assert.doesNotMatch(fileReview(m,false),/小滿|2018|404|林主任/);
 assert.equal(wardOutcome(run),null);
 assert(m.completeRouteStep('B2'));
 // B2 is not the last floor of every night. The rest of the route follows it, then the sign-out.
 const after=m.route.slice(m.route.indexOf('B2')+1);
 assert.equal(after.at(-1),'M9');
 for(const step of after.slice(0,-1)){assert.equal(m.currentRouteStep,step);assert(m.completeRouteStep(step));}
 assert.equal(m.currentRouteStep,'M9');
 assert(m.commitM9(role).ok);
}
console.log('Four identity-only cases reach the name decision without taking a 404 case.');
import {secretaryReply} from '../src/story/Administration.js';
import {violations,shiftWarning} from '../src/story/ShiftWarning.js';
import {notesFor,recordNote} from '../src/story/CaseNotes.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {wardReply} from '../src/story/WardReply.js';
import {conversation} from '../src/story/WardWitnesses.js';
import {IdentityRouteDirector} from '../src/story/IdentityRouteDirector.js';
import {galleryRules,galleryReminder,galleryCarbon,legendLead,noteRule,resolveMark,ruleEnding,annieStory,bloodRule} from '../src/story/HospitalRules.js';
import {glassInSight,wardWindows,facingAnnie,ruleSightings} from '../src/art/RuleSightings.js';
import {WorldRouter} from '../src/world/WorldRouter.js';
import {Scene,Group,Box3,Vector3,PerspectiveCamera,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three';
for(const [id,[rule,body,keep,breakIt,safe,unsafe]] of Object.entries(galleryRules)){
 assert(rule&&body&&keep&&breakIt&&safe&&unsafe);
 for(const obey of [true,false]){
   const m=IdentityManager.createForTest('ZHOU'),run=m.runSave,step=m.currentRouteStep;
   assert(galleryReminder(id,run).includes(rule));
   noteRule(m,'gallery:'+id,rule+'　'+(obey?safe:unsafe),obey);
   assert(galleryReminder(id,run).includes(obey?'已核對':'已違反'));
   assert(galleryCarbon(run.evidence).includes(rule));
   assert(reviewDossier(run).body.includes(obey?'作者':'紅手印'));
   assert(ruleEnding(run.evidence).includes(obey?'親手簽收':'玻璃'));
   assert(!noteRule(m,'gallery:'+id,'duplicate',!obey));
   assert.equal(m.currentRouteStep,step);
 }
}
const clues=new Set();
for(const role of ['LI','ZHOU','ZHANG','CHEN']){
 const m=IdentityManager.createForTest(role),start=m.currentRouteStep;
 const run=m.runSave;
 assert.equal(notesFor(m).length,0);
 for(const [id,key] of [['WARD_CALL_QL32','ring'],['408C_PATIENT','mother'],['BED33_409_SEALED','order'],['BED33_BOARD','board']]){
   assert.equal(wardLead(run).stop,key);
   assert.equal(wardStop(run,{id:'316_PHONE'}),undefined);
   assert.equal(wardStop(run,{id}),key);
   recordStop(m,key,wardScene(key,run).options[0]);
   assert.equal(wardStop(run,{id}),undefined);
   assert.equal(m.currentRouteStep,start);
 }
 assert(!wardLead(run));
 // The optional round never writes on the sheet he signs with. The route does.
 assert.equal(notesFor(m).length,0);
 assert(m.completeRouteStep(start));
 const written=m.route.flatMap(step=>getIdentityRouteScene(step,role)).flatMap(beat=>beat.play).find(item=>item.note);
 assert(recordNote(m,written.note));
 assert.equal(notesFor(m).length,1);
 assert(!recordNote(m,written.note),'the same note is not written twice');
 for(const keep of [true,false]){
   const db={getItem(){return this.json},setItem(k,v){this.json=v}};
   const game=IdentityManager.createForTest(role,db);
   noteRule(game,'glass',bloodRule);
   const resumed=new IdentityManager(db),e=resumed.runSave.evidence;
   assert.match(legendLead(resumed.runSave,'first_campus_3f',{patrolAnnie:{visible:true,userData:{storyLocation:'HISTORY_ENTRANCE'}}}),/文史館門口/);
   assert.match(legendLead(resumed.runSave,'second_campus_5f'),/儲藏室/);
   noteRule(resumed,'gallery:first_campus_3f','第三把鑰匙',keep);
   const {clue,tell,body}=annieStory(role,e);
   assert.match(body,keep?/未還/:/替你開門/);
   clues.add(clue);
   noteRule(resumed,'annie',keep?clue:tell,keep);
   assert(!noteRule(resumed,'annie','duplicate',!keep));
   // 408C has heard it through the wall. He says so when his bell is pressed again.
   const said=[],calls=[];
   const press=()=>wardReply('408C',resumed,{showDialogue:lines=>said.push(...lines),showSubtitle:(_,text)=>said.push({text}),
     openStoryChoice:form=>{calls.push(form);},onTerminalClose(){}},{readCall(){}},{enabled:true},{playIntercomBurst(){},playGlassTaps(){}});
   press();
   assert.equal(said.length,0,'the bell is answered first');
   calls[0].onPrimary();said.length=0;
   const before=resumed.currentRouteStep;
   press();
   assert.equal(calls.length,1,'the call is not asked twice');
   assert.equal(said.at(-1).speaker,'408C 病人');
   assert.match(said.at(-1).text,keep?/拓的手印/:/人偶說的姓/);
   assert.equal(resumed.currentRouteStep,before);
   assert(!legendLead(resumed.runSave,'skybridge'));
   assert.match(conversation('first_campus_4f',resumed.runSave).opening,keep?/掌印/:/姓/);
   assert.equal(reviewDossier(resumed.runSave).corroborated,keep);
   assert.equal(reviewDossier(resumed.runSave).body.includes(clue),keep);
   fileReview(resumed,true);
   assert.equal(resumed.runSave.wardTape.reopened,keep);
   assert(!noteRule(resumed,'trail','too late'));
   assert.match(ruleEnding(e),keep?/血漬/:/我的姓/);
 }
}
assert.equal(clues.size,4);
for(const kind of ['child','shadow','trail'])for(const ok of [false,true]){
 const m=IdentityManager.createForTest('ZHANG');
 assert(resolveMark(m,kind,ok,!ok));
 assert.equal(m.runSave.evidence['rule:'+kind].category,ok?'witness':'route');
 assert(ruleEnding(m.runSave.evidence));
 assert(!resolveMark(m,kind,!ok,ok));
}
// Looking back on the bridge costs a scratch at most. It must not end a shift.
let asked=0;
for(const role of ['LI','ZHOU','ZHANG','CHEN'])for(const round of [1,2,3,4])for(const beat of getIdentityRouteScene('M5',role,{round})){
 for(const {choice} of beat.play.filter(item=>/LOOKED_BACK/.test(item.choice?.flag))){
   asked++;
   assert.equal(choice.options.length,2);
   for(const option of choice.options){
     assert(option.text&&option.value&&!option.fail,role+' '+option.text);
     assert((option.scar||0)<=1);
     assert(option.then.length,'both answers are played out');
   }
 }
}
assert(asked>=2,'the question is still asked on the bridge');
// The real director, walked from the second campus to the middle of the bridge.
const {openAt,IDENTITY_ROUTES}=await import('./story/play.mjs');
for(const role of ['LI','ZHOU','ZHANG','CHEN']){
 const [step,index]=IDENTITY_ROUTES[role].flatMap(name=>getIdentityRouteScene(name,role).map((beat,i)=>[name,i,beat])).find(([,,beat])=>beat.bind?.bridge);
 const shift=await openAt(role,step,{beat:index}),{director,controller,manager,gameState,router,screen}=shift;
 router.activeZoneId='skybridge';director.awaitingZone=null;
 // Three long looks behind raise this flag in Skybridge.js. The route has no use for it.
 gameState.setFlag('BRIDGE_OVERRIDE_PENDING',true);
 for(const x of [20,33]){controller.position.x=x;director.update();}
 assert(!director.busy&&!screen.starts,role+' starts the scene without having come from the other side');
 controller.position.x=58;director.update();
 assert(!director.busy&&!screen.starts,role+' starts it at the far end');
 controller.position.x=33;director.update();
 await new Promise(done=>setTimeout(done,20));
 assert(director.busy||screen.starts,role+' cannot start the scene on the bridge');
 assert.equal(manager.currentRouteStep,step);
 assert(!manager.runSave.runEnded&&!shift.failures.length,role+' loses the shift for looking back');
}
// Scene fixtures only. No player, browser, travel input or running game.
const glass=new MeshBasicMaterial(),camera=new PerspectiveCamera();
const zone={gf:{materials:{glass}},zoneGroup:new Group(),colliders:[]};
const pane=new Mesh(new PlaneGeometry(4,2),glass);
pane.position.z=-3;zone.zoneGroup.add(pane);zone.zoneGroup.updateMatrixWorld();
const windows=wardWindows(zone);
assert.equal(glassInSight(zone,camera,windows).object,pane);
camera.position.x=1.98;
assert(!glassInSight(zone,camera,windows),'partial print at the edge');
camera.position.x=0;
const doll=zone.patrolAnnie=new Group(),head=new Group();
head.name='Annie_Head';doll.add(head);doll.position.z=-2;
assert(facingAnnie(zone,'first_campus_3f',camera));
zone.colliders.push(new Box3(new Vector3(-1,-1,-1),new Vector3(1,1,-.95)));
assert(!glassInSight(zone,camera,windows),'print through a wall');
assert(!facingAnnie(zone,'first_campus_3f',camera),'head behind a closed door');
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
const panel={};
global.document={getElementById:()=>panel,querySelector:()=>null,createElement:()=>({getContext:()=>context})};
const m=IdentityManager.createForTest('LI'),world={activeZoneId:'first_campus_3f',activeZoneInstance:zone};
const runtime=ruleSightings(m,world,camera,{}, {showSubtitle(){}},()=>{});
for(let i=0;i<25;i++)runtime.tick(.1,true);
assert(!m.runSave.evidence['rule:glass']);
zone.colliders=[];
for(let i=0;i<25;i++)runtime.tick(.1,true);
assert(m.runSave.evidence['rule:glass']);
assert.equal(runtime.action().stop,'annie');
assert.equal(zone.zoneGroup.children.filter(o=>o.name==='Annie_BloodPrint').length,1);
// A shared prompt fades. No marked prop takes precedence over an active mission.
const ctrl={currentInteractable:{id:'NIGHT_NOTE_first_campus_3f'}};
let mission=false;
const shared=ruleSightings(m,world,camera,ctrl,{},()=>{},()=>mission);
shared.tick(.8,true);assert(panel.hidden);
shared.tick(.8,true);assert.match(panel.textContent,/長按 E/);
shared.tick(6,true);assert(panel.hidden);
mission=true;assert.equal(shared.action(),undefined);
mission=false;ctrl.currentInteractable={id:'316_PHONE'};
assert.equal(shared.action(),undefined);

// Only distinct violations count. Re-loading and continuing the shift cannot repeat the visitor.
const store={getItem(){return this.json},setItem(k,v){this.json=v}};
const shift=IdentityManager.createForTest('LI',store),current=shift.currentRouteStep;
noteRule(shift,'glass',bloodRule);
resolveMark(shift,'shadow',false,false);
assert.equal(violations(shift.runSave),0);
resolveMark(shift,'trail',false,true);
assert.equal(shiftWarning(shift),'lights');
noteRule(shift,'gallery:first_campus_3f','答到');
assert.equal(shiftWarning(shift),'visit');
const saved=new IdentityManager(store);
assert.equal(violations(saved.runSave),2);
assert.equal(shiftWarning(saved),'lights');
const staff=()=>secretaryReply(saved,{getFlag:()=>false},'前往 316');
assert.match(staff(),/跳房子/);
assert.match(staff(),/值班表/);
assert.match(staff(),/前往 316/);
assert.equal(saved.currentRouteStep,current);
assert.equal(saved.runSave.completedStoryModules.length,0);
for(const choice of ['kept','broken']){
 const m=IdentityManager.createForTest('LI'),step=m.currentRouteStep;
 for(const key of ['ward','lobby','office']){
   assert.equal(chalkEnding(m.runSave.evidence),'');
   assert(fileChalk(m,key,choice));
   assert(!fileChalk(m,key,choice==='kept'?'broken':'kept'));
 }
 assert.match(chalkEnding(m.runSave.evidence),choice==='kept'?/空了一天/:/白袍/);
 assert.equal(violations(m.runSave),choice==='kept'?0:3);
 assert.equal(m.currentRouteStep,step);
 assert.deepEqual(m.runSave.completedStoryModules,[]);
 assert(m.completeRouteStep(step));
}
const streets=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_8f','skybridge','second_campus_5f'];
for(const floor of streets){
 const room=new WorldRouter(new Scene(),new PerspectiveCamera(),null).loadZone(floor);
 const panes=wardWindows(room);
 assert(panes.length,floor+' has no eligible glass');
}
console.log('PASS physical ward leads, 4 distinct Annie clues, saved choices, light, visibility, 7 glazed areas, B2 and epilogues');
