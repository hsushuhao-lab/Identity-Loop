import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {applyMetricSurfaceUVs} from './MetricSurfaceUVs.js';

// Furniture made of the hospital's own materials: the scanned wood, plaster and
// steel the first rooms were built with, plus chipped enamel and woven cloth.
// Everything one piece is made of is merged per material, so a full desk costs
// four or five draws.
const V=THREE.Vector3,WEAVE=.6;
const rough=(a,b,c)=>{const n=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return n-Math.floor(n);};

function speckled(size,paint){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;paint(canvas.getContext('2d'),size);
  const map=new THREE.CanvasTexture(canvas);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.userData.sharedAsset=true;return map;
}
let own;
/** Enamel that has been knocked and wiped for years; cloth with a weave; dull plastic. */
function materials(){
  if(own)return own;
  const chipped=speckled(256,(c,n)=>{
    c.fillStyle='#ececec';c.fillRect(0,0,n,n);
    for(let i=0;i<900;i++){const v=205+Math.floor(rough(i,1,2)*50);c.fillStyle=`rgba(${v},${v},${v-6},.35)`;c.fillRect(rough(i,3,4)*n,rough(i,5,6)*n,1+rough(i,7,8)*9,1+rough(i,9,1)*4);}
    for(let i=0;i<34;i++){c.fillStyle='rgba(96,82,66,.20)';c.fillRect(rough(i,2,9)*n,rough(i,4,9)*n,1,14+rough(i,6,9)*70);}
    for(let i=0;i<60;i++){c.fillStyle='rgba(70,60,50,.42)';c.beginPath();c.arc(rough(i,8,3)*n,rough(i,9,5)*n,.5+rough(i,1,7)*1.7,0,7);c.fill();}
  });
  const weave=speckled(256,(c,n)=>{
    c.fillStyle='#e8e8e4';c.fillRect(0,0,n,n);
    for(let i=0;i<n;i+=2){c.fillStyle=i%4?'rgba(84,84,78,.10)':'rgba(255,255,255,.16)';c.fillRect(i,0,1,n);c.fillRect(0,i,n,1);}
    for(let i=0;i<500;i++){c.fillStyle=`rgba(${i%2?'100,92,78':'255,255,250'},.05)`;c.fillRect(rough(i,1,1)*n,rough(i,2,2)*n,2+rough(i,3,3)*22,1+rough(i,4,4)*3);}
  });
  const make=(name,options,metres)=>{
    const material=new THREE.MeshStandardMaterial({vertexColors:true,...options});
    material.name='fitted/'+name;material.userData={sharedAsset:true,surface:name,physicalMetres:metres,physicalMetresY:metres};return material;
  };
  own={enamel:make('enamel',{map:chipped,roughness:.56,metalness:.16},.9),cloth:make('cloth',{map:weave,roughness:.97,side:THREE.DoubleSide},WEAVE),
    plastic:make('plastic',{map:chipped,roughness:.72},.7),tinted:new Map()};
  return own;
}
/** The scanned wood in another stain. */
function stained(base,color){
  const {tinted}=materials(),key=base.name+color;
  let material=tinted.get(key);
  if(!material){material=base.clone();material.color.setHex(color);material.userData={...base.userData,sharedAsset:true};tinted.set(key,material);}
  for(const slot of ['map','normalMap','roughnessMap'])if(!material[slot]&&base[slot]){material[slot]=base[slot];material.normalScale.copy(base.normalScale);material.needsUpdate=true;}
  return material;
}

