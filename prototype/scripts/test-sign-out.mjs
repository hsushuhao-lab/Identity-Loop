// The M9 sign-out: two questions and a signature. The rules, that every shift can be closed whatever was
// chosen and lost in it, what each round changes, the save, and older saves. Pure Node.
//   node --max-old-space-size=1024 scripts/test-sign-out.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {IdentityManager,IDENTITY_STORAGE_KEY} from '../src/core/IdentityManager.js';
import {
  CANDIDATES,CASE_NOTES,CATEGORIES,DRAFTS,PLACES,SIGN_OUT_TEXT,STRUCK_NOTES,WRONG_NAME_LINES,
  addScar,badgeRadical,candidate,clockAt,greetingFor,judgePlace,lastWrongName,noteById,noteText,notesFor,pinProblem,prepareSignOut,proofNotes,
  recordNote,requiredNotes,scratchNote,scratchedText,settledIdentities,shiftRound,shortNotes,stillPossible,stalkerScratches,wrongNamePages,
  NAME_TYPE,STAFF
} from '../src/story/CaseNotes.js';
import {ODD_POINTS,asTerminal,judgeWhy,oddSoFar} from '../src/story/OddPoints.js';
import {stalkerScratches as encounterScratches} from '../src/story/StalkerEncounters.js';

const IDENTITIES=['ZHANG','LI','ZHOU','CHEN'];
const store=(value=null)=>({value,getItem(key){return key===IDENTITY_STORAGE_KEY?this.value:null;},setItem(key,next){if(key===IDENTITY_STORAGE_KEY)this.value=next;},removeItem(){this.value=null;}});
function shift(identity,{ends=[],last=null,storage=store(),atM9=true}={}){
  const manager=new IdentityManager(storage,()=>.25);
  manager.metaSave.completedGoodEnds=[...ends];
  if(last)manager.metaSave.lastWrongName={[identity]:last};
  manager.startNewRun({forceIdentity:identity});
  if(atM9)while(manager.currentRouteStep!=='M9')assert(manager.completeRouteStep(manager.currentRouteStep));
  return manager;
}
const note=(fits,extra={})=>({id:'x',fits:[...fits],scratched:false,...extra});
// Every note a player could hold at the terminal, conditions met.
function everyNote(identity,options={}){
  const manager=shift(identity,options);
  for(const item of CASE_NOTES[identity])recordNote(manager,item.id,item.text.includes('{拍攝內容}')?{拍攝內容:'一面牆'}:null);
  return {manager,notes:notesFor(manager)};
}
// Three notes, one of each kind, that leave the player and nobody else.
function solutions(identity,notes){
  const usable=cat=>notes.filter(item=>item.cat===cat&&!pinProblem(item)),self=candidate(identity).key,found=[];
  for(const hand of usable('hand'))for(const record of usable('record'))for(const person of usable('person')){const left=stillPossible({hand,record,person});if(left.length===1&&left[0]===self)found.push([hand,record,person]);}
  return found;
}
const placeOf=who=>PLACES.find(place=>place.who===candidate(who).key).id;

test('the notes, the drafts and the wording match the documents',()=>{
  const script=fileURLToPath(new URL('./check-case-notes.mjs',import.meta.url));
  let output='';
  try{output=execFileSync(process.execPath,[script],{encoding:'utf8',stdio:['ignore','pipe','pipe']});}
  catch(error){assert.fail(error.stderr||error.message);}
  assert.match(output,/^PASS/m);
});

