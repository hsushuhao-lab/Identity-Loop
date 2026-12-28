// NavGuide.js - a low row of floor markers toward the current objective.
// It reads the same route state the task panel does and walks the stalker's
// grid with door leaves left out, so the markers lead through a closed door
// instead of stopping at it. One instanced draw call, no lights, and it can be
// switched off in the settings drawer.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {StalkerNav,makeGroundProbe} from './StalkerNav.js';

const MARKERS=7,SPACING=1.25,FIRST=1.4,ARRIVED=2.4;
const CALM=0x5fd0a8,FLEE=0xffb347;
const TRAVEL_TYPES=new Set(['elevator','travel_selector']);
const EXIT_IDS=['FLOOR6_SAFE_RETURN','B2_ONE_WAY_EXIT','CASE_EXIT','CHEN_DISPATCH_SERVICE_LIFT'];

// 1: first campus, 2: second campus, 1.5: the bridge between them.
export const campusOf=zoneId=>String(zoneId).startsWith('second_')?2:zoneId==='skybridge'?1.5:1;

// Which way out of `zoneId` leads toward `wanted`: a bridge door or the lift.
export function exitKind(zoneId,wanted){
  const here=campusOf(zoneId),there=campusOf(wanted);
  if(zoneId==='skybridge')return there===2?'BRIDGE_SECOND':'BRIDGE_FIRST';
  if(here!==there&&(zoneId==='first_campus_8f'||zoneId==='second_campus_2f'))return 'BRIDGE_ACCESS';
  return 'lift';
}

const worldPoint=(object,out)=>{
  if(!object)return null;
  if(object.getWorldPosition)return object.getWorldPosition(out);
  const p=object.position;
  if(!p)return null;
  return Array.isArray(p)?out.set(p[0],p[1]||0,p[2]):out.set(p.x,p.y||0,p.z);
};

// Where the route wants the player next on this floor, or null.
export function objectivePoint({director,worldRouter,controller},out=new THREE.Vector3()){
  const zone=worldRouter?.activeZoneInstance,zoneId=worldRouter?.activeZoneId;
  if(!zone)return null;
  // A room with a job of its own says itself where to go.
  const own=zone.guideTarget?.();
  if(own)return worldPoint(own,out);
  if(!director||director.busy)return null;
  const awaiting=director.awaitingZone;
  if(awaiting&&awaiting!==zoneId){
    const kind=exitKind(zoneId,awaiting);
    if(kind!=='lift'){
      const door=zone.accessDoors?.[kind];
      if(door?.root)return door.root.getWorldPosition(out);
    }
    let best=null,bestDistance=Infinity;
    const probe=new THREE.Vector3();
    for(const item of zone.interactables||[]){
      const data=item?.userData||item;
      if(!TRAVEL_TYPES.has(data?.type)&&!EXIT_IDS.includes(data?.id))continue;
      if(!worldPoint(item,probe))continue;
      const distance=probe.distanceToSquared(controller.position);
      if(distance<bestDistance){bestDistance=distance;best=probe.clone();}
    }
    return best?out.copy(best):null;
  }
  const binding=director.bindingFor?.();
  if(!binding||binding.auto)return null;
  const target=director.boundTarget?.object||director.findExistingTarget?.(binding);
  return worldPoint(target,out);
}

/** Every lift and door off this floor, and the thing the route wants, as places to run to. */
export function waysOut({director,worldRouter,controller},zone=worldRouter?.activeZoneInstance){
  const out=[];if(!zone)return out;
  const add=point=>{if(point&&!out.some(p=>Math.hypot(p.x-point.x,p.z-point.z)<1.5))out.push({x:point.x,z:point.z});};
  for(const key of ['BRIDGE_ACCESS','BRIDGE_FIRST','BRIDGE_SECOND'])if(zone.accessDoors?.[key]?.root)add(zone.accessDoors[key].root.getWorldPosition(new THREE.Vector3()));
  for(const item of zone.interactables||[]){
    const data=item?.userData||item;
    if(TRAVEL_TYPES.has(data?.type)||EXIT_IDS.includes(data?.id))add(worldPoint(item,new THREE.Vector3()));
  }
  if(director?.awaitingZone)add(objectivePoint({director,worldRouter,controller},new THREE.Vector3()));
  return out;
}

// Evenly spaced points along a polyline, starting `first` metres in.
export function markersAlong(points,{first=FIRST,spacing=SPACING,count=MARKERS,stopShort=1.0}={}){
  const out=[];
  let total=0;
  for(let i=1;i<points.length;i++)total+=Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z);
  let want=first,walked=0;
  for(let i=1;i<points.length&&out.length<count;i++){
    const a=points[i-1],b=points[i],length=Math.hypot(b.x-a.x,b.z-a.z);
    if(length<1e-6)continue;
    while(want<=walked+length&&want<=total-stopShort&&out.length<count){
      const t=(want-walked)/length;
      out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,yaw:Math.atan2(b.x-a.x,b.z-a.z)});
      want+=spacing;
    }
    walked+=length;
  }
  return out;
}

