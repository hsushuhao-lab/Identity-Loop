import * as THREE from 'three';
import {OwnArm,ownBadge} from './OwnArm.js';

// What being caught looks like from inside. An arm comes up too late; the cut goes across the
// badge; the knees give. Later, back where the floor began, a hand holds the badge up to the
// light and there is one more scratch on it. The head moves the way weight does: down and
// back, never tilting the horizon. With reduced motion the head stays still.

const {smoothstep}=THREE.MathUtils;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
/** Eased steps through [time, ...values]. */
export function through(keys,t,out=[]){
  const last=keys[0].length-1;let i=1;while(i<keys.length-1&&t>keys[i][0])i++;
  const a=keys[i-1],b=keys[i],k=THREE.MathUtils.clamp((t-a[0])/(b[0]-a[0]),0,1),e=k*k*(3-2*k);
  for(let j=1;j<=last;j++)out[j-1]=a[j]+(b[j]-a[j])*e;return out;
}
// Seconds of the cut: elbow, wrist (in front of the eyes, metres), then the way the palm looks.
const SHIELD=[[0,-.40,-.66,-.18, -.30,-.52,-.36],[.20,-.35,-.40,-.20, -.105,-.185,-.38],[.30,-.34,-.38,-.19, -.075,-.155,-.36],[.40,-.37,-.46,-.18, -.245,-.300,-.36],[.75,-.38,-.62,-.16, -.20,-.50,-.33],[1.2,-.38,-.75,-.14, -.18,-.70,-.28]];
const PALM=[[0,.3,.2,-1],[.20,.12,.10,-1],[.30,.10,.05,-1],[.42,.75,-.2,-.6],[1.2,.8,.2,.4]];
// How far the eyes have gone: down, back from him, and the angle of the head.
const FALL=[[0,0,0,0],[.22,.03,.07,.05],[.30,.035,.09,.07],[.42,.10,.17,-.05],[.75,.34,.24,-.30],[1.2,.72,.28,-.52]];
// Waking: from the floor to standing. Finished, but for a last breath, when the player may walk.
const RISE=[[0,.78,-.60],[.55,.62,-.58],[.95,.30,-.46],[1.27,.10,-.04],[1.6,.025,0],[1.95,0,0]];
const HOLD=[[0,-.36,-.44,-.10, -.215,-.262,-.300],[.60,-.36,-.42,-.10, -.200,-.222,-.300],[1.15,-.36,-.41,-.10, -.195,-.212,-.300],[1.55,-.37,-.52,-.10, -.23,-.38,-.29],[1.9,-.37,-.74,-.10, -.25,-.66,-.27]];

export class CaughtView{
  constructor({camera,controller,scars=1,still=false,room=.28}={}){
    Object.assign(this,{camera,controller,still,room});this.down=0;this.pitch=0;
    this.group=new THREE.Group();this.group.name='CaughtView';this.group.renderOrder=2;camera?.add?.(this.group);
    this.arm=new OwnArm({side:-1,near:true,shade:.92,pose:'splay'});this.group.add(this.arm.root);
    this.badge=ownBadge(scars,{near:true});this.badge.visible=false;this.group.add(this.badge);
    this.e=V(0,0,0);this.w=V(0,0,0);this.p=V(0,0,0);this.v=[];
  }
  place(keys,t){const v=through(keys,t,this.v);this.e.set(v[0],v[1],v[2]);this.w.set(v[3],v[4],v[5]);}
  /** The blow and the fall. away: unit vector from him to the player. */
  cut(t,away){
    this.group.position.x=0;
    const s=this.still?Math.min(t,.24):t;
    this.place(SHIELD,s);const q=through(PALM,s,this.v);this.p.set(q[0],q[1],q[2]);
    this.arm.aim(this.e,this.w,this.p);
    this.arm.wrist.rotation.set(-.12+.5*smoothstep(s,.30,.42),0,-.18*smoothstep(s,.05,.22));
    this.arm.hand.set('rest','splay',smoothstep(s,.02,.20)*(1-.55*smoothstep(s,.32,.5)));
    const [low,back,nod]=this.still?[0,0,0]:through(FALL,t,this.v);
    this.shiftCamera(low,Math.min(back,this.room),away);this.pitch=nod;
  }
  wake(t){
    this.badge.visible=true;
    // On an upright screen the hand comes in further, or the badge would be cut off.
    const c=this.camera,half=.3*Math.tan(THREE.MathUtils.degToRad((c?.fov||72)/2))*(c?.aspect||1.6);this.group.position.x=Math.max(0,.262-half);
    const s=this.still?THREE.MathUtils.clamp(t,.9,t<1.4?1.0:1.9):t;
    this.place(HOLD,s);this.p.set(.86,.06,.50);this.arm.aim(this.e,this.w,this.p);
    // The thumb goes over the new cut once, and stops.
    const rub=this.still?0:Math.sin(smoothstep(t,.75,1.25)*Math.PI);
    this.arm.wrist.rotation.set(.10,0,.10);
    this.arm.hand.set({thumb:[.42+.16*rub,.30-.12*rub,.40,.06-.22*rub],index:[.72,.92,.34,.06],middle:[.92,1.10,.46,0],ring:[1.12,1.28,.56,-.03],little:[1.22,1.30,.56,-.06]});
    const [low,nod]=this.still?[0,0]:through(RISE,t,this.v);
    this.shiftCamera(low,0,null);this.pitch=nod;
    // Held by its lower corner between the thumb and the first finger, its face to the reader.
    this.arm.root.updateMatrix();this.arm.wrist.updateMatrix();
    const at=this.arm.hand.tip('index',this.e).add(this.arm.hand.tip('thumb',this.w)).multiplyScalar(.5).applyMatrix4(this.arm.wrist.matrix).applyMatrix4(this.arm.root.matrix);
    this.badge.position.copy(at).add(this.w.set(.026,.022,-.007));this.badge.rotation.set(-.34,.16,.10+.05*rub);
    this.arm.root.visible=this.badge.visible=t<1.92;
  }
  shiftCamera(low,back,away){
    this.down=low;const c=this.camera,p=this.controller?.position;if(!c?.position?.set||!p)return;
    c.position.set(p.x+(away?away.x*back:0),p.y-low,p.z+(away?away.z*back:0));
  }
  dispose(){
    this.badge.userData.dispose();this.arm.dispose();this.group.removeFromParent();
    const p=this.controller?.position;if(p&&this.camera?.position?.set)this.camera.position.set(p.x,p.y,p.z);
  }
}
