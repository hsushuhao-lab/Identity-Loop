import assert from 'node:assert/strict';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {offerPromise,preparePromises,relayZone,nightLetter} from '../src/story/NightPromises.js';
import {askAtEmergency} from '../src/story/EmergencyConversations.js';

const routes={
  LI:['LI_RETURN_DUTY_0033','LI_ER_0033','316_PHONE'],
  CHEN:['CHEN_3F_ROUTE_RECONCILE','CHEN_2F_HANDOFF_RECEIPT','4F_DUTY_PHONE'],
  ZHANG:['ZHANG_2F_PRESENCE_CHECK','ZHANG_2F_PRESENCE_CHECK','316_LEGACY_TERMINAL'],
  ZHOU:['ZHOU_1F_WARNING_CALL','ZHOU_2F_WARNING_READBACK','316_PHONE']
};
const postscripts=new Set(),calls=new Set();
for(const [role,[relay,er,receiver]] of Object.entries(routes)){
  for(let mask=0;mask<16;mask++){
    const storage={getItem(){return this.data},setItem(_,value){this.data=value}};
    let m=IdentityManager.createForTest(role,storage);
    for(const step of m.route){
      assert.equal(m.currentRouteStep,step);
      const scene=getIdentityRouteScene(step,role,m.runSave.runSeed);
      const evidence=m.runSave.evidence;
      preparePromises(step,scene,evidence);
      if(step===relay){
        assert.equal(relayZone(step,evidence),mask&1?undefined:role==='CHEN'?'first_campus_4f':'first_campus_3f');
        assert.equal(scene[1].promiseTarget?.id,mask&1?undefined:receiver);
      }
      if(step==='M7')calls.add(scene[0].lines[0].text);
      if(step==='M9'){
        const letter=nightLetter(evidence);
        assert(letter);postscripts.add(letter);
        assert.match(letter,mask&8?/末班車|短耳兔/:mask&1?/暗號/:/袖口/);
        assert.equal(m.commitM9(role).type,'GOOD_END');
        m=new IdentityManager(storage);
        assert.equal(nightLetter(m.runSave.evidence),letter);
        m.startNewRun({forceIdentity:role,restart:true});
        assert.equal(nightLetter(m.runSave.evidence),'');
        assert.equal(relayZone(relay,m.runSave.evidence),undefined);
        break;
      }
      const flag={M2:1,M4:2,[er]:4,M7:8}[step];
      if(flag){
        let advanced=0;
        const ui={openStoryChoice(config){config[mask&flag?'onSecondary':'onPrimary']()},showDialogue(lines,done){assert(lines[0].text);done()}};
        const done=()=>advanced++;
        if(step===er)assert(askAtEmergency(step,m,ui,done));
        else assert(scene.some(beat=>offerPromise(beat,m,ui,done)));
        assert.equal(advanced,1);
        m=new IdentityManager(storage);
        assert.equal(m.currentRouteStep,step);
        if(step!==er)for(const beat of scene)assert(!offerPromise(beat,m,ui,done),'do not change an answer on reload');
      }
      assert(m.completeRouteStep(step));
    }
  }
}
assert.equal(calls.size,8);assert.equal(postscripts.size,4);
for(const choice of ['upstairs','lobby']){
  const letter=nightLetter({['promise:'+choice]:{}});
  assert(letter);assert.doesNotMatch(letter,/暗號|手電筒|兔|車票|末班車/);
}
assert.equal(nightLetter({'promise:upstairs':{},'promise:watch':{},'signal:409':{}}).includes('手電筒'),true);
console.log('PASS 64 route/answer combinations, 8 radio callbacks, 5 letters, checkpoint persistence and new-run isolation');
