// What 小滿 is for: she counts the player's own wrong answers, and gives a true piece of the name for
// three of them. What counts, what does not, that it lasts, and that it is read where it is needed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const log=console.log;console.log=console.info=()=>{};
const X=await import('../src/story/Xiaoman.js'),{BeatPlayer}=await import('../src/story/BeatPlayer.js'),C=await import('../src/story/Confrontation.js');
const {IdentityManager}=await import('../src/core/IdentityManager.js'),{CANDIDATES,badgeRadical,addScar}=await import('../src/story/CaseNotes.js'),{questionsFor,askWitness}=await import('../src/story/WitnessQuestions.js');
const {IDENTITY_ROUTES}=await import('../src/story/IdentityRoutes.js'),{getIdentityRouteScene}=await import('../src/story/IdentityRouteScenes.js');
const {STROKES}=await import('../src/art/FingerWriting.js');
const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8'),pass=text=>log('PASS '+text);
let json=null;const store={getItem:()=>json,setItem:(_,v)=>{json=v;}},ROLES=['ZHANG','LI','ZHOU','CHEN'],shift=role=>{json=null;return IdentityManager.createForTest(role,store);};

// 1. The pieces: what each character is made of. Hers are in this name and in no other.
const MADE={張:'弓長',守:'宀寸',恆:'忄亙',李:'木子',承:'手',禮:'礻豊曲豆',周:'冂土口',啟:'戶口攵',文:'文',陳:'阝東木日',柏:'木白',勳:'熏力'};
for(const role of ROLES){
  const own=CANDIDATES.find(p=>p.identity===role),parts=name=>[...name].flatMap(ch=>{assert(MADE[ch],ch);return [...MADE[ch],ch];});
  assert.equal(X.PIECES[role].length,2);assert.equal(new Set(X.PIECES[role]).size,2);
  for(const piece of X.PIECES[role]){
    assert(parts(own.name).includes(piece),`${piece} is not in ${own.name}`);
    for(const other of CANDIDATES)if(other!==own)assert(!parts(other.name).includes(piece),`${piece} is in ${other.name} too`);
    assert(!['弓','木','冂','阝'].includes(piece),piece+' is on the badge of the man with the knife, where it leads astray');
  }
  for(const piece of X.PIECES[role]){const strokes=STROKES[piece];assert(strokes?.length>=2,piece+' cannot be written');for(const s of strokes)for(const at of s)assert(at.every(v=>v>=0&&v<=100));}
  assert(!X.PIECES[role].includes(badgeRadical(shift(role))?.radical));
}
pass('every piece is in the right name and in no other');

// 2. What counts: only what the player chose.
{
  let wrong=0,scars=0;const hooks={context:()=>({round:1,identity:'LI'}),alive:()=>true,flag(){},scar(){scars++;},wrong(){wrong++;}};
  const player=Object.assign(Object.create(BeatPlayer.prototype),{hooks,context:()=>({round:1}),alive:()=>true,play:async()=>({done:true}),ask:async()=>player.answer});
  const choice={flag:'F',title:'',body:'',options:[{text:'a',value:'A',scar:1},{text:'b',value:'B'}]};
  player.answer=1;await player.choose(choice);assert.deepEqual([wrong,scars],[0,0]);
  player.answer=0;await player.choose(choice);assert.deepEqual([wrong,scars],[1,1]);
  await player.choose({...choice,freeIn:[1]});assert.deepEqual([wrong,scars],[1,1],'where it costs nothing it is not a mistake');
  await player.choose({...choice,options:choice.options.map(o=>({...o,scar:1}))});assert.deepEqual([wrong,scars],[1,2],'where every answer costs, none was the wrong one');scars=1;
  player.addScar({reason:'script'});assert.deepEqual([wrong,scars],[1,2],'a scratch the story gives is nobody\'s answer');
  assert.match(read('story/IdentityRouteDirector.js'),/wrong:\(\)=>wrongAnswer\(manager\)/);
  const m=shift('LI');addScar(m,'caught');assert.equal(X.handsOnGlass(m.runSave).hands,0,'being caught does not count');
  // Every night has enough of them for her to come, and none forces her.
  for(const role of ROLES){
    let can=0;for(const step of IDENTITY_ROUTES[role])for(const beat of getIdentityRouteScene(step,role,{round:1})){const walk=list=>{for(const item of list||[])if(item.choice){const o=item.choice.options;if(o.some(x=>x.scar)&&o.some(x=>!x.scar)&&!item.choice.freeIn?.includes(1))can++;for(const x of o)walk(x.then);}};walk(beat.play);}
    assert(can>=2,role+' has '+can);
  }
}
{
  const {sit,play}=await import('./story/play.mjs'),run=sit({identity:'ZHANG',pick:({options})=>/先建「不詳男」，讓他|按建檔/.test(options[0])?1:0}),{manager,gameState,director}=run;let tried=0;
  await play(run,()=>{
    if(director.busy||tried)return false;
    const claim=C.CLAIMS.find(c=>C.openClaim(manager,c.actor,gameState));if(!claim)return false;
    const before=manager.runSave.xiaoman?.wrong||0,keys=[...(claim.keys.ZHANG||[]),...claim.keys.all],bad=C.proofsFor(manager,gameState).find(p=>!keys.includes(p.id)),good=C.proofsFor(manager,gameState).find(p=>keys.includes(p.id));
    if(!bad||before>1)return false;tried=1;
    assert.equal(C.present(manager,claim.actor,bad.id,gameState).right,false);assert.equal(manager.runSave.xiaoman.wrong,before+1,'the wrong thing on the table');
    assert.equal(C.present(manager,claim.actor,good.id,gameState).right,true);assert.equal(manager.runSave.xiaoman.wrong,before+1,'the right one costs nothing');return false;
  });
  assert(tried,'nothing could be shown to anybody');
}
{
  const panel=read('ui/SignOutPanel.js'),sign=panel.slice(panel.indexOf('  sign(){'),panel.indexOf('  // The shift is over and saved.'));
  assert(sign.indexOf("answer.code==='OK'")<sign.indexOf('wrongAnswer(this.manager)'),'only after a refusal');assert(sign.indexOf('wrongAnswer(this.manager)')<sign.indexOf('answer.exhausted'));
  assert(!panel.slice(panel.indexOf('  trySign(){'),panel.indexOf('  sign(){')).includes('wrongAnswer'),'an empty slot is not an answer');assert.match(panel,/await this\.onWrongPins\(\)\)this\.renderGlass\(\)/);
}
pass('choices that scratch, a wrong thing on the table and a refused sign-out count; nothing else does');

