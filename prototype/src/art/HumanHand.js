import * as THREE from 'three';

// A hand with a palm, knuckles and fourteen joints that bend the way joints do. It is one
// skin: the vertices are bent on the processor when the pose changes, so it needs no
// skeleton, no texture and no shader of its own. Lengths are in metres.
//
// The right hand hangs from its wrist at the origin: fingers along -Y, thumb forward along
// -Z, palm towards the body along -X. The left one is its mirror image, and nothing else
// about two hands in the same picture has to be the same.

const {clamp,lerp}=THREE.MathUtils;
const bell=(t,w)=>Math.exp(-((t/w)**2));
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

export const FINGERS=Object.freeze(['thumb','index','middle','ring','little']);
/** How far each joint goes, in radians: [knuckle, middle joint, last joint], then to the side. */
export const JOINT_LIMITS=Object.freeze({
  finger:Object.freeze({flex:Object.freeze([[-.4,1.62],[0,1.92],[-.12,1.3]]),spread:Object.freeze([-.36,.36])}),
  thumb:Object.freeze({flex:Object.freeze([[-.5,.8],[-.1,.98],[-.3,1.36]]),spread:Object.freeze([-.55,.62])})
});
// bones, radius at the knuckle and at the tip, where the finger leaves the palm, its rest angle to the side.
const BUILD={
  index:{bones:[.0455,.0275,.0235],r:[.0110,.0082],at:[.0010,-.0885,-.0285],lean:.07},
  middle:{bones:[.050,.0315,.0245],r:[.0113,.0084],at:[.0026,-.0915,-.0092],lean:.015},
  ring:{bones:[.0465,.029,.0245],r:[.0106,.0080],at:[.0018,-.0875,.0102],lean:-.05},
  little:{bones:[.037,.0215,.0215],r:[.0094,.0070],at:[-.0008,-.0785,.0274],lean:-.13},
  thumb:{bones:[.044,.034,.0280],r:[.0140,.0098],at:[-.0100,-.0205,-.0125],lean:0}
};
// The thumb stands across the others: out to the front, a little down, and it closes over the palm.
const THUMB_REST=(()=>{
  const down=V(-.34,-.66,-.67).normalize(),close=V(-.62,-.30,.73);
  close.addScaledVector(down,-close.dot(down)).normalize();
  const y=down.clone().negate(),x=close.clone().negate(),z=V(0,0,0).crossVectors(x,y);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
})();

/** Named poses. Four numbers a finger: three bends and the angle to the side. */
export const HAND_POSES=Object.freeze({
  rest:{thumb:[.05,.22,.18,0],index:[.26,.34,.16,0],middle:[.36,.44,.2,0],ring:[.44,.5,.24,0],little:[.5,.48,.24,0]},
  flat:{thumb:[-.12,.05,-.05,.25],index:[-.02,.06,.03,.04],middle:[0,.05,.03,0],ring:[.01,.07,.03,-.02],little:[.03,.1,.05,-.06]},
  splay:{thumb:[-.3,.05,-.1,.5],index:[-.08,.16,.1,.2],middle:[-.04,.14,.1,.02],ring:[-.03,.17,.1,-.12],little:[.02,.22,.12,-.28]},
  claw:{thumb:[.05,.35,.5,.36],index:[.02,.86,.62,.1],middle:[.05,.95,.66,.01],ring:[.1,.98,.66,-.08],little:[.16,.9,.6,-.2]},
  fist:{thumb:[.62,.74,.86,-.42],index:[1.44,1.86,1.12,0],middle:[1.5,1.9,1.14,0],ring:[1.54,1.88,1.14,0],little:[1.58,1.84,1.1,.05]},
  /** Around something as thick as a tool handle. */
  grip:{thumb:[.62,.5,.62,-.36],index:[1.0,1.62,.86,.02],middle:[1.18,1.68,.9,0],ring:[1.34,1.66,.9,-.02],little:[1.48,1.5,.8,-.02]},
  /** Loosely around it, first finger lying along. */
  carry:{thumb:[.5,.4,.5,-.26],index:[.8,1.34,.66,.04],middle:[1.08,1.58,.8,0],ring:[1.26,1.6,.84,-.02],little:[1.42,1.46,.74,-.03]},
  pen:{thumb:[.5,.34,.52,.02],index:[.86,.66,.28,.05],middle:[1.02,1.02,.46,0],ring:[1.2,1.3,.6,-.03],little:[1.28,1.3,.6,-.06]},
  point:{thumb:[.4,.5,.6,-.1],index:[.08,.1,.05,0],middle:[1.2,1.5,.8,0],ring:[1.3,1.5,.8,0],little:[1.36,1.46,.8,0]},
  rim:{thumb:[.1,.3,.35,.15],index:[.52,1.12,.72,.08],middle:[.5,1.16,.76,0],ring:[.54,1.16,.76,-.06],little:[.6,1.08,.7,-.14]}
});

