// Behaviour tests for optional exploration: the collectibles and locks, their
// save data, and where every prop stands on the real floors. Pure Node. Run with:
//   node --max-old-space-size=1024 scripts/test-exploration.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  FINDS,FIND_IDS,PUZZLES,PROOF_ECHOES,TOTAL_FINDS,collectFind,collectionProgress,echoReady,explorePass,exploreState,
  findPages,hasFind,inspectProp,journalFinds,puzzleSolved,setToggle,toggleOn,tryCode
} from '../src/story/ExplorationFinds.js';
import {EXPLORE_LAYOUT,EXPLORE_TYPE,MODEL_SIZE,WALL_MODELS,SOLID_FURNITURE,isInteractive} from '../src/art/ExplorationLayout.js';
import {IdentityManager} from '../src/core/IdentityManager.js';
import {exitKind,markersAlong} from '../src/art/NavGuide.js';

const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context})};
const quiet=fn=>{const {info,log,warn}=console;console.info=console.log=console.warn=()=>{};try{return fn();}finally{Object.assign(console,{info,log,warn});}};
const {WorldRouter}=await quiet(()=>import('../src/world/WorldRouter.js'));
const {FPSController}=await import('../src/player/FPSController.js');
const {WORLD_SPAWNS}=await import('../src/world/shared/WorldRoutes.js');
const {propFootprint,propBox}=await import('../src/art/ExplorationProps.js');

let passed=0,failed=0;
function check(name,fn){
  try{fn();passed++;console.log('PASS',name);}
  catch(error){failed++;console.error('FAIL',name,'\n   ',error.message);}
}

const ZONES=['first_campus_3f','first_campus_4f','first_campus_2f','first_campus_1f','first_campus_8f','skybridge','second_campus_2f',
  'second_campus_5f','second_campus_1f','phantom_6f','b2_archive','b1_dispatch_hub','ward_service_annex'];
const entries=ZONES.flatMap(zone=>EXPLORE_LAYOUT[zone].map(entry=>({zone,entry})));

// ── the collection as data ───────────────────────────────────────────
check('every one of the 13 floors has something to use, never more than 6 things, and unique ids',()=>{
  assert.deepEqual(Object.keys(EXPLORE_LAYOUT).sort(),[...ZONES].sort());
  const ids=entries.map(item=>item.entry.id);
  assert.equal(new Set(ids).size,ids.length,'duplicate prop id');
  for(const zone of ZONES){
    const usable=EXPLORE_LAYOUT[zone].filter(isInteractive);
    assert.ok(usable.length>=1&&usable.length<=6,`${zone} has ${usable.length} usable props`);
    assert.ok(new Set(EXPLORE_LAYOUT[zone].map(entry=>entry.model)).size>=4,`${zone} repeats too few models`);
    assert.ok(!usable.some(entry=>entry.text),`${zone} has a prop that only says something in passing`);
  }
  for(const {entry} of entries){
    assert.ok(MODEL_SIZE[entry.model],`${entry.id} uses unknown model ${entry.model}`);
    const kinds=['find','puzzle','toggle','text'].filter(key=>entry[key]);
    assert.ok(kinds.length<=1,`${entry.id} does more than one thing`);
    if(kinds.length)assert.ok(entry.label&&entry.label.length>=2,`${entry.id} has no prompt label`);
    assert.ok([0,1,-1,2].includes(Math.round(entry.yaw/(Math.PI/2))),`${entry.id} is not square to a wall`);
  }
});

check('27 collectibles, each placed once on the floor it names',()=>{
  assert.equal(TOTAL_FINDS,27);
  const rewards=new Set(Object.values(PUZZLES).map(puzzle=>puzzle.reward));
  const placed=new Map();
  for(const {zone,entry} of entries){
    if(!entry.find)continue;
    assert.ok(FINDS[entry.find],`${entry.id} points at missing find ${entry.find}`);
    assert.equal(FINDS[entry.find].zone,zone,`${entry.find} is filed under another floor`);
    assert.ok(!placed.has(entry.find),`${entry.find} placed twice`);
    assert.ok(!rewards.has(entry.find),`${entry.find} is a lock reward and must not lie in the open`);
    placed.set(entry.find,entry.id);
  }
  for(const id of FIND_IDS)assert.ok(placed.has(id)||rewards.has(id),`${id} cannot be found anywhere`);
  for(const find of Object.values(FINDS)){
    assert.ok(find.title.length>=3&&find.pages.length>=1);
    for(const page of find.pages)assert.ok(page.length>=30&&page.length<=420,`${find.title}: page length ${page.length}`);
  }
});

