import * as THREE from 'three';
import {buildEquipmentAttendant} from './EquipmentAttendant.js';

// The knife stalker: a theatre orderly who never left the operating floor.
// This file holds the figure, his gait and the decision making. It knows
// nothing about the DOM, saves or story; StalkerEncounters.js owns those.

export const STALKER_TUNING=Object.freeze({
  playerWalk:2.15,
  playerSprint:3.35,
  stalk:1.05,
  search:1.5,
  leave:1.75,
  hunt:2.75,
  surge:3.22,
  surgeFor:1.7,
  surgeEvery:[6.5,9.5],
  tired:1.9,
  noticeTime:1.5,
  renoticeTime:.6,
  catchRange:.92,
  seeLit:17,
  seeDark:9,
  seeStill:2.6,
  viewCos:Math.cos(THREE.MathUtils.degToRad(105)),
  hearSprint:7.5,
  loseAfter:3.2,
  witnessRange:8,
  chaseLimit:38,
  searchLimit:16,
  poundTime:4.2,
  lurkLimit:7,
  lurkSeen:1.2,
  glimpseLimit:10,
  leaveLimit:14,
  inspectPause:1.7
});

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

/**
 * Decision making for one stalker. Feed it what he could perceive of the
 * player each frame; it moves `position` and returns the events that happened.
 */
export class StalkerBrain{
  constructor({nav,random=Math.random,tuning=STALKER_TUNING,hideSpots=[]}={}){
    this.nav=nav;
    this.random=random;
    this.tuning=tuning;
    this.hideSpots=hideSpots;
    this.position={x:0,z:0};
    this.heading=0;
    this.speed=0;
    this.state='idle';
    this.mode='lurk';
    this.stateTime=0;
    this.path=null;
    this.pathIndex=0;
    this.repath=0;
    this.lastKnown=null;
    this.sinceSeen=Infinity;
    this.sawPlayer=false;
    this.everChased=false;
    this.witnessed=false;
    this.seenFor=0;
    this.surgeLeft=0;
    this.nextSurge=0;
    this.chaseTime=0;
    this.waypoints=[];
    this.pause=0;
    this.inspecting=null;
    this.pounds=0;
    this.events=[];
  }

  get active(){return this.state!=='idle'&&this.state!=='gone';}
  get hunting(){return this.state==='chase'||this.state==='notice'||this.state==='pound';}

  place(point,{mode='lurk',heading=0,lastKnown=null}={}){
    this.position.x=point.x;this.position.z=point.z;
    this.heading=heading;
    this.mode=mode;
    this.path=null;
    this.lastKnown=lastKnown?{x:lastKnown.x,z:lastKnown.z}:null;
    this.sinceSeen=Infinity;
    this.sawPlayer=false;
    this.everChased=false;
    this.witnessed=false;
    this.seenFor=0;
    this.chaseTime=0;
    this.windedSent=false;
    this.noticeFor=this.tuning.noticeTime;
    this.waypoints=[];
    this.events=[];
    if(mode==='pursuit'){this.emit('noticed',{first:true});this.enter('notice');}
    else if(mode==='patrol'){this.enter('search');this.planSearch(lastKnown||point,{sweep:true});}
    else this.enter('lurk');
  }

  dismiss(){
    this.state='gone';
    this.speed=0;
    this.path=null;
  }

  enter(state){
    this.state=state;
    this.stateTime=0;
    this.pause=0;
    if(state!=='search')this.inspecting=null;
    if(state==='chase'){
      this.everChased=true;
      this.surgeLeft=0;
      // The first burst comes early, so the player learns he can close the gap.
      this.nextSurge=3+2*this.random();
    }
    if(state==='pound')this.pounds=0;
    if(state!=='chase'&&state!=='search'&&state!=='leave')this.path=null;
  }

  emit(type,detail){this.events.push(detail?{type,...detail}:{type});}

