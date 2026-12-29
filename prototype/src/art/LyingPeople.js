// LyingPeople.js - whoever lies in a bed is one of the people made in Blender (scripts/blender-people), like everybody who stands
// beside it. Nothing is brought in for them: they are the same models, taken apart once into a head, a chest and an arm, laid on
// their backs, their eyes shut, and coloured a little differently from bed to bed. Four faces nobody knows by name, two of them
// seen without the mask their standing copies wear, and the striped shirt of the house over all the men.
//
// Head and chest stay in one piece with two joints left in the neck, so that a ward can turn a head without tearing it off; the
// arm is one of its own. Each takes the place of the one that was drawn before it (OpenWard.js: head, torso, arm). Until the
// models have come the bed is made and empty of a face; if they never come, the drawn one is put there. All that keeps still in
// one room is joined, one mesh for each finish.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {fetchedRemaster,preloadRemaster,takeRemaster} from './RemasterAsset.js';

const {smoothstep}=THREE.MathUtils;
/** Who can lie here. bare: his mask is off, and the face under it is not to be darker for that. crown: the scalp under a cap that is not worn in bed is painted as hair. shirt: whose cloth he has on. */
const MODELS={
  man:{key:'person-visitorm',bare:true,shirt:'person-grandpa'},
  woman:{key:'person-visitorf',bare:true},
  youth:{key:'person-crewm',bare:true,shirt:'person-grandpa',crown:true},
  girl:{key:'person-crewf',bare:true,crown:true},
  elder:{key:'person-grandpa'},
  granny:{key:'person-grandma'},
  // Those the story knows. They keep the face they have when they stand.
  monitor:{key:'person-monitor',body:'person-visitorm',shirt:'person-grandpa'},
  thin:{key:'person-sleeper',body:'person-visitorm',shirt:'person-grandpa'},
  // In 409 nobody has given him the striped one: a plain shirt over a body without a tie, like the sleeves the films show.
  resident:{key:'person-resident',body:'person-visitorm',cloth:[.74,.90,.84]}
};
const ANYBODY=['man','youth','woman','man','girl'];
const PALE=[[1.04,1.03,1.02],[.94,.90,.88],[1.06,1.05,1.05],[.86,.80,.77],[.98,.95,.92]],GREY=[2.5,2.45,2.35],PLAIN=[1,1,1];
const SHEETS=[[.86,.95,.98],[.95,.98,.90],[.92,.90,.96]];

/** What one bed asks for: a look from 0 to 4, old, long hair, cap, mask; or somebody by name. */
export function lookOf({who,look=0,old=false,long=false,cap=false,mask=false,n=0}={}){
  const kind=who||(cap?(long?'girl':'youth'):old?(long||look===2?'granny':'elder'):long?'girl':ANYBODY[look%5]),model=MODELS[kind];
  return {kind,key:model.key,shirt:model.shirt,body:model.body,crown:model.crown,bare:model.bare,skin:who?PLAIN:PALE[look%5],hair:!old&&kind==='man'&&look===3?GREY:PLAIN,cloth:model.cloth?model.cloth:model.shirt==='person-grandpa'||kind==='elder'?SHEETS[n%3]:kind==='granny'?[.95,.95,1]:[[.78,.94,.92],[.92,.88,.96],[.84,.92,1]][n%3],cap,mask};
}
export const keysOf=looks=>[...new Set(looks.flatMap(one=>[one.key,one.shirt,one.body].filter(Boolean)))];

// ---- one model, read once -------------------------------------------------------------------------------------------
const read=new Map(),finish=new Map(),pieces=new Map();
const HEAD=/^(Head|Neck|Jaw|Eye|Lid|Mask)/;
/**
 * The picture on a model for the bed. A large one at half its size: here it is seen from a step away. And under the chin, where nobody
 * looks as long as a man stands, the pictures have a black seam: it takes the colour of the skin around it.
 */
