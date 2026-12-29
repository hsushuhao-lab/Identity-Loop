import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const rearRadius=.30, casterRadius=.09;
const tire=0x363735, grip=0x323837, rim=0xa1a9a5, rod=0x838e8d;
const v=xyz=>new THREE.Vector3(...xyz);

// All parts in a batch share a material. Wheel geometry stays in axle space.
function batch(){
  const parts=[];
  function add(geometry,color){
    if(!geometry.attributes.color){
      const rgb=new THREE.Color(color),array=new Float32Array(geometry.attributes.position.count*3);
      for(let k=0;k<array.length;k+=3)rgb.toArray(array,k);
      geometry.setAttribute('color',new THREE.BufferAttribute(array,3));
    }
    parts.push(geometry);
  }
  function tube(a,b,r,color,sides=8){
    const delta=v(b).sub(v(a));
    const shape=new THREE.CylinderGeometry(r,r,delta.length(),sides,1,r<=.007);
    shape.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()));
    add(shape.translate(...a.map((n,i)=>(n+b[i])*.5)),color);
  }
  // Round each elbow of the continuous bent steel tubes.
  function bent(points,r,color){
    const curve=new THREE.CurvePath(),points3=points.map(v);
    let previous=points3[0];
    for(let i=1;i<points3.length-1;i++){
      const joint=points3[i];
      const before=joint.clone().lerp(points3[i-1],.13);
      const after=joint.clone().lerp(points3[i+1],.13);
      curve.add(new THREE.LineCurve3(previous,before));
      curve.add(new THREE.QuadraticBezierCurve3(before,joint,after));
      previous=after;
    }
    curve.add(new THREE.LineCurve3(previous,points3.at(-1)));
    add(new THREE.TubeGeometry(curve,points.length*4,r,7,false),color);
  }
  function hoop(x,r,section,color,segments=40){
    const ring=new THREE.TorusGeometry(r,section,8,segments);
    add(ring.rotateY(Math.PI/2).translate(x,0,0),color);
  }
  function block(pos,size,color){
    add(new THREE.BoxGeometry(...size).translate(...pos),color);
  }
  function roundedEnd(pos,r,color){
    add(new THREE.SphereGeometry(r,10,5).translate(...pos),color);
  }
  function armPad(x){
    const pad=new THREE.CapsuleGeometry(.023,.292,4,14);
    add(pad.rotateX(Math.PI/2).scale(1.38,.87,1).translate(x,.722,-.043),grip);
  }
  function footplate(x){
    const outline=new THREE.Shape();
    outline.moveTo(-.067,-.062);outline.lineTo(.064,-.062);
    outline.quadraticCurveTo(.077,-.062,.080,-.049);outline.lineTo(.084,.049);
    outline.quadraticCurveTo(.084,.064,.070,.064);outline.lineTo(-.070,.064);
    outline.quadraticCurveTo(-.084,.064,-.084,.049);outline.lineTo(-.080,-.049);
    outline.quadraticCurveTo(-.079,-.062,-.067,-.062);
    const shape=new THREE.ExtrudeGeometry(outline,{depth:.011,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:3});
    // ExtrudeGeometry emits individual triangle corners. The other parts are indexed.
    shape.setIndex(Array.from({length:shape.attributes.position.count},(_,i)=>i));
    add(shape.rotateX(-Math.PI/2).translate(x,.128,-.517),grip);
  }
  function fabric(nx,ny,sample,color){
    const surface=new THREE.PlaneGeometry(1,1,nx,ny),attr=surface.attributes.position;
    const rgb=new THREE.Color(color),tones=new Float32Array(attr.count*3);
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx*2-1,t=j/ny,k=j*(nx+1)+i;
      attr.setXYZ(k,...sample(u,t));
      // High points are polished by hands and clothing; the folds stay dull.
      const wear=.91+.18*u*u+.12*Math.exp(-18*((u+.28)**2+(t-.37)**2));
      tones.set([rgb.r*wear,rgb.g*wear,rgb.b*wear],k*3);
    }
    surface.setAttribute('color',new THREE.BufferAttribute(tones,3));
    surface.computeVertexNormals();
    add(surface,color);
  }
  function finish(parent,name,material){
    const mesh=new THREE.Mesh(mergeGeometries(parts),material);
    for(const part of parts)part.dispose();
    mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
    return mesh;
  }
  return {tube,bent,hoop,block,roundedEnd,armPad,footplate,fabric,finish};
}

