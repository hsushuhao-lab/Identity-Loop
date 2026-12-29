import * as THREE from 'three';
import {FAREWELL,farewellFor} from './BridgeFarewell.js';
import {STALKER_TUNING,StalkerBrain} from '../art/KnifeStalker.js';
import {occupyHall} from '../art/HallEncounter.js';
import {StalkerProps} from './StalkerProps.js';
import {paperCloseup} from '../ui/PaperCloseup.js';
import {QUOTED,b2Lines,badgeSeenLine,readSection,stalkerShared,stalkerVoice} from './EndingScript.js';
import {dutyTag} from './DutyRules.js';
import {shiftRound,stalkerScratches} from './CaseNotes.js';

// What the route scripts can ask of the other duty doctor, by name. A cue moves the
// figure, makes the sounds and shows the paper. The words, flags, notes and scratches
// belong to the beat that calls it (unless it passes speak:true). A cue never throws,
// never blocks for long, and does nothing on a floor where he cannot stand or while
// the player has scares switched off; papers are still shown then, without his hand.
//
// Between cues he stays where the last one left him. He goes by himself once nobody
// is reading and the player walks on, or at once on `leave`.

const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const facing=(from,to)=>Math.atan2(from.x-to.x,from.z-to.z);

/** Places with a chair for him in the fourth round. face: the way he looks. */
export const SEATS=Object.freeze({
  '316':{zone:'first_campus_3f',x:6.6,z:3.02,face:Math.PI,chair:true}
});
export const DOORWAY_316=Object.freeze({zone:'first_campus_3f',x:5.02,z:2.62,face:Math.PI,aside:{x:7.2,z:1.5}});
const inOffice=p=>p.x>4.2&&p.x<10.9&&p.z>3&&p.z<11;
const FORMS=Object.freeze({
  ZHANG:{form:'0217 轉送單',rows:['1998-ER-0217　不詳男','目的地　409-A'],field:'收件'},
  LI:{form:'04:09　夜間核銷單',rows:['32 床　／　409 封閉','測試合格'],field:'值班欄'},
  CHEN:{form:'警衛值勤簿　01:30',rows:['409 門鑰匙　繳回','狀態　用畢'],field:'繳回人'},
  ZHOU:{form:'書面批示',rows:['409 門鑰匙，准予領用。'],field:'批示人'}
});
const LINES=Object.freeze({
  ZHANG:{form:'警衛值勤簿',line:'02:14　0217 代管袋領回。袋內：白袍、識別證 MED-87••••。'},
  CHEN:{form:'警衛值勤簿',line:'02:14　0217 代管袋領回。袋內：白袍、識別證 MED-87••••。'},
  LI:{form:'B-Panel 蓋板　讀卡紀錄',before:['前一筆：　09:12:40 開蓋','　　　　　09:31:05 關蓋'],line:'最後一筆：02:16:58 開蓋。'},
  ZHOU:{form:'鑰匙領用卡',before:['409　門鑰匙','領用人'],line:'02:17　交付。無批示，本人負責。王',thumb:true}
});

export class StalkerCues{
  constructor(director){this.d=director;this.actor=null;this.waiting=null;this.log=[];}

  get active(){return !!this.actor;}
  get round(){return shiftRound(this.d.identityManager);}
  get player(){return this.d.controller?.position;}
  has(id){return Object.hasOwn(CUES,id);}

  async play(id,options={}){
    const make=CUES[id];
    if(!make)return {id,shown:false,reason:'unknown cue'};
    this.log.push(id);if(this.log.length>40)this.log.shift();
    const round=Number(options.round)||this.round,calm=!this.d.isEnabled();
    let result={shown:false};
    try{result=await make.call(this,{...options},{round,calm})||result;}
    catch(error){console.warn('[stalker] cue failed',id,error);this.clear();}
    if(options.speak)await this.speak(id,round);
    return {id,shown:false,...result};
  }

  /** The shared lines of a cue, for a caller that has none of its own. */
  speak(id,round=this.round){
    const say=text=>({speaker:'他',text}),page=({who,text})=>({speaker:who,text});
    const part=title=>{
      const lines=readSection('6.2'),at=lines.findIndex(line=>line.type==='heading'&&line.text.startsWith(title));
      const rest=lines.slice(at+1),end=rest.findIndex(line=>line.type==='heading');
      return (end<0?rest:rest.slice(0,end)).flatMap(line=>line.pages||[]).map(page);
    };
    const lines={
      roll_call:()=>[say(stalkerVoice(this.d.identityManager).call)],
      mark:()=>[say(badgeSeenLine(round)),say(this.d.caughtNow())],
      answer_for_you:()=>part('第一輪'),sign_for_you:()=>part('第二輪'),scrape_line:()=>part('第三輪'),
      press_harder:()=>[say(QUOTED.pressHarder)],
      b2_glass:()=>b2Lines(round).map(page),
      m9_door:()=>round>=4?[]:[say(stalkerShared('M9 門口'))]
    }[id]?.().filter(line=>line.text)||[];
    if(!lines.length||!this.d.uiManager?.showDialogue)return Promise.resolve(false);
    return new Promise(resolve=>this.d.uiManager.showDialogue(lines,()=>resolve(true)));
  }

