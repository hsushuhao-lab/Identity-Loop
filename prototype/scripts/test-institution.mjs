// The house against the player: an order for an empty bed that somebody has to sign, a telephone that may not
// be the guard, and people who remember what was done. None of it can stop the shift.
// node scripts/test-institution.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
const node=()=>({style:{},append(){},addEventListener(type,fn){this['on'+type]=fn;},remove(){this.gone=true;}});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:tag=>tag==='canvas'?{getContext:()=>context,style:{}}:node(),body:{append(){}}};
const say=console.log;console.log=console.info=console.warn=()=>{};
const B=await import('../src/story/BedOrders.js'),G=await import('../src/story/GuardCalls.js'),M=await import('../src/story/TheyRemember.js'),{COMPUTERS,playOrder,sideOffers}=await import('../src/story/SideReplies.js');
const {IdentityManager}=await import('../src/core/IdentityManager.js'),{CANDIDATES}=await import('../src/story/CaseNotes.js'),{NightPhone,PHONE}=await import('../src/ui/NightPhone.js'),{speakerRole}=await import('../src/ui/AskWitness.js');
const {caseStatus}=await import('../src/story/CaseStatus.js'),{questionRoles}=await import('../src/story/WitnessQuestions.js');
const ROLES=['ZHANG','LI','ZHOU','CHEN'],pass=text=>say('PASS '+text),len=text=>[...text].length;
let json=null;const store={getItem:()=>json,setItem:(_,v)=>{json=v;}},shift=role=>{json=null;return IdentityManager.createForTest(role,store);};
const doc=readFileSync(new URL('../../docs/narrative-v3/shared.md',import.meta.url),'utf8');
const strings=v=>typeof v==='string'?[v]:Array.isArray(v)?v.flatMap(strings):v&&typeof v==='object'?Object.values(v).flatMap(strings):[];
const clean=(texts,most)=>{for(const text of texts){assert(!CANDIDATES.some(c=>text.includes(c.name)||text.includes(c.id)),'names a doctor: '+text);assert.doesNotMatch(text,/任務|選項|玩家|通關|結局/,text);assert(len(text)<=most,`${len(text)}: ${text}`);for(const line of text.split('\n'))assert(doc.includes(line),'not in the document: '+line);}};

// 1. The orders.
{
  clean([...B.ORDERS.flatMap(o=>[...o.body.split('\n'),...o.signed.map(x=>x[1]),...o.refused.map(x=>x[1])]),...B.STANDING,...B.CALLED.filter(Boolean).map(c=>c.text),...Object.values(B.BAND.text)],62);
  assert.equal(B.ORDERS.length,4);for(const o of B.ORDERS)assert.match(o.body,/409-A/);for(const o of B.ORDERS.slice(0,3))assert.match(o.body,/空床/);assert.doesNotMatch(B.ORDERS[3].body,/空床/);
  for(const role of ROLES)for(const how of [true,false,null]){
    let m=shift(role);const met=[],called=[],status=()=>JSON.stringify(caseStatus(m));let steps=0;
    assert.equal(B.standingText(m.runSave),'夜班醫師　值勤中');assert.equal(B.bandText(m.runSave),'');
    while(m.currentRouteStep!=='M9'){
      if(B.closeLate(m))met.push('late');
      const due=B.dueOrder(m);
      if(due&&how!==null){const before=status();met.push(due.id);const answer=B.answerOrder(m,due.id,how);assert(answer.length>=2);assert.equal(B.answerOrder(m,due.id,!how),null,'answered once');assert.equal(status(),before,'it is no evidence for 04:09');assert.equal(B.dueOrder(m),null);}
      const word=B.calledNow(m);if(word)called.push(word);assert.equal(B.calledNow(m),null,'said once');
      m=new IdentityManager(store);assert(m.completeRouteStep(m.currentRouteStep),'the shift goes on');steps++;
    }
    assert.equal(B.dueOrder(m),null,'nothing waits at the end');
    if(how===null){assert.equal(met.filter(x=>x==='late').length,3,role+' '+met);assert.equal(B.standing(m.runSave),3);continue;}
    assert.deepEqual(met,['o1','o2','o3','o4'],role);
    assert.equal(B.standing(m.runSave),how?2:4);assert.equal(called.length,how?1:4);assert.equal(B.standingText(m.runSave),how?'來賓　身分不詳':'不詳男　待日間確認');
    assert(B.bandText(m.runSave));assert(steps>=14);
  }
  const m=shift('LI');m.runSave.orders='x';assert.equal(B.standing(m.runSave),0);m.runSave.orders={o1:'signed'};assert.equal(B.standing(m.runSave),0);m.runSave.orders={o2:'refused'};assert.equal(B.standing(m.runSave),1);assert(B.bandText(m.runSave));
}
pass('four orders for an empty bed on every route; signing costs somebody else, refusing costs the name, and the last one is the player');

