// 六樓的錄音帶：四個人在演練，少的那一個聲音就是玩家自己。沒有人說破，也沒有畫面替玩家看。
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {openAt,reopen,sit,play,wordsOf,IDENTITY_ROUTES} from './scripts/story/play.mjs';
import {storyStep} from './src/story/StoryScript.js';
import {playPageSound} from './src/story/StorySounds.js';
import {TapeAudio,TAPE_VOICES} from './src/audio/TapeAudio.js';
console.warn=console.info=()=>{};
const OWN={ZHANG:'Z',LI:'L',ZHOU:'W',CHEN:'C'};
const deep=items=>items.flatMap(item=>[item,...(item.choice?.options||[]).flatMap(option=>deep(option.then||[]))]);
/** Records what the machine was asked to do, in order. */
const recorder=()=>{const log=[];return {log,tape:Object.fromEntries(['start','stop','say','together','chair','knockGlass'].map(key=>[key,(...args)=>log.push([key,...args])]))};};

assert.equal(new Set(Object.values(TAPE_VOICES).map(voice=>voice.pitch??voice)).size,4,'four voices that can be told apart');
for(const identity of Object.keys(IDENTITY_ROUTES)){
  const [first,second]=storyStep(identity,'M6').beats,items=deep(first.play),lines=items.filter(item=>item.tape&&item.who);
  // Whose voice is missing is the only thing the tape gives away, and it does not say so.
  assert(lines.length>=4,identity);
  assert(lines.every(item=>![...item.tape].includes(OWN[identity])),identity+': the missing voice is never heard');
  assert.equal(new Set(lines.flatMap(item=>[...item.tape])).size,3,identity+': the other three all are');
  assert(lines.every(item=>item.who==='錄音'),identity+': nobody is named');
  assert.doesNotMatch(wordsOf(identity,'M6'),/張守恆|李承禮|周啟文|陳柏勳|守恆|承禮|啟文|柏勳|MED-|THE |[張李周陳]醫師/,identity);
  assert.equal(items.filter(item=>item.act==='hold').length,1,identity+': one line is left to the player');
  assert(items.filter(item=>item.blank).every(item=>item.blank>=1&&item.blank<=2)&&items.some(item=>item.blank),identity+': and one stays empty');
  assert.deepEqual(items.filter(item=>typeof item.tape==='string'&&!item.who).map(item=>item.tape),['start','stop'],identity+': it is switched on once and off once');
  assert(second.goal);

  for(const ends of [0,2]){
    const run=await openAt(identity,'M6',{ends}),{director,screen,ui,gameState}=run,{log,tape}=recorder();
    let films=0;ui.openMemorySequence=()=>{films++;};
    director.tape=tape;
    // Page sounds go to the machine through the same door the game uses.
    const hooks=director.storyHooks.bind(director);
    director.storyHooks=revision=>({...hooks(revision),sound:page=>playPageSound(page,{ensureRunning:async()=>false},tape),tape:what=>tape[what](),blank:()=>tape.chair()});
    await screen.begin();
    while(!screen.act)await screen.read();
    assert.equal(screen.act.act,'hold');assert.match(screen.act.label,/錄音機/);
    assert.equal(log[0][0],'start');assert.equal(log.filter(([key])=>key==='stop').length,0,'it keeps running while the player holds the key');
    assert.equal(director.beatIndex,0,'nothing goes on by itself');assert.equal(gameState.getFlag('M6_FLOOR6_RESOLVED'),false);
    const pressed=screen.act;await screen.press();pressed.done();
    await screen.finish();
    assert.equal(director.beatIndex,1,identity+': the tape is one beat, and it ends once');
    assert.equal(log.at(-1)[0],'stop',identity+': the machine is off again');
    assert.equal(log.filter(([key])=>key==='start').length,1);
    assert.equal(log.filter(([key])=>key==='say'||key==='together').length,lines.filter(item=>!item.if||item.if.every(([kind,rounds])=>kind!=='r'||rounds.includes(1+ends))).length,identity+': every voice is spoken');
    assert(log.some(([key])=>key==='chair'),'the empty stretch is a chair');
    assert.equal(films,0,'no film explains it');
    assert.match(screen.shown.map(line=>line.text).join('\n'),ends?/上次空著的那個人，這次有講話/:/四張椅子/);
    // Leaving in the middle: the chapter starts over and the machine does not run on.
    assert.equal(gameState.getFlag('M6_FLOOR6_RESOLVED'),false,'the lift does not leave before the second place was seen');
    await screen.begin();await screen.finish();
    assert.equal(gameState.getFlag('M6_FLOOR6_RESOLVED'),true);assert.equal(gameState.getFlag('SIX_FLOOR_HISTORY_CONFIRMED'),true);
    assert.equal(director.step,'M7');assert.equal(gameState.getFlag('M7_B2_OPEN')===true,false,'it opens nothing further down');
  }
  const cut=await openAt(identity,'M6');let stopped=0;
  await cut.screen.begin();cut.director.tape={...recorder().tape,stop:()=>{stopped++;}};
  await cut.director.loadCurrentStep({forceLoad:true});
  assert.equal(stopped,1,'a chapter that is left switches the machine off');
  assert.equal((await reopen(cut)).director.beatIndex,0);
}
// Without a sound card the words are all there is, and they are enough.
const silent=new TapeAudio({ensureRunning:async()=>false,context:null,audioContext:null});
for(const [key,...args] of [['start'],['say','躺好。','Z'],['together','順序。',['Z','L']],['chair'],['knockGlass'],['stop'],['stop']])assert.doesNotThrow(()=>silent[key](...args),key);
for(const identity of Object.keys(IDENTITY_ROUTES)){
  const run=sit({identity,pick:({options})=>/不詳|建檔/.test(options[0])?1:0});
  await play(run,({manager})=>manager.runSave.completedStoryModules.includes('M6'));
  assert.equal(run.manager.currentRouteStep,'M7',identity);
}
for(const gone of ['./src/story/IdentityM6Memories.js','./src/art/IdentityM6MemoryArt.js'])assert.equal(existsSync(new URL(gone,import.meta.url)),false,'the old film is gone');
console.log('PASS sixth floor: the drill tape lacks one voice per route, no name/ID leak, one held line, silent fallback, one completion, machine off when left');
process.exit(0);
