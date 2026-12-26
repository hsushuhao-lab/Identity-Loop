import * as THREE from 'three';
import { getMaterials, materialForSurface, preloadOutdoorMaterials } from './MaterialRegistry.js';
import { instantiateAsset, preloadOutdoorAssets } from './AssetRegistry.js';
import { gameState } from '../core/GameState.js';
import { nightTexture } from './ArtPass2Assets.js';
import {windowDepth,tintVerge} from './WindowDepth.js';

export function getExteriorTimePhase(time=gameState.gameTime) {
  const value=String(time||'17:00');
  if(value>='03:30'&&value<'17:00')return 'DAWN';
  if(value>='21:17'||value<'03:30')return 'DEEP_NIGHT';
  return 'DUSK';
}

const EXTERIOR_PALETTE={
  DUSK:{zenith:0x40566f,horizon:0xd09a72,glass:0x4b5e68,warm:0xb58b58,emissive:.24},
  DEEP_NIGHT:{zenith:0x050914,horizon:0x111b2a,glass:0x182630,warm:0xc08b49,emissive:.42},
  DAWN:{zenith:0x718ca4,horizon:0xe1b18c,glass:0x5c7180,warm:0xb29672,emissive:.13}
};

// A world-space direction gives the upper sky the same colour on both sides
// of the panorama, including the cap seen when looking straight up.
const skyShader=`
  uniform vec3 zenith, horizon;
  uniform float starOpacity;
  vec3 skyAt(vec3 ray){
    vec3 sky=mix(horizon,zenith,smoothstep(-0.08,0.75,ray.y));
    vec2 grid=ray.xz*160.0;
    float seed=fract(sin(dot(floor(grid),vec2(127.1,311.7)))*43758.5453);
    float spot=pow(max(0.0,1.0-length(fract(grid)-0.5)*2.0),10.0);
    return sky+vec3(step(0.998,seed)*spot*starOpacity*smoothstep(0.02,0.2,ray.y));
  }`;

