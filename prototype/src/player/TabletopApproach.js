import {Raycaster,Vector3} from 'three';
import {firstWorldSurface,tapBoundaryAt,tapFocusPoint} from './TapDestination.js';

// Only plan around the piece of low furniture the player actually reached.
// Doors, floor gaps and travel thresholds keep their normal collision rules.
export function tabletopApproach(controller,blocker){
  const target=tapFocusPoint(controller);
  if(!target||!blocker||blocker.max.y>=controller.position.y)return null;
  const start=controller.position;
  const aim=new Raycaster();
  function canRead(eye){
    const direction=target.clone().sub(eye);
    const distance=direction.length();
    if(distance>controller.raycaster.far||distance<.01)return false;
    aim.set(eye,direction.normalize());aim.far=distance+.02;
    return firstWorldSurface(controller,aim)?.object===controller.autoMoveFocus.object;
  }
  function clearWalk(from,to){
    const steps=Math.ceil(from.distanceTo(to)/.15);
    for(let i=1;i<=steps;i++){
      const t=i/steps,x=from.x+(to.x-from.x)*t,z=from.z+(to.z-from.z)*t;
      if(controller.checkCollision(x,z)||tapBoundaryAt(controller,x,z)||controller.supportedHeight(x,z)===null)return false;
    }
    return true;
  }
  if(canRead(start))return [];
  const pad=controller.playerRadius+.19,corners=[];
  for(const x of [blocker.min.x-pad,blocker.max.x+pad])
    for(const z of [blocker.min.z-pad,blocker.max.z+pad])
      corners.push(new Vector3(x,start.y,z));
  corners.sort((a,b)=>a.distanceTo(start)+a.distanceTo(target)-b.distanceTo(start)-b.distanceTo(target));
  for(const first of corners){
    if(first.distanceTo(start)>5||!clearWalk(start,first))continue;
    if(canRead(first))return [first];
    for(const next of corners){
      if(first===next||(first.x!==next.x&&first.z!==next.z)||first.distanceTo(next)>8)continue;
      if(canRead(next)&&clearWalk(first,next))return [first,next];
    }
  }
  return null;
}
