// Too many guards used to talk over each other. One at a time now: a line stays until it can have
// been read, the next guard waits, nobody rings the player unasked, and at a desk he opens with
// one remark and does not change the subject twice in a row (shared.md 6.5a).
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
const node=()=>({classList:{set:new Set(),add(...n){n.forEach(x=>this.set.add(x));},remove(...n){n.forEach(x=>this.set.delete(x));},contains(n){return this.set.has(n);},toggle(){}},style:{},dataset:{},addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],append(){},setAttribute(){}});
globalThis.document??={getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:node,body:node()};globalThis.window??={addEventListener(){},matchMedia:()=>({matches:false})};
const {UIManager}=await import('../src/ui/UIManager.js');
let now=0;const clock=[];performance.now=()=>now;
globalThis.setTimeout=(run,ms)=>{const t={run,at:now+ms};clock.push(t);return t;};globalThis.clearTimeout=t=>{const i=clock.indexOf(t);if(i>=0)clock.splice(i,1);};
const pass=ms=>{const end=now+ms;for(;;){const t=clock.filter(t=>t.at<=end).sort((a,b)=>a.at-b.at)[0];if(!t)break;clock.splice(clock.indexOf(t),1);now=t.at;t.run();}now=end;};
const make=()=>{const ui=Object.create(UIManager.prototype),shown=[];ui.subtitleEl=node();ui.setSubtitleContent=(who,text)=>shown.push([now,who,text]);clock.length=0;now=0;return {ui,shown,who:()=>shown.map(s=>s[1])};};
{
  const f=make();f.ui.showSubtitle('王世榮','「有書面再來找我。」',4200);pass(300);f.ui.showSubtitle('趙志成','「上二樓。」',4000);f.ui.showSubtitle('王世榮','「有書面再來找我。」',4200);
  assert.deepEqual(f.who(),['王世榮'],'a second guard cut in');pass(3850);assert.deepEqual(f.who(),['王世榮']);pass(100);assert.deepEqual(f.who(),['王世榮','趙志成']);
  assert.equal(f.shown[1][0],4200,'he speaks when the first has done');pass(4100);assert(!f.ui.subtitleEl.classList.contains('visible'));
}
{ // The player's own thought waits until the line can have been read, no longer.
  const f=make();f.ui.showSubtitle('王世榮','「有書面再來找我。」',9000);pass(200);f.ui.showSubtitle('內心','門鎖著。',2000);assert.equal(f.shown.length,1);pass(1700);assert.deepEqual(f.who(),['王世榮','內心']);
}
{ // Other people are not cut off by a guard either; without a guard nothing changed.
  const f=make();f.ui.showSubtitle('林婉真','「你先別走。」',3000);pass(100);f.ui.showSubtitle('王世榮','「醫師。」',3000);assert.deepEqual(f.who(),['林婉真']);pass(2950);assert.deepEqual(f.who(),['林婉真','王世榮']);
  const g=make();g.ui.showSubtitle('門鎖','退開半步。',2000);g.ui.showSubtitle('內心','好。',2000);assert.equal(g.shown.length,2);
}
{ // The one who is suddenly behind the player does not wait, and a conversation clears the queue.
  const f=make();f.ui.showSubtitle('王世榮','「醫師。」',5000);f.ui.showSubtitle('巡夜警衛','「剛剛那聲，是你嗎？」',4700);assert.deepEqual(f.who(),['王世榮','巡夜警衛']);
  const g=make();g.ui.showSubtitle('王世榮','「醫師。」',5000);g.ui.showSubtitle('趙志成','「這邊。」',4000);g.ui.advanceDialogue=()=>{};g.ui.showDialogue([{speaker:'內心',text:'。'}]);g.ui.dialogueSequence=null;pass(9000);assert.deepEqual(g.who(),['王世榮'],'an old line comes up after the talk');
}
// Nothing rings by itself.
const files=dir=>readdirSync(new URL(dir,import.meta.url),{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(dir+e.name+'/'):[dir+e.name]);
for(const file of files('../src/').filter(f=>f.endsWith('.js')))assert(!/警衛室來電|startPhoneRing\('guard'\)/.test(readFileSync(new URL(file,import.meta.url),'utf8')),file+' lets a guard ring unasked');
// The desks, in every round and with few or many marks on the badge.
const GUARD=/^(王世榮|趙志成|陳國安|休班警衛)/,OPENING=/又是你|第幾次了|後面那位剛走|茶我泡了兩杯|證件借我看一下/;
let scenes=0,longest=0;
for(const role of ['ZHANG','LI','ZHOU','CHEN']){
  const module=await import(`../src/story/script/${role}.js`),script=module.default||Object.values(module)[0];
  for(const [step,scene] of Object.entries(script))for(const beat of scene?.beats||[])for(const round of [1,2,3,4])for(const scars of [0,1,2,3]){
    const said=(beat.play||[]).filter(l=>l.who||l.choice).filter(l=>(l.if||[]).every(c=>c[0]==='r'?c[1].includes(round):c[0]==='s'?scars>=c[1]&&scars<=c[2]:true));
    const openings=said.filter(l=>GUARD.test(l.who||'')&&OPENING.test(l.text));
    if(said.some(l=>GUARD.test(l.who||'')))scenes++;
    assert(openings.length<=1,`${role} ${step}:${beat.id} round ${round}, ${scars} marks: ${openings.map(l=>l.text).join(' ')}`);
    // Lines of the same guard one after the other; of alternatives on one flag only one is said.
    let run=0,flags=new Set();
    for(const l of said){
      if(!GUARD.test(l.who||'')){run=0;flags=new Set();continue;}
      const flag=(l.if||[]).filter(c=>c[0]==='f').map(c=>c[1]).join();if(flag&&flags.has(flag))continue;if(flag)flags.add(flag);
      run++;longest=Math.max(longest,run);assert(run<=3,`${role} ${step}:${beat.id} round ${round}: ${run} lines of a guard in a row, ${l.text}`);
    }
  }
}
assert(scenes>60,scenes);
console.log(`PASS one guard at a time; ${scenes} readings of the desk scenes, at most ${longest} lines in a row`);process.exit(0);