function addReservoir(root,sky,bridge,officeView){
  const west=nightTexture('reservoir-dusk','transparent');
  if(!west)return;
  const east=bridge?nightTexture('reservoir-east','transparent'):west;
  const office=officeView?nightTexture('administration-reservoir','transparent'):west;
  const radius=bridge?30:officeView?31:76,photoHeight=bridge?43:officeView?25:54;
  const material=new THREE.ShaderMaterial({
    uniforms:{...sky.material.uniforms,westMap:{value:west},eastMap:{value:east},
      tint:{value:new THREE.Color()},photoHeight:{value:photoHeight},returnPass:{value:0},officeMap:{value:office}},
    defines:bridge?{BRIDGE_BANKS:1}:officeView?{OFFICE_BANK:1}:{},
    side:THREE.BackSide,toneMapped:false,
    vertexShader:`
      varying vec3 localPoint,worldRay;
      void main(){
        localPoint=position;
        vec4 world=modelMatrix*vec4(position,1.0);
        worldRay=world.xyz-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      ${skyShader}
      uniform sampler2D westMap,eastMap;
      uniform vec3 tint;
      uniform float photoHeight;
      #ifdef BRIDGE_BANKS
      uniform float returnPass;
      #endif
      #ifdef OFFICE_BANK
      uniform sampler2D officeMap;
      #endif
      varying vec3 localPoint,worldRay;
      void main(){
        vec3 sky=skyAt(normalize(worldRay));
        float v=localPoint.y/photoHeight+0.5;
        vec3 color=sky;
        if(v<1.0){
          vec2 azimuth=localPoint.xz/max(length(localPoint.xz),0.0001);
          #ifdef BRIDGE_BANKS
            float westU=clamp(0.5+atan(azimuth.x,azimuth.y)/3.14159265,0.0,1.0);
            float eastU=clamp(0.5+atan(-azimuth.x,-azimuth.y)/3.14159265,0.0,1.0);
            vec4 east=texture2D(eastMap,vec2(eastU,v));
            // Locations in the 1920 x 640 east-bank plate. The mullion and
            // the rippled surface stay visible when the ward lamp goes out.
            vec2 px=vec2(eastU*1920.0,(1.0-v)*640.0);
            if(abs(px.x-464.0)<18.0){
              vec2 w=abs(px-vec2(464.0,234.0));
              float pane=(1.0-smoothstep(5.2,7.2,w.x))*(1.0-smoothstep(1.6,3.2,w.y));
              vec3 lamp=vec3(0.90,0.54,0.23)*mix(0.40,1.0,smoothstep(0.35,1.0,w.x));
              east.rgb=mix(east.rgb,mix(lamp,vec3(0.036,0.064,0.083),returnPass),pane);
              float horizontal=abs(px.x-464.0-sin(px.y*0.37)*2.5);
              float streak=(1.0-smoothstep(1.0,10.0,horizontal))*smoothstep(374.0,386.0,px.y)*(1.0-smoothstep(410.0,431.0,px.y));
              float ripple=pow(0.5+0.5*sin(px.y*1.17+sin(px.y*0.32)),3.0);
              // Foreground reeds are warmer than the blue reflecting water.
              float openWater=smoothstep(0.006,0.045,east.b-east.r);
              east.rgb+=vec3(0.49,0.27,0.095)*streak*ripple*openWater;
            }
            vec4 photo=mix(east,texture2D(westMap,vec2(westU,v)),
                           smoothstep(-0.16,0.16,azimuth.y));
          #else
            float turn=(atan(azimuth.x,azimuth.y)/6.2831853+0.5)*4.0;
            vec4 photo=texture2D(westMap,vec2(1.0-abs(mod(turn,2.0)-1.0),v));
            #ifdef OFFICE_BANK
              float officeU=clamp(.5+atan(-azimuth.x,-azimuth.y)*.39,0.0,1.0);
              vec4 bank=texture2D(officeMap,vec2(officeU,v));
              photo=mix(photo,bank,bank.a*smoothstep(.24,.72,-azimuth.y));
            #endif
          #endif
          // Continuous bearings keep the distant shore intact while the detailed plate streams.
          if(photo.a<0.01){
            float h=v-.45;
            float swell=sin(dot(azimuth,vec2(21.,-14.)))+.45*sin(dot(azimuth,vec2(59.,26.)));
            float ridge=.13+.034*swell+.05*sin(azimuth.x*7.);
            float forest=.074+.03*sin(azimuth.y*14.)+.016*swell;
            float y=abs(h);
            color=mix(sky,sky*.52+vec3(.025,.061,.075)*tint,1.-smoothstep(ridge,ridge+.005,y));
            color=mix(color,vec3(.027,.066,.063)*tint,1.-smoothstep(forest,forest+.004,y));
            if(h<0.)color=mix(color,sky*.38,.28+.05*sin(h*930.+swell))*vec3(.67,.79,.89);
          }else{
            color=mix(sky,photo.rgb*tint/max(photo.a,0.01),(1.0-smoothstep(0.76,1.0,v))*photo.a);
          }
        }
        gl_FragColor=vec4(color,1.0);
        #include <colorspace_fragment>
      }`
  });
  // Enclose the entire view. The photo has already blended into the same
  // directional sky well below the join between the cylinder and its cap.
  const view=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,photoHeight*3,64,1,false),material);
  view.name='Reservoir beyond the windows';view.renderOrder=-2;
  if(bridge){view.position.set(30,3,0);view.scale.x=2.15;}
  else if(officeView){
    view.position.set(6,1,0);
    // The library reaches out to x -33.6, where no window looks: there the shore stands further off.
    const p=view.geometry.attributes.position;
    for(let i=0;i<p.count;i++){const k=1+.38*THREE.MathUtils.smoothstep(-p.getX(i)/radius,.86,.92);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}
    p.needsUpdate=true;view.geometry.computeBoundingSphere();
  }
  else{view.position.set(22,1,0);view.rotation.y=.41;}
  root.add(view);
}

export function applyExteriorTime(root,time=gameState.gameTime) {
  const phase=getExteriorTimePhase(time),palette=EXTERIOR_PALETTE[phase];
  root?.traverse?.(object=>{
    if(object.name==='ArtRoot_ExteriorCampus')tintVerge(object,phase);
    if(object.name==='Campus atmospheric sky'){
      object.material.uniforms.zenith.value.setHex(palette.zenith);
      object.material.uniforms.horizon.value.setHex(palette.horizon);
      object.material.uniforms.starOpacity.value=phase==='DEEP_NIGHT'?.78:phase==='DAWN'?.10:0;
    }
    if(object.name==='Campus story sky'&&object.userData.paintStorySky)object.userData.paintStorySky(palette,phase);
    if(object.name==='Reservoir beyond the windows')object.material.uniforms.tint.value.setHex(phase==='DEEP_NIGHT'?0x81949c:phase==='DAWN'?0xc9d9dd:0xf1dcc8);
    if(object.name==='Campus exterior dark glass')object.material.color.setHex(palette.glass);
    if(object.name==='Campus exterior warm glass'){
      object.material.color.setHex(palette.warm);object.material.emissive.setHex(palette.warm);object.material.emissiveIntensity=palette.emissive;
    }
  });
  return phase;
}

