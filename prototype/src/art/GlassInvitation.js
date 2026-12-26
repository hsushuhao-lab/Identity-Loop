// GlassInvitation.js - 小滿 comes only to whoever goes to her. Somewhere on the floor two small hands
// have been pressed on a pane, and from there comes a tapping. Nothing happens to anybody who walks on.
// Whoever goes up to the glass and looks at the prints for a moment has said yes: the light sinks and
// she is there (GlassVisitor.js). Twice a night at most, never twice on one floor, never without the prints.
import * as THREE from 'three';
import {printed} from './LiftLanding.js';

export const INVITE=Object.freeze({first:75,again:260,retry:40,most:2,near:1.95,look:.8,dot:.86,hear:10,tapEvery:[6.5,9.5],taps:5,stay:120,lose:20,from:4.2,to:17});
const smooth=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u);};
let sheet;
/** Breath on the glass, and where a child's hands were in it. */
const prints=()=>sheet??=Object.assign(printed(256,256,c=>{
  const fog=c.createRadialGradient(128,128,12,128,128,124);for(const [k,a] of [[0,.62],[.55,.42],[1,0]])fog?.addColorStop?.(k,`rgba(214,226,226,${a})`);c.fillStyle=fog||'rgba(214,226,226,.3)';c.fillRect(0,0,256,256);
  c.globalCompositeOperation='destination-out';c.fillStyle=c.strokeStyle='rgba(0,0,0,.92)';c.lineCap='round';
  for(const [x,y,turn,side] of [[84,136,-.16,1],[172,130,.20,-1]]){
    c.save?.();c.translate?.(x,y);c.rotate?.(turn);c.beginPath();c.ellipse(0,14,19,22,0,0,7);c.fill();c.lineWidth=11;
    for(const [dx,dy,a] of [[-14,-8,-.34],[-5,-14,-.10],[5,-14,.10],[14,-9,.32]]){c.beginPath();c.moveTo(dx,dy);c.lineTo(dx+Math.sin(a)*27,dy-Math.cos(a)*27);c.stroke();}
    c.lineWidth=12;c.beginPath();c.moveTo(side*15,14);c.lineTo(side*36,-2);c.stroke();c.restore?.();
  }
  // Two drops have run down from them.
  c.lineWidth=3;for(const [x,y,l] of [[80,172,46],[176,168,62]]){c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y+l);c.stroke();}
  c.globalCompositeOperation='source-over';
}),{userData:{sharedAsset:true}});

const shown=o=>{for(let n=o;n;n=n.parent)if(n.visible===false)return false;return true;};
/** Upright panes one can go up to: [{at, normal, front}]. */
export function panesOf(zone,controller){
  const list=[],box=new THREE.Box3(),size=new THREE.Vector3(),centre=new THREE.Vector3(),floor=(controller.position.y??1.7)-(controller.eyeHeight??1.7);
  const stand=(x,z)=>!controller.checkCollision?.(x,z)&&(!controller.supportedHeight||Math.abs((controller.supportedHeight(x,z)??99)-floor)<.09);
  zone.zoneGroup.updateWorldMatrix(true,true);
  zone.zoneGroup.traverse(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh||!shown(mesh))return;
    const material=[mesh.material].flat()[0];
    if(!/glass|pane/i.test(material?.name||'')&&!/Pane|Glass/.test(mesh.name))return;
    if(/BPanel|Shower|Sky|Water|Shattered|Aquarium/i.test(mesh.name))return;
    box.setFromObject(mesh).getSize(size);box.getCenter(centre);
    const alongX=size.x>size.z,wide=Math.max(size.x,size.z),thin=Math.min(size.x,size.z);
    if(thin>.14||wide<.5||size.y<.55||box.min.y-floor>1.02||box.max.y-floor<1.35)return;
    const y=floor+Math.min(1.22,Math.max(box.min.y-floor+.24,1.12));
    for(let u=-wide/2+.3;u<=wide/2-.24;u+=Math.max(.6,wide/9))for(const s of [1,-1]){
      const nx=alongX?0:s,nz=alongX?s:0,x=centre.x+(alongX?u:nx*(thin/2+.012)),z=centre.z+(alongX?nz*(thin/2+.012):u);
      if([.7,1.1,1.5].every(d=>stand(x+nx*d,z+nz*d)))list.push({at:new THREE.Vector3(x,y,z),normal:new THREE.Vector3(nx,0,nz),front:{x:x+nx*1.1,z:z+nz*1.1}});
    }
  });
  return list;
}

