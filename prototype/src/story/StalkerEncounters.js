import {preloadPeople} from '../art/PeopleSkin.js';
import {StalkerBrain,STALKER_TUNING,STALKER_RUN_SPEED,stalkerStride,buildKnifeStalker} from '../art/KnifeStalker.js';
import {StalkerNav,makeGroundProbe,liftAt} from '../art/StalkerNav.js';
import {CaughtView} from '../art/CaughtView.js';
import {installHidingSpots} from '../art/HidingSpots.js';
import {hallOccupied,occupyHall} from '../art/HallEncounter.js';
import {StalkerAudio} from '../audio/StalkerAudio.js';
import {addScar,stalkerScratches} from './BadgeScars.js';
import {shiftRound} from './CaseNotes.js';
import {QUOTED,caughtLine,chaseLines,stalkerVoice} from './EndingScript.js';
import {StalkerCues,DOORWAY_316} from './StalkerCues.js';
import {StalkerProps} from './StalkerProps.js';
import {litFloor} from './YellowTags.js';

// When the other duty doctor walks the floor, what the player is told, and
// what it costs to be caught. The figure and his decisions live in
// art/KnifeStalker.js; this file owns triggers, staging, sound cues, hiding,
// the cut and the save.

// What he says is in shared.md section 6 (EndingScript.js reads it): how he talks
// depends on the name he last signed by mistake, and on the round. The lines below
// are only what the player sees and hears of him. They say nothing about who he is.
export const STALKER_PROFILE=Object.freeze({
  id:'second_signature',
  speaker:'他',
  inner:'內心',
  wound:'刮痕',
  badge:'穿白袍的人',
  lines:Object.freeze({
    glimpse:'走廊那頭站著一個人，穿白袍，戴口罩。垂著的手握著一支長柄。',
    glimpseGone:'他轉身走了。袍子的長度跟我這件一樣。',
    seen:'那件白袍朝這邊轉過來。口罩上面，兩隻眼睛。',
    omen:'有金屬在牆上拖。一格，一格。',
    ahead:'橋的那一頭，門開了，又關上。有人站在那裡。',
    lost:'腳步停了。',
    hiddenNear:'刀尖沿著外面刮了一下，停住。',
    passed:'刮擦聲往走廊另一頭去了。',
    escaped:'腳步聲遠了。',
    escapedDoor:'門板不震了。',
    woke:'我靠著牆坐在地上。名牌上多了一道。',
    wokeAgain:'我靠著牆坐在地上。又一道。'
  }),
  cues:Object.freeze({
    noticed:['他看見你了','按住 Shift 跑，跟著地上的黃色箭頭'],
    noticedTouch:['他看見你了','按住「快走」跑，跟著地上的黃色箭頭'],
    surge:['他加快了','別回頭，繼續跑'],
    warn:['他舉起刀了','別擋他的路，快讓開'],
    hold:['他抓住你了','按 E 推開他，或趕快跑開'],
    holdTouch:['他抓住你了','點一下「推開他」，或趕快跑開'],
    broke:['推開了','快跑，跟著黃色箭頭'],
    blocked:['門擋住他了','離門遠一點，別出聲'],
    door:['他在撞門','門撐不了多久，趁現在躲起來'],
    lost:['他跟丟了','跟著黃色箭頭躲起來，或走遠一點'],
    search:['他在找人','跟著黃色箭頭，去躲起來'],
    searchTouch:['他在找人','跟著黃色箭頭，去躲起來'],
    witnessed:['他看見你躲進去了','按 E 出來，跑'],
    inspect:['他停在外面','別動'],
    hidden:['躲好了','等刮擦聲走遠再出來'],
    safe:['腳步聲遠了','可以走了'],
    wound:['名牌多了一道刮痕','證人和 316 的終端都會看你的名牌']
  }),
  notes:Object.freeze({
    first_sight:'走廊盡頭有個人，穿白袍，戴口罩，看不清楚臉。手上那支長柄，跟 316 值班簿旁那條空鏈子上缺的是同一把。',
    first_escape:'他在外面停了一下，走了。',
    first_wound:'被他追上了。醒來的時候在電梯口，名牌上多了一道。',
    third_wound:'名牌上三道了。'
  })
});

/**
 * Staged encounters. `sight` says where he first stands: 'seen' at the far
 * end of a sight line, 'unseen' round a corner. He hunts the player from where he can be seen or heard coming: he is
 * never put down at their back (Annie stands there instead). `range` is walking distance, `far` as the crow flies.
 */
export const STALKER_SCENES=Object.freeze({
  // Foreshadowing: he shows himself once and walks away.
  first_sight:{mode:'glimpse',sight:'seen',range:[9,22],minStep:2,
    zones:['first_campus_4f','first_campus_3f','first_campus_2f','second_campus_5f','first_campus_8f']},
  // 4F: he is standing where the ward corridor ends.
  ward_4f:{zone:'first_campus_4f',mode:'lurk',sight:'seen',range:[10,22],minStep:3},
  // 2F emergency: he comes in from the bays, looking.
  er_2f:{zone:'first_campus_2f',mode:'patrol',sight:'unseen',range:[9,20],minStep:3,omen:3.2},
  // Skybridge: sixty metres, no doors, and he stands at the far end of it.
  // On the way back in M5 the crossing belongs to the route scripts and their cues.
  bridge:{zone:'skybridge',mode:'pursuit',sight:'seen',ahead:true,range:[13,30],far:28,minStep:4,omen:2.4,travel:8,notStep:'M5'},
  // Second campus 5F: the same corridor, mirrored, and the same man.
  ward_5f:{zone:'second_campus_5f',mode:'lurk',sight:'seen',range:[10,22],minStep:5},
  // Late chapters: he walks the floors on his own schedule.
  // Asked for by a route script (StalkerCues.js): from where he stands.
  cue:{mode:'pursuit',sight:'seen',range:[6,16],repeat:true,scripted:true,zones:[]},
  hunt:{mode:'patrol',sight:'unseen',range:[10,22],late:.55,omen:3,repeat:true,
    zones:['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_5f','first_campus_7f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f']}
});

/** Places the player is put back after the cut, besides the point they entered the floor at. */
export const STALKER_SAFE_POINTS=Object.freeze({
  first_campus_2f:[{x:-8,z:9}],
  first_campus_3f:[{x:-8,z:9}],
  first_campus_4f:[{x:0,z:7.5}],
  first_campus_5f:[{x:0,z:7.5}],
  first_campus_7f:[{x:0,z:7.5}],
  first_campus_8f:[{x:-11,z:11}],
  second_campus_5f:[{x:72,z:7.5}],
  skybridge:[{x:1.6,z:0},{x:58.4,z:0}]
});

export const STALKER_TIMING=Object.freeze({
  firstWait:50,          // playable seconds after loading before anything can start
  zoneWait:6,
  quietWait:4,
  afterGlimpse:[75,110],
  afterChase:[300,420],
  afterMiss:[45,70],
  retry:20,
  frozenLimit:20,
  // Barred: how far apart the blows come, and when it is dark.
  blows:[.22,.66,1.04,1.38,1.68,1.95,2.2],
  frenzyBlack:2.05,
  frenzyEnd:2.75,
  cutStrike:.3,
  cutBlack:1.15,
  cutMove:1.3,
  wakeHold:.7,
  wakeFade:1.3
});

export {stalkerScratches};

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const between=([a,b],r)=>a+(b-a)*r;

