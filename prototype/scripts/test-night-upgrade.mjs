import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {nightPressure} from '../src/art/NightPressure.js';
import {nightEntries} from '../src/story/NightPromises.js';
import {CANDIDATES,WRONG_NAME_LINES,wrongNamePages} from '../src/story/CaseNotes.js';
import {movingCue} from '../src/audio/SpatialFoley.js';
import {aimLight} from '../src/player/AimLight.js';
import {groupContactShadows} from '../src/art/ShadowBudget.js';
import {torchAir} from '../src/art/TorchAir.js';
import {prepareFloor,zoneFactories} from '../src/world/ZoneModules.js';

test('the night has three phases through midnight and resets at a new shift',()=>{
  const first=nightPressure('17:00'),mid=nightPressure('22:00'),late=nightPressure('02:00');
  assert.equal(nightPressure('21:17'),first);
  assert.equal(nightPressure('00:00'),mid);
  assert.equal(nightPressure('01:59'),mid);
  assert.equal(nightPressure('04:09'),late);
  for(const k of ['pace','pulse'])assert(first[k]<mid[k]&&mid[k]<late[k]);
  assert(first.light>mid.light&&mid.light>late.light);
});

test('all twelve mistaken signatures answer with the chosen record and never with the right name',()=>{
  assert.equal(CANDIDATES.length,4);
  for(const person of CANDIDATES){
    const run={currentIdentity:person.identity,completedStoryModules:['M2'],evidence:{}};
    const answers=new Set();
    for(const other of CANDIDATES){
      if(other.identity===person.identity)continue;
      const pages=wrongNamePages(other.key),said=pages.map(page=>page.text).join('');
      // The roster reads back where that doctor was at 02:17, then why it was not him.
      const [record,conflict]=WRONG_NAME_LINES[other.key];
      assert(record.startsWith(other.name+'。02:17，'));
      const at=pages.findIndex(page=>page.text===record);
      assert(at>0&&pages[at].who==='終端');
      assert.equal(pages[at+1].text,conflict);
      assert(!said.includes(person.name)&&!said.includes(person.id),person.identity+' is told his own name');
      assert.equal(wrongNamePages(other.identity).map(page=>page.text).join(''),said);
      answers.add(said);
    }
    assert.equal(answers.size,3,'every wrong name is its own mistake');
    // What a witness said on the way is in the shift notes, whatever name is signed.
    assert.deepEqual(nightEntries(run.evidence),[]);
    run.evidence['asked:404']={id:'asked:404',summary:'杯把朝左'};
    assert(nightEntries(run.evidence).some(item=>item.summary==='杯把朝左'));
  }
});

test('threats move on both paths and stereo fallback follows a head turn',()=>{
  const camera=new THREE.PerspectiveCamera(),point=new THREE.Vector3(1,0,3);
  const node=()=>({connect(){},disconnect(){this.closed=true},gain:{},frequency:{},delayTime:{}});
  const pans=[],ctx={currentTime:0,listener:{setPosition(){},setOrientation(){}},
    createGain:node,createDelay:node,createBiquadFilter:node,
    createPanner(){const p={...node(),positionX:{},positionY:{},positionZ:{}};pans.push(p);return p}
  };
  const cue=movingCue(ctx,camera,point,{},1,1.2);
  assert.deepEqual(pans.map(p=>p.panningModel),['HRTF','equalpower']);
  point.x=2;cue.update();
  assert.equal(pans[0].positionX.value,2);
  assert.equal(pans[0].positionY.value,1.2);
  assert.notEqual(pans[1].positionX.value,2);
  cue.close();assert(pans.every(p=>p.closed));
  const stereo={...node(),pan:{}};
  const fallback=movingCue({currentTime:0,createGain:node,createStereoPanner:()=>stereo},camera,point,{},1);
  assert(stereo.pan.value>0);
  camera.rotation.y=Math.PI;fallback.update();
  assert(stereo.pan.value<0);
  fallback.close();
});

