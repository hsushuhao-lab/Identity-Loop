// A desk, a chair or a bench that is seen is also felt. Most furniture gets its body where it is placed; what
// was only ever put there to be looked at gets one here, from its authored size, so also before its model has
// been downloaded. Called when everything else on the floor stands.
import {Box3,Vector3} from 'three';

/** min x,y,z, max x,y,z of the models as they are drawn. */
export const FURNITURE=Object.freeze({
  bench:[-.795,.03,-.278,.795,.843,.235],workDesk:[-.702,.01,-.363,.702,.76,.363],
  officeChair:[-.302,.01,-.26,.302,1.012,.308],storageCabinet:[-.45,0,-.225,.45,1.8,.284]
});
const covered=(box,colliders)=>{
  let held=0;
  for(const q of colliders){
    if(!q?.isBox3||q.isEmpty()||q.min.y>=box.max.y)continue;
    const w=Math.min(box.max.x,q.max.x)-Math.max(box.min.x,q.min.x),d=Math.min(box.max.z,q.max.z)-Math.max(box.min.z,q.min.z);if(w>0&&d>0)held+=w*d;
  }
  return held>=(box.max.x-box.min.x)*(box.max.z-box.min.z)*.35;
};
export function embodyFurniture(zone){
  const added=[];zone.zoneGroup.updateMatrixWorld(true);
  zone.zoneGroup.traverse(o=>{
    const size=o.name.startsWith('ArtAsset/')&&FURNITURE[o.name.slice(9)];if(!size)return;
    for(let p=o;p;p=p.parent)if(p.visible===false)return;
    const box=new Box3(new Vector3(...size.slice(0,3)),new Vector3(...size.slice(3))).applyMatrix4(o.matrixWorld);
    // A chair pushed under a desk, or lying on another floor's level, is somebody else's business.
    if(box.min.y>.3||box.max.y<.2||covered(box,zone.colliders))return;
    zone.colliders.push(box);added.push(box);
  });
  return added;
}
