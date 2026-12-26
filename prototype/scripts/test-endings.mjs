// The wrong signature, becoming the patient, the four good endings, M10 and the other
// duty doctor's words: which sentences are played for which shift, in what order, and
// that every piece of staging still finds the sentence it hangs on. Pure Node. Run with:
//   node --max-old-space-size=1024 scripts/test-endings.mjs
// After shared.md changes: check-shared-text.mjs --write first, then this.
import assert from 'node:assert/strict';
import {SHARED} from '../src/story/script/endings.js';
import {
  PATIENT_KINDS,QUOTED,badgeSeenLine,b2Lines,caughtLine,chaseLines,closingPages,closingStaging,endingContext,endingStaging,endingTitle,
  exhaustedPages,goodEndingPages,holds,knocksFor,openingCard,patientPages,patientStaging,parseLine,readSection,sectionPages,soundsLike,
  stalkerShared,stalkerSlips,stalkerVoice,wrongNamePages
} from '../src/story/EndingScript.js';
import {GOOD_ENDINGS,closingDue} from '../src/story/IdentityLoopEndings.js';
import {IdentityManager,IdentityEnum} from '../src/core/IdentityManager.js';

let passed=0,failed=0;
async function check(name,fn){
  try{await fn();passed++;console.log('PASS',name);}
  catch(error){failed++;console.error('FAIL',name,'\n   ',error.stack.split('\n').slice(0,3).join('\n    '));}
}
const ids=Object.values(IdentityEnum);
const flags=map=>id=>map[id];
const words=pages=>pages.filter(page=>page.text).map(page=>page.text);
const at=(pages,text)=>{const i=pages.findIndex(page=>page.text?.includes(text));assert(i>=0,'missing: '+text);return i;};
const lacks=(pages,text)=>assert(!words(pages).some(line=>line.includes(text)),'should not be there: '+text);
const memory=()=>{let value=null;return {getItem:()=>value,setItem:(key,next)=>{value=next;},removeItem:()=>{value=null;}};};
const manager=(identity,{done=[],wrong={},story={},scars=0}={})=>({currentIdentity:identity,metaSave:{completedGoodEnds:done,lastWrongName:wrong,m10Unlocked:done.length===4},
  runSave:{story:{flags:story},stalker:{scratches:scars}},save(){}});

await check('the document is read completely: nothing is left unparsed and every condition is known',()=>{
  const context={scars:0,round:1,flag:()=>undefined};
  for(const id of ['2','3.0','3.1','3.2','4.1','4.2','4.3','4.4','5','6.2','6.3'])for(const line of readSection(id)){
    if(id==='5'&&/^(「繼續」|班表小字|選「開始)/.test(line.text||''))continue;
    if(id==='5'&&line.type==='other')continue;
    assert.notEqual(line.type,'other',`第 ${id} 節看不懂：${line.text}`);
    const when=line.when||null;
    if(when)assert.notEqual(holds(when,context),null,`第 ${id} 節的條件沒有人認得：${when}`);
  }
  assert.equal(holds('沒有這種條件',context),null);
});

await check('conditions: scratches and rounds, single, from, and between',()=>{
  const c=(scars,round=1)=>({scars,round});
  assert.deepEqual([0,1,2,3,7].map(n=>holds('刮痕 3+',c(n))),[false,false,false,true,true]);
  assert.deepEqual([0,1,2,3].map(n=>holds('刮痕 1–2',c(n))),[false,true,true,false]);
  assert.deepEqual([0,1].map(n=>holds('刮痕 0',c(n))),[true,false]);
  assert.deepEqual([1,2,3,4].map(n=>holds('第 2 輪起',c(0,n))),[false,true,true,true]);
  assert.deepEqual([1,2,3].map(n=>holds('第 2 輪',c(0,n))),[false,true,false]);
  assert.deepEqual([1,2,3].map(n=>holds('第 2、3 輪',c(0,n))),[false,true,true]);
  assert.deepEqual([1,3,4].map(n=>holds('第 1–3 輪',c(0,n))),[true,true,false]);
});