  // -------------------------------------------------------------------------
  // The figure

  /** Puts him on the floor. Returns the actor or null when this floor has no room for him. */
  place(point,{face=null,mode='stand',hold=true,linger=1.6,height=0,id=''}={}){
    const d=this.d;
    if(!d.zone||!d.nav||d.state==='cut'||d.state==='wake')return null;
    if(d.state!=='idle'&&d.state!=='staged')d.dropChase();
    d.figure??=d.buildFigure();
    const root=d.figure.root;
    if(root.parent!==d.zone.zoneGroup)d.zone.zoneGroup?.add(root);
    root.visible=true;occupyHall(d.zone,root);
    d.nightScareDirector?.suspend?.('knife-chase');
    if(this.actor)this.undress();
    d.state='staged';
    d.figure.knife.visible=true;
    this.actor={x:point.x,z:point.z,y:d.floorY+height,heading:face??facing(point,this.player),mode,speed:0,t:0,hold,linger,free:0,path:null,index:0,pace:0,watch:face===null,id,clean:[]};
    this.pose(0);
    return this.actor;
  }
  pose(dt){
    const a=this.actor,f=this.d.figure,p=this.player;if(!a||!f)return;
    f.root.position.set(a.x,a.y,a.z);f.root.rotation.y=a.heading;
    const look=a.gaze===false?0:wrap(facing(a,p)-a.heading);
    f.pose(dt,{speed:a.speed,mode:a.mode,gaze:Math.abs(look)<1.9?look:0,near:a.near??Infinity,strike:a.strike||0,stoop:a.stoop||0});
  }
  walkTo(point,pace,then=null){
    const a=this.actor,path=this.d.nav.findPath(a,point);
    if(!path?.points?.length){then?.();return false;}
    a.path=path.points;a.index=path.points.length>1?1:0;a.pace=a.walk=pace;a.then=then;a.watch=false;a.mode='stand';
    return true;
  }
  step(dt){
    const a=this.actor;a.speed=0;
    if(a.path){
      let left=a.pace*dt;const from={x:a.x,z:a.z};
      while(left>1e-5&&a.index<a.path.length){
        const to=a.path[a.index],dx=to.x-a.x,dz=to.z-a.z,length=Math.hypot(dx,dz);
        if(length<.04){a.index++;continue;}
        const move=Math.min(left,length);a.x+=dx/length*move;a.z+=dz/length*move;left-=move;
      }
      const moved=gap(from,a);
      if(moved>1e-5){a.speed=moved/Math.max(dt,1e-4);const want=Math.atan2(from.x-a.x,from.z-a.z);a.heading+=THREE.MathUtils.clamp(wrap(want-a.heading),-6*dt,6*dt);}
      if(a.index>=a.path.length){a.path=null;const then=a.then;a.then=null;then?.();}
    }else if(a.watch)a.heading+=THREE.MathUtils.clamp(wrap(facing(a,this.player)-a.heading),-3*dt,3*dt);
  }

  update(dt){
    const a=this.actor;if(!a)return;
    a.t+=dt;
    a.tick?.(dt,a);
    if(this.actor!==a)return;
    if(a.jobs?.length){const now=a.jobs;a.jobs=[];for(const job of now)if(!job())a.jobs.push(job);if(this.actor!==a)return;}
    if(a.leaving&&!a.out&&a.path&&this.barred(dt,a))return;
    this.step(dt);
    if(this.actor!==a)return;
    this.pose(dt);
    if(a.speed>0){a.stepIn=(a.stepIn||0)-a.speed*dt;if(a.stepIn<=0){a.stepIn=(a.speed/this.d.figure.gaitOf(a.speed))/2;this.d.audio.step(this.where());}}
    // Nobody is reading and nothing holds him: a moment later he walks off.
    if(!a.hold||a.stay)return;
    a.free=this.d.isPaused()?0:a.free+dt;
    if(a.free>a.linger)this.leave();
  }
  /** Somebody stands in front of him while he is going. He stops, lifts the knife and says so once;
      whoever is still there when the time is up is not given another chance. The same on every floor.
      One who has not moved since he set off is not barring anything: he goes round. */
  barred(dt,a){
    const d=this.d,p=this.player,to=a.path[a.index]||a.path.at(-1),near=gap(a,p);
    let dx=to.x-a.x,dz=to.z-a.z,n=Math.hypot(dx,dz);if(n<.2){dx=-Math.sin(a.heading);dz=-Math.cos(a.heading);n=1;}
    a.start??={x:p.x,z:p.z};a.came||=gap(p,a.start)>.8;a.pass=Math.max(0,(a.pass||0)-dt);
    const inWay=!d.isPaused()&&!d.hidden&&!a.pass&&near<(a.barring?1.45:1.15)&&near>.01&&((p.x-a.x)*dx+(p.z-a.z)*dz)/(n*near)>(a.barring?.2:.5);
    const goOn=()=>{a.barring=0;a.mode='stand';a.gaze=a.eyes;a.pace=a.walk;d.cue(null);};
    if(!inWay){if(a.barring)goOn();return false;}
    if(!a.barring){a.eyes=a.gaze;a.gaze=true;a.mode='pound';a.pace=0;d.warnOff(this.where());}
    a.barring=(a.barring||0)+dt;
    if(!a.came&&a.barring>1.3){
      goOn();a.pass=4;
      const side=[1,-1].map(k=>({x:p.x-dz/n*.85*k,z:p.z+dx/n*.85*k})).find(q=>d.nav.canStand(q.x,q.z));
      if(side)a.path=[...a.path.slice(0,a.index),side,...a.path.slice(a.index)];
      return false;
    }
    if(a.barring<STALKER_TUNING.warnFor)return false;
    const at={x:a.x,z:a.z,heading:a.heading};this.handOver();d.beginFrenzy(at);return true;
  }
  where(){
    const p=this.player,a=this.actor,f=this.d.forward(),dx=a.x-p.x,dz=a.z-p.z,distance=Math.hypot(dx,dz)||1e-3;
    return {distance,pan:(dx*-f.z+dz*f.x)/distance};
  }

