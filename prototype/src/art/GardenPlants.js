// What grows on the roof (RoofGarden.js), leaf by leaf. The leaves and petals themselves are painted
// (GardenLeaves.webp, by scripts/garden/leaves.html); here they get their place: strips that arch under
// their own weight and are folded along the rib, open flowers with a hollow in the middle, tufts and mats.
// The light on a bush is that of the bush, not of each leaf, so that it is round and soft. All of it is one
// mesh with one material.
import * as THREE from 'three';
import {preloadArtPass2Image} from './ArtPass2Assets.js';

const {sin,cos,PI,sqrt,min,max,abs,round,hypot}=Math,TAU=PI*2,H=PI/2;
const rnd=n=>{const v=sin(n*78.233+4.1)*43758.5453;return v-Math.floor(v);},mix=(a,b,t)=>a+(b-a)*t,span=(n,a,b)=>a+(b-a)*rnd(n);

// ---- the painted sheet ----------------------------------------------------------------------------------
const SHEET=new URL('./GardenLeaves.webp',import.meta.url).href;
export const preloadLeaves=()=>preloadArtPass2Image(SHEET);
const at=(n,x=0,w=1,y=0,h=1)=>{const c=n%8,r=Math.floor(n/8),e=.012;return [(c+x+e)/8,1-(r+y+h-e)/4,(c+x+w-e)/8,1-(r+y+e)/4];}; // u0,v0,u1,v1
export const LEAF=Object.freeze({
  whorl:at(0),twig:at(1),azalea:at(2),azaleas:at(3),bracts:at(4),vine:at(5),spray:at(6),plumeria:at(7,.28,.44),flower:at(8),fern:at(9,.14,.74),young:at(10,.18,.62),
  floret:at(11),strap:at(12,0,.25),swordA:at(12,.25,.25),swordB:at(12,.5,.25),iris:at(12,.75,.25),tuft:at(13),bough:at(14,.14,.72),grass:at(15),straw:at(16),
  creep:at(17),trail:at(18,.12,.76),pad:at(19),pink:at(20,0,.25),white:at(20,.25,.25),brown:at(20,.5,.25),bud:at(20,.75,.25),irisFlower:at(21),broad:at(22,.12,.76),
  heads:at(23),four:at(24),stem:at(25,.30,.40),dryA:at(26,0,.42,0,.62),dryB:at(26,.66,.34,.40,.60),dropped:at(26,.50,.46,.0,.46),nest:at(27,.28,.44),daisies:at(28),moss:at(29),bronze:at(30,.30,.40),pine:at(31)
});
let material;
export function leafMaterial(){
  if(material)return material;
  const map=new THREE.Texture();map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.name='GardenLeaves';map.userData.sharedAsset=true;
  preloadLeaves().then(image=>{if(image){map.image=image;map.needsUpdate=true;}},()=>{});
  material=new THREE.MeshStandardMaterial({name:'GardenLeaves',map,alphaTest:.44,side:THREE.DoubleSide,vertexColors:true,roughness:.74,metalness:0});
  material.userData.sharedAsset=true;
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader
      // A leaf seen from behind is lit like the bush it belongs to.
      .replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))
      // From further off the fine points would be lost with the size of the picture: keep them.
      .replace('#include <alphatest_fragment>','vec2 leafAt=vMapUv*vec2(2048.,1024.);vec2 leafU=dFdx(leafAt),leafV=dFdy(leafAt);diffuseColor.a*=1.+.26*max(0.,.5*log2(max(dot(leafU,leafU),dot(leafV,leafV))));\n#include <alphatest_fragment>');
  };
  material.customProgramCacheKey=()=>'garden-leaves';
  return material;
}

