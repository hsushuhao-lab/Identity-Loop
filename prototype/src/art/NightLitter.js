import * as THREE from 'three';

// Short collections at the edge of rooms. The gaps at doors, stairs and the
// middle of the corridor are intentional.
const corners={
  first_campus_1f:[[-10.50,-3.27],[13.11,-5.75],[14.25,6.37]],
  first_campus_2f:[[-5.8,2.72],[5.25,7.45],[16.20,-2.82],[14.9,5.75]],
  first_campus_3f:[[-19.45,9.48],[-11.8,-6.3],[7.94,7.65],[15.77,1.72]],
  first_campus_4f:[[-9.6,6.85],[2.45,-9.75],[6.83,8.05],[1.24,-17.74],[-4.82,-11.58]],
  first_campus_5f:[[-6.5,1.55],[-13.4,-19.9],[14.1,-19.9]],first_campus_7f:[[-4.2,1.6],[.25,-21.2],[11.5,.5]],
  first_campus_8f:[[-11.17,2.84],[-7.20,-2.35],[-3.20,-1.48]],
  skybridge:[[3.82,-1.41],[14.76,1.35],[34.20,-1.39],[57.77,1.34]],
  second_campus_1f:[[67.20,-4.8],[76.3,-5.6],[68.63,5.68]],
  second_campus_2f:[[64.3,-8.57],[67.9,2.91],[76.28,-8.48],[75.15,10.14]],
  second_campus_std:[[67.14,7.82],[72.43,-8.19],[77.45,-12.81],[82.15,8.71]],
  b1_dispatch_hub:[[-3.45,-2.21],[6.3,-7.31],[5.35,-12.62]],
  b2_archive:[[-3.2,-1.24],[3.48,-5.3],[1.57,-10.15]],
  phantom_6f:[[2.83,-9.72],[-3.0,-4.25],[2.33,-1.46]],
  ward_service_annex:[[-4.23,-2.20],[4.81,4.99],[5.3,-6.26]]
};
const aliases={second_campus_4f_story:'second_campus_std',second_campus_5f:'second_campus_std'};
const scraps=[
  {outline:[[-.068,-.028],[-.026,-.054],[.044,-.042],[.068,.017],[.026,.043],[-.059,.029]],color:0xa48b62,rise:.006},
  {outline:[[-.038,.009],[.012,-.040],[.049,-.020],[.024,.023],[-.003,.027]],color:0x6c8c8b,rise:.012},
  {outline:[[-.074,.003],[-.048,-.035],[.056,-.024],[.039,.016],[-.040,.026]],color:0xbab299,rise:.008},
  {outline:[[-.037,-.016],[.021,-.026],[.041,.012],[-.002,.034]],color:0x806754,rise:.008},
  {outline:[[-.114,-.142],[.069,-.154],[.092,.099],[.034,.14],[-.104,.14]],color:0xbca586,rise:.043},
  {outline:[[-.132,-.028],[.121,-.052],[.062,.063]],color:0x9bbabb,rise:.009},
  {outline:[[-.036,-.131],[.035,-.131],[.027,.12],[-.033,.096]],color:0xa54a2e,rise:.023}
];
const litterMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.77,side:THREE.DoubleSide});
litterMaterial.userData.sharedAsset=true;

export function buildNightLitter(zone,zoneId){
  const placements=corners[aliases[zoneId]||zoneId];
  if(!placements)return null;
  const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);
  const positions=[],colors=[],attached=[];
  zone.zoneGroup.updateWorldMatrix(true,true);
  ray.far=.2;
  for(const [cluster,[x,z]] of placements.entries()){
    for(let i=0;i<23;i++){
      const angle=cluster*.72+i*2.39,dist=.065+i*.046;
      const px=x+Math.cos(angle)*dist,pz=z+Math.sin(angle)*dist;
      const {outline,color,rise}=scraps[(i+cluster)%scraps.length],tone=new THREE.Color(color);
      const points=outline.map(([sx,sz])=>[
        px+sx*Math.cos(angle)-sz*Math.sin(angle),
        pz+sx*Math.sin(angle)+sz*Math.cos(angle)
      ]);
      const heights=points.map(([sx,sz])=>{
        ray.set(new THREE.Vector3(sx,.12,sz),down);
        return ray.intersectObjects(zone.walkables,false)[0]?.point.y;
      });
      if(heights.some(h=>h===undefined||Math.abs(h-heights[0])>.004))continue;
      if(zone.colliders.some(box=>box.min.y<.13&&box.max.y>0&&
        points.some(([sx,sz])=>sx>box.min.x&&sx<box.max.x&&sz>box.min.z&&sz<box.max.z)))continue;
      const y=heights[0]+.0018;
      for(let k=1;k<points.length-1;k++){
        const fold=k===points.length-2;
        for(const [vertex,offset] of [[0,0],[k,fold?rise:0],[k+1,0]]){
          positions.push(points[vertex][0],y+offset,points[vertex][1]);
          const value=offset?.79:1;
          colors.push(tone.r*value,tone.g*value,tone.b*value);
        }
      }
      attached.push({position:[px,y,pz],floor:heights[0]});
    }
  }
  if(!positions.length)return null;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const litter=new THREE.Mesh(geometry,litterMaterial);
  litter.name='HospitalFloorScraps';
  litter.receiveShadow=true;litter.raycast=()=>{};
  litter.userData.scrapSupports=attached;
  zone.zoneGroup.add(litter);
  return litter;
}

export function installNightLitter(zone,zoneId){
  if(typeof requestAnimationFrame!=='function')return;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(zone.zoneGroup.parent)buildNightLitter(zone,zoneId);
  }));
}
