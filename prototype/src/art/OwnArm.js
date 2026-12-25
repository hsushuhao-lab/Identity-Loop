import * as THREE from 'three';
import {HumanHand,forearmGeometry,skinMaterial} from './HumanHand.js';
import {clinicalCottonWeave} from './ClinicalCharacterMaterials.js';

// The forearm the player has: a white sleeve that has been pushed up and pulled down all night,
// or a bare arm in a rolled hospital gown. Elbow at the origin, the hand along -Y.

const {smoothstep,lerp}=THREE.MathUtils;
const bell=(t,w)=>Math.exp(-((t/w)**2));
export const WRIST=.262,UPPER=.285;
let weave=null;
const cotton=()=>{if(!weave){weave=clinicalCottonWeave();weave.userData.sharedAsset=true;}return weave;};

function sleeveGeometry(side,{from=.05,to=-.246,wide=1,seed=1,elbow=false}={}){
  const SEG=26,rows=30,position=[],color=[],uv=[],index=[];
  for(let r=0;r<rows;r++){
    // The last four rings turn the cuff over into the sleeve, so its edge has a thickness.
    const inner=Math.max(0,r-(rows-4)),t=Math.min(1,r/(rows-4)),s=lerp(from,to,t)+(inner?[0,-.002,.004,.03][inner]:0),down=-s;
    // Under an upper arm the elbow is round and closed.
    const round=elbow&&s>0?Math.sqrt(Math.max(.0004,1-(s/.0505)**2)):1;
    const w0=((lerp(.056,.0415,smoothstep(t,.05,.92))+.0030*bell(t-.93,.05))*wide-[0,.0015,.0055,.0080][inner])*round;
    for(let i=0;i<=SEG;i++){
      const a=i/SEG*Math.PI*2,sn=Math.sin(a),cs=Math.cos(a);
      const near=smoothstep(t,.55,.95)*(1-(inner?1:0)),fold=inner?0:.0034*Math.sin(a*2+down*30+seed)*(1-.4*t)+.0040*near*Math.sin(down*165+a*1.3*side+seed)+.0018*Math.sin(a*5-down*52+seed*2);
      const w=w0+fold;position.push(sn*w*side,s,cs*w*1.04);
      const crease=1-.10*Math.max(0,-Math.sin(down*165+a*1.3*side+seed))*near-.07*Math.max(0,-Math.sin(a*2+down*30+seed)),grey=.10*smoothstep(t,.86,1)*(.6+.4*Math.sin(a*3+seed));
      const k=(inner?.55-.12*inner:1)*crease*(1-grey);color.push(k,k*(1-.03*grey),k*(1-.10*grey)*.985);uv.push(i/SEG*2.4,down*7);
    }
  }
  for(let r=0;r<rows-1;r++)for(let i=0;i<SEG;i++){const a=r*(SEG+1)+i,b=a+1,c=a+SEG+1,d=c+1;if(side>0)index.push(a,c,b,b,c,d);else index.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();
  const n=g.attributes.normal;for(let r=0;r<rows;r++){const a=r*(SEG+1),b=a+SEG,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;for(const v of [a,b])n.setXYZ(v,x/l,y/l,z/l);}
  return g;
}

/** Upper arm, elbow at the origin, shoulder along +Y. */
function upperGeometry(side,beyond=.02,seed=3){
  const SEG=24,rows=22,position=[],color=[],uv=[],index=[];
  for(let r=0;r<rows;r++){
    const t=r/(rows-1),y=lerp(-.050,UPPER+beyond,t),end=y<0?Math.sqrt(Math.max(0,1-(y/.052)**2)):1,w0=lerp(.0545,.066,smoothstep(t,.1,1))*end;
    for(let i=0;i<=SEG;i++){
      const a=i/SEG*Math.PI*2,fold=end*(.0035*Math.sin(a*2+y*26+seed)+.0035*bell(y-.03,.05)*Math.sin(y*150+a*side)),w=w0+fold;
      position.push(Math.sin(a)*w*side,y,Math.cos(a)*w);const k=1-.11*Math.max(0,-Math.sin(a*2+y*26+seed));color.push(k,k,k*.985);uv.push(i/SEG*2.4,y*7);
    }
  }
  for(let r=0;r<rows-1;r++)for(let i=0;i<SEG;i++){const a=r*(SEG+1)+i,b=a+1,c=a+SEG+1,d=c+1;if(side>0)index.push(a,b,c,b,d,c);else index.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g;
}

export class OwnArm{
  /** near: seen in the player's own view. shade: right in front of the torch everything on it has to be darker. */
  constructor({side=1,bare=false,sleeve=0xe6e3d6,skin=0xc09a80,pose='rest',near=false,shade=.36,grime=0,upper=false,tail=.02}={}){
    this.side=side;this.root=new THREE.Group();this.root.name='OwnArm';
    const dim=c=>near?new THREE.Color(c).multiplyScalar(shade):new THREE.Color(c);
    this.skin=skinMaterial(dim(skin));this.cloth=new THREE.MeshStandardMaterial({name:'OwnArm/Sleeve',color:dim(sleeve),map:cotton(),bumpMap:cotton(),bumpScale:.0014,vertexColors:true,roughness:.92});
    this.wrist=new THREE.Group();this.wrist.position.y=-WRIST;this.root.add(this.wrist);
    this.hand=new HumanHand({side,material:this.skin,pose,name:'OwnArm_Hand'});this.wrist.add(this.hand.mesh);
    const put=(geometry,material,name)=>{const m=new THREE.Mesh(geometry,material);m.name=name;m.castShadow=m.receiveShadow=!near;this.root.add(m);return m;};
    if(bare){
      this.forearm=put(forearmGeometry({length:WRIST+.006,side,grime}),this.skin,'OwnArm_Forearm');
      this.sleeve=put(sleeveGeometry(side,{from:upper?.05:.06,to:-.095,wide:1.16,seed:2,elbow:upper}),this.cloth,'OwnArm_Sleeve');
    }else this.sleeve=put(sleeveGeometry(side,{elbow:upper}),this.cloth,'OwnArm_Sleeve');
    if(upper){this.upper=put(upperGeometry(side,tail),this.cloth,'OwnArm_Upper');this.upper.visible=false;}
    if(near){this.root.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false;o.raycast=()=>{};o.frustumCulled=false;}});}
  }
  /** Lays the arm from `elbow` towards `wrist` with the palm turned to `palm`. All in the metres of the parent. */
  aim(elbow,wrist,palm){
    const y=_y.subVectors(elbow,wrist).normalize(),x=_x.copy(palm).multiplyScalar(-this.side);x.addScaledVector(y,-x.dot(y));
    if(x.lengthSq()<1e-6)x.set(1,0,0).addScaledVector(y,-y.x);x.normalize();
    this.root.quaternion.setFromRotationMatrix(_m.makeBasis(x,y,_z.crossVectors(x,y)));this.root.position.copy(elbow);return this;
  }
  /** The whole arm from a shoulder: the elbow falls where two bones of this length let it, towards `pole`. */
  reach(shoulder,wrist,palm,pole=_down){
    const far=_d.subVectors(wrist,shoulder),l=Math.min(far.length(),WRIST+UPPER-.002);far.normalize();
    // A hand that is out of reach stops where the arm ends.
    const w=_w.copy(shoulder).addScaledVector(far,l),along=(UPPER*UPPER-WRIST*WRIST+l*l)/(2*l),out=Math.sqrt(Math.max(0,UPPER*UPPER-along*along));
    const p=_p.copy(pole).addScaledVector(far,-pole.dot(far));if(p.lengthSq()<1e-8)p.set(1,0,0).addScaledVector(far,-far.x);p.normalize();
    const elbow=_e.copy(shoulder).addScaledVector(far,along).addScaledVector(p,out);this.aim(elbow,w,palm);
    if(this.upper){this.upper.visible=true;_s.subVectors(shoulder,elbow).normalize().applyQuaternion(_q.copy(this.root.quaternion).invert());this.upper.quaternion.setFromUnitVectors(_up,_s);}
    return this;
  }
  /** The wrist exactly here; the rest of the arm trails towards `shoulder`. */
  follow(position,quaternion,shoulder){
    this.wrist.rotation.set(0,0,0);this.root.quaternion.copy(quaternion);this.root.position.set(0,WRIST,0).applyQuaternion(quaternion).add(position);
    if(this.upper&&shoulder){this.upper.visible=true;_s.subVectors(shoulder,this.root.position).normalize().applyQuaternion(_q.copy(quaternion).invert());this.upper.quaternion.setFromUnitVectors(_up,_s);}
    return this;
  }
  /** Brings a fingertip (by name) or a point of the hand to `target`. Returns how far short it stays. */
  touch(where,target,{shoulder,elbow,palm,pole}){
    const w=_t.copy(target);let miss=0;
    for(let i=0;i<16;i++){
      if(shoulder)this.reach(shoulder,w,palm,pole);else this.aim(elbow,w,palm);
      if(typeof where==='string')this.hand.tip(where,_h);else _h.copy(where);
      this.wrist.updateMatrix();this.root.updateMatrix();_h.applyMatrix4(this.wrist.matrix).applyMatrix4(this.root.matrix);
      _h.subVectors(target,_h);miss=_h.length();w.add(_h);if(miss<.0005)break;
    }
    return miss;
  }
  dispose(){this.root.removeFromParent();this.root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});this.skin.dispose();this.cloth.dispose();}
}
const _x=new THREE.Vector3(),_y=new THREE.Vector3(),_z=new THREE.Vector3(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_up=new THREE.Vector3(0,1,0),_down=new THREE.Vector3(.25,-1,.2);
const [_d,_w,_p,_e,_s,_t,_h]=Array.from({length:7},()=>new THREE.Vector3());

/** The player's badge. scars: how many times it has been scraped. The name row was never clear. */
export function ownBadge(scars=1,{near=false}={}){
  const w=128,h=84,bytes=new Uint8Array(w*h*4);let seed=17+scars*7;const next=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let c=[222,219,206];const n=((x*37+y*91)%13)/13*7;
    if(y<16)c=[47,88,75];else if(y>26&&y<44&&x>42&&x<118)c=[196,193,180];else if(y>52&&y<56&&x>42&&x<96)c=[150,152,142];else if(x>8&&x<34&&y>24&&y<62)c=[168,172,160];
    if(x<2||y<2||x>w-3||y>h-3)c=[112,118,112];
    bytes.set([c[0]-n,c[1]-n,c[2]-n,255],(y*w+x)*4);
  }
  // Every meeting leaves one long cut across the row where the name should be, and small ones round it.
  for(let k=0;k<Math.min(6,scars);k++){
    const y0=27+next()*14,slope=-.10+next()*.22,x0=36+next()*10,length=60+next()*22;
    for(let i=0;i<length;i++)for(let j=-2;j<=2;j++){const x=Math.round(x0+i),y=Math.round(y0+i*slope+j+Math.sin(i*.5)*.4);if(x<2||x>w-3||y<17||y>h-3)continue;const deep=j===0?[92,88,78]:Math.abs(j)===1?[140,136,124]:[238,236,226];if(Math.abs(j)<2||next()>.55)bytes.set([...deep,255],(y*w+x)*4);}
  }
  const map=new THREE.DataTexture(bytes,w,h);map.colorSpace=THREE.SRGBColorSpace;map.flipY=true;map.magFilter=map.minFilter=THREE.LinearFilter;map.needsUpdate=true;
  const set=new THREE.Group();set.name='OwnBadge';const dim=1;
  const card=new THREE.Mesh(new THREE.BoxGeometry(.092,.060,.0024),[0,1,2,3,4,5].map(i=>i===4?new THREE.MeshStandardMaterial({map,color:new THREE.Color(dim,dim,dim),roughness:.42}):new THREE.MeshStandardMaterial({color:new THREE.Color(.72*dim,.71*dim,.66*dim),roughness:.5})));card.name='OwnBadge_Card';set.add(card);
  const clip=new THREE.Mesh(new THREE.BoxGeometry(.020,.022,.007),new THREE.MeshStandardMaterial({color:new THREE.Color(.45*dim,.47*dim,.46*dim),metalness:.6,roughness:.35}));clip.position.set(0,.036,-.001);set.add(clip);
  if(near)set.traverse(o=>{if(o.isMesh){o.raycast=()=>{};o.frustumCulled=false;}});
  set.userData.dispose=()=>{map.dispose();set.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material))m.dispose();}});set.removeFromParent();};
  return set;
}