  /** What he can see. Darkness and standing still shrink the range; a hiding place ends it. */
  sees(p,{allRound=false}={}){
    if(!p||p.hidden)return false;
    const t=this.tuning,d=distance(this.position,p);
    let range=p.torchOn?t.seeLit:(p.speed>.45?t.seeDark:t.seeStill);
    if(!p.torchOn)range*=1+.12*Math.min(2,p.wounds||0);
    if(d>range)return false;
    if(!allRound&&d>2){
      const fx=-Math.sin(this.heading),fz=-Math.cos(this.heading);
      if(((p.x-this.position.x)*fx+(p.z-this.position.z)*fz)/d<t.viewCos)return false;
    }
    return this.nav.lineOfSight(this.position,p);
  }

  hears(p){
    return !!p&&!p.hidden&&p.sprinting&&distance(this.position,p)<this.tuning.hearSprint;
  }

  face(target,dt,rate=5){
    const want=Math.atan2(this.position.x-target.x,this.position.z-target.z);
    this.heading+=THREE.MathUtils.clamp(wrap(want-this.heading),-rate*dt,rate*dt);
  }

  /** Walk along the current path. Every step is tested against the real colliders. */
  walk(dt,speed){
    this.speed=0;
    if(!this.path||this.pathIndex>=this.path.points.length)return true;
    let budget=speed*dt;
    const start={x:this.position.x,z:this.position.z};
    while(budget>1e-5&&this.pathIndex<this.path.points.length){
      const target=this.path.points[this.pathIndex];
      const dx=target.x-this.position.x,dz=target.z-this.position.z,left=Math.hypot(dx,dz);
      if(left<.05){this.pathIndex++;continue;}
      const step=Math.min(budget,left,.1);
      const nx=this.position.x+dx/left*step,nz=this.position.z+dz/left*step;
      if(this.nav.canStand(nx,nz)){this.position.x=nx;this.position.z=nz;}
      else if(this.nav.canStand(nx,this.position.z))this.position.x=nx;
      else if(this.nav.canStand(this.position.x,nz))this.position.z=nz;
      else{this.path=null;break;}
      budget-=step;
    }
    const moved=distance(start,this.position);
    if(moved>1e-5){
      this.speed=moved/Math.max(dt,1e-4);
      const want=Math.atan2(start.x-this.position.x,start.z-this.position.z);
      this.heading+=THREE.MathUtils.clamp(wrap(want-this.heading),-7*dt,7*dt);
    }
    return !this.path||this.pathIndex>=this.path.points.length;
  }

  route(target,force=false){
    const end=this.path?.target;
    if(!force&&this.path&&this.repath>0&&end&&distance(end,target)<.6)return this.path;
    this.repath=.3;
    const path=this.nav.findPath(this.position,target);
    if(path){path.target={x:target.x,z:target.z};this.pathIndex=path.points.length>1?1:0;}
    this.path=path;
    return path;
  }

  planSearch(around,{sweep=false}={}){
    const origin=around||this.position;
    const points=[];
    if(sweep)points.push({x:origin.x,z:origin.z});
    const near=this.hideSpots
      .map(spot=>({spot,d:distance(spot.front,origin)}))
      .filter(item=>item.d<9)
      .sort((a,b)=>a.d-b.d)
      .slice(0,2);
    for(const {spot} of near)points.push({x:spot.front.x,z:spot.front.z,spot});
    const reach=this.nav.flood(origin,7,900).filter(c=>c.distance>2.5);
    for(let i=0;i<2&&reach.length;i++){
      const pick=reach[Math.floor(this.random()*reach.length)];
      points.push({x:pick.x,z:pick.z});
    }
    if(!sweep&&!points.length)points.push({x:origin.x,z:origin.z});
    this.waypoints=points;
    this.path=null;
  }

  planLeave(player){
    const reach=this.nav.flood(this.position,24,4000);
    let best=null,score=-Infinity;
    for(const cell of reach){
      const s=distance(cell,player)-cell.distance*.25;
      if(s>score){score=s;best=cell;}
    }
    this.path=null;
    this.exit=best?{x:best.x,z:best.z}:{x:this.position.x,z:this.position.z};
  }