test('the checker notices a changed note, a changed draft and a missing row',async()=>{
  const {mkdtempSync,readFileSync,writeFileSync,rmSync}=await import('node:fs');
  const {join}=await import('node:path');const {tmpdir}=await import('node:os');
  const dir=mkdtempSync(join(tmpdir(),'case-notes-')),file=join(dir,'shared.md');
  const doc=readFileSync(new URL('../../docs/narrative-v3/shared.md',import.meta.url),'utf8');
  const run=text=>{
    writeFileSync(file,text);
    try{execFileSync(process.execPath,[fileURLToPath(new URL('./check-case-notes.mjs',import.meta.url)),file],{stdio:'pipe'});return '';}
    catch(error){assert.equal(error.status,1);return String(error.stderr);}
  };
  const swap=(from,to)=>{assert(doc.includes(from),from);return doc.replace(from,to);};
  assert.match(run(swap('| 我的字是斜的。簿子墊','| 我的字是正的。簿子墊')),/我的字是正的/);
  assert.match(run(swap('- 02:16:58　一樓 B-Panel 蓋板','- 02:16:59　一樓 B-Panel 蓋板')),/底稿乙/);
  assert.match(run(doc.split('\n').filter(line=>!line.includes('| 相機裡最後一格 |')).join('\n')),/ZHOU/);
  assert.match(run(swap('| 316 | 我的字是斜的。簿子墊在資料夾上，站著寫的。 | 陳 |','| 316 | 我的字是斜的。簿子墊在資料夾上，站著寫的。 | 張、陳 |')),/CHEN_M1_HANDWRITING/);
  rmSync(dir,{recursive:true});
});

test('two presses and a signature: every place and every reason, on every route',()=>{
  assert.equal(PLACES.length,4);assert.equal(new Set(PLACES.map(place=>place.who)).size,4);
  for(const identity of IDENTITIES){
    const {manager}=everyNote(identity),proof=proofNotes(manager),me=candidate(identity);
    for(const place of PLACES){
      const answer=judgePlace({trueId:identity,place:place.id,proof}),who=candidate(place.who);
      if(who===me){assert.deepEqual([answer.ok,answer.line,answer.against],[true,`${place.label}。那個人是${me.name}。`,null],'the name is printed, nobody has to give it');continue;}
      assert.equal(answer.ok,false);assert.equal(answer.person,who);
      // It says what speaks against it and which note to read again; not the right place, and no name at all.
      assert(answer.line.startsWith(WRONG_NAME_LINES[who.key][1])&&answer.against&&answer.line.endsWith(`再看一次「${answer.against.source}」。`),answer.line);
      assert(proof.includes(answer.against)&&!answer.against.fits.includes(who.key),identity+': the note it points at speaks against '+who.name);
      assert(!CANDIDATES.some(c=>answer.line.includes(c.name))&&!answer.line.includes(PLACES.find(p=>p.who===me.key).label));
    }
    const {answers}=ODD_POINTS[identity];
    assert.equal(answers.length,3);assert.deepEqual(judgeWhy(identity,answers[0].text),{ok:true,line:''});
    for(const {text,reply} of answers.slice(1)){assert.deepEqual(judgeWhy(identity,text),{ok:false,line:reply});assert(reply.length>=8&&reply.length<=34&&!reply.includes(answers[0].text),reply);}
    assert.equal(judgeWhy(identity,'別的').ok,false);
  }
  // A place of somebody whose shift is closed already.
  const closed=judgePlace({trueId:'ZHANG',place:placeOf('LI'),settled:['LI']});
  assert.deepEqual([closed.ok,closed.code,closed.line],[false,'SETTLED','李承禮。這一格已經結清。簿子上今晚沒有他。']);
  assert.throws(()=>judgePlace({trueId:'nobody',place:'panel'}));assert.throws(()=>judgePlace({trueId:'ZHANG',place:'nowhere'}));
  // A wrong answer takes a minute, and it never gets to be 04:09.
  assert.deepEqual([0,1,2,3,4,9].map(clockAt),['04:05','04:06','04:07','04:08','04:08','04:08']);
});

