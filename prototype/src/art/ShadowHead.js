// The head of the black one that runs at you, modelled in Blender (scripts/blender-people/child_build.py). From afar
// there is only black. Over the last steps a face comes out of it, and it is a face one has seen: against the glass,
// in the hall. It does not move and it does not blink. Only the eyes turn, and they stay on whoever is there.
// It carries its own light, as from the lamp in the player's hand: no light is added to the floor, no shader of the
// floor is touched, and one small program is all that has to be ready before it comes.
import * as THREE from 'three';
import {fetchedRemaster,preloadRemaster} from './RemasterAsset.js';

export const HEAD='person-xiaoman';
/** Metres from the player: where the first of it comes out of the black, and where all of it has. */
export const OUT=Object.freeze({from:3.1,to:1.05});
/** Crown to chin, and what lies in front of her ears: she is brought before the eyes by these. */
export const TALL=.235;
const {smoothstep,clamp}=THREE.MathUtils;

const vertexShader=`varying vec2 vUv;varying vec3 vN;varying vec3 vP;
void main(){vUv=uv;vN=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*p;}`;
// Everything is in the camera's own space, so the lamp stands still in the hand.
const fragmentShader=`uniform sampler2D map;uniform float uOut,uGone,uCut,uAway;uniform int uKind;uniform vec3 uLamp;varying vec2 vUv;varying vec3 vN;varying vec3 vP;
float grain(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float smoke(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+vec2(1,1)),f.x),f.y);}
float spot(vec3 n,vec3 to,float hard){return pow(max(dot(n,normalize(to)),0.),hard);}
void main(){
  vec4 skin=texture2D(map,vUv);if(skin.a<uCut)discard;
  // She goes as smoke goes: darkness eats into her from many sides, and where it has been there is nothing.
  float left=1.;if(uGone>0.){vec2 q=vP.xy/vP.z;float s=smoke(q*7.)*.6+smoke(q*19.)*.3+smoke(q*60.)*.1,w=uGone*1.45-.35;if(s<w-.14)discard;left=smoothstep(w,w+.34,s);}
  vec3 n=normalize(vN),eye=normalize(-vP);if(dot(n,eye)<0.&&uKind==3)n=-n;
  vec3 hand=normalize(vec3(-.44,-1.56,.12)*uAway-vP),over=normalize(vec3(-3.4,3.9,1.9)*uAway-vP);
  float low=clamp((dot(n,hand)+.18)/1.18,0.,1.),cold=clamp(dot(n,over),0.,1.),turned=smoothstep(.10,.88,dot(n,eye));
  // From below, as one holds a lamp: chin and cheeks have the light, the brow is already dark. Eyes and teeth keep theirs.
  float held=uKind==1||uKind==2?low*low*1.45:pow(low,3.8)*2.15;
  vec3 lit=(uLamp*held+vec3(.34,.38,.37)*cold*.24)*mix(.02,1.,turned),col=skin.rgb*lit;
  // Water on the skin, on the teeth, in the hair; and the two lights that stand in an eye.
  if(uKind==0)col+=(uLamp*spot(n,hand+eye,38.)*.16+vec3(.42,.52,.54)*spot(n,over+eye,30.)*.09)*skin.g;
  else if(uKind==1)col+=uLamp*spot(n,hand+eye,60.)*.10;
  else if(uKind==2)col=col*mix(1.,.20,smoothstep(.10,.46,n.y))+vec3(.80,.92,.95)*spot(n,eye+vec3(.17,.20,0.),2400.)*.9+vec3(1.,.55,.20)*spot(n,eye+vec3(-.03,-.24,0.),3000.)*.55;
  else{float strand=skin.g*skin.g;col=vec3(.016,.020,.021)*(.2+lit*1.6)*(.3+strand)+(uLamp*spot(n,hand+eye,7.)*.42+vec3(.42,.52,.54)*spot(n,over+eye,9.)*.85)*strand;}
  gl_FragColor=vec4(col*uOut*left,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const KIND={Child_Skin:0,Child_Teeth:1,Child_Eyes:2,Child_Hair:3};
const LAMP=[new THREE.Color(.62,.66,.62),new THREE.Color(1.02,1.0,.92)];

/** Brings her in, long before she is wanted; a slow line may take its time. Never rejects. */
export const prepareHead=()=>preloadRemaster([HEAD],180000);

const at=new THREE.Vector3(),scale=new THREE.Vector3();
export class ShadowHead{
  /** `scene` as RemasterAsset gives it. Geometry and pictures are shared by every one; the materials are its own. */
  constructor(scene){
    this.root=new THREE.Group();this.root.name='ShadowHead';this.eyes=[];this.materials=new Map();
    const model=scene.clone(true);this.root.add(model);
    model.traverse(node=>{
      if(!node.isMesh)return;
      const name=node.material.name;let m=this.materials.get(name);
      if(!m){
        m=new THREE.ShaderMaterial({name:'Shadow'+name,vertexShader,fragmentShader,side:name==='Child_Hair'?THREE.DoubleSide:THREE.FrontSide,transparent:true,
          uniforms:{map:{value:node.material.map},uOut:{value:0},uGone:{value:0},uKind:{value:KIND[name]??0},uCut:{value:name==='Child_Hair'?.4:-1},uAway:{value:1},uLamp:{value:LAMP[1].clone()}}});
        m.map=node.material.map;this.materials.set(name,m); // so that it is sent to the graphics card with the rest
      }
      node.material=m;node.raycast=()=>{};node.castShadow=node.receiveShadow=false;node.renderOrder=8;node.frustumCulled=false;
      // Nothing of the room may stand between her and the player once she is there, and she may still hide herself.
      node.onBeforeRender=r=>{if(this.close)r.getContext().depthRange(0,.02);};node.onAfterRender=r=>{if(this.close)r.getContext().depthRange(0,1);};
      if(/Eye[LR]$/.test(node.name))this.eyes.push(node);
    });
    this.close=false;this.show(0);
  }
  /** out: 0 black … 1 there. gone: 0 whole … 1 smoke. torch: does the player's lamp burn.
      gain: more or less light on her; away: metres to her, so that it always falls from as far below. */
  show(out,{gone=0,torch=true,away=1,gain=1}={}){
    this.out=clamp(out,0,1);this.gone=clamp(gone,0,1);
    for(const m of this.materials.values()){const u=m.uniforms;u.uOut.value=this.out*gain*(torch?1:.8);u.uGone.value=this.gone;u.uAway.value=away;u.uLamp.value.copy(LAMP[torch?1:0]);}
    this.root.visible=this.out>0&&this.gone<1;
  }
  /** Both eyes on a place in the world. */
  watch(target){this.root.updateWorldMatrix(true,true);turnEyes(this.eyes,target);}
}
/** Turns eyes to a place in the world; in true proportions, however flat or however large the head is held. */
export function turnEyes(eyes,target){
  for(const eye of eyes){
    const e=eye.parent.matrixWorld.elements;scale.set(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10]));
    eye.parent.worldToLocal(at.copy(target)).sub(eye.position).multiply(scale);
    eye.rotation.set(clamp(-Math.atan2(at.y,Math.hypot(at.x,at.z)),-.5,.5),clamp(Math.atan2(at.x,at.z),-.6,.6),0,'YXZ');
  }
}
/** Her, if she has been brought in; otherwise nothing, and the painted face is there instead. */
export function takeHead(){const asset=fetchedRemaster(HEAD);return asset?new ShadowHead(asset.scene):null;}
/** How far out of the black she is, that many metres away. */
export const outOf=distance=>1-smoothstep(distance,OUT.to,OUT.from);
