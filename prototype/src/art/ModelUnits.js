// The people's files hold their points as 16-bit numbers and their directions as bytes (scripts/blender-people/
// slim.py). In the game both are plain metres again, so everything that measures a mesh may go on doing so.
import * as THREE from 'three';
export function inMetres(scene){
  const done=new Set();
  scene.traverse(node=>{
    const span=node.isMesh&&node.userData.span,geometry=node.geometry;if(!span||done.has(geometry))return;done.add(geometry);
    for(const [name,scale] of [['position',span],['normal',1]]){
      const from=geometry.attributes[name];if(!from||from.array instanceof Float32Array)continue;
      const to=new Float32Array(from.count*3);for(let i=0;i<from.count;i++){to[i*3]=from.getX(i)*scale;to[i*3+1]=from.getY(i)*scale;to[i*3+2]=from.getZ(i)*scale;}
      geometry.setAttribute(name,new THREE.BufferAttribute(to,3));
    }
    geometry.boundingBox=geometry.boundingSphere=null;geometry.computeBoundingBox();geometry.computeBoundingSphere();
  });
  return scene;
}
