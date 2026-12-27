// Each of the four shifts is about something of its own: one question, the choices the route already holds
// counted under it, an answer once the name is signed, and the same minute told by the one who lived it.
// node scripts/test-core-dilemma.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const say=console.log;console.log=console.info=()=>{};
const D=await import('../src/story/CoreDilemma.js'),{setStoryFlag}=await import('../src/story/StoryState.js'),{IdentityManager}=await import('../src/core/IdentityManager.js'),{CANDIDATES}=await import('../src/story/CaseNotes.js');
const {IDENTITY_ROUTES}=await import('../src/story/IdentityRoutes.js'),{getIdentityRouteScene}=await import('../src/story/IdentityRouteScenes.js');
const doc=readFileSync(new URL('../../docs/narrative-v3/shared.md',import.meta.url),'utf8'),ROLES=['ZHANG','LI','ZHOU','CHEN'],len=t=>[...t].length;
let json=null;const store={getItem:()=>json,setItem:(_,v)=>{json=v;}},shift=role=>{json=null;return IdentityManager.createForTest(role,store);};
assert.deepEqual(Object.keys(D.DILEMMAS).sort(),[...ROLES].sort());
for(const part of ['ask','minute'])assert.equal(new Set(ROLES.map(r=>D.DILEMMAS[r][part])).size,4,part);assert.equal(new Set(ROLES.flatMap(r=>D.DILEMMAS[r].poles)).size,8);
for(const role of ROLES){
  const own=D.DILEMMAS[role],texts=[own.ask,own.minute,...own.poles,...own.verdict];
  for(const text of texts){assert(!CANDIDATES.some(c=>text.includes(c.name)||text.includes(c.id)),text);assert(len(text)<=62,text);assert.doesNotMatch(text,/玩家|選項|分數|通關/);assert(doc.includes(text),'not in the document: '+text);}
  // Every choice it counts is one the route really asks, with those answers, and there are enough of them.
  const asked={};for(const step of IDENTITY_ROUTES[role])for(const round of [1,2,3,4])for(const beat of getIdentityRouteScene(step,role,{round})){const walk=list=>{for(const item of list||[])if(item.choice){const {flag,options}=item.choice;asked[flag]=[...new Set([...(asked[flag]||[]),...options.map(o=>o.value)])];for(const o of options)walk(o.then);}};walk(beat.play);}
  for(const [flag,sides] of Object.entries(own.sides)){assert(asked[flag],`${role} never asks ${flag}`);for(const value of asked[flag])assert([0,1].includes(sides[value])||value==='NONE',`${flag}=${value} counts for nothing`);}
  assert(Object.keys(own.sides).length>=4,role);assert(Object.values(own.sides).filter(s=>new Set(Object.values(s)).size===2).length>=3,role+': the question can be answered both ways');
  // Counted both ways, kept over a reload, and answered in words.
  for(const side of [0,1]){
    let m=shift(role);assert.equal(D.verdictOf(m),'');assert.equal(D.tallyLine(m),'');assert.equal(D.askOf(m),own.ask);
    for(const [flag,sides] of Object.entries(own.sides)){const value=Object.keys(sides).find(v=>sides[v]===side);if(value)setStoryFlag(m,flag,value);}m.save();
    m=new IdentityManager(store);const count=D.tally(m);assert(count[side]>=3&&count[1-side]===0,role+' '+count);assert(D.tallyLine(m).includes(own.poles[side]+' '+count[side]));
    const verdict=D.verdictOf(m);assert(verdict.startsWith(own.verdict[side].split('{')[0]));assert.doesNotMatch(verdict,/[{}]|undefined/);
  }
  const m=shift(role);assert.deepEqual(D.minutesOf(m),{});m.metaSave.completedGoodEnds=[role,'nobody'];assert.deepEqual(D.minutesOf(m),{[role]:own.minute});
}
// It speaks after the signature, never before: the minute and the verdict say who the player is.
const panel=readFileSync(new URL('../src/ui/SignOutPanel.js',import.meta.url),'utf8'),sign=panel.slice(panel.indexOf('  sign(){'),panel.indexOf("  // Somebody else's name:")),gate=sign.indexOf("this.step!=='sign'");
assert(gate>0&&gate<sign.indexOf('verdictOf('));assert.equal(panel.split('verdictOf(').length,2);
console.log=say;console.log('PASS four shifts, four questions, eight ways to answer, one minute told four times');process.exit(0);
