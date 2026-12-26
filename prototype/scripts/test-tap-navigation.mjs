import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FPSController} from '../src/player/FPSController.js';

test('restoring pointer lock preserves the reading angle and accepts deliberate mouse motion',()=>{
  const listeners=new Map(),canvas={clientWidth:1200,clientHeight:780,addEventListener(){}};
  globalThis.document={addEventListener:(type,fn)=>listeners.set(type,fn),pointerLockElement:null,body:{classList:{remove(){},add(){}}}};
  globalThis.window={addEventListener(){}};
  const c=new FPSController(new THREE.PerspectiveCamera(),canvas,[],[]);
  const move=(clientX,clientY,movementX,movementY)=>listeners.get('mousemove')({clientX,clientY,movementX,movementY});
  const lock=element=>{document.pointerLockElement=element;listeners.get('pointerlockchange')();};
  // Same cursor movement returned by the Linux runner when it closed the 302 paper.
  c.enabled=false;move(840,131,840,131);c.enabled=true;lock(canvas);
  const yaw=c.yaw,pitch=c.pitch;
  move(840,131,0,0);move(840,131,-840,-131);
  assert.equal(c.yaw,yaw);assert.equal(c.pitch,pitch);
  move(840,131,7,-3);assert.equal(c.yaw,yaw-7*c.mouseSensitivity);
  lock(null);move(840,131,0,0);lock(canvas);
  const restored=c.yaw;
  move(840,131,-28,11);assert.equal(c.yaw,restored+28*c.mouseSensitivity);
  lock(null);move(910,710,70,579);lock(canvas);
  const before=[c.yaw,c.pitch];
  move(600,390,-310,-320);
  assert.deepEqual([c.yaw,c.pitch],before,'canvas recenter must not rotate the camera');
  move(600,390,5,1);
  assert.equal(c.yaw,before[0]-5*c.mouseSensitivity);
});

test('drag mode survives dialogue, ignores held buttons, and refreshes the aim before E',async()=>{
  const listeners=new Map(),canvasEvents=new Map();
  let attempts=0;
  const canvas={addEventListener:(type,fn)=>canvasEvents.set(type,fn),requestPointerLock(){attempts++;}};
  globalThis.document={addEventListener:(type,fn)=>listeners.set(type,fn),pointerLockElement:null};
  globalThis.window={addEventListener(){}};
  const c=new FPSController(new THREE.PerspectiveCamera(),canvas,[],[]);
  const move=()=>listeners.get('mousemove')({buttons:1,movementX:15,movementY:0});
  canvasEvents.get('mousedown')({button:0});
  const start=c.yaw;
  move();
  assert.equal(c.yaw,start-15*c.dragSensitivity);
  c.enabled=false;c.enabled=true;
  const angle=c.yaw;
  move();assert.equal(c.yaw,angle,'left button held across UI close');
  c.requestPointerLock();
  assert.equal(attempts,0,'a drag player must remain free to drag');
  c.currentInteractable={id:'old'};
  c.updateRaycast=()=>{c.currentInteractable={id:'new'};};
  let picked;
  c.onInteract=item=>{picked=item.id;};
  c.interact();
  assert.equal(picked,'new');
  c.requestPointerLock(true);
  assert.equal(attempts,1,'explicit canvas click can switch back to lock');
});

function fixture(){
  globalThis.document={addEventListener(){}};globalThis.window={addEventListener(){}};
  const camera=new THREE.PerspectiveCamera(70,1,.1,100),root=new THREE.Group();
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshBasicMaterial());floor.rotation.x=-Math.PI/2;root.add(floor);
  const canvas={addEventListener(){},getBoundingClientRect:()=>({left:0,top:0,width:600,height:600})};
  const c=new FPSController(camera,canvas,[],[],[floor]);c.navigationRoot=root;c.teleport(0,1.7,8,0);
  let calls=0;c.onInteract=()=>calls++;
  const pointEvent=point=>{root.updateMatrixWorld(true);camera.updateMatrixWorld(true);const p=new THREE.Vector3(...point).project(camera);return {clientX:(p.x+1)*300,clientY:(1-p.y)*300};};
  return {c,root,floor,pointEvent,get calls(){return calls;},tick:n=>{for(let i=0;i<n;i++)c.update(1/60);}};
}

