import * as THREE from 'three';
import {buildEquipmentAttendant} from './EquipmentAttendant.js';
import {PLAYER_WALK_SPEED,PLAYER_SPRINT_SPEED} from '../player/FPSController.js';

// The knife stalker: the other duty doctor, the one who signed in first on
// the same night. Same white coat as the player, the same name badge scraped
// blank, and the long-handled blade he scrapes badges with. This file holds
// the figure, his gait and the decision making. It knows nothing about the
// DOM, saves or story; story/StalkerEncounters.js owns those.

// Every speed is read off the player's own walk and sprint, so a change to
// the controller re-paces him with it. He hunts a little slower than a walk, so it
// is standing still, a wrong turn or a dead end that costs the player; only a short
// burst outpaces a walk, and nothing he does outpaces a sprint.
const WALK=PLAYER_WALK_SPEED,SPRINT=PLAYER_SPRINT_SPEED,BAND=SPRINT-WALK;
export const STALKER_TUNING=Object.freeze({
  playerWalk:WALK,
  playerSprint:SPRINT,
  stalk:WALK*.4,
  search:WALK*.6,
  leave:WALK*.72,
  hunt:WALK*.94,
  surge:WALK+BAND*.4,
  surgeFor:1.2,
  firstSurge:[5,7],
  surgeEvery:[9,13],
  tired:WALK*.6,
  noticeTime:2.2,
  renoticeTime:1.3,
  // A chase that starts beside the player gives them the hall first.
  closeNotice:3.2,
  catchRange:.8,
  // He takes hold before he cuts. Every hold can be broken, the next one a little sooner.
  holdFor:[2.6,2,1.5],
  holdSlip:1.75,
  reelFor:3.4,
  // A lit torch shows the length of a hall; a dark, still body only from arm's reach.
  seeLit:20,
  seeDark:9,
  seeStill:2.4,
  viewCos:Math.cos(THREE.MathUtils.degToRad(105)),
  hearSprint:8,
  loseAfter:3.2,
  // Only right on the player's heels does he see which door closed.
  witnessRange:3.4,
  chaseLimit:18,
  searchLimit:12,
  poundTime:4.2,
  lurkLimit:7,
  lurkSeen:1.2,
  glimpseLimit:10,
  leaveLimit:14,
  inspectPause:1.7
});

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

