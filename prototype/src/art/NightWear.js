import * as THREE from 'three';
import {loadNightArt} from './ArtPass2Assets.js';
import {wearFurniture} from './FurniturePatina.js';
export {wearDoor316} from './FurniturePatina.js';

// The first three numbers place the mark, followed by the wall direction, the
// real-world dimensions, and one of four distinct wear patterns.
const patches={
  first_campus_3f:[
    [9.65,1.07,8.30,2,1.64,1.82,0],
    [8.15,.35,2.70,0,1.66,.55,3],
    [1.20,.64,6.12,1,.90,1.13,1],
    [-6.45,.01,.85,'floor',2.48,2.28,2],
    [6.94,.01,7.50,'floor',1.72,1.31,2]
  ],
  first_campus_4f:[
    [4.39,.55,2.11,0,1.55,.91,3],
    [8.55,.72,-.11,2,1.45,1.11,0],
    [-10.89,.60,-8.89,0,1.42,.92,1],
    [-.23,.01,-3.54,'floor',2.28,3.20,2],
    [5.21,.01,-1.52,'floor',1.44,2.30,2]
  ],
  first_campus_5f:[[-7.89,.62,-7.85,1,1.20,1.05,0],[6.89,.55,-14.6,-1,1.50,.92,3],[.4,.01,-12.3,'floor',2.6,2.4,2],[-6.2,.01,-4.6,'floor',1.4,2.4,2]],
  first_campus_7f:[[-7.89,.60,-7.70,1,1.30,1.05,1],[6.89,.55,-14.6,-1,1.50,.92,0],[.4,.01,-12.3,'floor',2.6,2.4,2],[5.8,.01,-5.2,'floor',1.4,2.4,2]],
  first_campus_8f:[
    [-17.10,.71,-12.38,0,2.20,1.25,0],
    [-6.90,.48,-12.38,0,1.75,.74,3],
    [-3.07,1.13,1.80,2,1.02,1.88,1],
    [-9.62,.01,-8.95,'floor',2.23,1.92,2],
    [1.91,.01,-.73,'floor',2.32,1.38,2]
  ],
  skybridge:[
    [5.43,.42,1.82,2,2.10,.70,0],
    [18.69,.41,-1.82,0,1.70,.72,3],
    [27.30,.42,1.82,2,2.36,.70,0],
    [43.50,.43,-1.82,0,1.62,.70,3],
    [53.42,.40,-1.82,0,2.02,.69,0],
    [10.08,.01,.70,'floor',3.81,1.63,2],
    [28.76,.01,-.57,'floor',3.16,1.53,2],
    [49.68,.01,.30,'floor',3.06,2.10,2]
  ],
  first_campus_1f:[[15.5,.63,-7.8,0,2.18,1.0,0],[-7.31,.01,-3.10,'floor',2.75,1.64,2]],
  first_campus_2f:[[6.25,.55,-3.30,0,2.0,.91,3],[8.56,.01,1.29,'floor',3.54,2.15,2]],
  second_campus_1f:[[69.50,.56,-7.80,0,1.70,.90,0],[70.84,.01,-4.27,'floor',2.72,1.40,2]],
  second_campus_2f:[
    [62.20,.52,-8.50,1,1.64,.88,0],
    [70.20,.62,-7.71,1,1.55,1.10,1],
    [76.92,.52,-4.30,0,1.42,.85,3],
    [64.08,.01,-6.31,'floor',1.74,1.63,2]
  ],
  second_campus_std:[[69.78,.55,2.11,0,1.60,.91,3],[72.83,.01,-4.22,'floor',2.20,1.69,2]],
  phantom_6f:[[-3.85,1.27,-6.24,1,2.70,2.30,0],[3.85,.60,-9.78,-1,2.10,1.08,3],[.86,.01,-8.71,'floor',3.0,1.90,2]],
  ward_service_annex:[[5.89,1.21,5.66,-1,2.11,2.18,0],[2.53,.01,5.48,'floor',2.73,1.51,2]],
  b1_dispatch_hub:[[8.85,1.10,-12.22,-1,1.8,1.95,0],[.56,.01,-3.96,'floor',2.72,1.70,2]],
  b2_archive:[[-4.85,1.18,-7.02,1,1.92,2.13,0],[4.85,.52,-5.55,-1,1.64,.88,1],[.72,.01,-4.44,'floor',2.32,1.77,2]]
};
const pools={second_campus_4f_story:'second_campus_std',second_campus_5f:'second_campus_std'};
const tints=[0x44392a,0x735545,0x2b302c,0x514538];
const surfaceOffset=.004;
let sharedWear;

