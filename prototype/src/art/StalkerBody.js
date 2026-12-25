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
const worn=(low,x)=>{const k=1-.10*low;return [k*(1-.16*low),k*(1-.22*low),k*(1-.34*low)].map(v=>v*(1-.03*Math.abs(Math.sin(x*41))));};

function trunkGeometry(){
  const SEG=40,rows=TRUNK.length*2-1,position=[],color=[],uv=[],index=[];
  for(let r=0;r<rows;r++){
    const y=r%2?(TRUNK[(r-1)/2][0]+TRUNK[(r+1)/2][0])/2:TRUNK[r/2][0],[w,d,z]=ring(y);
    for(let i=0;i<=SEG;i++){
      const a=i/SEG*TAU,[x,q]=around(a,w,d),front=Math.max(0,-Math.cos(a)),back=Math.max(0,Math.cos(a));
      // Cloth pulled from the button towards the arms, and across the shoulder blades.
      const pull=.0030*Math.sin(Math.atan2(y-.25,Math.abs(x)+.02)*7+1)*front*smoothstep(Math.abs(x),.02,.09)*bell(y-.33,.10);
      const fold=pull+.0028*Math.sin(a*4+y*26)*(1-front*.5)*bell(y-.22,.09)+.0045*back*bell(Math.abs(x)-.075,.035)*bell(y-.40,.05);
      // A V where the shirt shows; the coat crosses over below it.
      const n=1+fold/Math.hypot(x,q);
      position.push(x*n,y+.004*Math.sin(a*2),q*n+z);
      const shade=(1-.10*Math.abs(Math.sin(a))**8)*(1-.08*Math.max(0,-Math.sin(Math.atan2(y-.25,Math.abs(x)+.02)*7+1))*front)*(1-.16*smoothstep(y,.50,.52));
      color.push(...worn(.18*bell(y-.13,.05),a).map(v=>v*shade));uv.push(i/SEG*3,y*6);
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
function patch(points,lift,shade=[1,1,1],columns=3){
  const position=[],color=[],uv=[],index=[];
  const [a,b,c,d]=points,R=5;
  for(let r=0;r<=R;r++)for(let i=0;i<=columns;i++){
    const u=i/columns,v=r/R,x=lerp(lerp(a[0],b[0],u),lerp(d[0],c[0],u),v),y=lerp(lerp(a[1],b[1],u),lerp(d[1],c[1],u),v);
    position.push(x,y,chestDepth(x,y)-(typeof lift==='function'?lift(u,v):lift));color.push(...(typeof shade==='function'?shade(u,v):shade));uv.push(x*9,y*9);
  }
  for(let r=0;r<R;r++)for(let i=0;i<columns;i++){const p=r*(columns+1)+i,q=p+1,s=p+columns+1,t=s+1;index.push(p,q,s,q,t,s);}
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
        const smear=.5*bell(u-.19,.035)*bell(v-.42,.09)+.35*bell(u-.83,.05)*bell(v-.30,.07);
        color.push(...worn(.95*wet+smear,u).map(q=>q*shade));uv.push(u*4,v*4);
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

function headOf(rig,find,own){
  const {head}=rig;
  for(const name of ['EyesAndBrows','FittedMask','MaskLoops','NoseBridge','Ears','CroppedHair'])find(name).visible=false;
  // The planes of a real face, nobody's in particular, drained and kept dark.
  const face=sculpt('resident');face.morphAttributes={};
  const p=face.attributes.position,tone=face.attributes.color;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),ax=Math.abs(x),socket=bell(ax-.032,.021)*bell(y-.012,.0155),brow=bell(ax-.034,.021)*bell(y-.0335,.0052);
    const mouth=bell(x,.026)*bell(y+.0535,.0032),cheek=bell(ax-.056,.018)*bell(y+.036,.026),beard=smoothstep(-y,.036,.062)*(1-.6*bell(x,.018)*bell(y+.052,.01))+.7*bell(x,.026)*bell(y+.040,.007);
    const under=bell(ax-.031,.018)*bell(y+.006,.006);
    const k=(1-.80*socket)*(1-.62*brow)*(1-.62*mouth)*(1-.34*cheek)*(1-.26*beard)*(1-.22*under)*(.62+.38*smoothstep(-y,-.075,.02));
    tone.setXYZ(i,tone.getX(i)*k,tone.getY(i)*k*(.97-.02*beard),tone.getZ(i)*k*(.96+.05*beard));
    // hollow under the cheekbone and round the eye
    p.setZ(i,p.getZ(i)+.0042*cheek+.0042*socket+.0011*mouth);
  }
  face.computeVertexNormals();
  const skin=new THREE.MeshStandardMaterial({name:'Stalker/ShadowedFace',color:0x8c7c70,roughness:.66,vertexColors:true});
  const mask=new THREE.Mesh(face,skin);mask.name='Stalker_Face';mask.castShadow=mask.receiveShadow=true;head.add(mask);
  const skull=find('AdultFace');skull.material=skin;skull.scale.set(.92,.75,.72);skull.position.set(0,.014,.018);
  // Eyes half shut, far back under the brow: a little grey, a dark iris, one wet point of light.
  const at=(x,y)=>{let best=1,z=-.08;for(let i=0;i<p.count;i++){const q=(p.getX(i)-x)**2+(p.getY(i)-y)**2;if(q<best&&p.getZ(i)<0){best=q;z=p.getZ(i);}}return z;};
  const ep=[],ec=[],ei=[];
  const blot=(points,lift,tint)=>{const n=ep.length/3;for(const [x,y] of points){ep.push(x,y,at(x,y)-lift);ec.push(...tint);}for(let i=1;i<points.length-1;i++)ei.push(n,n+i,n+i+1);};
  for(const s of [-1,1]){
    const cx=s*.0322,cy=.0108,almond=(w,h1,h2,n=12)=>Array.from({length:n},(_,i)=>{const a=-i/n*TAU,x=Math.cos(a),y=Math.sin(a);return [cx+x*w,cy+(y>0?h1:h2)*y*Math.sqrt(Math.max(0,1-x*x*.6))+s*x*.0012];});
    blot(almond(.0155,.0052,.0044),.0004,[.05,.045,.045]);blot(almond(.0132,.0031,.0030),.0008,[.50,.47,.43]);
    blot(Array.from({length:12},(_,i)=>{const a=-i/12*TAU;return [cx+Math.cos(a)*.0044,cy-.0002+Math.sin(a)*.0030];}),.0012,[.035,.032,.03]);
    blot([[cx-.0024,cy+.0014],[cx-.0012,cy+.0021],[cx-.0002,cy+.0014],[cx-.0012,cy+.0007]],.0016,[1,1,1]);
    // The lid comes down over it.
    blot([[cx-.0145,cy+.0012],[cx-.0075,cy+.0050],[cx+.0015,cy+.0056],[cx+.0090,cy+.0046],[cx+.0148,cy+.0010],[cx+.0085,cy+.0017],[cx+.0005,cy+.0020],[cx-.0075,cy+.0019]].reverse(),.0019,[.21,.175,.155]);
  }
  const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.Float32BufferAttribute(ep,3));eg.setAttribute('color',new THREE.Float32BufferAttribute(ec,3));eg.setIndex(ei);eg.computeVertexNormals();
  const eye=new THREE.Mesh(eg,new THREE.MeshStandardMaterial({name:'Stalker/Eyes',color:0xb9b3aa,vertexColors:true,roughness:.35,side:THREE.DoubleSide}));eye.name='Stalker_Eyes';head.add(eye);
  const ears=[];
  for(const s of [-1,1]){
    const e=new THREE.TorusGeometry(.0165,.0048,7,16,Math.PI*1.45);e.scale(1,1.45,.8);e.rotateY(Math.PI/2);e.rotateX(s>0?.4:.4);e.translate(s*.0855,-.004,.004);ears.push(e);
    const lobe=new THREE.SphereGeometry(.0085,8,6);lobe.scale(.5,1.2,1);lobe.translate(s*.084,-.016,.001);ears.push(lobe);
  }
  const ear=mergeGeometries(ears);ear.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(ear.attributes.position.count*3).fill(.72),3));
  const earMesh=new THREE.Mesh(ear,skin);earMesh.name='Stalker_Ears';head.add(earMesh);

  // Hair that has been wet and left: a cap combed by the common tailor, and strands that came loose.
  const grain=hairGrain(false),hair=new THREE.MeshStandardMaterial({name:'Stalker/WetHair',color:0x2a2622,vertexColors:true,roughness:.62,map:grain,bumpMap:grain,bumpScale:.0009});
  const cap=new THREE.Mesh(comb('resident'),hair);cap.name='Stalker_Hair';cap.castShadow=true;cap.scale.set(1.0,.985,1.02);head.add(cap);
  const strands=[];let seed=11;const next=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const CLUMPS=[-.98,-.80,-.40,-.27,.16,.52,.63,1.0],REACH=[.045,.078,.040,.062,.088,.036,.058,.052];
  for(let i=0;i<40;i++){
    // Clumps, not a fringe: wet hair runs together towards its ends, all of it dragged to one side.
    const side=i<28,clump=i%8,spread=(next()-.5)*.20,a=side?CLUMPS[clump]+spread:(i%2?1:-1)*(1.2+.9*next()),long=side?REACH[clump]*(.72+.4*next()):.045+.035*next(),r=.092,wet=.55+.75*next();
    const root=[Math.sin(a)*r*.80,.092+.012*Math.cos(a),-Math.cos(a)*r*.86],swing=side?(.20+.10*Math.sin(clump*1.9)-spread*.85)/1.8:(next()-.35)*.035,out=side?1.035:1.03;
    const at=t=>{const y=root[1]-long*t*1.25-.018*t*t,aa=a+swing*(side?1.8*t*(.55+.45*t):t*1.8),bulge=1.0+.05*Math.sin(Math.PI*Math.min(1,t*1.1));
      const wide=Math.sqrt(Math.max(.1,1-((y-.035)/.112)**2));return [Math.sin(aa)*.0905*wide*out*bulge,y,-Math.cos(aa)*.0935*wide*out*bulge-.002];};
    const pts=[0,.25,.5,.75,1].map(at),g=strokeGeometry(pts,.0021*wet+.0008),q=g.attributes.position,total=q.count;
    // Thin to nothing at the end, flat against the skin.
    const curve=new THREE.CatmullRomCurve3(pts.map(v=>new THREE.Vector3(...v))),rows=total/5,c=new THREE.Vector3(),colors=[];
    for(let j=0;j<total;j++){const t=Math.floor(j/5)/(rows-1);curve.getPointAt(t,c);const f=1-.88*t*t;q.setXYZ(j,c.x+(q.getX(j)-c.x)*f*1.5,c.y+(q.getY(j)-c.y)*f,c.z+(q.getZ(j)-c.z)*f);const k=.62+.4*next()*.5;colors.push(k,k,k*.95);}
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));strands.push(g);
  }
  const loose=new THREE.Mesh(mergeGeometries(strands),hair);loose.name='Stalker_LooseHair';head.add(loose);
  own.push(cap,loose);
  return {skin,mask};
}