/** Above this he breaks from a walk into a run. */
export const STALKER_RUN_SPEED=WALK*.85;
// How he covers ground. A foot that is down moves back under him exactly as fast as
// he moves forward, so it never slides: the faster he goes, the shorter each foot is
// down and the more steps he takes. All lengths are in metres, `down` in shares of a cycle.
export function stalkerGait(speed){
  const v=Math.max(.2,speed),cycles=.75+.225*v,stride=v/cycles;
  const sweep=Math.min(.76,.4+.2*v);
  const down=Math.min(.7,sweep/stride);
  // A foot lands a little ahead of him and leaves the floor well behind, on its toes.
  const ahead=sweep*(.46-.1*THREE.MathUtils.smoothstep(v,1.5,5));
  return {cycles,stride,sweep:down*stride,down,ahead,behind:down*stride-ahead,
    hip:THREE.MathUtils.lerp(.885,.83,THREE.MathUtils.smoothstep(v,.6,5)),
    heel:.17*THREE.MathUtils.smoothstep(down*stride-ahead,.18,.5),
    lift:THREE.MathUtils.lerp(.05,.27,THREE.MathUtils.smoothstep(v,1,5.2))};
}
/** Ground covered by one full gait cycle (two footfalls) at a given speed. */
export function stalkerStride(speed){return stalkerGait(speed).stride;}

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
  get hunting(){return ['chase','notice','pound','hold','reel'].includes(this.state);}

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
    this.holds=0;
    this.windedSent=false;
    this.noticeFor=mode==='pursuit'?this.tuning.closeNotice:this.tuning.noticeTime;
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
      const [a,b]=this.tuning.firstSurge;
      this.nextSurge=a+(b-a)*this.random();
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
      if(visible&&(this.seenFor>=t.lurkSeen||gap<7||this.stateTime>=t.lurkLimit))this.notice(p,t.noticeTime);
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
    if(this.state==='hold')return this.hold(dt,p,gap);
    if(this.state==='reel')return this.reel(dt,p);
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
      return this.grab(false);
    }
    let target=this.lastKnown;
    if(p.hidden&&this.witnessed&&p.spot){
      target=p.spot.front;
      if(distance(this.position,target)<.75)return this.grab(true);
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

  /** Out of a hiding place too: being found is a hand on the coat, not yet the blade. */
  grab(dragged){
    const t=this.tuning;
    this.speed=0;this.dragged=dragged;
    this.holdLeft=t.holdFor[Math.min(this.holds,t.holdFor.length-1)];this.holds++;
    this.emit('hold',{seconds:this.holdLeft,dragged});
    this.enter('hold');
    return this.events;
  }

  /** He has the player by the coat. Pushed off, or out of reach, he has lost it. */
  hold(dt,p,gap){
    this.speed=0;
    this.face(p,dt,8);
    this.lastKnown={x:p.x,z:p.z};this.sinceSeen=0;
    if(p.push||p.hidden&&!this.dragged||gap>this.tuning.holdSlip){
      const dx=this.position.x-p.x,dz=this.position.z-p.z,n=Math.hypot(dx,dz);
      this.away=n>.05?{x:dx/n,z:dz/n}:{x:Math.sin(this.heading),z:Math.cos(this.heading)};
      this.witnessed=false;
      this.emit('broke',{pushed:!!p.push});
      this.enter('reel');
    }else if((this.holdLeft-=dt)<=0)this.strike(this.dragged);
    return this.events;
  }

  /** Knocked back a step, he needs a moment before he comes on. */
  reel(dt,p){
    this.speed=0;
    if(this.stateTime<.45){
      const step=2.4*dt*(1-this.stateTime/.45),x=this.position.x+this.away.x*step,z=this.position.z+this.away.z*step;
      if(this.nav.canStand(x,z)){this.position.x=x;this.position.z=z;}
    }
    if(this.sees(p,{allRound:true}))this.lastKnown={x:p.x,z:p.z};
    if(this.stateTime>=this.tuning.reelFor){this.emit('chase');this.enter('chase');}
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
        if(p.torchOn&&this.pause<=t.inspectPause*.45)return this.grab(true);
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

const THIGH=.405,CALF=.410,REST_HIP=.912;
/** He keeps the blade down along his leg until the player is this close. */
export const STALKER_RAISE_RANGE=2;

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

export const STALKER_KNIFE=Object.freeze({handle:.2,blade:.36});

export function buildKnife(){
  // A badge scraper: a long steel handle with a single-edged blade as long again.
  const knife=new THREE.Group();knife.name='Stalker_Knife';
  const {handle,blade:length}=STALKER_KNIFE;
  // No reflection probe lights these halls, so the steel keeps some diffuse and a cold glint of its own.
  const steel=new THREE.MeshStandardMaterial({name:'Stalker/KnifeSteel',color:0xe8eef1,metalness:.62,roughness:.2,emissive:0x66737b,emissiveIntensity:.5});
  const blade=new THREE.Mesh(bladeGeometry(length),steel);blade.name='Stalker_KnifeBlade';blade.position.y=-handle;blade.castShadow=true;knife.add(blade);
  const collar=new THREE.Mesh(new THREE.BoxGeometry(.046,.012,.015),steel);collar.name='Stalker_KnifeCollar';collar.position.set(-.003,-handle+.004,0);knife.add(collar);
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.0085,.0095,handle,10),steel);shaft.name='Stalker_KnifeShaft';shaft.position.y=-handle/2;knife.add(shaft);
  const grip=new THREE.Mesh(new THREE.CylinderGeometry(.0125,.0135,.105,10),new THREE.MeshStandardMaterial({name:'Stalker/KnifeGrip',color:0x15171a,roughness:.7}));
  grip.name='Stalker_KnifeGrip';grip.position.y=-.05;knife.add(grip);
  const pommel=new THREE.Mesh(new THREE.SphereGeometry(.014,10,8),steel);pommel.position.y=.006;knife.add(pommel);
  return {knife,steel};
}