/** The sky by itself. */
function skyMesh(){
  // Infinite-distance gradient: camera translation and the local ER height offset do not move the sky.
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1,24,12),new THREE.ShaderMaterial({
    uniforms:{zenith:{value:new THREE.Color(0x94adb7)},horizon:{value:new THREE.Color(0xd7dad1)},starOpacity:{value:0}},
    vertexShader:'varying vec3 direction; void main(){ direction=position; vec4 clip=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.0); gl_Position=clip.xyww; }',
    fragmentShader:`${skyShader}
      varying vec3 direction;
      void main(){gl_FragColor=vec4(skyAt(normalize(direction)),1.0);
      #include <colorspace_fragment>
      }`,
    side:THREE.BackSide,depthWrite:false,toneMapped:false,
  }));
  sky.name='Campus atmospheric sky';sky.frustumCulled=false;sky.renderOrder=-100;return sky;
}
/** Sky, hills and the reservoir round a place that has no campus of its own to look at: the second building. */
export function buildFarShore(parent,[x,y,z],turn=0){
  const root=new THREE.Group();root.name='ArtRoot_FarShore';const sky=skyMesh();root.add(sky);addReservoir(root,sky,false,false);
  const view=root.getObjectByName('Reservoir beyond the windows');if(view){view.position.set(x,y,z);view.rotation.y=turn;}
  parent.add(root);return root;
}

/** Decorative context is below/beyond each locked campus route, never a walkable surface. */
export function preloadCampusBackdropAssets() {
  return Promise.all([preloadOutdoorAssets(), preloadOutdoorMaterials()]);
}

