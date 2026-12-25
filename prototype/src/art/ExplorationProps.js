// ExplorationProps.js - optional things to look at on every floor.
// Everything is procedural: each prop is one vertex-coloured mesh sharing a
// single material per floor, set dressing is merged into one mesh, and lamps or
// screens add a small unlit glow instead of a light (the light count of a floor
// must not change). Placement lives in ExplorationLayout.js, the texts and
// locks in story/ExplorationFinds.js.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';
import {layoutFor,isInteractive,MODEL_SIZE,WALL_MODELS,SOLID_FURNITURE,EXPLORE_TYPE} from './ExplorationLayout.js';
import {FINDS,PUZZLES,hasFind,puzzleSolved,toggleOn} from '../story/ExplorationFinds.js';
import {MODELS,TOPPERS,BACK,WALL} from './ExplorationModels.js';
import {addModel} from './NightFurnishings.js';
import {trough} from './Greenery.js';

let source=null;
// The save the props mirror (collected, opened, switched on). Set once at start-up.
export function bindExplorationSource(manager){source=manager;}

// Collects coloured primitives and bakes them into one geometry.
export function craft(){
  const parts=[],color=new THREE.Color();
  const tintGeometry=(geometry,tint,shade)=>{
    const position=geometry.attributes.position,rgb=new Float32Array(position.count*3);
    geometry.computeBoundingBox();
    const {min,max}=geometry.boundingBox,span=Math.max(.001,max.y-min.y);
    for(let i=0;i<position.count;i++){
      // A little darker toward the bottom of each part reads as grounded.
      const lift=shade?.80+.20*((position.getY(i)-min.y)/span):1;
      color.setHex(tint).multiplyScalar(lift).toArray(rgb,i*3);
    }
    geometry.setAttribute('color',new THREE.BufferAttribute(rgb,3));
    return geometry;
  };
  const push=(geometry,x,y,z,tint,yaw=0,shade=true)=>{
    tintGeometry(geometry,tint,shade);
    if(yaw)geometry.rotateY(yaw);
    geometry.translate(x,y,z);
    parts.push(geometry.index?geometry.toNonIndexed():geometry);
    if(geometry.index)geometry.dispose();
  };
  return {
    box(x,y,z,w,h,d,tint,yaw=0){push(new THREE.BoxGeometry(w,h,d),x,y,z,tint,yaw);},
    cyl(x,y,z,top,bottom,h,tint,sides=12){push(new THREE.CylinderGeometry(top,bottom,h,sides),x,y,z,tint);},
    ball(x,y,z,r,tint,sx=1,sy=1,sz=1){push(new THREE.SphereGeometry(r,12,8).scale(sx,sy,sz),x,y,z,tint);},
    ring(x,y,z,r,wire,tint,flat=false){push(flat?new THREE.TorusGeometry(r,wire,5,14).rotateX(Math.PI/2):new THREE.TorusGeometry(r,wire,5,14),x,y,z,tint,0,false);},
    // Any pre-rotated geometry (tilted plates, leaning poles).
    add(geometry,x,y,z,tint){push(geometry,x,y,z,tint,0,false);},
    // Already coloured and placed (a finished prop joining the dressing batch).
    raw(geometry){parts.push(geometry);},
    get empty(){return !parts.length;},
    geometry(){
      const merged=mergeGeometries(parts,false);
      for(const part of parts)part.dispose();
      parts.length=0;
      return merged;
    }
  };
}

const sideways=yaw=>Math.abs(Math.sin(yaw))>.5;

// World-space footprint of a floor prop: its back stays on the wall.
export function propFootprint(entry){
  const [w,d,h]=MODEL_SIZE[entry.model];
  const centre=BACK+d/2,sin=Math.sin(entry.yaw),cos=Math.cos(entry.yaw);
  const x=entry.x+sin*centre,z=entry.z+cos*centre;
  const sx=sideways(entry.yaw)?d:w,sz=sideways(entry.yaw)?w:d;
  return {x,z,sx,sz,h,wall:WALL_MODELS.includes(entry.model)};
}

function buildGeometry(entry,state){
  const c=craft();
  const surface=MODELS[entry.model](c,entry,state)||{};
  if(entry.top&&TOPPERS[entry.top])TOPPERS[entry.top](c,surface.x||0,surface.y||0,surface.z??BACK+.23,entry,state);
  return {geometry:c.geometry(),surface};
}