const SLEEVE=[[-.047,.004,.004],[-.044,.022,.024],[-.036,.037,.040],[-.021,.0490,.0520],[.000,.0565,.0600,.001],[.028,.0585,.0630,.002],[.066,.0570,.0620,.002],[.105,.0550,.0595,.001],
  [.142,.0535,.0565],[.172,.0525,.0550],[.196,.0520,.0545],[.218,.0520,.0545],[.240,.0515,.0540],[.262,.0505,.0525],[.286,.0495,.0510],[.314,.0480,.0495],[.348,.0460,.0475],[.384,.0440,.0455],[.418,.0425,.0440],[.446,.0415,.0430],[.466,.0415,.0430],[.472,.0400,.0415],[.466,.0360,.0375]];
const TROUSER=[[-.030,.078,.080],[.010,.081,.086],[.060,.080,.088],[.120,.075,.083],[.180,.070,.078],[.240,.066,.074],[.290,.063,.071],[.330,.061,.069],[.362,.060,.068],[.386,.060,.068],[.408,.060,.068],[.432,.059,.068],[.460,.057,.067],[.500,.056,.067],[.560,.054,.066],[.620,.052,.063],[.680,.051,.062],[.730,.052,.063],[.768,.054,.066],[.796,.057,.070],[.812,.058,.073],[.800,.050,.062]];