test('nothing on the screen gives the answer away, and nobody is asked for a name',()=>{
  for(const identity of IDENTITIES){
    const odd=ODD_POINTS[identity];
    for(const text of [odd.ask,...odd.facts.map(f=>f.text),...odd.answers.flatMap(a=>[a.text,a.reply])])assert(!CANDIDATES.some(c=>text.includes(c.name)),identity+' names a doctor: '+text);
    for(const text of [odd.ask,...odd.facts.map(f=>f.text)])assert(!asTerminal(text).includes('我'),text);
    for(const {reply} of odd.answers)assert(!reply.includes('我'),'the terminal speaks to the player: '+reply);
  }
  for(const text of [SIGN_OUT_TEXT.where,...PLACES.map(place=>place.label)])assert(!CANDIDATES.some(c=>text.includes(c.name)));
  // The type for the loudspeaker (NameCall.js) still has everybody in the house.
  assert.equal(STAFF.length,10);for(const c of CANDIDATES)for(const [i,ch] of [...c.name].entries())assert(NAME_TYPE[i].includes(ch));
});

test('what does not add up is told when it has been seen, with its reason on the way',()=>{
  for(const identity of IDENTITIES){
    const manager=shift(identity,{atM9:false}),seen=[];
    assert.deepEqual(oddSoFar(manager),{facts:[],ask:'',reason:false});
    while(manager.currentRouteStep!=='M9'){manager.completeRouteStep(manager.currentRouteStep);const now=oddSoFar(manager);seen.push(now.facts.length+(now.reason?10:0));}
    assert.deepEqual(seen,[...seen].sort((a,b)=>a-b),identity+' forgets');
    assert.equal(seen.at(-1),12,identity+': both facts and the reason are known before the terminal');
    assert(seen.filter(n=>n>=2).length>=2,identity+': there is time to think about it');
  }
});

test('every route stays solvable, whatever was chosen and whatever he took',t=>{
  for(const identity of IDENTITIES){
    const {notes}=everyNote(identity,{ends:IDENTITIES.filter(id=>id!==identity).slice(0,1)});
    assert.equal(notes.length,CASE_NOTES[identity].length);
    const without=(...ids)=>notes.filter(item=>!ids.includes(item.id)),conditional=CASE_NOTES[identity].filter(item=>item.needsFlag).map(item=>item.id);
    const all=solutions(identity,notes);assert(all.length>=3,identity+' (1) fewer than three ways through');
    const counts={scraped:solutions(identity,without(STRUCK_NOTES.scraped[identity])).length,answered:solutions(identity,without(STRUCK_NOTES.answered[identity])).length,
      conditional:solutions(identity,without(...conditional)).length,everything:solutions(identity,without(STRUCK_NOTES.scraped[identity],STRUCK_NOTES.answered[identity],...conditional)).length};
    for(const [what,n] of Object.entries(counts))assert(n>=1,identity+' needs what can be lost: '+what);
    for(const set of all)assert(set.every(item=>item.fits.length<4));
    t.diagnostic(`${identity}: ${all.length} ways, without scraped ${counts.scraped}, without struck ${counts.answered}, no conditional ${counts.conditional}, all lost ${counts.everything}`);
  }
});

test('three notes lie beside the questions by themselves: tonight\'s, one of each kind, and together only the player',()=>{
  for(const identity of IDENTITIES)for(const lost of [[],[STRUCK_NOTES.scraped[identity]],[STRUCK_NOTES.answered[identity]],CASE_NOTES[identity].filter(item=>item.needsFlag).map(item=>item.id),
    [STRUCK_NOTES.scraped[identity],STRUCK_NOTES.answered[identity],...CASE_NOTES[identity].filter(item=>item.needsFlag).map(item=>item.id)]]){
    const {manager}=everyNote(identity);for(const id of lost)scratchNote(manager,id);
    const proof=proofNotes(manager),self=candidate(identity).key;
    assert.deepEqual(proof.map(item=>item.cat),CATEGORIES.map(cat=>cat.id),identity);
    assert(proof.every(item=>!lost.includes(item.id)&&!item.scratched&&item.fits.includes(self)));
    assert.deepEqual(stillPossible(Object.fromEntries(proof.map(item=>[item.cat,item]))),[self],identity+': '+proof.map(item=>item.id));
    // One of them is about the minute that is asked for.
    assert(proof.some(item=>/02:1[67]|鞋尖踩上去|鑰匙齒|進梯間/.test(item.source+item.text)),identity+' says nothing about 02:17: '+proof.map(item=>item.text));
    // Each of the other three is contradicted by a note that can be pointed at.
    for(const other of CANDIDATES)if(other.key!==self)assert(proof.some(item=>!item.fits.includes(other.key)),identity+' nothing speaks against '+other.name);
    assert.deepEqual(proofNotes(manager),proof,'the same ones every time the terminal is opened');
    const shown=shortNotes(manager);assert(shown.length<=6&&shown.every(item=>!lost.includes(item.id)));
  }
  // A shift with hardly a note still opens: what there is lies there.
  const bare=shift('ZHOU');bare.runSave.notes=[];assert.deepEqual(proofNotes(bare),[]);
});

