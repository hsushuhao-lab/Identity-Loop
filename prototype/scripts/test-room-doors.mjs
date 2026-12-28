// Every room has a door one can shut: in every doorway hangs one, of wood, iron or glass; it can be pressed from both
// sides, open and shut; shut it stops whoever walks, open it is out of the way; its leaf goes through nothing and
// covers no notice. The ones that are locked say so. And a door like these holds the one who hunts for a moment only.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {realModels} from './real-models.mjs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
await realModels();
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const {StalkerBrain}=await import('../src/art/KnifeStalker.js'),{StalkerNav,makeGroundProbe}=await import('../src/art/StalkerNav.js');
const only=process.argv[2]?.split(','),V=THREE.Vector3,B=THREE.Box3,bad=[],kinds=new Set(),modes=new Set();let doors=0,locked=0,shutAtFirst=0;
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c);
for(const id of Object.keys(router.zones)){
  if(only&&!only.includes(id))continue;
  const zone=router.loadZone(id),all=Object.values(zone.roomDoors||{});zone.zoneGroup.updateMatrixWorld(true);c.position.y=1.7;
  if(zone.doorConflicts?.length)bad.push(`${id}: no room for a leaf at ${zone.doorConflicts}`);
  // Nothing that is cut into a wall is left without a door, but the openings that say so.
  const others=[...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})].map(d=>d.closedBox).filter(b=>b?.isBox3&&!b.isEmpty());
  for(const [name,o] of [...(zone.wings||[]).flatMap(w=>[...w.openings.filter(o=>!o.free),...(w.inner||[])].map(o=>[w.id,o])),...(zone.passages||[]).map(o=>[o.id||'passage',o])]){
    if(o.bare)continue;const at=o.axis==='x'?new V(o.center,1.2,o.at):new V(o.at,1.2,o.center);
    if(!others.some(b=>b.distanceToPoint(at)<.42))bad.push(`${id}: ${name} has a doorway without a door at ${at.x.toFixed(1)},${at.z.toFixed(1)}`);
  }
  const free=(x,z)=>!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null,eye=new V(),aim=new V(),ray=new THREE.Raycaster();
  const seesIt=(door,at)=>{for(const part of door.parts){if(!part.userData.interactable)continue;const box=new B().setFromObject(part);for(const fx of [.5,.2,.8,.05,.95])for(const fy of [.45,.6,.3]){aim.set(box.min.x+(box.max.x-box.min.x)*fx,box.min.y+(box.max.y-box.min.y)*fy,box.min.z+(box.max.z-box.min.z)*fx);const far=aim.distanceTo(at);if(far>2.5)continue;ray.set(at,aim.clone().sub(at).normalize());ray.far=far+.2;const hit=ray.intersectObjects(zone.interactables.filter(o=>o.isObject3D&&o.userData.interactable!==false),true)[0];if(hit&&door.parts.some(p=>p===hit.object||p.children.includes(hit.object)))return true;}}return false;};
  for(const door of all){
    doors++;kinds.add(door.kind);modes.add(door.mode);
    const p=door.root.position,n=new V(0,0,1).applyQuaternion(door.root.quaternion),u=new V(1,0,0).applyQuaternion(door.root.quaternion),sides=door.fixed?[1]:[-1,1];
    const stand=side=>{for(const far of [1.0,1.25,.8,1.5])for(const off of [0,.25,-.25,.5,-.5,.75,-.75]){const x=p.x+n.x*side*far+u.x*off,z=p.z+n.z*side*far+u.z*off;if(free(x,z))return eye.set(x,1.7,z).clone();}return null;};
    if(door.fixed){locked++;assert(door.closed&&!door.toggle(new V())&&door.closed,door.id+' opens');assert(door.fixed.length<=34,door.id);const at=stand(1);if(!at||!seesIt(door,at))bad.push(`${id}: ${door.id} cannot be tried`);continue;}
    if(door.closed)shutAtFirst++;assert.equal(door.closed,!door.standsOpen,door.id);
    for(const closed of [true,false]){
      door.setClosed(closed);zone.zoneGroup.updateMatrixWorld(true);
      if(closed===free(p.x,p.z))bad.push(`${id}: ${door.id} ${closed?'does not stop anybody':'is in the way when it is open'}`);
      assert.equal(zone.colliders.filter(b=>b===door.closedBox).length,closed?1:0,door.id);
      for(const side of sides){const at=stand(side);if(!at)bad.push(`${id}: nowhere to stand before ${door.id} (${side})`);else if(!seesIt(door,at))bad.push(`${id}: ${door.id} cannot be pressed from side ${side} when it is ${closed?'shut':'open'}`);}
    }
    // Open, the leaf stands free of the furniture; run into the wall, nothing of it comes out anywhere else.
    for(const leaf of door.leaves){
      const body=leaf.userData.faces[0],box=new B().setFromObject(body),mid=box.getCenter(new V());
      if(door.mode==='swing')for(const b of zone.colliders){if(!b?.isBox3||b.isEmpty()||b.door||b.max.y<.2||b.min.y>2.2)continue;const s=b.getSize(new V());if(Math.min(s.x,s.z)<.5&&s.y>2.6)continue;
        for(let k=.3;k<=1;k+=.1){const q=new V(leaf.userData.wide*k,1,0).applyMatrix4(leaf.matrixWorld).setY(Math.min(b.max.y,2.2)-.05);if(b.clone().expandByScalar(-.03).containsPoint(q)){bad.push(`${id}: the leaf of ${door.id} stands in something at ${q.x.toFixed(1)},${q.z.toFixed(1)}`);k=2;}}}
    }
    // Nobody shuts a door on himself.
    door.setClosed(false);assert.equal(door.toggle(new V(p.x,1.7,p.z)),false,door.id+' shuts on whoever stands in it');assert(!door.closed);
    door.setClosed(!door.standsOpen);
  }
  // Leaving the floor puts every door back as it stood.
  for(const door of all)if(!door.fixed)door.setClosed(door.standsOpen);router.closeZoneDoors(zone);for(const door of all)assert.equal(door.closed,!door.standsOpen,id+' '+door.id);
}
assert.deepEqual(bad,[]);
if(!only){
  assert.deepEqual([...kinds].sort(),['glass','iron','wood']);assert.deepEqual([...modes].sort(),['slide','swing']);assert(doors>90,'only '+doors);assert(locked>=8,'locked '+locked);assert(shutAtFirst>=8&&shutAtFirst<doors/2,'shut '+shutAtFirst);
  // The one who hunts: an open door does not hold him, a shut one does, and no longer than a few seconds.
  const zone=router.loadZone('second_campus_2f'),door=zone.roomDoors.s2_lounge,nav=new StalkerNav({colliders:zone.colliders,groundAt:makeGroundProbe(zone.walkables),opens:true}),times=[];
  for(const closed of [false,true]){
    door.setClosed(closed);nav.refresh();const brain=new StalkerBrain({nav,random:()=>.5}),prey={x:86.4,z:8.8,speed:0,hidden:false},log=[];brain.place({x:75,z:8.6},{mode:'pursuit',lastKnown:prey});let t=0;
    for(;t<30&&brain.state!=='hold';t+=.05)for(const e of brain.update(.05,prey)){log.push(e.type);if(e.type==='opens'){assert(e.forced&&e.box.door===door);door.setClosed(false);nav.refresh();}}
    assert.equal(brain.state,'hold','he never came through: '+log);assert.equal(log.includes('opens'),closed);assert.equal(log.includes('pound'),closed);times.push(t);
  }
  assert(times[1]-times[0]>2.5&&times[1]-times[0]<6,'held for '+(times[1]-times[0]).toFixed(1)+' s');
}
say(`PASS ${doors} doors: ${[...kinds].join(', ')}; ${[...modes].join(', ')}; ${locked} locked, ${shutAtFirst} shut at first`);process.exit(0);
