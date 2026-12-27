// YellowTag.js - the yellow tags as things in the rooms, and everything that belongs to them there: the lit pane with its
// films, four sheets on a library table, the talking machine, the tool board, the seventh bowl, the windows of the
// passage, the rail of the laundry, the tape deck, the bell of 504, her crayon picture and both switches.
//
// Whoever furnishes a floor says where: art/TagPlaces.js has a line for each, placeStop() builds it. Nothing here knows a
// room; places are in world metres, yaw 0 looks towards +z. The words and what is kept are in story/YellowTags.js.
// zone.yellow (class TagRoom) holds what stands on this floor, changes it with what has been done, and moves it: the clock is
// the frame's, so a floor that is left takes everything unfinished with it. No lamp is added; the play room is lent two.
import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {written,pen,aged} from './FittedPieces.js';
import * as D from './TagPictures.js';
import {TAG_PLACES} from './TagPlaces.js';
import {TAG_TYPE,YELLOW,stopById,tagState,labelOf,looseWindow,nineDue,sayNine,underLamp,bellOpen} from '../story/YellowTags.js';
import * as S from '../audio/RoomSounds.js';

const H=Math.PI/2,P=Math.PI,V=THREE.Vector3,{sin,cos}=Math;
const clamp=v=>Math.min(1,Math.max(0,v)),ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const steel=0x8f9a95,iron=0x3b4340,brass=0xb18a45,cream=0xd9cfae,ivory=0xd8cfb4,wood=0x8a6a42,oak=0x6f4e30,purple=0x8a55b4,dark=0x1b201f;
// Drawn once for the game: the same tag hangs on every floor.
const sheets=new Map();
const print=(key,w,h,draw)=>{if(!sheets.has(key)){const map=written(w,h,draw);map.userData.sharedAsset=true;map.anisotropy=8;sheets.set(key,map);}return sheets.get(key);};
const tagMap=(id,done)=>print('tag-'+id+'-'+done,330,570,(c,w,h)=>D.drawTag(c,w,h,{words:D.tagWords(stopById(id).tag),print:done==='done'?1:0,child:done==='child'?1:0}));
// What is only there to be aimed at is never drawn.
const AIR=new THREE.MeshBasicMaterial({visible:false});AIR.userData.sharedAsset=true;
const TAG={w:.11,h:.19,string:.07};
// The painted lower wall ends in a rail five centimetres deep: what hangs across it hangs on a board as thick as that.
const RAIL=.052,before=place=>({...place,x:place.x+Math.sin(place.yaw)*RAIL,z:place.z+Math.cos(place.yaw)*RAIL});

/** The room a point lies in: it is shown and hidden with the things that stand in it. */
function roomAt(zone,x,z){
  let best=null,least=Infinity;for(const wing of zone.wings||[]){const [a,b,c,d]=wing.rect,size=(c-a)*(d-b);if(x>=a-.05&&x<=c+.05&&z>=b-.05&&z<=d+.05&&size<least){best=wing;least=size;}}
  return best;
}
function root(zone,name,{x,y=0,z,yaw=0}){
  const group=new THREE.Group(),wing=roomAt(zone,x+sin(yaw)*.05,z+cos(yaw)*.05);group.name=name;group.position.set(x,y,z);group.rotation.y=yaw;zone.zoneGroup.add(group);group.updateMatrixWorld(true);
  if(wing){wing.group.updateWorldMatrix(true,false);wing.group.attach(group);group.updateMatrixWorld(true);}
  return group;
}
const plain=map=>new THREE.MeshStandardMaterial({map,roughness:.88});
/** Something written or drawn, w by h, facing +z of its parent until it is turned. */
function paper(parent,map,w,h,x,y,z,{pitch=0,yaw=0,roll=0,both=false,glow=0,clear=false}={}){
  const material=plain(map);if(both)material.side=THREE.DoubleSide;if(glow){material.emissive.setHex(0xffffff);material.emissiveMap=map;material.emissiveIntensity=glow;}if(clear){material.transparent=true;material.alphaTest=.3;}
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);mesh.position.set(x,y,z);mesh.rotation.set(pitch,yaw,roll,'YXZ');mesh.receiveShadow=true;mesh.name='YellowPaper';mesh.userData.moves=true;parent.add(mesh);return mesh;
}
/** A piece of furniture. moves: it changes with what has been done and is never drawn together with the room. */
function thing(parent,kind,build,x=0,y=0,z=0,yaw=0,moves=true){
  const mesh=addModel(parent,'yellow-'+kind,build);mesh.position.set(x,y,z);mesh.rotation.y=yaw;mesh.name='Yellow_'+kind;if(moves)mesh.userData.moves=true;return mesh;
}
const glowMap=()=>print('glow',64,64,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,2,w/2,w/2,w/2);g?.addColorStop?.(0,'rgba(255,255,255,1)');g?.addColorStop?.(.35,'rgba(255,255,255,.62)');g?.addColorStop?.(1,'rgba(255,255,255,0)');c.fillStyle=g||'#fff';c.fillRect(0,0,w,w);});
function light(parent,size,color,x,y,z,yaw=0){
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:glowMap(),color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  mesh.position.set(x,y,z);mesh.rotation.y=yaw;mesh.raycast=()=>{};mesh.visible=false;mesh.name='YellowGlow';mesh.renderOrder=3;parent.add(mesh);return mesh;
}
const lit=(mesh,level)=>{mesh.visible=level>.01;mesh.material.opacity=clamp(level);};

export class TagRoom{
  constructor(zone){this.zone=zone;this.objects=new Map();this.swings=[];this.syncs=[];this.ticks=[];this.time=0;this.stamp='';this.manager=null;}
  /** What is aimed at: a box in the air round the thing. The words follow what has been done. */
  offer(parent,id,[w,h,d],[x,y,z],yaw=0){
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),AIR);mesh.position.set(x,y,z);mesh.rotation.y=yaw;mesh.name='YellowTag_'+id;mesh.userData={interactable:false,type:TAG_TYPE,id,label:''};
    parent.add(mesh);this.zone.interactables.push(mesh);this.objects.set(id,mesh);this.stamp='';return mesh;
  }
  /** A tag on its string. id says whose words are on it. */
  tag(parent,id,x,y,z,{yaw=0,flat=false,size=1,red=false}={}){
    const pivot=new THREE.Group();pivot.position.set(x,y,z);pivot.rotation.order='YXZ';pivot.rotation.y=yaw;pivot.scale.setScalar(size);pivot.name='YellowTag_paper';parent.add(pivot);
    thing(pivot,'string',s=>{s.of('cloth');s.tube([[-.004,.004,-.004],[-.012,-.030,.002],[0,-TAG.string-.012,.003]],.0016,purple,5);s.tube([[.004,.004,-.004],[.012,-.034,.004],[0,-TAG.string-.012,.003]],.0016,purple,5);s.of();});
    const sheet=paper(pivot,tagMap(id,'open'),TAG.w,TAG.h,0,-TAG.string-TAG.h/2,.004,{both:true,glow:.10});sheet.name='YellowTag_front';
    if(flat)pivot.rotation.x=-H+.05;else this.swings.push({pivot,seed:x*7+z*3+(red?1:0)});return {pivot,sheet};
  }
  /** fn(state,manager): once whenever something has changed. */
  onChange(fn){this.syncs.push(fn);this.stamp='';}
  onTick(fn){this.ticks.push(fn);}
  sync(manager,force=false){
    const run=manager?.runSave,s=tagState(manager),stamp=JSON.stringify([s,run?.runSeed,bellOpen(manager),!!run?.evidence?.['x17:named']]);
    this.manager=manager;if(stamp===this.stamp&&!force)return;this.stamp=stamp;
    for(const [id,mesh] of this.objects){const label=labelOf(manager,id);mesh.userData.interactable=!!label;mesh.userData.label=label||'';}
    for(const fn of this.syncs)fn(s,manager);
    const jacket=this.zone.moments?.list?.get('MOMENT_FILM_JACKET');if(jacket)jacket.say[0]=s.done.includes('2f')?YELLOW.jacket:(jacket.first??=jacket.say[0]);
  }
  /** ctx: {manager,eye,calm,torch,quiet,hunted,sound,ui,controller}. */
  update(dt,ctx={}){
    this.sync(ctx.manager||null);this.time+=dt;
    for(const {pivot,seed} of this.swings){
      if(!pivot.visible)continue;const p=pivot.getWorldPosition(this.point??=new V()),near=ctx.eye?clamp(1.4-Math.hypot(p.x-ctx.eye.x,p.z-ctx.eye.z)/3.4):0,wide=ctx.calm?0:.012+(ctx.torch?.075:.02)*near;
      pivot.rotation.z=wide*sin(this.time*1.9+seed);pivot.rotation.x=wide*.5*sin(this.time*1.3+seed*2);
    }
    for(const fn of this.ticks)fn(dt,ctx,this.time);
  }
  /** What the router asks of the things of a floor: 'plug', 'flash', 'after', 'latch' … Nothing happens where nobody listens. */
  play(what,...rest){return this.acts?.[what]?.(...rest);}
  act(name,fn){(this.acts??={})[name]=fn;}
}
export const tagRoom=zone=>zone.yellow??=new TagRoom(zone);

/** Only a tag, wherever something is that needs no more: hangTag(zone,{floor:'2f',x,y,z,yaw}). press: [w,h,d] of what is aimed at. */
export function hangTag(zone,{floor,x,y,z,yaw=0,press=[.34,.40,.16],flat=false,size=1}){
  const room=tagRoom(zone),group=root(zone,'YellowTag_'+floor,{x,y,z,yaw}),{pivot}=room.tag(group,floor,0,0,.012,{flat,size}),item=stopById(floor);
  room.offer(group,item.object,press,flat?[0,.10,.12]:[0,-.15,press[2]/2]);room.onChange(s=>{pivot.visible=!s.done.includes(floor);});return group;
}

