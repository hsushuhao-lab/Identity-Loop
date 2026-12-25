import * as THREE from 'three';
import {ClothLimb} from './ClothLimb.js';
import {FINGERS,HumanHand,blendPose} from './HumanHand.js';

// Someone is lying above the ceiling. It gives under the weight; a tile is drawn back from
// inside; four fingers take hold of its edge. Then an elbow comes out of the gap, the forearm
// unfolds after it, and the hand looks for whoever is standing there: it sweeps, waits, sweeps
// again, stops dead. It is gone faster than it came, and the tile drops back into its place.
// Origin: the middle of the tile, on the underside of the ceiling. +Z is where the player stands.

const {smoothstep,lerp,clamp}=THREE.MathUtils;
const bell=(t,w)=>Math.exp(-((t/w)**2));
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const TILE=.60;
/** Seconds: the tile is back, the fingers hold it, the arm is out, how long it searches, the tile has dropped, all is quiet. */
export const CEILING_TIMES=Object.freeze({open:1.55,fingers:2.35,down:.72,reach:4.1,shut:1.25,away:2.6});
export const UPPER=.285,FOREARM=.258,HAND=.19;
/** How far the ceiling hangs down: while something crawls, and with an arm's weight in it. */
export const SAG=Object.freeze({before:.14,most:.46,after:.05});

/** Eased steps through [time, ...values]. */
function through(keys,t,out){
  const n=keys[0].length-1;let i=1;while(i<keys.length-1&&t>keys[i][0])i++;
  const a=keys[i-1],b=keys[i],k=clamp((t-a[0])/(b[0]-a[0]),0,1),e=k*k*k*(k*(k*6-15)+10);
  for(let j=1;j<=n;j++)out[j-1]=a[j]+(b[j]-a[j])*e;return out;
}
// Where the wrist goes while it searches, below the middle of the sagging frame. Not a wave: it
// tries one side, waits, tries lower, comes across, and then knows.
const SEARCH=[[0,.02,-.300,0.245],[.30,.02,-.300,0.245],[.82,-.185,-.250,0.260],[1.12,-.190,-.258,0.260],[1.42,-.11,-.345,0.300],[1.62,-.095,-.345,0.300],
  [2.16,.150,-.275,0.330],[2.38,.155,-.282,0.330],[2.80,.030,-.350,0.335],[2.95,.020,-.336,0.330],[4.2,.020,-.336,0.330]];
const STILL=2.95; // from here it does not move at all
// Fingers over an edge: along the top of the tile, down across it, and back under.
const EDGE={thumb:[-.45,-.1,-.25,.60],index:[.34,1.42,.80,.05],middle:[.30,1.46,.84,0],ring:[.32,1.44,.82,-.05],little:[.40,1.36,.78,-.13]};
const REACH={thumb:[-.22,.10,.05,.42],index:[.02,.20,.10,.13],middle:[.16,.30,.14,.01],ring:[.30,.42,.20,-.06],little:[.26,.36,.18,-.20]};
const LIMP={thumb:[.10,.24,.22,.18],index:[.22,.34,.18,.04],middle:[.42,.52,.26,0],ring:[.56,.62,.30,-.02],little:[.50,.56,.28,-.08]};
const TAKE={thumb:[.22,.44,.55,.30],index:[.30,.96,.62,.10],middle:[.52,1.16,.70,.01],ring:[.66,1.20,.72,-.05],little:[.62,1.02,.62,-.16]};
const OPEN={thumb:[-.28,.06,-.05,.52],index:[-.02,.13,.08,.17],middle:[.05,.17,.09,.02],ring:[.12,.24,.12,-.09],little:[.08,.26,.14,-.25]};

// Upper arm and forearm in one skin: distance from the shoulder, half thickness, half breadth.
// The breadth lies along the hand's own: a wrist is flat, not round.
const HALF=[[-.05,.030,.034],[-.02,.041,.046],[.03,.0415,.0475],[.10,.0400,.0470],[.17,.0380,.0440],[.225,.0355,.0405],[.262,.0350,.0405],[.285,.0355,.0425],[.310,.0370,.0445],[.345,.0375,.0450],
  [.380,.0355,.0425],[.415,.0318,.0385],[.450,.0275,.0345],[.480,.0238,.0312],[.505,.0212,.0292],[.525,.0196,.0284],[.545,.0186,.0276]];