function supportedPatch(ray,surfaces,patch){
  const [x,y,z,side,width,height]=patch;
  const floor=side==='floor';
  const rotation=new THREE.Euler(floor?-Math.PI/2:0,floor?0:side*Math.PI/2,0);
  const normal=new THREE.Vector3(0,0,1).applyEuler(rotation);
  const center=new THREE.Vector3(x,y,z),corners=[];
  let supportDepth;
  // Check every corner's support. A patch crossing a doorway or sill is
  // rejected even if its middle projects onto a real surface.
  for(const [u,v] of [[-1,1],[1,1],[-1,-1],[1,-1],[0,0]]){
    const point=new THREE.Vector3(u*width/2,v*height/2,0).applyEuler(rotation).add(center);
    ray.set(point.clone().addScaledVector(normal,.18),normal.clone().negate());
    const hit=ray.intersectObjects(surfaces,false)[0];
    if(!hit||Math.abs(hit.distance-.18)>.075||Math.abs(hit.distance-(supportDepth??hit.distance))>.008)return null;
    const facing=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    if(facing.dot(normal)<.99)return null;
    supportDepth=hit.distance;
    corners.push(hit.point.addScaledVector(normal,surfaceOffset));
  }
  return {points:corners.slice(0,4),normal};
}

export function buildNightWear(zone,zoneId,material){
  const list=patches[pools[zoneId]||zoneId];
  if(!list)return null;
  const {zoneGroup:root,walkables}=zone,walls=[];
  root.updateWorldMatrix(true,true);
  root.traverseVisible(o=>{if(o.isMesh&&o.userData.wallpaper)walls.push(o);});
  const ray=new THREE.Raycaster(),vertices=[],normals=[],uv=[],colors=[],indices=[];
  const used=[];
  ray.far=.28;
  for(const patch of list){
    const attachment=supportedPatch(ray,patch[3]==='floor'?walkables:walls,patch);
    if(!attachment)continue;
    const index=vertices.length/3,pattern=patch[6],color=new THREE.Color(tints[pattern]);
    const u=(pattern%2)*.5,v=pattern<2?.5:0,edge=.004;
    const [nw,ne,sw,se]=attachment.points;
    for(const point of [nw,ne,sw,se]){
      vertices.push(...point.toArray());normals.push(...attachment.normal.toArray());colors.push(...color.toArray());
    }
    uv.push(u+edge,v+.5-edge,u+.5-edge,v+.5-edge,u+edge,v+edge,u+.5-edge,v+edge);
    indices.push(index,index+2,index+1,index+2,index+3,index+1);
    used.push({patch,surfaceGap:surfaceOffset});
  }
  if(!indices.length)return null;
  const geometry=new THREE.BufferGeometry();
  for(const [name,data,size] of [['position',vertices,3],['normal',normals,3],['uv',uv,2],['color',colors,3]]){
    geometry.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  }
  geometry.setIndex(indices);
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='HospitalLocalizedWear';
  mesh.userData.wearPatches=used;
  mesh.raycast=()=>{};
  root.add(mesh);
  return mesh;
}

export function installNightWear(zone,zoneId){
  if(!patches[pools[zoneId]||zoneId]||typeof Image==='undefined'||typeof requestAnimationFrame!=='function')return;
  wearFurniture(zone,zoneId);
  if(!sharedWear){
    sharedWear=loadNightArt('night-wear-atlas').then(image=>{
      const alpha=new THREE.Texture(image);
      alpha.anisotropy=4;alpha.needsUpdate=true;alpha.userData.sharedAsset=true;
      const material=new THREE.MeshStandardMaterial({
        transparent:true,opacity:.69,alphaMap:alpha,vertexColors:true,depthWrite:false,roughness:1
      });
      material.userData.sharedAsset=true;
      return material;
    }).catch(error=>{
      sharedWear=null;
      console.warn('[art] localized hospital wear',error);
      return null;
    });
  }
  // Apply on a later frame, after the original wallpaper and floor are usable.
  sharedWear.then(material=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(material&&zone.zoneGroup.parent)buildNightWear(zone,zoneId,material);
  })));
}
