// The fifth and the seventh floor of the first campus: on the plan of the fourth, every room to be walked
// into, everything that can be read or pressed within reach, and two stories that can be worked out from
// what stands there. Nothing of it is needed to hand over. node scripts/test-upper-floors.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{CORE_ORIGINS}=await import('../src/world/shared/VerticalCore.js'),{SKELETON}=await import('../src/world/zones/FirstCampusUpper.js');
const U=await import('../src/story/UpperFloors.js'),{IdentityManager}=await import('../src/core/IdentityManager.js'),{CANDIDATES,STAFF}=await import('../src/story/CaseNotes.js'),{caseStatus}=await import('../src/story/CaseStatus.js'),{showWings}=await import('../src/world/shared/FloorWings.js');
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),V=THREE.Vector3;
const load=id=>{const zone=router.loadZone(id);for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);scene.updateMatrixWorld(true);return zone;};
const solidAt=(x,z)=>router.activeZoneInstance.colliders.some(b=>b?.isBox3&&!b.isEmpty()&&b.max.y-b.min.y>1.9&&x>b.min.x&&x<b.max.x&&z>b.min.z&&z<b.max.z);

// ---- one plan --------------------------------------------------------------------------------------
const [hx0,hz0,hx1]=SKELETON.hall,[bx0,bz0,bx1]=SKELETON.box;
const plan=id=>{
  load(id);const seen=[];
  // The corridor walls, the glass box and the gate, sampled where no floor has a door.
  for(const [x,z] of [[hx0,-1],[hx0,-6.4],[hx1,-7.2],[hx1,-15.4],[-6.5,hz0],[2.6,hz0],[bx0,-3],[bx0,-7],[bx1,-3],[bx1,-7],[0,bz0],[-3,0],[3,0],[-5,2],[5,2]])seen.push(solidAt(x,z));
  for(const [x,z] of [[-6.3,-4],[-6.3,-12],[0,-12.4],[5.8,-4],[5.8,-12],[0,1],[0,-1],[4,-9.6],[6,1]])seen.push(c.checkCollision(x,z)?'shut':'open');
  return seen;
};
assert.deepEqual(['first_campus_4f','first_campus_5f','first_campus_7f'].map(id=>CORE_ORIGINS[id]),[[0,6],[0,6],[0,6]],'one lift shaft');
const fourth=plan('first_campus_4f');assert(fourth.slice(0,15).every(Boolean),'the fourth floor itself: '+fourth);
for(const id of ['first_campus_5f','first_campus_7f'])assert.deepEqual(plan(id),fourth,id+' has another plan than the fourth floor');

// ---- every room, everything in it -------------------------------------------------------------------
const wanted={first_campus_5f:['board','chair','tag','schedule','check'],first_campus_7f:['rules','gallery','stand']};let rooms=0,things=0;
for(const [zoneId,ids] of Object.entries(wanted)){
  const zone=load(zoneId);assert.deepEqual(zone.wingConflicts||[],[]);
  const s=.25,key=(i,j)=>i+','+j,start=[Math.round(c.position.x/s),Math.round(c.position.z/s)],seen=new Set([key(...start)]),queue=[start];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(seen.has(k)||c.checkCollision((i+a)*s,(j+b)*s)||c.supportedHeight((i+a)*s,(j+b)*s)===null)continue;seen.add(k);queue.push([i+a,j+b]);}}
  const spots=[...seen].map(k=>k.split(',').map(n=>n*s));
  assert(spots.every(([x,z])=>x>-16&&x<16&&z>-23&&z<11),'one can walk out of '+zoneId);
  for(const wing of zone.wings){
    const [x1,z1,x2,z2]=wing.rect,inside=spots.filter(([x,z])=>x>x1&&x<x2&&z>z1&&z<z2).length*s*s,area=(x2-x1)*(z2-z1);
    assert(inside>area*.22,`${wing.name}: only ${inside.toFixed(1)} of ${area.toFixed(1)} square metres can be walked on`);rooms++;
    // Nobody looks through a wall that belongs to the room next door.
    const eye=new V(wing.point[0],1.7,wing.point[2]);showWings(zone,eye);assert(wing.group.visible,wing.name);
    if(!wing.open)for(let i=0;i<24;i++){const a=i/24*Math.PI*2,way=new V(Math.sin(a),.12,Math.cos(a)).normalize(),hit=new THREE.Raycaster(eye,way,0,30).intersectObject(zone.zoneGroup,true).find(h=>{for(let n=h.object;n;n=n.parent)if(!n.visible)return false;return h.object.isMesh;});assert(hit,`${wing.name}: there is nothing at ${Math.round(a*57)} degrees`);}
  }
  for(const w of zone.wings)w.group.visible=true;
  const stories=zone.interactables.filter(o=>/^upper_/.test(o.userData?.type||''));
  assert.deepEqual(stories.filter(o=>o.userData.type==='upper_find').map(o=>o.userData.find).sort(),[...ids].sort());
  if(zoneId==='first_campus_7f'){assert.deepEqual(stories.filter(o=>o.userData.type==='upper_bed').map(o=>o.userData.bed).sort(),[...U.BEDS].sort());assert.equal(stories.filter(o=>o.userData.type==='upper_cards').length,1);}
  for(const thing of stories){
    const box=new THREE.Box3().setFromObject(thing),aims=[[.5,.5,.5],[.5,.92,.5],[.3,.7,.5],[.7,.7,.5],[.5,.7,.2],[.5,.7,.8]].map(([a,b,d])=>new V(box.min.x+(box.max.x-box.min.x)*a,box.min.y+(box.max.y-box.min.y)*b,box.min.z+(box.max.z-box.min.z)*d));
    const from=spots.filter(([x,z])=>aims.some(aim=>{const eye=new V(x,1.7,z),way=aim.clone().sub(eye),far=way.length();if(far>2.3)return false;
      let hit=new THREE.Raycaster(eye,way.normalize(),0,far+.3).intersectObject(zone.zoneGroup,true).find(h=>h.object.isMesh&&h.object.visible&&h.object.material.visible!==false&&!(h.object.material.opacity<.3))?.object;while(hit&&hit!==thing)hit=hit.parent;return hit===thing;})).length;
    assert(from>=3,`${thing.userData.id} can be pressed from ${from} places`);assert([...thing.userData.label].length<=14,thing.userData.label);things++;
  }
}

