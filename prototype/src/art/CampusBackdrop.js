import * as THREE from 'three';
import { getMaterials, materialForSurface, preloadOutdoorMaterials } from './MaterialRegistry.js';
import { instantiateAsset, preloadOutdoorAssets } from './AssetRegistry.js';
import { gameState } from '../core/GameState.js';
import { solid } from './ArtDetails.js';
import {windowDepth,tintVerge} from './WindowDepth.js';
import {buildSiteView,siteHour,skyShader} from './SiteView.js';

export function getExteriorTimePhase(time=gameState.gameTime) {
  const value=String(time||'17:00');
  if(value>='03:30'&&value<'17:00')return 'DAWN';
  if(value>='21:17'||value<'03:30')return 'DEEP_NIGHT';
  return 'DUSK';
}

const EXTERIOR_PALETTE={
  DUSK:{zenith:0x40566f,horizon:0xd09a72},
  DEEP_NIGHT:{zenith:0x0d1828,horizon:0x2c4856},
  DAWN:{zenith:0x718ca4,horizon:0xe1b18c}
};

export function applyExteriorTime(root,time=gameState.gameTime) {
  const phase=getExteriorTimePhase(time),palette=EXTERIOR_PALETTE[phase];
  root?.traverse?.(object=>{
    if(object.name==='ArtRoot_ExteriorCampus')tintVerge(object,phase);
    if(object.name==='Campus atmospheric sky'){
      object.material.uniforms.zenith.value.setHex(palette.zenith);
      object.material.uniforms.horizon.value.setHex(palette.horizon);
      object.material.uniforms.starOpacity.value=phase==='DEEP_NIGHT'?.78:phase==='DAWN'?.10:0;
    }
    siteHour(object,phase);
  });
  return phase;
}

/** The sky by itself. */
function skyMesh(){
  // Infinite-distance gradient: camera translation and the local ER height offset do not move the sky.
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1,24,12),new THREE.ShaderMaterial({
    uniforms:{zenith:{value:new THREE.Color(0x94adb7)},horizon:{value:new THREE.Color(0xd7dad1)},starOpacity:{value:0}},
    vertexShader:'varying vec3 direction; void main(){ direction=position; vec4 clip=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.0); gl_Position=clip.xyww; }',
    fragmentShader:`${skyShader}
      varying vec3 direction;
      void main(){gl_FragColor=vec4(skyAt(normalize(direction)),1.0);
      #include <colorspace_fragment>
      }`,
    side:THREE.BackSide,depthWrite:false,toneMapped:false,
  }));
  sky.name='Campus atmospheric sky';sky.frustumCulled=false;sky.renderOrder=-100;return sky;
}
/** What one sees from the second house, where no yard and no near trees belong to the view: by its floor (SiteView.js). */
export function buildFarShore(parent,zoneId,options={}){
  const root=new THREE.Group();root.name='ArtRoot_FarShore';const sky=skyMesh();root.add(sky);buildSiteView(root,sky,zoneId,{own:'second',...options});
  parent.add(root);applyExteriorTime(root);return root;
}

/** The bridge as one looks along it from the door at either end, and from beside it: floor, roof, walls, glass, lamps. */
export function bridgeSpan(root,m,from,to){
  const long=to-from,mid=(from+to)/2,part=(material,x,y,z,w,h,d,paper=false)=>{const b=solid(root,material,[x,y,z],[w,h,d]);if(paper)b.userData.wallpaper=true;return b;};
  part(m.floorTile,mid,-.08,0,long,.16,4);part(m.ceiling,mid,3.2,0,long,.16,4);
  for(const z of [-2,2]){part(m.wall,mid,.45,z,long,.9,.35,true);part(m.wall,mid,2.95,z,long,.5,.35,true);part(m.glass,mid,1.8,z,long,1.8,.025);}
  const place=new THREE.Matrix4(),posts=[],lamps=[];for(let x=5;x<60;x+=5)if(x>from&&x<to)for(const z of [-2,2])posts.push([x,1.8,z]);for(const x of [5,12,18,25,33,40,48,55])if(x>from&&x<to)lamps.push([x,3.10,0]);
  for(const [name,material,size,list] of [['BridgeSpan_Posts',m.metal,[.2,1.8,.35],posts],['BridgeSpan_Lamps',m.lightWarm,[1.2,.04,.35],lamps]]){const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(...size),material,list.length);list.forEach((p,i)=>mesh.setMatrixAt(i,place.makeTranslation(...p)));mesh.name=name;root.add(mesh);}
  // The door at the other end is shut.
  for(const [x,side] of [[from,1],[to,-1]])if(x<1&&to<60||x>59&&from<1&&to>=60){part(m.wall,x,1.6,0,.3,3.2,4,true);part(m.stainless,x+side*.17,1.25,0,.04,2.5,2);part(m.metal,x+side*.20,1.25,0,.04,2.5,.025);}
}

