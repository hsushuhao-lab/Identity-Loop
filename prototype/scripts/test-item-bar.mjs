// The item bar shows what the doctor carries: read from the shift, never stored,
// never a list of things still missing, and never something to choose before use.
//   node --max-old-space-size=1024 scripts/test-item-bar.mjs
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const log=console.log;console.log=console.info=()=>{};
const {sit,play,memoryStorage,IDENTITY_ROUTES,IDENTITY_STORAGE_KEY}=await import('./story/play.mjs');
const {ICONS,allItems,carriedItems,itemFor,itemPages,registerItem,useHint}=await import('../src/story/CarriedItems.js');
const {nightOf}=await import('../src/story/NightQuestions.js');
const {IDENTITY_PROFILES}=await import('../src/core/IdentityManager.js');
const {FIND_IDS,exploreState}=await import('../src/story/ExplorationFinds.js');
const pass=text=>log('PASS '+text),routes=Object.keys(IDENTITY_ROUTES);
const pick=({options})=>/先建「不詳男」，讓他|按建檔/.test(options[0])?1:0;
const FORBIDDEN=/主線|支線|任務|尚未|還缺|\d+\s*[／/]\s*\d+|undefined/;

// 1. Every item has a picture, a place it came from and something to say, and belongs to real chapters.
const drawing=readFileSync(new URL('../src/ui/ItemBar.js',import.meta.url),'utf8'),pictures=readFileSync(new URL('../src/ui/ItemPictures.js',import.meta.url),'utf8');
for(const icon of ICONS)assert(new RegExp(`^  ${icon}:'<`,'m').test(pictures),'no picture for '+icon);
const chapters=new Set(Object.values(IDENTITY_ROUTES).flat());
for(const item of allItems()){
  assert(item.name.length<=8,item.name);assert(item.from.endsWith('。'),item.id);
  for(const step of item.nights)assert(chapters.has(step),`${item.id}: ${step} is not a chapter`);
}
assert.throws(()=>registerItem({id:'x',name:'x',from:'x',icon:'sword',has:()=>true}),/no picture/);
assert.throws(()=>registerItem({id:'x',name:'x',icon:'key'}),/needs/);
pass(allItems().length+' items with a picture, a place and a page');

// 2. Whole shifts: what is carried appears when the story hands it over and leaves when it is used.
const seenBy={};
for(const identity of routes){
  const run=sit({identity,pick}),{manager,gameState,director}=run,first={},last={},me=IDENTITY_PROFILES[identity];
  let n=0;
  await play(run,()=>{
    if(director.busy)return false;
    const at=`${director.step}:${director.beatIndex}`,items=carriedItems(manager,gameState);n++;
    assert(items.some(i=>i.id==='badge'),at);
    for(const item of items){
      first[item.id]??=at;last[item.id]=at;
      const said=[item.name,item.from,...itemPages(item,manager,gameState)].join('\n');
      assert(itemPages(item,manager,gameState).length,`${identity} ${item.id} says nothing`);
      assert(!FORBIDDEN.test(said),`${identity} ${item.id}: ${said}`);
      // The memo addresses one of the four; it is never the player who reads it.
      assert(!said.includes(me.name)&&!said.includes(me.employeeId),`${identity} ${item.id} names the player`);
      if(item.now)assert(item.nights.some(step=>nightOf(identity,director.step).steps.includes(step)),at);
    }
    const main=items.filter(i=>!i.optional),marks=main.map(i=>i.now);
    assert.deepEqual(marks,[...marks].sort((a,b)=>b-a),at+': tonight\'s things come first');
    assert(main.length<=8,`${identity} ${at} carries ${main.length} things`);
    return false;
  });
  assert.deepEqual(run.failures,[]);assert(n>30);
  for(const item of carriedItems(manager,gameState)){first[item.id]??='M9:0';last[item.id]='M9:0';}
  seenBy[identity]={first,last};
}
const {ZHANG,LI,ZHOU,CHEN}=seenBy;
assert.equal(ZHANG.first['ward-key'],'M2:0');assert(!Object.keys(LI.first).includes('ward-key'));
assert(IDENTITY_ROUTES.ZHANG.indexOf(ZHANG.last['ward-key'].split(':')[0])<=IDENTITY_ROUTES.ZHANG.indexOf('M1'),'the borrowed key goes back');
for(const [who,seen] of Object.entries(seenBy)){
  assert(seen.first['duty-keys'],who);assert(seen.first['access-card'],who);
  assert.equal(seen.first['panel-key']?.split(':')[0],'M7',who);assert.equal(seen.last['panel-key'].split(':')[0],'M7',who+': the panel key is used up');
}
assert.equal(LI.first['order-slip'],'LI_2117_PATROL:0');assert.equal(ZHOU.first.camera,'ZHOU_OPEN_8F:0');
assert.equal(ZHOU.first.memo,'M5:0');assert.equal(ZHOU.first['panel-photo'],'M3:1');
assert.equal(CHEN.first['strap-key'],'M4:3');assert.equal(CHEN.first['chair-slip'],'M9:0');assert(CHEN.first.coat);
for(const [who,own] of [['LI',['order-slip','chest-pen']],['ZHOU',['camera','memo','panel-photo']],['CHEN',['strap-key','grey-pass','coat','chair-slip']]])
  for(const other of routes)if(other!==who)for(const id of own)assert(!seenBy[other].first[id],`${other} does not carry ${id}`);