  update(dt,player){
    this.events=[];
    if(!this.active||!(dt>0))return this.events;
    const t=this.tuning;
    this.stateTime+=dt;
    this.repath-=dt;
    if(this.nav.refresh())this.repath=0;
    const p=player;
    const gap=distance(this.position,p);

    if(this.state==='lurk'){
      this.speed=0;
      this.face(p,dt,1.6);
      const visible=this.sees(p,{allRound:true});
      if(visible&&p.looking)this.seenFor+=dt;
      if(this.mode==='glimpse'){
        if(this.seenFor>=.9||this.stateTime>=t.glimpseLimit||(visible&&gap<6)){
          this.emit('glimpsed',{seen:this.seenFor>0});
          this.planLeave(p);this.enter('leave');
        }
        return this.events;
      }
      if(visible&&(this.seenFor>=t.lurkSeen||gap<5.5||this.stateTime>=t.lurkLimit))this.notice(p,t.noticeTime);
      else if(this.stateTime>=t.lurkLimit){
        // He never saw anyone. He comes to look.
        this.lastKnown??={x:p.x,z:p.z};
        this.emit('search',{unseen:true});
        this.enter('search');this.planSearch(this.lastKnown);
      }
      return this.events;
    }

    if(this.state==='notice'){
      this.speed=0;
      this.face(p,dt,6);
      if(!p.hidden&&this.sees(p,{allRound:true})){this.lastKnown={x:p.x,z:p.z};this.sinceSeen=0;this.sawPlayer=true;}
      else if(p.hidden&&this.sawPlayer&&this.sinceSeen<.6&&gap<t.witnessRange)this.witnessed=true;
      if(this.stateTime>=this.noticeFor){
        this.lastKnown??={x:p.x,z:p.z};
        this.emit('chase');
        this.enter('chase');
      }
      return this.events;
    }

    if(this.state==='chase')return this.chase(dt,p,gap);
    if(this.state==='pound')return this.pound(dt,p);
    if(this.state==='search')return this.search(dt,p,gap);
    if(this.state==='leave')return this.leave(dt,p,gap);
    this.speed=0;
    return this.events;
  }

  notice(p,time){
    this.noticeFor=time;
    this.lastKnown={x:p.x,z:p.z};
    this.sinceSeen=0;
    this.sawPlayer=true;
    this.emit('noticed',{first:!this.everChased});
    this.enter('notice');
  }

  chase(dt,p,gap){
    const t=this.tuning;
    this.chaseTime+=dt;
    const visible=this.sees(p,{allRound:true});
    if(visible){
      this.lastKnown={x:p.x,z:p.z};this.sinceSeen=0;this.sawPlayer=true;this.witnessed=false;
    }else{
      // Diving into a cupboard in front of him fools nobody.
      if(p.hidden&&this.sawPlayer&&this.sinceSeen<.6&&gap<t.witnessRange&&!this.witnessed){
        this.witnessed=true;this.emit('witnessed');
      }
      this.sinceSeen+=dt;
      if(this.hears(p))this.lastKnown={x:p.x,z:p.z};
    }
    if(!p.hidden)this.witnessed=false;

    if(!p.hidden&&gap<t.catchRange&&this.nav.lineOfSight(this.position,p)){
      this.strike(false);return this.events;
    }
    let target=this.lastKnown;
    if(p.hidden&&this.witnessed&&p.spot){
      target=p.spot.front;
      if(distance(this.position,target)<.75){this.strike(true);return this.events;}
    }

    let speed=t.hunt;
    if(this.chaseTime>t.chaseLimit){
      speed=t.tired;
      if(!this.windedSent){this.windedSent=true;this.emit('winded');}
    }else{
      this.nextSurge-=dt;
      if(this.surgeLeft>0){this.surgeLeft-=dt;speed=t.surge;}
      else if(this.nextSurge<=0&&visible&&gap>3){
        this.surgeLeft=t.surgeFor;
        const [a,b]=t.surgeEvery;
        this.nextSurge=a+(b-a)*this.random();
        this.emit('surge');
      }
    }

    const path=this.route(target);
    const arrived=this.walk(dt,speed);
    if(!this.path&&!arrived)this.route(target,true);
    if(arrived&&!visible){
      if(path&&!path.complete&&path.gap>.6){
        this.emit('blocked');
        this.enter('pound');
      }else if(!(p.hidden&&this.witnessed)){
        this.emit('lost');
        this.emit('search',{unseen:false});
        this.enter('search');this.planSearch(this.lastKnown);
      }
    }else if(arrived&&visible&&path&&!path.complete&&path.gap>.6){
      // He can see the player through glass or over a counter, but cannot get there.
      this.emit('blocked');
      this.enter('pound');
    }else if(this.chaseTime>t.chaseLimit+8){
      this.emit('gaveup');
      this.planLeave(p);this.enter('leave');
    }
    return this.events;
  }