test('a wrong signature can be taken back: the same night, everything found still there',()=>{
  for(const identity of IDENTITIES){
    const storage=store(),{manager}=everyNote(identity,{storage}),wrong=IDENTITIES.find(id=>id!==identity),before=structuredClone(manager.runSave.notes),steps=[...manager.runSave.completedStoryModules];
    assert.equal(manager.reopenSignOut(),false,'nothing was signed yet');
    assert.equal(manager.commitM9(wrong).type,'WRONG_MEMORY_BAD_END');assert.equal(manager.runSave.runEnded,true);
    // Also after a reload in the middle of the ending.
    const again=new IdentityManager(storage);assert.equal(again.reopenSignOut(),true);
    for(const m of [again,new IdentityManager(storage)]){
      assert.deepEqual([m.currentRouteStep,m.runSave.runEnded,m.runSave.m9CommittedChoice,m.committedM9Result,m.currentIdentity],['M9',false,null,null,identity]);
      assert.deepEqual(m.runSave.notes,before);assert.deepEqual(m.runSave.completedStoryModules,steps);assert.deepEqual(m.runSave.signOut,{failedPins:0,placed:false});
      assert.equal(lastWrongName(m),wrong,'he remembers what was signed');assert.equal(m.health.damaged,false);assert.equal(m.health.repaired,false);
    }
    assert.equal(again.commitM9(identity).type,'GOOD_END');assert.equal(again.reopenSignOut(),false,'the right name stays');
  }
  // One that ended before, because the evidence was refused, opens as well.
  const old=shift('LI');assert.equal(old.failM9Evidence().type,'WRONG_MEMORY_BAD_END');assert.equal(old.reopenSignOut(),true);assert.equal(old.currentRouteStep,'M9');
});

test('the round follows the endings, and each round changes one thing',()=>{
  for(const [ends,round] of [[[],1],[['LI'],2],[['LI','ZHOU'],3],[['LI','ZHOU','CHEN'],4]]){
    const manager=shift('ZHANG',{ends});
    assert.equal(shiftRound(manager),round);
    assert.deepEqual(settledIdentities(manager),ends);
    // Replaying a finished doctor does not count that ending twice.
    manager.metaSave.completedGoodEnds.push('ZHANG');
    assert.equal(shiftRound(manager),round);
  }
  // Round 3: the cleanest record is scraped.
  for(const identity of IDENTITIES){
    const ends=IDENTITIES.filter(id=>id!==identity);
    for(const count of [0,1,2,3]){
      const manager=shift(identity,{ends:ends.slice(0,count)});
      delete manager.runSave.notesRevision;
      prepareSignOut(manager);
      assert.deepEqual(notesFor(manager).filter(item=>item.scratched).map(item=>item.id),count===2?[STRUCK_NOTES.scraped[identity]]:[]);
    }
  }
  // Round 4: three of the four places are closed, by name; the last one is the player's.
  const last=shift('CHEN',{ends:['ZHANG','LI','ZHOU']}),closed=settledIdentities(last);
  assert.deepEqual(PLACES.filter(place=>!closed.includes(candidate(place.who).identity)).map(place=>place.who),['C']);
});

