// What else lives here. Cockroaches that sat still until the light found them and are under
// the cupboard before one is sure; a handful at once from below a basin; a house centipede
// going up a wall; moths at a tube. Never many times, never where the shift has to go on,
// and not at all when sudden frights are switched off. All of them share six small
// instanced meshes with the furniture's finish, drawn only while something is moving.
import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {skitter,waterSound} from '../audio/RoomSounds.js';
import {runWater} from './WaterDispensers.js';
import {moveFolk} from './NightFolk.js';
import {moveCrew} from './HospitalCrew.js';

const V=THREE.Vector3,TAU=Math.PI*2;
// large: on terrazzo one of true size cannot be told from the chips in the floor.
export const LIFE=Object.freeze({most:12,first:26,between:75,reach:4.4,near:2.3,mission:1.7,speed:1.25,longest:4.2,moths:3,segments:15,events:2,large:1.85});
const hash=text=>{let h=2166136261;for(const c of String(text)){h^=c.codePointAt(0);h=Math.imul(h,16777619);}h^=h>>>13;h=Math.imul(h,1274126177);return (h^h>>>16)>>>0;};
const chance=text=>hash(text)/4294967296;

// ---- shapes, in metres, head towards +Z, feet at y 0 ------------------------------------------------
const wing=0x43210f,edge=0x6b3a1c,pale=0x7d5330,leg=0x3a2012;
function roach(s){
  s.of('paint');
  s.oval(0,.0062,-.004,.0098,.0040,.0215,0x1c0e08);                                      // body
  for(const e of [-1,1]){s.oval(e*.0032,.0092,-.0075,.0082,.0026,.0225,e>0?wing:0x4a2611);s.tube([[e*.0015,.0118,.010],[e*.0060,.0112,-.004],[e*.0068,.0092,-.024]],.0004,edge,4);}
  s.oval(0,.0096,.0135,.0098,.0036,.0068,edge);s.oval(0,.0112,.0132,.0066,.0028,.0044,0x2c170c); // the shield, light at its rim
  s.oval(0,.0070,.0208,.0042,.0034,.0036,0x24120a);for(const e of [-1,1]){s.oval(e*.0034,.0078,.0212,.0012,.0016,.0014,0x0e0a08);s.tube([[e*.0022,.0055,-.0255],[e*.0050,.0060,-.0300]],.0007,leg,2);}
  s.of();
}
function shank(s){ // one leg, hip at the origin, reaching out along +X; the spines are what one hears
  s.of('paint');s.tube([[0,0,0],[.0070,.0042,0],[.0125,.0030,-.0010]],.00105,leg,4);s.tube([[.0125,.0030,-.0010],[.0205,-.0040,-.0040],[.0245,-.0072,-.0062]],.00065,leg,4);
  for(let i=0;i<4;i++)s.box(.0145+i*.0024,.0012-i*.0021,-.0016-i*.0009,.0006,.0034,.0004,leg,-.6);s.of();
}
function feeler(s){s.of('paint');s.tube([[0,0,0],[.0010,.0050,.012],[.0050,.0070,.026],[.0120,.0050,.040]],.00038,pale,7);s.of();}
function link(s){ // one ring of a house centipede with its pair of long banded legs
  s.of('paint');s.oval(0,.007,0,.0036,.0028,.0060,0x6f5a3c);s.box(0,.0099,0,.0012,.0004,.0088,0x3a2c1c);
  for(const e of [-1,1])for(const [a,b,c] of [[[e*.003,.007,0],[e*.012,.013,.001],0x7d6a48],[[e*.012,.013,.001],[e*.021,.006,-.001],0x4a3a26],[[e*.021,.006,-.001],[e*.029,.0004,-.005],0x7d6a48]])s.tube([a,b],.0006,c,1);s.of();
}
function moth(s){s.of('cloth');s.oval(0,0,0,.0026,.0028,.0085,0x7d7158);s.oval(0,.0006,.0075,.0022,.0022,.0024,0x5e5340);s.of();}
function vane(s){s.of('cloth');s.shell(0,0,0,[[.008,-.0002],[-.010,-.0002],[-.010,.0002],[.008,.0002]],.0001,0x8d8064);s.blade(0,0,0,.021,.020,Math.PI/2,0,0,0x958a6e,2);s.of();}

