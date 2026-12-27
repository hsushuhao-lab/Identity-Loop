// Plants, flowers and dispensers: rooted in their pots, leaves on this side of the wall,
// standing on the floor, cheap, and nothing downloaded for them. node scripts/test-greenery.mjs
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
const G=await import('../src/art/Greenery.js'),{addModel}=await import('../src/art/NightFurnishings.js'),{instantiateAsset,assetManifest,isAssetReady}=await import('../src/art/AssetRegistry.js');
const {RoomLife}=await import('../src/art/RoomLife.js'),{useFixture}=await import('../src/art/Fixtures.js');
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const box=m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox;};
// 1. Every species, free and squeezed into a corner.
const hues=new Set();
for(const kind of G.speciesNames){
  const root=new THREE.Group(),free=G.addPotted(root,kind,1),tight=G.addPotted(root,kind,1,{reach:[.2,.5,.3,.4]}),b=box(free),t=box(tight);
  assert(b.min.y>-.001&&b.min.y<.01,kind+' does not stand on its saucer');assert(b.max.y>.55&&b.max.y<2.2,kind);
  const pot=.27;assert(t.min.z>=-Math.max(.2,pot)-.002&&t.max.z<=.502&&t.min.x>=-.302&&t.max.x<=.402,`${kind} reaches ${t.min.toArray()} ${t.max.toArray()}`);
  const triangles=free.geometry.index.count/3;assert(triangles<8000,kind+' '+triangles);assert.equal(G.addPotted(root,kind,1).geometry,free.geometry,'drawn once');
  const c=free.geometry.attributes.color,p=free.geometry.attributes.position;for(let i=0;i<c.count;i+=97)if(p.getY(i)>.4)hues.add([c.getX(i),c.getY(i)].map(v=>v.toFixed(2)).join());
}
assert(hues.size>40,'leaves of one colour');
for(const [name,draw] of [['basket',s=>G.standingBasket(s,1)],['wreath',s=>G.wreath(s,1)]]){const m=addModel(new THREE.Group(),'test-'+name,draw),b=box(m);assert(b.min.y>-.01&&b.min.y<.02&&b.max.y>1.7&&b.max.y<2.4,name);assert(m.geometry.index.count/3<34000,name);}
// 2. Nothing to fetch.
for(const name of ['plant','fern_b','shrub_c']){assert(isAssetReady(name));const g=instantiateAsset(name,3);assert(g.children[0].geometry.index.count>300);assert(g.userData.dimensions.every(v=>v>.15));}
assert(!Object.keys(assetManifest).some(k=>/plant|fern|shrub/.test(k)));for(const f of ['plant.glb','fern_02','shrub_02'])assert(!existsSync(new URL('../public/assets/models/'+f,import.meta.url)),f);
assert.doesNotMatch(readFileSync(new URL('../vite.config.js',import.meta.url),'utf8'),/'plant'/);
// 3. In the building.
const scene=new THREE.Scene(),controller=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,controller.camera,controller),v=new THREE.Vector3();
let plants=0,dispensers=0;const flows=[];const without=[];
for(const zoneId of Object.keys(router.zones)){
  const zone=router.loadZone(zoneId);scene.updateMatrixWorld(true);const walls=zone.colliders.filter(b=>b?.isBox3&&b.max.y>2.1&&b.min.y<.2&&Math.min(b.max.x-b.min.x,b.max.z-b.min.z)>.09&&Math.max(b.max.x-b.min.x,b.max.z-b.min.z)>1.2);let here=0;
  zone.zoneGroup.traverse(o=>{
    if(o.name!=='Garden_Foliage'&&o.name!=='Greenery_plant')return;plants++;here++;
    const p=o.geometry.attributes.position,through=new Map();
    for(let i=0;i<p.count;i+=3){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);for(const w of walls)if(v.x>w.min.x+.03&&v.x<w.max.x-.03&&v.z>w.min.z+.03&&v.z<w.max.z-.03&&v.y<w.max.y)through.set(w,(through.get(w)||0)+1);}
    const worst=Math.max(0,...through.values());assert(worst<=p.count*.004,`${zoneId}: ${worst} leaves of ${o.parent.name} at ${o.getWorldPosition(v).toArray().map(n=>n.toFixed(2))} are inside a wall`);
  });
  for(const root of zone.zoneGroup.children.filter(o=>o.name.startsWith('Garden_')))assert.notEqual(controller.supportedHeight(root.position.x,root.position.z),null,zoneId+' '+root.name+' hangs over nothing');
  const water=zone.dispensers||[];dispensers+=water.length;if(!water.length)without.push(zoneId);
  assert.equal(new Set(water.map(d=>d.userData.id)).size,water.length);
  for(const d of water){
    const front=new THREE.Vector3(0,0,.95).applyQuaternion(d.getWorldQuaternion(new THREE.Quaternion())).add(d.getWorldPosition(new THREE.Vector3()));controller.position.y=1.7;
    assert(!controller.checkCollision(front.x,front.z)&&controller.supportedHeight(front.x,front.z)!==null,`${zoneId} ${d.userData.id}: no place to stand and drink`);
    // Trying it: one plain line, a paper cone under the thread of water, and it stops by itself.
    const said=[];assert(!d.userData.flow);zone.life=new RoomLife(zone,zoneId,{seed:2,stands:()=>true});useFixture(d.userData,zone,{ui:{showSubtitle:(w,t)=>said.push(t)}});assert(said.length===1&&said[0].length<=30&&d.userData.flow.visible);flows.push(d.userData.flow);
    const f=d.userData.footprint;for(const b of zone.colliders)if(b!==f&&b?.isBox3&&b.intersectsBox(f.clone().expandByScalar(-.03)))assert.fail(`${zoneId} ${d.userData.id} stands in ${b.min.toArray()} ${b.max.toArray()}`);
    // Nothing else hangs where it stands: its plate can be read.
    const place=new THREE.Box3(new THREE.Vector3(-.29,.5,.0),new THREE.Vector3(.29,1.8,.3)).applyMatrix4(d.matrixWorld);
    zone.zoneGroup.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.opacity===0)return;for(let p=o;p;p=p.parent)if(p===d)return;const b=new THREE.Box3().setFromObject(o);if(b.intersectsBox(place)&&b.getSize(v).length()<3)assert.fail(`${zoneId} ${d.userData.id}: ${o.name} of ${o.parent.name} is in the way`);});
    // Its back is at a wall: the pipe has to come from somewhere.
    const back=new THREE.Vector3(0,1,-.12).applyQuaternion(d.getWorldQuaternion(new THREE.Quaternion())).add(d.getWorldPosition(new THREE.Vector3()));assert(zone.colliders.some(b=>b?.isBox3&&b.max.y>2&&b.containsPoint(back)),`${zoneId} ${d.userData.id} stands free in the room`);
  }
}
assert(plants>70,plants+' plants');assert(dispensers>=14);assert(without.every(z=>['skybridge','phantom_6f','b2_archive','ward_service_annex'].includes(z)),without.join());
await new Promise(done=>setTimeout(done,1700));assert(flows.every(flow=>!flow.visible),'a tap was left running');
say(`PASS ${G.speciesNames.length} species, ${plants} plants clear of the walls, ${dispensers} dispensers with room in front; nothing downloaded`);process.exit(0);