/** Where a handle lies in the closed hand, and which way its far end leaves on the thumb's side. */
export const GRIP=Object.freeze({at:Object.freeze([-.0245,-.090,.002]),axis:Object.freeze([-.05,-.40,-.915])});

export function limitJoint(finger,joint,value){
  const [a,b]=JOINT_LIMITS[finger==='thumb'?'thumb':'finger'][joint===3?'spread':'flex'][joint]||JOINT_LIMITS[finger==='thumb'?'thumb':'finger'].spread;
  return clamp(value,a,b);
}
/** A pose part of the way from one to another; each finger may be at its own point. */
export function blendPose(a,b,t,out={}){
  const from=typeof a==='string'?HAND_POSES[a]:a,to=typeof b==='string'?HAND_POSES[b]:b;
  FINGERS.forEach((name,i)=>{
    const k=typeof t==='number'?t:t[i],row=out[name]||(out[name]=[0,0,0,0]);
    for(let j=0;j<4;j++)row[j]=lerp(from[name][j],to[name][j],k);
  });
  return out;
}

// ---------------------------------------------------------------------------
// The skin at rest: positions, colours, faces, and which bones hold each vertex.

let rest=null;
const DIGIT=12;
function skinAtRest(){
  if(rest)return rest;
  const position=[],color=[],index=[],bone=[],weight=[];   // two bones a vertex, one weight
  const put=(p,c,b0,b1,w)=>{position.push(...p);color.push(...c);bone.push(b0,b1);weight.push(w);return position.length/3-1;};
  const weave=(first,rings,segments)=>{
    for(let r=0;r<rings-1;r++)for(let i=0;i<segments;i++){
      const a=first+r*segments+i,b=first+r*segments+(i+1)%segments,c=a+segments,d=b+segments;
      index.push(a,b,c,b,d,c);
    }
  };
  const cap=(first,segments,at,shade,b)=>{
    const middle=put(at,shade,b,b,1);
    for(let i=0;i<segments;i++){const a=first+i,n=first+(i+1)%segments;index.push(middle,a,n);}
  };

  // The palm: a loft from just inside the cuff to the row of knuckles.
  const SEG=30,ROWS=16,knuckles=['index','middle','ring','little'].map(n=>BUILD[n].at);
  const end=z=>{ // where the row of knuckles is at this breadth
    for(let i=0;i<3;i++)if(z<=knuckles[i+1][2]||i===2){const a=knuckles[i],b=knuckles[i+1],t=clamp((z-a[2])/(b[2]-a[2]),0,1);return lerp(a[1],b[1],t);}
    return -.09;
  };
  const first=position.length/3;
  for(let r=0;r<ROWS;r++){
    const t=r/(ROWS-1),along=t<.9?t/.9:1;
    const halfZ=lerp(.0262,.0405,THREE.MathUtils.smoothstep(t,.02,.62))*(t>.9?1-.26*((t-.9)/.1)**2:1);
    const halfX=lerp(.0185,.0128,THREE.MathUtils.smoothstep(t,.0,.75))*(t>.9?1-.44*((t-.9)/.1)**2:1);
    const midZ=lerp(.001,-.0005,t);
    for(let i=0;i<SEG;i++){
      const a=i/SEG*Math.PI*2,s=Math.sin(a),c=Math.cos(a); // c>0: back of the hand (+X), s: across (+Z little finger)
      const z=midZ+Math.sign(s)*Math.abs(s)**.86*halfZ;
      const y=lerp(.022,end(z)-.004,along)-(t>.9?.0045*((t-.9)/.1):0)*(1-.3*Math.abs(s));
      const back=c>0;let x=Math.sign(c)*Math.abs(c)**.8*halfX;
      const d=-y; // distance down from the wrist
      const web=Math.max(0,-s)**5*bell(d-.047,.021);
      if(back){
        x+=.0028*bell(z,.03)*t;
        for(const k of knuckles)x+=.0026*bell(z-k[2],.0062)*bell(d+k[1]+.001,.0085)-.0008*bell(z-k[2]-.0098,.004)*bell(d+k[1],.012);
        for(const k of knuckles){const path=lerp(.25,1,clamp(d/.09,0,1))*k[2];x+=.00085*bell(z-path,.0026)*THREE.MathUtils.smoothstep(d,.012,.045);}
        x+=.0007*bell(z-.004-.009*Math.sin(d*62),.0022)*bell(d-.045,.03);
        x+=.0026*bell(z-.017,.008)*bell(d-.002,.010);                                            // the end of the ulna
      }else{
        x-=.0112*bell(z+.021,.0148)*bell(d-.040,.028)+.0062*bell(z-.024,.012)*bell(d-.046,.032);   // heel of the thumb, edge of the hand
        x+=.0034*bell(z-.003,.013)*bell(d-.056,.026);                                             // the hollow
        x-=.0012*bell(d-.084,.010);                                                               // pads under the fingers
        x+=.0014*(bell(d-.074-.10*(z+.02),.0022)+bell(d-.060-.32*(z+.028),.0022)*THREE.MathUtils.smoothstep(z,-.034,-.01));
      }
      // Warm over the knuckles and the heel, cooler on the back, the lines of the palm darker.
      let k=back?.93:1.0,red=0;
      if(back){
        for(const q of knuckles){red+=.5*bell(z-q[2],.007)*bell(d+q[1],.009);k-=.10*bell(z-q[2]-.0098,.0042)*bell(d+q[1]+.004,.012);}
        k-=.055*bell(z-.004-.009*Math.sin(d*62),.0030)*bell(d-.045,.03);
      }else{red+=.34*bell(z+.021,.016)*bell(d-.04,.03)+.3*bell(d-.088,.012);k-=.17*(bell(d-.074-.10*(z+.02),.0028)+bell(d-.060-.32*(z+.028),.0028)*.8);}
      k-=.10*bell(d+.008,.012);
      x-=.0035*web;
      put([x,y,z-.0075*web],[k*(1+.05*red),k*(.965-.055*red),k*(.93-.075*red)],0,0,1);
    }
  }
  weave(first,ROWS,SEG);
  cap(first+(ROWS-1)*SEG,SEG,[-.002,-.098,0],[.78,.7,.64],0);

  // Five digits. Bones 1..15: thumb 1-3, index 4-6, and so on.
  const sizes=[];
  FINGERS.forEach((name,f)=>{
    const {bones,r:[r0,r1]}=BUILD[name],thumb=name==='thumb',total=bones[0]+bones[1]+bones[2],seg=DIGIT;
    const j1=bones[0],j2=bones[0]+bones[1],stops=[];
    // More rings where it bends and at the tip.
    const add=(from,to,n)=>{for(let i=0;i<n;i++)stops.push(from+(to-from)*i/n);};
    add(thumb?-.004:-.014,j1-.010,5);add(j1-.010,j1+.010,5);add(j1+.010,j2-.008,2);add(j2-.008,j2+.008,4);add(j2+.008,total-.010,3);
    for(const q of [0,.40,.68,.87,.975])stops.push(total-.010+.010*q);
    const start=position.length/3,b=1+f*3;
    for(const s of stops){
      const u=clamp(s/total,0,1),tip=Math.max(0,(s-(total-.010))/.010);
      const swell=.0009*(bell(s-j1,.0062)+.75*bell(s-j2,.005))-.0006*(bell(s-(j1+.014),.007)+bell(s-j1+.018,.009));
      let radius=lerp(r0,r1,Math.pow(u,.8))+swell;
      if(thumb)radius+=.0030*bell(s-.016,.020)-.0004;
      // The root goes down into the palm instead of ending on it.
      radius*=thumb?lerp(.34,1,THREE.MathUtils.smoothstep(s,-.005,.022)):lerp(.62,1,THREE.MathUtils.smoothstep(s,-.014,.005));
      const round=Math.sqrt(Math.max(.0004,1-tip*tip*.985));
      for(let i=0;i<seg;i++){
        const a=i/seg*Math.PI*2,sn=Math.sin(a),cs=Math.cos(a),back=cs>0;
        let across=radius*1.03*round,thick=radius*(back?.90:.98)*round;
        // The pad of the last joint, flatter above it where the nail sits.
        if(!back)thick+=.0013*bell(s-(total-.011),.0085)*round+.0008*bell(s-j1*.55,.012);
        const nailAt=bell(s-(total-.0068),.0056)*(back?1:0);
        if(nailAt>.2)thick-=.0011*nailAt*round;
        let x=cs*thick,z=sn*across;
        const wrinkle=back?(bell(s-j1,.0034)*Math.cos((s-j1)*2600)+.6*bell(s-j2,.0026)*Math.cos((s-j2)*2900)):0;
        x+=.00028*wrinkle*Math.max(0,cs);
        const nail=nailAt>.45&&Math.abs(sn)<.80;
        const crease=back?0:bell(s-j1,.0018)+bell(s-j2,.0016)+.9*bell(s-(thumb?.004:.010),.002);
        let k=(back?.94:1.0)-.16*crease-.045*Math.max(0,wrinkle)-.07*Math.abs(sn)**3-(thumb?0:.16*bell(s+.002,.012)*Math.abs(sn)**2);
        const red=.62*(back?bell(s-j1,.007)+.7*bell(s-j2,.006):0)+.8*THREE.MathUtils.smoothstep(s,total-.018,total);
        let shade=[k*(1+.04*red),k*(.96-.075*red),k*(.92-.09*red)];
        if(nail){const edge=s>total-.0022;shade=edge?[.36,.33,.29]:[1.0*k+.05,.86*k,.78*k];}
        else if(nailAt>.3&&back)shade=shade.map(v=>v*.80);
        // Held to the bone before the joint, the one after it, or shared across the bend.
        const reach=.0085,w1=THREE.MathUtils.smoothstep(s,j1-reach,j1+reach),w2=THREE.MathUtils.smoothstep(s,j2-reach*.8,j2+reach*.8);
        const base=thumb?1:THREE.MathUtils.smoothstep(s,-.012,.007);
        if(s<.012&&!thumb)put([x,-s,z],shade,0,b,base);
        else if(s<(j1+j2)/2)put([x,-s,z],shade,b,b+1,w1);
        else put([x,-s,z],shade,b+1,b+2,w2);
      }
    }
    weave(start,stops.length,seg);
    cap(start+(stops.length-1)*seg,seg,[-.0006,-total-.0002,0],[.98,.82,.72],b+2);
    sizes[f]=position.length/3-start;
  });

  const digit=new Float32Array(position.length/3).fill(-1);
  let at=ROWS*SEG+1;
  FINGERS.forEach((name,f)=>{const n=sizes[f];for(let i=0;i<n;i++)digit[at+i]=f;at+=n;});
  // Normals as if every digit were straight: they turn with the bones.
  const straight=new THREE.BufferGeometry();
  straight.setAttribute('position',new THREE.Float32BufferAttribute(position,3));straight.setIndex(index);straight.computeVertexNormals();
  return rest={position:new Float32Array(position),color:new Float32Array(color),normal:straight.attributes.normal.array.slice(),index,
    bone:new Uint8Array(bone),weight:new Float32Array(weight),digit};
}