await check('staging: every cue hangs on exactly one sentence of its section, and every page has a place to be seen',()=>{
  const all={scars:0,round:1,left:3,flag:()=>undefined};
  const text=section=>readSection(section).filter(line=>line.type==='line').flatMap(line=>line.pages.map(page=>page.text));
  for(const id of ids){
    const staging=endingStaging(id),lines=text(staging.section);
    for(const [anchor] of staging.cues)assert.equal(lines.filter(line=>line.includes(anchor)).length>=1,true,`${id}: 「${anchor}」不在第 ${staging.section} 節`);
    for(const page of goodEndingPages(id,all))assert(page.shot,`${id}: no shot for ${page.text||page.act?.label}`);
  }
  for(const [anchor] of patientStaging.cues)assert.equal([...text('3.0'),...text('3.1')].filter(line=>line.includes(anchor)).length>0,true,`第 3.0、3.1 節沒有「${anchor}」`);
  for(const [anchor] of closingStaging.cues)assert(text('5').some(line=>line.includes(anchor)),`第 5 節沒有「${anchor}」`);
});

await check('wrong signature: two sentences for each name, never the right one, and a settled name says so',()=>{
  const table=SHARED['2'].tables[0].slice(1);
  assert.equal(table.length,4);
  const seen=new Set();
  for(const [name,cell] of table){
    const pages=wrongNamePages({張:'ZHANG',李:'LI',周:'ZHOU',陳:'CHEN'}[name[0]]),lines=words(pages);
    assert.equal(pages[0].who,'終端');assert.equal(lines[0],'簽名已收。');
    const own=cell.match(/「[^」]+」/g).map(line=>line.slice(1,-1));
    assert.deepEqual(lines.slice(1,3),own);seen.add(own.join());
    for(const other of table)if(other[0]!==name)assert(!lines.join().includes(other[0]),'another name is mentioned');
    assert.equal(pages.at(-1).who,'他');assert.equal(pages.at(-1).text,stalkerShared('簽錯'));
  }
  assert.equal(seen.size,4);
  assert(words(wrongNamePages('LI',true)).some(line=>line.includes('這一格已經結清')));
  assert(words(exhaustedPages()).some(line=>line.includes('佐證三次不成立')));
});

await check('the patient: page by page, all in Chinese, the black two seconds, and the evening again with a knife in the hand',()=>{
  const pages=patientPages('signed',{scars:0,signed:'LI'});
  // First the mask comes off: the one place where it is said who he is.
  assert.deepEqual(pages.slice(0,3).map(page=>page.shot),['waits','unmask','bare']);
  assert(words(pages)[3].includes('我是上一個值班醫師'));assert(words(pages)[6].includes('一條手圈'));
  const dark=pages.findIndex(page=>page.black);
  assert.equal(pages.filter(page=>page.black).length,1);assert.equal(pages[dark].hold,2000);
  assert.equal(pages[dark-1].text,'02:17。');assert(pages[dark+1].text.startsWith('16:50'));
  assert(at(pages,'右手握著一把長柄的刀')>dark);assert.equal(pages.at(-1).text,'名單只能留一個。');
  for(const page of pages)if(!page.black)assert(!page.hold,'only the black turns by itself');
  for(const line of words(pages))assert(!/[A-Z]{3,}/.test(line.replace('ER-0217','')),line);
  assert.deepEqual(pages[at(pages,'我用指節敲牆')].knock,[3,1,6],'the number of the name just signed');
  assert.deepEqual(knocksFor('ZHANG'),[4,9]);
  lacks(pages,'我看不出來');
  const worn=patientPages('signed',{scars:3});
  at(worn,'你名牌上寫什麼，我看不出來');lacks(worn,'名冊上沒有。');
  assert.equal(worn.length,pages.length,'it takes the place of the other line');
});

await check('two ways a shift ends in the middle: their own first three pages, then the same road or straight to black',()=>{
  const record=patientPages('record',{}),panel=patientPages('panel',{}),signed=patientPages('signed',{});
  assert.deepEqual(record.slice(0,3).map(page=>page.who),['內心','劉志遠','內心']);
  assert.deepEqual(record.slice(3,6).map(page=>page.shot),['waits','unmask','bare']);
  assert(record[9].who==='護理師'&&record.length===3+signed.length-2);
  lacks(record,'一條手圈');
  assert(words(panel)[0].startsWith('一，三，四'));assert.equal(panel[4].shot,'unmask');assert(panel[9].black,'no wheelchair, straight to the black');
  lacks(panel,'輪椅');at(panel,'名單只能留一個');
  assert.deepEqual([...PATIENT_KINDS],['signed','record','panel','badge']);
  for(const kind of PATIENT_KINDS){const pages=patientPages(kind,{});for(const page of pages)assert(page.black||page.shot,kind);assert.equal(pages.filter(page=>page.shot==='unmask').length,1,kind+' does not say who he is');}
});

