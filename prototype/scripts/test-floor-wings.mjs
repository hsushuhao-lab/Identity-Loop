// The added rooms: every one can be walked into from the lift and out again, has room
// to move, is closed to the outside, and gives a hunted player somewhere to go.
// Headless. Run with: node scripts/test-floor-wings.mjs [zone,zone]
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const quiet=console.log,complain=console.error;console.log=console.info=console.warn=console.error=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js');
const {FPSController}=await import('../src/player/FPSController.js');
const {CORE_ORIGINS}=await import('../src/world/shared/VerticalCore.js');
const {WORLD_SPAWNS}=await import('../src/world/shared/WorldRoutes.js');
const {HIDING_SPOTS,installHidingSpots}=await import('../src/art/HidingSpots.js');
const {showWings}=await import('../src/world/shared/FloorWings.js');

const WANT={first_campus_1f:9,first_campus_2f:9,first_campus_3f:4,first_campus_4f:5,first_campus_5f:19,first_campus_7f:20,first_campus_8f:5,skybridge:1,second_campus_1f:4,second_campus_2f:5,
  second_campus_5f:2,phantom_6f:1,b1_dispatch_hub:2,b2_archive:1,ward_service_annex:1};
const HIDING=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_5f','first_campus_7f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f'];
const only=process.argv[2]?.split(',');
let passed=0,failed=0;
const check=(name,fn)=>{try{fn();passed++;quiet('PASS',name);}catch(error){failed++;complain('FAIL',name,'\n   ',error.message);}};
const V=THREE.Vector3,B=THREE.Box3,at=p=>p.map(v=>v.toFixed(2)).join(',');
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),controller=new FPSController(camera,{addEventListener(){}},[],[],[]);
const router=new WorldRouter(scene,camera,controller);
const chain=(o,top)=>{const names=[];for(let n=o;n&&n!==top;n=n.parent)if(n.name)names.push(n.name);return names.join('<');};