/** Decorative context is below/beyond each locked campus route, never a walkable surface. */
export function preloadCampusBackdropAssets() {
  return Promise.all([preloadOutdoorAssets(), preloadOutdoorMaterials()]);
}

/** The outside of the first house, and of the bridge. which: 'ground' for the two floors at the level of the yard, 'office'
    for the third, 'gallery' for the eighth, 'bridge'. The two houses, the lake and the shores are the same for all of
    them (SiteView.js); a yard, or trees near the glass, are added here. */
export function buildCampusBackdrop(parent,zoneId){
  const which={first_campus_1f:'ground',first_campus_2f:'ground',first_campus_3f:'office',skybridge:'bridge'}[zoneId]||'gallery',lift=which==='ground'?11.5:0;
  const root=new THREE.Group();root.name='ArtRoot_ExteriorCampus';root.position.y=lift;
  const sky=skyMesh();root.add(sky);
  buildSiteView(root,sky,zoneId,{own:which==='bridge'?null:'first',bridge:{bridge:'inside',gallery:'drawn'}[which]||null,from:which==='ground'?40:-1e3,lift});
  if(which==='ground')yard(root);
  windowDepth(root,which);
  parent.add(root);
  applyExteriorTime(root);
  return root;
}

/** A service lane, concrete walks, expansion joints and planted islands: what one sees of the yard at its own level. */
function yard(root){
  const m=getMaterials(),concrete=new THREE.MeshStandardMaterial({color:0xbab9aa,roughness:.93}),dark=new THREE.MeshStandardMaterial({color:0x484d47,roughness:.86});
  const parts=new Map(),transform=new THREE.Object3D();
  const box=(x,y,z,w,h,d,material=concrete,yaw=0)=>{
    transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.y=yaw;transform.updateMatrix();
    if(!parts.has(material))parts.set(material,[]);
    parts.get(material).push(transform.matrix.clone());
  };
  const floor=(x,z,w,d,material,y=-11.99)=>{const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);mesh.position.set(x,y,z);mesh.receiveShadow=true;mesh.rotation.x=-Math.PI/2;root.add(mesh);return mesh;};
  floor(30,0,240,180,materialForSurface('pathGravel',240,180),-12);
  for(const [x,z,w,d] of [[37,0,7,28],[47,20,25,4],[10,-21,44,4],[18,22,40,4]]) {
    box(x,-11.91,z,w,.18,d);
    for(let t=-d/2+1.5;t<d/2;t+=1.5)box(x,-11.814,z+t,w,.008,.016,dark);
    for(let t=-w/2+1.5;t<w/2;t+=1.5)box(x+t,-11.814,z,.016,.008,d,dark);
  }
  for(const [x,z,w,d] of [[43,-10,7,6],[45,10,8,7],[9,25,13,5],[-10,-23,9,4]]) {
    floor(x,z,w,d,materialForSurface('terrainGrass',w,d),-11.78);
    box(x,-11.79,z-d/2,w+.25,.30,.18);box(x,-11.79,z+d/2,w+.25,.30,.18);
    box(x-w/2,-11.79,z,.18,.30,d);box(x+w/2,-11.79,z,.18,.30,d);
    for(let i=0;i<3;i++) {
      const plant=instantiateAsset(i===1?'fern_b':'shrub_'+['a','b','c'][i]);
      if(plant){plant.position.set(x+(i-1)*w*.25,-11.77,z);plant.scale.setScalar(i===1?1.3:.38);root.add(plant);}
    }
  }
  for(const [x,z,scale] of [[43,-10,1.3],[45,10,1.4],[9,25,1.25]]) {
    const tree=instantiateAsset('campusTree');if(tree){tree.position.set(x,-11.76,z);tree.scale.setScalar(scale);tree.rotation.y=x*.13;root.add(tree);}
  }
  for(const [x,z] of [[34,-11],[34,11],[42,20]]) {
    box(x,-10.95,z,.12,2,.12,m.metal);box(x,-9.93,z,.36,.08,.23,m.metal);box(x,-9.98,z,.24,.025,.16,m.lightWarm);
  }

  // One cube for all of it: each instance keeps its own dimensions.
  const cube=new THREE.BoxGeometry();
  for(const [material,matrices] of parts){
    const batch=new THREE.InstancedMesh(cube,material,matrices.length);
    matrices.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));
    batch.name='Campus architectural detail';batch.receiveShadow=true;root.add(batch);
  }
}