// ---- 2F: the lit pane ------------------------------------------------------------------------------------------------
/** On the table with the pane. x,z,yaw: the table; top: its board; pane: middle of the lit part, from the middle of the table. */
function lightTable(zone,{x=-16.35,z=-17.12,yaw=0,top=.866,pane=[-.24,0]}={}){
  const room=tagRoom(zone),g=root(zone,'YellowTag_2F',{x,y:top,z,yaw}),item=stopById('2f'),[u,v]=pane;
  const strip=(key,draw)=>print(key,1120,330,draw),films=paper(g,strip('films-open',(c,w,h)=>{c.clearRect(0,0,w,h);item.panel.things.forEach(([id],i)=>{c.save?.();c.translate?.(24+i*276+128,h/2+[4,-8,6,-3][i]);c.rotate?.([-.05,.04,-.03,.07][i]);c.translate?.(-122,-150);D.drawFilm(c,244,300,id);c.restore?.();});}),.70,.206,u,.0125,v-.03,{pitch:-H,glow:.62,clear:true});
  const small=paper(g,strip('film-small',(c,w,h)=>{c.clearRect(0,0,w,h);c.save?.();c.translate?.(w*.42,0);D.drawFilm(c,258,h-4,'small');c.restore?.();}),.70,.206,u,.0125,v-.03,{pitch:-H,glow:.70,clear:true});
  const jackets=full=>strip('jackets-'+full,(c,w,h)=>{c.clearRect(0,0,w,h);item.panel.places.forEach(([id,name],i)=>{c.save?.();c.translate?.(8+i*278,0);D.drawJacket(c,264,h,name,{full:full&&id!=='small'?id:null});c.restore?.();});});
  thing(g,'jacket-rack',s=>{s.of('metal');s.box(0,.012,.006,.86,.014,.05,iron);for(const e of [-.42,-.14,.14,.42])s.tube([[e,.014,.02],[e,.16,-.045]],.004,steel,2);s.of('cloth');for(let i=0;i<4;i++)s.box(-.315+i*.21,.118,-.022,.196,.20,.010,0x86704e,0,0,-.26);s.of();},u,0,v-.255,0,false);
  const standing=paper(g,jackets(false),.84,.246,u,.128,v-.262,{pitch:-.26,clear:true}),{pivot}=room.tag(g,'2f',u-.06,-.035,.342);
  room.offer(g,'TAG_2F',[.94,.78,.74],[u+.005,-.02,.02]);
  room.onChange(s=>{const done=s.solved.includes('2f');films.visible=!done;small.visible=done;standing.material.map=jackets(done);pivot.visible=!s.done.includes('2f');});
  room.act('after',({sound}={})=>{const p=small.getWorldPosition(new V());S.pagesSound(sound,p,1);});return g;
}

// ---- 3F: four sheets on a table ------------------------------------------------------------------------------------------
/** x,y,z: the board of the table where the sheets lie. book: middle of the open manual, from there. tag: where its string is tied. */
function fourSheets(zone,{x=-8.90,y=.76,z=-13.57,yaw=0,book=[0,-.33],tag=null,card=[.60,-.02]}={}){
  const room=tagRoom(zone),g=root(zone,'YellowTag_3F',{x,y,z,yaw}),item=stopById('3f');
  const lying=paper(g,print('sheets-lying',1240,430,(c,w,h)=>{c.clearRect(0,0,w,h);item.panel.start.forEach((id,i)=>{c.save?.();c.translate?.(10+i*308+142,h/2+[3,-5,6,-2][i]);c.rotate?.([-.025,.02,-.012,.03][i]);c.translate?.(-140,-200);D.drawSheet(c,280,400,id);c.restore?.();});}),.94,.326,0,.0045,0,{pitch:-H,clear:true,glow:.05});
  const kept=paper(g,print('sheets-kept',560,430,(c,w,h)=>{c.clearRect(0,0,w,h);[3,2,1].forEach(i=>{c.save?.();c.translate?.(i*6+30,i*5+8);aged(c,280,400,['#d8d0b2','#cfc7a8','#d3cbac','#d6ceb0'][i]);c.strokeStyle='rgba(60,46,22,.4)';c.strokeRect?.(0,0,280,400);c.restore?.();});c.save?.();c.translate?.(30,8);D.drawSheet(c,280,400,'D',{lamp:1});c.restore?.();}),.42,.326,book[0]+.045,.012,book[1]+.17,{pitch:-H,clear:true,glow:.08});
  const note=print('library-card',420,250,(c,w,h)=>{aged(c,w,h,'#e3dabc');c.fillStyle='#284640';c.fillRect(0,0,w,34);pen(c,'手寫資料不收。',w/2,112,50,'#2b2a26',{align:'center',family:'serif'});pen(c,'請送總務組印製。',w/2,186,44,'#7c2a1c',{align:'center',family:'serif'});});
  thing(g,'tent-card',s=>{s.of('plain');s.box(0,.044,-.018,.172,.102,.002,cream,0,0,.34);s.box(0,.044,.018,.172,.102,.002,cream,0,0,-.34);s.of();},card[0],0,card[1],-.18,false);paper(g,note,.168,.100,card[0]+sin(-.18)*.0195,.044,card[1]+cos(-.18)*.0195,{yaw:-.18,pitch:-.34});
  const at=tag||[-.40,-.03,.19],{pivot}=room.tag(g,'3f',...at);
  room.offer(g,'TAG_3F',[1.02,.46,.46],[0,.06,.02]);
  room.onChange(s=>{const done=s.solved.includes('3f');lying.visible=!done;kept.visible=done;pivot.visible=!s.done.includes('3f');});
  room.act('after',({sound}={})=>S.pagesSound(sound,g.getWorldPosition(new V()),1));return g;
}

// ---- 4F: the machine that reads cards aloud -----------------------------------------------------------------------------------
/** x,y,z: the board of the desk under the middle of the machine; its front towards yaw. */
function talkingMachine(zone,{x=25.0,y=.75,z=-16.80,yaw=0}={}){
  const room=tagRoom(zone),g=root(zone,'YellowTag_4F',{x,y,z,yaw}),strip=YELLOW.printed.machine.split('。').slice(0,2).map(t=>t+'。');
  thing(g,'card-reader',s=>{
    s.of('paint');s.rounded(0,.077,-.045,.36,.150,.20,.016,0x8f958a);s.rounded(0,.006,-.04,.375,.014,.215,.004,iron);s.of('rubber');s.box(0,.1535,.020,.36,.006,.014,dark);
    s.of('metal');s.tube([[-.12,.150,-.10],[-.12,.196,-.10],[.12,.196,-.10],[.12,.150,-.10]],.008,steel,12);for(const e of [-.182,.182])s.cylinder(e,.09,-.05,.018,.018,.012,iron,0,H,12);s.of('rubber');s.tube([[-.17,.03,-.14],[-.26,.004,-.16],[-.40,.004,-.10],[-.52,.004,-.18]],.005,dark,14);
    // the cards that wait beside it, brown strips to the front
    s.of('plain');for(let i=0;i<9;i++)s.box(-.285+.004*(i%3),.004+i*.0046,.02+.003*(i%2),.105,.0040,.135,i%2?cream:0xe6dfc6,0,.10+.03*(i%4));s.box(-.284,.0445,.066,.100,.001,.020,0x4a2f22,0,.12);s.of();
  },0,0,0,0,false);
  const face=lamps=>print('machine-'+lamps,960,400,(c,w,h)=>{const tall=h/.52;c.save?.();c.translate?.(-w*.032,-.462*tall);D.drawMachine(c,w*1.064,tall,{lamps,strip});c.restore?.();}),front=paper(g,face(0),.344,.143,0,.078,.0560,{glow:.10});
  const crayon=paper(g,print('crayon-card',200,250,(c,w,h)=>D.drawCard(c,w,h,'')),.092,.115,.118,.176,.022,{roll:-.16,both:true});
  const {pivot}=room.tag(g,'4f',.272,.012,-.060,{flat:true,yaw:-.22});thing(pivot.parent,'tie',s=>{s.of('cloth');s.tube([[.12,.196,-.10],[.20,.15,-.09],[.262,.02,-.075],[.272,.012,-.060]],.0016,purple,8);s.of();});const tie=g.children.at(-1);
  room.offer(g,'TAG_4F',[.70,.40,.46],[.03,.15,.03]);let run=-1;
  room.onChange(s=>{crayon.visible=s.solved.includes('4f');pivot.visible=tie.visible=!s.done.includes('4f');});
  // Pressed again, it takes its time.
  room.act('after',({sound,calm}={})=>{if(run>=0)return;run=0;S.staticSound(sound,g.getWorldPosition(new V()),3.2);if(calm)run=3;});
  room.onTick(dt=>{if(run<0)return;run+=dt;front.material.map=front.material.emissiveMap=face(run>4.6?0:Math.min(10,Math.floor(run/.32)));if(run>5){run=-1;front.material.map=front.material.emissiveMap=face(0);}});return g;
}

