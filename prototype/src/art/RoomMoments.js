// RoomMoments.js - every room answers something. One press sets off a few seconds of one small
// thing: a tray that slides out by itself, footprints that light up with nobody on the mat, a
// shadow behind the glass of the isolation room. One line is said, nothing is asked back, the
// player can walk on at any time, and afterwards everything lies as it did.
//
// None of this is a fright: it works with the frights switched off. With reduced motion the
// thing is simply seen in its state, and later is back. The clock is the frame's; there are no
// timers, so a floor that is left takes its moments with it.
import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {printed} from './LiftLanding.js';
import * as A from './ActivityKit.js';
import {GARDEN,flowerRings} from './RoofGarden.js';
import {chairSeat,cuttings} from './Salon.js';
import {farWindow,layPicture} from './DayRoomGarden.js';
import {PARCEL_WALL} from './SecondRooms.js';
import {PARCELS} from './WingKit.js';
import {upperMoments} from './UpperMoments.js';
import {foyerMoments} from './FoyerPieces.js';
import {familyMoments} from './FamilyHall.js';
import {eighthMoments} from './EighthRooms.js';
import {passageMoments} from './BridgePassage.js';
import {emergencyMoments} from './EmergencyRooms.js';
import {fridgeDoor} from './WardPantry.js';
import {drawPerson,recorder,reel} from './SpeechRoom.js';
import {playMoments} from './PlayRoom.js';
import {ARCHIVE_BOX,DEPOT_RACK} from './LobbyWings.js';
import {boneArm,skull} from './ClinicKit.js';
import {radiologyMoments} from './RadiologyRooms.js';
import {northMoments} from './NorthRooms.js';
import {mealMoments} from './MealCorner.js';
import {mailMoments} from './MailRoom.js';
import {meetingMoments} from './MeetingRooms.js';
import {BATH,COAT,STOVE,kettle,kettleLid,showerJet,POOL,wetCoat} from './DoctorsLounge.js';
import {DISPENSARY,bell,drugBag} from './Dispensary.js';
import * as S from '../audio/RoomSounds.js';

const H=Math.PI/2,P=Math.PI;
const clamp=v=>Math.min(1,Math.max(0,v)),ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
/** Up between a and b, down again between c and d. */
const swell=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));

export class RoomMoments{
  constructor(zone){this.zone=zone;this.list=new Map();this.events=new Map();this.calm=false;}
  /** object: what is looked at and pressed. play(t,n) puts everything where it is t seconds after the
      press, n counts the presses; it must be at rest at t 0 and at t long. hold: the second that shows it best. */
  add(object,{id,label,long=4,hold=long*.5,when=0,say,sound,play,label2}){
    const data={interactable:true,type:'room_fixture',act:'moment',id:'MOMENT_'+id,label};
    object.userData={...(object.userData.footprint?{footprint:object.userData.footprint}:{}),...data};
    this.zone.interactables.push(object);
    const moment={id:data.id,object,long,hold,when,say:[say].flat(),sound,play,label,label2,n:0,t:-1};
    this.list.set(data.id,moment);play(0,0);return moment;
  }
  use(id,{sound,ui}={}){
    const m=this.list.get(id);if(!m||m.t>=0)return '';
    for(const e of this.events.values())if(e.with===id&&e.t>=0)return ''; // it is running already, by itself
    m.n++;m.t=0;m.ui=ui;m.text=m.say[(m.n-1)%m.say.length];m.told=false;
    const point=m.object.getWorldPosition(new THREE.Vector3());point.y=Math.max(point.y,1);m.sound?.(sound,point,m.n);
    if(m.when<=0||this.calm)this.tell(m);
    this.show(m);return m.text;
  }
  /** What begins by itself as soon as somebody comes in. room: a wing; inside: how far from its walls one has come
      in. begin(eye,n,look) is told where the player stands and which way he looks, in the room's own measure.
      moves: it is shown as it goes even to whoever wants no movement; the event itself has to be gentle then (m.calm).
      watch(event,eye,dt) sees what he does while it runs, and may move it on. with: the moment that moves the
      same things. later: more lines, [[second, words], ...]. It comes again when one has been out for a while. */
  event(room,{id,long,hold=long*.5,when=0,say,later=[],sound,begin,watch,play,rearm,with:other,inside=.6,again=40,scare=false,moves=false}){
    const e={id:'EVENT_'+id,room,long,hold,when,say:[say].flat(),later,sound,begin,watch,play,rearm,with:other&&'MOMENT_'+other,inside,again,scare,moves,n:0,t:-1,armed:true,out:0};
    this.events.set(e.id,e);play(0,0);return e;
  }
  /** Whether somebody stands in the room, and where, in its own measure. */
  within(e,eye){
    const [a,b,c,d]=e.room.rect,k=e.inside;if(eye.x<a+k||eye.x>c-k||eye.z<b+k||eye.z>d-k)return null;
    return e.room.group.worldToLocal(new THREE.Vector3(eye.x,eye.y??1.7,eye.z));
  }
  startEvents(dt,{eye,look,quiet,scares=true,sound,ui}){
    this.eye=eye||null;if(!eye)return;
    for(const e of this.events.values()){
      const at=this.within(e,eye);
      if(!at){if(e.t<0&&!e.armed&&(e.out+=dt)>e.again){e.armed=true;e.rearm?.();}continue;}
      e.out=0;if(!e.armed||e.t>=0||!quiet||e.scare&&(!scares||this.calm&&!e.moves)||e.with&&this.list.get(e.with)?.t>=0)continue;
      e.armed=false;e.n++;e.t=0;e.ui=ui;e.text=e.say[(e.n-1)%e.say.length];e.told=false;e.next=0;
      e.begin?.(at,e.n,look?e.room.group.worldToLocal(new THREE.Vector3(eye.x+look.x,at.y??1.7,eye.z+look.z)).sub(at).setY(0):null);const point=e.room.group.localToWorld((e.from?.clone()||at.clone()));e.sound?.(sound,point,e.n);this.show(e);
    }
  }
  tell(m){if(m.told)return;m.told=true;this.speak(m,m.text);if(!m.later)m.ui=null;}
  speak(m,text){m.ui?.showSubtitle?.('內心',text,Math.max(3600,1400+text.length*110));}
  show(m){m.play(this.calm&&!m.moves&&m.t<m.long?m.hold:m.t,m.n);}
  update(dt,{calm=false,...state}={}){
    this.calm=calm;this.jolt=state.jolt;this.startEvents(dt,state);
    for(const e of this.events.values()){
      if(e.t<0)continue;
      e.t+=dt;e.watch?.(e,this.eye,dt);if(e.t>=e.when)this.tell(e);
      while(e.next<e.later.length&&e.t>=e.later[e.next][0])this.speak(e,e.later[e.next++][1]);
      if(e.t>=e.long){e.play(e.long,e.n);e.t=-1;e.ui=null;}else this.show(e);
    }
    for(const m of this.list.values()){
      if(m.t<0)continue;
      m.t+=dt;if(m.t>=m.when)this.tell(m);
      if(m.t>=m.long){m.play(m.long,m.n);m.t=-1;if(m.label2)m.object.userData.label=m.n%2?m.label2:m.label;}
      else this.show(m);
    }
  }
  get busy(){return [...this.list.values(),...this.events.values()].some(m=>m.t>=0);}
}

// ---- pieces ----------------------------------------------------------------------------------------------
/** A thing that will move; never merged with the furniture round it and in nobody's way. */
function piece(root,kind,build,x,y,z,yaw=0){
  const model=addModel(root,'moment-'+kind,build);model.name='Moment_'+kind;model.position.set(x,y,z);model.rotation.y=yaw;model.userData.moves=true;model.castShadow=false;return model;
}
const sheets=new Map();
/** A printed light: a screen, a shadow, a lamp that is on. Hidden until it is wanted. */
function glow(root,key,w,h,draw,wide,tall,x,y,z,yaw=0,pitch=0){
  if(!sheets.has(key)){const map=printed(w,h,draw);map.userData.sharedAsset=true;sheets.set(key,map);}
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(wide,tall),new THREE.MeshBasicMaterial({map:sheets.get(key),transparent:true,depthWrite:false}));
  mesh.position.set(x,y,z);mesh.rotation.set(pitch,yaw,0,'YXZ');mesh.name='Moment_'+key;mesh.raycast=()=>{};mesh.visible=false;mesh.renderOrder=3;root.add(mesh);return mesh;
}
const lit=(mesh,level)=>{mesh.visible=level>.01;mesh.material.opacity=clamp(level);};
const grey=(c,w,h,n,a)=>{for(let i=0;i<n;i++){const v=60+(i*37)%150;c.fillStyle=`rgba(${v},${v+8},${v+4},${a})`;c.fillRect((i*53)%w,(i*29)%h,3+i%7,1+i%2);}};
const near=({zone,place},name,x,z)=>{let best=null,least=1.2;if(place)[x,z]=place.at(x,z);zone.zoneGroup.traverse(o=>{if(o.name!==name)return;const p=o.getWorldPosition(new THREE.Vector3()),d=Math.hypot(p.x-x,p.z-z);if(d<least){least=d;best=o;}});return best;};
const corridorPicture=(c,w,h,plate)=>{
  c.fillStyle='#1b2a28';c.fillRect(0,0,w,h);c.fillStyle='#2f4440';c.beginPath();c.moveTo(0,0);c.lineTo(w*.38,h*.34);c.lineTo(w*.38,h*.70);c.lineTo(0,h);c.fill();c.beginPath();c.moveTo(w,0);c.lineTo(w*.62,h*.34);c.lineTo(w*.62,h*.70);c.lineTo(w,h);c.fill();
  c.fillStyle='#55685f';c.beginPath();c.moveTo(0,h);c.lineTo(w*.38,h*.70);c.lineTo(w*.62,h*.70);c.lineTo(w,h);c.fill();c.fillStyle='#8a9a86';c.fillRect(w*.39,h*.30,w*.22,h*.42);c.fillStyle='#0e1716';c.fillRect(w*.415,h*.40,w*.17,h*.31);
  c.fillStyle='#ffdf94';c.fillRect(w*.415,h*.70,w*.17,h*.022);c.fillStyle='#e6dfc4';c.fillRect(w*.43,h*.315,w*.14,h*.075);c.fillStyle='#22332e';c.font=`bold ${Math.round(h*.07)}px sans-serif`;c.textAlign='center';c.fillText(plate,w*.5,h*.377);c.textAlign='left';
};
const bedPicture=(c,w,h)=>{
  c.fillStyle='#c6cbb6';c.fillRect(0,0,w,h);c.fillStyle='#98a08d';c.fillRect(0,h*.62,w,h*.38);c.fillStyle='#4a5148';c.fillRect(w*.16,h*.30,w*.03,h*.46);c.fillRect(w*.80,h*.40,w*.03,h*.36);c.fillStyle='#e6e4d2';c.fillRect(w*.19,h*.50,w*.61,h*.12);c.fillStyle='#d3d2be';c.beginPath();c.ellipse(w*.28,h*.48,w*.08,h*.05,0,0,7);c.fill();c.fillStyle='#7a8073';c.fillRect(w*.19,h*.62,w*.61,h*.03);
};

