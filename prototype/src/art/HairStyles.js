// Everybody's own hair, as on the portrait in the dialogue box: combed lock by lock over the skull, from
// where it grows to where it falls. The locks are painted (HairLocks.webp); under them lies the old smooth cap
// (WitnessTailoring.comb), darker, so that no skin shows through. The face looks towards -Z.
import * as THREE from 'three';
import {preloadArtPass2Image} from './ArtPass2Assets.js';
import {Pieces,paintedMaterial} from './PaintedPieces.js';

const {sin,cos,sqrt,min,max,abs,PI}=Math,D=PI/180,mix=(a,b,t)=>a+(b-a)*t;
const rnd=n=>{const v=sin(n*127.1+3.7)*43758.5453;return v-Math.floor(v);},span=(n,a,b)=>a+(b-a)*rnd(n);
const PLACES={full:[.012,.004,.238,.985],thin:[.262,.004,.488,.985],wavy:[.512,.004,.738,.985],curlA:[.756,.004,.994,.246],curlB:[.756,.254,.994,.496],curlC:[.756,.504,.994,.746],curlD:[.756,.754,.994,.996]};
const SHEET=new URL('./HairLocks.webp',import.meta.url).href;
export const preloadHair=()=>preloadArtPass2Image(SHEET);
let material;const hairMaterial=()=>material??=paintedMaterial('HairLocks',SHEET,[512,512],{cut:.36,roughness:.56,keep:.30});
const SKULL=[.0965,.1165,.1060],MID=[0,.012,.006];
/** A point of the skull: around (0 the face, 90 the right ear of the picture's far side) and up (90 the crown). */
const on=([az,el],out=1)=>[MID[0]+SKULL[0]*sin(az*D)*cos(el*D)*out,MID[1]+SKULL[1]*sin(el*D)*out,MID[2]-SKULL[2]*cos(az*D)*cos(el*D)*out];
const skin=(p,out)=>{const q=p.map((v,i)=>(v-MID[i])/SKULL[i]),l=Math.hypot(...q)||1;return q.map((v,i)=>MID[i]+v/l*SKULL[i]*out);};
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

class Comb extends Pieces{
  constructor(colour,grey=0){super(PLACES);this.base=new THREE.Color(colour);this.grey=grey;this.n=0;}
  shade(k=1){const n=this.n++,v=k*span(n*3+1,.72,1.22),g=rnd(n*7)<this.grey?1.75:1,c=this.base;return [min(1.4,c.r*v*g),min(1.4,c.g*v*g),min(1.4,c.b*v*g*(g>1?1.04:1))];}
  /** from, to: [around, up] or a point. drop: how far it hangs on below. out: how far off the skull. */
  lock(from,to,{wide=.034,out=1.03,lift=.05,drop=0,inward=.12,what='full',rows=5,k=1,end=0}={}){
    const a=from.length===2?on(from):from,b=to.length===2?on(to):to,path=[],[u0,v0,u1,v1]=PLACES[what],tone=this.shade(k);
    for(let j=0;j<=rows;j++){const t=j/rows;path.push(skin(a.map((v,i)=>mix(v,b[i],t)),out+lift*sin(PI*min(1,t*1.15+.05))+end*t*t));}
    if(drop){const n=max(1,Math.round(drop/.032)),p=path.at(-1);for(let j=1;j<=n;j++){const t=j/n;path.push([p[0]*(1-inward*t*t),p[1]-drop*t,p[2]*(1-inward*.6*t*t)]);}}
    const last=path.length-1,ids=[];
    for(let j=0;j<=last;j++){
      const p=path[j],t=j/last,q=unit(path[min(last,j+1)].map((v,i)=>v-path[max(0,j-1)][i])),n=unit([(p[0]-MID[0])/SKULL[0],drop&&j>rows?.12:(p[1]-MID[1])/SKULL[1],(p[2]-MID[2])/SKULL[2]]),r=unit(cross(q,n)),w=wide/2*(what==='thin'?1:mix(.86,1,min(1,t*3)));
      for(const u of [-1,1])ids.push(this.vertex(p[0]+r[0]*w*u-n[0]*.0035,p[1]+r[1]*w*u-n[1]*.0035,p[2]+r[2]*w*u-n[2]*.0035,n[0]+r[0]*u*.45,n[1]+r[1]*u*.45,n[2]+r[2]*u*.45,u<0?u0:u1,mix(v0,v1,t),tone,mix(.70,1.06,min(1,t*2.2))));
    }
    for(let j=0;j<last;j++){const i=ids[j*2];this.index.push(i,i+1,i+2,i+1,i+3,i+2);}
  }
  curl(p,size,n,k=1){const d=unit(p.map((v,i)=>(v-MID[i])/SKULL[i]));this.disc(['curlA','curlB','curlC','curlD'][n%4],p,{yaw:Math.atan2(d[0],d[2])+span(n,-.35,.35),tip:Math.acos(max(-1,min(1,d[1])))+span(n*3,-.35,.35),spin:n*2.1,size,cup:-.10,tone:this.shade(k),flat:d});}
}
/** Where the hair begins, going round from the face to the nape. */
const line=az=>{const a=abs(az);return a<48?mix(35,30,a/48):a<72?mix(30,8,(a-48)/24):a<100?mix(8,6,(a-72)/28):mix(6,-34,min(1,(a-100)/40));};

