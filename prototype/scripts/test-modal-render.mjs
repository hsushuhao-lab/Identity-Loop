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
  let testimony = false;
  globalThis.document = { hidden: false, querySelector: rule => testimony && rule.includes('dialog.confront[open]') ? {} : null };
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
    active = null; testimony = true;
    assert.equal(q.render(41100), false, 'the testimony window rests the scene behind it, on a desk as on a phone');
    testimony = false;
    assert.equal(q.render(52000), true, 'and it goes on when the paper is put away');
    assert.deepEqual(q.samples, [40]);
    assert.equal(draws, 4);
    // The sign-out, the microphone, the keys: a whole sheet over the scene.
    for (const sheet of ['#identity-loop-panel.m9-open', '#name-call', '#piano-keys']) {
      globalThis.document = { hidden: false, querySelector: rule => rule.includes(sheet) ? {} : null };
      assert.equal(q.render(52100), false, sheet + ' rests the scene behind it');
    }
  } finally {
    delete globalThis.document;
  }
});

test('only touch performance mode adjusts scene resolution after sustained load and recovery',()=>{
  const ratios=[];
  const q=Object.assign(Object.create(QualitySettings.prototype),{
    renderer:{shadowMap:{}},coarse:true,fit(){ratios.push(this.mobileScale);}
  });
  globalThis.window={innerWidth:360,innerHeight:740};
  try{
    const frames=(count,ms)=>{for(let i=0;i<count;i++)q.tuneMobileFrame(ms);};
    q.apply('performance');
    frames(9,60);frames(1,33);frames(9,55);
    assert.deepEqual(ratios,[.94]);
    frames(1,55);frames(119,34);
    assert.deepEqual(ratios,[.94,.78]);
    frames(1,34);assert.deepEqual(ratios,[.94,.78,1]);
    q.apply('ultra');frames(60,80);
    q.coarse=false;q.apply('performance');frames(60,80);
    assert.deepEqual(ratios,[.94,.78,1,Infinity,Infinity]);
  }finally{delete globalThis.window;}
});
