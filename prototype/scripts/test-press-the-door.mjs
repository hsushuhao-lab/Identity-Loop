// Doors that open with a card and lifts are pressed on the door itself. Nobody has to find the small
// lit reader first: anywhere on the leaves will do, from both sides, for the crosshair and for a tap.
// Headless. Run with: node scripts/test-press-the-door.mjs [zone,zone]
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import * as THREE from 'three';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js');
const {pickTapDestination}=await import('../src/player/TapDestination.js');
const only=process.argv[2]?.split(','),V=THREE.Vector3;
const camera=new THREE.PerspectiveCamera(68,1.6,.1,220),scene=new THREE.Scene();scene.add(camera);
const canvas={addEventListener(){},getBoundingClientRect:()=>({left:0,top:0,width:1000,height:625})};
const c=new FPSController(camera,canvas,[],[],[]),router=new WorldRouter(scene,camera,c);
const lookAt=(eye,target)=>{
  c.position.set(eye.x,1.7,eye.z);const d=target.clone().sub(c.position);
  c.yaw=Math.atan2(-d.x,-d.z);c.pitch=Math.asin(d.y/d.length());camera.position.copy(c.position);camera.rotation.set(c.pitch,c.yaw,0,'YXZ');camera.updateMatrixWorld(true);
  c.updateRaycast();return c.currentInteractable;
};
const stands=(x,z)=>!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null;
let doors=0,lifts=0,aims=0,taps=0;
/** Aims at every part of a closed door from wherever one can stand on this side of it. ours: is this the door? */
// Whoever stands in another room, with a whole wall in between, does not stand in front of the door.
const walled=(eye,foot)=>c.colliders.some(box=>box?.isBox3&&box.min.y<.2&&box.max.y>3&&Array.from({length:40},(_,i)=>i/40).some(t=>{const x=eye.x+(foot.x-eye.x)*t,z=eye.z+(foot.z-eye.z)*t;return x>box.min.x-.02&&x<box.max.x+.02&&z>box.min.z-.02&&z<box.max.z+.02;}));
function pressed(name,root,width,depth,sides,ours){
  const good=new Map();
  for(const side of sides){
    let tried=0,hit=0;const straight=[];
    for(const far of [.75,1.3,2.1,2.9])for(const off of [-.3,0,.3]){
      const eye=root.localToWorld(new V(off*width,0,side*(depth+far)));c.position.y=1.7;if(!stands(eye.x,eye.z)||walled(eye,root.localToWorld(new V(off*width,0,side*(depth+.3)))))continue;
      for(const u of [-.36,-.14,.14,.36])for(const y of [.55,1.2,1.75]){
        const target=root.localToWorld(new V(u*width,y,side*depth)),found=lookAt(eye,target);tried++;aims++;
        // Something may stand in the way of a slanting look; nothing may between the player and the door he faces.
        if(ours(found))hit++;else if(off===0&&y>1&&far<2.5)straight.push(`${found?.id||found?.label||'nothing'} from ${far} m`);
      }
    }
    assert(tried>=12,`${name}: nowhere to stand on side ${side}`);
    assert.deepEqual(straight,[],`${name}: looking straight at the door from side ${side} finds ${[...new Set(straight)].join(', ')}`);
    assert(hit>=tried*.9,`${name}: only ${hit} of ${tried} looks at the leaves open it from side ${side}`);good.set(side,[hit,tried]);
  }
  return good;
}
for(const zoneId of Object.keys(router.zones)){
  if(only&&!only.includes(zoneId))continue;
  const zone=router.loadZone(zoneId);scene.updateMatrixWorld(true);
  for(const door of Object.values(zone.accessDoors||{})){
    doors++;door.setClosed(true);
    for(const other of Object.values(zone.accessDoors))if(other!==door)other.setClosed(false);
    scene.updateMatrixWorld(true);
    const mine=data=>data?.type==='access_door'&&data.doorId===door.id;
    // A gate into another zone, or out of doors, has one side to it.
    const sides=[-1,1].filter(side=>[.75,1.3].some(far=>{const p=door.root.localToWorld(new V(0,0,side*(.05+far)));c.position.y=1.7;return stands(p.x,p.z);}));
    assert(sides.length>=1,door.id);
    pressed(`${zoneId} ${door.id}`,door.root,door.width,.05,sides,mine);
    assert.equal(door.leaves[0].userData.label,door.motion?'開電動門':door.usesReader?'刷卡開門':'用鑰匙開門');
    // The same press on glass: a finger on the leaf walks up to it and means the door.
    for(const side of sides){
      const eye=[1.3,.75,2.1].map(far=>door.root.localToWorld(new V(0,0,side*(.05+far)))).find(p=>stands(p.x,p.z));
      lookAt(eye,door.root.localToWorld(new V(-.2*door.width,1.3,side*.05)));
      const tap=pickTapDestination(c,{clientX:500,clientY:312.5});assert(tap?.focus&&mine(tap.focus.object.userData),`${zoneId} ${door.id}: a tap on the leaf`);taps++;
    }
    // Open, it is out of the way: whoever looks through the doorway looks through it.
    door.setClosed(false);scene.updateMatrixWorld(true);
    for(const side of sides)for(const far of [.75,1.3,2.1])for(const u of [-.3,0,.3])for(const y of [.6,1.2,1.7]){
      const eye=door.root.localToWorld(new V(0,0,side*(.05+far)));c.position.y=1.7;if(!stands(eye.x,eye.z))continue;
      const found=lookAt(eye,door.root.localToWorld(new V(u*door.width,y,-side*.4)));aims++;
      assert(!mine(found),`${zoneId} ${door.id} is open and still takes the press meant for what is behind it`);
    }
    // And it can be shut again, at the reader at the latest.
    assert(door.leaves.concat(door.readers).some(part=>part.userData.interactable&&part.userData.label===(door.motion?'關電動門':'關門')));
    door.setClosed(!door.standsOpen);
  }
  const core=zone.verticalCore;
  if(core){
    lifts++;const lift=data=>data?.type==='elevator'&&data.kind==='elevator';
    const root=new THREE.Object3D();root.position.set(core.origin[0]+core.lift[0],0,core.origin[1]+core.lift[1]);root.updateMatrixWorld(true);
    pressed(zoneId+' lift',root,2.2,.045,[-1],lift);
    const panel=zone.interactables.find(o=>o.userData?.id===zoneId+'_elevator');assert.equal(zone.interactables.filter(o=>lift(o.userData)).length,3);
    for(const leaf of zone.interactables.filter(o=>lift(o.userData)&&o!==panel)){assert.equal(leaf.userData.label,panel.userData.label);assert(leaf.userData.id.startsWith(panel.userData.id));}
  }
}
// The two lifts that belong to the story and the way out of the basement are pressed on their doors as well.
if(!only)for(const [zoneId,id,width] of [['phantom_6f','FLOOR6_SAFE_RETURN',1.8],['b1_dispatch_hub','CHEN_DISPATCH_SERVICE_LIFT',2.1],['b2_archive','B2_ONE_WAY_EXIT',1.7]]){
  const hit=router.loadZone(zoneId).interactables.find(o=>o.userData?.id===id),size=new THREE.Box3().setFromObject(hit).getSize(new V());
  assert(size.y>=2.1&&Math.max(size.x,size.z)>=width-.05,id+' covers its door');
}
// Nothing said or printed sends anybody to look for a yellow button.
const files=dir=>readdirSync(new URL(dir,import.meta.url),{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(dir+e.name+'/'):/\.(js|html)$/.test(e.name)?[dir+e.name]:[]);
for(const file of [...files('../src/'),'../index.html']){
  const text=readFileSync(new URL(file,import.meta.url),'utf8');
  for(const phrase of ['黃鈕','黃色按鈕','亮燈的按鈕','門邊讀卡機','門把或感應器'])assert(!text.includes(phrase),`${file}: ${phrase}`);
}
say(`PASS ${doors} card doors and ${lifts} lifts open by pressing the door: ${aims} looks, ${taps} taps`);process.exit(0);