const RINGS=(()=>{const out=[];for(let i=0;i<=34;i++){const s=lerp(HALF[0][0],HALF.at(-1)[0],i/34);let k=0;while(k<HALF.length-2&&HALF[k+1][0]<s)k++;const [a,b]=[HALF[k],HALF[k+1]],t=smoothstep(s,a[0],b[0]);out.push([s,lerp(a[1],b[1],t),lerp(a[2],b[2],t)]);}return out;})();
const mottle=(a,s,n)=>Math.sin(a*2.3+s*37+n)*Math.sin(a*1.1-s*23+n*2.1)+.6*Math.sin(a*5.1+s*71+n*1.3)*Math.sin(s*49-a*2+n);
const GOWN=[.60,.80,.86]; // washed-out hospital blue, against the colour of the skin

function chips(){ // a mineral tile with a corner gone
  const s=new THREE.Shape(),h=TILE/2-.004;
  s.moveTo(-h+.09,-h);s.lineTo(h,-h);s.lineTo(h,h);s.lineTo(-h,h);s.lineTo(-h,-h+.13);s.lineTo(-h+.022,-h+.112);s.lineTo(-h+.031,-h+.075);s.lineTo(-h+.062,-h+.060);s.lineTo(-h+.066,-h+.022);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:false});g.rotateX(Math.PI/2);return g;
}
const SPECKS=130;

