// Number seventeen (story/Xiaoman.js), all of her, for the frights that come up to the player: barefoot, in a gown of the children's ward, a hundred and
// eighteen centimetres. Modelled in Blender in five ways of keeping still (scripts/blender-people/child_dress.py); the
// head is the one of the shadow that runs (ShadowHead.js). Nobody ever sees her move: the light goes, and when it is
// back she stands nearer, and otherwise. What she leaves are the prints of wet feet, and they stay.
import * as THREE from 'three';
import {fetchedRemaster,preloadRemaster} from './RemasterAsset.js';
import {HEAD,turnEyes} from './ShadowHead.js';

export const BODY='person-xiaoman-body';
/** still: arms hanging. step: caught in a step. reach: wants to be lifted. held: is. wave: from far off. */
export const WAYS=Object.freeze(['still','step','reach','held','wave']);
export const TALL=1.18;
const noHit=()=>{},{clamp}=THREE.MathUtils;
// The hair's picture says how much each hair shines, not how light it is. The rest is a shade darker than it was painted: the
// lamp in the player's hand is near and strong, and a face without a shadow in it is a mask.
const TINT={Child_Hair:.17,Child_Gown:.60,Child_Limbs:.66,Child_Skin:.70,Child_Teeth:.62,Child_Eyes:.80};

/** Brings her in, long before she is wanted; a slow line may take its time. Never rejects. */
export const prepareChild=()=>preloadRemaster([HEAD,BODY],180000);
export const childReady=()=>!!(fetchedRemaster(HEAD)&&fetchedRemaster(BODY));

// Of the head only what is above the jaw: the neck is the body's own here, and bends.
const above=new WeakMap();
function aboveJaw(geometry){
  if(above.has(geometry))return above.get(geometry);
  const p=geometry.attributes.position,from=geometry.index,index=[];
  for(let i=0;i<from.count;i+=3){const a=from.getX(i),b=from.getX(i+1),c=from.getX(i+2);if(Math.max(p.getY(a),p.getY(b),p.getY(c))>-.0935)index.push(a,b,c);}
  const cut=new THREE.BufferGeometry();for(const [name,a] of Object.entries(geometry.attributes))cut.setAttribute(name,a);
  cut.setIndex(index);cut.computeBoundingSphere();cut.userData.sharedAsset=true;above.set(geometry,cut);return cut;
}

export class ChildFigure{
  /** Both scenes as RemasterAsset gives them. Shapes and pictures are shared by every one of her; the materials are her own. */
  constructor(head,body){
    this.root=new THREE.Group();this.root.name='Child';this.eyes=[];this.materials=new Map();
    const dress=body.clone(true),face=head.clone(true);this.root.add(dress);
    this.ways=new Map(WAYS.map(way=>[way,dress.getObjectByName('Child_'+way)]));
    this.face=new THREE.Group();this.face.name='ChildHead';this.face.add(face);
    for(const part of [dress,face])part.traverse(node=>{
      if(!node.isMesh)return;
      let m=this.materials.get(node.material);
      if(!m){
        m=node.material.clone();m.emissiveMap=m.map;m.emissive.setScalar(0);
        m.color.setScalar(m.userData.tint=TINT[m.name]??1);
        this.materials.set(node.material,m);
      }
      node.material=m;node.raycast=noHit;node.castShadow=node.receiveShadow=false;
      if(node.name==='Child_Skin')node.geometry=aboveJaw(node.geometry);
      if(/Eye[LR]$/.test(node.name))this.eyes.push(node);
    });
    this.stand('still');
  }
  stand(way){
    for(const [name,group] of this.ways)group.visible=name===way;
    const place=this.ways.get(way).getObjectByName('Head_'+way);place.add(this.face);this.nod(0);this.way=way;this.size=place.scale.x;return this;
  }
  /** Metres from the floor to the middle between her eyes, the way she stands now. */
  get eyeHeight(){return this.face.parent.position.y;}
  /** 1: a pale shape at the dark end of a hall. 0: only what the lamps give her. */
  glow(level){const k=clamp(level,0,1);for(const m of this.materials.values())m.emissive.setScalar(k*(m.name==='Child_Hair'?.02:m.name==='Child_Gown'?.25:.21));}
  /** Darker, for when the lamp in the player's hand is a span away from her: 1 as she is. */
  shade(k){for(const m of this.materials.values())m.color.setScalar(m.userData.tint*(m.name==='Child_Skin'?Math.sqrt(k):k));}
  /** The head bent back, in radians, for when all of her leans: her face stays where it is looked at. */
  nod(back){this.face.rotation.x=-back;}
  /** Both eyes on a place in the world. */
  watch(target){this.root.updateWorldMatrix(true,true);turnEyes(this.eyes,target);}
}
/** Her, if she has been brought in; otherwise nothing, and the fright does not take place. */
export function takeChild(){const head=fetchedRemaster(HEAD),body=fetchedRemaster(BODY);return head&&body?new ChildFigure(head.scene,body.scene):null;}

