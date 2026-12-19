import {Box3,Vector3,Ray,Matrix4} from 'three';

// The fitted guard extends 36 cm from the pivot before turning or walking.
// Reserve the shoulders and swing of the hands, not just a point at eye level.
const radius=.44;
const furniture=new WeakMap();
const propName=/desk|table|shel[fv]|cabinet|counter|chair|seat|trolley|cart|bench|planter|vending|aquarium|sofa|wardbed|workstation|書架|桌|工作車|櫃檯|椅/i;

// Some older decorative furniture has no player collider. Keep a small
// independent list for apparitions without changing player navigation.
export function prepareHall(zone){
  zone.zoneGroup.updateWorldMatrix(true,true);
  const props=[],matrix=new Matrix4();
  function add(bounds,world,prop){
    const box=bounds.clone().applyMatrix4(world);
    const width=box.max.x-box.min.x,depth=box.max.z-box.min.z;
    if(box.max.y<.12||box.min.y>1.96||width>12||depth>12)return;
    if(!prop&&(width<.32||depth<.32))return;
    props.push(box);
  }
  zone.zoneGroup.traverseVisible(o=>{
    if(!o.isMesh||o.material?.visible===false||o.material?.opacity===0)return;
    const prop=propName.test(o.name+' '+o.parent?.name);
    const g=o.geometry;
    if(!prop&&g.type!=='BoxGeometry')return;
    if(g.parameters?.radiusTop<.04)return;
    if(!g.boundingBox)g.computeBoundingBox();
    if(!o.isInstancedMesh)return add(g.boundingBox,o.matrixWorld,prop);
    // Keep the gaps between repeated chairs and cabinets available.
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,matrix);
      add(g.boundingBox,matrix.premultiply(o.matrixWorld),prop);
    }
  });
  furniture.set(zone,props);
}

export function obstacles(zone,controller){
  const boxes=zone?.colliders??controller.colliders??[];
  const other=controller.colliders&&boxes!==controller.colliders?controller.colliders:[];
  if(zone?.zoneGroup&&!furniture.has(zone)){
    prepareHall(zone);
  }
  return boxes.concat(other,furniture.get(zone)??[]);
}

// A single unmodified horizontal floor can prove support for the complete
// swept rectangle. At seams, on steps and over gaps keep the controller probes.
export function flatFloorCovers(controller,x0,z0,x1,z1,margin){
  if(!controller.walkables?.length||Math.abs(controller.position.y-controller.eyeHeight)>.01)return false;
  let covered=false;
  for(const floor of controller.walkables){
    const g=floor.geometry,e=floor.matrixWorld?.elements;
    if(g?.type!=='PlaneGeometry'||g.attributes.position.version||!e||
       Math.abs(e[13])>.001||Math.abs(e[1])+Math.abs(e[2])+Math.abs(e[4])+Math.abs(e[5])>.00001||e[9]<=0)return false;
    const w=Math.abs(e[0])*g.parameters.width/2-margin;
    const d=Math.abs(e[6])*g.parameters.height/2-margin;
    if(Math.max(Math.abs(x0-e[12]),Math.abs(x1-e[12]))<=w&&
       Math.max(Math.abs(z0-e[14]),Math.abs(z1-e[14]))<=d)covered=true;
  }
  return covered;
}

const ray=new Ray(),expanded=new Box3(),hit=new Vector3();
export function pathClear(boxes,from,to,width=radius){
  ray.origin.set(from.x,0,from.z);
  ray.direction.set(to.x-from.x,0,to.z-from.z);
  const length=ray.direction.length();
  ray.direction.normalize();
  for(const box of boxes){
    if(!box?.isBox3||box.max.y<=to.y+.045||box.min.y>=to.y+1.91||box.isEmpty())continue;
    expanded.copy(box);
    expanded.min.set(box.min.x-width,-1,box.min.z-width);
    expanded.max.set(box.max.x+width,1,box.max.z+width);
    if(expanded.containsPoint(ray.origin)||ray.intersectBox(expanded,hit)&&hit.distanceTo(ray.origin)<=length)return false;
  }
  return true;
}

const body=new Box3();
export function guardFits(zone,controller,p){
  body.min.set(p.x-radius,p.y+.045,p.z-radius);
  body.max.set(p.x+radius,p.y+1.91,p.z+radius);
  return !zone.colliders?.some(b=>b.intersectsBox(body))&&
    !(controller.colliders!==zone.colliders&&controller.colliders?.some(b=>b.intersectsBox(body)))&&
    Math.hypot(p.x-controller.position.x,p.z-controller.position.z)>.77;
}

export function findBehindFloorSpot(controller,camera,distances=[1.95,2.35,1.65,2.75],zone){
  const origin=controller?.position;
  if(!origin)return null;
  const back=new Vector3();
  if(camera?.getWorldDirection)camera.getWorldDirection(back).negate();
  else back.set(Math.sin(controller.yaw||0),0,Math.cos(controller.yaw||0));
  if(Math.hypot(back.x,back.z)<.1)return null;
  const bearing=Math.atan2(back.x,back.z);
  const ground=(origin.y??1.7)-(controller.eyeHeight??1.7);
  const boxes=obstacles(zone,controller);
  const supported=(x,z)=>{
    if(!controller.supportedHeight)return true;
    const y=controller.supportedHeight(x,z);
    return Number.isFinite(y)&&Math.abs(y-ground)<.09;
  };
  for(const offset of [0,.26,-.26,.52,-.52]){
    const yaw=bearing+offset,dx=Math.sin(yaw),dz=Math.cos(yaw);
    for(const distance of distances){
      const x=origin.x+dx*distance,z=origin.z+dz*distance;
      const spot={x,z,y:ground,yaw};
      if(!pathClear(boxes,origin,spot))continue;
      // Keep the entire approach on one uninterrupted patch of floor.
      if(flatFloorCovers(controller,origin.x,origin.z,x,z,.51)&&supported(x,z))return spot;
      let safe=true;
      const n=Math.ceil(distance/.19);
      for(let i=1;i<=n;i++){
        const a=origin.x+dx*distance*i/n,b=origin.z+dz*distance*i/n;
        if(controller.checkCollision?.(a,b)||!supported(a,b)){safe=false;break;}
      }
      if(!safe||!supported(x+.3,z)||!supported(x-.3,z)||!supported(x,z+.3)||!supported(x,z-.3))continue;
      spot.y=controller.supportedHeight?.(x,z)??ground;
      return spot;
    }
  }
  return null;
}