export class CeilingHands{
  constructor({skin=null,tile=null,dark=null,steel=null,tone=0x7d8678,noRay=()=>{}}={}){
    const root=this.root=new THREE.Group();root.name='CeilingHands';
    const own=(geometry,material,x=0,y=0,z=0,parent=root)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.raycast=noRay;parent.add(m);return m;};
    this.skin=skin||new THREE.MeshStandardMaterial({name:'CeilingHands/Skin',color:0xc6b29d,vertexColors:true,roughness:.70,emissive:0x2b2a23});
    dark??=new THREE.MeshBasicMaterial({color:0x010202});steel??=new THREE.MeshLambertMaterial({color:0x7f8985});tile??=new THREE.MeshLambertMaterial({color:tone,emissive:new THREE.Color(tone).multiplyScalar(.20)});
    this.void=own(new THREE.PlaneGeometry(TILE-.006,TILE-.006).rotateX(Math.PI/2),dark,0,-.002,0);this.void.name='CeilingHands_Gap';
    // The grid that carries the tile, and the ceiling round it that comes down with it.
    this.frame=new THREE.Group();root.add(this.frame);
    for(const s of [-1,1]){own(new THREE.BoxGeometry(TILE+.03,.012,.022),steel,0,-.004,s*TILE/2,this.frame);own(new THREE.BoxGeometry(.022,.012,TILE+.03),steel,s*TILE/2,-.004,0,this.frame);}
    this.bulge=own(this.flaps(),tile);this.bulge.name='CeilingHands_Bulge';this.bulge.visible=false;
    // Seen through the gap, the same shape from inside is nothing but dark.
    const inside=new THREE.BufferGeometry(),faces=this.bulge.geometry.index.array.slice();for(let i=0;i<faces.length;i+=3){const a=faces[i];faces[i]=faces[i+1];faces[i+1]=a;}
    inside.setAttribute('position',this.bulge.geometry.attributes.position);inside.setIndex(new THREE.BufferAttribute(faces,1));this.inside=own(inside,dark);this.inside.name='CeilingHands_Inside';
    this.panel=new THREE.Group();this.frame.add(this.panel);
    const slab=own(chips(),tile,0,.008,0,this.panel);slab.name='CeilingHands_Tile';slab.castShadow=true;
    // Mineral dust: many small grains, each falling in its own time.
    const grains=new THREE.BufferGeometry();grains.setAttribute('position',new THREE.BufferAttribute(new Float32Array(SPECKS*9),3));grains.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(SPECKS*9).map((_,i)=>i%3===2?.8:i%3?-.6:0),3));
    grains.boundingSphere=new THREE.Sphere(V(0,-1,.1),1.7);this.grains=own(grains,new THREE.MeshBasicMaterial({color:0x9c9f90,side:THREE.DoubleSide}));this.grains.name='CeilingHands_Dust';
    let seed=9;const next=()=>(seed=(seed*16807)%2147483647)/2147483647;
    this.specks=Array.from({length:SPECKS},(_,i)=>({burst:i%5<2?0:i%5<4?1:2,wait:next()*next()*1.1,x:(next()-.5)*.62,z:lerp(-.02,.34,next()),size:.0016+.0042*next()**3,drift:(next()-.5)*.10,air:.55+1.9*next(),spin:next()*6}));
    this.right=this.arm(1);this.left=this.arm(-1);this.dress(this.right);this.band(this.right);this.whiten(this.left);
    this.from=V();this.rest();
  }
  /** The ceiling between the undisturbed grid and the frame that has come down. */
  flaps(){
    const N=6,position=[],index=[];this.flap=[];
    for(let side=0;side<4;side++){
      const c=[1,0,-1,0][side],s=[0,1,0,-1][side],first=position.length/3;
      for(let r=0;r<=N;r++)for(const e of [-1,1]){const t=r/N,d=lerp(.80,TILE/2+.004,t),w=(d-.012)*e;position.push(d*s+w*c,0,d*c-w*s);this.flap.push(t);
        if(e>0&&r<N){const a=first+r*2;index.push(a,a+2,a+1,a+1,a+2,a+3);}}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals();return g;
  }
  arm(side){
    const limb=new THREE.Group(),elbow=new THREE.Group(),wrist=new THREE.Group();elbow.position.y=-UPPER;limb.add(elbow);wrist.position.y=-FOREARM;elbow.add(wrist);this.root.add(limb);
    const n=side*1.7+3;
    const cloth=new ClothLimb({limb,joint:elbow,length:UPPER,rings:RINGS,material:this.skin,name:'CeilingHands_Arm_'+side,inside:1,segments:26,sag:0,bunch:.0025,seed:n,folds:0,
      shape:(a,s,p)=>{
        const u=(s-UPPER)/FOREARM,back=p.x*side>0,x=Math.abs(p.x),front=p.z<0;
        // The mass of the forearm lies towards the thumb and on the side of the palm, high up; the point of the elbow behind.
        if(u>0){const mass=bell(u-.20,.20);p.z-=front?.0075*mass:0;p.x-=side*.0055*mass*(back?0:x/.036);
          if(back)p.x+=side*.0032*bell(u-.955,.035)*bell(p.z-.015,.010);}
        p.z+=front?0:.0085*bell(s-UPPER+.004,.020)*bell(p.x,.022);
        if(u<0&&front)p.z-=.0060*bell(s-.12,.065);
      },
      tint:(u,a,s)=>{
        const lit=.05+.95*smoothstep(s,.0,.15),m=mottle(a,s,n),cold=clamp(.5+.5*m,0,1),inner=Math.sin(a)*side<0;
        const vein=bell(Math.sin(a*1.02+s*8+n)-.28-.25*Math.sin(s*19),.075)*smoothstep(s,.30,.36)*(inner?1:.45);
        const bruise=.75*bell(s-.405,.030)*bell(Math.sin(a*.5+.7),.42)+.45*bell(s-.20,.035)*bell(Math.sin(a*.5-.5),.35);
        const dirt=clamp(.55*Math.max(0,mottle(a*1.7,s*1.6,n+4))**2+.30*smoothstep(s,.47,.545)*(.5+.5*Math.sin(a*4+1))+.35*bell(s-UPPER,.018),0,.7);
        const k=lit*(1-.20*cold)*(1-dirt*.72);
        return [k*(1-.20*vein-.34*bruise-.05*cold),k*(.945-.10*vein-.46*bruise-.03*dirt),k*(.885+.02*vein-.22*bruise+.03*cold-.12*dirt)];
      }});
    cloth.mesh.raycast=()=>{};
    const hand=new HumanHand({side,material:this.skin,pose:LIMP,name:'CeilingHands_Hand_'+side});hand.mesh.raycast=()=>{};hand.mesh.scale.setScalar(1.05);wrist.add(hand.mesh);
    // Black under the nails and in the lines, blood gone dark beneath some of them, cold blotches, plaster on the knuckles.
    const c=hand.geometry.attributes.color=hand.geometry.attributes.color.clone(),p=hand.geometry.attributes.position;
    for(let i=0;i<c.count;i++){
      let r=c.getX(i),g=c.getY(i),b=c.getZ(i);const y=p.getY(i),z=p.getZ(i),back=p.getX(i)*side>0;
      const nail=r>.86&&g/r<.875&&back&&y<-.10||r>.86&&g/r<.87&&back,edge=r<.40;
      if(edge){r=.10;g=.085;b=.07;}
      else if(nail){const old=.5+.5*Math.sin(z*160+side*2);r=lerp(.62,.34,old);g=lerp(.50,.21,old);b=lerp(.46,.26,old);}
      else{
        const m=mottle(z*70,y*1.3,n),cold=clamp(.5+.5*m,0,1),dirt=clamp(.42*Math.max(0,mottle(z*110,y*2.2,n+2))+(back?.04:.14)+.20*smoothstep(-y,.135,.19),0,.55),dust=back?.18*Math.max(0,Math.sin(i*12.9)*Math.sin(y*210)):0;
        const k=(1-.15*cold)*(1-dirt*.75);r=lerp(r*k*(1-.05*cold),.80,dust);g=lerp(g*k*.965,.80,dust);b=lerp(b*k*(.955+.05*cold),.76,dust);
      }
      c.setXYZ(i,r,g,b);
    }
    return {side,limb,elbow,wrist,cloth,hand,wear:null,pose:blendPose('rest','rest',0)};
  }
  /** What is left of a sleeve: torn off above the elbow. */
  dress(arm){
    const rings=[[-.06,.040,.044],[-.02,.053,.058],[.04,.054,.060],[.10,.053,.060],[.15,.052,.059],[.19,.053,.060],[.222,.056,.063],[.236,.057,.064],[.230,.051,.057],[.18,.046,.052]];
    const torn=a=>.030*Math.sin(a*3+1)+.018*Math.sin(a*7+2)+.012*Math.sin(a*13);
    const wear=arm.wear=new ClothLimb({limb:arm.limb,joint:arm.elbow,length:UPPER,rings,material:this.skin,name:'CeilingHands_Sleeve',inside:1,segments:30,sag:.018,bunch:.004,seed:6,folds:1.5,
      shape:(a,s,p)=>{p.y-=torn(a)*smoothstep(s,.13,.23);},
      tint:(u,a,s)=>{const k=(.06+.94*smoothstep(s,.02,.16))*(1-.30*Math.max(0,Math.sin(a*4+s*40))**2)*(u>.93?.35:1)*(1-.35*bell(Math.sin(a*1.5+s*12),.3)*smoothstep(s,.08,.2));return GOWN.map((v,i)=>v*k*(1-.06*i*smoothstep(s,.16,.23)));}});
    wear.mesh.raycast=()=>{};
  }
  band(arm){
    // The band of someone who was admitted. What was written on it has rubbed off.
    const g=new THREE.CylinderGeometry(.0345,.0335,.021,26,1,true);g.scale(.72,1,1.0);const n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){const k=1.18-.50*Math.max(0,Math.sin(i*2.6))**3;c.set([k,k*1.07,k*1.12],i*3);}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));g.deleteAttribute('uv');
    const m=new THREE.Mesh(g,this.skin);m.name='CeilingHands_Band';m.position.y=-FOREARM+.034;m.rotation.set(.10,0,.12);m.raycast=()=>{};arm.elbow.add(m);
  }
  /** Where a hand holds on with all it has, the blood leaves the knuckles. */
  whiten(arm){
    const h=arm.hand;h.set('fist');const p=h.geometry.attributes.position,c=h.geometry.attributes.color,at=h.bones.map(m=>V().setFromMatrixPosition(m)),q=V();
    for(let i=0;i<p.count;i++){q.set(p.getX(i)*arm.side,p.getY(i),p.getZ(i));let k=0;for(let f=1;f<5;f++)k=Math.max(k,bell(q.distanceTo(at[2+f*3])-.009,.007),.8*bell(q.distanceTo(at[1+f*3])-.010,.007),.6*bell(q.distanceTo(at[3+f*3])-.007,.005));
      if(k>.05&&c.getX(i)>.3)c.setXYZ(i,lerp(c.getX(i),1.16,k),lerp(c.getY(i),1.10,k),lerp(c.getZ(i),1.02,k));}
    h.set(LIMP);
  }

  rest(){this.update({phase:'precursor',t:0});}
  /**
   * phase: precursor (it gives, the tile goes, fingers take hold), payoff (the arm), aftermath.
   * t: seconds in it. toward: how far to the side the player stands, radians about Y. still: reduced motion.
   */
  update({phase,t,toward=0,still=false}){
    const T=CEILING_TIMES,shake=still?0:1,before=phase==='precursor',after=phase==='aftermath';
    // --- the ceiling
    let sag;
    if(before)sag=SAG.before*(.42*smoothstep(t,.22,.34)+.58*smoothstep(t,.86,1.02))+.0035*shake*Math.sin(t*39)*(bell(t-.30,.12)+bell(t-.96,.12));
    else if(!after){const f=Math.max(0,t-.05);sag=SAG.before+(SAG.most-SAG.before)*(1-Math.exp(-f*8.5)*Math.cos(f*(still?0:19)));}
    else sag=lerp(SAG.most,SAG.after,smoothstep(t,.10,.75))+.018*shake*bell(t-T.shut-.03,.05);
    this.sag=sag;this.frame.position.y=-sag;this.frame.rotation.z=(after?.4:1)*.16*sag;
    this.bulge.visible=this.inside.visible=sag>.004;
    if(this.bulge.visible){const p=this.bulge.geometry.attributes.position;for(let i=0;i<p.count;i++){const k=this.flap[i];p.setY(i,-.001-sag*k*k*(1.9-.9*k)+(k>.9?.16*sag*p.getX(i):0));}p.needsUpdate=true;this.bulge.geometry.computeVertexNormals();}
    // --- the tile: lifted at one side, drawn back in two pulls; at the end it slides and falls home
    const open=before?.46*smoothstep(t,.62,.92)+.54*smoothstep(t,1.18,T.open):after?1-smoothstep(t,T.shut-.26,T.shut-.05):1;
    const drop=after?smoothstep(t,T.shut-.08,T.shut):0,rattle=after?shake*Math.exp(-Math.max(0,t-T.shut)*9)*Math.sin(Math.max(0,t-T.shut)*46)*(t>T.shut?1:0):0;
    this.panel.position.set(.018*open,(before?.020*smoothstep(t,.50,.66):.020*(1-drop))+.004*rattle,-.335*open);
    this.panel.rotation.set(.075*open+.020*rattle,.055*open,(before?.03*smoothstep(t,.50,.62)*(1-smoothstep(t,.7,.95)):0)+.016*rattle);
    this.dust(phase,t);this.hold(this.left,phase,t,shake);this.search(this.right,phase,t,toward,shake);
  }
  dust(phase,t){
    // Three falls: when it first gives, when the arm comes, when the tile drops back.
    const T=CEILING_TIMES,p=this.grains.geometry.attributes.position,a=p.array,since=[phase==='precursor'?t-.22:9,phase==='payoff'?t:phase==='precursor'?t-.86:9,phase==='aftermath'?t-T.shut:9];let any=false;
    this.specks.forEach((s,i)=>{
      const f=since[s.burst]-s.wait,o=i*9,fall=f>0?s.air*(f-(1-Math.exp(-3.2*f))/3.2):0;
      if(f<=0||fall>2.4||f>3){a.fill(0,o,o+9);return;}
      any=true;const x=s.x+s.drift*f+.012*Math.sin(f*3+s.spin),y=-this.sag-.01-fall,z=s.z+.35*s.drift*f,q=s.size,c=Math.cos(s.spin+f*5)*q,d=Math.sin(s.spin+f*5)*q;
      a[o]=x-c;a[o+1]=y-d;a[o+2]=z;a[o+3]=x+c;a[o+4]=y+d*.6;a[o+5]=z;a[o+6]=x-d*.7;a[o+7]=y+c*1.2;a[o+8]=z+q*.5;
    });
    this.grains.visible=any;if(any)p.needsUpdate=true;
  }
  /** Lays an arm from shoulder to wrist, the elbow towards `pole`, the hand along `fingers` with its palm to `palm`. Below the frame. */
  lay(arm,shoulder,wrist,pole,fingers,palm){
    const y0=-this.sag,S=_s.copy(shoulder),W=_w.copy(wrist);S.y+=y0;W.y+=y0;
    const far=_d.subVectors(W,S),l=clamp(far.length(),.155,UPPER+FOREARM-.004);far.normalize();
    const along=(UPPER*UPPER-FOREARM*FOREARM+l*l)/(2*l),out=Math.sqrt(Math.max(0,UPPER*UPPER-along*along)),p=_p.copy(pole).addScaledVector(far,-pole.dot(far)).normalize();
    const E=arm.at??=V();E.copy(S).addScaledVector(far,along).addScaledVector(p,out);W.copy(S).addScaledVector(far,l);
    // The limb hangs along -Y and folds towards -Z.
    const y=_y.subVectors(S,E).normalize(),fore=_f.subVectors(W,E).normalize(),z=_z.copy(fore).addScaledVector(y,-fore.dot(y)).negate().normalize(),x=_x.crossVectors(y,z);
    arm.limb.position.copy(S);arm.limb.quaternion.setFromRotationMatrix(_m.makeBasis(x,y,z));arm.elbow.rotation.x=Math.acos(clamp(-fore.dot(y),-1,1));
    // Hand
    const hy=_y.copy(fingers).normalize().negate(),hx=_x.copy(palm).multiplyScalar(-arm.side);hx.addScaledVector(hy,-hx.dot(hy)).normalize();
    _q.setFromRotationMatrix(_m.makeBasis(hx,hy,_z.crossVectors(hx,hy)));
    arm.wrist.quaternion.copy(arm.limb.quaternion).multiply(_r.setFromEuler(arm.elbow.rotation)).invert().multiply(_q);
    // The forearm turns with the hand: its flat end follows, its root does not.
    arm.cloth.update();arm.wear?.update(_down.set(0,-1,0));arm.elbowPoint=E;arm.wristPoint=(arm.wristPoint??V()).copy(W);
  }
  fingers(arm,from,to,t,times,took){arm.hand.set(blendPose(from,to,FINGERS.map((_,i)=>smoothstep(t,times[i],times[i]+took[i])),arm.pose));}

  // The arm.
  search(arm,phase,t,toward,shake){
    const T=CEILING_TIMES;arm.limb.visible=phase!=='precursor'&&!(phase==='aftermath'&&t>.62);if(!arm.limb.visible){this.quiet=0;return;}
    const S=_a,W=_b,k=this.keys??=[];
    if(phase==='payoff'){
      // First the elbow, by its own weight. Then the forearm falls open, past its mark and back.
      const lead=1-(1-clamp(t/.34,0,1))**2,fall=clamp((t-.16)/(T.down-.16),0,1),swing=fall*fall*(3-2*fall),spring=shake*Math.exp(-Math.max(0,t-T.down+.10)*5)*Math.sin(Math.max(0,t-T.down+.10)*13);
      const s=Math.max(0,t-T.down);through(SEARCH,shake?s:s>.3?3:0,k);
      const quiet=this.quiet=smoothstep(s,STILL-.12,STILL);
      const alive=shake*(1-quiet)*swing,tremor=alive*(.0016*Math.sin(t*57)+.0013*Math.sin(t*71+1));
      S.set(.022,lerp(.36,.060,lead),lerp(-.10,.060,lead));S.x+=.018*Math.sin(s*1.9)*alive;S.y+=.010*Math.sin(s*2.6+1)*alive;
      W.set(lerp(-.02,k[0],swing),lerp(.10,k[1],swing)-.045*spring,lerp(.03,k[2],swing)+.030*spring);W.x+=tremor+.006*Math.sin(s*5.1)*alive;W.y+=tremor*.8;
      // Towards the player, from the shoulder.
      _t.set(W.x,0,W.z).applyAxisAngle(UP,toward*.8*swing);W.x=clamp(_t.x,-.27,.29);W.z=_t.z;
      // The hand trails the wrist, and hangs.
      const v=this.trail??=V();if(t<.03||this.before===undefined)v.set(0,0,0);else{const dt=clamp(t-this.before,0,.1);if(dt>0){_t.subVectors(W,this.was).divideScalar(dt);v.lerp(_t,1-Math.exp(-dt*11));}}
      (this.was??=V()).copy(W);this.before=t;
      const turn=smoothstep(s,2.35,STILL),open=smoothstep(s,1.55,1.95)*(1-smoothstep(s,2.0,2.2));
      _t.set(-.05-.34*v.x*shake,-1+.10*Math.sin(s*3.3)*alive,lerp(.20,.42,swing)-.12*v.y*shake-.10*turn);_u.set(lerp(.30,-.16,turn)+.25*Math.sin(s*1.7)*alive,-.25,lerp(-1,.95,turn));
      if(Math.abs(turn-.5)<.5)_u.x+=.9*Math.sin(Math.PI*turn);
      this.lay(arm,S,W,_v.set(1,-.42+.10*Math.sin(s*1.4)*alive,.30),_t,_u);
      if(s<=0)this.fingers(arm,LIMP,REACH,t,[.52,.42,.46,.50,.55],[.22,.18,.2,.24,.26]);
      else if(s<1.32)this.sort(arm,REACH,s,shake);
      else if(s<2.0)this.fingers(arm,REACH,TAKE,s,[1.52,1.45,1.40,1.36,1.33],[.22,.20,.18,.18,.18]); // it closes on nothing
      else if(s<2.45)this.fingers(arm,TAKE,REACH,s,[2.02,2.0,2.05,2.10,2.14],[.3,.24,.26,.28,.3]);
      else this.fingers(arm,REACH,OPEN,s,[2.50,2.56,2.62,2.70,2.78],[.24,.2,.22,.24,.24]);
      return;
    }
    // Gone: the hand closes, the wrist goes first, the elbow last.
    const up=smoothstep(t,.0,.40),last=smoothstep(t,.20,.58);
    W.copy(this.was??V(.035,-.29,.285)).lerp(_t.set(-.02,.20,.15),up*up*(3-2*up));W.z=lerp((this.was??_t).z,.12,smoothstep(t,0,.19));S.set(.022-.075*smoothstep(t,0,.15),lerp(.060,.42,last),lerp(.060,.075,up));
    this.lay(arm,S,W,_v.set(lerp(1,.45,last),lerp(-.42,.5,last),lerp(.30,.75,up)),_t.set(-.05,lerp(-1,-.75,up),lerp(.32,.9,up)),_u.set(-.16,-.25,.95));this.fingers(arm,OPEN,TAKE,t,[.05,.03,.02,.0,.0],[.16,.14,.12,.12,.12]);this.before=undefined;
  }
  /** Fingers that feel about, never two alike. */
  sort(arm,base,s,shake){
    const pose=blendPose(base,base,0,arm.pose);FINGERS.forEach((name,i)=>{const w=shake*Math.max(0,Math.sin(s*(3.1+i*.37)-i*1.1))**3;pose[name][0]+=.34*w;pose[name][1]+=.30*w;});arm.hand.set(pose);
  }
  // The hand that holds on to the edge of the tile.
  hold(arm,phase,t,shake){
    const T=CEILING_TIMES;let come,shut,gone=0,load=0;
    if(phase==='precursor')come=smoothstep(t,T.open+.02,T.open+.26);
    else if(phase==='payoff'){come=1;load=smoothstep(t,.04,.3);}
    else{come=1;load=1-smoothstep(t,.2,.5);gone=smoothstep(t,.80,1.02);}
    arm.limb.visible=come>.02&&gone<.98;if(!arm.limb.visible)return;
    // It lies on the tile, so it goes where the tile goes.
    const edge=this.panel.position.z+TILE/2-.004,top=this.panel.position.y+.010,k=come*(1-gone),jolt=.0018*shake*load*Math.sin(t*49);
    _b.set(-.125,top+.026-.006*load,lerp(edge-.24,edge-.113+.004*load,k)+jolt);_a.set(-.17,.115,-.60);
    this.lay(arm,_a,_b,_v.set(-1,.25,0),_t.set(.05,-.16-.06*load,1),_u.set(.04,-1,-.10));
    const flat=blendPose(EDGE,OPEN,.55,this.flat??={});
    if(phase==='precursor')this.fingers(arm,flat,EDGE,t,[T.open+.2,T.open+.20,T.open+.32,T.open+.47,T.open+.60],[.2,.16,.16,.17,.18]);
    else if(phase==='payoff'){const pose=blendPose(EDGE,EDGE,0,arm.pose);for(const f of FINGERS.slice(1)){pose[f][0]-=.10*load;pose[f][1]+=.10*load;pose[f][2]+=.10*load+.02*shake*Math.sin(t*43);}arm.hand.set(pose);}
    else this.fingers(arm,EDGE,flat,t,[.55,.76,.70,.60,.52],[.15,.12,.12,.12,.12]);
  }
}
const UP=V(0,1,0),[_s,_w,_d,_p,_y,_f,_z,_x,_a,_b,_t,_u,_v,_down]=Array.from({length:14},()=>V()),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_r=new THREE.Quaternion();