test('notes keep their order, belong to one route and survive a reload',()=>{
  const storage=store(),manager=shift('CHEN',{storage,atM9:false});
  assert.equal(recordNote(manager,'CHEN_M2_KNOCK'),true);
  assert.equal(recordNote(manager,'CHEN_OPEN_WHEEL'),true);
  assert.equal(recordNote(manager,'CHEN_M2_KNOCK'),false,'a note is written once');
  assert.equal(recordNote(manager,'ZHANG_M2_KNOCK'),false,'another route');
  assert.equal(recordNote(manager,'nothing'),false);
  const reloaded=new IdentityManager(storage);
  assert.deepEqual(notesFor(reloaded).map(item=>item.id),['CHEN_M2_KNOCK','CHEN_OPEN_WHEEL']);
  const [knock]=notesFor(reloaded);
  assert.deepEqual([knock.cat,knock.source,knock.text,knock.scratched],['hand','409 門外',noteById('CHEN_M2_KNOCK').text,false]);
  // A new shift starts with an empty page.
  reloaded.startNewRun({forceIdentity:'CHEN',restart:true});
  assert.deepEqual(notesFor(reloaded),[]);
});

test('a struck note can be announced before it is written',()=>{
  const manager=shift('LI',{atM9:false});
  assert.equal(scratchNote(manager,STRUCK_NOTES.answered.LI),true);
  assert.deepEqual(notesFor(manager),[],'nothing appears yet');
  recordNote(manager,'LI_M1_RED_FINGERS');recordNote(manager,STRUCK_NOTES.answered.LI);
  assert.deepEqual(notesFor(manager).map(item=>item.scratched),[false,true]);
  assert.equal(scratchNote(manager,STRUCK_NOTES.answered.LI),false,'only once');
  // The usual order: written first, struck later.
  assert.equal(scratchNote(manager,'LI_M1_RED_FINGERS'),true);
  assert.equal(notesFor(manager)[0].scratched,true);
  assert.equal(pinProblem(notesFor(manager)[0]),'SCRATCHED');
  assert.equal(scratchNote(manager,'ZHOU_M3_LIU'),false,'another route');
  assert.equal(scratchedText('後走廊口，MED-87••••。')+SIGN_OUT_TEXT.scratched,'後走廊口（被刮掉了）');
  for(const kind of ['answered','scraped'])for(const identity of IDENTITIES)
    assert.equal(noteById(STRUCK_NOTES[kind][identity]).cat,kind==='answered'?'person':'record');
});

test('a note can be worded differently in a later round',()=>{
  const worded={text:'第一輪',textByRound:{2:'第二輪',4:'第四輪'}};
  assert.deepEqual([1,2,3,4].map(round=>noteText(worded,round)),['第一輪','第二輪','第一輪','第四輪']);
  assert.equal(noteText({text:'只有一句'},3),'只有一句');
});

test('the other badge shows the last wrong name, or the default',()=>{
  const defaults={ZHANG:['阝','C'],CHEN:['弓','Z'],LI:['冂','W'],ZHOU:['木','L']};
  for(const identity of IDENTITIES){
    const manager=shift(identity,{atM9:false}),[radical,who]=defaults[identity];
    assert.equal(badgeRadical(manager).radical,radical);
    recordNote(manager,identity+'_BADGE');
    const [badge]=notesFor(manager);
    assert.equal(badge.text,`名牌刮得只剩一個「${radical}」。`);
    assert.deepEqual(badge.fits,['Z','L','W','C'].filter(key=>key!==who));
  }
  const again=shift('ZHANG',{last:'LI',atM9:false});
  recordNote(again,'ZHANG_BADGE');
  assert.equal(notesFor(again)[0].text,'名牌刮得只剩一個「木」。');
  assert.deepEqual(notesFor(again)[0].fits,['Z','W','C']);
  // What was seen tonight does not change when a name is signed later.
  again.metaSave.lastWrongName.ZHANG='ZHOU';
  assert.equal(notesFor(again)[0].text,'名牌刮得只剩一個「木」。');
});