function coatSkirtGeometry(){
  // The white coat below the waist: knee length, open down the front.
  const columns=28,rows=8,positions=[],uvs=[],indices=[];
  for(let row=0;row<=rows;row++){
    const v=row/rows,y=THREE.MathUtils.lerp(.07,-.5,v);
    const hip=Math.min(1,v/.24),fall=Math.max(0,(v-.24)/.76);
    // Close at the waist, then clear of the hips and thighs moving inside it.
    const rx=.150+.026*hip+.036*fall,rz=.110+.031*hip+.045*fall;
    const gap=THREE.MathUtils.lerp(.05,.36,v);
    for(let col=0;col<=columns;col++){
      const u=col/columns,a=gap+(Math.PI*2-gap*2)*u;
      const fold=1+Math.sin(a*7+v*3)*.014*v;
      positions.push(Math.sin(a)*rx*fold,y,-Math.cos(a)*rz*fold);
      uvs.push(u*3,v*2);
    }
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

function badgeTexture(){
  // A staff badge with the name row scraped down to bare plastic.
  const w=64,h=32,bytes=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let r=226,g=224,b=212;
    if(x<2||y<2||x>w-3||y>h-3){r=120;g=126;b=124;}
    else if(y<9){r=52;g=92;b=96;}
    else{
      const row=y>13&&y<27&&x>5&&x<w-6;
      // Gouges run across the name row at a shallow angle.
      const gouge=row&&((x*3+y*11)%7<3||(x+y*5)%13<2);
      if(gouge){const n=((x*29+y*17)%11)/11;r=150+n*40;g=148+n*40;b=140+n*36;}
      else if(row){r=206;g=203;b=190;}
    }
    bytes.set([r,g,b,255],(y*w+x)*4);
  }
  const texture=new THREE.DataTexture(bytes,w,h);
  texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.LinearFilter;
  texture.flipY=true;texture.needsUpdate=true;
  return texture;
}

/**
 * Builds the figure under `root` (feet at the root's origin, facing -Z).
 * Returns {root, pose(dt, state), ...}; see pose below for the state.
 */
export function buildKnifeStalker(root=new THREE.Group()){
  root.name='KnifeStalker';
  const rig=buildEquipmentAttendant(root);
  const tint=(prefix,color,extra={})=>root.traverse(o=>{
    const m=o.material;
    if(m?.name?.startsWith(prefix)){m.color.set(color);Object.assign(m,extra);}
  });
  // The coat holds a little light of its own, so he reads as a pale shape at the far end of a dark hall.
  tint('Attendant/TailoredCotton',0xe6e3d6,{emissive:new THREE.Color(0x8d8c82),emissiveIntensity:.3});
  tint('Attendant/CottonTrousers',0x2a3033);
  tint('Attendant/Seams',0xb4b1a4);
  // The face stays unreadable: it is kept in its own shadow, eyes lost under the brow, head low.
  tint('Attendant/Skin',0x8f8378);
  tint('Attendant/FaceDetail',0x1c1b1a);
  tint('Attendant/PleatedMask',0x4a4c47);
  const hands=root.getObjectByName('Attendant_AdultFace')?.material;
  if(hands){
    const shade=hands.clone();shade.name='Stalker/ShadowedFace';shade.color.set(0x2f2a27);shade.roughness=.95;
    for(const name of ['Attendant_AdultFace','Attendant_NoseBridge','Attendant_Ears']){
      const mesh=root.getObjectByName(name);if(mesh)mesh.material=shade;
    }
  }
  tint('Attendant/WorkShoe',0x1b1d1c,{roughness:.5});
  tint('Attendant/RubberSole',0x101211);

  const coatCloth=root.getObjectByName('Attendant_ScrubTop')?.material;
  const skirtMaterial=coatCloth?coatCloth.clone():new THREE.MeshStandardMaterial({color:0xe6e3d6,roughness:.92});
  skirtMaterial.name='Stalker/CoatSkirt';skirtMaterial.side=THREE.DoubleSide;
  const skirt=new THREE.Mesh(coatSkirtGeometry(),skirtMaterial);
  skirt.name='Stalker_CoatSkirt';skirt.castShadow=true;rig.torso.add(skirt);
  const badge=new THREE.Mesh(new THREE.PlaneGeometry(.078,.039),new THREE.MeshStandardMaterial({name:'Stalker/ScrapedBadge',map:badgeTexture(),roughness:.38,emissive:0x2a2a26,emissiveIntensity:.35,side:THREE.DoubleSide}));
  badge.name='Stalker_ScrapedBadge';badge.rotation.set(-.05,Math.PI-.17,0);badge.position.set(.068,.325,-.1135);rig.torso.add(badge);
  const clip=new THREE.Mesh(new THREE.BoxGeometry(.016,.014,.006),new THREE.MeshStandardMaterial({name:'Stalker/BadgeClip',color:0x8f9698,metalness:.8,roughness:.35}));
  clip.name='Stalker_BadgeClip';clip.position.set(.068,.349,-.114);rig.torso.add(clip);

  const hand=rig.elbows[1].children.find(child=>child.isGroup)||rig.elbows[1];
  const {knife,steel}=buildKnife();
  knife.position.set(0,-.062,-.012);
  hand.add(knife);

  let phase=0,elapsed=0,motion=0,raise=0,lean=0,present=0,hipDrop=0;
  const soles=[{x:0,z:0,down:true},{x:0,z:0,down:true}];
  /**
   * speed in metres a second, near: distance to the player (the knife comes up inside
   * two metres). mode: lurk, stand, notice, chase, pound, strike, seated, or present
   * (one hand held out flat, against glass or over a page).
   */
  const pose=(delta,{speed=0,mode='stand',gaze=0,strike=0,near=Infinity,stoop=0}={})=>{
    const dt=Number.isFinite(delta)?THREE.MathUtils.clamp(delta,0,.25):0;
    elapsed+=dt;
    const seated=mode==='seated',moving=speed>.08&&!seated,gait=stalkerGait(speed);
    const run=moving?THREE.MathUtils.smoothstep(speed,2.2,4.6):0;
    if(moving)phase+=dt*Math.PI*2*gait.cycles;
    motion=THREE.MathUtils.damp(motion,moving?1:0,8,dt);
    const hunting=mode==='chase'||mode==='strike'||mode==='pound';
    const close=mode==='strike'||mode==='pound'||(hunting&&near<=STALKER_RAISE_RANGE);
    raise=THREE.MathUtils.damp(raise,close?1:0,mode==='strike'?16:6,dt);
    present=THREE.MathUtils.damp(present,mode==='present'?1:0,5,dt);
    lean=THREE.MathUtils.damp(lean,run*.24+(hunting?.05:.015),5,dt);
    // Two dips and two rises a cycle: lowest as the weight lands, highest in between.
    const bounce=Math.cos(phase*2)*(.006+.022*run)*motion;
    hipDrop=THREE.MathUtils.damp(hipDrop,seated?1:0,seated?4:9,dt);
    const standing=THREE.MathUtils.lerp(REST_HIP,gait.hip,motion)+bounce;
    rig.hips.position.y=THREE.MathUtils.lerp(standing,.53,hipDrop);
    rig.hips.position.x=Math.sin(elapsed*.5)*.003*(1-motion)+Math.sin(phase)*.012*motion*(1-run);
    rig.hips.rotation.y=Math.sin(phase)*.10*motion;
    rig.torso.rotation.x=-lean*motion-.13*raise-stoop-.10*hipDrop;
    rig.torso.rotation.z=Math.sin(phase)*.018*motion+(mode==='lurk'?Math.sin(elapsed*.35)*.012:0);
    // The shoulders turn against the hips.
    rig.torso.rotation.y=-Math.sin(phase)*(.13+.1*run)*motion-.3*raise*(1-present);
    for(let i=0;i<2;i++){
      const cycle=((phase/(Math.PI*2)+i*.5)%1+1)%1,down=cycle<gait.down;
      let z,up,toe;
      if(down){
        const t=cycle/gait.down;
        z=-gait.ahead+(gait.ahead+gait.behind)*t;
        toe=THREE.MathUtils.smoothstep(t,.5,1);up=gait.heel*toe*toe;
      }else{
        const t=(cycle-gait.down)/(1-gait.down);
        z=gait.behind-(gait.ahead+gait.behind)*THREE.MathUtils.smootherstep(t,0,1);
        // The heel is already up as the foot leaves; it comes through under the knee and lands flat.
        up=gait.heel*(1-t)**2+Math.sin(Math.PI*Math.min(1,t*1.06))*gait.lift;
        toe=(1-t)*.9;
      }
      z=z*motion+(i===0?-.02:.03)*(1-motion);up*=motion;
      const footY=.1+Math.max(0,up),dy=footY-rig.hips.position.y,span=Math.min(THIGH+CALF-.0002,Math.hypot(dy,z));
      const aim=Math.atan2(-z,-dy);
      const hip=Math.acos(THREE.MathUtils.clamp((THIGH*THIGH+span*span-CALF*CALF)/(2*THIGH*span),-1,1));
      const flex=Math.PI-Math.acos(THREE.MathUtils.clamp((THIGH*THIGH+CALF*CALF-span*span)/(2*THIGH*CALF),-1,1));
      const sit=hipDrop;
      rig.legs[i].rotation.set(THREE.MathUtils.lerp(aim+hip,1.42,sit),-rig.hips.rotation.y*(1-sit),0);
      rig.knees[i].rotation.x=THREE.MathUtils.lerp(-flex,-1.46,sit);
      rig.feet[i].rotation.x=THREE.MathUtils.lerp(-(aim+hip-flex)-.75*toe*motion,.05,sit);
      rig.contacts[i].position.set((i===0?-1:1)*.086+rig.hips.position.x,.01,THREE.MathUtils.lerp(z-.043,-.43,sit));
      rig.contacts[i].material.opacity=1-Math.min(1,up/.12)*.8;
      Object.assign(soles[i],{x:rig.contacts[i].position.x,z,down:down||!moving,y:footY});
    }
    skirt.rotation.x=lean*motion*.55+Math.abs(Math.sin(phase))*(.04+.05*run)*motion+1.05*hipDrop;
    skirt.scale.y=1-.24*hipDrop;
    // The left arm swings against the legs, bent when he runs. The right one keeps the knife:
    // straight down beside the thigh, swinging only a little, the point trailing behind him.
    const swing=Math.sin(phase),quiet=1-hipDrop;
    const reach=raise*(1-present);
    rig.arms[0].rotation.set((-.05+swing*(.3+.35*run)*motion)*quiet+.5*hipDrop+.62*reach,0,.05);
    // The free hand goes for the badge.
    rig.elbows[0].rotation.x=THREE.MathUtils.lerp(.14,.34+.95*run,motion)*quiet+.62*hipDrop+.55*reach;
    // Inside two metres it comes up from the hip, blade first, and turns over; the cut goes down across the chest.
    const cut=mode==='strike'?Math.sin(Math.min(1,strike)*Math.PI)*1.25:0,up=reach;
    const low={x:.04-swing*(.13+.08*run)*motion,z:-.13-.04*run,elbow:.10+.16*run*motion};
    const arm=THREE.MathUtils.lerp(low.x*quiet+.42*hipDrop,1.28-cut*.62,up),elbow=THREE.MathUtils.lerp(low.elbow*quiet+.72*hipDrop,1.62-cut*.8,up);
    rig.arms[1].rotation.set(THREE.MathUtils.lerp(arm,1.38,present),0,THREE.MathUtils.lerp(THREE.MathUtils.lerp(low.z,-.2,up),-.05,present));
    rig.elbows[1].rotation.x=THREE.MathUtils.lerp(elbow,.24,present);
    knife.rotation.set(THREE.MathUtils.lerp(-.34-.22*run*motion,-.62,up),0,THREE.MathUtils.lerp(.10,.12,up));
    // Sitting, the blade lies across his knees.
    if(hipDrop>.02)knife.rotation.set(THREE.MathUtils.lerp(knife.rotation.x,-.25,hipDrop),0,THREE.MathUtils.lerp(knife.rotation.z,1.35,hipDrop));
    rig.head.rotation.y=THREE.MathUtils.damp(rig.head.rotation.y,THREE.MathUtils.clamp(gaze,-.7,.7),5,dt);
    rig.head.rotation.x=THREE.MathUtils.damp(rig.head.rotation.x,(mode==='lurk'?-.38:mode==='strike'?-.46:-.3)+lean*motion*.7,4,dt);
    rig.head.rotation.z=mode==='lurk'?Math.sin(elapsed*.4)*.025:THREE.MathUtils.damp(rig.head.rotation.z,0,4,dt);
    return {phase,motion,raise,gait,soles};
  };
  pose(0,{});
  return {root,rig,knife,steel,badge,skirt,pose,soles,gaitOf:speed=>stalkerGait(speed).cycles,
    /** Height of the knife point above the floor. */
    knifeTipHeight(){
      root.updateWorldMatrix(true,true);
      const tip=new THREE.Vector3(-.01,-(STALKER_KNIFE.handle+STALKER_KNIFE.blade),0);
      knife.localToWorld(tip);
      return tip.y-root.position.y;
    }};
}
