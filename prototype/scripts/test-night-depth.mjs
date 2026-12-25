import assert from 'node:assert/strict';
import * as THREE from 'three';
import { applyZoneLighting, VisualProfile } from '../src/art/VisualProfile.js';
import { finishHospitalLighting } from '../src/art/HospitalSurfaceKit.js';
import { passingShade } from '../src/art/NightDepth.js';

for(const zoneId of ['first_campus_2f','first_campus_4f','first_campus_8f','skybridge']){
  const zone={},light=applyZoneLighting({group:new THREE.Group(),scene:new THREE.Scene(),zoneId});
  const normal=light.intensity,far=light.position.clone().addScalar(7);
  let cues=0;
  const advance=passingShade(light,zone,()=>cues++);
  advance(light.position,1);
  assert.equal(light.intensity,normal);
  advance(far,.1);
  advance(light.position,1.2);
  assert(light.intensity>0 && light.intensity<normal*.25);
  advance(light.position,2);
  assert.equal(light.intensity,normal);
  advance(far,.1);
  advance(light.position,1.2);
  assert.equal(cues,1);
  assert.equal(passingShade(light,zone),undefined);
}

for (const [zoneId, panelCount, beamCount] of [
  ['first_campus_3f', 5, 1],
  ['first_campus_4f', 6, 1],
  ['first_campus_8f', 2, 1],
  ['skybridge', 5, 2],
  ['first_campus_1f', 5, 1],
  ['first_campus_2f', 8, 1],
  ['second_campus_1f', 2, 1]
]) {
  const group = new THREE.Group(), scene = new THREE.Scene(), zoneGroup = new THREE.Group();
  let bridgeTube;
  if (zoneId === 'skybridge') {
    bridgeTube = new THREE.Mesh(new THREE.BoxGeometry(1.2, .04, .35), new THREE.MeshBasicMaterial());
    bridgeTube.position.x = 33;
    bridgeTube.userData = { practicalEmitter: true, baseColor: 0xffffff };
    zoneGroup.add(bridgeTube);
  }
  scene.add(group, zoneGroup);
  const light = storyTime => applyZoneLighting({group, scene, zoneGroup, zoneId, storyTime});
  const panels = () => group.children.filter(object => object.isRectAreaLight);
  const fill = () => group.children.find(object => object.isHemisphereLight).intensity;
  light('17:00');
  assert.equal(panels().length, panelCount);
  const powers = panels().map(panel => panel.intensity);
  assert(Math.max(...powers) > Math.min(...powers), zoneId + ' has unequal pools');
  const daytimeFill = fill();
  const reflection = scene.environmentIntensity;
  assert(daytimeFill > .05 && daytimeFill < .074, 'low dusk bounce keeps the torch distinct');
  assert(reflection > .05 && reflection < .08, 'dim reflections still describe worn surfaces');
  if(zoneId==='first_campus_1f')assert.equal(powers[0],5.9,'guard keeps his key light');
  if(zoneId==='first_campus_3f'){
    assert(powers[1]<2.2,'316 overhead spill is subdued');
    assert.equal(powers[4],8.1,'316 desk bulb retains its brightness');
  }
  const sprite = group.getObjectByName('NightFixtureScatter');
  assert.equal(sprite.geometry.index.count, beamCount * 12, 'a pair of triangles in two sections per lamp');
  assert.equal(group.children.filter(object => object.isMesh).length, 1, 'one scatter draw for the whole zone');
  assert.equal(sprite.material.blending, THREE.AdditiveBlending);
  assert(!sprite.material.depthWrite);
  assert.equal(sprite.material.map.image.data.byteLength, 48 * 48 * 4, 'small procedural texture');
  const a = sprite.geometry.attributes.position;
  const origin = new THREE.Vector3(a.getX(1), a.getY(1) + .5, a.getZ(1) + 3);
  assert.deepEqual(new THREE.Raycaster(origin,new THREE.Vector3(0, 0, -1)).intersectObject(sprite), []);
  if (zoneId === 'first_campus_3f') {
    const window = group.children.find(o=>o.isSpotLight);
    assert(window.castShadow && window.position.z < -2.5 && window.target.position.z > 0, 'window throws cold light through corridor');
    assert(panels().some(panel => panel.position.y < 1.10 && panel.color.r > panel.color.b * 2), 'desk bulb lights from below the shade');
  }
  if (zoneId === 'first_campus_4f') {
    const colors = panels().map(panel => panel.color.getHex());
    finishHospitalLighting(group);
    assert.deepEqual(panels().map(panel => panel.color.getHex()), colors, 'ward finishes preserve the authored lamp colours');
    assert(panels().find(panel => panel.position.z === -18).intensity > 4);
  }
  if (bridgeTube) {
    assert.equal(bridgeTube.material.color.getHex(), bridgeTube.userData.baseColor);
    assert.notEqual(bridgeTube.userData.baseColor, 0xffffff, 'bridge tube state has the actual graded baseline for later flicker');
  }
  let disposed = false;
  sprite.geometry.addEventListener('dispose', () => { disposed = true; });
  const brightest = Math.max(...panels().map(panel => panel.intensity));
  light('00:33');
  assert(disposed && !sprite.parent);
  assert.equal(group.getObjectByName('NightFixtureScatter').material, sprite.material, 'keep the single generated texture across light changes');
  assert.equal(panels().length, panelCount);
  assert(Math.max(...panels().map(panel => panel.intensity)) < brightest / 2);
  assert(fill() < daytimeFill && fill() > 0);
  light('03:30');
  if (['first_campus_1f','first_campus_3f','first_campus_4f'].includes(zoneId)) {
    assert(scene.environmentIntensity > 0 && scene.environmentIntensity < reflection * .3);
    applyZoneLighting({group,scene,zoneGroup,zoneId:'first_campus_8f',storyTime:'03:30'});
    assert.equal(scene.environmentIntensity,.043,'the gallery retains its own window reflections');
    applyZoneLighting({group,scene,zoneGroup,zoneId:'second_campus_2f',storyTime:'03:30'});
    assert.equal(scene.environmentIntensity,.035,'the second campus uses its own night reflections');
    light('03:30');
  }
  assert(fill() > .035 && fill() < daytimeFill, 'late navigation still gets base fill');
}

const normal = new THREE.Group(), scene = new THREE.Scene();
applyZoneLighting({group:normal, scene, zoneId:'second_campus_2f'});
assert.equal(normal.children.filter(o => o.isRectAreaLight).length, 2);
assert.equal(normal.children.find(o => o.isHemisphereLight).intensity, VisualProfile.ACT1_DUSK_NORMAL.fill*.34);
assert(!normal.getObjectByName('NightFixtureScatter'));
for(const zoneId of ['ecology_pond','hillside_route']){
  applyZoneLighting({group:normal,scene,zoneId});
  assert.equal(normal.children.find(o=>o.isHemisphereLight).intensity,VisualProfile.ACT1_DUSK_NORMAL.fill*.72);
  assert.equal(scene.environmentIntensity,.16);
  assert.equal(scene.background.getHex(),VisualProfile.ACT1_DUSK_NORMAL.background);
}
console.log('PASS seven lighting profiles, dusk/night stages, single noninteractive scatter draw, and geometry cleanup');
