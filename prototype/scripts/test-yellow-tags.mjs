// The yellow tags: every text is the one of the script and short enough, every sheet can be solved, a wrong press costs
// nothing and says why, whoever puts it down finds what was right where he left it (the wires come loose), and what has
// been tried stays tried over all shifts. Then the things themselves are put into an empty floor and followed to the end.
// No screen: the page is the one of scripts/story/paper-dom.mjs. node scripts/test-yellow-tags.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openPage,page,key,byId,byData,byClass,listeners,pageTime} from './story/paper-dom.mjs';
const canvas={getContext:()=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?t=>({width:t.length*20}):()=>({addColorStop(){}}),set:(o,k,v)=>{o[k]=v;return true;}}),style:{}};
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>canvas};
const say=console.log;console.log=console.info=()=>{};
const T=await import('../src/story/YellowTags.js'),{IdentityManager}=await import('../src/core/IdentityManager.js');
const {STOPS,YELLOW,NINE,stopById,tagState,stepOf,labelOf,tagLead,allTexts,tagPage}=T;
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8'),pass=text=>say('PASS '+text);
const RUN=['LI','ZHANG','ZHOU','CHEN'],store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const night=(who='LI',storage)=>IdentityManager.createForTest(who,storage||store());

// ---- 1. the words -----------------------------------------------------------------------------------------------
{
  const script=JSON.parse(read('story/yellow-tags.json')),mine=allTexts().map(([,text])=>text),whole=new Set([...mine,...STOPS.map(tagPage),YELLOW.picture.on+YELLOW.picture.off,'{樓層}：{給小滿的那一句}','{樓層}｜{給小滿的那一句}']);
  const bare=text=>text.replace(/^「|」$/g,'');
  for(const [id,list] of Object.entries(script))for(const text of list)assert(whole.has(text),`${id}: the script says ${text}`);
  const all=Object.values(script).flat().join('\n');
  // The title of the book is the one the room gave it.
  for(const [path,text] of allTexts())assert(path==='all.book.title'||all.includes(bare(text)),`${path} is in no script: ${text}`);
  const shared=read('../../docs/narrative-v3/shared.md').replace(/\s/g,'');
  for(const text of whole)for(const part of text.split('\n'))assert(shared.includes(part.replace(/\s/g,'')),'shared.md 6.14 lacks '+part);
  const most=(list,n,what)=>{for(const text of list)assert([...text].length<=n,`${what} is ${[...text].length} long: ${text}`);};
  most([YELLOW.label,YELLOW.thumb,YELLOW.leave,YELLOW.picture.label,YELLOW.picture.hang,YELLOW.picture.windows,YELLOW.high.label,YELLOW.book.label,YELLOW.red.label,YELLOW.alarm.label,YELLOW.stars.label,YELLOW.back1,
    ...STOPS.flatMap(i=>[i.act,i.after,i.latch,i.pocket,i.press].filter(Boolean))],14,'a label');
  most(STOPS.flatMap(i=>[i.lead,i.open,i.learn,i.missing,i.ready,i.signed,i.wrong,i.first,i.late,i.empty,i.plugged,i.wrapped,i.found?.text,i.extra?.text,...i.say,...i.right.map(l=>l.text)].filter(Boolean)),62,'a line');
  most([YELLOW.first,YELLOW.thumbFirst,YELLOW.thumbThird,YELLOW.more,YELLOW.enough,YELLOW.guard,...YELLOW.ending.map(l=>l.text),...YELLOW.nine.map(l=>l.text),...YELLOW.signOut.map(l=>l.text),...YELLOW.high.say,...YELLOW.alarm.say,...YELLOW.stars.say,...YELLOW.horse,YELLOW.jacket],62,'a line');
  most([...STOPS.map(tagPage),YELLOW.back,...YELLOW.picture.pages,YELLOW.book.first,YELLOW.book.empty,YELLOW.book.signed,...YELLOW.red.pages,stopById('s1').form.page],90,'a page');
  const {CANDIDATES}=await import('../src/story/CaseNotes.js'),{IDENTITY_PROFILES}=await import('../src/core/IdentityManager.js');assert(CANDIDATES);
  for(const [path,text] of allTexts()){
    for(const {name,employeeId} of Object.values(IDENTITY_PROFILES))assert(!text.includes(name)&&!text.includes(employeeId),path+' names a doctor');
    assert.doesNotMatch(text,/主線|支線|任務|線索|玩家|選項|關卡|通關|還缺|尚未|undefined/,path);assert.doesNotMatch(text,/跳房子|玩具電話|紅雨鞋|拍立得|茶水簿/,path);
  }
  // A sentence with her name in it is left out of the notebook (NightPromises.js), and a row must never need it.
  const {nightEntries}=await import('../src/story/NightPromises.js');
  for(const item of STOPS){assert.equal(nightEntries({x:{id:'tag:'+item.id,visibleText:item.learn}}).length,1);for(const row of [item.lead,item.open,item.ready,item.missing,item.signed].filter(Boolean))assert.doesNotMatch(row,/小滿/);}
  const {SIDE_TIES}=await import('../src/story/NightQuestions.js');assert.equal(SIDE_TIES['yellow-tags'],YELLOW.tie);
  pass(allTexts().length+' texts, word for word and short enough');
}

