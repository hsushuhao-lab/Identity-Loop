// RoofGarden.js - the garden on the eighth floor, at night: flagstones, a pond that carries the sky,
// a bougainvillea over timber and a string of bulbs. What stands still is drawn into a few meshes
// (NightFurnishings.js) in the building's own finish; only the water, the fish, the swing seat and
// the fireflies move, and they rest when motion is reduced. Metres, seen from the door: the pond
// lies in the middle, the pergola in the far right corner, beds run along the parapet.
import * as THREE from 'three';
import * as K from './WingKit.js';
import * as A from './ActivityKit.js';
import {GREEN,bloom,leafShape,lens,pot} from './Greenery.js';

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
const stone=(seed,flat)=>()=>{
  const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,position=[],v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=.86+.20*sin(v.x*2.3+seed)*cos(v.z*2.9-seed)+.10*sin(v.y*5+seed*2);v.multiplyScalar(k);position.push(v.x,max(-.62,v.y)*flat,v.z*(.78+.1*(seed%3)));}
  return {position,index:position.map((_,i)=>i).slice(0,position.length/3)};
};
const rock=(s,x,y,z,size,i,c=STONES[i%6],flat=.68)=>s.form(`rock-${i%5}-${flat}`,stone(1+i%5,flat),x,y,z,i*1.7,0,0,size,c,(a,h)=>.78+.30*h/flat,undefined);
/** Small leaves, drawn in thousands: a folded lozenge and nothing more. */
const DAB={
  dab:()=>leafShape(2,[-1,1],(t,u)=>[u*.23*(t===.5?1:.12),-.12*t*t+(t===.5?.04:0),t]),
  oval3:()=>leafShape(2,[-1,0,1],(t,u)=>[u*.17*lens(min(1,t*.94+.06),.55),abs(u)*.05-.22*t*t,t]),
  blade:()=>leafShape(2,[-1,1],(t,u)=>[u*.030*(1-t**3),-.34*t**2.2,t]),
  // Three papery bracts round nothing much.
  bract:()=>tufted(3,.62,()=>leafShape(1,[-1,1],(t,u)=>[u*(t?.40:.08),.10*t+.10*t*u,t-.18*t*abs(u)])),
  star:()=>tufted(5,.30,()=>leafShape(1,[-1,1],(t,u)=>[u*(t?.33:.05)+.10*t,.06*t*u,t-.10*t*u],1)),
  // A whole fern frond, its leaflets no more than a toothed edge; a stiff sword.
  fern:()=>leafShape(7,[-1,1],(t,u)=>[u*.17*Math.sqrt(sin(P*min(1,t*.90+.10)))*(Math.round(t*7)%2?1:.42),.12*t-.46*t*t,t-.10*t*t]),
  sword:()=>leafShape(4,[-1,1],(t,u)=>{const w=.062*min(1,.6+t*2)*(t>.9?.12:1),a=.9*t;return [u*w*cos(a),u*w*sin(a),t];}),
  clump:()=>tufted(5,1.05,()=>leafShape(2,[-1,1],(t,u)=>[u*.035*(1-t*t),-.42*t*t,t]))
};
function tufted(n,lift,make){
  const position=[],index=[],one=make(),c=cos(lift),q=sin(lift);
  for(let i=0;i<n;i++){
    const a=(i+.3*rnd(i))*TAU/n,o=position.length/3,L=.82+.36*rnd(i*3+n);
    for(let v=0;v<one.position.length;v+=3){const x=one.position[v]*L,y=one.position[v+1]*L,z=one.position[v+2]*L,yy=y*c+z*q,zz=z*c-y*q;position.push(x*cos(a)+zz*sin(a),yy,zz*cos(a)-x*sin(a));}
    for(const k of one.index)index.push(k+o);
  }
  return {position,index};
}
const lightOn=(a,h,d)=>.76+.34*d;
const bit=(s,kind,x,y,z,yaw,pitch,roll,size,c,shade=lightOn)=>s.form('garden-'+kind,DAB[kind],x,y,z,yaw,-pitch,roll,size,c,shade);
// Lamplight takes the green out of everything: up here the leaves are mixed lighter than indoors.
const greens=[0x4c6b48,0x5c7d50,0x55704f,0x74804c,0x688a58];

