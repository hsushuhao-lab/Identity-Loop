// The head of the shadow that runs at the player, modelled in Blender: the file is small and is only a head; from afar
// she is not to be seen; close by she is there, before the eyes, and both her eyes are on the player; she goes again and
// leaves nothing; without the file the painted face is there as before. node scripts/test-shadow-head.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))}),painted=[];
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>{const c={getContext:()=>context,style:{}};painted.push(c);return c;}};globalThis.ProgressEvent=class{};
const {stageScare,buildScareKit}=await import('../src/art/ScareStagings.js'),{HEAD,OUT,TALL,ShadowHead,outOf,prepareHead,takeHead}=await import('../src/art/ShadowHead.js'),{ScareCast}=await import('../src/art/ScareCast.js');
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),plain=(x,z)=>Math.hypot(x,z);

function hall({reduced=false,torchOn=true,fov=75,aspect=16/9}={}){
  const zoneGroup=new THREE.Group(),colliders=[],wall=new THREE.MeshLambertMaterial();
  for(const [a,b] of [[[2,0,-26],[2.3,3,4]],[[-2.3,0,-26],[-2,3,4]],[[-2.3,0,-26.3],[2.3,3,-26]],[[-2.3,0,4],[2.3,3,4.3]]]){const box=new THREE.Box3(V(...a),V(...b)),s=box.getSize(V()),m=new THREE.Mesh(new THREE.BoxGeometry(s.x,s.y,s.z),wall);box.getCenter(m.position);zoneGroup.add(m);colliders.push(box);}
  zoneGroup.updateMatrixWorld(true);
  const camera=new THREE.PerspectiveCamera(fov,aspect,.1,100),controller={position:V(0,1.7,0),eyeHeight:1.7,yaw:0,colliders,enabled:true,checkCollision:(x,z)=>colliders.some(b=>x>b.min.x-.28&&x<b.max.x+.28&&z>b.min.z-.28&&z<b.max.z+.28),supportedHeight:()=>0,triggerCameraJolt(){}};
  const lookAt=(x,y,z)=>{camera.position.copy(controller.position);camera.lookAt(x,y,z);camera.updateMatrixWorld(true);};lookAt(0,1.7,-10);
  const lamps=[],env={zone:{zoneGroup,colliders,interactables:[]},zoneId:'first_campus_4f',camera,controller,audio:new Proxy({},{get:()=>()=>true}),random:()=>.4,reduced,torchOn,evidence:9,lamp:l=>lamps.push(l),shock(){},subtitle(){}};
  return {env,camera,controller,lookAt,lamps,zoneGroup};
}
const play=(h,visit)=>{const s=stageScare('shadow_rush',h.env);assert(s);let t=0;while(s.update(1/60)&&t<20){t+=1/60;s.root.updateMatrixWorld(true);visit?.(s,t);}return s;};

// 1. As long as the file has not come: the painted face, at its place and for its time.
assert.equal(takeHead(),null);buildScareKit();
{let shown=0;const s=play(hall(),s=>{if(s.face.visible)shown++;});assert.equal(s.head,null);assert(s.struck&&shown>24&&shown<54,'the painted face is there for '+shown+' frames');assert.equal(s.face.geometry.parameters.width,1.95);s.dispose();}

// 2. The file. The pictures cannot be read here, so they are taken out; the shapes are what the game gets.
const file=readFileSync(new URL(`../public/assets/remaster/${HEAD}.glb`,import.meta.url)),end=20+file.readUInt32LE(12),gltf=JSON.parse(file.subarray(20,end));
assert(file.length<500000,HEAD+' is '+file.length+' bytes');assert.equal(gltf.images.length,2);assert(!gltf.skins&&!gltf.animations);
assert(gltf.materials.find(m=>m.name==='Child_Hair').alphaMode==='MASK');
gltf.materials=gltf.materials.map(({name})=>({name}));delete gltf.images;delete gltf.textures;gltf.buffers[0].uri='data:application/octet-stream;base64,'+file.subarray(end+8).toString('base64');gltf.extensionsRequired=gltf.extensionsRequired.filter(n=>!/webp/.test(n));
const net=globalThis.fetch,asked=[];let broken=true;
globalThis.fetch=(what,o)=>{const url=what.url??String(what);if(url.startsWith('data:'))return net(what,o);asked.push(url);return broken||!url.endsWith(HEAD+'.glb')?Promise.resolve(new Response('',{status:503})):Promise.resolve(new Response(JSON.stringify(gltf)));};
globalThis.requestAnimationFrame=f=>setTimeout(f,0);const warn=console.warn;console.warn=()=>{};
// A line that breaks: nothing is thrown, she does not come, and she is asked for again the next time.
await prepareHead();assert.equal(takeHead(),null);{const s=play(hall());assert.equal(s.head,null);assert(s.struck);s.dispose();}
broken=false;await prepareHead();console.warn=warn;const head=takeHead();assert(head,'she has come');assert(asked.length>=2&&asked.every(u=>u.includes(HEAD)));await prepareHead();const calls=asked.length;takeHead();assert.equal(asked.length,calls,'fetched once');