// ---- 2. what is kept ----------------------------------------------------------------------------------------------
const finish=(m,id)=>{T.readTag(m,id);if(['s1','s5'].includes(id))T.halfDone(m,id);T.solveTag(m,id);return T.pressThumb(m,id);};
const openBell=m=>m.recordEvidence({id:'route:M4:1',category:'route',milestone:'M4',visibleText:'x'});
{
  const m=night(),zone=id=>stopById(id).zone,row=id=>tagLead(zone(id),m);
  // 504 says nothing until one has been inside; everything else is on its row from the start.
  for(const item of STOPS)assert.equal(row(item.id),item.id==='s5'?'':item.lead,item.id);
  assert.equal(labelOf(m,'TAG_S5'),null);assert.equal(tagLead('skybridge',m),'');openBell(m);assert.equal(row('s5'),stopById('s5').lead);assert.equal(labelOf(m,'TAG_S5'),YELLOW.label);
  assert.equal(stepOf(m,'WINDOW_8F_2'),null,'no window before its tag has been read');
  assert.equal(T.pressThumb(m,'2f'),null,'no thumb on what was not tried');
  assert.deepEqual(T.readTag(m,'5f'),{fresh:true,first:true});assert.deepEqual(T.readTag(m,'5f'),{fresh:false,first:false});assert.deepEqual(T.readTag(m,'2f'),{fresh:true,first:false});
  assert.equal(row('2f'),stopById('2f').open);assert.equal(labelOf(m,'TAG_2F'),stopById('2f').act);assert.equal(stepOf(m,'TAG_2F'),'panel');
  T.solveTag(m,'2f');assert.equal(labelOf(m,'TAG_2F'),YELLOW.thumb);assert.equal(row('2f'),stopById('2f').open,'the row stays until the thumb is in the wax');
  assert.equal(T.pressThumb(m,'2f'),YELLOW.thumbFirst);assert.equal(T.pressThumb(m,'2f'),null,'once');assert.equal(m.runSave.evidence['tag:2f'].visibleText,stopById('2f').learn);
  assert.equal(labelOf(m,'TAG_2F'),stopById('2f').after);assert.equal(row('2f'),YELLOW.more);assert.equal(row('1f'),stopById('1f').open);
  // One at a time or all at once; each window lights once.
  assert.equal(stepOf(m,'PLAY_PICTURE'),'hang');assert.deepEqual(T.hangTags(m),['2f']);assert.deepEqual(T.hangTags(m),[]);assert.equal(tagState(m).windows,2);assert.equal(stepOf(m,'PLAY_PICTURE'),'windows');
  assert.equal(row('1f'),'遊戲室的畫，再亮三扇窗就能開大燈');assert.equal(finish(m,'3f'),'');assert.equal(finish(m,'s5'),YELLOW.thumbThird);assert.equal(row('3f'),YELLOW.more);finish(m,'8f');
  assert.equal(row('3f'),YELLOW.enough,'one lit at the start, one hung, three in the pocket');assert.equal(labelOf(m,'TAG_8F'),null,'it came along');assert.equal(labelOf(m,'WINDOW_8F_1'),stopById('8f').after);
  assert.equal(stepOf(m,'TAG_1F'),'read');T.readTag(m,'1f');assert.equal(stepOf(m,'TAG_1F'),'wrapped');assert(!T.connectWires(m),'not before five windows');
  assert.deepEqual(T.hangTags(m),['3f','8f','s5']);assert.equal(tagState(m).windows,5);assert.equal(row('1f'),stopById('1f').ready);assert.equal(row('3f'),YELLOW.enough);assert.equal(labelOf(m,'TAG_1F'),stopById('1f').act);
  assert(!T.lightRoom(m));assert(T.connectWires(m));assert.equal(labelOf(m,'TAG_1F'),YELLOW.back1,'connected, and the page closed before she came');
  // Four were enough. Everything is still there after the page has been loaded again, and in the next shift.
  const again=new IdentityManager(m.storage);assert.deepEqual(tagState(again),tagState(m));assert(T.lightRoom(again));assert(!T.lightRoom(again));assert.equal(again.runSave.evidence['tag:1f'].visibleText,stopById('1f').learn);
  assert.equal(tagLead(zone('1f'),again),'');assert.equal(labelOf(again,'TAG_1F'),stopById('1f').after);assert.equal(labelOf(again,'PLAY_HIGH_SWITCH'),null);assert(!T.nineDue(again));
  again.startNewRun({forceIdentity:'ZHOU',restart:true});assert.equal(Object.keys(again.runSave.evidence).filter(k=>k.startsWith('tag:')).length,0,'the books of the shift start empty');
  assert(tagState(again).lit&&tagState(again).done.length===4,'what was tried stays tried');assert.equal(stepOf(again,'TAG_2F'),'after');assert.equal(stepOf(again,'TAG_S5'),null,'his bell waits for his scene in every shift');assert.equal(tagLead(zone('3f'),again),YELLOW.more);
  // The rest, and the last two lines once.
  for(const id of ['4f','5f','7f','s1','s2'])finish(again,id);assert.equal(tagLead(zone('4f'),again),YELLOW.enough);assert.deepEqual(T.hangTags(again),['4f','5f','7f','s1','s2']);assert(T.nineDue(again));assert(T.sayNine(again));assert(!T.sayNine(again));
  for(const item of STOPS)assert.equal(tagLead(item.zone,again),'','nothing is left to say on '+item.id);
  pass('every row in its three states, four tags are enough, all nine, a reload and the next shift');
}
{ // any order
  let seed=7;const mix=list=>[...list].sort(()=>((seed=seed*16807%2147483647)&1)-.5);
  for(let n=0;n<40;n++){const m=night(RUN[n%4]);openBell(m);let said=[];for(const id of mix(NINE).slice(0,4)){said.push(finish(m,id));if(n%3)T.hangTags(m);}T.hangTags(m);assert.deepEqual(said,[YELLOW.thumbFirst,'',YELLOW.thumbThird,'']);assert(T.connectWires(m)&&T.lightRoom(m));}
  // The free walk can do everything and keeps nothing.
  T.forgetLoose();assert.equal(stepOf(null,'TAG_S5'),'read');for(const id of NINE)finish(null,id);assert.equal(T.hangTags(null).length,9);assert(T.connectWires(null)&&T.lightRoom(null)&&T.sayNine(null));assert.equal(tagState(night()).read.length,0);T.forgetLoose();assert.equal(tagState(null).hung.length,0);
  // A save from before, a broken one, one with something in it that no longer exists.
  assert.deepEqual(tagState({metaSave:{}}).done,[]);assert.deepEqual(T.cleanTags('x').hung,[]);assert.deepEqual(T.cleanTags({done:['2f','2f','9f'],hung:['3f','2f'],read:7,lit:1}).hung,['2f']);
  const old={'tag:2f':{id:'tag:2f',visibleText:'other words'},'tag:9f':{id:'tag:9f',visibleText:'gone'},'upper:x':{}};T.renewTags(old);assert.equal(old['tag:2f'].visibleText,stopById('2f').learn);assert(!old['tag:9f']&&old['upper:x']);
  const m=night(),ended=night();ended.runSave.runEnded=true;finish(m,'2f');T.solveTag(ended,'2f');T.pressThumb(ended,'2f');assert(!ended.runSave.evidence['tag:2f']);
  pass('forty ways round, the free walk, old and broken saves');
}
{ // the book of the play room, the guard, the item, the sign-out
  const m=night(),{carriedItems,itemPages,useHint}=await import('../src/story/CarriedItems.js'),{memoryOf}=await import('../src/story/TheyRemember.js'),game={getFlag:()=>false,isTaskComplete:()=>false};
  assert.deepEqual(T.bookPages(m)[1],YELLOW.book.empty);m.recordEvidence({id:'x17:named',category:'witness',milestone:'M1',visibleText:'x'});assert.equal(T.bookPages(m)[1],YELLOW.book.empty,'he comes to a lit room');assert.deepEqual(T.signOutLines(m),[]);
  assert(!carriedItems(m,game).some(i=>i.id==='yellow-tags'));for(const id of ['s1','2f','7f','3f'])finish(m,id);const item=carriedItems(m,game).find(i=>i.id==='yellow-tags');assert(item.optional);
  assert.deepEqual(itemPages(item,m,game),['2f','7f','3f'].map(id=>`${stopById(id).floor}｜${stopById(id).tag.her}`),'the three that came last');assert.equal(useHint({type:T.TAG_TYPE,id:'PLAY_PICTURE'},m,game),'用黃牌子');assert.equal(useHint({type:T.TAG_TYPE,id:'TAG_1F'},m,game),'');
  assert.notEqual(memoryOf(m.runSave,'security')?.id,'wang-light');T.hangTags(m);assert(!carriedItems(m,game).some(i=>i.id==='yellow-tags'));assert.equal(T.windowPages(m).length,3);assert.equal(T.windowPages(m).at(-1),YELLOW.picture.safe);
  // What it is good for: on a floor whose window is lit the man in the white coat does not turn up on his own; on the others he does, and where the story calls for him too.
  {const {StalkerEncounters}=await import('../src/story/StalkerEncounters.js');
    for(const [zoneId,safe] of [['first_campus_2f',true],['first_campus_3f',true],['first_campus_7f',true],['second_campus_1f',true],['first_campus_4f',false],['first_campus_5f',false],['first_campus_1f',false],['skybridge',false]]){
      const he=new StalkerEncounters({controller:{position:{x:0,y:1.7,z:0}},identityManager:m,audio:{},doc:null,random:()=>0});he.zoneId=zoneId;he.record().glimpsed=true;
      he.eligible=id=>id==='hunt';assert.equal(he.pickScene(),safe?null:'hunt',zoneId);he.eligible=id=>id==='er_2f';assert.equal(he.pickScene(),'er_2f','the encounters of the story stay');
      assert.equal(T.litFloor(m,zoneId),safe);
    }
  }
  assert.match(T.windowPages(m)[0],/^一院 2F：.*\n一院 3F：.*\n一院 7F：/);
  const line=T.windowsLine(m);assert.equal(line,'亮了：地下車庫、一院 2F、3F、7F、二院 1F。還暗著：一院 4F、5F、8F、二院 2F、5F。');assert([...line].length<=62);
  T.connectWires(m);T.lightRoom(m);assert.equal(T.bookPages(m)[1],YELLOW.book.signed);assert.equal(T.signOutLines(m).length,2);assert.equal(tagLead('first_campus_1f',m),stopById('1f').signed);T.seeBook(m);assert.equal(tagLead('first_campus_1f',m),'');
  assert.equal(memoryOf(m.runSave,'security').text,YELLOW.guard);
  // Nothing of it changes what 04:09 asks for.
  const {caseStatus}=await import('../src/story/CaseStatus.js'),plain=night();assert.deepEqual(caseStatus(m),caseStatus(plain));
  pass('the book, the guard, the pocket, the morning; the sign-out asks for nothing more');
}