export function buildCampusBackdrop(parent, { landscapeView = false, officeView = false, groundView = false } = {}) {
  const root = new THREE.Group();
  root.name = 'ArtRoot_ExteriorCampus';
  const m = getMaterials();
  const concrete = new THREE.MeshStandardMaterial({ color: 0xbab9aa, roughness: .93 });
  const trim = new THREE.MeshStandardMaterial({ color: 0xc7c9bf, roughness: .65, metalness: .2 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x596d70, roughness: .36, metalness: .24 });
  const warmGlass = new THREE.MeshStandardMaterial({ color: 0xd2d0b9, roughness: .57, emissive: 0x867b5a, emissiveIntensity: .16 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x484d47, roughness: .86 });
  const add = (geometry,material,x,y,z) => { const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.receiveShadow=true;root.add(mesh);return mesh; };
  const parts=new Map(),transform=new THREE.Object3D();
  const box=(x,y,z,w,h,d,material=concrete,yaw=0)=>{
    transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.y=yaw;transform.updateMatrix();
    if(!parts.has(material))parts.set(material,[]);
    parts.get(material).push(transform.matrix.clone());
  };
  const floor = (x,z,w,d,material,y=-11.99) => { const mesh=add(new THREE.PlaneGeometry(w,d),material,x,y,z);mesh.rotation.x=-Math.PI/2;return mesh; };

  const sky=skyMesh();root.add(sky);
  floor(30,0,240,180,materialForSurface('pathGravel',240,180),-12);

  // A service lane, concrete walks, expansion joints and planted islands give ground-level views scale.
  for(const [x,z,w,d] of [[37,0,7,28],[47,20,25,4],[10,-21,44,4],[18,22,40,4]]) {
    box(x,-11.91,z,w,.18,d);
    for(let t=-d/2+1.5;t<d/2;t+=1.5)box(x,-11.814,z+t,w,.008,.016,dark);
    for(let t=-w/2+1.5;t<w/2;t+=1.5)box(x+t,-11.814,z,.016,.008,d,dark);
  }
  for(const [x,z,w,d] of [[43,-10,7,6],[45,10,8,7],[9,25,13,5],[-10,-23,9,4]]) {
    floor(x,z,w,d,materialForSurface('terrainGrass',w,d),-11.78);
    box(x,-11.79,z-d/2,w+.25,.30,.18);box(x,-11.79,z+d/2,w+.25,.30,.18);
    box(x-w/2,-11.79,z,.18,.30,d);box(x+w/2,-11.79,z,.18,.30,d);
    for(let i=0;i<3;i++) {
      const plant=instantiateAsset(i===1?'fern_b':'shrub_'+['a','b','c'][i]);
      if(plant){plant.position.set(x+(i-1)*w*.25,-11.77,z);plant.scale.setScalar(i===1?1.3:.38);root.add(plant);}
    }
  }
  for(const [x,z,scale] of [[43,-10,1.3],[45,10,1.4],[9,25,1.25]]) {
    const tree=instantiateAsset('campusTree');if(tree){tree.position.set(x,-11.76,z);tree.scale.setScalar(scale);tree.rotation.y=x*.13;root.add(tree);}
  }
  for(const [x,z] of [[34,-11],[34,11],[42,20]]) {
    box(x,-10.95,z,.12,2,.12,m.metal);box(x,-9.93,z,.36,.08,.23,m.metal);box(x,-9.98,z,.24,.025,.16,m.lightWarm);
  }

  const sites = [[-18,-33,18,18,12],[8,-42,16,25,15],[39,-36,24,15,12],[74,-48,15,30,17],[-7,35,20,16,13],[30,45,30,22,15],[72,34,17,18,12],[95,0,18,11,22]];
  sites.forEach(([x,z,width,height,depth],site) => {
    if (landscapeView) z *= 3;
    box(x,height/2-12,z,width,height,depth,m.wall);
    box(x,height-11.82,z,width+.35,.35,depth+.35,concrete);
    // Recessed rooftop mechanical enclosure, parapets and different-height side wings.
    box(x+width*.18,height-11.0,z-depth*.17,width*.35,1.7,depth*.38,m.wallDark);
    box(x,height-11.53,z-depth/2,width+.2,.50,.16,trim);
    box(x,height-11.53,z+depth/2,width+.2,.50,.16,trim);
    if(site%2===0)box(x-width*.36,-9.4,z+depth*.30,width*.45,5.2,depth*.5,concrete);
    const floors=Math.floor(height/3),columns=Math.floor(width/2.6),sideColumns=Math.floor(depth/2.8);
    function facade(alongX,front,positive,count) {
      const direction=positive?1:-1, yaw=alongX?0:Math.PI/2;
      for(let row=0;row<floors;row++) {
        const y=-10.3+row*3;
        const span=alongX?width:depth;
        for(let col=0;col<count;col++) {
          const u=-span/2+1.6+col*(alongX?2.6:2.8);
          const wx=alongX?x+u:front,wz=alongX?front:z+u;
          const lit=(row*7+col+site)%5===1;
          box(wx,y,wz,1.42,1.38,.08,lit?warmGlass:glass,yaw);
          for(const [offset,h,w] of [[-.72,1.55,.07],[.72,1.55,.07],[0,1.4,.045]]) {
            box(wx+(alongX?offset:direction*.06),y,wz+(alongX?direction*.06:offset),w,h,.12,trim,yaw);
          }
          for(const dy of [-.73,.73]) {
            box(wx+(alongX?0:direction*.07),y+dy,wz+(alongX?direction*.07:0),1.55,.065,.17,trim,yaw);
          }
          box(wx+(alongX?0:direction*.20),y+.84,wz+(alongX?direction*.20:0),1.75,.10,.48,concrete,yaw);
          if((col+row+site)%5===0&&row>0) {
            box(wx+(alongX?.66:direction*.30),y-.98,wz+(alongX?direction*.30:.66),.72,.45,.40,trim,yaw);
            box(wx+(alongX?.66:direction*.51),y-.98,wz+(alongX?direction*.51:.66),.52,.29,.018,dark,yaw);
          }
        }
        box(alongX?x:front,-9.25+row*3,alongX?front:z,span,.15,.22,concrete,yaw);
      }
    }
    facade(true,z+(z<0?depth/2+.035:-depth/2-.035),z<0,columns);
    facade(false,x-width/2-.035,false,sideColumns);
  });

  // Reuse a cube for all facade details. Each instance retains its original dimensions and UVs.
  const cube=new THREE.BoxGeometry();
  for(const [material,matrices] of parts){
    const batch=new THREE.InstancedMesh(cube,material,matrices.length);
    matrices.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));
    batch.name=material===warmGlass?'Campus exterior warm glass':material===glass?'Campus exterior dark glass':'Campus architectural detail';
    batch.receiveShadow=true;root.add(batch);
  }
  // Place each bank across the water from the bridge. The other campus windows
  // look past their existing buildings to a wider, distant horizon.
  addReservoir(root,sky,landscapeView,officeView);
  windowDepth(root,landscapeView?'bridge':officeView?'office':groundView?'ground':'gallery');
  parent.add(root);
  applyExteriorTime(root);
  return root;
}
