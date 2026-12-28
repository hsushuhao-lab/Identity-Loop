// SiteView.js - what lies outside, the same from every window. The two houses, the bridge between them and the water
// under it stand here once, in the measures of the bridge: x from its first door (0) to its second (60), y its floor,
// north towards smaller z. Each floor knows where it is in this (STAND), so that whoever looks out sees the other house
// where it really is. Near windows of real glass look at the model of it (buildSiteView); the painted panes of the
// rooms (nightGlass) and the night over the open terraces (paintNight) are drawn from the same measures.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {nightTexture} from './ArtPass2Assets.js';
import {printed} from './LiftLanding.js';

const {sin,cos,atan2,hypot,min,max,floor,PI:P}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);},rnd=n=>{const v=sin(n*127.1+311.7)*43758.5453;return v-floor(v);};
/** Seven storeys stand below the bridge on the west side, one on the east side: the first house stands at the water, the
    second on the hill. ward: the window across the lake that one looks for from the bridge. */
export const SITE=Object.freeze({storey:3.3,long:60,half:2.02,top:3.34,water:-24.5,yard:-23.35,hill:-3.5,
  first:Object.freeze([-45.5,-8.5,0,24.3]),second:Object.freeze([60,-19.5,92.8,12.5]),centre:Object.freeze([30,8]),far:240,photo:200,
  ward:Object.freeze([73.4,16.78,-228.04])});
/** What has to be added to a place on this floor. */
export const STAND=Object.freeze({
  first_campus_1f:[-23.5,-23.1,7.5],first_campus_2f:[-23.5,-19.8,12],first_campus_3f:[-23.5,-16.5,12],first_campus_4f:[-31.5,-13.2,13.5],first_campus_5f:[-31.5,-9.9,13.5],phantom_6f:[-31.5,-6.6,13.5],first_campus_7f:[-31.5,-3.3,13.5],first_campus_8f:[-20.5,0,10],
  skybridge:[0,0,0],second_campus_1f:[0,-3.3,2.5],second_campus_2f:[0,0,0],second_campus_4f_story:[0,6.6,2.5],second_campus_5f:[0,9.9,2.5],second_campus_std:[0,9.9,2.5]
});

// ---- the land --------------------------------------------------------------------------------------------------
const westShore=z=>6.5-max(0,Math.abs(z-8)-42)*.55,eastShore=z=>44.5+max(0,Math.abs(z+3)-34)*.62+1.6*sin(z*.21);
/** How high the ground lies: the yard of the first house, the lake, and the slope up to the second. */
export function ground(x,z){
  const {water,yard,hill}=SITE,edge=1-smooth(118,150,Math.abs(z)),w=westShore(z),e=eastShore(z);let h=water-2;
  if(x<w)h=max(h,THREE.MathUtils.lerp(water-2,yard,smooth(0,6,w-x))+max(0,-62-x)*.16);
  if(x>e){const up=smooth(0,15,x-e);h=max(h,THREE.MathUtils.lerp(water-2,hill,up)+.35*sin(x*.4)*sin(z*.33)*up*(1-smooth(58,60,x))+max(0,x-98)*.17);}
  return water-2+(h-water+2)*edge;
}
/** Triangles of one colour each, shaded once and for all by a moon in the south-west. */
class Mass{
  constructor(){this.p=[];this.c=[];this.tone=new THREE.Color();}
  tri(a,b,c,color,gain=1){this.p.push(...a,...b,...c);this.tone.setHex(color).multiplyScalar(gain);for(let i=0;i<3;i++)this.c.push(this.tone.r,this.tone.g,this.tone.b);}
  quad(a,b,c,d,color,gain){this.tri(a,b,c,color,gain);this.tri(a,c,d,color,gain);}
  box(x1,y1,z1,x2,y2,z2,color){
    const q=(a,b,c,d,g)=>this.quad(a,b,c,d,color,g);
    q([x1,y1,z2],[x2,y1,z2],[x2,y2,z2],[x1,y2,z2],.86);q([x2,y1,z1],[x1,y1,z1],[x1,y2,z1],[x2,y2,z1],.62);q([x2,y1,z2],[x2,y1,z1],[x2,y2,z1],[x2,y2,z2],.74);q([x1,y1,z1],[x1,y1,z2],[x1,y2,z2],[x1,y2,z1],.80);q([x1,y2,z2],[x2,y2,z2],[x2,y2,z1],[x1,y2,z1],1);q([x1,y1,z1],[x2,y1,z1],[x2,y1,z2],[x1,y1,z2],.45);
    return this;
  }
  geometry(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));return g;}
}
const land=from=>{
  const m=new Mass(),xs=[],zs=[];for(let x=-150;x<=190;x+=x>-8&&x<12||x>36&&x<76?2.5:x>-60&&x<110?6:14)xs.push(x);for(let z=-150;z<=150;z+=Math.abs(z)<48?4:9)zs.push(z);
  const grass=new THREE.Color(0x3c4a3a),rock=new THREE.Color(0x4b4f49),wood=new THREE.Color(0x26352c),tone=new THREE.Color();
  for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++){
    const [a,b,c,d]=[xs[i],zs[j],xs[i+1],zs[j+1]],mid=(a+c)/2;if(mid<from)continue;
    const p=[[a,b],[c,b],[c,d],[a,d]].map(([x,z])=>[x,ground(x,z),z]);if(p.every(v=>v[1]<SITE.water-.4))continue;
    const slope=Math.abs(p[0][1]-p[1][1])/(c-a),n=rnd(i*31+j);tone.copy(grass).lerp(rock,clamp(slope*1.3-.15)*.8).lerp(wood,.55*n);const k=.72+.30*n-.25*clamp(slope);
    m.quad(p[0],p[3],p[2],p[1],tone.getHex(),k);
  }
  return m.geometry();
};
/** Conifers and broad crowns on both banks: nowhere on the way one looks from the bridge to the ward across the lake. */
function standing(from){
  const list=[],[a1,b1,c1,d1]=SITE.first,[a2,b2,c2,d2]=SITE.second,[wx,,wz]=SITE.ward,sight=atan2(wx-53.6,-(wz+1.8));
  for(let i=0;i<900&&list.length<230;i++){
    const x=-120+rnd(i*3+1)*290,z=-128+rnd(i*7+5)*256,h=ground(x,z);if(x<from||h<SITE.water+.7)continue;
    if(x>a1-5&&x<c1+5&&z>b1-5&&z<d1+5||x>a2-4&&x<c2+4&&z>b2-4&&z<d2+4||Math.abs(z)<8&&x>-3&&x<64)continue;
    const b=atan2(x-53.6,-(z+1.8));if(z<0&&b>sight-.24&&b<sight+.32&&hypot(x-53.6,z)<130)continue;
    list.push([x,h-.3,z,.8+.55*rnd(i*11),i%3]);
  }
  return list;
}
const tree=kind=>{
  const m=new Mass(),bark=0x2a2a24,leaf=[0x2c4236,0x33463a,0x26392f][kind],tall=[13,10,15][kind],rounds=kind===1?4:6,n=7;
  for(let i=0;i<4;i++){const a=i*P/2,b=a+P/2;m.quad([.22*cos(b),0,.22*sin(b)],[.22*cos(a),0,.22*sin(a)],[.1*cos(a),tall*.7,.1*sin(a)],[.1*cos(b),tall*.7,.1*sin(b)],bark,.7+.1*i);}
  for(let r=0;r<rounds;r++){
    const t=r/rounds,low=tall*(kind===1?.34+.52*t:.16+.72*t),wide=kind===1?3.1*sin(P*(.28+.62*t)):3.0*(1-t)*.95+.45,up=tall*(kind===1?.30:.26);
    for(let i=0;i<n;i++){const a=(i+r*.4)*2*P/n,b=a+2*P/n,k=wide*(.78+.4*rnd(i+r*9+kind)),q=wide*(.78+.4*rnd(i+1+r*9+kind)),g=.62+.45*max(0,sin(a+.7))+.12*rnd(i*5+r);
      m.tri([k*cos(a),low-.35*rnd(i+r),k*sin(a)],[0,low+up,0],[q*cos(b),low-.35*rnd(i+1+r),q*sin(b)],leaf,g);m.tri([k*cos(a),low,k*sin(a)],[q*cos(b),low,q*sin(b)],[0,low+up*.18,0],leaf,.42);}
  }
  return m.geometry();
};