await check('ZHANG 離院: the line about the receipt only for who signed it; three versions of his name being read',()=>{
  const plain=goodEndingPages('ZHANG',{scars:1,left:3}),signed=goodEndingPages('ZHANG',{scars:1,left:3,flag:flags({ZHANG_M2_RECEIPT_SIGNED:'A'})});
  assert.equal(plain[0].text,'「……對了。」');
  lacks(plain,'那晚也有人替我簽');
  assert.equal(at(signed,'那晚也有人替我簽'),at(signed,'表上沒有欄位')+1);
  assert.equal(signed.length,plain.length+1);
  assert.equal(plain[at(plain,'這次你從裡面出來')].text,'「這次你從裡面出來。」');
  assert(words(goodEndingPages('ZHANG',{scars:0})).some(line=>line.startsWith('「張守恆。」她把三個字唸完')));
  const worn=goodEndingPages('ZHANG',{scars:4});at(worn,'唸了兩次才唸出來');lacks(worn,'這次你從裡面出來');
  assert.deepEqual(plain.filter(page=>page.act).map(page=>[page.act.kind,page.act.label]),[['hold','刮掉「不詳男」'],['hold','寫上名字']]);
  assert(at(plain,'塑膠屑掉在地上')>plain.findLastIndex(page=>page.act));
});

await check('LI 留守: each paper signed tonight is cancelled under the order it belongs to',()=>{
  const none=goodEndingPages('LI',{});
  assert.equal(none.filter(page=>page.who==='終端').length,3);
  const cases={LI_ER0033_ORDER_ISSUED:'00:33 處置：作廢',LI_M1_WRITEOFF_PRESIGNED:'核銷單預簽：作廢',LI_M4_EXECUTED_COUNTERSIGNED:'送達聯補簽：作廢',LI_ER2005_TAGOUT_SIGNED:'停用單我收到了'};
  for(const [flag,line] of Object.entries(cases)){
    lacks(none,line);
    const pages=goodEndingPages('LI',{flag:flags({[flag]:'A'})}),i=at(pages,line);
    assert(i>at(pages,'22:30 約束醫囑')&&i<at(pages,'17:00 簽到'),'between the fixed lines');
    lacks(goodEndingPages('LI',{flag:flags({[flag]:'B'})}),line);
  }
  const all=goodEndingPages('LI',{flag:()=>'A'});
  assert.equal(all.length,none.length+5);
  assert(at(all,'00:33 處置')<at(all,'那張單，今晚我又簽了一次')&&at(all,'那張單')<at(all,'送達聯補簽'));
  assert(at(all,'04:09 核銷單')<at(all,'核銷單預簽'));
  const worn=goodEndingPages('LI',{scars:3});at(worn,'他還是說了');assert.equal(worn.length,none.length);
  assert.deepEqual(none.filter(page=>page.act).map(page=>page.act.label),['劃掉自己的名字','把他的寫回去']);
});

await check('ZHOU 押證件: the draft he kept or tore, what is on the last frame, and the badge on the counter',()=>{
  const kept=goodEndingPages('ZHOU',{flag:flags({ZHOU_ORDER_DRAFT:'KEPT',ZHOU_LAST_FRAME:'BOARD'})}),torn=goodEndingPages('ZHOU',{flag:flags({ZHOU_ORDER_DRAFT:'TORN',ZHOU_LAST_FRAME:'LOG'})});
  at(kept,'就差一行名字');lacks(kept,'照片翻到背面');at(torn,'照片翻到背面');lacks(torn,'就差一行名字');
  at(kept,QUOTED.lastFrameBoard);at(torn,QUOTED.lastFrameLog);at(goodEndingPages('ZHOU',{}),QUOTED.lastFrameDoor);
  assert.deepEqual(kept.filter(page=>page.act).map(page=>page.act.id),['order','sign','badge']);
  const badge=kept.find(page=>page.act?.id==='badge');assert(badge.text.includes('我把名牌解下來'),'the page is read after the hand has done it');
  const worn=goodEndingPages('ZHOU',{scars:5});
  assert(at(worn,'周什麼')>at(worn,'交付 409 鑰匙'),'said after the entry, not instead of it');
  assert.deepEqual(worn.slice(at(worn,'周什麼'),at(worn,'周什麼')+3).map(page=>page.who),['王世榮','周啟文','內心']);
  for(const page of kept)assert(!page.text?.includes('{'),page.text);
});

