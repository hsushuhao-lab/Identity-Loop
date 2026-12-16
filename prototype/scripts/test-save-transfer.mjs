import assert from 'node:assert/strict';
import { IdentityManager, IDENTITY_STORAGE_KEY } from '../src/core/IdentityManager.js';
import { collect, encode, decode, restore } from '../public/save-transfer.js';

function store(entries = {}) {
  const data = new Map(Object.entries(entries));
  return {
    get length() { return data.size; },
    key: i => [...data.keys()][i],
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key)
  };
}

for (const role of ['LI','CHEN','ZHANG','ZHOU']) {
  const source = store({unrelated:'private', IdentityLoop_Audio_v1:'{}'});
  const manager = IdentityManager.createForTest(role, source);
  const {runSeed} = manager.runSave;
  source.setItem('Explore_' + IDENTITY_STORAGE_KEY, source.getItem(IDENTITY_STORAGE_KEY));
  source.setItem('IdentyLoop_RuntimeData', '{"version":5,"loopCount":2}');
  source.setItem('Explore_IdentityLoop_Hospital_v1', JSON.stringify({runKey:String(runSeed)}));
  source.setItem('IdentityLoop_Optional_SignalLedger_v1:' + runSeed, '{"version":1}');
  source.setItem('Explore_IdentityLoop_Optional_EchoSurvey_v1:linear-session', '{"version":1}');
  const exported = await encode(collect(source));
  assert(!exported.includes('private'));
  const entries = await decode(exported);
  assert.equal(Object.keys(entries).length, 6);
  const target = store({unrelated:'untouched'});
  restore(target, entries);
  assert.deepEqual(collect(target), entries);
  assert.equal(target.getItem('unrelated'), 'untouched');
  assert.deepEqual(new IdentityManager(target).snapshot(), manager.snapshot());
  await assert.rejects(decode(exported.replace('loopCount', 'wrong')), /校驗/);
  const broken = { ...entries, [IDENTITY_STORAGE_KEY]:'{}' };
  assert.throws(() => restore(target, broken));
  assert.throws(() => restore(target, {...entries, unrelated:'{}'}));
  assert.equal(target.getItem('unrelated'), 'untouched');
  const limited = store({[IDENTITY_STORAGE_KEY]:'previous'});
  const write = limited.setItem;
  limited.setItem = (key, value) => {
    if (key === 'IdentyLoop_RuntimeData') throw Error('quota');
    write(key, value);
  };
  assert.throws(() => restore(limited, entries), /quota/);
  assert.equal(limited.length, 1);
  assert.equal(limited.getItem(IDENTITY_STORAGE_KEY), 'previous');
}
await assert.rejects(encode({}));
await assert.rejects(decode('{}'));
console.log('Save transfer passed for four identities, legacy keys, checksum, key isolation and rollback.');