// ---- 3. right and wrong ----------------------------------------------------------------------------------------------
{
  const seven=stopById('7f');assert.deepEqual([0,1,2,3,4,5,6].map(turn=>T.bowlsRight(seven,turn)),[6,1,1,0,1,2,1]);assert.equal(T.turnLine(seven,5),'對了兩碗。');assert.equal(T.turnLine(seven,3),seven.wrong);
  const s2=stopById('s2');assert.deepEqual(s2.panel.frames.map((_,i)=>T.stopLine(s2,i)),[s2.wrong,s2.wrong,s2.wrong,s2.wrong,'',s2.late]);
  const s1=stopById('s1'),n=s1.panel.garments.length;assert.equal(n,9);assert.equal(T.underLamp(s1,.62*8,.62),8);assert.equal(T.underLamp(s1,.62*8+.29,.62),8);assert.equal(T.underLamp(s1,.62*17,.62),8,'it comes round again');assert.equal(T.underLamp(s1,.62*3+.31,.62),-1);
  assert.equal(T.garmentLine(s1,-1),s1.empty);assert.equal(T.garmentLine(s1,8),'');assert.equal(T.garmentLine(s1,0),'領口縫著編號 1108。要找的是沒有編號的。');assert.match(T.garmentLine(s1,5),/星星、月亮和兔子/);assert.equal(s1.panel.garments.filter(([,number])=>!number).length,1);
  const seen=new Set();for(let i=0;i<60;i++){const pane=T.looseWindow('seed'+i);assert([2,3,6].includes(pane));assert.equal(pane,T.looseWindow('seed'+i));seen.add(pane);}assert.equal(seen.size,3);
  pass('seven positions, six pictures, nine garments, one loose window a shift');
}