// ---- 5F: the tool board ------------------------------------------------------------------------------------------------------------
/** x,y,z: the middle of the board on the wall; the stool stands under it on the floor. */
function toolBoard(zone,{x=27.10,y=1.38,z=10.67,yaw=P,stool=[.02,.34],floor=0}={}){
  const room=tagRoom(zone),g=root(zone,'YellowTag_5F',before({x,y,z,yaw})),down=floor-y;
  const art=done=>print('board-'+done,1200,850,(c,w,h)=>D.drawBoard(c,w,h,{hung:done?stopById('5f').panel.things.map(([id])=>id):[],near:done})),board=paper(g,art(false),1.2,.85,0,0,.021,{glow:.05});
  thing(g,'board-frame',s=>{s.of('wood');s.box(0,0,.009-RAIL/2,1.22,.87,.018+RAIL,0x3a4d3f);for(const e of [-1,1]){s.rounded(e*.612,0,.018,.030,.90,.034,.006,oak);s.rounded(0,e*.437,.018,1.25,.030,.034,.006,oak);}s.of();},0,0,0,0,false);
  const [u,v]=stool,bag=(full)=>s=>{
    s.of('cloth');const canvas=0x6a6242,deep=0x4e4830;
    if(full){s.drape(0,.292,.118,.44,0,5,.010,canvas);s.drape(0,.292,-.118,.44,0,5,.010,deep);s.rounded(0,.135,0,.43,.27,.225,.040,canvas);s.box(0,.272,0,.36,.010,.15,0x24221a);for(const e of [-1,1])s.tube([[-.11,.27,e*.112],[-.10,.40,e*.09],[.10,.40,e*.09],[.11,.27,e*.112]],.011,0x3f3a26,14);s.rounded(.10,.11,.120,.15,.13,.02,.010,deep);
      s.of('wood');s.cylinder(-.12,.33,.02,.014,.016,.19,0xb98046,.16,.10);s.cylinder(-.05,.32,-.03,.017,.014,.15,0xd9803a,-.10,-.14);s.of('metal');s.cylinder(.05,.33,.02,.024,.024,.17,0xa9b4af,.12,-.18);s.cylinder(.056,.418,.031,.032,.028,.03,0x59635f,.12,-.18);s.of('paint');s.rounded(.14,.30,-.01,.075,.075,.045,.014,0xb8862a);for(const e of [-1,1])s.tube([[.005+e*.012,.27,.05],[.000+e*.024,.36,.05],[.004+e*.030,.41,.05]],.008,0xb5493a,5);}
    else{s.rounded(0,.026,0,.44,.050,.28,.020,canvas);s.sheet(0,.054,0,.42,.26,deep,0,(a,b)=>.010*sin(a*22)+.008*cos(b*30));for(const e of [-1,1])s.tube([[-.11,.05,e*.10],[-.13,.058,e*.17],[.10,.058,e*.18],[.11,.05,e*.10]],.010,0x3f3a26,14);}
    s.of();
  };
  thing(g,'wood-stool',s=>{s.of('wood');s.rounded(0,.435,0,.40,.034,.36,.012,wood);for(const e of [-1,1])for(const k of [-1,1])s.tube([[e*.14,.43,k*.12],[e*.175,0,k*.155]],.017,oak,2);for(const e of [-1,1])s.box(0,.17,e*.145,.31,.022,.018,oak);s.of();},u,down,v,.05,false);
  const full=thing(g,'tool-bag',bag(true),u,down+.452,v,.05),flat=thing(g,'tool-bag-flat',bag(false),u,down+.452,v,.05),{pivot}=room.tag(g,'5f',-.462,-.452,.042);
  const block=new THREE.Box3().setFromObject(full);block.min.y=floor;zone.colliders.push(block.expandByVector(new V(.01,0,.01)));
  room.offer(g,'TAG_5F',[1.24,.90,.10],[0,0,.07]);
  room.onChange(s=>{const done=s.solved.includes('5f');board.material.map=board.material.emissiveMap=art(done);full.visible=!done;flat.visible=done;pivot.visible=!s.done.includes('5f');});return g;
}

// ---- 7F: the round table --------------------------------------------------------------------------------------------------------------
/** x,z: the middle of the table; top: where the plate turns. chair: the one without a name strip, back: how high its back is. */
function roundTable(zone,{x=20.95,z=5.45,top=.758,chair=[20.95,6.87],yaw=0,back=.93,seat=.72}={}){
  const room=tagRoom(zone),g=root(zone,'YellowTag_7F',{x,y:top,z,yaw:0}),turning=new THREE.Group(),TAU=P*2;turning.name='YellowPlate';g.add(turning);
  const bowl=(s,a,b,c,tone)=>{s.of('paint');s.lathe(a,b,c,[[.028,0],[.046,.008],[.066,.040],[.070,.052],[.063,.050],[.044,.014],[0,.012]],tone,undefined,20);s.of('plain');s.lathe(a,b+.034,c,[[0,.010],[.036,.007],[.060,0]],0xeae5d2,undefined,16);},spoon=(s,a,b,c,w)=>{s.of('metal');s.oval(a+.105*cos(w),b+.006,c-.105*sin(w),.016,.004,.012,steel);s.tube([[a+.10*cos(w),b+.007,c-.10*sin(w)],[a+.10*cos(w)+.09*sin(w),b+.006,c-.10*sin(w)+.09*cos(w)]],.0032,steel,1);};
  // Seen from above the seats go round as in the panel: the chair without a strip is the seventh, the other bowls follow it.
  const first=Math.atan2(chair[0]-x,chair[1]-z),place=i=>first-(i-6)*TAU/7;
  thing(turning,'turning-plate',s=>{s.of('metal');s.cylinder(0,.005,0,.16,.20,.030,brass,0,0,24);s.of('plain');s.cylinder(0,.026,0,.56,.56,.014,0x7f9a94,0,0,44);s.of('metal');s.ring(0,.026,0,.56,.008,0xb9c2bb,H);s.lathe(0,.033,0,[[.045,0],[.050,.010],[.016,.026],[.020,.050],[0,.056]],brass,undefined,18);for(let i=0;i<6;i++){const a=-(i-6)*TAU/7;bowl(s,.40*sin(a),.033,.40*cos(a),i%2?0xb9c3bb:0xc9b99a);spoon(s,.40*sin(a),.033,.40*cos(a),a);}s.of();});turning.children[0].rotation.y=first;
  const cardMap=print('white-card',256,170,(c,w,h)=>{c.fillStyle='#f6f2e2';c.fillRect(0,0,w,h);c.strokeStyle='rgba(60,58,50,.8)';c.lineWidth=5;for(let r=0;r<4;r++){c.beginPath();for(let u=0;u<=16;u++)c.lineTo(24+u*(r===3?4:13),38+r*32+6*sin(u*2.1+r));c.stroke();}});
  const seventh=new THREE.Group();g.add(seventh);thing(seventh,'seventh-bowl',s=>{bowl(s,0,0,0,0xe4dfcf);s.of();});const card=paper(seventh,cardMap,.088,.058,-.070,.036,.030,{yaw:-1.1,pitch:-.42,both:true,glow:.12}),own=thing(seventh,'seventh-spoon',s=>{s.of('metal');s.oval(.105,.004,-.05,.016,.004,.024,steel);s.tube([[.105,.005,-.03],[.105,.004,.085]],.0034,steel,1);s.of();});
  const seatYaw=Math.atan2(chair[0]-x,chair[1]-z),tag=root(zone,'YellowTag_7F_chair',{x:chair[0]+sin(seatYaw)*.24,y:back,z:chair[1]+cos(seatYaw)*.24,yaw:seatYaw+yaw}),{pivot}=room.tag(tag,'7f',.06,0,.02);
  room.offer(tag,'TAG_7F',[.62,.86,.62],[0,-.36,-.16]);let turn=3,spin=-1;
  const put=on=>{turning.rotation.y=-turn*TAU/7;if(on){const a=place(6);seventh.position.set(seat*sin(a),-.012,seat*cos(a));seventh.rotation.y=a;card.position.set(-.13,.004,.04);card.rotation.set(-H,.2,0,'YXZ');}else{const a=place(6)-turn*TAU/7;seventh.position.set(.40*sin(a),.033,.40*cos(a));seventh.rotation.y=a;card.position.set(-.070,.036,.030);card.rotation.set(-.42,-1.1,0,'YXZ');}own.visible=on;};
  room.onChange(s=>{const done=s.solved.includes('7f');turn=done?0:room.turned??3;put(done);pivot.visible=!s.done.includes('7f');});
  room.act('turned',n=>{room.turned=n;turn=n;put(false);});
  room.act('after',({sound,calm}={})=>{if(spin>=0)return;spin=calm?-1:0;S.slideSound(sound,g.getWorldPosition(new V()),2.6);});
  room.onTick(dt=>{if(spin<0)return;spin+=dt;turning.rotation.y=-TAU*(1-(1-Math.min(1,spin/3.4))**2.6);if(spin>3.4){spin=-1;turning.rotation.y=0;}});return g;
}