// ---- what it says -----------------------------------------------------------------------------------
let json=null;const store={getItem:()=>json,setItem:(_,v)=>{json=v;}},shift=role=>{json=null;return IdentityManager.createForTest(role,store);};
const doc=readFileSync(new URL('../../docs/narrative-v3/shared.md',import.meta.url),'utf8'),strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];
const names=[...new Set([...CANDIDATES.map(p=>p.name),...STAFF])];
for(const text of [...strings(U.FINDS.map(({title,label,learn,pages})=>({title,label,learn,pages}))),...strings(U.BED_SIGNS),...strings(U.UPPER_TEXT)]){
  for(const name of names)assert(!text.includes(name),'a whole name in: '+text);assert.doesNotMatch(text,/任務|玩家|通關|支線/);
  for(const line of text.split('\n'))if(line&&!/[{}]/.test(line)){assert([...line].length<=62,line);assert(doc.includes(line),'not in the document: '+line);}
}
for(const role of U.BEDS){
  // Fifth floor: three things, each leading to the next, and only then what they come to.
  const m=shift(role),before=JSON.stringify(caseStatus(m)),lead=()=>U.upperLead('first_campus_5f',m.runSave),L=U.UPPER_TEXT.leads;
  assert.equal(lead(),L.board);assert.equal(U.keepFind(m,'board'),'new');assert.equal(U.keepFind(m,'board'),null,'filed once');assert.equal(lead(),L.chair);
  assert.equal(U.keepFind(m,'chair'),'new');assert.equal(lead(),L.tag);assert.equal(U.keepFind(m,'tag'),'together');assert(U.keepTogether(m));assert.equal(lead(),L.schedule);U.keepFind(m,'schedule');assert.equal(lead(),'');
  const other=shift(role);for(const id of ['tag','board'])assert.equal(U.keepFind(other,id),'new');assert.equal(U.keepFind(other,'chair'),'together','in any order');
  // The checking sheet follows what the hospital calls the player.
  const sheet=shift(role);assert.match(U.pagesOf('check',sheet)[1],/姓名欄是空的/);sheet.runSave.orders={o1:'refused',o2:'refused',o3:'refused'};assert.match(U.pagesOf('check',sheet)[1],/值班醫師/);
  // Seventh floor: the rules and what lies at the beds settle all four, and nothing is said before.
  const r=shift(role),up=()=>U.upperLead('first_campus_7f',r.runSave);assert.equal(up(),L.rules);U.keepFind(r,'rules');assert.equal(up(),L.box);
  for(const id of U.BEDS){assert(U.seeBed(r,id));assert(!U.seeBed(r,id));}
  assert.equal(U.judgeBeds({ZHANG:'ZHANG'}).ok,false);const wrong=U.judgeBeds({ZHANG:'LI',LI:'ZHANG',ZHOU:'ZHOU',CHEN:'CHEN'});assert.equal(wrong.right,2);assert.match(wrong.line,/放對了兩張/);
  assert.match(U.judgeBeds({ZHANG:'LI',LI:'ZHANG',ZHOU:'CHEN',CHEN:'ZHOU'}).line,/一張都沒有對上/);assert(U.judgeBeds({ZHANG:'ZHANG',LI:'LI',ZHOU:'ZHOU',CHEN:'CHEN'}).ok);
  const pages=U.homePages(r);assert.equal(pages.length,5);assert.equal(pages.at(-1).text,U.UPPER_TEXT.mine[role]);assert(U.keepHome(r));assert.equal(up(),L.gallery);U.keepFind(r,'gallery');assert.equal(up(),'');
  assert.equal(JSON.stringify(caseStatus(m)),before,'no evidence for 04:09');
}
const rules=U.FIND_BY_ID.rules.pages.join('\n');for(const [id,word] of [['ZHANG',/鬧鐘/],['LI',/字條/],['ZHOU',/照片/],['CHEN',/十分鐘/]]){
  assert.match(rules,word);const own=rules.split('\n').find(line=>word.test(line)&&line.includes(U.SURNAMES[id]));assert(own,id+' has a rule of his own');
  assert.match(U.BED_SIGNS[id].see,word,id+': the bed shows what the rule says');for(const other of U.BEDS)if(other!==id)assert.doesNotMatch(U.BED_SIGNS[other].see,word,'only one bed fits');
}
console.log=say;console.log(`PASS the plan of the fourth floor twice more, ${rooms} rooms, ${things} things to press, two stories that can be worked out`);process.exit(0);
