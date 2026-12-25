import {StalkerBrain,STALKER_TUNING,STALKER_RUN_SPEED,stalkerStride,buildKnifeStalker} from '../art/KnifeStalker.js';
import {StalkerNav,makeGroundProbe} from '../art/StalkerNav.js';
import {installHidingSpots} from '../art/HidingSpots.js';
import {hallOccupied,occupyHall} from '../art/HallEncounter.js';
import {StalkerAudio} from '../audio/StalkerAudio.js';

// When the other duty doctor walks the floor, what the player is told, and
// what it costs to be caught. The figure and his decisions live in
// art/KnifeStalker.js; this file owns triggers, staging, sound cues, hiding,
// the cut and the save.

/** Who he is. Names, lines and notes are kept here so the story can replace them in one place. */
export const STALKER_PROFILE=Object.freeze({
  id:'second_signature',
  speaker:'另一個值班醫師',
  inner:'內心',
  wound:'刮痕',
  badge:'簽到重複',
  lines:Object.freeze({
    notice:'「你簽過了。」',
    caught:'「名單上只能有一個。」',
    door:'「……這一格是我的。」',
    glimpse:'走廊那頭站著一個穿白袍的人。低著頭，名牌是空的，手裡的東西反了一下光。',
    glimpseGone:'他轉身走了。白袍下襬的長度，和你身上這件一樣。',
    seen:'那件白袍朝這邊轉過來了。',
    omen:'有金屬在牆上拖。很慢，一格一格地過來。',
    behind:'身後的門開了又關。有人跟著你上了天橋。',
    lost:'腳步停了。他在聽。',
    hiddenNear:'刀尖沿著外面刮了一下，停住。',
    passed:'刮擦聲往走廊另一頭去了。',
    escaped:'腳步聲遠了。簽到簿上，還是兩行。',
    escapedDoor:'門板不再震了。他沒有鑰匙——至少這一輪沒有。',
    woke:'你靠著牆坐在地上。白袍沒破，名牌上多了一道刮痕。',
    wokeAgain:'又一道。名牌上原本該有字的地方，快要刮穿了。'
  }),
  cues:Object.freeze({
    noticed:['他看見你了','按住 Shift 衝刺拉開距離；進房關門，或離開他的視線再躲起來'],
    noticedTouch:['他看見你了','按住「快走」拉開距離；進房關門，或離開他的視線再躲起來'],
    surge:['他加快了','別回頭，繼續跑'],
    blocked:['門擋住他了','離門遠一點，別出聲'],
    lost:['他跟丟了','關掉手電筒，站著別動，或趁現在躲起來'],
    search:['他在找多出來的那個人','關掉手電筒（F）並停下；附近的鐵櫃、推床底、隔簾後可以躲'],
    searchTouch:['他在找多出來的那個人','關掉手電筒並停下；附近的鐵櫃、推床底、隔簾後可以躲'],
    witnessed:['他看見你躲進去了','出來，跑'],
    inspect:['他停在外面','關掉手電筒，別動'],
    hidden:['躲好了','關掉手電筒，等刮擦聲走遠再出來'],
    safe:['腳步聲遠了','名單上暫時還有你'],
    wound:['名牌多了一道刮痕','他把多出來的那一行劃掉了一點']
  }),
  notes:Object.freeze({
    first_sight:'走廊盡頭有另一個穿白袍的人，名牌和我一樣是空的。他手上那把長柄刀片，是刮名牌用的。',
    first_escape:'那個人追的不是病人，是「同一晚簽了兩次到」多出來的那一行。簽到簿上只會留一個值班醫師。',
    first_wound:'被他追上了。醒來時人在電梯口，名牌上多了一道刮痕。他不是要殺我，是要把我的名字刮掉。',
    third_wound:'名牌上已經有三道刮痕。再刮下去，這一班交出去的就不是我了。'
  })
});

/**
 * Staged encounters. `sight` says where he first stands: 'seen' at the far
 * end of a sight line, 'unseen' round a corner, 'behind' at the door the
 * player came through. `range` is walking distance in metres.
 */
