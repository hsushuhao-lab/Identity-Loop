import * as THREE from 'three';
import {SITE,STAND,ground} from './SiteView.js';

// All distances are world metres. Trunks start on the ground as it lies there (SiteView.js). A moving observer can see between boughs and behind the cables.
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
  // Where the yard, the bank or the slope is under this place, in the measures of the floor.
  const soil=(x,z)=>which==='ground'?-12:which==='bridge'?ground(x,z):SITE.yard-STAND[which==='office'?'first_campus_3f':'first_campus_8f'][1];
  // Irregular banks of rock and reeds break the waterline at each foothold.
  function footing(x,z,r){
    const wet=which!=='ground',level=soil(x,z)+.04;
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
    const low=soil(x,z),h=top-low;
    let trunk=v(x,low,z);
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
      rod(v(x,soil(x,z),z),v(x,top,z),.174,.094,0x667472,8);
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
  }else if(which==='gallery'){
    // On the eighth floor the garden reaches out to z 14.2 as far as x 20.4, and the gallery to the north outer wall: masts
    // and trunks stand behind them, on the bank. From there the lines go over the water to the slope by the second house.
    line([[-3,18,2.7],[16,17.4,2.85],[74,20.5,3.2]]);line([[8,-23,2.7],[18.6,-22,2.6],[74.5,-31,3]]);
    for(const [x,z,h] of [[4.9,18.6,1.6],[10,21,1.9],[17.6,-23.5,1.5],[5.6,-24,1.2],[13,19,1.4]])pine(x,z,h,2.9);
  }else{
    // The bridge: under it there is water. A mast on the roof of the first house, one on the slope before the second, and
    // between them the wires, beside the windows all the way. Trees only where there is ground: none on the way one looks
    // from the sight on the handrail to the ward across the lake.
    line([[-3,-9.5,2.9],[49.6,-10.4,2.8]]);line([[-3,9.6,2.7],[50.6,9.2,2.8],[57.2,16.6,3.4]]);
    for(const [x,z,h,wide] of [[47.4,-15.5,-6.5,2.6],[48.8,-25,-3,3],[58.0,-25.5,3.4,2.9],[46.6,7.4,-7.5,2.4],[49.4,14,-3.4,2.8],[54.6,19.5,2.2,2.9],[52.2,27,.4,3],[57.4,24,4.6,2.8]])pine(x,z,h,wide);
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
    tintVerge(root,root.userData.exteriorPhase);
  }));
}

export function tintVerge(root,phase){
  root.userData.exteriorPhase=phase;
  const factor=phase==='DEEP_NIGHT'?.33:phase==='DAWN'?.96:.81;
  for(const child of root.children){
    if(child.name==='Reservoir service line and pines')child.material.color.setScalar(factor);
  }
}
