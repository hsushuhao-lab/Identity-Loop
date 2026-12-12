import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {fetchArt} from './OpeningArtPack.js';

// Only these zone accents are streamed. Doors, lights, hit targets and the
// original actor remain usable even if the high-detail transfer fails.
const cache = new Map();
async function readModel(key) {
  const base = import.meta.env?.BASE_URL ?? './';
  if (typeof __REMASTER_PACKS__ !== 'undefined' && typeof DecompressionStream === 'function') {
    try {
      const blob = await fetchArt(base + __REMASTER_PACKS__[key]);
      return await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    } catch (error) {
      console.warn('[art] retrying original ' + key + ' model', error);
    }
  }
  return (await fetchArt(base + 'assets/remaster/' + key + '.glb')).arrayBuffer();
}

async function load(key) {
  const asset = await new GLTFLoader().parseAsync(await readModel(key), '');
  asset.scene.traverse(node => {
    if (!node.isMesh) return;
    node.geometry.userData.sharedAsset = true;
    for (const value of Object.values(node.material)) {
      if (value?.isTexture) value.userData.sharedAsset = true;
    }
  });
  return asset;
}

function inScene(parent) {
  for (let node = parent; node; node = node.parent) if (node.isScene) return true;
  return false;
}

export async function attachRemaster(parent, key, onReady) {
  if (typeof requestAnimationFrame !== 'function') return;
  // Let the first rendered frame reach the player before scheduling new I/O.
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  if (!inScene(parent)) return;
  if (!cache.has(key)) cache.set(key, load(key).catch(error => {
    cache.delete(key);
    console.warn('[art] ' + key + ' detail unavailable', error);
  }));
  const asset = await cache.get(key);
  if (!asset || !inScene(parent)) return;
  const root = clone(asset.scene);
  root.userData.remaster = key;
  // Keep state (e.g. call lamps) local. disposeZoneArt releases these on exit.
  const materials = new Map();
  root.traverse(node => {
    if (!node.isMesh) return;
    if (!materials.has(node.material)) materials.set(node.material, node.material.clone());
    node.material = materials.get(node.material);
    if (node.isSkinnedMesh) node.userData.disposeArt = () => node.skeleton.dispose();
  });
  parent.add(root);
  onReady?.(root, asset.animations);
  performance.mark('remaster:' + key + ':ready');
  return root;
}
