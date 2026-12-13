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
    if(!swatches.has(tint))swatches.set(tint,[12+24*swatches.size,1012]);
    uv=swatches.get(tint);
    tint=0xffffff;
  }
  uvs.push(uv[0]/1024,1-uv[1]/1024);
  const c = new T.Color(tint);
  colors.push(...c.toArray().map(v=>Math.round(255*v)));
  const weight=Math.round(255*f);
  skin.push(weight===255?0:b.userData.index,weight===0?0:b2.userData.index,0,0);
  weights.push(255-weight,weight,0,0);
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
// Project the same shirt across the shoulder cap and chest, including
// the collar, epaulettes and the original pen tucked into the pocket.
function shirtUV(x,y) {
  const u=294+940*x;
  const v=Math.min(514,y>1.374
    ?382-(y-1.374)*(528+300*T.MathUtils.smoothstep(Math.abs(x),.045,.13))
    :382+(1.374-y)*675);
  return [178+(u-8)*13/28,866+(v-246)*13/28];
}
function uniform() {
  for (const part of [1,2,6,7,8,9]) {
    const data = sections[part], scale=1.72/1511;
    const start=data[0][0],end=data.at(-1)[0];
    if(part===2){
      // Stop the shirt at the belt. The reference's lower strip includes
      // the old notebook and fingers that are now separate moving volumes.
      const rows=data.slice(0,9);
      for(const front of [true,false]){
        surface(rows,16,([py,l,r,depth,off],s,c,a)=>{
          const x=((l+r)/2-505+s*(r-l)/2)*scale;
          const y=(1526-py)*scale,z=(off+depth*c)*scale;
          const uv=front?shirtUV(x,y):atlas(part,a,Math.min(.47,(py-start)/(end-start)));
          vertex(x,y,z,hips,uv,front?0xffffff:0xbfbbb3,spine,T.MathUtils.smoothstep(y,.91,1.10));
        },front?-Math.PI/2:Math.PI/2,front?Math.PI/2:1.5*Math.PI);
      }
      continue;
    }
    const rows=part===6||part===7?[[653,...data[0].slice(1)],...data]:data;
    surface(rows,24,([py,l,r,depth,off],s,c,a)=>{
      const x=((l+r)/2-505+s*(r-l)/2)*scale;
      const y=(1526-py)*scale;
      const z=(off+depth*c)*scale;
      const uv = atlas(part,a,Math.max(0,(py-start)/(end-start)));
      if (part===1) vertex(x*.94,y,z+.021,neck,uv,0xd3b7a5,head,T.MathUtils.smoothstep(y,1.46,1.52));
      else vertex(x,y,z,hips,uv,0xffffff,spine,T.MathUtils.smoothstep(y,.91,1.10));
    },-Math.PI/2,Math.PI*1.5);
  }
  // Thick belt and clasp sit proud of the pleated trousers.
  surface([[1,.175,.131],[.993,.179,.135],[.95,.181,.137],[.945,.175,.131]],32,
    ([y,rx,rz],s,c)=>vertex(rx*s,y,rz*c-.007,hips,white,0x30261f));
  oval(hips,0x9f865f,0,.973,.13,.032,.022,.005);
  oval(hips,0x352c24,0,.973,.134,.024,.016,.003);
  // Close the back of the collar around the neck. The V and lapels in
  // front are photographed with the shirt, so the two layers meet inside.
  surface([[1.475,.042],[1.487,.066],[1.484,.082],[1.445,.098]],32,([y,r],s,c)=>{
    vertex(-.008+r*s,y-.078*Math.max(c,0)**2,.005+.92*r*c,spine,
      [744+s*26,82-(y-1.44)*630],0xa6a099);
  });
  for(const side of [-1,1]){
    // Folded shoulder straps with a dull brass fastening. The outboard
    // end sinks into the sleeve instead of floating above the seam.
    const band=[[.068,0,1.461],[.091,.019,1.473],[.116,.022,1.462],[.15,.022,1.451],[.179,.02,1.435],[.187,0,1.422]];
    surface(band,8,([x,w,y],s,c)=>vertex(side*x-.013,y-.004+.009*c,-.007-side*w*s,spine,[750+18*s,50+260*x],0xa19e93));
    oval(spine,0x9d8b6d,side*.104-.013,1.473,-.007,.006,.0025,.006,8);
  }
}
const profile = [
  // y, temple width, depth, forward offset, central relief
  [1.72,0,0,.006,0],[1.716,.028,.036,.005,0],[1.706,.050,.062,.003,0],
  [1.691,.067,.081,.003,0],[1.672,.078,.096,.003,0],[1.649,.084,.103,.004,0],
  [1.632,.085,.105,.006,.001],[1.620,.085,.104,.008,.002],[1.611,.084,.103,.008,.005],
  [1.603,.083,.098,.008,.008],[1.596,.083,.096,.009,.011],[1.588,.083,.097,.009,.014],
  [1.576,.082,.1,.011,.019],[1.563,.079,.098,.012,.025],[1.556,.078,.096,.014,.028],
  [1.55,.076,.093,.016,.02],[1.546,.075,.09,.018,.009],[1.537,.073,.086,.021,.004],
  [1.53,.071,.082,.025,.006],[1.524,.070,.08,.026,.006],[1.520,.069,.078,.027,.004],
  [1.514,.067,.074,.029,.006],[1.507,.064,.071,.032,.003],[1.495,.059,.064,.037,.004],
  [1.484,.049,.053,.043,.004],[1.475,.032,.037,.054,0],[1.471,0,0,.066,0]
];
// Bake the two UV projections onto one uninterrupted strip. Fade from the
// desk portrait back to the photographed profile before the temple or scalp.
const headUV=(a,y)=>[520.5+490*(a/(2*Math.PI)+.5),600.5+280*(1.72-y)/.249];
function sample(data,width,x,y,ch) {
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
  const top=4*(i+j*width)+ch,bottom=top+4*width;
  return (1-v)*((1-u)*data[top]+u*data[top+4])+v*((1-u)*data[bottom]+u*data[bottom+4]);
}
function bakeHead(ctx,portrait) {
  const hair=ctx.getImageData(0,0,1024,160).data;
  ctx.drawImage(portrait,160,32,248,316,512,585,248,316);
  const face=ctx.getImageData(512,585,248,316).data;
  const strip=ctx.createImageData(491,281);
  for(let j=0;j<=280;j++){
    const y=1.72-.249*j/280;
    const i=Math.max(1,profile.findIndex(([h])=>h<=y));
    const [y1,r1]=profile[i-1],[y2,r2]=profile[i];
    const radius=T.MathUtils.lerp(r1,r2,(y1-y)/(y1-y2));
    for(let k=0;k<=490;k++){
      const a=(k/490-.5)*2*Math.PI,x=radius*Math.sin(a);
      // The standing view is tilted. Its far cheek contains a second mouth
      // if projected over the smiling close-up. Use the clear temple from
      // the near side while preserving the portrait's asymmetric features.
      const [u,v]=atlas(0,-Math.abs(a),j/280);
      const ox=136+1000*x-280*(y-1.597),oy=157-286*x-1040*(y-1.597);
      const temple=19*T.MathUtils.smoothstep(y,1.594,1.632);
      const opposite=T.MathUtils.smoothstep(ox,179-temple,196-temple);
      const blend=(1-T.MathUtils.smoothstep(Math.abs(a),.79,1.28))*
        T.MathUtils.smoothstep(y,1.47,1.496)*(1-T.MathUtils.smoothstep(y,1.65,1.696));
      const dest=4*(j*491+k);
      for(let ch=0;ch<3;ch++){
        const center=sample(face,248,Math.min(ox,245),oy,ch);
        const cheek=sample(face,248,Math.min(ox-2000*x,245),oy+572*x,ch);
        const detail=T.MathUtils.lerp(center,cheek*.94,opposite);
        strip.data[dest+ch]=T.MathUtils.lerp(sample(hair,1024,u,v,ch),detail,blend);
      }
      strip.data[dest+3]=255;
    }
  }
  ctx.putImageData(strip,520,600);
}
function facialDepth(x,y,rz,offset,relief,c) {
  const bulge=(cx,cy,w,h)=>Math.exp(-(((Math.abs(x)-cx)/w)**2+((y-cy)/h)**2));
  return offset+rz*c+Math.max(0,c)**2*(relief*Math.max(0,c)**28
    +.006*bulge(.037,1.572,.024,.015)+.004*bulge(.031,1.616,.021,.009)
    +.005*bulge(.014,1.551,.008,.006)-.002*bulge(.034,1.594,.019,.011));
}
function face() {
  surface(profile,56,([y,rx,rz,o,relief],s,c,a)=>{
    const z=facialDepth(rx*s,y,rz,o,relief,c);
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
      surface([0,.25,.5,.75,.93,1],16,(t,s,c)=>{
        const dy=upper?(.011-.0045*t)*c:.005*c-.010*c*t;
        const xx=x+.016*s;
        const zz=facialDepth(xx,1.597,.096,.009,.011,Math.sqrt(1-(xx/.083)**2));
        const depth=upper?(.005+.0008*t)*c:.003*c;
        const uv=headUV(Math.asin(xx/.083),1.597+dy+(upper?.001*t:0));
        if(upper)vertex(xx,1.597+dy,zz+depth,head,uv,t===1?0x725a48:0xffffff,lid,t*c);
        else vertex(xx,1.597+dy,zz+depth,head,uv,0xffffff,eye,c);
      },-Math.PI/2,Math.PI/2);
    }
  }
}
function arms() {
  const handUV=(x,y)=>[4+(x-327)*.75,868+(y-519)*.75];
  for(const sign of [-1,1]) {
    const side=sign>0?'L':'R';
    const arm=joint('Arm'+side,spine,sign*.19,.461,.002);
    const elbow=joint('Elbow'+side,arm,0,-.288,0);
    const hand=joint('Wrist'+side,elbow,0,-.264,0);
    const x=sign*.19;
    const sleeve=[[.039,0,0],[.033,.049,.057],[.017,.059,.074],[.003,.068,.082],[-.025,.074,.084],
      [-.10,.063,.075],[-.149,.056,.066],[-.206,.057,.061],[-.255,.058,.06],
      [-.272,.060,.061],[-.3,.058,.058],[-.32,.055,.051],[-.334,.046,.046],
      [-.348,.044,.045],[-.393,.045,.046],[-.45,.039,.04],[-.507,.032,.033],[-.555,.029,.027]];
    // The shoulder blends into the same photograph as the shirt. Below it
    // the rolled fabric and forearm have independent UV islands.
    surface(sleeve.slice(0,6),20,([dy,w,d],s,c)=>{
      const y=1.416+dy;
      const blend=T.MathUtils.smoothstep(dy,-.1,.035);
      const xx=x+w*s-sign*.065*blend;
      const u=Math.min(Math.abs(xx),.159)+Math.max(0,Math.abs(xx)-.159)*.41;
      vertex(xx,y,.002+d*c,arm,shirtUV(sign*u,y),0xffffff,spine,blend);
    },-Math.PI/2,Math.PI*1.5);
    surface(sleeve.slice(5,12),20,([dy,w,d],s,c)=>{
      const uv=[747+sign*s*28,34-dy*327];
      const shade=dy>=-.1?0x524e4c:dy>-.19?0x7f7976:0xa09992;
      vertex(x+w*s,1.416+dy,.002+d*c,arm,uv,shade,elbow,1-T.MathUtils.smoothstep(dy,-.335,-.249));
    });
    surface(sleeve.slice(11),20,([dy,w,d],s,c)=>{
      const t=(-dy-.32)/.235;
      const skinUV=handUV(442+22*s+27*t,580-20*t+6*s);
      vertex(x+w*s,1.416+dy,.002+d*c,elbow,skinUV);
    });
    // A physical rolled cuff, watch, knuckles and individually curled fingers.
    for (const [y,r] of [[1.104,.06],[1.085,.059]]) {
      surface([[.013,.84],[.010,1],[-.01,1],[-.013,.84]],20,
        ([dy,k],s,c)=>vertex(x+r*k*s,y+dy+.005*s,.002+r*k*c,elbow,[753+24*s,156-320*dy]));
    }
    if (sign>0) {
      surface([[.013,.92],[.010,1],[-.01,1],[-.013,.92]],20,
        ([dy,k],s,c)=>vertex(x+.033*k*s,.892+dy,.002+.034*k*c,elbow,white,0x403027));
      oval(elbow,0xb5ac94,x,.892,.037,.021,.02,.005);
      oval(elbow,0x282521,x,.892,.041,.017,.016,.002);
      oval(elbow,0xc6b794,x,.897,.043,.001,.006,.0007,6);
      oval(elbow,0xc6b794,x-.003,.892,.043,.004,.0009,.0007,6);
    }
    // The wrist changes angle sharply at full extension. Share the top
    // rings with the forearm to keep the watch and hand joined throughout.
    const palm=[[.896,.028,.028],[.865,.03,.027],[.85,.031,.024],[.828,.04,.025],
      [.804,.043,.02],[.789,.04,.016],[.78,.035,.011],[.775,.015,.005]];
    surface(palm,20,([y,w,d],s,c)=>{
      const t=T.MathUtils.clamp((.86-y)/.072,0,1);
      const uv=handUV(478-54*t+34*s*sign,557+51*t+12*s*sign);
      vertex(x+w*s,y,.002+d*c,hand,uv,0xffffff,elbow,T.MathUtils.smoothstep(y,.844,.873));
    });
    const digits=[[390,600,350,656],[411,608,374,668],[439,617,401,669],[464,625,442,666]];
    for(const [i,len] of [.062,.071,.068,.056].entries()) {
      const fx=x+sign*(i-1.5)*.019;
      const finger=joint('Digit'+i+side,hand,fx-x,-.076,0);
      const rows=[[.012,.011,.003],[-.005,.010,.004],[-len*.44,.009,.003],[-len*.55,.0095,.001],
        [-len*.8,.008,-.005],[-len,.006,-.011],[-len-.003,0,-.011]];
      const [u0,v0,u1,v1]=digits[i];
      surface(rows,10,([dy,r,dz],s,c)=>{
        const t=T.MathUtils.clamp(-dy/len,0,1);
        const uv=handUV(T.MathUtils.lerp(u0,u1,t)+s*5,T.MathUtils.lerp(v0,v1,t)+s*2);
        vertex(fx+r*s,.788+dy,dz+r*c,finger,uv);
      });
      oval(finger,0xffebe2,fx,.796-len,-.001,.0047,.0067,.0017,6,handUV(u1,v1));
    }
    oval(hand,0xf8f3f0,x-sign*.034,.813,-.011,.016,.037,.015,10,handUV(403,588));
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
  const blink=clip('Blink',...['L','R'].map(s=>new T.VectorKeyframeTrack('Lid'+s+'.position',
    [0,.073,.117,.217,3.62,3.715,3.84,8.84],[0,1,1,0,0,1,0,0].flatMap(t=>[bones['Lid'+s].position.x,.078-.011*t,.062]))));
  const speak=clip('Speak',pose('Jaw',[[0,0],[.11,.116],[.19,.031],[.29,.078],[.45,0],[.59,.09],[.68,0],[.81,.036],[.96,0],[1.5,0]]));
  const listen=clip('Listen',pose('Head',[[0,-.071,.01,-.06],[.62,-.032,-.02,-.045],[1.9,-.071,.01,-.06]]),
    ...['L','R'].map(s=>pose('Eye'+s,[[0,-.05,.018],[.63,-.044,.018],[.71,-.042,-.038],[1.7,-.042,-.038],[1.9,-.05,.018]])));
  const turn=['Left','Right'].map((dir,i)=>clip('Look'+dir,
    pose('Neck',[[0,0,(i?1:-1)*.38],[1,0,(i?1:-1)*.38]]),
    ...['L','R'].map(s=>pose('Eye'+s,[[0,-.04,(i?1:-1)*.14],[1,-.04,(i?1:-1)*.14]]))));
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
  geometry.setAttribute('skinWeight',new T.Uint8BufferAttribute(weights,4,true));
  geometry.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const canvas=document.createElement('canvas');
  canvas.width=1024;
  canvas.height=1024;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,1024,1024);
  for (const [i,url] of images.entries()) {
    const img=new Image();
    img.src=url;
    await img.decode();
    if(i===0)ctx.drawImage(img,0,0);
    else {
      bakeHead(ctx,img);
      ctx.drawImage(img,327,519,206,170,4,868,155,127.5);
      ctx.drawImage(img,8,246,560,280,178,866,260,130);
    }
  }
  for(const [tint,[x,y]] of swatches) {
    ctx.fillStyle='#'+tint.toString(16).padStart(6,'0');
    ctx.fillRect(x-12,y-12,24,24);
  }
  // Keep only the ear patches from the old head strip and the cloth used
  // by the new sleeves. The photographed head and hands live below them.
  ctx.fillStyle='#39352f';
  for(const rect of [[0,0,177,163],[222,0,130,163],[592,0,111,260],[790,0,234,260],
    [592,172,432,83],[0,168,277,336],[390,80,110,80]])ctx.fillRect(...rect);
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