test('floor tap advances on supported ground, retargets and never interacts',()=>{
  const f=fixture();assert(f.c.handleTap(f.pointEvent([0,0,2])));f.tick(60);assert(f.c.position.z<7);
  assert(f.c.handleTap(f.pointEvent([2,0,3])));f.tick(250);assert(Math.hypot(f.c.position.x-2,f.c.position.z-3)<.5);assert.equal(f.c.autoMoveTarget,null);assert.equal(f.calls,0);
});
test('floor tap keeps its diagonal path past the 4F nursing counter corner',()=>{
  const f=fixture();
  const counter=new THREE.Mesh(new THREE.BoxGeometry(1.95,.83,.60),new THREE.MeshBasicMaterial());
  counter.position.set(3.05,.415,-2.4);f.root.add(counter);
  f.c.colliders.push(new THREE.Box3().setFromObject(counter));
  f.c.teleport(1.6,1.7,-3,-1.3134);f.c.pitch=-.72;f.c.updateCameraRotation();
  const target=[2.61889,0,-3.53083];
  assert(f.c.handleTap(f.pointEvent(target)));
  for(let i=0;i<35;i++){
    f.c.update(.0804/f.c.autoMoveSpeed);
    assert(!f.c.checkCollision(f.c.position.x,f.c.position.z));
  }
  assert(Math.hypot(f.c.position.x-target[0],f.c.position.z-target[2])<=.401);
  assert.equal(f.c.autoMoveTarget,null);assert.equal(f.calls,0);
});
test('opaque walls occlude target selection and collision blocks a target after selection',()=>{
  const f=fixture(),wall=new THREE.Mesh(new THREE.BoxGeometry(6,3,.3),new THREE.MeshBasicMaterial());wall.position.set(0,1.5,5);f.root.add(wall);
  assert.equal(f.c.handleTap(f.pointEvent([0,0,1])),false);
  f.root.remove(wall);assert(f.c.handleTap(f.pointEvent([0,0,1])));
  f.c.colliders.push(new THREE.Box3(new THREE.Vector3(-3,0,4.85),new THREE.Vector3(3,3,5.15)));f.tick(180);
  assert(f.c.position.z>5.15+f.c.playerRadius-.01);assert.equal(f.c.autoMoveTarget,null);
});
test('the desktop reticle, double-click and touch all respect the same wall',()=>{
  const {c,root,pointEvent}=fixture();
  const wall=new THREE.Mesh(new THREE.BoxGeometry(3,3,.2),new THREE.MeshBasicMaterial());
  wall.position.set(0,1.5,6);root.add(wall);
  const note=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.04),new THREE.MeshBasicMaterial());
  note.position.set(0,1.7,5);note.userData={interactable:true,id:'NOTE'};root.add(note);c.interactables.push(note);
  const click=pointEvent([0,1.7,5]);
  c.updateRaycast();assert.equal(c.currentInteractable,null);
  c.handleDoubleClick(click);assert.equal(c.autoMoveTarget,null);
  assert.equal(c.handleTap(click),false);
  wall.visible=false;c.updateRaycast();assert.equal(c.currentInteractable,note.userData);
  c.handleDoubleClick(click);assert.ok(c.autoMoveTarget);
  assert.ok(c.handleTap(click));
});
test('interactive and irreversible targets are approached but require explicit interaction',()=>{
  const f=fixture(),item=new THREE.Mesh(new THREE.BoxGeometry(.7,.7,.4),new THREE.MeshBasicMaterial());item.position.set(0,1,2);item.userData={interactable:true,id:'B2_ONE_WAY_EXIT',type:'b2_exit_door'};f.root.add(item);f.c.interactables.push(item);
  assert(f.c.handleTap(f.pointEvent([0,1,2])));f.tick(250);assert(f.c.position.z>3.2&&f.c.position.z<3.8);assert.equal(f.c.autoMoveTarget,null);assert.equal(f.calls,0);assert.equal(f.c.currentInteractable,item.userData);
  f.c.interact();assert.equal(f.calls,1);
});
test('a tap on a door or a lift walks up to it and opens it, once',()=>{
  const f=fixture(),leaf=new THREE.Mesh(new THREE.BoxGeometry(1.2,2.3,.1),new THREE.MeshBasicMaterial());leaf.position.set(0,1.2,2);leaf.userData={interactable:true,doorLeaf:true,id:'WARD_leaf_1',type:'access_door'};f.root.add(leaf);f.c.interactables.push(leaf);
  assert(f.c.handleTap(f.pointEvent([.2,1.3,2])));f.tick(5);assert.equal(f.calls,0,'not from across the hall');
  f.tick(250);assert.equal(f.calls,1);assert(f.c.position.z>3.6&&f.c.position.z<4.4);assert.equal(f.c.autoMoveTarget,null);f.tick(120);assert.equal(f.calls,1);
  // Close enough already: at once. Called off on the way: not at all.
  assert(f.c.handleTap(f.pointEvent([-.2,1.3,2])));f.tick(2);assert.equal(f.calls,2);
  f.c.teleport(0,1.7,8,0);assert(f.c.handleTap(f.pointEvent([0,1.3,2])));f.tick(5);f.c.keys.forward=true;f.tick(1);f.c.keys.forward=false;f.tick(200);assert.equal(f.calls,2);
});
test('removed targets, disabled controls, blockers, manual keys and resets cancel movement',()=>{
  for(const cancel of [f=>{f.c.enabled=false;},f=>{f.c.tapNavigationBlocked=()=>true;},f=>{f.c.keys.forward=true;},f=>f.c.resetInput()]){
    const f=fixture();assert(f.c.handleTap(f.pointEvent([0,0,2])));cancel(f);f.tick(1);assert.equal(f.c.autoMoveTarget,null);
  }
  const f=fixture(),item=new THREE.Mesh(new THREE.BoxGeometry(.7,.7,.4),new THREE.MeshBasicMaterial());item.position.set(0,1,2);item.userData={interactable:true,id:'OLD'};f.root.add(item);f.c.interactables.push(item);assert(f.c.handleTap(f.pointEvent([0,1,2])));item.userData.id='NEW';f.tick(1);assert.equal(f.c.autoMoveTarget,null);
});