// ---- the houses ------------------------------------------------------------------------------------------------
/** What burns in the second house tonight, storey from the top and window from the north: the stairs, two on the ward, one with the guards. */
const LIT=Object.freeze({second:(r,i)=>i===6?'#5f8574':r===0&&(i===3||i===4)?'#e0b061':r===3&&i===10?'#b98c4e':null,
  first:(r,i)=>i===5?'#567a6c':r===3&&i===11?'#e9b765':r===0&&(i===2||i===3)?'#c79a57':r===5&&i>7?'#8fa79a':r===6&&(i===3||i===4)?'#d8b06a':(i*7+r*5)%31===0?'#7a7050':null});
const WINDOWS=12;
function front(which,lights){
  const n=which==='first'?7:5,W=1024,Hh=n*104+16;
  return printed(W,Hh,c=>{
    if(!lights){
      c.fillStyle=which==='first'?'#7d8179':'#858a80';c.fillRect(0,0,W,Hh);
      for(let i=0;i<240;i++){c.fillStyle=i%3?'rgba(40,48,44,.05)':'rgba(190,196,180,.05)';c.fillRect(rnd(i)*W,rnd(i*3)*Hh,20+rnd(i*7)*160,8+rnd(i*5)*46);}
    }else c.clearRect(0,0,W,Hh);
    for(let r=0;r<n;r++){
      const y=16+r*104;if(!lights){c.fillStyle='#6b7069';c.fillRect(0,y-10,W,12);c.fillStyle='rgba(20,28,26,.35)';c.fillRect(0,y+2,W,5);}
      for(let i=0;i<WINDOWS;i++){
        const x=22+i*(W-44)/WINDOWS,w=(W-44)/WINDOWS-20,on=LIT[which](r,i);
        if(lights){if(!on)continue;c.fillStyle=on;c.fillRect(x+4,y+28,w-8,46);c.fillStyle='rgba(20,26,24,.55)';if((r+i)%2)c.fillRect(x+4,y+28,(w-8)*.36,46);c.fillStyle='rgba(18,24,22,.9)';c.fillRect(x+w/2-2,y+28,4,46);continue;}
        c.fillStyle='#565d57';c.fillRect(x-3,y+21,w+6,60);c.fillStyle='#1c2a2e';c.fillRect(x+3,y+27,w-6,48);c.fillStyle='#2b3c42';c.fillRect(x+3,y+27,w-6,10+(i*5+r)%14);c.fillStyle='#565d57';c.fillRect(x+w/2-2,y+27,4,48);c.fillStyle='#969a8e';c.fillRect(x-6,y+80,w+12,5);
        if((i*3+r)%5===0){c.fillStyle='#a3a69a';c.fillRect(x+w*.55,y+84,w*.42,20);c.fillStyle='#4a514c';c.fillRect(x+w*.60,y+88,w*.32,12);}
        c.fillStyle='rgba(30,38,34,.22)';c.fillRect(x+w*.2+(i*13+r*7)%30,y+85,5+(i+r)%4*3,14+(i*7+r*11)%30);
      }
    }
  });
}
/** The masonry behind the fronts, and what stands on the roofs. */
function firstHouse(m){
  const [a,b,c,d]=SITE.first,{yard}=SITE,wall=0x7f837a,dark=0x555b55,roof=0x4b514b;
  m.box(a,yard,b,c-.05,-3.3,d,wall);m.box(a,-3.3,b,c-.05,-.12,5.0,wall);m.box(a,-3.3,13.6,c-.05,-.12,d,wall);m.box(a,-3.3,5,-24.5,-.12,13.6,wall);
  // Roof beside the passage, the parapets, and round the terrace of the seventh floor.
  m.box(a,-.12,b,c,.02,5.0,roof);m.box(-24.4,.02,b,c,.45,b+.2,dark);m.box(c-.2,.02,b,c,.45,-2.3,dark);m.box(c-.2,.02,2.3,c,.45,5,dark);m.box(-24.4,.02,4.8,c,.45,5,dark);m.box(-24.4,-3.3,5,c,-3.2,13.6,roof);m.box(c-.2,-3.2,5,c,-2.2,13.6,dark);
  // The eighth floor behind, and the garden before it.
  m.box(a,-.1,b,-24.4,3.5,d,wall);m.box(a-.2,3.4,b-.2,-24.2,3.65,d+.2,dark);m.box(-24.4,-.12,13.6,c,.02,d,roof);m.box(-24.4,.02,13.6,c,1.05,13.8,dark);m.box(c-.2,.02,13.6,c,1.05,d,dark);m.box(-24.4,.02,d-.2,c,1.05,d,dark);
  for(const x of [-21,-18.4,-15.8])for(const z of [16,20])m.box(x-.06,0,z-.06,x+.06,2.5,z+.06,0x4a3b2c);m.box(-21.4,2.5,15.8,-15.4,2.62,16.2,0x4a3b2c);m.box(-21.4,2.5,19.8,-15.4,2.62,20.2,0x4a3b2c);
  // The head of the stairs, the tank, the mast.
  m.box(-5.4,0,-7.9,-2.7,2.3,-5.6,dark);m.box(-9.6,.1,-7.4,-7.6,1.9,-5.8,0x77827a);m.box(-6.02,2,-7.62,-5.98,4.3,-7.58,0x59645e);
}
function secondHouse(m){
  const [a,b,c,d]=SITE.second,{hill,storey}=SITE,top=storey*4,wall=0x868b81,dark=0x585e57;
  m.box(a+.05,hill-1,b,c,top,d,wall);m.box(a-.25,top-.1,b-.25,c+.25,top+.35,d+.25,dark);m.box(70,top,-3,78,top+2.7,3,wall);m.box(69.8,top+2.6,-3.2,78.2,top+2.85,3.2,dark);m.box(82,top,-14,85,top+1.6,-11,0x77827a);m.box(73.95,top+2.8,-.05,74.05,top+6.2,.05,0x59645e);
}
/** Under the floor of the bridge: a girder of twelve fields on two piers. shell: the walls and the roof as well. */
function span(m,shell){
  const {half,top,long}=SITE,iron=0x4d5953,wall=0x737a72;
  for(const z of [-half,half]){m.box(0,-.42,z-.12,long,-.16,z+.12,iron);m.box(0,-2.2,z-.1,long,-1.98,z+.1,iron);for(let i=0;i<=24;i++){const x=i*long/24;m.box(x-.06,-2,z-.06,x+.06,-.4,z+.06,iron);if(i<24){const y=i%2?[-.4,-2]:[-2,-.4],n=long/24;m.quad([x,y[0]-.09,z],[x+n,y[1]-.09,z],[x+n,y[1]+.09,z],[x,y[0]+.09,z],iron,.9);m.quad([x+n,y[1]-.09,z],[x,y[0]-.09,z],[x,y[0]+.09,z],[x+n,y[1]+.09,z],iron,.7);}}}
  for(let i=0;i<=12;i++)m.box(i*5-.08,-2.1,-half,i*5+.08,-1.98,half,iron);
  for(const x of [18,42]){m.box(x-.7,SITE.water-1,-1.5,x+.7,-2.9,1.5,0x7a7f76);m.box(x-1,-2.95,-2.4,x+1,-2.2,2.4,0x6b7068);m.box(x-1.3,SITE.water-1,-2.1,x+1.3,SITE.water+1.1,2.1,0x666b64);}
  if(!shell)return;
  m.box(0,-.16,-half-.2,long,-.02,half+.2,wall);m.box(0,top-.18,-half-.25,long,top,half+.25,0x4b524d);for(const z of [-half,half]){m.box(0,-.05,z-.16,long,.9,z+.16,wall);m.box(0,2.7,z-.16,long,top-.15,z+.16,wall);for(let x=0;x<=long;x+=5)m.box(x-.15,.9,z-.17,x+.15,2.7,z+.17,iron);}
}