// ---- 8F: the window that whistles ---------------------------------------------------------------------------------------------------------
// On the bar in the middle of each window.
const PANES=[[2.18,-12.135,0],[6.23,-12.135,0],[10.27,-12.135,0],[18.43,-12.135,0],[2.18,-7.865,P],[6.23,-7.865,P],[14.32,-7.865,P],[18.43,-7.865,P]];
/** tag: where the string is tied to the handrail. windows: the eight handles in the order of their numbers, [x,z,yaw]. */
function passage(zone,{tag={x:.80,y:1.02,z:-11.97,yaw:0},windows=PANES,y=1.75,below=[8.5,-3,3.5]}={}){
  const room=tagRoom(zone),item=stopById('8f');hangTag(zone,{floor:'8f',...tag,press:[.36,.42,.18]});
  const holder=root(zone,'YellowWindows',{x:(windows[0][0]+windows[3][0])/2,y:0,z:(windows[0][1]+windows[4][1])/2}),frame=holder.matrixWorld.clone().invert();
  // The strips are one drawing for all eight; the loose one is the only one that moves.
  const news=print('newspaper',60,420,(c,w,h)=>{c.fillStyle='#cfc7a8';c.fillRect(0,0,w,h);c.fillStyle='rgba(40,38,30,.72)';for(let r=0;r<64;r++)if(r%11<9)c.fillRect(6+(r*7)%5,8+r*6.4,(w-14)*(.6+.4*sin(r*3.7)**2),2.6);c.fillRect(8,150,w-16,34);c.fillStyle='rgba(120,90,40,.20)';c.fillRect(0,0,6,h);});
  const cloth=()=>new THREE.PlaneGeometry(.044,.22,1,8).translate(0,-.11,0);
  const still=new THREE.InstancedMesh(cloth(),Object.assign(plain(news),{side:THREE.DoubleSide}),windows.length);still.name='YellowStrips';still.userData.moves=true;still.raycast=()=>{};holder.add(still);
  const loose=new THREE.Mesh(cloth(),still.material);loose.name='YellowStrip_loose';loose.userData.moves=true;loose.raycast=()=>{};holder.add(loose);const flat=loose.geometry.attributes.position.array.slice();
  const latch=addModel(holder,'yellow-latch',s=>{s.of('metal');s.rounded(0,0,.006,.030,.10,.012,.004,brass);s.cylinder(0,.0,.022,.010,.012,.022,brass,H);s.rounded(.034,0,.034,.086,.018,.012,.005,steel);s.of('cloth');s.ring(.012,-.004,.034,.012,.004,0xbdb491,0,H);s.of();}),latches=new THREE.InstancedMesh(latch.geometry,latch.material,windows.length);latch.removeFromParent();latches.name='YellowLatches';latches.userData.moves=true;latches.raycast=()=>{};holder.add(latches);
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),one=new V(1,1,1),zero=new V(.0001,.0001,.0001),where=windows.map(([x,z,yaw])=>new THREE.Matrix4().compose(new V(x,y,z),q.setFromEuler(e.set(0,yaw,0)),one).premultiply(frame));
  const strip=new THREE.Matrix4().makeTranslation(.066,-.004,.040);
  windows.forEach(([x,z,yaw],i)=>{if(i+1===item.panel.still)return;const box=root(zone,'YellowWindow_'+(i+1),{x,y,z,yaw});room.offer(box,'WINDOW_8F_'+(i+1),[.42,.52,.16],[0,-.08,.07]);});
  let open=0,since=3,wave=-1,echo=-1;const at=new V();
  room.onChange((s,manager)=>{
    const n=looseWindow(manager?.runSave?.runSeed),solved=s.solved.includes('8f');open=solved?0:n;
    where.forEach((base,i)=>{still.setMatrixAt(i,m.copy(base).multiply(strip).scale(i+1===open?zero:one));latches.setMatrixAt(i,m.copy(base).multiply(new THREE.Matrix4().makeRotationZ(i+1===open?-.62:0)));});still.instanceMatrix.needsUpdate=latches.instanceMatrix.needsUpdate=true;still.computeBoundingSphere?.();latches.computeBoundingSphere?.();
    loose.visible=open>0;if(open){loose.matrixAutoUpdate=false;loose.matrix.copy(where[open-1]).multiply(strip);loose.matrixWorldNeedsUpdate=true;}
  });
  /** The latch is tight: silence, and then once more from far below. */
  room.act('latch',done=>{echo=0;room.echoed=done;});
  room.onTick((dt,ctx,t)=>{
    if(echo>=0){echo+=dt;if(echo>3.0&&!room.told){room.told=true;S.signalSound(ctx.sound,{x:below[0],y:below[1],z:below[2]},.75,true);}if(echo>4.4){echo=-1;room.told=false;const done=room.echoed;room.echoed=null;done?.();}}
    if(!open)return;
    const [x,z]=windows[open-1];if(ctx.eye)at.set(x,y,z);const far=ctx.eye?Math.hypot(x-ctx.eye.x,z-ctx.eye.z):99;
    if(ctx.quiet!==false&&!ctx.hunted)since+=dt;else wave=-1;
    if(since>=item.panel.every){since=0;wave=0;if(far<26)S.signalSound(ctx.sound,at,1.25);}
    if(wave>=0){wave+=dt;if(wave>1.5)wave=-1;}
    // It hangs into the draught a little all the time and beats while it whistles.
    const k=ctx.calm?.25:wave>=0?1:.22,p=loose.geometry.attributes.position;for(let i=0;i<p.count;i++){const v=-flat[i*3+1]/.22;p.setXYZ(i,flat[i*3]+.010*k*v*sin(t*17+v*4),flat[i*3+1]*(1-.18*k*v),(.10*k+.035*k*sin(t*(wave>=0?31:5)-v*5))*v*v**.3*1.1);}
    p.needsUpdate=true;loose.geometry.computeVertexNormals();
  });return holder;
}

// ---- 二院 1F: the rail of the laundry ----------------------------------------------------------------------------------------------------------
const CHAIN={straight:1.74,r:.27,high:1.90};CHAIN.long=2*CHAIN.straight+2*P*CHAIN.r;
/** A point of the chain, u metres on from under the lamp: [x,z,yaw]. */
function onChain(u){
  const {straight:L,r,long}=CHAIN;let t=((u%long)+long)%long;
  if(t<=L/2)return [t,r,0];t-=L/2;if(t<=P*r){const a=t/r;return [L/2+r*sin(a),r*cos(a),a];}t-=P*r;if(t<=L)return [L/2-t,-r,P];t-=L;
  if(t<=P*r){const a=t/r;return [-L/2-r*sin(a),-r*cos(a),P+a];}t-=P*r;return [-L/2+t,r,0];
}
const garment=(kind,i)=>s=>{
  s.of('metal');s.tube([[0,.055,0],[.014,.066,0],[.018,.045,0],[0,.022,0],[0,-.012,0]],.0032,steel,8);
  if(kind==='床單'||kind==='毛巾'){const wide=kind==='床單'?.46:.36,foot=kind==='床單'?-1.10:-.62;s.box(0,-.014,0,wide+.02,.012,.016,oak);s.of('cloth');s.drape(0,-.02,.012,wide,foot,5,.014,kind==='床單'?0xb9c1bb:0xa8b79f);s.drape(0,-.02,-.012,wide,foot+.10,5,.014,kind==='床單'?0xaeb7b1:0x9aab92);if(kind==='毛巾')for(const y of [-.50,-.54])s.box(0,y,.030,wide*.92,.012,.004,0x5f7f86);}
  else{
    const small=kind==='小病人服',k=small?.62:1,tone={白袍:0xcfd0c4,病人服:0x8fb0ae,手術衣:0x4f7d6c,圍裙:0x9a5b46,小病人服:0x9fb7c9,藍外套:0x2d3f57}[kind],long={白袍:1.05,病人服:.92,手術衣:1.0,圍裙:.78,小病人服:.56,藍外套:.70}[kind],w=.40*k;
    s.tube([[-w*.52,-.060*k,0],[-w*.2,-.018,0],[0,-.008,0],[w*.2,-.018,0],[w*.52,-.060*k,0]],.007,oak,10);s.of('cloth');
    for(const [z,c] of [[.040,tone],[-.036,tone]])s.drape(0,-.050*k,z,w*.92,-.05-long,3.4,.018,c,1.10);
    for(const e of [-1,1])s.block(e*w*.30,-.062*k,.002,w*.46,.055*k,.088,.022,tone,0,0);s.rounded(0,-.062*k,.030,.13*k,.050,.050,.016,tone);
    if(kind!=='圍裙')for(const e of [-1,1]){const reach=(['手術衣','病人服','小病人服'].includes(kind)?.34:.56)*k;s.tube([[e*w*.48,-.080*k,.002],[e*w*.62,-.085*k-reach*.5,.016],[e*w*.67,-.085*k-reach,.028]],.050*k,tone,7);if(kind!=='病人服'&&!small)s.box(e*.030,-.085,.070,.030,.115,.008,tone,e*.42);
      if(kind==='藍外套'){s.tube([[e*w*.634,-.085-reach*.58,.019],[e*w*.672,-.085-reach*1.02,.028]],.0525,0x15110e,3);for(let n=0;n<6;n++)s.oval(e*w*.625+.022*sin(n*2.2),-.085-reach*(.50+.035*n),.056+.006*cos(n*2),.015,.022,.010,0x211a14);}}
    if(kind==='白袍'){s.box(0,-.05-long*.44,.066,.004,long*.72,.003,0x8f9288);s.rounded(.10,-.05-long*.60,.070,.13,.14,.008,.004,0xbfc0b4);s.rounded(-.09,-.27,.066,.085,.090,.006,.003,0xbfc0b4);}
    if(kind==='圍裙'){s.tube([[-.10,-.07,.04],[-.06,.02,.05],[.06,.02,.05],[.10,-.07,.04]],.009,0x7a4334,8);s.rounded(0,-.42,.066,.26,.17,.008,.004,0x7f4837);}
    if(small){const print=[0xd9b84f,0xe8e2c8,0xd8a7a0];s.of('paint');for(let n=0;n<15;n++){const x=-.085+.085*(n%3)+.02*sin(n*2),y=-.13-.082*Math.floor(n/3),c=print[n%3];if(n%3===0){for(let j=0;j<2;j++)s.box(x,y,.069,.026,.009,.002,c,j*1.05+.3);}else if(n%3===1){s.oval(x,y,.068,.012,.012,.002,c);s.oval(x+.006,y+.003,.0695,.010,.010,.002,tone);}else{s.oval(x,y,.068,.010,.009,.002,c);for(const e of [-1,1])s.oval(x+e*.005,y+.014,.068,.003,.009,.002,c);}}}
    if(kind==='藍外套'){s.of('cloth');s.rounded(.095,-.26,.064,.095,.11,.010,.004,0x263648);s.rounded(-.095,-.56,.066,.13,.12,.010,.004,0x263648);s.box(0,-.40,.064,.006,.62,.004,0x18222f);s.of('metal');for(let n=0;n<4;n++)s.cylinder(.012,-.16-n*.15,.069,.007,.007,.004,brass,H);}
  }
  // the strip with the number; the jacket has none
  if(kind!=='藍外套'){s.of('plain');s.box(0,-.075,.074,.062,.022,.002,0xeee7cf);for(let n=0;n<4;n++)s.box(-.020+n*.0135,-.075,.0755,.006,.012+.002*((i+n)%2),.0006,0x3a2f2a);}s.of();
};
/** x,z,yaw: middle of the rail and where its front is. from: which garment hangs under the lamp at first. */
function laundryRail(zone,{x=90.30,z=6.80,yaw=-H,from=3.45,solid=true}={}){
  const room=tagRoom(zone),item=stopById('s1'),g=root(zone,'YellowTag_S1',{x,z,yaw}),n=item.panel.garments.length,pitch=CHAIN.long/n,{straight:L,r,high}=CHAIN,front=[.60,.46];
  thing(g,'laundry-rail',s=>{
    s.of('metal');for(const e of [-1,1]){s.cylinder(e*L/2,.98,0,.026,.026,1.96,steel);s.cylinder(e*L/2,.016,0,.030,.032,.032,iron);s.box(e*L/2,.018,0,.09,.036,.66,iron);s.box(e*L/2,high+.075,0,.05,.03,.60,iron);}
    const oval=(y,rad,wire,tone)=>{const at=[];for(let i=0;i<=48;i++){const [a,b]=onChain(i/48*CHAIN.long);at.push([a,y,b*rad]);}s.tube(at,wire,tone,96);};oval(high+.055,1,.016,steel);oval(high+.030,1,.007,iron);
    s.box(0,high+.075,0,L,.05,.07,iron);s.rounded(-.10,high+.135,0,.36,.15,.20,.02,0x5f7a73);s.cylinder(.12,high+.135,0,.055,.055,.06,iron,0,H,18);s.of('rubber');s.tube([[-.10,high+.10,.10],[.2,high+.02,.3],[front[0],high-.2,front[1]-.03],[front[0],1.16,front[1]-.02]],.009,dark,20);
    // the arm of the lamp, over the middle of the front; the box with the button on its own foot
    s.of('metal');s.tube([[0,high+.10,.02],[0,high+.20,.20],[0,high+.17,.42],[0,high+.10,.44]],.012,iron,14);s.lathe(0,high+.02,.44,[[.075,0],[.060,.05],[.022,.085],[.0,.085]],iron,undefined,20);
    s.cylinder(front[0],.50,front[1],.017,.017,1.0,steel);s.cylinder(front[0],.012,front[1],.11,.12,.024,iron,0,0,20);s.of('paint');s.rounded(front[0],1.06,front[1],.13,.19,.075,.012,0x9a9c8a);s.of();
  },0,0,0,0,false);
  const key=thing(g,'rail-button',s=>{s.of('paint');s.cylinder(0,0,0,.030,.032,.022,0x2f7a4a,H,0,18);s.of('metal');s.ring(0,0,-.006,.036,.005,steel);s.of();},front[0],1.085,front[1]+.045);
  const lamp=new THREE.Mesh(new THREE.CircleGeometry(.062,20),new THREE.MeshBasicMaterial({color:0xd84a32}));lamp.rotation.x=H;lamp.position.set(0,high+.017,.44);lamp.name='YellowLamp';lamp.userData.moves=true;g.add(lamp);const shine=light(g,.52,0xd84a32,0,high-.04,.47);
  const hung=item.panel.garments.map(([kind],i)=>thing(g,'garment-'+i,garment(kind,i),0,high,0));
  const jacket=hung[n-1],slip=print('collar',200,110,(c,w,h)=>{aged(c,w,h,'#e6dcbd');pen(c,'無名，',w/2,46,40,'#8d2f24',{align:'center',family:'serif'});pen(c,'不洗。',w/2,94,40,'#8d2f24',{align:'center',family:'serif'});}),form=print('consent',260,360,(c,w,h)=>{aged(c,w,h,'#e9e1c6');c.fillStyle='rgba(60,70,64,.8)';c.fillRect(30,26,200,20);c.strokeStyle='rgba(40,40,36,.75)';c.lineWidth=4;for(let row=0;row<5;row++){c.beginPath();for(let u=0;u<=18;u++)c.lineTo(28+u*[11,7,9,10,6][row],90+row*44+4*sin(u*1.9+row));c.stroke();}c.strokeStyle='#8358a8';c.lineWidth=6;c.beginPath();for(let u=0;u<=9;u++)c.lineTo(150+u*8,318+8*sin(u*1.7));c.stroke();});
  const pinned=paper(jacket,slip,.074,.041,.0,-.098,.082,{roll:.06,glow:.10}),consent=paper(jacket,form,.090,.125,.022,-.150,.082,{roll:-.05,glow:.10});
  const {pivot}=room.tag(g,'s1',front[0],.975,front[1]+.044);
  if(solid){g.updateMatrixWorld(true);const box=new THREE.Box3(new V(-L/2-.34,0,-.34),new V(L/2+.34,1.95,.40)).applyMatrix4(g.matrixWorld);zone.colliders.push(box);}
  room.offer(g,'TAG_S1',[1.40,1.50,.40],[.14,1.05,.44]);
  // gone: metres the chain has run. The garment under the lamp is the one its strip or its slip is read from.
  const rail=room.rail??={gone:from*pitch,speed:0,held:false,goal:null};
  const draw=()=>{hung.forEach((mesh,i)=>{const [a,b,w]=onChain(rail.gone-i*pitch);mesh.position.set(a,high,b);mesh.rotation.y=w;mesh.rotation.z=.05*rail.speed/item.panel.speed*sin(this_time*6+i);});const at=underLamp(item,rail.gone,pitch),on=at>=0;lamp.material.color.setHex(on?0x57d98c:0xd84a32);shine.material.color.setHex(on?0x57d98c:0xd84a32);lit(shine,.24);};let this_time=0;
  /** down: the chain runs. up(seconds held): it runs on until something hangs before the lamp, if it was only a touch. */
  room.act('rail',{down(sound){rail.held=true;rail.goal=null;rail.since=9;rail.sound=sound;},up(seconds){rail.held=false;if(seconds<.45)rail.goal=(Math.floor(rail.gone/pitch+.02)+1)*pitch;return rail;},under:()=>underLamp(item,rail.gone,pitch),still:()=>!rail.held&&rail.goal===null&&rail.speed===0});
  room.onTick((dt,ctx,t)=>{
    this_time=t;const want=rail.held||rail.goal!==null?item.panel.speed:0;if(!want&&!rail.speed)return;
    rail.speed=want;if(want){rail.since+=dt;if(rail.since>.9){rail.since=0;S.motorSound(ctx.sound,g.getWorldPosition(new V()).setY(1.9),1.3);}
      rail.gone+=want*dt;if(rail.goal!==null&&rail.gone>=rail.goal){rail.gone=rail.goal;rail.goal=null;}}
    if(!rail.held&&rail.goal===null){rail.speed=0;S.knockSound(ctx.sound,g.getWorldPosition(new V()).setY(1.9),[0],150);}
    key.position.z=front[1]+(rail.held?.036:.045);draw();
  });
  room.onChange(s=>{const half=s.half.includes('s1'),done=s.solved.includes('s1');if(half&&underLamp(item,rail.gone,pitch)!==n-1)rail.gone=(n-1)*pitch;pinned.visible=!done;consent.visible=done;pivot.visible=!s.done.includes('s1');draw();});return g;
}