// ---- wet feet
let sole;
function soleMap(){
  if(sole!==undefined)return sole;
  sole=null;const canvas=globalThis.document?.createElement?.('canvas'),W=96,H=192;if(!canvas)return sole;
  canvas.width=W;canvas.height=H;const c=canvas.getContext?.('2d');if(!c?.ellipse||!c.fill)return sole;
  // A left foot, toes up, the big toe on the right: heel, the outer edge, the ball and five toes. Water with soot in it: a
  // dark shine round the whole of it, or it would be lost among the flecks of the floor, and along one rim the light of the lamp.
  const blots=[[49,143,14,18,0],[41,112,11,28,.05],[47,80,21,17,-.28],[38,90,13,17,.1],...[[63,46,8.4],[50,42,5.6],[40.5,46,5],[32,52,4.7],[25,60.5,4.3]].map(([x,y,r])=>[x,y,r,r*1.2,.1])];
  const all=(grow,dx=0,dy=0)=>{for(const [x,y,rx,ry,turn] of blots){c.beginPath();c.ellipse(x+dx,y+dy,Math.max(.5,rx+grow),Math.max(.5,ry+grow),turn,0,Math.PI*2);c.fill();}};
  c.clearRect(0,0,W,H);c.fillStyle='rgba(6,10,11,.085)';for(let k=0;k<7;k++)all(15-k*2.1,1.5*Math.sin(k*2.4),2*Math.cos(k*1.9));
  c.fillStyle='rgba(182,206,206,.70)';all(1.1,-1.1,-1.3);c.fillStyle='#050808';all(0);
  c.globalCompositeOperation='destination-out';for(const [x,y,rx,ry] of [[49,144,7,10],[47,81,12,9]])for(let k=1;k<=3;k++){c.fillStyle='rgba(0,0,0,.08)';c.beginPath();c.ellipse(x,y,rx*k/3,ry*k/3,0,0,Math.PI*2);c.fill();}
  c.globalCompositeOperation='source-over';
  // What dripped on the way.
  for(const [x,y,r] of [[80,30,2.6],[14,24,1.8],[84,150,2],[10,130,2.4],[76,176,1.5]]){c.fillStyle='rgba(182,206,206,.6)';c.beginPath();c.ellipse(x-.7,y-.8,r+.7,r+.7,0,0,Math.PI*2);c.fill();c.fillStyle='#070b0b';c.beginPath();c.ellipse(x,y,r,r,0,0,Math.PI*2);c.fill();}
  sole=new THREE.CanvasTexture(canvas);sole.colorSpace=THREE.SRGBColorSpace;sole.userData={sharedAsset:true};return sole;
}
const wet=()=>new THREE.MeshBasicMaterial({map:soleMap(),color:soleMap()?0xffffff:0x050808,transparent:true,opacity:.90,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
/** Prints as one mesh. feet: [{x,z,yaw,left}], in the order they were made; `show(n)` lets the first n be seen. */
export function prints(feet,y=0,size=1){
  const P=[],U=[],I=[],w=.069*size,h=.138*size;
  feet.forEach(({x,z,yaw,left},i)=>{
    const c=Math.cos(yaw),s=Math.sin(yaw);
    for(const [a,b,u,v] of [[-w,-h,0,0],[w,-h,1,0],[w,h,1,1],[-w,h,0,1]]){P.push(x+a*c+b*s,y,z-a*s+b*c);U.push(left?1-u:u,v);} // toes along +Z
    const k=i*4;I.push(k,k+2,k+1,k,k+3,k+2);
  });
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(I);g.computeBoundingSphere();
  const m=new THREE.Mesh(g,wet());m.name='WetPrints';m.raycast=noHit;m.renderOrder=1;m.castShadow=m.receiveShadow=false;
  m.show=n=>g.setDrawRange(0,Math.max(0,Math.min(feet.length,n))*6);return m;
}
/** The way from one place to another on bare feet, and both feet side by side where it ends. Each foot turned a little in. */
export function walk(from,to,stride=.40){
  const dx=to.x-from.x,dz=to.z-from.z,far=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),n=Math.max(1,Math.round(far/stride)),feet=[],side=(t,left)=>{const a=(left?1:-1)*.055;return {x:from.x+dx*t+Math.cos(yaw)*a,z:from.z+dz*t-Math.sin(yaw)*a,yaw:yaw+(left?-1:1)*.12,left};};
  for(let i=0;i<n;i++)feet.push(side(i/n,i%2===0));feet.push(side(1,true),side(1,false));return feet;
}
/** Leaves them on the floor for as long as it stands. Those of the time before have dried by then. */
export function leavePrints(zone,mesh){dryPrints(zone);zone.zoneGroup.add(mesh);zone.wetPrints=mesh;return mesh;}
export function dryPrints(zone){const old=zone.wetPrints;if(!old)return;old.removeFromParent();old.geometry.dispose();old.material.dispose();zone.wetPrints=null;}