/** Dresses the common rig. Returns the moving parts and update(dt, state), called after the joints are set. */
export function dressStalker(root,rig){
  const find=name=>root.getObjectByName('Attendant_'+name),own=[];
  const {torso,hips}=rig;
  // A white coat that holds a little light of its own, so he reads as a pale shape at the far end of a dark hall.
  const cloth=find('ScrubTop').material;cloth.color.set(0xdfdbcc);cloth.emissive=new THREE.Color(0x8d8c82);cloth.emissiveIntensity=.22;cloth.vertexColors=true;cloth.roughness=.9;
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
  const {skin:faceSkin}=headOf(rig,find,own);neck.material=faceSkin;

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
    lapels.push(patch(lay([[.003,.258],[.012,.258],[.121,.402],[.050,.436]]),(u,v)=>.0068+.0060*Math.sin(Math.PI*u)*v,(u,v)=>{const k=1.0-.16*u*v;return [k,k,k*.99];},4));
    lapels.push(patch(lay([[.054,.441],[.112,.418],[.104,.470],[.064,.506]]),(u,v)=>.0088+.004*Math.sin(Math.PI*u),(u,v)=>[1.03,1.03,1.01],4));
  }
  const lapelMesh=new THREE.Mesh(mergeGeometries(lapels),lining);lapelMesh.name='Stalker_Lapels';lapelMesh.castShadow=true;torso.add(lapelMesh);
  // Collar standing round the neck, breast pocket, pens nobody has asked back, one button left.
  const trim=[];
  {const SEG=26,position=[],color=[],uv=[],index=[];
    for(let r=0;r<3;r++)for(let i=0;i<=SEG;i++){const a=lerp(-2.25,2.25,i/SEG),k=[0,.020,.002][r],o=[0,.004,.017][r];const w=.071+o,d=.063+o;position.push(Math.sin(a)*w,.508+k-.016*smoothstep(Math.abs(a),1.2,2.25)+.006*Math.cos(a),Math.cos(a)*d+.008);color.push(1.02,1.02,1);uv.push(i/SEG*2,r*.2);if(r<2&&i<SEG){const p=r*(SEG+1)+i;index.push(p,p+1,p+SEG+1,p+1,p+SEG+2,p+SEG+1);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();trim.push(g);}
  trim.push(patch([[.044,.246],[.112,.240],[.116,.318],[.046,.323]],.0042,(u,v)=>{const k=v>.95?1.05:.95-.05*(1-v);return [k,k,k*.98];}));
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
    sleeves.push(new ClothLimb({limb:rig.arms[i],joint:rig.elbows[i],length:.240,rings:SLEEVE,material:lining,name:'Stalker_Sleeve_'+s,inside:1,root:.075,segments:20,sag:.013,bunch:.011,seed:i*3.1+.7,
      tint:(u,a)=>worn(.75*smoothstep(u,.86,1)*(.6+.4*Math.sin(a*3+i))+(i?.35*bell(u-.70,.10)*Math.max(0,-Math.cos(a)):0),a)}));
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
  return {skirt,sleeves,trousers,hands,shirtMesh,lapelMesh,cloth,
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
