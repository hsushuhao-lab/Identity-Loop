import * as THREE from 'three';

// Someone is lying above the ceiling. It creaks; one tile is drawn aside from inside, no further than a
// hand's breadth, and in the slit there is nothing but dark. Then two eyes open in it. They are already
// looking at the player, they stay on whoever walks, they blink once. They are gone as suddenly as the
// tile is shut again. The ceiling itself keeps its shape: it is the one that hangs there.
// Origin: the middle of the tile, on the underside of the ceiling. +Z is where the player stands.
//
// What is above the ceiling would be hidden by it. So the face is drawn the same, seen from the player's
// eyes, but nearer: every point is moved along the line of sight until it is just below the ceiling, and
// whatever of it would not be seen through the slit is left out (`through`).

const {smoothstep,lerp,clamp}=THREE.MathUtils;
const bell=(t,w)=>Math.exp(-((t/w)**2));
const EDGE=.017;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const TILE=.60;
/** How far the tile is drawn aside: the slit. */
export const SLIT=.195;
/** Seconds: the slit is open, the eyes open, how long they stay, the tile is shut, all is quiet. */
export const CEILING_TIMES=Object.freeze({open:1.55,wait:2.2,eyes:.10,stare:5.2,shut:.62,away:2.0});
/** The face is drawn as large as a face, and shown nearly twice as large: it is seen from two metres below. */
const EYE=.0385,R=.0158,LARGE=1.75;
/** Half the distance between the eyes; the ball of an eye, as they are seen. */
export const APART=EYE*LARGE,BALL=R*LARGE;

const SPECKS=110;

/** An eye, +Z the way it looks: pupil wide with the dark, iris, the dark ring round it, the white and its veins. */
function eyeball(){
  const rings=[0,.15,.27,.275,.33,.40,.47,.52,.525,.57,.60,.72,.9,1.15,1.5,2.0],N=40,position=[],color=[],index=[],c=new THREE.Color();
  let seed=77;const next=()=>(seed=(seed*16807)%2147483647)/2147483647,streak=Array.from({length:N},()=>next()),vein=Array.from({length:N},()=>next());
  rings.forEach((a,r)=>{for(let k=0;k<N;k++){
    const u=k/N*Math.PI*2;position.push(R*Math.sin(a)*Math.cos(u),R*Math.sin(a)*Math.sin(u),R*Math.cos(a));
    if(a<=.27)c.setRGB(.004,.004,.005);
    else if(a<=.52){const m=(a-.27)/.25;c.setRGB(.34,.30,.21).lerp(new THREE.Color(.13,.15,.13),m).multiplyScalar(.66+.62*streak[k]);}
    else if(a<=.57)c.setRGB(.035,.035,.032);
    else{const red=smoothstep(a,.62,1.25)*(.25+.75*(vein[k]>.62?1:.25));c.setRGB(.70,.67,.58).lerp(new THREE.Color(.52,.20,.15),red*.62);}
    color.push(c.r,c.g,c.b);
  }});
  for(let r=0;r+1<rings.length;r++)for(let k=0;k<N;k++){const a=r*N+k,b=r*N+(k+1)%N;index.push(a,a+N,b,b,a+N,b+N);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setIndex(index);g.computeVertexNormals();return g;
}
/** Half a shell over the eye. The two halves turn about the line through both corners, as lids do. */
function lid(side){
  const g=new THREE.SphereGeometry(R*1.085,26,9,0,Math.PI*2,0,Math.PI/2);if(side<0)g.rotateX(Math.PI);
  const p=g.attributes.position,color=[];
  for(let i=0;i<p.count;i++){const edge=1-Math.min(1,Math.abs(p.getY(i))/R/.20),f=(.74-.40*edge)*(.93+.07*Math.sin(p.getY(i)*2600));color.push(f*.92,f*.76,f*.68);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));return g;
}
/** What can be seen of a face through a slit: brow, the bridge of the nose, hollows; at its edges it is the dark. */
function band(){
  const NX=46,NY=26,W=.100,H=.062,position=[],color=[],index=[];
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){
    const x=lerp(-W,W,i/NX),y=lerp(-H,H,j/NY),ax=Math.abs(x),dx=ax-EYE,d=Math.hypot(dx,y*1.12);
    let z=.004-.62*x*x/.1; // round the head
    z+=.0115*bell(y-.027,.0115)*(1-.55*bell(x,.014))+.0135*bell(x,.0105)*smoothstep(.040-y,0,.034)+.0055*bell(y+.043,.017)*bell(dx-.004,.024);
    z-=.0030*bell(d-.024,.0085);if(d<.0150)z-=.020*(1-smoothstep(d,.0120,.0150));
    position.push(x,y,z);
    const shade=.92-.30*bell(d-.024,.0100)-.42*bell(dx+.020,.012)*bell(y+.004,.02)-.34*bell(y+.025,.0065)*bell(dx,.024)-.26*bell(y-.0195,.0045)*bell(dx,.022),hair=bell(y-.0315,.0042)*bell(dx-.002,.026)*(.70+.3*Math.sin(x*1900+y*900)),far=Math.hypot(x/W,(y+.002)/H),out=(1-smoothstep(far,.42,.97))**1.4;
    const f=Math.max(0,shade*(1-.80*hair))*out*(.93+.07*Math.sin(x*820+y*510)*Math.sin(y*930-x*330));color.push(f*.92,f*.79,f*.70);
  }
  const row=NX+1;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*row+i;index.push(a,a+1,a+row,a+1,a+row+1,a+row);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));g.setIndex(index);g.computeVertexNormals();return g;
}

