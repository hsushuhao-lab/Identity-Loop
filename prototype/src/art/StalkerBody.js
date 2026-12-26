import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {strokeGeometry} from './ClinicalCharacterGeometry.js';
import {ClothLimb} from './ClothLimb.js';
import {HumanHand,GRIP} from './HumanHand.js';
import {sculpt} from './WitnessFace.js';
import {comb,hairGrain} from './WitnessTailoring.js';

// The body of the other duty doctor: the same painted cloth and the same kind of face as
// the people who work here, on the joints of the common rig. A white coat worn through a
// very long night, wet at the hem; a shirt and a loosened tie under it; hair hanging into
// a face that stays in its own shadow.

const {smoothstep,lerp,clamp}=THREE.MathUtils;
const bell=(t,w)=>Math.exp(-((t/w)**2));
const TAU=Math.PI*2;

// The trunk: [height, half width, half depth, how far back]. The shoulders fall away from the
// neck, and the upper back is round: he has been bent over a desk for as long as he remembers.
const TRUNK=[[.085,.149,.106,0],[.128,.150,.108,0],[.18,.150,.107,0],[.24,.153,.107,.001],[.30,.160,.110,.003],[.355,.170,.112,.006],[.40,.182,.108,.010],
  [.430,.190,.099,.013],[.452,.182,.090,.016],[.472,.156,.082,.018],[.490,.118,.075,.016],[.508,.083,.068,.012],[.520,.070,.060,.006]];
function ring(y){
  let i=0;while(i<TRUNK.length-2&&TRUNK[i+1][0]<y)i++;
  const a=TRUNK[i],b=TRUNK[i+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1);
  return [1,2,3].map(k=>lerp(a[k],b[k],t));
}
const POWER=2.35;
/** The front of the coat at this place, for whatever is worn on it. */
export function chestDepth(x,y){const [w,d,z]=ring(y);return z-d*Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.abs(x)/w),POWER)),1/POWER);}
function around(a,w,d){ // a point on a rounded box
  const s=Math.sin(a),c=Math.cos(a),k=Math.pow(Math.pow(Math.abs(s),POWER)+Math.pow(Math.abs(c),POWER),-1/POWER);
  return [s*k*w,c*k*d];
}
// Worn cloth: grey where hands go, damp and brown along the hem.
const worn=(low,x)=>{const k=1-.16*low;return [k*(1-.20*low),k*(1-.25*low),k*(1-.34*low)].map(v=>v*(1-.05*Math.abs(Math.sin(x*41))));};
/** Splashes and smears that have dried: 0 clean to 1. */
const splash=(a,b,n)=>{const v=Math.sin(a*7.3+n)*Math.sin(b*61+n*2)+.7*Math.sin(a*17+b*37+n*3)*Math.sin(b*113-a*5);return smoothstep(v,.62,1.25);};

// Cotton that has been slept in, bled of its starch and worn for one more night: the weave, a net
// of creases, and stains nobody will get out. One picture for the whole coat, made once.
let creased=null;
function creasedCotton(){
  if(creased)return creased;
  const N=256,height=new Float32Array(N*N),map=new Uint8Array(N*N*4),bump=new Uint8Array(N*N*4);let seed=1998;
  const random=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const noise=(w,h)=>{const g=Float32Array.from({length:w*h},random);return (x,y)=>{const u=(x%1+1)%1*w,v=(y%1+1)%1*h,i=u|0,j=v|0,a=u-i,b=v-j,p=a*a*(3-2*a),q=b*b*(3-2*b),at=(m,n)=>g[(n%h)*w+m%w];return (at(i,j)*(1-p)+at(i+1,j)*p)*(1-q)+(at(i,j+1)*(1-p)+at(i+1,j+1)*p)*q;};};
  const warp=noise(4,3),warp2=noise(3,4),long=noise(7,2),cross=noise(4,6),small=noise(13,9),stain=noise(3,3),stain2=noise(13,13),thread=noise(64,6);
  // A crease is a sharp line where two flat pieces meet.
  const ridge=(v,k)=>{const d=Math.abs(v-.5)*2;return Math.max(0,1-d*k);};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const u=x/N,v=y/N,a=u+.13*(warp(u,v)-.5),b=v+.13*(warp2(u,v)-.5);
    height[y*N+x]=.62*long(a,b)+.20*cross(a+.2,b)+.085*ridge(long(a+.31,b+.17),7)+.075*ridge(cross(a,b),9)-.070*ridge(cross(a+.5,b+.2),10)+.045*ridge(small(a,b),6);
  }
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const i=(y*N+x)*4,h=height[y*N+x],dx=height[y*N+(x+3)%N]-height[y*N+(x+N-3)%N],dy=height[((y+3)%N)*N+x]-height[((y+N-3)%N)*N+x],u=x/N,v=y/N;
    const weave=((x&1)^(y&1)?3:-3)+(thread(u,v)-.5)*10,slope=clamp((dx*.75-dy)*95,-20,12),low=-13*(1-smoothstep(h,.22,.60));
    const k=226+weave+slope+low,s=smoothstep(stain(u,v)*.72+stain2(u,v)*.28,.62,.80)*.07;
    map[i]=clamp(k*(1-.55*s),0,255);map[i+1]=clamp(k*(1-.75*s)-1,0,255);map[i+2]=clamp(k*(1-1.15*s)-3,0,255);map[i+3]=255;
    const q=clamp(50+h*190+weave*1.6,0,255);bump[i]=bump[i+1]=bump[i+2]=q;bump[i+3]=255;
  }
  const make=(data,colour)=>{const t=new THREE.DataTexture(data,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.62,.62);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;if(colour)t.colorSpace=THREE.SRGBColorSpace;t.userData.sharedAsset=true;t.needsUpdate=true;return t;};
  return creased={map:make(map,true),bump:make(bump,false)};
}