// ---- 4. the sheets, with the hands --------------------------------------------------------------------------------------
openPage();const still=pageTime(40);
const {openPanel,pressTag,handBar,forgetPanels}=await import('../src/ui/HandPanels.js');
const tick=(ms=0)=>new Promise(done=>setTimeout(done,ms)),until=async(test,what)=>{for(let i=0;i<900;i++){if(test())return;await tick(40);}throw Error('never: '+what);};
const status=()=>byClass('hp-status').textContent,sheet=()=>byId('hand-panel'),thing=id=>byData('thing',id,sheet()),place=id=>byData('place',id,sheet());
/** Every way out, once: the button, the key. Nothing is left on the page and nobody goes on listening. */
async function leave(id,how){const quiet=listeners(),open=openPanel(id);assert(sheet().classList.contains('modal-overlay')&&sheet().classList.contains('active'),'an open window like the others');assert.equal(sheet().getAttribute('role'),'dialog');assert(page.activeElement?.isConnected,'the keys start on the sheet');if(how==='key')key('keydown','Escape');else byClass('hp-leave').click();assert.equal(await open,false);assert.equal(sheet(),null);assert.equal(listeners(),quiet,id+' still listens');}
for(const id of ['2f','3f','4f','5f','7f','s2','1f']){forgetPanels();await leave(id,'key');await leave(id,'button');}
forgetPanels();
{ // films
  let open=openPanel('2f');place('chest').click();thing('small').click();assert.equal(byClass('hp-see').textContent,'很小的手。五根手指張得很開。');place('hand').click();assert.equal(status(),stopById('2f').wrong);place('small').click();assert.equal(status(),'');assert(thing('small').disabled);
  byClass('hp-leave').click();assert.equal(await open,false);open=openPanel('2f');assert(thing('small').disabled,'what is in its jacket stays there');
  for(const id of ['knee','hand','chest']){thing(id).click();place(id).click();}assert.equal(await open,true);
}
{ // tools, and the place that is hers
  let open=openPanel('5f');place('child').click();assert.equal(status(),stopById('5f').panel.child);thing('hammer').click();place('child').click();assert.equal(status(),stopById('5f').panel.child);thing('hammer').click();place('tape').click();assert.equal(status(),stopById('5f').wrong);place('hammer').click();
  byClass('hp-leave').click();await open;open=openPanel('5f');assert(thing('hammer').disabled);for(const id of ['driver','torch','tape','pliers']){thing(id).click();place(id).click();}assert.equal(await open,true);
}
{ // wires: they come loose again
  const item=stopById('1f');let open=openPanel('1f');thing('green').click();assert.equal(status(),item.first);thing('purple').click();thing('black').click();assert.equal(status(),item.wrong);thing('red').click();byClass('hp-leave').click();assert.equal(await open,false);
  open=openPanel('1f');assert(!thing('purple').disabled);for(const id of item.panel.order)thing(id).click();assert.equal(await open,true);
}
{ // four sheets: a hint after the sixth, whatever one does it can be finished
  const item=stopById('3f'),tiles=()=>sheet().all(c=>c.dataset.at!==undefined),swap=(a,b)=>{tiles()[a].click();tiles()[b].click();};let open=openPanel('3f');assert.deepEqual(tiles().map(t=>t.dataset.sheet),['C','A','D','B']);
  tiles()[1].click();tiles()[1].click();for(let i=0;i<5;i++){swap(0,1);assert.equal(status(),item.wrong);}swap(0,1);assert.equal(status(),item.wrong+item.panel.hint);
  byClass('hp-leave').click();await open;open=openPanel('3f');const at=id=>tiles().findIndex(t=>t.dataset.sheet===id);['A','B','C','D'].forEach((id,i)=>{if(at(id)!==i)swap(at(id),i);});assert.equal(await open,true);
}
{ // the round table
  const item=stopById('7f');let open=openPanel('7f');byData('turn','left').click();await until(()=>status(),'a word about it');assert.equal(status(),T.turnLine(item,2));byClass('hp-leave').click();await open;open=openPanel('7f');
  for(let i=0;i<2;i++){byData('turn','left').click();await tick(60);}assert.equal(await open,true);
  forgetPanels();open=openPanel('7f');const said=[];for(let i=0;i<4;i++){byData('turn','right').click();await tick(60);said.push(sheet()?status():'');}assert.equal(await open,true);assert.deepEqual(said.slice(0,3),['對了一碗。','對了兩碗。','對了一碗。']);
}
{ // the machine: wrong, right, said for him, and at last ten lamps
  const item=stopById('4f'),says=()=>byClass('hp-says').textContent,answer=i=>byData('answer',String(i));let open=openPanel('4f');
  await until(()=>says()==='「杯子。」','the first card');answer(1).click();assert.equal(status(),item.wrong);await until(()=>says()==='「杯子。」'&&!answer(0).disabled,'once more');answer(0).click();await until(()=>says()==='「湯匙。」','the key');
  byClass('hp-leave').click();await open;open=openPanel('4f');await until(()=>says()==='「湯匙。」','it goes on where it was');answer(1).click();await until(()=>says()==='「椅子。」','the shoe');answer(1).click();await until(()=>says()===item.panel.last.says,'hers');
  assert.deepEqual([answer(0).textContent,answer(1).textContent],['替他說','等他']);answer(0).click();assert.equal(status(),item.panel.last.speakFor);await until(()=>!answer(1).disabled,'the card comes back');answer(1).click();assert(answer(0).disabled);assert.equal(await open,true);
}
{ // the tape
  const item=stopById('s2'),stop=()=>byClass('hp-stop').click(),on=async cls=>{byClass(cls).click();await tick(30);};let open=openPanel('s2');stop();assert.equal(status(),item.wrong);assert(byClass('hp-back').disabled);
  for(let i=0;i<5;i++)await on('hp-on');assert(byClass('hp-on').disabled);stop();assert.equal(status(),item.late);byClass('hp-leave').click();await open;open=openPanel('s2');assert.match(byClass('hp-says').textContent,/^01:30/,'the tape stays where it was left');await on('hp-back');stop();
  await until(()=>byClass('hp-tear'),'the sticker');assert.equal(byClass('hp-says').textContent,item.right[0].text);assert.equal(byClass('hp-after').textContent,item.right[1].text+item.right[2].text);byClass('hp-tear').click();assert.equal(await open,true);
}
{ // the thumb: a tap is not enough, held it is, with a finger or a key; and it can be put off
  const press=()=>byClass('hp-thumb');let open=pressTag('2f');press().emit('pointerdown');await tick(40);press().emit('pointerup');await tick(2000);assert(sheet(),'a tap leaves no thumb');byClass('hp-leave').click();assert.equal(await open,false);
  open=pressTag('2f');press().emit('pointerdown');assert.equal(await open,true);open=pressTag('2f');await tick(11000);key('keydown','KeyE');assert.equal(await open,true);open=pressTag('2f');await tick(11000);press().emit('click',{detail:0});assert.equal(await open,true,'whoever can only click');
  let bar=handBar({label:'x',ms:900});assert(byId('hand-bar'));key('keydown','Escape');assert.equal(await bar.promise,false);assert.equal(byId('hand-bar'),null);bar=handBar({label:'x',ms:-1,leave:false});byClass('hb-hit').click();assert.equal(await bar.promise,true);
  let runs=[];bar=handBar({ask:'a',label:'x',down:()=>runs.push('down'),up:s=>runs.push(typeof s)});byClass('hb-hit').emit('pointerdown');byClass('hb-hit').emit('pointerup');assert.deepEqual(runs,['down','number']);bar.close(false);await bar.promise;
}
pass('seven sheets, the thumb and the bar: wrong tries cost nothing, every way out is a way out');