  pound(dt,p){
    const t=this.tuning;
    this.speed=0;
    if(this.lastKnown)this.face(this.lastKnown,dt,5);
    const beat=Math.floor(this.stateTime/1.25);
    if(beat>=this.pounds&&this.pounds<3){this.pounds++;this.emit('pound',{beat:this.pounds});}
    if(this.repath<=0&&this.lastKnown){
      this.repath=.4;
      const path=this.nav.findPath(this.position,p.hidden?this.lastKnown:p);
      if(path?.complete){
        path.target=p.hidden?{...this.lastKnown}:{x:p.x,z:p.z};
        this.path=path;this.pathIndex=path.points.length>1?1:0;
        this.emit('chase');this.enter('chase');
        this.path=path;
        return this.events;
      }
    }
    if(this.stateTime>=t.poundTime){
      this.emit('gaveup');
      this.planLeave(p);this.enter('leave');
    }
    return this.events;
  }

  search(dt,p,gap){
    const t=this.tuning;
    if(this.sees(p)){this.notice(p,this.everChased?t.renoticeTime:t.noticeTime);return this.events;}
    if(this.hears(p)){
      this.lastKnown={x:p.x,z:p.z};
      this.waypoints=[{x:p.x,z:p.z}];
      this.path=null;this.pause=0;this.inspecting=null;
    }
    if(this.pause>0){
      this.speed=0;
      this.pause-=dt;
      this.heading+=Math.sin(this.stateTime*2.1)*dt*1.4;
      if(this.inspecting&&p.hidden&&p.spot===this.inspecting){
        this.face(this.inspecting.position,dt,4);
        // A lit torch shines through every slat and under every sheet.
        if(p.torchOn&&this.pause<=t.inspectPause*.45){this.strike(true);return this.events;}
      }
      if(this.pause<=0){
        if(this.inspecting)this.emit('passed',{spot:this.inspecting,close:p.hidden&&p.spot===this.inspecting});
        this.inspecting=null;
      }
      return this.events;
    }
    if(!this.waypoints.length||this.stateTime>t.searchLimit){
      this.emit('gaveup');
      this.planLeave(p);this.enter('leave');
      return this.events;
    }
    const goal=this.waypoints[0];
    const path=this.route(goal);
    const arrived=this.walk(dt,t.search);
    if(!this.path&&!arrived)this.route(goal,true);
    if(arrived||!path){
      this.waypoints.shift();
      this.path=null;
      if(goal.spot&&distance(this.position,goal.spot.front)<1.2){
        this.inspecting=goal.spot;
        this.pause=t.inspectPause;
        this.emit('inspect',{spot:goal.spot,close:p.hidden&&p.spot===goal.spot});
      }else this.pause=.9;
    }
    return this.events;
  }