// World-space bounds of a prop as built (used by the placement tests).
export function propBox(entry){
  const {geometry}=buildGeometry(entry,{open:false});
  geometry.rotateY(entry.yaw).translate(entry.x,0,entry.z);
  geometry.computeBoundingBox();
  const box=geometry.boundingBox.clone();
  geometry.dispose();
  return box;
}

function labelFor(entry,manager){
  if(entry.puzzle){
    const puzzle=PUZZLES[entry.puzzle];
    return puzzleSolved(manager,entry.puzzle)?'再看一次：'+FINDS[puzzle.reward].title:entry.label||puzzle.title;
  }
  if(entry.find)return hasFind(manager,entry.find)?'重讀：'+FINDS[entry.find].title:entry.label||'查看'+FINDS[entry.find].title;
  if(entry.toggle)return (toggleOn(manager,entry.id)?'關掉':'打開')+(entry.label||'開關');
  return entry.label||'查看';
}

// Radial falloff baked into vertex colours; additive, so black is "no light".
function glowDisc(radius,tint){
  const geometry=new THREE.CircleGeometry(radius,20),count=geometry.attributes.position.count;
  const rgb=new Float32Array(count*3),color=new THREE.Color(tint);
  color.toArray(rgb,0);
  geometry.setAttribute('color',new THREE.BufferAttribute(rgb,3));
  return geometry;
}

function lampGlow(surface,material){
  const y=surface.y||0,z=surface.z??BACK+.23,x=surface.x||0;
  const pool=glowDisc(.30,0x8a6a3a).rotateX(-Math.PI/2).translate(x,y+.004,z+.06);
  const wash=glowDisc(.46,0x4a3820).translate(x,y+.34,WALL+.004);
  const bulb=glowDisc(.036,0xffe2b0).rotateX(Math.PI/2).translate(x,y+.262,z+.085);
  const merged=mergeGeometries([pool,wash,bulb],false);
  for(const part of [pool,wash,bulb])part.dispose();
  const mesh=new THREE.Mesh(merged,material);
  mesh.name='ExploreLampGlow';mesh.renderOrder=3;mesh.visible=false;
  return mesh;
}

function ledGlow(surface,material,tint=0xff5a3a){
  const y=surface.y||0,z=surface.z??BACK+.23,x=surface.x||0;
  const geometry=glowDisc(.012,tint).translate(x+.085,y+.105,z+.047);
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='ExploreRadioLed';mesh.renderOrder=3;mesh.visible=false;
  return mesh;
}

function screenGlow(material){
  const geometry=new THREE.PlaneGeometry(.50,.92),rgb=new Float32Array(geometry.attributes.position.count*3);
  new THREE.Color(0x1c3a40).toArray(rgb,0);new THREE.Color(0x1c3a40).toArray(rgb,3);
  new THREE.Color(0x0a1618).toArray(rgb,6);new THREE.Color(0x0a1618).toArray(rgb,9);
  geometry.setAttribute('color',new THREE.BufferAttribute(rgb,3));
  geometry.translate(-.14,1.18,BACK+.512);
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='ExploreVendingGlow';mesh.renderOrder=3;
  return mesh;
}

// Art that the base floor draws without a collision box.
export function addFurnitureColliders(zone,zoneId){
  const added=[];
  const rules=SOLID_FURNITURE[zoneId];
  if(!rules||!zone?.zoneGroup)return added;
  zone.zoneGroup.updateMatrixWorld(true);
  const box=new THREE.Box3(),size=new THREE.Vector3(),centre=new THREE.Vector3();
  const place=(bounds,rule,object)=>{
    if(bounds.isEmpty()){
      // Model still streaming in: fall back to the authored footprint at its origin.
      if(!rule.min||!object)return;
      object.getWorldPosition(centre);
      const turned=sideways(object.rotation.y);
      size.set(turned?rule.min[1]:rule.min[0],.78,turned?rule.min[0]:rule.min[1]);
      bounds.setFromCenterAndSize(centre.setY(.39),size);
    }
    bounds.getSize(size);bounds.getCenter(centre);
    let sx=size.x,sz=size.z;
    if(rule.min){
      if(sx>=sz){sx=Math.max(sx,rule.min[0]);sz=Math.max(sz,rule.min[1]);}
      else{sz=Math.max(sz,rule.min[0]);sx=Math.max(sx,rule.min[1]);}
    }
    const pad=rule.pad||0,top=rule.top||Math.min(Math.max(bounds.max.y,.7),.82);
    added.push(CollisionFactory.addBox(zone.colliders,centre.x,top/2,centre.z,sx+2*pad,top,sz+2*pad));
  };
  for(const rule of rules){
    const union=new THREE.Box3();
    zone.zoneGroup.traverse(object=>{
      if(!object.name||!rule.name.test(object.name)||rule.skip?.test(object.name))return;
      box.setFromObject(object);
      if(!box.isEmpty()&&box.max.y-box.min.y>2.2)return;
      if(rule.merge){if(!box.isEmpty())union.union(box);}
      else place(box.clone(),rule,object);
    });
    if(rule.merge)place(union,rule,null);
  }
  return added;
}