function defaultNav(zone,floorY,radius){
  return new StalkerNav({colliders:zone.colliders||[],groundAt:makeGroundProbe(zone.walkables||[]),floorY,radius,opens:true});
}

/** Doors, lifts and openings of a floor: where somebody can be thought to have gone. */
function waysOf(zone){
  const ways=[];
  for(const door of [...Object.values(zone?.accessDoors||{}),...Object.values(zone?.keyedDoors||{})]){const b=door?.closedBox;if(b?.isBox3&&!b.isEmpty())ways.push({x:(b.min.x+b.max.x)/2,z:(b.min.z+b.max.z)/2});}
  for(const wing of zone?.wings||[])for(const o of wing.openings||[])if(o.corridor)ways.push({x:o.corridor[0],z:o.corridor[2]});
  const lift=zone?.verticalCore?.root?.position;if(lift)ways.push({x:lift.x,z:lift.z});
  return ways;
}

export class StalkerEncounters{
  constructor({
    controller=null,soundManager=null,uiManager=null,identityManager=null,nightScareDirector=null,
    isEnabled=()=>true,isBlocked=()=>false,isPaused=null,isTorchOn=()=>true,setTorch=null,exits=()=>[],isTouchMode=()=>false,
    routeProgress=()=>({index:0,length:16}),journal=null,onFrenzy=null,random=Math.random,
    buildFigure=buildKnifeStalker,navFor=defaultNav,audio=null,
    reducedMotion=()=>Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
    doc=globalThis.document||null
  }={}){
    Object.assign(this,{controller,soundManager,uiManager,identityManager,nightScareDirector,
      isEnabled,isBlocked,isTorchOn,setTorch,exits,isTouchMode,routeProgress,journal,onFrenzy,random,buildFigure,navFor,reducedMotion,doc});
    // isBlocked decides whether an encounter may start; isPaused freezes one that is already running.
    this.isPaused=isPaused||isBlocked;
    this.audio=audio||new StalkerAudio(soundManager);
    this.state='idle';            // idle | omen | live | cut | wake
    this.zone=null;this.zoneId=null;this.nav=null;this.spots=[];
    this.brain=null;this.figure=null;this.scene=null;this.sceneId=null;
    this.hidden=null;this.hideLock=0;
    this.cooldown=STALKER_TIMING.firstWait;
    this.zoneTime=0;this.quiet=0;this.poll=0;this.frozen=0;
    this.cut=null;this.veil=null;this.veilLevel={red:0,black:0};this.cueTimer=null;
    this.strideLeft=0;this.scrapeIn=0;this.lineSaid={};
    this.lastOutcome=null;
    this.log=[];
    this.cues=new StalkerCues(this);
    this.props=new StalkerProps({doc,identityManager});
  }

  /** He, or what he did, owns the hall. Other directors must stay out. */
  get active(){return this.state!=='idle';}
  // While he only walks off the bridge the player may use hands and pockets again.
  get busy(){return this.active&&!this.cues.actor?.farewell;}
  get chasing(){return this.state==='live'&&!!this.brain?.hunting;}
  get scratches(){return stalkerScratches(this.identityManager?.runSave);}
  get round(){return this.identityManager?.metaSave?shiftRound(this.identityManager):1;}
  get voice(){return stalkerVoice(this.identityManager);}
  /** The line for the scratch the player has just been given. */
  caughtNow(){return caughtLine(Math.max(1,this.scratches));}

  /** Lines every route shares are heard once a shift. Returns whether this one may be said now. */
  firstTime(text){
    if(!text)return false;
    const record=this.record(),said=Array.isArray(record.said)?record.said:(record.said=[]);
    if(said.includes(text))return false;
    said.push(text);return true;
  }
  /** The next thing he says while he runs. His own two lines may come back; the shared ones may not. */
  chaseLine(){
    const own=this.voice.chase,step=this.identityManager?.currentRouteStep;
    if(this.zoneId==='skybridge'&&this.round===1&&step==='M5'&&this.firstTime(QUOTED.firstBridge))return QUOTED.firstBridge;
    const late=['M7','B2'].includes(step),lines=chaseLines(this.identityManager,{late});
    const at=this.linesSaid||0;
    for(let i=0;i<lines.length;i++){
      const line=lines[(at+i)%lines.length];
      if(own.includes(line)?this.once('own:'+line):this.firstTime(line)){this.linesSaid=at+i+1;return line;}
    }
    return '';
  }

  record(){
    const run=this.identityManager?.runSave;
    if(!run)return this.memory??={scratches:0,escapes:0,glimpsed:false,seen:{}};
    const r=run.stalker&&typeof run.stalker==='object'?run.stalker:(run.stalker={});
    r.scratches=Math.max(0,Math.floor(Number(r.scratches)||0));
    r.escapes=Math.max(0,Math.floor(Number(r.escapes)||0));
    r.glimpsed=!!r.glimpsed;
    if(!r.seen||typeof r.seen!=='object')r.seen={};
    return r;
  }

  save(){try{this.identityManager?.save?.();}catch{/* storage trouble is reported by the manager */}}

  note(id){
    const text=STALKER_PROFILE.notes[id];
    if(text)try{this.journal?.('STALKER_'+id.toUpperCase(),text);}catch{/* notes are optional */}
  }

  say(speaker,text,ms=5200){if(text)this.uiManager?.showSubtitle?.(speaker,text,ms);}
  think(key,ms){this.say(STALKER_PROFILE.inner,STALKER_PROFILE.lines[key],ms);}

  // -------------------------------------------------------------------------
  // Floor

  /** On a stage he stands higher than in the hall. */
  lift(x,z){return liftAt(this.zone?.colliders,x,z);}
  attach(zone,zoneId){
    this.zone=zone||null;this.zoneId=zoneId||null;
    try{this.props.install(this.zone,this.zoneId);}catch(error){console.warn('[stalker] slips unavailable',error);}
    this.nav=null;this.spots=[];this.zoneTime=0;this.poll=0;this.warmed=false;this.settle=0;this.furnished=false;
    if(!zone)return;
    const c=this.controller;
    this.floorY=Math.round(((c?.position?.y??1.7)-(c?.eyeHeight??1.7))*100)/100;
    this.entry={x:c?.position?.x??0,z:c?.position?.z??0};
    // The player is wider than he is and cannot follow through every gap.
    try{this.nav=this.navFor(zone,this.floorY);this.wayNav=this.navFor(zone,this.floorY,c?.playerRadius);}
    catch(error){
      // A floor he cannot read is a floor he does not walk.
      console.warn('[stalker] floor unavailable',error);
      this.nav=null;
    }
  }

  /** Hiding places go in once the floor's own late furniture has settled, so they never overlap it. */
  furnish(){
    this.furnished=true;
    if(!this.nav||!this.zone)return;
    try{
      this.spots=installHidingSpots(this.zone,this.zoneId,{
        groundAt:(x,z,y)=>this.nav.groundAt(x,z,y),
        canStand:(x,z)=>this.nav.canStand(x,z),
        keepClear:[{...this.entry,radius:1.8},{x:this.controller.position.x,z:this.controller.position.z,radius:1.2}]
      })||[];
      if(this.spots.length)this.nav.refresh();
    }catch(error){console.warn('[stalker] hiding places unavailable',error);this.spots=[];}
  }

