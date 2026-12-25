import * as THREE from 'three';
import {ClothLimb} from './ClothLimb.js';
import {FINGERS,HumanHand,blendPose} from './HumanHand.js';

// Someone is lying above the ceiling. A tile is moved from inside, fingers find the edge of
// the gap and feel their way along it, one arm comes down and looks for whoever is standing
// there, and the other hand holds on. Two hands of one person: neither does what the other does.
// Origin: the middle of the tile, on the underside of the ceiling. The gap lies along local -X.

const {smoothstep,lerp,clamp}=THREE.MathUtils;
const bell=(t,w)=>Math.exp(-((t/w)**2));
export const TILE=.60,GAP=.27;
/** Seconds: the tile has moved, the arm is all the way down, the fingers are gone again. */
export const CEILING_TIMES=Object.freeze({open:1.75,fingers:2.6,down:.62,reach:3.3,away:2.9});

// Upper arm and forearm in one skin, lost in the dark where it goes up through the gap.
const ARM=[[-.34,.060,.058],[-.20,.062,.060],[-.10,.056,.056],[-.05,.048,.050],[0,.045,.048],[.05,.045,.048,-.002],[.12,.044,.047,-.004],[.19,.0405,.043,-.003],[.245,.0375,.040],[.280,.0375,.041,.002],[.302,.0380,.043,.003],[.325,.0385,.0415,.002],
  [.360,.0405,.041],[.405,.0400,.0385],[.455,.0365,.0345],[.505,.0318,.0290],[.545,.0285,.0245],[.580,.0268,.0214],[.605,.0262,.0202]];
export const ARM_LENGTH=.300,FOREARM=.300;
// How far below the ceiling the fingers hang when they are hooked over the edge.
const HOOK=-.122;

function chips(){ // a mineral tile with a corner gone and one long crack
  const s=new THREE.Shape(),h=TILE/2-.004;
  s.moveTo(-h+.09,-h);s.lineTo(h,-h);s.lineTo(h,h);s.lineTo(-h,h);s.lineTo(-h,-h+.13);s.lineTo(-h+.022,-h+.112);s.lineTo(-h+.031,-h+.075);s.lineTo(-h+.062,-h+.060);s.lineTo(-h+.066,-h+.022);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:false});g.rotateX(Math.PI/2);return g;
}