const _q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=V(0,0,0),_m=new THREE.Matrix4();
/** Matrices of the sixteen bones for a pose, in the hand's own metres (right hand). */
export function handBones(pose,out=Array.from({length:16},()=>new THREE.Matrix4())){
  out[0].identity();
  FINGERS.forEach((name,f)=>{
    const {bones,at,lean}=BUILD[name],row=pose[name],thumb=name==='thumb';
    const spread=limitJoint(name,3,row[3]);
    // Fingers that close come together: nobody can spread a fist.
    const side=thumb?spread:(lean+spread)*(1-.72*THREE.MathUtils.smoothstep(row[0],.35,1.35));
    _q.setFromEuler(_e.set(thumb?spread*.35:side,0,-limitJoint(name,0,row[0]),'XZY'));
    if(thumb){_q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,-1,0),0));_q.premultiply(THUMB_REST);_q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,-1,0),spread*.9));}
    let m=out[1+f*3].compose(_p.set(...at),_q,V(1,1,1));
    for(let j=1;j<3;j++){
      _m.makeRotationZ(-limitJoint(name,j,row[j]));_m.setPosition(0,-bones[j-1],0);
      out[1+f*3+j].multiplyMatrices(m,_m);m=out[1+f*3+j];
    }
  });
  return out;
}