// ---- 二院 2F: the tape deck -----------------------------------------------------------------------------------------------------------------------
/** x,z,yaw: middle of the table on the floor and where its front is. */
function tapeDeck(zone,{x=75.0,z=-19.1,yaw=0,solid=true}={}){
  const room=tagRoom(zone),g=root(zone,'YellowTag_S2',{x,z,yaw});
  thing(g,'tape-table',s=>{
    s.of('wood');s.rounded(0,.73,0,1.30,.036,.65,.012,oak);for(const e of [-1,1]){s.box(e*.60,.36,0,.045,.71,.56,0x4a3524);}s.box(0,.58,-.27,1.16,.22,.02,0x4a3524);
    // the deck, its lid up; the box of the monitor
    s.of('metal');s.rounded(-.30,.812,.02,.44,.118,.34,.010,0x565e5a);s.box(-.30,.874,.02,.41,.006,.31,0x2d3331);s.box(-.30,.884,-.02,.25,.018,.16,dark);for(const e of [-1,1]){s.cylinder(-.30+e*.055,.894,-.02,.020,.020,.012,0xb9c2bb,0,0,14);}for(let i=0;i<5;i++)s.box(-.42+i*.058,.884,.135,.046,.018,.028,i===2?0x8d3b30:0x9aa49e);
    s.box(-.30,.952,-.155,.27,.17,.014,0x3f4744,0,0,-.22);s.of('plain');s.box(-.12,.8875,.10,.05,.002,.03,0xd9cf9f);s.of('metal');s.tube([[-.16,.815,.19],[-.16,.815,.232],[-.44,.815,.232],[-.44,.815,.19]],.008,steel,10);
    s.of('paint');s.rounded(.29,.918,-.02,.36,.335,.33,.030,0x4b524e);s.rounded(.29,.918,.150,.335,.31,.016,.020,0x23292a);s.of('metal');for(let i=0;i<2;i++)s.cylinder(.43,.80+i*.045,.160,.011,.011,.014,steel,H);s.of('rubber');s.tube([[.12,.83,-.17],[.02,.77,-.22],[-.08,.80,-.16]],.006,dark,8);
    s.of('plain');s.box(.50,.752,.21,.15,.006,.10,cream,0,.2);s.of();
  },0,0,0,0,false);
  const tapeMap=torn=>print('cassette-'+torn,480,154,(c,w,h)=>D.drawCassette(c,w,h,{torn}));thing(g,'cassette',s=>{s.of('rubber');s.rounded(0,.013,0,.188,.025,.104,.004,dark);s.of();},.02,.749,.205,.16,false);
  const label=paper(g,tapeMap(false),.180,.058,.02,.7755,.205,{pitch:-H,yaw:.16,glow:.10});
  const still=print('monitor-still',440,320,(c,w,h)=>D.drawFrame(c,w,h,'01:38')),snow=print('monitor-snow',160,120,(c,w,h)=>{for(let y=0;y<h;y+=2)for(let i=0;i<w;i+=2){const v=(Math.imul(i*73+y*151+7,2654435761)>>>24);c.fillStyle=`rgb(${v*.8|0},${v*.9|0},${v*.86|0})`;c.fillRect(i,y,2,2);}});snow.wrapS=snow.wrapT=THREE.RepeatWrapping;
  const own=snow.clone();own.userData={};own.needsUpdate=true;const screen=new THREE.Mesh(new THREE.PlaneGeometry(.262,.196),new THREE.MeshBasicMaterial({map:own}));screen.position.set(.268,.935,.1595);screen.name='YellowScreen';screen.userData.moves=true;g.add(screen);const shine=light(g,.62,0x9fc4b8,.27,.93,.20);
  const {pivot}=room.tag(g,'s2',-.24,.752,.334);if(solid){g.updateMatrixWorld(true);zone.colliders.push(new THREE.Box3(new V(-.65,0,-.325),new V(.65,1.1,.325)).applyMatrix4(g.matrixWorld));}
  room.offer(g,'TAG_S2',[1.20,.66,.60],[0,.88,.06]);let held=false,beat=0;
  room.onChange(s=>{held=s.solved.includes('s2');screen.material.map=held?still:own;label.material.map=label.material.emissiveMap=tapeMap(held);pivot.visible=!s.done.includes('s2');lit(shine,.10);});
  room.onTick((dt,ctx)=>{if(held)return;beat+=dt;if(beat<(ctx.calm?.6:.07))return;beat=0;own.offset.set(Math.random(),Math.random());lit(shine,.09+.05*Math.random());});return g;
}

