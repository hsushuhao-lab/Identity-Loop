// The M9 sign-out: rules, the five solvability checks of revision-notes.md 4.4,
// what each round changes, the save, and older saves. Pure Node.
//   node --max-old-space-size=1024 scripts/test-sign-out.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {IdentityManager,IDENTITY_STORAGE_KEY} from '../src/core/IdentityManager.js';
import {
  CANDIDATES,CASE_NOTES,CATEGORIES,DRAFTS,MAX_FAILED_PINS,PLACES,POSITION_PHRASES,SIGN_OUT_TEXT,STRUCK_NOTES,WRONG_NAME_LINES,
  addScar,badgeRadical,candidate,exhaustedPages,greetingFor,judgePins,judgePlaces,lastWrongName,noteById,noteText,notesFor,pinProblem,prepareSignOut,
  recordNote,requiredNotes,scratchNote,scratchedText,settledIdentities,shiftRound,shortNotes,stillPossible,stalkerScratches,wrongNamePages,
  NAME_TYPE,OFFERED,STAFF,clockAt,offeredNotes
} from '../src/story/CaseNotes.js';
import {GAPS,ODD_POINTS,asTerminal,judgeWhy,oddSoFar} from '../src/story/OddPoints.js';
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
const truth=identity=>Object.fromEntries(GAPS.map(g=>[g,ODD_POINTS[identity].gaps[g].items[0]]));
const pins=(hand,record,person)=>({hand:hand&&note(hand),record:record&&note(record),person:person&&note(person)});
// Every note a player could hold at the terminal, conditions met.
function everyNote(identity,options={}){
  const manager=shift(identity,options);
  for(const item of CASE_NOTES[identity])recordNote(manager,item.id,item.text.includes('{拍攝內容}')?{拍攝內容:'一面牆'}:null);
  return {manager,notes:notesFor(manager)};
}
function solutions(identity,notes,round=2){
  const usable=cat=>notes.filter(item=>item.cat===cat&&!pinProblem(item));
  const found=[];
  for(const hand of usable('hand'))for(const record of usable('record'))for(const person of usable('person'))
    if(judgePins({trueId:identity,name:candidate(identity).name,why:truth(identity),pins:{hand,record,person},round}).ok)found.push([hand,record,person]);
  return found;
}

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