export const STALKER_SCENES=Object.freeze({
  // Foreshadowing: he shows himself once and walks away.
  first_sight:{mode:'glimpse',sight:'seen',range:[9,22],minStep:2,
    zones:['first_campus_4f','first_campus_3f','first_campus_2f','second_campus_5f','first_campus_8f']},
  // 4F: he is standing where the ward corridor ends.
  ward_4f:{zone:'first_campus_4f',mode:'lurk',sight:'seen',range:[10,22],minStep:3},
  // 2F emergency: he comes in from the bays, looking.
  er_2f:{zone:'first_campus_2f',mode:'patrol',sight:'unseen',range:[9,20],minStep:3,omen:3.2},
  // Skybridge: sixty metres, no doors, and he is behind you.
  bridge:{zone:'skybridge',mode:'pursuit',sight:'behind',range:[11,34],minStep:4,omen:2.4,travel:12},
  // Second campus 5F: the same corridor, mirrored, and the same man.
  ward_5f:{zone:'second_campus_5f',mode:'lurk',sight:'seen',range:[10,22],minStep:5},
  // Late chapters: he walks the floors on his own schedule.
  hunt:{mode:'patrol',sight:'unseen',range:[10,22],late:.55,omen:3,repeat:true,
    zones:['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f']}
});

/** Places the player is put back after the cut, besides the point they entered the floor at. */
export const STALKER_SAFE_POINTS=Object.freeze({
  first_campus_2f:[{x:-8,z:9}],
  first_campus_3f:[{x:-8,z:9}],
  first_campus_4f:[{x:0,z:7.5}],
  first_campus_8f:[{x:-8,z:9}],
  second_campus_5f:[{x:72,z:7.5}],
  skybridge:[{x:1.6,z:0},{x:58.4,z:0}]
});

export const STALKER_TIMING=Object.freeze({
  firstWait:50,          // playable seconds after loading before anything can start
  zoneWait:6,
  quietWait:4,
  afterGlimpse:[75,110],
  afterChase:[220,320],
  afterMiss:[45,70],
  retry:20,
  frozenLimit:20,
  cutStrike:.3,
  cutBlack:1.15,
  cutMove:1.3,
  wakeHold:.7,
  wakeFade:1.3
});

/** Scratches on the player's badge: one per time he was caught this shift. */
export function stalkerScratches(runSave){
  return Math.max(0,Math.floor(Number(runSave?.stalker?.scratches)||0));
}

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const between=([a,b],r)=>a+(b-a)*r;

function defaultNav(zone,floorY){
  return new StalkerNav({colliders:zone.colliders||[],groundAt:makeGroundProbe(zone.walkables||[]),floorY});
}

export class StalkerEncounters{
  constructor({
    controller=null,soundManager=null,uiManager=null,identityManager=null,nightScareDirector=null,
    isEnabled=()=>true,isBlocked=()=>false,isPaused=null,isTorchOn=()=>true,isTouchMode=()=>false,
    routeProgress=()=>({index:0,length:16}),journal=null,random=Math.random,
    buildFigure=buildKnifeStalker,navFor=defaultNav,audio=null,
    reducedMotion=()=>Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
    doc=globalThis.document||null
  }={}){
    Object.assign(this,{controller,soundManager,uiManager,identityManager,nightScareDirector,
      isEnabled,isBlocked,isTorchOn,isTouchMode,routeProgress,journal,random,buildFigure,navFor,reducedMotion,doc});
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
  }

  /** He, or what he did, owns the hall. Other directors must stay out. */
  get active(){return this.state!=='idle';}
  get busy(){return this.active;}
  get chasing(){return this.state==='live'&&!!this.brain?.hunting;}
  get scratches(){return stalkerScratches(this.identityManager?.runSave);}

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

