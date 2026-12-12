// Wang, 1.72 m. Vertex coordinates and joint pivots are in metres, +Z forward.
// Reuse the original cylindrical UV strips for cloth, and project the closer
// desk portrait onto the cheeks and brow. Only a single PBR draw is needed.
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {sections, atlasRects} from '../../src/art/NightGuard.js';

const vec = (...args) => new T.Vector3(...args);
const angles = (...args) => new T.Quaternion().setFromEuler(new T.Euler(...args));
const z0 = .137;
const joints = [], positions = [], uvs = [], indices = [], weights = [], skin = [], colors = [];
const bones = {};
function joint(name, parent, ...position) {
  const b = new T.Bone();
  b.name = name;
  b.position.set(...position);
  if (parent) parent.add(b);
  b.userData.index = joints.length;
  joints.push(b);
  bones[name] = b;
  return b;
}
const hips = joint('Hips', null, 0, 0, z0);
const spine = joint('Spine', hips, 0, .955, 0);
const neck = joint('Neck', spine, 0, .49, .008);
const head = joint('Head', neck, 0, .074, .015);
const jaw = joint('Jaw', head, 0, .023, .019);
const white = [968, 950];
const swatches = new Map();
function vertex(x,y,z,b,uv=white,tint=0xffffff,b2=b,f=0) {
  positions.push(x,y,z+z0);
  if(uv===white) {
    if(!swatches.has(tint))swatches.set(tint,[24+48*swatches.size,964]);
    uv=swatches.get(tint);
    tint=0xffffff;
  }
  uvs.push(uv[0]/1024,1-uv[1]/1024);
  const c = new T.Color(tint);
  colors.push(...c.toArray().map(v=>Math.round(255*v)));
  skin.push(f===1?0:b.userData.index,f===0?0:b2.userData.index,0,0);
  weights.push(1-f,f,0,0);
}
// Profile rings are authored from top to bottom. The seam is at the nape.
function surface(rows,n,fn,from=-Math.PI,to=Math.PI) {
  const start = positions.length/3;
  for (const [row,values] of rows.entries()) {
    for (let i=0;i<=n;i++) {
      const a = from+(to-from)*i/n;
      fn(values, Math.sin(a),Math.cos(a),a,row);
      if (row && i) {
        const j=start+row*(n+1)+i;
        indices.push(j-n-2,j-1,j-n-1,j-n-1,j-1,j);
      }
    }
  }
}
function oval(b,tint,x,y,z,rx,ry,rz,n=10,uv=white) {
  const rows=Array.from({length:7},(_,i)=>i*Math.PI/6);
  surface(rows,n,(v,s,c)=>vertex(x+rx*Math.sin(v)*s,y+ry*Math.cos(v),z+rz*Math.sin(v)*c,b,uv,tint));
}
function atlas(part,theta,t) {
  const [u,v,w,h]=atlasRects[part];
  return [u+.5+(Math.abs(theta-Math.PI*1.5)<1e-5?1:(theta/(2*Math.PI)+1.25)%1)*(w-1),v+.5+t*(h-1)];
}
function uniform() {
  for (const part of [1,2,6,7,8,9]) {
    const data = sections[part], scale=1.72/1511;
    const start=data[0][0],end=data.at(-1)[0];
    surface(data,24,([py,l,r,depth,off],s,c,a)=>{
      const x=((l+r)/2-505+s*(r-l)/2)*scale;
      const y=(1526-py)*scale;
      const z=(off+depth*c)*scale;
      let t=(py-start)/(end-start);
      // The original photograph has a hand across the waist. Continue
      // the shirt below its pockets instead, leaving both arms free.
      if(part===2 && py>508 && py<750)t=(508-start+.12*(py-508))/(end-start);
      const uv = atlas(part,a,t);
      if (part===1) vertex(x*.86,y,z+.021,neck,uv,0xd3b7a5,head,T.MathUtils.smoothstep(y,1.46,1.52));
      else vertex(x,y,z,hips,uv,0xffffff,spine,T.MathUtils.smoothstep(y,.91,1.10));
    },-Math.PI/2,Math.PI*1.5);
  }
  // Thick belt and clasp sit proud of the pleated trousers.
  surface([[1,.175,.131],[.993,.179,.135],[.95,.181,.137],[.945,.175,.131]],32,
    ([y,rx,rz],s,c)=>vertex(rx*s,y,rz*c-.007,hips,white,0x30261f));
  oval(hips,0x9f865f,0,.973,.13,.032,.022,.005);
  oval(hips,0x352c24,0,.973,.134,.024,.016,.003);
  for(const side of [-1,1]) {
    oval(spine,0x534f43,side*.14,1.443,-.009,.045,.01,.035);
    oval(spine,0xb5aa8e,side*.125,1.453,.004,.007,.003,.007);
  }
  oval(spine,0xaaa597,.086,1.29,.11,.004,.037,.004);
  oval(spine,0xd0bd96,.086,1.328,.11,.005,.005,.005);
}
const profile = [
  // y, temple width, depth, forward offset, central relief
  [1.72,.004,.005,.006,0],[1.716,.028,.036,.005,0],[1.706,.050,.062,.003,0],
  [1.691,.067,.081,.003,0],[1.672,.078,.096,.003,0],[1.649,.084,.103,.004,0],
  [1.632,.085,.105,.006,.001],[1.620,.085,.104,.008,.002],[1.611,.084,.103,.008,.005],
  [1.603,.083,.098,.008,.008],[1.596,.083,.096,.009,.011],[1.588,.083,.097,.009,.014],
  [1.576,.082,.1,.011,.019],[1.563,.079,.098,.012,.025],[1.556,.078,.096,.014,.028],
  [1.55,.076,.093,.016,.02],[1.546,.075,.09,.018,.009],[1.537,.073,.086,.021,.004],
  [1.53,.071,.082,.025,.006],[1.524,.070,.08,.026,.006],[1.520,.069,.078,.027,.004],
  [1.514,.067,.074,.029,.006],[1.507,.064,.071,.032,.003],[1.495,.059,.064,.037,.004],
  [1.484,.049,.053,.043,.004],[1.475,.032,.037,.054,0],[1.471,.013,.014,.066,0]
];
// Bake the two UV projections onto one uninterrupted strip. Fade from the
// desk portrait back to the photographed profile before the temple or scalp.
const headUV=(a,y)=>[520+490*(a/(2*Math.PI)+.5),600+280*(1.72-y)/.249];
function bakeHead(ctx,portrait) {
  const hair=ctx.getImageData(0,0,1024,160).data;
  ctx.drawImage(portrait,512,585,512,683);
  const face=ctx.getImageData(512,585,512,350).data;
  const strip=ctx.createImageData(491,281);
  for(let j=0;j<=280;j++){
    const y=1.72-.249*j/280;
    const i=Math.max(1,profile.findIndex(([h])=>h<=y));
    const [y1,r1]=profile[i-1],[y2,r2]=profile[i];
    const radius=T.MathUtils.lerp(r1,r2,(y1-y)/(y1-y2));
    for(let k=0;k<=490;k++){
      const a=(k/490-.5)*2*Math.PI,x=radius*Math.sin(a);
      const [u,v]=atlas(0,a,j/280);
      const ox=296+1000*x-280*(y-1.597),oy=189-286*x-1040*(y-1.597);
      const blend=(1-T.MathUtils.smoothstep(Math.abs(a),.52,1.04))*
        T.MathUtils.smoothstep(y,1.475,1.509)*(1-T.MathUtils.smoothstep(y,1.646,1.69))*
        (1-T.MathUtils.smoothstep(ox,337,354));
      const original=4*(Math.floor(u)+1024*Math.floor(v));
      const detail=4*(Math.floor(ox*8/9)+512*Math.floor(oy*8/9));
      const dest=4*(j*491+k);
      for(let ch=0;ch<3;ch++)strip.data[dest+ch]=T.MathUtils.lerp(hair[original+ch],face[detail+ch],blend);
      strip.data[dest+3]=255;
    }
  }
  ctx.putImageData(strip,520,600);
}
function face() {
  surface(profile,56,([y,rx,rz,o,relief],s,c,a)=>{
    const z=o+rz*c+relief*Math.max(0,c)**27;
    const lip=T.MathUtils.smoothstep(y,1.518,1.524);
    vertex(rx*s,y,z,head,headUV(a,y),0xffffff,jaw,(1-lip)*Math.max(c,0)**2);
  });
  for (const sign of [-1,1]) {
    const side=sign>0?'L':'R';
    // A textured pinna sits over the temple, with an inset concha.
    surface([0,.22,.46,.78,1.18,1.6,2,2.6,Math.PI],12,(v,s,c)=>{
      const x=Math.sin(v)*s,y=Math.cos(v),z=Math.sin(v)*c;
      vertex(sign*.081+.013*x,1.573+.026*y,.005+.016*z,head,[sign>0?201-13*z:377+12*z,95-17*y],0xe9d7ca);
    });
    const x=sign*.032;
    const eye=joint('Eye'+side,head,x,.078,.062);
    const lid=joint('Lid'+side,head,x,.078,.062);
    // Sculpt the visible corneal cap. UVs on the globe carry Wang's iris.
    for (const upper of [false,true]) {
      surface([0,.25,.5,.75,1],12,(t,s,c)=>{
        const dy=upper?.007-t*.002*c:.005*c-.009*c*t;
        const xx=x+.015*s;
        const zz=.009+.097*Math.sqrt(1-(xx/.083)**2)+.005*c;
        vertex(xx,1.597+dy,zz+(upper?.001:0),upper?lid:eye,headUV(Math.asin(xx/.083),1.597+(upper?.009:dy)));
      },-Math.PI/2,Math.PI/2);
    }
  }
}
function arms() {
  for(const sign of [-1,1]) {
    const side=sign>0?'L':'R';
    const arm=joint('Arm'+side,spine,sign*.19,.461,.002);
    const elbow=joint('Elbow'+side,arm,0,-.288,0);
    const hand=joint('Wrist'+side,elbow,0,-.264,0);
    const x=sign*.19;
    const sleeve=[[.039,.02,.024],[.033,.049,.057],[.017,.059,.074],[.003,.068,.082],[-.025,.074,.084],
      [-.08,.063,.075],[-.149,.056,.066],[-.206,.057,.061],[-.255,.058,.06],
      [-.272,.060,.061],[-.3,.058,.058],[-.32,.055,.051],[-.334,.046,.046],
      [-.348,.044,.045],[-.393,.045,.046],[-.45,.039,.04],[-.507,.032,.033],[-.555,.029,.027]];
    // Split under the rolled cuff so the UVs don't interpolate through
    // the rest of the atlas. Both shoulders use the unlit cloth panel.
    surface(sleeve.slice(0,12),20,([dy,w,d],s,c)=>{
      const y=1.416+dy;
      const uv=[747+sign*s*28,34-dy*327];
      if(dy>-.149) {
        const blend=T.MathUtils.smoothstep(dy,-.1,.035);
        vertex(x+w*s-sign*.065*blend,y,.002+d*c,arm,uv,0xffffff,spine,blend);
      } else {
        vertex(x+w*s,y,.002+d*c,arm,uv,0xffffff,elbow,1-T.MathUtils.smoothstep(dy,-.335,-.249));
      }
    },-Math.PI/2,Math.PI*1.5);
    surface(sleeve.slice(11),20,([dy,w,d],s,c)=>{
      const t=(-dy-.32)/.235;
      const skinUV=[309-65*t+4*s,353+27*t+11*s];
      vertex(x+w*s,1.416+dy,.002+d*c,elbow,skinUV);
    });
    // A physical rolled cuff, watch, knuckles and individually curled fingers.
    for (const [y,r,tint] of [[1.104,.06,0x8a7f6f],[1.085,.059,0x71665a],...(sign>0?[[.885,.033,0x44332a]]:[])]) {
      surface([[.013,.83],[.010,1],[-.01,1],[-.013,.83]],16,
        ([dy,k],s,c)=>vertex(x+r*k*s,y+dy,.002+r*k*c,elbow,white,tint));
    }
    if (sign>0) {
      oval(elbow,0xb5ac94,x,.885,.037,.021,.02,.004);
      oval(elbow,0x282521,x,.885,.041,.017,.016,.002);
    }
    oval(hand,0xae7557,x,.823,.002,.043,.059,.026,16);
    for(const [i,len] of [.062,.071,.068,.056].entries()) {
      const fx=x+sign*(i-1.5)*.019;
      const finger=joint('Digit'+i+side,hand,fx-x,-.076,0);
      const rows=[[.009,.008,0],[-.005,.010,.001],[-len*.44,.009,.002],[-len*.8,.008,-.006],[-len,.006,-.011],[-len-.003,.001,-.011]];
      surface(rows,8,([dy,r,dz],s,c)=>vertex(fx+r*s,.788+dy,dz+r*c,finger,white,0xb87d5c));
      oval(finger,0xc18e75,fx,.793-len,-.001,.005,.008,.002,6);
    }
    oval(hand,0xb67b5a,x-sign*.038,.813,-.011,.017,.04,.015);
  }
}