// 2. They wait on real computers, never on one the route is about to use.
{
  const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c);
  for(const [zoneId,ids] of Object.entries(COMPUTERS)){const zone=router.loadZone(zoneId);for(const id of ids)assert(zone.interactables.some(o=>(o.userData||o).id===id),zoneId+' '+id);}
  const m=shift('LI'),where={run:m.runSave,step:'M4',zone:'first_campus_2f',past:()=>false,order:B.ORDERS[1]};
  assert.deepEqual(sideOffers({...where,current:()=>false}).map(o=>[o.id,o.kind]),[['ER_NURSE_COMPUTERS','order']]);
  assert.equal(sideOffers({...where,current:id=>id==='ER_NURSE_COMPUTERS'})[0].id,'ER_DOCTOR_CHARTING');
  assert.deepEqual(sideOffers({...where,current:()=>true}),[]);assert.deepEqual(sideOffers({...where,current:()=>false,order:null}),[]);assert.deepEqual(sideOffers({...where,zone:'skybridge',current:()=>false}),[]);
  while(!B.dueOrder(m))m.completeRouteStep(m.currentRouteStep);
  const seen=[];await playOrder(m,{closeStoryChoice(){},openStoryChoice(o){seen.push(o);o.onSecondary();},showDialogue(lines,done){seen.push(lines);done();}},null);
  assert.equal(seen[0].required,true);assert.equal(seen[0].body,B.ORDERS[0].body);assert.equal(seen[1].length,2);assert.equal(m.runSave.orders.o1,'refused');
}
pass('the order waits on the computers that are there anyway');

// 3. The telephone: he says who he is, the other one does not, and nothing on the screen gives it away.
{
  clean(G.CALLS.flatMap(c=>[...c.said,...c.asked,...c.told]),62);
  for(const c of G.CALLS){assert.equal(c.said[0].startsWith('「我是一樓王世榮。'),c.real,c.id);assert.equal(/你在哪/.test(c.said.join('')),!c.real,c.id);}
  assert(G.CALLS[0].real&&G.CALLS[1].real&&!G.CALLS[2].real&&!G.CALLS.at(-1).real,'safety first, doubt later');
  assert.match(G.CALLS[0].asked[0],/先問/,'the way to tell them apart is given with the first call');assert.match(G.CALLS[3].said[0],/不先講名字，那不是我/);
  for(const role of ROLES){const m=shift(role),met=[];while(m.currentRouteStep!=='M9'){const c=G.dueCall(m);if(c&&met.at(-1)!==c.id){met.push(c.id);assert.equal(new Set(G.answerCall(m,c.id,'asked').map(l=>l.speaker)).size,1);assert.equal(G.answerCall(m,c.id,'told'),null);assert.equal(G.dueCall(m),null);}m.completeRouteStep(m.currentRouteStep);}assert.deepEqual(met,['c1','c2','c3','c4','c5'],role);}
  assert.deepEqual(['asked','told','missed'].map(how=>[G.callEffect('c1',how),G.callEffect('c3',how)]),[['quiet',''],['quiet','found'],['','']]);
}
{
  const role='ZHANG',rig=()=>{
    const m=shift(role);while(m.route.indexOf(m.currentRouteStep)/m.route.length<.5)m.completeRouteStep(m.currentRouteStep);
    m.runSave.orders={o1:'signed',o2:'signed',o3:'signed',o4:'refused'};m.runSave.ordersCalled=1;
    const log=[],stalker={active:false,cooldown:0,trigger:id=>{log.push(id);return {ok:log.filter(x=>x==='hunt').length>=2};}},scares={cooldown:3},controller={enabled:true,resetInput(){},cancelAutoMove(){}};
    const ui={dialogueSequence:null,answer:'onPrimary',showDialogue(lines,done){log.push(lines.map(l=>l.speaker+l.text).join());done();},showSubtitle(who,text){log.push(who+text);},openStoryChoice(o){this[0]=o;o[this.answer]();},closeStoryChoice(){}};
    const phone=new NightPhone({manager:m,director:{step:m.currentRouteStep,busy:false,renderObjective(){}},ui,controller,sound:{playPhoneRingPattern(){log.push('ring');}},worldRouter:{activeZoneId:'first_campus_1f'},stalker:()=>stalker,scares:()=>scares,doc:globalThis.document});
    return {m,log,stalker,scares,controller,ui,phone,step:s=>{for(let t=0;t<s;t+=.1)phone.update(.1);}};
  };
  // An order nobody came for is announced when it is quiet, once, and so is what the hospital calls the player.
  {const r=rig();r.m.runSave.orders={};r.m.runSave.ordersCalled=0;r.step(8);assert.deepEqual(r.log.filter(x=>/^(終端|廣播)/.test(x)),['終端'+B.ORDER_TEXT.late,'廣播'+B.CALLED[1].text]);}
  // Nothing rings into a conversation or a chase; left alone it stops, and that is all.
  let r=rig();r.ui.dialogueSequence={};r.step(60);assert.deepEqual(r.log,[]);r.ui.dialogueSequence=null;r.stalker.active=true;r.step(60);assert.deepEqual(r.log,[]);r.stalker.active=false;
  r.step(PHONE.calm+1);assert.equal(r.log.filter(x=>x==='ring').length>=1,true);assert(r.phone.ringing);assert(r.controller.enabled,'one can walk on while it rings');r.step(PHONE.ring+1);assert.equal(r.phone.ringing,null);assert.equal(r.m.runSave.calls.c3,'missed');assert(r.log.some(x=>x.includes('電話響到停了')));r.step(60);assert(!r.phone.ringing,'not twice');
  // The third is not him. Asked for a name: the line goes dead and nobody comes.
  r=rig();r.step(PHONE.calm+1);await r.phone.pick();assert.equal(r.m.runSave.calls.c3,'asked');assert(r.controller.enabled);r.step(100);assert(!r.log.includes('hunt'));assert.equal(r.stalker.cooldown,0);
  // Told where: he is on this floor a little later, as soon as there is a place he could come from.
  r=rig();r.ui.answer='onSecondary';r.step(PHONE.calm+1);await r.phone.pick();r.step(PHONE.found-1);assert(!r.log.includes('hunt'));r.step(6);assert.equal(r.log.filter(x=>x==='hunt').length,2);
  // The real one leaves a quiet minute behind.
  r=rig();r.m.runSave.calls={c3:'missed'};while(G.dueCall(r.m)?.id!=='c4')r.m.completeRouteStep(r.m.currentRouteStep);r.step(PHONE.calm+1);await r.phone.pick();assert.equal(r.m.runSave.calls.c4,'asked');assert(r.stalker.cooldown>=PHONE.quiet&&r.scares.cooldown>=PHONE.quiet);
}
pass('he says his name before anything else; the other one asks where you are');

