// three.js writes the number of lights into every shader, so a floor with one lamp more
// needs all of its programs built again. Every floor is given the same number of slots
// instead. The empty ones come last and are marked (a reach below zero, a panel without a
// width), so the shader stops at the first of them; a lamp too far away to reach the
// surface is passed over before any work is done for it.
import * as THREE from 'three';

export const LIGHT_SLOTS=Object.freeze({point:12,rect:8,step:4,shadow:3,spot:2});
const slots=(used,least)=>used<=least?least:Math.ceil(used/LIGHT_SLOTS.step)*LIGHT_SLOTS.step;

/** One loop over the lamps, with a way out, in place of a copy of the light sums for each. */
export function shareLightLoops(chunk){
  const point=/#pragma unroll_loop_start(\s+for \( int i = 0; i < NUM_POINT_LIGHTS;[\s\S]*?pointLights\[ i \];)(\s+getPointLightInfo\([^;]*;)[\s\S]*?(\s+RE_Direct\([\s\S]*?;\s+\})\s+#pragma unroll_loop_end/;
  const rect=/#pragma unroll_loop_start(\s+for \( int i = 0; i < NUM_RECT_AREA_LIGHTS;[^}]*?rectAreaLights\[ i \];)([^}]*})\s+#pragma unroll_loop_end/;
  const spot=/(spotLight = spotLights\[ i \];)([\s\S]*?vSpotLightCoord\[ i \] \) : 1\.0;\s+#endif\s+)(RE_Direct\([\s\S]*?;)/;
  if(!point.test(chunk)||!rect.test(chunk)||!spot.test(chunk))throw new Error('three.js light loops have changed');
  // No lamp here casts point shadows, whose maps would need the unrolled form.
  return chunk.replace(point,'$1\n\t\tif ( pointLight.distance < 0.0 ) break;$2\n\t\tif ( ! directLight.visible ) continue;$3').replace(spot,'$1\n\t\tif ( spotLight.distance >= 0.0 ) {$2if ( directLight.visible ) $3\n\t\t}').replace(rect,'$1\n\t\tif ( rectAreaLight.halfWidth == vec3( 0.0 ) ) break;\n\t\tif ( rectAreaLight.color == vec3( 0.0 ) ) continue;$2');
}
export class LightSlots{
  constructor(scene){
    this.scene=scene;this.root=new THREE.Group();this.root.name='LightSlots_Empty';this.points=[];this.rects=[];this.spots=[];this.shadows=[];scene.add(this.root);
  }
  /** Before a picture is drawn or compiled for: fill up to the same number again. */
  fill(){
    // Lamps reach the shader in the order of the scene: the empty ones stay behind the last floor.
    const all=this.scene.children;
    if(all.at(-1)!==this.root){all.splice(all.indexOf(this.root),1);all.push(this.root);}
    let point=0,rect=0,spot=0,shadow=0;
    const count=o=>{
      if(!o.visible||o===this.root)return;
      if(o.isPointLight)point++;else if(o.isRectAreaLight)rect++;else if(o.isSpotLight)o.castShadow?shadow++:spot++;
      for(const child of o.children)count(child);
    };
    count(this.scene);
    this.pad(this.points,slots(point,LIGHT_SLOTS.point)-point,()=>new THREE.PointLight(0,0,-1));
    this.pad(this.rects,slots(rect,LIGHT_SLOTS.rect)-rect,()=>new THREE.RectAreaLight(0,0,0,0));
    this.pad(this.spots,LIGHT_SLOTS.spot-spot,()=>new THREE.SpotLight(0,0,-1));
    this.pad(this.shadows,LIGHT_SLOTS.shadow-shadow,()=>{
      const light=new THREE.SpotLight(0,0,-1);light.castShadow=true;
      // It lights nothing, so its shadow is never drawn.
      light.shadow.autoUpdate=false;light.shadow.needsUpdate=false;return light;
    });
    return {point,rect,spot,shadow};
  }
  pad(list,wanted,make){
    while(list.length<wanted){const light=make();list.push(light);this.root.add(light);}
    list.forEach((light,i)=>{light.visible=i<wanted;});
  }
}