/** Where something could have been sitting: along the foot of a wall, or under a thing that drips. */
export function nests(zone,stands){
  const list=[];
  for(const box of zone.colliders){
    if(!box?.isBox3||box.max.y<2.1||box.min.y>.05)continue;
    const sx=box.max.x-box.min.x,sz=box.max.z-box.min.z;if(Math.max(sx,sz)<1.2)continue;
    for(const [ax,face,n] of sx>=sz?[['x',box.max.z,1],['x',box.min.z,-1]]:[['z',box.max.x,1],['z',box.min.x,-1]]){
      const lo=ax==='x'?box.min.x:box.min.z,hi=ax==='x'?box.max.x:box.max.z;
      for(let u=lo+.35;u<hi-.3;u+=1.1){
        const at=ax==='x'?[u,face+n*.05]:[face+n*.05,u],free=ax==='x'?[u,face+n*.55]:[face+n*.55,u];
        if(stands(free[0],free[1]))list.push({x:at[0],z:at[1],out:ax==='x'?[0,n]:[n,0],wall:true});
      }
    }
  }
  for(const body of zone.dispensers||[]){const b=body.userData.footprint,c=b.getCenter(new V()),f=new V(0,0,1).applyQuaternion(body.quaternion);list.push({x:c.x,z:c.z,out:[f.x,f.z],drain:true});}
  return list;
}
const crosses=(zone,a,b)=>{
  // Under a cupboard is allowed, through masonry is not.
  const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.12);
  for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;for(const box of zone.colliders)if(box?.isBox3&&box.max.y>2.1&&box.min.y<.1&&x>box.min.x&&x<box.max.x&&z>box.min.z&&z<box.max.z)return true;}
  return false;
};

/** Six empty instanced meshes, made with the floor so their program is built with the floor's. */
export function zoneParts(zone){
  if(zone.lifeParts)return zone.lifeParts;
  const root=new THREE.Group(),parts={root};root.name='RoomLife';zone.zoneGroup.add(root);
  for(const [key,build,count] of [['roach',roach,LIFE.most],['leg',shank,LIFE.most*6],['feeler',feeler,LIFE.most*2],['ring',link,LIFE.segments],['moth',moth,LIFE.moths],['vane',vane,LIFE.moths*2]]){
    const model=addModel(root,'life-'+key,build);model.removeFromParent();
    const mesh=parts[key]=new THREE.InstancedMesh(model.geometry,model.material,count);mesh.name='Life_'+key;mesh.frustumCulled=false;mesh.raycast=()=>{};mesh.receiveShadow=true;show(mesh,0);root.add(mesh);
  }
  return zone.lifeParts=parts;
}
const show=(mesh,n)=>{mesh.count=n;mesh.visible=n>0;if(n)mesh.instanceMatrix.needsUpdate=true;};

