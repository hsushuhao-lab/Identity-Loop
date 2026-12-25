// One finish for every hand-built piece of furniture. The colour comes from the
// vertices as before; this adds what the scanned hospital materials have and a flat
// colour does not: grain along the board, brushed steel, worn enamel, cloth, a soft
// edge, dirt in the seams and towards the floor. One material, one program: each part
// carries what it is made of and where it lies on its own face.
import * as THREE from 'three';
import {getMaterials} from './MaterialRegistry.js';
import {reliefNormals} from './SurfaceRelief.js';

export const KIND=Object.freeze({paint:0,wood:1,metal:2,cloth:3,rubber:4,plain:5,leaf:6,lamp:7});
const hsl={h:0,s:0,l:0},tone=new THREE.Color(),kinds=new Map();

/** What a colour in the hospital palette is made of, when the model does not say. */
export function kindOf(color){
  if(!kinds.has(color)){
    tone.set(color).getHSL(hsl,THREE.SRGBColorSpace);
    const {h,s,l}=hsl,deg=h*360;
    kinds.set(color,deg>=12&&deg<=44&&s>.17&&l>.1&&l<.52?KIND.wood:
      deg>=78&&deg<=152&&s>.16&&l<.5?KIND.leaf:
      s<.1&&l>.5&&l<.76?KIND.metal:
      l<.16?KIND.rubber:
      l>.9&&s>.8?KIND.lamp:KIND.paint);
  }
  return kinds.get(color);
}

// Position on the face in metres, x along the grain, and half the size of that face.
const FAR=50;
const AXES=[[0,1,2],[1,0,2],[2,0,1]];
export function faceSpots(p,normal,n,shape,size){
  const out=new Float32Array(n*4);
  if(shape==='box'){
    const long=size[0]>=size[1]&&size[0]>=size[2]?0:size[1]>=size[2]?1:2,per=n/6;
    for(let f=0;f<6;f++){
      let [,u,v]=AXES[f>>1];if(v===long){v=u;u=long;}
      for(let i=f*per,end=i+per;i<end;i++){const o=i*4;out[o]=p[i*3+u];out[o+1]=p[i*3+v];out[o+2]=size[u]/2;out[o+3]=size[v]/2;}
    }
  }else if(shape==='cylinder'){
    const [r,h]=size;
    for(let i=0;i<n;i++){
      const x=p[i*3],y=p[i*3+1],z=p[i*3+2],o=i*4;
      if(Math.abs(normal[i*3+1])>.9&&Math.abs(Math.abs(y)-h/2)<1e-5){out[o]=x;out[o+1]=z;out[o+2]=out[o+3]=FAR;}
      else{out[o]=y;out[o+1]=Math.atan2(x,z)*r;out[o+2]=h/2;out[o+3]=FAR;}
    }
  }else for(let i=0;i<n;i++){const z=p[i*3+2]*.71,o=i*4;out[o]=p[i*3]+z;out[o+1]=p[i*3+1]+z;out[o+2]=out[o+3]=FAR;}
  return out;
}
/** What a part is made of, and a number of its own so two boards never share their grain. */
export const madeOf=(kind,seed)=>kind+.04+.9*seed;

