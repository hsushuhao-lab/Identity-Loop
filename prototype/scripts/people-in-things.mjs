// How far somebody's body is inside of a thing: a table, a chair, a machine. For every point of the skin (the model as it is bent now) the
// surfaces above and below it are counted: more undersides than tops over it means that it is within something solid.
import * as THREE from 'three';
const V=THREE.Vector3,a=new V(),b=new V(),c=new V(),e1=new V(),e2=new V(),n=new V(),q=new V(),t=new V();
const seen=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};
/** Triangles of everything still, near `box`: [ax,ay,az, …] in the world, with the name of what they belong to. */
export function thingsNear(scene,box,skip){
  const list=[],at=new THREE.Box3();
  scene.traverse(o=>{
    if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes?.position||!seen(o)||skip(o))return;const mats=[o.material].flat();if(mats.every(m=>!m||m.visible===false||m.transparent&&m.opacity<.05))return;
    o.geometry.boundingBox||o.geometry.computeBoundingBox();
    const each=matrix=>{
      at.copy(o.geometry.boundingBox).applyMatrix4(matrix);if(!at.intersectsBox(box))return;
      const p=o.geometry.attributes.position,ix=o.geometry.index,count=ix?ix.count:p.count,flip=matrix.determinant()<0;let who='';for(let k=o;k&&!who;k=k.parent)who=k.name;
      for(let i=0;i<count;i+=3){
        const v=[0,1,2].map(k=>new V().fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(matrix));if(flip)v.reverse();
        if(Math.max(v[0].x,v[1].x,v[2].x)<box.min.x||Math.min(v[0].x,v[1].x,v[2].x)>box.max.x||Math.max(v[0].z,v[1].z,v[2].z)<box.min.z||Math.min(v[0].z,v[1].z,v[2].z)>box.max.z||Math.max(v[0].y,v[1].y,v[2].y)<box.min.y)continue;
        list.push({v,who});
      }
    };
    if(o.isInstancedMesh){const m=new THREE.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);each(m.premultiply(o.matrixWorld));}}else each(o.matrixWorld);
  });
  return list;
}
/** {inside, up, down, who}: how far it is to the way out above and below the point, or null when it is in the open. */
export function column(p,tris){
  let wind=0,up=9,down=9,who='';
  for(const one of tris){
    const [A,B,C]=one.v;
    if(p.x<Math.min(A.x,B.x,C.x)||p.x>Math.max(A.x,B.x,C.x)||p.z<Math.min(A.z,B.z,C.z)||p.z>Math.max(A.z,B.z,C.z))continue;
    const d=(B.z-C.z)*(A.x-C.x)+(C.x-B.x)*(A.z-C.z);if(Math.abs(d)<1e-10)continue;
    const u=((B.z-C.z)*(p.x-C.x)+(C.x-B.x)*(p.z-C.z))/d,v=((C.z-A.z)*(p.x-C.x)+(A.x-C.x)*(p.z-C.z))/d,w=1-u-v;if(u<0||v<0||w<0)continue;
    const y=u*A.y+v*B.y+w*C.y,top=d<0?1:-1; // a face that looks up, or one that looks down
    if(y>p.y){wind+=top;if(y-p.y<up&&top>0){up=y-p.y;who=one.who;}}else if(top<0&&p.y-y<down)down=p.y-y;
  }
  // With nothing under it, it is below something that has no underside, not inside of it.
  return wind>0&&down<9?{up,down,who}:null;
}
/** A line that runs down a seam may count a face twice, or not at all: three lines a few millimetres apart have to agree. */
const beside=new V();function within(p,tris){const one=column(p,tris);if(!one)return null;for(const [x,z] of [[.0023,.0011],[-.0013,.0027]])if(!column(beside.set(p.x+x,p.y,p.z+z),tris))return null;return one;}
/** The points of a figure's skin as it is now, thinned. */
export function skinPoints(root,step=3){
  const list=[];root.traverse(o=>{
    if(!o.isSkinnedMesh||!seen(o)||/Eyes|Lash|Hair/.test(o.material?.name||''))return;o.skeleton.update();const p=o.geometry.attributes.position,si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight;
    for(let i=0;i<p.count;i+=step){const v=new V().fromBufferAttribute(p,i);o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld);let k=0,m=-1;for(let j=0;j<4;j++)if(sw.getComponent(i,j)>m){m=sw.getComponent(i,j);k=si.getComponent(i,j);}list.push({p:v,bone:o.skeleton.bones[k].name,mat:o.material.name});}
  });
  return list;
}
/** {bone group: {n, depth, who}} for one figure. depth: the shortest way out, up, down or to the side it came in from is not measured. */
export function insideOf(scene,root,{step=3,skip=()=>false}={}){
  const points=skinPoints(root,step);if(!points.length)return null;const box=new THREE.Box3().setFromPoints(points.map(one=>one.p)).expandByScalar(.01),mine=new Set();root.traverse(o=>mine.add(o));
  const tris=thingsNear(scene,box,o=>mine.has(o)||skip(o)),found={};let all=0;
  for(const {p,bone} of points){
    const hit=within(p,tris);if(!hit)continue;const depth=Math.min(hit.up,hit.down);if(depth<.004)continue;all++;
    const part=/^Thumb/.test(bone)?'thumb':/^(Digit|Wrist)/.test(bone)?'hand':/^(Elbow|Arm)/.test(bone)?'arm':/^(Leg|Knee|Foot)/.test(bone)?'leg':/Head|Neck|Jaw|Lid|Eye|Mask/.test(bone)?'head':'trunk',key=part+' in '+hit.who,f=found[key]||={n:0,depth:0};f.n++;f.depth=Math.max(f.depth,depth);
  }
  return {all,points:points.length,found};
}

// ---- through and through: the bones themselves, against thin things --------------------------------------------------------------
const LINES=['L','R'].flatMap(n=>[['Arm'+n,'Elbow'+n],['Elbow'+n,'Wrist'+n],['Wrist'+n,'Digit1'+n],['Digit1'+n,'Digit1'+n+'c'],['Leg'+n,'Knee'+n],['Knee'+n,'Foot'+n]]).concat([['Spine','Neck'],['Neck','Head']]);
const ray=new THREE.Ray(),hit=new V();
/** [{line:'ElbowL-WristL', who}] every bone that goes through a surface. */
export function bonesThrough(scene,root,{skip=()=>false}={}){
  const at={},mine=new Set(),box=new THREE.Box3();root.traverse(o=>{mine.add(o);if(o.isBone){at[o.name]=o.getWorldPosition(new V());box.expandByPoint(at[o.name]);}});if(!at.Hips)return null;
  const tris=thingsNear(scene,box.expandByScalar(.02),o=>mine.has(o)||skip(o)),out=[];
  for(const [from,to] of LINES){if(!at[from]||!at[to])continue;const d=at[to].clone().sub(at[from]),far=d.length();ray.set(at[from],d.normalize());const who=new Set();
    for(const one of tris)if(ray.intersectTriangle(...one.v,false,hit)&&hit.distanceTo(at[from])<far)who.add(one.who);for(const w of who)out.push({line:from+'-'+to,who:w});}
  return out;
}