// ---- the far shore, and what the water makes of it ----------------------------------------------------------------
/** The same sky in every direction, by the hour. */
export const skyShader=`
  uniform vec3 zenith, horizon;
  uniform float starOpacity;
  vec3 skyAt(vec3 ray){
    vec3 sky=mix(horizon,zenith,smoothstep(-0.08,0.75,ray.y));
    vec2 grid=ray.xz*160.0;
    float seed=fract(sin(dot(floor(grid),vec2(127.1,311.7)))*43758.5453);
    float spot=pow(max(0.0,1.0-length(fract(grid)-0.5)*2.0),10.0);
    return sky+vec3(step(0.998,seed)*spot*starOpacity*smoothstep(0.02,0.2,ray.y));
  }`;
const WARD=atan2(SITE.ward[0]-SITE.centre[0],-(SITE.ward[2]-SITE.centre[1])),TURN=.433;
/** Two photographs of one lake: the north shore with the old ward, the south shore with nothing but hills. Bearings are
    those from the middle of the site; h: metres above the water, out at the rim. */
const shoreShader=`${skyShader}
  uniform sampler2D westMap,eastMap;
  uniform vec3 tint;
  uniform float photoHeight,returnPass;
  float fold(float u,float a,float b){float w=b-a,t=mod(u-a,2.0*w);return b-abs(t-w);}
  vec3 shoreAt(vec2 az,float h,vec3 ray,float lampOn,float smear){
    vec3 sky=skyAt(ray);
    float v=h/photoHeight,north=atan(az.x,-az.y),south=atan(az.x,az.y),k=${TURN.toFixed(4)};
    float u=.2417+(${WARD.toFixed(5)}-north)*k,vn=v+.428,vs=v+.3734;
    vec4 bank=texture2D(eastMap,vec2(u<.34?u:fold(u,.34,.68),vn));
    vec4 hills=texture2D(eastMap,vec2(fold(.44+(north-.6)*k,.36,.66),vn));
    bank=mix(bank,hills,smoothstep(.150,.105,u));
    // The two were taken in different weather: this one is brought to the light of the other.
    float light=dot(bank.rgb,vec3(.30,.59,.11));
    bank.rgb=mix(vec3(light)*vec3(.80,1.04,1.02),bank.rgb,.30)*.62;
    vec4 photo=mix(bank,texture2D(westMap,vec2(fold(.42-south*k,.14,.70),vs)),smoothstep(-.14,.14,az.y));
    vec3 color=sky;
    if(photo.a<.01){
      float swell=sin(dot(az,vec2(21.,-14.)))+.45*sin(dot(az,vec2(59.,26.))),ridge=.13+.034*swell+.05*sin(az.x*7.),forest=.074+.03*sin(az.y*14.)+.016*swell;
      color=mix(sky,sky*.52+vec3(.025,.061,.075)*tint,1.-smoothstep(ridge,ridge+.005,v));
      color=mix(color,vec3(.027,.066,.063)*tint,1.-smoothstep(forest,forest+.004,v));
    }else color=mix(sky,photo.rgb*tint/max(photo.a,.01),(1.-smoothstep(.20,.42,v))*photo.a);
    // One window of the ward. On the way back it is dark; the water goes on showing it.
    vec2 w=abs(vec2((u-.2417)*1920.,(v-.2064)*640.));
    float pane=(1.-smoothstep(9.,12.,w.x))*(1.-smoothstep(3.2*smear,5.0*smear,w.y));
    vec3 lamp=vec3(.95,.57,.24)*mix(.42,1.,smoothstep(.8,2.2,w.x));
    return mix(color,mix(vec3(.022,.036,.044),lamp,lampOn),pane*step(az.y,0.));
  }`;
