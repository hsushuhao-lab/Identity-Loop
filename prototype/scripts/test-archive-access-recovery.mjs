import test from 'node:test';import assert from 'node:assert/strict';
import {GameState}from'../src/core/GameState.js';import {IdentityManager}from'../src/core/IdentityManager.js';import {restoreEarnedArchiveAccess,borrowArchiveKey}from'../src/core/ArchiveAccessRecovery.js';
const storage=()=>({value:null,getItem(){return this.value;},setItem(_,v){this.value=v;},removeItem(){this.value=null;}});
test('Li and Zhang retain recorded B2 archive award across later chapters and reload',()=>{
 for(const id of ['LI','ZHANG']){const store=storage();let m=IdentityManager.createForTest(id,store);while(m.currentRouteStep!=='B2')m.completeRouteStep(m.currentRouteStep);m.recordEvidence({id:'route:B2:1',category:'route',milestone:'B2',visibleText:'Actual award'});m.completeRouteStep('B2');assert(!restoreEarnedArchiveAccess(new GameState(),m.runSave));delete m.runSave.archiveLoanRequired;m.save();m=new IdentityManager(store);const before=m.snapshot(),g=new GameState();assert(restoreEarnedArchiveAccess(g,m.runSave));assert(g.getFlag('ARCHIVE_ACCESS_KEY'));assert.equal(g.getFlag('B2_FIRE_RECAP_SEEN'),false);assert.equal(g.getFlag('OFFICE_302_UNLOCKED'),false);assert.deepEqual(m.snapshot(),before);while(m.currentRouteStep!=='M9')m.completeRouteStep(m.currentRouteStep);m=new IdentityManager(store);assert(restoreEarnedArchiveAccess(new GameState(),m.runSave));}
});
test('route completion alone or journal alone cannot fabricate an archive key',()=>{
 const m=IdentityManager.createForTest('LI');while(m.currentRouteStep!=='B2')m.completeRouteStep(m.currentRouteStep);const g=new GameState();assert.equal(restoreEarnedArchiveAccess(g,m.runSave),false);m.recordEvidence({id:'route:B2:1',milestone:'B2',category:'route'});assert.equal(restoreEarnedArchiveAccess(g,m.runSave),false);m.completeRouteStep('B2');delete m.runSave.evidence['route:B2:1'];assert.equal(restoreEarnedArchiveAccess(g,m.runSave),false);assert.equal(g.getFlag('ARCHIVE_ACCESS_KEY'),false);
});
test('wrong journal source, other identities, ended and new runs cannot inherit access',()=>{
 for(const id of ['LI','ZHANG','ZHOU','CHEN']){const m=IdentityManager.createForTest(id);while(m.currentRouteStep!=='M9')m.completeRouteStep(m.currentRouteStep);delete m.runSave.archiveLoanRequired;m.recordEvidence({id:'route:B2:1',milestone:'M1',category:'route'});assert.equal(restoreEarnedArchiveAccess(new GameState(),m.runSave),false);m.recordEvidence({id:'route:B2:1',milestone:'B2',category:'route'});assert.equal(restoreEarnedArchiveAccess(new GameState(),m.runSave),['LI','ZHANG'].includes(id));m.commitM9(id,id);assert.equal(restoreEarnedArchiveAccess(new GameState(),m.runSave),false);m.startNewRun({forceIdentity:id,restart:true});assert.equal(restoreEarnedArchiveAccess(new GameState(),m.runSave),false);}
});

test('a loan survives reload for every identity, once per run, independently of 302',()=>{
  for(const id of ['LI','ZHANG','ZHOU','CHEN']){
    const store=storage(),m=IdentityManager.createForTest(id,store),state=new GameState();
    assert(borrowArchiveKey(m,state));
    assert(!borrowArchiveKey(m,state));
    const loaded=new IdentityManager(store),restored=new GameState();
    assert(restoreEarnedArchiveAccess(restored,loaded.runSave));
    assert.equal(restored.getFlag('OFFICE_302_UNLOCKED'),false);
    loaded.startNewRun({forceIdentity:id,restart:true});
    assert(!restoreEarnedArchiveAccess(new GameState(),loaded.runSave));
  }
});
