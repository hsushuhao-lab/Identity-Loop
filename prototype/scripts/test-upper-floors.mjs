// The fifth and the seventh floor of the first campus. What the ward on the fourth floor has round its lifts they have
// in the same place, a door on the left, a door on the right, and the outline of the whole is one. The rest is two
// buildings of their own: three departments with a door each on the lift hall, and a home where nothing is shut. Every room can be walked into without squeezing, the
// larger ones can be left by a second way, everything that can be read or pressed is within reach, and two stories
// can be worked out from what stands there. Nothing of it is needed to hand over.
// node scripts/test-upper-floors.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{CORE_ORIGINS}=await import('../src/world/shared/VerticalCore.js'),{BESIDE,OUTLINE,SKELETON}=await import('../src/world/shared/FloorSkeleton.js');
const U=await import('../src/story/UpperFloors.js'),{IdentityManager}=await import('../src/core/IdentityManager.js'),{CANDIDATES,STAFF}=await import('../src/story/CaseNotes.js'),{caseStatus}=await import('../src/story/CaseStatus.js'),{showWings}=await import('../src/world/shared/FloorWings.js');
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c),V=THREE.Vector3,B=THREE.Box3;
const load=id=>{const zone=router.loadZone(id);for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);scene.updateMatrixWorld(true);return zone;};
const solidAt=(x,z)=>router.activeZoneInstance.colliders.some(b=>b?.isBox3&&!b.isEmpty()&&b.max.y-b.min.y>1.9&&x>b.min.x&&x<b.max.x&&z>b.min.z&&z<b.max.z);
const FIVE='first_campus_5f',SEVEN='first_campus_7f';

// ---- what all floors share -------------------------------------------------------------------------------
// The lifts; the door of the duty room on the left and of the pantry on the right of them, and how far those two rooms
// go; the outline of the whole storey. Only the ward has two locked doors and a corridor behind them.
const [hx0,hz0,hx1]=SKELETON.hall,[bx0,bz0,bx1]=SKELETON.box;
const measure=id=>{
  const zone=load(id),box=new B(),floors=zone.walkables.map(m=>new B().setFromObject(m));let area=0;for(const f of floors)box.union(f);
  for(let x=box.min.x+.125;x<box.max.x;x+=.25)for(let z=box.min.z+.125;z<box.max.z;z+=.25)if(floors.some(f=>x>f.min.x&&x<f.max.x&&z>f.min.z&&z<f.max.z))area+=.0625;
  const door=x=>{let a=null,b=null;for(let z=2.2;z<9.8;z+=.05)if(!solidAt(x,z)){a??=z;b=z;}return a===null?null:(a+b)/2;};
  const covers=([x1,z1,x2,z2])=>{for(let x=x1+.35;x<x2-.2;x+=.4)for(let z=z1+.35;z<z2-.2;z+=.4)if(!floors.some(f=>x>f.min.x&&x<f.max.x&&z>f.min.z&&z<f.max.z))return false;return true;};
  return {outline:[box.min.x,box.min.z,box.max.x,box.max.z],area,west:door(-8),east:door(8.1),rooms:Object.values(BESIDE).map(covers),
    // Straight on from the lifts, and across: walls or not.
    ahead:[[0,8],[0,5],[0,3],[0,2],[0,1],[-6.4,2],[-5,2],[-3,2],[3,2],[5,2],[6.4,2]].map(([x,z])=>solidAt(x,z)||c.checkCollision(x,z)?'shut':'open')};
};
assert.deepEqual(['first_campus_4f',FIVE,SEVEN].map(id=>CORE_ORIGINS[id]),[[0,6],[0,6],[0,6]],'one lift shaft');
const fourth=measure('first_campus_4f'),text=v=>v.map(n=>n.toFixed(1)).join(', ');
fourth.outline.forEach((v,i)=>assert(Math.abs(v-OUTLINE[i])<.15,'the fourth floor itself: '+text(fourth.outline)));assert(fourth.rooms.every(Boolean)&&fourth.west&&fourth.east,'its duty room and its pantry');
assert(fourth.ahead.slice(5).every(v=>v==='shut'),'the ward keeps its wall and its gate');
for(const id of [FIVE,SEVEN]){
  const here=measure(id);here.outline.forEach((v,i)=>assert(Math.abs(v-OUTLINE[i])<.65,`${id} is another size than the fourth floor: ${text(here.outline)} and ${text(OUTLINE)}`));
  for(const side of ['west','east'])assert(Math.abs(here[side]-fourth[side])<.12,`${id}: the ${side} door of the lift hall is at ${here[side]?.toFixed(2)}, on the fourth floor at ${fourth[side].toFixed(2)}`);
  assert(here.rooms.every(Boolean),`${id}: no room over the ${here.rooms[0]?'pantry':'duty room'} of the fourth floor`);
  assert(here.ahead.every(v=>v==='open'),`${id}: something shuts the lift hall off: ${here.ahead}`);
  assert(Math.abs(here.area/fourth.area-1)<.12,`${id}: ${here.area.toFixed(0)} m² of floor, the fourth floor has ${fourth.area.toFixed(0)}`);
}
// ---- and what they do not share ---------------------------------------------------------------------------
const walls=id=>{load(id);const set=[];for(let x=hx0+.25;x<hx1;x+=.5)for(let z=hz0+.25;z<0;z+=.5)set.push(solidAt(x,z)||solidAt(x+.2,z)||solidAt(x,z+.2)?1:0);return set;};
const apart=(a,b)=>{const either=a.filter((v,i)=>v||b[i]).length;return a.filter((v,i)=>v!==b[i]).length/either;};
const plans=['first_campus_4f',FIVE,SEVEN].map(walls);for(const [i,j] of [[0,1],[0,2],[1,2]])assert(apart(plans[i],plans[j])>.6,`floors ${[4,5,7][i]} and ${[4,5,7][j]} have ${((1-apart(plans[i],plans[j]))*100).toFixed(0)} % of their walls in common`);
for(const id of [FIVE,SEVEN]){load(id);assert(![[bx0,-3],[bx0,-7],[bx1,-3],[bx1,-7],[0,bz0],[-3,0],[3,0]].every(([x,z])=>solidAt(x,z)),id+' still has the glass box with a corridor round it');}