export class GlassInvitation{
  constructor({random=Math.random}={}){this.random=random;this.wait=INVITE.first;this.visits=0;this.floors=new Set();this.mark=null;}
  /** The prints are up and somebody is close: nothing else may start now. */
  get beckoning(){return !!this.mark&&this.mark.distance<5.5;}
  /** Nothing to look after yet: only the clock runs. */
  idle(dt){if(this.mark||this.wait<=dt)return false;this.wait-=dt;return true;}
  leaveFloor(){this.takeDown();this.wait=Math.max(this.wait,14);}
  takeDown(){const m=this.mark;if(!m)return;this.mark=null;m.mesh.removeFromParent();m.mesh.geometry.dispose();m.mesh.material.dispose();}
  /** One frame. Returns true at the moment the player has looked long enough. env as for a staging. */
  update(dt,env,{ready=true}={}){
    const {zone,zoneId,controller,camera,audio}=env,p=controller.position;
    if(!this.mark){
      this.wait-=dt;
      if(this.wait>0||!ready||this.visits>=INVITE.most||this.floors.has(zoneId))return false;
      this.wait=INVITE.retry;
      const far=q=>Math.hypot(q.front.x-p.x,q.front.z-p.z),choice=panesOf(zone,controller).filter(q=>far(q)>INVITE.from&&far(q)<INVITE.to&&this.wayTo(controller,q.front));
      if(!choice.length)return false;
      this.putUp(zone,choice[Math.floor(this.random()*choice.length)]);return false;
    }
    const m=this.mark;m.t+=dt;
    const dx=m.at.x-p.x,dz=m.at.z-p.z,d=m.distance=Math.hypot(dx,dz),f=camera?.getWorldDirection?.(new THREE.Vector3())||new THREE.Vector3(-Math.sin(controller.yaw||0),0,-Math.cos(controller.yaw||0));
    const dot=(f.x*dx+f.y*(m.at.y-p.y)+f.z*dz)/(Math.hypot(dx,m.at.y-p.y,dz)||1);
    m.mesh.material.opacity=.9*smooth(m.t,0,1.6)*(m.going?1-smooth(m.t,m.going,m.going+2):1);
    if(m.going){if(m.t>m.going+2)this.takeDown();return false;}
    if(d>INVITE.lose||m.t>INVITE.stay){m.going=m.t;this.wait=INVITE.retry;return false;}
    if((m.tapIn-=dt)<=0&&d<INVITE.hear&&m.taps<INVITE.taps&&d>INVITE.near){
      m.taps++;m.tapIn=INVITE.tapEvery[0]+this.random()*(INVITE.tapEvery[1]-INVITE.tapEvery[0]);
      const soft=Math.max(.35,1-d/14);audio?.playGlassTaps?.((dx*-f.z+dz*f.x)/(d||1)*.35,[[0,soft],[.34,soft]]);
    }
    // In front of it, on its own side, looking at it.
    const before=(-dx*m.normal.x-dz*m.normal.z)>.25;
    m.looked=before&&d<INVITE.near&&dot>INVITE.dot&&!((controller.speed||0)>2.6)?m.looked+dt:Math.max(0,m.looked-dt*2);
    if(m.looked<INVITE.look)return false;
    this.visits++;this.floors.add(zoneId);this.wait=INVITE.again;this.takeDown();return true;
  }
  /** Is there a way there on foot, more or less straight? */
  wayTo(controller,to){
    const p=controller.position,s=.4,key=(i,j)=>i*4001+j,goal=[Math.round(to.x/s),Math.round(to.z/s)],start=[Math.round(p.x/s),Math.round(p.z/s)],seen=new Set([key(...start)]),queue=[[...start,0]];
    for(let n=0;n<queue.length&&n<2600;n++){
      const [i,j,far]=queue[n];if(Math.abs(i-goal[0])+Math.abs(j-goal[1])<=1)return true;if(far*s>INVITE.to*1.7)continue;
      for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(seen.has(k))continue;seen.add(k);if(!controller.checkCollision?.((i+a)*s,(j+b)*s)&&(controller.supportedHeight?.((i+a)*s,(j+b)*s)??0)!==null)queue.push([i+a,j+b,far+1]);}
    }
    return false;
  }
  putUp(zone,{at,normal}){
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(.50,.50),new THREE.MeshBasicMaterial({map:prints(),transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
    mesh.position.copy(at);mesh.rotation.y=Math.atan2(normal.x,normal.z);mesh.name='Glass_SmallHands';mesh.renderOrder=4;mesh.raycast=()=>{};zone.zoneGroup.add(mesh);
    this.mark={mesh,at,normal,t:0,tapIn:1.2,taps:0,looked:0,going:0,distance:99};
  }
}