function chevron(){
  const parts=[-1,1].map(side=>new THREE.BoxGeometry(.17,.004,.04).rotateY(side*.62).translate(side*.058,0,-.04));
  const merged=mergeGeometries(parts,false);
  for(const part of parts)part.dispose();
  return merged;
}

export class NavGuide{
  constructor({scene,controller,worldRouter,director,blocked=()=>false,escape=()=>null,enabled=true}){
    Object.assign(this,{scene,controller,worldRouter,director,blocked,escape,enabled});
    this.calm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.material=new THREE.MeshBasicMaterial({name:'NavGuide',color:CALM,transparent:true,opacity:.5,depthWrite:false,toneMapped:false,fog:false});
    this.mesh=new THREE.InstancedMesh(chevron(),this.material,MARKERS);
    this.mesh.name='NavGuideMarkers';this.mesh.frustumCulled=false;this.mesh.renderOrder=2;this.mesh.count=0;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.onBeforeRender=()=>{
      if(!this.calm)this.material.opacity=.34+.2*(.5+.5*Math.sin(performance.now()/620));
    };
    scene.add(this.mesh);
    this.zone=null;this.nav=null;this.doorBoxes=new Set();
    this.target=new THREE.Vector3();this.dummy=new THREE.Object3D();
    this.timer=typeof setInterval==='function'?setInterval(()=>this.update(),400):null;
    this.timer?.unref?.();
  }

  setEnabled(on){this.enabled=Boolean(on);if(!this.enabled)this.mesh.count=0;}

  bind(zone){
    this.zone=zone;this.nav=null;this.doorBoxes=new Set();
    if(!zone)return;
    const doors=[...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{}),zone.dutyDoor,zone.wardDoor,zone.innerWardDoor,zone.glassBypassDoor,zone.acuteGateDoor];
    for(const door of doors)if(door?.closedBox)this.doorBoxes.add(door.closedBox);
    // Planned for the player's own shoulders, so no arrow leads into a door jamb; and through the middle of a
    // passage, round the chairs rather than between them, as long as that is not much farther.
    this.nav=new StalkerNav({colliders:[],groundAt:makeGroundProbe(zone.walkables||[]),radius:this.controller.playerRadius||undefined,climbs:false,berth:[[.42,2.6],[.62,.7]]});
  }

  /** For a tap on the floor or on a thing: the points to walk there by, or null. */
  way(from,to){
    const zone=this.worldRouter.activeZoneInstance;if(zone!==this.zone)this.bind(zone);if(!this.nav)return null;
    this.nav.floorY=this.controller.position.y-(this.controller.eyeHeight||1.7);
    // A closed door is a wall for somebody who only wants to walk.
    this.nav.colliders=zone.colliders||[];this.nav.refresh();
    const path=this.nav.findPath(from,to,{maxNodes:9000});
    return path&&(path.complete||path.gap<1.7)?path.points:null;
  }

  // Recomputed a few times a second; the markers themselves do not move between runs.
  update(){
    const zone=this.worldRouter.activeZoneInstance;
    if(zone!==this.zone)this.bind(zone);
    const hide=()=>{this.mesh.count=0;return null;};
    if(!zone||!this.nav||!this.controller.enabled)return hide();
    // Somebody is after the player: the arrows turn amber and lead away, wherever the task is.
    const flee=this.escape();
    this.material.color.setHex(flee?FLEE:CALM);
    if(!flee&&(!this.enabled||this.blocked()))return hide();
    if(typeof document!=='undefined'&&document.hidden)return hide();
    const goal=flee?this.target.set(flee.x,0,flee.z):objectivePoint(this,this.target);
    if(!goal)return hide();
    const here=this.controller.position,floorY=here.y-(this.controller.eyeHeight||1.7);
    if(Math.hypot(goal.x-here.x,goal.z-here.z)<(flee?.9:ARRIVED))return hide();
    this.nav.floorY=floorY;
    this.nav.colliders=(zone.colliders||[]).filter(box=>!this.doorBoxes.has(box));
    this.nav.refresh();
    const path=this.nav.findPath({x:here.x,z:here.z},{x:goal.x,z:goal.z},{maxNodes:14000});
    let points=path?.points?.length>1?path.points:null;
    // No walkable start (standing in a doorway, on a lift sill): point straight at it.
    if(!points)points=[{x:here.x,z:here.z},{x:goal.x,z:goal.z}];
    else points=[{x:here.x,z:here.z},...points.slice(1)];
    const marks=markersAlong(points);
    marks.forEach((mark,i)=>{
      this.dummy.position.set(mark.x,floorY+.014,mark.z);
      this.dummy.rotation.set(0,mark.yaw,0);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i,this.dummy.matrix);
    });
    this.mesh.count=marks.length;
    this.mesh.instanceMatrix.needsUpdate=true;
    return marks;
  }

  dispose(){
    if(this.timer)clearInterval(this.timer);
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();this.material.dispose();this.mesh.dispose();
  }
}