test('a tapped paper across a wide desk is still in focus at a usable standing spot',()=>{
  const f=fixture();
  const desk=new THREE.Mesh(new THREE.BoxGeometry(3,.8,3.6),new THREE.MeshBasicMaterial());
  desk.position.set(0,.4,3);f.root.add(desk);f.c.colliders.push(new THREE.Box3().setFromObject(desk));
  const paper=new THREE.Mesh(new THREE.BoxGeometry(.42,.016,.28),new THREE.MeshBasicMaterial());
  paper.position.set(.55,.814,1.88);paper.userData={id:'DESK_PAPER',type:'flask_record',interactable:true};
  f.root.add(paper);f.c.interactables.push(paper);
  assert(f.c.handleTap(f.pointEvent(paper.position.toArray())));
  f.tick(420);
  assert.equal(f.c.autoMoveTarget,null);
  assert.equal(f.c.currentInteractable?.id,'DESK_PAPER');
  assert.equal(f.c.checkCollision(f.c.position.x,f.c.position.z),false);
  assert.equal(f.calls,0);f.c.interact();assert.equal(f.calls,1);
});

test('a paper beyond normal reach is approached around the counter edge without opening it',()=>{
  const f=fixture(),desk=new THREE.Mesh(new THREE.BoxGeometry(2,.74,5),new THREE.MeshBasicMaterial());
  desk.position.set(0,.37,2.4);f.root.add(desk);f.c.colliders.push(new THREE.Box3().setFromObject(desk));
  const paper=new THREE.Mesh(new THREE.BoxGeometry(.40,.025,.24),new THREE.MeshBasicMaterial());
  paper.position.set(.2,.755,.32);paper.userData={id:'FAR_PAPER',interactable:true};
  f.root.add(paper);f.c.interactables.push(paper);
  assert(f.c.handleTap(f.pointEvent(paper.position.toArray())));
  let furthestSide=0;
  for(let i=0;i<150;i++){
    f.c.update(.1);furthestSide=Math.max(furthestSide,Math.abs(f.c.position.x));
    assert.equal(f.c.checkCollision(f.c.position.x,f.c.position.z),false);
  }
  assert(furthestSide>1.34);assert.equal(f.c.currentInteractable?.id,'FAR_PAPER');
  assert.equal(f.c.autoMoveTarget,null);assert.equal(f.calls,0);
});
test('tap navigation stops before portal boundaries without crossing floors',()=>{
  const f=fixture();assert(f.c.handleTap(f.pointEvent([0,0,1])));f.c.tapTravelBoundaries=[[[-1,-1,3],[1,3,4]]];f.tick(250);assert(f.c.position.z>4+f.c.playerRadius+.04);assert.equal(f.c.autoMoveTarget,null);
  assert.equal(f.c.handleTap(f.pointEvent([0,0,3.5])),false);
});
test('hidden targets and gaps cannot be tapped into walkable destinations',()=>{
  const f=fixture(),wall=new THREE.Mesh(new THREE.BoxGeometry(6,3,.3),new THREE.MeshBasicMaterial());wall.position.set(0,1.5,5);wall.visible=false;wall.userData={interactable:true,id:'HIDDEN'};f.root.add(wall);f.c.interactables.push(wall);assert(f.c.handleTap(f.pointEvent([0,0,2])));assert.equal(f.c.autoMoveFocus,null);
  f.c.cancelAutoMove();f.c.walkables=[];assert.equal(f.c.handleTap(f.pointEvent([0,0,2])),false);
});