// ---- the rooms, by the id of the wing -----------------------------------------------------------------------
const ROOMS={
  ...upperMoments({piece,glow,lit,ramp,swell}),
  ...eighthMoments({piece,glow,lit,ramp,swell},S),
  ...passageMoments({piece,glow,lit,ramp,swell},S),
  ...emergencyMoments({piece,glow,lit,ramp,swell},S),
  ...playMoments({piece,glow,lit,ramp,swell},S),
  ...radiologyMoments({piece,glow,lit,ramp,swell},S),
  ...northMoments({piece,glow,lit,ramp,swell},S),
  ...mealMoments({piece,glow,lit,swell},S),
  ...mailMoments({piece,ramp,swell},S),
  ...meetingMoments({piece,glow,lit,ramp,swell,bedPicture},S),
  '1f_shop'(w,m){
    const door=piece(w.group,'oven',s=>{s.of('metal');s.box(0,0,0,.31,.225,.012,0x2b3230);s.of('rubber');s.box(-.02,0,.007,.24,.17,.004,0x0f1413);s.of('metal');s.box(.13,0,.016,.014,.20,.018,0xa9b1ab);s.of();},15.942,1.165,13.575,-H);
    const light=glow(w.group,'oven',128,72,c=>{const g=c.createRadialGradient(64,40,4,64,40,70);g?.addColorStop?.(0,'#ffe2a0');g?.addColorStop?.(1,'#7a4a1c');c.fillStyle=g||'#d9a050';c.fillRect(0,0,128,72);c.fillStyle='#4a2f18';c.beginPath();c.ellipse(64,54,34,7,0,0,7);c.fill();c.fillStyle='#c9c4ae';c.beginPath();c.ellipse(64,50,26,8,0,0,7);c.fill();},.23,.16,15.930,1.165,13.555,-H);
    m.add(door,{id:'SHOP_OVEN',label:'按一下微波爐',long:4.6,hold:2,when:3.0,say:['微波爐叮了一聲。盤子上貼著 409，沒有寫是誰的。','又熱了一次。這盤飯，今晚沒有人來拿。'],sound:(s,p)=>{S.motorSound(s,p,2.8);S.bellSound(s,p,1320,1.4);},play:t=>lit(light,swell(t,.05,.2,3.9,4.5))});
  },
  '1f_kitchen'(w,m){
    for(const [i,x] of [21.35,22.05,22.75,24.35].entries()){const tray=piece(w.group,'tray-named',A.mealTray,x,.872,12.35);tray.userData.moves=i<0;}
    const tray=piece(w.group,'tray-blank',s=>A.mealTray(s,false),25.35,.872,12.35),button=piece(w.group,'line-button',s=>{s.of('metal');s.rounded(0,0,0,.36,.24,.06,.015,0x59645d);s.of('paint');s.cylinder(-.08,0,.035,.05,.05,.02,0x4c6b45,H);s.cylinder(.08,0,.035,.05,.05,.02,0x8d2f2b,H);s.of('plain');s.box(0,.088,.032,.22,.03,.002,0xc4bda6);s.of();},21.6,.80,12.93);
    m.add(button,{id:'KITCHEN_LINE',label:'按一下輸送台的鈕',long:9,hold:4,when:1.6,say:['三十二份都有名條。第三十三份自己滑出來，夾子是空的。','又是那一份。沒有名字，飯還是熱的。'],sound:(s,p)=>{S.clickSound(s,p);S.slideSound(s,p,2.6);},play:t=>{tray.position.x=25.35-1.8*(ramp(t,.4,3)-ramp(t,6.6,8.8));}});
  },
  '1f_prayer'(w,m){
    const bowl=piece(w.group,'bowl',s=>{s.of('cloth');s.cylinder(0,.022,0,.125,.135,.044,0x66352c,0,0,20);s.of('metal');s.lathe(0,.044,0,[[.04,0],[.105,.03],[.130,.10],[.125,.145],[.117,.145],[.118,.097],[.085,.032],[0,.018]],0x9c8450,undefined,26);s.of('wood');s.box(.20,.02,.05,.20,.020,.020,0x4a3528,0,.4);s.of();},1.3,.982,10.32,H);
    const flame=glow(w.group,'flame',64,96,c=>{const g=c.createRadialGradient(32,60,3,32,56,40);g?.addColorStop?.(0,'rgba(255,236,176,1)');g?.addColorStop?.(.35,'rgba(255,176,78,.75)');g?.addColorStop?.(1,'rgba(255,140,40,0)');c.fillStyle=g||'rgba(255,176,78,.5)';c.fillRect(0,0,64,96);},.20,.30,3.7,.80,9.22);
    m.add(bowl,{id:'PRAYER_BOWL',label:'輕輕敲一下磬',long:5.2,hold:2,when:1.2,say:['聲音很長。沒有名字的那盞燈，晃了一下。','我站到聲音停。那盞燈還亮著。'],sound:(s,p)=>S.bellSound(s,p,523,4.6),play:t=>{lit(flame,swell(t,.9,1.6,3.4,5)*(.75+.25*Math.sin(t*9)));flame.position.x=3.7+.015*Math.sin(t*7)*swell(t,.9,1.6,3.4,5);}});
  },
  '1f_musalla'(w,m){
    const rack=w.group.getObjectByName('Wing_ShoeRack'),pair=piece(w.group,'shoes',A.shoes,-18.55,0,8.93,P);
    m.add(rack,{id:'MUSALLA_SHOES',label:'把鞋脫下來，放上架',label2:'把鞋穿回去',long:2.2,hold:2.2,say:['我把鞋放上架。地毯比走廊暖，也安靜。','我把鞋穿好，把架子扶正。'],sound:(s,p)=>S.knockSound(s,p,[.9,1.0],120),
      play:(t,n)=>{const on=n%2===1,u=n?ramp(t,.1,1.4):0,k=on?u:1-u;pair.visible=n>0&&(on||t<2.1);pair.position.set(-18.55-.18*k,.004+.378*k+.16*Math.sin(P*k),8.93-.51*k);}});
    const basin=w.group.getObjectByName('Wing_FootBasin'),water=piece(w.group,'water',s=>{s.of('lamp');s.cylinder(0,-.24,0,.010,.007,.48,0x8fb0b2,0,0,8);s.of();},-16.43,.70,9.0);
    m.add(basin,{id:'MUSALLA_WATER',label:'開水，把手洗乾淨',long:3.2,hold:1.4,say:['水是溫的。我把手洗乾淨，把水關緊。'],sound:(s,p)=>S.waterSound(s,p,{alone:true}),play:t=>{const k=swell(t,.05,.3,2.6,3);water.visible=k>.02;water.scale.set(k,Math.max(.02,ramp(t,.05,.3)),k);}});
  },
  '1f_records'(w,m){
    const shelf=near(w,'RecordsShelf',-20.35,-3.3);if(!shelf)return;const home=shelf.position.z;
    m.add(shelf,{id:'RECORDS_SHELF',label:'轉一下密集櫃的手輪',long:6.5,hold:3,when:1.7,say:['櫃子自己滑開一掌寬，停在 0217 那一格。那一格是空的。','同一格。灰塵上有個四方的印子，病歷被抽走了。'],sound:(s,p)=>S.slideSound(s,p,1.6),play:t=>{shelf.position.z=home-.17*(ramp(t,.1,1.7)-ramp(t,4.8,6.4));}});
  },
  '1f_depot'(w,m){
    const [x,z]=DEPOT_RACK,box=piece(w.group,'depot-box',s=>{ARCHIVE_BOX(s,0,0,0,2);s.of();},x+.40,1.072,z);
    m.add(box,{id:'DEPOT_BOX',label:'把凸出來的紙盒推回去',long:5.4,hold:2.6,when:1.8,say:['盒子自己又滑出半截。標籤寫「不詳」，裡面是空的。','推回去，又滑出來。標籤朝著我：「不詳，一本，已調出」。'],sound:(s,p)=>S.slideSound(s,p,1.5),play:t=>{box.position.z=z+.05-.05*ramp(t,0,.5)+.21*(ramp(t,.9,1.9)-ramp(t,4.2,5.3))+.05*ramp(t,4.2,5.3);}});
  },
  '1f_clinics'(w,m){
    const cart=w.group.getObjectByName('Wing_Tracer'),{x,z}=cart.position,strip=piece(w.group,'tracer-strip',s=>{s.of('plain');s.box(0,-.17,0,.064,.34,.0016,0xd8c9b4);for(let i=0;i<8;i++)s.box(0,-.02-i*.042,.0012,.060,.001,.0004,0xa8685c);s.box(.004,-.17,.0014,.0024,.33,.0004,0x26302d);s.box(-.018,-.30,.0014,.016,.030,.0004,0x26302d);s.of();},x+.10,.885,z+.178);
    m.add(cart,{id:'TRACER_02',label:'按一下心電圖機',long:7,hold:3.2,when:2.4,say:['紙自己走出來，一條平線。印姓名的地方是空白。','又走了一段。線動了四下，停住，再動九下。'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,3);},play:t=>{const k=ramp(t,.3,3.2)-ramp(t,5.6,6.9);strip.visible=k>.01;strip.scale.y=Math.max(.02,k);}});
  },
  '1f_clinics_east'(w,m){
    const stand=w.group.getObjectByName('Wing_Skeleton'),{x,z}=stand.position,yaw=stand.rotation.y,frame=new THREE.Group();frame.name='Moment_Skeleton';frame.position.set(x,0,z);frame.rotation.y=yaw;w.group.add(frame);
    const head=piece(frame,'skull',skull,0,1.535,-.01),arm=piece(frame,'bone-arm',boneArm,-.175,1.425,.01);
    m.add(stand,{id:'SKELETON_04',label:'碰一下骨架的手',long:6,hold:2,when:1.4,say:['手臂晃了幾下。頭轉過來，像在等我先說名字。','它的頭又轉過來。胸前的吊牌只寫：不詳。'],sound:(s,p)=>S.knockSound(s,p,[.1,.32,.5,.72,.9],820),
      play:t=>{const swing=.42*Math.sin(t*5.2)*(1-ramp(t,.2,3.6))*ramp(t,0,.12);arm.rotation.x=swing;head.rotation.y=.75*(ramp(t,.5,1.8)-ramp(t,4.4,5.8));}});
  },
  '3f_library'(w,m){
    const catalog=w.group.getObjectByName('Wing_card-catalog'),drawer=piece(catalog,'card-drawer',s=>{s.of('wood');s.box(0,0,0,.21,.15,.018,0x8a6d4b);s.box(0,-.055,-.17,.18,.012,.32,0x76543b);for(const e of [-1,1])s.box(e*.09,-.01,-.17,.010,.10,.32,0x76543b);s.of('metal');s.box(0,-.03,.014,.04,.016,.022,0x9c8450);s.of('plain');s.box(0,.028,.010,.09,.035,.004,0xc4bda6);for(let i=0;i<9;i++)s.box(0,.012,-.05-i*.028,.16,.10,.004,i===6?0x7d3b31:0xc4bda6);s.of();},-.24,.80,.24),home=drawer.position.z;
    m.add(catalog,{id:'LIBRARY_DRAWER',label:'拉一下目錄櫃的抽屜',long:5.5,hold:2.5,when:1.2,say:['抽屜自己滑出來，停在「不詳」。後面一張卡都沒有。','還是「不詳」。那張紅卡的邊角被翻得很舊。'],sound:(s,p)=>S.slideSound(s,p,.9),play:t=>{drawer.position.z=home+.30*(ramp(t,.1,1)-ramp(t,4.2,5.4));}});
  },
  '3f_reading'(w,m){
    const stand=w.group.getObjectByName('Wing_BookStand'),book=new THREE.Group();book.name='Moment_BookPlace';book.position.y=1.055;book.rotation.x=.32;stand.add(book);
    piece(book,'book-back',s=>{s.of('cloth');s.box(.15,.006,0,.30,.012,.40,0x5a2f2a);s.of('plain');s.box(.145,.026,0,.28,.028,.375,0xd8ccaa);for(let i=0;i<11;i++)s.box(.15,.0405,-.13+i*.026,.20-.05*(i%4===3),.0008,.005,0x59503f);s.box(.225,.0405,.165,.05,.0008,.012,0x59503f);s.of();},-.0,0,0);
    const cover=piece(book,'book-cover',s=>{s.of('cloth');s.box(.15,0,0,.30,.012,.40,0x5a2f2a);s.box(0,0,0,.03,.014,.40,0x4a2622);s.of('plain');s.box(.145,-.012,0,.28,.014,.375,0xd8ccaa);s.of();},0,.048,0);
    const leaves=[0,1,2,3].map(i=>piece(book,'book-leaf',s=>{s.of('plain');s.box(.142,0,0,.272,.0015,.37,0xe0d6b8);for(let k=0;k<11;k++)for(const e of [-1,1])s.box(.145,e*.0012,-.13+k*.026,.20-.05*(k%3===2),.0006,.005,0x6b614c);s.of();},0,.044+i*.0006,0));
    m.add(stand,{id:'READING_BOOK',label:'碰一下架上的大書',long:13,hold:6,when:2.3,say:['書自己翻開，停在第 217 頁。借閱卡最後一格沒有名字。','同一頁。有人在空格旁邊寫：「問過了嗎？」'],sound:(s,p)=>S.pagesSound(s,p),
      play:t=>{const shut=1-ramp(t,11,12.8);cover.rotation.z=P*.985*ramp(t,.1,.8)*shut;leaves.forEach((leaf,i)=>{leaf.rotation.z=P*(.975-.012*i)*ramp(t,.55+i*.32,1.15+i*.32)*shut;leaf.position.y=.044+.0008*i;});}});
    const reader=w.group.getObjectByName('Wing_FilmReader'),film=glow(reader,'film-strip',512,384,c=>{bedPicture(c,512,384);c.fillStyle='rgba(20,30,28,.28)';c.fillRect(0,0,512,384);c.fillStyle='#22302c';c.fillRect(0,0,512,46);c.fillStyle='#d9d6c0';c.font='bold 30px sans-serif';c.fillText('十月十二日　四樓',20,34);c.strokeStyle='#7a3a2c';c.lineWidth=5;c.strokeRect(392,128,84,54);},.50,.40,0,1.12,-.13);
    m.add(reader,{id:'READING_FILM',label:'搖一下縮微膠卷',long:7,hold:4,when:2.4,say:['膠卷自己往前跑，停在十月十二日。照片裡的床沒有號碼。','床頭的號碼框是空的。拍照的人也看見了，沒有寫。'],sound:(s,p)=>{S.motorSound(s,p,2.2);S.clickSound(s,p);},play:t=>{lit(film,swell(t,.1,.3,6.3,6.9)*(t<2.2?.55+.35*Math.sin(t*40):1));film.position.y=1.12+(t<2.2&&t>0?.012*Math.sin(t*31):0);}});
  },
  '4f_therapy'(w,m){
    const ball=piece(w.group,'gym-ball',s=>{s.of('rubber');s.oval(0,0,0,.27,.27,.27,0x3f6473);s.ring(0,0,0,.269,.004,0x2c4a57);s.ring(0,0,0,.269,.004,0x2c4a57,0,H);s.of();},18.5,.27,-6.75);
    m.add(ball,{id:'THERAPY_BALL',label:'推一下復健球',long:6.4,hold:3.2,when:3.4,say:['球滾到牆邊，停了一會兒，又自己滾回我腳邊。','又滾回來。推它的力氣，跟我用的一樣。'],sound:(s,p)=>S.ballSound(s,p,[0,2.3,2.5]),play:t=>{const u=ramp(t,.05,2.4)-ramp(t,3.3,6.2);ball.position.x=18.5-4.4*u;ball.rotation.z=4.4*u/.27;}});
  },
  '4f_pt'(w,m){
    const button=piece(w.group,'mat-button',s=>{s.of('metal');s.rounded(0,.02,0,.36,.14,.24,.02,0x59645d);s.of('paint');s.cylinder(0,.10,.02,.06,.06,.03,0x4c6b45);s.of('plain');s.box(0,.03,.122,.24,.05,.002,0xc4bda6);s.of();},24.19,.97,-4.89,0);
    const foot=c=>{c.fillStyle='#bfe8c4';c.beginPath();c.ellipse(40,94,21,31,0,0,7);c.fill();c.beginPath();c.ellipse(43,42,27,31,0,0,7);c.fill();c.fillRect(27,40,26,56);for(let i=0;i<5;i++){c.beginPath();c.arc(17+i*12,14-(i===2?4:0)-(i===1||i===3?2:0)+(i===0?-3:0)+i*1.2,i===0?9:6.5,0,7);c.fill();}};
    const steps=Array.from({length:7},(_,i)=>{const mesh=glow(w.group,'bare-foot',80,136,foot,.16,.35,24.55+(i%2?.13:-.13),.021,1.0-i*.80,0,-H);mesh.scale.x=i%2?1:-1;return mesh;});
    m.add(button,{id:'GAIT_MAT',label:'打開步態踏墊',long:7.4,hold:4.2,when:3.6,say:['沒有人踩，踏墊自己亮了。光腳，七步，走到門口就停。','同樣七步。右腳比較輕，像是拖著東西。'],sound:(s,p)=>S.knockSound(s,p,[.6,1.1,1.6,2.1,2.6,3.1,3.6],70),play:t=>steps.forEach((mesh,i)=>lit(mesh,swell(t,.55+i*.5,.7+i*.5,5.2+i*.12,6.4+i*.12)*(i%2?.75:1)))});
  },
  '4f_ot'(w,m){
    const tray=w.group.getObjectByName('Wing_SandTray');
    const figures=['0','2','1','7'].map((n,i)=>glow(w.group,'sand-'+n,96,144,c=>{c.lineCap='round';c.font='bold 124px serif';c.textAlign='center';c.fillStyle='rgba(74,58,34,.55)';c.fillText(n,50,116);c.fillStyle='rgba(58,44,24,.85)';c.fillText(n,48,113);c.textAlign='left';},.20,.30,14.2,.8335,-11.2+.36-i*.24,H,-H));
    m.add(tray,{id:'OT_SAND',label:'把練字的沙盤抹平',long:8,hold:4.4,when:3.0,say:['沙上自己凹出四個數字：0217。沒有人教他寫名字。','我抹平，它又寫了一次。寫到最後一筆，停很久。'],sound:(s,p)=>S.slideSound(s,p,.5),play:t=>figures.forEach((mesh,i)=>lit(mesh,swell(t,.9+i*.6,1.5+i*.6,6.2,7.8)))});
  },
  '4f_pantry'(w,m){
    // The lift the meals come up in.
    const panel=piece(w.group,'lift-panel',s=>{s.of('metal');s.box(0,0,0,.22,.52,.05,0x59645d);s.of('rubber');s.cylinder(0,-.16,.03,.034,.034,.02,0x1b201e,H);s.of('plain');for(let i=0;i<4;i++)s.box(0,-.05+i*.08,.027,.10,.06,.002,0x1b2422);s.of();},8.45,1.34,9.55,H);
    const lamps=['1','2','3','4'].map((n,i)=>glow(w.group,'lift-'+n,64,40,c=>{c.fillStyle='#20120a';c.fillRect(0,0,64,40);c.fillStyle='#ffb45e';c.font='bold 34px sans-serif';c.textAlign='center';c.fillText(n,32,32);c.textAlign='left';},.10,.06,8.4795,1.29+i*.08,9.55,H));
    m.add(panel,{id:'PANTRY_LIFT',label:'按一下送餐貨梯',long:7,hold:4.6,when:4.0,say:['燈從 1 走到 4，停住。門沒有開，裡面有碗在碰。','又上來一次。門縫飄出飯的味道。'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,3.8);S.bellSound(s,p,990,1.2);},play:t=>lamps.forEach((lamp,i)=>lit(lamp,i<3?swell(t,.3+i*1.1,.4+i*1.1,1.3+i*1.1,1.4+i*1.1):swell(t,3.6,3.7,6.2,6.8)))});
    const door=piece(w.group,'fridge-door',fridgeDoor,19.20,.80,2.745);
    m.add(door,{id:'PANTRY_FRIDGE',label:'打開員工冰箱',long:6.4,hold:3,when:1.6,say:['八個便當盒，七個有名條。沒有名字的那盒，摸起來還是溫的。','又打開一次。那一盒轉了個方向，像有人拿起來過。'],sound:(s,p)=>{S.glideSound(s,p);S.motorSound(s,p,4.2);},play:t=>{door.rotation.y=-1.75*(ramp(t,.1,1.3)-ramp(t,4.9,6.2));}});
  },
  '4f_speech'(w,m){
    const machine=piece(w.group,'recorder',recorder,29.98,.746,-16.80),reels=[-.115,.115].map(x=>piece(machine,'reel',reel,x,.168,-.06));
    const red=glow(w.group,'recording',48,48,c=>{const g=c.createRadialGradient(24,24,2,24,24,23);g?.addColorStop?.(0,'rgba(255,120,84,1)');g?.addColorStop?.(.4,'rgba(230,60,40,.8)');g?.addColorStop?.(1,'rgba(200,30,20,0)');c.fillStyle=g||'rgba(230,60,40,.7)';c.fillRect(0,0,48,48);},.05,.05,30.19,.930,-16.62,0,-H);
    m.add(machine,{id:'SPEECH_TAPE',label:'按下錄音機',long:10,hold:4,when:4.4,say:['帶子裡有人慢慢唸：杯子、鑰匙、椅子。問到名字，沒有聲音。','又放一次。最後那一句換了：「你還沒有告訴我，你叫什麼。」'],sound:(s,p)=>{S.clickSound(s,p);S.staticSound(s,p,8.6);S.knockSound(s,p,[1.4,2.4,3.4],160);},
      play:t=>{const run=ramp(t,.1,.7)*(1-ramp(t,8.9,9.6)),turn=t<=0||t>=10?0:2.2*t;for(const [i,r] of reels.entries())r.rotation.y=-turn*(i?1:.86);lit(red,run);}});
    // The box the cards are kept in; the last one stands up by itself.
    const box=piece(w.group,'card-box',s=>{s.of('wood');s.box(0,.012,0,.30,.016,.22,0x76543b);for(const e of [-1,1]){s.box(e*.146,.045,0,.010,.080,.22,0x8a6d4b);s.box(0,.045,e*.106,.30,.080,.010,0x8a6d4b);}s.of('plain');for(let i=0;i<14;i++)s.box(-.118+i*.018,.066,0,.004,.095+.006*(i%3),.176,i%5===4?0xb9a87e:0xe2dcc6,.10);s.of();},26.12,.515,-12.86,.35);
    const card=piece(w.group,'card-stock',s=>{s.of('plain');s.box(0,0,0,.170,.221,.004,0xe0d8bd);s.of();},26.12,.60,-12.86),front=glow(card,'card-person',200,260,drawPerson,.166,.216,0,0,.0026);front.material.color.setHex(0xc9c2ae);
    m.add(box,{id:'SPEECH_CARDS',label:'翻一翻那盒圖卡',long:7,hold:3.4,when:2.0,say:['杯子、鑰匙、鞋子，都有字。最後一張是一個人，底下空白。','又是那一張。臉畫得很仔細，沒有人寫過他叫什麼。'],sound:(s,p)=>S.pagesSound(s,p),
      play:t=>{const u=ramp(t,.4,1.8)*(1-ramp(t,5.6,6.8));card.visible=u>.02;lit(front,u>.02?1:0);card.position.y=.60+.33*u;card.rotation.y=-H-P*2*(1-ramp(t,.4,2.0));}});
  },
  '2f_critical'(w,m){
    // The bed is empty and nothing is plugged into anybody. It counts all the same.
    const set=w.group.getObjectByName('Critical_EmptyMonitor');if(!set)return;
    const beats=[.8,1.3,1.8,2.3,3.7,4.15,4.6,5.05,5.5,5.95,6.4,6.85,7.3],pulse=glow(w.group,'critical-pulse',256,160,c=>{c.fillStyle='#07130f';c.fillRect(0,0,256,160);c.strokeStyle='#a6f7ba';c.lineWidth=5;c.beginPath();for(const [x,y] of [[8,92],[78,92],[92,78],[104,120],[122,18],[140,138],[152,92],[176,80],[196,92],[248,92]])c.lineTo(x,y);c.stroke();},.29,.19,21.04,1.41,-7.50+.149);
    m.add(set,{id:'CRITICAL_MONITOR',label:'看 21 床的監視器',long:9.2,hold:4.6,when:3.0,say:['床是空的，線也沒有接人。螢幕上還有心跳：四下，停，九下。','又是四下，停，九下。床尾的板子寫 0217，姓名空著。'],sound:(s,p)=>S.beatSound(s,p,beats),
      play:t=>{let k=0;for(const at of beats)if(t>=at)k=Math.max(k,Math.exp(-(t-at)*5.5));lit(pulse,t>0&&t<9?.12+.88*k:0);}});
  },
  '8f_garden'(w,m){
    const valve=w.group.getObjectByName('Wing_WaterValve'),heads=GARDEN.heads;
    const fans=heads.map(([x,z])=>piece(w.group,'spray',s=>{s.of('lamp');for(let i=0;i<12;i++){const a=i*.5236,r=.95+.25*((i*7)%5)/5,p=[];for(let k=0;k<=5;k++){const u=k/5;p.push([Math.cos(a)*r*u,.02+1.05*u*(1.25-u)*1.6-.02*u,Math.sin(a)*r*u]);}s.tube(p,.0068,0x9fb8bc,5);}s.of();},x,.27,z));
    const wet=glow(w.group,'dry-shape',512,512,c=>{
      const g=c.createRadialGradient(256,256,60,256,256,254);g?.addColorStop?.(0,'rgba(6,10,12,.88)');g?.addColorStop?.(.72,'rgba(6,10,12,.80)');g?.addColorStop?.(1,'rgba(8,14,16,0)');c.fillStyle=g||'rgba(8,14,16,.6)';c.fillRect(0,0,512,512);
      // Somebody lay there on his side a little, one arm drawn in: what he covered stayed dry.
      c.globalCompositeOperation='destination-out';c.lineCap=c.lineJoin='round';
      const limb=(points,wide)=>{c.lineWidth=wide;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
      for(let k=0;k<8;k++){
        const w=1.34-.07*k;c.strokeStyle=c.fillStyle='rgba(0,0,0,.26)';c.beginPath();c.ellipse(263,118,19*w,24*w,.25,0,7);c.fill();
        limb([[258,146],[254,176]],20*w);limb([[250,184],[250,232],[256,280]],60*w);limb([[226,182],[196,226],[212,276]],19*w);limb([[276,184],[306,214],[288,246]],19*w);
        limb([[246,284],[232,350],[240,418]],26*w);limb([[266,284],[288,340],[270,404]],26*w);
      }
      c.globalCompositeOperation='source-over';
    },2.9,2.9,-17.95,.048,7.2,P,-H);
    m.add(valve,{id:'GARDEN_VALVE',label:'轉一下花園的水閥',long:16,hold:7,when:4.4,say:['水停了。石板上有一塊沒有濕，是一個人躺著的形狀。','同一個地方，又乾了一塊。我繞過去，沒有踩。'],sound:(s,p)=>S.spraySound(s,p,3.6),
      play:t=>{const k=swell(t,.3,1,3.5,4.2);fans.forEach((fan,i)=>{fan.visible=k>.02;fan.scale.set(.4+.6*k,Math.max(.02,k),.4+.6*k);fan.rotation.y=t*1.5+i*2;});lit(wet,swell(t,1.2,4,12,15.8));}});
    // It opens one night in the year, and only at night.
    const plant=near(w,'Wing_over_Cereus',...GARDEN.flower);if(!plant)return;
    const bud=new THREE.Group();bud.name='Moment_cereus';bud.position.set(.27,1.24,.17);bud.rotation.set(1.02,.85,0,'YXZ');plant.add(bud);
    const rings=flowerRings();for(const [ring] of rings){ring.position.set(0,.045,0);bud.add(ring);}
    piece(bud,'cereus-calyx',s=>{s.of('leaf');s.tube([[-.16,-.10,-.06],[-.08,-.13,-.02],[0,-.06,0],[0,.03,0]],.013,0x8a6656,7);s.oval(0,.045,0,.026,.040,.026,0x9a7462);s.of('plain');for(let i=0;i<9;i++){const a=i*2.4;s.cylinder(Math.sin(a)*.020,.115,Math.cos(a)*.020,.0035,.0020,.09,0xd8cf96,.22*Math.cos(a),-.22*Math.sin(a),5);}s.of();},0,0,0);
    const breath=glow(bud,'cereus-breath',128,128,c=>{const g=c.createRadialGradient(64,64,4,64,64,62);g?.addColorStop?.(0,'rgba(244,238,214,.42)');g?.addColorStop?.(1,'rgba(244,238,214,0)');c.fillStyle=g||'rgba(244,238,214,.2)';c.fillRect(0,0,128,128);},.62,.62,0,.13,0,0,-H);
    m.add(plant,{id:'GARDEN_CEREUS',label:'碰一下曇花的花苞',long:15,hold:8,when:4.6,say:['花開了，很香。掛牌上寫著四樓 409，認養人那一格是空的。','又開了一次。一株花一年只開一夜，它不記得已經開過。'],sound:(s,p)=>S.slideSound(s,p,.9),
      play:t=>{rings.forEach(([ring,size],i)=>{const k=swell(t,.5+.55*i,4.6+.5*i,11.2,14.6),wide=size*(.13+.87*k);ring.scale.set(wide,size*(1.10-.34*k),wide);});lit(breath,.8*swell(t,3,5.5,10.5,13.5));}});
  },
  'bridge_lookout'(w,m){
    const table=w.group.getObjectByName('Wing_lookout-table');if(!table)return;
    const lamps=Array.from({length:6},(_,i)=>{const k=-.5+i*.2,mesh=piece(w.group,'map-lamp-'+(i===5?'red':'warm'),s=>{s.of('lamp');s.oval(0,0,0,.020,.016,.020,i===5?0xd8452a:0xf0c668);s.of();},32.7-k,1.018-.04,6.72-.20);mesh.visible=false;return mesh;});
    m.add(table,{id:'LOOKOUT_LAMPS',label:'按亮說明台上的燈',long:7,hold:4,when:3.2,say:['燈從一樓亮到八樓。最後那顆沒有標名字，一直閃。','沒有名字的那顆，在四樓最邊邊。'],sound:(s,p)=>S.knockSound(s,p,[.3,.8,1.3,1.8,2.3,2.8],620),play:t=>lamps.forEach((lamp,i)=>{lamp.visible=t>.3+i*.5&&t<6.4&&(i<5||Math.sin(t*7)>-.2);})});
  },
  's1_salon'(w,m){
    // The middle chair: it comes round from the mirror, and the sheet over it fills as if somebody sat there.
    const x=86.35,z=5.45,seat=piece(w.group,'salon-seat',chairSeat(),x,0,z,H);
    // Shoulders, a chest, a lap: a grown man under a cutting sheet, and no head.
    const cape=piece(w.group,'salon-cape',s=>{
      const c=0xb0b3a4,d=0xa2a698;s.of('cloth');s.block(0,.86,-.03,.44,.36,.24,.095,c,-.08);for(const q of [-1,1]){s.oval(q*.185,.985,-.045,.095,.085,.098,c);s.oval(q*.255,.86,.01,.070,.150,.085,d);s.oval(q*.225,.735,.12,.075,.062,.165,c);}
      s.oval(0,1.035,-.05,.135,.050,.090,c);for(const q of [-.118,.118])s.block(q,.690,.13,.225,.14,.40,.062,c,.05);
      s.drape(0,.70,.315,.50,.34,4,.026,c,1.12);for(const q of [-1,1])s.drape(q*.262,.80,.06,.40,.44,3,.022,d,1.08,H);s.of('rubber');s.oval(0,1.080,-.05,.062,.010,.058,0x23211e);s.of();},x,0,z,H);
    const band=piece(w.group,'salon-band',s=>{s.of('plain');s.ring(0,0,0,.062,.0085,0xd2d1c5,H,0,5);s.box(0,.0,.064,.062,.026,.004,0xe0dccb);s.box(0,.004,.0665,.046,.004,.001,0x3a3a34);},x-.06,1.075,z,H);
    const cut=piece(w.group,'salon-cut',cuttings(.20,.17,22,11),x-.62,.002,z+.05);
    m.add(seat,{id:'SALON_CHAIR',label:'把理髮椅轉回去',long:11,hold:6,when:3.4,say:['椅子自己轉過來。圍巾鼓起一個人的肩膀，地上多了一撮頭髮。','又轉過來了。圍巾的領口別著一條手圈，名字那一格是空的。'],sound:(s,p)=>{S.chairSound(s,p);S.motorSound(s,p,3.4);},
      play:(t,n)=>{
        const turn=swell(t,.3,2.6,8.4,10.7),full=swell(t,2.2,3.6,7.2,8.4),yaw=H-P*.86*turn;seat.rotation.y=cape.rotation.y=band.rotation.y=yaw;
        cape.visible=full>.02;cape.scale.set(.80+.20*full,.64+.36*full,.80+.20*full);const odd=n%2===0&&n>0;band.visible=odd&&full>.6;band.position.set(x-Math.sin(yaw)*.05,1.082,z-Math.cos(yaw)*.05);
        cut.visible=t>3.2&&t<9.6;
      }});
  },
  's1_laundry'(w,m){
    const washer=near(w,'Wing_washer',92.18,-3.85);if(!washer)return;
    const drum=piece(w.group,'drum',s=>{s.of('rubber');s.cylinder(0,0,0,.275,.275,.012,0x141a19,H,0,28);s.of('metal');for(let i=0;i<14;i++){const a=i*.4488;s.oval(Math.cos(a)*.24,Math.sin(a)*.24,.007,.009,.009,.003,0x4a5451);}s.of('cloth');s.rounded(-.04,-.12,.012,.34,.17,.02,.05,0xd2d1c5);s.rounded(.10,-.04,.014,.16,.24,.02,.04,0xc6c5b8,0);s.box(-.03,-.10,.024,.012,.15,.004,0x8c9088,.3);for(let i=0;i<3;i++)s.oval(-.01+i*.006,-.05-i*.045,.026,.008,.008,.004,0x59625c);s.box(.09,-.02,.026,.07,.05,.004,0xb0b3a4,.1);s.of();},91.698,.86,-3.85,-H);
    m.add(washer,{id:'LAUNDRY_DRUM',label:'敲一下洗衣機的圓窗',long:5.4,hold:2.4,when:3.0,say:['滾筒自己轉了兩圈才停。裡面是一件白袍，沒有名牌。','那件白袍翻過來了。口袋裡有四下敲擊的聲音。'],sound:(s,p)=>S.motorSound(s,p,3.4),play:t=>{drum.rotation.z=P*4*ramp(t,.2,3.4);}});
    // The chute: something is sent down from the wards.
    const root=new THREE.Group();root.position.set(92.36,0,5.45);root.rotation.y=-H;w.group.add(root);
    const flap=piece(root,'chute-flap',s=>{s.of('metal');s.box(0,-.245,0,.57,.48,.016,0x7d8883);s.box(0,-.245,.010,.47,.38,.006,0x8d958e);s.tube([[-.11,-.42,.012],[-.11,-.42,.045],[.11,-.42,.045],[.11,-.42,.012]],.010,0xa9b1ab,8,.2);s.cylinder(0,0,0,.014,.014,.60,0x59625c,0,H);s.of();},0,1.385,.150);
    const bundle=piece(root,'chute-bundle',s=>{s.of('cloth');s.rounded(0,0,0,.40,.20,.30,.075,0xd2d1c5);s.rounded(.05,.07,.02,.26,.14,.22,.06,0xb0b3a4);s.box(-.05,.0,.152,.05,.21,.006,0x8c9088,.12);s.of('plain');s.box(.09,.02,.154,.10,.045,.004,0xd8ccaa,.1);s.box(.09,.02,.157,.06,.008,.001,0x7a3328,.1);s.of();},0,1.1,-.10);
    m.add(flap,{id:'LAUNDRY_CHUTE',label:'打開布巾滑道',long:7.4,hold:3.2,when:2.2,say:['五樓丟了一包下來。布條上寫名字的地方，寫著「不詳」。','又一包，很輕。裡面只有一條手圈，沒有寫字。'],sound:(s,p)=>{S.clickSound(s,p);S.knockSound(s,p,[.9,1.1,1.3,1.75],150);},
      play:t=>{flap.rotation.x=-1.15*swell(t,.15,.7,6.2,6.9);const fall=ramp(t,1.2,1.75);bundle.visible=t>.9&&t<6.0;bundle.position.set(0,1.12-.38*fall*fall,-.10+.30*Math.min(1,fall*1.6));bundle.rotation.x=.7*fall;}});
  },
  's1_court'(w,m){
    const ball=piece(w.group,'court-ball',A.basketball,66.3,.13,13.4),score=glow(w.group,'score',512,208,c=>{c.fillStyle='#120b08';c.fillRect(0,0,512,208);c.fillStyle='#ff7a4c';c.font='bold 170px monospace';c.textAlign='center';c.fillText('02',126,164);c.fillText('17',386,164);c.fillRect(248,66,16,16);c.fillRect(248,120,16,16);c.textAlign='left';},2.3,.93,70.9,3.7,8.172);
    m.add(ball,{id:'COURT_BALL',label:'把球推出去',long:9.4,hold:7.4,when:5.6,say:['球滾進暗的那頭，停一下，又滾回來。記分板亮了：02、17。','又滾回來了。那一頭沒有人，記分板還是 02、17。'],sound:(s,p)=>S.ballSound(s,p,[0,.5,.85,1.1,1.3,5.3]),play:t=>{const u=ramp(t,.05,3)-ramp(t,3.8,6.6);ball.position.x=66.3+10.6*u;ball.position.y=.13+(t<1.5?Math.abs(Math.sin(t*P/.5))*.26*Math.max(0,1-t/1.5):0);ball.rotation.z=-10.6*u/.12;lit(score,swell(t,5.3,5.5,8.4,9.2));}});
    // Whoever comes in: somebody bounces it three times, right where he is looking, and throws it at his face. It is still
    // aimed while it flies, so that it finds him when he walks on. Then it falls before his feet, rolls a little way and
    // stays there. Out of the hall and in again, and it is thrown again. Where nothing may fly at anybody it rolls up to him.
    const V=THREE.Vector3,SIZE=.12,AREA=[62.5,8.35,79.8,21.5],THROW=1.02,HIT=1.52,second=piece(w.group,'court-ball-2',A.basketball,71,SIZE,15);let run=null;second.visible=false;
    const edge=(p,d)=>Math.min(d.x>.01?(AREA[2]-p.x)/d.x:d.x<-.01?(AREA[0]-p.x)/d.x:99,d.z>.01?(AREA[3]-p.z)/d.z:d.z<-.01?(AREA[1]-p.z)/d.z:99);
    const bodies=m.zone.colliders.filter(b=>b?.isBox3&&!b.isEmpty()&&b.min.y<.25),clear=p=>{const q=w.group.localToWorld(p.clone().setY(SIZE));return p.x>AREA[0]&&p.x<AREA[2]&&p.z>AREA[1]&&p.z<AREA[3]&&!bodies.some(b=>b.distanceToPoint(q)<SIZE+.03);};
    const ahead=(from,far,aside=0)=>from.clone().addScaledVector(run.way,far).addScaledVector(run.side,aside).setY(SIZE);
    const begin=(eye,n,look)=>{
      const middle=new V(71.1-eye.x,0,15-eye.z).normalize();let way=look?.lengthSq()>.5?look.clone().setY(0).normalize():middle;if(edge(eye,way)<4)way=middle;
      run={way,side:new V(-way.z,0,way.x),eye:eye.clone(),hit:null,gentle:m.calm};let far=Math.min(6.4,edge(eye,way)-.3);while(far>3.2&&!clear(ahead(eye,far)))far-=.2;run.hand=ahead(eye,far).setY(1.17);
    };
    const settle=()=>{ // where it comes to lie: before him, a little to one side, on free floor
      run.hit=run.eye.clone();const spots=[[3.4,.8],[3.4,-.8],[2.8,.6],[2.8,-.6],[2.4,0],[2.0,.7],[2.0,-.7],[1.5,0]].map(([a,b])=>ahead(run.hit,a,b));run.rest=spots.find(clear)||spots.at(-1);
      const to=(u,y=SIZE)=>run.hit.clone().lerp(run.rest,u).setY(y);run.fall=[[.40,run.hit.clone().addScaledVector(run.way,.30).setY(1.62),to(.42),.10],[.38,to(.42),to(.62),.34],[.28,to(.62),to(.75),.17],[.18,to(.75),to(.82),.06],[2.2,to(.82),run.rest,0]];
    };
    const thrown=t=>{
      if(!run)return;const at=second.position;
      if(run.gentle){const u=1-(1-clamp(t/4.2))**2,rest=run.rest||ahead(run.eye,1.6,.5);at.copy(run.hand).setY(SIZE).lerp(rest,u);}
      else if(t<THROW)at.copy(run.hand).setY(SIZE+Math.abs(Math.cos(t*P/(THROW/3)))*(run.hand.y-SIZE));
      else if(t<HIT){const u=(t-THROW)/(HIT-THROW),face=run.eye.clone().addScaledVector(run.way,.30).setY(1.64);at.lerpVectors(run.hand,face,u);at.y+=.22*4*u*(1-u);}
      else{if(!run.hit)settle();let s=t-HIT;for(const [i,[long,p,q,h]] of run.fall.entries()){if(s>long&&i<run.fall.length-1){s-=long;continue;}const u=clamp(s/long),k=i===run.fall.length-1?1-(1-u)*(1-u):u;at.lerpVectors(p,q,k);at.y+=4*h*u*(1-u);break;}}
      const roll=run.hand.distanceTo(at)/SIZE;second.rotation.set(run.way.z*-roll*.8,0,run.way.x*roll*.8);
    };
    m.event(w,{id:'COURT_THROW',long:7.2,hold:7.2,when:1.9,scare:true,moves:true,inside:.55,again:5,say:['球從暗的那頭飛過來，砸在我臉上。那一頭沒有人。','又是那顆球。這次，我聽見有人在數：二、一、七。'],begin,
      sound:(s,p)=>{const from=w.group.localToWorld(run.hand.clone());if(run.gentle)S.ballSound(s,from,[0,.3]);else{S.ballSound(s,from,[.17,.51,.85]);S.ballSound(s,p,[HIT,HIT+.40,HIT+.78,HIT+1.06,HIT+1.24]);}},
      watch(e,eye){if(!run||run.hit||!eye)return;run.eye.copy(w.group.worldToLocal(new V(eye.x,1.7,eye.z)));if(e.t>=HIT&&!run.gentle){settle();m.jolt?.(.05);}},
      play:t=>{if(t<=0)return;second.visible=true;thrown(t);},rearm(){second.visible=false;run=null;}});
  },
  's2_lab'(w,m){
    const rotor=piece(w.group,'rotor',s=>{s.of('metal');s.cylinder(0,0,0,.115,.115,.016,0x8d958e,0,0,24);s.cylinder(0,.02,0,.02,.02,.03,0x59625c);for(let i=0;i<4;i++){const a=i*H;s.of('rubber');s.cylinder(Math.cos(a)*.078,.030,Math.sin(a)*.078,.013,.013,.055,i?0x5e2a24:0xc6c3b2,0,0,10);s.of('plain');s.cylinder(Math.cos(a)*.078,.062,Math.sin(a)*.078,.014,.014,.012,i?0x33454d:0xd8a83c,0,0,10);}s.of();},84.82,1.100,-.17),body=piece(w.group,'centrifuge',s=>{s.of('paint');s.lathe(0,0,0,[[.158,0],[.163,.02],[.163,.135],[.150,.172],[.122,.19]],0xb9b5a2,undefined,26);s.of('rubber');s.box(0,.075,.158,.13,.06,.014,0x23282a);s.of('lamp');s.box(-.03,.08,.167,.04,.018,.003,0xd8a83c);s.of('metal');s.cylinder(.035,.075,.168,.013,.013,.012,0xa9b1ab,H);s.of();},84.82,.898,-.17);
    m.add(body,{id:'LAB_ROTOR',label:'按停那台離心機',long:4.8,hold:4.8,when:2.8,say:['離心機慢慢停下來。四支管子，一支沒有姓名：0217。','又停在同一支前面。標籤寫著：無法核對。'],sound:(s,p)=>S.motorSound(s,p,3.6),play:t=>{rotor.rotation.y=-P*22*(1-Math.pow(1-clamp(t/3.8),3));}});
  },
  's2_lounge'(w,m){
    const coat=piece(w.group,'duty-coat',wetCoat,COAT.x-.18,1.79,COAT.z,-H);
    m.add(coat,{id:'DUTY_COAT',label:'摸摸晾著的白袍',long:3.6,hold:.9,when:.8,say:['白袍只濕到膝蓋。別名牌的地方有兩個小洞，名牌不在。','還是濕的。口袋裡有張捏過的紙條：「借躺十分鐘。」沒有名字。'],sound:(s,p)=>S.flutter(s,p),play:t=>{coat.rotation.z=.10*Math.sin(t*4.2)*swell(t,0,.25,.9,3.5);}});
    // The board over the desk, where whoever sleeps here is meant to write his whole name.
    // The white ball: pushed, it touches another and comes back of its own accord; the second time the black one goes too.
    const {x:px,z:pz,scale:small}=POOL,ball=.0285*small,ivory=(s,c)=>{s.of('paint');s.oval(0,0,0,ball,ball,ball,c);s.of();},[from,y]=[.72,POOL.y*small+ball],cue=piece(w.group,'pool-white',s=>ivory(s,0xe9e2ce),px,y,pz),black=piece(w.group,'pool-black',s=>ivory(s,0x171b1a),px,y,pz);
    // It stands crosswise: what is along the table is across the room.
    const lay=(o,across,along)=>{o.position.x=px+along*small;o.position.z=pz-across*small;};lay(cue,.06,from);lay(black,.06,-.62);
    const pool=w.group.getObjectByName('Wing_PoolTable');if(pool)m.add(pool,{id:'LOUNGE_POOL',label:'推一下白球',long:7.6,hold:3.6,when:3.0,say:['白球碰了一下黑球，又自己滾回來，停在原來的地方。','黑球滾到袋口停了一下，自己退回來。桌子那一頭，沒有人。'],sound:(s,p)=>S.knockSound(s,p,[.75],1500),play:(t,n)=>{
      const go=ramp(t,.05,.85),back=ramp(t,1.6,4.6);lay(cue,.06,from-(from+.555)*(go-back));cue.rotation.z=(from+.555)*(go-back)/.0285;
      const far=n%2===0&&n>0,k=ramp(t,.78,far?2.1:1.5)-ramp(t,far?3.4:2.2,far?5.8:4.4);lay(black,.06-(far?.52:0)*k,-.62-(far?.44:.16)*k);
    }});
    // The kettle on the ring that is not lit, and the water in the bath.
    const pot=piece(w.group,'suite-kettle',kettle,STOVE.x+STOVE.ring,STOVE.top,STOVE.z+.01,P-.5),lid=piece(pot,'suite-kettle-lid',kettleLid,0,.152,0);
    m.add(pot,{id:'SUITE_KETTLE',label:'看看爐子上的水壺',long:7,hold:3,when:1.6,say:['水壺自己響了起來。電磁爐沒有開，壺身是冷的。','又響了。旁邊的兩個杯子，有一個還是濕的。'],sound:(s,p)=>S.spraySound(s,p,2.6),play:t=>{const k=swell(t,.2,1.0,3.6,4.6);lid.position.y=.152+.010*k*Math.abs(Math.sin(t*17));lid.rotation.z=.10*k*Math.sin(t*23);pot.rotation.z=.012*k*Math.sin(t*31);}});
    const basin=w.group.getObjectByName('Wing_SuiteBasin');
    if(basin){const jet=piece(w.group,'suite-water',showerJet,BATH.showers[0],0,12.33,P);jet.visible=false;jet.raycast=()=>{};
      m.add(basin,{id:'SUITE_SHOWER',label:'看看洗手台的鏡子',long:7,hold:3,when:2.4,say:['蓮蓬頭自己開了，又關上。地上是乾的，毛巾是濕的。','水又響了。鏡子上的霧，有人從裡面擦過一塊。'],sound:(s,p)=>S.waterSound(s,{x:BATH.showers[0],y:1.6,z:11.9}),play:t=>{jet.visible=t>.3&&t<3.4;jet.position.y=-.02*((t*40)%2);}});}
    // The game asks whether one goes on, and somebody holds the second pad. The roster on the screen finds tonight.
    const tv=w.group.getObjectByName('Wing_LoungeTv'),game=w.group.getObjectByName('Wing_GameBox');
    if(tv&&game){const show=(key,draw)=>glow(tv,key,320,250,draw,.435,.335,-.08,.895,.2125),ask=n=>c=>{c.fillStyle='#0c1026';c.fillRect(0,0,320,250);for(let i=0;i<40;i++){c.fillStyle=i%3?'#38406a':'#8a90b8';c.fillRect((i*73)%320,(i*41)%250,2,2);}c.fillStyle='#e8e2c4';c.font='bold 34px monospace';c.textAlign='center';c.fillText('CONTINUE?',160,92);c.fillStyle='#ffb45e';c.font='bold 92px monospace';c.fillText(String(n),160,186);c.textAlign='left';},counts=[3,2,1].map(n=>show('game-'+n,ask(n))),saved=show('game-save',c=>{c.fillStyle='#101a3a';c.fillRect(0,0,320,250);c.strokeStyle='#8a90b8';c.lineWidth=4;c.strokeRect(24,76,272,76);c.fillStyle='#e8e2c4';c.font='bold 24px monospace';c.fillText('FILE 1',38,58);c.fillText('NAME',42,122);c.fillStyle='#ffb45e';c.fillRect(150,132,120,4);});
      m.add(game,{id:'LOUNGE_GAME',label:'看看那台遊戲機',long:8,hold:3.2,when:2.2,say:['電視自己亮了，畫面在倒數：「CONTINUE?」第二支手把被按了一下。','這次停在存檔畫面。只有一格，名字那一欄是空的。'],sound:(s,p)=>{S.clickSound(s,p);S.beatSound(s,p,[.7,2.2,3.8]);},play:(t,n)=>{const on=(t>.25&&t<.4||t>.6?.95:0)*(1-ramp(t,6.8,7.8)),again=n%2===0&&n>0,k=Math.max(0,Math.min(2,Math.floor((t-.6)/1.6)));counts.forEach((g,i)=>lit(g,!again&&i===k?on:0));lit(saved,again?on:0);}});}
    const pc=w.group.getObjectByName('Wing_Computer_0');
    if(pc){const show=(key,late)=>glow(pc,key,300,232,c=>{c.fillStyle='#0f2a24';c.fillRect(0,0,300,232);c.fillStyle='#8fd0b0';c.font='bold 20px monospace';c.fillText(late?'>':'DUTY  10/12',16,30);if(late){c.fillText('我在哪一床？',36,30);c.fillRect(182,16,12,18);}else for(let i=0;i<6;i++){c.fillStyle=i===4?'#1f5a48':'#0f2a24';c.fillRect(10,44+i*30,280,26);c.fillStyle=i===4?'#ffd58a':'#6fae92';c.fillText(['19:00','21:00','23:00','01:00','02:17','04:09'][i],18,64+i*30);if(i!==4)c.fillRect(120,56+i*30,90+(i*23)%60,6);else c.fillRect(120,48+i*30,12,18);}},.290,.224,0,.325,-.0058),list=show('pc-roster',false),line=show('pc-line',true);
      m.add(pc,{id:'LOUNGE_COMPUTER',label:'看看開著的電腦',long:7.6,hold:3.2,when:2.2,say:['值班表自己往下捲，停在今晚。值班的那一格，游標一直在閃。','有人在打字，打了又刪。最後只留下一句：「我在哪一床？」'],sound:(s,p)=>S.typeSound(s,p,[.6,.8,.95,1.2,1.35,1.6]),play:(t,n)=>{const on=swell(t,.2,.5,6.4,7.4)*(.93+.07*Math.sin(t*31)),again=n%2===0&&n>0;lit(list,again?0:on);lit(line,again?on:0);}});}
    const board=w.group.getObjectByName('Lounge203_Board');if(!board)return;
    const line=(key,text)=>glow(w.group,key,440,80,c=>{c.fillStyle='#7a3328';c.font='46px cursive';c.fillText(text,6,56,428);},.60,.109,90.80,1.512,4.7535),first=line('duty-line','起來，輪到你了'),second=line('duty-line-2','你叫什麼？');
    m.add(board,{id:'DUTY_BOARD',label:'看看值班白板',long:7.8,hold:3.4,when:2.2,say:['板子上自己多了一行字：「起來，輪到你了。」筆還掛在下面。','那一行擦掉了，換成：「你叫什麼？」棉被底下還是暖的。'],sound:(s,p)=>S.knockSound(s,p,[.5,.8,1.1,1.5,1.8,2.1],950),play:(t,n)=>{const k=swell(t,.4,2.0,5.8,7.4),again=n%2===0&&n>0;lit(first,again?0:k);lit(second,again?k:0);}});
  },
  's5_dayroom'(w,m){
    const set=w.group.getObjectByName('Wing_television');
    if(set){
      const snow=glow(w.group,'tv-snow',160,124,c=>{c.fillStyle='#26302d';c.fillRect(0,0,160,124);grey(c,160,124,900,.55);},.425,.325,91.87,.895,-8.688),scene=glow(w.group,'tv-ward',320,248,c=>{corridorPicture(c,320,248,'409');for(let y=0;y<248;y+=4){c.fillStyle='rgba(0,0,0,.16)';c.fillRect(0,y,320,1.4);}},.425,.325,91.87,.895,-8.686);
      m.add(set,{id:'DAYROOM_TV',label:'打開電視',long:7.6,hold:4,when:2.0,say:['雜訊裡跳出四樓走廊。最裡面那扇門，門縫有光。','畫面沒有變。只有門縫的光，被什麼擋住了一下。'],sound:(s,p)=>S.staticSound(s,p,6.4),play:(t,n)=>{lit(snow,swell(t,.05,.15,6.9,7.4));lit(scene,swell(t,1.5,1.9,6.3,6.8)*(.86+.08*Math.sin(t*23)));}});
    }
    // The hatch of the dispensary: nobody behind it, and something is dispensed all the same.
    {
      const [x,y,z]=DISPENSARY.bell,ring=piece(w.group,'drug-bell',bell,x,y,z),bag=piece(w.group,'drug-bag',drugBag,x-.42,y,z-.52);
      m.add(ring,{id:'DAYROOM_HATCH',label:'按一下領藥鈴',long:7.4,hold:3.8,when:2.8,say:['窗口後面沒有人，藥袋自己推出來。床號寫了，姓名是空白。','又推出一包。姓名那一格寫了字，墨水糊掉了，讀不出來。'],sound:(s,p)=>{S.bellSound(s,p);S.slideSound(s,p,1.1);},play:t=>{ring.position.y=y-.004*swell(t,.02,.08,.12,.3);const k=ramp(t,1.4,2.6)-ramp(t,6.0,7.2);bag.position.z=z-.52+.50*k;bag.rotation.y=.22*k;}});
    }
    isolation(w,m);
    // The winter garden behind: a picture that wants to be finished, and somebody who looks back.
    const table=w.group.getObjectByName('Wing_PuzzleTable'),scope=w.group.getObjectByName('Wing_DayTelescope');
    if(table){
      const {piece:last,at:[hx,hz]}=layPicture(w,87.12,.7695,-15.6),sx=87.83,sz=-15.24;
      m.add(table,{id:'DAYROOM_PUZZLE',label:'看看沒拼完的拼圖',long:8,hold:4,when:2.6,say:['最後一片自己滑進去。四樓最邊邊那扇窗，剛好是亮的。','又滑進去，又退出來。盒蓋上的一千片，被改成九百九十九。'],sound:(s,p)=>S.slideSound(s,p,1.6),
        play:t=>{const u=ramp(t,.5,2.2)-ramp(t,5.6,7.6);last.position.set(sx+(hx-sx)*u,.7735+.02*Math.sin(u*P),sz+(hz-sz)*u);last.rotation.y=.7*(1-u);}});
    }
    if(scope){
      const [seen,empty]=[false,true].map(gone=>glow(w.group,'far-window-'+gone,256,256,farWindow(gone),.80,.80,88.46,1.98,-21.70));
      m.add(scope,{id:'DAYROOM_SCOPE',label:'看看窗邊的望遠鏡',long:7.4,hold:3.6,when:1.8,say:['湖對岸的窗邊，有人扶著望遠鏡，正對著這扇窗。','窗邊沒有人了。那支望遠鏡還是對著我。'],sound:(s,p)=>S.clickSound(s,p),play:(t,n)=>{const k=swell(t,.6,1.6,5.8,7.2),again=n>0&&n%2===0;lit(seen,again?0:k);lit(empty,again?k:0);}});
    }
  },
  '6f_mirror'(w,m){
    const here=near(w,'Wing_chair-'+0x526b67,5.43,-4.75),there=near(w,'Wing_chair-'+0x526b67,9.63,-4.75);if(!here||!there)return;
    const a=here.position.x,b=there.position.x;
    m.add(here,{id:'MIRROR_CHAIR',label:'把椅子拉開一點',long:6.4,hold:3.4,when:2.5,say:['我拉開椅子。玻璃那邊的椅子，慢了一拍才動。','這次那邊的椅子先動。'],sound:(s,p,n)=>{S.slideSound(s,p,.5);S.knockSound(s,{x:b,y:.6,z:-4.75},n%2?[1.9]:[.05],150);},
      play:(t,n)=>{const early=n%2===0,mine=early?ramp(t,1.3,1.8):ramp(t,.05,.5),other=early?ramp(t,.05,.5):ramp(t,1.8,2.3),back=ramp(t,5,6.2);here.position.x=a-.20*(mine-back*(mine>0?1:0));there.position.x=b+.20*(other-back*(other>0?1:0));}});
  },
  'b1_mortuary'(w,m){
    const drawer=piece(w.group,'cold-drawer',s=>{s.of('metal');s.rounded(0,0,0,.80,.74,.05,.02,0xa9b1ab);s.box(0,0,.028,.70,.64,.008,0x98a19b);s.box(.28,0,.055,.05,.20,.05,0x2b3230);s.box(-.08,.20,.036,.26,.12,.008,0x9c8450);s.box(0,.16,-.52,.70,.03,1.0,0x98a19b);s.box(0,-.08,-.52,.10,.46,.96,0x59625c);for(const e of [-1,1])s.box(e*.34,.20,-.52,.02,.08,1.0,0xa9b1ab);s.of('cloth');s.rounded(0,.215,-.52,.64,.07,.96,.03,0xb0b3a4);s.oval(0,.253,-.50,.17,.004,.33,0x8a8d80);s.oval(0,.254,-.84,.10,.004,.09,0x8f9285);s.rounded(0,.25,-.92,.42,.06,.15,.03,0xc4c3b6);s.of();},16.815,.58,-10.07,-H);
    const home=drawer.position.x;drawer.position.x=home;
    m.add(drawer,{id:'MORTUARY_DRAWER',label:'碰一下沒有名牌的那一格',long:8,hold:4,when:2.2,say:['抽屜滑開。裡面沒有人，墊子上有壓痕，還沒有彈回來。','又滑開一次。墊子是溫的。'],sound:(s,p)=>S.slideSound(s,p,1.8),play:t=>{drawer.position.x=home-.92*(ramp(t,.1,2)-ramp(t,5.6,7.8));}});
  },
  'b1_garage'(w,m){
    const van=w.group.getObjectByName('Wing_Ambulance');if(!van||van.userData.interactable)return;
    const lamps=[-.38,.38].map(k=>{const mesh=piece(w.group,'beacon',s=>{s.of('lamp');s.rounded(0,0,0,.47,.13,.23,.045,0xff4a2a);s.of();},-14.9+.52,2.20,-11.75-k,H);mesh.visible=false;return mesh;});
    m.add(van,{id:'GARAGE_VAN',label:'拉一下救護車的門把',long:5,hold:1.2,when:1.4,say:['門鎖著。車頂的燈轉了幾圈，目的地還停在 409。','鑰匙不在車上。里程表比出車單多了一趟。'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,3.6);},play:t=>lamps.forEach((lamp,i)=>{lamp.visible=t>.3&&t<4.5&&(Math.floor(t/.55)%2===i);})});
  },
  'b2_boiler'(w,m){
    const x=-10.7,z=-4.6+1.35,dial=piece(w.group,'dial',s=>{s.of('metal');s.cylinder(0,0,0,.150,.150,.02,0x9c8450,H,0,28);s.of('plain');s.cylinder(0,0,.0115,.128,.128,.002,0xc4bda6,H,0,28);for(let i=0;i<11;i++){const a=-2.2+i*.44;s.box(Math.sin(a)*.104,Math.cos(a)*.104,.0135,.005,i%2?.014:.026,.001,i>8?0x7d3b31:0x2b3230,-a);}s.of();},x,1.5,z+.105),needle=piece(w.group,'needle',s=>{s.of('metal');s.box(0,.045,0,.008,.11,.003,0x1b201e);s.cylinder(0,0,0,.013,.013,.008,0x9c8450,H);s.of();},x,1.5,z+.122);
    m.add(dial,{id:'BOILER_DIAL',label:'敲一下壓力錶',long:5.6,hold:2.2,when:2.2,say:['指針爬到紅線，又掉回零。這座鍋爐三年沒點過火了。','又爬上去一次。管子裡有人敲了兩下。'],sound:(s,p,n)=>{S.knockSound(s,p,n%2?[0]:[0,3.6,4.0],310);S.motorSound(s,p,2.4);},play:t=>{const up=ramp(t,.4,2.2)-ramp(t,3.2,4.6);needle.rotation.z=2.2-4.25*up+(up>.02?.05*Math.sin(t*38):0);}});
  },
  'annex_water'(w,m){
    const pole=piece(w.group,'level-pole',s=>{s.of('metal');s.box(0,.04,0,.26,.08,.22,0x2b3230);s.box(0,1.0,-.03,.26,1.9,.03,0x59645d);for(const y of [.35,1.75])s.cylinder(0,y,.02,.03,.03,.06,0x9c8450);for(let i=0;i<13;i++)s.box(.045,.42+i*.10,-.012,i%3?.02:.035,.006,.004,0xd2d1c5);for(const x of [-.028,.028])s.cylinder(x,1.05,.02,.004,.004,1.36,0x7b978f);s.of();},11.5,0,-6.1,-H),float=piece(w.group,'float',s=>{s.of('paint');s.oval(0,0,0,.024,.034,.024,0xb5432e);s.of();},11.48,1.35,-6.1,-H);
    w.solid(11.5,-6.1,.24,.28,1.9);
    m.add(pole,{id:'WATER_LEVEL',label:'敲一下水位管',long:6.4,hold:2.4,when:2.0,say:['浮球自己沉到底，又慢慢浮上來。像底下有人放了手。','又沉了一次。水面沒有動。'],sound:(s,p)=>{S.knockSound(s,p,[0],420);S.waterSound(s,p,{alone:true});},play:t=>{float.position.y=1.35-.88*(ramp(t,.3,1.9)-ramp(t,3,6.2))+.008*Math.sin(t*5)*(t>0&&t<6.4?1:0);}});
  }
};

