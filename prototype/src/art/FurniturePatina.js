import * as THREE from 'three';
import {loadNightArt} from './ArtPass2Assets.js';
import {reliefNormals} from './SurfaceRelief.js';

// A single shared sheet of translucent finishes. The grain of the original
// cabinets, the glass in the door and the lettering on the labels stay intact.
let shared;
function finishMaterial(){
  if(shared)return shared;
  const map=new THREE.Texture();
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.userData.sharedAsset=true;
  shared=new THREE.MeshStandardMaterial({map,transparent:true,visible:false,depthWrite:false,roughness:.48,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  shared.onBeforeCompile=shader=>{
    // Only the upper laminate/veneer row and lower-left steel quadrant
    // have a physical profile. The contact shadows and tea stains stay flat.
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      bool steel = vMapUv.y < .5 && vMapUv.x < .5;
      float scar = (steel || vMapUv.y > .5) ? sampledDiffuseColor.a : 0.;
      float wearHeight = -(steel ? .00035 : .00065) * scar;
      roughnessFactor = mix(steel ? .29 : roughnessFactor, .82, scar);
    `).replace('#include <normal_fragment_maps>',reliefNormals);
  };
  if(typeof Image!=='undefined'){
    loadNightArt('furniture-patina').then(image=>{
      map.image=image;map.needsUpdate=true;shared.visible=true;
    }).catch(error=>console.warn('[art] furniture patina',error));
  }
  shared.name='FurniturePatina';shared.userData.sharedAsset=true;
  return shared;
}

const LAMINATE=0,VENEER=1,STEEL=2,CONTACT=3,TEA=4;
const UP=-Math.PI/2;
// All marks share a draw call per moving parent. In particular, the door
// and its worn paint turn together, even after loading an already-open save.
function marks(parent){
  const positions=[],uvs=[],indices=[];
  const inverse=parent.matrixWorld.clone().invert();
  function face(tile,anchor,x,y,z,w,h,rx=0,ry=0,rz=0){
    const u=tile>=CONTACT ? (tile===CONTACT ? .5 : .75) : (tile%2)*.5;
    const v=tile>=STEEL ? 0 : .5,du=tile>=CONTACT ? .25 : .5,pad=.004;
    const base=positions.length/3;
    const transform=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz));
    transform.setPosition(x,y,z);
    if(anchor!==parent){
      transform.premultiply(anchor.matrixWorld);
      transform.premultiply(inverse);
    }
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      const p=new THREE.Vector3((a-.5)*w,(b-.5)*h,0).applyMatrix4(transform);
      positions.push(p.x,p.y,p.z);
      uvs.push(u+pad+a*(du-pad*2),v+pad+b*(.5-pad*2));
    }
    indices.push(base,base+1,base+2,base,base+2,base+3);
  }
  function mount(){
    if(!indices.length)return;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    g.setIndex(indices);g.computeVertexNormals();
    const layer=new THREE.Mesh(g,finishMaterial());
    layer.name='FurniturePatina';layer.receiveShadow=true;layer.raycast=()=>{};
    parent.add(layer);
    return layer;
  }
  return {face,mount};
}

export function wearDoor316(panel){
  const {face,mount}=marks(panel);
  // The latch plate lies 12.5 mm proud of the leaf. Wear stops at its edge.
  face(VENEER,panel,.392,-.115,-.0354,.288,1.47,0,Math.PI);
  face(STEEL,panel,.37,-.134,-.0479,.112,.318,0,Math.PI);
  face(VENEER,panel,0,-.49,-.0384,.486,.48,0,Math.PI);
  face(STEEL,panel,0,-.986,-.0434,.992,.211,0,Math.PI);
  return mount();
}

export function wearFurniture(zone,id){
  const root=zone.zoneGroup;
  root.updateWorldMatrix(true,false);
  const {face,mount}=marks(root);
  const top=(tile,anchor,x,y,z,w,d)=>face(tile,anchor,x,y+.0005,z,w,d,UP);
  const pool=(anchor,x,y,z,w,d)=>top(CONTACT,anchor,x,y+.0004,z,w,d);
  for(const {desk,screen} of zone.workstations||[]){
    if(!desk?.parent||!screen?.parent||!desk.children.length)continue;
    screen.updateWorldMatrix(true,false);
    // Screen origin is the measured top of the desk, including GLTF scaling.
    top(LAMINATE,screen,0,0,0,1.77,.686);
    pool(screen,0,0,0,.46,.30);
    pool(screen,.445,0,-.055,.31,.40);
    pool(screen,-.34,0,.14,.16,.16);
    top(TEA,screen,-.435,0,.157,.129,.129);
  }
  // Only static rails and header boards are in this batch. Movable carts,
  // swing doors, small props and interactive papers keep their own finishes.
  const span=new THREE.Vector3();
  for(const mesh of root.children){
    if(!mesh.visible||!mesh.isMesh||mesh.material.name!=='hospital/metal'||mesh.geometry.type!=='BoxGeometry')continue;
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    mesh.geometry.boundingBox.getSize(span);
    if(Math.max(span.x,span.z)<1||span.y<.042||span.y>.15)continue;
    mesh.updateWorldMatrix(false,false);
    const alongX=span.x>span.z;
    for(const sign of [-1,1]){
      face(STEEL,mesh,alongX?0:sign*(span.x/2+.0005),0,alongX?sign*(span.z/2+.0005):0,
        Math.max(span.x,span.z)-.026,span.y-.022,0,alongX?(sign<0?Math.PI:0):sign*Math.PI/2);
    }
  }
  if(id==='first_campus_1f'){
    const post=zone.guardPostObject;
    post.updateWorldMatrix(true,false);
    top(LAMINATE,post,0,1.14,0,2.15,.815);
    face(VENEER,post,0,.53,.3905,2.07,1.027);
    face(STEEL,post,0,1.1,.4205,2.145,.05);
    pool(post,.72,1.14,.20,.51,.41);
    pool(post,-.48,1.14,-.18,.52,.34);
    pool(post,-.92,1.14,.20,.30,.29);
    top(TEA,post,.31,1.14,.236,.16,.16);
    const billing=root.getObjectByName('BillingWindows');
    billing.updateWorldMatrix(true,false);
    top(LAMINATE,billing,0,1.18,.45,5.19,.69);
    pool(billing,0,1.18,.52,.51,.31);
    pool(billing,-1.14,1.18,.49,.28,.35);
  }else if(id==='first_campus_2f'){
    const y=1.1425;
    top(LAMINATE,root,3.5,y,3.5,4.918,.74);
    face(VENEER,root,3.5,.55,3.8505,4.78,1.075);
    face(STEEL,root,3.5,1.115,3.8855,4.92,.031);
    pool(root,3.15,y,3.55,.29,.28);
    pool(root,3.593,y,3.568,.55,.54);
    pool(root,4.15,y,3.55,.68,.61);
    for(const x of [1.8,5.2]){
      pool(root,x,y,3.55,.46,.31);
      pool(root,x-.34,y,3.69,.16,.16);
    }
    top(TEA,root,2.85,y,3.70,.16,.16);
  }else if(id==='first_campus_3f'){
    const desk=root.getObjectByName('ArtRoot_3F_316')?.children.find(o=>o.position.x===6&&o.position.z===6.2);
    if(desk?.children.length){
      top(VENEER,root,6,.82,6.2,2.39,1.19);
      pool(root,5.45,.82,5.746,.41,.202);
      pool(root,6.4,.82,6,.68,.55);
      top(TEA,root,5.087,.82,5.87,.139,.139);
    }
    const office=root.getObjectByName('AdminDesk_Surface');
    office.updateWorldMatrix(true,false);
    top(VENEER,office,0,.04,0,2.22,.82);
    pool(office,0,.04,-.17,.55,.37);
  }
  return mount();
}
