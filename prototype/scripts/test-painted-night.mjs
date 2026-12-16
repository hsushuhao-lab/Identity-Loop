import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Mesh,PlaneGeometry,MeshBasicMaterial,PerspectiveCamera,Vector3,Raycaster,Group} from 'three';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {paintNight} from '../src/art/PaintedNight.js';
import {brokenWindow} from '../src/art/WindowLight.js';
import {glassInSight} from '../src/art/RuleSightings.js';
import {disposeZoneArt} from '../src/art/ArtResources.js';
import {CORE_ORIGINS} from '../src/world/shared/VerticalCore.js';
import {addStaff} from '../src/art/NightWitnesses.js';
import {portraitFor} from '../src/ui/DialoguePortrait.js';

const output=new OutputPass();
const strength=paintNight(output);
assert.equal(strength.value,1);
assert.equal(output.material.uniforms.paintStrength,strength);
assert.match(output.material.fragmentShader,/vec4 wash/);
assert.match(output.material.fragmentShader,/mix\(base,paint,paintStrength\)/);
output.setSize(1400,900);
assert.deepEqual(output.uniforms.pixel.value.toArray(),[1/1400,1/900]);
output.uniforms.pigment.value.dispose();output.dispose();

for(const id of Object.keys(CORE_ORIGINS))assert(existsSync('public/assets/gallery/'+id+'.webp'),id);
for(const [width,height,x,y,seed] of [[2.5,1.36,.33,.07,316],[60,1.8,-13.82,.18,817]]){
 const root=new Group();
 const pane=new Mesh(new PlaneGeometry(width,height),new MeshBasicMaterial());
 pane.position.y=1.8;root.add(pane);
 brokenWindow(pane,x,y,seed);
 root.updateMatrixWorld(true);
 const beam=root.getObjectByName('PastelWindowLight');
 let released=false;beam.material.map.addEventListener('dispose',()=>{released=true});
 const camera=new PerspectiveCamera();
 const aim=offset=>{
   camera.position.set(x+offset,1.8+y,1.6);
   camera.updateMatrixWorld(true);
   return glassInSight({colliders:[]},camera,[pane]);
 };
 assert(!aim(0));
 assert.equal(new Raycaster(camera.position,new Vector3(0,0,-1)).intersectObject(root,true).length,0,'aperture should be open');
 assert(!aim(-.38),'handprint would overlap fractured glass');
 assert.equal(aim(-.9)?.object,pane,'intact pane must still accept the handprint');
 disposeZoneArt(root);assert(released);
}
for(const [id,name] of [['volunteer','楊阿姨'],['pharmacist','何素芬'],['outpatient','羅明遠'],['rounds','推床員']]){
 assert.equal(portraitFor(name),'witnesses/'+id);
 const zone={zoneGroup:new Group(),interactables:[],colliders:[]};
 const tick=addStaff(zone,[id,name,'夜班',0,0,0,0x678579]);
 tick(.1,null,true,false);
 const find=s=>zone.zoneGroup.getObjectByName(s);
 assert(find('WitnessFace_'+id).geometry.attributes.uv.array.every(x=>x>=0&&x<=1));
 assert(find('Witness_Coat_'+id));
 const shin=find('Attendant_TrouserLeg_1'),thigh=find('Attendant_Thigh_1');
 assert(shin.visible&&shin.parent.parent===thigh.parent);
 assert.equal(find('Attendant_WorkShoe_1').parent.parent,shin.parent);
 disposeZoneArt(zone.zoneGroup);
}
console.log('PASS paint, ten paintings, window light cleanup, glass clues, portraits and walking uniforms');