const fern=(s,x,y,z,r,seed,n=11)=>{for(let i=0;i<n;i++){const a=i*2.4+seed,f=i/n,dead=i%9===4;bit(s,'fern',x+sin(a)*.02,y,z+cos(a)*.02,a,dead?.15:.55+.72*f+.12*rnd(i+seed),.3*(rnd(i*3+seed)-.5),r*(.95+.30*rnd(seed+i)),dead?GREEN.dead:greens[(i+seed)%5],(u,h,d)=>.68+.42*d);}};
const snake=(s,x,y,z,h,seed,spread=.09,n=13)=>{for(let i=0;i<n;i++){const a=i*2.4+seed,q=spread*Math.sqrt((i+.3)/n);bit(s,'sword',x+sin(a)*q,y-.01,z+cos(a)*q,a,H-.08-.22*rnd(seed+i)*q/spread,rnd(i+seed)*3,h*(.55+.45*rnd(seed*5+i)),i===4?GREEN.straw:i%3?GREEN.blue:GREEN.moss,(u,b,d)=>(abs(u)>.02?1.2:.86)+.10*sin(d*52));}};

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
  },0,0,0,0,0,0,1,0x47603a,(x,y,z)=>.78+.30*sin(x*7.3)*sin(z*6.1+x)+.12*sin(x*31+z*17));
  for(let i=0;i<62;i++){const a=i*2.4,edge=i<44,q=edge?.98:.35+.55*rnd(i),k=1/((abs(cos(a))**2.6+abs(sin(a))**2.6)**(1/2.6)),x=cos(a)*k*q*LAWN.a,z=sin(a)*k*q*LAWN.b;
    if(Math.hypot((x+LAWN.x-POND.x)/(POND.a+.34),(z+LAWN.z-POND.z)/(POND.b+.34))<1)continue;
    bit(s,'clump',x,.03,z,i,0,0,(edge?.27:.17)*(.7+.6*rnd(i*3)),i%7===3?GREEN.straw:[GREEN.leaf,GREEN.young,GREEN.olive,GREEN.pale][i%4]);}
  s.of('plain');for(let i=0;i<16;i++){const a=i*2.4+1,x=LAWN.a*.82*cos(a)*rnd(i),z=LAWN.b*.9*sin(a);if(Math.hypot((x+LAWN.x-POND.x)/2,(z+LAWN.z-POND.z)/1.4)>1)bit(s,'star',x,.064,z,i,0,0,.026,i%3?0xbab59e:0xb0923f);}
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
  // Moss where the water comes over.
  s.of('leaf');for(let i=0;i<17;i++){const a=i*TAU/17+.1,[x,z]=shore(a,.10+.08*rnd(i));bit(s,'clump',x,.30+.03*rnd(i*3),z,i,0,0,.055+.03*rnd(i),[GREEN.moss,GREEN.olive][i%2]);}
  s.of();
};
const pondPlants=s=>{
  const y=POND.y+.006,pads=[[.55,.30,.15],[.78,.10,.12],[.40,.52,.10],[.95,.40,.13],[.62,-.06,.09],[1.08,.16,.10],[-.55,.55,.14],[-.78,.40,.11],[-.36,.70,.09],[-.92,.62,.08]];
  s.of('leaf');for(const [i,[x,z,r]] of pads.entries())s.form('garden-pad',()=>{
    const position=[0,0,0],index=[],n=14;for(let k=0;k<=n;k++){const a=.22+k/n*(TAU-.44);position.push(sin(a),.02+.02*sin(a*3),cos(a));if(k)index.push(0,k,k+1);}return {position,index};
  },x,y,z,i*2.1,0,0,r,i%5===2?0x5c5a35:[0x3f5a3a,0x4a663e,0x38523a][i%3],(a,h,d)=>.72+.34*Math.hypot(a,d)+(abs(sin(Math.atan2(a,d)*7))<.12?.10:0));
  bloom(s,'mum',.70,y+.035,.24,.4,.10,.085,0xb98a90,1);bloom(s,'mum',-.62,y+.03,.52,2,.16,.070,0xc6bfac,2);
  s.of('leaf');s.tube([[.98,.10,.30],[1.0,.34,.28],[1.02,.46,.25]],.006,GREEN.leaf,5);s.oval(1.02,.485,.25,.020,.036,.020,0xa2747a);
  // Iris at the far end, between the stones.
  for(let i=0;i<20;i++){const a=i*2.4,q=.13*Math.sqrt(i/20);bit(s,'sword',-1.18+sin(a)*q,.24,-.40+cos(a)*q,a,1.36-.30*rnd(i),rnd(i)*3,.44+.30*rnd(i*3),i%9===4?GREEN.straw:i%2?GREEN.blue:GREEN.leaf);}
  for(const [i,[x,z,h]] of [[-1.15,-.44,.66],[-1.26,-.34,.56]].entries()){s.of('leaf');s.tube([[x,.24,z],[x+.01,.24+h*.6,z],[x+.03,.24+h,z+.02]],.005,GREEN.leaf,4);bloom(s,'lily',x+.03,.25+h,z+.02,i*2,.5,.062,0x6f6684,i);}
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
  for(const d of [-1,1]){bit(s,'dab',d*.024,-.006,.055,d*1.9,-.1,0,.060,body);bit(s,'dab',0,0,-.125,P+d*.42,.05,d*.9,.085,body);}bit(s,'dab',0,.022,.02,P,.5,H,.07,mark);s.of();
};