// ---- 二院 5F: the bell of 504, and a red tag -----------------------------------------------------------------------------------------------------------
/** x,y,z,yaw: middle of the bell push on the wall. inside: where the second lamp is in the room, {x,y,z,yaw}, if it can be seen. */
function bell(zone,{x=67.85,y=1.25,z=-15.88,yaw=0,inside=null}={}){
  const room=tagRoom(zone),g=root(zone,'YellowTag_S5',{x,y,z,yaw}),sock=[.105,-.045];
  thing(g,'bell-push',s=>{
    s.of('plain');s.rounded(-.055,.0,.010,.090,.135,.020,.008,ivory);s.of('metal');s.ring(-.055,-.018,.021,.026,.004,brass);s.of('plain');s.cylinder(-.055,-.018,.026,.021,.023,.012,0xefe8d0,H,0,20);
    // his lamp: a socket of brass on a piece of wood, a wire he laid neatly
    s.of('wood');s.rounded(-.055,.128,.010,.064,.076,.020,.006,oak);s.of('metal');s.cylinder(-.055,.128,.026,.021,.024,.014,brass,H,0,18);s.of('rubber');s.tube([[-.030,.120,.010],[.02,.118,.008],[.055,.09,.007],[sock[0],sock[1]+.05,.007]],.0036,0x9b9b8e,12);for(const [a,b] of [[.005,.1185],[.062,.082]])s.box(a,b,.010,.010,.012,.004,steel);
    s.of('plain');s.rounded(sock[0],sock[1],.012,.088,.088,.024,.008,ivory);s.of('rubber');for(const e of [-1,1])s.box(sock[0]+e*.012,sock[1],.0245,.004,.016,.002,dark);s.of();
  },0,0,0,0,false);
  const plug=s=>{s.of('rubber');s.rounded(0,0,.016,.040,.032,.028,.007,0x8f8f82);s.of('metal');for(const e of [-1,1])s.box(e*.012,0,-.004,.003,.011,.016,brass);s.of();};
  const out=new THREE.Group(),inn=new THREE.Group();g.add(out,inn);
  thing(out,'plug-out',s=>{s.of('rubber');s.tube([[-.055,-.066,.012],[-.052,-.13,.018],[0,-.205,.022],[.055,-.23,.022],[.092,-.205,.024],[.100,-.180,.026]],.0045,0x9b9b8e,18);s.of();});const hang=thing(out,'plug',plug,.103,-.165,.026);hang.rotation.set(-1.25,.3,.2);
  thing(inn,'plug-in',s=>{s.of('rubber');s.tube([[-.055,-.066,.012],[-.045,-.13,.020],[.02,-.165,.026],[.080,-.13,.034],[sock[0],sock[1]-.020,.046]],.0045,0x9b9b8e,16);s.of();});thing(inn,'plug',plug,sock[0],sock[1],.030);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.0155,14,10),new THREE.MeshStandardMaterial({color:0x7a1c14,roughness:.3,emissive:0xff3a22,emissiveIntensity:0}));bulb.position.set(-.055,.128,.040);bulb.userData.moves=true;bulb.name='YellowBulb';g.add(bulb);const shine=light(g,.34,0xff4a2c,-.055,.128,.062);
  let second=null;if(inside){const other=root(zone,'YellowTag_S5_inside',inside);thing(other,'bell-lamp',s=>{s.of('wood');s.rounded(0,0,.010,.08,.08,.020,.006,oak);s.of('metal');s.cylinder(0,0,.026,.024,.028,.014,brass,H,0,18);s.of('paint');s.oval(0,0,.040,.020,.020,.018,0x8a2418);s.of();},0,0,0,0,false);second=light(other,.9,0xff4a2c,0,0,.07);}
  paper(g,print('plug-note',300,170,(c,w,h)=>{aged(c,w,h,'#e3dabc');pen(c,'評鑑要拍照，',w/2,74,44,'#26333f',{align:'center',family:'cursive'});pen(c,'線先拔掉。',w/2,130,44,'#26333f',{align:'center',family:'cursive'});}),.104,.059,sock[0]+.118,sock[1]+.010,.004,{roll:.05,glow:.06});
  const a=room.tag(out,'s5',.103,-.176,.034),b=room.tag(inn,'s5',sock[0],sock[1]-.016,.046);
  room.offer(g,'TAG_S5',[.46,.62,.14],[.05,-.09,.06]);let flash=-1,faint=0;
  const glow=k=>{bulb.material.emissiveIntensity=k*3;lit(shine,k*.95);if(second)lit(second,k>.3?k:0);};
  room.onChange(s=>{const plugged=s.half.includes('s5');out.visible=!plugged;inn.visible=plugged;a.pivot.visible=b.pivot.visible=!s.done.includes('s5');faint=plugged?.16:0;if(flash<0)glow(faint);});
  room.act('flash',done=>{flash=0;room.flashed=done;});
  room.onTick((dt,ctx)=>{if(flash<0)return;flash+=dt;const beat=flash/.62;glow(beat<3?(ctx.calm?.8:beat%1<.55?1:.05):faint);if(flash>2.2){flash=-1;glow(faint);const done=room.flashed;room.flashed=null;done?.();}});return g;
}
/** The counterpart: a repair that was never done. Only to be read. x,y,z: the empty hook. */
export function redTag(zone,{x=66.35,y=1.30,z=.12,yaw=0}={}){
  const room=tagRoom(zone),g=root(zone,'RedTag_S5',{x,y,z,yaw}),map=print('red-tag',330,570,(c,w,h)=>{aged(c,w,h,'#a83a2c');for(let i=0;i<20;i++){c.fillStyle='rgba(60,10,6,.07)';c.beginPath();c.ellipse((i*97)%w,(i*173)%h,60,20,i,0,7);c.fill();}c.fillStyle='#1f0c08';c.beginPath();c.arc(w/2,40,12,0,7);c.fill();c.strokeStyle='#e9d9b8';c.lineWidth=5;c.strokeRect(24,70,w-48,130);pen(c,'故障',w/2,164,92,'#f0e2c2',{align:'center',family:'serif'});
    c.strokeStyle='rgba(28,14,10,.85)';c.lineWidth=5;for(let r=0;r<4;r++){c.beginPath();for(let u=0;u<=20;u++)c.lineTo(30+u*[13,11,13,7][r],248+r*42+5*sin(u*2.2+r));c.stroke();}c.strokeStyle='#f0e2c2';c.lineWidth=4;c.strokeRect(24,412,w-48,130);c.save?.();c.translate?.(w/2,478);c.rotate?.(-.12);c.strokeStyle='#3a0a06';c.lineWidth=6;c.strokeRect(-62,-34,124,68);pen(c,'已閱',0,20,54,'#3a0a06',{align:'center',family:'serif'});c.restore?.();});
  thing(g,'empty-hook',s=>{s.of('wood');s.rounded(0,.005,.009,.20,.085,.018,.006,oak);s.of('metal');s.tube([[0,.016,.016],[0,.010,.052],[0,-.010,.060],[0,-.012,.046]],.005,brass,8);s.of();},0,0,0,0,false);
  const {pivot,sheet}=room.tag(g,'s5',0,-.008,.052,{red:true});sheet.material.map=sheet.material.emissiveMap=map;
  paper(pivot,print('loan-stub',200,110,(c,w,h)=>{aged(c,w,h,'#e6dcbd');c.strokeStyle='rgba(40,40,36,.8)';c.lineWidth=5;for(let r=0;r<2;r++){c.beginPath();for(let u=0;u<=16;u++)c.lineTo(16+u*(r?8:10.5),36+r*38+5*sin(u*2+r));c.stroke();}}),.062,.036,.022,-TAG.string-TAG.h-.004,.008,{roll:-.12,glow:.08});
  room.offer(g,'RED_TAG_S5',[.34,.44,.14],[0,-.15,.08]);return g;
}