export class RoomLife{
  /** stands(x,z): can the player be there. */
  constructor(zone,zoneId,{seed=0,stands=()=>true,sound=null,seen=new Set()}={}){
    Object.assign(this,{zone,zoneId,seed,stands,sound,seen});
    this.time=0;this.wait=LIFE.first*(.8+.6*chance(seed+zoneId+'wait'));this.crawlers=[];this.log=[];this.tap=70+90*chance(seed+zoneId+'tap');
    // What this floor has tonight: decided by the shift, the same however often one returns.
    const pick=chance(seed+'/'+zoneId+'/kind'),order=['dash','cluster','centipede'];
    this.plan=[0,1].filter(i=>chance(seed+'/'+zoneId+'/'+i)<(i?.42:.80)).map(i=>order[(Math.floor(pick*3)+i)%3]).slice(0,LIFE.events);
    this.moths=chance(seed+zoneId+'moth')<.55;
  }
  prepare(){
    if(this.body)return;
    const parts=zoneParts(this.zone);this.root=parts.root;
    this.body=parts.roach;this.legs=parts.leg;this.feelers=parts.feeler;
    if(this.plan.includes('centipede'))this.rings=parts.ring;
    if(this.moths){this.fly=parts.moth;this.vanes=parts.vane;this.lamp=this.findLamp();}
  }
  findLamp(){
    const found=[];this.zone.zoneGroup.traverse(o=>{if(o.userData?.practicalEmitter&&o.isMesh)found.push(o);});
    if(!found.length)return null;
    const box=new THREE.Box3().setFromObject(found[hash(this.seed+this.zoneId+'lamp')%found.length]);return box.isEmpty()?null:box.getCenter(new V()).setY(box.min.y);
  }
  get busy(){return this.crawlers.length>0||!!this.climber;}