for(const zoneId of Object.keys(WANT)){
  if(only&&!only.includes(zoneId))continue;
  const zone=router.loadZone(zoneId),wings=zone.wings||[];
  for(const door of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])door.setClosed?.(false);
  zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);
  controller.position.y=1.7;
  installHidingSpots(zone,zoneId,{groundAt:(x,z)=>controller.supportedHeight(x,z),canStand:(x,z)=>!controller.checkCollision(x,z)&&controller.supportedHeight(x,z)!==null});
  scene.updateMatrixWorld(true);
  const floors=zone.walkables.map(mesh=>new B().setFromObject(mesh)).filter(b=>b.max.y<.5&&b.min.y>-.5);
  const boxes=zone.colliders.filter(b=>b?.isBox3&&!b.isEmpty()&&b.min.y<1.7&&b.max.y>.36);
  const radius=controller.playerRadius,step=.2;
  const over=(x,z)=>floors.some(b=>x>=b.min.x-.005&&x<=b.max.x+.005&&z>=b.min.z-.005&&z<=b.max.z+.005);
  const slim=radius-controller.hipRadius,blocked=(x,z,body)=>boxes.some(b=>{const r=b.max.y<1.25?body-slim:body,dx=Math.max(b.min.x-x,0,x-b.max.x),dz=Math.max(b.min.z-z,0,z-b.max.z);return dx*dx+dz*dz<r*r;});
  // Everywhere a body of this width can get to on foot.
  const reach=(from,r,cell=step)=>{
    const key=(i,j)=>i+','+j,start=[Math.round(from[0]/cell),Math.round(from[1]/cell)],seen=new Set([key(...start)]),queue=[start];
    for(let n=0;n<queue.length;n++)for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const i=queue[n][0]+di,j=queue[n][1]+dj,k=key(i,j);
      if(seen.has(k)||!over(i*cell,j*cell)||blocked(i*cell,j*cell,r))continue;
      seen.add(k);queue.push([i,j]);
    }
    return {has:(x,z)=>[-1,0,1].some(i=>[-1,0,1].some(j=>seen.has(key(Math.round(x/cell)+i,Math.round(z/cell)+j)))),list:queue.map(([i,j])=>[i*cell,j*cell])};
  };
  const core=CORE_ORIGINS[zoneId],spawn=Object.values(WORLD_SPAWNS).find(s=>s.zoneId===zoneId);
  const lift=core?[core[0],core[1]+1.5]:[spawn.pos[0],spawn.pos[2]],walk=reach(lift,radius);

  check(`${zoneId}: ${WANT[zoneId]} new room(s), cut cleanly into the old walls`,()=>{
    assert.equal(wings.length,WANT[zoneId]);
    assert.deepEqual(zone.wingConflicts||[],[],'something else is where the doorway is');
  });
  check(`${zoneId}: no notice, poster or bench stands or hangs across a new doorway, its frame or its sign`,()=>{
    const bad=[];
    for(const wing of wings)for(const o of wing.openings.filter(o=>!o.free)){ // where there is no wall there is no doorway
      const along=o.axis==='x',u=along?'x':'z',half=o.width/2+.05,h=o.height??2.4,face=o.outer-o.inside*.1;
      const box=(a,b,y1,y2,w1,w2)=>along?new B(new V(a,y1,Math.min(w1,w2)),new V(b,y2,Math.max(w1,w2))):new B(new V(Math.min(w1,w2),y1,a),new V(Math.max(w1,w2),y2,b));
      const signed=wing.group.getObjectByName('WingSign'),volumes=[['doorway',box(o.center-half,o.center+half,.09,h+.05,face,o.outer+o.inside*.2)]];
      if(signed&&o===wing.openings[0])volumes.push(['sign',new B().setFromObject(signed).expandByScalar(-.01)]);
      zone.zoneGroup.traverse(m=>{
        if(!m.isMesh||m.isInstancedMesh||m.userData.wallpaper||!m.geometry.attributes.position)return;
        const names=chain(m,zone.zoneGroup);
        // The door that is hung in it belongs there; test-press-the-door has it opened.
        if(names.includes('FloorWing_'+wing.id)||/ExteriorCampus|Hillside|Skirting|SmallPropContacts|CeilingGrid|AccessDoor_|RoomDoor_/.test(names)||m.material?.visible===false||m.material?.opacity===0)return;
        // Panelling, skirting and rails run up to the frame and stop behind it.
        const runs=/NightWardJoinery|WingLining|ArtRoot_Bridge$|^VerticalCore_\w+$/.test(names)||!names&&m.geometry.parameters?.height<1.3||/^BufferGeometry$/.test(m.geometry.type)&&!names;
        for(const [what,frame] of volumes){
          const volume=frame.clone();if(runs&&what==='doorway'){volume.min[u]+=.06;volume.max[u]-=.06;volume.max.y-=.06;}
          const size=new B().setFromObject(m);if(size.isEmpty()||!size.intersectsBox(volume))continue;
          const s=size.getSize(new V());if(Math.max(s.x,s.z)>9&&what==='sign')continue;
          // Bounds first, then the real surface: panelling is one mesh along a whole wall.
          const position=m.geometry.attributes.position,index=m.geometry.index,count=index?index.count:position.count,tri=new THREE.Triangle();
          for(let i=0;i+2<count;i+=3){
            ['a','b','c'].forEach((k,n)=>tri[k].fromBufferAttribute(position,index?index.getX(i+n):i+n).applyMatrix4(m.matrixWorld));
            if(volume.intersectsTriangle(tri)){bad.push(`${names||m.geometry.type} across the ${what} of ${wing.name} at ${at(size.min.toArray())}`);break;}
          }
        }
      });
    }
    assert.deepEqual(bad,[]);
  });
  check(`${zoneId}: the floor grew`,()=>{
    const xs=floors.flatMap(b=>[b.min.x,b.max.x]),zs=floors.flatMap(b=>[b.min.z,b.max.z]);let area=0;
    for(let x=Math.min(...xs)+.25;x<Math.max(...xs);x+=.5)for(let z=Math.min(...zs)+.25;z<Math.max(...zs);z+=.5)if(over(x,z))area+=.25;
    const added=wings.reduce((sum,{rect:[a,b,c,d]})=>sum+(c-a)*(d-b),0);
    assert(added>=30,'only '+added.toFixed(1)+' m²');assert(area>=added+100,'the old floor is still there');
    quiet(`     ${zoneId}: ${added.toFixed(0)} m² added to ${(area-added).toFixed(0)} m²`);
  });
  for(const wing of wings){
    const [x1,z1,x2,z2]=wing.rect,label=`${zoneId} ${wing.name}`;
    check(`${label}: reached on foot from the lift, through a doorway at least 1.2 m wide`,()=>{
      assert(walk.has(wing.point[0],wing.point[2]),'cannot reach '+at([wing.point[0],wing.point[2]]));
      const wide=reach([wing.point[0],wing.point[2]],.55,.1);
      for(const o of wing.openings){
        assert(o.width>=1.2);
        assert(wide.has(o.door[0],o.door[2]),'the way to the doorway is narrower than 1.1 m at '+at([o.door[0],o.door[2]]));
        assert(wide.has(o.corridor[0],o.corridor[2]),'something stands in front of the doorway at '+at([o.corridor[0],o.corridor[2]]));
      }
    });
    check(`${label}: furnished in the middle too, and still over a quarter free floor`,()=>{
      const inside=walk.list.filter(([x,z])=>x>x1&&x<x2&&z>z1&&z<z2).length*step*step,size=(x2-x1)*(z2-z1);
      assert(inside/size>.28,(inside/size*100).toFixed(0)+'% of the room can be walked');
      const middle=new B(new V(x1+(x2-x1)*.22,0,z1+(z2-z1)*.22),new V(x2-(x2-x1)*.22,1.5,z2-(z2-z1)*.22));
      assert(boxes.some(b=>b.intersectsBox(middle)&&b.max.x-b.min.x<8&&b.max.z-b.min.z<8),'nothing but walls');
    });
    check(`${label}: everything to read or use can be stood in front of and seen`,()=>{
      const things=[];wing.group.traverse(o=>{if(o.userData?.interactable&&o.userData.id&&!things.some(t=>t.userData.id===o.userData.id))things.push(o);});
      assert(things.length>=1);
      const ray=new THREE.Raycaster();wing.group.visible=true;
      for(const thing of things){
        assert(zone.interactables.some(o=>o.userData?.id===thing.userData.id),thing.userData.id);
        assert(thing.userData.label);
        if(thing.userData.type==='archive_document')assert(thing.userData.documentTitle&&thing.userData.pages.every(p=>p.length>10));
        const box=new B().setFromObject(thing),centre=box.getCenter(new V());
        const seen=walk.list.some(([x,z])=>{
          const d=Math.hypot(Math.max(box.min.x-x,0,x-box.max.x),Math.max(box.min.z-z,0,z-box.max.z));
          if(d>1.9||d<.2)return false;
          return [centre,new V(centre.x,box.max.y-.03,centre.z)].some(aim=>{
            const eye=new V(x,1.7,z),way=aim.clone().sub(eye),far=way.length();ray.set(eye,way.normalize());ray.far=far+.3;
            const hit=ray.intersectObject(zone.zoneGroup,true).find(h=>h.object===thing||h.object.name!=='WingPane'&&![h.object.material].flat().every(m=>m.visible===false||m.opacity<.3));
            for(let node=hit?.object;node;node=node.parent)if(node===thing||node.userData?.id===thing.userData.id)return true;
            return false;
          });
        });
        assert(seen,thing.userData.id+' cannot be looked at from anywhere');
      }
    });
    check(`${label}: no furniture stands inside another piece or in a wall`,()=>{
      const parts=[],bad=[];
      wing.group.traverse(o=>{if(/^Wing_/.test(o.name)&&o.isMesh)parts.push({o,box:new B().setFromObject(o)});});
      for(const {o,box} of parts){
        if(box.min.x<x1-.12||box.max.x>x2+.12||box.min.z<z1-.12||box.max.z>z2+.12)bad.push(o.name+' leaves the room at '+at([box.min.x,box.min.z]));
        if(o.geometry.type==='PlaneGeometry')continue;
        for(const other of parts)if(other.o.id>o.id&&other.o.geometry.type!=='PlaneGeometry'){
          const cut=box.clone().intersect(other.box);if(cut.isEmpty())continue;
          const size=cut.getSize(new V());
          // One of the two lies on top of the other, or reaches over it.
          if(/_over_/.test(o.name+other.o.name)||(box.min.y>.3)!==(other.box.min.y>.3))continue;
          if(Math.min(size.x,size.y,size.z)>.09)bad.push(`${o.name} and ${other.o.name} at ${at([cut.min.x,cut.min.z])}`);
        }
      }
      assert.deepEqual(bad,[]);
    });
    check(`${label}: walls, floor and ceiling have no hole to the outside`,()=>{
      const ray=new THREE.Raycaster(),parts=wing.through?wing.through[0]?.length?wing.through:[wing.through]:[],near=[]; // the room, and over walls of glass the corridor
      const beyond=[...[wing.rect,...parts].map(([a,b,c,d])=>new B(new V(a,0,b),new V(c,(wing.height||3.2)+.1,d))),...(wing.mass||[]).map(([a,b,c,d])=>new B(new V(a,0,b),new V(c,3.3,d)))]; // and over a parapet the building behind it
      zone.zoneGroup.traverse(o=>{if(!o.isMesh||/ExteriorCampus|Hillside/.test(chain(o,zone.zoneGroup)))return;const box=new B().setFromObject(o).expandByScalar(.6);if(beyond.some(part=>box.intersectsBox(part)))near.push(o);});
      // From a place without walls one looks out through the doors of the floor too, and here they all stand open.
      const doors=wing.openings.some(o=>o.free)?[...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})].map(d=>d.closedBox).filter(b=>b?.isBox3&&!b.isEmpty()):[];
      const spots=walk.list.filter(([x,z])=>x>x1+.3&&x<x2-.3&&z>z1+.3&&z<z2-.3),every=Math.max(1,Math.floor(spots.length/12));
      for(const spot of spots.filter((_,i)=>i%every===0))for(let a=0;a<36;a++)for(const pitch of [-.45,0,.28,.8]){
        const way=new V(Math.sin(a*Math.PI/18)*Math.cos(pitch),Math.sin(pitch),Math.cos(a*Math.PI/18)*Math.cos(pitch));
        ray.set(new V(spot[0],1.6,spot[1]),way);ray.far=60;
        if(ray.intersectObjects(near,false).length||doors.some(b=>ray.ray.intersectsBox(b)))continue;
        // Looking out through a doorway into the old building is fine.
        const out=wings.flatMap(w=>[...w.openings,...(w.views||[])]).some(o=>{
          const along=o.axis==='x',t=along?(o.outer-spot[1])/way.z:(o.outer-spot[0])/way.x;if(!(t>0))return false;
          return Math.abs((along?spot[0]+way.x*t:spot[1]+way.z*t)-o.center)<o.width/2+.12;
        });
        assert(out,'open to the outside from '+at(spot)+' towards '+(a*10)+'° '+pitch);
      }
    });
    check(`${label}: is drawn only when it can be seen, at a fair cost`,()=>{
      const o=wing.openings[0];
      showWings(zone,{x:wing.point[0],y:1.7,z:wing.point[2]});assert(wing.group.visible);
      showWings(zone,{x:o.corridor[0],y:1.7,z:o.corridor[2]});assert(wing.group.visible);
      // Behind a wall it has no door in, it is not drawn. A room with doors on all four sides has no such wall.
      const side=['north','south','west','east'].find(name=>!wing.openings.some(q=>q.side===name)),off={north:[0,-300],south:[0,300],west:[-300,0],east:[300,0]}[side];
      if(off){showWings(zone,{x:wing.point[0]+off[0],y:1.7,z:wing.point[2]+off[1]});assert(!wing.group.visible||wings.some(w=>w.parent===wing.id&&w.group.visible),'drawn from behind its '+side+' wall');}
      let draws=0,triangles=0;wing.group.traverse(m=>{if(m.isMesh){draws++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
      assert(draws<=75&&triangles<60000,`${draws} draws, ${Math.round(triangles)} triangles`);
      showWings(zone,{x:wing.point[0],y:1.7,z:wing.point[2]});
    });
  }
  check(`${zoneId}: nobody can get out through a new wall`,()=>{
    // Inside is what the walls enclose, whatever furniture stands there: a gap between two beds is not outside.
    const tall=boxes.filter(b=>b.max.y>=1.25),held=boxes.splice(0,boxes.length,...tall),building=reach(lift,controller.hipRadius,.1);boxes.splice(0,boxes.length,...held);
    for(const wing of wings){
      const [x1,z1,x2,z2]=wing.rect,inside=walk.list.filter(([x,z])=>x>x1&&x<x2&&z>z1&&z<z2);
      for(let n=0;n<24;n++){
        const [x,z]=inside[Math.floor(n*inside.length/24)];controller.teleport(x,1.7,z);
        const a=n*2.4;for(let i=0;i<160;i++)controller.moveWithCollision(Math.sin(a)*.09,Math.cos(a)*.09);
        const p=controller.position;assert((building.has(p.x,p.z)||p.x>x1&&p.x<x2&&p.z>z1&&p.z<z2)&&controller.supportedHeight(p.x,p.z)!==null,'got out at '+at([p.x,p.z]));
      }
    }
  });
  if(HIDING.includes(zoneId))check(`${zoneId}: a new room has a place to hide`,()=>{
    const there=zone.hidingSpots.filter(s=>wings.some(({rect:[a,b,c,d]})=>s.position.x>a&&s.position.x<c&&s.position.z>b&&s.position.z<d));
    // Whatever was planned for a room is really set up there: a place that does not fit is left out without a word.
    for(const spot of HIDING_SPOTS[zoneId])if(spot.wing)assert(zone.hidingSpots.some(s=>s.id===spot.id),`${spot.id} does not fit where it was planned`);
    assert(there.length>=1);for(const spot of there)assert(walk.has(spot.front.x,spot.front.z),spot.id);
    // The rooms where people do something are the large ones: each has a place of its own. The prayer room has none, on purpose.
    const inside=wing=>there.filter(s=>s.position.x>wing.rect[0]&&s.position.x<wing.rect[2]&&s.position.z>wing.rect[1]&&s.position.z<wing.rect[3]);
    for(const [id,least] of Object.entries({'1f_kitchen':1,'1f_play':1,'1f_depot':1,'1f_clinics':1,'1f_shop':1,'3f_reading':1,'4f_pt':2,'4f_ot':1,'8f_garden':0,'8f_glasshouse':1,'8f_auditorium':1,'8f_passage':1,'s1_court':2,'s1_salon':1,'5f_icu':1,'5f_weigh':1,'5f_sterile':1,'5f_change':2,'5f_rest':1,'5f_checkin':1,'7f_701':1,'7f_702':1,'7f_704':1,'7f_710':1,'7f_laundry':1,'7f_shower':1,'7f_wc':1,'7f_pantry':1,'s2_dorm':1,'s2_tapes':1,'s2_cold':1,'s2_lounge':1,'s5_meals':1})){const wing=wings.find(w=>w.id===id);if(wing)assert.equal(inside(wing).length,least,id);}
    const quietRoom=wings.find(w=>w.id==='1f_musalla');if(quietRoom)assert.equal(inside(quietRoom).length,0,'nobody hides in the prayer room');
  });
}
quiet(`${passed} passed, ${failed} failed`);
process.exit(failed?1:0);