test('judgePins: every answer the terminal can give',()=>{
  const why=truth('ZHANG');
  const judge=(name,set,extra={})=>judgePins({trueId:'ZHANG',name,pins:set,why,round:2,...extra});
  // Gaps come first, all of them, and cost nothing.
  for(const [name,set,story,slots] of [['',pins(),{},['name','hand','record','person','why']],['張守恆',pins('ZC','ZL'),why,['person']],['',pins('Z','ZL','ZC'),why,['name']],
    ['張守恆',pins('Z','Z','Z'),{...why,did:null},['why']]]){
    const answer=judge(name,set,{why:story});
    assert.deepEqual([answer.ok,answer.code,answer.line,answer.slots,answer.scar,answer.failedPins],[false,'EMPTY','還有空格。',slots,false,0]);
  }
  assert.deepEqual(judge('張守恆',{...pins('ZC','ZL','ZC'),record:note('ZL',{scratched:true})}).slots,['record'],'a scraped note fills nothing');
  // A name of nobody, of somebody else in the house, and one that is closed: told apart, without a price.
  for(const [name,code,line,settled] of [['張承恆','NO_SUCH','名錄上沒有「張承恆」這個人。',[]],['林婉真','OFF_DUTY','林婉真。今晚有來，不過不是值班醫師。',[]],['陳柏勳','SETTLED','陳柏勳。這一格已經結清。簿子上今晚沒有他。',['LI','CHEN']]]){
    const answer=judge(name,pins('Z','Z','Z'),{settled});
    assert.deepEqual([answer.code,answer.line,answer.slots,answer.scar,answer.failedPins],[code,line,['name'],false,0]);
  }
  // Common to all four: refused without a price.
  const common=judge('張守恆',pins('ZLWC','ZL','ZC'));
  assert.deepEqual([common.code,common.line,common.slots,common.scar,common.failedPins],['COMMON',SIGN_OUT_TEXT.common,['hand'],false,0]);
  // A note about somebody other than the name on the slip: whichever of the two is wrong is not said.
  const other=judge('張守恆',{...pins('ZC','C','L'),record:note('C',{source:'急診紀錄'})});
  assert.deepEqual([other.code,other.line,other.slots,other.scar,other.failedPins,other.exhausted],['NOT_HIS','你簽的是張守恆。「急診紀錄」這一條，說的不是他。',['record','person'],true,1,false]);
  assert.equal(judge('李承禮',pins('ZC','ZL','ZL')).line.startsWith('你簽的是李承禮。'),true);
  assert.deepEqual(judge('張守恆',{...pins('ZC','ZL','Z'),person:note('')}).slots,['person'],'a note about nobody is not his either');
  // Three notes that also fit one other person: where that person stood, never the name.
  for(const [key,phrase] of Object.entries({L:'站在配電盤前的那個人',W:'櫃台前要鑰匙的那個人',C:'後走廊口夾著白袍的那個人'})){
    const answer=judge('張守恆',pins('Z'+key,'Z'+key,'Z'+key));
    assert.deepEqual([answer.code,answer.line,answer.hint,answer.other,answer.scar,answer.slots.length],['NOT_ALONE',`這三條放在一起，${phrase}也說得通。`,null,key,true,3]);
  }
  assert.equal(judge('陳柏勳',pins('ZC','ZC','ZC')).line,'這三條放在一起，躺在 409-A 的那個人也說得通。');
  assert.equal(judge('張守恆',pins('ZWC','ZWC','ZWC')).other,'W','the first of Z, L, W, C is named');
  // The second time it points at the loosest of the three.
  const again=judge('張守恆',{...pins('ZC','ZWC','ZC'),record:note('ZWC',{source:'門禁'})},{failedPins:1});
  assert.deepEqual([again.hint,again.slots],['再讀一次「門禁」。',['record']]);
  // Notes that hold for somebody else: the name is refused with what that person did at 02:17.
  const wrong=judge('陳柏勳',pins('C','ZC','C'));
  assert.deepEqual([wrong.code,wrong.line,wrong.slots,wrong.held],['NOT_HIM',WRONG_NAME_LINES.C.join(''),['name'],false]);
  // Name and notes hold, the sentence does not: how many gaps, and one hint; what was right is kept.
  for(const [story,count,first] of [[{...why,who:'王世榮'},1,'who'],[{...why,what:'交班簿',did:'忘在 408'},2,'what'],[{who:'王世榮',what:'交班簿',did:'忘在 408'},3,'who']]){
    const answer=judge('張守恆',pins('ZC','ZL','ZC'),{why:story});
    assert.deepEqual([answer.code,answer.held,answer.line,answer.hint,answer.slots,answer.gaps.length],['WHY',true,['','有一格不對。','有兩格不對。','三格都不對。'][count],ODD_POINTS.ZHANG.gaps[first].clue,['why'],count]);
  }
  // It holds: together only one person is left, though no note is his alone.
  const good=judge('張守恆',pins('ZC','ZL','ZC'));
  assert.deepEqual([good.ok,good.code,good.line,good.scar,good.failedPins,good.held],[true,'OK',null,false,0,true]);
  // Every refusal takes a minute. At 04:09 it is over, whichever kind it is, and whose name stands there is known.
  assert.deepEqual([0,1,2,3,4,9].map(clockAt),['04:05','04:06','04:07','04:08','04:09','04:09']);
  for(const [name,set,story,signed] of [['張守恆',pins('ZC','C','ZC'),why,'ZHANG'],['李承禮',pins('ZL','ZL','ZL'),why,'LI'],['張守恆',pins('ZC','ZL','ZC'),{...why,who:'王世榮'},'ZHANG']]){
    assert.equal(judge(name,set,{why:story,failedPins:2}).exhausted,false);
    const last=judge(name,set,{why:story,failedPins:3});
    assert.deepEqual([last.exhausted,last.failedPins,last.scar,last.signed],[true,MAX_FAILED_PINS,true,signed]);
  }
  assert.throws(()=>judgePins({trueId:'nobody',name:'張守恆',pins:pins('Z','Z','Z')}));
});

