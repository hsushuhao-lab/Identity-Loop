import assert from 'node:assert/strict';
import test from 'node:test';
import { QualitySettings } from '../src/art/QualitySettings.js';

test('reading and story choices keep their last backdrop frame and resume live rendering on close', () => {
  let active = 'archive-modal';
  let draws = 0;
  const modals = ['archive-modal', 'story-choice-modal'].map(id => ({
    classList: { contains: cls => cls === 'active' && active === id }
  }));
  const q = Object.assign(Object.create(QualitySettings.prototype), {
    staticModals: modals, lastRender: 0, samples: [], preset: { targetFPS: 30 },
    renderer: { info: { reset() {} } }, composer: { render() { draws++; } }
  });
  globalThis.document = { hidden: false };
  try {
    assert.equal(q.render(100), true, 'an opening still needs a backdrop');
    assert.equal(q.render(140), false, 'opening an archive leaves the existing backdrop in place');
    active = 'story-choice-modal';
    assert.equal(q.render(41000), false, 'showing the static choice needs no extra WebGL frame');
    assert.equal(draws, 1);
    active = null;
    assert.equal(q.render(41020), true, 'closing the overlay shows the current scene');
    assert.deepEqual(q.samples, [], 'time spent reading is not a dropped frame');
    active = 'cutscene-overlay';
    assert.equal(q.render(41060), true, 'dynamic overlays keep drawing');
    assert.deepEqual(q.samples, [40]);
    assert.equal(draws, 3);
  } finally {
    delete globalThis.document;
  }
});