/** Beside the sealed door of the second campus's fifth floor. The strongest of them: somebody is
    in there, he knocks four times, and what he has on his wrist is a number and not a name. */
function isolation(w,m){
  const x=85.72,y=1.58,z=-9.2;
  const pane=piece(w.group,'isolation-frame',s=>{
    s.of('metal');for(const e of [-1,1]){s.box(e*.87,0,.03,.09,1.24,.08,0x8d968d);s.box(0,e*.60,.03,1.82,.09,.08,0x8d968d);}s.box(0,-.66,.07,1.90,.04,.16,0x98a19b);
    s.of('rubber');s.box(0,0,.004,1.66,1.12,.012,0x2a3a38);s.of('plain');for(let i=0;i<22;i++)s.box(-.80+i*.076,0,.0105,.0035,1.10,.001,0x33443f);for(let i=0;i<15;i++)s.box(0,-.53+i*.076,.0105,1.64,.0035,.001,0x33443f);s.of();
  },x,y,z);
  const at=(key,px,py,draw,wide,tall,dx=0,dy=0,lift=0)=>{const mesh=glow(w.group,key,px,py,draw,wide,tall,x+dx,y+dy,z+.013+lift);mesh.renderOrder=3+Math.round(lift*1000);return mesh;};
  const light=at('isolation-light',256,176,c=>{const g=c.createRadialGradient(150,60,8,140,80,190);g?.addColorStop?.(0,'#dfe8c8');g?.addColorStop?.(.5,'#8fa38a');g?.addColorStop?.(1,'#33453f');c.fillStyle=g||'#9aac90';c.fillRect(0,0,256,176);c.strokeStyle='rgba(30,44,40,.22)';c.lineWidth=1;for(let i=0;i<=22;i++){c.beginPath();c.moveTo(i*11.6,0);c.lineTo(i*11.6,176);c.stroke();}for(let i=0;i<=15;i++){c.beginPath();c.moveTo(0,i*11.8);c.lineTo(256,i*11.8);c.stroke();}},1.66,1.12);
  const soft=(c,draw,blur)=>{for(let i=0;i<blur;i++){c.save();c.globalAlpha=.16;const k=1+i*.018;c.translate(128,170);c.scale(k,k);c.translate(-128,-170);draw();c.restore();}c.globalAlpha=.75;draw();c.globalAlpha=1;};
  // Head bent, the shoulders of a gown that ties at the back; one arm hangs, the other is lifted.
  const body=at('isolation-shadow',256,340,c=>soft(c,()=>{c.fillStyle='#0a1211';c.beginPath();c.ellipse(130,62,31,39,.05,0,7);c.fill();c.fillRect(116,92,28,26);c.beginPath();c.moveTo(62,150);c.quadraticCurveTo(80,112,130,108);c.quadraticCurveTo(182,112,198,152);c.lineTo(208,340);c.lineTo(54,340);c.closePath();c.fill();c.lineWidth=26;c.lineCap='round';c.strokeStyle='#0a1211';c.beginPath();c.moveTo(72,152);c.lineTo(52,248);c.lineTo(58,330);c.stroke();},9),.70,.93,-.10,-.09,.002);
  const fist=at('isolation-hand',128,256,c=>{c.strokeStyle='#070d0c';c.fillStyle='#070d0c';c.lineCap='round';for(const [k,a] of [[1.3,.2],[1.12,.35],[1,.95]]){c.globalAlpha=a;c.lineWidth=25*k;c.beginPath();c.moveTo(16,250);c.lineTo(58,150);c.lineTo(68,84);c.stroke();c.beginPath();c.ellipse(70,56,25*k,29*k,.1,0,7);c.fill();for(let i=0;i<4;i++){c.beginPath();c.arc(50+i*13,34,8.5*k,0,7);c.fill();}}c.globalAlpha=1;},.26,.52,.20,-.03,.004);
  // The band, seen from outside: the number is the wrong way round.
  const band=at('isolation-band',192,72,c=>{c.translate(192,0);c.scale(-1,1);c.fillStyle='#dfe4d2';c.fillRect(0,8,192,56);c.strokeStyle='#5a6a62';c.lineWidth=3;c.strokeRect(2,10,188,52);c.fillStyle='#1c2a28';c.font='bold 40px monospace';c.textAlign='center';c.fillText('0217',96,51);},.19,.072,.185,-.035,.006);
  const marks=[0,1,2,3].map(i=>at('isolation-mark',64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,30);g?.addColorStop?.(0,'rgba(230,238,222,.85)');g?.addColorStop?.(.4,'rgba(214,226,208,.35)');g?.addColorStop?.(1,'rgba(214,226,208,0)');c.fillStyle=g||'rgba(230,238,222,.4)';c.fillRect(0,0,64,64);},.16,.16,.21+.03*(i%2),.19-.012*i,.007));
  const beats=[2.7,3.3,3.9,4.5];
  m.add(pane,{id:'ISOLATION_GLASS',label:'敲一敲隔離室的玻璃',long:9.6,hold:5.6,when:5.0,
    say:['裡面有人敲了四下，停住。手圈的字是反的：0217。','影子又敲四下，嘴在動。我讀得出來：問我叫什麼。','四下。這次他把手掌貼在玻璃上，等我開口。'],
    sound:(s,p)=>{S.knockSound(s,p,[0,.35],240);S.knockSound(s,{x,y,z:z-.4},beats,165);},
    play:t=>{
      const on=swell(t,.7,1.1,8.2,9.4)*(t<1.4?.7+.3*Math.sin(t*37):1),come=ramp(t,1.2,2.5),go=ramp(t,7,8.6);
      lit(light,on);lit(body,on*come*(1-go)*.95);const size=.62+.38*come-.25*go;body.scale.setScalar(Math.max(.2,size));body.position.y=y-.09-.10*(1-size);
      let hit=0;for(const at of beats)hit=Math.max(hit,swell(t,at-.14,at,at+.02,at+.22));
      const arm=swell(t,2.2,2.6,7,7.8);lit(fist,on*arm);fist.scale.setScalar(1+.10*hit);fist.position.x=x+.20-.02*(1-hit);
      lit(band,on*swell(t,4.9,5.6,6.9,7.6));marks.forEach((mark,i)=>lit(mark,on*swell(t,beats[i]-.01,beats[i]+.05,6.4,8)));
    }});
}