check('4 to 6 cross-floor locks: clue on one floor, lock on another',()=>{
  const ids=Object.keys(PUZZLES);
  assert.equal(ids.length,5);
  for(const [id,puzzle] of Object.entries(PUZZLES)){
    const locks=entries.filter(item=>item.entry.puzzle===id);
    assert.equal(locks.length,1,`${id} needs exactly one lock prop`);
    assert.equal(locks[0].zone,puzzle.lockZone);
    assert.equal(FINDS[puzzle.reward].zone,puzzle.lockZone);
    assert.ok(puzzle.needs.length>=1);
    for(const need of puzzle.needs){
      assert.ok(FINDS[need],`${id} needs missing find ${need}`);
      assert.notEqual(FINDS[need].zone,puzzle.lockZone,`${id}: the clue ${need} is on the same floor as the lock`);
      assert.ok(entries.some(item=>item.entry.find===need),`${id}: clue ${need} is not placed`);
    }
    if(puzzle.lock==='code'){
      assert.match(puzzle.code,/^\d{4}$/);
      const clue=puzzle.needs.map(need=>FINDS[need].pages.join('\n')).join('\n');
      const digits=clue.replace(/[^0-9]/g,'');
      const halves=[puzzle.code.slice(0,2),puzzle.code.slice(2)];
      assert.ok(digits.includes(puzzle.code)||halves.every(half=>digits.includes(half))||/月|日/.test(clue),`${id}: the clue never shows ${puzzle.code}`);
    }
    assert.ok(puzzle.lockedLine.length>10&&puzzle.hint.length>6);
  }
});

const NAMES=/張守恆|李承禮|周啟文|陳柏勳|守恆|承禮|啟文|柏勳|MED-\d|[張李周陳]\s*(?:總|住院|主治|支援)?醫師|[張李周陳]○/;
const PLACEHOLDER=/TODO|FIXME|lorem|placeholder|佔位|未完成|XXX|\?\?\?/i;
check('no text names a candidate doctor or ties one of them to the player',()=>{
  const texts=[];
  for(const [id,find] of Object.entries(FINDS))texts.push([id,find.title+'\n'+find.pages.join('\n')]);
  for(const {entry} of entries)texts.push([entry.id,[entry.label,entry.text,entry.lines].filter(Boolean).join('\n')]);
  for(const [id,puzzle] of Object.entries(PUZZLES))texts.push([id,[puzzle.title,puzzle.lockedLine,puzzle.hint].join('\n')]);
  for(const [id,echo] of Object.entries(PROOF_ECHOES))for(const [who,text] of Object.entries(echo))texts.push([id+':'+who,text]);
  for(const [id,text] of texts){
    assert.ok(!NAMES.test(text),`${id} names a doctor`);
    assert.ok(!PLACEHOLDER.test(text),`${id} has placeholder text`);
    assert.ok(!/[a-z]{4,}/.test(text.replace(/EXIT|Casio/g,'')),`${id} has untranslated text`);
  }
  // The identity-specific lines speak of habits only: no role, no "I am".
  for(const [id,echo] of Object.entries(PROOF_ECHOES)){
    assert.deepEqual(Object.keys(echo).sort(),['CHEN','LI','ZHANG','ZHOU']);
    for(const text of Object.values(echo))assert.ok(!/總醫師|第一線|第二線|支援醫師|二院支援|我是|我就是/.test(text),`${id} echo states a role`);
  }
  // Before the sealed floor every body reads the same pages.
  for(const id of FIND_IDS){
    const early=['LI','ZHANG','ZHOU','CHEN'].map(who=>findPages(id,who,false).join('|'));
    assert.equal(new Set(early).size,1,`${id} differs by identity before the late route`);
  }
  assert.equal(new Set(['LI','ZHANG','ZHOU','CHEN'].map(who=>findPages('proof_habits',who,true).join('|'))).size,4);
});