export class HumanHand{
  /** side 1 is a right hand. The material needs vertexColors. */
  constructor({side=1,material=null,pose='rest',name='HumanHand'}={}){
    const skin=skinAtRest();this.side=side;this.bones=handBones(HAND_POSES.rest);this.pose=blendPose('rest','rest',0);
    const geometry=this.geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(skin.position.length),3));
    geometry.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(skin.normal.length),3));
    geometry.setAttribute('color',new THREE.BufferAttribute(skin.color,3));
    let faces=skin.index;
    if(side<0){faces=skin.index.slice();for(let i=0;i<faces.length;i+=3){const a=faces[i];faces[i]=faces[i+1];faces[i+1]=a;}}
    geometry.setIndex(faces);
    this.mesh=new THREE.Mesh(geometry,material||skinMaterial());this.mesh.name=name;
    this.mesh.castShadow=this.mesh.receiveShadow=true;
    // Every pose fits in this; the bounds never need to be measured again.
    geometry.boundingSphere=new THREE.Sphere(V(0,-.08,0),.16);
    geometry.boundingBox=new THREE.Box3(V(-.13,-.21,-.13),V(.13,.04,.13));
    this.set(pose);
  }
  /** Bends the skin. Costs nothing while the pose stays the same. */
  set(pose,to=null,t=0){
    const next=to==null?(typeof pose==='string'?HAND_POSES[pose]:pose):blendPose(pose,to,t,this.wanted||(this.wanted={}));
    let changed=!this.bent;
    for(const name of FINGERS)for(let j=0;j<4;j++)if(Math.abs(this.pose[name][j]-next[name][j])>.0015){changed=true;break;}
    if(!changed)return this;
    for(const name of FINGERS)for(let j=0;j<4;j++)this.pose[name][j]=limitJoint(name,j,next[name][j]);
    this.bent=true;this.bend();return this;
  }
  bend(){
    const {position:P,normal:N,bone:B,weight:W}=skinAtRest(),{position,normal}=this.geometry.attributes,out=position.array,on=normal.array,side=this.side;
    handBones(this.pose,this.bones);
    const M=this.bones.map(m=>m.elements),{digit}=skinAtRest();
    for(let v=0,i=0;v<W.length;v++,i+=3){
      const px=P[i],nx=N[i],nz=N[i+2],ny=N[i+1],pz=P[i+2],w=W[v],f=digit[v];
      let x=0,y=0,z=0,a=0,b=0,c=0;
      for(let k=0;k<2;k++){
        const share=k?w:1-w;if(share<=0)continue;
        const id=B[v*2+k],m=M[id];
        // Digits are written along their own length: the palm's share of a root starts at the knuckle.
        let sy=P[i+1],e=m;
        if(f>=0&&id===0)e=ROOT(f);
        else if(f>=0){const j=(id-1)%3,len=BUILD[FINGERS[f]].bones;sy+=j===0?0:j===1?len[0]:len[0]+len[1];}
        x+=share*(e[0]*px+e[4]*sy+e[8]*pz+e[12]);y+=share*(e[1]*px+e[5]*sy+e[9]*pz+e[13]);z+=share*(e[2]*px+e[6]*sy+e[10]*pz+e[14]);
        a+=share*(e[0]*nx+e[4]*ny+e[8]*nz);b+=share*(e[1]*nx+e[5]*ny+e[9]*nz);c+=share*(e[2]*nx+e[6]*ny+e[10]*nz);
      }
      const n=1/(Math.hypot(a,b,c)||1);
      out[i]=x*side;out[i+1]=y;out[i+2]=z;on[i]=a*n*side;on[i+1]=b*n;on[i+2]=c*n;
    }
    position.needsUpdate=normal.needsUpdate=true;
  }
  /** Where a fingertip is, in the metres of the hand. */
  tip(name,out=V(0,0,0)){
    const f=FINGERS.indexOf(name);
    out.set(0,-BUILD[name].bones[2],0).applyMatrix4(this.bones[1+f*3+2]);out.x*=this.side;return out;
  }
  dispose(){this.geometry.dispose();}
}
const roots=[];
function ROOT(f){
  if(!roots[f]){
    const {at,lean}=BUILD[FINGERS[f]],q=new THREE.Quaternion().setFromEuler(new THREE.Euler(lean,0,-.1,'XZY'));
    roots[f]=new THREE.Matrix4().compose(V(...at),q,V(1,1,1)).elements;
  }
  return roots[f];
}