  /** On the bridge there is no corner to go round. He walks to the door at one end, opens it and
      goes, and whoever comes after him is answered once (BridgeFarewell.js). */
  farewell(point,from=this.player){
    const d=this.d;
    if(d.zoneId!=='skybridge'||!d.nav)return false;
    const start=d.nav.canStand(point.x,point.z)?point:d.nav.nearestWalkable(point,1.5);if(!start)return false;
    const way=side=>{const edge=side>0?60:0,goal=d.nav.nearestWalkable({x:edge-side*1.15,z:0},1.4);return goal&&{side,edge,goal,door:d.zone.accessDoors?.[side>0?'BRIDGE_SECOND':'BRIDGE_FIRST']};};
    let out=way(start.x>=from.x?1:-1);if(!out)return false;
    const a=this.place(start,{id:'farewell',hold:false,face:out.side>0?-Math.PI/2:Math.PI/2});if(!a)return false;
    Object.assign(a,{farewell:true,leaving:true,gaze:false,side:out.side,scrapeIn:.6,asked:false,near:Infinity});
    const go=()=>{if(this.actor===a)this.walkTo(out.goal,1.5,()=>this.throughDoor(a,out.door,out.edge));};
    a.tick=dt=>{
      const near=gap(a,this.player),goal=out.goal;
      // Overtaken, he does not walk along behind anybody: he turns round and goes out at the other end.
      const ahead=(this.player.x-a.x)*out.side;a.behind||=ahead<.4;
      if(a.behind&&!a.turned&&!a.out&&a.path&&!a.barring&&ahead>1.7){
        const back=way(-out.side);if(back){a.turned=true;out=back;a.side=back.side;go();}
      }
      if((a.scrapeIn-=dt)<=0&&a.speed>0){a.scrapeIn=1.6;d.audio.scrape(this.where(),1.3);}
      if(!a.asked&&!a.out&&!a.barring&&near<3.1&&a.t>1&&!d.isPaused()&&Math.abs(a.x-goal.x)>1){a.asked=true;a.path=null;a.speed=0;this.answered(a,go);}
    };
    go();return true;
  }
  /** He has been caught up with. One question; then he goes on. */
  answered(a,go){
    const d=this.d,words=farewellFor(d.round),ui=d.uiManager;
    if(!words||!ui?.showDialogue||!d.firstTime('bridge:followed')){go();return;}
    d.save();
    const end=then=>ui.showDialogue([...then,...(d.round===1?FAREWELL.after:[])],()=>{d.journal?.('STALKER_BRIDGE_'+d.round,words.note);a.pass=1;go();});
    ui.showDialogue(words.open,()=>{
      if(this.actor!==a)return;
      if(!ui.openStoryChoice){end(words.options[0].then);return;}
      d.controller.enabled=false;
      const pick=option=>()=>{ui.onTerminalClose?.();end(option.then);},[one,two]=words.options;
      ui.openStoryChoice({title:'天橋',body:words.body,conversation:true,primaryText:one.text,secondaryText:two.text,onPrimary:pick(one),onSecondary:pick(two)});
    });
  }
  throughDoor(a,door,edge){
    const d=this.d;if(this.actor!==a)return;
    a.out=true;
    if(door){
      door.setClosed(false);
      // Open for him; the player still has to use the reader.
      if(!d.zone.colliders.includes(door.closedBox))d.zone.colliders.push(door.closedBox);
      a.clean.push(()=>door.setClosed(true));
    }
    d.soundManager?.playDoorLockClack?.();
    a.path=[{x:a.x,z:a.z},{x:edge+a.side*1.1,z:0}];a.index=1;a.then=()=>{
      this.undress();a.gone=a.t;a.tick=()=>{if(a.t-a.gone>.7){this.clear();d.say('內心',FAREWELL.door,4600);}};
    };
  }