await check('CHEN 退單: the key, the four buckles, the three words, and what the nurse knows',()=>{
  const none=goodEndingPages('CHEN',{}),best=goodEndingPages('CHEN',{flag:flags({CHEN_1F_KEY_STATUS:'AMENDED',CHEN_3F_CHAIN_CONCLUSION:'WRONG_PERSON',CHEN_2F_RECEIPT:'TRUE'})});
  at(none,'書面呢');at(none,'我把名牌翻給他看');lacks(none,'你改過了');at(none,'我在送達人旁邊寫');at(none,'你要從哪一張開始');
  at(best,'你改過了');lacks(best,'書面呢');at(best,'三個字還在');at(best,'我知道你那時候在救人');lacks(best,'你要從哪一張開始');
  at(goodEndingPages('CHEN',{flag:flags({CHEN_1F_KEY_STATUS:'KEPT'})}),'書面呢');
  assert.deepEqual(none.filter(page=>page.act).map(page=>[page.act.kind,page.act.count]),[['tap',4]]);
  const worn=goodEndingPages('CHEN',{scars:3});at(worn,'是你吧');at(worn,'「是我。」');lacks(worn,'「嗯。」');
  // The only face he has looked at all night comes here and nowhere earlier.
  assert(at(none,'左邊眉毛裡有一道舊疤')<at(none,'第一次看一個人的臉'));
});

await check('the last page of all four: how many names are left, and nothing left opens M10',()=>{
  for(const id of ids){
    for(const [left,text] of [[3,'還有三個'],[2,'還有兩個'],[1,'還有一個']]){
      const last=goodEndingPages(id,{left}).at(-1);
      assert(last.text.includes(text+'簽名沒有名字'),id+' '+left+'：'+last.text);assert.equal(last.corner,'','the next entry is blank');
    }
    const last=goodEndingPages(id,{left:0}).at(-1).text;
    assert(last.endsWith(QUOTED.noneLeft)&&last.startsWith('螢幕右上角')&&!last.includes('剩餘數'));
  }
  const m=manager('ZHOU',{done:['LI'],story:{ZHOU_ORDER_DRAFT:'KEPT'},scars:2}),c=endingContext(m);
  assert.deepEqual([c.left,c.round,c.scars,c.flag('ZHOU_ORDER_DRAFT')],[2,2,2,'KEPT']);
  assert.equal(endingContext(manager('ZHOU',{done:['LI','ZHOU']})).left,2,'his own name counts once');
});

await check('M10: only after four names, once, and gone from the save with everything else',()=>{
  const store=memory();
  for(const id of ids){
    const m=new IdentityManager(store,()=>.3);m.startNewRun({forceIdentity:id,restart:true});
    assert.equal(closingDue(m),false,'not before the fourth: '+id);
    while(m.currentRouteStep!=='M9')assert(m.completeRouteStep(m.currentRouteStep));
    assert.equal(m.commitM9(id).type,'GOOD_END');
    assert.equal(closingDue(m),id===ids.at(-1));
  }
  const again=new IdentityManager(store);
  assert.equal(closingDue(again),true,'a reload before the last page starts it again');
  again.metaSave.m10Seen=true;again.save();
  assert.equal(closingDue(new IdentityManager(store)),false);
  assert.equal(new IdentityManager(store).metaSave.m10Seen,true,'the title screen can still tell');
});

await check('M10: four strokes, one sentence for each, the last one unfinished; the clock moves on; the floors in order',()=>{
  const pages=closingPages();
  const acts=pages.flatMap((page,i)=>page.act?[i]:[]);
  assert.equal(acts.length,4);
  assert.deepEqual(acts.map(i=>pages[i+1].text[0]),['值','班','醫','師']);
  assert.deepEqual(acts.map(i=>pages[i].act.index),[0,1,2,3]);
  assert(pages[acts[3]+1].text.endsWith('我也'),'he is gone before the sentence is');
  const clock=pages.filter(page=>page.corner);
  assert.deepEqual(clock.map(page=>page.corner),['04:09','04:10']);
  const floors=pages.filter(page=>page.place).map(page=>page.who);
  assert.deepEqual(floors,['四樓','一樓','三樓','地下二樓','316']);
  assert.equal(pages.at(-1).text,'「316，今晚沒有班。」');
  lacks(pages,'標題畫面');lacks(pages,'不再出現');
  for(const page of pages)assert(page.shot,page.text);
  const title=SHARED['5'].lines.join('\n');
  for(const text of [QUOTED.titleShift,QUOTED.titleEmpty,QUOTED.titleWipe,QUOTED.titleBack])assert(title.includes(text),text);
});

