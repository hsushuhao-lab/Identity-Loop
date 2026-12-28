import {grow,grows} from './Greenery.js';
import {attachSeal} from './ClosureNotice.js';
import { assetLoadQueue } from './AssetLoadQueue.js';
import {loadOpeningFile} from './OpeningArtPack.js';
import { Box3, CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { inMetres } from './ModelUnits.js';
import { getMaterials } from './MaterialRegistry.js';

const root = `${import.meta.env?.BASE_URL ?? '/'}assets/models/`;
export const assetManifest = Object.freeze({
  officeChair: 'officeChair.glb', workDesk: 'workDesk.glb', storageCabinet: 'storageCabinet.glb',
  hospitalBed: 'hospitalBed.glb', bench: 'bench.glb', printer: 'printer.glb', campusTree: 'campusTree.glb',
});
// Plants, ferns and shrubs are grown on the spot (Greenery.js): nothing to download or to wait for.
const outdoorAssets = new Set(['campusTree']);
const openingCriticalAssets = new Set(['officeChair', 'storageCabinet', 'workDesk', 'printer', 'bench']);
const assets = new Map();
const pendingAssets = new Map();
const pendingInstances = new Map();
const treeTrunk = new CylinderGeometry(.12, .20, 2.2, 8);
const treeCanopy = new SphereGeometry(1.15, 10, 8);
const barkMaterial = new MeshStandardMaterial({ color: 0x514b3e, roughness: 1 });
const leafMaterial = new MeshStandardMaterial({ color: 0x394d3c, roughness: 1 });
for (const resource of [treeTrunk, treeCanopy, barkMaterial, leafMaterial]) resource.userData.sharedAsset = true;
let criticalPreload;
let preload;
let outdoorPreload;

async function loadAssetEntries(entries) {
  // The models come packed (scripts/blender-people/slim.py); the decoder is part of three.js.
  const loader = new GLTFLoader(), {MeshoptDecoder} = await import('three/addons/libs/meshopt_decoder.module.js');
  loader.setMeshoptDecoder(MeshoptDecoder);
  return Promise.all(entries.map(async ([name, file]) => {
    const url=root+file;
    const gltf = outdoorAssets.has(name)?await loader.loadAsync(url)
      :await loadOpeningFile(url,path=>loader.loadAsync(path),{packed:name==='hospitalBed'||openingCriticalAssets.has(name)});
    inMetres(gltf.scene);
    const materials = getMaterials();
    if(name==='storageCabinet'&&typeof document!=='undefined')attachSeal(gltf.scene,0,1.23,.263,.123,1.28);
    gltf.scene.traverse(object => {
      if (!object.isMesh) return;
      object.geometry.userData.sharedAsset = true;
      const materialAlias = { wood: 'doorWood', edge: 'handrail', metal: 'stainless', sage: 'wallBumper', white: 'bedSheet' }[object.material.name];
      if (materialAlias) object.material = materials[materialAlias];
      object.material.userData.sharedAsset = true;
      for (const value of Object.values(object.material)) if (value?.isTexture) value.userData.sharedAsset = true;
      object.userData.sharedAsset = true;
      object.castShadow = true;
      object.receiveShadow = true;
    });
    if (name === 'campusTree') {
      const tree = new Group();
      tree.add(gltf.scene);
      const bounds = new Box3().setFromObject(tree);
      const center = bounds.getCenter(new Vector3());
      gltf.scene.position.sub(new Vector3(center.x, bounds.min.y, center.z));
      tree.userData = { sharedAsset: true, dimensions: bounds.getSize(new Vector3()).toArray(), source: 'island_tree_02' };
      assets.set(name, tree);
      resolveInstances(name);
    } else {
      gltf.scene.userData.dimensions = new Box3().setFromObject(gltf.scene).getSize(new Vector3()).toArray();
      assets.set(name, gltf.scene);
      resolveInstances(name);
    }
  }));
}

export function preloadCriticalAssets() {
  if (criticalPreload) return criticalPreload;
  criticalPreload = preloadAssetNames([...openingCriticalAssets])
    .catch(error => { throw new Error(`Opening GLTF asset preload failed: ${error.message}`, { cause: error }); });
  return criticalPreload;
}

export function preloadAssets() {
  if (preload) return preload;
  preload = preloadAssetNames(Object.keys(assetManifest).filter(name => !outdoorAssets.has(name)))
    .catch(error => { throw new Error(`Hospital GLTF asset preload failed: ${error.message}`, { cause: error }); });
  return preload;
}

export function preloadOutdoorAssets() {
  if (outdoorPreload) return outdoorPreload;
  outdoorPreload = preloadAssetNames([...outdoorAssets])
    .catch(error => { throw new Error(`Outdoor GLTF asset preload failed: ${error.message}`, { cause: error }); });
  return outdoorPreload;
}

export function preloadAssetNames(names,{optional=false}={}) {
  return Promise.all(names.map(name => {
    if (assets.has(name) || grows(name)) return Promise.resolve();
    if (!assetManifest[name]) throw new Error(`Unknown art asset: ${name}`);
    if (!pendingAssets.has(name)) {
      const request=assetLoadQueue.enqueue(()=>loadAssetEntries([[name, assetManifest[name]]]),{optional})
        .finally(()=>pendingAssets.delete(name));
      pendingAssets.set(name,request);
    }
    return pendingAssets.get(name);
  }));
}

// Geometry/materials remain shared across clones; zone cleanup must skip sharedAsset resources.
export function isAssetReady(name) { return grows(name) || assets.has(name); }

function resolveInstances(name) {
  const source = assets.get(name);
  for (const instance of pendingInstances.get(name) || []) {
    if(instance.userData.pendingDisposed)continue;
    instance.clear();
    instance.add(source.clone(true));
    instance.userData.dimensions = source.userData.dimensions;
    if (instance.userData.targetHeight && source.userData.dimensions?.[1]) instance.scale.setScalar(instance.userData.targetHeight / source.userData.dimensions[1]);
    delete instance.userData.pendingAsset;
  }
  pendingInstances.delete(name);
}

/** seed: a number that belongs to the place, for the things that are not all alike. */
export function instantiateAsset(name, seed = 0) {
  if (grows(name)) {
    const plant = new Group();
    plant.name = `ArtAsset/${name}`;
    grow(plant, name, seed);
    return plant;
  }
  const source = assets.get(name);
  if (!source) {
    if (!assetManifest[name]) {console.warn('[art] unknown asset',name);return null;}
    const instance = new Group();
    instance.name = `ArtAsset/${name}`;
    instance.userData = { pendingAsset: name, dimensions: name === 'campusTree' ? [2.3, 4, 2.3] : [1, 1, 1] };
    if (name === 'campusTree') {
      const trunk = new Mesh(treeTrunk, barkMaterial); trunk.position.y = 1.1;
      const crown = new Mesh(treeCanopy, leafMaterial); crown.position.y = 3;
      crown.scale.set(1, 1.2, 1);
      instance.add(trunk, crown);
    }
    if (!pendingInstances.has(name)) pendingInstances.set(name, new Set());
    pendingInstances.get(name).add(instance);
    // Auto-deferred loading is a browser runtime behavior. Node structural QA
    // builds zones with DOM stubs; attempting "/assets/..." through undici there
    // creates invalid-URL storms and can stall/cancel the deployment runner.
    // Explicit preloadAssetNames() calls used by QA still work with their loader mock.
    if(typeof window!=='undefined'){
      void preloadAssetNames([name],{optional:outdoorAssets.has(name)})
        .catch(error=>console.warn('[art] deferred asset failed',name,error));
    }
    return instance;
  }
  const clone = source.clone(true);
  clone.name = `ArtAsset/${name}`;
  clone.userData.sharedAsset = true;
  return clone;
}

export function unregisterPendingAssetInstances(root) {
  root?.traverse(object=>{
    const name=object.userData?.pendingAsset;
    if(!name)return;
    pendingInstances.get(name)?.delete(object);
    object.userData.pendingDisposed=true;
    if(pendingInstances.get(name)?.size===0)pendingInstances.delete(name);
  });
}

export function getAssetReadiness(names) {
  return names.map(name=>({name,ready:isAssetReady(name),pending:pendingAssets.has(name),pendingInstanceCount:pendingInstances.get(name)?.size??0}));
}