// ---- how a leaf is set ------------------------------------------------------------------------------------
export class Growth{
  constructor(){this.position=[];this.normal=[];this.uv=[];this.color=[];this.index=[];this.round=null;}
  /** From here on the light falls as on a ball round c; k says how much. */
  ball(c,k=.8){this.round=c?[...c,k]:null;return this;}
  vertex(x,y,z,nx,ny,nz,u,v,[r,g,b],shade=1){
    if(this.round){const [cx,cy,cz,k]=this.round,dx=x-cx,dy=y-cy,dz=z-cz,l=hypot(dx,dy,dz)||1;nx=mix(nx,dx/l,k);ny=mix(ny,dy/l+.12,k);nz=mix(nz,dz/l,k);}
    const l=hypot(nx,ny,nz)||1;this.position.push(x,y,z);this.normal.push(nx/l,ny/l,nz/l);this.uv.push(u,v);this.color.push(r*shade,g*shade,b*shade);return this.position.length/3-1;
  }
  /** A leaf from its stalk outward. yaw: where it points; lift: how steeply it starts; droop: how far it comes
      over by its tip; roll: turned about itself; fold: the two halves raised. */
  strip(what,[x,y,z],{yaw=0,lift=.6,droop=.6,roll=0,long=.2,wide=.05,rows=3,fold=0,tone=WHITE,dark=.62,twist=0}={}){
    const [u0,v0,u1,v1]=LEAF[what],across=fold?[-1,0,1]:[-1,1],f=[sin(yaw),cos(yaw)],step=long/rows;let px=x,py=y,pz=z,first=-1;
    for(let j=0;j<=rows;j++){
      const t=j/rows,e=lift-droop*t*t,c=cos(e),q=sin(e);if(j){const m=lift-droop*((j-.5)/rows)**2;px+=f[0]*cos(m)*step;py+=sin(m)*step;pz+=f[1]*cos(m)*step;}
      const side=[f[1],0,-f[0]],up=[-f[0]*q,c,-f[1]*q],a=roll+twist*t,ca=cos(a),sa=sin(a),r=[side[0]*ca+up[0]*sa,side[1]*ca+up[1]*sa,side[2]*ca+up[2]*sa],n=[up[0]*ca-side[0]*sa,up[1]*ca-side[1]*sa,up[2]*ca-side[2]*sa];
      for(const u of across){
        const w=u*wide/2,h=abs(u)*fold*wide/2,k=mix(dark,1,min(1,t*1.5)),id=this.vertex(px+r[0]*w+n[0]*h,py+r[1]*w+n[1]*h,pz+r[2]*w+n[2]*h,n[0]-r[0]*u*fold,n[1]-r[1]*u*fold,n[2]-r[2]*u*fold,mix(u0,u1,(u+1)/2),mix(v0,v1,t),tone,k);if(first<0)first=id;
      }
    }
    const m=across.length;for(let j=0;j<rows;j++)for(let i=0;i<m-1;i++){const a=first+j*m+i;this.index.push(a,a+1,a+m,a+1,a+m+1,a+m);}
    return [px,py,pz];
  }
  /** Something seen from above: a whorl, a flower, a mat. It looks along yaw/tip (tip 0: straight up). cup: how
      deep the middle lies. */
  disc(what,[x,y,z],{yaw=0,tip=0,spin=0,size=.1,cup=0,tone=WHITE,heart=1,flat=null}={}){
    const [u0,v0,u1,v1]=LEAF[what],n=[sin(yaw)*sin(tip),cos(tip),cos(yaw)*sin(tip)],a=[cos(yaw),0,-sin(yaw)],b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],r=size/2,m=flat||n,c=cos(spin),q=sin(spin);
    const middle=cup?this.vertex(x-n[0]*cup*size,y-n[1]*cup*size,z-n[2]*cup*size,...m,(u0+u1)/2,(v0+v1)/2,tone,heart):-1,ids=[];
    for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const i=(s*c-t*q)*r,j=(s*q+t*c)*r;ids.push(this.vertex(x+a[0]*i+b[0]*j,y+a[1]*i+b[1]*j,z+a[2]*i+b[2]*j,...m,s<0?u0:u1,t<0?v0:v1,tone));}
    if(cup)for(let i=0;i<4;i++)this.index.push(middle,ids[i],ids[(i+1)%4]);else this.index.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
  }
  mesh(name){
    const g=new THREE.BufferGeometry(),set=(k,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(this[k],n));set('position',3);set('normal',3);set('uv',2);set('color',3);g.setIndex(this.index);
    const m=new THREE.Mesh(g,leafMaterial());m.name=name;m.castShadow=m.receiveShadow=true;m.raycast=()=>{};return m;
  }
}
const WHITE=[1,1,1],rgb=c=>{const k=new THREE.Color(c);return [k.r,k.g,k.b];},tint=(c,k)=>c.map(v=>v*k),blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const GREENS=[[1.05,1.08,.92],[.92,1,.90],[1.12,1.10,.86],[.86,.96,.92],[1,1,1]],green=n=>GREENS[Math.floor(rnd(n)*5)];
/** n points over a dome, closest at the top. f 0..1 from the crown to the rim. */
const dome=(n,seed,f)=>{for(let i=0;i<n;i++){const q=sqrt((i+.5)/n);f(i,q,i*2.39996+seed);}};