test('one isolated highlight, two torch draws, one small prop shadow batch',()=>{
  const camera=new THREE.PerspectiveCamera(),torch=new THREE.SpotLight(),update=torchAir(camera);
  update(torch,1,.1,false,true);
  const air=camera.getObjectByName('RoundsTorchAir');
  assert.equal(air.children.length,2);
  const dust=air.children[1];
  assert.equal(dust.geometry.drawRange.count,20);
  update(torch,.05,.1,true,false);
  assert.equal(dust.material.uniforms.elapsed.value,.1);
  assert.equal(dust.material.uniforms.strength.value,.05);
  update(torch,0,.1,false,true);assert.equal(air.visible,false);
  const zone=new THREE.Group(),mat=new THREE.MeshStandardMaterial();
  const small=new THREE.Mesh(new THREE.BoxGeometry(.4,.6,.4),mat),wall=new THREE.Mesh(new THREE.BoxGeometry(6,3,.2),mat);
  small.position.y=.3;wall.position.y=1.5;
  wall.castShadow=small.castShadow=true;zone.add(wall,small);
  groupContactShadows(zone);
  assert(!small.castShadow&&wall.castShadow);
  assert.equal(zone.getObjectByName('SmallPropContacts').geometry.attributes.position.count,6);
  const aim=aimLight();
  aim(small);assert.notEqual(small.material,wall.material);
  aim(null);assert.equal(small.material,mat);
});

test('only requested zones are registered and standard wards share an import',async()=>{
  assert.equal(Object.keys(zoneFactories).length,0);
  const a=prepareFloor('second_campus_4f_story');
  assert.equal(a,prepareFloor('second_campus_5f'));
  assert.equal(await a,zoneFactories.second_campus_std);
  assert(!zoneFactories.first_campus_1f);
  await assert.rejects(prepareFloor('missing_floor'),/Unknown floor/);
});

test('the distributed tree decodes with the same Three.js decoder and keeps every triangle',async()=>{
  const b=readFileSync(new URL('../public/assets/models/campusTree.glb',import.meta.url));
  assert(b.length<2500000);
  const end=20+b.readUInt32LE(12),gltf=JSON.parse(b.toString('utf8',20,end));
  assert(gltf.extensionsRequired.includes('EXT_meshopt_compression'));
  await MeshoptDecoder.ready;
  let views=0;
  for(const v of gltf.bufferViews){
    const ext=v.extensions?.EXT_meshopt_compression;
    if(!ext)continue;
    const offset=end+8+(ext.byteOffset||0);
    MeshoptDecoder.decodeGltfBuffer(new Uint8Array(v.byteLength),ext.count,ext.byteStride,b.subarray(offset,offset+ext.byteLength),ext.mode,ext.filter||'NONE');
    views++;
  }
  assert(views>0);
  assert.equal(gltf.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+gltf.accessors[p.indices].count/3,0),136564);
});

test('haptic feedback respects consent, background tabs and the strongest incident',async t=>{
  const {vibrateShift}=await import('../src/art/ShiftFeedback.js');
  const vibrated=[];
  const toggle={checked:false};
  for(const [key,value] of Object.entries({document:{hidden:false,querySelector:()=>toggle},navigator:{vibrate:p=>vibrated.push(p)}})){
    const original=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>{if(original)Object.defineProperty(globalThis,key,original);else delete globalThis[key]});
    Object.defineProperty(globalThis,key,{configurable:true,value});
  }
  vibrateShift('shock');
  toggle.checked=true;
  document.hidden=true;
  vibrateShift('overload');
  document.hidden=false;
  vibrateShift('warning');vibrateShift('shock');vibrateShift('overload');vibrateShift('warning');
  assert.deepEqual(vibrated,[18,[25,40,70],[50,35,100]]);
});