  /** He walks out of sight. Resolves at once; the floor is his until he has gone. */
  leave(){
    const a=this.actor;if(!a||a.leaving)return;
    if(!a.vanish&&this.d.zoneId==='skybridge'&&this.farewell({x:a.x,z:a.z}))return;
    a.leaving=true;a.hold=false;a.tick=null;a.jobs=null;a.mode='stand';
    this.undress();
    const d=this.d,brain=new StalkerBrain({nav:d.nav,random:d.random});
    brain.position.x=a.x;brain.position.z=a.z;
    let exit=null;
    try{if(d.nav.canStand(a.x,a.z)){brain.planLeave(this.player);exit=brain.exit;}}catch{/* nowhere to walk to */}
    const gone=()=>this.clear();
    if(!exit||a.vanish||!this.walkTo(exit,2.4,gone)){gone();return;}
    a.tick=()=>{if(a.t>1.2&&!d.nav.lineOfSight(a,this.player)&&gap(a,this.player)>5||a.t>12)gone();};
    a.t=0;
  }
  undress(){for(const undo of this.actor?.clean?.splice(0)||[])try{undo();}catch(error){console.warn('[stalker] cue prop',error);}}
  clear(){
    const d=this.d;
    this.settle({outcome:'cleared'});
    this.undress();this.actor=null;this.hidePrompt();
    if(d.state==='staged'){
      d.state='idle';d.removeFigure();d.audio.hush();
      if(d.figure?.knife)d.figure.knife.visible=true;
      d.nightScareDirector?.resume?.('knife-chase');
    }
  }
  /** Hands the floor over to a chase that starts where he stands. */
  handOver(){
    const a=this.actor;if(!a)return null;
    this.undress();this.actor=null;
    this.d.state='idle';
    return {x:a.x,z:a.z};
  }

  // -------------------------------------------------------------------------
  // Waiting, on game time

  /** Something that goes on beside what he is doing, until it says it is done. Each by itself: the end of one
      never takes another with it. */
  also(a,job){(a.jobs??=[]).push(job);}
  wait(seconds,until=null){
    return new Promise(resolve=>{
      const a=this.actor;if(!a){resolve(false);return;}
      const start=a.t;
      this.also(a,()=>{if(!until?.()&&a.t-start<seconds)return false;resolve(true);return true;});
      a.clean.push(()=>resolve(false));
    });
  }
  settle(value){const w=this.waiting;this.waiting=null;w?.(value);}

  // -------------------------------------------------------------------------
  // Props

  /** One key, or the button itself. `wait` keeps a key still held down from answering it. */
  prompt(onAnswer,{text=QUOTED.answer,wait=450,seconds=0,tag=''}={}){
    const doc=this.d.doc;
    if(!doc?.createElement||!doc.body)return;
    this.hidePrompt();
    const button=doc.createElement('button');
    button.id='roll-call';button.type='button';
    const key=doc.createElement('kbd');key.textContent='E';
    button.append(key,text);
    // The rule on the sheet of 316 that this is about.
    if(tag){const mark=doc.createElement('small');mark.textContent=tag;button.append(mark);}
    const shown=globalThis.performance?.now?.()||0;
    const answer=event=>{
      event?.preventDefault?.();event?.stopImmediatePropagation?.();
      if((globalThis.performance?.now?.()||0)-shown<wait)return;
      if(seconds)this.hidePrompt();
      onAnswer();
    };
    button.addEventListener('click',answer);
    const onKey=event=>{if(event.code==='KeyE'&&!event.repeat)answer(event);};
    globalThis.addEventListener?.('keydown',onKey,true);
    doc.body.append(button);
    this.promptOff=()=>{button.remove();globalThis.removeEventListener?.('keydown',onKey,true);};
  }
  hidePrompt(){this.promptOff?.();this.promptOff=null;}

