import * as THREE from 'three';
import {reliefNormals} from './SurfaceRelief.js';

// A single late texture adds wear to the existing scanned surfaces. Only
// architectural planes use it, never a cabinet or trim sharing their scans.
let mask,requested=false;
const finishes={floor:0,floorTile:1,floorWood:2,ceiling:3};

export function roomSurface(base,name){
  if(!(name in finishes))return base.clone();
  if(!requested&&typeof requestAnimationFrame==='function'&&typeof Image!=='undefined'){
    requested=true;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const url=new URL('./VinylWear.webp',import.meta.url).href;
      new THREE.TextureLoader().load(url,texture=>{
        texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
        texture.anisotropy=4;
        texture.userData.sharedAsset=true;
        mask=texture;
      },undefined,()=>{requested=false;});
    }));
  }
  return new WardSurface().copy(base);
}

// HospitalSurfaceKit clones its materials. A subclass preserves the late
// binding even on those local copies without retaining references to a zone.
class WardSurface extends THREE.MeshStandardMaterial {
  onBeforeRender(){
    if(!mask||this.onBeforeCompile===applyWear)return;
    this.onBeforeCompile=applyWear;
    this.needsUpdate=true;
  }
}

function applyWear(shader){
  const data=this.userData;
  shader.uniforms.wardMask={value:mask};
  shader.uniforms.wardFinish={value:finishes[this.name.slice('hospital/'.length)]};
  shader.uniforms.wardSize={value:new THREE.Vector2(data.repeatX*data.physicalMetres,data.repeatY*data.physicalMetresY)};
  shader.vertexShader='varying vec4 vWardPlane;\n'+shader.vertexShader.replace(
    '#include <project_vertex>',
    '#include <project_vertex>\n vWardPlane = vec4((modelMatrix * vec4(transformed, 1.)).xz, uv);'
  );
  shader.fragmentShader=`
    varying vec4 vWardPlane;
    uniform sampler2D wardMask;
    uniform float wardFinish;
    uniform vec2 wardSize;
  `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    vec2 place = vWardPlane.xy;
    vec2 border = min(vWardPlane.zw, 1. - vWardPlane.zw) * wardSize;
    float edgeShade = 1. - smoothstep(.0, .29, min(border.x, border.y));
    vec3 wear = texture2D(wardMask, place / 9.6).rgb;
    vec3 fineWear = texture2D(wardMask, place.yx / vec2(3.9, -3.9)).rgb;
    float dirt = .65 * wear.r + .35 * fineWear.r;
    float wearHeight;
    if(wardFinish > 2.5){
      // Ceiling dividers are modelled separately at 60 cm intervals.
      vec2 panel = vWardPlane.zw * wardSize / .6;
      vec2 slot = abs(fract(panel + .5) - .5);
      float groove = 1. - smoothstep(.0, .075, min(slot.x, slot.y));
      float seep = smoothstep(.03,.77,wear.b + (fineWear.r - .5)*.26);
      vec3 stain = mix(vec3(1.),vec3(.47,.34,.18),seep);
      diffuseColor.rgb *= stain*(.95-.26*dirt-.20*groove-.22*edgeShade);
      wearHeight = .0018*seep - .004*groove;
      roughnessFactor = mix(roughnessFactor,.46,seep*.7);
    }else{
      bool plank = wardFinish > 1.5;
      vec2 span = plank ? vec2(.16,1.6) : vec2(wardFinish>.5 ? .6 : .35);
      vec2 tile = place/span;
      if(plank)tile.y += mod(floor(tile.x),3.)/3.;
      vec2 toJoint = abs(fract(tile + .5)-.5)*span;
      float dist = min(toJoint.x,toJoint.y);
      float pixel = max(.001, max(fwidth(place.x),fwidth(place.y))*.55);
      float joint = (1.-smoothstep(.0,.005+pixel,dist)) * min(1.,.009/pixel);
      float wax = smoothstep(.56,.84,wear.r*.83+fineWear.r*.17);
      float rubbed = smoothstep(.04,.7,fineWear.b) * (.36 + .64*wear.r);
      float dirtLine = (1.-smoothstep(.0,.035,dist))*dirt;
      float dull = .08 + dirt*.54 + .31*edgeShade + .25*dirtLine;
      diffuseColor.rgb *= mix(vec3(1.),vec3(.33,.29,.21),dull);
      diffuseColor.rgb *= mix(vec3(1.),vec3(.66,.53,.40),rubbed);
      diffuseColor.rgb *= (1.-.55*joint)*(1.-.93*wear.g)*(1.-.16*wax);
      roughnessFactor = mix(roughnessFactor,.15,wax*.86);
      roughnessFactor = mix(roughnessFactor,.81,max(joint,wear.g));
      wearHeight = -(plank ? .0014 : .0022)*joint - .0006*wear.g - .0004*rubbed;
    }
  `).replace('#include <normal_fragment_maps>',reliefNormals);
}