  attach(zone,zoneId){
    this.zone=zone||null;this.zoneId=zoneId||null;
    this.nav=null;this.spots=[];this.zoneTime=0;this.poll=0;this.warmed=false;this.settle=0;this.furnished=false;
    if(!zone)return;
    const c=this.controller;
    this.floorY=Math.round(((c?.position?.y??1.7)-(c?.eyeHeight??1.7))*100)/100;
    this.entry={x:c?.position?.x??0,z:c?.position?.z??0};
    try{this.nav=this.navFor(zone,this.floorY);}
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
      this.nav.flood(this.controller.position,14,2500);
    }catch(error){console.warn('[stalker] prewarm failed',error);}
  }

  // -------------------------------------------------------------------------
  // Schedule

  eligible(id,scene,{index,length},record){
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
    if(this.eligible('hunt',STALKER_SCENES.hunt,progress,record)){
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
      if(scene.sight==='behind'){
        // The way the player came in.
        s=-distance(cell,this.entry);
        if(((cell.x-p.x)*facing.x+(cell.z-p.z)*facing.z)/straight>.2)s-=8;
      }else{
        // Close enough to be made out in torchlight, far enough to be a shape and no more.
        if(scene.sight==='seen'&&straight>13)continue;
        const seen=nav.lineOfSight(cell,p);
        if(seen!==(scene.sight==='seen'))continue;
        const ahead=((cell.x-p.x)*facing.x+(cell.z-p.z)*facing.z)/straight;
        // The first sighting has to happen in front of the player or it is no sighting.
        if(scene.mode==='glimpse'&&ahead<.35)continue;
        s=scene.sight==='seen'?-Math.abs(straight-10)+ahead*5:-Math.abs(cell.distance-(min+max)/2)+this.random()*4;
      }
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
    this.sceneId=sceneId;this.scene=scene;
    this.lineSaid={};this.frozen=0;this.strideLeft=0;this.scrapeIn=.2;this.lookedAt=false;
    this.doorHeld=false;this.wasChased=false;this.glimpseSeen=false;
    if(!this.furnished)this.furnish();
    this.brain=new StalkerBrain({nav:this.nav,random:this.random,hideSpots:this.spots});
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
      this.think(scene.sight==='behind'?'behind':'omen',4200);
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
    if(!this.isEnabled()){
      if(this.active)this.clearActive({reason:'disabled'});
      return;
    }
    if(this.state==='idle'){this.schedule(dt,!!this.isBlocked(),camera);return;}
    if(this.isPaused()){
      // A conversation or a page freezes him where he stands; a long one sends him away.
      this.frozen+=dt;
      this.placeFigure(dt,'lurk',0);
      if(this.frozen>STALKER_TIMING.frozenLimit)this.finish('withdrawn');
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
      torchOn:!!this.isTorchOn(),speed,sprinting:speed>STALKER_TUNING.playerWalk+.4,looking:sight,wounds:this.scratches};
  }

  updateLive(dt,camera){
    const where=this.where(camera),p=this.perceive(where);
    if(p.looking&&!this.lookedAt&&this.brain.state==='lurk'){
      this.lookedAt=true;
      if(this.scene.mode!=='glimpse')this.think('seen',3200);
    }
    const before={x:this.brain.position.x,z:this.brain.position.z};
    const events=this.brain.update(dt,p);
    this.handle(events,where);
    if(this.state!=='live')return;
    const b=this.brain,moved=distance(before,b.position),running=b.speed>STALKER_RUN_SPEED;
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
    const pose=b.state==='search'||b.state==='leave'?'stand':b.state;
    this.placeFigure(dt,pose);
  }

  placeFigure(dt,mode,speed=this.brain?.speed||0,strike=0){
    const f=this.figure,b=this.brain;
    if(!f||!b)return;
    f.root.position.set(b.position.x,this.floorY,b.position.z);
    f.root.rotation.y=b.heading;
    const p=this.controller.position;
    const gaze=wrap(Math.atan2(b.position.x-p.x,b.position.z-p.z)-b.heading);
    f.pose(dt,{speed,mode,gaze:mode==='lurk'?0:gaze,strike});
  }

  cue(key,{state='danger',badge=STALKER_PROFILE.badge,autoHideMs=0}={}){
    const touch=!!this.isTouchMode?.();
    const copy=(touch&&STALKER_PROFILE.cues[key+'Touch'])||STALKER_PROFILE.cues[key];
    this.lastCue=copy?key:null;
    if(this.cueTimer){clearTimeout(this.cueTimer);this.cueTimer=null;}
    const doc=this.doc,el=doc?.getElementById?.('threat-cue');
    if(!el)return;
    if(!copy){el.classList.remove('visible');el.hidden=true;delete el.dataset.state;return;}
    const set=(id,text)=>{const node=doc.getElementById(id);if(node)node.textContent=text;};
    set('threat-cue-badge',badge);set('threat-cue-title',copy[0]);set('threat-cue-hint',copy[1]);
    const meter=doc.getElementById('threat-cue-meter');if(meter)meter.hidden=true;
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
          if(this.once('notice'))this.say(STALKER_PROFILE.speaker,STALKER_PROFILE.lines.notice,2600);
          break;
        case 'chase':this.wasChased=true;break;
        case 'surge':this.audio.surge();this.cue('surge',{autoHideMs:2600});break;
        case 'blocked':this.cue('blocked');this.doorHeld=true;break;
        case 'pound':
          this.audio.pound(where);
          if(!this.reducedMotion())this.controller.triggerCameraJolt?.(.018);
          if(event.beat===2&&this.once('door'))this.say(STALKER_PROFILE.speaker,STALKER_PROFILE.lines.door,2600);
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
        case 'caught':this.beginCut(event.dragged);return;
        case 'gone':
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
    this.audio.hush();
    this.nightScareDirector?.resume?.('knife-chase');
    this.state='idle';this.brain=null;this.scene=null;this.sceneId=null;this.cut=null;
    this.wasChased=false;this.glimpseSeen=false;
    this.lastOutcome=outcome;
    this.log.push({type:'finish',outcome,scene:id});
    const T=STALKER_TIMING,r=this.random();
    if(outcome==='glimpse'){
      this.cooldown=between(T.afterGlimpse,r);
      this.think('glimpseGone',4200);
      this.cue(null);
      return;
    }
    if(outcome==='caught'){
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
        this.think(this.doorHeld?'escapedDoor':'escaped',4600);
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
    if(this.state==='cut'||this.state==='wake'){
      // The cut already happened; only the walk back is skipped.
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
    record.scratches++;
    this.save();
    this.note(record.scratches===1?'first_wound':record.scratches===3?'third_wound':'');
    this.state='cut';
    this.cut={t:0,dragged:!!dragged,moved:false,slashed:false,spoke:false,count:record.scratches,
      flash:!this.reducedMotion(),wasEnabled:true};
    c.cancelAutoMove?.();c.resetInput?.();
    c.enabled=false;
    this.audio.hush();
    this.cue(null);
    this.log.push({type:'cut',count:record.scratches});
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

  restoreControl(){
    const c=this.controller;
    if(this.identityManager?.runSave?.runEnded||this.uiManager?.dialogueSequence)return;
    c.enabled=true;
  }

  updateCut(dt,camera){
    const cut=this.cut,T=STALKER_TIMING,c=this.controller;
    cut.t+=dt;
    const t=cut.t;
    if(this.state==='cut'){
      if(this.brain&&!cut.moved){
        // Turn to face him; he brings the blade down across the badge.
        const b=this.brain,want=Math.atan2(c.position.x-b.position.x,c.position.z-b.position.z);
        c.yaw+=wrap(want-c.yaw)*Math.min(1,dt*9);
        c.pitch=(c.pitch||0)+(-.14-(c.pitch||0))*Math.min(1,dt*6);
        c.updateCameraRotation?.();
        b.heading=Math.atan2(b.position.x-c.position.x,b.position.z-c.position.z);
        this.placeFigure(dt,'strike',0,Math.min(1,t/.55));
        // Keep him an arm and a blade away from the lens, so the cut is seen and not looked through.
        const dx=b.position.x-c.position.x,dz=b.position.z-c.position.z,gap=Math.hypot(dx,dz)||1e-3;
        if(gap<1.25)this.figure.root.position.set(c.position.x+dx/gap*1.25,this.floorY,c.position.z+dz/gap*1.25);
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
        this.say(STALKER_PROFILE.speaker,STALKER_PROFILE.lines.caught,2600);
      }
      if(t>=T.cutMove){
        this.moveToSafety();
        this.state='wake';cut.t=0;
      }
      return;
    }
    // wake
    const black=t<T.wakeHold?1:Math.max(0,1-(t-T.wakeHold)/T.wakeFade);
    this.setVeil(0,black);
    if(!cut.woke&&t>=T.wakeHold+T.wakeFade*.45){
      cut.woke=true;
      this.restoreControl();
      this.cue('wound',{badge:STALKER_PROFILE.wound+' ×'+cut.count,autoHideMs:6500});
      this.think(cut.count>1?'wokeAgain':'woke',5600);
    }
    if(t>=T.wakeHold+T.wakeFade){
      this.setVeil(0,0);
      if(!cut.woke)this.restoreControl();
      this.finish('caught');
    }
  }

  // -------------------------------------------------------------------------
  // Hiding

  /** Called first for every interaction. Returns true when the press was about hiding. */
  handleInteract(data){
    if(this.hidden){
      if(this.hideLock<=0)this.leaveHiding();
      return true;
    }
    if(data?.type!=='hiding_spot')return false;
    const spot=this.spots.find(s=>s.data===data||s.id===data.spotId);
    if(!spot||!this.controller.enabled||this.state==='cut'||this.state==='wake')return true;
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
    this.hidden={spot,eyeHeight:c.eyeHeight,label:spot.data.label,anchor,zone:this.zone};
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

/**
 * Hooks the director into floor changes, travel and the scares switch, so
 * the caller only has to create it and call update().
 */
export function installStalkerEncounters(options,{worldRouter=null,hospitalExcursion=null,scaresSwitch=null}={}){
  const director=new StalkerEncounters(options);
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