  /** His shape on a pane: a pale coat, a dark head, something long held down at his side. */
  ghost(target,surface){
    const d=this.d,p=this.player,box=target.userData?.bounds?.clone()||new THREE.Box3().setFromObject(target),centre=box.getCenter(new THREE.Vector3());
    const size=box.getSize(new THREE.Vector3());
    const dx=p.x-centre.x,dz=p.z-centre.z,alongX=size.x<size.z||(Math.abs(size.x-size.z)<.05&&Math.abs(dx)>Math.abs(dz));
    const normal=alongX?new THREE.Vector3(Math.sign(dx)||1,0,0):new THREE.Vector3(0,0,Math.sign(dz)||1);
    const canvas=this.d.doc?.createElement?.('canvas');const c=canvas?.getContext?.('2d');if(!c)return false;
    canvas.width=512;canvas.height=1024;
    // A reflection only adds light: he is drawn pale, and every dark line is cut out of him.
    c.filter='blur(3px)';
    const fade=c.createLinearGradient(0,230,0,900);fade.addColorStop(0,'rgba(226,222,204,.95)');fade.addColorStop(.62,'rgba(212,208,192,.86)');fade.addColorStop(1,'rgba(190,190,178,0)');
    c.fillStyle='rgba(206,196,174,.9)';c.fillRect(238,196,36,50);
    c.beginPath();c.ellipse(256,158,40,56,0,0,7);c.fill();
    c.fillStyle=fade;c.beginPath();c.moveTo(232,232);c.quadraticCurveTo(168,244,150,286);c.lineTo(126,560);c.lineTo(160,572);c.lineTo(166,880);c.lineTo(346,880);c.lineTo(352,572);c.lineTo(390,556);c.lineTo(362,286);c.quadraticCurveTo(344,244,280,232);c.closePath();c.fill();
    c.fillStyle='rgba(206,196,174,.85)';c.beginPath();c.ellipse(380,582,15,24,.1,0,7);c.fill();c.beginPath();c.ellipse(136,584,14,24,-.1,0,7);c.fill();
    c.globalCompositeOperation='destination-out';c.strokeStyle='#000';c.fillStyle='#000';c.lineCap='round';
    // Hair over the brow, and no features under it: only the hollows of the eyes.
    c.filter='blur(5px)';c.beginPath();c.moveTo(206,150);c.quadraticCurveTo(212,84,256,84);c.quadraticCurveTo(300,84,306,150);c.quadraticCurveTo(286,118,256,122);c.quadraticCurveTo(226,118,206,150);c.fill();
    c.globalAlpha=.6;for(const x of [241,272]){c.beginPath();c.ellipse(x,156,8,5,0,0,7);c.fill();}
    c.globalAlpha=1;c.filter='blur(2px)';
    c.beginPath();c.moveTo(238,236);c.lineTo(256,352);c.lineTo(274,236);c.closePath();c.fill();
    c.lineWidth=5;for(const line of [[256,352,256,880],[176,318,162,566],[336,318,350,566],[238,240,216,300,256,366],[274,240,296,300,256,366]]){c.beginPath();c.moveTo(line[0],line[1]);for(let k=2;k<line.length;k+=2)c.lineTo(line[k],line[k+1]);c.stroke();}
    c.lineWidth=3;c.strokeRect(290,352,38,20);
    c.globalCompositeOperation='source-over';c.filter='blur(1.4px)';
    c.fillStyle='rgba(240,243,240,.98)';c.beginPath();c.moveTo(376,604);c.lineTo(388,602);c.lineTo(410,812);c.lineTo(402,842);c.closePath();c.fill();
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    // Right behind the player in a small pane: chest and head fill it, out of focus.
    const near=surface==='window',high=box.max.y-box.min.y;
    if(near){
      const copy=this.d.doc.createElement('canvas'),k=copy.getContext('2d');copy.width=copy.height=512;
      if(k){k.filter='blur(7px)';k.drawImage(canvas,56,60,400,400,0,0,512,512);map.image=copy;}
    }
    const tall=near?high*.94:Math.min(surface==='photo'?1.05:1.5,Math.max(.3,high*.82)),wide=near?tall:tall/2;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(wide,tall),
      new THREE.MeshBasicMaterial({map,transparent:true,opacity:0,depthWrite:false,fog:false}));
    const face=normal.clone().multiplyScalar((alongX?size.x:size.z)/2+.02);
    // Over the player's own shoulder in the reflection.
    const side=new THREE.Vector3(normal.z,0,-normal.x),reach=Math.max(0,Math.min(.55,(alongX?size.z:size.x)/2-wide/2));
    // In the photograph he stands in the empty corridor at its left edge, one more than were there.
    mesh.position.copy(centre).add(face).addScaledVector(side,surface==='photo'?-(alongX?size.z:size.x)*.415:reach*(surface==='lift'?.95:.6));
    mesh.position.y=surface==='photo'?centre.y-.1:near?box.min.y+tall/2:Math.max(box.min.y+tall/2,d.floorY+.35+tall/2);
    mesh.rotation.y=Math.atan2(normal.x,normal.z);mesh.renderOrder=4;mesh.name='Stalker_Reflection';
    d.zone.zoneGroup.add(mesh);
    this.pane?.dispose();
    const pane=this.pane={mesh,t:0,most:near?.4:.62,at:mesh.getWorldPosition(new THREE.Vector3()),
      dispose:()=>{mesh.removeFromParent();mesh.geometry.dispose();map.dispose();mesh.material.dispose();if(this.pane===pane)this.pane=null;}};
    return true;
  }
  /** Runs whether or not he himself is on the floor. */
  updatePane(dt){
    const pane=this.pane;if(!pane)return;
    pane.t+=dt;
    const f=this.d.forward(),p=this.player,dx=pane.at.x-p.x,dz=pane.at.z-p.z,far=Math.hypot(dx,dz)||1e-3,looking=(dx*f.x+dz*f.z)/far;
    // Turn round and there is nobody; look back and he is still in the glass.
    const want=looking>.35&&far<6.5?pane.most:0;
    pane.mesh.material.opacity+=(want-pane.mesh.material.opacity)*Math.min(1,dt*3.2);
    if(!this.d.isPaused()&&(far>7||!pane.stays&&pane.t>45))pane.dispose();
  }
  /** The group photo on the eighth floor, on every route and every night (docs/narrative-v3/keep.md): whoever stands
      in front of it long enough to count the faces finds one more in it, in a white coat, who was not there before.
      Turning round shows nobody; he stays in the picture until the player has walked away, and is back the next time. */
  watchPhoto(dt){
    const d=this.d;if(this.photoZone!==d.zone){this.photoZone=d.zone;this.photoLook=0;this.photo=findSurface(d.zone,d.zoneId,'photo');}
    if(!this.photo||this.pane)return;
    const at=this.photo.getWorldPosition(_at),out=_out.set(0,0,1).transformDirection(this.photo.matrixWorld),f=d.forward(),p=this.player,dx=at.x-p.x,dz=at.z-p.z,far=Math.hypot(dx,dz)||1e-3;
    if(far>PHOTO.near||-(dx*out.x+dz*out.z)<.4||(dx*f.x+dz*f.z)/far<.86){this.photoLook=Math.max(0,this.photoLook-dt*2);return;}
    this.photoLook+=dt;if(this.photoLook<PHOTO.look)return;
    this.photoLook=0;if(!this.ghost(this.photo,'photo'))return;
    this.pane.stays=true;d.audio.scrape({distance:7,pan:.3},.9);
    if(d.once('photo:extra'))d.say('內心',PHOTO.line,4200);
  }

  turnPlayer(point,seconds=.5){
    const c=this.d.controller,p=this.player;if(!c)return;
    const from=c.yaw,want=wrap(Math.atan2(p.x-point.x,p.z-point.z)-from);
    if(this.d.reducedMotion()||Math.abs(want)<.2){c.yaw=from+want;c.updateCameraRotation?.();return;}
    const a=this.actor,start=a.t;
    this.also(a,()=>{const t=Math.min(1,(a.t-start)/seconds);c.yaw=from+want*smooth(t);c.updateCameraRotation?.();return t>=1;});
  }
}

