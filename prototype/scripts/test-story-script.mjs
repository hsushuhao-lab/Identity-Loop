// The four route scripts, played by the real director in all four rounds.
//   node --max-old-space-size=1024 scripts/test-story-script.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';

// Enough of a page to build the real floors without a renderer.
const ctx=new Proxy({measureText:t=>({width:String(t).length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
const node=()=>({getContext:()=>ctx,style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},append(){},setAttribute(){}});
globalThis.document={exitPointerLock(){},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:node,body:{classList:{contains:()=>false,add(){},remove(){},toggle(){}}}};
const log=console.log;console.log=console.info=()=>{};

const {sit,play,IDENTITY_ROUTES}=await import('./story/play.mjs');
const {buildStory}=await import('./build-story.mjs');
const {storyStep,holds,isPage,plainContext}=await import('../src/story/StoryScript.js');
const {getIdentityRouteScene}=await import('../src/story/IdentityRouteScenes.js');
const {ROUTE_STEPS}=await import('../src/story/IdentityRoutes.js');
const {PLACES,LEFT_BY_SCRIPT}=await import('../src/story/StoryBindings.js');
const {ODD_POINTS,GAPS}=await import('../src/story/OddPoints.js');
const {CASE_NOTES,candidate,offeredNotes,judgePins,noteById,notesFor,shiftRound,stalkerScratches}=await import('../src/story/CaseNotes.js');
const {IDENTITY_PROFILES}=await import('../src/core/IdentityManager.js');
const {anonymousNarrative,maskIdentity}=await import('../src/story/IdentityPrivacy.js');
const {soundOf}=await import('../src/story/StorySounds.js');
const {TAPE_VOICES,lineSeconds,syllables}=await import('../src/audio/TapeAudio.js');
const routes=Object.keys(IDENTITY_ROUTES);
const own={ZHANG:'Z',LI:'L',ZHOU:'W',CHEN:'C'};
const beatsOf=identity=>IDENTITY_ROUTES[identity].filter(s=>s!=='M9').flatMap(step=>storyStep(identity,step).beats.map(beat=>({step,beat,key:step+':'+beat.id})));
const everyItem=(items,fn)=>{for(const item of items){fn(item);for(const option of item.choice?.options||[])if(option.then)everyItem(option.then,fn);}};
const pass=text=>log('PASS '+text);

// 1. The generated files are what the documents say today.
{
  const files=buildStory();
  for(const [name,text] of Object.entries(files)){
    assert.equal(readFileSync(new URL('../src/story/script/'+name,import.meta.url),'utf8'),text,`src/story/script/${name} is not what docs/narrative-v3 says: run node scripts/build-story.mjs`);
  }
  // A sentence the reader does not understand stops the build and is named.
  const broken=name=>{const text=readFileSync(new URL('../../docs/narrative-v3/'+name,import.meta.url),'utf8');return name==='route-LI.md'?text.replace('（內心）｜我的手在找糖。','內心旁白 我的手在找糖。'):text;};
  assert.throws(()=>buildStory(broken),error=>/route-LI\.md:\d+/.test(error.message),'an unreadable line is reported with its line number');
  pass('generated scripts match docs/narrative-v3; unreadable lines are reported');
}

// 2. Every beat, every round: something to read, nothing unfilled, a goal, a sound that exists.
let pageCount=0;
for(const identity of routes){
  for(const round of [1,2,3,4])for(const step of IDENTITY_ROUTES[identity]){
    for(const beat of getIdentityRouteScene(step,identity,{round})){
      const where=`${identity}/${beat.key} round ${round}`;
      assert(beat.goal,where+' has no goal');
      assert(!/四位數|活動櫃|電子交班/.test(beat.goal),where+' gives the solution away in the goal');
      if(beat.play.length&&!beat.play.every(i=>i.if))assert(beat.lines.length||beat.play.some(i=>i.choice||i.cue),where+' has nothing to read');
      for(const line of beat.lines){
        pageCount++;
        assert(line.speaker&&line.text?.trim(),where+' has an empty page');
        assert(!/[{}]|undefined|［|shared\.md|拍 \d/.test(line.text.replace('［章］','').replace('［章］','')),`${where} shows markup: ${line.text}`);
        soundOf(line);
      }
    }
  }
}
pass(`every beat of four routes in four rounds reads cleanly (${pageCount} pages)`);

// 3. Everything a beat is bound to stands on the floor the beat plays on.
{
  const {WorldRouter}=await import('../src/world/WorldRouter.js');
  const {FPSController}=await import('../src/player/FPSController.js');
  const zones=new Map();
  const zoneOf=id=>{
    if(!zones.has(id)){
      const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
      zones.set(id,new WorldRouter(scene,camera,new FPSController(camera,{addEventListener(){}},[],[],[])).loadZone(id));
    }
    return zones.get(id);
  };
  let checked=0;
  const found=(zone,id)=>zone.interactables.some(o=>{const d=o?.userData||o;return d.id===id||d.type===id;});
  for(const identity of routes)for(const round of [1,2,3,4])for(const step of IDENTITY_ROUTES[identity])for(const beat of getIdentityRouteScene(step,identity,{round})){
    const where=`${identity}/${beat.key} round ${round}`,zone=zoneOf(beat.zoneId);
    for(const id of beat.bind.ids||[]){
      if(id!=='legacy_terminal_316')assert(PLACES[id],`${where}: ${id} is not in StoryBindings.PLACES`);
      assert(found(zone,id),`${where}: ${id} is not on ${beat.zoneId}`);checked++;
    }
    const drafts=beat.play.find(i=>i.drafts&&i.at);
    if(drafts)assert(found(zone,drafts.at),`${where}: ${drafts.at} is not on ${beat.zoneId}`);
    const walk=beat.bind.walk;
    if(walk){
      const {id,room}=walk.near||walk.away;
      assert(id?found(zone,id):zone.roomAreas.some(r=>r.id===room),`${where}: nothing to walk to`);checked++;
    }
    if(beat.bind.dutyRoom)assert(zone.dutyRoom?.bounds,where+': no duty room');
    if(beat.bind.archiveDoor)assert(zone.keyedDoors?.['3F_ARCHIVE_DOOR'],where+': no archive door');
    if(beat.bind.exit)assert(found(zone,'B2_ONE_WAY_EXIT'),where+': no way out');
    if(beat.bind.bridge)assert.equal(beat.zoneId,'skybridge',where);
  }
  for(const key of Object.keys(LEFT_BY_SCRIPT)){
    const [,route,step,id]=key.match(/^(?:(\w+)\/)?(\w+):(\w+)$/);
    assert(routes.some(r=>(!route||r===route)&&storyStep(r,step)?.beats.some(b=>b.id===id)),`StoryBindings names a beat that does not exist: ${key}`);
  }
  pass(`${checked} bindings stand on their floors`);
}

// 3b. When its turn comes, everything a beat is bound to can really be pressed: shown, switched on
// and in the layer the crosshair looks at. The rooms are the real ones and follow the real flags.
{
  const {WorldRouter}=await import('../src/world/WorldRouter.js');
  const {FPSController}=await import('../src/player/FPSController.js');
  const {gameState}=await import('../src/core/GameState.js');
  // The rooms ask the address bar whether this is a doctor's shift.
  globalThis.window??={location:{search:''},addEventListener(){},removeEventListener(){}};
  document.documentElement??=document.body;
  globalThis.matchMedia??=()=>({matches:true,addEventListener(){}});
  globalThis.requestAnimationFrame??=draw=>setTimeout(()=>draw(performance.now()),4);
  const fresh=new Map(gameState.flags),looked=new Set(),dead=[],deadly=new Set(),astray=[];let named=0;
  // A task that names a room sends the player to the thing in that very room.
  const NAMED={'警衛休息室':'201','監控室':'202','急診醫師電腦':'208'};
  const roomOf=(goal,areas)=>areas.find(({id})=>goal.includes(String(id)))||areas.find(({id})=>Object.entries(NAMED).some(([name,code])=>code===id&&goal.includes(name)));
  const search=items=>{for(const {choice} of items||[])for(const option of choice?.options||[]){if(option.fail)deadly.add(option.text);search(option.then);}};
  for(const identity of routes)for(const step of IDENTITY_ROUTES[identity])for(const beat of storyStep(identity,step)?.beats||[])search(beat.play);
  for(const identity of routes){
    gameState.flags.clear();for(const [flag,value] of fresh)gameState.flags.set(flag,value);
    gameState.completedTasks.clear();
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),controller=new FPSController(camera,{addEventListener(){}},[],[],[]);
    const run=sit({identity,pick:({options})=>deadly.has(options[0])?1:0,world:{router:new WorldRouter(scene,camera,controller),controller,gameState}}),{director}=run;
    await play(run,()=>{
      const target=director.boundTarget?.object,at=`${identity}/${director.beats[director.beatIndex]?.key}`;
      if(director.busy||director.awaitingZone||!target?.isObject3D||looked.has(at))return false;
      // The office is opened by hand on the way; there the player finds the key first.
      if(director.step==='M1')return false;
      looked.add(at);
      const hidden=[];for(let part=target;part;part=part.parent)if(!part.visible)hidden.push(part.name||part.type);
      if(hidden.length||!target.userData.interactable||!target.layers.mask)dead.push(`${at}: ${target.userData.id} ${JSON.stringify({hidden,interactable:target.userData.interactable,layers:target.layers.mask})}`);
      const zone=run.router?.activeZoneInstance||director.worldRouter.activeZoneInstance,goal=director.beats[director.beatIndex].goal;
      const room=roomOf(goal,zone.roomAreas||[]);
      if(room?.point){
        named++;
        const spot=target.getWorldPosition(new THREE.Vector3()),far=area=>Math.hypot(area.point[0]-spot.x,area.point[2]-spot.z);
        const nearest=[...zone.roomAreas].filter(area=>area.point).sort((a,b)=>far(a)-far(b))[0];
        if(nearest!==room&&nearest.id!==room.id)astray.push(`${at}: 「${goal}」 is in ${nearest.id} ${nearest.label||''}`);
      }
      return false;
    });
    assert.deepEqual([run.failures,run.manager.currentRouteStep],[[],'M9'],identity);
  }
  assert.deepEqual(dead,[]);
  assert.deepEqual(astray,[]);assert(named>=6,'only '+named+' tasks name a room');
  for(const identity of ['LI','ZHOU','CHEN'])assert(looked.has(identity+'/M6:2'),identity+': the burnt corner was looked at');
  assert(looked.size>50,'only '+looked.size);
  pass(looked.size+' things to press are there to be pressed when their turn comes');
}

// 3d. The chair CHEN pushed aside is still there after a refresh, even when M5 was saved while it rolled.
{
  const first=await play(sit({identity:'CHEN'}),({director})=>director.step==='M5');
  first.gameState.setFlag('CHEN_WHEELCHAIR_PUSHED',false);first.gameState.setFlag('CHEN_WHEELCHAIR_BLOCKING',true);
  const {memoryStorage}=await import('./story/play.mjs'),{captureStepState}=await import('../src/core/RouteProgressState.js');
  first.manager.saveStepState(first.director.withStory(captureStepState(first.gameState)));
  const again=sit({storage:memoryStorage([...first.storage.entries()])});await again.director.start();
  assert.deepEqual([again.director.step,again.gameState.getFlag('CHEN_WHEELCHAIR_PUSHED'),again.gameState.getFlag('CHEN_WHEELCHAIR_BLOCKING')],['M5',true,false]);
}

// 3c. The note lit up at the door of 409 is the whole one, last line included.
{
  const {IdentityRouteDirector}=await import('../src/story/IdentityRouteDirector.js');
  assert.equal(IdentityRouteDirector.prototype.memoText(),'守恆，等一下。那張單子不要簽，也不要替誰去。你今晚不在名冊上。下午改的，複核是我蓋的。');
}

// 4. Every flag is written somewhere and matters somewhere.
{
  const ending=['EndingScript.js','script/endings.js'].map(f=>{try{return readFileSync(new URL('../src/story/'+f,import.meta.url),'utf8');}catch{return '';}}).join('\n');
  const shared=readFileSync(new URL('../../docs/narrative-v3/shared.md',import.meta.url),'utf8')+readFileSync(new URL('../../docs/narrative-v3/revision-notes.md',import.meta.url),'utf8');
  let total=0;
  for(const identity of routes){
    const written=new Map(),read=new Set();
    const reads=cond=>{for(const [kind,a] of cond||[]){if(kind==='f'||kind==='n')read.add(a);if(kind==='x')reads(a);}};
    for(const step of IDENTITY_ROUTES[identity])for(const beat of getIdentityRouteScene(step,identity))everyItem(beat.play,item=>{
      reads(item.if);
      if(item.choice)written.set(item.choice.flag,[...(written.get(item.choice.flag)||[]),...item.choice.options]);
      if(item.rollcall)written.set(item.rollcall,[]);
      for(const flag of Object.keys(item.set||{}))written.set(flag,written.get(flag)||[]);
    });
    for(const step of Object.values(IDENTITY_ROUTES[identity]))for(const rule of storyStep(identity,step)?.leave||[]){
      reads(rule.if);for(const flag of Object.keys(rule.set))written.set(flag,written.get(flag)||[]);
    }
    // The walk to the terminal is shared by all four; only LI can have signed the write-off.
    if(identity!=='LI')read.delete('LI_M1_WRITEOFF_PRESIGNED');
    for(const flag of read)assert(written.has(flag),`${identity}: ${flag} is read and never written`);
    for(const [flag,options] of written){
      total++;
      // Read by a line, by the ending, or felt at once: a scratch, or the chapter over.
      assert(read.has(flag)||ending.includes(flag)||options.some(o=>o.scar||o.fail)||(identity==='CHEN'&&shared.includes(flag)),`${identity}: ${flag} is written and never read`);
    }
  }
  pass(`${total} story flags are written and read`);
}

// 5. Every card both ways, every round, up to the sign-out; the notes always solve it.
{
  const HARD=/^(?:先建「不詳男」，讓他拿到氧氣|按建檔)/;
  const seen=new Map();
  for(const identity of routes)for(const ends of [0,1,2,3])for(const side of [0,1,2]){
    // The third way through opens the cards that depend on an earlier answer.
    const run=sit({identity,ends,pick:({title,options})=>HARD.test(options[0])?1:side===2?+(title==='五樓走廊'):side});
    await play(run);
    const where=`${identity} round ${ends+1} answers ${side+1}`;
    assert.equal(run.manager.currentRouteStep,'M9',where+' reaches the sign-out');
    assert.deepEqual(run.failures,[],where);
    assert.deepEqual(run.manager.runSave.completedStoryModules,IDENTITY_ROUTES[identity].slice(0,-1),where+': every chapter is played');
    for(const c of run.choices)seen.set(identity+c.title,new Set([...(seen.get(identity+c.title)||[]),c.picked]));
    // Nobody says who the player is.
    const me=IDENTITY_PROFILES[identity],others=Object.values(IDENTITY_PROFILES).filter(p=>p!==me).map(p=>p.name);
    maskIdentity(identity);
    for(const {speaker,text,at} of run.pages){
      // The four drafts are the same papers for every player and are read as printed.
      if(speaker==='▣B2 底稿')continue;
      assert(!speaker.includes(me.name),`${where} ${at}: the player is a speaker by name`);
      assert(!text.includes(me.employeeId),`${where} ${at}: ${text}`);
      if(text.includes(me.name)||new RegExp(me.name.slice(1)+'醫師').test(text))assert(others.some(name=>text.includes(name)),`${where} ${at} names the player: ${text}`);
      assert.equal(anonymousNarrative(text),text,`${where} ${at}: the mask changes a line of the script: ${text}`);
    }
    // What was written down is enough, whatever was chosen and whatever he took.
    const notes=notesFor(run.manager),offered=offeredNotes(run.manager),of=cat=>offered.filter(n=>n.cat===cat);
    const why=Object.fromEntries(GAPS.map(g=>[g,ODD_POINTS[identity].gaps[g].items[0]]));
    const solved=of('hand').some(hand=>of('record').some(record=>of('person').some(person=>judgePins({trueId:identity,name:candidate(identity).name,why,pins:{hand,record,person}}).ok)));
    assert(solved,where+': no three notes prove the name');
    const struck=notes.filter(n=>n.scratched).length;
    assert.equal(struck,ends===0?(side===1?1:0):ends===2?1:0,where+': notes taken away');
    for(const note of CASE_NOTES[identity].filter(n=>!n.needsFlag)){
      // Four-way notes of a sentence nobody says any more are not written in later rounds.
      if(!notes.some(n=>n.id===note.id))assert(ends>0&&note.fits.length===4,`${where}: ${note.id} is never written`);
    }
    assert(stalkerScratches(run.manager.runSave)<=9);
    assert.equal(shiftRound(run.manager),ends+1);
  }
  for(const [card,picked] of seen)assert(picked.size===2||/掛號/.test(card),card+' was only answered one way');
  pass('48 shifts: both answers of every card, four rounds, no name before the sign-out, always solvable');
}

// 6. Hard failures: only the ones the scripts name, and the chapter starts over clean.
{
  const cases=[['ZHANG','M3','ER_UNVERIFIED_RECORD_PATIENTIZATION'],['CHEN','M3','ER_UNVERIFIED_RECORD_PATIENTIZATION'],...routes.map(r=>[r,'M7','M7_HISTORICAL_PROCEDURE_PATIENTIZATION'])];
  for(const [identity,step,reason] of cases){
    const run=sit({identity,pick:({options})=>step==='M3'?0:/建「不詳男」，讓他|按建檔/.test(options[0])?1:0,puzzle:()=>step==='M7'?'wrong':'right'});
    await play(run,r=>r.director.step===step);
    const before={flags:{...run.manager.runSave.story.flags},notes:run.manager.runSave.notes.length,scars:stalkerScratches(run.manager.runSave)};
    await play(run);
    assert.equal(run.failures[0]?.reason,reason,`${identity}/${step}`);
    assert.equal(run.manager.retryCurrentStep(reason),true);
    const again=sit({storage:run.storage,pick:()=>1});
    await again.director.start();
    assert.equal(again.director.step,step);assert.equal(again.director.beatIndex,0);
    assert.deepEqual({...again.manager.runSave.story.flags},before.flags,`${identity}/${step}: answers of the failed chapter are taken back`);
    assert.equal(again.manager.runSave.notes.length,before.notes);
    assert.equal(stalkerScratches(again.manager.runSave),before.scars);
    await play(again);
    assert.equal(again.manager.currentRouteStep,'M9',`${identity}: the shift can still be finished`);
  }
  pass('hard failures return to the chapter with its answers, notes and scratches undone');
}

// 7. He signs in round 2, and the previous shift echoes.
{
  const zhang=sit({identity:'ZHANG',ends:1,pick:({options})=>/先建/.test(options[0])?1:/補簽收件/.test(options[0])?1:0});
  await play(zhang);
  assert.equal(zhang.manager.runSave.story.flags.ZHANG_M2_SIGNED_BY_OTHER,'true');
  assert.equal(zhang.manager.runSave.story.flags.ZHANG_M2_RECEIPT_SIGNED,'A');
  assert(zhang.pages.some(p=>/我沒有簽。簽名是我的/.test(p.text)));
  assert(!zhang.pages.some(p=>/簽得太輕/.test(p.text)),'he has a slip to sign and leaves the duty book alone');
  const first=sit({identity:'LI',pick:()=>1});
  await play(first);
  assert.equal(first.manager.metaSave.answeredForMeRound,1);
  const echo=/你不是剛來過/;
  const second=sit({identity:'ZHANG',ends:1,pick:({options})=>/先建/.test(options[0])?1:0});
  second.manager.metaSave.answeredForMeRound=1;
  await play(second);
  assert(second.pages.some(p=>p.at==='M4:2'&&echo.test(p.text)),'the patient in 504B remembers the other one');
  pass('signed for in round 2, and the answer given for the player is remembered next time');
}

// 8. The drill tape: the player's own voice is the one that is missing.
{
  for(const identity of routes)for(const round of [1,2,3,4]){
    const beat=getIdentityRouteScene('M6',identity,{round})[0],said=beat.play.filter(i=>i.tape&&i.who&&holds(i.if,plainContext(identity,{round})));
    assert(said.length>=6);
    assert(said.every(i=>!i.tape.includes(own[identity])),`${identity}: the player is on the tape`);
    assert.equal(new Set(said.filter(i=>i.tape.length===1).map(i=>i.tape)).size,3,`${identity}: three voices`);
    assert.equal(beat.play.filter(i=>i.act==='hold').length,1,`${identity}: one place to answer`);
    assert(beat.play.some(i=>i.blank)||beat.play.some(i=>/^空白/.test(i.text||'')),`${identity}: an empty place is heard`);
  }
  const pitches=Object.values(TAPE_VOICES).map(v=>v.pitch).sort((a,b)=>a-b);
  assert(pitches.every((p,i)=>!i||p/pitches[i-1]>1.1),'the voices are far enough apart to be told apart');
  assert(syllables('「……我可以。」','W')[0].at>=.5,'he stops before he speaks');
  assert(lineSeconds('「找人躺。快點，便當要涼了。」','C')<lineSeconds('「找人躺。快點，便當要涼了。」','L'));
  assert(isPage({who:'錄音',text:'x'}));
  pass('the tape plays three voices and leaves the fourth place empty');
}

// 9. The beat player with nothing around it: time really passes, somebody who never answers does
// not hold the story, and every kind of item comes to an end.
{
  const {BeatPlayer}=await import('../src/story/BeatPlayer.js');
  const shown=[],asked=[],never=()=>new Promise(()=>{});
  const ui={showDialogue(lines,done){for(const line of lines){line.onShow?.();shown.push(line.text);}done();},openStoryChoice(card){asked.push(card.title);if(card.title==='點名')assert.equal(card.body,'一','the card shows what he said');card.onSecondary();}};
  const items=[{who:'他',text:'一'},{blank:.03},{pause:.03},{cue:'mark',wait:.03},{cue:'chase',wait:.03},{act:'hold',label:'x'},{flash:'door'},{set:{S:'1'}},{scar:1},
    {rollcall:'R',yes:'true',no:'false',hunt:1},{choice:{flag:'F',title:'T',body:'',options:[{text:'a',value:'A'},{text:'b',value:'B',then:[{pause:.03},{who:'內心',text:'二'}]}]}},{who:'內心',text:'三'}];
  for(const hooks of [{},{cue:(id)=>id==='roll_call'?null:never()}]){
    shown.length=asked.length=0;
    const from=performance.now(),result=await new BeatPlayer({ui,hooks:{context:()=>plainContext('LI'),...hooks}}).play(items);
    assert.deepEqual(result,{done:true});
    assert.deepEqual(shown,['一','二','三']);assert.deepEqual(asked,['點名','T'],'without the man himself the roll call is a card');
    assert(performance.now()-from>=(hooks.cue?140:80),'an empty stretch takes its time');
  }
  // Left in the middle of a silence: nothing after it is shown.
  let alive=true;shown.length=0;
  const left=new BeatPlayer({ui,hooks:{context:()=>plainContext('LI'),alive:()=>alive}}).play([{who:'內心',text:'一'},{blank:.03},{who:'內心',text:'二'}]);
  alive=true;setTimeout(()=>{alive=false;},5);
  assert.deepEqual(await left,{stopped:true});assert.deepEqual(shown,['一']);
  pass('the beat player waits, gives up on whoever never answers, and stops when it is left');
}
assert(routes.every(r=>beatsOf(r).length>=33));
assert.equal(ROUTE_STEPS.M9.zoneId,'first_campus_3f');
assert.equal(noteById('nope'),null);
log('PASS story script');
process.exit(0);