function pictureOf(key,part,map){
  const image=map?.image,w=image?.width||0;if(!w||typeof document==='undefined'||w<=1024&&part!=='Skin')return map;
  const size=Math.min(1024,w),canvas=document.createElement('canvas');canvas.width=canvas.height=size;const c=canvas.getContext('2d',{willReadFrequently:part==='Skin'});c.drawImage(image,0,0,size,size);
  if(part==='Skin'){
    const {model,eyes}=modelOf(key),mask=document.createElement('canvas');mask.width=mask.height=size;const m=mask.getContext('2d',{willReadFrequently:true});m.fillStyle='#fff';m.strokeStyle='#fff';m.lineWidth=3;let box=[size,size,0,0];
    model.traverse(mesh=>{
      if(!mesh.isSkinnedMesh||mesh.material.name!=='Person_Skin')return;const {position:P,normal:N,uv:U}=mesh.geometry.attributes,index=mesh.geometry.index;
      const under=k=>{v.fromBufferAttribute(P,k).applyMatrix4(mesh.bindMatrix);return v.y<eyes.y-.082&&v.y>eyes.y-.205&&Math.abs(v.x)<.085&&N.getY(k)<.05;};
      for(let i=0;i<index.count;i+=3){const t=[0,1,2].map(j=>index.getX(i+j));if(!t.every(under))continue;m.beginPath();for(const k of t){const x=U.getX(k)*size,y=U.getY(k)*size;m.lineTo(x,y);box=[Math.min(box[0],x),Math.min(box[1],y),Math.max(box[2],x),Math.max(box[3],y)];}m.closePath();m.fill();m.stroke();}
    });
    const [x0,y0]=[Math.max(0,Math.floor(box[0])-3),Math.max(0,Math.floor(box[1])-3)],bw=Math.min(size-x0,Math.ceil(box[2]-box[0])+6),bh=Math.min(size-y0,Math.ceil(box[3]-box[1])+6);
    if(bw>4&&bh>4){
      const skin=c.getImageData(x0,y0,bw,bh),on=m.getImageData(x0,y0,bw,bh).data,d=skin.data,light=i=>d[i]*.3+d[i+1]*.59+d[i+2]*.11,all=[];for(let i=0;i<d.length;i+=4)if(on[i+3]>90)all.push(light(i));
      all.sort((p,q)=>p-q);const usual=all[Math.floor(all.length*.7)]||0;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4)if(on[i+3]>90&&light(i)>usual*.82&&light(i)<usual*1.15){r+=d[i];g+=d[i+1];b+=d[i+2];n++;}
      if(n){r/=n;g/=n;b/=n;for(let i=0;i<d.length;i+=4){if(on[i+3]<40)continue;const k=1-smoothstep(light(i),usual*.55,usual*.85);d[i]+=(r*.92-d[i])*k;d[i+1]+=(g*.92-d[i+1])*k;d[i+2]+=(b*.92-d[i+2])*k;}c.putImageData(skin,x0,y0);}
    }
  }
  const small=new THREE.CanvasTexture(canvas);small.colorSpace=map.colorSpace;small.flipY=map.flipY;small.wrapS=map.wrapS;small.wrapT=map.wrapT;small.anisotropy=4;small.userData.sharedAsset=true;return small;
}
function finishOf(key,part){
  const id=/^Band/.test(part)?part:key+'/'+part;if(finish.has(id))return finish.get(id);
  if(/^Band/.test(part)){const band=new THREE.MeshStandardMaterial({color:+part.slice(4),roughness:.8,side:THREE.DoubleSide});band.color.multiplyScalar(.78);band.userData.sharedAsset=true;finish.set(id,band);return band;}
  let from=null;fetchedRemaster(key).scene.traverse(o=>{if(o.isMesh&&o.material.name==='Person_'+part)from=o.material;});
  const mat=from.clone();mat.name='Lying/'+id;mat.vertexColors=true;mat.map=pictureOf(key,part,from.map);mat.map&&(mat.map.userData.sharedAsset=true);
  mat.bumpMap=/Hair|Eyes/.test(part)?null:mat.map;mat.bumpScale=.8;mat.emissiveMap=mat.map;mat.emissive.setScalar(part==='Eyes'?.05:.10);mat.userData={...mat.userData,sharedAsset:true};
  finish.set(id,mat);return mat;
}
/** The points of a model as it stands, the bones they hang on, and where its eyes and shoulders are. */
function modelOf(key){
  if(read.has(key))return read.get(key);
  const holder=new THREE.Group();let model=null;takeRemaster(holder,key,m=>{model=m;});if(!model)return null;
  const bone={};model.traverse(o=>{if(o.isBone)bone[o.name]=o;});holder.updateMatrixWorld(true);
  const at=name=>new THREE.Vector3().setFromMatrixPosition(bone[name].matrixWorld),eyes=at('EyeL').add(at('EyeR')).multiplyScalar(.5);
  const side=at('ArmL').x>0?1:-1,made={key,holder,model,bone,eyes,shoulder:{1:at(side>0?'ArmL':'ArmR'),[-1]:at(side>0?'ArmR':'ArmL')},name:{1:side>0?'L':'R',[-1]:side>0?'R':'L'},rest:Object.fromEntries(Object.entries(bone).map(([n,b])=>[n,b.quaternion.clone()]))};
  read.set(key,made);return made;
}
const v=new THREE.Vector3(),nrm=new THREE.Vector3(),m4=new THREE.Matrix4(),sum=new THREE.Matrix4(),m3=new THREE.Matrix3(),e=new THREE.Euler();
/** Takes the triangles `keep` wants out of the model as its bones stand now, laid down by `place`. */
function cut(made,{keep,place,colour,joints=null}){
  const out={};
  made.model.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return;const part=mesh.material.name.replace('Person_','');
    const g=mesh.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,I=g.attributes.skinIndex,W=g.attributes.skinWeight,{bones,boneInverses}=mesh.skeleton,index=g.index;
    const held=new Float32Array(P.count),names=bones.map(b=>b.name),posed=bones.map((b,i)=>new THREE.Matrix4().multiplyMatrices(b.matrixWorld,boneInverses[i])),flat=new THREE.Vector3(),stand=[];
    for(let i=0;i<P.count;i++){let share=0;for(let k=0;k<4;k++){const w=W.getComponent(i,k);if(w&&keep.bone(names[I.getComponent(i,k)]))share+=w;}held[i]=share;}
    const wanted=[],used=new Map();
    for(let i=0;i<index.count;i+=3){
      const t=[index.getX(i),index.getX(i+1),index.getX(i+2)];if(Math.max(...t.map(k=>held[k]))<(keep.share??.5))continue;
      if(keep.back&&t.every(k=>N.getZ(k)<-.30&&keep.back(k,names,I,W)))continue;
      if(keep.at){let ok=false;for(const k of t){flat.fromBufferAttribute(P,k).applyMatrix4(mesh.bindMatrix);if(keep.at(flat,part)){ok=true;break;}}if(!ok)continue;}
      wanted.push(...t);
    }
    if(!wanted.length)return;
    const position=[],normal=[],uv=[],color=[],list=[],skin=[],share=[];
    for(const k of wanted){
      let n=used.get(k);
      if(n===undefined){
        n=used.size;used.set(k,n);flat.fromBufferAttribute(P,k).applyMatrix4(mesh.bindMatrix);
        sum.elements.fill(0);let total=0;for(let j=0;j<4;j++){const w=W.getComponent(k,j);if(!w)continue;total+=w;m4.copy(posed[I.getComponent(k,j)]);for(let q=0;q<16;q++)sum.elements[q]+=m4.elements[q]*w;}
        if(total&&Math.abs(total-1)>1e-3)for(let q=0;q<16;q++)sum.elements[q]/=total;
        v.copy(flat).applyMatrix4(sum);nrm.fromBufferAttribute(N,k).applyMatrix3(m3.setFromMatrix4(sum)).normalize();
        let hung=0,head=0;if(joints)for(let j=0;j<4;j++){const w=W.getComponent(k,j),b=names[I.getComponent(k,j)];if(b==='Neck')hung+=w;else if(HEAD.test(b))head+=w;}
        const [x,y,z]=place(v,flat,1-hung-head);if(joints){skin.push(0,1,2,0);share.push(1-hung-head,hung,head,0);}position.push(x,y,z);normal.push(nrm.x,nrm.z,-nrm.y);uv.push(U.getX(k),U.getY(k));color.push(...colour(part,flat));
      }
      list.push(n);
    }
    const made2=new THREE.BufferGeometry();made2.setAttribute('position',new THREE.Float32BufferAttribute(position,3));made2.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));made2.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));made2.setAttribute('color',new THREE.Float32BufferAttribute(color,3));made2.setIndex(list);
    if(joints){made2.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skin,4));made2.setAttribute('skinWeight',new THREE.Float32BufferAttribute(share,4));}
    made2.userData.sharedAsset=true;(out[part]??=[]).push(made2);
  });
  return Object.entries(out).map(([part,all])=>({part,geometry:all.length>1?Object.assign(mergeGeometries(all),{userData:{sharedAsset:true}}):all[0]}));
}
const stand=made=>{for(const [n,q] of Object.entries(made.rest))made.bone[n].quaternion.copy(q);};
const turn=(bone,x,y,z)=>bone.quaternion.multiply(new THREE.Quaternion().setFromEuler(e.set(x,y,z)));