const uniforms=(sky,origin)=>({...sky.material.uniforms,westMap:{value:nightTexture('reservoir-dusk','transparent')},eastMap:{value:nightTexture('reservoir-east','transparent')},tint:{value:new THREE.Color()},photoHeight:{value:SITE.photo},returnPass:{value:0},origin:{value:origin}});
function farShore(root,sky,origin){
  const shared=uniforms(sky,origin);if(!shared.westMap.value)return null;shared.officeMap=shared.westMap;
  const {far,water,centre,photo}=SITE,tall=photo*1.3,shore=new THREE.Mesh(new THREE.CylinderGeometry(far,far,tall+4,72,1,true),new THREE.ShaderMaterial({uniforms:shared,side:THREE.BackSide,toneMapped:false,
    vertexShader:'varying vec3 at,worldRay;void main(){at=position;vec4 world=modelMatrix*vec4(position,1.);worldRay=world.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*world;}',
    fragmentShader:`${shoreShader}
      varying vec3 at,worldRay;
      void main(){gl_FragColor=vec4(shoreAt(at.xz/max(length(at.xz),.001),at.y+${(tall/2-2).toFixed(2)},normalize(worldRay),1.-returnPass,1.),1.);
      #include <colorspace_fragment>
      }`}));
  shore.name='Reservoir beyond the windows';shore.renderOrder=-2;shore.position.set(centre[0],water+tall/2-2,centre[1]);root.add(shore);
  const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches,mirror=new THREE.ShaderMaterial({uniforms:{...shared,seconds:{value:0}},toneMapped:false,
    vertexShader:'varying vec3 at;void main(){vec4 world=modelMatrix*vec4(position,1.);at=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}',
    fragmentShader:`${shoreShader}
      varying vec3 at;uniform vec3 origin;uniform float seconds;
      void main(){
        vec3 v=at-cameraPosition;float far=length(v);vec3 ray=v/far;vec2 p=(at+origin).xz;
        // Long low swells near by, only a tremble far out.
        float calm=1./(1.+far*.012),a=sin(p.y*.62+.35*sin(p.x*.11+seconds*.2)+seconds*.55)+.6*sin(p.y*1.7+p.x*.23-seconds*.8)+.35*sin(p.y*4.1-p.x*.7+seconds*1.3);
        float up=-ray.y+a*.012*(.35+calm);vec3 back=normalize(vec3(ray.x+a*.004,max(up,.001),ray.z));
        vec2 c=p-vec2(${centre[0].toFixed(1)},${centre[1].toFixed(1)}),d=back.xz;float dd=max(dot(d,d),.0001),b=dot(c,d)/dd,s=-b+sqrt(max(b*b-(dot(c,c)-${(far*far).toFixed(1)})/dd,0.));
        vec3 seen=shoreAt((c+d*s)/${far.toFixed(1)},back.y*s,back,1.,3.4);
        float glance=pow(1.-clamp(-ray.y,0.,1.),2.6);
        vec3 deep=skyAt(vec3(0.,.35,0.))*.16+vec3(.004,.010,.011);
        gl_FragColor=vec4(mix(deep,seen*.86,mix(.34,.93,glance))+vec3(.010,.013,.014)*max(0.,a-1.1)*calm,1.);
        #include <colorspace_fragment>
      }`});
  const lake=new THREE.Mesh(new THREE.CircleGeometry(far-.5,72),mirror);lake.name='Near water';lake.rotation.x=-P/2;lake.position.set(centre[0],water,centre[1]);lake.renderOrder=-1;lake.raycast=()=>{};if(!still)lake.onBeforeRender=()=>{mirror.uniforms.seconds.value=performance.now()*.001%6283;};root.add(lake);
  return shore;
}

