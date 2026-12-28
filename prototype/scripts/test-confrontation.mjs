// Putting a paper in front of somebody: whole shifts are played on all four routes.
// Whenever a sentence can be questioned the right paper is in hand, a wrong one costs
// patience and nothing else, and what is said stays inside what the route has shown.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const log=console.log;console.log=console.info=()=>{};
const {sit,play,IDENTITY_ROUTES}=await import('./story/play.mjs');
const C=await import('../src/story/Confrontation.js');
const {allItems}=await import('../src/story/CarriedItems.js');
const {CASE_NOTES,scratchNote}=await import('../src/story/CaseNotes.js');
const {nightOf,questionLog}=await import('../src/story/NightQuestions.js');
const {goodEndingPages,endingContext}=await import('../src/story/EndingScript.js');
const {IDENTITY_PROFILES}=await import('../src/core/IdentityManager.js');
const pass=text=>log('PASS '+text),routes=Object.keys(IDENTITY_ROUTES);
const pick=({options})=>/先建「不詳男」，讓他|按建檔/.test(options[0])?1:0;

// 1. The table itself.
const notes=new Map(routes.flatMap(r=>CASE_NOTES[r].map(n=>[n.id,{...n,route:r}])));
for(const c of C.CLAIMS){
  assert(existsSync(new URL(`../public/assets/characters/witnesses/${c.actor}.webp`,import.meta.url)),c.actor+' has no portrait');
  assert.equal(c.truth.length,3,c.actor);assert(c.truth[0].startsWith('……'),c.actor+' hesitates before changing the story');
  for(const [route,keys] of Object.entries(c.keys))for(const id of keys){
    if(route==='all'){assert(C.COPIED_PAPERS[id]||allItems().some(i=>'item:'+i.id===id),id);continue;}
    const n=notes.get(id);assert(n&&n.route===route,`${c.actor}: ${id} is not a note of ${route}`);assert.notEqual(n.cat,'hand',id+' is a habit of the hand, not something to show');
  }
  for(const route of Object.keys(c.from))assert(c.keys[route]?.length,`${c.actor} has nothing on ${route}`);
  const said=[c.claim,...c.truth,c.note,...Object.values(c.wrong),c.close].join('\n');
  assert(!/主線|支線|任務|玩家|選項|李承禮|張守恆|周啟文|陳柏勳/.test(said),c.actor+' names one of the four or talks like a game');
  for(const text of [c.claim,...c.truth,...Object.values(c.wrong),c.close])assert([...text].length<=62,`${c.actor}: too long for one page: ${text}`);
}
const rooms=['art/WardArchive','art/WardPantry','art/LobbyWings','art/WingRooms','art/MeetingRooms','art/EighthRooms','art/BridgeHall','art/DutyRooms','world/shared/HospitalSystems','story/NightEquipment'].filter(f=>existsSync(new URL(`../src/${f}.js`,import.meta.url))).map(f=>readFileSync(new URL(`../src/${f}.js`,import.meta.url),'utf8')).join('\n');
for(const [id,[name]] of Object.entries(C.COPIED_PAPERS)){assert(rooms.includes(`${id.replace(/^WING_/,'')}'`),id+' is not in any room');assert([...name].length<=9,name);}
pass(C.CLAIMS.length+' sentences with their papers, portraits and answers');

// 2. Whole shifts. At every beat: a sentence on offer can be broken with what is in hand.
const told={};
for(const identity of routes){
  const run=sit({identity,pick}),{manager,gameState,director}=run,first={};
  await play(run,()=>{
    if(director.busy)return false;
    const step=manager.currentRouteStep,night=nightOf(identity,step);
    for(const c of C.CLAIMS){
      const open=C.openClaim(manager,c.actor,gameState);
      if(!open)continue;
      first[c.actor]??=night.index;
      const ids=C.proofsFor(manager,gameState).map(p=>p.id),keys=[...(c.keys[identity]||[]),...c.keys.all];
      assert(ids.some(id=>keys.includes(id)),`${identity} ${step} ${c.actor}: no answer on the table`);
      assert(ids.length>=3,`${identity} ${step} ${c.actor}: ${ids.length} things is no choice`);
      assert.equal(new Set(ids).size,ids.length);
      const table=C.tableFor(manager,c.actor,gameState);
      // Four things at most: all of them really in hand, one of them right, and never by its kind alone.
      assert.equal(table.length,Math.min(C.ON_TABLE,ids.length));assert(table.every(p=>ids.includes(p.id)));
      if(ids.length>C.ON_TABLE)assert.equal(table.filter(p=>keys.includes(p.id)).length,1,`${identity} ${step} ${c.actor}: one of them is the answer`);
      const answer=table.find(p=>keys.includes(p.id)),rest=C.proofsFor(manager,gameState).filter(p=>!keys.includes(p.id));assert(answer);
      if(rest.some(p=>p.kind===answer.kind))assert(table.some(p=>p!==answer&&p.kind===answer.kind&&!keys.includes(p.id)),`${identity} ${step} ${c.actor}: the only ${answer.kind} on the table`);
      assert(!keys.includes(table[0].id),`${identity} ${step} ${c.actor}: the answer lies under the cursor`);
      assert.deepEqual(C.tableFor(manager,c.actor,gameState),table,'the order holds still');
    }
    return false;
  });
  assert.deepEqual(run.failures,[]);
  const offered=Object.keys(first);
  assert(offered.length>=4,`${identity} can take apart only ${offered}`);
  for(const actor of offered)assert(first[actor]>=C.claimOf(actor).from[identity],`${identity} ${actor} is ahead of the story`);
  assert.equal(manager.currentRouteStep,'M9');assert(!C.CLAIMS.some(c=>C.openClaim(manager,c.actor,gameState)),'nobody is questioned at the sign-out');
  told[identity]=offered;
}
pass('four shifts: '+routes.map(r=>r+' '+told[r].length).join(', ')+' sentences, each with its answer in hand');