// ---- every room, everything in it ---------------------------------------------------------------------------
const wanted={[FIVE]:['board','chair','tag','schedule','check','vigil','rounds','visit'],[SEVEN]:['rules','night','gallery','stand']};let rooms=0,things=0;
const NAMES={[FIVE]:['更衣間','手術準備區','刷手區','第一手術室','第二手術室','器械室','恢復室','加護病房','洗腎室','洗腎等候區','洗腎準備區','水處理室','洗腎報到處','會談室','器材室','被服間','家屬休息室'],[SEVEN]:['七樓配膳間','交誼廳','701 住房','702 住房','703 住房','704 住房','助浴室','洗衣間','照護練習室','露台花園','活動室','照服員值班室','家屬陪宿室','佛堂']};
// Small rooms with one door. Everything else has to have another way out: somebody is being hunted here.
const ONE_DOOR=['第一手術室','水處理室','701 住房','702 住房','703 住房','704 住房','照護練習室','會談室'];
for(const [zoneId,ids] of Object.entries(wanted)){
  const zone=load(zoneId),chairs=[];assert.deepEqual(zone.wingConflicts||[],[]);zone.zoneGroup.traverse(o=>{if(o.name==='Wing_TeaChair')chairs.push(o);}); // before the furniture is drawn together
 assert.deepEqual(zone.wings.map(w=>w.name),NAMES[zoneId]);
  const s=.25,key=(i,j)=>i+','+j,start=[Math.round(c.position.x/s),Math.round(c.position.z/s)];
  const flood=stop=>{const seen=new Set([key(...start)]),queue=[start];while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(seen.has(k)||stop((i+a)*s,(j+b)*s)||c.supportedHeight((i+a)*s,(j+b)*s)===null)continue;seen.add(k);queue.push([i+a,j+b]);}}return seen;};
  const seen=flood((x,z)=>c.checkCollision(x,z)),spots=[...seen].map(k=>k.split(',').map(n=>n*s));
  assert(spots.every(([x,z])=>x>-16&&x<32&&z>-23&&z<11),'one can walk out of '+zoneId);
  // Fifty-eight centimetres to either side, from the lift, through every door, to the middle of every room.
  const boxes=zone.colliders.filter(b=>b?.isBox3&&!b.isEmpty()&&b.min.y<1.7&&b.max.y>.36),near=(x,z,r)=>boxes.some(b=>Math.hypot(Math.max(b.min.x-x,0,x-b.max.x),Math.max(b.min.z-z,0,z-b.max.z))<r),has=(set,[x,,z])=>[-1,0,1].some(a=>[-1,0,1].some(b=>set.has(key(Math.round(x/s)+a,Math.round(z/s)+b))));
  {const t=.1,at=(x,z)=>Math.round(x/t)+','+Math.round(z/t),known=new Set([at(0,7.5)]),queue=[[0,7.5]];while(queue.length){const [x,z]=queue.pop();for(const [a,b] of [[t,0],[-t,0],[0,t],[0,-t]]){const k=at(x+a,z+b);if(known.has(k)||near(x+a,z+b,.58)||c.supportedHeight(x+a,z+b)===null)continue;known.add(k);queue.push([x+a,z+b]);}}
    for(const wing of zone.wings)assert(known.has(at(wing.point[0],wing.point[2])),`${wing.name}: the way there is narrower than 1.16 m`);}
  // Shut any one doorway of the floor: who is locked in?
  for(const wing of zone.wings)for(const o of wing.openings){
    const along=o.axis==='x',shut=flood((x,z)=>Math.abs((along?z:x)-o.at)<.3&&Math.abs((along?x:z)-o.center)<o.width/2+.1||c.checkCollision(x,z));
    for(const w of zone.wings)if(!has(shut,w.point))assert(ONE_DOOR.includes(w.name),`${w.name} has only the door of ${wing.name}`);
  }
  for(const wing of zone.wings){
    const [x1,z1,x2,z2]=wing.rect,inside=spots.filter(([x,z])=>x>x1&&x<x2&&z>z1&&z<z2).length*s*s,area=(x2-x1)*(z2-z1);if(ONE_DOOR.includes(wing.name))assert(area<34,wing.name+' is large and has one door');
    assert(inside>area*.28,`${wing.name}: only ${inside.toFixed(1)} of ${area.toFixed(1)} square metres can be walked on`);rooms++;
    // No bare hall: from nowhere in it is everything farther than an arm and a half and a step.
    let bare=0;for(const [x,z] of spots)if(x>x1&&x<x2&&z>z1&&z<z2&&!near(x,z,2.05))bare++;assert(bare*s*s<area*.05,`${wing.name}: ${(bare*s*s).toFixed(1)} square metres of bare floor`);
    // Nobody looks through a wall that belongs to the room next door.
    const eye=new V(wing.point[0],1.7,wing.point[2]);showWings(zone,eye);assert(wing.group.visible,wing.name);
    if(!wing.open)for(let i=0;i<24;i++){const a=i/24*Math.PI*2,way=new V(Math.sin(a),.12,Math.cos(a)).normalize(),hit=new THREE.Raycaster(eye,way,0,30).intersectObject(zone.zoneGroup,true).find(h=>{for(let n=h.object;n;n=n.parent)if(!n.visible)return false;return h.object.isMesh;});assert(hit,`${wing.name}: there is nothing at ${Math.round(a*57)} degrees`);}
  }
  // From the cross corridor and through every doorway the room behind is there to be seen, never a hole.
  for(const wing of zone.wings)for(const o of wing.openings){showWings(zone,{x:o.corridor[0],y:1.7,z:o.corridor[2]});assert(wing.group.visible,wing.name+' is not drawn from its own door');showWings(zone,{x:o.door[0],y:1.7,z:o.door[2]});assert(wing.group.visible);}
  for(const w of zone.wings)w.group.visible=true;
  const stories=zone.interactables.filter(o=>/^upper_/.test(o.userData?.type||''));
  assert.deepEqual(stories.filter(o=>o.userData.type==='upper_find').map(o=>o.userData.find).sort(),[...ids].sort());
  if(zoneId===SEVEN){assert.deepEqual(stories.filter(o=>o.userData.type==='upper_bed').map(o=>o.userData.bed).sort(),[...U.BEDS].sort());assert.equal(stories.filter(o=>o.userData.type==='upper_cards').length,1);}
  for(const thing of stories){
    const box=new B().setFromObject(thing),aims=[[.5,.5,.5],[.5,.92,.5],[.3,.7,.5],[.7,.7,.5],[.5,.7,.2],[.5,.7,.8]].map(([a,b,d])=>new V(box.min.x+(box.max.x-box.min.x)*a,box.min.y+(box.max.y-box.min.y)*b,box.min.z+(box.max.z-box.min.z)*d));
    const from=spots.filter(([x,z])=>aims.some(aim=>{const eye=new V(x,1.7,z),way=aim.clone().sub(eye),far=way.length();if(far>2.3)return false;
      let hit=new THREE.Raycaster(eye,way.normalize(),0,far+.3).intersectObject(zone.zoneGroup,true).find(h=>h.object.isMesh&&h.object.visible&&(h.object===thing||h.object.material.visible!==false&&!(h.object.material.opacity<.3)))?.object;while(hit&&hit!==thing)hit=hit.parent;return hit===thing;})).length;
    assert(from>=3,`${thing.userData.id} can be pressed from ${from} places`);assert([...thing.userData.label].length<=14,thing.userData.label);things++;
  }
  if(zoneId===FIVE){
    // Three departments, three doors on the lift hall, each with its name over it: from the lifts one is at any of them without going through another.
    const wingOf=id=>zone.wings.find(w=>w.id===id),hall=(x,z)=>x>-8&&x<8.3&&z>-.2&&z<10,start5=flood((x,z)=>!hall(x,z)||c.checkCollision(x,z));
    for(const id of ['5f_change','5f_icu','5f_reception']){const door=wingOf(id).openings.find(o=>hall(o.corridor[0],o.corridor[2]));assert(door,id+' has no door on the lift hall');assert(has(start5,door.corridor),id+' cannot be reached straight from the lifts');assert(wingOf(id).group.getObjectByName('WingSign'),id+' has no name over its door');}
    // Over the duty room one changes for the theatres, over the pantry one is received for the dialysis.
    for(const [id,[x1,z1,x2,z2]] of [['5f_change',BESIDE.west],['5f_reception',BESIDE.east]]){const r=wingOf(id).rect,mx=(x1+x2)/2,mz=(z1+z2)/2;assert(mx>r[0]&&mx<r[2]&&mz>r[1]&&mz<r[3],id+' is not over the room of the fourth floor');}
    // Changing room, preparation, the taps, the theatres, recovery, and through the electric door into the intensive care: never by way of the lift hall.
    const order=['5f_change','5f_prep','5f_scrub','5f_or1','5f_or2','5f_recovery','5f_icu'],inner=(from,to)=>{const at=wingOf(from).point,seen=new Set([key(Math.round(at[0]/s),Math.round(at[2]/s))]),queue=[[Math.round(at[0]/s),Math.round(at[2]/s)]];while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(seen.has(k)||hall((i+a)*s,(j+b)*s)||c.checkCollision((i+a)*s,(j+b)*s)||c.supportedHeight((i+a)*s,(j+b)*s)===null)continue;seen.add(k);queue.push([i+a,j+b]);}}return has(seen,wingOf(to).point);};
    for(let i=1;i<order.length;i++)assert(inner(order[i-1],order[i]),`no way from ${order[i-1]} to ${order[i]} inside`);
    assert(inner('5f_reception','5f_dialysis')&&inner('5f_dialysis','5f_icu'),'no way from the dialysis to the intensive care inside');
    const door=zone.electricDoor,[ex,ez]=[door?.root.position.x,door?.root.position.z],rec=wingOf('5f_recovery').rect,icu=wingOf('5f_icu').rect;assert(door&&ex>rec[2]-.2&&ex<icu[0]+.2&&ez>rec[1]&&ez<rec[3],'the electric door is not between recovery and intensive care');
    const at=zone.wings.filter(w=>['5f_prep','5f_icu','5f_dialysis'].includes(w.id)).map(w=>w.rect);for(const [i,j] of [[0,1],[1,2],[0,2]])assert(at[i][2]<=at[j][0]+.01,'two departments share their ground');
    // The hall goes on to the outer wall, and the relatives have one door to it and one to the reception.
    const seats=wingOf('5f_windows').rect,lounge=wingOf('5f_lounge');assert(Math.abs(wingOf('5f_dialysis').rect[2]-seats[0])<.02&&seats[2]>31.2&&lounge.rect[2]>31.2,'something is left between the dialysis and the outer wall');
    assert(inner('5f_reception','5f_lounge')&&inner('5f_lounge','5f_dialysis')&&inner('5f_dialysis','5f_windows'));for(const o of lounge.openings)assert(has(seen,o.door)&&has(seen,o.corridor));
    // Through every pane of the outer wall there is the night, however one stands before it, and none of it hangs in a room.
    const night=zone.zoneGroup.getObjectByName('WingNight'),panes=[];zone.zoneGroup.traverse(m=>{if(m.name==='WingPane'&&m.getWorldPosition(new V()).x>31.4)panes.push(m);});assert(night&&panes.length>=7,panes.length+' windows to the east');
    assert(new B().setFromObject(night).min.x>31.6,'the night hangs in a room');const sill=new V();
    for(const m of panes){const box=new B().setFromObject(m);for(const back of [.5,2,6])for(const side of [-3,0,3])for(const u of [.1,.5,.9])for(const h of [.04,.96]){
      const eye=new V(31.3-back,1.7,(box.min.z+box.max.z)/2+side);sill.set(31.51,box.min.y+(box.max.y-box.min.y)*h,box.min.z+(box.max.z-box.min.z)*u);
      assert(new THREE.Raycaster(eye,sill.sub(eye).normalize(),0,90).intersectObject(night).length,`nothing outside the window at ${u} from ${eye.toArray().map(v=>v.toFixed(1))}`);
    }}
    // The bed that is kept is made and watched; the other five are not. The post repeats it.
    assert(zone.zoneGroup.getObjectByName('Upper_SixthScreen'));assert(zone.zoneGroup.getObjectByName('Upper_PostScreen_6'));assert.equal(zone.zoneGroup.getObjectByName('Upper_PostScreens').geometry.attributes.position.count,20,'five more screens, nothing on them');
  }else{
    // Two beds to a room; the four without a name are in the two rooms at the back. The chairs look at the lifts.
    const room=id=>zone.wings.find(w=>w.id===id).rect,of=thing=>{const p=thing.getWorldPosition(new V());return ['7f_702','7f_703'].find(id=>{const [a,b,d,e]=room(id);return p.x>a&&p.x<d&&p.z>b&&p.z<e;});};
    assert.deepEqual(U.BEDS.map(id=>of(stories.find(o=>o.userData.bed===id))),['7f_702','7f_702','7f_703','7f_703']);for(const id of U.BEDS)assert(U.BED_SIGNS[id].label.includes(of(stories.find(o=>o.userData.bed===id)).slice(3)),id);
    assert.equal(chairs.length,4);assert(chairs.every(o=>Math.abs(o.rotation.y)<.01&&o.position.z<-4));
  }
}