// Bake a two-link reach to the actual handset. The palm stays above the
// counter as the elbow opens. No runtime IK component or scene lookup.
function reach(lean, wrist, tilt, extension=0) {
  const torso=angles(lean,0,0);
  const shoulder=bones.ArmL.position.clone().add(vec(.025*extension,.053*extension,.081*extension)).applyQuaternion(torso).add(spine.position);
  const toward=vec(...wrist).sub(shoulder);
  const d=toward.length();
  const along=(d*d+.288**2-.264**2)/(2*d);
  const normal=vec(1,-.85,-.12).projectOnPlane(toward.clone().normalize()).normalize();
  const upper=toward.clone().setLength(along).addScaledVector(normal,Math.sqrt(Math.max(0,.288**2-along**2)));
  const down=vec(0,-1,0);
  const a=new T.Quaternion().setFromUnitVectors(down,upper.clone().normalize());
  const b=new T.Quaternion().setFromUnitVectors(down,toward.sub(upper).normalize());
  return {Spine:torso,ArmL:torso.clone().invert().multiply(a),
    ElbowL:a.clone().invert().multiply(b),WristL:b.clone().invert().multiply(angles(tilt,0,0))};
}
function clips() {
  const Q=(name,times,poses)=>new T.QuaternionKeyframeTrack(name+'.quaternion',times,poses.flatMap(p=>p.toArray()));
  const pose=(name,values)=>Q(name,values.map(a=>a[0]),values.map(([,x,y=0,z=0])=>angles(x,y,z)));
  const clip=(name,...tracks)=>new T.AnimationClip(name,-1,tracks);
  const lower=pose('Head',[[0,.135,-.06,-.06],[2,.114,-.04,-.047],[4.7,.135,-.06,-.06]]);
  const idle=clip('Idle',lower,pose('Spine',[[0,.023],[2,.003],[3,.009],[4.7,.023]]),
    pose('ArmR',[[0,.09,0,-.16],[2,.085,0,-.17],[4.7,.09,0,-.16]]),
    pose('ElbowR',[[0,-.59,0,.41],[2,-.60,0,.43],[4.7,-.59,0,.41]]));
  const blink=clip('Blink',...['L','R'].map(s=>pose('Lid'+s,[[0,0],[.073,.42],[.117,.42],[.217,0],[3.62,0],[3.715,.42],[3.84,0],[8.84,0]])));
  const speak=clip('Speak',pose('Jaw',[[0,0],[.11,.116],[.19,.031],[.29,.078],[.45,0],[.59,.09],[.68,0],[.81,.036],[.96,0],[1.5,0]]));
  const listen=clip('Listen',pose('Head',[[0,-.049,.01,-.083],[.62,-.021,-.02,-.045],[1.9,-.049,.01,-.083]]));
  const turn=['Left','Right'].map((dir,i)=>clip('Look'+dir,
    pose('Neck',[[0,0,(i?1:-1)*.33],[1,0,(i?1:-1)*.33]])));
  const times=[0,.24,.48,.68,.9,1.1,1.29,1.46];
  // Coordinates are relative to the hip origin. Fingers settle over the
  // receiver at local (0.477, 1.295, 1.057), including the actor's 0.08 yaw.
  const keys=[
    reach(.02,[.194,.953,.212],-.52),reach(.02,[.194,.953,.212],-.52),
    reach(.12,[.265,1.097,.304],-.82),reach(.19,[.337,1.319,.354],-1.19),
    reach(.31,[.403,1.419,.531],-1.46,.12),reach(.48,[.466,1.43,.69],-1.57,.43),
    reach(.585,[.477,1.38,.795],-1.57,.86),reach(.605,[.477,1.326,.823],-1.57,1)];
  const call=clip('DeskCall',
    new T.VectorKeyframeTrack('ArmL.position',times,[0,0,0,0,.12,.43,.86,1].flatMap(e=>[.19+.025*e,.461+.053*e,.002+.081*e])),
    ...Object.keys(keys[0]).map(name=>Q(name,times,keys.map(k=>k[name]))),
    pose('Head',[[0,0],[.08,0],[.29,.22,.36,.016],[.7,.15,.38,.05],[1.46,-.27,.34,.036]]),
    pose('Neck',[[0,0],[.16,0],[.31,.035,.034],[1.46,.009,.055]]),
    ...['L','R'].map(s=>pose('Eye'+s,[[0,0],[.055,.053,.075],[.27,0],[1.46,0]])),
    ...[0,1,2,3].map(i=>pose('Digit'+i+'L',[[0,.23],[.71,.06],[1.29,-.05],[1.46,.06]])));
  // Start and end at a relaxed pose when the call is inactive.
  for(const name of ['ArmL','ElbowL','WristL'])idle.tracks.push(Q(name,[0,4.7],[keys[0][name],keys[0][name]]));
  return [idle,blink,speak,listen,...turn,call];
}
export async function build(images) {
  uniform();
  face();
  arms();
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('skinIndex',new T.Uint8BufferAttribute(skin,4));
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geometry.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const canvas=document.createElement('canvas');
  canvas.width=1024;
  canvas.height=1024;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,1024,1024);
  for (const [i,url] of images.entries()) {
    const img=new Image();
    img.src=url;
    await img.decode();
    if(i===0)ctx.drawImage(img,0,0);
    else bakeHead(ctx,img);
  }
  for(const [tint,[x,y]] of swatches) {
    ctx.fillStyle='#'+tint.toString(16).padStart(6,'0');
    ctx.fillRect(x-24,y-24,48,48);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.userData.mimeType='image/jpeg';
  const material=new T.MeshStandardMaterial({map,roughness:.93,metalness:0,emissiveMap:map,emissive:0x767171});
  material.name='Wang_FatiguesPortrait';
  const body=new T.SkinnedMesh(geometry,material);
  body.name='NightGuard_OnDuty';
  hips.updateMatrixWorld(true);
  body.bind(new T.Skeleton(joints));
  const scene=new T.Scene();
  scene.add(hips,body);
  console.log(joints.length,'joints',positions.length/3,'vertices',indices.length/3,'triangles');
  return await new GLTFExporter().parseAsync(scene,{animations:clips(),binary:true});
}