// ---- ways of wearing it -------------------------------------------------------------------------------------
/** From a parting to both sides. part: how far round it lies; reach: how low the sides come. */
function parted(h,{part=30,reach=[8,2],drop=0,out=1.045,what='full',puff=.07,inward=.12,n=10}){
  const s=Math.sign(part)||1,A=on([part,46]),B=on([180,70]);
  for(const [layer,k] of [[0,.82],[1,1]])for(let i=0;i<n;i++){
    const u=(i+layer*.5)/n,root=skin(A.map((v,j)=>mix(v,B[j],u)),1.01);
    for(const q of [s,-s]){const far=q!==s,az=q*mix(58,136,u);h.lock(root,[az+span(h.n,-5,5),mix(reach[0],reach[1],u)+span(h.n*3,-5,5)-layer*4],{out:out+layer*.012,lift:(far?puff*1.35:puff*.7),wide:.040,what:layer&&i%3===0?'thin':what,drop:drop*(.8+.3*rnd(h.n)),inward,k,rows:6});}
  }
}
/** The back of the head, from the crown down. */
function behind(h,{low=-32,drop=0,out=1.04,what='full',inward=.10,from=96,n=12}={}){
  for(const [el,k,o] of [[74,.85,0],[44,.95,.5],[18,1.05,0]])for(let i=0;i<n;i++){const az=mix(from,360-from,(i+o)/(n-1+o)),e=az>180?360-az:az;h.lock([az,el],[az+span(h.n,-5,5),max(low,line(e)-4)+span(h.n*3,-4,4)],{out:out+(74-el)*.0003,lift:.03,wide:.042,what,drop:el<50?drop:0,inward,k,rows:el>60?6:4});}
}
/** Combed back from the forehead and the temples. to: how high at the back it is gathered. */
function back(h,{to=[180,8],out=1.03,puff=.05,what='full',spread=34,n=15}={}){
  for(const [layer,k] of [[0,.85],[1,1.05]])for(let i=0;i<n;i++){const az=mix(-94,94,(i+layer*.5)/(n-1+layer*.5)),s=Math.sign(az)||1,f=abs(az)/94;h.lock([az,line(az)+layer*13],[180-s*spread*mix(.15,1,f),to[1]+span(h.n,-7,7)],{out:out+layer*.012,lift:puff*(1-f*.7),wide:.040,what:layer&&i%4===1?'thin':what,k,rows:8});}
}
function knot(h,[az,el],off,r,k=1){const c=on([az,el],off);for(let i=0;i<17;i++){const q=1-2*(i+.5)/17,s=sqrt(1-q*q),a=i*2.4;const p=[c[0]+sin(a)*s*r,c[1]+q*r*.92,c[2]+cos(a)*s*r],d=unit([p[0]-c[0],p[1]-c[1],p[2]-c[2]]);h.disc(['curlA','curlB','curlC','curlD'][i%4],p,{yaw:Math.atan2(d[0],d[2]),tip:Math.acos(d[1]),spin:i*1.7,size:r*1.5,cup:-.14,tone:h.shade(k),flat:d});}}
/** Over the forehead. to: how low; sweep: sideways. */
function fringe(h,{to=20,sweep=0,wide=44,n=9,what='thin',out=1.06,from=62}){for(const [layer,k] of [[0,.86],[1,1.06]])for(let i=0;i<n;i++){const az=mix(-wide,wide,(i+layer*.5)/(n-1+layer*.5));h.lock([az*.55-sweep*.3,from],[az+sweep*(1-abs(az)/wide*.4),to+abs(az)*.06+span(h.n,-4,3)],{out:out+layer*.014,lift:.05,wide:.030,what:i%3?what:'full',k,rows:5});}}
/** Loose strands before and behind the ears. */
function wisps(h,{drop=.05,at=[52,60,70],low=6}){for(const s of [-1,1])for(const [i,az] of at.entries())h.lock([s*az*.8,34],[s*az,low-i*3],{out:1.05,lift:.04,wide:.017,what:'thin',drop:drop*(1-.2*i),inward:-.05,rows:4});}
/** A perm: curls over curls. */
function perm(h,{n=210,out=1.17,low=-30,size=.050,open=46}){for(let i=0;i<n;i++){const q=(i+.5)/n,el=Math.asin(1-q*(1-sin(low*D)))/D,az=((i*137.508)%360)-180,a=abs(az);if(a<open&&el<33||a<open+14&&el<14)continue;const k=out*span(i*3,.93,1.06)*(el<0?1.02:1);h.curl(on([az,el],k),size*span(i*5,.8,1.2),i,mix(.72,1.12,min(1,(el+30)/90)));}}
/** Cut close. */
function cropped(h,{out=1.012,tip=.012,front=32,n=300}){for(let i=0;i<n;i++){const q=(i+.5)/n,el=Math.asin(1-q*(1-sin(-28*D)))/D,az=((i*137.508)%360)-180;if(el<line(az)+(abs(az)<60?front-32:0))continue;const to=abs(az)<70||el>60?[az*.86,el-17]:[az+Math.sign(az)*4,el-20];h.lock([az,el],to,{out,lift:.008,end:tip/.09*.4,wide:.020,what:i%2?'thin':'full',rows:2,k:span(i*11,.8,1.0)});}}
/** Every which way. */
function tousled(h,{n=150,out=1.05,long=30,low=-24,wild=22,what='thin',size=.026}){for(let i=0;i<n;i++){const q=(i+.5)/n,el=Math.asin(1-q*(1-sin(low*D)))/D,az=((i*137.508)%360)-180;if(el<line(az)+4)continue;const to=az+span(i*3,-wild,wild)*1.3;h.lock([az,el],[to,max(abs(to)<56?15:-60,el-long*span(i*5,.6,1.2))],{out:out*span(i*7,.99,1.03),lift:.03,end:.05*rnd(i),wide:size,what:i%4?what:'wavy',rows:3,k:span(i,.85,1.1)});}}

