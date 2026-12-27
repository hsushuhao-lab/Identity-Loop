import * as THREE from 'three';

// All distances are world metres. Trunks start at the same level as the
// courtyard. A moving observer can see between boughs and behind the cables.
export function verge(which) {
  const vertices=[],colors=[],uvs=[];
  const v=(...xyz)=>new THREE.Vector3(...xyz);
  let seed=199810;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const tint=new THREE.Color();
  function triangle(a,b,c,color,gain=1,leaf=false){
    vertices.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
    if(leaf)uvs.push(.5,.01,.01,.99,.99,.99);
    else uvs.push(.02,.02,.02,.02,.02,.02);
    tint.setHex(color).multiplyScalar(gain);
    for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b);
  }
  // Tapered wood, steel and porcelain, lit from above in the same batch.
  function rod(a,b,r,s,color,n=5){
    const up=b.clone().sub(a).normalize();
    const u=up.clone().cross(Math.abs(up.y)>.94?v(1,0,0):v(0,1,0)).normalize();
    const w=up.clone().cross(u);
    let p,q;
    for(let j=0;j<=n;j++){
      const theta=j*Math.PI*2/n;
      const normal=u.clone().multiplyScalar(Math.cos(theta)).addScaledVector(w,Math.sin(theta));
      const x=a.clone().addScaledVector(normal,r),y=b.clone().addScaledVector(normal,s);
      if(j){
        const light=.69+.26*normal.y-.2*normal.x;
        triangle(p,q,x,color,light);triangle(x,q,y,color,light);
      }
      p=x;q=y;
    }
  }
  const bark=0x283233,iron=0x303e42;
  // Irregular banks of rock and reeds break the waterline at each foothold.
  function footing(x,z,r){
    const wet=which==='bridge'||which==='office',level=wet?-5.4:-11.96;
    const peak=v(x,level+(wet?.62:.17),z);
    let last;
    for(let i=0;i<=22;i++){
      const a=i*Math.PI/11;
      const extent=r*(1+.19*Math.sin(a*3+x)+.1*Math.sin(a*7));
      const rim=v(x+Math.sin(a)*extent,level-.07,z+Math.cos(a)*extent*.66);
      if(last)triangle(peak,rim,last,wet?0x2c3732:0x313932,.6+.2*Math.sin(a*5));
      last=rim;
      for(let j=0;j<5;j++){
        const p=rim.clone().lerp(peak,.13+random()*.64);
        const tip=p.clone().add(v(random()*.28-.14,(.13+random()*.52)*(wet?1:.62),random()*.18-.09));
        triangle(p,p.clone().add(v(.045,0,.02)),tip,random()<.45?0x63724c:0x354338);
      }
    }
  }
  function pine(x,z,top,width){
    footing(x,z,which==='ground'?1.14:2.8);
    const h=top+12;
    let trunk=v(x,-12,z);
    for(let i=0;i<12;i++){
      const node=v(x+Math.sin(i*.48)*.16,top-(11-i)*h/12,z+Math.sin(i*.47)*.18);
      rod(trunk,node,.19-i*.014,.175-i*.014,bark);
      trunk=node;
      if(i<6)continue;
      for(let j=0;j<3;j++){
        const angle=i*2.4+j*2.1+random()*1.16;
        const lateral=v(Math.cos(angle),0,Math.sin(angle));
        const span=width*(1.25-i*.07)*(.65+random()*.72);
        const elbow=node.clone().addScaledVector(lateral,span*.58);elbow.y-=.12+random()*.28;
        const end=node.clone().addScaledVector(lateral,span);end.y+=random()*.48;
        rod(node,elbow,.055,.034,bark,3);rod(elbow,end,.036,.009,bark,3);
        for(let k=-1;k<=1;k++){
          const base=elbow.clone().lerp(end,.48+random()*.38);
          const tip=base.clone().add(v(-lateral.z*k*.45,.17+random()*.33,lateral.x*k*.45));
          rod(base,tip,.018,.004,bark,3);
          for(let l=0;l<11;l++){
            const a=random()*Math.PI*2, length=.31+random()*.63;
            const start=tip.clone().lerp(base,random()*.88);
            const edge=start.clone().add(v(Math.cos(a)*length,(random()-.36)*.64,Math.sin(a)*length));
            const half=v(-Math.sin(a)*.67,random()*.9-.45,Math.cos(a)*.67);
            triangle(start,edge.clone().add(half),edge.sub(half),random()<.6?0x263d36:0x42554a,.52+random()*.71,true);
          }
        }
      }
    }
  }
  // Insulated crossarms with two slack service lines. No cable runs through
  // the patient-side window or the east-bank lamp at the far end.
  function line(points){
    let previous;
    for(const [x,z,top] of points){
      if(which==='office'||which==='bridge')footing(x,z,2.15);
      rod(v(x,-12,z),v(x,top,z),.174,.094,0x667472,8);
      rod(v(x,top-.24,z-.81),v(x,top-.24,z+.81),.066,.066,iron,4);
      for(const side of [-1,1]){
        const a=v(x,top-.21,z+side*.63),b=v(x,top+.05,z+side*.63);
        rod(a,b,.04,.04,0x929b89);
        for(const y of [-.13,-.05,.03])rod(v(a.x,top+y,a.z),v(a.x,top+y+.03,a.z),.086,.05,0xa6aa93);
        if(!previous)continue;
        const from=v(previous[0],previous[2]+.05,previous[1]+side*.63);
        let last=from;
        for(let i=1;i<=18;i++){
          const t=i/18,node=from.clone().lerp(b,t);
          node.y-=(side>0?3.1:4.4)*t*(1-t);
          rod(last,node,.014,.014,0x172222,3);last=node;
        }
      }
      previous=[x,z,top];
    }
  }
  if(which==='ground'){
    // West of x 0 the building reaches out to z -20.6 on the second floor: the first of the pines stands behind it.
    line([[2.2,-16.5,-6.7],[24,-16,-6.1],[35,7,-6.8]]);
    // On both sides of the porch the ground floor reaches out to z -16.1: no trunk grows through its rooms.
    for(const [x,z,h] of [[-20.5,-24.5,-4],[2.4,-21,-3],[18.6,-19.5,-5],[33,-6,-4],[34,5.8,-3],[41,8,-5]])pine(x,z,h,2.3);
  }else if(which==='office'){
    // West of the corridor windows the floor reaches out to z -18.6, and the library to -20.6 as far as x 20.6: the line
    // runs behind it. Two small pines stand in the yard before the windows, the others beyond the building.
    line([[-9,-24.6,2.6],[8.6,-23.4,2.8],[27,-22,2.3]]);
    for(const [x,z,h,wide] of [[3.2,-6.1,3.3,1.5],[10.4,-6.0,3.5,1.5],[-5.4,-25.5,1.65,2.6],[14,-26,2.26,2.6],[26.4,-14,4,2.6]])pine(x,z,h,wide);
  }else{
    // On the eighth floor the garden reaches out to z 14.2 as far as x 20.4: wires and trunks stand behind it.
    const roof=which==='gallery';line([[-3,roof?18:9,2.7],[16,roof?17.4:8.5,2.85],[34.7,roof?14:10,2.37],[51,9,2.8],[68,11,2.2]]);
    // On the eighth floor the gallery stands where the first of these poles would be, and the passage to the bridge
    // where the others would: they stand beyond the outer wall.
    line([...(roof?[]:[[-8,-10,2.1]]),[8,roof?-23:-9,2.7],[26,roof?-22:-12,2.5],[40.8,roof?-19:-10,2.36],[53.7,-8.9,2.9]]);
    for(const [x,z,h] of [[roof?4.9:2.8,roof?18.6:8,roof?1.6:3.9],[10,roof?21:15,1.9],[17.6,roof?-23.5:-8,roof?1.5:3.6],[5.6,roof?-24:-11,roof?1.2:2.42],[13,roof?19:6.7,roof?1.4:3.4],
      [23,9,4],[29,-7.9,3.4],[36,13,2.5],[43.7,-9,3.8],[47,7.6,2.6],[56,13,3.6],[51,-15,1.7]]){
      if(which==='bridge'||x<23)pine(x,z,h,2.9);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  return geo;
}

const geometry=new Map();
let needles;
function branchTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const c=canvas.getContext('2d');
  c.fillStyle='#fff';c.fillRect(0,238,18,18);
  c.lineCap='round';
  function stroke(x,y,a,b,width,color){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  }
  stroke(128,255,126,18,3,'#91978e');
  for(let i=0;i<24;i++){
    const y=214-i*7.4,s=i%2?1:-1;
    const x=128+s*(.19+.105*Math.sin(i*2.23))*(255-y);
    const tip=Math.max(14,y-46+Math.sin(i)*17);
    stroke(128,y,x,tip,2.1,'#b1bcad');
    for(let j=0;j<28;j++){
      const t=j/28,bx=128+(x-128)*t,by=y+(tip-y)*t;
      const lean=(j%2?1:-1)*(2+8*Math.abs(Math.sin(i*6.5+j*31.7)));
      stroke(bx,by,bx+lean+s*6,by-5-12*Math.abs(Math.cos(j*23)),1.72+Math.cos(i+j)*.6,j%4?'#d2d9ce':'#fff');
    }
  }
  const map=new THREE.CanvasTexture(canvas);
  map.userData.sharedAsset=true;
  return map;
}