// Fine embossed grain in the old hospital vinyl. Generated only in the two
// chair scenes, with no image request and no external environment map.
function upholsteryGrain(old){
  const size=128,pixels=new Uint8Array(size*size*4);
  let seed=1919;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const fiber=(y%3===0&&x%5<3)||(x%3===1&&y%5<2);
    const u=x/(size-1),t=y/(size-1),edge=Math.min(x,size-1-x,y,size-1-y);
    const shoulder=Math.exp(-9*((u-.38)**2+(t-.59)**2));
    const crease=Math.sin(t*27-u*8)*Math.exp(-4*u-.5*t)+Math.sin(t*34+u*16)*Math.exp(-5*(1-u));
    const stitch=(x+y)%6<4&&edge===3;
    const shade=THREE.MathUtils.clamp(203+(seed>>>28)-(fiber?10:0)+shoulder*(old?24:17)+crease*17+(stitch?32:0)-(edge===5?16:0),0,255);
    pixels.set([shade,shade,shade,255],(y*size+x)*4);
  }
  const texture=new THREE.DataTexture(pixels,size,size);
  texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.magFilter=THREE.LinearFilter;texture.needsUpdate=true;
  return texture;
}

function contactShadows(parent){
  const xyz=[],rgba=[],indices=[];
  function patch(x,z,rx,rz,density){
    const base=xyz.length/3;
    for(const r of [0,.48,1]){
      for(let i=0;i<12;i++){
        const angle=i*Math.PI/6;
        xyz.push(x+rx*r*Math.cos(angle),.006,z+rz*r*Math.sin(angle));
        rgba.push(.010,.014,.013,density*(1-r)*(1-r));
      }
    }
    for(let ring=0;ring<2;ring++)for(let i=0;i<12;i++){
      const a=base+12*ring+i,b=base+12*ring+(i+1)%12;
      indices.push(a,b,a+12,b,b+12,a+12);
    }
  }
  patch(0,-.020,.46,.62,.20);
  for(const side of [-1,1]){
    patch(side*.282,.13,.104,.157,.65);
    patch(side*.224,-.24,.072,.092,.66);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4));
  geometry.setIndex(indices);
  const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false}));
  mesh.name='Wheelchair_Contact';mesh.raycast=()=>{};parent.add(mesh);
}

