import assert from 'node:assert/strict';
import { IdentityManager } from '../src/core/IdentityManager.js';
import { getIdentityRouteScene as scene } from '../src/story/IdentityRouteScenes.js';
import { ROUTE_STEPS } from '../src/story/IdentityRoutes.js';
import { offerPromise, offerSwitchboard, bridgeReply, nightLetter, nightEntries, preparePromises } from '../src/story/NightPromises.js';

for(const role of ['ZHANG','LI','ZHOU','CHEN']){
  const results=new Set();
  for(const code of ['onPrimary','onSecondary'])for(const line of ['onPrimary','onSecondary']){
    const storage={getItem(){return this.value},setItem(_,v){this.value=v}};
    const m=IdentityManager.createForTest(role,storage);
    const e=m.runSave.evidence;
    let choice,done=0;
    const next=()=>done++;
    const ui={openStoryChoice(c){choice=c},showDialogue(lines,cb){assert(lines[0].text);cb()}};
    assert.equal(offerPromise(scene(m.route[0],role)[0],m,ui,next),false);
    for(const step of m.route)assert.doesNotMatch(JSON.stringify(scene(step,role)),/回訪 408C|車票|小滿|找老先生/);
    const bed=scene('M4',role)[1],monitor=scene('M5',role).find(b=>b.label==='監視器室回放');
    assert(offerPromise(bed,m,ui,next));
    assert(!choice.ticket);
    const phrase=choice[code==='onPrimary'?'primaryText':'secondaryText'];
    choice[code]();
    assert.equal(done,1);
    assert(!offerPromise(bed,m,ui,next));
    assert(offerSwitchboard(monitor,m,ui,next));
    assert(!choice.ticket);
    assert(choice.primaryText!==choice.secondaryText);
    assert(choice[code==='onPrimary'?'primaryText':'secondaryText'].includes(phrase));
    choice[line]();
    assert.equal(done,2);
    assert(!offerSwitchboard(monitor,new IdentityManager(storage),ui,next));
    const connected=code===line;
    assert(!!e['line:patient']===connected && !!e['line:echo']!==connected);
    for(const key of ['upstairs','lobby']){
      const evidence={...e,['promise:'+key]:{}};
      const letter=nightLetter(evidence);
      assert.doesNotMatch(letter,/車票|小滿|找老先生|末班車|兔耳/);
      const station=scene('M7',role),basement=scene('B2',role);
      preparePromises('M7',station,evidence);
      preparePromises('B2',basement,evidence);
      assert.match(JSON.stringify(station),connected?/一直沒掛/:/批准了轉送/);
      assert.match(basement[0].lines[0].text,key==='upstairs'?/四樓/:/推床/);
      results.add(bridgeReply(evidence).text+'|'+letter);
    }
  }
  assert.equal(results.size,5); // Two remembered phrases, one rescued call, two ward outcomes.
}
for(const step of ['ZHANG_4F_WITNESS_RETURN','ZHANG_3F_OBSERVATION_RECORD'])assert.equal(ROUTE_STEPS[step].zoneId,'first_campus_2f');
assert.equal(ROUTE_STEPS.LI_RETURN_DUTY_0033.zoneId,'first_campus_3f');
const old={'promise:ticket':{id:'promise:ticket'},'route:M2:1':{visibleText:'封閉 409'},'seat:keep':{id:'seat:keep'}};
assert(!offerSwitchboard({label:'監視器室回放'},{runSave:{evidence:old}}));
assert.deepEqual(nightEntries(old),[old['route:M2:1']]);
assert.equal(Object.keys(old).length,3);
console.log('PASS four openings, two recognition codes, both calls, both relay decisions, reload, legacy evidence and shorter routes');
