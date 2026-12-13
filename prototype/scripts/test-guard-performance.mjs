import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {guardPerformance} from '../src/art/GuardPerformance.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';

// Keep bone hierarchy and production clips, skip decoding images in Node.
const b=readFileSync(new URL('../public/assets/remaster/guard.glb',import.meta.url));
const end=20+b.readUInt32LE(12);
const gltf=JSON.parse(b.subarray(20,end));
gltf.materials=gltf.materials.map(()=>({}));
delete gltf.images;delete gltf.textures;
gltf.buffers[0].uri='data:application/octet-stream;base64,'+b.subarray(end+8).toString('base64');
globalThis.ProgressEvent=class{};
const {scene,animations}=await new GLTFLoader().parseAsync(JSON.stringify(gltf),'');
const perform=guardPerformance(scene,animations);
const bone=name=>scene.getObjectByName(name);
const visitor=new Vector3(0,1.65,2.9);
function advance(t,line='',ring=false,reduced=false){
  for(let i=0;i<Math.round(t*60);i++)perform(1/60,visitor,ring,line,reduced);
}
const photo=getIdentityRouteScene('ZHOU_1F_PHOTO','ZHOU')[0].lines[3].text;
const ledger=getIdentityRouteScene('CHEN_1F_TRANSIT_LOG','CHEN')[0].lines[1].text;
const fingertip=()=>bone('Digit0R').localToWorld(new Vector3(0,-.06,0));
advance(1);
const initial=fingertip();
advance(.1,photo);
assert(bone('EyeR').rotation.y<-.18);
assert(fingertip().distanceTo(initial)<.025,'eyes must lead hand');
assert(bone('Jaw').rotation.x>.07,'first syllable');
advance(1.3);
const tip=fingertip(),wrist=bone('WristR').getWorldPosition(new Vector3());
// Print centre in Wang's local frame, derived from the lobby transforms.
const toPrint=new Vector3(-3.40,1.915,-2.46).sub(tip).normalize();
const alignment=tip.clone().sub(wrist).normalize().dot(toPrint);
assert(alignment>.97,'finger should indicate the photograph: '+alignment);
assert(tip.y>1.43&&tip.x<-.62,JSON.stringify(tip));
assert(bone('Neck').rotation.y<-.4);
advance(4);
assert(fingertip().distanceTo(initial)<.04,'returns to rest');
advance(.8,ledger);
const down=bone('Head').rotation.x;
advance(7,ledger);
assert(down>bone('Head').rotation.x+.055,'looks up from paperwork');
assert(Math.abs(bone('Jaw').rotation.x)<.001,'no endless lip motion');
advance(1,photo);
advance(1.6,'',true);
const reach=bone('Digit1L').localToWorld(new Vector3(0,-.04,0));
assert(reach.distanceTo(new Vector3(.477,1.295,1.057))<.05,'phone takes precedence');
advance(.1,'',false,true);
const still=fingertip();
advance(7,photo,true,true);
assert(fingertip().distanceTo(still)<1e-6);
console.log('PASS guard gaze, photo alignment',alignment,'ledger, speech, phone reach and reduced motion');