  /** Builds the figure and reads the floor ahead of time, so the reveal costs no frame. */
  prewarm(){
    if(this.warmed||!this.nav)return;
    this.warmed=true;
    try{
      this.figure??=this.buildFigure();
      // His shaders too, while nobody is looking for him.
      this.zone?.scareCast?.idle?.(()=>this.zone?.scareCast?.prepare?.(this.figure.root));
      // And the model he wears, once it has come: dressed and sent to the graphics card before he is ever seen.
      if(typeof requestAnimationFrame==='function')void preloadPeople(['person-stalker']).then(()=>this.zone?.scareCast?.idle?.(()=>{const root=this.figure?.root;if(!root||root.parent)return;root.updateMatrixWorld(true);this.zone?.scareCast?.prepare?.(root);}));
      this.nav.flood(this.controller.position,14,2500);
    }catch(error){console.warn('[stalker] prewarm failed',error);}
  }

  // -------------------------------------------------------------------------
  // Schedule

  eligible(id,scene,{index,length},record){
    if(scene.scripted||(scene.notStep&&this.identityManager?.currentRouteStep===scene.notStep))return false;
    if(!scene.repeat&&record.seen[id])return false;
    if(scene.zone?scene.zone!==this.zoneId:!scene.zones?.includes(this.zoneId))return false;
    if(scene.late!==undefined)return index>=Math.ceil(length*scene.late);
    return index>=(scene.minStep||0);
  }

  /** The encounter that is due on this floor right now, if any. */
  pickScene(){
    const progress=this.routeProgress()||{index:0,length:16},record=this.record();
    if(!record.glimpsed){
      return this.eligible('first_sight',STALKER_SCENES.first_sight,progress,record)?'first_sight':null;
    }
    for(const id of ['ward_4f','er_2f','bridge','ward_5f']){
      if(this.eligible(id,STALKER_SCENES[id],progress,record))return id;
    }
    // On a floor whose lamps the player has seen to (YellowTags.js) he does not turn up on his own.
    if(!litFloor(this.identityManager,this.zoneId)&&this.eligible('hunt',STALKER_SCENES.hunt,progress,record)){
      // He is not on every floor every time.
      if(this.random()<.45)return 'hunt';
      this.cooldown=between(STALKER_TIMING.afterMiss,this.random());
    }
    return null;
  }

  findSpawn(scene,camera){
    const nav=this.nav,p=this.controller.position,[min,max]=scene.range;
    const reach=nav.flood(p,max+2,7000);
    const facing=this.forward(camera);
    let best=null,score=-Infinity;
    for(const cell of reach){
      if(cell.distance<min||cell.distance>max)continue;
      if((nav.index(cell.x)&1)||(nav.index(cell.z)&1))continue;
      const straight=distance(cell,p);
      if(straight<min*.7)continue;
      let s;
      const ahead=((cell.x-p.x)*facing.x+(cell.z-p.z)*facing.z)/straight;
      // Never at the player's back: in sight he is in front of them. Round a corner he had better come from ahead or
      // from the side; from behind only where there is no other way in, and then from far off and on foot.
      if(scene.sight==='seen'?ahead<.2:ahead<-.25&&cell.distance<Math.min(12,min+2))continue;
      // Close enough to be made out in torchlight, far enough to be a shape and no more.
      if(scene.sight==='seen'&&straight>(scene.far||13))continue;
      const seen=nav.lineOfSight(cell,p);
      if(seen!==(scene.sight==='seen'))continue;
      // The first sighting has to happen in front of the player or it is no sighting.
      if((scene.mode==='glimpse'||scene.ahead)&&ahead<.35)continue;
      s=scene.sight==='seen'?-Math.abs(straight-(scene.far?18:10))+ahead*5:-Math.abs(cell.distance-(min+max)/2)+this.random()*4+ahead*3-(ahead<-.25?12:0);
      if(s<=score)continue;
      if(nav.clearance(cell,.75)<.5)continue;
      score=s;best=cell;
    }
    return best?{x:best.x,z:best.z,distance:best.distance}:null;
  }

  /** Starts a scene. QA and tests pass force to skip the schedule (never the floor checks). */
  trigger(sceneId='ward_4f',{force=false,camera=null}={}){
    const scene=STALKER_SCENES[sceneId];
    if(!scene)return {ok:false,reason:'unknown scene'};
    if(this.cues.active)this.cues.clear();
    if(this.active)return {ok:false,reason:'already active'};
    if(!this.zone||!this.nav)return {ok:false,reason:'no floor'};
    if(!force&&(!this.isEnabled()||this.isBlocked()||hallOccupied(this.zone)))return {ok:false,reason:'blocked'};
    if(scene.travel&&!force&&distance(this.controller.position,this.entry)<scene.travel)return {ok:false,reason:'not far enough in'};
    let spawn=null;
    try{spawn=this.findSpawn(scene,camera);}catch(error){console.warn('[stalker] no spawn',error);}
    if(!spawn)return {ok:false,reason:'no place to stand'};
    try{this.figure??=this.buildFigure();}catch(error){return {ok:false,reason:'figure failed: '+error.message};}
    this.begin(sceneId,scene,spawn);
    return {ok:true,scene:sceneId,spawn};
  }

  begin(sceneId,scene,spawn){
    const p=this.controller.position;
    this.sceneId=sceneId;this.scene=scene;this.speakIn=0;this.linesSaid=0;
    this.lineSaid={};this.frozen=0;this.strideLeft=0;this.scrapeIn=.2;this.lookedAt=false;
    this.doorHeld=false;this.wasChased=false;this.glimpseSeen=false;
    if(!this.furnished)this.furnish();
    this.brain=new StalkerBrain({nav:this.nav,random:this.random,hideSpots:this.spots,ways:waysOf(this.zone),gardens:(this.zone?.wings||[]).filter(wing=>wing.outside).map(wing=>wing.rect)});
    this.brain.position.x=spawn.x;this.brain.position.z=spawn.z;
    this.brain.heading=Math.atan2(spawn.x-p.x,spawn.z-p.z);
    this.spawn=spawn;
    this.nightScareDirector?.suspend?.('knife-chase');
    this.zone.zoneGroup?.add(this.figure.root);
    this.figure.root.visible=true;
    occupyHall(this.zone,this.figure.root);
    this.placeFigure(0,'lurk');
    this.log.push({type:'begin',scene:sceneId});
    if(scene.omen){
      this.state='omen';this.omen=scene.omen;
      this.think(scene.ahead?'ahead':'omen',4200);
    }else this.goLive();
  }

  goLive(){
    const p=this.controller.position;
    this.state='live';
    this.brain.place(this.brain.position,{mode:this.scene.mode,heading:this.brain.heading,lastKnown:{x:p.x,z:p.z}});
    this.handle(this.brain.events,this.where(null));
  }

  // -------------------------------------------------------------------------
  // Frame

