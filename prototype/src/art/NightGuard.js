import * as THREE from 'three';

// Ring measurements on the two 1024 × 1536 character reference views.
// Each row gives height in the photo, left/right silhouette, depth and forward offset.
const sections = [
  // Head, neck, shirt and pelvis
  [[15,463,480,7,0],[24,442,506,34,0],[41,419,525,58,0],[68,396,544,75,0],[100,391,555,86,2],[140,399,563,84,3],[163,401,562,81,6],[195,427,554,77,4],[217,450,547,64,4],[232,480,532,35,3]],
  [[173,441,530,48,-4],[208,434,547,50,-6],[244,419,553,54,-8],[271,406,565,60,-9]],
  [[211,435,548,53,-12],[231,379,572,78,-12],[257,335,620,94,-15],[302,318,651,111,-14],[370,325,659,121,-10],[450,328,652,120,-10],[553,350,659,109,-7],[630,354,657,107,-7],[683,355,655,108,-7],[747,350,650,112,-8],[817,338,648,111,-12],[871,341,647,98,-14]],
  // Bent arms, shirt cuffs, hands and notebook
  [[249,328,370,38,-14],[287,303,358,51,-11],[359,273,342,55,-8],[433,223,328,63,-4],[469,191,303,60,0],[501,196,298,60,2],[555,203,283,53,10],[580,212,280,43,16],[633,251,312,37,39],[676,286,340,36,60],[712,321,386,37,69],[741,353,378,22,73]],
  [[250,603,633,28,-15],[288,615,668,49,-12],[357,644,699,53,-9],[413,652,758,60,-3],[463,684,796,64,5],[496,701,809,61,8],[551,709,799,50,19],[581,692,783,44,37],[614,650,750,42,53],[657,592,700,44,63],[678,566,641,35,69],[675,557,577,13,72]],
  [[535,565,595,15,72],[559,553,615,21,78],[600,549,618,26,91],[644,568,617,20,90],[651,577,593,10,87]],
  // Trousers and shoes, independent volumes so both soles meet the floor
  [[779,339,510,97,-9],[846,330,508,105,-12],[932,326,504,98,-11],[1028,326,489,87,-8],[1130,328,472,79,-3],[1224,327,457,74,0],[1340,325,447,72,2],[1411,309,440,65,4],[1455,323,431,53,5]],
  [[779,486,645,98,-8],[846,487,650,105,-13],[929,502,658,93,-11],[1008,511,655,84,-10],[1115,516,665,80,-8],[1223,529,665,74,-4],[1331,532,662,71,0],[1412,545,674,61,5],[1454,553,669,54,9]],
  [[1431,345,423,45,6],[1451,331,428,57,19],[1472,325,431,76,37],[1495,318,430,95,58],[1515,320,428,98,61],[1526,327,416,85,60]],
  [[1434,553,646,44,8],[1455,550,655,56,20],[1479,545,674,73,37],[1495,534,689,90,52],[1515,528,707,95,55],[1526,537,698,87,55]]
];

// View alignment at scalp, collar, belt, crotch, ankles and soles. The rear
// photograph was taken straight on; the front head leans slightly to one side.
const landmarks = [[15,14,43],[215,204,29],[300,288,14],[650,630,6],[870,867,0],[1440,1437,0],[1526,1525,0]];
function rearCoordinates(x,y) {
  const i=landmarks.findIndex(point=>point[0]>=y);
  const a=landmarks[Math.max(0,i-1)], b=landmarks[Math.max(0,i)];
  const t=a===b?0:(y-a[0])/(b[0]-a[0]);
  return [1024-x-(a[2]+t*(b[2]-a[2])),a[1]+t*(b[1]-a[1])];
}

export function createNightGuard() {
  const position=[], uv=[], color=[], index=[], breath=[];
  const scale=1.72/(1526-15), sides=12;
  for(const profile of sections){
    for(const rear of [false,true]){
      const first=position.length/3;
      for(const [y,left,right,depth,offset] of profile){
        for(let k=0;k<=sides;k++){
          const angle=Math.PI*k/sides;
          const x=(left+right)/2-(right-left)*Math.cos(angle)/2;
          const z=offset+(rear?-1:1)*Math.sin(angle)*depth;
          position.push((x-505)*scale,(1526-y)*scale,z*scale);
          const upperBody=THREE.MathUtils.clamp((730-y)/210,0,1);
          breath.push(0,.004*upperBody,.003*upperBody);
          const [px,py]=rear?rearCoordinates(x,y):[x,y];
          uv.push((rear?.5:0)+(px-160)/1408,1-py/1536);
          const shade=.77+.23*Math.sin(angle);
          color.push(shade,shade,shade);
        }
      }
      for(let row=0;row<profile.length-1;row++){
        for(let k=0;k<sides;k++){
          const a=first+row*(sides+1)+k,b=a+sides+1;
          if(rear)index.push(a,a+1,b,a+1,b+1,b);
          else index.push(a,b,a+1,a+1,b,b+1);
        }
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geometry.setIndex(index);
  geometry.morphTargetsRelative=true;
  geometry.morphAttributes.position=[new THREE.Float32BufferAttribute(breath,3)];
  const material=new THREE.MeshBasicMaterial({vertexColors:true,alphaTest:.48,color:0xe9e3d3});
  const actor=new THREE.Mesh(geometry,material);
  actor.name='NightGuard_OnDuty';
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    actor.onBeforeRender=()=>{actor.morphTargetInfluences[0]=.5+.5*Math.sin(performance.now()*.0013);};
  }
  actor.visible=false;
  material.map=new THREE.TextureLoader().load(
    `${import.meta.env?.BASE_URL||'./'}assets/characters/security/night-guard.webp`,
    ()=>{actor.visible=true;}
  );
  material.map.colorSpace=THREE.SRGBColorSpace;
  return actor;
}