// ---- places that are not wings ------------------------------------------------------------------------------
const PLACES={
  ...foyerMoments({piece,glow,lit,ramp,swell}),...familyMoments({piece,ramp,swell},S),
  // The pigeonhole behind the second counter of the hall.
  second_campus_1f(zone,m){
    const [x,z,yaw]=PARCEL_WALL,{pitch,rise,base,open:[col,row]}=PARCELS,cx=(col-2)*pitch,y=base+.016+row*rise;
    const root=new THREE.Group();root.name='RoomMoments_Parcel';root.position.set(x,0,z);root.rotation.y=yaw;zone.zoneGroup.add(root);
    const leaf=piece(root,'parcel-door',s=>{const w=pitch-.045,h=rise-.05;s.of('wood');s.box(w/2,0,0,w,h,.018,0x6f553e);s.box(w/2,0,.010,w-.09,h-.09,.004,0x7d6248);s.of('metal');s.cylinder(w-.05,0,.018,.013,.013,.020,0x9c8450,H);s.of('plain');s.box(w/2,.09,.0135,.13,.055,.002,0xd8ccaa);s.of();},cx-pitch/2+.022,y+rise/2-.02,.206);
    const parcel=piece(root,'parcel',s=>{s.of('plain');s.rounded(0,.12,0,.34,.24,.24,.018,0x8b7a58);s.box(0,.242,0,.012,.004,.245,0xc4bda6);s.box(0,.12,.1225,.012,.242,.004,0xc4bda6);s.box(-.06,.13,.124,.17,.10,.003,0xd8ccaa);for(let i=0;i<2;i++)s.box(-.10,.155-i*.035,.1262,.045,.006,.001,0x4b4a40);s.box(-.045,.120,.1262,.10,.0025,.001,0x7a3328);s.of();},cx,y,-.02);
    const slip=piece(root,'parcel-slip',s=>{s.of('plain');s.box(0,0,0,.15,.10,.002,0xe0dccb,.08);s.box(-.01,.02,.0018,.07,.012,.001,0x7a3328,.08);s.box(0,-.02,.0018,.11,.003,.001,0x4b4a40,.08);s.of();},cx,y+.09,-.06);
    m.add(leaf,{id:'HALL_PARCEL',label:'看看沒人領的包裹',long:6.6,hold:3.2,when:1.4,say:['格門自己彈開。包裹上收件人那一格，是空白的。','又彈開了。包裹不在，只剩一張條子：「已領」。沒有簽名。'],sound:(s,p)=>S.clickSound(s,p),
      play:(t,n)=>{const k=swell(t,.1,.7,5.4,6.3),gone=n%2===0&&n>0&&k>.02;leaf.rotation.y=-1.75*k;parcel.visible=!gone;slip.visible=gone;}});
  },
  // The fan of the smoking room, on its cord.
  second_campus_2f(zone,m){
    const root=new THREE.Group();root.name='RoomMoments_Fan';zone.zoneGroup.add(root);const z=-4.28;
    const blades=piece(root,'fan',s=>{s.of('plain');s.cylinder(0,0,-.004,.150,.150,.004,0x2a2618,H,0,28);for(let i=0;i<4;i++){const a=i*H+.3;s.box(Math.cos(a)*.075,Math.sin(a)*.075,.004,.135,.058,.006,0x6c5a38,a,0,0);}s.of('metal');s.cylinder(0,0,.010,.024,.024,.016,0x98a19b,H);s.of();},71.2,2.55,z+.126),pull=piece(root,'fan-pull',s=>{s.of('paint');s.rounded(0,.02,-.028,.24,.32,.014,.01,0x8c8468);s.of('plain');s.rounded(0,0,0,.10,.14,.045,.012,0xd8ccaa);s.box(0,-.045,.026,.05,.014,.002,0x59503f);s.box(0,.14,-.018,.14,.03,.002,0xc4bda6);s.of();},70.95,1.45,z+.045);
    m.add(pull,{id:'SMOKING_FAN',label:'拉一下抽風扇',long:7,hold:3.4,when:1.6,say:['風扇轉起來。煙往上走，菸還在燒，沒有人回來拿。','扇葉轉了幾圈又停。椅子上有一塊還是暖的。'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,5.6);},play:t=>{pull.position.y=1.45-.03*swell(t,.02,.12,.2,.4);blades.rotation.z=-P*20*ramp(t,.2,6.8);}});
  }
};

/** Call once, after the rooms of the floor stand. */
export function installMoments(zone,zoneId){
  const moments=zone.moments=new RoomMoments(zone);
  for(const wing of zone.wings||[])ROOMS[wing.id]?.(wing,moments);
  PLACES[zoneId]?.(zone,moments);
  return moments;
}