const kept=new Map(),keep=(key,make)=>{if(!kept.has(key)){const g=make();g.userData.sharedAsset=true;kept.set(key,g);}return kept.get(key);};
/** Everything outside, for the floor it is seen from. own: 'first' | 'second', the house one stands in; bridge: 'inside'
    when one stands on it, 'drawn' when the floor has a bridge of its own. from: land only east of this x. lift: how far the
    group it hangs in has been raised. bare: only the shores, the water and the sky. */
export function buildSiteView(root,sky,zoneId,{own=null,bridge=null,from=-1e3,lift=0,bare=false}={}){
  const [ox,oy,oz]=STAND[zoneId],site=new THREE.Group();site.name='Site';site.position.set(-ox,-oy-lift,-oz);root.add(site);
  farShore(site,sky,new THREE.Vector3(ox,oy,oz));if(bare)return site;
  const quiet=(mesh,name)=>{mesh.name=name;mesh.raycast=()=>{};site.add(mesh);return mesh;},tone=(extra={})=>{const m=new THREE.MeshBasicMaterial({fog:false,vertexColors:true,side:THREE.DoubleSide,...extra});m.userData.siteTone=m.color.clone();return m;};
  quiet(new THREE.Mesh(keep('land'+from,()=>land(from)),tone()),'Site banks');
  const trees=standing(from),place=new THREE.Object3D();
  for(let k=0;k<3;k++){const own=trees.filter(t=>t[4]===k),mesh=new THREE.InstancedMesh(keep('tree'+k,()=>tree(k)),tone(),own.length);own.forEach(([x,y,z,size],i)=>{place.position.set(x,y,z);place.rotation.y=x*7;place.scale.set(size,size*(.9+.25*rnd(x)),size);place.updateMatrix();mesh.setMatrixAt(i,place.matrix);});quiet(mesh,'Site trees');}
  quiet(new THREE.Mesh(keep('houses'+own+bridge,()=>{const m=new Mass();if(own!=='first')firstHouse(m);if(own!=='second')secondHouse(m);span(m,!bridge);return m.geometry();}),tone()),'Site houses');
  // The fronts that face each other across the water. Where the bridge goes in, the wall is left open.
  const front3=(which)=>{
    const first=which==='first',[a,b,c,d]=SITE[which],low=first?-3.3-6*SITE.storey:-SITE.storey,rows=first?7:5,high=low+rows*SITE.storey-(first?.12:0),x=first?c:a,wide=d-b,tall=high-low,hole=first?[-9,-9,0,0]:[-2.3,2.3,-.45,3.42],pieces=[];
    for(const [z1,z2,y1,y2] of first?[[b,d,low,-3.3],[b,5,-3.3,high],[13.6,d,-3.3,high]]:[[b,hole[0],low,high],[hole[1],d,low,high],[hole[0],hole[1],low,hole[2]],[hole[0],hole[1],hole[3],high]])pieces.push([z1,z2,y1,y2]);
    const at=[],uv=[];for(const [z1,z2,y1,y2] of pieces){const q=(z,y)=>[[x,y,z],[first?(d-z)/wide:(z-b)/wide,(y-low)/tall]],[p,r,s,t]=first?[q(z2,y1),q(z1,y1),q(z1,y2),q(z2,y2)]:[q(z1,y1),q(z2,y1),q(z2,y2),q(z1,y2)];for(const [v,w] of [p,r,s,p,s,t]){at.push(...v);uv.push(...w);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(at,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    quiet(new THREE.Mesh(g,tone({vertexColors:false,map:front(which,false)})),'Site front '+which);
    const lights=quiet(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:front(which,true),transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide})),'Site lights '+which);lights.renderOrder=1;
  };
  if(own!=='first')front3('first');if(own!=='second')front3('second');
  // What burns outside: the glasshouse and the lanterns of the garden, the windows of the bridge, two lamps on the bank.
  const glow=(w,h,x,y,z,yaw,color,opacity)=>{const m=quiet(new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,fog:false,side:THREE.DoubleSide})),'Site glow');m.position.set(x,y,z);m.rotation.y=yaw;return m;};
  if(own!=='first'){glow(9.4,1.5,-.12,1.95,19.2,P/2,0xd9b272,.55);for(const z of [16.6,19.2,21.8]){const l=glow(.22,.30,-13-z*.2,1.7,z,P/2,0xf2dfa8,.95);l.name='Site lantern';}for(const x of [-4,-12,-20])glow(5.4,1.5,x,1.85,bridge==='inside'?2.6:-2.3,0,0x7d9488,.16);}
  if(!bridge)for(const z of [-SITE.half-.02,SITE.half+.02])for(let i=0;i<12;i++)glow(4.7,1.78,i*5+2.5,1.8,z,0,i%4===1?0x8f8a64:0x5d7470,.42);
  return site;
}
const TONE={DUSK:0xb79f92,DEEP_NIGHT:0x586d76,DAWN:0xaebcc0},TINT={DUSK:0xf1dcc8,DEEP_NIGHT:0x82989f,DAWN:0xc9d9dd},tint=new THREE.Color();
/** The hour, for everything of this. */
export function siteHour(object,phase){
  if(object.name==='Reservoir beyond the windows')object.material.uniforms.tint.value.setHex(TINT[phase]);
  const own=object.material?.userData?.siteTone;if(own)object.material.color.copy(own).multiply(tint.setHex(TONE[phase]));
}