// ---- 1F: the crayon picture ----------------------------------------------------------------------------------------------------------------------------------
const WINDOWS=Object.entries(D.PICTURE.windows);
/** x,y,z,yaw: the middle of the four sheets on the wall, 2 by 1.2 m. */
export function playPicture(zone,{x=-6.65,y=1.35,z=-8.21,yaw=P}={}){
  const room=tagRoom(zone),g=root(zone,'PlayPicture',before({x,y,z,yaw})),R=D.PICTURE,ids=WINDOWS.map(([id])=>id),hooked=WINDOWS.filter(([id])=>id!=='6f');
  const art=paper(g,print('crayon-picture',1800,1080,D.drawPicture),R.w,R.h,0,0,.010,{glow:.07});art.userData.moves=false;
  thing(g,'picture-hooks',s=>{s.of('wood');s.box(0,0,.003-RAIL/2,R.w+.03,R.h+.03,.006+RAIL,0x6a5a3c);s.of('metal');for(const [,[a,b]] of WINDOWS){s.ring(a,b,.0115,R.r+.001,.0028,brass);s.oval(a,b,.014,.013,.015,.012,0xb9ad8c);s.cylinder(a,b+.013,.012,.006,.006,.012,brass);}for(const [,[a,b]] of hooked)s.tube([[a,b-R.hook+.012,.010],[a,b-R.hook+.008,.026],[a,b-R.hook-.006,.032],[a,b-R.hook-.012,.022]],.0026,brass,7);s.of();},0,0,0,0,false);
  // A warm round of light for each window, one drawing for all; the paper behind the hole takes most of it.
  const warm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowMap(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),ids.length*2);warm.name='PlayPicture_glow';warm.userData.moves=true;warm.raycast=()=>{};warm.renderOrder=3;g.add(warm);
  const cards=new THREE.InstancedMesh(new THREE.PlaneGeometry(TAG.w*.80,TAG.h*.80),Object.assign(plain(tagMap('2f','done')),{side:THREE.DoubleSide}),hooked.length);cards.material.emissive.setHex(0xffffff);cards.material.emissiveMap=cards.material.map;cards.material.emissiveIntensity=.09;cards.name='PlayPicture_tags';cards.userData.moves=true;cards.raycast=()=>{};g.add(cards);
  const strings=addModel(g,'yellow-short-string',s=>{s.of('cloth');s.tube([[0,.002,0],[-.008,-.020,.002],[0,-.040,.003]],.0014,purple,4);s.tube([[0,.002,0],[.008,-.020,.002],[0,-.040,.003]],.0014,purple,4);s.of();}),cords=new THREE.InstancedMesh(strings.geometry,strings.material,hooked.length);strings.removeFromParent();cords.name='PlayPicture_cords';cords.userData.moves=true;cords.raycast=()=>{};g.add(cords);
  const level=Object.fromEntries(ids.map(id=>[id,0])),up=Object.fromEntries(ids.map(id=>[id,0])),m=new THREE.Matrix4(),tone=new THREE.Color();let show=null,blink=-1;
  const draw=t=>{
    WINDOWS.forEach(([id,[a,b]],i)=>{const k=level[id]*(1+.03*sin(t*7+i*2))+(id==='6f'&&blink>=0?.85*(blink%1<.45?1:.1):0);for(const [n,size,power,z] of [[0,.105,1.3,.0145],[1,.27,.55,.040]]){m.makeScale(k>.01?size:1e-5,k>.01?size:1e-5,1).setPosition(a,b,z);warm.setMatrixAt(i*2+n,m);warm.setColorAt(i*2+n,tone.setRGB(1*k*power,.70*k*power,.30*k*power));}});warm.instanceMatrix.needsUpdate=true;if(warm.instanceColor)warm.instanceColor.needsUpdate=true;
    hooked.forEach(([id,[a,b]],i)=>{const on=id==='garage'||id!=='1f'&&up[id],turn=.05*sin(i*4.7)+(show?.03*sin(t*5+i):0);m.makeRotationZ(turn).setPosition(a,b-R.hook-.004,.034);cords.setMatrixAt(i,on?m:m.clone().scale(new V(1e-5,1e-5,1e-5)));m.makeRotationZ(turn).setPosition(a,b-R.hook-.004,.034).multiply(new THREE.Matrix4().makeTranslation(0,-.038-TAG.h*.40,.002+.0006*i));cards.setMatrixAt(i,on?m:m.scale(new V(1e-5,1e-5,1e-5)));});cards.instanceMatrix.needsUpdate=cords.instanceMatrix.needsUpdate=true;
  };
  room.offer(g,'PLAY_PICTURE',[R.w,R.h,.08],[0,0,.05]);
  room.onChange(s=>{for(const id of ids){const on=id==='garage'||s.hung.includes(id)||id==='1f'&&s.lit&&!(room.ending&&room.ending.t<END.lamps);if(show?.ids.includes(id))continue;up[id]=on?1:0;level[id]=on?1:0;}draw(room.time);});
  /** The tags go on their hooks and the bulbs come on, one after the other, half a second apart. */
  room.act('hang',(list,{sound}={},done)=>{show={ids:list,t:0,n:0,sound,done};for(const id of list){up[id]=0;level[id]=0;}draw(room.time);});
  room.act('nine',()=>{blink=0;});let idle=0;
  room.onTick((dt,ctx,t)=>{
    if(show){show.t+=dt;while(show.n<show.ids.length&&show.t>=.25+show.n*.5){up[show.ids[show.n]]=1;S.clickSound(show.sound,g.getWorldPosition(new V()));show.n++;}
      show.ids.forEach((id,i)=>{level[id]=ctx.calm?clamp(show.t-.25-i*.5)>0?1:0:ramp(show.t,.33+i*.5,.70+i*.5);});draw(t);if(show.t>.8+show.ids.length*.5){const done=show.done;show=null;done?.();}return;}
    if(blink>=0){blink+=dt/.8;draw(t);if(blink>=2){blink=-1;draw(t);}return;}
    idle+=dt;if(idle>.12&&!ctx.calm&&g.parent?.visible!==false){idle=0;draw(t);}
  });return g;
}

// ---- 1F: both switches ------------------------------------------------------------------------------------------------------------------------------------------
/** x,z,yaw: the piece of wall; low and high: how high the two hang. */
export function playSwitches(zone,{x=-7.88,z=-8.21,yaw=P,low=1.00,high=1.60}={}){
  const room=tagRoom(zone),g=root(zone,'PlaySwitches',before({x,y:0,z,yaw}));
  thing(g,'old-switch',s=>{s.of('plain');s.rounded(0,0,.012,.090,.130,.024,.010,0x6b4528);s.cylinder(0,0,.026,.030,.033,.012,0x54341c,H,0,24);s.oval(0,-.006,.042,.010,.016,.016,0x9a7048);s.of('metal');for(const e of [-1,1])s.cylinder(0,e*.050,.025,.005,.005,.003,brass,H);s.of('paint');s.box(0,.10,.003,.012,.07,.006,0xa29a7c);s.of();},0,high,-RAIL,0,false);
  thing(g,'switch-box',s=>{s.of('wood');s.rounded(-.028,-.045,-RAIL/2+.001,.236,.33,RAIL,.006,oak);s.of('plain');s.rounded(0,0,.011,.120,.160,.022,.008,0xe0d7ba);s.box(0,0,.0225,.092,.130,.002,0x23282a);s.of('metal');s.rounded(0,.026,.026,.074,.034,.008,.003,0xc9bd94);for(let i=0;i<4;i++)s.cylinder(-.027+i*.018,.026,.031,.004,.004,.004,brass,H);s.of();},0,low,0,0,false);
  const WIRE={green:0x3f7d4a,red:0xb23a2c,purple:0x8a55b4,black:0x23262a},loose=thing(g,'loose-wires',s=>{s.of('rubber');Object.values(WIRE).forEach((tone,i)=>s.tube([[-.027+i*.018,-.050,.024],[-.030+i*.020,-.066,.046],[-.022+i*.014,-.092,.058+.004*(i%2)],[-.015+i*.010,-.112,.052]],.0030,tone,10));s.of('plain');s.rounded(.0,-.118,.054,.066,.036,.020,.006,0xe2d8b8);s.of();},0,low,0);
  const wrap=paper(g,print('five-stamps',220,120,(c,w,h)=>{aged(c,w,h,'#e2d8b8');pen(c,'集滿五張',w/2,76,46,'#37352f',{align:'center',family:'cursive'});}),.064,.034,0,low-.118,.0648,{glow:.08});
  const cover=new THREE.Group();g.add(cover);thing(cover,'switch-cover',s=>{s.of('plain');s.rounded(0,-.072,.006,.116,.156,.012,.008,cream);s.of('metal');for(const y of [0,-.144])s.cylinder(0,y,.013,.0055,.0055,.003,steel,H);s.of('rubber');s.box(0,-.072,.0126,.030,.050,.002,0x3a3a30);s.of();});
  const lever=thing(cover,'switch-lever',s=>{s.of('plain');s.rounded(0,0,.010,.020,.034,.018,.005,0xf0e9d2);s.of();},0,-.072,.010);
  paper(g,print('pencil',760,170,(c,w,h)=>{c.clearRect(0,0,w,h);c.globalAlpha=.86;pen(c,'紫的先接，那是備援。',14,64,56,'#37393b',{family:'cursive',weight:'600'});pen(c,'再來紅、黑、綠。',40,138,56,'#37393b',{family:'cursive',weight:'600'});c.globalAlpha=1;}),.40,.0895,.02,low+.225,.004-RAIL,{roll:.02,clear:true});
  const {sheet}=room.tag(g,'1f',-.115,low-.02,.018),print2=paper(g,print('small-thumb',90,110,(c,w,h)=>{c.clearRect(0,0,w,h);D.thumbPrint(c,w/2,h/2,38,'#5a2f7d',1,.25);}),.022,.027,.078,low-.030,.0045,{clear:true});
  room.offer(g,'TAG_1F',[.40,.46,.16],[-.02,low-.06,.08]);room.offer(g,'PLAY_HIGH_SWITCH',[.30,.30,.10],[0,high,0]);let down=0;
  const pose=s=>{const shut=s.wired;loose.visible=wrap.visible=!shut;cover.position.set(shut?0:.052,low+.072,shut?.022:.028);cover.rotation.set(shut?0:-.10,0,shut?0:2.55);lever.rotation.x=down?.42:-.42;};
  room.onChange(s=>{down=s.lit&&!room.ending?1:room.ending&&room.ending.t<END.click?0:s.lit?1:0;pose(s);sheet.material.map=sheet.material.emissiveMap=tagMap('1f',s.lit&&!(room.ending&&room.ending.t<END.thumb)?'child':'open');print2.visible=s.lit&&!(room.ending&&room.ending.t<END.thumb);});
  return g;
}