function trunkGeometry(){
  const SEG=64,rows=(TRUNK.length-1)*3+1,position=[],color=[],uv=[],index=[];
  for(let r=0;r<rows;r++){
    const at=Math.min(TRUNK.length-2,Math.floor(r/3)),y=lerp(TRUNK[at][0],TRUNK[at+1][0],r/3-at),[w,d,z]=ring(y);
    for(let i=0;i<=SEG;i++){
      const a=i/SEG*TAU,[x,q]=around(a,w,d),front=Math.max(0,-Math.cos(a)),back=Math.max(0,Math.cos(a));
      // Cloth pulled from the button towards the arms, and across the shoulder blades.
      const pull=.0030*Math.sin(Math.atan2(y-.25,Math.abs(x)+.02)*7+1)*front*smoothstep(Math.abs(x),.02,.09)*bell(y-.33,.10);
      const fold=pull*1.5+.0046*Math.sin(a*5+y*34)*bell(y-.175,.055)+.0050*Math.sin(Math.abs(a-Math.PI)*9-y*52)*smoothstep(Math.abs(x),.10,.15)*bell(y-.33,.07)+.0028*Math.sin(a*4+y*26)*(1-front*.5)*bell(y-.22,.09)+.0045*back*bell(Math.abs(x)-.075,.035)*bell(y-.40,.05);
      // A V where the shirt shows; the coat crosses over below it.
      const n=1+fold/Math.hypot(x,q);
      // Under the shirt collar the coat stays open: nothing of it stands at the throat.
      const open=1-.62*front**4*smoothstep(y,.446,.492);
      position.push(x*n*(1-.25*(1-open)),y+.004*Math.sin(a*2)-.030*(1-open),q*n*open+z);
      const shade=(1-.10*Math.abs(Math.sin(a))**8)*(1-.08*Math.max(0,-Math.sin(Math.atan2(y-.25,Math.abs(x)+.02)*7+1))*front)*(1-.16*smoothstep(y,.50,.52));
      // Shade under the arms, along the overlap of the buttons and where a belt of folds sits at the waist.
      const arm=smoothstep(Math.abs(x),.125,.165)*bell(y-.345,.085),lap=front*bell(x-.012,.0055)*smoothstep(-y,-.262,-.235),waist=bell(y-.165,.035)*(.5+.5*Math.sin(a*9+1));
      const smear=.34*splash(a,y,2)*smoothstep(-y,-.40,-.20)+.55*front*bell(x-.055,.03)*bell(y-.205,.03);
      color.push(...worn(.18*bell(y-.13,.05)+smear,a).map(v=>v*shade*(1-.34*arm)*(1-.42*lap)*(1-.17*waist)));uv.push(i/SEG*3,y*6);
    }
  }
  for(let r=0;r<rows-1;r++)for(let i=0;i<SEG;i++){const a=r*(SEG+1)+i,b=a+1,c=a+SEG+1,d=c+1;index.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
  // The seam at the back lies open to the light on both sides alike.
  const n=g.attributes.normal;for(let r=0;r<rows;r++){const a=r*(SEG+1),b=a+SEG,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z);for(const v of [a,b])n.setXYZ(v,x/l,y/l,z/l);}
  return g;
}
/** A flat piece laid on the chest: corners in x,y, lifted off the coat. */
function patch(points,lift,shade=[1,1,1],columns=3,{rows:R=5,rim=0,bow=0}={}){
  const position=[],color=[],uv=[],index=[];
  const [a,b,c,d]=points;
  for(let r=0;r<=R;r++)for(let i=0;i<=columns;i++){
    const u=i/columns,v=r/R,x=lerp(lerp(a[0],b[0],u),lerp(d[0],c[0],u),v)+bow*Math.sin(Math.PI*v)*(u-.5)*2,y=lerp(lerp(a[1],b[1],u),lerp(d[1],c[1],u),v);
    position.push(x,y,chestDepth(x,y)-(typeof lift==='function'?lift(u,v):lift));color.push(...(typeof shade==='function'?shade(u,v):shade));uv.push(x*9,y*9);
  }
  for(let r=0;r<R;r++)for(let i=0;i<columns;i++){const p=r*(columns+1)+i,q=p+1,s=p+columns+1,t=s+1;index.push(p,q,s,q,t,s);}
  if(rim){
    // Cloth has a thickness: its edge turns over and goes back down to what it lies on, in its own shade.
    const W=columns+1,edge=[];for(let i=0;i<W;i++)edge.push(i);for(let r=1;r<=R;r++)edge.push(r*W+columns);for(let i=columns-1;i>=0;i--)edge.push(R*W+i);for(let r=R-1;r>0;r--)edge.push(r*W);
    const first=position.length/3,n=edge.length;
    edge.forEach(e=>{const x=position[e*3],y=position[e*3+1];position.push(x,y,position[e*3+2]);color.push(...color.slice(e*3,e*3+3).map(v=>v*.82));uv.push(uv[e*2],uv[e*2+1]);position.push(x*1.0,y,Math.min(chestDepth(x,y)-.0006,position[e*3+2]+rim));color.push(...color.slice(e*3,e*3+3).map(v=>v*.38));uv.push(uv[e*2]+.03,uv[e*2+1]);});
    for(let i=0;i<n;i++){const p=first+i*2,q=first+((i+1)%n)*2;index.push(p,p+1,q,q,p+1,q+1);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g;
}

// ---------------------------------------------------------------------------
// The skirt of the coat, open down the front, moved by the legs inside it.

const COLS=30,ROWS=11,TOP=.185,HEM=-.50;
class CoatSkirt{
  constructor(material){
    const n=(COLS+1)*(ROWS+1);this.rest=new Float32Array(n*3);this.way=new Float32Array(n*2);this.push=new Float32Array(n);this.sway={x:0,z:0,vx:0,vz:0};
    const color=[],uv=[],index=[];
    for(let r=0;r<=ROWS;r++){
      const v=r/ROWS,y=lerp(TOP,HEM,v),hip=smoothstep(v,0,.36),fall=Math.max(0,(v-.3)/.7);
      const w=lerp(.153,.176,hip)+.026*fall,d=lerp(.110,.134,hip)+.036*fall,gap=lerp(.02,.30,smoothstep(v,.05,1));
      for(let c=0;c<=COLS;c++){
        const u=c/COLS,a=gap+(TAU-gap*2)*u,i=r*(COLS+1)+c,[x,z]=around(a+Math.PI,w,d);
        const back=bell(u-.5,.05);
        // Heavy cotton: a few deep pleats that start at the waist, and a vent at the back.
        const pleat=(.010*Math.sin(u*TAU*4.5+.6)+.005*Math.sin(u*TAU*9.7+2))*v**1.2-.010*back*smoothstep(v,.45,1);
        const l=Math.hypot(x,z),nx=x/l,nz=z/l;
        this.rest.set([x+nx*pleat,y+.006*Math.sin(u*TAU*3)*v,z+nz*pleat],i*3);
        // Near the opening the cloth gives way to the side rather than forward.
        const edge=Math.max(bell(u,.13),bell(u-1,.13)),sx=nx+Math.sign(x)*edge*1.5,sz=nz*(1-edge*.62),sl=Math.hypot(sx,sz);
        this.way.set([sx/sl,sz/sl],i*2);
        const wet=smoothstep(v,.55+.09*Math.sin(u*31)+.05*Math.sin(u*73),1.0),shade=1-.12*Math.max(0,-Math.sin(u*TAU*4.5+.6))*v;
        const smear=.75*bell(u-.19,.035)*bell(v-.42,.09)+.55*bell(u-.83,.05)*bell(v-.30,.07)+.60*splash(u*6,v*.7,5)*smoothstep(v,.25,.7),pocket=Math.max(bell(u-.155,.045),bell(u-.845,.045))*bell(v-.205,.010);
        color.push(...worn(1.25*wet+smear,u).map(q=>q*shade*(1-.45*pocket)*(1-.20*bell(v-.02,.05))));uv.push(u*5,v*4);
      }
    }
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const a=r*(COLS+1)+c,b=a+1,p=a+COLS+1,q=p+1;index.push(a,b,p,b,q,p);}
    const g=this.geometry=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(this.rest.slice(),3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,-.18,0),.75);
    this.mesh=new THREE.Mesh(g,material);this.mesh.name='Stalker_CoatSkirt';this.mesh.castShadow=true;
    // One layer of cloth seen from both sides would lie in its own shadow.
    this.mesh.receiveShadow=false;
  }
  /**
   * legs: [{hip, knee, ankle}] in the metres of the trunk. lean: how far the trunk is bent forward.
   * drive: {x, z} what the air and his own movement do to the hem. seat: 0 standing, 1 on a chair.
   */
  update(dt,{legs,lean=0,tilt=0,drive={x:0,z:0},phase=0,stir=0,seat=0}){
    const s=this.sway,step=Math.min(dt,.05);
    // The cloth arrives late and swings past once.
    for(const k of ['x','z']){const v='v'+k;s[v]+=((drive[k]-s[k])*58-s[v]*8.5)*step;s[k]+=s[v]*step;}
    const p=this.geometry.attributes.position.array,rest=this.rest,way=this.way,decay=Math.exp(-dt*7.5);
    const cs=Math.cos(1.12*seat),sn=Math.sin(1.12*seat);
    const need=this.need||(this.need=new Float32Array(this.push.length)),soft=this.soft||(this.soft=new Float32Array(this.push.length)),W=COLS+1;
    for(let i=0,k=0,q=0;k<rest.length;i++,k+=3,q+=2){
      let x=rest[k],y=rest[k+1],z=rest[k+2];
      const v=(TOP-y)/(TOP-HEM),h=TOP-y,hang=smoothstep(v,.12,.7);
      // Below the waist it hangs from the hips towards the floor, whatever the back does.
      const rx=lean*hang,rz=-tilt*hang,fallen=-h*Math.cos(rx);
      z-=h*Math.sin(rx);y=TOP+fallen*Math.cos(rz);x+=h*Math.sin(rz);
      const flow=v*v;
      x+=s.x*flow+.010*stir*flow*Math.sin(phase*2+x*9);z+=s.z*flow+.014*stir*flow*Math.sin(phase*2+(i%W)*.41);
      need[i]=0;
      if(seat>0){const low=(y-TOP)*(1-.24*seat);y=lerp(y,TOP+low*cs,seat);z=lerp(z,z-low*-sn,seat);}
      if(seat<.5){
        const ox=way[q],oz=way[q+1];
        for(const leg of legs)for(let seg=0;seg<2;seg++){
          const a=seg?leg.knee:leg.hip,b=seg?leg.ankle:leg.knee,R=seg?.080:.092;
          const bx=b.x-a.x,by=b.y-a.y,bz=b.z-a.z,t=clamp(((x-a.x)*bx+(y-a.y)*by+(z-a.z)*bz)/(bx*bx+by*by+bz*bz),0,1);
          const cx=x-(a.x+bx*t),cy=y-(a.y+by*t),cz=z-(a.z+bz*t),dot=cx*ox+cz*oz,c=cx*cx+cy*cy+cz*cz-R*R,disc=dot*dot-c;
          if(disc>0){const out=-dot+Math.sqrt(disc);if(out>need[i]&&out<.42)need[i]=out;}
        }
        // What is held away above hangs down from there.
        if(i>=W)need[i]=Math.max(need[i],need[i-W]*.93-.004);
      }
      p[k]=x;p[k+1]=y;p[k+2]=z;
    }
    // Cloth does not turn a corner between two threads.
    for(let pass=0;pass<3;pass++){
      for(let i=0;i<need.length;i++){const c=i%W;soft[i]=Math.max(need[i]*(pass<2?1:.0),(need[c?i-1:i]+need[i]*2+need[c<COLS?i+1:i])/4);}
      need.set(soft);
    }
    for(let i=0,k=0,q=0;k<p.length;i++,k+=3,q+=2){
      // Pushed out at once, it falls back in its own time.
      const held=this.push[i]=Math.max(need[i],this.push[i]*decay)*(1-seat);
      p[k]+=way[q]*held;p[k+2]+=way[q+1]*held;
    }
    this.geometry.attributes.position.needsUpdate=true;this.geometry.computeVertexNormals();
  }
}

