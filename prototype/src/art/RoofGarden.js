// RoofGarden.js - the garden on the eighth floor, at night: flagstones, a pond that carries the sky,
// a bougainvillea over timber and a string of bulbs. What stands still is drawn into a few meshes
// (NightFurnishings.js) in the building's own finish; only the water, the fish, the swing seat and
// the fireflies move, and they rest when motion is reduced. Metres, seen from the door: the pond
// lies in the middle, the pergola in the far right corner, beds run along the parapet.
import * as THREE from 'three';
import * as K from './WingKit.js';
import * as A from './ActivityKit.js';
import {GREEN,leafShape,pot} from './Greenery.js';
import * as G from './GardenPlants.js';

const {iron,oak,walnut,brass,steel,rust}=K.C,{words,printed}=K,H=Math.PI/2,P=Math.PI,TAU=P*2,{sin,cos,abs,min,max}=Math,loose={solid:false};
const rnd=n=>{const v=sin(n*91.7+3.1)*43758.5453;return v-Math.floor(v);},mix=(a,b,t)=>a+(b-a)*t;
const TIMBER=0x6a5238,DARK=0x4a3828,STONES=[0x6f7470,0x7b7f77,0x676c69,0x84857a,0x6b6a60,0x757b7c];

// ---- where things are ------------------------------------------------------------------------------
const POND={x:-22.25,z:8.05,a:1.62,b:1.06,y:.27};
/** Edge of the water at angle a. grow: metres further out. */
const shore=(a,grow=0)=>[(POND.a+grow)*cos(a)*(1+.09*cos(2*a+.7)),(POND.b+grow)*sin(a)*(1+.10*sin(3*a+.4))];
const LAWN={x:-22.6,z:8.55,a:3.45,b:2.02};
const onLawn=(x,z,grow=0)=>(abs((x-LAWN.x)/(LAWN.a+grow))**2.6+abs((z-LAWN.z)/(LAWN.b+grow))**2.6)<1;
const DECK=[-28.2,3.92,-23.65,7.05];
const TREE=[-19.95,9.55],PINE=[-25.15,9.5];
/** The wire with the bulbs: from the pergola to two poles and back. */
const POLES=[[-17.05,8.35,2.75],[-19.55,12.3,2.75]],WIRES=[[[-24.05,2.62,6.75],[-17.05,2.72,8.35]],[[-17.05,2.72,8.35],[-19.55,2.72,12.3]],[[-19.55,2.72,12.3],[-25.6,2.62,6.75]]];
const hang=([a,b],t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-.46*4*t*(1-t)*Math.hypot(b[0]-a[0],b[2]-a[2])/7.2,mix(a[2],b[2],t)];
const BULBS=WIRES.flatMap(w=>{const n=Math.round(Math.hypot(w[1][0]-w[0][0],w[1][2]-w[0][2])/.62);return Array.from({length:n-1},(_,i)=>hang(w,(i+1)/n));});
const LANTERNS=[[-17.55,5.45],[-21.05,5.45],[-25.55,11.35],[-19.0,7.95]];

// ---- shapes used many times --------------------------------------------------------------------------
const stone=(seed,flat,fine=1)=>()=>{
  const g=new THREE.IcosahedronGeometry(1,fine),p=g.attributes.position,position=[],index=[],known=new Map(),v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);const key=v.toArray().map(q=>q.toFixed(3)).join();
    // One corner for all the faces that meet there: worn round, not cut.
    if(!known.has(key)){known.set(key,position.length/3);const k=.88+.17*sin(v.x*2.3+seed)*cos(v.z*2.9-seed)+.08*sin(v.y*5+seed*2)+.03*sin(v.x*9+seed)*sin(v.z*8+v.y*7);v.multiplyScalar(k);position.push(v.x,max(-.62,v.y)*flat,v.z*(.78+.1*(seed%3)));}
    index.push(known.get(key));
  }
  return {position,index};
};
const rock=(s,x,y,z,size,i,c=STONES[i%6],flat=.68)=>{const fine=size>.33?2:1;s.form(`rock-${i%5}-${flat}-${fine}`,stone(1+i%5,flat,fine),x,y,z,i*1.7,0,0,size,c,(a,h,d)=>(.70+.36*h/flat)*(.94+.08*sin(a*17+d*13)*sin(h*21+a*5)),undefined);};


// ---- the ground --------------------------------------------------------------------------------------------
/** Flagstones over the whole roof, cut round the lawn and the deck; moss and dark earth in the joints. */
const paving=([x1,z1,x2,z2])=>s=>{
  const cx=(x1+x2)/2,cz=(z1+z2)/2;
  s.of('leaf');s.box(0,.003,0,x2-x1,.006,z2-z1,0x2d3428);s.of('plain');
  let row=0;
  for(let z=z1;z<z2-.05;row++){
    const deep=min(z2-z,.62+.18*rnd(row*7));let x=x1-(row%2)*.31;
    for(let i=0;x<x2;i++){
      const wide=.56+.52*rnd(row*31+i*5),a=max(x,x1),b=min(x2,x+wide),mx=(a+b)/2,mz=z+deep/2;x+=wide;
      if(b-a<.12||onLawn(mx,mz,-.02)||mx<DECK[2]+.05&&mz<DECK[3]+.05)continue;
      const n=row*17+i,worn=rnd(n)*.006;
      s.box(mx-cx,.010+worn/2,mz-cz,b-a-.026,.016+worn,deep-.026,STONES[(i*3+row*2)%6],0,(rnd(n*3)-.5)*.012);
    }
    z+=deep;
  }
  s.of();
};
/** Grass that is not mown at night: a low cushion, longer round the edge. */
const lawn=s=>{
  const n=26,m=18;
  s.form('garden-turf',()=>{
    const position=[],index=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n*2-1,v=j/m*2-1,k=(abs(u)**2.6+abs(v)**2.6)**(1/2.6),far=max(abs(u),abs(v)),f=far?far/k:1,x=u*f*LAWN.a,z=v*f*LAWN.b;
      position.push(x,.012+.050*(1-far**5)+.012*sin(x*3.1+z*2)*cos(z*4.3-x),z);
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;index.push(a,b,a+1,a+1,b,b+1);}
    return {position,index};
  },0,0,0,0,0,0,1,0x4a6238,(x,y,z)=>.74+.24*sin(x*7.3)*sin(z*6.1+x)+.12*sin(x*31+z*17));
  s.of();
};
const deck=s=>{
  const [x1,z1,x2,z2]=DECK,w=x2-x1,d=z2-z1,n=Math.round(d/.145);s.of('wood');
  for(let i=0;i<n;i++){const z=-d/2+(i+.5)*d/n,cut=.32+.36*rnd(i*3),a=w*cut;s.box(-w/2+a/2,.022,z,a-.006,.030,d/n-.010,i%5===2?0x5b4632:i%3?TIMBER:0x73593c);s.box(-w/2+a+(w-a)/2,.022,z,w-a-.006,.030,d/n-.010,i%4===1?0x5b4632:0x69523a);}
  s.box(w/2+.02,.020,0,.05,.036,d+.04,DARK);s.box(0,.020,d/2+.02,w+.06,.036,.05,DARK);
  s.of();
};