// ---- what it says -----------------------------------------------------------------------------------------------
let json=null;const store={getItem:()=>json,setItem:(_,v)=>{json=v;}},shift=role=>{json=null;return IdentityManager.createForTest(role,store);};
const doc=readFileSync(new URL('../../docs/narrative-v3/shared.md',import.meta.url),'utf8'),strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];
const names=[...new Set([...CANDIDATES.map(p=>p.name),...STAFF])],ROLES=CANDIDATES.map(p=>p.id||p.identity).filter(Boolean);
for(const text of [...strings(U.FINDS.map(({title,label,learn,pages})=>({title,label,learn,pages}))),...strings(U.BED_SIGNS),...strings(U.UPPER_TEXT)]){
  for(const name of names)assert(!text.includes(name),'a whole name in: '+text);assert.doesNotMatch(text,/任務|玩家|通關|支線|宿舍|寢室/);
  for(const line of text.split('\n'))if(line&&!/[{}]/.test(line)){assert([...line].length<=62,line);assert(doc.includes(line),'not in the document: '+line);}
}
const moments=['UpperMoments','FifthRooms','DialysisUnit','SeventhRooms','SeventhDining','SeventhHall'].map(n=>readFileSync(new URL(`../src/art/${n}.js`,import.meta.url),'utf8')).join('\n');for(const [,label,...lines] of moments.matchAll(/label:'([^']+)'.*?say:\['([^']+)','([^']+)'\]/g))for(const line of [label,...lines])assert(doc.includes(line),'not in the document: '+line);
// The residents have their own names: none of the staff's, none of the patients on the dialysis board.
for(const n of Object.values(U.SURNAMES))assert(!names.some(name=>name.startsWith(n)),n+' is somebody else already');assert.equal(new Set(Object.values(U.SURNAMES)).size,4);
const roles=['ZHANG','LI','ZHOU','CHEN'];assert.deepEqual(Object.keys(U.UPPER_TEXT.mine).sort(),[...roles].sort());
for(const role of roles){
  // Fifth floor: three things, each leading to the next, and only then what they come to; then the theatre and the bed it left behind.
  const m=shift(role),before=JSON.stringify(caseStatus(m)),lead=()=>U.upperLead(FIVE,m.runSave),L=U.UPPER_TEXT.leads;
  assert.equal(lead(),L.board);assert.equal(U.keepFind(m,'board'),'new');assert.equal(U.keepFind(m,'board'),null,'filed once');assert.equal(lead(),L.chair);
  assert.equal(U.keepFind(m,'chair'),'new');assert.equal(lead(),L.tag);assert.equal(U.keepFind(m,'tag'),'together');assert(U.keepTogether(m));assert.equal(lead(),L.schedule);
  for(const [id,next] of [['schedule',L.vigil],['vigil',L.rounds],['rounds','']]){assert.equal(U.keepFind(m,id),'new');assert.equal(lead(),next);}
  const other=shift(role);for(const id of ['tag','board'])assert.equal(U.keepFind(other,id),'new');assert.equal(U.keepFind(other,'chair'),'together','in any order');
  // The checking sheet follows what the hospital calls the player.
  const sheet=shift(role);assert.match(U.pagesOf('check',sheet)[1],/姓名欄是空的/);sheet.runSave.orders={o1:'refused',o2:'refused',o3:'refused'};assert.match(U.pagesOf('check',sheet)[1],/值班醫師/);
  // Seventh floor: the sheet in the passage and what lies at the beds settle all four, and nothing is said before.
  const r=shift(role),up=()=>U.upperLead(SEVEN,r.runSave);assert.equal(up(),L.rules);U.keepFind(r,'rules');assert.equal(up(),L.box);
  for(const id of U.BEDS){assert(U.seeBed(r,id));assert(!U.seeBed(r,id));}
  const [a,b,d,e]=U.BEDS,right={[a]:a,[b]:b,[d]:d,[e]:e};
  assert.equal(U.judgeBeds({[a]:a}).ok,false);const wrong=U.judgeBeds({[a]:b,[b]:a,[d]:d,[e]:e});assert.equal(wrong.right,2);assert.match(wrong.line,/放對了兩張/);
  assert.match(U.judgeBeds({[a]:b,[b]:a,[d]:e,[e]:d}).line,/一張都沒有對上/);assert(U.judgeBeds(right).ok);
  const pages=U.homePages(r);assert.equal(pages.length,5);assert.equal(pages.at(-1).text,U.UPPER_TEXT.mine[role]);assert(U.keepHome(r));assert.equal(up(),L.night);U.keepFind(r,'night');assert.equal(up(),L.gallery);U.keepFind(r,'gallery');assert.equal(up(),'');
  assert.equal(JSON.stringify(caseStatus(m)),before,'no evidence for 04:09');
}
const rules=U.FIND_BY_ID.rules.pages.join('\n');for(const [id,word] of [['JIAN',/敲/],['LIAN',/樓層/],['LU',/點名/],['TU',/針線/]]){
  assert.match(rules,word);const own=rules.split('\n').find(line=>word.test(line)&&line.includes(U.SURNAMES[id]));assert(own,id+' has a line of his own');
  assert.match(U.BED_SIGNS[id].see,word,id+': the bed shows what the sheet says');for(const other of U.BEDS)if(other!==id)assert.doesNotMatch(U.BED_SIGNS[other].see,word,'only one bed fits');
}
// A shift saved while the seventh floor was still the doctors' quarters opens, keeps what was found and solved, and
// has nothing left in the notebook about rooms that are not there.
{
  const m=shift('LI');for(const [id,text] of [['rules','寢室公約｜照著看'],['bed-ZHANG','703 寢室｜兩個鬧鐘'],['bed-LI','703 寢室｜一張字條'],['home','703 寢室｜有人替他鋪好了床'],['gallery','觀摩窗｜一層樓'],['board','洗腎室　夜班床位｜第五床']])m.recordEvidence({id:'upper:'+id,category:'witness',milestone:1,visibleText:text});m.save();
  const again=new IdentityManager(store),kept=again.runSave.evidence,ids=Object.keys(kept).filter(k=>k.startsWith('upper:'));
  assert.deepEqual(ids.sort(),['upper:board','upper:gallery','upper:home','upper:rules']);assert(ids.every(k=>!/寢室|觀摩/.test(kept[k].visibleText)),JSON.stringify(kept));
  const state=U.upperState(again.runSave);assert(state.home&&state.finds.includes('rules')&&!state.beds.length);assert.equal(U.upperLead(SEVEN,again.runSave),U.UPPER_TEXT.leads.night);for(const id of U.BEDS)assert(U.seeBed(again,id));
}
console.log=say;console.log(`PASS two floors with a plan of their own between the same lifts and walls, ${rooms} rooms, ${things} things to press, two stories that can be worked out`);process.exit(0);
