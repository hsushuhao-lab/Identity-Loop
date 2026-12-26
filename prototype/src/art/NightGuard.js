import * as THREE from 'three';
import {attachRemaster} from './RemasterAsset.js';
import {guardPerformance} from './GuardPerformance.js';
import {GuardRounds,guardBody,legRig} from './GuardRounds.js';

export function createNightGuard(isDeskPhoneRinging) {
  const actor = new THREE.Group();
  actor.visible = false;
  attachRemaster(actor, 'guard', (root, clips) => {
    const mesh = root.getObjectByName('NightGuard_OnDuty');
    // Reuse the uniform atlas for fine relief without a second texture fetch.
    for (const [name,scale] of [['NightGuard_OnDuty',.9],['Wang_Skin',.7]]) {
      const {material} = root.getObjectByName(name);
      material.bumpMap=material.map;
      material.bumpScale=scale;
    }
    legRig(mesh);
    const perform = guardPerformance(root,clips),rounds = new GuardRounds(),body = guardBody(root),from = new THREE.Vector3();
    // For photographs and checks: hold him in the middle of one thing.
    let held = null;actor.userData.rounds = rounds;actor.userData.show = act => { held = act; };
    const visitor = new THREE.Vector3();
    const speaker = document.getElementById('subtitle-speaker');
    const subtitle = document.getElementById('subtitle-text');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let last = performance.now();
    function update(camera) {
      const now = performance.now();
      const dt = reduced.matches ? 0 : Math.min(.14,(now-last)/1000);
      last = now;
      let near = Infinity;
      if (camera) {
        // How far from his place, not from him: he comes back for whoever stands at the desk.
        camera.getWorldPosition(visitor);
        if (actor.parent) near = Math.hypot(...actor.parent.worldToLocal(from.copy(visitor)).toArray().filter((_, i) => i !== 1));
        actor.worldToLocal(visitor);
      }
      const page = speaker?.closest('.visible') ? speaker.textContent+'　'+subtitle.textContent : '';
      const talking = page && (speaker.textContent==='警衛'||speaker.textContent==='王世榮');
      const ringing = isDeskPhoneRinging();
      perform(dt,visitor,ringing,talking?subtitle.textContent:'',reduced.matches,page);
      if (held) Object.assign(rounds,{x:held.x||0,z:held.z||0,yaw:held.yaw||0,speed:held.speed||0,phase:held.phase||0,act:held.act?[held.act,held.long||6]:null,time:held.time||0});
      else if (!reduced.matches) rounds.update(dt,ringing||!!page||near<4.4);
      actor.position.set(rounds.x,0,rounds.z);actor.rotation.y = rounds.yaw;
      body(rounds,held?1:dt);
      actor.updateMatrixWorld(true);
    }
    // A raycast can precede the first render. Bind the skin in the post's
    // world space before Three caches the character's bounding sphere.
    actor.updateWorldMatrix(true,false);
    update();
    mesh.onBeforeRender = (_renderer,_scene,camera) => update(camera);
    actor.visible = true;
  }).then(root => {
    if (!root && actor.parent) {
      const fallback = createLegacyGuard(isDeskPhoneRinging);
      actor.add(fallback);
      actor.visible = true;
    }
  });
  return actor;
}