export class Fitted {
  constructor(zone,{name,x=0,y=0,z=0,yaw=0,parent=zone.zoneGroup,pool=null}={}){
    const m=zone.gf.materials,mine=materials();
    this.zone=zone;this.pool=pool;this.parts=new Map();this.stack=[new THREE.Matrix4()];
    this.group=new THREE.Group();this.group.name=name;this.group.position.set(x,y,z);this.group.rotation.y=yaw;parent.add(this.group);this.group.updateWorldMatrix(true,false);
    this.m={oak:stained(m.doorWood,0xb08a62),walnut:stained(m.doorWood,0x7b573f),pine:m.doorWood,steel:m.stainless,iron:m.metal,plaster:m.wall,top:m.counterTop,enamel:mine.enamel,cloth:mine.cloth,plastic:mine.plastic};
  }
  /** Draws with another origin and heading. */
  at(x,y,z,yaw,draw){
    const next=this.stack.at(-1).clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x,y,z));
    this.stack.push(next);draw(this);this.stack.pop();return this;
  }
  add(material,geometry,color=0xffffff){
    const g=geometry.index?geometry.toNonIndexed():geometry;
    for(const key of Object.keys(g.attributes))if(!['position','normal','uv'].includes(key))g.deleteAttribute(key);
    const kind=this.m[material],p=g.attributes.position,n=g.attributes.normal,tone=new THREE.Color(color),colors=new Float32Array(p.count*3);
    g.computeBoundingBox();const {min,max}=g.boundingBox,tall=Math.max(.001,max.y-min.y);
    for(let i=0;i<p.count;i++){
      // Grubby towards the floor, rubbed bright on the edges that hands reach.
      const h=(p.getY(i)-min.y)/tall,edge=1-Math.max(Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i)));
      const k=.86+.10*h+edge*.30+(rough(p.getX(i)*3,p.getY(i)*3,p.getZ(i)*3)-.5)*.05;
      colors[i*3]=tone.r*k;colors[i*3+1]=tone.g*k;colors[i*3+2]=tone.b*k;
    }
    g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    g.applyMatrix4(this.stack.at(-1));
    if(!this.parts.has(material))this.parts.set(material,[]);
    this.parts.get(material).push(g);return this;
  }
  box(material,x,y,z,w,h,d,color,{r=.008,rx=0,ry=0,rz=0}={}){
    // A pencil needs no bevel; a cabinet needs one, not two.
    const least=Math.min(w,h,d),round=Math.min(r,least/4);
    const g=applyMetricSurfaceUVs(round<.003?new THREE.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,1,round),this.m[material]);
    if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);
    g.translate(x,y,z);return this.add(material,g,color);
  }
  rod(material,x,y,z,top,bottom,h,color,{rx=0,rz=0,seg=18}={}){
    const g=applyMetricSurfaceUVs(new THREE.CylinderGeometry(top,bottom,h,seg),this.m[material]);
    if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x,y,z);return this.add(material,g,color);
  }
  turned(material,x,y,z,profile,color,seg=22){
    const g=applyMetricSurfaceUVs(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),seg),this.m[material]);
    g.translate(x,y,z);return this.add(material,g,color);
  }
  ring(material,x,y,z,radius,wire,color,{rx=0,ry=0}={}){
    const g=applyMetricSurfaceUVs(new THREE.TorusGeometry(radius,wire,6,20),this.m[material]);
    if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);return this.add(material,g,color);
  }
  pipe(material,points,radius,color,seg=6){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new V(...p)));
    return this.add(material,applyMetricSurfaceUVs(new THREE.TubeGeometry(curve,Math.max(8,points.length*4),radius,seg,false),this.m[material]),color);
  }
  /** Cloth: a sheet laid out by a function of its own two directions, 0 to 1. */
  drape(shape,color,nu=16,nv=16){
    const g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,uv=g.attributes.uv,at=new V();
    let wide=0,long=0;const a=new V(...shape(0,.5)),b=new V(...shape(1,.5)),c=new V(...shape(.5,0)),d=new V(...shape(.5,1));wide=a.distanceTo(b);long=c.distanceTo(d);
    for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=.5-p.getY(i);at.set(...shape(u,v));p.setXYZ(i,at.x,at.y,at.z);uv.setXY(i,u*wide/WEAVE,v*long/WEAVE);}
    g.computeVertexNormals();return this.add('cloth',g,color);
  }
  /** Something printed or written. */
  sheet(map,w,h,x,y,z,yaw=0,{pitch=0,roll=0,name='FittedSheet',data=null}={}){
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,roughness:.9}));
    mesh.position.set(x,y,z);mesh.rotation.set(pitch,yaw,roll,'YXZ');mesh.name=name;mesh.receiveShadow=true;this.group.add(mesh);
    if(data){mesh.userData={interactable:true,type:'archive_document',...data};this.zone.interactables.push(mesh);}
    return mesh;
  }
  /** Where nobody can walk, in this piece's own coordinates. */
  block(x1,z1,x2,z2,h=1,y=0){
    const box=new THREE.Box3(new V(x1,y,z1),new V(x2,h,z2)).applyMatrix4(this.group.matrixWorld);this.zone.colliders.push(box);return this;
  }
  /** Several pieces of one hall can share a pool: they are drawn together, material by material. */
  done(){
    if(this.pool){
      this.group.updateWorldMatrix(true,false);
      const move=this.pool.group.matrixWorld.clone().invert().multiply(this.group.matrixWorld);
      for(const [material,list] of this.parts){for(const g of list)g.applyMatrix4(move);this.pool.parts.set(material,[...(this.pool.parts.get(material)||[]),...list]);}
      this.parts.clear();return this.group;
    }
    for(const [material,list] of this.parts){
      const mesh=new THREE.Mesh(mergeGeometries(list),this.m[material]);for(const g of list)g.dispose();
      mesh.name=this.group.name+'_'+material;mesh.castShadow=material!=='plastic';mesh.receiveShadow=true;this.group.add(mesh);
    }
    this.parts.clear();return this.group;
  }
}