// 4. What they remember: once each, and only what happened.
{
  const every=Object.entries(M.MEMORIES);clean(every.flatMap(([,l])=>l.map(x=>x.text)),62);
  const ids=every.flatMap(([,l])=>l.map(x=>x.id));assert.equal(new Set(ids).size,ids.length);for(const [role] of every)assert(questionRoles.includes(role),role);
  assert.equal(speakerRole('林婉真'),'lin');assert.equal(speakerRole('王世榮'),'security');assert.equal(speakerRole('內心'),undefined);
  const fresh=shift('LI');for(const [role] of every)assert.equal(M.memoryOf(fresh.runSave,role),null,role+' remembers what never happened');
  // Every one of the lines can be heard by somebody.
  const reached=new Set();for(const o of [{},{o1:'signed',o2:'signed',o3:'signed',o4:'signed'},{o1:'refused',o2:'refused',o3:'refused'},{o1:'refused',o2:'late',o3:'late',o4:'refused'}])for(const calls of [{},{c1:'asked',c3:'asked'},{c1:'missed',c2:'missed'}])for(const extra of [{},{'x17:named':{}},{'tag:1f':{}},{'truth:lin':{},'truth:er':{},'truth:history':{}}]){
    const m=shift('ZHOU');Object.assign(m.runSave,{orders:o,calls});Object.assign(m.runSave.evidence,extra);
    for(const [role] of every)for(let n=0;n<8;n++){const line=M.memoryOf(m.runSave,role);if(!line)break;assert.equal(M.recall(m,role),line.text);assert.notEqual(M.memoryOf(m.runSave,role)?.id,line.id,'said twice');reached.add(line.id);}
  }
  assert.deepEqual(ids.filter(id=>!reached.has(id)),[]);
}
{
  const {BeatPlayer}=await import('../src/story/BeatPlayer.js'),shown=[];let asked=0;
  const player=new BeatPlayer({ui:{showDialogue(lines,done){shown.push(...lines.map(l=>l.text));done();}},hooks:{context:()=>({round:1,scars:0,flag:()=>undefined}),remembers:page=>page.speaker==='林婉真'&&!asked++?'「記得。」':''}});
  await player.play([{who:'內心',text:'一'},{who:'林婉真',text:'二'},{who:'林婉真',text:'三'}]);assert.deepEqual(shown,['一','「記得。」','二','三']);
}
pass('everything they remember did happen, and each says it once');say('INSTITUTION PASS');process.exit(0);