// ---- the plants. Each stands at x,y,z; seed makes it a different one ------------------------------------------
export const TONES=Object.freeze({rose:rgb(0xd9688a),deep:rgb(0xb93c63),cream:rgb(0xf1e8d2),salmon:rgb(0xe08a78),blue:rgb(0x8795c4),violet:rgb(0x9c8cc4),sky:rgb(0xa9b8d2),pale:rgb(0xe6e4ee),magenta:rgb(0xc93f78),plum:rgb(0xa8336d),coral:rgb(0xd95f7d)});
/** 杜鵑: a cushion of whorls, and flowers in threes over it. */
export function azalea(g,x,y,z,r,seed,tone,open=1){
  const c=[x,y+r*.30,z];g.ball(c,.86);
  for(const [k,n,dark,size] of [[.74,round(34*r/.28),.50,.80],[1,round(56*r/.28),1,.64]])dome(n,seed+k,(i,q,a)=>{const h=sqrt(max(0,1-q*q)),tip=q*1.45+span(i+seed,-.25,.25);
    g.disc('whorl',[x+sin(a)*r*q*k,y+r*(.12+.84*h*k),z+cos(a)*r*q*k],{yaw:a+span(i*3,-.4,.4),tip,spin:i,size:r*size*span(i*5+seed,.8,1.15),tone:tint(green(i+seed),dark*mix(1,.66,q))});});
  dome(round(13*open*r/.28),seed*2+.9,(i,q,a)=>{q=q*.94+.03;const h=sqrt(max(0,1-q*q));g.disc(i%3?'azaleas':'azalea',[x+sin(a)*r*1.05*q,y+r*(.17+.90*h),z+cos(a)*r*1.05*q],{yaw:a,tip:q*1.35,spin:i*2.1,size:r*(i%3?.62:.40)*span(i+seed*3,.88,1.1),cup:i%3?.07:.16,tone:blend(tone,WHITE,span(i*7+seed,0,.22)),heart:.72});});
  g.ball(null);
}
/** 繡球花: broad toothed leaves in pairs, and heads as big as a fist. */
export function hydrangea(g,x,y,z,r,seed,tones){
  g.ball([x,y+r*.35,z],.62);
  for(let i=0;i<26;i++){const a=i*2.39996+seed,f=i/26;g.strip('broad',[x+sin(a)*r*.22,y+r*(.10+.52*f),z+cos(a)*r*.22],{yaw:a,lift:span(i+seed,.35,.75)+.35*f,droop:span(i*3,.8,1.25),roll:span(i*5,-.25,.25),long:r*span(i*7+seed,.72,1.0),wide:r*.50,rows:2,fold:.22,tone:tint(green(i+seed),mix(.66,1.05,f)),dark:.55});}
  const n=6;for(let k=0;k<n;k++){
    const a=k*2.39996+seed,q=k?span(k*7+seed,.50,.80):.06,R=r*span(k*5+seed,.21,.33),cx=x+sin(a)*r*q,cy=y+r*(k?.80:1.10)+r*.26*rnd(k*3+seed),cz=z+cos(a)*r*q,t0=tones[k%tones.length],t1=tones[(k+1)%tones.length];g.ball([cx,cy-R*.2,cz],.9);
    for(const [m,tip,o] of [[1,0,0],[5,.80,.2],[7,1.42,.6]])for(let i=0;i<m;i++){const b=(i+o)*TAU/m;g.disc('heads',[cx+sin(b)*sin(tip)*R,cy+cos(tip)*R*.86,cz+cos(b)*sin(tip)*R],{yaw:b,tip,spin:i*1.3+k,size:R*span(i*3+k,1.10,1.34),cup:-.13,tone:tint(blend(blend(t0,t1,span(i+k*9,0,.7)),[.86,.90,.84],.16),mix(1.02,.50,tip/1.5))});}
    for(let i=0;i<11;i++){const b=i*2.4+k,tip=span(i*3+k,.1,1.45);g.disc('four',[cx+sin(b)*sin(tip)*R*1.12,cy+cos(tip)*R*.99,cz+cos(b)*sin(tip)*R*1.12],{yaw:b,tip:tip+span(i,-.45,.45),spin:i,size:R*span(i*7+k,.40,.56),tone:tint(blend(t0,WHITE,span(i+k,.05,.30)),mix(1.04,.72,tip/1.5))});}
    g.ball(null);for(let i=0;i<2;i++){const b=a+(i?1.1:-1.0);g.strip('broad',[cx-sin(a)*R*.4,cy-R*.75,cz-cos(a)*R*.4],{yaw:b,lift:.42,droop:.9,long:r*.56,wide:r*.34,rows:2,fold:.2,tone:tint(green(i+k),.95),dark:.6});}
  }
  g.ball(null);
}
/** 百子蓮: straps that arch over, and a ball of small trumpets on each stalk. */
export function agapanthus(g,x,y,z,h,seed,tone,stalks=3){
  for(let i=0;i<24;i++){const a=i*2.39996+seed,f=i/24;g.strip('strap',[x+sin(a)*.03,y,z+cos(a)*.03],{yaw:a,lift:mix(.95,1.45,f),droop:mix(1.9,1.1,f)*span(i+seed,.8,1.1),long:h*span(i*3+seed,.62,.90),wide:.036,rows:4,tone:green(i+seed),dark:.5});}
  for(let k=0;k<stalks;k++){
    const a=k*2.2+seed,lean=.10+.05*k,top=h*(1.02+.16*(k%2)+.06*rnd(k+seed)),tx=x+sin(a)*lean,ty=y+top,tz=z+cos(a)*lean,R=.078;
    for(const roll of [0,H])g.strip('iris',[x,y,z],{yaw:a,lift:H-lean/top,droop:.02,roll,long:hypot(top,lean),wide:.016,rows:2,tone:[1.05,1.15,.75],dark:.7});
    for(let i=0;i<26;i++){const q=1-2*(i+.5)/30,s=sqrt(max(0,1-q*q)),b=i*2.39996+k,d=[sin(b)*s,q,cos(b)*s],yaw=b,tip=Math.acos(q),far=R*span(i*3+k,.86,1.12);
      if(i%2)g.strip('strap',[tx,ty,tz],{yaw,lift:H-tip,droop:0,long:far,wide:.004,rows:1,tone:[1,1,.8]});g.ball([tx,ty-.02,tz],.6);g.disc('floret',[tx+d[0]*far,ty+d[1]*far,tz+d[2]*far],{yaw,tip,spin:i,size:.058,cup:.26,tone:blend(tone,WHITE,span(i+k*5,0,.25)),heart:.62});g.ball(null);}
  }
}
/** Sword fern: old fronds lying out all round, young ones still upright. */
export function fern(g,x,y,z,r,seed,n=22){
  g.ball([x,y-r*.2,z],.35);for(let i=0;i<n;i++){const f=i/n,a=i*2.39996+seed,young=f>.78;g.strip(young?'young':'fern',[x+sin(a)*.018,y,z+cos(a)*.018],{yaw:a,lift:mix(.55,1.36,f)+span(i+seed,-.1,.1),droop:mix(1.35,.95,f)*span(i*3+seed,.85,1.15),roll:span(i*5+seed,-.22,.22),long:r*span(i*7+seed,.95,1.25)*(young?.78:1),wide:r*(young?.26:.36),rows:4,tone:tint(green(i+seed),mix(.80,1.1,f)),dark:.42});}g.ball(null);
}
/** 山蘇: a funnel of broad shining blades. */
export function nestFern(g,x,y,z,r,seed,n=17){
  for(let i=0;i<n;i++){const f=i/n,a=i*2.39996+seed;g.strip('nest',[x+sin(a)*.03,y,z+cos(a)*.03],{yaw:a,lift:mix(.62,1.32,f),droop:mix(.95,.70,f)*span(i+seed,.8,1.2),roll:span(i*5,-.12,.12),long:r*span(i*3+seed,.90,1.15)*mix(1,.72,f*f),wide:r*.27,rows:4,fold:.26,tone:tint(green(i*3+seed),mix(.86,1.16,f)),dark:.40});}
}
/** 虎尾蘭. */
export function snake(g,x,y,z,h,seed,n=11){
  for(let i=0;i<n;i++){const a=i*2.39996+seed,q=.075*sqrt((i+.3)/n);g.strip(i%2?'swordA':'swordB',[x+sin(a)*q,y-.01,z+cos(a)*q],{yaw:a+span(i,-.6,.6),lift:H-.05-.17*q/.075*rnd(i+seed),droop:.10,roll:span(i*3,-1.4,1.4),twist:span(i*7,-.6,.6),long:h*span(i*5+seed,.62,1),wide:.056,rows:4,fold:.26,tone:tint(green(i),span(i,.85,1.1)),dark:.45});}
}
/** 鳶尾 at the water: fans of blades, a few in flower. */
export function iris(g,x,y,z,h,seed,flowers=3){
  for(let i=0;i<26;i++){const a=i*2.39996+seed,q=.15*sqrt(i/26);g.strip('iris',[x+sin(a)*q,y,z+cos(a)*q],{yaw:a,lift:H-.10-.34*rnd(i+seed),droop:span(i*3,.15,.75),roll:span(i,-1,1),long:h*span(i*5+seed,.66,1.05),wide:.030,rows:4,tone:green(i),dark:.5});}
  for(let k=0;k<flowers;k++){const a=k*2.4+seed,tx=x+sin(a)*.10,ty=y+h*(.98+.12*rnd(k)),tz=z+cos(a)*.10;for(const roll of [0,H])g.strip('strap',[x+sin(a)*.05,y,z+cos(a)*.05],{yaw:a,lift:H-.06,droop:.02,roll,long:ty-y,wide:.011,rows:1,tone:[1,1.05,.8]});
    for(const t of [0,TAU/3,-TAU/3])g.disc('irisFlower',[tx+sin(a+t)*.012,ty+.03,tz+cos(a+t)*.012],{yaw:a+t,tip:1.25,spin:PI,size:.125,cup:.10});}
}
/** Mats of small round leaves, moss, and what hangs over an edge. */
export const mat=(g,x,y,z,size,seed,moss=false,tip=0,yaw=0)=>g.disc(moss?'moss':'creep',[x,y,z],{yaw,tip,spin:seed*1.7,size,cup:-.02,tone:tint(green(seed),span(seed,.82,1.05)),flat:tip?null:[0,1,0]});
export function trail(g,x,y,z,yaw,long,seed){
  const [u0,v0,u1,v1]=LEAF.trail,s=[cos(yaw),-sin(yaw)],n=[sin(yaw),cos(yaw)],w=long*span(seed*3,.50,.72),lean=span(seed*7,-.12,.12)*long,ids=[],tone=tint(green(seed),span(seed,.72,1.0));
  for(let j=0;j<=4;j++){ // from the soil, over the edge, and down
    const t=j/4,out=j?.030+.030*sin(t*2.6)+.010*rnd(seed+j):-.10,down=j?long*(t-.25)*1.33:-.004,wide=j?1:.7;
    for(const u of [-1,1])ids.push(g.vertex(x+s[0]*(u*w*wide+lean*t)+n[0]*out,y+.018-down,z+s[1]*(u*w*wide+lean*t)+n[1]*out,n[0],j<2?1:.4,n[1],u<0?u0:u1,mix(v1,v0,t),tone,mix(1.02,.72,t)));
  }
  for(let j=0;j<4;j++){const a=ids[j*2];g.index.push(a,a+1,a+2,a+1,a+3,a+2);}
}
/** Two tufts crossed. The light on grass comes from above. */
export function grass(g,x,y,z,h,seed,what='grass'){
  const tone=tint(blend(green(seed),[.80,.98,.86],.55),span(seed,.58,.88));for(let k=0;k<2;k++){const a=seed*1.3+k*H*.9,o=g.position.length;g.strip(what,[x,y,z],{yaw:a+H,lift:H-.04,droop:span(seed+k,-.12,.22),long:h,wide:h*span(seed*3+k,1.0,1.35),rows:1,tone,dark:.55});for(let i=o;i<g.normal.length;i+=3){g.normal[i]=.12*sin(a);g.normal[i+1]=.98;g.normal[i+2]=.12*cos(a);}}
}
/** 九重葛: one spray, leaves and bracts, at a point of the vine. out: the way it is to face. */
export function bougain(g,x,y,z,yaw,seed,{flowers=.6,size=1,hang=0}={}){
  const tone=[TONES.magenta,TONES.plum,TONES.coral][Math.floor(rnd(seed*3)*3)];
  g.strip('vine',[x,y,z],{yaw:yaw+span(seed,-1.1,1.1),lift:span(seed*5,-.1,.7)-hang,droop:span(seed*7,.3,.9),roll:span(seed*9,-.7,.7),long:.26*size*span(seed*11,.8,1.2),wide:.15*size,rows:2,tone:tint(green(seed),span(seed,.85,1.1)),dark:.7});
  if(rnd(seed*13)<flowers){const a=yaw+span(seed*15,-.9,.9);g.strip('spray',[x,y+.015,z],{yaw:a,lift:span(seed*17,.05,.75)-hang,droop:span(seed*19,.4,1.0),roll:span(seed*21,-.8,.8),long:.30*size*span(seed*23,.8,1.15),wide:.27*size,rows:2,tone:blend(tone,WHITE,span(seed*25,0,.2)),dark:.92});
    g.disc('bracts',[x+sin(a)*.10*size,y+.05*size-hang*.06,z+cos(a)*.10*size],{yaw:a,tip:span(seed*27,.3,1.2),spin:seed,size:.115*size,tone:blend(tone,WHITE,span(seed*29,.05,.25)),heart:.86});}
}
/** 雞蛋花: the rosette and the flowers at the end of a limb. */
export function plumeria(g,x,y,z,seed,flowers){
  g.ball([x,y-.10,z],.45);for(let i=0;i<9;i++){const a=i*2.39996+seed,f=i/9;g.strip('plumeria',[x+sin(a)*.012,y,z+cos(a)*.012],{yaw:a,lift:mix(-.05,.95,f)+span(i+seed,-.12,.12),droop:span(i*3+seed,.45,.85),roll:span(i*5+seed,-.3,.3),long:span(i*7+seed,.28,.37)*mix(1,.70,f),wide:.098,rows:3,fold:.24,tone:tint(green(i+seed),mix(.82,1.12,f)),dark:.66});}g.ball(null);
  if(!flowers)return;
  // Clusters on their own stalks, some of them leaning out below the leaves.
  const out=span(seed*7,.10,.16),way=seed*2.1,low=rnd(seed*5)<.6,mx=x+sin(way)*out*(low?1.5:1),mz=z+cos(way)*out*(low?1.5:1),top=y+(low?-.02:.10);for(let i=0;i<flowers;i++){const a=i*2.39996+seed*2,q=i?.056+.034*rnd(i+seed):0,px=mx+sin(a)*q,pz=mz+cos(a)*q,py=top+.035*(1-q*8)+.02*rnd(i*3);
    g.strip('strap',[x,y+.01,z],{yaw:Math.atan2(px-x,pz-z),lift:Math.atan2(py-y,hypot(px-x,pz-z)+.001),droop:0,long:hypot(py-y,px-x,pz-z),wide:.008,rows:1,tone:[1.1,1.1,.8]});g.disc('flower',[px,py,pz],{yaw:a,tip:i?span(i+seed,.45,1.25):.35,spin:i*1.9,size:.098*span(i*5+seed,.88,1.1),cup:.12,heart:.92});}
}
/** 羅漢松: one of its clouds, clipped round. */
export function cloud(g,x,y,z,r,seed){
  g.ball([x,y-r*.35,z],.9);
  for(const [k,n,shade] of [[.72,round(26*r/.3),.52],[1,round(54*r/.3),1]])dome(n,seed+k,(i,q,a)=>{const h=sqrt(max(0,1-q*q));g.disc('tuft',[x+sin(a)*r*q*k,y+r*.44*h*k,z+cos(a)*r*q*k*.88],{yaw:a+span(i,-.3,.3),tip:q*1.15+span(i*3+seed,-.2,.2),spin:i,size:.165*span(i*5+seed,.82,1.18),tone:tint(blend(green(i+seed),[.86,1.05,1.0],.4),shade*mix(1.12,.72,q))});});
  for(let i=0;i<round(20*r/.3);i++){const a=i*2.39996+seed,q=r*span(i,.74,.92);g.strip(i%3?'bough':'pine',[x+sin(a)*q,y+.01,z+cos(a)*q*.88],{yaw:a,lift:span(i*3,-.15,.4),droop:.5,long:.135*span(i*5,.8,1.2),wide:.10,rows:2,tone:tint(green(i),.74),dark:.7});}
  g.ball(null);
}
/** 睡蓮: pads on the water, and a flower of four rings. */
export const pad=(g,x,y,z,r,seed)=>g.disc('pad',[x,y,z],{spin:seed*2.1,size:r*2,cup:.018,tone:tint(green(seed),span(seed*3,.82,1.05)),flat:[0,1,0]});
export function waterLily(g,x,y,z,r,seed){
  for(const [n,lift,long,o,k] of [[8,.18,1,0,.86],[8,.62,.94,.5,.95],[7,1.02,.82,.2,1.03],[5,1.32,.62,.6,1.08]])for(let i=0;i<n;i++)g.strip('pink',[x,y,z],{yaw:(i+o)*TAU/n+seed,lift:lift+span(i+seed,-.06,.06),droop:-.35,long:r*long,wide:r*.42,rows:3,fold:.35,tone:tint(WHITE,k),dark:.95});
  for(let i=0;i<14;i++)g.strip('brown',[x,y+.004,z],{yaw:i*2.4,lift:1.05+.35*rnd(i),droop:-.3,long:r*.36,wide:r*.09,rows:1,tone:[1.5,1.25,.35],dark:.9});
}
/** 曇花: flat scalloped stems. */
export const flatStem=(g,[x,y,z],yaw,lift,long,seed)=>g.strip('stem',[x,y,z],{yaw,lift,droop:span(seed,.9,1.7),roll:span(seed*3,-.6,.6),twist:span(seed*5,-.5,.5),long,wide:.086,rows:5,tone:tint(green(seed),span(seed*7,.85,1.15)),dark:.6});
/** One ring of petals of an open 曇花, about the origin and opening towards +Y. */
export function cereusRing(g,n,{long=.13,wide=.040,lift=.7,curl=-.5,what='white',tone=WHITE,o=0}={}){for(let i=0;i<n;i++)g.strip(what,[0,0,0],{yaw:(i+o)*TAU/n,lift:lift+span(i+n,-.07,.07),droop:curl,long:long*span(i*3+n,.92,1.06),wide,rows:4,fold:.30,tone,dark:.9});}
/** What lies on the ground. */
export const litter=(g,x,y,z,seed)=>{const k=seed%4;g.disc(k===3?'dropped':k%2?'dryA':'dryB',[x,y,z],{yaw:seed,tip:.10*rnd(seed),spin:seed*2.4,size:k===3?.085:.17*span(seed,.8,1.2),cup:k===3?.10:-.03,tone:tint(WHITE,span(seed*3,.75,1.05)),flat:[0,1,0]});};