const BUILD={
  /** Head and chest, down to where the blanket has them, face up, the crown towards -z, the back a little in the mattress. lids: 1 shut. */
  bust(made,look,{lids=1,only=''}={}){
    if(look.body){
      const head=BUILD.bust(made,{...look,body:null},{lids,only:'head'}),chest=BUILD.bust(modelOf(look.body),{...look,body:null,mask:false,cap:false},{only:'chest'});
      return Object.assign([...head,...chest.map(one=>({...one,from:look.body}))],{neck:head.neck,head:head.head});
    }
    stand(made);for(const s of ['L','R']){turn(made.bone['Lid'+s],.75*lids,0,0);turn(made.bone['LidLow'+s],-.75*lids,0,0);}made.holder.updateMatrixWorld(true);
    const {x:ex,y:ey,z:ez}=made.eyes,y0=(made.shoulder[1].y+made.shoulder[-1].y)/2,z0=made.shoulder[1].z,worn=p=>p.y>ey+.018?look.cap:look.mask;
    const lay=(p,body)=>{const z=-(p.y-y0)-.435,under=smoothstep(z,-.45,-.30);return [(p.x-ex*(1-body))*(1-.10*body*smoothstep(Math.abs(p.x),.16,.30)),(p.z-z0)*(1-.14*body)+.062-.10*under,z];};
    const joint=name=>{v.setFromMatrixPosition(made.bone[name].matrixWorld);return lay(v,0);};
    return Object.assign(cut(made,{joints:true,keep:{back:(k,names,I,W)=>{let body=0;for(let j=0;j<4;j++)if(!HEAD.test(names[I.getComponent(k,j)]))body+=W.getComponent(k,j);return body>.9;},share:only?.30:.02,bone:n=>only!=='chest'&&HEAD.test(n)||only!=='head'&&/^(Spine|Arm)/.test(n)||only==='chest'&&n==='Neck',at:(p,part)=>!(only==='head'&&/Cloth|Coat/.test(part))&&p.y>y0-(part==='Skin'?.06:.165)&&(part!=='Skin'||Math.abs(p.x)<.115||p.y>y0+.06)&&(part!=='Cloth'||p.y<y0+.085||worn(p))},place:(p,flat,body)=>lay(p,body),
      colour:(part,p)=>part==='Hair'?look.hair:part==='Cloth'?p.y<y0+.085?look.cloth:PLAIN:part!=='Skin'?PLAIN:look.crown&&!look.cap&&(p.y>ey+.062&&p.z<ez-.012-.30*Math.max(0,.115-(p.y-ey))||p.z<ez-.085&&p.y>ey-.055)?[.10,.09,.085]:look.bare&&!look.mask&&p.y<ey-.030&&p.y>ey-.150?look.skin.map(k=>k*1.32):look.skin}),{neck:joint('Neck'),head:joint('Head')});
  },
  /** One arm on the blanket, the shoulder its origin, along +z, the back of the hand up. */
  arm(made,look,{side=1,band=0,flat=false}={}){
    stand(made);const n=made.name[side],s=side;turn(made.bone['Elbow'+n],-.10,s*.75,flat?0:s*-.30);turn(made.bone['Wrist'+n],.06,s*.80,0);
    for(let k=0;k<4;k++){turn(made.bone['Digit'+k+n],.12+.05*k,0,0);turn(made.bone['Digit'+k+n+'b'],.30+.05*k,0,0);turn(made.bone['Digit'+k+n+'c'],.18,0,0);}
    made.holder.updateMatrixWorld(true);const o=made.shoulder[side],lay=p=>{const z=-(p.y-o.y);return [p.x-o.x,p.z-o.z+(flat?.004:.050)*smoothstep(z,.10,.42),z];};
    const out=cut(made,{keep:{share:.5,bone:b=>new RegExp('^(Arm|Elbow|Wrist|Digit\\d|Thumb)'+n).test(b)},place:lay,colour:part=>part==='Cloth'?look.cloth:part==='Skin'?look.skin:PLAIN});
    // A strip of paper that goes round this wrist and no other: as wide as the arm is there.
    if(band){
      const point=b=>new THREE.Vector3(...lay(new THREE.Vector3().setFromMatrixPosition(made.bone[b+n].matrixWorld))),to=point('Wrist'),way=point('Elbow').sub(to).normalize();to.addScaledVector(way,.035);
      const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),way),back=q.clone().invert(),v=new THREE.Vector3(),low=new THREE.Vector2(9,9),high=new THREE.Vector2(-9,-9);
      for(const {geometry} of out){const a=geometry.attributes.position;for(let k=0;k<a.count;k++){v.fromBufferAttribute(a,k).sub(to).applyQuaternion(back);if(Math.abs(v.y)<.014&&Math.hypot(v.x,v.z)<.06){low.set(Math.min(low.x,v.x),Math.min(low.y,v.z));high.set(Math.max(high.x,v.x),Math.max(high.y,v.z));}}}
      const g=new THREE.CylinderGeometry(1,1,.024,28,1,true);g.scale((high.x-low.x)/2+.0050,1,(high.y-low.y)/2+.0050);g.translate((high.x+low.x)/2,0,(high.y+low.y)/2);g.applyQuaternion(q);g.translate(to.x,to.y,to.z);g.userData.sharedAsset=true;out.push({part:'Band'+band,geometry:g});
    }
    return out;
  }
};
/** [{geometry, material}] of one piece, or null while its model is not here. */
export function pieceOf(kind,look,more={}){
  const id=[kind,look.kind,look.skin,look.hair,look.cloth,+look.cap,+look.mask,JSON.stringify(more)].join('|');if(pieces.has(id))return pieces.get(id);
  if(![look.key,look.shirt,look.body].filter(Boolean).every(key=>fetchedRemaster(key)))return null;
  const made=modelOf(look.key);if(!made)return null;
  const cutOut=BUILD[kind](made,look,more),list=cutOut.map(({part,geometry,from})=>({geometry,material:finishOf(part==='Cloth'&&look.shirt&&!look.cap&&!look.mask?look.shirt:from||look.key,part)}));
  list.neck=cutOut.neck;list.head=cutOut.head;pieces.set(id,list);return list;
}