// ── save data ────────────────────────────────────────────────────────
function memoryStorage(){
  const data=new Map();
  return {getItem:key=>data.has(key)?data.get(key):null,setItem:(key,value)=>{data.set(key,String(value));},removeItem:key=>{data.delete(key);}};
}
const prop=predicate=>entries.find(item=>predicate(item.entry)).entry;

check('collecting, unlocking and switching survive a save and reload',()=>{
  const storage=memoryStorage();
  const manager=IdentityManager.createForTest('ZHANG',storage);
  assert.equal(collectionProgress(manager).found,0);
  // A key lock stays shut until the key has been picked up on another floor.
  const locker=prop(entry=>entry.puzzle==='locker17');
  assert.equal(inspectProp(locker,manager).type,'locked');
  assert.equal(explorePass(manager,'first_campus_4f','room_403'),false);
  const first=inspectProp(prop(entry=>entry.find==='note_1f_lost'),manager);
  assert.equal(first.type,'read');assert.equal(first.fresh,true);
  assert.equal(inspectProp(prop(entry=>entry.find==='note_1f_lost'),manager).fresh,false,'reading twice collects once');
  const opened=inspectProp(locker,manager);
  assert.equal(opened.type,'read');assert.equal(opened.find,'proof_habits');assert.equal(opened.solved,'locker17');
  // A code lock opens on the right four digits only.
  const safe=prop(entry=>entry.puzzle==='toolbox');
  assert.equal(inspectProp(safe,manager).type,'code');
  assert.equal(tryCode(manager,'toolbox','1234'),null);
  assert.equal(puzzleSolved(manager,'toolbox'),false);
  assert.equal(tryCode(manager,'toolbox','03-47').find,'proof_shutdown');
  setToggle(manager,'X3_LAMP',true);setToggle(manager,'X1_RADIO',true);setToggle(manager,'X1_RADIO',false);
  const before=JSON.stringify(exploreState(manager)),progress=collectionProgress(manager);
  assert.deepEqual([progress.found,progress.puzzlesSolved],[3,2]);

  const reloaded=new IdentityManager(storage,()=>.25);
  assert.equal(JSON.stringify(exploreState(reloaded)),before,'exploration state changed across reload');
  assert.deepEqual(collectionProgress(reloaded),progress);
  assert.ok(hasFind(reloaded,'proof_habits')&&puzzleSolved(reloaded,'locker17')&&toggleOn(reloaded,'X3_LAMP')&&!toggleOn(reloaded,'X1_RADIO'));
  assert.equal(explorePass(reloaded,'first_campus_4f','room_403'),true,'the ward pass comes with locker 17');
  assert.equal(explorePass(reloaded,'first_campus_4f','room_409'),false,'409 stays sealed');
  assert.equal(explorePass(reloaded,'second_campus_5f','room_504'),false,'504 stays with the story');
  assert.match(reloaded.runSave.evidence['explore:tally'].visibleText,/已收 3／\d+ 件，開過的鎖 2／5/);
  assert.equal(inspectProp(locker,reloaded).fresh,false);
  const journal=journalFinds(reloaded);
  assert.equal(journal.groups.reduce((sum,group)=>sum+group.items.length,0),3);
  assert.equal(journal.errands.filter(errand=>errand.solved).length,2);

  // A new shift starts empty but remembers what was ever read.
  reloaded.startNewRun({forceIdentity:'LI',restart:true});
  assert.equal(collectionProgress(reloaded).found,0);
  assert.equal(collectionProgress(reloaded).everSeen,3);
  assert.equal(journalFinds(reloaded).groups.reduce((sum,group)=>sum+group.remembered,0),3);
  assert.equal(new IdentityManager(storage,()=>.25).metaSave.exploreSeen.length,3);
});

