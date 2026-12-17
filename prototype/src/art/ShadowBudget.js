import * as THREE from 'three';

// Keep structural silhouettes and characters in the shadow map. At floor
// level, a single combined set of soft contacts survives even without shadows.
export function groupContactShadows(root){
  const positions=[],uvs=[],p=new THREE.Vector3(),scale=new THREE.Vector3();
  const seen=new Set();
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert();
  root.traverse(mesh=>{
    // The CPR trainer's dedicated light is part of its silhouette cue.
    if(mesh.name==='Annie_Local_CoolWhite_Practical')return;
    if(mesh.isSpotLight||mesh.isPointLight){mesh.castShadow=false;return;}
    if(!mesh.isMesh||!mesh.castShadow||mesh.isSkinnedMesh||mesh.isInstancedMesh)return;
    const geo=mesh.geometry;
    // Use existing primitive dimensions; do not scan vertex buffers at entry.
    const dims=geo.parameters;
    if(!dims?.width||!dims?.height||!dims?.depth)return;
    scale.setFromMatrixScale(mesh.matrixWorld);
    const w=dims.width*scale.x,h=dims.height*scale.y,d=dims.depth*scale.z;
    if(Math.max(w,h,d)>.94&&Math.min(w,h,d)>.09||h>1.25)return;
    mesh.castShadow=false;
    p.setFromMatrixPosition(mesh.matrixWorld).applyMatrix4(inverse);
    if(w<.08||d<.08||Math.abs(p.y-h/2)>.04||Math.max(w,d)>1)return;
    const key=Math.round(p.x*5)+','+Math.round(p.z*5);
    if(seen.has(key))return;
    seen.add(key);
    for(const [u,v] of [[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]]){
      positions.push(p.x+(u-.5)*(w+.18),.006,p.z+(v-.5)*(d+.18));uvs.push(u,v);
    }
  });
  if(!positions.length)return;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  const contacts=new THREE.Mesh(geometry,new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 xy;void main(){xy=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 xy;void main(){gl_FragColor=vec4(.02,.015,.012,.26*(1.-smoothstep(.18,.5,length(xy-.5))));}'
  }));
  contacts.name='SmallPropContacts';contacts.raycast=()=>{};root.add(contacts);
}
