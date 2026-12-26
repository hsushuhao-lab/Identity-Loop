import assert from 'node:assert/strict';
import * as THREE from 'three';
import { FirstCampus2FER } from './src/world/zones/FirstCampus2FER.js';
import { GeometryFactory } from './src/world/shared/GeometryFactory.js';

global.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) };
const zone = new FirstCampus2FER(new THREE.Scene(), new GeometryFactory()).build();
const gaps = [
  { name: 'south arrival return', min: -4, max: 0, z: -3.5 },
  { name: 'north arrival return', min: -4, max: 0, z: 3.5 },
  { name: 'south treatment-charting junction', min: 7, max: 9, z: -3.5 },
  { name: 'north triage-observation junction', min: 7, max: 9, z: 3.5 },
];
const failures = [];
for (const gap of gaps) {
  try {
    for (let x = gap.min + .25; x < gap.max; x += .25) {
      const probe = new THREE.Box3(new THREE.Vector3(x - .1, .15, gap.z - .15), new THREE.Vector3(x + .1, 1.9, gap.z + .15));
      assert(zone.colliders.some(box => box.intersectsBox(probe)), `No player-height boundary at x=${x}, z=${gap.z}`);
      const ray = new THREE.Raycaster(new THREE.Vector3(x, 1.6, 0), new THREE.Vector3(0, 0, Math.sign(gap.z)), 0, 3.75);
      zone.zoneGroup.updateMatrixWorld(true);
      assert(ray.intersectObjects(zone.zoneGroup.children, true).some(hit => hit.distance >= 3.25 && hit.object.geometry?.parameters?.height >= 3.2), `No full-height visible shell at x=${x}, z=${gap.z}`);
    }
    console.log(`PASS ${gap.name}`);
  } catch (error) {
    failures.push(`${gap.name}: ${error.message}`);
    console.error(`FAIL ${gap.name}: ${error.message}`);
  }
}
for (const [name, start, end] of [['observation west return', 3.5, 9.5], ['charting west return', -9.5, -3.5]]) {
  try {
    for(let z=start+.25;z<end;z+=.25) {
      // Explicitly authorized staff-to-beds glass link replaces only this wall aperture.
      if(name==='observation west return' && z>5.1 && z<6.9){
        const gate=zone.accessDoors.ER_NURSE_BEDS;assert(gate.closed);
        if(z>5.3 && z<6.7){
          const ray=new THREE.Raycaster(new THREE.Vector3(9.8,1.6,z),new THREE.Vector3(-1,0,0),0,2.1);
          zone.zoneGroup.updateMatrixWorld(true);
          assert(ray.intersectObjects(gate.leaves,true).length>0,'Closed glass link must be visible from bed side');
        }
        continue;
      }
      const probe=new THREE.Box3(new THREE.Vector3(8.85,.15,z-.1),new THREE.Vector3(9.15,1.9,z+.1));
      assert(zone.colliders.some(box=>box.intersectsBox(probe)), 'No west return collision at x=9, z='+z);
      const ray=new THREE.Raycaster(new THREE.Vector3(9.8,1.6,z),new THREE.Vector3(-1,0,0),0,1.1);
      zone.zoneGroup.updateMatrixWorld(true);
      assert(ray.intersectObjects(zone.zoneGroup.children,true).some(hit=>hit.object.geometry?.parameters?.height>=3.2), 'No visible west return at x=9, z='+z);
    }
    console.log('PASS '+name);
  } catch(error) { failures.push(name+': '+error.message); console.error('FAIL '+name+': '+error.message); }
}
// The corridor is part of the ward from x 9 on: its shell is the back wall, the hillside wall and the added room.
for (const [name, probes] of [
  ['ward back wall', Array.from({length: 51}, (_, i) => [[9.25 + i * .25, 7.9], [0, 1], 9.5])],
  ['ward hillside wall', Array.from({length: 23}, (_, i) => [[20.9, 3.75 + i * .25], [1, 0], 22])],
  ['columns beside the opening of the added room', [16.25, 21.85].map(x => [[x, -1], [0, -1], -3.5])]
]) {
  try {
    zone.zoneGroup.updateMatrixWorld(true);
    for (const [[x, z], [dx, dz], at] of probes) {
      const edge = dx ? new THREE.Vector3(at, 1, z) : new THREE.Vector3(x, 1, at);
      const probe = new THREE.Box3().setFromCenterAndSize(edge, new THREE.Vector3(.2, 1.75, .2));
      assert(zone.colliders.some(box => box.intersectsBox(probe)), `No boundary at ${edge.toArray()}`);
      const ray = new THREE.Raycaster(new THREE.Vector3(x, 2.9, z), new THREE.Vector3(dx, 0, dz), 0, 3.2);
      assert(ray.intersectObjects(zone.zoneGroup.children, true).some(hit => hit.object.geometry?.parameters?.height >= 3.2), `No full-height visible shell at ${edge.toArray()}`);
    }
    console.log('PASS ' + name);
  } catch (error) { failures.push(name + ': ' + error.message); console.error('FAIL ' + name + ': ' + error.message); }
}
zone.cleanup();
assert.equal(failures.length, 0, failures.join('\n'));
console.log('ER AUTHORIZED BOUNDARIES: 9/9 PASS');