  leave(dt,p,gap){
    const t=this.tuning;
    if(this.mode!=='glimpse'&&gap<2.2&&this.sees(p,{allRound:true})){
      this.notice(p,t.renoticeTime);return this.events;
    }
    this.route(this.exit||this.position);
    const arrived=this.walk(dt,t.leave);
    const unseen=!this.nav.lineOfSight(this.position,p);
    if((this.stateTime>1.5&&unseen&&gap>6)||(arrived&&this.stateTime>1.5)||this.stateTime>t.leaveLimit){
      this.emit('gone',{unseen});
      this.dismiss();
    }
    return this.events;
  }

  strike(dragged){
    this.speed=0;
    this.path=null;
    this.state='strike';
    this.stateTime=0;
    this.emit('caught',{dragged});
  }
}

// ---------------------------------------------------------------------------
// Figure

const THIGH=.405,CALF=.410,REST_HIP=.912,RUN_HIP=.872;

function bladeGeometry(length){
  // Long single-edged amputation knife: straight spine, a belly that tapers to the point.
  const shape=new THREE.Shape();
  shape.moveTo(0,0);
  shape.lineTo(.006,-length*.72);
  shape.quadraticCurveTo(.004,-length*.95,-.022,-length);
  shape.quadraticCurveTo(-.034,-length*.6,-.030,-length*.12);
  shape.lineTo(-.030,0);
  shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:.0034,bevelEnabled:true,bevelThickness:.0011,bevelSize:.0016,bevelSegments:1,steps:1});
  geometry.translate(.012,0,-.0017);
  return geometry;
}

function buildKnife(){
  const knife=new THREE.Group();knife.name='Stalker_Knife';
  const steel=new THREE.MeshStandardMaterial({name:'Stalker/KnifeSteel',color:0xd4dade,metalness:.92,roughness:.2,emissive:0x1b2226,emissiveIntensity:.55});
  const blade=new THREE.Mesh(bladeGeometry(.46),steel);blade.name='Stalker_KnifeBlade';blade.position.y=-.118;blade.castShadow=true;knife.add(blade);
  const stain=new THREE.Mesh(new THREE.PlaneGeometry(.026,.19),new THREE.MeshStandardMaterial({name:'Stalker/KnifeStain',color:0x3a0d0b,roughness:.55,metalness:.2,transparent:true,opacity:.82,side:THREE.DoubleSide,depthWrite:false}));
  stain.name='Stalker_KnifeStain';stain.position.set(-.006,-.455,.0036);knife.add(stain);
  const guard=new THREE.Mesh(new THREE.BoxGeometry(.05,.012,.016),steel);guard.position.set(-.003,-.114,0);knife.add(guard);
  const grip=new THREE.Mesh(new THREE.CylinderGeometry(.0125,.0145,.118,10),new THREE.MeshStandardMaterial({name:'Stalker/KnifeEbony',color:0x17130f,roughness:.62}));
  grip.name='Stalker_KnifeGrip';grip.position.y=-.055;knife.add(grip);
  const pommel=new THREE.Mesh(new THREE.SphereGeometry(.0155,10,8),steel);pommel.position.y=.006;knife.add(pommel);
  return {knife,steel};
}

function apronGeometry(){
  // Rubber theatre apron: bib over the chest, skirt to the shin, cut by the wearer's own stride.
  const columns=10,rows=14,positions=[],uvs=[],indices=[];
  for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
    const u=col/columns*2-1,v=row/rows;
    const y=THREE.MathUtils.lerp(.44,-.62,v);
    const half=v<.24?THREE.MathUtils.lerp(.105,.158,v/.24):THREE.MathUtils.lerp(.158,.205,(v-.24)/.76);
    const bulge=v<.24?.118:THREE.MathUtils.lerp(.122,.105,(v-.24)/.76);
    positions.push(u*half,y,-bulge-.012*(1-u*u)+Math.sin(u*5+v*7)*.003);
    uvs.push(col/columns,v);
  }
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const a=row*(columns+1)+col,b=a+1,c=a+columns+1;
    indices.push(a,c,b,b,c,c+1);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}