  update(dt,zone,zoneId,camera){
    if(zone!==this.zone){
      this.clearActive({reason:'zone'});
      this.attach(zone,zoneId);
    }
    if(!this.zone||!(dt>0))return;
    if(!this.furnished&&(this.settle+=dt)>=1.2)this.furnish();
    if(this.hidden)this.holdHidden(dt);
    if(this.state==='cut'||this.state==='wake'){this.updateCut(dt,camera);return;}
    this.cues.updatePane(dt);
    if(!this.isEnabled()){
      if(this.active)this.clearActive({reason:'disabled'});
      return;
    }
    this.keepDoorway();
    if(!this.isPaused()&&!this.isBlocked())this.cues.watchPhoto(dt);
    if(this.state==='staged'){this.cues.update(dt);return;}
    if(this.state==='idle'){this.schedule(dt,!!this.isBlocked(),camera);return;}
    if(this.isPaused()){
      // A conversation or a page freezes him where he stands; a long one sends him away.
      this.frozen+=dt;
      this.placeFigure(dt,'lurk',0);
      // A chase the story asked for waits for its page to be read, however long that takes.
      if(this.frozen>STALKER_TIMING.frozenLimit&&!(this.scene.scripted&&!this.moved))this.finish('withdrawn');
      return;
    }
    this.frozen=0;
    if(this.state==='omen'){
      this.omen-=dt;
      const where=this.where(camera);
      this.scrapeIn-=dt;
      if(this.scrapeIn<=0){this.scrapeIn=1.7;this.audio.scrape(where,1.4);}
      this.audio.heartbeat(dt,.25);
      this.placeFigure(dt,'lurk');
      if(this.omen<=0)this.goLive();
      return;
    }
    this.updateLive(dt,camera);
  }

  schedule(dt,blocked,camera){
    if(blocked||!this.nav){this.quiet=0;return;}
    this.quiet+=dt;this.zoneTime+=dt;this.cooldown-=dt;
    if(this.zoneTime>2)this.prewarm();
    if(this.quiet<STALKER_TIMING.quietWait||this.zoneTime<STALKER_TIMING.zoneWait||this.cooldown>0)return;
    this.poll-=dt;
    if(this.poll>0)return;
    this.poll=1.5;
    const id=this.pickScene();
    if(!id)return;
    const result=this.trigger(id,{camera});
    if(!result.ok&&result.reason!=='not far enough in')this.cooldown=Math.max(this.cooldown,STALKER_TIMING.retry);
  }

  forward(camera){
    const yaw=this.controller?.yaw||0;
    return {x:-Math.sin(yaw),z:-Math.cos(yaw)};
  }