// 3. A head and no more: nothing under the neck, no larger than a head, in seven draws at most.
{
  const names=[];let corners=0,draws=0;head.root.traverse(o=>{if(o.isMesh){names.push(o.name);draws++;corners+=o.geometry.index.count/3;assert(o.geometry.attributes.position.array instanceof Float32Array);}});
  assert.deepEqual(names.sort(),['Child_EyeL','Child_EyeR','Child_Hair','Child_Skin','Child_Teeth']);assert(corners<24000,corners+' triangles');
  head.show(1);head.root.updateMatrixWorld(true);const skin=new THREE.Box3().setFromObject(head.root.getObjectByName('Child_Skin'),true),all=new THREE.Box3().setFromObject(head.root,true);
  assert(skin.min.y>-.16&&skin.max.y<.14,'only a head: '+skin.min.y.toFixed(3)+' … '+skin.max.y.toFixed(3));assert(all.getSize(V()).x<.26&&all.min.y>-.30);
  const [l,r]=['L','R'].map(s=>head.root.getObjectByName('Child_Eye'+s).position);assert(Math.abs(l.x+r.x)<1e-4&&Math.abs(l.y)<.004&&l.x>.02&&l.x<.034,'the eyes are level, the middle between them is hers');
  for(const m of head.materials.values())assert(m.transparent&&m.lights!==true&&m.fog!==true,'no light and no fog of the floor is compiled into her');
}

// 4. Wherever she stands, however large and however flat she is held: both eyes are on the player.
{
  const at=V(),axis=V(),want=V();let worst=0;
  for(const [x,y,z,yaw,roll,size,flat] of [[0,0,-.72,0,0,4,.5],[0,.1,-.72,.05,-.17,4.4,.5],[.2,-.15,-1.4,-.14,.1,1.08,1],[-.3,-.2,-2.5,.12,-.12,1,1],[.1,.12,-.9,0,-.3,3.2,.5]]){
    head.root.position.set(x,y,z);head.root.rotation.set(0,yaw,roll);head.root.scale.set(size,size,size*flat);head.watch(at.set(0,0,0));head.root.updateMatrixWorld(true);
    for(const eye of head.eyes){axis.set(0,0,1).applyQuaternion(eye.quaternion);want.set(0,0,0);eye.parent.worldToLocal(want).sub(eye.position).multiply(head.root.scale).normalize();worst=Math.max(worst,axis.angleTo(want)*180/Math.PI);}
  }
  assert.equal(head.eyes.length,2);assert(worst<1.5,'an eye looks '+worst.toFixed(1)+' degrees past the player');
}