// ---- 1F: dim until the end, and the end -----------------------------------------------------------------------------------------------------------------------------
const END={still:0,click:2.5,lamps:3.2,row:.35,voice:5.5,thumb:8,nine:10.6,last:14.6,long:18,bright:1.4,hold:20,sink:4};
/** The lamps of the play room and of the hall. wing: the room. hall: [x1,z1,x2,z2] whose lamps answer; desk: where they lead to. dim and bright: parts of the built strength. */
export function playLights(zone,{wing:id='1f_play',hall=[-21.5,-9,16.5,12.5],desk=[-12.1,-4.0],dim=.25,bright=1.33}={}){
  const room=tagRoom(zone),wing=zone.wings?.find(other=>other.id===id);if(!wing)return null;
  const mine=[...(wing.borrowed||[]).map(loan=>({at:loan.here,key:'power',base:loan.here.power})),...wing.lights.map(lamp=>({at:lamp,key:'intensity',base:lamp.intensity}))],tubes=[],dull=new THREE.MeshBasicMaterial({color:0x39403c});
  wing.group.traverse(o=>{if(o.userData?.practicalEmitter)tubes.push({mesh:o,on:o.material});});
  const set=k=>{for(const lamp of mine)lamp.at[lamp.key]=lamp.base*(dim+(bright-dim)*k);for(const {mesh,on} of tubes)mesh.material=k>.5?on:dull;};
  const inside=(p,[a,b,c,d]=hall)=>p.x>a&&p.x<c&&p.z>b&&p.z<d;let rows=null,after=-1;
  /** Everything that burns in the hall, in rows from the play room to the desk of the guard. */
  const gather=()=>{
    const lent=new Set((zone.lampClaims||[]).map(claim=>claim.light)),[ax,az]=wing.openings[0]?.door||wing.point,[dx,dz]=[desk[0]-ax,desk[1]-az],long=Math.hypot(dx,dz)||1,list=[],p=new V();
    zone.zoneGroup.traverse(o=>{const tube=o.userData?.practicalEmitter;if(!(o.isPointLight||o.isRectAreaLight)&&!tube||lent.has(o))return;for(let up=o;up;up=up.parent)if(up===wing.group)return;o.getWorldPosition(p);if(!inside(p))return;
      list.push({o,far:((p.x-ax)*dx+(p.z-az)*dz)/long+.35*Math.hypot(p.x-ax,p.z-az),base:tube?o.material.color.clone():o.intensity});});
    list.sort((a,b)=>a.far-b.far);const n=Math.min(8,Math.max(1,Math.ceil(list.length/2)));return list.map((lamp,i)=>({...lamp,row:Math.floor(i*n/list.length)}));
  };
  const hallTo=k=>{for(const lamp of rows||[]){const v=1+(END.bright-1)*k(lamp.row);if(lamp.base.isColor)lamp.o.material.color.copy(lamp.base).multiplyScalar(v);else lamp.o.intensity=lamp.base*v;}};
  room.onChange(s=>{if(!room.ending)set(s.lit?1:0);});
  /** Two seconds of nothing, a click with nobody near it, and then the light goes on ahead of one. */
  room.act('ending',ctx=>{room.ending={t:0,said:new Set(),...ctx};room.stamp='';});
  room.onTick((dt,ctx)=>{
    const e=room.ending;
    if(after>=0){after+=dt;hallTo(()=>1-ramp(after,END.hold,END.hold+END.sink));if(after>END.hold+END.sink){hallTo(()=>0);rows=null;after=-1;}}
    if(!e){if(ctx.ui&&ctx.quiet&&nineDue(ctx.manager||null)&&ctx.eye&&(inside(ctx.eye)||inside(ctx.eye,wing.rect))){room.ending={t:END.nine-1,said:new Set(['click','lamps','voice','thumb']),late:true};}return;}
    const before=e.t;e.t+=dt;const reach=at=>before<at&&e.t>=at,point=wing.group.getWorldPosition(new V()).set(...(room.switchAt||[-7.88,1,-8.21])),say=(line,ms)=>ctx.ui?.showSubtitle?.(line.who,line.text,ms);
    if(reach(END.click)&&!e.late){ctx.sound?.playDoorLockClack?.();room.sync(ctx.manager||null,true);say(YELLOW.ending[0],2900);}
    if(e.t>=END.lamps&&!e.late){
      if(!e.said.has('lamps')){e.said.add('lamps');S.lampSound(ctx.sound,point,true);rows=gather();after=-1;room.sync(ctx.manager||null,true);}
      const t=e.t-END.lamps;set(ctx.calm?ramp(t,0,1.6):t>.30?1:t>.16?0:.8);const most=Math.max(1,...(rows||[]).map(lamp=>lamp.row+1));
      if(rows)hallTo(row=>ctx.calm?ramp(t,.3,2.4):ramp(t,.25+row*END.row,.45+row*END.row));if(!ctx.calm)for(let row=0;row<most;row++)if(reach(END.lamps+.25+row*END.row))S.clickSound(ctx.sound,point);
    }
    if(reach(END.voice)&&!e.late)say(YELLOW.ending[1],2400);
    if(reach(END.thumb)&&!e.late){room.sync(ctx.manager||null,true);say(YELLOW.ending[2],3400);}
    if(reach(END.nine)&&nineDue(ctx.manager||null)){e.nine=true;room.play('nine');say(YELLOW.nine[0],3900);}
    if(e.nine&&reach(END.last)){sayNine(ctx.manager||null);say(YELLOW.nine[1],5200);}
    if(e.t>=(e.nine?END.long:END.nine+.4)){room.ending=null;if(rows)after=0;e.done?.();room.sync(ctx.manager||null,true);}
  });return room;
}
/** The sign-in book of the play room: give the sheet that is there already (its data goes away, the words follow the night). */
export function playBook(zone,sheet){
  const room=tagRoom(zone),id='1F_PLAY_BOOK';if(!sheet)return null;
  sheet.userData={...(sheet.userData.footprint?{footprint:sheet.userData.footprint}:{}),interactable:true,type:TAG_TYPE,id,label:YELLOW.book.label};if(!zone.interactables.includes(sheet))zone.interactables.push(sheet);room.objects.set(id,sheet);room.stamp='';return sheet;
}
/** All of the play room at once. */
function playRoom(zone,{picture,switches,lights,book}={}){
  const room=tagRoom(zone);playPicture(zone,picture);playSwitches(zone,switches);const s={x:-7.88,z:-8.21,low:1,...switches};room.switchAt=[s.x,s.low,s.z];playLights(zone,lights);
  playBook(zone,book||zone.interactables.find(o=>(o.userData?.id)==='1F_PLAY_BOOK'));
}

// ---- two small things that answer (RoomMoments.js) ----------------------------------------------------------------------------------------------------------------------
/** A wind-up clock with two bells on a bedside table: call it among the moments of the room, guardAlarm({piece},S)(w,m,x,y,z,yaw). */
export const guardAlarm=({piece},sounds)=>(w,m,x,y,z,yaw=0)=>{
  const clock=piece(w.group,'alarm-clock',s=>{s.of('metal');s.cylinder(0,.080,0,.062,.062,.055,0x4f6a5e,H,0,28);s.ring(0,.080,.028,.060,.005,brass);s.of('plain');s.cylinder(0,.080,.0285,.054,.054,.002,0xe9e0c2,H,0,28);for(let i=0;i<12;i++){const a=i*P/6;s.box(.045*sin(a),.080+.045*cos(a),.0302,.003,i%3?.006:.011,.001,dark,-a);}s.box(.0139,.072,.0312,.005,.032,.001,dark,-2.094);s.of('metal');for(const e of [-1,1]){s.lathe(e*.034,.150,0,[[.027,0],[.024,.014],[.0,.024]],brass,undefined,16);s.cylinder(e*.030,.143,0,.004,.004,.02,steel);s.tube([[e*.030,.026,.012],[e*.044,.002,.018]],.005,steel,2);}s.tube([[-.030,.176,0],[0,.196,0],[.030,.176,0]],.004,steel,8);s.of();},x,y,z,yaw);
  const hand=piece(clock,'alarm-hand',s=>{s.of('plain');s.box(0,.020,0,.0035,.044,.001,0x8d2f24);s.of();},0,.080,.0318),hammer=piece(clock,'alarm-hammer',s=>{s.of('metal');s.cylinder(0,.012,0,.002,.002,.026,steel);s.cylinder(0,.026,0,.006,.006,.012,steel,0,H);s.of();},0,.146,0);
  const box=new THREE.Mesh(new THREE.BoxGeometry(.26,.24,.18),AIR);box.position.y=.10;clock.add(box);
  return m.add(clock,{id:'GUARD_ALARM',label:YELLOW.alarm.label,long:6.4,hold:1,when:1.9,say:[...YELLOW.alarm.say],sound:(s,p)=>{sounds.bellSound(s,p,1960,1.5);sounds.beatSound?.(s,p,[0,.12,.24,.36,.48,.60,.72,.84,.96,1.08]);sounds.clickSound(s,p);},play:t=>{const ring=t>0&&t<1.5?1:0;clock.rotation.z=ring*.05*sin(t*70);hammer.rotation.z=ring*.55*sin(t*70);hand.rotation.z=-P*2/60*2+.05*sin(t*9)*(t>0&&t<6.4?1:0);}});
};
/** A rack of small tubes on a shelf, a gold star on each, a card before it: coldStars({piece,glow,lit,swell},S)(w,m,x,y,z,yaw). */
export const coldStars=({piece,glow,lit:shine,swell},sounds)=>(w,m,x,y,z,yaw=0)=>{
  const star=(s,x,y,z,r,c)=>{for(let k=0;k<3;k++)s.box(x,y,z,r*2,r*.52,.0012,c,k*P/3);s.oval(x,y,z,r*.62,r*.62,.0012,c);};
  const rack=piece(w.group,'star-rack',s=>{s.of('metal');s.box(0,.010,0,.38,.012,.09,steel);s.box(0,.070,0,.38,.006,.09,steel);for(const e of [-1,1])s.box(e*.186,.045,0,.006,.08,.09,steel);for(let i=0;i<7;i++){const x=-.150+i*.050;s.of('plain');s.cylinder(x,.062,0,.0115,.0095,.095,i===6?0xcfd6cf:0x8d3b36,0,0,12);s.cylinder(x,.114,0,.013,.013,.014,i===6?0x9aa8a2:0x6d4f8f,0,0,12);s.box(x,.060,.0118,.016,.030,.001,cream);star(s,x,.098,.0140,.0095,0xd9ab3a);}s.box(.02,.030,.075,.17,.10,.002,0xeee7cf,.03,0,-.32);for(let r=0;r<3;r++)s.box(.015,.052-r*.022,.0835-.004*r*0,.13-.03*(r%2),.004,.0008,0x5a5648,.03,0,-.32);star(s,.092,.062,.079,.010,0xd9ab3a);s.of();},x,y,z,yaw);
  const box=new THREE.Mesh(new THREE.BoxGeometry(.42,.24,.20),AIR);box.position.y=.08;rack.add(box);
  const gleam=glow(rack,'star-gleam',220,40,c=>{for(let i=0;i<7;i++){const g=c.createRadialGradient(20+i*30,20,1,20+i*30,20,14);g?.addColorStop?.(0,'rgba(255,228,140,1)');g?.addColorStop?.(1,'rgba(255,228,140,0)');c.fillStyle=g||'#ffe48c';c.fillRect(i*30+4,0,32,40);}},.365,.066,0,.098,.020);
  return m.add(rack,{id:'COLD_STARS',label:YELLOW.stars.label,long:5.4,hold:2,when:1.4,say:[...YELLOW.stars.say],sound:(s,p)=>{sounds.bellSound(s,p,2640,1.6);},play:t=>shine(gleam,.8*swell(t,.2,1.3,3.4,5.2))});
};

// ---- where -------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const BUILD={'1f':playRoom,'2f':lightTable,'3f':fourSheets,'4f':talkingMachine,'5f':toolBoard,'7f':roundTable,'8f':passage,s1:laundryRail,s2:tapeDeck,s5:bell,red:redTag};
/** One stop of a floor, with the measures of the script wherever none are given. */
export const placeStop=(zone,id,places={})=>BUILD[id](zone,places);
/** Everything TagPlaces.js has for a floor. Called once, after its rooms and their moments stand (WingRooms.js). */
export function installTags(zone,zoneId){
  for(const [id,places] of TAG_PLACES[zoneId]||[])placeStop(zone,id,places);
}
