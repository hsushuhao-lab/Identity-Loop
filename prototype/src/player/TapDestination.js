import {Raycaster,Vector2,Vector3} from 'three';

export function visibleInWorld(object){
  for(let node=object;node;node=node.parent)if(node.visible===false)return false;
  return true;
}

export function firstWorldSurface(controller,ray){
  const roots=controller.navigationRoot?[controller.navigationRoot]:[...controller.walkables,...controller.interactables.filter(o=>o?.isObject3D)];
  for(const hit of ray.intersectObjects(roots,true)){
    if(!visibleInWorld(hit.object))continue;
    let object=null;
    for(let node=hit.object;node;node=node.parent){
      if(node.userData?.interactable&&controller.interactables.includes(node)){object=node;break;}
    }
    const materials=Array.isArray(hit.object.material)?hit.object.material:[hit.object.material];
    if(!object&&!materials.some(m=>m&&m.visible!==false&&(!m.transparent||m.opacity>.01)))continue;
    return {hit,object};
  }
  return null;
}

export function pickTapDestination(controller,event,useCentre=false){
  const ndc=new Vector2();
  if(!useCentre){
    const rect=controller.domElement.getBoundingClientRect();
    if(!rect.width||!rect.height)return null;
    ndc.set((event.clientX-rect.left)/rect.width*2-1,-((event.clientY-rect.top)/rect.height)*2+1);
  }
  controller.camera.updateMatrixWorld(true);
  controller.navigationRoot?.updateWorldMatrix(true,true);
  const ray=controller.clickRaycaster;ray.setFromCamera(ndc,controller.camera);
  const surface=firstWorldSurface(controller,ray);
  if(!surface)return null;
  const {hit,object}=doorHardwareSurface(controller,surface,ray.ray.origin,ray.far);
  if(object)return {point:hit.point.clone(),stopDistance:1.5,focus:{object,id:object.userData.id,localPoint:object.worldToLocal(hit.point.clone())}};
  if(!controller.walkables.includes(hit.object))return null;
  const normal=hit.face?.normal.clone().transformDirection(hit.object.matrixWorld);
  if(!normal||normal.y<.5||Math.abs(hit.point.y-(controller.position.y-controller.eyeHeight))>.35)return null;
  if(controller.checkCollision(hit.point.x,hit.point.z)||controller.supportedHeight(hit.point.x,hit.point.z)===null)return null;
  return {point:hit.point.clone(),stopDistance:.4,focus:null};
}

// Use a second physical sight line from the same eye to a closed door's
// hardware. Neither input can select a reader hidden behind another wall.
export function doorHardwareSurface(controller,surface,origin,reach){
  const {hit}=surface;
  for(let leaf=hit.object;leaf;leaf=leaf.parent){
    if(!leaf.tapDoorHandles)continue;
    const points=leaf.tapDoorHandles.map(handle=>handle.getWorldPosition(new Vector3()))
      .sort((a,b)=>a.distanceToSquared(origin)-b.distanceToSquared(origin));
    for(const point of points){
      const direction=point.sub(origin),distance=direction.length();
      const towardHandle=new Raycaster(origin,direction.normalize(),0,Math.min(distance+.03,reach));
      const handle=firstWorldSurface(controller,towardHandle);
      if(handle?.object&&(handle.object===leaf||leaf.userData.doorId&&handle.object.userData.doorId===leaf.userData.doorId))return handle;
    }
    break;
  }
  return surface;
}

export function tapBoundaryAt(controller,x,z){
  const margin=controller.playerRadius+.05;
  return (controller.tapTravelBoundaries||[]).some(([min,max])=>x>=min[0]-margin&&x<=max[0]+margin&&z>=min[2]-margin&&z<=max[2]+margin);
}

export function tapFocusPoint(controller){
  const focus=controller.autoMoveFocus;
  if(!focus)return null;
  if(!controller.interactables.includes(focus.object)||!focus.object.userData.interactable||focus.id!==focus.object.userData.id||!visibleInWorld(focus.object))return false;
  return focus.object.localToWorld(focus.localPoint.clone());
}
