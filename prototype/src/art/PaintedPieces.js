// Leaves, petals and locks of hair: each is painted on a sheet (scripts/garden, scripts/hair) and cut out
// along its own edge. Here such a sheet becomes a material, and the pieces are set: strips that arch and are
// folded along the middle, and open discs. The light is that of the whole they belong to, not of each piece,
// so that a bush or a head of hair is round and soft.
import * as THREE from 'three';
import {preloadArtPass2Image} from './ArtPass2Assets.js';

const {sin,cos,min,abs,hypot}=Math,mix=(a,b,t)=>a+(b-a)*t;
export const WHITE=[1,1,1];
/** One material for one sheet of width by height. Until the picture is here nothing of it is drawn. */
export function paintedMaterial(name,url,[width,height],{cut=.44,roughness=.74,keep=.26}={}){
  const map=new THREE.Texture();map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.name=name;map.userData.sharedAsset=true;
  preloadArtPass2Image(url).then(image=>{if(image){map.image=image;map.needsUpdate=true;}},()=>{});
  const material=new THREE.MeshStandardMaterial({name,map,alphaTest:cut,side:THREE.DoubleSide,vertexColors:true,roughness,metalness:0});
  material.userData.sharedAsset=true;
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader
      // A piece seen from behind is lit like the whole it belongs to.
      .replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))
      // From further off the fine points would be lost with the size of the picture: keep them.
      .replace('#include <alphatest_fragment>',`vec2 cutAt=vMapUv*vec2(${width.toFixed(1)},${height.toFixed(1)});vec2 cutU=dFdx(cutAt),cutV=dFdy(cutAt);diffuseColor.a*=1.+${keep.toFixed(2)}*max(0.,.5*log2(max(dot(cutU,cutU),dot(cutV,cutV))));\n#include <alphatest_fragment>`);
  };
  material.customProgramCacheKey=()=>'painted-'+width+'x'+height+'-'+keep;
  return material;
}

// ---- how a leaf is set ------------------------------------------------------------------------------------
export class Pieces{
  /** places: name -> [u0,v0,u1,v1] on the sheet. */
  constructor(places){this.places=places;this.position=[];this.normal=[];this.uv=[];this.color=[];this.index=[];this.round=null;}
  /** From here on the light falls as on a ball round c; k says how much. */
  ball(c,k=.8){this.round=c?[...c,k]:null;return this;}
  vertex(x,y,z,nx,ny,nz,u,v,[r,g,b],shade=1){
    if(this.round){const [cx,cy,cz,k]=this.round,dx=x-cx,dy=y-cy,dz=z-cz,l=hypot(dx,dy,dz)||1;nx=mix(nx,dx/l,k);ny=mix(ny,dy/l+.12,k);nz=mix(nz,dz/l,k);}
    const l=hypot(nx,ny,nz)||1;this.position.push(x,y,z);this.normal.push(nx/l,ny/l,nz/l);this.uv.push(u,v);this.color.push(r*shade,g*shade,b*shade);return this.position.length/3-1;
  }
  /** A leaf from its stalk outward. yaw: where it points; lift: how steeply it starts; droop: how far it comes
      over by its tip; roll: turned about itself; fold: the two halves raised. */
  strip(what,[x,y,z],{yaw=0,lift=.6,droop=.6,roll=0,long=.2,wide=.05,rows=3,fold=0,tone=WHITE,dark=.62,twist=0}={}){
    const [u0,v0,u1,v1]=this.places[what],across=fold?[-1,0,1]:[-1,1],f=[sin(yaw),cos(yaw)],step=long/rows;let px=x,py=y,pz=z,first=-1;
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
    const [u0,v0,u1,v1]=this.places[what],n=[sin(yaw)*sin(tip),cos(tip),cos(yaw)*sin(tip)],a=[cos(yaw),0,-sin(yaw)],b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],r=size/2,m=flat||n,c=cos(spin),q=sin(spin);
    const middle=cup?this.vertex(x-n[0]*cup*size,y-n[1]*cup*size,z-n[2]*cup*size,...m,(u0+u1)/2,(v0+v1)/2,tone,heart):-1,ids=[];
    for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const i=(s*c-t*q)*r,j=(s*q+t*c)*r;ids.push(this.vertex(x+a[0]*i+b[0]*j,y+a[1]*i+b[1]*j,z+a[2]*i+b[2]*j,...m,s<0?u0:u1,t<0?v0:v1,tone));}
    if(cup)for(let i=0;i<4;i++)this.index.push(middle,ids[i],ids[(i+1)%4]);else this.index.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
  }
  geometry(){
    const g=new THREE.BufferGeometry(),set=(k,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(this[k],n));set('position',3);set('normal',3);set('uv',2);set('color',3);g.setIndex(this.index);
    return g;
  }
  mesh(name,material){const m=new THREE.Mesh(this.geometry(),material);m.name=name;m.castShadow=m.receiveShadow=true;m.raycast=()=>{};return m;}
}