// Local -Z is forward. Floor contact, arm height and footplate clearance use metres.
export function buildHospitalWheelchair(parent,{old=false}={}){
  const frame=batch(),trim=batch(),cloth=batch(),steel=old?0x9da29b:0xb5bfbc;
  const vinyl=old?0x6a5949:0x4c6067, piping=old?0x796b57:0x687673;
  const metal=new THREE.MeshStandardMaterial({vertexColors:true,roughness:old?.61:.39,metalness:.42});
  const upholstery=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,map:upholsteryGrain(old),side:THREE.DoubleSide});
  const rubber=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.70});
  const wheelFinish=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.22});
  const rear=[],casters=[];
  const back=(u,t)=>[u*.222,.487+t*.365-.012*(1-u*u)*t,.138+t*.075+(1-u*u)*(.043*Math.sin(Math.PI*t)-.008*Math.sin(3*Math.PI*t))];
  const seat=(u,t)=>[u*.222,.491-(1-u*u)*(.032+.007*Math.sin(Math.PI*t)+.003*Math.sin(11*u+3*t)),.145-t*.414];
  cloth.fabric(16,8,seat,vinyl);
  cloth.fabric(16,10,back,vinyl);
  const rearFace=(u,t)=>{const p=back(u,t);p[2]+=.020;return p;};
  const underside=(u,t)=>{const p=seat(u,t);p[1]-=.022;return p;};
  cloth.fabric(12,8,rearFace,vinyl);
  cloth.fabric(12,6,underside,vinyl);
  cloth.fabric(16,2,(u,t)=>{const p=seat(u,1);p[1]-=t*.022;return p;},piping);
  cloth.fabric(16,2,(u,t)=>{const p=back(u,1);p[2]+=t*.020;return p;},piping);

  for(const side of [-1,1]){
    const x=side*.224,sideName=side<0?'Left':'Right';
    // Back cane becomes the push handle. The welded side frame supports the
    // footrest hanger, swivel barrel and two short rear axle stubs.
    frame.bent([[x,.203,.214],[x,.485,.143],[x,.900,.223],[x,.925,.258],[x,.925,.365]],.014,steel);
    trim.tube([x,.925,.245],[x,.925,.375],.0165,grip,12);
    trim.roundedEnd([x,.925,.375],.0165,grip);
    frame.bent([[x,.210,.22],[x,.210,-.257],[x,.455,-.270],[x,.483,-.241],[x,.483,.149]],.014,steel);
    frame.tube([x,.21,.16],[x,.487,.12],.013,steel);
    frame.tube([x,.300,.130],[side*.292,.300,.130],.023,rod,12);
    frame.bent([[x,.48,-.215],[x,.685,-.215],[x,.700,-.173],[x,.700,.105],[x,.485,.134]],.011,steel);
    trim.armPad(x);
    cloth.fabric(8,2,(u,t)=>{const p=back(side,(u+1)/2);p[2]+=t*.020;return p;},piping);
    cloth.fabric(8,2,(u,t)=>{const p=seat(side,(u+1)/2);p[1]-=t*.022;return p;},piping);
    // Two crossing members hinge at a pin under the sling.
    frame.tube([x,.211,.032],[-x,.477,-.004],.012,steel);
    frame.tube([x,.211,-.127],[-x,.477,-.161],.012,steel);
    frame.bent([[x,.454,-.249],[x,.408,-.327],[side*.201,.157,-.490],[side*.188,.138,-.515]],.013,steel);
    const fx=side*.138;
    frame.tube([side*.208,.129,-.513],[side*.063,.129,-.513],.009,rod);
    trim.footplate(fx);
    for(let k=-2;k<=2;k++)trim.block([fx,.143,-.517+k*.022],[.137,.004,.005],0x5e625b);
    // Side guard and tyre brake just ahead of the rear wheel.
    cloth.fabric(4,2,(u,t)=>[side*.231,.503+t*(.078+.040*(u+1)/2),-.173+.274*(u+1)/2],vinyl);
    frame.bent([[side*.242,.477,-.088],[side*.25,.516,-.117],[side*.25,.555,-.149]],.007,rod);
    trim.tube([side*.25,.534,-.132],[side*.25,.558,-.153],.011,grip);

    // Sling edge binding wraps around the seat rail and back cane.
    trim.tube(seat(side,0),seat(side,1),.006,piping);
    trim.tube(back(side,0),back(side,1),.007,piping);
    // Short, double-needle stitches catch the corridor light on the folded edge.
    for(let i=0;i<12;i++){
      const a=back(side*.954,i/12+.018),b=back(side*.954,i/12+.062);
      a[2]-=.002;b[2]-=.002;
      trim.tube(a,b,.0016,piping,4);
    }
    const wheel=batch();
    wheel.hoop(0,.281,.019,tire);
    wheel.hoop(0,.263,.010,rim);
    wheel.hoop(side*.043,.253,.009,old?0x8d9187:rim);
    wheel.tube([-.030,0,0],[.030,0,0],.025,rod,16);
    for(let i=0;i<24;i++){
      const angle=i*Math.PI/12;
      const flange=(i%2===0?1:-1)*.021;
      const hubAngle=angle+(i%2===0?.44:-.44);
      wheel.tube([flange,.022*Math.sin(hubAngle),.022*Math.cos(hubAngle)],
        [0,.262*Math.sin(angle),.262*Math.cos(angle)],.0025,old?0x909187:0xb2b9b4,5);
      if(i%4===0)wheel.tube([0,.260*Math.sin(angle),.260*Math.cos(angle)],
        [side*.043,.253*Math.sin(angle),.253*Math.cos(angle)],.0045,rod,6);
    }
    const drive=wheel.finish(parent,'Wheelchair_Rear'+sideName,wheelFinish);
    drive.position.set(side*.282,rearRadius,.13);rear.push(drive);

    // The swivel stem leads the caster axle. Only the old left fork tracks askew.
    frame.tube([x,.176,-.270],[x,.260,-.270],.020,rod,12);
    const swivel=new THREE.Group();swivel.position.set(x,0,-.270);
    swivel.rotation.y=old&&side<0?.23:0;parent.add(swivel);
    const fork=batch();
    fork.tube([-.028,.180,0],[.028,.180,0],.014,rod);
    for(const s of [-1,1])fork.bent([[s*.025,.181,0],[s*.025,.158,.009],[s*.025,.090,.030]],.007,steel);
    fork.tube([-.032,.090,.03],[.032,.090,.03],.009,rod);
    fork.finish(swivel,'Wheelchair_Fork'+sideName,metal);
    const caster=batch();
    caster.hoop(0,.075,.015,tire,24);
    caster.tube([-.013,0,0],[.013,0,0],.061,old?0x747772:0x737e7e,20);
    caster.tube([-.017,0,0],[.017,0,0],.018,rim,12);
    const front=caster.finish(swivel,'Wheelchair_Caster'+sideName,wheelFinish);
    front.position.set(0,casterRadius,.030);casters.push(front);
  }
  frame.tube([0,.344,-.160],[0,.344,.044],.015,rod,12);
  // Folded-over hems trace the actual curved lip of the sling.
  for(const [point,t] of [[seat,1],[back,1]]){
    for(let i=0;i<8;i++)trim.tube(point(i/4-1,t),point((i+1)/4-1,t),.004,piping,6);
  }
  if(old){
    // Two pressed channels curve with the tension in the original backrest.
    for(const height of [.46,.73]){
      cloth.fabric(16,2,(u,t)=>{
        const p=back(.93*u,height-.055*(1-u*u)+.019*t);
        p[2]-=.004;return p;
      },0x473d34);
    }
    // A single saddle-stitched repair covers the torn corner nearest the cane.
    const repair=(u,t)=>{
      const p=back(.54+.27*u+.060*t,.11+.27*t+.027*u);
      p[2]-=.006;return p;
    };
    cloth.fabric(8,5,repair,0x85735d);
    for(let i=0;i<7;i++){
      for(const edge of [-1,1]){
        trim.tube(repair(edge*.92,i/7+.018),repair(edge*.92,i/7+.104),.0018,0xb7a589,4);
        const row=edge<0?.068:.93;
        trim.tube(repair(2*i/7-.96,row),repair(2*i/7-.78,row),.0018,0xb7a589,4);
      }
    }
  }else{
    const pocket=(u,t)=>[u*.147,.577+t*.137,.225+t*.034+.021*(1-u*u)];
    cloth.fabric(8,4,pocket,0x40555a);
    for(const s of [-1,1])trim.tube(pocket(s,0),pocket(s,1),.004,piping,6);
    for(let i=0;i<6;i++)trim.tube(pocket(i/3-1,1),pocket((i+1)/3-1,1),.005,piping,6);
  }
  frame.finish(parent,'Wheelchair_Frame',metal);
  trim.finish(parent,'Wheelchair_BindingAndTrim',rubber);
  cloth.finish(parent,'Wheelchair_Sling',upholstery);
  contactShadows(parent);
  return {roll(distance){
    for(const wheel of rear)wheel.rotation.x=distance/rearRadius;
    for(const wheel of casters)wheel.rotation.x=distance/casterRadius;
  }};
}
