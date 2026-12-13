import assert from 'node:assert/strict';
import * as THREE from 'three';
import {applyZoneLighting} from '../src/art/VisualProfile.js';
import {NIGHT_DEPTH} from '../src/art/NightDepth.js';

const motion={matches:false};
globalThis.matchMedia=query=>{
  assert.equal(query,'(prefers-reduced-motion: reduce)');
  return motion;
};
const group=new THREE.Group(),scene=new THREE.Scene();
scene.add(group);
const light=(zoneId,storyTime)=>applyZoneLighting({group,scene,zoneId,storyTime});
let material,disposed=0,runs=0;
for(const [id,{haze}] of Object.entries(NIGHT_DEPTH))for(const time of ['17:00','21:17','00:33','02:17']){
  light(id,time);
  assert.equal(disposed,runs,'previous geometry retained by lighting rebuild');
  const clouds=group.getObjectsByProperty('isPoints',true);
  assert.equal(clouds.length,1);
  const dust=clouds[0];
  assert.equal(dust.name,'NightFixtureDust');
  assert.equal(dust.parent.name,'NightFixtureScatter');
  assert.equal(dust.geometry.attributes.position.count,haze.length*26);
  assert.equal(dust.material,material??=dust.material);
  assert(dust.material.depthTest&&!dust.material.depthWrite&&!dust.castShadow);
  assert.deepEqual(new THREE.Raycaster().intersectObject(dust),[]);
  dust.material.uniforms.seconds.value=-1;
  dust.onBeforeRender();
  assert(dust.material.uniforms.seconds.value>=0);
  motion.matches=true;
  const last=dust.material.uniforms.seconds.value;
  dust.onBeforeRender();
  assert.equal(dust.material.uniforms.seconds.value,last,'a change to reduced motion must stop drift');
  motion.matches=false;
  dust.geometry.addEventListener('dispose',()=>disposed++);
  runs++;
}
motion.matches=true;
light('skybridge','17:00');
assert.equal(disposed,runs);
assert(!group.getObjectByName('NightFixtureDust'));
assert(group.getObjectByName('NightFixtureScatter'));
light('second_campus_2f','17:00');
assert(!group.getObjectByName('NightFixtureScatter'));
console.log('PASS fixture dust:',runs,'lighting rebuilds, shared material, one cloud per zone, reduced motion and geometry disposal');