check('the habit a body recognises is only shown late in the route',()=>{
  const manager=IdentityManager.createForTest('ZHOU');
  collectFind(manager,'note_1f_lost');
  assert.equal(echoReady(manager),false);
  const early=inspectProp(prop(entry=>entry.puzzle==='locker17'),manager).pages;
  assert.ok(!early.includes(PROOF_ECHOES.proof_habits.ZHOU));
  manager.runSave.currentRouteStep=manager.route.indexOf('B2');
  assert.equal(echoReady(manager),true);
  assert.ok(inspectProp(prop(entry=>entry.puzzle==='locker17'),manager).pages.includes(PROOF_ECHOES.proof_habits.ZHOU));
  assert.equal(collectFind(null,'note_1f_lost'),true,'no save: nothing throws');
});

check('guide lights choose the right way out and space themselves along a path',()=>{
  assert.equal(exitKind('first_campus_8f','second_campus_5f'),'BRIDGE_ACCESS');
  assert.equal(exitKind('first_campus_3f','second_campus_5f'),'lift');
  assert.equal(exitKind('skybridge','second_campus_2f'),'BRIDGE_SECOND');
  assert.equal(exitKind('skybridge','first_campus_4f'),'BRIDGE_FIRST');
  assert.equal(exitKind('second_campus_2f','first_campus_1f'),'BRIDGE_ACCESS');
  assert.equal(exitKind('second_campus_5f','second_campus_1f'),'lift');
  const marks=markersAlong([{x:0,z:0},{x:0,z:4},{x:6,z:4}]);
  assert.ok(marks.length>=5&&marks.length<=7);
  assert.ok(Math.abs(marks[0].z-1.4)<1e-6&&marks[0].x===0&&Math.abs(marks[0].yaw)<1e-6);
  const turned=marks.find(mark=>mark.x>0);
  assert.ok(Math.abs(turned.yaw-Math.PI/2)<1e-6&&turned.z===4);
  assert.equal(markersAlong([{x:0,z:0},{x:0,z:1.5}]).length,0,'nothing is drawn when the goal is a step away');
});

check('a save that holds retired finds still loads and counts only what exists',()=>{
  const storage=memoryStorage(),manager=IdentityManager.createForTest('LI',storage);
  manager.runSave.exploration={found:{note_1f_coin:1,proof_can:1,work_1f_reply:1},opened:{vending:1},toggles:{'seen:vending':1}};
  manager.metaSave.exploreSeen=['note_1f_coin','work_1f_reply'];manager.save();
  const reloaded=new IdentityManager(storage),progress=collectionProgress(reloaded),journal=journalFinds(reloaded);
  assert.deepEqual([progress.found,progress.everSeen,progress.puzzlesSolved],[1,1,0]);
  assert.deepEqual(journal.groups.flatMap(group=>group.items.map(item=>item.id)),['work_1f_reply']);
  assert.ok(!journal.errands.some(errand=>errand.id==='vending'));
  assert.equal(collectFind(reloaded,'note_1f_coin'),false);
  assert.deepEqual(findPages('note_1f_coin','LI'),[]);
});

// ── on the real floors ───────────────────────────────────────────────
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
const controller=new FPSController(camera,{addEventListener(){}},[],[],[]);
const router=new WorldRouter(scene,camera,controller);
const S=.25,NEVER_OPEN=/HILLSIDE|^room_[45]09$|duty_bathroom/;