// 3. Wrong twice, closed until the next chapter; then right; then in the notebook and the ending.
for(const identity of routes){
  const run=sit({identity,pick}),{manager,gameState,director}=run,c=C.CLAIMS.find(x=>told[identity].includes(x.actor));
  let step=null;
  await play(run,()=>!director.busy&&!!C.openClaim(manager,c.actor,gameState));
  step=manager.currentRouteStep;
  const keys=[...c.keys[identity],...c.keys.all],hand=C.proofsFor(manager,gameState),wrong=hand.filter(p=>!keys.includes(p.id));
  const route=JSON.stringify([manager.currentRouteStep,director.beatIndex,manager.runSave.notes]);
  assert.equal(C.present(manager,c.actor,'nothing',gameState),null);
  const one=C.present(manager,c.actor,wrong[0].id,gameState);
  assert.equal(one.right,false);assert.equal(one.left,1);assert.equal(one.lines.length,1);assert(!C.closedUp(manager,c.actor));
  const two=C.present(manager,c.actor,wrong[1].id,gameState);
  assert.equal(two.left,0);assert.equal(two.lines.at(-1),c.close);assert(C.closedUp(manager,c.actor));
  assert.equal(C.openClaim(manager,c.actor,gameState),null);assert.equal(C.claimLeads(manager,gameState).filter(t=>t.startsWith(c.name)).length,0);
  assert.equal(JSON.stringify([manager.currentRouteStep,director.beatIndex,manager.runSave.notes]),route,'a wrong paper changes nothing else');
  await play(run,()=>!director.busy&&manager.currentRouteStep!==step&&!!C.openClaim(manager,c.actor,gameState));
  assert(!C.closedUp(manager,c.actor)&&manager.currentRouteStep!=='M9',`${identity}: ${c.name} never talks again`);
  assert(C.claimLeads(manager,gameState).some(t=>t.startsWith(c.name)));
  const key=C.proofsFor(manager,gameState).find(p=>keys.includes(p.id)),right=C.present(manager,c.actor,key.id,gameState);
  assert(right.right&&right.lines.length===3&&right.note.startsWith(c.name));
  assert.equal(C.openClaim(manager,c.actor,gameState),null,'told once');assert.deepEqual(C.witnessesNow(manager.runSave),[c.name]);
  const rows=C.truthsByNight(manager),at=nightOf(identity,manager.currentRouteStep).index;
  assert.equal(rows[at].length,1);assert(questionLog(manager)[at]);
  const plain=goodEndingPages(identity,{...endingContext(manager,identity),witnesses:[]}),more=goodEndingPages(identity,endingContext(manager,identity));
  assert.equal(more.length,plain.length+1);assert(more.at(-2).text.includes(c.name));assert.equal(more.at(-1).text,plain.at(-1).text);
  await play(run);assert.deepEqual(run.failures,[]);assert.equal(manager.currentRouteStep,'M9');
}
pass('wrong papers cost patience only; a right one is kept, noted and heard again in the ending');

// 4. A note he has struck out proves nothing; a copied paper still does.
{
  const run=sit({identity:'ZHOU',pick}),{manager,gameState,director}=run;
  await play(run,()=>!director.busy&&!!C.openClaim(manager,'triage',gameState));
  scratchNote(manager,'ZHOU_M3_LIU');
  assert.equal(C.openClaim(manager,'triage',gameState),null);
  assert.equal(C.copyPaper(manager,'WING_2F_WRISTBAND'),'沒用過的手圈');assert.equal(C.copyPaper(manager,'WING_2F_WRISTBAND'),null);assert.equal(C.copyPaper(manager,'WING_4F_WHEELCHAIR'),null);
  assert(C.openClaim(manager,'triage',gameState));assert(C.present(manager,'triage','WING_2F_WRISTBAND',gameState).right);
}
// 5. The player's own name never appears on the table unmasked by the window that shows it.
const panel=readFileSync(new URL('../src/ui/ConfrontationPanel.js',import.meta.url),'utf8');
assert(/mask\(proof\.name\)/.test(panel)&&/mask\(proofs\[chosen\]\.text\)/.test(panel));
assert(Object.values(IDENTITY_PROFILES).every(p=>!C.CLAIMS.some(c=>JSON.stringify(c).includes(p.name))));
pass('struck notes, copied papers and hidden names');
process.exit(0);
