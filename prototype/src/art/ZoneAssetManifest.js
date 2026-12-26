import {prepareFloor} from '../world/ZoneModules.js';
import { preloadAssetNames } from './AssetRegistry.js';
import { preloadMaterialSurfaces } from './MaterialRegistry.js';
import {preloadAnnieArt} from './AnnieArt.js';
import {preloadLeaves} from './GardenPlants.js';

// The 8F mannequin belongs to the elevator cutscene, not the gallery itself.
// The roof garden, and the slope outside the second building.
const leafyZones=new Set(['first_campus_8f','second_campus_1f']);
const annieZones=new Set(['first_campus_3f','second_campus_5f','phantom_6f']);

const clinicalSurfaces = ['plaster', 'vinyl', 'terrazzo', 'wood'];
const clinicalFurniture = ['officeChair', 'storageCabinet', 'workDesk', 'printer', 'bench'];
const exteriorModels = ['campusTree'];
const indoor = models => ({ essential: { models, surfaces: clinicalSurfaces }, optional: { models: [], surfaces: [] } });
const withExterior = models => ({ essential: { models, surfaces: clinicalSurfaces }, optional: { models: exteriorModels, surfaces: ['ground', 'asphalt'] } });

export const zoneAssetManifest = Object.freeze({
  first_campus_3f: withExterior(clinicalFurniture),
  first_campus_4f: indoor([...clinicalFurniture, 'hospitalBed']),
  ward_service_annex:indoor(['workDesk','storageCabinet']),
  first_campus_2f: withExterior([...clinicalFurniture, 'hospitalBed']),
  first_campus_1f: withExterior(clinicalFurniture),
  first_campus_5f: indoor(clinicalFurniture),
  first_campus_7f: indoor([]),
  first_campus_8f: withExterior([]),
  // Skybridge scenery uses procedural distant silhouettes; campusTree is not on the entry path.
  skybridge: { essential: { models: [], surfaces: clinicalSurfaces }, optional: { models: [], surfaces: ['ground', 'asphalt'] } },
  second_campus_1f: { essential: { models: clinicalFurniture, surfaces: clinicalSurfaces }, optional: { models: [], surfaces: ['ground', 'asphalt'] } },
  second_campus_2f: indoor([...clinicalFurniture, 'hospitalBed']),
  second_campus_4f_story: indoor([...clinicalFurniture, 'hospitalBed']),
  second_campus_5f: indoor([...clinicalFurniture, 'hospitalBed']),
  second_campus_std: indoor([...clinicalFurniture, 'hospitalBed']),
  phantom_6f: indoor(clinicalFurniture),
  b2_archive: indoor(clinicalFurniture),
  b1_dispatch_hub: indoor(clinicalFurniture)
});

function preloadEntries(entries,optional=false) {
  return Promise.all([
    preloadMaterialSurfaces(entries.surfaces,{optional}),
    preloadAssetNames(entries.models,{optional})
  ]);
}

export async function preloadZoneEssential(zoneId,{routeStep}={}) {
  const manifest = zoneAssetManifest[zoneId];
  if (!manifest) throw new Error(`Missing zone asset manifest: ${zoneId}`);
  // In the 316 prologue the storage cart is behind a wall and the patrol seat is empty.
  const deferredTrainer=zoneId==='first_campus_3f' && routeStep==='M1';
  const needsAnnie=annieZones.has(zoneId) && !deferredTrainer;
  for(let attempt=0;attempt<3;attempt++) {
    try {return await Promise.all([preloadEntries(manifest.essential),needsAnnie?preloadAnnieArt():null,leafyZones.has(zoneId)?preloadLeaves():null,prepareFloor(zoneId)]);}
    catch(error) {
      if(attempt===2)throw error;
      await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
    }
  }
}

export function preloadZoneOptional(zoneId) {
  const manifest = zoneAssetManifest[zoneId];
  if (!manifest) throw new Error(`Missing zone asset manifest: ${zoneId}`);
  // Retain the installed low-poly canopy on constrained GPUs and metered links.
  if (globalThis.navigator?.connection?.saveData || globalThis.document?.querySelector?.('#quality-settings select')?.value==='performance')
    return Promise.resolve();
  return preloadEntries(manifest.optional,true);
}
