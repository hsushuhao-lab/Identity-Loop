// The outpatient corridors: every number is on a door, every door stands open and leads into a
// room one can walk about in, and lending lamps between rooms never shows. Headless. node scripts/test-clinic-rooms.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{CORE_ORIGINS}=await import('../src/world/shared/VerticalCore.js');
const {showWings}=await import('../src/world/shared/FloorWings.js'),{CLINICS}=await import('../src/art/ClinicRooms.js'),{useFixture}=await import('../src/art/Fixtures.js'),{LIGHT_SLOTS,LightSlots}=await import('../src/art/LightSlots.js');
const scene=new THREE.Scene(),controller=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,controller.camera,controller),slots=new LightSlots(scene);
const floors={'1f':['first_campus_1f','1f_clinics','1f_clinics_east'],'2f':['first_campus_2f','2f_clinics','2f_dental']};
let open=0,shut=0;
for(const [floor,[zoneId,...wingIds]] of Object.entries(floors)){
  const zone=router.loadZone(zoneId),stands=new Map(zone.wings.flatMap(w=>w.lights).map(l=>[l,[l.position.clone(),l.intensity]])),wings=wingIds.map(id=>zone.wings.find(w=>w.id===id)),of=r=>wings.find(w=>w.clinics.includes(r)),rooms=wings.flatMap(w=>w.clinics);scene.updateMatrixWorld(true);
  for(const door of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])door.setClosed?.(false);
  assert.deepEqual(rooms.map(r=>r.number).sort(),CLINICS.filter(c=>c.floor===floor).map(c=>c.number).sort(),zoneId+': a number without a door, or a door without its number');
  for(const r of rooms)assert.equal(r.name,CLINICS.find(c=>c.floor===floor&&c.number===r.number).name);
  // Walk from the lift.
  const cell=.2,free=(x,z)=>!controller.checkCollision(x,z)&&controller.supportedHeight(x,z)!==null,[cx,cz]=CORE_ORIGINS[zoneId],key=(i,j)=>i+','+j,seen=new Set(),queue=[[Math.round(cx/cell),Math.round((cz+1.5)/cell)]];controller.position.y=1.7;seen.add(key(...queue[0]));
  for(let n=0;n<queue.length;n++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const i=queue[n][0]+a,j=queue[n][1]+b,k=key(i,j);if(!seen.has(k)&&free(i*cell,j*cell)){seen.add(k);queue.push([i,j]);}}
  const reached=(x,z)=>[-1,0,1].some(i=>[-1,0,1].some(j=>seen.has(key(Math.round(x/cell)+i,Math.round(z/cell)+j))));
  for(const r of rooms){
    const wing=of(r),n=[Math.sin(r.yaw),Math.cos(r.yaw)],front=[r.x+n[0]*.8,r.z+n[1]*.8],behind=[r.x-n[0]*1.0,r.z-n[1]*1.0];
    assert(reached(...front),`${zoneId} ${r.number}: nobody can stand before the door`);
    if(r.open){
      open++;assert(reached(...behind),`${zoneId} ${r.number}: the open door leads nowhere`);
      const room=queue.filter(([i,j])=>{const u=(i*cell-r.x)*-n[0]+(j*cell-r.z)*-n[1],v=Math.abs((i*cell-r.x)*n[1]-(j*cell-r.z)*n[0]);return u>.2&&u<5.2&&v<4.2&&i*cell>wing.rect[0]&&i*cell<wing.rect[2]&&j*cell>wing.rect[1]&&j*cell<wing.rect[3];}).length*cell*cell;
      assert(room>5,`${zoneId} ${r.number}: only ${room.toFixed(1)} m² to walk on`);
    }else{shut++;assert(!reached(r.x-n[0]*.45,r.z-n[1]*.45),`${zoneId} ${r.number}: one can walk through a shut door`);}
    // Its plate hangs beside it on the corridor side and its lamp above.
    const plate=[],lamp=[];wing.group.traverse(o=>{if(o.name==='ClinicPlateFaces')plate.push(o);if(o.name==='ClinicLampFaces')lamp.push(o);});
    const near=(mesh,y)=>{const p=mesh.geometry.attributes.position,at=new THREE.Vector3();for(let i=0;i<p.count;i++){at.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);if(Math.abs(at.y-y)<.2&&Math.hypot(at.x-r.x,at.z-r.z)<1.35)return true;}return false;};
    assert(near(plate[0],1.72)&&near(lamp[0],2.43),r.number+' has no plate or no lamp');
  }
  // Everything that can be tried answers, and the viewing box can be put out again.
  const things=zone.zoneGroup;const tried=zone.interactables.map(o=>o.userData||o).filter(d=>d.type==='room_fixture'&&d.id.startsWith('CLINIC_'));assert(tried.length>=2,zoneId);
  for(const data of tried){const said=[];assert(useFixture(data,zone,{ui:{showSubtitle:(w,t)=>said.push(t)}}).length>4&&said.length===1&&said[0].length<=30,data.id);if(data.act==='viewer'){const film=things.getObjectByName('ClinicFilm_'+data.id.replace('CLINIC_',''));assert(film.visible);assert.equal(data.label,'關掉看片燈');useFixture(data,zone,{});assert(!film.visible);}}
  const real=slots.fill();assert(real.point<=LIGHT_SLOTS.point&&real.rect<=LIGHT_SLOTS.rect,zoneId);

  for(const wing of wings){if(!wing.borrowed)continue;
  // Lamps on loan: all here when one is here, all at home when one is there, dark in between.
  const at=(x,z)=>showWings(zone,{x,y:1.7,z}),lights=[...new Set(wing.borrowed.map(l=>{const w=zone.wings.find(v=>v.id===l.from);return w.lights[w.lights.length-1-l.nth];}))];
  assert.equal(lights.length,wing.borrowed.length,'one lamp was promised twice');
  const home=lights.map(l=>stands.get(l)),[x1,z1,x2,z2]=wing.rect,inside=l=>l.position.x>x1&&l.position.x<x2&&l.position.z>z1&&l.position.z<z2;
  at((x1+x2)/2,(z1+z2)/2);assert(lights.every(inside));wing.borrowed.forEach((l,i)=>assert.equal(lights[i].intensity,l.here.power));
  for(const [i,l] of wing.borrowed.entries()){const w=zone.wings.find(v=>v.id===l.from);at((w.rect[0]+w.rect[2])/2,(w.rect[1]+w.rect[3])/2);assert(lights[i].position.distanceTo(home[i][0])<1e-6);assert(Math.abs(lights[i].intensity-home[i][1])<1e-6,'the lender got its lamp back dimmed');}
  let last=null;
  for(let s=0;s<=600;s++){const t=s/600,x=11+(-18-11)*t,z=-14+(-4+14)*Math.min(1,t*3);at(x,z);const now=lights.map(l=>[l.position.x,l.intensity]);if(last)now.forEach(([px,p],i)=>{if(px!==last[i][0])assert(p<.8&&last[i][1]<.8,'a lamp jumps while it burns');else assert(Math.abs(p-last[i][1])<1.2,'a lamp steps');});last=now;}
  }
}
assert.deepEqual([CLINICS.length,open,shut],[8,8,0],`${open} open, ${shut} shut`);
// The second campus sees no outpatients: its ground floor has a 理髮部 where the rooms 11 to 13 used to be.
{const zone=router.loadZone('second_campus_1f');assert(!zone.wings.some(w=>w.clinics?.length));assert(zone.wings.some(w=>w.id==='s1_salon'));assert(!zone.interactables.some(o=>/^CLINIC_/.test((o.userData||o).id||'')));}
// The lobby's timetable promises 內科 02, 外科 03, 骨科 04 and 小兒 05.
const rows=readFileSync(new URL('../src/art/LobbyHall.js',import.meta.url),'utf8').match(/rooms=\[([^\]]+)\]/)[1].match(/[^',]+/g).filter(t=>/\d/.test(t));
for(const row of rows.filter(t=>!/01/.test(t))){const [name,number]=row.trim().split(' ');assert(CLINICS.some(c=>c.floor==='1f'&&c.number===number&&c.name.startsWith(name)),row);}
say(`PASS ${CLINICS.length} numbered rooms on two floors: ${open} to enter, ${shut} shut; lamps are lent without a flicker`);process.exit(0);