function flood(spawn){
  const seen=new Map(),key=(i,j)=>i+','+j;
  controller.teleport(spawn[0],spawn[1],spawn[2]);
  const ok=(i,j)=>!controller.checkCollision(i*S,j*S)&&controller.supportedHeight(i*S,j*S)!==null;
  const i0=Math.round(spawn[0]/S),j0=Math.round(spawn[2]/S),queue=[[i0,j0]];
  seen.set(key(i0,j0),true);
  while(queue.length){
    const [i,j]=queue.pop();
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const k=key(i+a,j+b);
      if(seen.has(k)||Math.abs(i+a)>600||Math.abs(j+b)>600)continue;
      const free=ok(i+a,j+b);
      seen.set(k,free);
      if(free)queue.push([i+a,j+b]);
    }
  }
  const cells=[];
  for(const [k,free] of seen)if(free){const [i,j]=k.split(',').map(Number);cells.push([i*S,j*S]);}
  return cells;
}
const nearest=(cells,x,z)=>{let best=Infinity;for(const [cx,cz] of cells){const d=Math.hypot(cx-x,cz-z);if(d<best)best=d;}return best;};
function openDoors(zone){
  for(const [id,door] of Object.entries(zone.accessDoors||{}))if(!door.portal&&!NEVER_OPEN.test(id))door.setClosed?.(false);
  for(const [id,door] of Object.entries(zone.keyedDoors||{}))if(!NEVER_OPEN.test(id))door.setClosed?.(false);
  zone.setDutyDoorClosed?.(false);zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);zone.setAcuteGateClosed?.(false);
}
const worldOf=(item,out=new THREE.Vector3())=>item.isObject3D?item.getWorldPosition(out):item.position?out.set(item.position.x,item.position.y||1,item.position.z):null;