export function windowDepth(root,which){
  root.userData.grounds=which;
  // Reuse the geometry on return trips. Defer foliage work past the opening.
  if(typeof requestAnimationFrame!=='function')return;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!root.parent?.parent)return;
    if(!geometry.has(which)){
      const geo=verge(which);
      geo.userData.sharedAsset=true;
      geometry.set(which,geo);
    }
    needles??=branchTexture();
    const material=new THREE.MeshBasicMaterial({map:needles,alphaTest:.4,vertexColors:true,side:THREE.DoubleSide,fog:false});
    const edge=new THREE.Mesh(geometry.get(which),material);
    edge.name='Reservoir service line and pines';
    edge.raycast=()=>{};
    root.add(edge);
    if(which==='bridge'||which==='office')addWater(root,which==='bridge');
    tintVerge(root,root.userData.exteriorPhase);
  }));
}

export function tintVerge(root,phase){
  root.userData.exteriorPhase=phase;
  const factor=phase==='DEEP_NIGHT'?.33:phase==='DAWN'?.96:.81;
  for(const child of root.children){
    if(child.name==='Reservoir service line and pines')child.material.color.setScalar(factor);
    if(child.name==='Near water')child.material.uniforms.light.value=factor;
  }
}

function addWater(root,bridge){
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{seconds:{value:0},light:{value:1}},
    vertexShader:`
      varying vec3 point;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        point=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 point;
      uniform float seconds,light;
      void main(){
        vec2 p=point.xz;
        float distanceToBank=abs(p.y);
        float fade=1.-smoothstep(15.,26.,distanceToBank);
        vec3 eye=normalize(cameraPosition-point);
        float a=sin(17.*p.y+sin(2.*p.x+seconds*.37)*1.4+seconds*.92);
        float b=sin(27.*p.y+3.*sin(1.5*p.x+1.3*p.y)+seconds*.63);
        float spec=pow(max(0.,.55*a+.45*b),6.);
        vec3 col=mix(vec3(.008,.021,.019),vec3(.058,.094,.089),pow(1.-eye.y,2.));
        col+=vec3(.16,.2,.195)*spec*(.28+.24*sin(p.x*2.+p.y));
        gl_FragColor=vec4(col*light,fade);
        #include <colorspace_fragment>
      }`
  });
  const water=new THREE.Mesh(new THREE.PlaneGeometry(bridge?130:68,bridge?54:27),material);
  water.name='Near water';water.rotation.x=-Math.PI/2;
  water.renderOrder=-1;
  water.position.set(bridge?30:6,-5.4,bridge?0:-13.5);
  water.raycast=()=>{};
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    water.onBeforeRender=()=>{material.uniforms.seconds.value=performance.now()*.001;};
  root.add(water);
}