/** Draws a material only where it is seen through the slit. */
function through(material,slit){
  const own=material.onBeforeCompile;
  material.onBeforeCompile=(shader,renderer)=>{
    own?.call(material,shader,renderer);Object.assign(shader.uniforms,slit);
    shader.vertexShader='uniform mat4 slitRoot;\nvarying vec3 vSlit;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvSlit=(slitRoot*modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader='uniform vec3 slitEye;\nuniform vec4 slitEdge;\nvarying vec3 vSlit;\n'+shader.fragmentShader.replace('void main() {','void main() {\n  vec3 way=vSlit-slitEye;vec3 at=slitEye+way*(-slitEye.y/max(way.y,1e-4));\n  if(at.x<slitEdge.x||at.x>slitEdge.z||at.z<slitEdge.y||at.z>slitEdge.w)discard;');
  };
  material.customProgramCacheKey=()=>'ceiling-slit';return material;
}

export class CeilingEyes{
  /** ceiling: {material, uv:[four corners of the tile, back left, back right, front left, front right]} of the real one. */
  constructor({ceiling=null,tone=0x7d8678,noRay=()=>{}}={}){
    const root=this.root=new THREE.Group();root.name='CeilingEyes';
    const own=(geometry,material,x=0,y=0,z=0,parent=root)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.raycast=noRay;parent.add(m);return m;};
    this.slit={slitRoot:{value:new THREE.Matrix4()},slitEye:{value:V(0,-1.5,1.65)},slitEdge:{value:new THREE.Vector4()}};
    const skin=through(new THREE.MeshStandardMaterial({name:'CeilingEyes/Skin',color:0x5b5a58,vertexColors:true,roughness:.62,emissive:0x050505}),this.slit),dark=new THREE.MeshBasicMaterial({color:0x010202});
    const board=ceiling?.material||new THREE.MeshLambertMaterial({color:tone,emissive:new THREE.Color(tone).multiplyScalar(.20)});this.uv=ceiling?.uv||[[0,1],[1,1],[0,0],[1,0]];
    this.void=own(new THREE.PlaneGeometry(TILE,TILE).rotateX(Math.PI/2),dark,0,-.0010,0);this.void.name='CeilingEyes_Gap';
    // The tile, as much of it as is still in its frame, and its broken edge.
    const sheet=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(8),2));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,-1,0,0,-1,0,0,-1,0,0,-1,0]),3));g.setIndex([0,1,2,2,1,3]);g.boundingSphere=new THREE.Sphere(V(),TILE);return g;};
    this.tile=own(sheet(),board,0,-.0022,0);this.tile.name='CeilingEyes_Tile';this.edge=own(sheet(),new THREE.MeshLambertMaterial({color:0x4d4f48}),0,-.0024,0);this.edge.name='CeilingEyes_Edge';
    // The rails it lies on.
    const rails=[];for(const e of [-1,1]){rails.push([TILE+.014,.014,0,e*TILE/2],[.014,TILE+.014,e*TILE/2,0]);}
    for(const [w,d,x,z] of rails){const g=new THREE.BoxGeometry(w,.010,d),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,this.uv[0][0]+uv.getX(i)*.004,this.uv[0][1]+uv.getY(i)*.004);own(g,board,x,-.004,z).name='CeilingEyes_Rail';}
    // Mineral dust: small grains, each falling in its own time.
    const grains=new THREE.BufferGeometry();grains.setAttribute('position',new THREE.BufferAttribute(new Float32Array(SPECKS*9),3));grains.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(SPECKS*9).map((_,i)=>i%3===2?.8:i%3?-.6:0),3));
    grains.boundingSphere=new THREE.Sphere(V(0,-1,.1),1.7);this.grains=own(grains,new THREE.MeshBasicMaterial({color:0x9c9f90,side:THREE.DoubleSide}));this.grains.name='CeilingEyes_Dust';
    let seed=9;const next=()=>(seed=(seed*16807)%2147483647)/2147483647;
    this.specks=Array.from({length:SPECKS},(_,i)=>({burst:i%5<2?0:i%5<4?1:2,wait:next()*next()*1.1,x:(next()-.5)*.62,z:lerp(-.02,.34,next()),size:.0016+.0040*next()**3,drift:(next()-.5)*.10,air:.55+1.9*next(),spin:next()*6}));
    // The face, and in it two eyes that turn by themselves.
    this.near=new THREE.Group();root.add(this.near);this.face=new THREE.Group();this.face.scale.setScalar(LARGE);this.near.add(this.face);const skull=own(band(),skin,0,0,0,this.face);skull.name='CeilingEyes_Face';
    const wet=through(new THREE.MeshStandardMaterial({name:'CeilingEyes/Wet',vertexColors:true,roughness:.14,emissive:0x2a2a26}),this.slit),glint=through(new THREE.MeshBasicMaterial({color:0xdfe8df,transparent:true,opacity:.9,depthWrite:false}),this.slit);
    const ball=eyeball(),upper=lid(1),lower=lid(-1),drop=new THREE.CircleGeometry(.0017,12);
    this.eyes=[-1,1].map(side=>{
      const at=new THREE.Group();at.position.set(side*EYE,0,-.0065);this.face.add(at);const eye=own(ball,wet,0,0,0,at);eye.name='CeilingEyes_Ball';
      const up=own(upper,skin,0,0,0,at),down=own(lower,skin,0,0,0,at);up.name=down.name='CeilingEyes_Lid';
      // The light of the hall stands in both eyes at the same place, whichever way they turn.
      const light=own(drop,glint,-.0032,.0040,R+.0006,at);light.name='CeilingEyes_Glint';light.renderOrder=3;
      return {side,at,eye,up,down,light};
    });
    this.rest();
  }
  rest(){this.update({phase:'precursor',t:0});}
  /** How far the lids are apart, 1 awake; more is staring. */
  lids(phase,t){
    if(phase==='precursor')return 0;if(phase==='aftermath')return 1.28;
    const open=smoothstep(t,CEILING_TIMES.eyes,CEILING_TIMES.eyes+.11),wide=.34*open*(1-smoothstep(t,.5,1.3)),blink=t>2.75&&t<2.99?1-Math.abs((t-2.87)/.12)**1.6:0;
    return (open+wide+.30*smoothstep(t,CEILING_TIMES.stare-.5,CEILING_TIMES.stare-.35))*(1-blink);
  }
  /**
   * phase: precursor (it gives, the tile is drawn aside), payoff (the eyes), aftermath (shut).
   * t: seconds in it. at: the player's eyes, seen from the middle of the tile. still: reduced motion.
   */
  update({phase,t,at=this.at||V(0,-1.5,1.65),still=false}){
    this.at=at;const T=CEILING_TIMES,shake=still?0:1,before=phase==='precursor',after=phase==='aftermath';
    // --- the tile: drawn aside in two pulls; at the end it is thrown shut, and rattles in its frame
    const open=before?.40*smoothstep(t,.62,.86)+.60*smoothstep(t,1.18,T.open):after?1-smoothstep(t,T.shut-.17,T.shut):1,d=SLIT*open;
    const jolt=before?.003*shake*Math.sin(t*39)*(bell(t-.30,.12)+bell(t-.96,.12)):after&&t>T.shut?.004*shake*Math.exp(-(t-T.shut)*9)*Math.sin((t-T.shut)*46):0;this.open=open;
    const h=TILE/2,front=h-d+Math.min(0,jolt),p=this.tile.geometry.attributes.position,uv=this.tile.geometry.attributes.uv,skew=.010*open;
    p.setXYZ(0,-h,0,-h);p.setXYZ(1,h,0,-h);p.setXYZ(2,-h,0,front-skew);p.setXYZ(3,h,0,front);p.needsUpdate=true;
    const back=d/TILE,mix=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)],[bl,br,fl,fr]=this.uv;[mix(bl,fl,back),mix(br,fr,back),fl,fr].forEach((q,i)=>uv.setXY(i,q[0],q[1]));uv.needsUpdate=true;
    // Its thickness, as it is seen from where the player stands.
    const e=this.edge.geometry.attributes.position,deep=Math.min(d,EDGE*clamp(at.z/Math.max(.4,-at.y),.15,2.2));e.setXYZ(0,-h,0,front-skew);e.setXYZ(1,h,0,front);e.setXYZ(2,-h,0,front-skew+deep);e.setXYZ(3,h,0,front+deep);e.needsUpdate=true;this.edge.visible=d>.004;
    this.slit.slitEdge.value.set(-h+.007,front+deep,h-.007,h-.018);
    this.dust(phase,t);this.watch(phase,t,shake);
  }
  dust(phase,t){
    // Three falls: when it first gives, when the arm comes, when the tile drops back.
    const T=CEILING_TIMES,p=this.grains.geometry.attributes.position,a=p.array,since=[phase==='precursor'?t-.22:9,phase==='payoff'?t:phase==='precursor'?t-.86:9,phase==='aftermath'?t-T.shut:9];let any=false;
    this.specks.forEach((s,i)=>{
      const f=since[s.burst]-s.wait,o=i*9,fall=f>0?s.air*(f-(1-Math.exp(-3.2*f))/3.2):0;
      if(f<=0||fall>2.4||f>3){a.fill(0,o,o+9);return;}
      any=true;const x=s.x+s.drift*f+.012*Math.sin(f*3+s.spin),y=-.01-fall,z=s.z+.35*s.drift*f,q=s.size,c=Math.cos(s.spin+f*5)*q,d=Math.sin(s.spin+f*5)*q;
      a[o]=x-c;a[o+1]=y-d;a[o+2]=z;a[o+3]=x+c;a[o+4]=y+d*.6;a[o+5]=z;a[o+6]=x-d*.7;a[o+7]=y+c*1.2;a[o+8]=z+q*.5;
    });
    this.grains.visible=any;if(any)p.needsUpdate=true;
  }
  /** The face lies behind the slit, turned to the player; the eyes are quicker than the head. */
  watch(phase,t,shake){
    const T=CEILING_TIMES,face=this.face,gone=phase==='aftermath'?smoothstep(t,.10,.38):0,come=phase==='precursor'?0:phase==='payoff'?smoothstep(t,0,.09):1;
    face.visible=come>0&&gone<.99;if(!face.visible)return;
    const mid=TILE/2-SLIT/2+.004,want=_a.copy(this.at),side=clamp(Math.atan2(want.x,Math.max(.25,want.z)),-.95,.95),reach=Math.hypot(want.x,want.z),down=Math.atan2(-want.y,Math.max(.35,reach));
    // In the middle of the slit, whatever the angle.
    const high=lerp(.100,.070,smoothstep(down,.75,1.25))+.07*gone;
    face.position.set(.055*Math.sin(side)+.0012*shake*Math.sin(t*1.9),high+.0012*shake*Math.sin(t*1.7),mid-high*want.z/-want.y-.030*gone);
    // Along the lines of sight to just below the ceiling.
    const k=this.k=(-want.y-.006)/(-want.y+high+.075);this.near.scale.setScalar(k);this.near.position.copy(want).multiplyScalar(1-k);
    this.root.updateWorldMatrix(true,false);this.slit.slitRoot.value.copy(this.root.matrixWorld).invert();this.slit.slitEye.value.copy(want);
    _d.copy(want).sub(face.position).normalize();_m.lookAt(_d,_o,UP);face.quaternion.setFromRotationMatrix(_m);face.rotation.z+=.045;
    // Small jumps of the gaze: nobody holds his eyes quite still.
    const hop=Math.floor(t*1.6),jx=shake*.020*Math.sin(hop*12.9898),jy=shake*.014*Math.sin(hop*78.233),apart=this.lids(phase,t);face.updateWorldMatrix(true,false);
    for(const e of this.eyes){
      this.root.localToWorld(_b.copy(want));e.at.worldToLocal(_b);
      const yaw=clamp(Math.atan2(_b.x,_b.z),-.5,.5)+jx,pitch=clamp(Math.atan2(-_b.y,Math.hypot(_b.x,_b.z)),-.4,.4)+jy;e.yaw=yaw;e.pitch=pitch;
      e.eye.rotation.set(pitch,yaw,0,'YXZ');e.up.rotation.x=.10-(.50*apart)+pitch*.6;e.down.rotation.x=.10+.24*apart+pitch*.3;
      e.light.visible=apart>.35;e.light.position.set(-.0032+yaw*.006,.0040-pitch*.004,Math.sqrt(R*R-.000027)+.0010);
    }
  }
}
const UP=V(0,1,0),_a=V(),_b=V(),_d=V(),_o=V(),_m=new THREE.Matrix4();