  /** Where he is relative to the listener. */
  where(camera){
    const p=this.controller.position,b=this.brain.position,f=this.forward(camera);
    const dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz)||1e-3;
    return {distance:d,pan:(dx*-f.z+dz*f.x)/d,ahead:(dx*f.x+dz*f.z)/d};
  }

  perceive(where){
    const c=this.controller,speed=c.speed||0;
    const sight=where.ahead>.78&&where.distance<26&&this.nav.lineOfSight(this.brain.position,c.position);
    return {x:c.position.x,z:c.position.z,hidden:!!this.hidden,spot:this.hidden?.spot||null,
      torchOn:!!this.isTorchOn(),speed,sprinting:speed>STALKER_TUNING.playerWalk+.4,looking:sight,wounds:this.scratches,push:!!this.pushed};
  }

  updateLive(dt,camera){
    const where=this.where(camera),p=this.perceive(where);
    if(p.looking&&!this.lookedAt&&this.brain.state==='lurk'){
      this.lookedAt=true;
      if(this.scene.mode!=='glimpse')this.think('seen',3200);
    }
    const before={x:this.brain.position.x,z:this.brain.position.z};
    const events=this.brain.update(dt,p);this.pushed=false;
    this.handle(events,where);
    if(this.state!=='live')return;
    const b=this.brain,moved=distance(before,b.position),running=b.speed>STALKER_RUN_SPEED;
    if(moved>0)this.moved=true;
    if(b.state==='chase'&&(this.speakIn-=dt)<=0&&where.distance<16){
      const line=this.chaseLine();this.speakIn=line?7+this.random()*4:60;
      if(line)this.say(STALKER_PROFILE.speaker,line,2800);
    }
    this.strideLeft-=moved;
    if(moved>0&&this.strideLeft<=0){
      // One footfall for each half of the gait cycle the figure is animating.
      this.strideLeft=stalkerStride(b.speed)/2;
      this.audio.step(where,running);
    }
    const prowling=b.state==='lurk'||b.state==='search'||b.state==='leave';
    this.scrapeIn-=dt;
    if(prowling&&this.scrapeIn<=0){
      this.scrapeIn=2.6+this.random()*2.4;
      this.audio.scrape(where,1.2+this.random()*.6);
    }
    const hunting=b.hunting;
    const tension=hunting?Math.min(1,Math.max(.35,1-(where.distance-2)/14)):
      b.state==='search'?Math.min(.8,Math.max(.2,1-where.distance/10)):
      b.state==='lurk'&&this.lookedAt?.3:.12;
    this.audio.heartbeat(dt,this.hidden&&where.distance<3?1:tension);
    this.audio.score(dt,tension,hunting);
    // Held, pushed off, stopped short: each has a body of its own.
    const pose=b.state==='search'||b.state==='leave'?'stand':b.state==='warn'?'pound':b.state;
    this.placeFigure(dt,pose);
  }

  placeFigure(dt,mode,speed=this.brain?.speed||0,strike=0){
    const f=this.figure,b=this.brain;
    if(!f||!b)return;
    f.root.position.set(b.position.x,this.floorY+this.lift(b.position.x,b.position.z),b.position.z);
    f.root.rotation.y=b.heading;
    const p=this.controller.position;
    const gaze=wrap(Math.atan2(b.position.x-p.x,b.position.z-p.z)-b.heading);
    f.pose(dt,{speed,mode,gaze:mode==='lurk'?0:gaze,strike,near:distance(b.position,p),since:mode==='reel'?b.stateTime:null});
  }

  cue(key,{state='danger',badge=STALKER_PROFILE.badge,autoHideMs=0,seconds=0}={}){
    const touch=!!this.isTouchMode?.();
    const copy=(touch&&STALKER_PROFILE.cues[key+'Touch'])||STALKER_PROFILE.cues[key];
    this.lastCue=copy?key:null;
    if(this.cueTimer){clearTimeout(this.cueTimer);this.cueTimer=null;}
    const doc=this.doc,el=doc?.getElementById?.('threat-cue');
    if(!el)return;
    if(!copy){el.classList.remove('visible');el.hidden=true;delete el.dataset.state;return;}
    const set=(id,text)=>{const node=doc.getElementById(id);if(node)node.textContent=text;};
    set('threat-cue-badge',badge);set('threat-cue-title',copy[0]);set('threat-cue-hint',copy[1]);
    const meter=doc.getElementById('threat-cue-meter'),fill=doc.getElementById('threat-cue-fill');
    if(meter)meter.hidden=!(seconds>0);
    if(fill&&seconds>0){fill.style.animation='none';void fill.offsetWidth;fill.style.animation=`threat-hold ${seconds}s linear forwards`;}
    else if(fill)fill.style.animation='';
    el.dataset.state=state;el.hidden=false;el.classList.add('visible');
    if(autoHideMs>0){
      this.cueTimer=setTimeout(()=>{this.cueTimer=null;if(this.lastCue===key)this.cue(null);},autoHideMs);
      this.cueTimer.unref?.();
    }
  }

  once(key){
    if(this.lineSaid[key])return false;
    this.lineSaid[key]=true;return true;
  }

  handle(events,where){
    for(const event of events){
      this.log.push({type:event.type,scene:this.sceneId});
      if(this.log.length>80)this.log.shift();
      switch(event.type){
        case 'noticed':
          this.audio.sting(where);
          this.cue('noticed');
          if(!this.reducedMotion())this.controller.triggerCameraJolt?.(.03);
          if(this.once('notice')&&!this.scene.scripted)this.say(STALKER_PROFILE.speaker,this.voice.notice,2600);
          this.speakIn=2.8;
          break;
        case 'chase':this.wasChased=true;if(this.lastCue==='broke')this.cue('noticed');break;
        case 'hold':
          this.wasChased=true;
          if(event.dragged&&this.hidden)this.leaveHiding({silent:true});
          this.audio.sting(where);
          this.cue('hold',{seconds:event.seconds});
          if(!this.reducedMotion())this.controller.triggerCameraJolt?.(.03);
          this.cues.prompt(()=>{this.pushed=true;},{text:'推開他',seconds:event.seconds,wait:140});
          break;
        case 'broke':
          this.cues.hidePrompt();
          this.audio.pound(where);
          this.cue('broke');
          this.speakIn=4;
          break;
        case 'surge':this.audio.surge();this.cue('surge',{autoHideMs:2600});break;
        case 'blocked':this.cue(event.door?'door':'blocked');this.doorHeld=!event.door;break;
        // An ordinary door only holds him for a moment.
        case 'opens':event.box.door?.setClosed(false);this.nav?.refresh?.();this.soundManager?.playRoomDoor?.(event.box.door?.kind,event.forced?'forced':'open');if(event.forced)this.cue('noticed');break;
        case 'pound':
          this.audio.pound(where);
          if(!this.reducedMotion())this.controller.triggerCameraJolt?.(.018);
          if(event.beat===2&&this.once('door'))this.say(STALKER_PROFILE.speaker,this.voice.chase[0],2600);
          break;
        case 'lost':this.cue('lost');if(this.once('lost'))this.think('lost',2600);break;
        case 'search':if(event.unseen||!this.wasChased)this.cue('search');break;
        case 'witnessed':this.cue('witnessed');break;
        case 'inspect':
          if(event.close){this.cue('inspect');this.audio.scrape({distance:1.2,pan:0},.9);this.think('hiddenNear',2400);}
          break;
        case 'passed':
          if(event.close){this.cue('hidden');this.think('passed',2600);}
          break;
        case 'glimpsed':
          if(event.seen){
            const record=this.record();
            record.glimpsed=true;record.seen.first_sight=true;this.save();
            this.note('first_sight');
            this.think('glimpse',5600);
            this.audio.sting({distance:where.distance+6,pan:where.pan});
          }
          this.glimpseSeen=!!event.seen;
          break;
        case 'warn':this.warnOff(where);break;
        case 'warned':this.cue(null);break;
        case 'frenzy':this.beginFrenzy({...this.brain.position,heading:this.brain.heading});return;
        case 'caught':this.cues.hidePrompt();this.beginCut(event.dragged);return;
        case 'gone':
          if(event.dark)this.blink();
          if(this.zoneId==='skybridge'&&this.wasChased&&this.brain){
            const at={...this.brain.position};this.finish('escaped');this.cues.farewell(at);return;
          }
          this.finish(this.scene.mode==='glimpse'?(this.glimpseSeen?'glimpse':'missed'):
            (this.wasChased||this.brain.sawPlayer)?'escaped':'unnoticed');
          return;
        default:break;
      }
    }
  }

  // -------------------------------------------------------------------------
  // Endings

  /** He leaves the floor. outcome: escaped | unnoticed | glimpse | missed | withdrawn | caught | zone | disabled */
  finish(outcome){
    const record=this.record(),scene=this.scene,id=this.sceneId;
    const chased=!!this.wasChased;
    this.removeFigure();
    this.cues.hidePrompt();this.pushed=false;
    this.audio.hush();
    this.nightScareDirector?.resume?.('knife-chase');
    this.state='idle';this.brain=null;this.scene=null;this.sceneId=null;this.cut=null;
    this.wasChased=false;this.glimpseSeen=false;this.moved=false;
    this.lastOutcome=outcome;
    const done=this.chaseDone;this.chaseDone=null;done?.({shown:true,outcome});
    this.log.push({type:'finish',outcome,scene:id});
    const T=STALKER_TIMING,r=this.random();
    if(outcome==='glimpse'){
      this.cooldown=between(T.afterGlimpse,r);
      this.think('glimpseGone',4200);
      this.cue(null);
      return;
    }
    if(outcome==='caught'||outcome==='frenzy'){
      if(scene&&!scene.repeat)record.seen[id]=true;
      this.cooldown=between(T.afterChase,r);
      this.save();
      return;
    }
    if(outcome==='missed'&&(this.misses=(this.misses||0)+1)>=2){
      // Two chances to look up are enough; the night moves on without the introduction.
      record.glimpsed=true;record.seen.first_sight=true;this.save();
    }
    const escaped=outcome==='escaped'||((outcome==='zone'||outcome==='withdrawn')&&chased);
    if(escaped){
      if(scene&&!scene.repeat)record.seen[id]=true;
      record.escapes++;
      this.cooldown=between(T.afterChase,r);
      this.save();
      if(record.escapes===1)this.note('first_escape');
      if(outcome==='escaped'){
        this.cue('safe',{state:'safe',autoHideMs:4200});
        this.soundManager?.playThreatResolve?.(true);
        // He says when he will be back; without that, his steps going away.
        if(this.once('leave')&&this.voice.leave)this.say(STALKER_PROFILE.speaker,this.voice.leave,4600);
        else this.think(this.doorHeld?'escapedDoor':'escaped',4600);
      }else this.cue(null);
    }else{
      // He never found anyone. The scene stays in hand for another night hour.
      if(outcome==='unnoticed'&&scene&&!scene.repeat)record.seen[id]=true,this.save();
      this.cooldown=between(outcome==='unnoticed'?T.afterChase:T.afterMiss,r);
      if(outcome==='unnoticed'){this.cue('safe',{state:'safe',autoHideMs:3600});this.think('passed',3200);}
      else this.cue(null);
    }
    this.doorHeld=false;
  }

  removeFigure(){
    const root=this.figure?.root;
    if(root){root.visible=false;root.removeFromParent?.();}
  }

  /** Called on floor changes, travel, the scares switch and anything else that must clear the hall at once. */
  clearActive({reason='external'}={}){
    if(this.hidden)this.leaveHiding({silent:true,stay:reason==='zone'});
    this.cues.pane?.dispose();
    if(this.state==='staged'){this.cues.clear();return;}
    if(this.cut?.frenzy){this.dropView();this.setVeil(0,0);this.controller.camera?.position?.copy?.(this.controller.position);this.restoreControl();this.finish('frenzy');return;}
    if(this.state==='cut'||this.state==='wake'){
      // The cut already happened; only the walk back is skipped.
      this.dropView();
      if(!this.cut?.moved&&reason!=='zone')this.moveToSafety();
      this.setVeil(0,0);
      this.restoreControl();
      this.finish('caught');
      this.cue(null);
      return;
    }
    if(this.state==='idle')return;
    this.finish(reason==='zone'?'zone':reason==='disabled'?'disabled':'withdrawn');
  }

  // -------------------------------------------------------------------------
  // The cut

  beginCut(dragged){
    const c=this.controller,record=this.record();
    if(this.hidden)this.leaveHiding({silent:true,stay:true});
    const count=this.identityManager?.runSave?addScar(this.identityManager,'caught'):++record.scratches;
    this.note(count===1?'first_wound':count===3?'third_wound':'');
    this.state='cut';
    this.cut={t:0,dragged:!!dragged,moved:false,slashed:false,spoke:false,count,
      flash:!this.reducedMotion(),wasEnabled:true};
    c.cancelAutoMove?.();c.resetInput?.();
    c.enabled=false;
    this.audio.hush();
    this.cue(null);
    this.log.push({type:'cut',count});
  }

  // Barring his way

  /** The lamps and the torch fail for as long as it takes to look at them. When they come back there is nobody. */
  blink(){
    if(typeof setTimeout!=='function')return;
    const hall=this.nightScareDirector,torch=!!this.isTorchOn()&&!!this.setTorch;
    if(hall)hall.lampLevel=.04;if(torch)this.setTorch(false);
    setTimeout(()=>{if(hall)hall.lampLevel=1;if(torch&&!this.hidden&&!this.isTorchOn())this.setTorch(true);},520).unref?.();
  }
  warnOff(where){
    this.audio.sting(where);this.cue('warn');
    this.say(STALKER_PROFILE.speaker,'「讓開。」',2000);
    this.log.push({type:'warn'});
  }
  /** He does not stop any more. There is no hold to break and no walk back: the shift fails here. */
  beginFrenzy(at){
    const c=this.controller;
    if(this.hidden)this.leaveHiding({silent:true,stay:true});
    this.cues.hidePrompt();c.cancelAutoMove?.();c.resetInput?.();c.enabled=false;
    this.state='cut';this.cut={t:0,frenzy:true,at:{...at},count:Math.max(1,this.scratches),struck:0,moved:false,flash:!this.reducedMotion()};
    this.figure??=this.buildFigure();const root=this.figure.root;
    if(root.parent!==this.zone?.zoneGroup)this.zone?.zoneGroup?.add(root);root.visible=true;this.figure.knife&&(this.figure.knife.visible=true);
    this.nightScareDirector?.suspend?.('knife-chase');
    this.audio.hush();this.cue(null);this.log.push({type:'frenzy'});
  }
  updateFrenzy(dt,camera){
    const cut=this.cut,T=STALKER_TIMING,c=this.controller,at=cut.at,p=c.position;
    cut.t+=dt;const t=cut.t,view=this.caughtView(camera),calm=!cut.flash;
    const dx=at.x-p.x,dz=at.z-p.z,gap=Math.hypot(dx,dz)||1e-3,keep=Math.max(1.08,gap-dt*2.2);
    at.x=p.x+dx/gap*keep;at.z=p.z+dz/gap*keep;at.heading=Math.atan2(at.x-p.x,at.z-p.z);
    c.yaw+=wrap(Math.atan2(p.x-at.x,p.z-at.z)-c.yaw)*Math.min(1,dt*10);
    if(view){view.room=.08;view.cut(Math.min(t,1.1),{x:-dx/gap,z:-dz/gap});}
    // The player goes down backwards and sees it coming every time.
    const fall=Math.min(1,Math.max(0,(t-.3)/1.5)),low=fall*fall*(3-2*fall);
    c.pitch=(c.pitch||0)+(.02+.34*low-(c.pitch||0))*Math.min(1,dt*7);c.updateCameraRotation?.();
    if(c.camera?.position)c.camera.position.set(p.x-dx/gap*.16*low,p.y-.62*low,p.z-dz/gap*.16*low);
    // One blow runs into the next, each a little sooner than the one before.
    let n=0;while(n<T.blows.length&&t>=T.blows[n])n++;
    const from=n?T.blows[n-1]:0,to=T.blows[n]??from+.4;
    this.figure.root.position.set(at.x,this.floorY+this.lift(at.x,at.z),at.z);this.figure.root.rotation.y=at.heading;
    this.figure.pose(dt,{speed:0,mode:'strike',gaze:0,near:keep,strike:.25+.75*Math.min(1,(t-from)/(to-from))});
    if(n>cut.struck){cut.struck=n;this.audio.slash();if(!calm)c.triggerCameraJolt?.(.030+.004*n);}
    // The red only ever comes up. Never a strobe.
    this.setVeil(calm?0:.62*Math.min(1,t/1.9),Math.max(0,Math.min(1,(t-(calm?.6:1.45))/(T.frenzyBlack-(calm?.6:1.45)))));
    if(t<T.frenzyEnd)return;
    this.dropView();this.finish('frenzy');this.cue(null);
    // The film begins on black and takes over from here.
    if(this.onFrenzy)this.onFrenzy();else{this.setVeil(0,0);this.restoreControl();}
  }

  ensureVeil(){
    if(this.veil||!this.doc?.createElement||!this.doc.body)return this.veil;
    const veil=this.doc.createElement('div');
    veil.id='stalker-veil';
    veil.setAttribute('aria-hidden','true');
    veil.style.cssText='position:fixed;inset:0;z-index:15;pointer-events:none;display:none';
    const red=this.doc.createElement('div'),black=this.doc.createElement('div');
    red.style.cssText='position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse at 50% 46%,rgba(120,8,6,.25) 0%,rgba(150,10,8,.78) 70%,rgba(60,0,0,.95) 100%)';
    black.style.cssText='position:absolute;inset:0;opacity:0;background:#020303';
    veil.append(red,black);
    this.doc.body.appendChild(veil);
    this.veil={root:veil,red,black};
    return this.veil;
  }

  /** One slow red pulse and a fade to black. Never a strobe. */
  setVeil(red,black){
    this.veilLevel={red,black};
    const veil=red>0||black>0?this.ensureVeil():this.veil;
    if(!veil)return;
    veil.root.style.display=red>0||black>0?'block':'none';
    veil.red.style.opacity=String(Math.round(red*1000)/1000);
    veil.black.style.opacity=String(Math.round(black*1000)/1000);
  }

  safePoint(){
    const p=this.controller.position,nav=this.nav;
    const options=[this.entry,...(STALKER_SAFE_POINTS[this.zoneId]||[])];
    let best=null,bestLength=Infinity;
    for(const point of options){
      if(!nav?.canStand(point.x,point.z))continue;
      const path=nav.findPath(p,point);
      if(!path?.complete||path.length>=bestLength)continue;
      best=point;bestLength=path.length;
    }
    // The point the player walked in at is always somewhere they were allowed to be.
    return best||this.entry;
  }

  moveToSafety(){
    const c=this.controller,point=this.safePoint(),from=this.brain?.position||c.position;
    const yaw=Math.atan2(point.x-from.x,point.z-from.z);
    c.teleport?.(point.x,this.floorY+(c.eyeHeight||1.7),point.z,Number.isFinite(yaw)?yaw:c.yaw);
    if(this.cut)this.cut.moved=true;
    this.removeFigure();
  }

  /** The player's own arm, badge and falling weight. Only a picture: without it the cut is the same. */
  caughtView(camera){
    const cut=this.cut;
    if(cut.view===undefined){
      cut.view=null;
      if(camera?.isCamera)try{cut.view=new CaughtView({camera,controller:this.controller,scars:cut.count,still:this.reducedMotion()});}
      catch(error){console.warn('[stalker] the cut plays without hands',error);}
    }
    return cut.view;
  }
  dropView(){const view=this.cut?.view;if(this.cut)this.cut.view=null;try{view?.dispose();}catch{/* already gone with the floor */}}

  restoreControl(){
    const c=this.controller;
    if(this.identityManager?.runSave?.runEnded||this.uiManager?.dialogueSequence)return;
    c.enabled=true;
  }

  updateCut(dt,camera){
    if(this.cut.frenzy)return this.updateFrenzy(dt,camera);
    const cut=this.cut,T=STALKER_TIMING,c=this.controller;
    cut.t+=dt;
    const t=cut.t,view=this.caughtView(camera);
    if(this.state==='cut'){
      if(this.brain&&!cut.moved){
        // Turn to face him; he brings the blade down across the badge.
        const b=this.brain,want=Math.atan2(c.position.x-b.position.x,c.position.z-b.position.z);
        c.yaw+=wrap(want-c.yaw)*Math.min(1,dt*9);
        if(view){
          const p=c.position,dx=p.x-b.position.x,dz=p.z-b.position.z,n=Math.hypot(dx,dz)||1,away={x:dx/n,z:dz/n};
          // Back only as far as the wall behind allows.
          view.room=this.nav?.canStand(p.x+away.x*.3,p.z+away.z*.3)?.28:.08;view.cut(t,away);
        }
        c.pitch=(c.pitch||0)+(-.14+(view?.pitch||0)-(c.pitch||0))*Math.min(1,dt*(view&&t>.3?11:6));
        c.updateCameraRotation?.();
        b.heading=Math.atan2(b.position.x-c.position.x,b.position.z-c.position.z);
        this.placeFigure(dt,'strike',0,Math.min(1,t/.55));
        // Keep him an arm and a blade away from the lens, so the cut is seen and not looked through.
        const dx=b.position.x-c.position.x,dz=b.position.z-c.position.z,gap=Math.hypot(dx,dz)||1e-3;
        // He was closer while he held the knife over it: he steps back for the swing.
        cut.from??=Math.min(gap,1.25);const s=Math.min(1,t/.24),keep=cut.from+(1.25-cut.from)*s*s*(3-2*s);
        if(gap<1.25){const x=c.position.x+dx/gap*keep,z=c.position.z+dz/gap*keep;this.figure.root.position.set(x,this.floorY+this.lift(x,z),z);}
      }
      if(!cut.slashed&&t>=T.cutStrike){
        cut.slashed=true;
        this.audio.slash();
        if(cut.flash)c.triggerCameraJolt?.(.05);
      }
      const red=cut.flash&&t>=T.cutStrike?Math.max(0,Math.min(1,(t-T.cutStrike)/.12))*Math.max(0,1-(t-T.cutStrike-.12)/.75):0;
      const black=Math.max(0,Math.min(1,(t-(cut.flash?.5:.2))/(T.cutBlack-(cut.flash?.5:.2))));
      this.setVeil(red*.8,black);
      if(!cut.spoke&&t>=T.cutBlack-.25){
        cut.spoke=true;
        // The first time, on the bridge, he turns the badge over before he goes.
        const pin=this.zoneId==='skybridge'&&this.round===1&&this.firstTime(QUOTED.samePin)?QUOTED.samePin:'';
        const line=caughtLine(cut.count);
        if(line)this.say(STALKER_PROFILE.speaker,line+pin,pin?3600:2600);
      }
      if(t>=T.cutMove){
        this.moveToSafety();
        this.state='wake';cut.t=0;
        // On the bridge he is still in sight when the eyes open, walking away.
        if(this.zoneId==='skybridge'&&this.brain&&this.nav){
          const p=c.position,side=p.x<30?1:-1,at=this.nav.nearestWalkable({x:p.x+side*6.5,z:.25},2);
          if(at){cut.off={...at,side};this.zone.zoneGroup?.add(this.figure.root);this.figure.root.visible=true;}
        }
      }
      return;
    }
    // wake
    const black=t<T.wakeHold?1:Math.max(0,1-(t-T.wakeHold)/T.wakeFade);
    if(view){
      view.wake(t);
      if(!cut.woke){c.pitch=view.pitch;c.updateCameraRotation?.();}
    }
    this.setVeil(0,black);
    if(cut.off){
      const b=this.brain,off=cut.off;off.x+=off.side*1.5*dt;
      b.position.x=off.x;b.position.z=off.z;b.heading=off.side>0?-Math.PI/2:Math.PI/2;
      this.figure.root.position.set(off.x,this.floorY+this.lift(off.x,off.z),off.z);this.figure.root.rotation.y=b.heading;
      this.figure.pose(dt,{speed:1.5,mode:'stand',gaze:0,strike:0,near:Infinity,since:null});
    }
    if(!cut.woke&&t>=T.wakeHold+T.wakeFade*.45){
      cut.woke=true;
      this.restoreControl();
      this.cue('wound',{badge:STALKER_PROFILE.wound+' ×'+cut.count,autoHideMs:6500});
      this.think(cut.count>1?'wokeAgain':'woke',5600);
    }
    if(t>=T.wakeHold+T.wakeFade){
      this.setVeil(0,0);
      if(!cut.woke)this.restoreControl();
      this.dropView();
      const off=cut.off;
      this.finish('caught');
      if(off)this.cues.farewell({x:off.x,z:off.z});
    }
  }

  /** The card between two chapters covers everything, and time goes by behind it. Whatever he was doing, he has done it:
      when it is taken away he is not there, and he does not come again at once. */
  curtain(){
    if(this.state==='idle')return false;
    const c=this.controller,held=c.enabled;
    this.clearActive({reason:'card'});
    // Whoever holds the player still behind the card goes on holding.
    c.enabled=held;
    this.cooldown=Math.max(this.cooldown,STALKER_TIMING.afterChase[0]);
    this.log.push({type:'curtain'});
    return true;
  }

  /** A phone ringing on another floor draws him away. Works once a chapter: 'live' when he
      was here, 'away' when he only stays away for a while, 'used' the second time. */
  lure(step=''){
    if(this.lured===step)return 'used';
    this.lured=step;
    const here=this.state==='live'||this.state==='omen';
    if(here)this.finish('escaped');
    this.cooldown=Math.max(this.cooldown,240);
    return here?'live':'away';
  }

  // -------------------------------------------------------------------------
  // For the cues

  /** Ends whatever he is doing without a word, so a cue can put him somewhere else. */
  dropChase(){if(this.state==='live'||this.state==='omen')this.finish('withdrawn');}

  /** Starts a chase for a route script. Resolves when it is over. */
  chaseFrom(point){
    const scene=STALKER_SCENES.cue;
    if(!this.zone||!this.nav)return Promise.resolve({shown:false,outcome:'no floor'});
    this.dropChase();
    let spawn=point&&this.nav.canStand(point.x,point.z)?point:null;
    if(!spawn)try{spawn=this.findSpawn(scene,null)||this.findSpawn({...scene,sight:'unseen'},null);}catch(error){console.warn('[stalker] no spawn',error);}
    if(!spawn){this.removeFigure();this.nightScareDirector?.resume?.('knife-chase');return Promise.resolve({shown:false,outcome:'no place to stand'});}
    try{this.figure??=this.buildFigure();}catch{return Promise.resolve({shown:false,outcome:'no figure'});}
    return new Promise(resolve=>{
      this.chaseDone=resolve;this.moved=false;
      this.begin('cue',scene,spawn);
    });
  }

  /** ⑤ While the player is in 316 for the sign-out he stands in its doorway. */
  keepDoorway(){
    const m=this.identityManager;
    if(m?.currentRouteStep!=='M9'||m.runSave?.runEnded||this.zoneId!==DOORWAY_316.zone||!this.nav)return;
    const p=this.controller.position,inside=p.x>3.4&&p.x<10.2&&p.z>3&&p.z<8.2;
    if(inside&&this.state==='idle'&&!this.doorwayTried){this.doorwayTried=true;void this.cues.play('m9_door');}
    else if(!inside&&this.doorwayTried&&distance(p,DOORWAY_316)>6){this.doorwayTried=false;if(this.cues.active)this.cues.clear();}
  }

  // -------------------------------------------------------------------------
  // The way out

  /**
   * Where to run: the nearest hiding place or exit the player reaches well before he does.
   * The floor arrows lead there while he hunts or searches. Null when nobody is after them.
   */
  escapePoint(){
    const b=this.brain;
    if(this.state!=='live'||!b||this.hidden||!this.nav||!(b.hunting||b.state==='search'&&this.wasChased))return null;
    const p=this.controller.position,near=b.hunting&&distance(b.position,p)<14;
    this.wayNav.refresh();
    const places=[...this.spots.map(spot=>({...spot.front,hide:true})),...this.exits(this.zone)];
    let best=null,score=Infinity;
    for(const place of places){
      const mine=this.wayNav.findPath(p,place,{maxNodes:7000});
      if(!mine?.points?.length||!mine.complete&&mine.gap>1.6)continue;
      const his=distance(b.position,place);
      // Never past him: the first steps must not go his way.
      const step=mine.points[Math.min(mine.points.length-1,2)],toward=distance(b.position,p)-distance(b.position,step);
      let s=mine.length+(place.hide?0:4);
      if(his<mine.length*.9)s+=30;
      // A cupboard he is standing next to hides nobody.
      if(place.hide&&b.hunting&&his<5)s+=95;
      if(near&&toward>.4)s+=40;
      if(s<score){score=s;best=place;}
    }
    if(best)return {x:best.x,z:best.z};
    return null;
  }

  // -------------------------------------------------------------------------
  // Hiding

  /** Called first for every interaction. Returns true when the press was about hiding. */
  handleInteract(data){
    if(this.hidden){
      if(this.hideLock<=0)this.leaveHiding();
      return true;
    }
    if(data?.type==='stalker_slip'){
      const lines=this.props.read(data.place);
      if(lines.length&&this.controller.enabled){this.audio.rustle(false);this.uiManager?.showDialogue?.(lines);}
      return true;
    }
    if(data?.type!=='hiding_spot')return false;
    const spot=this.spots.find(s=>s.data===data||s.id===data.spotId);
    if(!spot||!this.controller.enabled||this.state==='cut'||this.state==='wake'||this.brain?.state==='hold')return true;
    this.enterHiding(spot);
    return true;
  }

  enterHiding(spot){
    const c=this.controller;
    if(distance(c.position,spot.front)>2.6){
      this.say(STALKER_PROFILE.inner,'還差幾步。',1600);
      return false;
    }
    c.cancelAutoMove?.();c.resetInput?.();
    const anchor={interactable:true,id:'HIDE_LEAVE_'+spot.id,type:'hiding_spot',label:'從'+spot.inside+'出來',
      position:{x:spot.position.x,z:spot.position.z},radius:.9,spotId:spot.id};
    this.hidden={spot,eyeHeight:c.eyeHeight,label:spot.data.label,anchor,zone:this.zone,torch:!!this.isTorchOn()};
    // Nobody hides behind a lamp. It comes back on outside.
    if(this.hidden.torch)this.setTorch?.(false);
    spot.data.label=anchor.label;
    this.zone.interactables?.push(anchor);
    c.eyeHeight=spot.eye;
    c.position.set(spot.position.x,this.floorY+spot.eye,spot.position.z);
    c.velocity?.set(0,0,0);
    c.yaw=Math.atan2(-Math.sin(spot.yaw),-Math.cos(spot.yaw));
    c.pitch=0;c.aimChanged=true;
    c.updateCameraRotation?.();
    c.camera?.position.copy(c.position);
    this.hideLock=.5;
    this.audio.rustle(spot.kind==='locker');
    if(this.active)this.cue('hidden');
    else this.say(STALKER_PROFILE.inner,spot.inside+'很窄，但外面看不見你。',2600);
    this.log.push({type:'hide',spot:spot.id});
    return true;
  }

  holdHidden(dt){
    const c=this.controller,{spot}=this.hidden;
    this.hideLock-=dt;
    if(distance(c.position,spot.position)>1.2){
      // Something else moved the player (a story beat, a call). Let go without pulling them back.
      this.leaveHiding({silent:true,stay:true});
      return;
    }
    c.position.x=spot.position.x;c.position.z=spot.position.z;c.position.y=this.floorY+spot.eye;
    c.velocity?.set(0,0,0);
  }

  /** Steps back out in front of the hiding place. `stay` only undoes the crouch (the floor is being left). */
  leaveHiding({silent=false,stay=false}={}){
    const hidden=this.hidden;
    if(!hidden)return false;
    const c=this.controller,{spot,anchor,zone}=hidden;
    this.hidden=null;this.hideLock=.4;
    if(hidden.torch&&!this.isTorchOn())this.setTorch?.(true);
    spot.data.label=hidden.label;
    const i=zone.interactables?.indexOf(anchor)??-1;
    if(i>=0)zone.interactables.splice(i,1);
    if(c.currentInteractable===anchor){c.currentInteractable=null;c.onHoverChange?.(null);}
    c.eyeHeight=hidden.eyeHeight;
    if(stay){c.position.y=this.floorY+c.eyeHeight;return true;}
    const out=this.nav?.canStand(spot.front.x,spot.front.z)?spot.front:(this.nav?.nearestWalkable(spot.front,2)||spot.front);
    c.position.set(out.x,this.floorY+c.eyeHeight,out.z);
    c.velocity?.set(0,0,0);
    c.camera?.position.copy(c.position);
    c.aimChanged=true;
    if(!silent)this.audio.rustle(spot.kind==='locker');
    if(this.lastCue==='hidden'||this.lastCue==='inspect')this.cue(null);
    this.log.push({type:'unhide',spot:spot.id});
    return true;
  }
}

