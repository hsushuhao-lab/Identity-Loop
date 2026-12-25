// A door is open or shut at once: what stops the player, the keys and the labels never wait.
// Only its leaf takes the time a leaf takes. A floor nobody is walking on has no travel at all.

const LIVE=250;
const SECONDS={rotation:.62,position:.78},WAIT=.17;
/** Opening: a push, then it runs out and settles. Shutting: it gathers way and stops in the frame. */
export function leafAt(t,opening){
  if(t<=0)return 0;if(t>=1)return 1;
  const s=t*t*(3-2*t);
  return opening?s+.035*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.62)/.38)))*(1-t)*2.2:.35*s+.65*t**1.9*(1.9-.9*t);
}
/** A leaf that comes towards whoever opened it does not go through their eyes: it is past them at once.
    hinge: Object3D of the leaf, along +X. Says whether at this angle the leaf is where somebody stands. */
export function inTheWay(hinge,width,angle,at,near=.42){
  const p=hinge.parent.worldToLocal(at.clone()).sub(hinge.position),r=Math.hypot(p.x,p.z);if(r>width+near)return false;
  const along=p.x*Math.cos(angle)-p.z*Math.sin(angle),off=Math.abs(p.x*Math.sin(angle)+p.z*Math.cos(angle));
  return along>-near&&off<near;
}
/** parts: [[Euler or Vector3, axis, where it was, blocked(angle, eye)?]]. Called after the leaf has been put where it belongs. */
export function travel(zone,parts,opening,now=performance.now()){
  if(!(now-(zone.doorsLive??-Infinity)<LIVE))return;
  const list=zone.doorsTravelling??=[];
  for(const [target,axis,from,blocked] of parts){
    const old=list.findIndex(d=>d.target===target);if(old>=0)list.splice(old,1);
    const to=target[axis];if(Math.abs(to-from)<1e-4)continue;
    list.push({target,axis,from,to,opening,blocked,t:-WAIT,seconds:target.isEuler?SECONDS.rotation:SECONDS.position});target[axis]=from;
  }
}
export function moveDoors(zone,dt,still=false,now=performance.now(),eye=null){
  if(!zone)return;
  // Someone was away: whatever was moving has long come to rest.
  const back=now-(zone.doorsLive??-Infinity)>LIVE*4;zone.doorsLive=still?-Infinity:now;
  const list=zone.doorsTravelling;if(!list?.length)return;
  for(let i=list.length-1;i>=0;i--){
    const d=list[i];d.t+=dt;let k=still||back?1:Math.min(1,d.t/d.seconds);
    const at=()=>k>=1?d.to:d.from+(d.to-d.from)*leafAt(k,d.opening);
    if(eye&&d.blocked)while(k>0&&k<1&&d.blocked(at(),eye)){k=Math.min(1,k+.03);d.t=k*d.seconds;}
    d.target[d.axis]=at();
    if(k>=1)list.splice(i,1);
  }
}
