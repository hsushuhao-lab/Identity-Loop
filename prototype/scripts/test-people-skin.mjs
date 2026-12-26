// The people made in Blender move as the figure moves them: soles on the floor, the knife in the hand, the mask in
// its place, the coat in front of the knees, everybody the height he is meant to be. node scripts/test-people-skin.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {inMetres} from '../src/art/ModelUnits.js';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};globalThis.ProgressEvent=class{};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {buildKnifeStalker}=await import('../src/art/KnifeStalker.js'),{addStaff,HOLDS,layInHand}=await import('../src/art/NightWitnesses.js'),{wearer,bonesOf}=await import('../src/art/PeopleSkin.js'),{buildEquipmentAttendant}=await import('../src/art/EquipmentAttendant.js');
async function model(key){
  const b=readFileSync(new URL(`../public/assets/remaster/${key}.glb`,import.meta.url)),end=20+b.readUInt32LE(12),g=JSON.parse(b.subarray(20,end));
  assert(b.length<650000,key+' is '+b.length+' bytes');g.materials=g.materials.map(({name})=>({name}));delete g.images;delete g.textures;g.buffers[0].uri='data:application/octet-stream;base64,'+b.subarray(end+8).toString('base64');
  g.extensionsRequired=g.extensionsRequired.filter(name=>!/webp/.test(name));const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
  const {scene}=await loader.parseAsync(JSON.stringify(g),'');return inMetres(scene);
}
const v=new THREE.Vector3(),w=new THREE.Vector3(),DT=1/40;
const wearOn=(root,rig,scene,options)=>{const {rest}=bonesOf(scene);scene.rotation.y=Math.PI;scene.scale.set(1/root.scale.x,1/root.scale.y,1/root.scale.z);scene.position.z=(rest.Hips.p.z+rest.LegL.p.z)/root.scale.z;root.add(scene);return wearer(scene,rig,root,options);};
const meshes=scene=>{const m=[];scene.traverse(o=>{if(o.isSkinnedMesh)m.push(o);});return m;};
/** Every n-th point of a mesh, where it is in the world. */
function points(mesh,each,visit){for(let i=0;i<mesh.geometry.attributes.position.count;i+=each)visit(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld),i);}
const settle=(root,scene)=>{root.updateMatrixWorld(true);for(const m of meshes(scene))m.skeleton.update();};
const lowest=scene=>{let y=9;const cloth=meshes(scene).find(m=>/Cloth|OnDuty/.test(m.name));points(cloth,3,p=>{y=Math.min(y,p.y);});return y;};

// 1. Standing and walking about, each as tall as he is, none in the floor and none above it.
const tall={lin:[1.60,1.72],watch:[1.70,1.80],resident:[1.72,1.82],office:[1.72,1.84],bridge:[1.74,1.84],triage:[1.60,1.72],ward5:[1.60,1.74],mother:[1.52,1.66],outpatient:[1.64,1.78],pharmacist:[1.56,1.70],salon:[1.52,1.68],
  volunteer:[1.50,1.66],admin:[1.54,1.70],log:[1.64,1.80],rounds:[1.62,1.78],technician:[1.64,1.80],clerk:[1.52,1.68],cleaner:[1.50,1.68],history:[1.56,1.72],monitor:[1.64,1.80],second:[1.68,1.84],er:[1.68,1.84],patient:[1.58,1.74]};let worst=0;