// One director a page. The route scripts reach him by name and never hold him.
let installed=null;
/** Plays one named cue (see StalkerCues.js). Resolves with {id, shown, ...} and never rejects. */
export async function stalkerCue(id,options={}){
  if(!installed)return {id,shown:false,reason:'not installed'};
  try{return await installed.cues.play(id,options);}
  catch(error){console.warn('[stalker] cue failed',id,error);return {id,shown:false};}
}

/**
 * Hooks the director into floor changes, travel and the scares switch, so
 * the caller only has to create it and call update().
 */
export function installStalkerEncounters(options,{worldRouter=null,hospitalExcursion=null,scaresSwitch=null}={}){
  const director=installed=new StalkerEncounters(options);
  if(worldRouter){
    const before=worldRouter.beforeZoneChange;
    worldRouter.beforeZoneChange=(...args)=>{director.clearActive({reason:'zone'});return before?.(...args);};
  }
  if(hospitalExcursion){
    const before=hospitalExcursion.beforeTravel;
    hospitalExcursion.beforeTravel=(...args)=>{director.clearActive({reason:'zone'});return before?.(...args);};
  }
  scaresSwitch?.addEventListener?.('change',event=>{
    if(!event.target?.checked)director.clearActive({reason:'disabled'});
  });
  return director;
}