  /** dt seconds; eye the player's position; look a level unit vector; avoid the place the shift needs. */
  update(dt,{eye,look,torch=false,quiet=true,scares=true,calm=false,avoid=null}={}){
    this.prepare();dt=Math.min(dt,.1);this.time+=dt;
    if(!scares){if(this.busy||this.fly?.count)this.clear();return;}
    this.flyRound(dt,calm);this.leaveTap(dt,eye,quiet);
    if(this.busy){this.crawl(dt);return;}
    if(!quiet)return;
    this.wait-=dt;if(this.wait>0||!this.plan.length)return;
    if((this.poll=(this.poll||0)-dt)>0)return;this.poll=.35;
    const kind=this.plan[0];if(this.seen.has(this.zoneId+'/'+this.plan.length)){this.plan.shift();return;}
    if(this[kind]({eye,look,torch,calm,avoid})){this.seen.add(this.zoneId+'/'+this.plan.length);this.plan.shift();this.wait=LIFE.between*(1+chance(this.seed+this.time));}
  }
  /** A place ahead of the player, near enough to be seen and not where the work is. */
  spot({eye,look,torch,avoid},want=()=>true){
    this.places??=nests(this.zone,this.stands);
    let best=null,least=9;
    for(const nest of this.places){
      const dx=nest.x-eye.x,dz=nest.z-eye.z,d=Math.hypot(dx,dz);if(d>LIFE.reach||d<1.1||!want(nest))continue;
      const ahead=(dx*look.x+dz*look.z)/d;if(ahead<.62||(d>LIFE.near&&!torch))continue;
      if(avoid&&Math.hypot(nest.x-avoid.x,nest.z-avoid.z)<LIFE.mission)continue;
      if(crosses(this.zone,{x:eye.x,z:eye.z},{x:nest.x+nest.out[0]*.1,z:nest.z+nest.out[1]*.1}))continue;
      if(d<least){least=d;best=nest;}
    }
    return best;
  }
  /** From a gap to another one, never towards the player, in a line no straighter than they run. */
  route(from,eye,i,calm,avoid=null){
    const start=new V(from.x,0,from.z),ends=this.places.filter(n=>{const d=Math.hypot(n.x-from.x,n.z-from.z);return d>.9&&d<LIFE.longest&&Math.hypot(n.x-eye.x,n.z-eye.z)>1.0&&!crosses(this.zone,{x:from.x+from.out[0]*.12,z:from.z+from.out[1]*.12},{x:n.x+n.out[0]*.12,z:n.z+n.out[1]*.12})&&!(avoid&&Math.hypot(n.x-avoid.x,n.z-avoid.z)<LIFE.mission*.7);});
    if(!ends.length)return null;
    const end=ends[hash(this.seed+this.zoneId+i)%ends.length],points=[start,new V(from.x+from.out[0]*(.16+.10*(i%3)),0,from.z+from.out[1]*(.16+.10*(i%3)))];
    const stop=new V(end.x+end.out[0]*.12,0,end.z+end.out[1]*.12),long=points[1].distanceTo(stop),n=Math.max(2,Math.round(long/.45)),side=new V(-(stop.z-points[1].z),0,stop.x-points[1].x).normalize();
    for(let k=1;k<n;k++){const p=points[1].clone().lerp(stop,k/n).addScaledVector(side,(chance(i+'z'+k+this.seed)-.5)*.34);if(this.stands(p.x,p.z)||!crosses(this.zone,p,stop))points.push(p);}
    points.push(stop,new V(end.x-end.out[0]*.02,0,end.z-end.out[1]*.02));
    return new THREE.CatmullRomCurve3(points,false,'catmullrom',.35);
  }
  release(from,count,opts){
    for(let i=0;i<count;i++){
      const path=this.route(from,opts.eye,i,opts.calm,opts.avoid);if(!path)continue;
      const size=.82+.40*chance(i+'s'+this.seed);
      this.crawlers.push({path,long:path.getLength(),at:0,wait:i?.05*i+.12*chance(i+'w'):0,speed:LIFE.speed*(opts.calm?.6:1)*(.78+.45*chance(i+'v'+this.seed)),halt:i%3===0?.35+.3*chance(i+'h'):-1,held:.18+.35*chance(i+'t'),step:0,size,yaw:0});
    }
    if(!this.crawlers.length)return false;
    this.log.push({kind:count>1?'cluster':'dash',x:from.x,z:from.z,count:this.crawlers.length});
    if(!opts.calm)skitter(this.sound,{x:from.x,y:.05,z:from.z},this.crawlers.length);
    return true;
  }
  dash(opts){const from=this.spot(opts);return !!from&&this.release(from,opts.calm?1:1+hash(this.seed+this.zoneId+'n')%3,opts);}
  cluster(opts){const from=this.spot(opts,n=>n.drain)||this.spot(opts);return !!from&&this.release(from,opts.calm?2:6+hash(this.seed+this.zoneId+'c')%5,opts);}
  /** The water ran: sometimes that is enough. */
  drank(body){
    if(body)runWater(body);
    if(this.busy||this.disturbed||!body||chance(this.seed+this.zoneId+body.userData.id)>.34)return false;
    this.places??=nests(this.zone,this.stands);const nest=this.places.find(n=>n.drain&&Math.hypot(n.x-body.position.x,n.z-body.position.z)<.6);
    this.disturbed=true;return !!nest&&!!this.last&&this.last.scares&&this.release(nest,this.last.calm?1:4,this.last);
  }
  centipede(opts){
    const from=this.spot(opts,n=>n.wall);if(!from)return false;
    const along=new V(from.out[1],0,-from.out[0]),out=new V(from.out[0],0,from.out[1]),base=new V(from.x-out.x*.045,0,from.z-out.z*.045),p=new V();
    // A door that is shut is no wall either.
    const leaves=new Set([...Object.values(this.zone.accessDoors||{}),...Object.values(this.zone.keyedDoors||{})].map(d=>d.closedBox));
    const walls=this.zone.colliders.filter(b=>b?.isBox3&&!leaves.has(b)&&b.min.x<base.x+2&&b.max.x>base.x-2&&b.min.z<base.z+2&&b.max.z>base.z-2);
    // Only where there is wall behind it all the way up, never across a doorway or a window.
    let path=null;const lean=(chance(this.seed+'sway')-.5)*1.4;
    for(const sway of [lean,-lean,lean*.3,-lean*.3,0]){
      const line=new THREE.CatmullRomCurve3([0,.35,.9,1.5,2.1,2.7,3.16].map((y,i)=>base.clone().addScaledVector(along,sway*Math.sin(i*.9)*.35+sway*.2*i).setY(y)));
      if(Array.from({length:33},(_,i)=>i/32).every(t=>[-.05,.05].every(side=>{line.getPoint(t,p).addScaledVector(along,side).addScaledVector(out,-.05);p.y=Math.min(p.y,3.05);return walls.some(b=>b.containsPoint(p));}))){path=line;break;}
    }
    if(!path)return false;
    this.climber={path,at:0,out,speed:opts.calm?.5:.95};this.climber.long=this.climber.path.getLength();
    this.log.push({kind:'centipede',x:from.x,z:from.z,count:1});if(!opts.calm)skitter(this.sound,{x:from.x,y:1,z:from.z},1);return true;
  }