// 5. The run. Far off there is only black; then her face; then it is there; then it is gone, and nothing of it is left.
assert.equal(outOf(OUT.from),0);assert.equal(outOf(6),0);assert(outOf(2)>.2&&outOf(2)<.8&&outOf(1)===1);
for(const [fov,aspect] of [[75,16/9],[100,2.1],[60,9/16]]){
  const h=hall({fov,aspect});let near=0,shown=0,gone=0,largest=0,start=0,running=0;const ahead=V(),gaze=V();let turned=0;
  const s=play(h,s=>{
    const r=s.head.root,d=plain(s.at.x-h.controller.position.x,s.at.z-h.controller.position.z);assert.equal(s.face.material.map,s.face.material.map);
    if(s.phase==='precursor'){start=d;assert(!r.visible&&s.head.out===0,'to be seen at '+d.toFixed(1)+' m');return;}
    if(!s.struck){if(d>OUT.from+.01)assert(!r.visible,'to be seen at '+d.toFixed(1)+' m');else if(r.visible){running++;assert(Math.abs(r.position.y-1.6)<.16,'her head is on the shadow\'s shoulders: '+r.position.y.toFixed(2));assert(plain(r.position.x-s.body.position.x,r.position.z-s.body.position.z)<.22);assert(!s.head.close);}return;}
    if(s.phase==='payoff'&&s.face.visible){
      shown++;assert(s.head.close&&r.visible);near=r.position.distanceTo(h.camera.position);ahead.copy(r.position).project(h.camera);assert(near<1.05&&ahead.z<1&&Math.abs(ahead.x)<.12&&ahead.y>0&&ahead.y<.45,'her eyes are a little over the middle of the picture: '+ahead.toArray().map(n=>n.toFixed(2)));
      largest=Math.max(largest,TALL*r.scale.y/(2*near*Math.tan(fov*Math.PI/360)*Math.min(1,aspect*1.12)));
      // No blink, no word: nothing of the face moves but the eyes.
      for(const o of r.children[0].children[0].children)if(!/Eye/.test(o.name))assert(o.quaternion.angleTo(new THREE.Quaternion())<1e-6&&o.position.length()<1e-6);
      for(const eye of s.head.eyes)turned=Math.max(turned,gaze.set(0,0,1).applyQuaternion(eye.quaternion).angleTo(V(0,0,1))*180/Math.PI);
    }
    if(s.phase==='aftermath'&&s.pt>.3){gone++;assert(!r.visible&&!s.face.visible,'she is gone');}
  });
  assert(turned>2&&turned<30,'her eyes turn '+turned.toFixed(0)+' degrees, more than lids allow');assert(start>4.7&&running>=2&&gone>20);assert(shown>28&&shown<48,'she is there for '+shown+' frames');assert(largest>(fov>82?.68:.92)&&largest<1.15,'she fills '+largest.toFixed(2)+' of the picture');
  const geometry=s.head.root.getObjectByName('Child_Skin').geometry,own=[...s.head.materials.values()];let kept=true,freed=0;geometry.addEventListener('dispose',()=>{kept=false;});for(const m of own)m.addEventListener('dispose',()=>freed++);
  s.dispose();assert(kept,'the shapes stay for the next time');assert.equal(freed,own.length,'her own materials do not');let left=0;h.zoneGroup.traverse(o=>{if(o.name==='ShadowHead'||o.userData.scare)left++;});assert.equal(left,0);
}

// 6. For whoever asked for calm: no run, no shaking; she comes up slowly, not quite as bright, and the light never fails.
{
  const h=hall({reduced:true});let last=0,rise=0,still=null;
  const s=play(h,s=>{
    if(!s.struck)assert(!s.head.root.visible,'nobody runs');
    else if(s.phase==='payoff'&&s.face.visible){rise=Math.max(rise,s.head.out-last);last=s.head.out;assert(s.head.out<=.8+1e-9);still??=s.head.root.position.clone();assert(still.distanceTo(s.head.root.position)<1e-6);}
  });
  assert(last>.75&&rise<.12,'she comes up by '+rise.toFixed(2)+' in a frame');assert(Math.min(...h.lamps)>=.5);s.dispose();
}
// 7. Without a lamp in the hand she is paler and darker, but she is there.
{const a=takeHead(),b=takeHead();a.show(1);b.show(1,{torch:false});const u=x=>[...x.materials.values()][0].uniforms;assert(u(b).uOut.value<u(a).uOut.value&&u(b).uOut.value>.5&&u(b).uLamp.value.b>=u(b).uLamp.value.r-1e-6);a.show(0);assert(!a.root.visible);a.show(1,{gone:1});assert(!a.root.visible);}

// 8. She is made ready with the other scares, and not at all when they are switched off.
for(const on of [true,false]){
  const cast=new ScareCast({renderer:{},enabled:()=>on,opening:{prepareBadge:()=>null},audio:{}}),done=[],queue=[];let called=0;
  Object.assign(cast,{prepare(o){done.push(o);},prepareActor(o){done.push(o);},prepareBehind(){},idle:f=>queue.push(f)});cast.audio=new Proxy({},{get:()=>()=>{}});
  for(const n of ['guard','porter','hand','kit'])Object.defineProperty(cast,n,{value:{root:new THREE.Group(),pose:{root:new THREE.Group()}}});
  const real=cast.fetchHead.bind(cast);cast.fetchHead=()=>{called++;return real();};console.warn=()=>{};cast.zone={zoneGroup:new THREE.Group(),colliders:[]};cast.id='first_campus_4f';cast.warm();
  for(let i=0;i<60;i++){queue.shift()?.();await new Promise(r=>setTimeout(r,0));}console.warn=warn;
  assert.equal(called,on?1:0);assert.equal(!!cast.shadowHead,on);if(on)assert(done.includes(cast.shadowHead.root),'her programs and pictures are sent before she is wanted');
}
console.log(`PASS the head: ${(file.length/1000).toFixed(0)} kB, black beyond ${OUT.from} m, eyes on the player, gone without a trace, painted face without the file`);process.exit(0);