// ---- growing things --------------------------------------------------------------------------------------------------
/** 雞蛋花: thick grey limbs that fork and fork, a rosette and sometimes flowers at every end. */
const frangipani=seed=>s=>{
  const ends=[],grow=(x,y,z,yaw,tilt,long,r,level)=>{
    const tx=x+sin(yaw)*sin(tilt)*long,ty=y+cos(tilt)*long,tz=z+cos(yaw)*sin(tilt)*long,mx=(x+tx)/2+.03*sin(level*5+yaw),mz=(z+tz)/2+.03*cos(level*3+yaw);
    s.of('wood');s.tube([[x,y,z],[mx,(y+ty)/2-.02*level,mz],[tx,ty,tz]],r,[0x6d6656,0x757060,0x7a7663,0x808068][level],4,.4);
    if(level===3){ends.push([tx,ty,tz,yaw,tilt]);return;}
    const n=level?2:3;for(let i=0;i<n;i++)grow(tx,ty,tz,yaw+(i-(n-1)/2)*(level?1.75:2.1)+.7*(rnd(seed+level*7+i+yaw*3)-.5),min(1.15,tilt*.55+.38+.22*rnd(seed*3+i+level)),long*(.70+.10*rnd(i+level*5)),max(.0138,r*.68),level+1);
  };
  grow(0,.20,0,.6,.12,.78,.075,0);
  ends.forEach(([x,y,z,yaw],k)=>{
    for(let i=0;i<6;i++){const a=i*2.4+k,f=i/6;bit(s,'oval3',x,y-.01,z,a,.10+.85*f,.4*(rnd(i+k)-.5),.33+.07*rnd(i*3+k),(i+k)%19===7?GREEN.straw:greens[(i+k)%5]);}
    if(k%3!==1)for(let i=0;i<4;i++){const a=i*1.7+k,q=.075+.03*rnd(i);s.of('leaf');bit(s,'star',x+sin(a)*q,y+.085+.03*rnd(i*3+k),z+cos(a)*q,a,.0,.0,.092,0xe6ddbd,(u,h,d)=>Math.hypot(u,d)<.42?1.0-.45*(1-Math.hypot(u,d)/.42)*.6:1.04);}
  });
  s.of();
};
const ringBed=(r,h)=>s=>{const n=Math.round(r*TAU/.26);s.of('plain');for(let i=0;i<n;i++){const a=i*TAU/n;s.box(sin(a)*r,h/2,cos(a)*r,.235,h-.01*rnd(i),.15,STONES[(i*2+1)%6],0,a);}s.of('rubber');s.cylinder(0,h-.05,0,r-.04,r-.04,.04,GREEN.soil);s.of('leaf');for(let i=0;i<11;i++){const a=i*2.4,q=(r-.12)*Math.sqrt(rnd(i*3+1));bit(s,'clump',sin(a)*q,h-.04,cos(a)*q,i,0,0,.09+.05*rnd(i),[GREEN.moss,GREEN.olive,GREEN.leaf][i%3]);}s.of();};
/** 羅漢松: an old one, bent by the wind up here and kept in clouds by somebody with scissors. */
const cloudPine=s=>{
  s.of('wood');s.tube([[0,.14,0],[.10,.48,.05],[-.12,.92,.0],[.06,1.36,-.05],[.02,1.72,.02]],.062,0x54463a,14,.4);
  const pads=[[.44,.74,.16,.30],[-.52,.98,-.10,.34],[.42,1.24,-.22,.29],[-.30,1.42,.24,.27],[.10,1.80,.02,.31],[-.04,1.10,.40,.22]];
  for(const [k,[x,y,z,r]] of pads.entries()){
    s.of('wood');s.tube([[x*.12,y-.16,z*.12],[x*.6,y-.10,z*.6],[x*.95,y-.03,z*.95]],.020,0x54463a,4);
    s.of('leaf');s.form('garden-cloud',stone(2,.42),x,y+.04,z,k,0,0,r*.92,0x26392a);
    const n=Math.round(104*r);for(let i=0;i<n;i++){const f=Math.sqrt((i+.5)/n),a=i*2.4+k;bit(s,'dab',x+sin(a)*r*f,y+.05+r*.42*Math.sqrt(max(0,1-f*f))+.015*rnd(i),z+cos(a)*r*f*.85,a,.95-.75*f+.3*(rnd(i*3)-.5),rnd(i),.145,[greens[0],greens[2],greens[1],0x4f7164][(i+k)%4]);}
  }
  s.of();
};
/** 九重葛 over the timber, let go long ago: it climbs one post and comes down on the garden side. */
const bougainvillea=(w,d)=>s=>{
  const px=w/2+.09,pz=d/2+.09,tones=[0xb04468,0x9c3a62,0xc25f7e,0xa8465a];
  s.of('wood');for(const o of [0,2.6])s.tube(Array.from({length:9},(_,i)=>[px+.075*cos(i*1.05+o),.04+i*.30,pz+.075*sin(i*1.05+o)]),.020-.004*(o>0),0x5a4836,16);
  for(let k=0;k<6;k++){const a=-w/2+k*w/5;s.tube([[px,2.44,pz],[mix(px,a,.5),2.62+.05*rnd(k),pz-.25],[a,2.64,-d/2+.2+d*.7*rnd(k)]],.012,0x5a4836,5);}
  const spray=(x,y,z,i,flower)=>{const a=i*2.4;bit(s,'dab',x,y,z,a,.2+.5*rnd(i),rnd(i*3),.17+.05*rnd(i*7),greens[i%5]);if(flower)bit(s,'bract',x+.03*sin(a),y+.03,z+.03*cos(a),a*1.3,.2*rnd(i),0,.115+.03*rnd(i),tones[i%4],()=>.92+.16*rnd(i));else bit(s,'dab',x,y-.03,z,a+2.1,-.1,rnd(i),.17,greens[(i+2)%5]);};
  // On top it lies thick at the post and thin at the far end.
  for(let i=0;i<98;i++){const u=rnd(i*3+1)**.7,v=rnd(i*5+2);spray(px+.15-u*(w+.45),2.63+.13*rnd(i)*(1-u*.5),pz+.12-v*(d+.3)*(.45+.55*(1-u)),i,i%5<3);}
  // Down the open sides.
  for(let k=0;k<17;k++){
    const south=k<10,u=south?(k+.5)/10:(k-9.5)/7,x=south?px+.12-u*(w+.1):px+.12,z=south?pz+.12:pz+.08-u*(d+.1),long=.34+.62*rnd(k*7)*(1-u*.55),n=4+Math.round(long*6);
    for(let i=0;i<n;i++){const t=i/n;spray(x+.05*sin(i+k),2.56-long*t,z+.05*cos(i*1.7+k)+(south?.05*sin(t*2):0),k*31+i,i%2===0&&t>.12);}
  }
  s.of();
};
const timbers=(w,d)=>s=>{
  for(const x of [-w/2,w/2])for(const z of [-d/2,d/2]){s.of('plain');s.box(x,.09,z,.24,.18,.24,0x73776f);s.of('wood');s.box(x,1.30,z,.12,2.24,.12,0x5f4a34);for(const q of [-1,1])if(x*q<0)s.box(x+q*.20,2.24,z,.07,.52,.07,0x5f4a34,q*.72);}
  s.of('wood');for(const z of [-d/2,d/2])for(const o of [-.075,.075]){s.box(0,2.46,z+o,w+.62,.13,.045,0x614c35);for(const q of [-1,1])s.box(q*(w/2+.33),2.425,z+o,.10,.06,.044,0x614c35,q*.5);}
  for(let i=0;i<10;i++){const x=-w/2-.18+i*(w+.36)/9;s.box(x,2.56,0,.045,.11,d+.66,i%3?0x6a543b:0x5d4832);}for(let i=0;i<7;i++)s.box(0,2.625,-d/2+i*d/6,w+.5,.022,.035,0x70593e);
  // The iron lamp in the middle.
  s.of('metal');s.cylinder(0,2.33,0,.006,.006,.34,iron);s.lathe(0,2.06,0,[[.17,0],[.15,.03],[.05,.10],[0,.13]],0x33433f,undefined,16);s.of('lamp');s.oval(0,2.045,0,.055,.055,.055,0xf3cf8a);s.of();
};
/** A dome of small leaves with its flowers: 杜鵑. */
const azalea=(s,x,y,z,r,seed,tone,open=.5)=>{
  s.of('leaf');s.form('garden-bush',stone(3,.8),x,y+r*.42,z,seed,0,0,r*.80,0x25331f);
  const n=Math.round(118*r);for(let i=0;i<n;i++){const f=Math.sqrt((i+.5)/n),a=i*2.4+seed,h=Math.sqrt(max(0,1-f*f));bit(s,'dab',x+sin(a)*r*f,y+r*(.22+.84*h),z+cos(a)*r*f*.9,a,1.1-1.1*f,rnd(i),.150+.040*rnd(i*3),greens[(i+seed)%5]);}
  const m=Math.round(44*r*open);for(let i=0;i<m;i++){const f=Math.sqrt((i+.4)/m)*.92,a=i*2.4+seed*2+.8,h=Math.sqrt(max(0,1-f*f));bit(s,'star',x+sin(a)*r*f,y+r*(.27+.86*h),z+cos(a)*r*f*.9,a,0,0,.082,i%6===4?0x8d7a58:tone,()=>.88+.24*rnd(i));}
  s.of();
};
const lilies=(s,x,y,z,h,seed,tone)=>{ // 百子蓮: straps, and a ball of flowers on a stalk
  for(let i=0;i<11;i++){const a=i*2.4+seed;bit(s,'blade',x+sin(a)*.04,y,z+cos(a)*.04,a,1.15-.55*rnd(i+seed),rnd(i),h*(.62+.3*rnd(i*3+seed)),greens[(i+seed)%5]);bit(s,'blade',x+sin(a)*.03,y,z+cos(a)*.03,a+1.3,1.3-.5*rnd(i*5),rnd(i*7),h*.7,greens[(i+2)%5]);}
  for(let k=0;k<2;k++){const a=k*2.6+seed,tx=x+sin(a)*.09,tz=z+cos(a)*.09,ty=y+h*(1.05+.22*k);s.of('leaf');s.tube([[x,y,z],[mix(x,tx,.4),y+h*.6,mix(z,tz,.4)],[tx,ty,tz]],.006,GREEN.leaf,4);for(let i=0;i<8;i++){const b=i*2.4,q=1-2*(i+.5)/8,r=Math.sqrt(1-q*q);bit(s,'star',tx+sin(b)*r*.05,ty+q*.05+.02,tz+cos(b)*r*.05,b,-.9+q*.9,0,.056,tone);}}
  s.of();
};
/** A raised bed of dry stone w by d. plants(s,y) puts in what grows there. */
const bed=(w,d,h,plants)=>s=>{
  s.of('plain');
  for(let r=0;r<2;r++){const y=h*(r+.5)/2,n=max(2,Math.round(w/.44)),m=max(1,Math.round(d/.40));
    for(let i=0;i<n;i++)for(const z of [-d/2+.05,d/2-.05])s.box(-w/2+(i+.5+(r?.12:-.06))*w/n*.98,y,z,w/n-.014,h/2-.010,.10,STONES[(i*2+r*3)%6]);
    for(let i=0;i<m;i++)for(const x of [-w/2+.05,w/2-.05])s.box(x,y,-d/2+(i+.5)*d/m,.10,h/2-.010,d/m-.014,STONES[(i+r*2+1)%6]);}
  s.box(0,h+.012,d/2-.05,w+.03,.026,.15,0x85877d);
  s.of('rubber');s.box(0,h-.045,0,w-.16,.05,d-.16,GREEN.soil);s.of();
  // Creeping things between the plants, a little of it over the edge.
  for(let i=0;i<Math.round(w*7);i++){const x=(rnd(i*3)-.5)*(w-.24),z=(rnd(i*5+1)-.36)*(d-.12);bit(s,'dab',x,h+.005+(z>d/2-.12?.03:0),z,i*2.4,z>d/2-.16?-.25:.35*rnd(i),rnd(i*7)-.5,.12+.06*rnd(i*9),greens[i%5]);}
  s.of();
};
/** 曇花: flat stems tied to canes, two buds that hang and wait. */
const cereus=s=>{
  pot(s,'tub',1,2);
  s.of('wood');for(let i=0;i<3;i++){const a=i*TAU/3+.4;s.tube([[sin(a)*.15,.38,cos(a)*.15],[sin(a)*.13,.95,cos(a)*.13],[sin(a)*.10,1.52,cos(a)*.10]],.0075,0x8d7a4e,4);}for(const y of [.82,1.22])s.ring(0,y,0,.135,.004,0x6b6248,H,0,3);
  const stem=(x,z,yaw,lift,long,wide,i)=>s.form('garden-flat',()=>leafShape(8,[-1,1],(t,u)=>[u*.080*(min(1,.25+t*4))*(1-t**7)*(Math.round(t*8)%2?.76:1),-.40*t**3,t]),x,.40+.05*i%3*.3,z,yaw,-lift,0,long,[GREEN.leaf,GREEN.olive,GREEN.moss,GREEN.young][i%4],(a,h,d)=>.74+.30*d+(abs(a)<.01?.18:0));
  for(let i=0;i<15;i++){const a=i*2.4;stem(sin(a)*.09,cos(a)*.09,a,1.47-.24*rnd(i),.62+.50*rnd(i*3),1,i);}
  for(const [x,y,z,a] of [[.20,1.10,.10,1.1],[-.10,1.32,.21,-.4]]){s.of('leaf');s.tube([[x*.5,y+.02,z*.5],[x*.9,y+.02,z*.9],[x+sin(a)*.07,y-.05,z+cos(a)*.07]],.008,0x7c5a4a,6);s.oval(x+sin(a)*.085,y-.045,z+cos(a)*.085,.022,.045,.022,0xa89a86);}
  s.of();
};
export const flowerRing=(n,wide,cup)=>s=>{ // one ring of 曇花 petals, open; it is folded by scaling it
  s.of('plain');for(let i=0;i<n;i++)s.form('garden-petal-'+wide,()=>leafShape(4,[-1,0,1],(t,u)=>[u*wide*lens(min(1,t*.95+.05),.55),.62*t-.42*t*t+abs(u)*.05,t]),0,0,0,(i+.3*(n%2))*TAU/n,-cup,0,.135,n>10?0xb7a68c:0xe4dfcd,(a,h,d)=>.80+.26*d);s.of();
};

