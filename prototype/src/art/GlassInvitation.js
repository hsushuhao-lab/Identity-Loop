// GlassInvitation.js - 小滿 comes nearer with every wrong answer (story/Xiaoman.js). Each one lays a
// small hand on a pane close by, with two taps so that one looks round; on every other floor the hands
// are there already. At the third she is there herself (GlassVisitor.js), and where the hands were the
// piece of the name stays on the glass. Whoever gets nothing wrong never sees any of it.
import * as THREE from 'three';
import {printed} from './LiftLanding.js';
import {writeWithFinger} from './FingerWriting.js';

export const INVITE=Object.freeze({soon:.9,arrive:9,before:2.4,retry:6,near:2.6,to:17,ahead:7});
const smooth=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u);};
const sheets=new Map();
/** Breath on the glass, and in it one hand, two, or what a finger has written. */
export function onTheGlass(what){
  if(!sheets.has(what))sheets.set(what,Object.assign(printed(256,256,c=>{
    const fog=c.createRadialGradient(128,128,12,128,128,124);for(const [k,a] of [[0,.62],[.55,.42],[1,0]])fog?.addColorStop?.(k,`rgba(214,226,226,${a})`);c.fillStyle=fog||'rgba(214,226,226,.3)';c.fillRect(0,0,256,256);
    c.globalCompositeOperation='destination-out';c.fillStyle=c.strokeStyle='rgba(0,0,0,.92)';c.lineCap='round';
    if(typeof what==='string'){
      writeWithFinger(c,what,62,62,132,12);
    }else for(const [x,y,turn,side] of [[84,136,-.16,1],[172,130,.20,-1]].slice(0,what)){
      c.save?.();c.translate?.(x,y);c.rotate?.(turn);c.beginPath();c.ellipse(0,14,19,22,0,0,7);c.fill();c.lineWidth=11;
      for(const [dx,dy,a] of [[-14,-8,-.34],[-5,-14,-.10],[5,-14,.10],[14,-9,.32]]){c.beginPath();c.moveTo(dx,dy);c.lineTo(dx+Math.sin(a)*27,dy-Math.cos(a)*27);c.stroke();}
      c.lineWidth=12;c.beginPath();c.moveTo(side*15,14);c.lineTo(side*36,-2);c.stroke();c.restore?.();
    }
    // A drop has run down from each.
    c.lineWidth=3;for(const [x,y,l] of typeof what==='string'?[[150,186,44]]:[[80,172,46],[176,168,62]].slice(0,what)){c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y+l);c.stroke();}
    c.globalCompositeOperation='source-over';
  }),{userData:{sharedAsset:true}}));
  return sheets.get(what);
}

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
  constructor({random=Math.random}={}){this.random=random;this.mark=null;this.written=null;this.quiet=0;this.wait=0;this.last=-1;}
  /** The breath comes up on the glass. */
  tick(dt){for(const m of [this.mark,this.written])if(m&&m.t<2){m.t+=dt;m.mesh.material.opacity=.9*smooth(m.t,0,1.6);}}
  leaveFloor(){for(const m of [this.mark,this.written])this.wipe(m);this.mark=this.written=null;this.quiet=this.wait=0;}
  wipe(m){if(!m)return;m.mesh.removeFromParent();m.mesh.geometry.dispose();m.mesh.material.dispose();}
  /** One frame of free walking. state as handsOnGlass() gives it. Returns 'seen' when the new hand is up,
      'come' when it is time for her, else null. env as for a staging. */
  update(dt,env,state){
    const count=state.due?3:state.hands;
    if(count!==this.last){if(count>this.last&&state.fresh)this.quiet=0;this.last=count;this.wait=0;}
    this.quiet+=dt;this.wait-=dt;
    this.tick(dt);
    if(state.due)return this.quiet>=INVITE.before?'come':null;
    if(!state.hands){this.wipe(this.mark);this.mark=null;return null;}
    if(this.mark?.what===state.hands||this.quiet<(state.fresh?INVITE.soon:INVITE.arrive)||this.wait>0)return null;
    this.wait=INVITE.retry;
    // The second hand goes beside the first if that is still close by.
    const {zone,controller}=env,p=controller.position,pane=this.mark&&Math.hypot(this.mark.at.x-p.x,this.mark.at.z-p.z)<INVITE.to*.7?this.mark:this.choose(env);
    if(!pane)return null;
    if(this.written?.at.distanceTo(pane.at)<.6){this.wipe(this.written);this.written=null;}
    this.wipe(this.mark);this.mark=this.putUp(zone,pane,state.hands);
    if(!state.fresh)return null;
    const f=this.facing(env),dx=pane.at.x-p.x,dz=pane.at.z-p.z,d=Math.hypot(dx,dz)||1,soft=Math.max(.45,1-d/20);
    env.audio?.playGlassTaps?.((dx*-f.z+dz*f.x)/d*.5,[[0,soft],[.34,soft]]);
    return 'seen';
  }
  facing({camera,controller}){return camera?.getWorldDirection?.(new THREE.Vector3())||new THREE.Vector3(-Math.sin(controller.yaw||0),0,-Math.cos(controller.yaw||0));}
  /** The pane the player will most likely see: near, in front, and with a way to it. */
  choose(env){
    const {zone,controller}=env,p=controller.position,f=this.facing(env);
    const list=panesOf(zone,controller).map(q=>{const dx=q.at.x-p.x,dz=q.at.z-p.z,d=Math.hypot(dx,dz);return {...q,d,ahead:(dx*f.x+dz*f.z)/(d||1),side:-dx*q.normal.x-dz*q.normal.z};})
      .filter(q=>q.d>INVITE.near&&q.d<INVITE.to&&q.side>.3)
      .sort((a,b)=>a.d-a.ahead*INVITE.ahead-(b.d-b.ahead*INVITE.ahead));
    const over=q=>!!this.written&&this.written.at.distanceTo(q.at)<.6,there=q=>this.wayTo(controller,q.front);
    // Where there is no other pane the hand wipes away what she wrote.
    return list.filter(q=>!over(q)).slice(0,14).find(there)||list.filter(over).find(there)||null;
  }
  /** She has been: the hands are gone, and what she wrote stays where they were. */
  write(env,piece){
    const pane=this.mark||this.choose(env);this.wipe(this.mark);this.mark=null;this.last=0;
    if(pane&&piece){this.wipe(this.written);this.written=this.putUp(env.zone,pane,piece);}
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
  putUp(zone,{at,normal},what){
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(.50,.50),new THREE.MeshBasicMaterial({map:onTheGlass(what),transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));
    mesh.position.copy(at);mesh.rotation.y=Math.atan2(normal.x,normal.z);mesh.name=typeof what==='string'?'Glass_Written':'Glass_SmallHands';mesh.renderOrder=4;mesh.raycast=()=>{};zone.zoneGroup.add(mesh);
    return {mesh,at,normal,what,t:0};
  }
}