// ---- the pond ----------------------------------------------------------------------------------------------------
const pondStones=s=>{
  s.of('plain');
  for(let i=0;i<17;i++){const a=i*TAU/17,[x,z]=shore(a,.20);rock(s,x,.10,z,.285+.05*rnd(i),i,undefined,.66);}
  for(let i=0;i<23;i++){const a=(i+.5)*TAU/23,[x,z]=shore(a,.085+.03*rnd(i*3));rock(s,x,.255+.02*rnd(i*7),z,.185+.055*rnd(i*5),i+3,undefined,.54);}
  // Two that were set there to be looked at.
  rock(s,-1.42,.36,-.72,.34,2,0x6d7470,1.1);rock(s,-1.02,.30,-.98,.23,4,0x7c8079,.9);
  // Below the water: a dark floor.
  s.of('rubber');s.box(0,.05,0,2.9,.02,1.9,0x141c1c);
  s.of();
};
/** A length of bamboo that lets the water back in. */
const spout=s=>{
  s.of('wood');s.tube([[.62,.60,-.42],[.30,.565,-.20],[0,.52,0]],.030,0x8b8050,6);s.ring(.30,.565,-.20,.031,.004,0x5f5633,0,.98,3);s.cylinder(.60,.34,-.40,.036,.040,.66,0x7d7347);s.cylinder(.60,.675,-.40,.030,.036,.02,0x4d4629);s.ring(.60,.52,-.40,.040,.004,0x5f5633,H,0,3);
  s.of('cloth');for(let i=0;i<2;i++)s.ring(.575,.58+i*.018,-.385,.047,.008,0x4b3a2a,H,0,3);s.of();
};
let water;
/** Still water: the night over the garden comes back out of it, broken by small rings. */
function waterMaterial(sky){
  if(water)return water;
  const lamps=[...LANTERNS.slice(0,3).map(([x,z])=>[x,1.28,z]),...[4,8,12,17,21,26,31].map(i=>BULBS[i%BULBS.length]),[-25.9,2.05,5.5]];
  water=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{sky:{value:sky},time:{value:0},lamps:{value:lamps.map(p=>new THREE.Vector3(...p))},drop:{value:new THREE.Vector2(POND.x+1.02,POND.z-.42)}},
    vertexShader:`varying vec3 at;void main(){vec4 w=modelMatrix*vec4(position,1.);at=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform sampler2D sky;uniform float time;uniform vec3 lamps[${lamps.length}];uniform vec2 drop;varying vec3 at;
      float swell(vec2 p){
        float r=length(p-drop),ring=sin(r*34.-time*6.2)*exp(-r*1.9)*.0040;
        return ring+.0011*sin(p.x*9.+time*.9)*sin(p.y*11.-time*.7)+.0006*sin(p.x*23.-p.y*19.+time*1.3);
      }
      void main(){
        const float e=.012;float h=swell(at.xz);
        vec3 n=normalize(vec3(h-swell(at.xz+vec2(e,0.)),e,h-swell(at.xz+vec2(0.,e))));
        vec3 v=normalize(cameraPosition-at),r=reflect(-v,n);r.y=abs(r.y);
        float turn=atan(r.x,r.z)/6.2831853;turn+=step(turn,0.);
        vec3 night=textureLod(sky,vec2(turn,(degrees(asin(clamp(r.y,0.,1.)))+40.)/130.),1.).rgb;
        float glance=.10+.90*pow(1.-max(0.,dot(v,n)),4.);
        vec3 c=vec3(.010,.022,.020)+night*(.35+1.1*glance);
        for(int i=0;i<${lamps.length};i++){float d=max(0.,dot(r,normalize(lamps[i]-at)));c+=vec3(1.,.66,.30)*(pow(d,700.)*1.3+pow(d,70.)*.08);}
        gl_FragColor=vec4(c,mix(.62,.97,glance));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  water.name='GardenWater';water.userData.sharedAsset=true;return water;
}
function waterSheet(){
  const position=[0,0,0],index=[],n=44;for(let i=0;i<=n;i++){const [x,z]=shore(i/n*TAU,.08);position.push(x,0,z);if(i)index.push(0,i+1,i);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals();return g;
}
const KOI=[[0xb9552c,0xc9c2ae],[0xc7bfa8,0xa8432a],[0x9c7a34,0x4a3a26]];
const koi=k=>s=>{
  const [body,mark]=KOI[k];s.of('plain');s.oval(0,0,.02,.034,.030,.098,body);s.oval(0,-.002,-.07,.022,.022,.075,body);s.oval(.004,.013,.05,.026,.020,.029,mark);
  // Fins like wet silk: a pair at the breast, a forked tail, a sail along the back.
  const fin=(x,y,z,yaw,pitch,roll,size,c)=>s.form('koi-fin',()=>leafShape(3,[-1,-.5,0,.5,1],(t,u)=>[u*(.10+.34*t),.03*t*cos(u*7),t*(.78+.22*abs(u))]),x,y,z,yaw,pitch,roll,size,c,(u,h,d)=>1.1-.35*d);
  for(const d of [-1,1])fin(d*.026,-.008,.055,d*2.1,.12,d*.25,.062,body);fin(0,0,-.120,P,0,H,.092,body);fin(0,.026,.035,P,-.35,H,.055,mark);s.of();
};

// ---- growing things --------------------------------------------------------------------------------------------------
/** 雞蛋花: thick grey limbs that fork and fork. ends: where the rosettes sit. */
const frangipani=seed=>{
  const ends=[],limbs=[],grow=(x,y,z,yaw,tilt,long,r,level)=>{
    const tx=x+sin(yaw)*sin(tilt)*long,ty=y+cos(tilt)*long,tz=z+cos(yaw)*sin(tilt)*long,mx=(x+tx)/2+.03*sin(level*5+yaw),mz=(z+tz)/2+.03*cos(level*3+yaw);
    limbs.push([[[x,y,z],[mix(x,mx,.6),mix(y,ty,.26),mix(z,mz,.6)],[mx,(y+ty)/2-.02*level,mz],[tx,ty,tz]],r,level]);
    if(level===3){ends.push([tx,ty,tz]);return;}
    const n=level?2:3;for(let i=0;i<n;i++)grow(tx,ty,tz,yaw+(i-(n-1)/2)*(level?1.75:2.1)+.7*(rnd(seed+level*7+i+yaw*3)-.5),min(1.15,tilt*.55+.38+.22*rnd(seed*3+i+level)),long*(.70+.10*rnd(i+level*5)),max(.0138,r*.68),level+1);
  };
  grow(0,.20,0,.6,.12,.78,.075,0);
  return {ends,wood:s=>{s.of('wood');for(const [path,r,level] of limbs){s.tube(path,r,[0x6d6656,0x757060,0x7a7663,0x808068][level],level?4:7,.4);
    // The scars of old leaves, and a knuckle where it forks.
    const [x,y,z]=path.at(-1);if(level<3)s.oval(x,y,z,r*1.12,r*1.0,r*1.12,[0x6d6656,0x757060,0x7a7663,0x808068][level]);}s.of();}};
};
const ringBed=(r,h)=>s=>{const n=Math.round(r*TAU/.26);s.of('plain');for(let i=0;i<n;i++){const a=i*TAU/n;s.box(sin(a)*r,h/2,cos(a)*r,.235,h-.01*rnd(i),.15,STONES[(i*2+1)%6],0,a);}s.of('rubber');s.cylinder(0,h-.05,0,r-.04,r-.04,.04,GREEN.soil);s.of();};
/** 羅漢松: an old one, bent by the wind up here and kept in clouds by somebody with scissors. */
const CLOUDS=[[.44,.74,.16,.30],[-.52,.98,-.10,.34],[.42,1.24,-.22,.29],[-.30,1.42,.24,.27],[.10,1.80,.02,.31],[-.04,1.10,.40,.22]];
const cloudPine=s=>{
  const bark=0x54463a;s.of('wood');s.tube([[0,.14,0],[.10,.48,.05],[-.12,.92,.0],[.06,1.36,-.05],[.02,1.72,.02]],.062,bark,13,.4);
  for(let i=0;i<5;i++){const a=i*TAU/5+.4;s.tube([[sin(a)*.03,.26,cos(a)*.03],[sin(a)*.09,.19,cos(a)*.09],[sin(a)*.17,.15,cos(a)*.17]],.020,bark,3,.3);}
  for(const [k,[x,y,z]] of CLOUDS.entries()){s.tube([[x*.12,y-.16,z*.12],[x*.6,y-.10,z*.6],[x*.95,y-.01,z*.95]],.022,bark,4,.5);for(let i=0;i<4;i++){const a=i*TAU/4+k;s.tube([[x*.8,y-.05,z*.8],[x+sin(a)*.10,y+.01,z+cos(a)*.10],[x+sin(a)*.19,y+.05,z+cos(a)*.17]],.008,bark,2,.4);}}
  s.of();
};
/** 九重葛 over the timber, let go long ago: it climbs one post and comes down on the garden side. */
const bougainvillea=(w,d)=>s=>{
  const px=w/2+.09,pz=d/2+.09;s.of('wood');
  for(const o of [0,2.6])s.tube(Array.from({length:9},(_,i)=>[px+.075*cos(i*1.05+o),.04+i*.30,pz+.075*sin(i*1.05+o)]),.022-.004*(o>0),0x5a4836,17);
  for(let k=0;k<8;k++){const a=-w/2+k*w/7;s.tube([[px,2.44,pz],[mix(px,a,.5),2.64+.05*rnd(k),pz-.25],[a,2.66,-d/2+.2+d*.7*rnd(k)]],.011,0x5a4836,4);}
  for(const [x,z,long,out] of falls(w,d))s.tube([[x-out[0]*.25,2.66,z-out[1]*.25],[x+out[0]*.03,2.62,z+out[1]*.03],[x+out[0]*.08,2.60-long*.5,z+out[1]*.08],[x+out[0]*.06,2.60-long,z+out[1]*.06]],.0055,0x6a5a3e,4);
  s.of();
};
/** Where it hangs down: x, z, how far, and which way is out. */
const falls=(w,d)=>Array.from({length:19},(_,k)=>{const south=k<11,u=south?(k+.5)/11:(k-10.5)/8;return [south?w/2+.21-u*(w+.1):w/2+.21,south?d/2+.21:d/2+.17-u*(d+.1),.34+.68*rnd(k*7)*(1-u*.5),south?[0,1]:[1,0]];});
const timbers=(w,d)=>s=>{
  for(const x of [-w/2,w/2])for(const z of [-d/2,d/2]){s.of('plain');s.box(x,.09,z,.24,.18,.24,0x73776f);s.of('wood');s.box(x,1.30,z,.12,2.24,.12,0x5f4a34);for(const q of [-1,1])if(x*q<0)s.box(x+q*.20,2.24,z,.07,.52,.07,0x5f4a34,q*.72);}
  s.of('wood');for(const z of [-d/2,d/2])for(const o of [-.075,.075]){s.box(0,2.46,z+o,w+.62,.13,.045,0x614c35);for(const q of [-1,1])s.box(q*(w/2+.33),2.425,z+o,.10,.06,.044,0x614c35,q*.5);}
  for(let i=0;i<10;i++){const x=-w/2-.18+i*(w+.36)/9;s.box(x,2.56,0,.045,.11,d+.66,i%3?0x6a543b:0x5d4832);}for(let i=0;i<7;i++)s.box(0,2.625,-d/2+i*d/6,w+.5,.022,.035,0x70593e);
  // The iron lamp in the middle.
  s.of('metal');s.cylinder(0,2.33,0,.006,.006,.34,iron);s.lathe(0,2.06,0,[[.17,0],[.15,.03],[.05,.10],[0,.13]],0x33433f,undefined,16);s.of('lamp');s.oval(0,2.045,0,.055,.055,.055,0xf3cf8a);s.of();
};
/** A raised bed of dry stone w by d. */
const bed=(w,d,h)=>s=>{
  s.of('plain');
  for(let r=0;r<2;r++){const y=h*(r+.5)/2,n=max(2,Math.round(w/.44)),m=max(1,Math.round(d/.40));
    for(let i=0;i<n;i++)for(const z of [-d/2+.05,d/2-.05])s.box(-w/2+(i+.5+(r?.12:-.06))*w/n*.98,y,z,w/n-.014,h/2-.010,.10,STONES[(i*2+r*3)%6]);
    for(let i=0;i<m;i++)for(const x of [-w/2+.05,w/2-.05])s.box(x,y,-d/2+(i+.5)*d/m,.10,h/2-.010,d/m-.014,STONES[(i+r*2+1)%6]);}
  s.box(0,h+.012,d/2-.05,w+.03,.026,.15,0x85877d);
  s.of('rubber');s.box(0,h-.045,0,w-.16,.05,d-.16,GREEN.soil);s.of();
  s.of();
};
/** 曇花: flat stems tied to canes, two buds that hang and wait. */
const cereus=s=>{
  pot(s,'tub',1,2);
  s.of('wood');for(let i=0;i<3;i++){const a=i*TAU/3+.4;s.tube([[sin(a)*.15,.38,cos(a)*.15],[sin(a)*.13,.95,cos(a)*.13],[sin(a)*.10,1.52,cos(a)*.10]],.0075,0x8d7a4e,4);}for(const y of [.82,1.22])s.ring(0,y,0,.135,.004,0x6b6248,H,0,3);
  for(const [x,y,z,a] of [[.20,1.10,.10,1.1],[-.10,1.32,.21,-.4]]){s.of('leaf');s.tube([[x*.5,y+.02,z*.5],[x*.9,y+.02,z*.9],[x+sin(a)*.07,y-.05,z+cos(a)*.07]],.008,0x7c5a4a,6);s.oval(x+sin(a)*.085,y-.045,z+cos(a)*.085,.022,.045,.022,0xa89a86);}
  s.of();
};
/** The rings of an open 曇花, outermost first; each is folded by scaling it (RoomMoments.js). */
export const flowerRings=()=>[
  ['cereus-outer',1,g=>{G.cereusRing(g,14,{what:'brown',long:.150,wide:.016,lift:.30,curl:-.35});}],
  ['cereus-mid',1,g=>{G.cereusRing(g,11,{long:.140,wide:.046,lift:.66,curl:-.62});G.cereusRing(g,10,{long:.132,wide:.044,lift:.86,curl:-.50,o:.5});}],
  ['cereus-inner',.96,g=>{G.cereusRing(g,8,{long:.118,wide:.044,lift:1.08,curl:-.30,o:.3,tone:[1.03,1.03,1.02]});}]
].map(([name,size,draw])=>{const g=new G.Growth();draw(g);const m=g.mesh('Moment_piece_'+name);m.geometry.userData.sharedAsset=true;return [m,size];});
const lantern=s=>{ // stone foot, bronze cap, frosted glass
  s.of('plain');s.box(0,.06,0,.30,.12,.30,0x73776f);s.box(0,.145,0,.22,.05,.22,0x7f8379);s.of('metal');s.cylinder(0,.62,0,.024,.032,.92,0x33433f);s.ring(0,.78,0,.030,.006,brass,H,0,4);s.box(0,1.10,0,.23,.022,.23,0x2b3834);
  for(const x of [-.098,.098])for(const z of [-.098,.098])s.box(x,1.255,z,.014,.30,.014,0x2b3834);for(const y of [1.19,1.32]){s.box(0,y,.100,.19,.008,.006,0x2b3834);s.box(0,y,-.100,.19,.008,.006,0x2b3834);}
  s.lathe(0,1.40,0,[[.205,0],[.195,.018],[.09,.095],[.03,.125],[.026,.155],[0,.165]],0x33433f,undefined,4);s.of('lamp');s.box(0,1.255,0,.165,.275,.165,0xe9b566);s.of();
};
const pole=h=>s=>{s.of('paint');s.lathe(0,0,0,[[.17,0],[.20,.30],[.21,.33],[.17,.33],[0,.29]],0x54605a,undefined,14);s.of('wood');s.cylinder(0,h/2+.1,0,.024,.034,h-.2,0x5f4a34);s.of('metal');s.ring(0,h-.03,0,.034,.006,iron,H,0,3);s.of();};
const wires=(cx,cz)=>s=>{
  s.of('rubber');for(const w of WIRES)s.tube(Array.from({length:7},(_,i)=>{const [x,y,z]=hang(w,i/6);return [x-cx,y,z-cz];}),.0045,0x14181a,14);
  for(const [x,y,z] of BULBS){s.of('rubber');s.cylinder(x-cx,y-.022,z-cz,.010,.013,.035,0x14181a,0,0,4);s.of('lamp');s.cylinder(x-cx,y-.064,z-cz,.022,.012,.052,0xf6cf86,0,0,6);}
  s.of();
};
/** Round stone table with a chess board cut into it, four drums to sit on. */
const chessTable=s=>{
  s.of('plain');s.lathe(0,0,0,[[.24,0],[.25,.03],[.15,.12],[.13,.40],[.20,.60],[.24,.63]],0x74786f,undefined,20);s.cylinder(0,.665,0,.46,.45,.07,0x82847a);s.ring(0,.70,0,.44,.010,0x6b6f67,H,0,4);
  s.box(0,.703,0,.40,.004,.40,0x5d625c);for(let i=0;i<9;i++){s.box(-.18+i*.045,.706,0,.003,.002,.36,0xa9a894);s.box(0,.706,-.18+i*.045,.36,.002,.003,0xa9a894);}
  for(const [i,[x,z]] of [[-3,-2],[1,-3],[-1,1],[2,2],[3,0],[0,-1],[-2,3]].entries()){s.of('wood');s.cylinder(x*.045,.716,z*.045,.018,.019,.018,i%2?0x7b3a2c:0x3a3a34,0,0,7);}
  s.of();
};
const drum=s=>{s.of('plain');s.lathe(0,0,0,[[.145,0],[.155,.02],[.185,.20],[.175,.34],[.155,.40],[0,.405]],0x7a7e75,undefined,18);s.of();};
/** Three steps of pots along the wall. */
const stand=s=>{
  s.of('wood');for(const x of [-.72,0,.72])for(let i=0;i<3;i++){s.box(x,.12+i*.13,.22-i*.22,.035,.24+i*.26,.035,walnut);}for(let i=0;i<3;i++)for(const o of [-.055,.055])s.box(0,.25+i*.26,.22-i*.22+o,1.56,.022,.095,i%2?oak:0x6b5638);
  const at=(x,step,draw)=>{const from=s.mark();draw();const y=.262+step*.26,z=.22-step*.22;s.move(from,(a,b,c)=>[a+x,b+y,c+z]);};
  for(const [x,step,r,c] of POTTED)at(x,step,()=>pot2(s,r,c));
};
const T=G.TONES,POTTED=[[-.52,0,.12,0x7c5138,(g,...p)=>G.snake(g,...p,.44,1,9)],[.04,0,.13,0x44605a,(g,...p)=>G.fern(g,...p,.30,2,18)],[.56,0,.11,0x7c5138,(g,...p)=>G.azalea(g,...p,.17,4,T.rose,1.5)],
  [-.30,1,.11,0x44605a,(g,...p)=>G.azalea(g,...p,.16,7,T.cream,1.5)],[.30,1,.12,0x8f8d7e,(g,...p)=>G.nestFern(g,...p,.26,3,13)],
  [-.55,2,.12,0x8f8d7e,(g,...p)=>G.hydrangea(g,...p,.24,3,[T.violet,T.sky])],[.02,2,.13,0x44605a,(g,...p)=>G.fern(g,...p,.32,3,18)],[.55,2,.12,0x7c5138,(g,...p)=>G.agapanthus(g,...p,.34,8,T.pale,2)]];
const pot2=(s,r,c)=>{s.of('paint');s.lathe(0,0,0,[[r*.66,0],[r*.70,.01],[r*.95,.13],[r*1.05,.135],[r*1.05,.165],[r*.88,.165]],c,undefined,11);s.of('rubber');s.cylinder(0,.135,0,r*.88,r*.88,.02,GREEN.soil,0,0,8);s.of();};
/** Where the volunteers leave their things. */
const pottingBench=s=>{
  s.of('wood');for(let i=0;i<4;i++)s.box(0,.80,-.165+i*.11,1.24,.028,.104,i%2?oak:0x6b5638);for(const x of [-.55,.55])for(const z of [-.17,.17])s.box(x,.40,z,.05,.78,.05,walnut);s.box(0,.26,0,1.16,.024,.40,0x6b5638);
  s.of('metal');s.lathe(-.36,.815,.02,[[.085,0],[.095,.01],[.095,.17],[.075,.20],[.070,.20]],0x5f6d62,undefined,11);s.tube([[-.27,.86,.02],[-.16,.93,.04],[-.08,1.03,.06]],.014,0x5f6d62,5);s.cylinder(-.07,1.045,.063,.034,.016,.03,0x5f6d62,.5,-.8);s.tube([[-.42,1.0,.02],[-.36,1.09,.02],[-.29,1.0,.02]],.008,0x5f6d62,6);
  s.of('paint');for(const [i,[x,z]] of [[.12,.06],[.12,.06],[.12,.06],[.30,-.04]].entries())s.lathe(x,.815+(i<3?i*.035:0),z,[[.050,0],[.070,.11],[.076,.112],[.076,.135],[.066,.135]],[0x7c5138,0x86583e,0x744a33][i%3],undefined,9);
  s.of('metal');s.box(.46,.822,.03,.05,.008,.13,steel,0,.4);s.of('wood');s.cylinder(.50,.826,.13,.012,.012,.12,0x8a5a3a,H,0);
  s.of('cloth');s.rounded(-.30,.40,.02,.40,.26,.28,.07,0x7d7257);s.rounded(.22,.36,.0,.44,.18,.30,.06,0x5f6b58,.05);s.of('paint');s.lathe(.0,.275,.06,[[.09,0],[.12,.22],[.125,.22],[.115,.215]],0x4f6b70,undefined,10);
  s.of('metal');s.tube([[.62,.0,.20],[.60,.7,.05],[.585,1.30,-.10]],.012,0x7a5a3c,4);s.box(.622,.06,.205,.15,.16,.012,steel,0,0,-.22);s.of();
};
/** The seat on two ropes under the pergola: its origin is where the ropes are tied. */
const swing=s=>{
  s.of('cloth');for(const x of [-.56,.56]){for(const z of [-.18,.16])s.tube([[x,-.02,0],[x,-1.0,z*.55],[x,-2.02,z]],.009,0x8b7d60,6);s.oval(x,-.04,0,.026,.030,.026,0x7a6d52);}
  s.of('wood');for(let i=0;i<4;i++)s.box(0,-2.04,-.165+i*.108,1.20,.028,.098,i%2?0x7a6042:0x6d553a);for(const x of [-.52,.52]){s.box(x,-2.065,0,.05,.03,.44,walnut);s.box(x,-1.80,-.205,.04,.50,.035,walnut);}
  for(let i=0;i<3;i++)s.box(0,-1.90+i*.12,-.215,1.16,.085,.022,i%2?0x6d553a:0x7a6042);s.of('cloth');s.rounded(-.16,-1.99,.0,.44,.07,.36,.03,0x5d6f63);s.of();
};
const facade=s=>{
  s.of('metal');s.cylinder(-3.15,1.6,.08,.05,.05,3.2,0x5d6a66);for(const y of [.5,1.6,2.7])s.box(-3.15,y,.05,.16,.04,.08,0x2b3230);
  // Two windows with their sills, a cooling unit that drips.
  for(const x of [-1.55,.55]){s.of('paint');for(const [dx,dy,w,h] of [[0,.60,1.12,.06],[0,-.60,1.12,.06],[-.53,0,.06,1.2],[.53,0,.06,1.2],[0,0,.04,1.16]])s.box(x+dx,1.72+dy,.035,w,h,.07,0x8a8f84);s.of('plain');s.box(x,1.07,.09,1.24,.05,.20,0x7d8078);
    s.of('metal');for(let i=0;i<7;i++)s.box(x-.45+i*.15,1.72,.085,.012,1.14,.012,0x3b4743);}
  s.of('paint');s.rounded(2.35,2.55,.20,.82,.56,.32,.03,0x9a9c90);s.of('metal');for(const q of [.09,.20])s.ring(2.20,2.55,.365,q,.007,0x3b4743,0,0,3);s.box(2.35,2.24,.18,.86,.03,.30,iron);s.tube([[2.72,2.36,.12],[2.80,1.9,.07],[2.78,.10,.07]],.012,0x8a8f84,8);
  s.of();
};
const lit=seed=>printed(256,280,c=>{
  const g=c.createLinearGradient(0,0,0,280);g?.addColorStop?.(0,'#c79a55');g?.addColorStop?.(1,'#8f6a3a');c.fillStyle=g||'#ad8347';c.fillRect(0,0,256,280);
  for(let x=0;x<256;x++){const f=.5+.5*sin(x*.21+seed+1.3*sin(x*.047));c.fillStyle=`rgba(58,36,18,${(.10+.30*f*(abs(x-128)<34+seed*9?.35:1)).toFixed(3)})`;c.fillRect(x,0,1,280);}
  c.fillStyle='rgba(30,20,14,.72)';if(seed===1){c.fillRect(92,214,72,66);c.beginPath();c.ellipse(128,206,30,14,0,0,7);c.fill();for(let i=0;i<11;i++){const a=-1.25+i*.25;c.save();c.translate(128,204);c.rotate(a);c.beginPath();c.ellipse(0,-44-(i%3)*9,6,44,0,0,7);c.fill();c.restore();}}
  else{c.fillRect(196,40,4,240);c.fillRect(182,40,32,4);c.beginPath();c.ellipse(186,74,11,20,0,0,7);c.fill();}
});
const halo=()=>printed(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,31);for(const [k,a] of [[0,1],[.16,.52],[.42,.15],[1,0]])g?.addColorStop?.(k,`rgba(255,255,255,${a})`);c.fillStyle=g||'rgba(255,255,255,.2)';c.fillRect(0,0,64,64);});
let haze;
const glowOf=(more={})=>{haze??=Object.assign(halo(),{userData:{sharedAsset:true}});return {map:haze,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,...more};};

// ---- putting it up --------------------------------------------------------------------------------------------------------------
export const GARDEN=Object.freeze({
  rect:[-28.4,3.74,-16.22,13.0],
  lamps:[{x:-18.4,z:5.6,y:2.0,color:0xffcf8a,power:11,reach:7},{x:-25.9,z:5.7,y:1.95,color:0xffbd70,power:11,reach:6.5},{x:-21.4,z:9.4,y:2.45,color:0xffdca6,power:10,reach:7.5},{x:-24.8,z:11.2,y:3.1,color:0xa9c6e6,power:14,reach:10}],
  heads:[[-19.35,6.75],[-24.4,11.0],[-26.7,8.1]],flower:[-22.98,4.72],shade:[-25.95,5.45]
});
export function furnishGarden(w,sky){
  const [x1,z1,x2,z2]=GARDEN.rect,cx=(x1+x2)/2,cz=(z1+z2)/2,[px,pz]=GARDEN.shade,PW=3.5,PD=2.3,ground=name=>({solid:false,name:`Wing_${name}_floor`}),over=name=>({solid:false,name:'Wing_over_'+name});
  w.put('garden-paving',paving(GARDEN.rect),cx,cz,0,ground('Paving'));w.put('garden-lawn',lawn,LAWN.x,LAWN.z,0,over('Lawn'));w.put('garden-deck',deck,(DECK[0]+DECK[2])/2,(DECK[1]+DECK[3])/2,0,ground('Deck'));
  // The pond
  w.put('garden-pond-stones',pondStones,POND.x,POND.z,0,over('PondStones'));w.put('garden-spout',spout,POND.x+1.02,POND.z-.42,0,over('Spout'));
  w.solid(POND.x,POND.z,3.55,1.35,.42);w.solid(POND.x,POND.z,2.35,2.20,.42);
  const sheet=new THREE.Mesh(waterSheet(),waterMaterial(sky));sheet.position.set(POND.x,POND.y,POND.z);sheet.name='Garden_Water';sheet.renderOrder=2;sheet.raycast=()=>{};w.group.add(sheet);
  const fall=new THREE.Mesh(new THREE.CylinderGeometry(.011,.016,.25,6,1,true),new THREE.MeshBasicMaterial({color:0x9fc0c4,transparent:true,opacity:.34,depthWrite:false}));fall.position.set(POND.x+1.0,POND.y+.125,POND.z-.405);fall.name='Garden_Fall';fall.raycast=()=>{};w.group.add(fall);
  // The pergola, its seat, and what grows over it
  w.put('garden-timbers',timbers(PW,PD),px,pz,0,over('Pergola'));for(const x of [-PW/2,PW/2])for(const z of [-PD/2,PD/2])w.solid(px+x,pz+z,.24,.24,2.4);
  w.put('garden-bougainvillea',bougainvillea(PW,PD),px,pz,0,over('Bougainvillea'));
  const seat=w.put('garden-swing',swing,px-.35,pz-.25,0,{y:2.50,solid:false,name:'Life_Swing'});seat.userData.moves=true;w.solid(px-.35,pz-.25,1.28,.62,.95);
  // Trees
  w.put('garden-ring-6',ringBed(.60,.26),...TREE,0,{name:'Wing_TreeBed'});w.put('garden-frangipani',tree().wood,...TREE,0,over('Frangipani'));
  w.put('garden-ring-5',ringBed(.52,.24),...PINE,0,{name:'Wing_PineBed'});w.put('garden-pine',cloudPine,...PINE,.5,over('Pine'));
  // Beds along the parapet and under the windows
  for(const [wide,deep,x,z,yaw] of BEDS)w.put(`garden-bed-${wide}-${deep}`,bed(wide,deep,.36),x,z,yaw,{name:'Wing_Bed'});
  w.group.add(greenery());
  // The wall of the building
  w.put('garden-facade',facade,cx,z1,0,over('Facade'));for(const [i,x] of [-1.55,.55].entries())w.paper(lit(i),1.02,1.14,cx+x,1.72,z1+.012,0,{glow:true,name:'Wing_LitWindow'}).material.transparent=true; // a window behind bars, not a notice

  // To sit at, to work at
  w.put('garden-chess',chessTable,-18.55,10.72,0,{name:'Wing_ChessTable'});for(let i=1;i<4;i++){const a=i*H;w.put('garden-drum',drum,-18.55+sin(a)*.82,10.72+cos(a)*.82,0,{name:'Wing_StoneSeat'});}
  w.put('garden-bench',A.gardenBench,-20.75,12.55,P);w.put('garden-bench',A.gardenBench,-28.0,10.95,H);
  w.put('garden-stand',stand,-16.80,9.30,-H,{name:'Wing_PotStand'});w.put('garden-potting',pottingBench,-16.52,11.62,-H,{name:'Wing_PottingBench'});
  w.put('water-valve',A.waterValve,-17.15,4.15,0,{name:'Wing_WaterValve'});for(const [x,z] of GARDEN.heads)w.put('garden-sprinkler',A.sprinkler,x,z,0,loose);
  w.put('garden-cereus',cereus,...GARDEN.flower,.5,over('Cereus'));w.solid(...GARDEN.flower,.56,.56,1.3);
  w.paper(words(300,190,c=>{c.fillStyle='#6b5234';c.fillRect(0,0,300,190);c.fillStyle='#efe4c4';c.font='bold 44px serif';c.fillText('曇花　四樓 409',18,68,264);c.font='32px serif';c.fillText('認養人：',18,140,140);c.fillRect(148,146,130,3);}),.20,.127,GARDEN.flower[0]+.17,.31,GARDEN.flower[1]+.235,.62,{name:'Wing_PlantTag',pitch:-.12});
  // Light
  for(const [x,z] of LANTERNS)w.put('garden-lantern',lantern,x,z);for(const [x,z,h] of POLES)w.put('garden-pole',pole(h),x,z,0,{name:'Wing_LightPole'});w.put('garden-wires',wires(cx,cz),cx,cz,0,over('Wires'));
  const spots=[...BULBS.map(([x,y,z])=>[x,y-.06,z,.95]),...LANTERNS.map(([x,z])=>[x,1.26,z,1.5]),[px,2.04,pz,1.6]],air=new THREE.BufferGeometry();
  air.setAttribute('position',new THREE.Float32BufferAttribute(spots.flatMap(p=>p.slice(0,3)),3));air.setAttribute('color',new THREE.Float32BufferAttribute(spots.flatMap(p=>[.62*p[3],.38*p[3],.14*p[3]]),3));
  const shine=new THREE.Points(air,new THREE.PointsMaterial(glowOf({size:.42,vertexColors:true})));shine.name='Garden_Shine';shine.raycast=()=>{};w.group.add(shine);
  const pool=new THREE.BufferGeometry(),at=[],uv=[],index=[];for(const [x,z] of [...LANTERNS,[px,pz]]){const o=at.length/3,r=1.35;for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){at.push(x+u*r,.046,z+v*r);uv.push((u+1)/2,(v+1)/2);}index.push(o,o+2,o+1,o,o+3,o+2);}
  pool.setAttribute('position',new THREE.Float32BufferAttribute(at,3));pool.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));pool.setIndex(index);pool.computeVertexNormals();
  const pools=new THREE.Mesh(pool,new THREE.MeshBasicMaterial(glowOf({color:0x6b4a1e})));pools.name='Garden_Pools';pools.raycast=()=>{};w.group.add(pools);
  live(w,seat);
}
// ---- everything green ------------------------------------------------------------------------------------------
let limbs;const tree=()=>limbs??=frangipani(3);
const BEDS=[[4.1,.62,-25.75,12.62,P],[2.5,.60,-17.9,12.63,P],[2.2,.56,-28.05,8.55,H],[3.7,.44,-21.95,4.02,0]];
const PLANTED=[ // along each bed: how far from its middle, how far out, and what
  [[-1.70,.02,(g,...p)=>G.azalea(g,...p,.29,1,T.rose)],[-1.06,-.04,(g,...p)=>G.agapanthus(g,...p,.52,2,T.violet)],[-.46,.04,(g,...p)=>G.hydrangea(g,...p,.34,3,[T.blue,T.violet,T.sky])],[.16,-.07,(g,...p)=>G.snake(g,...p,.70,4,14)],[.60,.05,(g,...p)=>G.azalea(g,...p,.26,5,T.cream)],[1.12,-.02,(g,...p)=>G.fern(g,...p,.36,7)],[1.68,.02,(g,...p)=>G.hydrangea(g,...p,.30,8,[T.rose,T.violet,T.pale])]],
  [[-.92,.0,(g,...p)=>G.nestFern(g,...p,.46,2)],[-.32,.03,(g,...p)=>G.azalea(g,...p,.28,3,T.cream)],[.18,-.05,(g,...p)=>G.agapanthus(g,...p,.54,9,T.pale)],[.80,.02,(g,...p)=>G.hydrangea(g,...p,.33,6,[T.violet,T.rose,T.sky])]],
  [[-.78,0,(g,...p)=>G.azalea(g,...p,.27,2,T.deep)],[-.20,.02,(g,...p)=>G.fern(g,...p,.34,5)],[.30,-.03,(g,...p)=>G.agapanthus(g,...p,.52,4,T.blue)],[.80,.01,(g,...p)=>G.azalea(g,...p,.26,9,T.salmon)]],
  [[-1.52,-.02,(g,...p)=>G.snake(g,...p,.58,1,11)],[-1.06,.01,(g,...p)=>G.azalea(g,...p,.20,4,T.cream)],[-.56,.0,(g,...p)=>G.hydrangea(g,...p,.24,6,[T.sky,T.blue])],[-.06,-.02,(g,...p)=>G.agapanthus(g,...p,.42,7,T.violet,2)],[.36,.02,(g,...p)=>G.azalea(g,...p,.20,2,T.rose)],[.84,.0,(g,...p)=>G.fern(g,...p,.28,9,18)],[1.44,.0,(g,...p)=>G.hydrangea(g,...p,.23,5,[T.rose,T.pale])]]
];
let green;
function greenery(){
  if(!green){
    const g=new G.Growth();
    // Beds: what was planted, what creeps between it, and what hangs over the stones.
    BEDS.forEach(([wide,deep,x,z,yaw],k)=>{
      const c=cos(yaw),q=sin(yaw),to=(a,b)=>[x+a*c+b*q,z-a*q+b*c];
      for(const [a,b,draw] of PLANTED[k]){const [px,pz]=to(a,b);draw(g,px,.335,pz);}
      for(let i=0;i<Math.round(wide*6);i++){const [px,pz]=to((rnd(i*3+k)-.5)*(wide-.3),(rnd(i*5+k)-.5)*(deep-.26));G.mat(g,px,.340+.006*(i%3),pz,.20+.08*rnd(i*7),i+k*31);}
      for(let i=0;i<Math.round(wide*2.6);i++){const [px,pz]=to((rnd(i*11+k*3)-.5)*(wide-.34),deep/2+.022);G.trail(g,px,.372,pz,yaw,.15+.24*rnd(i*9+k)**1.6,i+k*17);}
    });
    // Grass, longer at the edge and round the stones; daisies; moss and clover in the joints of the paving.
    const pond=(x,z,grow)=>Math.hypot((x-POND.x)/(POND.a+grow),(z-POND.z)/(POND.b+grow))<1,ring=(x,z,[a,b],r)=>Math.hypot(x-a,z-b)<r;
    for(let i=0;i<450;i++){const edge=i<140,a=i*2.39996,k=1/((abs(cos(a))**2.6+abs(sin(a))**2.6)**(1/2.6)),f=edge?.95+.06*rnd(i):Math.sqrt(rnd(i*3+1))*.95,x=LAWN.x+cos(a)*k*f*LAWN.a,z=LAWN.z+sin(a)*k*f*LAWN.b;if(pond(x,z,.30)||ring(x,z,PINE,.6))continue;G.grass(g,x,.02,z,(edge?.15:.085)*(.75+.6*rnd(i*7)),i,i%9===4?'straw':'grass');}
    for(let i=0;i<54;i++){const a=i*TAU/54,[x,z]=shore(a,.40+.10*rnd(i));if(onLawn(POND.x+x,POND.z+z,-.1))G.grass(g,POND.x+x,.02,POND.z+z,.17+.12*rnd(i*3),i+900);}
    for(let i=0;i<13;i++){const a=i*2.4+1,x=LAWN.x+LAWN.a*.84*cos(a),z=LAWN.z+LAWN.b*(.72+.2*rnd(i))*sin(a);if(!pond(x,z,.42)&&!ring(x,z,PINE,.7))G.grass(g,x,.03,z,.17+.05*rnd(i),i+700,'daisies');}
    for(let i=0;i<30;i++){const x=mix(GARDEN.rect[0]+.4,GARDEN.rect[2]-.3,rnd(i*3+2)),z=mix(GARDEN.rect[1]+.2,GARDEN.rect[3]-.9,rnd(i*5+7));if(onLawn(x,z,.1)||x<DECK[2]+.1&&z<DECK[3]+.1)continue;G.mat(g,x,.029,z,.16+.20*rnd(i*9),i+400,i%4>0);}
    // The pond: moss on its stones, pads, two flowers and a bud, iris at the far end, ferns between the big rocks.
    for(let i=0;i<26;i++){const a=i*TAU/26+.1,[x,z]=shore(a,.12+.12*rnd(i));G.mat(g,POND.x+x,.345+.025*rnd(i*3),POND.z+z,.13+.10*rnd(i*5),i,true,.25,a);}
    const y=POND.y+.006;for(const [i,[x,z,r]] of [[.55,.30,.17],[.80,.08,.13],[.36,.54,.11],[.97,.42,.14],[.60,-.08,.10],[1.10,.16,.11],[-.55,.55,.16],[-.80,.38,.12],[-.34,.72,.10],[-.94,.62,.09],[.20,.32,.08]].entries())G.pad(g,POND.x+x,y+.002*(i%3),POND.z+z,r,i);
    G.waterLily(g,POND.x+.72,y+.012,POND.z+.22,.105,1);G.waterLily(g,POND.x-.64,y+.012,POND.z+.50,.090,4);
    G.iris(g,POND.x-1.20,.22,POND.z-.40,.66,2,3);G.iris(g,POND.x+1.30,.22,POND.z+.52,.50,6,1);G.fern(g,POND.x-1.52,.26,POND.z-.36,.30,4,16);G.fern(g,POND.x-.66,.24,POND.z-1.12,.27,7,15);G.nestFern(g,POND.x+.28,.20,POND.z-1.20,.26,5,12);
    // Trees, and the ground in their rings.
    tree().ends.forEach(([x,h,z],k)=>G.plumeria(g,TREE[0]+x,h-.005,TREE[1]+z,k*3+1,k%3===1?0:5+k%4));
    for(const [k,[x,z,r]] of [[...TREE,.44],[...PINE,.36]].entries()){for(let i=0;i<15;i++){const a=i*2.4,q=r*Math.sqrt((i+.4)/15);G.mat(g,x+sin(a)*q,.232+.004*(i%4)-.02*k,z+cos(a)*q,.20,i+k*40,i%4===3);}for(let i=0;i<5;i++){const a=i*TAU/5+k;G.fern(g,x+sin(a)*r*.82,.225-.02*k,z+cos(a)*r*.82,.16,i+k*9,9);}}
    {const c=cos(.5),q=sin(.5);CLOUDS.forEach(([x,h,z,r],k)=>G.cloud(g,PINE[0]+x*c+z*q,h+.03,PINE[1]-x*q+z*c,r,k+1));}
    for(let i=0;i<30;i++){const a=i*2.4,q=.72+1.35*rnd(i);G.litter(g,TREE[0]+sin(a)*q,.036+.002*(i%5),TREE[1]+cos(a)*q,i);}
    // 九重葛: thick at the post, thin at the far end, and down the open sides.
    const [bx,bz]=GARDEN.shade,PW=3.5,PD=2.3;
    for(let i=0;i<172;i++){const u=rnd(i*3+1)**.75,v=rnd(i*5+2),x=PW/2+.24-u*(PW+.5),z=PD/2+.21-v*(PD+.36)*(.5+.5*(1-u)),yaw=Math.atan2(x*.8+.3,z+.4);G.bougain(g,bx+x,2.62+.17*rnd(i*7)*(1-u*.4),bz+z,yaw,i+1,{flowers:.62,size:1.05});}
    falls(PW,PD).forEach(([x,z,long,out],k)=>{const n=5+Math.round(long*13),yaw=Math.atan2(out[0],out[1]);for(let i=0;i<n;i++){const t=(i+.3)/n;G.bougain(g,bx+x+out[0]*.06,2.62-long*t,bz+z+out[1]*.06,yaw,k*41+i+300,{flowers:.35+.6*t,size:1-.35*t,hang:.35+.5*t});}});
    for(let i=0;i<34;i++){const a=i*1.05,h=.5+i*.062;G.bougain(g,bx+PW/2+.09+.10*cos(a),h,bz+PD/2+.09+.10*sin(a),Math.atan2(cos(a),sin(a)),i+1200,{flowers:h>1.5?.5:.1,size:.62});}
    for(const [k,[x,z]] of POLES.entries())G.fern(g,x,.27,z,.24,k*3+2,16);
    // 曇花, and the pots on their stand (it is turned with its back to the wall).
    for(let i=0;i<17;i++){const a=i*2.39996,[x,z]=GARDEN.flower;G.flatStem(g,[x+sin(a)*.085,.41,z+cos(a)*.085],a,1.50-.26*rnd(i),.62+.52*rnd(i*3),i+1);}
    for(const [x,step,,,draw] of POTTED){const lz=.22-step*.22;draw(g,-16.80-lz,.262+step*.26+.142,9.30+x);}
    green=g.mesh('Wing_over_Greenery').geometry;green.userData.sharedAsset=true;
  }
  const m=new THREE.Mesh(green,G.leafMaterial());m.name='Wing_over_Greenery';m.castShadow=m.receiveShadow=true;m.raycast=()=>{};return m;
}
/** The few things that move. */
function live(w,seat){
  const fish=[0,1,2].map(k=>{const m=w.put('garden-koi-'+k,koi(k),POND.x,POND.z,0,{y:.19,solid:false,name:'Life_Koi'});m.userData.moves=true;m.castShadow=false;return m;});
  const n=15,flies=new THREE.BufferGeometry();flies.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));flies.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));flies.boundingSphere=new THREE.Sphere(new THREE.Vector3(-22.3,1.2,8.4),8);
  const cloud=new THREE.Points(flies,new THREE.PointsMaterial(glowOf({size:.13,vertexColors:true})));cloud.name='Life_Fireflies';cloud.raycast=()=>{};w.group.add(cloud);
  let time=0,sway=1;
  const pose=()=>{
    fish.forEach((m,k)=>{
      const a=(k===1?-1:1)*time*(.16+.05*k)+k*2.2,q=.56+.10*k+.06*sin(time*.23+k),[x,z]=shore(a),[u,v]=shore(a+(k===1?-.05:.05));
      m.position.set(POND.x+x*q,.185+.012*sin(time*.5+k),POND.z+z*q);m.rotation.y=Math.atan2(u-x,v-z)+.16*sin(time*3.1+k*2);
    });
    const p=flies.attributes.position,c=flies.attributes.color;
    for(let i=0;i<n;i++){
      const home=i%3===0?[-26.6,9.2]:i%3===1?[-22.4,9.6]:[-19.9,10.6],t=time*.22+i*7.3,on=max(0,sin(time*.8+i*2.7))**3;
      p.setXYZ(i,home[0]+1.5*sin(t)+.5*sin(t*2.7+i),.75+.55*sin(t*1.3+i)+.12*sin(t*5),home[1]+1.2*cos(t*.8+i)+.4*sin(t*3.1));c.setXYZ(i,.50*on,.78*on,.20*on);
    }
    p.needsUpdate=c.needsUpdate=true;water.uniforms.time.value=time;seat.rotation.x=.085*sway*sin(time*1.55);
  };
  pose();
  /** The seat goes to and fro as long as nobody is near it. */
  const swing=new THREE.Vector3();
  w.tick=(dt,{eye,calm=false}={})=>{
    const alone=!eye||(seat.getWorldPosition(swing),Math.hypot(eye.x-swing.x,eye.z-swing.z)>2.7);
    sway=THREE.MathUtils.damp(sway,calm?0:alone?1:0,alone?.5:1.6,dt);if(!calm)time+=dt;pose();
  };
}