// ---- 5. in a room ----------------------------------------------------------------------------------------------------------
{
  const THREE=await import('three'),{placeStop,tagRoom,guardAlarm,coldStars}=await import('../src/art/YellowTag.js'),{TAG_PLACES}=await import('../src/art/TagPlaces.js'),{RoomMoments}=await import('../src/art/RoomMoments.js');
  assert.deepEqual(Object.keys(TAG_PLACES).sort(),STOPS.map(i=>i.zone).sort());
  const sounds=[],sound=new Proxy({isAudioReady:()=>false},{get:(o,k)=>o[k]||(()=>sounds.push(k))}),told=[],ui={showSubtitle:(who,text)=>told.push(text)};
  const floor=(wing)=>{const group=new THREE.Group(),room=new THREE.Group(),lamp=new THREE.PointLight(0xffffff,8);group.add(room);lamp.position.set(-9,3,-4);group.add(lamp);const tube=new THREE.Mesh(new THREE.BoxGeometry(1,.1,.1),new THREE.MeshBasicMaterial());tube.userData.practicalEmitter=true;room.add(tube);
    return {zoneGroup:group,interactables:[],colliders:[],lamp,tube,wings:wing?[{id:wing,rect:[-15.9,-15.9,-3.4,-8.2],group:room,lights:[],openings:[{door:[-9,-8.2]}],borrowed:[{here:{power:15}},{here:{power:14}}]}]:[]};};
  const budget={'2f':8,'3f':8,'4f':9,'5f':9,'7f':9,'8f':6,s1:20,s2:9,s5:17,'1f':18,red:5};
  for(const [id,most] of Object.entries(budget)){
    const z=floor(id==='1f'?'1f_play':null);placeStop(z,id);let draws=0,lights=0;z.zoneGroup.traverse(o=>{if(o.isMesh&&o.material.visible!==false&&o!==z.tube)draws++;if(o.isLight)lights++;});assert.equal(lights,1,id+' brings a lamp');assert(draws<=most,`${id} costs ${draws} draws`);
    const ids=[...z.yellow.objects.keys()];if(id!=='red')assert(ids.includes(stopById(id).object),id);assert.equal(new Set(ids).size,ids.length);assert.equal(z.interactables.length,ids.length);
    for(const o of z.interactables){const b=new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());assert([b.x,b.y,b.z].filter(v=>v>=.28).length>=2,`${o.userData.id} is small to aim at: ${b.toArray()}`);assert.equal(o.userData.type,T.TAG_TYPE);assert(!o.userData.pages);}
    const m=night();openBell(m);const run=(s,ctx={})=>{for(let t=0;t<s;t+=1/30)z.yellow.update(1/30,{manager:m,eye:{x:0,y:1.7,z:0},sound,ui,quiet:true,...ctx});};run(.1);
    for(const o of z.interactables)assert.equal(o.userData.label,labelOf(m,o.userData.id)||'',o.userData.id);
    if(NINE.includes(id)){finish(m,id);run(.1);const front=[];z.zoneGroup.traverse(o=>{if(o.name==='YellowTag_front'){let seen=true;for(let n=o;n;n=n.parent)seen&&=n.visible;front.push(seen);}});assert(front.length&&front.every(seen=>!seen),id+': the tag is in the pocket and still hangs there');z.yellow.play('after',{sound});run(6);}
    run(3,{calm:true,eye:null});
  }
  { // the windows: it whistles until the latch is tight, never while somebody is after the player
    const z=floor();placeStop(z,'8f');assert.equal(z.interactables.length,8,'the tag and seven windows');const m=night();T.readTag(m,'8f');let heard=0;const audio={isAudioReady:()=>{heard++;return false;}},run=(s,ctx)=>{for(let t=0;t<s;t+=1/30)z.yellow.update(1/30,{manager:m,eye:{x:8,y:1.7,z:-10},sound:audio,ui,quiet:true,...ctx});};
    run(13,{});assert.equal(heard,2);run(13,{hunted:true});assert.equal(heard,2);T.solveTag(m,'8f');let echo=false;run(.1,{});z.yellow.play('latch',()=>{echo=true;});run(2.8,{});assert.equal(heard,2,'three seconds of silence');run(2,{});assert.equal(heard,3);assert(echo);run(20,{});assert.equal(heard,3);
  }
  { // the rail: a touch moves on by one, held it runs, and the jacket comes round
    const z=floor();placeStop(z,'s1');const m=night();T.readTag(m,'s1');const rail=z.yellow.acts.rail,run=s=>{for(let t=0;t<s;t+=1/30)z.yellow.update(1/30,{manager:m,eye:{x:88,y:1.7,z:6.8},sound,ui,quiet:true});};run(.2);assert.equal(rail.under(),-1,'at first the lamp is over a gap');
    rail.down(sound);run(.1);rail.up(.1);assert(!rail.still());run(2.4);assert(rail.still());const first=rail.under();assert(first>=0);let n=0;while(rail.under()!==8&&n++<9){rail.down(sound);run(.1);rail.up(.1);run(2.4);}assert.equal(rail.under(),8);const s1=stopById('s1');assert.equal(T.garmentLine(s1,rail.under()),'');
    rail.down(sound);run(3);assert(!rail.still());rail.up(3);run(.1);assert(rail.still());const pitch=z.colliders.length;assert.equal(pitch,1,'one cannot walk through it');
  }
  { // the bell flashes three times
    const z=floor();placeStop(z,'s5');const m=night();openBell(m);T.halfDone(m,'s5');let ended=false;z.yellow.update(.03,{manager:m});z.yellow.play('flash',()=>{ended=true;});const bulb=z.zoneGroup.getObjectByName('YellowBulb');let was=false,beats=0;for(let t=0;t<3;t+=1/60){z.yellow.update(1/60,{manager:m});const on=bulb.material.emissiveIntensity>2;if(on&&!was)beats++;was=on;}assert.equal(beats,3);assert(ended);
  }
  { // the play room: dim, the tags one after the other, and the end
    const z=floor('1f_play'),m=night(),lamp=z.wings[0].borrowed[0].here;openBell(m);placeStop(z,'1f');const run=(s,ctx={})=>{for(let t=0;t<s;t+=1/30)z.yellow.update(1/30,{manager:m,eye:{x:-8,y:1.7,z:-9.4},sound,ui,quiet:true,...ctx});};run(.1);assert.equal(lamp.power,15*.25);const off=z.tube.material.color.getHex();
    for(const id of NINE.slice(0,8))finish(m,id);let hung=false;const list=T.hangTags(m);z.yellow.play('hang',list,{sound},()=>{hung=true;});run(2);assert(!hung);run(4);assert(hung);
    T.connectWires(m);run(.1);z.yellow.play('ending',{});T.lightRoom(m);told.length=0;sounds.length=0;run(2.3);assert.deepEqual(told,[],'nothing at first');assert.equal(lamp.power,15*.25);assert.deepEqual(sounds,[]);run(.4);assert.deepEqual(told,[YELLOW.ending[0].text]);assert(sounds.includes('playDoorLockClack'));run(1.6);assert(Math.abs(lamp.power-15*1.33)<1e-6);assert.notEqual(z.tube.material.color.getHex(),off);run(1.4);assert.equal(told.length,2);
    run(1.2);assert(Math.abs(z.lamp.intensity-8*1.4)<.01,'the hall answers: '+z.lamp.intensity);run(5);assert.equal(told.length,3);run(26);assert(Math.abs(z.lamp.intensity-8)<.01,'and sinks back');assert(Math.abs(lamp.power-15*1.33)<1e-6,'the play room stays bright');
    finish(m,'s5');T.hangTags(m);told.length=0;run(8);assert.deepEqual(told,YELLOW.nine.map(l=>l.text));run(20);assert.equal(told.length,2,'once');assert(tagState(m).nine);
    // All nine first, then the switch: the same evening.
    const y=floor('1f_play'),k=night();openBell(k);placeStop(y,'1f');for(const id of NINE)finish(k,id);T.hangTags(k);T.connectWires(k);y.yellow.play('ending',{});T.lightRoom(k);told.length=0;for(let t=0;t<20;t+=1/30)y.yellow.update(1/30,{manager:k,eye:{x:-8,y:1.7,z:-9.4},sound,ui,quiet:true,calm:true});assert.deepEqual(told,[...YELLOW.ending,...YELLOW.nine].map(l=>l.text));
  }
  { // two small things that answer
    const wing={group:new THREE.Group()},z={interactables:[],zoneGroup:wing.group},m=new RoomMoments(z),S=new Proxy({},{get:()=>()=>{}}),kit={piece:(root,kind,build,x,y,zz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(.24,.2,.14),new THREE.MeshBasicMaterial());o.position.set(x,y,zz);root.add(o);return o;},glow:root=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(.1,.1),new THREE.MeshBasicMaterial());root.add(o);return o;},lit(){},swell:()=>0};
    guardAlarm(kit,S)(wing,m,0,.6,0);coldStars(kit,S)(wing,m,1,1.2,0);assert.deepEqual([...m.list.keys()],['MOMENT_GUARD_ALARM','MOMENT_COLD_STARS']);for(const one of m.list.values()){for(let t=0;t<=one.long;t+=.1)one.play(t,1);assert(one.when<one.long&&one.long<=16.5);assert.equal(one.say.length,2);}
  }
  assert(tagRoom);pass('ten stops in an empty floor: what they cost, what they say, how they end');
}

// ---- 6. the lists that know of it ---------------------------------------------------------------------------------------------
{
  const director=read('../src/story/IdentityRouteDirector.js'),quality=read('../src/art/QualitySettings.js'),hands=read('../src/art/OwnHands.js'),deploy=read('../../.github/workflows/deploy-pages.yml');
  assert.match(director,/id:'yellow-tags',state:'optional'/);assert.match(quality,/#hand-panel/);assert.match(hands,/yellow_tag/);assert.match(deploy,/test-yellow-tags\.mjs/);
  assert.doesNotMatch(read('../src/art/YellowTag.js'),/new THREE\.PointLight|new THREE\.SpotLight/);
  pass('the notebook, the resting picture, the hand, the publishing');
}
still();process.exit(0);
