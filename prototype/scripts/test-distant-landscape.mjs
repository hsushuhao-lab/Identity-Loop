import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { buildDistantNightLandscape } from '../src/art/LandscapeArt.js';
import { zoneAssetManifest } from '../src/art/ZoneAssetManifest.js';

const parent = new THREE.Group();
const landscape = buildDistantNightLandscape(parent);
assert.equal(landscape.name, 'DistantNightLandscape');
assert.equal(parent.children.length, 1);
const names = [];
landscape.traverse(object => names.push(object.name));
for (const name of ['Distant pond shoreline', 'Distant pond water', 'Distant pond boardwalk', 'Distant hillside silhouette', 'Distant hillside trail', 'Distant pathway light']) {
  assert(names.includes(name), `missing distant scenery: ${name}`);
}
assert(!landscape.getObjectByName('Annie'), 'distant landscape must not contain Annie');
assert(!landscape.getObjectByName('Pond Annie reflection'), 'distant landscape must not contain Annie reflection');
landscape.traverse(object => {
  assert(!object.isReflector, 'distant landscape must not use Reflector');
  assert(!object.userData.interactable, 'distant scenery must not be interactable');
  assert(!object.userData.storyTrigger, 'distant scenery must not have story triggers');
  assert(!object.userData.walkable && !object.userData.collider, 'distant scenery must not add walkables or colliders');
});
assert(!zoneAssetManifest.skybridge.essential.models.includes('campusTree'));
assert(!zoneAssetManifest.skybridge.optional.models.includes('campusTree'), 'tree GLB must not gate or be requested during Skybridge entry');
// The floor registry moved out of WorldRouter into ZoneModules. Check the
// registry the router actually reads: the bridge is loadable, the outdoor
// floors are not, and the router has no second table of its own.
const { prepareFloor, zoneFactories } = await import('../src/world/ZoneModules.js');
const { Skybridge } = await import('../src/world/zones/Skybridge.js');
assert.equal(await prepareFloor('skybridge'), Skybridge, 'the bridge must stay a loadable floor');
assert.equal(zoneFactories.skybridge, Skybridge, 'a prepared floor is what loadZone looks up');
for (const outdoor of ['ecology_pond', 'hillside_route']) {
  await assert.rejects(prepareFloor(outdoor), /Unknown floor/, `${outdoor} must not be a loadable floor`);
  assert.equal(zoneFactories[outdoor], undefined, `${outdoor} must not be registered`);
}
const router = await readFile(new URL('../src/world/WorldRouter.js', import.meta.url), 'utf8');
const registry = await readFile(new URL('../src/world/ZoneModules.js', import.meta.url), 'utf8');
assert.match(router, /import\s*\{[^}]*\bzoneFactories\b[^}]*\}\s*from\s*'\.\/ZoneModules\.js'/, 'WorldRouter must read the shared floor registry');
assert.match(router, /this\.zones\s*=\s*zoneFactories\b/, 'WorldRouter must not keep a separate floor table');
assert.match(registry, /skybridge:\s*\(\)\s*=>\s*import\('\.\/zones\/Skybridge\.js'\)/);
for (const source of [router, registry]) {
  assert(!/['"]?ecology_pond['"]?\s*:/.test(source), 'no ecology_pond floor entry');
  assert(!/['"]?hillside_route['"]?\s*:/.test(source), 'no hillside_route floor entry');
  assert(!/zones\/(EcologyPond|HillsideRoute)\.js/.test(source), 'outdoor floor modules must not be imported by the runtime registry');
}
console.log('PASS distant landscape structure, gameplay exclusion, and Skybridge load manifest');
