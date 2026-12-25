import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {guardPerformance} from '../src/art/GuardPerformance.js';
import {getIdentityRouteScene} from '../src/story/IdentityRouteScenes.js';
import {IDENTITY_ROUTES} from '../src/story/IdentityRoutes.js';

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
// The same arguments as NightGuard: his own words, and the page on screen.
function show(t,{speaker,text},ring=false,reduced=false){
  const spoken=speaker==='王世榮'?text:'';
  for(let i=0;i<Math.round(t*60);i++)perform(1/60,visitor,ring,spoken,reduced,speaker+'　'+text);
}
function advance(t,ring=false,reduced=false){
  for(let i=0;i<Math.round(t*60);i++)perform(1/60,visitor,ring,'',reduced,'');
}
const guardSource=readFileSync(new URL('../src/art/NightGuard.js',import.meta.url),'utf8');
assert.match(guardSource,/speaker\.textContent\+'　'\+subtitle\.textContent/,'the page he reacts to is the one on screen');
const lines=(role,step,round=1)=>getIdentityRouteScene(step,role,{round}).flatMap(beat=>beat.lines);
const everyLine=role=>[1,2,3,4].flatMap(round=>IDENTITY_ROUTES[role].flatMap(step=>lines(role,step,round)));
const photo=lines('ZHOU','ZHOU_1F_PHOTO').find(l=>l.text.includes('掛著一張舊照片'));
const ledger=lines('CHEN','M7').find(l=>l.speaker==='王世榮'&&l.text.includes('簿子在這'));
assert.equal(photo.speaker,'內心');
const fingertip=()=>bone('Digit0R').localToWorld(new Vector3(0,-.06,0));
advance(1);
const initial=fingertip();
show(.1,photo);
assert(bone('EyeR').rotation.y<-.18);
assert(fingertip().distanceTo(initial)<.025,'eyes must lead hand');
assert(Math.abs(bone('Jaw').rotation.x)<.001,'the page is not his line');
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
show(.1,ledger);
assert(bone('Jaw').rotation.x>.07,'first syllable');
show(.7,ledger);
const down=bone('Head').rotation.x;
show(7,ledger);
assert(down>bone('Head').rotation.x+.055,'looks up from paperwork');
assert(Math.abs(bone('Jaw').rotation.x)<.001,'no endless lip motion');
// Every route has pages about the duty book, spoken or read out. He looks down at each kind.
for(const role of Object.keys(IDENTITY_ROUTES)){
  const all=everyLine(role);
  const about=[all.find(l=>l.speaker==='王世榮'&&/簿上|簿子(?!是公物)/.test(l.text)),all.find(l=>l.speaker.startsWith('值勤簿'))].filter(Boolean);
  assert(about.length,role+' never opens the book');
  for(const line of about){
    advance(6);
    const up=bone('Head').rotation.x;
    show(.8,line);
    assert(bone('Head').rotation.x>up+.055,role+' 「'+line.text+'」');
    show(4,line);
    assert(bone('Head').rotation.x<up+.02,'and up again');
  }
  // Talking past the player is not reading.
  const scold=all.find(l=>l.text.includes('簿子是公物'));
  if(scold){advance(6);const up=bone('Head').rotation.x;show(.8,scold);assert(bone('Head').rotation.x<up+.02,'he looks at whoever touched it');}
}
advance(6);
show(1,photo);
advance(1.6,true);
const reach=bone('Digit1L').localToWorld(new Vector3(0,-.04,0));
assert(reach.distanceTo(new Vector3(.477,1.295,1.057))<.05,'phone takes precedence');
advance(.1,false,true);
const still=fingertip();
show(7,photo,true,true);
assert(fingertip().distanceTo(still)<1e-6);
console.log('PASS guard gaze, photo alignment',alignment,'ledger, speech, phone reach and reduced motion');