// ---------------------------------------------------------------------------

let portrait=null;
/** The painted face, the same way the other people here have theirs: one picture, shared by every place he appears in. */
function faceMap(ready){
  if(typeof Image==='undefined')return;
  portrait??={map:null,wait:[]};
  if(portrait.map){ready(portrait.map);return;}
  portrait.wait.push(ready);if(portrait.asked)return;portrait.asked=true;
  new THREE.TextureLoader().load((import.meta.env?.BASE_URL||'./')+'assets/characters/witnesses/stalker.webp',map=>{
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.userData.sharedAsset=true;portrait.map=map;for(const f of portrait.wait.splice(0))f(map);
  },undefined,()=>{portrait.asked=false;});
}
function headOf(rig,find,own){
  const {head}=rig;
  for(const name of ['EyesAndBrows','FittedMask','MaskLoops','NoseBridge','Ears','CroppedHair'])find(name).visible=false;
  // The bones of the face under the painting: heavy brow, eyes far back, cheekbones, the folds beside the mouth.
  const face=sculpt('stalker'),p=face.attributes.position,plain=face.attributes.color,bare=new Float32Array(p.count*3),kept=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),ax=Math.abs(x),socket=bell(ax-.031,.019)*bell(y-.011,.0135),ridge=bell(ax-.030,.024)*bell(y-.0345,.0075),bone=bell(ax-.057,.017)*bell(y+.006,.013),hollow=bell(ax-.056,.017)*bell(y+.043,.021);
    const fold=bell(ax-.0215+.36*(y+.036),.0042)*bell(y+.040,.019),mouth=bell(x,.026)*bell(y+.0535,.0032),knit=bell(ax-.006,.0035)*bell(y-.036,.010),bag=bell(ax-.030,.017)*bell(y+.004,.0045);
    p.setZ(i,p.getZ(i)+.0060*socket-.0042*ridge-.0040*bone+.0065*hollow+.0021*fold+.0010*mouth+.0013*knit-.0011*bag);
    const [r,g,b]=[plain.getX(i),plain.getY(i),plain.getZ(i)],top=smoothstep(y,-.01,.075);
    // Painted: only the shade of his own hair, and of the skull turning away. Without the picture: the features too.
    const own=(1-.34*top)*(1-.30*socket)*(1-.16*hollow)*(1-.20*fold);kept.set([r*own,g*own,b*own],i*3);
    const k=(1-.78*socket)*(1-.55*bell(ax-.034,.021)*bell(y-.0335,.0052))*(1-.62*mouth)*(1-.34*hollow)*(1-.3*fold)*(1-.26*smoothstep(-y,.036,.062))*(1-.38*top);bare.set([r*k,g*k,b*k],i*3);
  }
  face.setAttribute('color',new THREE.BufferAttribute(bare,3));face.computeVertexNormals();
  const skin=new THREE.MeshStandardMaterial({name:'Stalker/ShadowedFace',color:0x8c7c70,roughness:.70,vertexColors:true}),shown=skin.clone();shown.name='Stalker/PaintedFace';
  const mask=new THREE.Mesh(face,shown);mask.name='Stalker_Face';mask.castShadow=mask.receiveShadow=true;head.add(mask);
  const skull=find('AdultFace');skull.material=skin;skull.scale.set(.87,.72,.68);skull.position.set(0,.014,.018);
  // Until the picture is there: eyes half shut, far back under the brow.
  const at=(x,y)=>{let best=1,z=-.08;for(let i=0;i<p.count;i++){const q=(p.getX(i)-x)**2+(p.getY(i)-y)**2;if(q<best&&p.getZ(i)<0){best=q;z=p.getZ(i);}}return z;};
  const ep=[],ec=[],ei=[];
  const blot=(points,lift,tint)=>{const n=ep.length/3;for(const [x,y] of points){ep.push(x,y,at(x,y)-lift);ec.push(...tint);}for(let i=1;i<points.length-1;i++)ei.push(n,n+i,n+i+1);};
  for(const s of [-1,1]){
    const cx=s*.0322,cy=.0108,almond=(w,h,n=12)=>Array.from({length:n},(_,i)=>{const a=-i/n*TAU,x=Math.cos(a),y=Math.sin(a);return [cx+x*w,cy+h*y*Math.sqrt(Math.max(0,1-x*x*.6))];});
    blot(almond(.0155,.0048),.0004,[.05,.045,.045]);blot(almond(.0125,.0026),.0008,[.26,.235,.21]);blot(almond(.0044,.0030),.0012,[.035,.032,.03]);
  }
  const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.Float32BufferAttribute(ep,3));eg.setAttribute('color',new THREE.Float32BufferAttribute(ec,3));eg.setIndex(ei);eg.computeVertexNormals();
  const eye=new THREE.Mesh(eg,new THREE.MeshStandardMaterial({name:'Stalker/Eyes',color:0xb9b3aa,vertexColors:true,roughness:.35,side:THREE.DoubleSide}));eye.name='Stalker_Eyes';head.add(eye);
  let gone=false;shown.addEventListener('dispose',()=>{gone=true;});
  faceMap(map=>{
    if(gone)return;
    shown.map=shown.emissiveMap=map;shown.emissive.setRGB(.085,.077,.069);shown.color.setRGB(1.00,.965,.92);shown.needsUpdate=true;
    face.setAttribute('color',new THREE.BufferAttribute(kept,3));eye.visible=false;skin.color.setRGB(.40,.335,.28);
  });
  const ears=[];
  for(const s of [-1,1]){
    const e=new THREE.TorusGeometry(.0165,.0048,7,16,Math.PI*1.45);e.scale(1,1.45,.8);e.rotateY(Math.PI/2);e.rotateX(.4);e.translate(s*.0855,-.004,.004);ears.push(e);
    const lobe=new THREE.SphereGeometry(.0085,8,6);lobe.scale(.5,1.2,1);lobe.translate(s*.084,-.016,.001);ears.push(lobe);
    const shell=new THREE.SphereGeometry(.014,10,8);shell.scale(.30,1.35,.85);shell.translate(s*.0815,-.003,.005);ears.push(shell);
  }
  const ear=mergeGeometries(ears),ec2=new Float32Array(ear.attributes.position.count*3);for(let i=0;i<ec2.length/3;i++){const k=.95-.35*bell(Math.abs(ear.attributes.position.getX(i))-.081,.004);ec2.set([k,k*.90,k*.86],i*3);}
  ear.setAttribute('color',new THREE.BufferAttribute(ec2,3));const earMesh=new THREE.Mesh(ear,skin);earMesh.name='Stalker_Ears';head.add(earMesh);

  // Hair that has been wet and left. The cap ends behind the painted hairline and thins out towards
  // it, so that the scalp comes through; what falls forward is locks, each running together to a point.
  const grain=hairGrain(false),hair=new THREE.MeshStandardMaterial({name:'Stalker/WetHair',color:0x2a2622,vertexColors:true,roughness:.62,map:grain,bumpMap:grain,bumpScale:.0011});
  const capped=comb('resident'),q=capped.attributes.position,tone=capped.attributes.color;
  for(let i=0;i<q.count;i++){
    const x=q.getX(i),y=q.getY(i),z=q.getZ(i),a=Math.atan2(x,-z),front=smoothstep(-z,.0,.06),edge=1-smoothstep(y,.080+.007*Math.sin(a*9)+.005*Math.sin(a*23),.106);
    // The edge lies down on the skin instead of standing off it, higher in the corners of the forehead.
    q.setXYZ(i,x*(1-.045*edge*front),y+front*edge*(.011+.010*bell(Math.abs(a)-.75,.28)),z*(1-.105*edge*front));
    const clump=.5+.5*Math.sin(a*31+4*Math.sin(y*46+a*3)),scalp=clamp(.85*front*edge*(1-clump)+.55*bell(a-.42-.8*(y-.10),.05)*smoothstep(y,.085,.112)*clump,0,1),k=.62+.55*clump;
    tone.setXYZ(i,tone.getX(i)*k+2.0*scalp,tone.getY(i)*k+1.75*scalp,tone.getZ(i)*k+1.55*scalp);
  }
  // At the sides and behind it lies close and grows thin instead of ending like a bowl.
  for(let i=0;i<q.count;i++){const a=Math.abs(Math.atan2(q.getX(i),-q.getZ(i))),y=q.getY(i),low=smoothstep(a,1.15,1.6)*(1-smoothstep(y,-.055+.045*(1-smoothstep(a,1.5,2.3)),.035));if(low>0){q.setX(i,q.getX(i)*(1-.075*low));q.setZ(i,q.getZ(i)*(1-.10*low*smoothstep(a,1.9,2.6)));const k=1-.25*low;tone.setXYZ(i,tone.getX(i)*k,tone.getY(i)*k,tone.getZ(i)*k);}}
  capped.computeVertexNormals();
  const cap=new THREE.Mesh(capped,hair);cap.name='Stalker_Hair';cap.castShadow=true;cap.scale.set(.950,.970,.972);head.add(cap);
  // How far the skull or the face reaches at this place, for a lock to lie on.
  const lie=(a,y)=>{const t=clamp((y+.10)/.19,0,1),w=lerp(.066,.0905,smoothstep(t,.0,.62))*(1-.34*smoothstep(y,.066,.118)),d=lerp(.092,.0945,smoothstep(t,.2,.6))*(1-.30*smoothstep(y,.062,.118));return [Math.sin(a)*w,y,-Math.cos(a)*d];};
  let seed=11;const next=()=>(seed=(seed*16807)%2147483647)/2147483647,lp=[],lc=[],lu=[],li=[];
  const lock=(a0,y0,a1,y1,thick,lift,wave,shade)=>{
    const R=9,first=lp.length/3,path=[];
    for(let r=0;r<=R;r++){const t=r/R,a=lerp(a0,a1,t**1.35)+wave*Math.sin(t*4.4+a0*7)*t,y=lerp(y0,y1,t**.92),[x,,z]=lie(a,y),o=1+lift*Math.sin(Math.PI*Math.min(1,t*1.12))+.012*(1-t)+.006;path.push(new THREE.Vector3(x*o,y,z*o));}
    path.forEach((at,r)=>{const t=r/R,way=new THREE.Vector3().subVectors(path[Math.min(R,r+1)],path[Math.max(0,r-1)]).normalize(),out=new THREE.Vector3(at.x,0,at.z).normalize(),side=new THREE.Vector3().crossVectors(way,out).normalize(),w=thick*(1-t**1.8)*(.75+.5*Math.sin(Math.PI*Math.min(1,t+.2)))+.00022;
      for(const [m,n,k] of [[-1,-.15,.62],[0,.62,1.12],[1,-.15,.74]]){lp.push(at.x+side.x*m*w+out.x*n*w,at.y+side.y*m*w,at.z+side.z*m*w+out.z*n*w);const v=shade*k*(1-.25*t);lc.push(v,v,v*.96);lu.push(a0*2+m*.02,t);}
      if(r<R)for(let k=0;k<3;k++){const p=first+r*3+k,p2=first+r*3+(k+1)%3;li.push(p,p2,p+3,p2,p2+3,p+3);}});
  };
  // A dozen locks over the forehead, dragged to one side, no two alike; two of them reach an eye.
  for(const [a,down,to,thick] of [[-1.02,.030,-.20,.0030],[-.84,.052,-.16,.0034],[-.70,.022,-.02,.0022],[-.50,.040,.12,.0038],[-.38,.071,.10,.0030],[-.27,.028,.20,.0024],[-.06,.050,.26,.0040],[.03,.018,.16,.0020],[.17,.083,.24,.0034],[.30,.036,.22,.0030],[.52,.056,.16,.0036],[.66,.024,.10,.0022],[.84,.047,.14,.0032],[1.04,.034,.10,.0028]]){
    const y=.088+.004*Math.sin(a*11)-.010*Math.abs(a)**2;
    lock(a,y,a+to,y-down,thick,.045,.05,.9);
    for(let i=0;i<5;i++)lock(a+(next()-.5)*.16,y+.006*next(),a+to+(next()-.5)*.07,y-down*(.45+.75*next()),.0008+.0009*next(),.035+.05*next(),.10*(next()-.3),.7+.5*next());
  }
  // Fine hair along the whole edge, round the temples and the ears, and a few that stand up.
  for(let i=0;i<84;i++){const a=(next()<.35?next()*2-1:(next()<.5?-1:1)*(.62+next()))*1.0,y=.086-.012*Math.abs(a)**1.5+.010*next(),d=.006+.020*next()**2+(Math.abs(a)>1.15?.030*next():0);lock(a,y,a+(next()-.25)*.22,y-d,.0005+.0008*next(),.02+.03*next(),0,.6+.6*next());}
  // Round the ears and down the neck: ends of their own instead of one cut.
  for(let i=0;i<110;i++){const s=i%2?1:-1,b=1.45+1.6*next(),y=lerp(-.012,-.052,smoothstep(b,1.7,2.4))+.012*next();lock(s*b,y,s*(b+(next()-.6)*.14),y-.010-.026*next()*next(),.0011+.0013*next(),.035,.1*(next()-.5),.55+.5*next());}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(lc,3));lg.setAttribute('uv',new THREE.Float32BufferAttribute(lu,2));lg.setIndex(li);lg.computeVertexNormals();
  const loose=new THREE.Mesh(lg,hair);loose.name='Stalker_LooseHair';head.add(loose);
  own.push(cap,loose);
  // He hardly blinks. influences: lids, mouth, brow.
  const lids=mask.morphTargetInfluences;if(lids){lids[0]=.10;lids[2]=.55;}
  return {skin,mask,cover:faceMask(head,face)};
}