const BLACK=0x2f2a28,SOOT=0x3a3431,BROWN=0x5b3d2a,CHESTNUT=0x6d452c,AUBURN=0x7c3a22,GREY=0x716d68,SILVER=0x8f8b84;
/** Who wears what: colour, how much of it is grey, and the combing. Names as on the portraits. */
export const STYLES={
  admin:[BLACK,0,h=>{parted(h,{part:14,reach:[-2,-12],out:1.05,puff:.09});behind(h,{low:-30});knot(h,[180,-24],1.18,.034);wisps(h,{drop:.045,at:[56,64]});}],
  lin:[BLACK,0,h=>{parted(h,{part:3,reach:[2,-8],puff:.05,out:1.035});behind(h);knot(h,[180,-14],1.20,.036);wisps(h,{drop:.055,at:[54,61,68]});}],
  ward5:[BLACK,0,h=>{back(h,{to:[180,52],puff:.09});behind(h,{n:10});knot(h,[180,64],1.24,.042);wisps(h,{drop:.030,at:[58,66]});}],
  triage:[CHESTNUT,0,h=>{parted(h,{part:26,reach:[2,-10],drop:.066,out:1.075,puff:.10,inward:.16,n:12});behind(h,{drop:.040,out:1.07,inward:.18,from:92});}],
  pharmacist:[CHESTNUT,0,h=>{back(h,{puff:.06,spread:28});behind(h);fringe(h,{to:15,n:12,wide:50,out:1.055});knot(h,[180,-18],1.20,.036);wisps(h,{drop:.060,at:[54,60,66]});}],
  clerk:[SOOT,.04,h=>perm(h,{n:230,out:1.20,low:-36,size:.054})],
  salon:[AUBURN,0,h=>perm(h,{n:260,out:1.25,low:-38,size:.058})],
  history:[GREY,.42,h=>{back(h,{to:[180,10],puff:.07});behind(h);knot(h,[180,-10],1.22,.040);}],
  mother:[SOOT,.34,h=>{back(h,{to:[180,2],puff:.10,what:'wavy',spread:42});behind(h);knot(h,[180,-14],1.20,.036);wisps(h,{drop:.040,at:[50,58,66]});}],
  volunteer:[SOOT,.30,h=>{parted(h,{part:-10,reach:[4,-6],puff:.06});behind(h);knot(h,[180,-16],1.20,.036);wisps(h,{drop:.035,at:[62,72]});}],
  cleaner:[SOOT,.10,h=>wisps(h,{drop:.030,at:[56,64,72],low:10})],
  er:[BLACK,0,h=>{behind(h);tousled(h,{n:120,out:1.045,long:30,wild:20});fringe(h,{to:24,sweep:12,out:1.05});}],
  resident:[BLACK,0,h=>{parted(h,{part:-34,reach:[14,2],what:'wavy',puff:.13,out:1.06});behind(h);fringe(h,{to:26,sweep:26,out:1.07,n:7});}],
  bridge:[BLACK,0,h=>{parted(h,{part:8,reach:[4,-8],what:'wavy',puff:.13,out:1.07,drop:.018});behind(h,{drop:.022,what:'wavy',out:1.055});}],
  second:[BLACK,0,h=>{parted(h,{part:-36,reach:[16,4],puff:.10,out:1.04});behind(h);}],
  office:[GREY,.50,h=>{back(h,{to:[180,0],puff:.08,spread:60});behind(h);}],
  log:[SOOT,.06,h=>{back(h,{to:[180,14],puff:.09,spread:66});behind(h);}],
  monitor:[GREY,.45,h=>cropped(h,{})],
  patrol:[SOOT,.28,h=>cropped(h,{tip:.008})],
  watch:[SOOT,.10,h=>cropped(h,{tip:.004})],
  rounds:[BLACK,0,h=>cropped(h,{tip:.014,front:30})],
  technician:[BLACK,0,h=>{behind(h);tousled(h,{n:90,long:32,wild:10});fringe(h,{to:21,sweep:4,n:10,out:1.045});}],
  outpatient:[BLACK,.05,h=>{for(const [el,k,o] of [[30,.9,0],[16,1.05,.5]])for(let i=0;i<20;i++){const az=mix(58,302,(i+o)/20),e=az>180?360-az:az;h.lock([az,el+(e>110?8:0)],[az+(az>180?-9:9),max(-32,line(e)-4)],{out:1.05,lift:.035,wide:.036,rows:4,k});}}],
  patient:[SILVER,.40,h=>{behind(h,{what:'wavy'});tousled(h,{n:170,out:1.075,long:22,wild:40,what:'wavy',size:.024});}]
};
/** The locks for one head, or null for somebody without a style of his own. */
export function hairLocks(id){
  const style=STYLES[id];if(!style)return null;
  const h=new Comb(style[0],style[1]);style[2](h);const m=h.mesh('Witness_HairLocks',hairMaterial());m.geometry.computeBoundingSphere();return m;
}
/** What lies under the locks: a thin shell on the skull, ending where the hair begins. bare: it is his crown. */
export function hairShell(bare=false){
  const position=[],colour=[],index=[],rows=9,cols=48;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const az=i/cols*360-180,low=bare&&abs(az)<120?mix(30,line(az),min(1,abs(az)/60)):line(az)-2,el=mix(low,90,(j/rows)**.9),out=mix(bare?.905:.965,bare?.965:1.0,min(1,j/2.2)),p=on([az,el],out);
    position.push(...p);const k=bare?mix(.86,1.06,min(1,j/4)):mix(.75,1,min(1,j/3))*(.9+.2*rnd(i*3+j));colour.push(k,k,k);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1;index.push(a,c,b,b,c,c+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colour,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(position.flatMap((v,i)=>i%3?[]:[position[i]*6,position[i+1]*6]),2));g.setIndex(index);g.computeVertexNormals();return g;
}
export const BARE=Object.freeze(['outpatient']);
export const hasLocks=id=>Object.hasOwn(STYLES,id);