// ---- the neck -------------------------------------------------------------------------------------------------------
/** The pillow lifts the head: this much at the foot of the neck, and most of it back at the top. */
const PILLOW=.34,BACK=-.27,qn=new THREE.Quaternion(),qh=new THREE.Quaternion(),order='ZYX';
/** turn: how far the head is turned from the chest, about the length of the body; nod: chin to the chest. */
const neckTurn=(turn,nod)=>{qn.setFromEuler(e.set(PILLOW,0,turn*.42,order));qh.setFromEuler(e.set(BACK+nod,0,turn*.58,order));};
/** A bust with the head turned once and for all. */
function turned(list,turn,nod){
  neckTurn(turn,nod);const pn=new THREE.Vector3(...list.neck),ph=new THREE.Vector3(...list.head),N=new THREE.Matrix4().makeRotationFromQuaternion(qn).setPosition(pn).multiply(m4.makeTranslation(-pn.x,-pn.y,-pn.z)),
    Hd=N.clone().multiply(new THREE.Matrix4().makeRotationFromQuaternion(qh).setPosition(ph).multiply(m4.makeTranslation(-ph.x,-ph.y,-ph.z)));
  return list.map(({geometry,material})=>{
    const g=geometry.clone(),P=g.attributes.position,M=g.attributes.normal,W=g.attributes.skinWeight,q=sum.elements;g.userData={};
    for(let i=0;i<P.count;i++){const n=W.getY(i),h=W.getZ(i);if(!n&&!h)continue;for(let k=0;k<16;k++)q[k]=(k%5?0:1-n-h)+N.elements[k]*n+Hd.elements[k]*h;v.fromBufferAttribute(P,i).applyMatrix4(sum);P.setXYZ(i,v.x,v.y,v.z);nrm.fromBufferAttribute(M,i).applyMatrix3(m3.setFromMatrix4(sum)).normalize();M.setXYZ(i,nrm.x,nrm.y,nrm.z);}
    g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');return {geometry:g,material};
  });
}
/** A bust whose head follows `face`, a group that the ward turns as if it were the head: its own turn is counted from the bed. */
function alive(slot,list,face){
  const neck=new THREE.Bone(),head=new THREE.Bone(),body=new THREE.Bone(),rig=new THREE.Group();neck.position.set(...list.neck);head.position.set(...list.head).sub(neck.position);neck.add(head);rig.add(body,neck);rig.updateMatrixWorld(true);
  const skeleton=new THREE.Skeleton([body,neck,head]);
  for(const {geometry,material} of list){const mesh=new THREE.SkinnedMesh(geometry,material);mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true;mesh.raycast=()=>{};rig.add(mesh);mesh.bind(skeleton,new THREE.Matrix4());}
  rig.userData.disposeArt=()=>skeleton.dispose();slot.add(rig);
  const plain=rig.updateMatrixWorld;rig.updateMatrixWorld=function(force){neckTurn(face.rotation.z-slot.rotation.z,face.rotation.x+.10);neck.quaternion.copy(qn);head.quaternion.copy(qh);plain.call(this,force);};
}