test('lastWrongName: per doctor, across shifts, only after a wrong name',()=>{
  const storage=store();
  let manager=shift('ZHANG',{storage});
  assert.equal(lastWrongName(manager),null);
  assert.equal(manager.commitM9('CHEN').type,'WRONG_MEMORY_BAD_END');
  manager=new IdentityManager(storage);
  assert.equal(lastWrongName(manager),'CHEN');
  manager.startNewRun({forceIdentity:'ZHANG'});
  assert.equal(lastWrongName(manager),'CHEN','the next shift of the same doctor remembers');
  while(manager.currentRouteStep!=='M9')manager.completeRouteStep(manager.currentRouteStep);
  // The third refusal ends the shift with the right name: nothing new to remember.
  const failed=manager.failM9Evidence();
  assert.deepEqual([failed.type,failed.selectedIdentity,failed.reason],['WRONG_MEMORY_BAD_END',null,'EVIDENCE_FAILED']);
  assert.equal(lastWrongName(manager),'CHEN');
  assert.deepEqual(manager.metaSave.completedGoodEnds,[]);
  assert.equal(manager.commitM9('ZHANG').reason,'ALREADY_COMMITTED');
  assert.equal(manager.failM9Evidence().reason,'ALREADY_COMMITTED');
  const reloaded=new IdentityManager(storage);
  assert.deepEqual(reloaded.committedM9Result,failed,'a reload shows the same ending');
  reloaded.startNewRun({forceIdentity:'LI'});
  assert.equal(lastWrongName(reloaded),null,'another doctor signed nothing wrong');
  assert.equal(lastWrongName(reloaded,'ZHANG'),'CHEN');
  assert.equal(shift('ZHANG',{atM9:false}).failM9Evidence().reason,'M9_NOT_ACTIVE');
});

test('scratches: one count, shared with the chase',()=>{
  const storage=store(),manager=shift('ZHOU',{storage,atM9:false});
  assert.equal(stalkerScratches,encounterScratches);
  assert.equal(stalkerScratches(manager.runSave),0);
  assert.equal(addScar(manager,'choice'),1);
  manager.runSave.stalker={...manager.runSave.stalker,scratches:2,escapes:1,seen:{first_sight:true}};
  assert.equal(addScar(manager,'m9:NOT_HIS'),3);
  assert.deepEqual(manager.runSave.stalker,{scratches:3,escapes:1,seen:{first_sight:true},lastScar:'m9:NOT_HIS'},'the chase keeps its own fields');
  assert.equal(stalkerScratches(new IdentityManager(storage).runSave),3);
  assert.deepEqual([0,1,2,3,9].map(greetingFor),['值班醫師，請簽退。','值班醫師，請簽退。名牌有損，以簽名為準。','值班醫師，請簽退。名牌有損，以簽名為準。','來賓，請出示佐證。','來賓，請出示佐證。']);
});

test('the terminal never says which name was right',()=>{
  for(const person of CANDIDATES){
    const pages=wrongNamePages(person.identity),text=pages.map(page=>page.text).join('\n');
    assert.deepEqual(pages.slice(1,3).map(page=>page.text),[...WRONG_NAME_LINES[person.key]]);
    for(const other of CANDIDATES)if(other!==person)assert(!text.includes(other.name)&&!text.includes(other.id));
    const closed=wrongNamePages(person.identity,true);
    assert.equal(closed[1].text,`${person.name}。這一格已經結清。簿子上今晚沒有他。`);
    assert.deepEqual(closed.slice(2),pages.slice(3));
  }
  assert.equal(DRAFTS.length,4);
});