// ---- the same, painted ------------------------------------------------------------------------------------------
/** The night all the way round, seen from a place of the site: once round from south over east; high: [lowest, highest] degree. */
export function paintNight(c,[ex,ey,ez],{own,wide=2048,tall=1024,high=[-40,90]}={}){
  const [e0,e1]=high,k=tall/(e1-e0),at=e=>(e1-e)*k,horizon=at(0),turn=(x,z)=>{const a=atan2(x-ex,z-ez)/(2*P);return (a<0?a+1:a)*wide;};
  const g=c.createLinearGradient(0,at(90),0,at(-40)),stop=(e,t)=>g?.addColorStop?.((90-e)/130,t);stop(90,'#0a131f');stop(32,'#132334');stop(4,'#24404e');stop(-1,'#1a2f39');stop(-40,'#0a1316');c.fillStyle=g||'#122330';c.fillRect(0,0,wide,tall);
  for(let i=0;i<900;i++){const e=Math.asin(((i*47)%900)/900)*180/P,y=at(e),x=(i*761+i*i*13)%2048*wide/2048,r=(i%43===0?2.2:i%7===0?1.4:.85)*wide/2048;if(y<-4)continue;c.fillStyle=['#dfe8e6','#c9d7e2','#f0dcb4'][i%3];c.globalAlpha=(.28+.6*((i*17)%10)/10)*clamp((horizon-y)/(12*k));c.beginPath();c.ellipse(x,y,r*min(6,1/max(.16,cos(e*P/180))),r,0,0,7);c.fill();}
  c.globalAlpha=.05;c.fillStyle='#cfe0ea';for(let i=0;i<90;i++){c.beginPath();c.ellipse((500+i*9)*wide/2048,at(58-i*.38)+2.8*k*sin(i*.7),46*wide/2048,15+7*sin(i*1.9),.3,0,7);c.fill();}
  // A thin moon over the lake, its light on the haze.
  const mx=1330*wide/2048,my=at(30.3),R=1.9*k;c.globalAlpha=1;const m=c.createRadialGradient(mx,my,R*.4,mx,my,R*8);m?.addColorStop?.(0,'rgba(214,222,206,.30)');m?.addColorStop?.(1,'rgba(214,222,206,0)');c.fillStyle=m||'rgba(214,222,206,.05)';c.fillRect(mx-R*9,my-R*9,R*18,R*18);
  c.fillStyle='#ece5c8';c.beginPath();c.moveTo(mx,my-R);c.arc(mx,my,R,-P/2,P/2);c.quadraticCurveTo(mx+R*.87,my,mx,my-R);c.fill();
  // Ridges all the way round. Below them, north and south, the lake; the slopes where the houses stand, west and east.
  const ridge=(e,h,tone,s)=>{c.fillStyle=tone;c.beginPath();c.moveTo(0,tall);for(let x=0;x<=wide;x+=8){const a=x/wide*2*P;c.lineTo(x,at(e)-h*k*(.5*sin(a*3+s)+.35*sin(a*7+s*2)+.18*sin(a*17+s)+.07*sin(a*61)));}c.lineTo(wide,tall);c.fill();};
  ridge(5.2,3.8,'#162c35',1);ridge(2.2,2.5,'#0f2027',2);ridge(-1.6,1.5,'#0a1619',3);
  if(ey>-19){
    for(let x=0;x<wide;x+=4){const a=x/wide*2*P,north=max(0,-cos(a)),south=max(0,cos(a)),open=clamp((max(north,south*.9)-.42)*4);if(!open)continue;const far=at(-Math.atan((ey+22.8)/230)*180/P)+1.5,near=at(-24);const w=c.createLinearGradient(0,far,0,near);w?.addColorStop?.(0,`rgba(58,88,98,${.85*open})`);w?.addColorStop?.(.25,`rgba(30,52,60,${.9*open})`);w?.addColorStop?.(1,`rgba(10,20,24,${.9*open})`);c.fillStyle=w||'#1b3038';c.fillRect(x,far,4.5,tall-far);}
    for(let i=0;i<220;i++){const x=rnd(i*3)*wide,a=x/wide*2*P;if(Math.abs(cos(a))<.55)continue;c.fillStyle='#8fb0b6';c.globalAlpha=.05+.10*rnd(i);c.fillRect(x,at(-6.5-14*rnd(i*7)),10+34*rnd(i*5),1);}c.globalAlpha=1;
    // The old ward on the far shore, one window lit, and under it the light on the water.
    const [wx,wy,wz]=SITE.ward,x=turn(wx,wz),y=at(Math.atan2(wy-ey,hypot(wx-ex,wz-ez))*180/P),u=wide/360;c.fillStyle='#1b2c31';c.fillRect(x-4.4*u,y-1.2*k,8.8*u,3.6*k);c.fillRect(x-1.2*u,y-2.4*k,2.4*u,2*k);c.fillStyle='#e9b765';c.fillRect(x-.45*u,y,.9*u,.45*k);for(let i=0;i<9;i++){c.globalAlpha=.5-.05*i;c.fillRect(x-.3*u-(i%3)*.2*u,at(-Math.atan((ey+63)/250)*180/P)+(i-4)*.5*k,.6*u+(i%2)*.3*u,.22*k);}c.globalAlpha=1;
  }else for(let i=0;i<260;i++){const x=(i*127+i*i*3)%2048*wide/2048;if((i*7)%10/10>.5+.5*sin(x/wide*P*4+1))continue;c.fillStyle=i%6?'#e3a95a':'#d6e2d8';c.globalAlpha=.35+.06*(i%9);c.fillRect(x,at(-.6-(i*29)%44*.127),2.2,1.8);}
  c.globalAlpha=1;
  // The other house, where it stands, and the bridge that leads there.
  const spot=(x,y,z)=>[turn(x,z),at(atan2(y-ey,hypot(x-ex,z-ez))*180/P)],shape=(tone,list)=>{c.fillStyle=tone;c.beginPath();list.forEach((p,i)=>c[i?'lineTo':'moveTo'](...spot(...p)));c.fill();},line=(x1,y1,z1,x2,y2,z2,n=8)=>Array.from({length:n+1},(_,i)=>[x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,z1+(z2-z1)*i/n]);
  const other=own==='first'?'second':'first',[a,b,cc,d]=SITE[other],face=other==='second'?a:cc,rows=other==='second'?5:7,foot=other==='second'?-SITE.storey:SITE.yard,top=other==='second'?SITE.storey*4:0;
  const inside=ex>a&&ex<cc&&ez>b&&ez<d;if(inside)return;
  if(other==='second')shape('#0b161a',[...line(44,SITE.water,-60,58,SITE.hill,-40),...line(58,SITE.hill,-40,58,SITE.hill,34),...line(58,SITE.hill,34,44,SITE.water,52)]);
  shape('#101d22',[...line(face,top,b,face,top,d),...line(face,foot,d,face,foot,b)]);shape('#1f3239',[...line(face,top+.35,b-.3,face,top+.35,d+.3),...line(face,top-.1,d+.3,face,top-.1,b-.3)]);
  for(let r=0;r<rows;r++)for(let i=0;i<WINDOWS;i++){const w=(d-b)/WINDOWS,n=other==='second'?i:WINDOWS-1-i,z=b+(n+.5)*w,y=foot+(rows-1-r)*SITE.storey+(other==='first'?.25:0)+1.0,tone=LIT[other](r,i)||(((i*7+r*5)%9)<2?'#1d3037':'#0a1316');shape(tone,[[face,y,z-w*.33],[face,y,z+w*.33],[face,y+1.5,z+w*.33],[face,y+1.5,z-w*.33]]);}
  if(other==='first'){ // the eighth floor behind the roof, the passage with its lamps, the garden and its glasshouse
    shape('#101d22',[...line(-24.4,3.6,b,-24.4,3.6,d),...line(-24.4,0,d,-24.4,0,b)]);shape('#1a2b2f',[...line(face,3.2,-2.2,face,3.2,2.2,2),...line(face,0,2.2,face,0,-2.2,2)]);shape('#8c7850',[[face,1.05,14.6],[face,1.05,23.8],[face,2.4,23.4],[face,3.0,21.2],[face,3.0,17.2],[face,2.4,15]]);for(const z of [15.6,18.8,22]){const [x,y]=spot(-13,1.9,z);c.fillStyle='#f0dca4';c.beginPath();c.arc(x,y,max(1.3,.12*k),0,7);c.fill();}
  }else{shape('#16262c',[[70,top,-3],[70,top,3],[70,top+2.7,3],[70,top+2.7,-3]]);const [x,y]=spot(74,top+6,0);c.fillStyle='#d2472f';c.beginPath();c.arc(x,y,max(1.6,.2*k),0,7);c.fill();}
  const s=ez>0?SITE.half:-SITE.half,x1=own==='first'?max(2,ex+3):0,x2=own==='first'?60:min(58,ex-3);if(Math.abs(ez)<4||x2-x1<8)return;
  shape('#111f23',[...line(x1,SITE.top,s,x2,SITE.top,s,24),...line(x2,-.4,s,x1,-.4,s,24)]);for(let i=0;i<12;i++){const u=i*5+.3,v=i*5+4.7;if(u<x1||v>x2)continue;shape(i%4===1?'#55614a':'#2c4145',[[u,.95,s],[v,.95,s],[v,2.65,s],[u,2.65,s]]);}
  shape('#0d181b',[...line(x1,-2.0,s,x2,-2.0,s,24),...line(x2,-2.25,s,x1,-2.25,s,24)]);for(const x of [18,42])if(x>x1&&x<x2)shape('#0d181b',[[x-.7,-2.2,s],[x+.7,-2.2,s],[x+.7,SITE.water,s],[x-.7,SITE.water,s]]);
}
const EYES=Object.freeze({first_campus_8f:[-14,1.7,19],first_campus_7f:[-10,-1.6,9.4]});
const nights=new Map();
/** The dome over an open terrace: from forty degrees below the horizon to overhead. */
export const openNight=zoneId=>{if(!nights.has(zoneId))nights.set(zoneId,Object.assign(printed(2048,1024,c=>paintNight(c,EYES[zoneId]||eyeOf(zoneId),{own:zoneId.split('_')[0]})),{userData:{sharedAsset:true},wrapS:THREE.RepeatWrapping}));return nights.get(zoneId);};
const eyeOf=zoneId=>{const [,y]=STAND[zoneId]||[0,0],first=!zoneId.startsWith('second');return first?[-3,y+1.7,8]:[63,y+1.7,-3];};