// ---- in a room ------------------------------------------------------------------------------------------------------
const ready=typeof requestAnimationFrame==='function';
const inScene=o=>{for(;o;o=o.parent)if(o.isScene)return true;return false;};
const fill=(slot,list)=>{for(const {geometry,material} of list){const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=false;mesh.receiveShadow=true;mesh.raycast=()=>{};slot.add(mesh);}};
/**
 * The people of one room. piece() gives a group at once, to be placed and turned like a drawn piece; done(root) sees that it is filled.
 * drawn: puts the drawn piece into the same group, for a hospital whose models do not come.
 */
export class LyingRoom{
  constructor(){this.slots=[];}
  piece(kind,look,more,drawn,still=true){
    const slot=new THREE.Group();slot.name='Lying_'+kind;
    if(!ready)drawn(slot);else this.slots.push({slot,kind,look,more,drawn,still});
    return slot;
  }
  /** Head and chest. Gives {chest, face}, two groups to be placed and turned like the drawn chest and head. still: the head is not turned any more. */
  bust(look,more,drawnChest,drawnHead,still=true){
    const chest=new THREE.Group(),face=new THREE.Group();chest.name='Lying_chest';face.name='Lying_face';
    if(!ready){drawnChest(chest);drawnHead(face);}else this.slots.push({slot:chest,face,kind:'bust',look,more,drawn:()=>{drawnChest(chest);drawnHead(face);},still});
    return {chest,face};
  }
  done(root,{now=false,ready:told=()=>{}}={}){
    if(!this.slots.length)return;const {slots}=this,keys=keysOf(slots.map(one=>one.look));
    const waiting=slots.slice(),work=()=>{
        if(!now&&!inScene(root))return;const end=performance.now()+(now?1e4:7);
        while(waiting.length&&performance.now()<end){const one=waiting.shift(),list=pieceOf(one.kind,one.look,one.more);if(!list){one.drawn(one.slot);one.still=false;}else if(!one.face)fill(one.slot,list);else if(one.still)fill(one.slot,turned(list,one.face.rotation.z-one.slot.rotation.z,one.face.rotation.x+.10));else alive(one.slot,list,one.face);}
        if(waiting.length)requestAnimationFrame(work);else{settle(root,slots.filter(one=>one.still).map(one=>one.slot));told();}
    };
    // A film has everything here before its first picture.
    if(now&&keys.every(key=>fetchedRemaster(key))){work();return;}
    // Two frames, so that the room itself is on the screen first.
    requestAnimationFrame(()=>requestAnimationFrame(async()=>{if(!inScene(root))return;await preloadRemaster(keys,60000);work();}));
  }
}
/** All that keeps still, one mesh for each finish. */
function settle(root,slots){
  root.updateWorldMatrix(true,true);const back=root.matrixWorld.clone().invert(),by=new Map();
  for(const slot of slots)for(const mesh of slot.children)if(mesh.isMesh){const list=by.get(mesh.material)||[];list.push(mesh);by.set(mesh.material,list);}
  for(const [material,list] of by){
    const parts=list.map(mesh=>mesh.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(back,mesh.matrixWorld))),all=mergeGeometries(parts);parts.forEach(g=>g.dispose());all.userData={};for(const mesh of list)if(!mesh.geometry.userData.sharedAsset)mesh.geometry.dispose();
    const one=new THREE.Mesh(all,material);one.name='Lying/'+material.name;one.receiveShadow=true;one.raycast=()=>{};root.add(one);for(const mesh of list)mesh.removeFromParent();
  }
}