export function written(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'),w,h);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;
}
export const pen=(c,text,x,y,size,color='#2d3530',{align='left',family='sans-serif',weight='bold'}={})=>{c.fillStyle=color;c.font=`${weight} ${size}px ${family}`;c.textAlign=align;c.fillText(text,x,y);};
/** Paper that has been handled: foxed corners and a crease. */
export const aged=(c,w,h,color='#ded3b6')=>{
  c.fillStyle=color;c.fillRect(0,0,w,h);
  for(let i=0;i<90;i++){c.fillStyle='rgba(122,94,58,.06)';c.beginPath();c.arc(rough(i,1,w)*w,rough(i,2,h)*h,4+rough(i,3,3)*26,0,7);c.fill();}
  c.fillStyle='rgba(90,72,48,.16)';c.fillRect(0,h*.5,w,2);c.fillRect(0,0,w,3);c.fillRect(0,h-3,w,3);
};

// ---------------------------------------------------------------------------
// Things that turn up in more than one room

/** A coat on a hook: shoulders, hanging sleeves, a front that does not quite close. z=0 is the wall. */
export function hungCoat(k,x,y,color=0xd9d6c6,long=1.02,lean=0){
  k.pipe('steel',[[x,y+.05,.01],[x,y+.03,.05],[x,y+.07,.075]],.008);
  k.drape((u,v)=>{
    const s=u*2-1,wide=.10+.13*Math.min(1,v*5)+.035*v;
    return [x+s*wide+lean*v,y-v*long-.05*Math.abs(s)*(1-Math.min(1,v*6)),.045+.055*(1-s*s)*Math.min(1,v*4)+.018*Math.sin(s*11+v*2)*v];
  },color,14,12);
  for(const side of [-1,1])k.drape((u,v)=>{
    const a=(u-.5)*Math.PI*1.4,r=.047-.012*v;
    return [x+side*(.205+.035*v)+Math.sin(a)*r+lean*v*.7,y-.07-v*long*.62,.055+Math.cos(a)*r];
  },color,8,5);
  k.box('cloth',x+.09,y-long*.62,.115,.12,.13,.012,color,{r:.003});
  k.box('plastic',x-.08,y-.30,.118,.055,.075,.004,0xe7e2d0,{r:.001});
}
export function mug(k,x,y,z,color=0xcfc8b2,ring=true){
  k.turned('enamel',x,y,z,[[0,.004],[.034,.004],[.037,.012],[.038,.085],[.040,.092],[.036,.092],[.034,.02],[0,.018]],color,18);
  k.ring('enamel',x+.05,y+.048,z,.024,.006,color);
  k.rod('plastic',x,y+.068,z,.034,.034,.002,0x3b271a);
  if(ring)k.ring('plastic',x-.09,y+.0015,z+.05,.036,.0014,0x6d4c30,{rx:Math.PI/2});
}
export function noodleCup(k,x,y,z,color=0xb3472f){
  k.turned('plastic',x,y,z,[[0,0],[.036,0],[.049,.095],[.052,.1],[.046,.1],[.034,.012],[0,.012]],color,20);
  k.rod('plastic',x,y+.05,z,.0445,.0405,.03,0xe6dcc0);
  k.box('plastic',x+.012,y+.104,z,.085,.002,.08,0xd9d2bb,{rx:.18,r:.0008});
  k.rod('pine',x+.02,y+.12,z-.01,.003,.003,.19,0xc9a26c,{rz:1.25,seg:6});
}
export function bookRow(k,x,y,z,width,depth=.18,seed=1){
  const tones=[0x6d3b32,0x3f5a55,0x9a865c,0x4b5666,0xb9ab88,0x5b4a3a,0x7b7f6d];
  for(let at=0,i=0;at<width-.02;i++){
    const w=.02+rough(i,seed,1)*.028,h=.19+rough(i,seed,2)*.085,fall=rough(i,seed,3)>.9?.16:0;
    if(at+w>width)break;
    k.box('plastic',x+at+w/2,y+h/2,z,w*.94,h,depth*(.82+rough(i,seed,4)*.18),tones[Math.floor(rough(i,seed,5)*7)],{r:.002,rz:fall});
    if(rough(i,seed,6)>.45)k.box('plastic',x+at+w/2,y+h*.72,z+depth/2+.0005,w*.6,h*.18,.002,0xd8cfb4,{r:.0005});
    at+=w+fall*.2;
  }
}
export function paperStack(k,x,y,z,n=6,yaw=0,w=.21,d=.297){
  for(let i=0;i<n;i++)k.box('plastic',x+(rough(i,x,1)-.5)*.02,y+.002+i*.0042,z+(rough(i,z,2)-.5)*.02,w,.004,d,i%5===3?0xc7b98d:0xe4ddc8,{r:.0005,ry:yaw+(rough(i,x,z)-.5)*.22});
}
export function slippers(k,x,z,yaw,color=0x54706a){
  k.at(x,0,z,yaw,s=>{for(const side of [-1,1]){
    s.box('plastic',side*.062,.014,side*.02,.092,.026,.262,0x8f7c5e,{r:.012});
    s.drape((u,v)=>{const a=u*Math.PI;return [side*.062-Math.cos(a)*.047,.024+Math.sin(a)*(.052-.018*v),side*.02+.02+v*.105];},color,8,4);
  }});
}
export function tableLamp(k,x,y,z,color=0x35645a){
  k.turned('enamel',x,y,z,[[0,0],[.072,0],[.074,.012],[.03,.028],[.013,.05],[.011,.24],[0,.24]],0x6b5a3e);
  k.turned('enamel',x,y+.215,z,[[.045,.115],[.105,0],[.108,.002],[.05,.118]],color,24);
}
/** A mattress-wide blanket that somebody has thrown back. Along +z from the pillow. */
export function thrownBlanket(k,x,y,z,w,l,color,{hang=.22,side=1}={}){
  k.drape((u,v)=>{
    const s=(u-.5)*2,over=Math.max(0,s*side-.62)/.38,fold=.012*Math.sin(v*17+s*4)+.018*Math.sin(s*9+v*5)+.03*Math.exp(-Math.pow((v-.08)*9,2));
    return [x+s*w/2-side*over*over*.10*0+side*over*.03,y+.012+Math.max(0,fold)-over*over*hang,z+v*l+.05*Math.sin(s*3.1+1)];
  },color,20,18);
}