test('nothing on the slip gives the answer away',()=>{
  // Ten people are set in type, not four, and every doctor can be put together.
  assert.equal(STAFF.length,10);for(const c of CANDIDATES)for(const [i,ch] of [...c.name].entries())assert(NAME_TYPE[i].includes(ch));
  for(const tray of NAME_TYPE)assert(tray.length>=8&&new Set(tray).size===tray.length);
  for(const identity of IDENTITIES){
    const odd=ODD_POINTS[identity];
    for(const gap of GAPS){
      const {items,clue}=odd.gaps[gap];assert.equal(items.length,4);
      assert(!clue.includes(items[0]),identity+' the hint is the answer: '+clue);
      assert(!CANDIDATES.some(c=>[...items,clue].some(text=>text.includes(c.name))),identity+' names a doctor');
    }
    for(const text of [odd.ask,...odd.facts.map(f=>f.text)])assert(!CANDIDATES.some(c=>text.includes(c.name))&&!asTerminal(text).includes('我'),text);
    // One combination in sixty-four.
    let right=0;for(const who of odd.gaps.who.items)for(const what of odd.gaps.what.items)for(const did of odd.gaps.did.items)if(!judgeWhy(identity,{who,what,did}).length)right++;
    assert.equal(right,1);
  }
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

test('4.4: every route stays solvable in all five cases',t=>{
  for(const identity of IDENTITIES){
    const {notes}=everyNote(identity,{ends:IDENTITIES.filter(id=>id!==identity).slice(0,1)});
    assert.equal(notes.length,CASE_NOTES[identity].length);
    const without=(...ids)=>notes.filter(item=>!ids.includes(item.id));
    const conditional=CASE_NOTES[identity].filter(item=>item.needsFlag).map(item=>item.id);
    const all=solutions(identity,notes);
    assert(all.length>=3,identity+' (1) fewer than three ways through');
    const counts={
      scraped:solutions(identity,without(STRUCK_NOTES.scraped[identity])).length,
      answered:solutions(identity,without(STRUCK_NOTES.answered[identity])).length,
      conditional:solutions(identity,without(...conditional)).length,
      everything:solutions(identity,without(STRUCK_NOTES.scraped[identity],STRUCK_NOTES.answered[identity],...conditional)).length
    };
    assert(counts.scraped>=1,identity+' (2) needs the note scraped off in round 3');
    assert(counts.answered>=1,identity+' (3) needs the note struck out in round 1');
    assert(counts.conditional>=1,identity+' (4) needs a conditional note');
    assert(counts.everything>=1,identity+' needs one of the notes that can be lost together');
    // (5) One note about him alone and two that fit everybody never pass.
    for(const single of notes.filter(item=>item.fits.length===1))for(const slot of CATEGORIES.map(cat=>cat.id)){
      const set={hand:note('ZLWC'),record:note('ZLWC'),person:note('ZLWC'),[slot]:single};
      assert.equal(judgePins({trueId:identity,name:candidate(identity).name,why:truth(identity),pins:set,round:2}).ok,false,identity+' (5) '+single.id);
    }
    for(const set of all)assert(set.every(item=>item.fits.length<4));
    t.diagnostic(`${identity}: ${all.length} ways, without scraped ${counts.scraped}, without struck ${counts.answered}, no conditional ${counts.conditional}, all lost ${counts.everything}`);
  }
});

test('among what the terminal offers are six notes of which any three leave only the player',()=>{
  for(const identity of IDENTITIES)for(const lost of [[],[STRUCK_NOTES.scraped[identity]],[STRUCK_NOTES.answered[identity]],CASE_NOTES[identity].filter(item=>item.needsFlag).map(item=>item.id),
    [STRUCK_NOTES.scraped[identity],STRUCK_NOTES.answered[identity],...CASE_NOTES[identity].filter(item=>item.needsFlag).map(item=>item.id)]]){
    const {manager}=everyNote(identity);
    for(const id of lost)scratchNote(manager,id);
    const shown=shortNotes(manager),of=cat=>shown.filter(item=>item.cat===cat);
    assert(shown.length<=6&&shown.every(item=>!lost.includes(item.id)),identity);
    for(const {id} of CATEGORIES)assert(of(id).length>=1&&of(id).length<=2,identity+' '+id);
    let choices=0;
    for(const hand of of('hand'))for(const record of of('record'))for(const person of of('person')){
      choices++;const set={hand,record,person};
      assert.deepEqual(stillPossible(set),[candidate(identity).key],identity+': '+Object.values(set).map(item=>item.id).join(', '));
      assert(judgePins({trueId:identity,name:candidate(identity).name,why:truth(identity),pins:set,round:2}).ok);
    }
    assert(choices>=1);
    // It is still for the player to work out: one note alone rarely says it all.
    assert(shown.filter(item=>item.fits.length>1).length>=shown.length-2,identity+' gives it away at once');
    assert.equal(stillPossible({}).length,4);
    // The rest of what is offered has to be read: at most four of a kind, in the order they were found,
    // and no luck: at least one kind has a note that proves nothing or speaks of somebody else.
    const offered=offeredNotes(manager),all=notesFor(manager),self=candidate(identity).key;
    for(const {id} of CATEGORIES){const kind=offered.filter(item=>item.cat===id);assert(kind.length>=Math.min(3,all.filter(item=>item.cat===id&&!item.scratched).length)&&kind.length<=OFFERED,identity+' '+id);}
    assert(shown.every(item=>offered.some(o=>o.id===item.id))&&offered.every(item=>!item.scratched));
    assert.deepEqual(offered.map(item=>all.findIndex(a=>a.id===item.id)),offered.map(item=>all.findIndex(a=>a.id===item.id)).sort((a,b)=>offered.find(o=>o.id===all[a].id).cat===offered.find(o=>o.id===all[b].id).cat?a-b:0));
    assert(offered.filter(item=>!item.fits.includes(self)||item.fits.length===4).length>=2,identity+' every note will do');
    const through=solutions(identity,offered).length,ways=CATEGORIES.reduce((n,{id})=>n*offered.filter(item=>item.cat===id).length,1);
    assert(through>=2&&through<=ways*.6,`${identity}: ${through} of ${ways}`);
  }
});

test('each route has a false friend that reads well and is somebody else',()=>{
  const friend={ZHANG:['ZHANG_M5_WHEEL','ZHANG_M7_BAG_LOG','ZHANG_SECURITY_ZHAO','C'],CHEN:['CHEN_OPEN_WHEEL','CHEN_M7_READER','CHEN_M5_ZHAO','Z'],
    LI:['LI_M6_COLD_METAL','LI_2117_BOARD','LI_M7_WANG','W'],ZHOU:['ZHOU_M1_RED_THUMB','ZHOU_2117_BOARD','ZHOU_2117_XIE_REPRINT','L']};
  for(const [identity,[hand,record,person,who]] of Object.entries(friend)){
    const set={hand:noteById(hand),record:noteById(record),person:noteById(person)};
    assert(Object.values(set).every(item=>item.fits.includes(who)),identity);
    for(const name of [identity,who]){
      const answer=judgePins({trueId:identity,name:candidate(name).name,why:truth(identity),pins:set,round:2});
      assert(['NOT_HIS','NOT_ALONE','NOT_HIM'].includes(answer.code)&&!answer.held,identity+' '+answer.code);
    }
  }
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
  // Round 1: the first refusal is free but counts; the second costs a scratch.
  const refused=pins('ZC','ZC','ZC');
  const answers=round=>[0,1,2,3].map(failedPins=>judgePins({trueId:'ZHANG',name:'張守恆',why:truth('ZHANG'),pins:refused,round,failedPins}));
  assert.deepEqual(answers(1).map(a=>[a.scar,a.failedPins,a.exhausted]),[[false,1,false],[true,2,false],[true,3,false],[true,4,true]]);
  for(const round of [2,3,4])assert.deepEqual(answers(round).map(a=>a.scar),[true,true,true,true]);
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
  // Round 4: the four places.
  const right={'409a':'Z',panel:'L',counter:'W',corridor:'C'};
  assert.deepEqual(judgePlaces(right),{complete:true,ok:true});
  assert.deepEqual(judgePlaces({...right,panel:'W',counter:'L'}),{complete:true,ok:false});
  assert.deepEqual(judgePlaces({...right,panel:undefined}),{complete:false,ok:false});
  assert.deepEqual(PLACES.map(place=>place.label),['409-A 床上','配電盤前','櫃台前','後走廊口']);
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
  const pages=exhaustedPages('有一格不對。').map(page=>page.text);
  assert.deepEqual(pages,['有一格不對。','04:09。佐證不成立，依 22:30 醫囑處理。','印表機吐出來的不是簽退聯。','「我當初也覺得是這個。」']);
  assert.equal(Object.keys(POSITION_PHRASES).length,4);
  for(const phrase of Object.values(POSITION_PHRASES))assert(!CANDIDATES.some(c=>phrase.includes(c.name)));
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