let blank;
/** A pane with the night behind it. What one sees in it is found out when it hangs (settlePanes). */
export const nightGlass=()=>blank??=Object.assign(printed(8,8,c=>{c.fillStyle='#132531';c.fillRect(0,0,8,8);}),{userData:{sharedAsset:true,siteNight:true}});
/** Gives every painted pane of a floor the part of the night that lies behind it. */
export function settlePanes(zone,zoneId){
  const stand=STAND[zoneId]||STAND.first_campus_4f,panes=[],p=new THREE.Vector3(),n=new THREE.Vector3(),q=new THREE.Quaternion(),eye=new THREE.Vector3(),ray=new THREE.Vector3();
  zone.zoneGroup.updateMatrixWorld(true);zone.zoneGroup.traverse(o=>{if(o.isMesh&&o.material?.map?.userData?.siteNight)panes.push(o);});if(!panes.length)return 0;
  const high=[-34,52],map=Object.assign(printed(2048,704,c=>paintNight(c,eyeOf(zoneId),{own:zoneId.startsWith('second')?'second':'first',tall:704,high})),{wrapS:THREE.RepeatWrapping});map.name='SiteNight';
  for(const mesh of panes){
    mesh.getWorldPosition(p);n.set(0,0,1).applyQuaternion(mesh.getWorldQuaternion(q));eye.copy(p).addScaledVector(n,2.3).setY(1.65);
    const at=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv,middle=atan2(-n.x,-n.z);
    for(let i=0;i<at.count;i++){ray.fromBufferAttribute(at,i).applyMatrix4(mesh.matrixWorld).sub(eye);let a=atan2(ray.x,ray.z)-middle;a=atan2(sin(a),cos(a))+middle;uv.setXY(i,a/(2*P)+1,(atan2(ray.y,hypot(ray.x,ray.z))*180/P-high[0])/(high[1]-high[0]));}
    uv.needsUpdate=true;mesh.material.map=map;
  }
  // They all show one picture now: the panes of a room are drawn at one go.
  const rooms=new Map();for(const mesh of panes)if(mesh.material.isMeshBasicMaterial&&!mesh.children.length&&!mesh.userData.interactable){const key=mesh.parent.uuid+mesh.material.color.getHex();(rooms.get(key)||rooms.set(key,[]).get(key)).push(mesh);}
  for(const list of rooms.values()){
    if(list.length<2)continue;const [first]=list,parts=list.map(mesh=>{mesh.updateMatrix();return mesh.geometry.clone().applyMatrix4(mesh.matrix);}),one=new THREE.Mesh(mergeGeometries(parts),first.material);
    parts.forEach(g=>g.dispose());one.name='RoomNight';one.raycast=()=>{};first.parent.add(one);for(const mesh of list){mesh.removeFromParent();mesh.geometry.dispose();if(mesh!==first)mesh.material.dispose();}
  }
  return panes.length;
}