// ---- things people brought up here -----------------------------------------------------------------------------------------
const lantern=s=>{ // stone foot, bronze cap, frosted glass
  s.of('plain');s.box(0,.06,0,.30,.12,.30,0x73776f);s.box(0,.145,0,.22,.05,.22,0x7f8379);s.of('metal');s.cylinder(0,.62,0,.024,.032,.92,0x33433f);s.ring(0,.78,0,.030,.006,brass,H,0,4);s.box(0,1.10,0,.23,.022,.23,0x2b3834);
  for(const x of [-.098,.098])for(const z of [-.098,.098])s.box(x,1.255,z,.014,.30,.014,0x2b3834);for(const y of [1.19,1.32]){s.box(0,y,.100,.19,.008,.006,0x2b3834);s.box(0,y,-.100,.19,.008,.006,0x2b3834);}
  s.lathe(0,1.40,0,[[.205,0],[.195,.018],[.09,.095],[.03,.125],[.026,.155],[0,.165]],0x33433f,undefined,4);s.of('lamp');s.box(0,1.255,0,.165,.275,.165,0xe9b566);s.of();
};
const pole=h=>s=>{s.of('paint');s.lathe(0,0,0,[[.17,0],[.20,.30],[.21,.33],[.17,.33],[0,.29]],0x54605a,undefined,14);s.of('wood');s.cylinder(0,h/2+.1,0,.024,.034,h-.2,0x5f4a34);s.of('metal');s.ring(0,h-.03,0,.034,.006,iron,H,0,3);s.of('leaf');for(let i=0;i<6;i++){const a=i*2.4;bit(s,'clump',sin(a)*.10,.28,cos(a)*.10,i,0,0,.15+.05*rnd(i),greens[i%5]);}s.of();};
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
  const grown=[[-.52,0,.12,0x7c5138,(y)=>snake(s,0,y,0,.42,1,.06)],[.04,0,.13,0x44605a,y=>fern(s,0,y,0,.30,2)],[.56,0,.11,0x7c5138,y=>azalea(s,0,y,0,.16,4,0xc8707e,1.6)],
    [-.30,1,.11,0x44605a,y=>azalea(s,0,y,0,.15,7,0xd8d0b6,1.6)],[.30,1,.12,0x8f8d7e,y=>snake(s,0,y,0,.36,3,.06)],
    [-.55,2,.12,0x8f8d7e,y=>lilies(s,0,y,0,.36,3,0x9490b4)],[.02,2,.13,0x44605a,y=>fern(s,0,y,0,.32,3)],[.55,2,.12,0x7c5138,y=>lilies(s,0,y,0,.32,8,0xd6cfb8)]];
  for(const [x,step,r,c,draw] of grown)at(x,step,()=>{pot2(s,r,c);draw(.14);});
};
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
  w.put('garden-pond-stones',pondStones,POND.x,POND.z,0,over('PondStones'));w.put('garden-pond-plants',pondPlants,POND.x,POND.z,0,over('PondPlants'));w.put('garden-spout',spout,POND.x+1.02,POND.z-.42,0,over('Spout'));
  w.solid(POND.x,POND.z,3.55,1.35,.42);w.solid(POND.x,POND.z,2.35,2.20,.42);
  const sheet=new THREE.Mesh(waterSheet(),waterMaterial(sky));sheet.position.set(POND.x,POND.y,POND.z);sheet.name='Garden_Water';sheet.renderOrder=2;sheet.raycast=()=>{};w.group.add(sheet);
  const fall=new THREE.Mesh(new THREE.CylinderGeometry(.011,.016,.25,6,1,true),new THREE.MeshBasicMaterial({color:0x9fc0c4,transparent:true,opacity:.34,depthWrite:false}));fall.position.set(POND.x+1.0,POND.y+.125,POND.z-.405);fall.name='Garden_Fall';fall.raycast=()=>{};w.group.add(fall);
  // The pergola, its seat, and what grows over it
  w.put('garden-timbers',timbers(PW,PD),px,pz,0,over('Pergola'));for(const x of [-PW/2,PW/2])for(const z of [-PD/2,PD/2])w.solid(px+x,pz+z,.24,.24,2.4);
  w.put('garden-bougainvillea',bougainvillea(PW,PD),px,pz,0,over('Bougainvillea'));
  const seat=w.put('garden-swing',swing,px-.35,pz-.25,0,{y:2.50,solid:false,name:'Life_Swing'});seat.userData.moves=true;w.solid(px-.35,pz-.25,1.28,.62,.95);
  // Trees
  w.put('garden-ring-6',ringBed(.60,.26),...TREE,0,{name:'Wing_TreeBed'});w.put('garden-frangipani',frangipani(3),...TREE,0,over('Frangipani'));
  w.put('garden-ring-5',ringBed(.52,.24),...PINE,0,{name:'Wing_PineBed'});w.put('garden-pine',cloudPine,...PINE,.5,over('Pine'));
  w.put('garden-fallen',s=>{s.of('leaf');for(let i=0;i<15;i++){const a=i*2.4,q=.75+1.05*rnd(i);bit(s,'star',sin(a)*q,.034,cos(a)*q,i,0,0,.052,i%4===3?0x8a7a58:0xbdb698);}for(let i=0;i<11;i++){const a=i*2.4+1,q=.7+1.3*rnd(i*3);bit(s,'oval3',sin(a)*q,.045,cos(a)*q,i*2,.06,.2,.22,i%2?GREEN.dead:GREEN.straw);}s.of();},...TREE,0,ground('Fallen'));
  // Beds along the parapet and under the windows
  const plant=(key,wide,deep,x,z,yaw,draw)=>{w.put(`garden-bed-${wide}-${deep}`,bed(wide,deep,.36),x,z,yaw,{name:'Wing_Bed'});w.put('garden-in-'+key,s=>draw(s,.33),x,z,yaw,over('Planting'));};
  plant('south',4.1,.62,-25.75,12.62,P,(s,y)=>{azalea(s,-1.62,y,.02,.29,1,0xc8707e);lilies(s,-1.08,y,-.05,.50,2,0x9490b4);fern(s,-.58,y,.06,.34,3);snake(s,-.12,y,-.08,.70,4,.10);azalea(s,.42,y,.05,.27,5,0xd8d0b6);lilies(s,.95,y,-.06,.54,6,0x9490b4);fern(s,1.36,y,.05,.32,7);azalea(s,1.74,y,-.02,.25,8,0xb9556c);});
  plant('corner',2.5,.60,-17.9,12.63,P,(s,y)=>{fern(s,-.92,y,.02,.34,2);azalea(s,-.42,y,.03,.29,3,0xd8d0b6);lilies(s,.08,y,-.06,.52,9,0xd6cfb8);azalea(s,.56,y,.02,.26,6,0xc8707e);snake(s,.98,y,-.05,.66,8,.09);});
  plant('west',2.2,.56,-28.05,8.55,H,(s,y)=>{azalea(s,-.78,y,0,.27,2,0xb9556c);fern(s,-.28,y,.03,.33,5);lilies(s,.22,y,-.04,.50,4,0x9490b4);azalea(s,.72,y,.02,.28,9,0xd8d0b6);});
  plant('sill',3.7,.44,-21.95,4.02,0,(s,y)=>{snake(s,-1.55,y,-.03,.60,1,.09);azalea(s,-1.08,y,.03,.21,4,0xd8d0b6,.8);fern(s,-.62,y,.02,.28,6);lilies(s,-.18,y,-.03,.42,7,0x9490b4);azalea(s,.28,y,.03,.22,2,0xc8707e,.8);fern(s,.72,y,.02,.27,9);azalea(s,1.14,y,.02,.20,5,0xb9556c,.8);snake(s,1.56,y,-.02,.52,3,.08);});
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
  w.tick=(dt,{eye,calm=false}={})=>{
    const alone=!eye||Math.hypot(eye.x-seat.position.x,eye.z-seat.position.z)>2.7;
    sway=THREE.MathUtils.damp(sway,calm?0:alone?1:0,alone?.5:1.6,dt);if(!calm)time+=dt;pose();
  };
}
