// Factories remain synchronous once their module and essential art are ready.
// Import paths must be explicit so the bundler can isolate each floor.
const loaders={
  first_campus_1f:()=>import('./zones/FirstCampus1F.js').then(m=>m.FirstCampus1F),
  first_campus_2f:()=>import('./zones/FirstCampus2FER.js').then(m=>m.FirstCampus2FER),
  first_campus_3f:()=>import('./zones/FirstCampus3F.js').then(m=>m.FirstCampus3F),
  first_campus_4f:()=>import('./zones/FirstCampus4F.js').then(m=>m.FirstCampus4F),
  first_campus_5f:()=>import('./zones/FirstCampusUpper.js').then(m=>m.FirstCampusUpper),
  first_campus_7f:()=>import('./zones/FirstCampusUpper.js').then(m=>m.FirstCampusUpper),
  first_campus_8f:()=>import('./zones/FirstCampus8FBridgeEntry.js').then(m=>m.FirstCampus8FBridgeEntry),
  skybridge:()=>import('./zones/Skybridge.js').then(m=>m.Skybridge),
  second_campus_1f:()=>import('./zones/SecondCampus1F.js').then(m=>m.SecondCampus1F),
  second_campus_2f:()=>import('./zones/SecondCampus2F.js').then(m=>m.SecondCampus2F),
  second_campus_std:()=>import('./zones/SecondCampusStandardFloor.js').then(m=>m.SecondCampusStandardFloor),
  phantom_6f:()=>import('./zones/Phantom6F.js').then(m=>m.Phantom6F),
  b2_archive:()=>import('./zones/B2Archive.js').then(m=>m.B2Archive),
  b1_dispatch_hub:()=>import('./zones/B1DispatchHub.js').then(m=>m.B1DispatchHub),
  ward_service_annex:()=>import('./zones/WardServiceAnnex.js').then(m=>m.WardServiceAnnex)
};
// The added rooms of every floor share one furniture chunk, fetched with the first floor.
let buildWings=null,tend=null;
const loadWings=()=>import('../art/WingRooms.js').then(m=>{buildWings=m.installFloorWings;tend=m.tendRooms;});
export const installFloorWings=(zone,id)=>buildWings?.(zone,id);
/** Insects, moths and a tap that runs by itself (art/RoomLife.js), once a frame. */
export const tendRooms=(...given)=>tend?.(...given);
const aliases=['second_campus_4f_story','second_campus_5f'];
const pending=new Map();
export const zoneFactories=Object.create(null);

export function prepareFloor(zone){
  const id=aliases.includes(zone)?'second_campus_std':zone;
  if(zoneFactories[id])return Promise.resolve(zoneFactories[id]);
  if(!Object.hasOwn(loaders,id))return Promise.reject(new Error('Unknown floor '+id));
  if(!pending.has(id)){
    const task=Promise.all([loaders[id](),buildWings?null:loadWings()]).then(([factory])=>{
      if(typeof factory!=='function')throw Error('Missing floor '+id);
      zoneFactories[id]=factory;
      if(id==='second_campus_std')for(const alias of aliases)zoneFactories[alias]=factory;
      return factory;
    }).finally(()=>pending.delete(id));
    pending.set(id,task);
  }
  return pending.get(id);
}

// Developer teleports and Node geometry tests can visit any floor synchronously.
export const prepareAllFloors=()=>Promise.all(Object.keys(loaders).map(prepareFloor));

let queued;
export function anticipateFloor(id){
  if(typeof window==='undefined'||typeof document==='undefined')return;
  if(!id||zoneFactories[id]||pending.has(id)||queued===id)return;
  const connection=globalThis.navigator?.connection;
  if(connection?.saveData||/2g/.test(connection?.effectiveType))return;
  queued=id;
  const warm=()=>{
    if(queued!==id)return;
    queued=null;
    if(!document.hidden)void prepareFloor(id).catch(()=>{}); // foreground travel has its own retry UI
  };
  if(window.requestIdleCallback)window.requestIdleCallback(warm,{timeout:3000});
  else setTimeout(warm,1400);
}