export const PHOTO=Object.freeze({near:5.4,look:1.5,line:'合照最左邊，走廊裡多一個穿白袍的人。剛才沒有。'});
const _at=new THREE.Vector3(),_out=new THREE.Vector3();
// Where there is something to see him in. The panes on 2F and 4F are put up by StalkerProps.js.
const SURFACES=Object.freeze({
  photo:{first_campus_8f:{name:'IdentityHistoryGroupPhoto'}},
  window:{first_campus_2f:{name:'Stalker_NightPane'},first_campus_4f:{name:'Stalker_NightPane'}},
  lift:{second_campus_5f:{box:[[71.35,.1,9.765],[72.95,2.2,9.8]]}}
});
function findSurface(zone,zoneId,kind){
  const at=SURFACES[kind]?.[zoneId];if(!at)return null;
  if(at.name)return zone.zoneGroup?.getObjectByName?.(at.name)||null;
  const box=new THREE.Box3(new THREE.Vector3(...at.box[0]),new THREE.Vector3(...at.box[1])),holder=new THREE.Object3D();
  holder.name=kind;holder.userData.bounds=box;return holder;
}

const CUES={
  /** ① He is only in the glass. */
  async reflection({surface='window'},{calm}){
    const d=this.d;if(calm||!d.zone)return null;
    const target=findSurface(d.zone,d.zoneId,surface);
    if(!target||!this.ghost(target,surface))return null;
    d.audio.scrape({distance:7,pan:.3},.9);
    return {shown:true,surface:target.name};
  },

  /** ② The lamps fail for a moment; when they come back he stands ahead on the bridge, where he can be seen. He is
      never found standing behind the player's back. */
  async bridge(options,{round,calm}){
    if(calm)return null;
    const d=this.d,p=this.player,f=d.forward();let spot=null;
    // Straight ahead. Whoever stands at the window is turned by the head to the end he was walking to, never round to his back.
    for(const [x,z,least] of [[f.x,f.z*.3,.6],[-1,0,-.1],[1,0,-.1]]){
      for(const far of [13,11,9,7,5.5]){
        const at=d.nav?.nearestWalkable({x:p.x+x*far,z:p.z+z*far},1.2);
        if(at&&gap(at,p)>4.5&&((at.x-p.x)*f.x+(at.z-p.z)*f.z)/gap(at,p)>least&&d.nav.lineOfSight(at,p)){spot=at;break;}
      }
      if(spot)break;
    }
    if(!spot)return null;
    d.blink(); // put down while it is dark
    const a=this.place(spot,{id:'bridge',linger:1.2});if(!a)return null;
    this.turnPlayer(spot,.7);await this.wait(.5);d.audio.sting(this.where());
    return {shown:true};
  },

  /** ② He runs at them. The first stroke misses; he comes to a stop beyond them and turns round. No scratch. */
  async rush(options,{round,calm}){
    if(calm)return null;
    const d=this.d,a=this.actor,p=this.player;if(!a||!d.nav)return null;
    const away=gap(a,p)||1,dx=(p.x-a.x)/away,dz=(p.z-a.z)/away;
    const past=[.85,-.85,.7,-.7,.55,-.55].map(k=>({x:p.x-dz*k,z:p.z+dx*k})).find(q=>d.nav.canStand(q.x,q.z));
    const end=[3.4,2.8,2.2,1.7].map(k=>({x:(past||p).x+dx*k,z:(past||p).z+dz*k})).find(q=>d.nav.canStand(q.x,q.z));
    if(!past||!end)return {shown:true};
    a.stay=true;a.leaving=a.out=false;a.free=0; // he has not come to walk off again
    a.watch=false;a.path=[{x:a.x,z:a.z},past,end];a.index=1;a.pace=a.walk=3.7;a.mode='chase';let there=false,cut=0;
    a.then=()=>{there=true;if(this.actor!==a)return;a.mode='stand';a.strike=0;a.near=Infinity;a.watch=true;};
    const before=a.tick;
    a.tick=(dt,actor)=>{
      before?.(dt,actor);if(there)return;const near=gap(actor,p);actor.near=near;
      if(!cut&&near<1.7){cut=actor.t;actor.mode='strike';}
      if(cut){const t=actor.t-cut;actor.strike=Math.min(1,t/.45);if(t>.2&&!actor.swung){actor.swung=true;d.audio.slash();if(!d.reducedMotion())d.controller.triggerCameraJolt?.(.025);}if(t>.62&&actor.mode==='strike'){actor.mode='chase';actor.strike=0;}}
    };
    await this.wait(6,()=>there);
    if(this.actor===a&&!there)a.then?.();
    if(this.actor===a){a.tick=before||null;this.turnPlayer(a,.6);await this.wait(.6);a.stay=false;a.free=0;}
    return {shown:true};
  },

  /** ② He is in front of them, and the blade goes once across the badge. Adds no scratch itself. */
  async mark(options,{round,calm}){
    if(calm)return null;
    const d=this.d,p=this.player,f=d.forward();
    if(!d.zone||!d.nav)return null;
    const way=this.actor?{x:this.actor.x-p.x,z:this.actor.z-p.z}:{x:f.x,z:f.z},n=Math.hypot(way.x,way.z)||1;
    const spot={x:p.x+way.x/n*1.3,z:p.z+way.z/n*1.3};
    const stand=d.nav.canStand(spot.x,spot.z)?spot:d.nav.nearestWalkable(spot,1);
    if(!stand)return null;
    const a=this.place(stand,{id:'mark',linger:1.4});if(!a)return null;
    a.mode='chase';a.near=1.3;
    this.turnPlayer(stand,.5);
    d.audio.sting(this.where());
    await this.wait(.95);
    if(this.actor!==a)return {shown:true};
    a.mode='strike';const from=a.t,flash=!d.reducedMotion();
    const previous=a.tick;let cut=false;
    a.tick=(dt,actor)=>{
      previous?.(dt,actor);const t=actor.t-from;actor.strike=Math.min(1,t/.5);
      if(!cut&&t>.24){cut=true;d.audio.slash();if(flash)d.controller.triggerCameraJolt?.(.03);}
      d.setVeil(flash&&cut?.42*Math.max(0,1-(t-.24)/.8):0,0);
    };
    a.clean.push(()=>d.setVeil(0,0));
    await this.wait(1.1);
    if(this.actor===a){a.tick=null;a.mode='stand';a.strike=0;a.near=Infinity;d.setVeil(0,0);if(round===1)d.audio.rustle(false);}
    return {shown:true};
  },

  /** ③ He walks the hall and calls. Resolves with whether the player answered. */
  async roll_call({prompt=true,calls=3,place='',line=null},{round,calm}){
    if(calm)return null;
    const d=this.d,p=this.player;if(!d.nav)return null;
    let spot=null;
    for(const scene of [{sight:'seen',range:[7,15]},{sight:'unseen',range:[6,18]}]){
      spot=d.findSpawn(scene,null);if(spot)break;
    }
    if(!spot)return null;
    const a=this.place(spot,{id:'roll_call',linger:2.2});if(!a)return null;
    a.stay=true;a.watch=false;a.gaze=false;
    const across=d.nav.flood(a,5,700).filter(cell=>cell.distance>1.6&&cell.distance<4.2&&gap(cell,p)>5);
    const said=line||stalkerVoice(d.identityManager).call;
    let answered=null;
    if(prompt)this.prompt(()=>{answered=true;},{tag:dutyTag('name')});
    a.clean.push(()=>this.hidePrompt());
    for(let i=0;i<calls&&answered===null&&this.actor===a;i++){
      d.audio.pound({...this.where(),distance:Math.max(5,this.where().distance)});
      d.say('他',said,2300);
      const next=across.length?across[Math.floor(d.random()*across.length)]:null;
      await this.wait(1.5,()=>answered!==null);
      if(next&&answered===null&&this.actor===a&&i<calls-1){this.walkTo(next,1.15);d.audio.scrape(this.where(),1);}
      await this.wait(1.35,()=>answered!==null);
    }
    this.hidePrompt();
    if(this.actor===a){
      a.stay=false;a.path=null;a.gaze=true;
      if(answered){a.watch=true;a.mode='notice';d.audio.sting(this.where());}
    }
    return {shown:true,answered:!!answered};
  },

  /** ③ Somebody down the hall says 「到。」 in the player's own voice. */
  async answer_for_you(options,{calm}){
    const d=this.d;
    d.audio.ownVoice?.({distance:9,pan:-.25});
    if(calm||!this.actor)return {shown:!calm};
    const a=this.actor;a.stay=true;a.watch=false;
    const turn=a.heading,previous=a.tick,from=a.t;
    a.tick=(dt,actor)=>{previous?.(dt,actor);actor.heading=turn+1.9*smooth((actor.t-from-.35)/.7);};
    await this.wait(1.35);
    if(this.actor===a){a.tick=null;a.stay=false;a.linger=.6;}
    return {shown:true};
  },

  async sign_for_you(options,{calm}){
    const form={...FORMS[this.d.identityManager?.currentIdentity],...options};
    this.d.audio.rustle(false);
    return {shown:await paperCloseup('sign',{...form,name:options.name||'值班醫師',still:this.d.reducedMotion()},{doc:this.d.doc})};
  },
  async press_harder(options,{calm}){
    return {shown:await paperCloseup('press',{...options,alone:calm,still:this.d.reducedMotion()},{doc:this.d.doc,stroke:(dt,kind)=>this.d.audio.stroke?.(dt,'write')})};
  },
  async scrape_line(options,{calm}){
    const line={...LINES[this.d.identityManager?.currentIdentity],...options};
    return {shown:await paperCloseup('scrape',{...line,alone:calm,still:this.d.reducedMotion()},{doc:this.d.doc,stroke:dt=>this.d.audio.stroke?.(dt,'scrape')})};
  },

  /** ④ He comes in and stands where the player has just been standing. */
  async panel(options,{round,calm}){
    if(calm)return null;
    const d=this.d,p=this.player;if(!d.nav)return null;
    const spot=d.findSpawn({sight:'seen',range:[6,13]},null)||d.findSpawn({sight:'unseen',range:[6,14]},null);
    if(!spot)return null;
    const a=this.place(spot,{id:'panel',linger:9});if(!a)return null;
    d.audio.scrape(this.where(),1.5);
    const route=d.nav.findPath(a,p);
    const stop=route?.points?.filter(point=>gap(point,p)>4.4&&gap(point,p)<7).at(-1);
    if(stop&&gap(stop,a)>.8){
      let there=false;
      this.walkTo(stop,1.9,()=>{there=true;if(this.actor===a)a.watch=true;});
      await this.wait(2.6,()=>there);
    }
    return {shown:true};
  },

  /** He runs from wherever he is. Resolves when it is over. */
  async chase(options,{round,calm}){
    if(calm)return {shown:false,outcome:'disabled'};
    return this.d.chaseFrom(this.handOver());
  },

  /** B2: the door between them. What he does with it depends on the round. */
  async b2_glass(options,{round,calm}){
    const d=this.d,zone=d.zone,hinge=zone?.exitHinge;
    if(calm||!hinge||d.zoneId!=='b2_archive')return null;
    const open=hinge.rotation.y,outside={x:.06,z:round===3?1.5:round>=4?1.34:2.02};
    const a=this.place(outside,{face:0,id:'b2_glass',linger:2});if(!a)return null;
    a.vanish=true;a.stay=round<4;a.watch=false;
    this.turnPlayer({x:0,z:1.6},.6);
    if(round===3){
      // His shoulder keeps the service door from falling shut.
      a.x=.42;a.heading=.5;a.stoop=.04;
    }else if(round>=4)d.figure.knife.visible=false;
    else{
      a.mode='present';
      const pane=StalkerProps.glass(hinge,round,d.doc),from=a.t;let shut=false;
      a.tick=(dt,actor)=>{const t=smooth((actor.t-from)/.55);hinge.rotation.y=open*(1-t);if(!shut&&t>=1){shut=true;d.audio.pound({distance:3,pan:0});}pane.reveal(smooth((actor.t-from-.45)/.4));};
      a.clean.push(()=>pane.dispose());
    }
    a.clean.push(()=>{
      // The fourth time he closes it behind the player. Otherwise it stands as it did.
      hinge.rotation.y=round>=4?0:open;if(round>=4)d.audio.pound({distance:4,pan:0});
    });
    await this.wait(round<=2?1:.8);
    return {shown:true};
  },

  /** The last signature of the fourth night only: the knife is on the desk and he sits by the door. Until then he hunts. */
  async seated(options,{calm}){
    const d=this.d,seat=SEATS['316'];
    if(calm||d.zoneId!==seat.zone||!d.zone)return null;
    const floor=d.nav?.nearestWalkable(seat,3);if(!floor)return null;
    const a=this.place(seat,{face:seat.face,mode:'seated',id:'seated',linger:1e9});if(!a)return null;
    a.stay=true;a.vanish=true;a.near=Infinity;
    // The first frame already has him sitting; nobody sees him go down.
    for(let i=0;i<30;i++)d.figure.pose(.1,{mode:'seated'});
    const chair=seat.chair?d.props.seat(seat,d.zone.zoneGroup):null;
    if(chair)a.clean.push(()=>chair.dispose?.());
    return {shown:true};
  },

  /** ⑤ In the doorway of 316 while the player signs. Steps aside for anyone who wants out. */
  async m9_door(options,{round,calm}){
    if(calm||this.d.zoneId!==DOORWAY_316.zone)return null;
    if(round>=4)return CUES.seated.call(this,{},{round,calm});
    const a=this.place(DOORWAY_316,{face:DOORWAY_316.face,id:'m9_door',linger:1e9});if(!a)return null;
    a.stay=true;a.watch=false;a.vanish=true;
    a.tick=()=>{if(!a.aside&&gap(this.player,DOORWAY_316)<2.1){a.aside=true;this.walkTo(DOORWAY_316.aside,1.5,()=>{a.watch=true;});}};
    return {shown:true};
  },

  async leave(){const had=!!this.actor;this.leave();return {shown:had};}
};
export const STALKER_CUES=Object.freeze(Object.keys(CUES));