// Ring measurements on the two 1024 × 1536 character reference views.
// Each row gives height in the photo, left/right silhouette, depth and forward offset.
export const sections = [
  // Head, neck, shirt and pelvis
  [[15,463,480,7,0],[24,442,506,34,0],[41,419,525,58,0],[68,396,544,75,0],[100,391,555,86,2],[122,395,559,85,2],[138,399,562,84,3],[145,400,563,84,3],[150,400,562,83,4],[155,401,562,82,4],[163,401,562,81,6],[182,418,558,78,5],[195,427,554,77,4],[217,450,547,64,4],[232,480,532,35,3]],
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

// Each strip wraps a complete volume. The three photographic views have
// already been aligned and blended, including the ears and temples.
export const atlasRects = [
  [4,4,384,156],[392,4,118,72],[4,168,584,340],[596,4,212,252],
  [812,4,208,224],[392,82,100,70],[4,516,240,344],[248,516,240,344],
  [500,516,200,52],[704,516,200,52]
];
const noseDepth = {122:5,138:14,145:17,150:15,155:8,163:2,182:4,195:2};

function createLegacyGuard(isDeskPhoneRinging) {
  const position=[], uv=[], color=[], index=[], breath=[], glance=[], nod=[];
  const scale=1.72/(1526-15), sides=12;
  for(const [part,profile] of sections.entries()){
    const [u,v,w,h]=atlasRects[part];
    const top=profile[0][0],bottom=Math.max(...profile.map(row=>row[0]));
    for(const rear of [false,true]){
      const first=position.length/3;
      for(const [y,left,right,depth,offset] of profile){
        for(let k=0;k<=sides;k++){
          const angle=Math.PI*k/sides;
          const x=(left+right)/2-(right-left)*Math.cos(angle)/2;
          const nose=part===0&&!rear?(noseDepth[y]||0)*Math.sin(angle)**8:0;
          const z=offset+(rear?-1:1)*Math.sin(angle)*depth+nose;
          position.push((x-505)*scale,(1526-y)*scale,z*scale);
          const upperBody=THREE.MathUtils.clamp((730-y)/210,0,1);
          breath.push(0,.004*upperBody,.003*upperBody);
          const turn=rear?1-k/(2*sides):k/(2*sides);
          uv.push((u+.5+turn*(w-1))/1024,1-(v+.5+(y-top)/(bottom-top)*(h-1))/864);
          // Neck fades into the collar. The unweighted torso and hand props
          // stay still while he looks up from the desk.
          const neck=part<2?1-THREE.MathUtils.smoothstep(y,188,251):0;
          const pivotX=(x-488)*scale,pivotY=(222-y)*scale,pivotZ=(z+4)*scale;
          glance.push(pivotZ*.18*neck,0,-pivotX*.18*neck);
          nod.push(0,-pivotZ*.11*neck,pivotY*.11*neck);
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
      // Cap the scalp and chin. Arms and legs terminate inside their cuffs.
      if(part===0){
        for(const row of [0,profile.length-1]){
          const start=first+row*(sides+1);
          for(let k=1;k<sides;k++){
            if(rear===(row===0))index.push(start,start+k+1,start+k);
            else index.push(start,start+k,start+k+1);
          }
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
  geometry.morphAttributes.position=[breath,glance,nod].map(values=>new THREE.Float32BufferAttribute(values,3));
  const material=new THREE.MeshBasicMaterial({vertexColors:true,alphaTest:.48,color:0xe9e3d3});
  const actor=new THREE.Mesh(geometry,material);
  actor.name='NightGuard_OnDuty';
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const visitor=new THREE.Vector3();
    let last=performance.now();
    actor.onBeforeRender=(_renderer,_scene,camera)=>{
      const now=performance.now(), dt=Math.min(.12,(now-last)/1000);
      last=now;
      actor.worldToLocal(camera.getWorldPosition(visitor));
      const distance=Math.hypot(visitor.x,visitor.z);
      const inFront=visitor.z>Math.abs(visitor.x)*.55;
      const attention=inFront?1-THREE.MathUtils.smoothstep(distance,1.8,3.5):0;
      const phone=isDeskPhoneRinging?.();
      const turn=phone ? .85 : attention*THREE.MathUtils.clamp(visitor.x,-1,1);
      const tilt=phone ? .9 : .62-attention*.92;
      const pose=actor.morphTargetInfluences;
      pose[0]=.5+.5*Math.sin(now*.0013);
      pose[1]=THREE.MathUtils.damp(pose[1],turn,4,dt);
      pose[2]=THREE.MathUtils.damp(pose[2],tilt,4,dt);
    };
  }
  actor.visible=false;
  material.map=new THREE.TextureLoader().load(
    `${import.meta.env?.BASE_URL||'./'}assets/characters/security/night-guard.webp`,
    ()=>{actor.visible=true;}
  );
  material.map.colorSpace=THREE.SRGBColorSpace;
  return actor;
}