export function installExplorationProps(zone,zoneId){
  const furniture=addFurnitureColliders(zone,zoneId);
  const layout=layoutFor(zoneId);
  if(!layout.length||!zone?.zoneGroup){
    if(zone)zone.exploration={zoneId,group:null,props:[],furniture,colliders:[...furniture],byId:()=>null,refresh(){}};
    return zone?.exploration||null;
  }
  const group=new THREE.Group();group.name='ExplorationProps';
  const material=new THREE.MeshStandardMaterial({name:'ExploreKit',vertexColors:true,roughness:.84,metalness:.03});
  const glow=new THREE.MeshBasicMaterial({name:'ExploreGlow',vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false});
  const dressing=craft(),props=[],disposables=[],colliders=[...furniture];
  for(const entry of layout){
    const foot=propFootprint(entry);
    if(!foot.wall)colliders.push(CollisionFactory.addBox(zone.colliders,foot.x,foot.h/2,foot.z,foot.sx,foot.h,foot.sz));
    if(!isInteractive(entry)){
      // Set dressing shares one draw call: bake it at its world position.
      const {geometry}=buildGeometry(entry,{});
      geometry.rotateY(entry.yaw).translate(entry.x,0,entry.z);
      dressing.raw(geometry);
      if(entry.model==='planter'){
        const green=addModel(group,'explore-greens-'+entry.id.length%3,s=>trough(s,.90,.26,.432,2+entry.id.length%3,[.22,.42,.58,.58]));
        green.name='Garden_Foliage';green.position.set(entry.x+Math.sin(entry.yaw)*(BACK+.18),0,entry.z+Math.cos(entry.yaw)*(BACK+.18));green.rotation.y=entry.yaw;
      }
      continue;
    }
    const built=buildGeometry(entry,{open:false});
    const mesh=new THREE.Mesh(built.geometry,material);
    mesh.name=entry.id;mesh.position.set(entry.x,0,entry.z);mesh.rotation.y=entry.yaw;
    mesh.receiveShadow=true;
    mesh.userData={interactable:true,id:entry.id,type:EXPLORE_TYPE,label:entry.label||'查看',entry};
    const prop={entry,mesh,open:false,glow:null};
    if(entry.toggle==='lamp')prop.glow=lampGlow(built.surface,glow);
    if(entry.toggle==='radio')prop.glow=ledGlow(built.surface,glow);
    if(entry.model==='vending')mesh.add(screenGlow(glow));
    if(prop.glow)mesh.add(prop.glow);
    group.add(mesh);zone.interactables.push(mesh);props.push(prop);
  }
  if(!dressing.empty){
    const mesh=new THREE.Mesh(dressing.geometry(),material);
    mesh.name='ExplorationDressing';mesh.receiveShadow=true;
    group.add(mesh);
  }
  const exploration={
    zoneId,group,props,furniture,colliders,
    byId:id=>props.find(prop=>prop.entry.id===id)||null,
    // Bring every prop in line with the save: labels, opened locks, lit lamps.
    refresh(manager=source){
      for(const prop of props){
        const {entry,mesh}=prop;
        const open=Boolean(entry.puzzle&&puzzleSolved(manager,entry.puzzle));
        if(open!==prop.open){
          const next=buildGeometry(entry,{open}).geometry;
          disposables.push(mesh.geometry);mesh.geometry=next;prop.open=open;
        }
        if(prop.glow)prop.glow.visible=toggleOn(manager,entry.id);
        mesh.userData.label=labelFor(entry,manager);
      }
    }
  };
  // Geometries swapped out by an opened lock are no longer in the graph.
  group.userData.disposeArt=()=>{for(const geometry of disposables)geometry.dispose();disposables.length=0;exploration.onDispose?.();};
  zone.zoneGroup.add(group);
  zone.exploration=exploration;
  exploration.refresh(source);
  return exploration;
}
