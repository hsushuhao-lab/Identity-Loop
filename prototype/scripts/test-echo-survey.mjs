// The wall in the service corridor: any order, once each, kept over a reload, and
// what is taped is evidence somebody has to answer.
import test from 'node:test';import assert from 'node:assert/strict';
import {EchoSurvey,ECHO_STATIONS} from '../src/optional/EchoSurvey.js';
import {WallRecording,WALL_LINES} from '../src/story/WallRecording.js';
import {CLAIMS} from '../src/story/Confrontation.js';
import {allItems} from '../src/story/CarriedItems.js';
const storage=()=>{const map=new Map([['IdentityLoop_RunSave_v2','old-story']]);return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
const orders=[['paper','relay','air'],['paper','air','relay'],['relay','paper','air'],['relay','air','paper'],['air','paper','relay'],['air','relay','paper']];
const stage=(quest)=>{
  const said=[],heard=[];let tapes=0;
  const ui={dialogueSequence:null,showDialogue:l=>said.push(...l)};
  const wall=new WallRecording({quest,ui,sound:{playGlassTaps:(p,b)=>heard.push(b.length),playBed33KnockPattern:()=>heard.push('knock'),playKeyPickup(){}},onTape:()=>tapes++});
  return {wall,ui,said,heard,get tapes(){return tapes;}};
};
test('all six orders end with one tape; nothing is taped before the recorder is lent',()=>{
  for(const order of orders){
    const store=storage(),q=new EchoSurvey({runKey:42,storage:store}),s=stage(q);
    s.wall.open(order[0]);assert.deepEqual(s.said.map(l=>l.text),[WALL_LINES.deaf]);assert.deepEqual(q.snapshot().recorded,[]);assert.deepEqual(s.heard,[]);
    s.wall.open('technician');assert(q.snapshot().recorder);assert.equal(s.said.at(-1).speaker,'夜間技師');
    for(const [i,id] of order.entries()){s.wall.open(id);assert.equal(s.tapes,i===2?1:0);}
    assert.equal(s.said.at(-1).text,WALL_LINES.full);
    assert.deepEqual([...s.heard].sort(),[4,9,'knock'].sort(),'four, nine, and the whole pattern');
    s.wall.open(order[1]);assert.equal(s.said.at(-1).text,WALL_LINES.again);assert.equal(s.tapes,1,'the tape is handed over once');
    s.wall.open('technician');assert.equal(s.said.at(-1).text,WALL_LINES.done.at(-1));
    assert.equal(store.map.get('IdentityLoop_RunSave_v2'),'old-story');
  }
});
test('a reload keeps the recorder and the tape; another shift starts with neither',()=>{
  const store=storage(),q=new EchoSurvey({runKey:1,storage:store});q.borrow();q.record('air');q.record('paper');
  assert.deepEqual(new EchoSurvey({runKey:1,storage:store}).snapshot(),q.snapshot());
  assert.deepEqual(new EchoSurvey({runKey:2,storage:store}).snapshot().recorded,[]);
});
test('saves from the old instrument panel, broken and future saves all load',()=>{
  const store=storage(),key=new EchoSurvey({runKey:1,storage:store}).key;
  store.setItem(key,JSON.stringify({version:1,runKey:'1',recorder:true,filter:true,recorded:['paper','relay','air','paper','x'],broadcast:['air'],filterAt:'air',filed:true}));
  const old=new EchoSurvey({runKey:1,storage:store});assert(old.done);assert.deepEqual(old.snapshot().recorded,[...ECHO_STATIONS]);
  for(const bad of ['{','null','[]',JSON.stringify({version:9,runKey:'1',recorder:true}),JSON.stringify({version:1,runKey:'2',recorder:true})]){store.setItem(key,bad);assert.equal(new EchoSurvey({runKey:1,storage:store}).snapshot().recorder,false);}
  const blocked={getItem(){throw Error('no');},setItem(){throw Error('no');}},q=new EchoSurvey({runKey:1,storage:blocked});assert(q.borrow()&&q.record('air'));
});
test('nothing starts over a line that is still being spoken',()=>{
  const q=new EchoSurvey({runKey:1,storage:storage()}),s=stage(q);s.ui.dialogueSequence={};s.wall.open('technician');assert.equal(q.snapshot().recorder,false);
});
test('the tape answers somebody, and the words stay short and name nobody',()=>{
  const tape=allItems().find(i=>i.id==='wall-tape');
  assert(!tape.has({runSave:{evidence:{}}}));assert(tape.has({runSave:{evidence:{'paper:wall-tape':{}}}}),'in the item bar once it is made');
  assert(CLAIMS.some(c=>c.keys.all.includes('item:wall-tape')));
  for(const text of Object.values(WALL_LINES).flat()){assert([...text].length<=62,text);assert.doesNotMatch(text,/李承禮|張守恆|周啟文|陳柏勳|0217|任務|玩家/);}
});
test('invalid run keys cannot alias another loop',()=>{for(const runKey of [null,undefined,NaN,Infinity,'',{}])assert.throws(()=>new EchoSurvey({runKey}),TypeError);});