const disposed=new Set();
let previousGeometries=[];
for(const zoneId of ZONES){
  const zone=quiet(()=>router.loadZone(zoneId));
  scene.updateMatrixWorld(true);
  const leftBehind=previousGeometries.filter(geometry=>!disposed.has(geometry));
  const exploration=zone.exploration;
  const spawns=Object.values(WORLD_SPAWNS).filter(spawn=>spawn.zoneId===zoneId);
  const layout=EXPLORE_LAYOUT[zoneId];

  check(`${zoneId}: props are built, budgeted and released with the floor`,()=>{
    assert.ok(exploration?.group,'installExplorationProps did not run in loadZone');
    assert.equal(leftBehind.length,0,'the previous floor left exploration geometry undisposed');
    let meshes=0,triangles=0;
    exploration.group.traverse(object=>{
      if(!object.isMesh)return;
      meshes++;triangles+=object.geometry.attributes.position.count/3;
      assert.ok(!object.isLight);
    });
    assert.ok(meshes<60,`${meshes} draw calls`);
    assert.ok(triangles<12000,`${triangles} triangles`);
    let lights=0;exploration.group.traverse(object=>{if(object.isLight)lights++;});
    assert.equal(lights,0,'props must not add lights');
    assert.equal(exploration.props.length,layout.filter(isInteractive).length);
    for(const item of exploration.props){
      const data=item.mesh.userData;
      assert.equal(data.type,EXPLORE_TYPE);assert.ok(data.interactable&&data.label&&data.entry===item.entry);
      assert.ok(zone.interactables.includes(item.mesh));
      const box=new THREE.Box3().setFromObject(item.mesh);
      const wall=WALL_MODELS.includes(item.entry.model);
      if(wall)assert.ok(box.min.y>.9&&box.max.y<2.05,`${item.entry.id} hangs at ${box.min.y.toFixed(2)}..${box.max.y.toFixed(2)}`);
      else assert.ok(Math.abs(box.min.y)<.03&&box.max.y<2.1,`${item.entry.id} does not rest on the floor (${box.min.y.toFixed(2)})`);
    }
  });

  // Floors as the player finds them, with and without what this feature adds.
  openDoors(zone);
  const mine=new Set(exploration?.colliders||[]);
  const all=zone.colliders.slice();
  const withProps=flood(spawns[0].pos);
  controller.colliders=zone.colliders=all.filter(box=>!mine.has(box));
  const baseline=flood(spawns[0].pos);
  controller.colliders=zone.colliders=all;

  check(`${zoneId}: every prop can be walked up to and none blocks the route`,()=>{
    for(const spawn of spawns){
      controller.teleport(spawn.pos[0],spawn.pos[1],spawn.pos[2]);
      assert.ok(!controller.checkCollision(spawn.pos[0],spawn.pos[2]),`spawn at ${spawn.pos} is inside a collider`);
    }
    // Each new box may cost its footprint plus a body width around it, and no more:
    // a larger loss would mean a prop sealed off part of the floor.
    let budget=baseline.length*.01;
    for(const box of mine)budget+=((box.max.x-box.min.x)+.8)*((box.max.z-box.min.z)+.8)/(S*S);
    assert.ok(baseline.length-withProps.length<=budget,`walkable area fell from ${baseline.length} to ${withProps.length} cells (allowed ${Math.round(budget)})`);
    for(const entry of layout){
      const foot=propFootprint(entry);
      const front={x:entry.x+Math.sin(entry.yaw)*.7,z:entry.z+Math.cos(entry.yaw)*.7};
      const reach=Math.min(nearest(withProps,entry.x,entry.z),nearest(withProps,front.x,front.z));
      assert.ok(reach<=1.5,`${entry.id} is ${reach.toFixed(2)} m from the nearest walkable cell`);
      // A body fits squarely in front: a free cell within arm's reach of the spot 75 cm out.
      const stand={x:entry.x+Math.sin(entry.yaw)*.75,z:entry.z+Math.cos(entry.yaw)*.75};
      if(isInteractive(entry))assert.ok(nearest(withProps,stand.x,stand.z)<=.36,`${entry.id} has no standing room in front`);
      // Clear of every door leaf.
      for(const door of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})]){
        const c=door.closedBox?.getCenter(new THREE.Vector3());
        if(c)assert.ok(Math.hypot(c.x-foot.x,c.z-foot.z)>1.2,`${entry.id} crowds a door`);
      }
    }
    // Nothing that was reachable before is cut off now.
    const probe=new THREE.Vector3();
    for(const item of zone.interactables){
      if((item.userData||item).type===EXPLORE_TYPE||!worldOf(item,probe))continue;
      const was=nearest(baseline,probe.x,probe.z);
      if(was<=2)assert.ok(nearest(withProps,probe.x,probe.z)<=Math.max(2,was+.5),`${(item.userData||item).id} was reachable and is now ${nearest(withProps,probe.x,probe.z).toFixed(2)} m away`);
    }
  });

  check(`${zoneId}: props keep clear of the main-route interactables`,()=>{
    const box=new THREE.Box3(),other=new THREE.Box3(),point=new THREE.Vector3();
    for(const item of exploration.props){
      box.setFromObject(item.mesh).expandByScalar(.06);
      for(const target of zone.interactables){
        const data=target.userData||target;
        if(data.type===EXPLORE_TYPE||!worldOf(target,point))continue;
        if(target.isObject3D){
          other.setFromObject(target);
          if(other.isEmpty())other.setFromCenterAndSize(point,new THREE.Vector3(.1,.1,.1));
          // Sensors and floor-wide anchors are not things a prop can cover.
          const size=other.getSize(new THREE.Vector3());
          if(Math.max(size.x,size.z)>3)continue;
          assert.ok(!box.intersectsBox(other),`${item.entry.id} overlaps ${data.id}`);
        }else assert.ok(!box.containsPoint(point.setY((box.min.y+box.max.y)/2)),`${item.entry.id} sits on the anchor ${data.id}`);
      }
    }
  });

  check(`${zoneId}: nothing already on the walls or floor is covered, and each prop can be aimed at`,()=>{
    const others=[],size=new THREE.Vector3();
    zone.zoneGroup.traverse(object=>{
      if(!object.isMesh)return;
      for(let node=object;node;node=node.parent)if(node===exploration.group||node.visible===false)return;
      const bounds=new THREE.Box3().setFromObject(object);
      if(bounds.isEmpty())return;
      bounds.getSize(size);
      // Rooms themselves (walls, floors, ceilings) and flat floor marks are not "things".
      // A wall beside a new doorway can be a short one: it reaches from floor to ceiling.
      if(object.userData.wallpaper&&size.y>3)return;
      if(Math.max(size.x,size.z)>3||(size.y<.03&&bounds.min.y<.06)||bounds.min.y>2.3)return;
      others.push({object,bounds});
    });
    for(const entry of layout){
      const box=propBox(entry);
      box.getSize(size);
      box.expandByVector(new THREE.Vector3(size.x<.2?.04:-.02,-.02,size.z<.2?.04:-.02));
      const covered=others.find(other=>other.bounds.intersectsBox(box));
      assert.ok(!covered,`${entry.id} overlaps ${covered?.object.name||covered?.object.parent?.name||'existing art'}`);
    }
    for(const entry of layout.filter(isInteractive)){
      const fx=Math.sin(entry.yaw),fz=Math.cos(entry.yaw);
      const zone3=new THREE.Box3().setFromPoints([new THREE.Vector3(entry.x+fx*.45,.7,entry.z+fz*.45),new THREE.Vector3(entry.x+fx*1.25,1.6,entry.z+fz*1.25)])
        .expandByVector(new THREE.Vector3(Math.abs(fz)*.3,0,Math.abs(fx)*.3));
      const inWay=others.find(other=>other.object.material?.opacity>.5&&!other.object.material.transparent&&other.bounds.intersectsBox(zone3)&&
        !zone.colliders.some(box=>box.containsPoint(other.bounds.getCenter(new THREE.Vector3()).setY(Math.min(.5,box.max.y-.01)))));
      assert.ok(!inWay,`${entry.id} stands behind ${inWay?.object.name||inWay?.object.parent?.name||'existing art'}`);
    }
    for(const item of exploration.props){
      const {entry,mesh}=item;
      const eye=new THREE.Vector3(entry.x+Math.sin(entry.yaw)*.95,1.7,entry.z+Math.cos(entry.yaw)*.95);
      const box=new THREE.Box3().setFromObject(mesh),aim=new THREE.Vector3();
      let seen=false;
      for(const fx of [.5,.3,.7])for(const fy of [.5,.75,.25]){
        aim.set(box.min.x+(box.max.x-box.min.x)*fx,box.min.y+(box.max.y-box.min.y)*fy,box.min.z+(box.max.z-box.min.z)*fx);
        const hit=new THREE.Raycaster(eye,aim.sub(eye).normalize(),0,2.6).intersectObject(zone.zoneGroup,true).find(found=>{
          for(let node=found.object;node;node=node.parent)if(node.visible===false)return false;
          const material=found.object.material;
          return material&&material.visible!==false&&(!material.transparent||material.opacity>.3);
        });
        if(hit&&(hit.object===mesh||hit.object.parent===mesh)){seen=true;break;}
      }
      assert.ok(seen,`${entry.id} is hidden from the spot in front of it`);
    }
  });

  if(SOLID_FURNITURE[zoneId])check(`${zoneId}: the furniture players used to walk through is solid`,()=>{
    assert.ok(exploration.furniture.length>=1);
    controller.position.y=1.7;
    for(const box of exploration.furniture){
      const c=box.getCenter(new THREE.Vector3());
      assert.ok(controller.checkCollision(c.x,c.z),`furniture at ${c.x.toFixed(2)},${c.z.toFixed(2)} is still walk-through`);
      assert.ok(box.max.y<=1.0,'a low box must not hide what stands behind it');
    }
  });

  previousGeometries=[];
  exploration?.group?.traverse(object=>{
    if(!object.isMesh)return;
    // Leaves are drawn once and kept for every floor (NightFurnishings.js); only what a floor owns has to go.
    if(object.name.startsWith('Greenery_')||object.name==='Garden_Foliage'){assert.ok(object.geometry.userData.sharedAsset,'a plant with leaves of its own');return;}
    previousGeometries.push(object.geometry);
    object.geometry.addEventListener('dispose',()=>disposed.add(object.geometry));
  });
}
quiet(()=>router.loadZone('first_campus_3f'));
check('the last floor visited is released too',()=>{
  assert.equal(previousGeometries.filter(geometry=>!disposed.has(geometry)).length,0);
});
check('the story-only copy of the second-campus ward carries no exploration props',()=>{
  const zone=quiet(()=>router.loadZone('second_campus_4f_story'));
  assert.equal(zone.exploration.props.length,0);
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed?1:0);
