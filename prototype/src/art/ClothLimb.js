import * as THREE from 'three';

// A sleeve or a trouser leg in one piece over a joint. The cloth is bent on the processor
// each time the joint moves: it bunches on the inside of the bend, pulls smooth over the
// outside, and hangs from the underside of a limb that is not held upright.

const {smoothstep}=THREE.MathUtils;
const bell=(t,w)=>Math.exp(-((t/w)**2));
const _q=new THREE.Quaternion(),_g=new THREE.Vector3(),_h=new THREE.Vector3();

export class ClothLimb{
  /**
   * limb: the group at the upper joint. joint: the group at the lower one, `length` below it.
   * rings: [distance down, half width, half depth, forward offset]. inside: +1 when the limb folds
   * towards -Z (an elbow), -1 towards +Z (a knee). root: how far down it is still held by the body.
   */
  constructor({limb,joint,length,rings,material,name,inside=1,root=0,segments=18,sag=.010,bunch=.010,seed=1,tint=null,folds=1,shape=null}){
    Object.assign(this,{limb,joint,length,rings,inside,root,segments,sag,bunch});
    const n=rings.length*segments,rest=this.rest=new Float32Array(n*3),out=this.out=new Float32Array(n*3),color=new Float32Array(n*3),uv=new Float32Array(n*2),index=[];
    this.end=rings.at(-1)[0];
    rings.forEach(([s,w,d,z=0],r)=>{
      const u=(s-rings[0][0])/(this.end-rings[0][0]);
      for(let i=0;i<segments;i++){
        const a=i/segments*Math.PI*2,sn=Math.sin(a),cs=Math.cos(a),k=(r*segments+i)*3;
        // Long folds that wander round the limb, and short ones where the cloth stands on the cuff.
        const fold=folds*(.0026*Math.sin(a*2+s*21+seed)+.0016*Math.sin(a*5-s*34+seed*2.3)+.0034*bell(this.end-s-.03,.035)*Math.sin(s*150+a*1.5+seed));
        rest[k]=sn*(w+fold);rest[k+1]=-s;rest[k+2]=cs*(d+fold)+z;
        // Skin has no folds, but muscle, bone and torn edges: shape(a, s, point) moves the point.
        if(shape){_g.set(rest[k],rest[k+1],rest[k+2]);shape(a,s,_g);rest[k]=_g.x;rest[k+1]=_g.y;rest[k+2]=_g.z;}
        const shade=tint?tint(u,a,s):[1,1,1],crease=1-folds*(.05*Math.max(0,Math.sin(a*2+s*21+seed+1.2))+.05*Math.max(0,Math.sin(a*5-s*34+seed*2.3+1)));
        for(let j=0;j<3;j++)color[k+j]=shade[j]*crease;
        uv[(r*segments+i)*2]=i/segments*2;uv[(r*segments+i)*2+1]=s*6;
      }
    });
    for(let r=0;r<rings.length-1;r++)for(let i=0;i<segments;i++){
      const a=r*segments+i,b=r*segments+(i+1)%segments,c=a+segments,d=b+segments;index.push(a,c,b,b,c,d);
    }
    const geometry=this.geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(out,3));geometry.setAttribute('color',new THREE.BufferAttribute(color,3));geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    geometry.setIndex(index);
    geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,-length,0),this.end+.12);
    this.mesh=new THREE.Mesh(geometry,material);this.mesh.name=name;this.mesh.castShadow=this.mesh.receiveShadow=true;
    limb.add(this.mesh);this.update();
  }
  /** down: which way the ground is, in the metres of the limb's parent. */
  update(down=null){
    const {limb,joint,length,rest,out,inside,root}=this;
    _q.copy(limb.quaternion).invert();const e=_q;
    const x=e.x,y=e.y,z=e.z,w=e.w;
    // The body's own frame seen from the limb, for the cloth near the shoulder or the hip.
    const m=[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y),2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x),2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)];
    const flex=joint.rotation.x,c=Math.cos(flex),s=Math.sin(flex),bend=Math.abs(flex);
    _g.set(0,-1,0);if(down)_g.copy(down);_g.applyQuaternion(e);
    // and gravity in the frame of the lower half
    _h.set(_g.x,_g.y*c+_g.z*s,-_g.y*s+_g.z*c);
    const lieUp=Math.sqrt(Math.max(0,1-_g.y*_g.y)),lieLow=Math.sqrt(Math.max(0,1-_h.y*_h.y));
    for(let i=0;i<rest.length;i+=3){
      const px=rest[i],py=rest[i+1],pz=rest[i+2],d=-py;
      const low=smoothstep(d,length-.042,length+.042),r=Math.hypot(px,pz)||1e-4,nx=px/r,nz=pz/r;
      const front=-nz*inside,near=bell(d-length,.075);
      // Folds across the inside of the bend; the outside is drawn tight and a little flat.
      const fold=bend*this.bunch*(Math.max(0,front)*near*(.55+.75*Math.cos((d-length)*225+nx*1.4))-.28*Math.max(0,-front)*near);
      const gx=low>.5?_h.x:_g.x,gz=low>.5?_h.z:_g.z,lie=low>.5?lieLow:lieUp;
      const hang=this.sag*lie*Math.max(0,nx*gx+nz*gz)*smoothstep(d,.0,.10)*(1-.55*smoothstep(d,this.end-.05,this.end));
      const ax=px+nx*fold+gx*hang,az=pz+nz*fold+gz*hang,ay=py;
      // the lower half turns about the joint
      const ly=ay+length,bx=ax,by=ly*c-az*s-length,bz=ly*s+az*c;
      let X=ax+(bx-ax)*low,Y=ay+(by-ay)*low,Z=az+(bz-az)*low;
      if(root>0&&d<root){
        const k=1-smoothstep(d,-.03,root);
        const tx=m[0]*ax+m[3]*ay+m[6]*az,ty=m[1]*ax+m[4]*ay+m[7]*az,tz=m[2]*ax+m[5]*ay+m[8]*az;
        X+=(tx-X)*k;Y+=(ty-Y)*k;Z+=(tz-Z)*k;
      }
      out[i]=X;out[i+1]=Y;out[i+2]=Z;
    }
    this.geometry.attributes.position.needsUpdate=true;
    this.geometry.computeVertexNormals();
  }
}
