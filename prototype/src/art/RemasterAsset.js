import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {fetchArt} from './OpeningArtPack.js';
import {inMetres} from './ModelUnits.js';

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
  const loader = new GLTFLoader(), bytes = await readModel(key);
  // The people come packed; the decoder is the one the trees outside use, and is only fetched for them.
  if (key.startsWith('person-')) {
    const {MeshoptDecoder} = await import('three/addons/libs/meshopt_decoder.module.js');
    loader.setMeshoptDecoder(MeshoptDecoder);
  }
  const asset = await loader.parseAsync(bytes, '');
  inMetres(asset.scene);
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

const here = new Map();
function fetchOnce(key) {
  if (!cache.has(key)) cache.set(key, load(key).then(asset => { here.set(key, asset); return asset; }).catch(error => {
    cache.delete(key);
    console.warn('[art] ' + key + ' detail unavailable', error);
  }));
  return cache.get(key);
}

/** Brings models in ahead of the moment they are seen. Never rejects; gives up waiting after `patience` ms. */
export function preloadRemaster(keys, patience = 9000) {
  if (typeof requestAnimationFrame !== 'function') return Promise.resolve();
  return Promise.race([Promise.all(keys.map(fetchOnce)), new Promise(resolve => setTimeout(resolve, patience))]);
}

/** What has been brought in already, as it was read: whoever takes it puts his own copy up. */
export const fetchedRemaster = key => here.get(key) ?? null;

/** The model at once, if it has been brought in already; otherwise nothing. */
export function takeRemaster(parent, key, onReady) {
  return here.has(key) ? put(parent, key, here.get(key), onReady) : null;
}

export async function attachRemaster(parent, key, onReady) {
  if (typeof requestAnimationFrame !== 'function') return;
  // Let the first rendered frame reach the player before scheduling new I/O.
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  if (!inScene(parent)) return;
  const asset = await fetchOnce(key);
  if (!asset || !inScene(parent)) return;
  return put(parent, key, asset, onReady);
}

function put(parent, key, asset, onReady) {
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