for(const [who,[low,high]] of Object.entries(tall)){
  const pose={apparition:true,distance:0,heading:0};addStaff(null,[who==='resident'?'er':who,'','',0,0,0,0x888888],false,0,pose);
  const root=pose.root,rig=buildEquipmentAttendant(new THREE.Group());rig.hips.removeFromParent();root.add(rig.hips);const scene=await model('person-'+who),wear=wearOn(root,rig,scene);
  for(const n of ['Neck','Head','Jaw','EyeL','EyeR','LidL','LidR','ArmL','ArmR','WristL','WristR','Digit3Rc','ThumbL','FootL','FootR'])assert(scene.getObjectByName(n)?.isBone,who+' '+n);
  if(['resident','office','outpatient','pharmacist','second','er'].includes(who))assert(scene.getObjectByName('CoatFL')&&meshes(scene).some(m=>m.name==='Person_Coat'),who+' has his coat');
  let z=0;for(let t=0;t<4;t+=DT){
    if(t>1.5)z-=.64*DT;rig.update(DT,{z,mode:'patrol'},null,{heading:0});wear(DT,{lids:t%1,jaw:.5});if(Math.round(t/DT)%9)continue;settle(root,scene);
    const y=lowest(scene);worst=Math.max(worst,Math.abs(y));assert(Math.abs(y)<.030,`${who} at ${t.toFixed(1)} s: soles at ${y.toFixed(3)}`);
    if(t===0){let top=0;for(const m of meshes(scene))points(m,2,p=>{top=Math.max(top,p.y);assert(Number.isFinite(p.x+p.y+p.z),who+' came apart');});assert(top>low&&top<high+.09,`${who} is ${top.toFixed(2)} m`);}
  }
}
// 1b. The two nurses and the mother hold their sheet: palm up under it, no finger through it, the writing to the player.
for(const who of ['triage','ward5','mother']){
  const root=new THREE.Group(),rig=buildEquipmentAttendant(root),scene=await model('person-'+who),wear=wearOn(root,rig,scene,{reach:true}),sheet=new THREE.Mesh(new THREE.BoxGeometry(.18,.005,.226)),wrist=scene.getObjectByName('WristL');layInHand(sheet,wrist);
  for(let k=0;k<5;k++){
    rig.update(DT,{z:0},null,{heading:0});rig.arms[0].rotation.set(.17+.02*k,0,-.075);rig.elbows[0].rotation.set(1.08+.03*k,-.28,.19);wear(DT,{hands:HOLDS});settle(root,scene);
    const up=new THREE.Vector3(0,1,0).transformDirection(sheet.matrixWorld);assert(up.y>.5&&up.z<.15,`${who}: the writing looks ${up.toArray().map(n=>n.toFixed(2))}`);
    // In the sheet's own measure: the skin of the hand is under it, but for the thumb.
    let through=0,near=9;for(const n of [0,1,2,3])for(const j of ['','b','c']){const at=sheet.worldToLocal(scene.getObjectByName(`Digit${n}L${j}`).getWorldPosition(new THREE.Vector3()));if(at.y>-.002)through++;near=Math.min(near,Math.abs(at.y));}
    assert.equal(through,0,who+': fingers through the sheet');assert(near<.03,`${who}: the sheet floats ${near.toFixed(3)} m over the hand`);
  }
}
// 2. The man with the knife, in everything he does.
const f=buildKnifeStalker(),him=await model('person-stalker'),wear=wearOn(f.root,f.rig,him,{reach:true}),state={hands:f.body.hands,cover:f.body.cover,lids:.1};let hand=0,sole=0;
const middle=side=>{const a=him.getObjectByName('Digit1'+side).getWorldPosition(new THREE.Vector3()),b=him.getObjectByName('Digit1'+side+'b').getWorldPosition(new THREE.Vector3());return a.lerp(b,.5);};
for(const [mode,speed,secs,extra] of [['stand',0,2],['stand',1.1,2.5],['chase',3.2,2.5,{near:6}],['chase',4.6,2,{near:1.5}],['notice',0,1],['hold',0,1.5,{near:.8}],['strike',0,.55,{near:.8,cut:true}],['reel',0,2.2],['present',0,1.5],['pound',0,1.5],['lurk',0,1.5],['seated',0,3]]){
  for(let t=0;t<secs;t+=DT){
    f.pose(DT,{mode,speed,...extra,strike:extra?.cut?t/secs:0});wear(DT,state);if(Math.round(t/DT)%8)continue;settle(f.root,him);
    for(const [i,side] of [[0,'L'],[1,'R']]){const off=f.body.hands[i].wrist.getWorldPosition(v).distanceTo(him.getObjectByName('Wrist'+side).getWorldPosition(w));hand=Math.max(hand,off);assert(off<.03,`${mode}: his ${side} hand is ${off.toFixed(3)} m from where it should be`);}
    // The handle runs through the closed hand.
    const grip=f.knife.localToWorld(new THREE.Vector3(0,-.05,0)),far=grip.distanceTo(middle('R'));assert(far<.085,`${mode}: the knife is ${far.toFixed(3)} m from his fingers`);
    if(mode!=='seated'){const y=lowest(him);sole=Math.max(sole,-y);const own=Math.min(...f.soles.map(s=>s.y))-.1;assert(y>-.045&&y<Math.max(.05,own+.03),`${mode} ${t.toFixed(1)}: soles at ${y.toFixed(3)}, the figure's at ${own.toFixed(3)}`);}
    // The thighs do not come through the coat.
    const coat=meshes(him).find(m=>m.name==='Person_Coat');let front=9;points(coat,5,p=>{assert(Number.isFinite(p.x),mode);front=Math.min(front,p.z);});
    for(const side of ['L','R']){const knee=him.getObjectByName('Knee'+side).getWorldPosition(w);if(knee.y>.52)assert(front<knee.z+.02,`${mode}: his knee is ${(front-knee.z).toFixed(2)} m in front of the coat`);}
  }
}
// 3. The mask covers nose and mouth until it is taken off, and then it does not.
const masked=()=>{settle(f.root,him);const m=him.getObjectByName('Mask').getWorldPosition(new THREE.Vector3()),j=him.getObjectByName('Head').getWorldPosition(new THREE.Vector3());return m.y-j.y;};
for(let t=0;t<2;t+=DT)f.pose(DT,{mode:'stand'});wear(DT,state);const on=masked();f.unmask(1);wear(DT,state);const off=masked();assert(on-off>.10,'the mask comes down '+(on-off).toFixed(3));
// 4. The guard at the desk downstairs wears it too, in the films.
const g={apparition:true,film:true,distance:0,heading:0};addStaff(null,['log','王世榮','',0,0,0,0x444444],false,0,g);assert(g.root&&g.head);
console.log=say;console.log(`PASS ${Object.keys(tall).length} people within ${(worst*1000).toFixed(0)} mm of the floor, his hands within ${(hand*1000).toFixed(0)} mm, his soles never more than ${(sole*1000).toFixed(0)} mm into the floor, the mask down ${((on-off)*100).toFixed(0)} cm`);process.exit(0);
