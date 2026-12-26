// LeftStanding.js - a stretcher that rolled past by itself, a wheelchair that turned round, a screen
// with nobody behind it any more. Things do not vanish: they stay where they came to rest, are as solid
// as any other furniture, and are still there when the player comes back to the floor. So a place is only
// chosen where they are in nobody's way: no door, lift or passage is ever closed by them, and nothing
// that can be used is hidden. One of each kind to a floor; the next time it is the same one that has moved.
import {Box3,Group,Vector3} from 'three';
import {disposeZoneArt} from './ArtResources.js';

// WAY: what is left beside it at least, less the half of whoever walks there. Ninety centimetres in all: one
// goes past without turning sideways, and without noticing.
const BODY=.35,WAY=.67,STEP=.25,AROUND=3.5;
const boxOf=(x,z,yaw,[wide,long],tall)=>{
  const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw)),hx=c*wide+s*long,hz=s*wide+c*long;
  return new Box3(new Vector3(x-hx,0,z-hz),new Vector3(x+hx,tall,z+hz));
};
const near=(box,x,z)=>Math.hypot(Math.max(box.min.x-x,0,x-box.max.x),Math.max(box.min.z-z,0,z-box.max.z));

/** Everybody who could get past before can still get past. */
function wayStaysOpen({controller},box,x,z){
  const n=Math.ceil(AROUND/STEP),free=new Map(),key=(i,j)=>i*1000+j,floor=(controller.position.y??1.7)-(controller.eyeHeight??1.7);
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
    const px=x+i*STEP,pz=z+j*STEP;if(controller.checkCollision?.(px,pz))continue;
    if(controller.supportedHeight){const y=controller.supportedHeight(px,pz);if(!Number.isFinite(y)||Math.abs(y-floor)>.09)continue;}
    free.set(key(i,j),near(box,px,pz)<WAY);
  }
  const parts=taken=>{ // what hangs together, with or without the thing in the middle
    const seen=new Map(),sizes=[];
    for(const [start,blocked] of free){
      if(seen.has(start)||taken&&blocked)continue;
      const id=sizes.length,queue=[start];seen.set(start,id);sizes.push(0);
      while(queue.length){const k=queue.pop();sizes[id]++;for(const d of [1000,-1000,1,-1]){const m=k+d;if(!free.has(m)||seen.has(m)||taken&&free.get(m))continue;seen.set(m,id);queue.push(m);}}
    }
    return {seen,sizes};
  };
  const before=parts(false),after=parts(true),owner=new Map();
  for(const [k,id] of after.seen){
    if(after.sizes[id]<6)continue; // a corner nobody would miss
    const whole=before.seen.get(k);if(!owner.has(whole))owner.set(whole,id);else if(owner.get(whole)!==id)return false;
  }
  return after.sizes.some(size=>size>=20);
}
/** Would it be in the way here? half: [across, along] in metres. */
export function staysClear(env,{x,z,yaw=0,half,tall=1}){
  const zone=env.zone,box=boxOf(x,z,yaw,half,tall),at=new Vector3();
  for(const other of zone.colliders||[])if(other?.isBox3&&!other.isEmpty()&&other.max.y>.12&&other.min.y<tall&&other.max.x>box.min.x+.01&&other.min.x<box.max.x-.01&&other.max.z>box.min.z+.01&&other.min.z<box.max.z-.01)return false;
  for(const door of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})]){const b=door?.closedBox;if(b?.isBox3&&!b.isEmpty()&&near(box,Math.min(b.max.x,Math.max(b.min.x,x)),Math.min(b.max.z,Math.max(b.min.z,z)))<1.05)return false;}
  for(const wing of zone.wings||[])for(const o of wing.openings||[])if(o.corridor&&near(box,o.corridor[0],o.corridor[2])<1)return false;
  const lift=zone.verticalCore?.root;if(lift?.isObject3D){lift.updateWorldMatrix(true,false);lift.localToWorld(at.set(0,0,1.7));if(near(box,at.x,at.z)<1)return false;}
  for(const thing of zone.interactables||[]){
    if(thing?.isObject3D){if(!thing.visible)continue;thing.getWorldPosition(at);}else if(thing?.position)at.set(thing.position.x,0,thing.position.z);else continue;
    // A call panel is as wide as a man is tall, and has to be read from in front.
    if(near(box,at.x,at.z)<(/^(night_station|ward_call)$/.test(thing.userData?.type)?1.5:.75))return false;
  }
  return wayStaysOpen(env,box,x,z);
}

const floorOf=env=>{const all=env.left||(env.left=new Map());if(!all.has(env.zoneId))all.set(env.zoneId,new Map());return all.get(env.zoneId);};
/** The one that stood here before has gone somewhere else: possible only while nobody sees it. False if it must stay. */
export function movesOn(env,kind){
  const standing=(env.zone.leftStanding||[]).find(t=>t.kind===kind);if(!standing)return true;
  const p=env.controller.position,eye=env.camera,at=standing.object.getWorldPosition(new Vector3()),d=Math.hypot(at.x-p.x,at.z-p.z);
  if(d<9){const f=eye?.getWorldDirection?.(new Vector3());if(!f||d<4||(f.x*(at.x-p.x)+f.z*(at.z-p.z))/(Math.hypot(f.x,f.z)*d||1)>.2)return false;}
  takeAway(env,standing);return true;
}
function takeAway(env,standing){
  const {zone}=env,i=zone.colliders.indexOf(standing.box);if(i>=0)zone.colliders.splice(i,1);
  zone.leftStanding.splice(zone.leftStanding.indexOf(standing),1);standing.object.removeFromParent();disposeZoneArt(standing.object);floorOf(env).delete(standing.kind);
}
function place(env,kind,object,box,record){
  const {zone}=env;let root=zone.zoneGroup.getObjectByName('LeftStanding');
  if(!root){root=new Group();root.name='LeftStanding';zone.zoneGroup.add(root);}
  root.updateWorldMatrix?.(true,false);object.updateWorldMatrix(true,true);root.attach(object);object.name='Left_'+kind;object.visible=true;
  zone.colliders.push(box);(zone.leftStanding??=[]).push({kind,object,box});floorOf(env).set(kind,record);
}
/** Hands it over to the floor. False as long as the player stands where it would touch him. */
export function leaveStanding(env,kind,object,{half,tall=1}){
  object.updateWorldMatrix(true,false);
  const at=object.getWorldPosition(new Vector3()),e=object.matrixWorld.elements,yaw=Math.atan2(e[8],e[10]),box=boxOf(at.x,at.z,yaw,half,tall),p=env.controller.position;
  if(near(box,p.x,p.z)<BODY+.06)return false;
  place(env,kind,object,box,{x:at.x,y:at.y,z:at.z,yaw,half,tall,arm:!!object.userData.arm});return true;
}
/** The floor has been built anew: what was left on it stands there again. build[kind]() makes the thing. */
export function standAgain(env,build){
  if(!env.left?.get(env.zoneId)?.size||env.zone.leftStanding?.length)return 0;
  let n=0;
  for(const [kind,record] of [...floorOf(env)]){
    const box=boxOf(record.x,record.z,record.yaw,record.half,record.tall),p=env.controller.position;
    // Not on top of somebody who has just stepped out of the lift.
    if(!build[kind]||near(box,p.x,p.z)<.8)continue;
    const object=build[kind](record);object.position.set(record.x,record.y,record.z);object.rotation.y=record.yaw;place(env,kind,object,box,record);n++;
  }
  return n;
}
