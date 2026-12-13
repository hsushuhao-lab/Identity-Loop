import assert from 'node:assert/strict';
import {IDENTITY_ROUTES} from '../src/story/IdentityRoutes.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {offerPromise,preparePromises,offerReturnTicket,nightLetter} from '../src/story/NightPromises.js';
for(const role of ['LI','ZHANG','CHEN','ZHOU']){
 for(const ears of [false,true])for(const handOver of [false,true])for(const keep of [false,true]){
  const evidence={},manager={runSave:{evidence},currentRouteStep:'M4',recordEvidence(e){evidence[e.id]=e}};
  let dialog,advanced=0;
  const ui={openStoryChoice(opts){dialog=opts},showDialogue(lines,done){done()}};
  const done=()=>advanced++;
  const opening=getIdentityRouteScene(IDENTITY_ROUTES[role][0],role)[0];
  assert(offerPromise(opening,manager,ui,()=>{}));
  assert.equal(dialog.ticket,'child');
  dialog[ears?'onPrimary':'onSecondary']();
  assert.equal(offerPromise(opening,manager,ui,done),false);
  const patient=getIdentityRouteScene('M4',role).find(b=>b.label==='504B 胸痛評估');
  assert(offerPromise(patient,manager,ui,done));
  assert.equal(dialog.ticket,'first');
  assert.match(dialog.body,ears?/耳朵/:/敲兩下/);
  dialog[handOver?'onSecondary':'onPrimary']();
  assert.equal(advanced,1);
  manager.currentRouteStep='M5';
  const monitor=getIdentityRouteScene('M5',role).find(b=>b.label==='監視器室回放');
  assert(offerReturnTicket(monitor,manager,ui,done));
  assert.equal(dialog.ticket,handOver?'returned':'recording');
  assert.match(dialog.body,ears?/耳朵/:/兩下/);
  const choose=dialog[keep?'onPrimary':'onSecondary'];
  choose();choose();
  assert.equal(advanced,2);
  assert.equal(offerReturnTicket(monitor,manager,ui,done),false);
  const beats=getIdentityRouteScene('M7',role);
  preparePromises('M7',beats,evidence);
  const scene=beats.find(b=>b.flag==='B_PANEL_KEY');
  assert(scene.lines.some(l=>l.text?.includes(keep?'口袋':'螢幕')));
  assert.match(nightLetter({...evidence,'promise:lobby':{}}),keep?/口袋/:/螢幕/);
 }
}
assert.equal(offerReturnTicket({label:'監視器室回放'},{runSave:{evidence:{}}}),false);
console.log('PASS four identities × two promises × two bedside choices × two monitor outcomes. No repeat on resume.');
