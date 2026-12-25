import assert from 'node:assert/strict';
import {play,sideShift,until} from './story/side.mjs';
import {IdentityManager,IDENTITY_ROUTES} from './story/play.mjs';
import {nightLetter,rainPhrase,lastLine} from '../src/story/NightPromises.js';

// 504B agrees on an answer with the player and 王世榮 keeps one line open. Both are
// optional: they appear once the route is done with the person, never before.
const letters=new Set();
for(const role of Object.keys(IDENTITY_ROUTES)){
  for(const [phrase,line] of [['sun','upstairs'],['sun','lobby'],['boat','upstairs'],['boat','lobby']]){
    const run=sideShift(role,{pick:card=>card.title.startsWith('504B')?Number(phrase==='boat'):card.title.startsWith('警衛台　／　最後')?Number(line==='lobby'):undefined});
    const {manager,director}=run,e=()=>manager.runSave.evidence;

    await play(run,()=>manager.currentRouteStep==='M4'&&!director.awaitingZone&&!director.busy&&director.bindingFor().id==='SECOND_CHEST_PATIENT');
    assert(!run.offer('rain'),role+': the route speaks with her first');
    const {step,beatIndex}=director;
    assert(!director.side.answer(run.thing('SECOND_CHEST_PATIENT')),role+': her own beat is not taken over');

    assert(await until(run,'rain'),role+': she is never free to talk');
    assert(manager.runSave.completedStoryModules.includes('M4')||director.beatIndex>beatIndex||step!==director.step);
    assert.equal(run.router.activeZoneId,'second_campus_5f');
    assert.equal(run.thing('SECOND_CHEST_PATIENT').label,'和 504B 病人說話');
    assert(run.tasks[0].main&&run.tasks.some(item=>item.id==='side-rain'&&item.state==='optional'),role+': shown beside the route, not in place of it');
    const at=[director.step,director.beatIndex,manager.runSave.currentRouteStep].join();
    assert(await run.press('SECOND_CHEST_PATIENT'));
    assert.equal(rainPhrase(e()),phrase);
    assert.equal([director.step,director.beatIndex,manager.runSave.currentRouteStep].join(),at,'nothing of the route moves');
    assert.equal(run.controller.enabled,true);assert.equal(director.busy,false);
    assert(!run.offer('rain'));
    assert.equal(run.thing('SECOND_CHEST_PATIENT').label,'評估胸痛病人','the label is handed back');
    assert(await run.press('SECOND_CHEST_PATIENT'));
    assert.match(run.subtitles.at(-1).text,/你先問，我才會說/);
    assert.equal(rainPhrase(new IdentityManager(run.storage).runSave.evidence),phrase,'kept on reload');

    assert(await until(run,'guard'),role+': 王世榮 has nothing to say');
    assert.equal(manager.currentRouteStep,'M7');assert.equal(run.router.activeZoneId,'first_campus_1f');
    const before=run.choices.length;
    assert(await run.press('OLD_GUARD_POST'));
    assert.equal(run.choices.length,before+1);
    assert.equal(lastLine(e()),line);
    assert(await run.press('OLD_GUARD_POST'));
    assert.match(run.subtitles.at(-1).text,/書面/);
    assert.equal(lastLine(e()),line,'asked once');
    if(role==='ZHOU'&&line==='upstairs')assert.match(e()['promise:upstairs'].visibleText,/沒有人敲/);
    else if(line==='upstairs')assert.match(e()['promise:upstairs'].visibleText,/四下/);

    await play(run);
    assert.equal(manager.currentRouteStep,'M9',role+': the route still arrives');
    const letter=nightLetter(e());
    assert(letter);letters.add(letter);
    assert.equal(nightLetter(new IdentityManager(run.storage).runSave.evidence),letter);
    assert.equal(manager.commitM9(role).type,'GOOD_END');
    manager.startNewRun({forceIdentity:role,restart:true});
    assert.equal(nightLetter(manager.runSave.evidence),'');
    assert.equal(rainPhrase(manager.runSave.evidence),undefined);
  }

  // Nobody has to talk to anybody.
  const plain=sideShift(role);
  await play(plain);
  assert.equal(plain.manager.currentRouteStep,'M9');
  assert(!Object.keys(plain.manager.runSave.evidence).some(id=>/^(promise|line):/.test(id)));
  assert.equal(nightLetter(plain.manager.runSave.evidence),'');
}
assert.equal(letters.size,2,'without the two calls only the line that stayed open is heard about');
console.log('PASS 4 routes: bedside promise, last line, labels, reload, untouched routes');