pass('four shifts: things come when they are handed over and leave when they are used');

// 3. An old save, from before there was a bar, shows what it already holds. Drawing it writes nothing.
{
  const run=await play(sit({identity:'CHEN',pick}),({director})=>director.step==='M3'),disk=run.storage.getItem(IDENTITY_STORAGE_KEY);
  const again=sit({storage:memoryStorage([...run.storage.entries()])});await again.director.start();
  const before=JSON.stringify(again.manager.runSave),ids=carriedItems(again.manager,again.gameState).map(i=>i.id);
  for(const id of ['badge','duty-keys','access-card','strap-key','grey-pass'])assert(ids.includes(id),id);
  assert(JSON.stringify(again.manager.runSave)===before,'looking changes the save');assert(!/item-?bar|carried/i.test(disk));
  clearTimeout(again.director.autoTimer);
}
pass('an old save shows what it holds, and the bar keeps no list of its own');

// 4. The prompt names what will be used. Nothing has to be picked first.
{
  const run=await play(sit({identity:'LI',pick}),({director})=>director.step==='M7'&&director.beatIndex===3),{manager,gameState}=run;
  assert.equal(useHint({id:'1F_HIDDEN_SERVICE_DOOR'},manager,gameState),'用十字鑰匙');
  assert.equal(useHint({type:'duty_door',doorId:'duty_room'},manager,gameState),'用值班鑰匙');
  assert.equal(useHint({userData:{type:'access_door',doorId:'first_ward'}},manager,gameState),'用感應卡');
  assert.equal(useHint({id:'NIGHT_NOTE_first_campus_4f'},manager,gameState),'');
  assert.equal(itemFor(null,manager,gameState),null);
  // An item from somewhere else: carried, usable, used up.
  let used=false;
  const forget=registerItem({id:'TEST_KEY',name:'測試鑰匙',icon:'key',from:'測試的抽屜裡。',text:['一','二'],has:()=>!used,usableAt:['TEST_DOOR'],nights:['M7'],optional:true});
  let item=carriedItems(manager,gameState).find(i=>i.id==='TEST_KEY');
  assert(item.optional&&item.now);assert.deepEqual(itemPages(item),['一','二']);
  assert.equal(useHint({doorId:'TEST_DOOR'},manager,gameState),'用測試鑰匙');
  used=true;assert(!carriedItems(manager,gameState).some(i=>i.id==='TEST_KEY'));assert.equal(useHint({doorId:'TEST_DOOR'},manager,gameState),'');
  forget();
  // One broken entry does not take the bar away.
  const bad=registerItem({id:'BAD',name:'壞的',icon:'key',from:'壞的。',has:()=>{throw new Error('x');},usableAt:()=>true});
  assert(carriedItems(manager,gameState).length>3);assert.equal(useHint({id:'none'},manager,gameState),'');bad();
  // Finds wait behind the last slot, with where they were picked up.
  for(const id of FIND_IDS.slice(0,3))exploreState(manager).found[id]=1;
  const finds=carriedItems(manager,gameState).filter(i=>i.id.startsWith('find:'));
  assert.equal(finds.length,3);assert(finds.every(i=>i.optional&&/^撿到的地方：/.test(i.from)&&itemPages(i).length));
}
pass('the prompt names the thing that will be used; finds wait behind 其他');

// 5. The first slots are for what matters; one slot holds the rest, however much there is.
{
  const body=drawing.match(/const SLOTS=(\d+);[\s\S]*?(export function slotsFor[\s\S]*?\n\})/);
  const slotsFor=new Function(`const SLOTS=${body[1]};${body[2].replace('export ','')};return slotsFor;`)();
  const main=n=>Array.from({length:n},(_,i)=>({id:'m'+i})),rest=n=>Array.from({length:n},(_,i)=>({id:'o'+i,optional:true}));
  for(const [m,o,shown,more] of [[1,0,1,false],[5,0,5,false],[5,9,5,true],[7,0,4,true],[7,9,5,true],[1,40,1,true]]){
    const got=slotsFor([...main(m),...rest(o)]);
    assert.equal(got.shown.length,shown,`${m}+${o}`);assert.equal(got.more,more,`${m}+${o}`);assert(got.shown.every(i=>!i.optional));
  }
  assert(!/\.length\s*\+\s*'|共|還沒/.test(drawing.replace(/\/\/.*$/gm,'')),'the bar counts nothing');
  const css=readFileSync(new URL('../src/ui/item-bar.css',import.meta.url),'utf8');
  for(const hide of ['#subtitle-box.visible','.modal-overlay.active','.cutscene-overlay.active','dialog[open]','#story-act','#rule-prompt','.away'])assert(css.includes(hide),'the bar stays up over '+hide);
  // The key is free everywhere else.
  const walk=dir=>readdirSync(new URL(dir,import.meta.url),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+e.name+'/'):[dir+e.name]);
  assert.deepEqual(walk('../src/').filter(f=>f.endsWith('.js')&&/'KeyI'/.test(readFileSync(new URL(f,import.meta.url),'utf8'))),['../src/ui/ItemBar.js']);
}
pass('at most five things and one more slot; hidden whenever something else needs the screen');
log('PASS item bar');
process.exit(0);