// 256 square, tiling: r broad stains, g fine speckle, b long scratches, a flakes.
let noise;
function noiseTexture(){
  if(noise)return noise;
  const N=256,data=new Uint8Array(N*N*4);
  let seed=20181013;
  const random=()=>((seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296;
  const layer=cells=>{
    const grid=Float32Array.from({length:cells*cells},random),fade=t=>t*t*(3-2*t);
    return (x,y)=>{
      const gx=x/N*cells,gy=y/N*cells,ix=Math.floor(gx),iy=Math.floor(gy),fx=fade(gx-ix),fy=fade(gy-iy);
      const v=(a,b)=>grid[(b%cells)*cells+a%cells];
      return (v(ix,iy)*(1-fx)+v(ix+1,iy)*fx)*(1-fy)+(v(ix,iy+1)*(1-fx)+v(ix+1,iy+1)*fx)*fy;
    };
  };
  const [a,b,c,d,e,f]=[4,9,21,47,96,128].map(layer),rows=Float32Array.from({length:N},random);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const i=(y*N+x)*4,broad=.5*a(x,y)+.3*b(x,y)+.2*c(x,y),flake=.36*c(x,y)+.4*d(x,y)+.24*e(x,y);
    data[i]=255*broad;data[i+1]=255*(.5*e(x,y)+.5*f(x,y));
    data[i+2]=255*(.45*rows[y]+.3*rows[(y+1)%N]+.25*c(x,(y*3)%N));
    data[i+3]=255*flake;
  }
  noise=new THREE.DataTexture(data,N,N);
  noise.wrapS=noise.wrapT=THREE.RepeatWrapping;noise.minFilter=THREE.LinearMipmapNearestFilter;noise.magFilter=THREE.LinearFilter;
  noise.generateMipmaps=true;noise.needsUpdate=true;noise.userData.sharedAsset=true;
  return noise;
}

const surface=`
  float made=floor(vMadeOf),lot=fract(vMadeOf);
  vec2 spot=vFaceSpot.xy,room2=vFaceSpot.zw-abs(spot);
  float rim=max(0.,min(room2.x,room2.y)),small=min(vFaceSpot.z,vFaceSpot.w);
  float reach=max(length(dFdx(spot)),length(dFdy(spot))),near=1.-smoothstep(.003,.011,reach);
  vec2 shift=vec2(lot*7.31,lot*3.77);
  vec4 broad=texture2D(finishNoise,spot*.83+shift),fine=texture2D(finishNoise,spot*3.9+shift.yx);
  bool paint=made<.5,wood=made>.5&&made<1.5,metal=made>1.5&&made<2.5,cloth=made>2.5&&made<3.5,
    rubber=made>3.5&&made<4.5,plain=made>4.5&&made<5.5,leaf=made>5.5&&made<6.5,lit=made>6.5;
  float finishHeight=0.,finishRough=.72,finishMetal=0.;
  if(!lit){
    vec3 dye=diffuseColor.rgb;
    float grey=dot(dye,vec3(.3,.59,.11));
    // Twenty years of the same detergent: strong colours have faded, whites have yellowed.
    dye=mix(vec3(grey)*vec3(1.02,1.,.94),dye,leaf?.80:wood?.88:mix(.64,.46,smoothstep(.30,.55,grey)));
    float room=smoothstep(.012,.07,small);
    if(wood){
      float grain=dot(texture2D(finishWood,spot*vec2(1.18,1.32)+shift).rgb,vec3(.4,.4,.2));
      grain=mix(1.,clamp(grain*finishWoodGain,.45,1.7),finishWoodOn);
      dye*=mix(1.,grain,.72)*(.86+.28*broad.r);
      finishRough=.56+.26*fine.g;
      finishHeight=.0007*grain*near;
    }else if(metal){
      float brushed=texture2D(finishNoise,vec2(spot.x*.31,spot.y*7.)+shift).b;
      dye*=.80+.30*brushed*mix(.6,1.,near)+.10*broad.r;
      finishRough=.34+.26*brushed+.14*smoothstep(.55,.8,broad.r);finishMetal=.42;
      dye=mix(dye,dye*vec3(.72,.60,.46),.45*smoothstep(.62,.80,broad.r*.7+fine.a*.45));
    }else if(cloth){
      vec2 thread=spot*vec2(520.,470.);
      float weave=.5+.25*sin(thread.x)+.25*sin(thread.y);
      dye*=.90+.17*mix(.5,weave,near*.8)+.13*(broad.r-.5)-.10*fine.a*fine.r;
      finishRough=.95;finishHeight=.0004*weave*near;
    }else if(rubber){
      dye=dye*(.8+.45*fine.g)+vec3(.012,.013,.012)*broad.r;finishRough=.82;
    }else if(leaf){
      dye*=.78+.4*broad.r;finishRough=.62;
    }else if(plain){
      dye*=.93+.12*broad.r;finishRough=.9;
    }else{
      dye*=.87+.24*broad.r+.05*(fine.g-.5);
      // Flakes first go where hands, wheels and buckets touch: the corners.
      float worn=fine.a*.86+.30*exp(-rim*38.)+.16*broad.r;
      float flake=smoothstep(.80,.85,worn)*room;
      vec3 under=mix(vec3(.135,.112,.088),vec3(.30,.29,.255),step(.16,grey)*.35);
      dye=mix(dye,under,flake*mix(.82,.42,smoothstep(.35,.6,grey)));
      dye*=1.-.17*smoothstep(.52,.78,broad.r*.6+texture2D(finishNoise,vec2(spot.x*2.1,spot.y*.23)+shift).r*.4);
      finishRough=.46+.24*broad.r+.3*flake;finishHeight=-.0009*flake*near;
    }
    // A face ends in a rounded edge that has been rubbed, with dirt just inside it.
    float bevel=min(.0045,small*.3);
    finishHeight-=bevel*.55*(1.-smoothstep(0.,bevel,rim))*near;
    dye*=1.+.20*(1.-smoothstep(0.,bevel*.9,rim))*near*(cloth?0.:1.);
    dye*=1.-(.10+.24*fine.r)*exp(-max(0.,rim-bevel)*34.)*room;
    // Mop water and shoes below the knee; no light underneath; dust on top.
    float low=1.-smoothstep(.02,.36,vFinishFloor);
    dye*=1.-.46*low*(.45+.75*broad.r)*(leaf?.3:1.);
    dye*=1.-.30*clamp(-vFinishUp,0.,1.);
    dye=mix(dye,vec3(dot(dye,vec3(.33)))+vec3(.035,.034,.028),.16*smoothstep(.85,1.,vFinishUp)*smoothstep(.45,.75,broad.r)*(plain?0.:1.));
    diffuseColor.rgb=dye;
  }
`;

let material;
export function finishMaterial(){
  if(material)return material;
  material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72});
  material.name='HospitalFinish';material.userData.sharedAsset=true;
  const blank=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);blank.needsUpdate=true;blank.userData.sharedAsset=true;
  // The scanned wood arrives with the doors. Until then the boards keep their plain colour.
  const wood=()=>getMaterials().doorWood.map;
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      finishNoise:{value:noiseTexture()},finishWoodGain:{value:15},
      finishWood:{get value(){return wood()||blank;},set value(v){}},
      finishWoodOn:{get value(){return wood()?1:0;},set value(v){}}
    });
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      attribute vec4 faceSpot;attribute float madeOf;
      varying vec4 vFaceSpot;varying float vMadeOf,vFinishFloor,vFinishUp;`)
      .replace('#include <project_vertex>',`#include <project_vertex>
      vFaceSpot=faceSpot;vMadeOf=madeOf;
      vec4 finishAt=vec4(transformed,1.);vec3 finishFacing=objectNormal;
      #ifdef USE_INSTANCING
        finishAt=instanceMatrix*finishAt;finishFacing=mat3(instanceMatrix)*finishFacing;
      #endif
      vFinishFloor=(modelMatrix*finishAt).y;vFinishUp=normalize(mat3(modelMatrix)*finishFacing).y;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec4 vFaceSpot;varying float vMadeOf,vFinishFloor,vFinishUp;
      uniform sampler2D finishNoise,finishWood;uniform float finishWoodGain,finishWoodOn;`)
      .replace('#include <color_fragment>','#include <color_fragment>\n'+surface)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=finishRough;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=finishMetal;')
      .replace('#include <normal_fragment_maps>',reliefNormals.replaceAll('wearHeight','finishHeight'));
  };
  material.customProgramCacheKey=()=>'hospital-finish-1';
  return material;
}