test('a shift begun before notes existed gets the ones it must have at M9, in the order of the route',()=>{
  for(const identity of IDENTITIES){
    const manager=shift(identity);
    // A shift from the first release has no revision mark and is always covered.
    delete manager.runSave.notesRevision;
    const early=requiredNotes(identity).at(-1).id;
    recordNote(manager,early);
    prepareSignOut(manager);
    const ids=notesFor(manager).map(item=>item.id);
    assert.equal(ids[0],early,'what the script wrote stays first');
    assert.deepEqual([...ids].sort(),requiredNotes(identity).map(item=>item.id).sort());
    const steps=ids.slice(1).map(id=>manager.route.indexOf(noteById(id).step));
    assert.deepEqual(steps,[...steps].sort((a,b)=>a-b));
    assert(solutions(identity,notesFor(manager)).length>=1,identity);
    const saved=manager.snapshot();
    assert.equal(prepareSignOut(manager),false);
    assert.deepEqual(manager.snapshot(),saved,'opening the terminal again changes nothing');
  }
});

test('older and damaged saves load',()=>{
  // As the first release wrote it at M9: no notes, no sign-out, no wrong names.
  const old=shift('LI');
  const parsed=JSON.parse(JSON.stringify(old.snapshot()));
  for(const key of ['notes','struckNotes','signOut','notesRevision'])delete parsed.runSave[key];
  delete parsed.metaSave.lastWrongName;
  parsed.metaSave.completedGoodEnds=['ZHOU'];parsed.runSave.stalker={scratches:2,escapes:1};
  const storage=store(JSON.stringify(parsed));
  const manager=new IdentityManager(storage);
  assert.equal(manager.health.damaged,false);
  assert.equal(manager.currentRouteStep,'M9');
  assert.deepEqual([manager.runSave.notes,manager.runSave.struckNotes,manager.runSave.signOut,manager.metaSave.lastWrongName],[[],[],{failedPins:0,placed:false},{}]);
  assert.deepEqual([shiftRound(manager),stalkerScratches(manager.runSave)],[2,2]);
  assert.equal(manager.runSave.notesRevision,undefined,'still marked as begun before notes existed');
  prepareSignOut(manager);
  assert(solutions('LI',notesFor(manager)).length>=1);
  assert.equal(manager.commitM9('LI').type,'GOOD_END');
  assert.deepEqual(new IdentityManager(storage).metaSave.completedGoodEnds,['ZHOU','LI']);

  // Finished shifts of the first release keep their ending.
  const done=JSON.parse(JSON.stringify(parsed));
  Object.assign(done.runSave,{runEnded:true,m9CommittedChoice:'CHEN',m9ChoiceRevision:2,currentRouteStep:17});
  assert.deepEqual(new IdentityManager(store(JSON.stringify(done))).committedM9Result.type,'WRONG_MEMORY_BAD_END');

  // Fields of the wrong shape are repaired and the shift goes on.
  const broken=JSON.parse(JSON.stringify(parsed));
  Object.assign(broken.runSave,{notes:'x',struckNotes:7,signOut:'no'});broken.metaSave.lastWrongName=['CHEN'];
  const repaired=new IdentityManager(store(JSON.stringify(broken)));
  assert.equal(repaired.health.repaired,true);
  assert.equal(repaired.currentRouteStep,'M9');
  assert.deepEqual([repaired.runSave.notes,repaired.runSave.signOut],[[],{failedPins:0,placed:false}]);
  const odd=JSON.parse(JSON.stringify(parsed));
  odd.runSave.notes=[null,{id:3},{id:'gone_note'},{id:'LI_M1_RED_FINGERS'}];odd.runSave.signOut={failedPins:99,placed:'yes'};
  odd.metaSave.lastWrongName={LI:'LI',ZHOU:'nobody',CHEN:'ZHANG'};
  const cleaned=new IdentityManager(store(JSON.stringify(odd)));
  assert.deepEqual(notesFor(cleaned).map(item=>item.id),['LI_M1_RED_FINGERS']);
  assert.deepEqual(cleaned.runSave.signOut,{failedPins:4,placed:false});
  assert.deepEqual(cleaned.metaSave.lastWrongName,{CHEN:'ZHANG'});
});