// 3. Three and she comes; it lasts over a reload and ends with the shift.
for(const role of ROLES){
  let m=shift(role);const state=()=>X.handsOnGlass(m.runSave);assert.deepEqual(state(),{hands:0,fresh:false,due:false,gentle:false});assert.deepEqual(X.writtenPieces(m),[]);
  X.wrongAnswer(m);assert.deepEqual([state().hands,state().fresh,state().due],[1,true,false]);X.handSeen(m);assert.equal(state().fresh,false);
  X.wrongAnswer(m);m=new IdentityManager(store);assert.deepEqual([state().hands,state().fresh,state().due],[2,true,false],'after a reload');
  X.wrongAnswer(m);X.wrongAnswer(m);assert(state().due);assert.equal(m.runSave.xiaoman.wrong,3,'she comes once for three, not twice for six');
  const said=[];for(let n=0;n<3;n++){said.push(X.sheCame(m));assert.deepEqual([state().hands,state().due],[0,false]);}
  assert.deepEqual(said,[...X.PIECES[role],X.PIECES[role][1]]);assert.deepEqual(X.writtenPieces(m),X.PIECES[role]);
  m.recordEvidence({id:'call:answer',category:'witness',milestone:m.currentRouteStep,visibleText:'x'});assert(state().gentle,'whoever fetched her from the hall is not frightened');
  m.startNewRun({restart:true});assert.deepEqual(X.writtenPieces(m),[]);
}
m9:{const m=shift('LI');m.runSave.xiaoman={wrong:'x',visits:-4};assert.deepEqual(X.handsOnGlass(m.runSave).hands,0);assert.deepEqual(X.writtenPieces(m),[]);m.runSave.runEnded=true;X.wrongAnswer(m);assert.equal(m.runSave.xiaoman.wrong,'x');}
pass('three wrong answers, one visit, one piece; kept with the shift');

// 4. Who she is: said once each by people who are there anyway, and only when there is something to ask about.
{
  const m=shift('LI'),of=actor=>questionsFor(m.runSave,actor).find(q=>q.id.endsWith(':hands'));
  for(const actor of ['lin','cleaner'])assert(!of(actor));
  X.wrongAnswer(m);for(const actor of ['lin','cleaner']){const q=of(actor);assert.equal(q.label,'玻璃上的小手印是誰的？');assert([...q.reply].length<=62,q.reply);assert.equal(askWitness(m,actor,q),q.reply);}
  for(const actor of ['er','watch','history'])assert(!of(actor));
  const clerk=questionsFor(m.runSave,'clerk')[0];askWitness(m,'clerk',clerk);assert.match(questionsFor(m.runSave,'clerk')[0].reply,/等她爸爸，工務組的。小滿以前住過院/);
  assert.deepEqual(X.XIAOMAN.ask.join(''),'「大哥哥，陪我玩嗎？這次換你猜，你叫什麼名字。」');
  const text=[...X.XIAOMAN.ask,X.XIAOMAN.piece,...X.XIAOMAN.hands,...Object.values(X.XIAOMAN.whose)].join('');assert(!/任務|選項|玩家|累積|次數/.test(text));assert([...text].length<230,'only a few sentences: '+[...text].length);
}
pass('two people can say whose hands they are, and she says why she asks');log('XIAOMAN GAME PASS');process.exit(0);
