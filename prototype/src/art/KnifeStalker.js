import * as THREE from 'three';
import {buildEquipmentAttendant} from './EquipmentAttendant.js';
import {chestDepth,dressStalker,placeInGrip} from './StalkerBody.js';
import {dressAs} from './PeopleSkin.js';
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
  // Whoever stands in his way while he is going is told once, and has this long to step aside.
  warnFor:2.3,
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
  // An ordinary door that was shut in his face: how long it holds him the first time, and after that. Hunting nobody he just opens it.
  forceTime:[3.6,2.4],
  openTime:.55,
  lurkLimit:7,
  lurkSeen:1.2,
  glimpseLimit:10,
  leaveLimit:14,
  inspectPause:1.7
});

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const inside=([x1,z1,x2,z2],p)=>p.x>x1&&p.x<x2&&p.z>z1&&p.z<z2;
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
  constructor({nav,random=Math.random,tuning=STALKER_TUNING,hideSpots=[],ways=[],gardens=[]}={}){
    this.nav=nav;
    this.random=random;
    this.tuning=tuning;
    this.hideSpots=hideSpots;
    // Doors, lifts and openings: where somebody leaves a floor.
    this.ways=ways;this.gardens=gardens;this.tried=[];this.unwatched=0;this.turned=false;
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
    this.tried=[];this.unwatched=0;this.turned=this.passing=false;this.planned=0;this.hurry=0;this.cornered=0;
    this.windedSent=false;this.door=null;this.forced=0;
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
    this.planned=0;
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
    if(this.atDoor(dt))return false;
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

  /** Stops in front of a door that is shut on his way, and gets it open. True while he is at it. */
  atDoor(dt){
    const next=this.path.points[this.pathIndex],left=distance(this.position,next),k=left>.01?Math.min(1,.62/left):0;
    let box=this.nav.doorBetween?.(this.position,{x:this.position.x+(next.x-this.position.x)*k,z:this.position.z+(next.z-this.position.z)*k});
    // The next corner of his way may lie in the doorway itself.
    if(!box&&left<.62&&this.path.points[this.pathIndex+1])box=this.nav.doorBetween?.(this.position,this.path.points[this.pathIndex+1]);
    if(box&&left<.62&&!(this.position.x>box.min.x-.62&&this.position.x<box.max.x+.62&&this.position.z>box.min.z-.62&&this.position.z<box.max.z+.62))box=null;
    if(!box){this.door=null;return false;}
    if(this.door!==box){this.door=box;this.doorFor=0;this.knocks=0;if(this.state==='chase')this.emit('blocked',{door:true});}
    this.doorFor+=dt;this.face({x:(box.min.x+box.max.x)/2,z:(box.min.z+box.max.z)/2},dt,8);
    const hunts=this.state==='chase',held=this.tuning.forceTime||[3.6],long=hunts?held[Math.min(this.forced||0,held.length-1)]:this.tuning.openTime??.55;
    if(hunts&&Math.floor(this.doorFor/1.15)>=this.knocks&&this.doorFor<long-.2){this.knocks++;this.emit('pound',{beat:this.knocks});}
    if(this.doorFor>=long){if(hunts)this.forced=(this.forced||0)+1;this.door=null;this.emit('opens',{box,forced:hunts});}
    return true;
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

  /** Where he goes when he has had enough: out of the player's sight, round a corner or to a door, and not past him.
      A wall at the end of a hall is no way out. through: he will go past the player if there is nothing else. */
  planLeave(player,{through=false}={}){
    const reach=this.nav.flood(this.position,26,4000),here=distance(this.position,player),every=Math.max(1,Math.floor(reach.length/260));
    let best=null,score=-Infinity;
    for(let i=0;i<reach.length;i+=every){
      const cell=reach[i],d=distance(cell,player);
      if(this.tried.some(old=>distance(old,cell)<2.4))continue;
      // Behind a parapet there is no way on: the first time he is seen he does not walk out there to be looked at.
      if(this.mode==='glimpse'&&this.gardens.some(g=>inside(g,cell)&&!inside(g,this.position)))continue;
      const hidden=!this.nav.lineOfSight(cell,player);
      // Straight at the player and past him is no way to leave either.
      const past=((cell.x-this.position.x)*(player.x-this.position.x)+(cell.z-this.position.z)*(player.z-this.position.z))/(Math.max(.1,distance(cell,this.position))*Math.max(.1,here));
      const s=(hidden?9:0)+.5*Math.min(d,14)-.30*cell.distance+(this.ways.some(way=>distance(way,cell)<1.2)?2.5:0)-(!through&&(past>.55||d<here*.5)?7:0);
      if(s>score){score=s;best={x:cell.x,z:cell.z,hidden};}
    }
    this.path=null;this.planned=this.stateTime;
    this.exit=best||{x:this.position.x,z:this.position.z,hidden:false};
    return !!best;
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
    if(this.state==='warn')return this.warn(dt,p,gap);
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

  /** Is p in front of him, as he goes? */
  inWay(p,gap,wide=.5){return gap>.01&&(-Math.sin(this.heading)*(p.x-this.position.x)-Math.cos(this.heading)*(p.z-this.position.z))/gap>wide;}
  /** The knife is up and he waits. Out of the way he goes on; otherwise he does not stop any more. */
  warn(dt,p,gap){
    this.speed=0;
    if(this.turned){ // run after and caught up with: he has turned round, and waits for them to step back
      this.face(p,dt,9);
      if(p.hidden||gap>2.6){this.turned=false;this.letPass=3;this.emit('warned');this.enter('leave');return this.events;}
      if(this.stateTime>=this.tuning.warnFor+.5){this.path=null;this.state='strike';this.stateTime=0;this.emit('frenzy');}
      return this.events;
    }
    if(p.hidden||gap>2.3||!this.inWay(p,gap,.2)){this.letPass=3;this.emit('warned');this.enter('leave');return this.events;}
    if(this.stateTime>=this.tuning.warnFor){this.path=null;this.state='strike';this.stateTime=0;this.emit('frenzy');}
    return this.events;
  }

  leave(dt,p,gap){
    const t=this.tuning;
    // Somebody who has come round to bar his way, not one who has been standing there all along.
    if(this.stateTime<=dt*1.5)this.leftFrom={x:p.x,z:p.z};
    this.letPass=Math.max(0,(this.letPass||0)-dt);
    const seen=this.nav.lineOfSight(this.position,p);
    if((this.passing||this.mode!=='glimpse'&&this.everChased)&&!p.hidden&&gap<1.9&&this.speed>.2&&this.inWay(p,gap)&&distance(p,this.leftFrom||p)>.8&&seen){
      this.turned=false;this.emit('warn');this.enter('warn');return this.events;
    }
    if(!this.letPass&&!p.hidden&&gap<2.2&&this.sees(p,{allRound:true})){
      if(this.mode!=='glimpse'){this.notice(p,t.renoticeTime);return this.events;}
      // Only for somebody who came after him; not for one who stands where he goes by.
      if(gap<1.9&&this.stateTime>.6&&(p.speed||0)>.6&&distance(p,this.leftFrom||p)>.8){this.turned=true;this.emit('warn');this.enter('warn');return this.events;}
    }
    this.route(this.exit||this.position);
    // Followed, he does not stroll. Somebody who runs still catches up with him.
    const followed=seen&&gap<9&&(p.speed||0)>.6;this.hurry=THREE.MathUtils.damp(this.hurry||0,followed?1:0,3,dt);
    const arrived=this.walk(dt,THREE.MathUtils.lerp(t.leave,t.surge,this.hurry));
    this.unwatched=p.looking&&seen&&gap<26?0:this.unwatched+dt;
    // A lamp post or the trunk of a tree is no corner: he has to be out of sight for as long as it takes to pass one.
    this.behind=seen?0:(this.behind||0)+dt;const away=this.behind>.22;
    // Nobody ever sees him end. He is gone when a corner or a door is between them, or while they look elsewhere.
    if(this.stateTime>1.5&&(away&&gap>(this.mode==='glimpse'?3:6)||away&&arrived&&gap>2.2||this.unwatched>.5&&gap>5&&(arrived||gap>=26||this.stateTime>t.leaveLimit))){
      this.emit('gone',{unseen:!seen});
      this.dismiss();
      return this.events;
    }
    if(arrived&&seen&&this.stateTime-(this.planned||0)>.5){
      // Still in sight at the end of his way: another way. One who has been after somebody may come past the player.
      if(this.exit)this.tried.push({x:this.exit.x,z:this.exit.z});
      const last=this.tried.length>2;
      if(last&&this.mode==='glimpse')this.exit={...this.position,hidden:false};
      else{this.passing=last;if(!this.planLeave(p,{through:last})||this.tried.length>6)this.tried.length=0;}
      this.planned=this.stateTime;
    }
    // Nowhere left to go and still looked at: he turns round and stands there. Then the light fails for a moment.
    if(arrived&&seen&&this.speed<.05){this.face(p,dt,4);this.cornered=(this.cornered||0)+dt;}else this.cornered=0;
    if(this.mode==='glimpse'&&this.cornered>1.4&&gap<=1.9&&!p.hidden&&!this.letPass){this.turned=true;this.emit('warn');this.enter('warn');return this.events;}
    if(this.cornered>(gap>3?2.2:3.6)&&gap>1.9&&this.mode==='glimpse'||gap>3&&this.stateTime>t.leaveLimit*2){this.emit('gone',{dark:true});this.dismiss();}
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

const {clamp,lerp,damp,smoothstep}=THREE.MathUtils;
const TAU=Math.PI*2;
/** Eased steps through [time, value] pairs. */
function along(keys,t){
  if(t<=keys[0][0])return keys[0][1];
  for(let i=1;i<keys.length;i++)if(t<keys[i][0]){const [a,x]=keys[i-1],[b,y]=keys[i],k=(t-a)/(b-a);return x+(y-x)*k*k*(3-2*k);}
  return keys.at(-1)[1];
}
// The cut, in shares of its .55 seconds: the arm goes up and back past the ear with the weight on
// the far leg, comes down across the chest with the whole body behind it, and is left hanging there.
export const STALKER_CONTACT=.3/.55;
const CUT={
  arm:[[0,1.3],[.34,2.25],[STALKER_CONTACT,1.42],[.78,.62],[1,.50]],
  out:[[0,-.2],[.34,-.42],[STALKER_CONTACT,.10],[.78,.46],[1,.34]],
  elbow:[[0,1.6],[.34,2.02],[STALKER_CONTACT,.52],[.78,.34],[1,.52]],
  wrist:[[0,-.1],[.34,.34],[STALKER_CONTACT,-.42],[.78,-.5],[1,-.4]],
  yaw:[[0,-.28],[.34,-.62],[STALKER_CONTACT,.22],[.78,.52],[1,.40]],
  lean:[[0,.10],[.34,-.06],[STALKER_CONTACT,.30],[.78,.40],[1,.30]],
  drop:[[0,0],[.34,-.01],[STALKER_CONTACT,.045],[.78,.075],[1,.05]]
};

/**
 * Builds the figure under `root` (feet at the root's origin, facing -Z).
 * Returns {root, pose(dt, state), ...}; see pose below for the state.
 */
export function buildKnifeStalker(root=new THREE.Group()){
  root.name='KnifeStalker';
  const rig=buildEquipmentAttendant(root),body=dressStalker(root,rig);
  rig.head.position.set(0,.652,-.026);rig.head.rotation.order='YXZ';
  const badge=new THREE.Mesh(new THREE.PlaneGeometry(.078,.039),new THREE.MeshStandardMaterial({name:'Stalker/ScrapedBadge',map:badgeTexture(),roughness:.38,emissive:0x2a2a26,emissiveIntensity:.35,side:THREE.DoubleSide}));
  const bx=.082,by=.292,bz=chestDepth(bx,by)-.0085;
  badge.name='Stalker_ScrapedBadge';badge.rotation.set(-.05,Math.PI-.34,.05);badge.position.set(bx,by,bz);rig.torso.add(badge);
  const clip=new THREE.Mesh(new THREE.BoxGeometry(.016,.018,.006),new THREE.MeshStandardMaterial({name:'Stalker/BadgeClip',color:0x8f9698,metalness:.8,roughness:.35}));
  clip.name='Stalker_BadgeClip';clip.position.set(bx-.002,by+.026,bz+.001);clip.rotation.y=-.34;rig.torso.add(clip);

  const [free,armed]=body.hands,{knife,steel}=buildKnife();
  placeInGrip(knife);armed.wrist.add(knife);
  const home={at:knife.position.clone(),turn:knife.quaternion.clone()};
  placeInGrip(knife,{at:-STALKER_KNIFE.handle-.035,reversed:true});const given={at:knife.position.clone(),turn:knife.quaternion.clone()};knife.position.copy(home.at);knife.quaternion.copy(home.turn);
  const acrossKnees=new THREE.Quaternion(),e=new THREE.Euler();
  // The model from Blender; his hands stay where the knife, the door and the player's coat are.
  const person=dressAs(root,rig,'person-stalker',{reach:true,keep:[knife],glow:.14,eager:true,onReady(){body.cover.visible=false;}});
  const looks={jaw:0,lids:.12,brow:.6,cover:body.cover,hands:body.hands};

  let phase=0,elapsed=0,motion=0,raise=0,present=0,hipDrop=0,effort=0,pace=0,pull=0,turned=0,reach=0,knock=0,reelTime=9,weight=0,shift=0,lead=0,wasMoving=false;
  const soles=[{x:0,z:0,down:true},{x:0,z:0,down:true}];
  // Where each foot stands on the floor while he is not walking, in the metres of whatever he stands in.
  const feet=[0,1].map(()=>({x:0,z:0,yaw:0,fromX:0,fromZ:0,fromYaw:0,t:1,set:false}));
  const hipQ=new THREE.Quaternion(),legQ=new THREE.Quaternion(),kneeQ=new THREE.Quaternion(),want=new THREE.Quaternion(),d=new THREE.Vector3(),hipAt=new THREE.Vector3();
  const neutral=(i,yaw)=>{const x=(i?1:-1)*(i?.098:.092),z=i?.055:-.045,c=Math.cos(yaw),s=Math.sin(yaw);return {x:root.position.x+x*c+z*s,z:root.position.z-x*s+z*c,yaw:yaw+(i?-.16:.10)};};

  /**
   * speed in metres a second, near: distance to the player (the knife comes up inside
   * two metres). mode: lurk, stand, notice, chase, pound, hold, reel, strike, seated, or present
   * (one hand held out flat, against glass or over a page). since: seconds in this state.
   */
  const pose=(delta,{speed=0,mode='stand',gaze=0,strike=0,near=Infinity,stoop=0,since=null}={})=>{
    const dt=Number.isFinite(delta)?clamp(delta,0,.25):0;
    elapsed+=dt;
    const seated=mode==='seated',moving=speed>.08&&!seated,gait=stalkerGait(speed);
    const run=moving?smoothstep(speed,2.2,4.6):0;
    if(moving)phase+=dt*TAU*gait.cycles;
    motion=damp(motion,moving?1:0,8,dt);
    // How his speed has just changed: he leans into a start and rocks back out of a stop.
    const before=pace;pace=damp(pace,moving?speed:0,7,dt);
    pull=damp(pull,dt>0?clamp((pace-before)/dt/9,-1,1):0,6,dt);
    effort=damp(effort,moving&&run>.2?1:0,moving?.5:.16,dt);
    const hunting=['chase','strike','pound','hold'].includes(mode);
    const close=mode==='strike'||mode==='pound'||mode==='hold'||(hunting&&near<=STALKER_RAISE_RANGE);
    raise=damp(raise,close?1:0,mode==='strike'?16:6,dt);
    present=damp(present,mode==='present'?1:0,5,dt);
    reach=damp(reach,mode==='hold'?1:0,mode==='hold'?13:7,dt);
    hipDrop=damp(hipDrop,seated?1:0,seated?4:9,dt);
    // Pushed off, he goes back over his heels, catches himself, and comes up again slowly.
    if(mode==='reel')reelTime=since??(reelTime>8?0:reelTime+dt);else reelTime=9;
    const struck=reelTime<8?along([[0,0],[.11,1],[.42,.45],[.8,0]],reelTime):0,bowed=reelTime<8?along([[0,0],[.3,0],[.95,1],[1.9,.8],[3.2,0]],reelTime):0;
    knock=damp(knock,struck,22,dt);
    const cut=mode==='strike',blow=cut?clamp(strike,0,1):0,swing=Math.sin(phase),quiet=1-hipDrop;

    // Breath: slow and low while he waits, high in the chest after running.
    const breath=Math.sin(elapsed*lerp(1.5,4.4,effort)),heave=lerp(.35,1.35,effort);
    // Standing, the weight wanders from one leg to the other.
    weight=damp(weight,Math.sin(elapsed*.23)*.8+Math.sin(elapsed*.091+2)*.5,1.5,dt);

    // --- the pelvis carries the weight over the foot that is down
    const limp=.32*(1-run); // the left leg never takes as much as the right
    const bounce=Math.cos(phase*2+.35)*(.006+.022*run)*motion-.009*limp*Math.max(0,swing)*motion;
    const standing=lerp(REST_HIP-.012,gait.hip,motion)+bounce-(cut?along(CUT.drop,blow):0)-.05*bowed-.030*reach;
    rig.hips.position.y=lerp(standing,.53,hipDrop);
    shift=damp(shift,lerp(weight*.026,0,motion),6,dt);
    rig.hips.position.x=(shift-swing*lerp(.020,.012,run)*motion)*quiet;
    rig.hips.position.z=.05*knock-.02*reach*quiet;
    const hipYaw=(Math.sin(phase+.2)*(.10+.06*run))*motion+(cut?along(CUT.yaw,blow)*.35:0)+turned*.22;
    const list=(swing*.052*(1-.3*run)*motion-shift*2.2)*quiet;
    rig.hips.rotation.set(-.05*run*motion,hipYaw*quiet,-list);
    hipQ.setFromEuler(rig.hips.rotation);

    // --- legs: every foot has a place on the floor, and the leg goes to it
    if(!moving&&wasMoving)for(const [i,foot] of feet.entries()){
      // Whatever is still in the air comes down where it was going.
      const yaw=root.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw),x=soles[i].x,z=soles[i].z;
      Object.assign(foot,{x:root.position.x+x*c+z*s,z:root.position.z-x*s+z*c,yaw:yaw-(i?.10:-.10),t:1,set:true});
      if(!soles[i].down)Object.assign(foot,{fromX:foot.x,fromZ:foot.z,fromYaw:foot.yaw,t:.35});
    }
    if(moving&&!wasMoving&&feet[0].set){
      // He sets off from the foot that is behind him; the other one goes first.
      const yaw=root.rotation.y,back=feet.map(f=>(f.x-root.position.x)*Math.sin(yaw)+(f.z-root.position.z)*Math.cos(yaw)),i=back[1]>=back[0]?1:0;
      const t=clamp((back[i]+gait.ahead)/(gait.ahead+gait.behind),0,.9);phase=(t*gait.down-i*.5)*TAU;lead=i;
    }
    wasMoving=moving;
    for(let i=0;i<2;i++){
      const side=i?1:-1,cycle=((phase/TAU+i*.5)%1+1)%1,down=cycle<gait.down;
      let z,up,toe,outward=0;
      if(down){
        const t=cycle/gait.down;
        z=-gait.ahead+(gait.ahead+gait.behind)*t;
        toe=smoothstep(t,.5,1);up=gait.heel*toe*toe;
        toe-=.32*(1-run)*(1-smoothstep(t,0,.16)); // the heel lands first
      }else{
        const t=(cycle-gait.down)/(1-gait.down);
        z=gait.behind-(gait.ahead+gait.behind)*THREE.MathUtils.smootherstep(t,0,1);
        // The heel is already up as the foot leaves; it comes through under the knee and lands flat.
        up=gait.heel*(1-t)**2+Math.sin(Math.PI*Math.min(1,t*1.06))*gait.lift*(i?1:1-.45*limp);
        toe=(1-t)*.9-.32*(1-run)*smoothstep(t,.7,1);
        outward=Math.sin(Math.PI*t)*(i?.004:.004+.045*limp); // the bad leg swings round
      }
      const gx=side*lerp(.082,.058,run)+side*outward;
      // Standing: planted, and moved only by taking a step.
      const foot=feet[i],aim=neutral(i,root.rotation.y),off=Math.hypot(aim.x-foot.x,aim.z-foot.z);
      if(!foot.set||off>1.1){Object.assign(foot,aim,{t:1,set:true});}
      if(moving)foot.t=1;
      else if(foot.t>=1){
        const twist=Math.abs(wrap(aim.yaw-foot.yaw)),other=feet[1-i];
        if((off>.13||twist>.42)&&other.t>=1&&(off>=Math.hypot(neutral(1-i,root.rotation.y).x-other.x,neutral(1-i,root.rotation.y).z-other.z)-.001))Object.assign(foot,{fromX:foot.x,fromZ:foot.z,fromYaw:foot.yaw,t:0});
      }
      let lift=0;
      if(foot.t<1){
        foot.t=Math.min(1,foot.t+dt/(knock>.05||reelTime<1?.17:.30));const k=foot.t*foot.t*(3-2*foot.t);
        foot.x=lerp(foot.fromX,aim.x,k);foot.z=lerp(foot.fromZ,aim.z,k);foot.yaw=foot.fromYaw+wrap(aim.yaw-foot.fromYaw)*k;lift=Math.sin(Math.PI*foot.t)*.055;
      }
      const yaw=root.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw),wx=foot.x-root.position.x,wz=foot.z-root.position.z;
      const sx=wx*c-wz*s,sz=wx*s+wz*c,sy=wrap(foot.yaw-yaw);
      // Standing, a foot is where it was put. Walking, it goes over to the stride as it leaves the floor.
      const go=moving?(i===lead?1:motion):0,x=lerp(sx,gx,moving?motion:0);z=lerp(sz,z,go);up=moving?lerp(lift,Math.max(0,up),go):lift;
      let footY=.1+up;const splay=lerp(sy,-side*.10,moving?motion:0);
      hipAt.set(side*.086,0,0).applyQuaternion(hipQ).add(rig.hips.position);
      // Too far off to be stood on flat, it stays on its toes until it is moved.
      const far=Math.min(THIGH+CALF-.004,Math.hypot(x-hipAt.x,z-hipAt.z)),high=hipAt.y-Math.sqrt((THIGH+CALF-.003)**2-far*far),tiptoe=hipDrop>.05?0:Math.max(0,high-footY);footY+=tiptoe;
      const pitch=(-.75*toe*go)-lift*2.2*(1-go)-Math.min(.9,tiptoe*5.5);
      d.set(x,footY,z).sub(hipAt).applyQuaternion(legQ.copy(hipQ).invert());
      const span=Math.min(THIGH+CALF-.0002,d.length()),n=d.normalize();
      const bend=Math.acos(clamp((THIGH*THIGH+span*span-CALF*CALF)/(2*THIGH*span),-1,1));
      const flex=Math.PI-Math.acos(clamp((THIGH*THIGH+CALF*CALF-span*span)/(2*THIGH*CALF),-1,1));
      const leg=rig.legs[i],sit=hipDrop;leg.rotation.order='ZXY';
      leg.rotation.set(lerp(Math.asin(clamp(-n.z,-1,1))+bend,1.42,sit),0,lerp(Math.atan2(n.x,-n.y),side*.06,sit));
      rig.knees[i].rotation.x=lerp(-flex,-1.46,sit);
      // The sole keeps to the floor whatever the leg above it does.
      legQ.setFromEuler(leg.rotation).premultiply(hipQ);kneeQ.setFromEuler(rig.knees[i].rotation);legQ.multiply(kneeQ).invert();
      want.setFromEuler(e.set(pitch,splay,0,'YXZ'));rig.feet[i].quaternion.copy(legQ.multiply(want));
      if(sit>.001)rig.feet[i].quaternion.slerp(want.setFromEuler(e.set(.05,0,0)),sit);
      rig.contacts[i].position.set(lerp(x,side*.086,sit),.01,lerp(z-.043,-.43,sit));rig.contacts[i].rotation.z=splay;
      rig.contacts[i].material.opacity=1-Math.min(1,up/.12)*.8;
      Object.assign(soles[i],{x,z,down:moving?down:foot.t>=1,y:footY});
    }

    // --- the trunk: the head goes first, the chest follows it, the hips last
    const look=clamp(gaze,-1.15,1.15);
    turned=damp(turned,look*(hunting||mode==='notice'?.34:.16)*(1-raise*.5),2.6,dt);
    rig.head.rotation.y=damp(rig.head.rotation.y,clamp(look-turned*1.2,-.82,.82),mode==='notice'?8:5,dt);
    const lean=(run*.23+(hunting?.06:.045))*motion+pull*.16+.12*raise+stoop+.10*hipDrop+.34*bowed-.40*knock+.12*reach+(cut?along(CUT.lean,blow):0);
    rig.torso.rotation.order='YXZ';
    rig.torso.rotation.x=-lean-.020*breath*heave;
    // The spine takes out what the hips put in, and leans away from the knife's side a little.
    rig.torso.rotation.z=list*1.35-.020*quiet+swing*.012*motion+(mode==='lurk'?Math.sin(elapsed*.35)*.010:0)+.06*knock;
    rig.torso.rotation.y=-hipYaw*quiet*1.0-swing*(.10+.10*run)*motion+turned-.26*raise*(1-present)*(1-reach)*(cut?0:1)+.42*reach*(cut?0:1)+(cut?along(CUT.yaw,blow):0);
    for(let i=0;i<2;i++)rig.arms[i].position.y=.418-(i?.008:0)+.0045*breath*heave+.012*effort;

    // --- the free arm swings against the legs; it goes for the badge, or has the player by the coat
    const up=raise*(1-present),grab=reach*(cut?1-smoothstep(blow,.55,.8):1);
    const tremble=grab*Math.sin(elapsed*31)*.012;
    const f=rig.arms[0].rotation;f.order='XZY';
    f.x=(-.03+Math.sin(phase-.25)*(.30+.38*run)*motion)*quiet+.5*hipDrop+.62*up*(1-grab)+1.42*grab+.42*knock-.18*bowed+tremble;
    f.z=-.07-.05*run*motion-1.05*knock+.10*up+.10*grab;f.y=-.18*grab;
    rig.elbows[0].rotation.x=lerp(.20,.42+.95*run,motion)*quiet+.62*hipDrop+.55*up*(1-grab)+.18*grab+.35*knock+.5*bowed+Math.max(0,Math.sin(phase-.25))*.2*motion;
    free.wrist.rotation.set(.10*grab+.25*knock-.10*(1-grab),0,.06-.25*grab);

    // --- the knife arm: held in, the point low and ahead of him; it hardly swings, it weighs
    const low={x:-.06-Math.sin(phase-.1)*(.12+.10*run)*motion-.10*run*motion,z:.10+.04*run,elbow:.16+.30*run*motion};
    const r=rig.arms[1].rotation;r.order='XZY';
    const ready={arm:1.30,out:.20,elbow:1.60,wrist:-.10};
    const arm=cut?along(CUT.arm,blow):ready.arm-.05*breath*heave,out=cut?-along(CUT.out,blow):ready.out,elbow=cut?along(CUT.elbow,blow):ready.elbow;
    r.x=lerp(lerp(low.x*quiet+.42*hipDrop,arm,up),1.38,present)+.55*knock;
    r.z=lerp(lerp(low.z,out,up),.05,present)+.55*knock;r.y=0;
    rig.elbows[1].rotation.x=lerp(lerp(low.elbow*quiet+.72*hipDrop,elbow,up),.24,present)+.25*bowed;
    armed.wrist.rotation.set(lerp(lerp(-.52-.10*run*motion,cut?along(CUT.wrist,blow):ready.wrist,up),.15,present),0,lerp(0,-.05,up));
    armed.hand.set('carry','grip',Math.max(up,hipDrop*.6));
    // Fingers: slack while he walks, opening before they close.
    const open=clamp(up*.9+knock,0,1);
    if(grab>.35)free.hand.set('claw','fist',smoothstep(grab,.35,.95));
    else if(present>.4)free.hand.set('rest','flat',present);
    else free.hand.set('rest',up>.3||mode==='pound'?'claw':'splay',up>.3?open:knock);

    // Sitting, the blade lies across his knees.
    knife.position.copy(home.at);knife.quaternion.copy(home.turn);
    if(hipDrop>.02)knife.quaternion.slerp(acrossKnees.setFromEuler(e.set(-1.1,.2,1.25)),hipDrop);

    // --- the head hangs, and stays level while the rest of him moves
    const nod=(mode==='lurk'?-.34:cut?-.16:mode==='notice'?-.10:-.24)+lean*.55-.42*knock+.22*bowed*-1+.016*breath*heave;
    rig.head.rotation.x=damp(rig.head.rotation.x,nod,knock>.1?18:4,dt);
    rig.head.rotation.z=damp(rig.head.rotation.z,(mode==='lurk'?.075+Math.sin(elapsed*.4)*.025:.02)-list*.5-.10*turned,4,dt);

    body.update(dt,{lean:lean+.05*run*motion,tilt:rig.torso.rotation.z,phase,stir:motion*(.35+.65*run),seat:hipDrop,
      drive:{x:0,z:clamp(.036*pace+pull*.10-.12*knock,-.15,.17)}});
    person.wear(dt,looks);
    return {phase,motion,raise,gait,soles};
  };
  pose(0,{});
  return {root,rig,knife,steel,badge,skirt:body.skirt.mesh,body,hands:{free,armed},pose,soles,gaitOf:speed=>stalkerGait(speed).cycles,
    /** Turns the knife round in his hand, grip first towards whoever is to have it. */
    offer(t){
      const k=t*t*(3-2*t);knife.quaternion.copy(home.turn).slerp(given.turn,k);knife.position.copy(home.at).lerp(given.at,k);knife.position.y-=.03*Math.sin(Math.PI*k);
      armed.hand.set('grip',k<.5?'splay':'pen',k<.5?k*1.5:Math.min(1,(k-.35)*1.6));
    },
    /** The mask comes off, 0 to 1: the hand finds the loop at his ear, draws the cloth down under the
        chin, and sinks again. Called after pose(); the only place that does is the failure film. */
    unmask(t){
      const {smoothstep:ease}=THREE.MathUtils,cover=body.cover,up=ease(t,0,.34),draw=ease(t,.40,.74),down=ease(t,.80,1);
      const arm=rig.arms[0].rotation,elbow=rig.elbows[0].rotation,held=up*(1-down),mix=(a,b)=>lerp(a,b,draw);
      arm.x=lerp(arm.x,mix(1.16,.90),held);arm.y=lerp(arm.y,mix(-.29,-.46),held);arm.z=lerp(arm.z,mix(.62,.30),held);elbow.x=lerp(elbow.x,mix(2.5,2.36),held);
      if(held>.02)free.hand.set('rest','pen',Math.min(1,held*1.3));
      cover.position.set(.004*draw,-.121*draw,.010*draw);cover.rotation.set(.30*draw,0,-.06*Math.sin(Math.PI*draw));cover.scale.set(1-.10*draw,1-.30*draw,1);cover.children[1].visible=draw<.6;
      rig.head.rotation.x=lerp(rig.head.rotation.x,.02,ease(t,.55,1));rig.head.rotation.z*=1-draw;
    },
    /** Height of the knife point above the floor. */
    knifeTipHeight(){
      root.updateWorldMatrix(true,true);
      const tip=new THREE.Vector3(-.01,-(STALKER_KNIFE.handle+STALKER_KNIFE.blade),0);
      knife.localToWorld(tip);
      return tip.y-root.position.y;
    }};
}