/** The mask he wears wherever the player meets him: three pleats over the nose and chin, a loop to each
    ear. It is laid on the sculpted face, and spans the hollows as cloth does. Only the failure film takes it off. */
function faceMask(head,face){
  const p=face.attributes.position,C=30,R=16,grid=[],group=new THREE.Group();group.name='Stalker_FaceMask';
  const depth=(x,y)=>{let sum=0,w=0,out=0;for(let i=0;i<p.count;i++){const z=p.getZ(i);if(z>-.02)continue;const d=(p.getX(i)-x)**2+(p.getY(i)-y)**2,k=Math.exp(-d/.00006);sum+=k*z;w+=k;if(d<.00012)out=Math.min(out,z);}return Math.min(out,w>1e-6?sum/w:-.05);};
  for(let r=0;r<=R;r++)for(let c=0;c<=C;c++){
    const u=c/C*2-1,v=r/R,wide=lerp(.0655,.0520,v**1.6),x=u*wide,y=lerp(-.0045+.0105*bell(u,.24)-.004*u*u,-.0905+.013*u*u,v);
    grid.push([x,y,depth(x,Math.max(y,-.082))-.0042+.006*smoothstep(v,.86,1),u,v]);
  }
  // Pulled tight: from the tip of the nose the cloth runs straight to the chin, with no hollow under the nose.
  for(let c=0;c<=C;c++){
    const line=Array.from({length:R+1},(_,r)=>grid[r*(C+1)+c][2]);
    for(let r=1;r<R;r++)for(let a=0;a<r;a++)for(let b=r+1;b<=R;b++)grid[r*(C+1)+c][2]=Math.min(grid[r*(C+1)+c][2],lerp(line[a],line[b],(r-a)/(b-a)));
  }
  for(let turn=0;turn<26;turn++)for(let r=1;r<R;r++)for(let c=1;c<C;c++){const i=r*(C+1)+c,mean=(grid[i-1][2]+grid[i+1][2]+grid[i-C-1][2]+grid[i+C+1][2])/4;grid[i][2]=Math.min(grid[i][2],mean);}
  const position=[],color=[],index=[];
  for(const [x,y,z,u,v] of grid){
    const fold=(v*3.4)%1,pleat=v>.12&&v<.9?smoothstep(fold,0,.16)*(1-smoothstep(fold,.16,1)):0,hem=Math.max(smoothstep(-v,-.07,-.02),smoothstep(v,.94,.98),smoothstep(Math.abs(u),.93,.98));
    position.push(x,y,z-.0020*pleat-.0008*hem);
    const damp=.16*bell(u,.4)*bell(v-.52,.2),k=(.93-.30*bell(fold-.10,.05)*(v>.12&&v<.9?1:0)+.07*hem-damp)*(1-.18*smoothstep(Math.abs(u),.5,1));color.push(k*.93,k*1.0,k*1.0);
  }
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){const a=r*(C+1)+c,b=a+1,d=a+C+1;index.push(a,b,d,b,d+1,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setIndex(index);g.computeVertexNormals();
  const cloth=new THREE.MeshStandardMaterial({name:'Stalker/FaceMask',color:0xaebfbd,vertexColors:true,roughness:.92,side:THREE.DoubleSide});
  const sheet=new THREE.Mesh(g,cloth);sheet.name='Stalker_MaskCloth';sheet.castShadow=sheet.receiveShadow=true;group.add(sheet);
  const cords=[];
  for(const s of [-1,1])for(const [y,to] of [[-.012,.013],[-.066,-.022]]){
    const end=grid.reduce((best,q)=>{const d=(q[0]-s*.064)**2+(q[1]-y)**2;return d<best[0]?[d,q]:best;},[1,null])[1];
    const path=new THREE.CatmullRomCurve3([new THREE.Vector3(end[0],end[1],end[2]),new THREE.Vector3(s*.0815,lerp(y,to,.55),-.034),new THREE.Vector3(s*.0885,to,.004),new THREE.Vector3(s*.086,to*.4-.004,.017)]);
    const cord=new THREE.TubeGeometry(path,14,.0011,5);cord.setAttribute('color',new THREE.Float32BufferAttribute(new Array(cord.attributes.position.count*3).fill(.95),3));cord.deleteAttribute('uv');cords.push(cord);
  }
  const loops=new THREE.Mesh(mergeGeometries(cords),cloth);loops.name='Stalker_MaskLoops';group.add(loops);
  head.add(group);return group;
}

const SLEEVE=[[-.047,.004,.004],[-.044,.022,.024],[-.036,.037,.040],[-.021,.0490,.0520],[.000,.0565,.0600,.001],[.028,.0585,.0630,.002],[.066,.0570,.0620,.002],[.105,.0550,.0595,.001],
  [.142,.0535,.0565],[.172,.0525,.0550],[.196,.0520,.0545],[.218,.0520,.0545],[.240,.0515,.0540],[.262,.0505,.0525],[.286,.0495,.0510],[.314,.0480,.0495],[.348,.0460,.0475],[.384,.0440,.0455],[.418,.0425,.0440],[.446,.0415,.0430],[.466,.0415,.0430],[.472,.0400,.0415],[.466,.0360,.0375]];
const TROUSER=[[-.030,.078,.080],[.010,.081,.086],[.060,.080,.088],[.120,.075,.083],[.180,.070,.078],[.240,.066,.074],[.290,.063,.071],[.330,.061,.069],[.362,.060,.068],[.386,.060,.068],[.408,.060,.068],[.432,.059,.068],[.460,.057,.067],[.500,.056,.067],[.560,.054,.066],[.620,.052,.063],[.680,.051,.062],[.730,.052,.063],[.768,.054,.066],[.796,.057,.070],[.812,.058,.073],[.800,.050,.062]];

/** Dresses the common rig. Returns the moving parts and update(dt, state), called after the joints are set. */
export function dressStalker(root,rig){
  const find=name=>root.getObjectByName('Attendant_'+name),own=[];
  const {torso,hips}=rig;
  // A white coat that holds a little light of its own, so he reads as a pale shape at the far end of a dark hall.
  const cloth=find('ScrubTop').material;cloth.color.set(0xd9d4c4);cloth.emissive=new THREE.Color(0x8d8c82);cloth.emissiveIntensity=.15;cloth.vertexColors=true;cloth.roughness=.93;
  const cotton=creasedCotton();cloth.map=cotton.map;cloth.bumpMap=cotton.bump;cloth.bumpScale=.0060;
  const lining=cloth.clone();lining.name='Stalker/CoatSkirt';lining.side=THREE.DoubleSide;
  const dark=find('Thigh_1').material;dark.color.set(0x31373a);dark.vertexColors=true;
  const upper=find('ScrubTop');upper.geometry.dispose();upper.geometry=trunkGeometry();
  for(const name of ['TopSeams','Pocket','TrouserWaist'])find(name).visible=false;
  for(const s of [-1,1])for(const name of ['Sleeve_','Forearm_','Hand_','Thigh_','TrouserLeg_'])find(name+s).visible=false;

  // Seat of the trousers
  const seat=[];{
    const SEG=24,rows=[[-.10,.118,.092],[-.07,.150,.112],[-.02,.154,.112],[.03,.140,.098],[.07,.120,.080]],position=[],color=[],uv=[],index=[];
    rows.forEach(([y,w,d],r)=>{for(let i=0;i<=SEG;i++){const a=i/SEG*TAU,[x,z]=around(a,w,d);position.push(x,y-(r===0?.02*Math.abs(Math.sin(a)):0),z+.004);color.push(1,1,1);uv.push(i/SEG*3,y*6);if(i<SEG&&r<rows.length-1){const p=r*(SEG+1)+i;index.push(p,p+1,p+SEG+1,p+1,p+SEG+2,p+SEG+1);}}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,dark);mesh.name='Stalker_TrouserSeat';mesh.castShadow=true;hips.add(mesh);seat.push(mesh);
  }

  // Neck: forward and down, the cords showing.
  const neck=find('Neck');{
    const SEG=22,rows=[[.470,.074,.056,.012],[.500,.064,.057,.004],[.530,.055,.055,-.004],[.565,.0515,.0535,-.012],[.600,.053,.056,-.017],[.632,.056,.060,-.018]],position=[],color=[],index=[];
    rows.forEach(([y,w,d,z],r)=>{for(let i=0;i<SEG;i++){const a=i/SEG*TAU,s=Math.sin(a),c=Math.cos(a),cord=.0032*bell(Math.abs(s)-.62-.25*(r/5),.14)*(c<0?1:0),apple=.0045*bell(s,.24)*(c<0?1:0)*bell(y-.553,.016);
      position.push(s*(w+cord),y,c*(d+cord+apple)+z);const k=.66*(1-.42*smoothstep(y,.575,.63))*(1-.25*(1-smoothstep(y,.49,.52)))+cord*22;color.push(k,k*.95,k*.9);
      if(r<rows.length-1){const p=r*SEG+i,q=r*SEG+(i+1)%SEG;index.push(p,q,p+SEG,q,q+SEG,p+SEG);}}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setIndex(index);g.computeVertexNormals();
    neck.geometry.dispose();neck.geometry=g;
  }
  const {skin:faceSkin,cover}=headOf(rig,find,own);neck.material=faceSkin;

  // Shirt, tie and lapels: laid on the chest one over the other.
  const shirt=new THREE.MeshStandardMaterial({name:'Stalker/Shirt',color:0x7f8b8e,vertexColors:true,roughness:.92,map:cloth.map,bumpMap:cloth.bumpMap,bumpScale:cloth.bumpScale,side:THREE.DoubleSide});
  const dull=(u,v)=>{const k=.62+.38*v;return [k,k,k];};
  const front=[patch([[.0,.262],[-.0,.262],[-.066,.500],[.066,.500]],.0030,dull,8)];
  for(const s of [-1,1])front.push(patch(s>0?[[.004,.470],[.052,.452],[.074,.505],[.030,.516]]:[[-.052,.452],[-.004,.470],[-.030,.516],[-.074,.505]],(u,v)=>.0085+.004*v,(u,v)=>{const k=.86+.1*v;return [k,k,k];}));
  const shirtMesh=new THREE.Mesh(mergeGeometries(front),shirt);shirtMesh.name='Stalker_Shirt';torso.add(shirtMesh);
  const tieShade=k=>(u,v)=>{const q=k*(.8+.3*Math.sin(u*3));return [q*.34,q*.15,q*.13];};
  // Pulled down and to one side.
  const tie=mergeGeometries([patch([[-.004,.250],[.026,.250],[.014,.438],[-.004,.438]],.0060,tieShade(1.0)),patch([[-.010,.432],[.018,.430],[.026,.462],[-.014,.464]],.0125,tieShade(1.25))]);
  const tieMesh=new THREE.Mesh(tie,shirt);tieMesh.name='Stalker_Tie';torso.add(tieMesh);
  const lapels=[];
  for(const s of [-1,1]){
    const lay=(points)=>s>0?points:points.map(([x,y])=>[-x,y]).map((p,i,all)=>all[[1,0,3,2][i]]);
    // Rolled, not pressed: one side lies, the other has been caught under a strap and stands off at its point.
    const off=s>0?1:.25,roll=(u,v)=>{const out=s>0?u:1-u;return .0075+.0085*Math.sin(Math.PI*Math.min(1,out*1.15))*(.35+.65*v)+.0120*off*out**2*bell(v-.92,.28)+.0016*Math.sin(v*17+s)*out;};
    const tone=(u,v)=>{const out=s>0?u:1-u,k=(1.0-.30*(1-smoothstep(out,0,.22))-.10*Math.sin(v*17+s+1)*out)*(1-.10*smoothstep(v,.7,1)),d=.30*splash(out*5,v*.3,s+4)+.35*bell(v-.10,.12);return worn(d,v*3).map(q=>q*k);};
    lapels.push(patch(lay([[.001,.250],[.013,.254],[.126,.404],[.050,.438]]),roll,tone,7,{rows:14,rim:.0045,bow:.0035}));
    lapels.push(patch(lay(s>0?[[.052,.440],[.116,.424],[.110,.482],[.062,.512]]:[[.054,.446],[.107,.412],[.098,.462],[.066,.500]]),(u,v)=>{const out=s>0?u:1-u;return .0105+.006*Math.sin(Math.PI*u)+(s>0?.010*out*(1-v):.002*out);},(u,v)=>{const out=s>0?u:1-u,k=.80+.24*smoothstep(out,0,.35);return worn(.35*bell(v-1,.4),u*4).map(q=>q*k);},5,{rows:7,rim:.0045}));
  }
  const lapelMesh=new THREE.Mesh(mergeGeometries(lapels),lining);lapelMesh.name='Stalker_Lapels';lapelMesh.castShadow=true;torso.add(lapelMesh);
  // Collar standing round the neck, breast pocket, pens nobody has asked back, one button left.
  const trim=[];
  {const SEG=26,position=[],color=[],uv=[],index=[];
    for(let r=0;r<3;r++)for(let i=0;i<=SEG;i++){const a=lerp(-2.25,2.25,i/SEG),up=Math.sin(a),k=[0,.022+.007*up,.003+.010*Math.max(0,up)+.0015*Math.sin(a*3)][r],o=[0,.004,.017-.006*Math.max(0,up)][r];const w=.071+o,d=.063+o;position.push(Math.sin(a)*w,.508+k-.016*smoothstep(Math.abs(a),1.2,2.25)+.006*Math.cos(a),Math.cos(a)*d+.008);color.push(...worn([.55,.40,.12][r]*(.7+.3*Math.sin(a*6)),a).map(q=>q*[.62,1,.94][r]));uv.push(i/SEG*2,r*.2);if(r<2&&i<SEG){const p=r*(SEG+1)+i;index.push(p,p+1,p+SEG+1,p+1,p+SEG+2,p+SEG+1);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();trim.push(g);}
  trim.push(patch([[.044,.246],[.112,.238],[.117,.316],[.046,.324]],(u,v)=>.0050+.0060*Math.sin(Math.PI*u)*v,(u,v)=>{const k=v>.93?1.05:.93-.06*(1-v);return worn(.85*bell(u-.32,.16)*bell(v-.10,.20)+.25*bell(v-1,.1),u).map(q=>q*k);},6,{rows:8,rim:.0040}));
  const trimMesh=new THREE.Mesh(mergeGeometries(trim),lining);trimMesh.name='Stalker_CoatTrim';torso.add(trimMesh);
  const small=[];
  for(const [x,y] of [[-.004,.222]]){const b=new THREE.CylinderGeometry(.0075,.0075,.004,12);b.rotateX(Math.PI/2);b.translate(x,y,chestDepth(x,y)-.004);small.push(b);}
  for(const [x,h] of [[.056,.05],[.0665,.043]]){const b=new THREE.CylinderGeometry(.0036,.0036,h,8);b.translate(x,.318+h*.2,chestDepth(x,.32)-.0055);small.push(b);}
  const smallMesh=new THREE.Mesh(mergeGeometries(small),new THREE.MeshStandardMaterial({name:'Stalker/Fasteners',color:0x54585a,roughness:.42,metalness:.33}));smallMesh.name='Stalker_Fasteners';torso.add(smallMesh);

  const skirt=new CoatSkirt(lining);torso.add(skirt.mesh);

  const sleeves=[],trousers=[],hands=[];
  const handSkin=new THREE.MeshStandardMaterial({name:'Stalker/Hands',color:0x8a7769,vertexColors:true,roughness:.6});
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    rig.arms[i].position.set(s*.165,.418-(i?.008:0),.010);
    sleeves.push(new ClothLimb({limb:rig.arms[i],joint:rig.elbows[i],length:.240,rings:SLEEVE,material:lining,name:'Stalker_Sleeve_'+s,inside:1,root:.075,segments:26,sag:.015,bunch:.017,seed:i*3.1+.7,folds:1.45,
      tint:(u,a,l)=>worn(1.15*smoothstep(u,.84,1)*(.65+.35*Math.sin(a*3+i))+(i?.55*bell(u-.70,.10)*Math.max(0,-Math.cos(a)):.25*bell(u-.55,.08)*Math.max(0,Math.sin(a)))+.45*splash(a,l,i*3+1)*smoothstep(u,.35,.8),a).map(v=>v*(1-.30*bell(l-.235,.030)*(.5+.5*Math.cos(a)*-1))*(1-.26*bell(l-.03,.05)*(Math.sin(a)*s<0?1:0)))}));
    trousers.push(new ClothLimb({limb:rig.legs[i],joint:rig.knees[i],length:.405,rings:TROUSER,material:dark,name:'Stalker_Trouser_'+s,inside:-1,root:.06,segments:18,sag:.005,bunch:.010,seed:i*2+4,
      tint:u=>{const k=1-.45*smoothstep(u,.84,1);return [k,k*.97,k*.92];}}));
    const wrist=rig.elbows[i].children.find(child=>child.isGroup);wrist.position.y=-.262;
    const hand=new HumanHand({side:s,material:handSkin,pose:i?'carry':'rest',name:'Stalker_Hand_'+s});wrist.add(hand.mesh);hands.push({hand,wrist});
    // Rough hands: ink and rust worked into them.
    const c=hand.geometry.attributes.color=hand.geometry.attributes.color.clone(),q=hand.geometry.attributes.position;
    for(let v=0;v<c.count;v++){const k=1-.22*Math.max(0,Math.sin(v*1.7))*Math.max(0,Math.sin(q.getY(v)*140+v*.02));c.setXYZ(v,c.getX(v)*k,c.getY(v)*k*.97,c.getZ(v)*k*.94);}
  }
  for(const s of [-1,1]){find('WorkShoe_'+s).material.color.set(0x211d1a);find('WorkShoe_'+s).material.roughness=.42;find('ShoeSole_'+s).material.color.set(0x101211);}

  const down=new THREE.Vector3(),q=new THREE.Quaternion(),legs=[0,1].map(()=>({hip:new THREE.Vector3(),knee:new THREE.Vector3(),ankle:new THREE.Vector3()}));
  const m=new THREE.Matrix4(),t=new THREE.Vector3();
  return {skirt,sleeves,trousers,hands,shirtMesh,lapelMesh,cloth,cover,
    /** state: lean, tilt, drive, phase, stir, seat. */
    update(dt,state){
      for(const o of [hips,torso,...rig.legs,...rig.knees,...rig.feet])o.updateMatrix();
      // Gravity in the frame each limb hangs from.
      q.copy(hips.quaternion).multiply(torso.quaternion).invert();down.set(0,-1,0).applyQuaternion(q);
      for(const sleeve of sleeves)sleeve.update(down);
      q.copy(hips.quaternion).invert();down.set(0,-1,0).applyQuaternion(q);
      for(const leg of trousers)leg.update(down);
      const toTrunk=m.copy(torso.matrix).invert();
      legs.forEach((leg,i)=>{
        leg.hip.copy(rig.legs[i].position);
        t.copy(rig.knees[i].position).applyMatrix4(rig.legs[i].matrix);leg.knee.copy(t);
        leg.ankle.copy(rig.feet[i].position).applyMatrix4(rig.knees[i].matrix).applyMatrix4(rig.legs[i].matrix);
        for(const k of ['hip','knee','ankle'])leg[k].applyMatrix4(toTrunk);
      });
      skirt.update(dt,{legs,...state});
    }};
}
/** Puts a handle into a closed hand: `along` its length the hand holds it at `at`. */
export function placeInGrip(object,{at=-.055,side=1,edge=null,reversed=false}={}){
  // The handle runs back into the hand, or, turned round to be given away, out of it.
  const y=new THREE.Vector3(GRIP.axis[0]*side,GRIP.axis[1],GRIP.axis[2]).normalize().multiplyScalar(reversed?1:-1);
  const x=(edge||new THREE.Vector3(0,1,0)).clone();x.addScaledVector(y,-x.dot(y)).normalize();
  const z=new THREE.Vector3().crossVectors(x,y);
  object.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
  object.position.set(GRIP.at[0]*side,GRIP.at[1],GRIP.at[2]).addScaledVector(y,-at);
}