export function skinMaterial(color=0xc09a80,extra={}){
  return new THREE.MeshStandardMaterial({name:'HumanHand/Skin',color,vertexColors:true,roughness:.72,...extra});
}

/** A bare forearm that ends in the wrist of a hand put at (0,-length,0). Bone, muscle and a few veins. */
export function forearmGeometry({length=.255,elbow=.043,side=1,wrist=.026,grime=0}={}){
  const position=[],color=[],index=[],seg=26,rows=18;
  for(let r=0;r<rows;r++){
    const t=r/(rows-1),y=.02-(length+.02)*t;
    const muscle=THREE.MathUtils.smoothstep(t,0,.18)*(1-THREE.MathUtils.smoothstep(t,.22,.86));
    const wide=lerp(elbow,wrist,THREE.MathUtils.smoothstep(t,.12,.92))+.004*muscle,deep=lerp(elbow*.95,wrist*.72,THREE.MathUtils.smoothstep(t,.1,.9))+.005*muscle;
    for(let i=0;i<seg;i++){
      const a=i/seg*Math.PI*2,s=Math.sin(a),c=Math.cos(a);
      let x=c*deep,z=s*wide+.004*muscle*(s<0?1:0);
      const vein=.0011*(bell(s*wide-.010*Math.sin(t*7+1),.0028)*(c>0?1:0)*THREE.MathUtils.smoothstep(t,.25,.6)+bell(s*wide+.012-.02*t,.0026)*(c<0?1:0)*THREE.MathUtils.smoothstep(t,.35,.8));
      const tendon=c<0?.0012*(bell(s*wide-.003,.0032)+.8*bell(s*wide+.0055,.0028))*THREE.MathUtils.smoothstep(t,.66,.95):0;
      const grow=1+(vein+tendon)/Math.max(.01,Math.hypot(x,z));x*=grow;z*=grow;
      const dirt=grime*(.55*Math.max(0,Math.sin(a*3+t*9+1.7*Math.sin(t*23)))**3+.35*Math.max(0,Math.sin(t*31+a*2))**5);
      let k=.96-.05*Math.abs(c)-dirt*.5;const blue=vein*150;
      position.push(x*side,y,z);color.push(k*(1-.35*blue),k*(.95-.12*blue-.02*dirt),k*(.905+.02*blue-.05*dirt));
    }
  }
  for(let r=0;r<rows-1;r++)for(let i=0;i<seg;i++){
    const a=r*seg+i,b=r*seg+(i+1)%seg,c=a+seg,d=b+seg;
    if(side>0)index.push(a,b,c,b,d,c);else index.push(a,c,b,b,c,d);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geometry.setIndex(index);geometry.computeVertexNormals();return geometry;
}
