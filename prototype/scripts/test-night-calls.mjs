import assert from 'node:assert/strict';
import {play,settle,sideShift,until} from './story/side.mjs';
import {IdentityManager,IDENTITY_ROUTES} from './story/play.mjs';
import {bridgeReply,callsAnswered,lastLine,nightEntries,nightLetter} from '../src/story/NightPromises.js';
import {bridgeLine,guardRemarks} from '../src/story/SideReplies.js';

// Two identical voices answer 504B's question. Only what was agreed at the bed tells them apart.
const phrases={sun:'把被子拿出去曬。',boat:'來接我的船到了。'};
for(const role of Object.keys(IDENTITY_ROUTES)){
  const heard=new Set();
  for(const code of ['sun','boat'])for(const answered of ['sun','boat']){
    const right=code===answered;
    const run=sideShift(role,{pick:card=>{
      if(card.title.startsWith('504B'))return Number(code==='boat');
      if(card.title.startsWith('監控室　／　兩通'))return Number(answered==='boat');
    }});
    const {manager,director}=run,e=()=>manager.runSave.evidence;
    assert(await until(run,'rain'));
    assert(!run.offer('switchboard'),'nobody rings before there is something to ask');
    await run.press('SECOND_CHEST_PATIENT');
    assert(await until(run,'switchboard'),role+': the phone never lights up');
    assert.equal(run.router.activeZoneId,'second_campus_2f');
    assert.equal(run.thing('IDENTITY_SECOND_2F_CCTV_PHONE').label,'接起亮著兩盞燈的分機');
    assert.equal(run.router.activeZoneInstance.lineWaiting,true,'the lamp of the set is on');
    assert(await run.press('IDENTITY_SECOND_2F_CCTV_PHONE'));
    const card=run.choices.at(-1);
    assert.match(card.title,/兩通來自 504B/);
    assert(card.picked.endsWith(phrases[answered]));
    assert.equal(!!e()['line:patient'],right);assert.equal(!!e()['line:echo'],!right);
    assert(!run.router.activeZoneInstance.lineWaiting);
    assert(!run.offer('switchboard'),'one call a night');
    assert(callsAnswered(new IdentityManager(run.storage).runSave.evidence));

    // Heard once, on the lit end of the bridge, without stopping the player.
    const zone=run.router.activeZoneId;
    run.router.activeZoneId='skybridge';run.controller.position.x=58;run.subtitles.length=0;
    director.side.tick();assert.equal(run.subtitles.length,0,'not in the doorway');
    run.controller.position.x=50;
    assert.deepEqual(bridgeLine(manager.runSave),bridgeReply(e()));
    director.side.tick();director.side.tick();
    assert.equal(run.subtitles.length,1);
    assert.match(run.subtitles[0].text,right?/橋上有兩個你/:/用我的聲音問/);
    assert.equal(run.controller.enabled,true);assert.equal(director.busy,false);
    assert.equal(bridgeLine(new IdentityManager(run.storage).runSave),null,'not again after a reload');
    run.router.activeZoneId=zone;run.controller.position.x=0;

    assert(await until(run,'guard'));
    assert.deepEqual(guardRemarks(manager.runSave).map(item=>item.id),['line']);
    const from=run.pages.length;
    await run.press('OLD_GUARD_POST');
    assert.match(run.pages[from].text,right?/一直沒掛/:/批准轉送/);
    assert.equal(guardRemarks(manager.runSave).length,0);
    // Whoever met him earlier in the night still finds his last line open in M7.
    if(manager.currentRouteStep!=='M7'){
      assert(!run.offer('guard'),'said once');
      assert(await until(run,'guard'));
      assert.equal(manager.currentRouteStep,'M7');
      await run.press('OLD_GUARD_POST');
    }
    assert.equal(lastLine(e()),'upstairs');

    await play(run);
    const letter=nightLetter(e());
    assert.match(letter,right?/沒讓他進門/:/聽見自己批准了轉送/);
    heard.add(letter);
    await settle();
  }
  assert.equal(heard.size,2);
}
// The phone alone is enough for a word in the morning.
assert.match(nightLetter({'line:patient':{}}),/沒答出來/);
assert.match(nightLetter({'line:echo':{}}),/是你叫他來推我的嗎/);
assert.match(nightLetter({'promise:sun':{},'line:patient':{},'promise:lobby':{}}),/把被子拿出去曬/);

// Errands of older versions stay in the save and out of the notebook.
const old={'promise:ticket':{id:'promise:ticket'},'route:M2:1':{visibleText:'封閉 409'},'seat:keep':{id:'seat:keep'}};
assert.deepEqual(nightEntries(old),[old['route:M2:1']]);
assert.equal(Object.keys(old).length,3);
console.log('PASS 4 routes: both phrases, both voices, the bridge, the desk, the letters, reload');