function apronTexture(){
  const size=64,bytes=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const n=((x*37+y*61+x*y*5)%23)/23;
    let r=96+n*12,g=104+n*12,b=98+n*10;
    // Old spatter low on the skirt and one long wipe where a hand was dried.
    const low=Math.max(0,(y-30)/34),blot=Math.sin(x*.9+y*.33)*Math.cos(x*.31-y*.57);
    const wipe=Math.exp(-(((x-41)-(y-22)*.35)**2)/14)*(y>16&&y<44?1:0);
    const stain=Math.min(1,Math.max(0,blot*.9+low*1.1-.55)+wipe*.85);
    r=r*(1-stain)+74*stain;g=g*(1-stain)+16*stain;b=b*(1-stain)+14*stain;
    bytes.set([r,g,b,255],(y*size+x)*4);
  }
  const texture=new THREE.DataTexture(bytes,size,size);
  texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearFilter;
  texture.flipY=true;texture.needsUpdate=true;
  return texture;
}

/**
 * Builds the figure under `root` (feet at the root's origin, facing -Z).
 * Returns {root, pose(dt, state)} where state = {speed, mode, raise, gaze}.
 */
export function buildKnifeStalker(root=new THREE.Group()){
  root.name='KnifeStalker';
  const rig=buildEquipmentAttendant(root);
  const tint=(prefix,color,extra={})=>root.traverse(o=>{
    const m=o.material;
    if(m?.name?.startsWith(prefix)){m.color.set(color);Object.assign(m,extra);}
  });
  tint('Attendant/TailoredCotton',0x3f5a52);
  tint('Attendant/CottonTrousers',0x34493f);
  tint('Attendant/Skin',0xb9a798);
  tint('Attendant/PleatedMask',0xcfd3c4);
  tint('Attendant/WorkShoe',0xd9d6c8,{roughness:.6});
  tint('Attendant/RubberSole',0x8f8b7c);

  const cap=new THREE.Mesh(new THREE.SphereGeometry(.097,18,10,0,Math.PI*2,0,Math.PI*.56),
    new THREE.MeshStandardMaterial({name:'Stalker/TheatreCap',color:0x37514a,roughness:.94}));
  cap.name='Stalker_TheatreCap';cap.scale.set(1,1.02,1.1);cap.position.set(0,.044,.004);cap.castShadow=true;rig.head.add(cap);

  const apron=new THREE.Mesh(apronGeometry(),new THREE.MeshStandardMaterial({name:'Stalker/RubberApron',map:apronTexture(),roughness:.42,metalness:.05,side:THREE.DoubleSide}));
  apron.name='Stalker_RubberApron';apron.castShadow=true;rig.torso.add(apron);
  const strap=new THREE.Mesh(new THREE.TorusGeometry(.105,.006,5,18,Math.PI),new THREE.MeshStandardMaterial({name:'Stalker/ApronStrap',color:0x4c5650,roughness:.6}));
  strap.name='Stalker_ApronStrap';strap.position.set(0,.47,-.02);strap.rotation.x=-.5;rig.torso.add(strap);

  const hand=rig.elbows[1].children.find(child=>child.isGroup)||rig.elbows[1];
  const {knife,steel}=buildKnife();
  knife.position.set(0,-.062,-.012);
  hand.add(knife);

  let phase=0,elapsed=0,motion=0,raise=0,lean=0;
  const pose=(delta,{speed=0,mode='stand',gaze=0,strike=0}={})=>{
    const dt=Number.isFinite(delta)?THREE.MathUtils.clamp(delta,0,.25):0;
    elapsed+=dt;
    const running=speed>2.1;
    const stride=running?1.18:.74;
    phase+=speed*dt*Math.PI*2/stride;
    motion=THREE.MathUtils.damp(motion,speed>.08?1:0,8,dt);
    const hunting=mode==='chase'||mode==='strike'||mode==='pound';
    raise=THREE.MathUtils.damp(raise,mode==='strike'?1:hunting?.78:mode==='notice'?.35:0,mode==='strike'?16:5,dt);
    lean=THREE.MathUtils.damp(lean,running?.2:hunting?.08:.02,5,dt);
    const reach=running?.33:.2,lift=running?.11:.05;
    rig.hips.position.y=THREE.MathUtils.lerp(REST_HIP,running?RUN_HIP:.89,motion)+Math.cos(phase*2)*(running?.014:.004)*motion;
    rig.hips.position.x=Math.sin(elapsed*.5)*.003*(1-motion);
    rig.torso.rotation.x=-lean*motion-.03*raise;
    rig.torso.rotation.z=Math.sin(phase)*.02*motion+(mode==='lurk'?Math.sin(elapsed*.35)*.012:0);
    rig.torso.rotation.y=Math.sin(phase)*.06*motion;
    for(let i=0;i<2;i++){
      const cycle=((phase/(Math.PI*2)+i*.5)%1+1)%1,swing=cycle>=.6,t=swing?(cycle-.6)/.4:cycle/.6;
      const z=(swing?reach-2*reach*THREE.MathUtils.smoothstep(t,0,1):-reach+2*reach*t)*motion+(i===0?-.02:.03)*(1-motion);
      const up=swing?Math.sin(t*Math.PI)*lift*motion:0;
      const footY=.1+up;
      const dy=footY-rig.hips.position.y,span=Math.min(THIGH+CALF-.0002,Math.hypot(dy,z));
      const aim=Math.atan2(-z,-dy);
      const hip=Math.acos(THREE.MathUtils.clamp((THIGH*THIGH+span*span-CALF*CALF)/(2*THIGH*span),-1,1));
      const flex=Math.PI-Math.acos(THREE.MathUtils.clamp((THIGH*THIGH+CALF*CALF-span*span)/(2*THIGH*CALF),-1,1));
      rig.legs[i].rotation.x=aim+hip;rig.knees[i].rotation.x=-flex;rig.feet[i].rotation.x=-(aim+hip-flex);
      rig.contacts[i].position.set((i===0?-1:1)*.086+rig.hips.position.x,.01,z-.043);
      rig.contacts[i].material.opacity=1-up/Math.max(lift,.001)*.8;
    }
    // Left arm swings; the right arm carries the knife low, then lifts it to strike.
    rig.arms[0].rotation.x=-.05+Math.sin(phase)*(running?.55:.2)*motion;
    rig.arms[0].rotation.z=.04;
    rig.elbows[0].rotation.x=running?.9*motion+.14:.14;
    const cut=mode==='strike'?Math.sin(Math.min(1,strike)*Math.PI)*1.25:0;
    rig.arms[1].rotation.x=THREE.MathUtils.lerp(.22-Math.sin(phase)*.05*motion,-2.35+cut,raise);
    rig.arms[1].rotation.z=THREE.MathUtils.lerp(-.1,-.22,raise);
    rig.elbows[1].rotation.x=THREE.MathUtils.lerp(.06,1.05-cut*.6,raise);
    // Dragged point-down at rest; turned edge-out when raised.
    knife.rotation.set(THREE.MathUtils.lerp(-.2,1.05,raise),0,THREE.MathUtils.lerp(.12,0,raise));
    rig.head.rotation.y=THREE.MathUtils.damp(rig.head.rotation.y,THREE.MathUtils.clamp(gaze,-.7,.7),5,dt);
    rig.head.rotation.x=THREE.MathUtils.damp(rig.head.rotation.x,mode==='lurk'?.2:hunting?.06:.1,4,dt);
    rig.head.rotation.z=mode==='lurk'?.11+Math.sin(elapsed*.4)*.02:THREE.MathUtils.damp(rig.head.rotation.z,0,4,dt);
    return {phase,motion,raise};
  };
  pose(0,{});
  return {root,rig,knife,steel,pose,
    /** Height of the knife point above the floor, for the drag sparks and sound. */
    knifeTipHeight(){
      root.updateWorldMatrix(true,true);
      const tip=new THREE.Vector3(-.01,-.578,0);
      knife.localToWorld(tip);
      return tip.y-root.position.y;
    }};
}