  crawl(dt){
    const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),p=new V(),t=new V(),k=new V(),body=new THREE.Matrix4();
    let n=0;
    for(const c of this.crawlers){
      if(c.wait>0){c.wait-=dt;continue;}
      const f=c.at/c.long;let v=c.speed;
      if(c.halt>0&&f>c.halt&&c.held>0){c.held-=dt;v=0;}
      c.at=Math.min(c.long,c.at+v*dt);c.step+=v*dt;
      const u=c.at/c.long;c.path.getPointAt(u,p);c.path.getTangentAt(u,t);const yaw=Math.atan2(t.x,t.z);c.yaw=yaw+(v?.10*Math.sin(c.step*70):0);
      // It flattens itself into the gap at the end.
      const left=c.long-c.at,low=Math.min(1,left/.08),size=c.size*LIFE.large;c.done=left<=.001;
      if(c.done)continue;
      body.compose(p.setY(.0072*size*low+.0004),q.setFromEuler(e.set(0,c.yaw,v?.05*Math.sin(c.step*70):0)),k.set(size,size*Math.max(.35,low),size));
      this.body.setMatrixAt(n,m.copy(body).multiply(new THREE.Matrix4().makeTranslation(0,-.0062,0)));
      for(let i=0;i<6;i++){
        // Two tripods, one in the air while the other pushes.
        const side=i%2?1:-1,pair=i>>1,phase=((pair+(side>0?1:0))%2)*Math.PI,swing=v?.48*Math.sin(c.step*150+phase):0,lift=v?Math.max(0,Math.cos(c.step*150+phase))*.35:0;
        const fan=[.62,-.18,-.92][pair];e.set(0,(side>0?0:Math.PI)-side*(fan+swing),0,'YXZ');
        m.compose(p.set(side*.0058,-.0002+.0001*i,[.0095,.0010,-.0070][pair]),q.setFromEuler(e),k.setScalar([.86,1,1.18][pair]));m.multiply(new THREE.Matrix4().makeRotationZ(lift));
        this.legs.setMatrixAt(n*6+i,m.premultiply(body));
      }
      for(const side of [0,1]){const w=(side?1:-1)*(.20+.22*Math.sin(this.time*(v?19:7)+side*2+c.size*9));m.compose(p.set((side?1:-1)*.0022,.0012,.0225),q.setFromEuler(e.set(-.10+.12*Math.sin(this.time*13+side),w,0,'YXZ')),k.set(side?1:-1,1,1));this.feelers.setMatrixAt(n*2+side,m.premultiply(body));}
      n++;
    }
    this.crawlers=this.crawlers.filter(c=>!c.done);
    show(this.body,n);show(this.legs,n*6);show(this.feelers,n*2);
    if(this.climber)this.climb(dt);
  }
  climb(dt){
    const c=this.climber,m=new THREE.Matrix4(),x=new V(),z=new V(),p=new V();c.at+=c.speed*dt;let n=0;
    for(let i=0;i<LIFE.segments;i++){
      const s=c.at-i*.0085*1.8;if(s<=0||s>=c.long)continue;
      c.path.getPointAt(s/c.long,p);c.path.getTangentAt(s/c.long,z);x.crossVectors(c.out,z).normalize();
      p.addScaledVector(x,.004*Math.sin(s*60));const wave=1+.12*Math.sin(s*90+i);m.makeBasis(x.clone().multiplyScalar(1.8*wave),c.out.clone().multiplyScalar(1.8),z.clone().multiplyScalar(1.8)).setPosition(p.addScaledVector(c.out,.002));
      this.rings.setMatrixAt(n++,m);
    }
    show(this.rings,n);if(c.at-LIFE.segments*.0115>c.long||(!n&&c.at>c.long)){this.climber=null;show(this.rings,0);}
  }
  flyRound(dt,calm){
    if(!this.lamp||!this.fly)return;
    const t=this.time,m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),p=new V(),k=new V(1,1,1),body=new THREE.Matrix4(),n=calm?1:LIFE.moths;
    for(let i=0;i<n;i++){
      const a=t*(1.7+.5*i)+i*2.1,r=.16+.11*Math.sin(t*1.3+i*4),rest=Math.sin(t*.23+i*1.9)>.72;
      p.set(this.lamp.x+(rest?.18*(i-1):r*Math.cos(a)*1.5),this.lamp.y-(rest?.012:.07+.05*Math.sin(t*2.7+i)),this.lamp.z+(rest?.03:r*Math.sin(a)));
      body.compose(p,q.setFromEuler(e.set(rest?Math.PI:.3*Math.sin(t*5+i),-a,0,'YXZ')),k.setScalar(2.1));this.fly.setMatrixAt(i,body);
      for(const side of [0,1]){const beat=rest?.10:1.0*Math.sin(t*46+i*2);m.makeRotationZ((side?1:-1)*beat);if(!side)m.multiply(new THREE.Matrix4().makeRotationY(Math.PI));this.vanes.setMatrixAt(i*2+side,m.premultiply(body));}
    }
    show(this.fly,n);show(this.vanes,n*2);
  }
  /** Late, and only when nobody is near: water runs by itself for a moment. */
  leaveTap(dt,eye,quiet){
    if(!quiet||!eye||!this.zone.dispensers?.length)return;
    this.tap-=dt;if(this.tap>0)return;this.tap=160+140*chance(this.seed+this.time);
    const body=this.zone.dispensers.find(b=>{const d=Math.hypot(b.position.x-eye.x,b.position.z-eye.z);return d>6&&d<19;});if(!body)return;
    waterSound(this.sound,{x:body.position.x,y:1,z:body.position.z},{alone:true});runWater(body,2300,false);this.log.push({kind:'tap',x:body.position.x,z:body.position.z,count:0});
  }
  clear(){this.crawlers.length=0;this.climber=null;for(const mesh of [this.body,this.legs,this.feelers,this.rings,this.fly,this.vanes])if(mesh)show(mesh,0);}
}
const kept=new Map();
/** Called every frame by the frame loop; makes what is missing for the floor one is on. */
export function tendRooms(zone,zoneId,dt,{seed,controller,sound,...state}){
  if(!zone?.zoneGroup)return null;
  const turned=controller.yaw||0;zone.moments?.update(dt,{...state,sound,eye:controller.position,look:{x:-Math.sin(turned),z:-Math.cos(turned)},jolt:k=>controller.triggerCameraJolt?.(k)});
  moveFolk(zone,dt,{eye:controller.position,ui:state.ui});moveCrew(zone,dt,{eye:controller.position,ui:state.ui,manager:state.manager,quiet:state.quiet});
  for(const wing of zone.wings||[])if(wing.tick&&wing.group.visible)wing.tick(dt,{eye:controller.position,calm:state.calm});
  if(!kept.has(seed)){kept.clear();kept.set(seed,new Set());}
  zone.life??=new RoomLife(zone,zoneId,{seed,sound,seen:kept.get(seed),stands:(x,z)=>!controller.checkCollision(x,z)&&controller.supportedHeight(x,z)!==null});
  const given={eye:controller.position,look:{x:-Math.sin(turned),z:-Math.cos(turned)},...state};
  zone.life.last=given;zone.life.update(dt,given);return zone.life;
}