export class CeilingHands{
  constructor({reach=1,skin=null,tile=null,dark=null,steel=null,noRay=()=>{}}={}){
    const root=this.root=new THREE.Group();root.name='CeilingHands';
    const own=(geometry,material,x=0,y=0,z=0,parent=root)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.raycast=noRay;parent.add(m);return m;};
    this.skin=skin||new THREE.MeshStandardMaterial({name:'CeilingHands/Skin',color:0xa89d8d,vertexColors:true,roughness:.7,emissive:0x15160f});
    dark??=new THREE.MeshBasicMaterial({color:0x010202});steel??=new THREE.MeshLambertMaterial({color:0x9aa39f});tile??=new THREE.MeshLambertMaterial({color:0xa7a899});
    this.void=own(new THREE.PlaneGeometry(TILE-.02,TILE-.02).rotateX(Math.PI/2),dark,0,-.003,0);this.void.name='CeilingHands_Gap';
    for(const s of [-1,1]){own(new THREE.BoxGeometry(TILE+.03,.012,.022),steel,0,-.006,s*TILE/2);own(new THREE.BoxGeometry(.022,.012,TILE+.03),steel,s*TILE/2,-.006,0);}
    this.panel=new THREE.Group();root.add(this.panel);this.panel.position.set(TILE/2,-.008,0);
    const slab=own(chips(),tile,-TILE/2,0,0,this.panel);slab.name='CeilingHands_Tile';
    // Crumbs that come down first, each in its own time.
    const crumb=new THREE.TetrahedronGeometry(.009);this.crumbs=Array.from({length:12},(_,i)=>{const c=own(crumb,tile,-.27+.05*Math.sin(i*2.4),-.01,-.24+.48*((i*7)%12)/11);c.visible=false;c.userData.at=.15+.13*i+(i%3)*.21;c.userData.home=c.position.clone();c.scale.setScalar(.45+.5*((i*5)%7)/6);return c;});
    this.length=clamp(reach,.72,.98);
    this.right=this.arm(1,-.06,.05);this.left=this.arm(-1,-.03,-.19);
    this.band(this.right);
    this.rest();
  }
  arm(side,x,z){
    const limb=new THREE.Group(),elbow=new THREE.Group(),wrist=new THREE.Group();limb.rotation.order='YXZ';limb.position.set(x,1.1,z);elbow.position.y=-ARM_LENGTH;limb.add(elbow);wrist.position.y=-FOREARM;wrist.rotation.order='YXZ';elbow.add(wrist);this.root.add(limb);
    const seed=side*1.7;
    const cloth=new ClothLimb({limb,joint:elbow,length:ARM_LENGTH,rings:ARM,material:this.skin,name:'CeilingHands_Arm_'+side,inside:1,segments:20,sag:.002,bunch:.0035,seed,
      tint:(u,a,s)=>{
        // Dark at the shoulder, where the light of the hall does not reach; dirt in the folds; veins on the inside.
        const lit=.10+.90*smoothstep(s,.02,.26),vein=.5*bell(Math.sin(a*1.0+s*5+seed)-.35,.10)*smoothstep(s,.30,.40)*(1-.4*smoothstep(s,.55,.6)),dirt=.34*Math.max(0,Math.sin(a*3+s*31+seed))**4+.30*bell(s-.30,.02)+.25*smoothstep(s,.55,.60);
        const k=lit*(1-dirt);return [k*(1-.30*vein),k*(.93-.12*vein-.02*dirt),k*(.87-.02*vein-.06*dirt)];
      }});
    cloth.mesh.raycast=()=>{};
    const hand=new HumanHand({side,material:this.skin,pose:'rest',name:'CeilingHands_Hand_'+side});hand.mesh.raycast=()=>{};wrist.add(hand.mesh);
    // Plaster dust on the backs of the fingers, black under the nails and in the lines.
    const c=hand.geometry.attributes.color=hand.geometry.attributes.color.clone(),p=hand.geometry.attributes.position;
    for(let i=0;i<c.count;i++){
      const y=p.getY(i),back=p.getX(i)*side>0,n=Math.sin(i*12.9)*.5+Math.sin(y*190+i*.7)*.5,dust=back?.22*smoothstep(-y,.06,.16)*Math.max(0,n):0,dirt=.30*Math.max(0,-n)*(back?.6:1);
      const v=[c.getX(i),c.getY(i),c.getZ(i)].map((q,j)=>(q*(1-dirt)*[1,.98,.95][j])*(1-dust)+[.86,.86,.82][j]*dust);c.setXYZ(i,...v);
    }
    return {side,limb,elbow,wrist,cloth,hand,pose:blendPose('rest','rest',0),x,z};
  }
  band(arm){
    // The band of someone who was admitted. What was written on it has rubbed off.
    const g=new THREE.CylinderGeometry(.0310,.0300,.020,22,1,true);g.scale(.80,1,1);const n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){const k=.86-.34*Math.max(0,Math.sin(i*2.6))**3;c.set([k,k*.98,k*.90],i*3);}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));g.deleteAttribute('uv');
    const m=new THREE.Mesh(g,this.skin);m.name='CeilingHands_Band';m.position.y=-FOREARM+.030;m.rotation.z=.10;m.raycast=()=>{};arm.elbow.add(m);
  }

  rest(){this.update({phase:'precursor',t:0});}
  /**
   * phase: precursor (tile, dust, fingers on the edge), payoff (the arm comes down), aftermath.
   * t: seconds in it. toward: the way to the player, in radians about Y. still: reduced motion.
   */
  update({phase,t,toward=0,still=false}){
    const T=CEILING_TIMES,shake=still?0:1;
    // --- the tile: a shiver, one side lifted, then dragged over and left crooked
    const before=phase==='precursor',open=before?smoothstep(t,.55,T.open):1,back=phase==='aftermath'?smoothstep(t,1.9,2.5):0;
    const shiver=before?bell(t-.32,.16)+.8*bell(t-.74,.09)*Math.sin(t*46):0;
    const drag=before?.55*smoothstep(t,.55,.95)+.45*smoothstep(t,1.25,T.open):1;
    this.panel.rotation.set(.030*drag*(1-.6*back),.10*drag-.03*back,.012*shiver*shake-.085*open*(1-.55*back));
    this.panel.position.set(TILE/2+.125*drag*(1-.35*back),-.010-.006*open,.035*drag);
    for(const c of this.crumbs){
      const f=(before?t:t+4)-c.userData.at,h=c.userData.home;c.visible=before&&f>0&&f<.72;
      if(c.visible){c.position.set(h.x+.03*Math.sin(c.userData.at*9)*f,h.y-4.4*f*f,h.z);c.rotation.set(f*7,f*5,c.userData.at);}
    }
    this.feel(this.right,phase,t,toward,shake);this.hold(this.left,phase,t,shake);
  }
  place(arm,{x,y,z,swing=0,yaw=0,roll=0,elbow=0,turn=0,wrist=[0,0,0]}){
    arm.limb.position.set(x,y,z);arm.limb.rotation.set(swing,yaw,roll);arm.elbow.rotation.x=elbow;
    arm.wrist.rotation.set(wrist[0],turn+wrist[1],wrist[2]);arm.cloth.update();
    const up=arm.limb.position.y-ARM_LENGTH-FOREARM-.21>.012;
    arm.limb.visible=!up;
  }
  /** Each finger at its own moment. times: when each starts, thumb first; took: how long each needs. */
  fingers(arm,from,to,t,times,took){
    const share=FINGERS.map((_,i)=>smoothstep(t,times[i],times[i]+took[i]));arm.hand.set(blendPose(from,to,share,arm.pose));
  }

  // The hand that searches.
  feel(arm,phase,t,toward,shake){
    const T=CEILING_TIMES,full=ARM_LENGTH+FOREARM+.21;
    if(phase==='precursor'){
      // Fingertips over the edge, a pause, then along it: the first finger tries the way for the others.
      const come=smoothstep(t,T.open+.05,T.fingers),along=.055*Math.sin(Math.max(0,t-T.fingers)*.9)*shake,s=Math.max(0,t-T.fingers);
      const tap=i=>.30*Math.max(0,Math.sin(s*(1.7+i*.23)-i*.95))**6*shake;
      const pose=blendPose('rest','rim',FINGERS.map((_,i)=>smoothstep(t,T.open+.25+[.5,.0,.13,.31,.36][i],T.open+.75+[.6,.1,.3,.5,.62][i])),arm.pose);
      FINGERS.forEach((name,i)=>{pose[name][0]-=tap(i)*.9;pose[name][1]-=tap(i)*.5;});
      arm.hand.set(pose);
      const low=lerp(.20,HOOK,come);
      this.place(arm,{x:-GAP+.052,y:low+full,z:.045+along,swing:.02*Math.sin(s*.9),roll:-.02,elbow:.02,wrist:[.04*Math.sin(s*1.3),0,.10]});
      return;
    }
    if(phase==='payoff'){
      // Down in one breath, past where it can reach, and back a little: then it gropes.
      const fall=t<T.down?1-(1-t/T.down)**3:1,settle=Math.exp(-Math.max(0,t-T.down*.7)*3.2)*Math.sin(Math.max(0,t-T.down*.7)*8.5)*.045;
      const s=Math.max(0,t-T.down),grope=smoothstep(s,.05,.7);
      this.from??=arm.limb.visible?arm.limb.position.y:full+.02; // from wherever the fingers had got to
      const y=lerp(this.from,full-this.length,fall)-settle;
      const sweep=(Math.sin(s*2.1)*.62+Math.sin(s*3.7+1.1)*.30)*shake,near=.20*fall+.10*grope;
      // The wrist leads; the forearm follows it; the shoulder hardly moves.
      const turn=toward*fall;
      this.place(arm,{x:lerp(-GAP+.052,-.055,fall),y,z:lerp(.045,.03,fall),yaw:turn+.10*sweep*grope,swing:-near*.35+.05*Math.sin(s*1.6)*grope*shake,roll:.03*Math.sin(s*1.9+.6)*grope*shake,
        elbow:.10+near*1.5+.16*Math.sin(s*2.6-.5)*grope*shake,turn:-.55*grope-.35*sweep*grope,wrist:[-.10-.30*grope+.22*Math.sin(s*2.6-1.3)*grope*shake,0,.12*Math.sin(s*3.1)*grope*shake]});
      if(t<T.down*.55)this.fingers(arm,'rim','rest',t,[.02,.0,.03,.06,.05],[.14,.10,.12,.14,.18]);
      else if(s<1.35)this.fingers(arm,'rest','splay',t,[.36,.30,.38,.45,.52].map(v=>v),[.30,.24,.30,.36,.42]);
      else if(s<2.1){ // it closes on nothing, little finger first
        this.fingers(arm,'splay','claw',s,[1.72,1.62,1.55,1.44,1.38],[.34,.26,.24,.22,.22]);
      }else this.fingers(arm,'claw','rest',s,[2.25,2.12,2.2,2.32,2.38],[.4,.32,.36,.4,.46]);
      return;
    }
    // Drawn up, not pulled: it stops with the fingers on the edge, as if listening, and lets go.
    const up=smoothstep(t,.12,1.05),gone=smoothstep(t,1.75,T.away-.3);
    const y=lerp(full-this.length,HOOK+full,up)+.34*gone;
    this.place(arm,{x:lerp(-.055,-GAP+.052,smoothstep(t,.55,1.05)),y,z:lerp(.03,.075,up),yaw:toward*(1-up),swing:-.10*(1-up),elbow:.10+.42*Math.sin(Math.PI*Math.min(1,t/.95))*(1-gone),turn:-.55*(1-up),wrist:[-.35*(1-up)*1+.10*up,0,.10*up]});
    if(t<1.25)this.fingers(arm,'rest','rim',t,[.75,.58,.66,.80,.86],[.3,.2,.2,.24,.3]);
    else this.fingers(arm,'rim','rest',t,[1.45,1.98,1.84,1.66,1.52],[.3,.16,.18,.2,.24]);
  }
  // The hand that holds on, on the other side of the gap.
  hold(arm,phase,t,shake){
    const full=ARM_LENGTH+FOREARM+.21,T=CEILING_TIMES;let come=0,load=0,gone=0;
    if(phase==='precursor')come=smoothstep(t,T.fingers+.5,T.fingers+1.05);
    else if(phase==='payoff'){come=Math.max(smoothstep(t,.10,.38),this.held||0);load=smoothstep(t,.2,T.down)*(1+.25*Math.sin(t*2.6)*shake);}
    else{come=1;load=1-smoothstep(t,.4,1.1);gone=smoothstep(t,2.15,T.away);}
    if(phase==='precursor')this.held=come;
    const grip=clamp(come*.9+load*.25,0,1);
    if(gone<=0)this.fingers(arm,'rest','rim',grip,[.66,.60,.56,.64,.70],[.26,.26,.26,.26,.28]);
    else this.fingers(arm,'rim','rest',t,[2.12,2.44,2.36,2.26,2.18],[.3,.16,.16,.16,.18]);
    // Turned a quarter: it hangs over the bar on the far side of the gap.
    this.place(arm,{x:-.105+.020*load,y:lerp(.24,HOOK-.012*load,come)+.34*gone+full,z:-.196,yaw:0,swing:.02,roll:.03*load,elbow:.02,wrist:[-.04,Math.PI*.5+.22,0]});
  }
}