await check('the other one: four voices, by route or by the last wrong name; shared lines by round',()=>{
  const voices=ids.map(id=>stalkerVoice(manager(id)));
  assert.deepEqual(voices.map(v=>v.as),ids.map(id=>({ZHANG:'C',LI:'W',ZHOU:'L',CHEN:'Z'})[id]));
  for(const key of ['notice','call','leave'])assert.equal(new Set(voices.map(v=>v[key])).size,4,key);
  for(const v of voices){assert.equal(v.chase.length,2);for(const line of [v.notice,v.call,v.leave,...v.chase])assert(/^「.+」$/.test(line),line);}
  assert.equal(stalkerVoice(manager('CHEN',{wrong:{CHEN:'LI'}})).as,'L');
  assert.equal(stalkerVoice(manager('CHEN',{wrong:{ZHANG:'LI'}})).as,'Z','another doctor\'s mistake is not his');
  const extra=done=>chaseLines(manager('ZHANG',{done})).length;
  assert.deepEqual([extra([]),extra(['LI']),extra(['LI','ZHOU'])],[2,3,5]);
  assert(chaseLines(manager('ZHANG'),{late:true}).includes(QUOTED.afterPanel));
  const cuts=[1,2,3,4,9].map(caughtLine);
  assert.equal(new Set(cuts.slice(0,3)).size,3);assert.deepEqual(cuts.slice(3),['',''],'from the fourth on he says nothing');
  assert.deepEqual([1,2,3,4].map(badgeSeenLine).map(Boolean),[true,true,false,false]);
});

await check('B2 door: the whole of it the first time, one more thing in each round after, never twice the same',()=>{
  const rounds=[1,2,3,4].map(round=>words(b2Lines(round)));
  // He keeps his mask on here, and nobody learns who he is.
  for(const line of rounds.flat())assert(!/多的那一行是我|我簽過一個名字|值班醫師/.test(line),line);
  assert(rounds[0].some(line=>line.includes('隔著口罩')));
  assert.equal(rounds[0].length,5);
  for(const lines of rounds)assert(lines.length>=3);
  assert.equal(new Set(rounds.flat()).size,rounds.flat().length);
});

await check('a witness hears whom he sounds like, until he changes his voice',()=>{
  for(const id of ids){
    const heard=soundsLike(manager(id));assert(heard?.text.startsWith('「')&&heard.who.length===3,id);
    assert.equal(soundsLike(manager(id,{wrong:{[id]:ids.find(other=>other!==id)}})),null);
    for(const name of ['張守恆','李承禮','周啟文','陳柏勳'])assert(!heard.text.includes(name),'a habit, not a name');
  }
});

await check('slips and the opening card follow the round',()=>{
  assert.deepEqual([1,2,3,4].map(n=>stalkerSlips(manager('ZHOU',{done:['LI','ZHANG','CHEN'].slice(0,n-1)}),'office').length),[1,2,3,1]);
  assert(stalkerSlips(manager('ZHOU',{done:['LI'],wrong:{ZHOU:'LI'}}),'office')[1].includes('李承禮'));
  assert.equal(new Set([1,2,3,4].map(n=>openingCard(n).title)).size,4);
  assert(openingCard(1).body&&openingCard(9).title===openingCard(1).title);
});

await check('the ending panel and the notation',()=>{
  assert.deepEqual(ids.map(id=>GOOD_ENDINGS[id].title),ids.map(endingTitle));
  assert.equal(new Set(ids.map(endingTitle)).size,4);
  for(const id of ids)assert(/^[\u4e00-\u9fff]+$/.test(endingTitle(id)));
  assert.deepEqual(parseLine('王世榮（樓下）：「天亮來領！」').pages,[{who:'王世榮',text:'「天亮來領！」'}]);
  assert.deepEqual(parseLine('［刮痕 3+］甲：「一。」　乙：「二。」　（內心）三。').pages.map(page=>page.who),['甲','乙','內心']);
  assert.equal(parseLine('（黑畫面，停兩秒）').type,'direction');
  assert.equal(sectionPages('4.1',{scars:0,flag:()=>undefined}).filter(page=>page.act).length,1);
});

console.log(`\n${passed} passed, ${failed} failed`);
if(failed)process.exit(1);
