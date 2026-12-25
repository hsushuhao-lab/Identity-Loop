import * as THREE from 'three';
import {asset,solid} from './ArtDetails.js';
import {getMaterials,materialForSurface} from './MaterialRegistry.js';
import {paperWall} from './HospitalWallpaper.js';
import {hospitalPhone} from './HospitalPhone.js';
import {buildEquipmentAttendant} from './EquipmentAttendant.js';
import {addStaff} from './NightWitnesses.js';
import {addBedsidePatient} from './BedsidePatient.js';
import {STALKER_KNIFE,buildKnife,buildKnifeStalker} from './KnifeStalker.js';
import {TYPED,gouges,print,written} from './PaperPaint.js';
export * from './PaperPaint.js';

// Rooms, papers, hands and people for the ending films. Each place a film visits
// is a small room of its own, set far apart from the others in one scene; the
// fog hides the rest and one lamp moves along with the camera.

export const FILM_ASSETS=Object.freeze(['workDesk','hospitalBed','officeChair','printer']);
export const FILM_SURFACES=Object.freeze(['wood','plaster','terrazzo','vinyl']);

/** A sheet drawn on a canvas. draw(c,w,h) may be run again with redraw(...args). */
export function sheet(parent,{at=[0,0,0],size=[.3,.2],px=1100,turn=[-Math.PI/2,0,0],glow=0,rough=.94,clear=false,name=''},draw){
  const canvas=document.createElement('canvas');
  canvas.width=px;canvas.height=Math.round(px*size[1]/size[0]);
  const context=canvas.getContext('2d'),map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  const material=glow
    ?new THREE.MeshBasicMaterial({map,transparent:clear,side:THREE.DoubleSide})
    :new THREE.MeshStandardMaterial({map,roughness:rough,transparent:clear,side:THREE.DoubleSide});
  if(glow)material.color.setScalar(glow);
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(...size),material);
  mesh.name=name;mesh.position.set(...at);mesh.rotation.set(...turn);mesh.receiveShadow=!glow;parent.add(mesh);
  const redraw=(...args)=>{context.save();context.clearRect(0,0,canvas.width,canvas.height);draw(context,canvas.width,canvas.height,...args);context.restore();map.needsUpdate=true;};
  redraw();
  return {mesh,canvas,context,redraw};
}
/** Builds one film's scene and hands out its rooms. */
export class FilmKit{
  constructor(name){
    this.scene=new THREE.Scene();this.scene.name=name;
    this.scene.background=new THREE.Color(0x070c0a);this.scene.fog=new THREE.Fog(0x0b120f,5,17);
    this.m=getMaterials();this.shots={};this.ticks=[];this.rooms=0;
    this.scene.add(this.ambient=new THREE.HemisphereLight(0xb9c8c0,0x241f19,.62));
    const lamp=this.lamp=new THREE.SpotLight(0xfff1d6,30,13,.95,.85,1.5);
    lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.0004;lamp.shadow.normalBias=.015;lamp.shadow.camera.near=.1;lamp.shadow.camera.far=13;
    this.fill=new THREE.PointLight(0x8fb0b4,1.6,9,1.7);
    this.scene.add(lamp,lamp.target,this.fill);
  }

  /** An empty place far from the last one. */
  place(name){
    const group=new THREE.Group();group.name=name;group.position.x=40*this.rooms++;
    this.scene.add(group);return group;
  }
  /** Floor and three walls. The open side is behind the camera (+z). */
  room(name,{zone='first_campus_3f',size=[4,2.9,4],ceiling=true,back=true}={}){
    const group=this.place(name),[w,h,d]=size,{m}=this;
    solid(group,materialForSurface('floorTile',w,d),[0,-.05,0],[w,.1,d]);
    const wall=(at,s)=>paperWall(solid(group,m.wall,at,s),zone);
    if(back)wall([0,h/2,-d/2],[w,h,.12]);
    for(const x of [-w/2,w/2])wall([x,h/2,0],[.12,h,d]);
    for(const x of [-w/2+.07,w/2-.07])solid(group,m.wallBumper,[x,.95,0],[.03,.14,d]);
    if(ceiling)solid(group,materialForSurface('ceiling',w,d),[0,h+.05,0],[w,.1,d]);
    return group;
  }
  /** Camera positions are given in the room's own metres. light: {at, look, power, color}. */
  shot(name,group,from,to,look,extra={}){
    const x=group.position.x,shift=p=>[p[0]+x,p[1],p[2]];
    this.shots[name]={from:shift(from),to:shift(to||from),look:shift(look),...extra,
      ...(extra.lookTo?{lookTo:shift(extra.lookTo)}:{}),group:x,light:extra.light||{}};
  }
  enter(name){
    const shot=this.shots[name];if(!shot)return;
    const {at,look,power=26,color=0xfff1d6,fill=1.4,fillAt,ambient=.62,angle=.95}=shot.light,x=shot.group;
    const from=at||[shot.from[0]-x-.7,2.5,shot.from[2]+.4],target=look||[shot.look[0]-x,shot.look[1],shot.look[2]];
    this.lamp.position.set(from[0]+x,from[1],from[2]);this.lamp.target.position.set(target[0]+x,target[1],target[2]);this.lamp.target.updateMatrixWorld();
    this.lamp.color.set(color);this.lamp.intensity=power;this.lamp.angle=angle;
    const f=fillAt||[from[0]*-1,1.6,from[2]];
    this.fill.position.set(f[0]+x,f[1],f[2]);this.fill.intensity=fill;this.ambient.intensity=ambient;
  }
  tick(fn){this.ticks.push(fn);}

  // --- furniture and things ------------------------------------------------

  desk(group,at=[0,0,0],scale=[1.15,1,1.15],turn=0){
    const desk=asset(group,'workDesk',at,scale,turn);
    if(!desk){solid(group,this.m.doorWood,[at[0],.74,at[2]],[1.5,.04,.75]);return .76;}
    group.updateMatrixWorld(true);return new THREE.Box3().setFromObject(desk).max.y;
  }
  chair(group,at,turn=0){return asset(group,'officeChair',at,[1,1,1],turn)||new THREE.Group();}
  terminal(group,at,draw,{turn=0,size=[.46,.34]}={}){
    const set=new THREE.Group();set.position.set(...at);set.rotation.y=turn;group.add(set);
    solid(set,this.m.wallDark,[0,.27,-.13],[size[0]+.09,size[1]+.1,.26],.03);
    solid(set,this.m.metal,[0,.04,-.12],[.26,.08,.24],.02);
    solid(set,this.m.wallDark,[0,.012,.2],[.46,.024,.17],.008);
    for(let row=0;row<4;row++)for(let i=0;i<13;i++)if((row+i)%7||row<3)solid(set,this.m.counterTop,[-.195+i*.0325,.028,.146+row*.033],[.026,.012,.026],.004).castShadow=false;
    const screen=sheet(set,{at:[0,.28,.004],size,turn:[0,0,0],glow:1,px:920},draw);
    const light=new THREE.PointLight(0x9ed6b4,.55,1.9,2);light.position.set(0,.3,.35);set.add(light);
    return {set,...screen,light};
  }
  phone(group,at,extension='316',turn=0){
    const set=new THREE.Group();set.position.set(...at);set.rotation.y=turn;group.add(set);
    return hospitalPhone(set,extension);
  }
  /** The ledger's scraper on its chain. */
  knife(group,at,turn=[0,0,0]){
    const {knife,steel}=buildKnife();knife.position.set(...at);knife.rotation.set(...turn);group.add(knife);
    knife.traverse(o=>{if(o.isMesh)o.castShadow=true;});
    return {knife,steel};
  }
  chain(group,from,to,{links=16,sag=.05,loose=false}={}){
    const set=new THREE.Group();set.name='LedgerChain';group.add(set);
    const metal=new THREE.MeshStandardMaterial({color:0xa9adaa,metalness:.6,roughness:.36,emissive:0x2c3230,emissiveIntensity:.4});
    const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),ring=new THREE.TorusGeometry(.0085,.0021,6,12);
    for(let i=0;i<links;i++){
      const t=i/(links-1),link=new THREE.Mesh(ring,metal);
      link.position.lerpVectors(a,b,t);link.position.y-=loose?0:Math.sin(t*Math.PI)*sag;
      link.scale.set(1,1.5,1);link.rotation.set(0,i%2?Math.PI/2:0,Math.atan2(b.x-a.x,a.y-b.y));link.castShadow=true;set.add(link);
    }
    return set;
  }
  cup(group,at,{chip=0,full=true}={}){
    const cup=new THREE.Group();cup.position.set(...at);cup.rotation.y=chip;group.add(cup);
    const glaze=new THREE.MeshStandardMaterial({color:0xe9e4d6,roughness:.3,side:THREE.DoubleSide});
    const points=[[.027,0],[.033,.004],[.036,.03],[.0385,.08],[.039,.092],[.0365,.092],[.0355,.08],[.033,.03],[.029,.009],[0,.008]].map(p=>new THREE.Vector2(...p));
    const shell=new THREE.LatheGeometry(points,72),rim=shell.attributes.position;
    // A bite out of the rim, on the side that faces local +z.
    for(let i=0;i<rim.count;i++)if(rim.getY(i)>.085){const a=Math.atan2(rim.getX(i),rim.getZ(i)),bite=Math.max(0,1-(a/.34)**2);if(bite>0)rim.setY(i,.092-.017*bite**.6*(1+.18*Math.sin(a*37)));}
    shell.computeVertexNormals();
    const body=new THREE.Mesh(shell,glaze);body.castShadow=true;body.name='ChippedCup';cup.add(body);
    const handle=new THREE.Mesh(new THREE.TorusGeometry(.024,.0052,8,20,Math.PI*1.15),glaze);handle.position.set(.038,.05,0);handle.rotation.z=-Math.PI*.57;handle.castShadow=true;cup.add(handle);
    const coffee=new THREE.Mesh(new THREE.CircleGeometry(.0362,32),new THREE.MeshStandardMaterial({color:0x1c120b,roughness:.16}));
    coffee.rotation.x=-Math.PI/2;coffee.position.y=.078;coffee.visible=full;coffee.name='CupCoffee';cup.add(coffee);
    return {cup,coffee};
  }
  /** A ward door in its frame. Opens away from the camera. */
  door(group,at,{number='409',size=[1.02,2.12],turn=0,glass=true,hinge=-1,leafColor=0x9eac9f}={}){
    const set=new THREE.Group();set.position.set(...at);set.rotation.y=turn;group.add(set);
    const [w,h]=size,{m}=this;
    for(const x of [-w/2-.045,w/2+.045])solid(set,m.metal,[x,h/2,0],[.09,h+.09,.2]);
    solid(set,m.metal,[0,h+.045,0],[w+.18,.09,.2]);
    const pivot=new THREE.Group();pivot.position.set(hinge*w/2,0,0);set.add(pivot);
    const leaf=new THREE.MeshStandardMaterial({color:leafColor,roughness:.6});
    const mid=-hinge*w/2;
    solid(pivot,leaf,[mid,h/2,0],[w-.012,h,.05]);
    solid(pivot,m.stainless,[mid,.16,.029],[w-.06,.28,.006]);
    solid(pivot,m.stainless,[-hinge*(w-.13),1.02,.055],[.13,.026,.03]);
    solid(pivot,m.metal,[-hinge*(w-.075),1.02,.032],[.05,.19,.018]);
    if(glass){
      solid(pivot,m.metal,[mid,1.6,.027],[.27,.47,.012]);
      const pane=new THREE.Mesh(new THREE.PlaneGeometry(.22,.42),new THREE.MeshStandardMaterial({color:0x0a100f,roughness:.12,metalness:.2}));pane.position.set(mid,1.6,.035);pivot.add(pane);
    }
    if(number)sheet(set,{at:[w/2+.26,1.62,.09],size:[.26,.13],turn:[0,0,0],px:520,rough:.5},(c,W,H)=>{c.fillStyle='#f1eee2';c.fillRect(0,0,W,H);c.fillStyle='#2f584b';c.fillRect(0,0,W,H*.2);print(c,number,W/2,H*.8,H*.6,{align:'center',weight:'700'});});
    return {set,pivot,width:w,height:h};
  }
  seal(door){
    // The strip pasted across the gap of 409. Its corner lifts by itself.
    const strip=sheet(door.set,{at:[-.03,1.24,.034],size:[1.16,.13],turn:[0,0,-.06],px:1400},(c,W,H)=>{
      c.fillStyle='#e6e0c8';c.fillRect(0,0,W,H);c.fillStyle='#8c2a21';c.fillRect(0,0,W,H*.09);c.fillRect(0,H*.91,W,H*.09);
      print(c,'封閉整修　禁止進入　409',W/2,H*.66,H*.44,{align:'center',weight:'700',color:'#8c2a21'});
    });
    const corner=new THREE.Mesh(new THREE.PlaneGeometry(.12,.13),new THREE.MeshStandardMaterial({color:0xf0ead2,roughness:.95,side:THREE.DoubleSide}));
    const pivot=new THREE.Group();pivot.position.set(.55,1.205,.036);pivot.rotation.z=-.06;corner.position.x=.06;pivot.add(corner);door.set.add(pivot);
    return {strip,pivot};
  }
  badge(group,at,draw,{turn=[0,0,0],size=[.096,.062]}={}){
    const set=new THREE.Group();set.position.set(...at);set.rotation.set(...turn);group.add(set);
    solid(set,new THREE.MeshStandardMaterial({color:0xd6d3c6,roughness:.35}),[0,0,-.0025],[size[0]+.006,size[1]+.006,.0045],.002);
    solid(set,this.m.stainless,[0,size[1]/2+.012,0],[.03,.02,.007],.003);
    const face=sheet(set,{at:[0,0,.0004],size,turn:[0,0,0],px:900,rough:.4},draw);
    return {set,...face};
  }
  /** A forearm and hand, from the elbow at `at` along `towards`. roll turns it about its own length. */
  arm(group,at,towards,{side=1,bare=false,band=false,roll=0,sleeve=0xe6e3d6}={}){
    const shell=new THREE.Group(),rig=buildEquipmentAttendant(shell),elbow=rig.elbows[side<0?0:1];
    const holder=new THREE.Group();holder.position.set(...at);group.add(holder);
    const along=new THREE.Vector3(...towards).normalize();
    holder.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),along).premultiply(new THREE.Quaternion().setFromAxisAngle(along,roll));
    elbow.position.set(0,0,0);elbow.rotation.set(0,0,0);holder.add(elbow);
    const skin=new THREE.MeshStandardMaterial({color:0xb4886d,roughness:.72});
    elbow.traverse(o=>{
      if(!o.isMesh)return;
      if(o.name.startsWith('Attendant_Hand'))o.material=skin;
      else o.material=bare?skin:new THREE.MeshStandardMaterial({color:sleeve,roughness:.92});
      o.castShadow=true;
    });
    if(bare){
      const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.052,.056,.12,28,1,true),new THREE.MeshStandardMaterial({color:sleeve,roughness:.94,side:THREE.DoubleSide}));
      cuff.position.y=-.055;cuff.castShadow=true;elbow.add(cuff);
      for(const y of [-.083,-.098,-.113]){const fold=new THREE.Mesh(new THREE.TorusGeometry(.054,.006,8,28),cuff.material);fold.rotation.x=Math.PI/2;fold.position.y=y;elbow.add(fold);}
    }
    const made={holder,elbow,skin,hand:elbow.children.find(child=>child.isGroup)};
    if(band)made.band=this.band(elbow,[0,-.222,0]);
    return made;
  }
  /** Closes a hand: shorter, thicker, the thumb folded across. */
  fist({hand}){hand.scale.set(1.02,.66,1.75);hand.position.y=-.262;}
  /** Where a point of `object` is, in the metres of `group`. */
  within(group,object,point){group.updateWorldMatrix(true,true);return group.worldToLocal(object.localToWorld(new THREE.Vector3(...point))).toArray();}
  /** The plastic wristband. Its print faces local -Z... turn the arm so that side is up. */
  band(parent,at,{radius=.037}={}){
    const height=.03,canvas=document.createElement('canvas');canvas.width=2048;canvas.height=230;
    const c=canvas.getContext('2d'),map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;map.wrapS=THREE.RepeatWrapping;
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,height,48,1,true),new THREE.MeshStandardMaterial({map,roughness:.34,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.08}));
    mesh.position.set(...at);mesh.castShadow=true;mesh.name='Wristband';parent.add(mesh);
    const box={x:1090,y:36,w:330,h:112};
    const redraw=({scraped=0,name=0}={})=>{
      const {width:W,height:H}=canvas;
      // Read with the fingers pointing up, the way the wearer holds it.
      c.setTransform(-1,0,0,-1,W,H);
      c.fillStyle='#ece9da';c.fillRect(0,0,W,H);c.fillStyle='#b9c6c0';c.fillRect(0,0,W,12);c.fillRect(0,H-12,W,12);
      print(c,'不詳男',box.x,box.y+94,104,{weight:'700',color:'#20282a'});
      print(c,'1998-ER-0217',box.x+4,H-30,52,{weight:'500',color:'#20282a',font:TYPED});
      print(c,'青嶺醫療中心',620,H*.62,62,{color:'#50655d'});
      gouges(c,box.x-10,box.y,box.w,box.h-4,scraped,{ground:'#dedbcb',count:58});
      // Small, crowded against the left edge of the space.
      written(c,'張守恆',box.x-2,box.y+76,56,{amount:name,color:'#1d2b4d',weight:'600'});
      map.needsUpdate=true;
    };
    redraw();
    return {mesh,redraw};
  }
  /** The other duty doctor. */
  him(group,at,facing=0){
    const root=new THREE.Group();group.add(root);
    const figure=buildKnifeStalker(root);root.position.set(...at);root.rotation.y=facing;
    figure.pose(1,{mode:'stand'});
    return figure;
  }
  /** Someone the player knows by name. id picks face and clothes. */
  person(group,[id,name,job,color],at,facing=0,pose={}){
    const hold={apparition:true,distance:0,heading:facing,...pose};
    addStaff(null,[id,name,job,0,0,facing,color],false,0,hold);
    const holder=new THREE.Group();holder.position.set(...at);group.add(holder);holder.add(hold.root);
    return {root:hold.root,head:hold.head,holder};
  }
  /** The first-line doctor's own face, from the shoulders up. */
  face(color=0x87988e){
    const shell=new THREE.Group(),someone=this.person(shell,['er','','',color],[0,0,0],0);
    const head=someone.head;head.removeFromParent();head.position.set(0,0,0);head.rotation.set(0,0,0);
    return head;
  }
  bed(group,at=[0,0,0],turn=0){return asset(group,'hospitalBed',at,[1,1,1],turn)||solid(group,this.m.bedSheet,[at[0],.55,at[2]],[.95,.2,2]);}
  /** The man in 409-A on his back, head towards -z unless turned. Four straps with their buckles. */
  lying(group,at,{strapped=true,turn=Math.PI}={}){
    const patient=new THREE.Group();patient.name='Patient409A';patient.position.set(...at);patient.rotation.y=turn;group.add(patient);
    const skin=new THREE.MeshStandardMaterial({color:0xb58a70,roughness:.8});
    addBedsidePatient(patient,skin,1,new THREE.MeshStandardMaterial({color:0xe9e5d3,roughness:.4}));
    // Everyone else in the hospital's beds has a face already. This one is his.
    for(const part of ['_Face','_Neck']){const mesh=patient.getObjectByName(patient.name+part);if(mesh&&part==='_Face')mesh.visible=false;}
    for(const mesh of patient.children)if(mesh.geometry?.type==='SphereGeometry')mesh.visible=false;
    const head=this.face();head.rotation.order='YXZ';
    const pillow=new THREE.Group();pillow.position.set(0,.03,.62);pillow.rotation.x=Math.PI/2;pillow.add(head);patient.add(pillow);
    const leather=new THREE.MeshStandardMaterial({color:0x4b3626,roughness:.86}),steel=new THREE.MeshStandardMaterial({color:0xc9cdc8,metalness:.6,roughness:.3,emissive:0x30342f,emissiveIntensity:.4});
    const straps=[];
    if(strapped)for(const [x,y,z,w] of [[-.292,-.085,-.17,.15],[.292,-.085,-.17,.15],[-.13,-.05,-.66,.25],[.13,-.05,-.66,.25]]){
      const strap=new THREE.Group();strap.position.set(x,y,z);patient.add(strap);
      const over=new THREE.Mesh(new THREE.TorusGeometry(w*.42,.011,8,26,Math.PI),leather);over.scale.set(1,.72,4.2);over.castShadow=true;strap.add(over);
      const tail=new THREE.Mesh(new THREE.BoxGeometry(w*.62,.006,.044),leather);tail.position.set(Math.sign(x)*w*.62,.004,0);tail.castShadow=true;strap.add(tail);
      const buckle=new THREE.Mesh(new THREE.TorusGeometry(.024,.0045,8,20),steel);buckle.rotation.x=-Math.PI/2;buckle.scale.set(1,1.2,1);buckle.position.set(0,w*.42*.72+.014,0);buckle.castShadow=true;strap.add(buckle);
      const pin=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.042,8),steel);pin.rotation.z=Math.PI/2;pin.position.copy(buckle.position);strap.add(pin);
      straps.push({strap,over,tail,buckle,pin,open:0});
    }
    return {patient,skin,straps,head};
  }
  pen(group,at,turn=[0,0,0],ink=0x8f1f1c){
    const pen=new THREE.Group();pen.position.set(...at);pen.rotation.set(...turn);group.add(pen);
    const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.0048,.0048,.12,14),new THREE.MeshStandardMaterial({color:ink,roughness:.32}));barrel.position.y=.066;pen.add(barrel);
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.0046,.014,14),new THREE.MeshStandardMaterial({color:0x2a2a28,roughness:.5}));tip.rotation.x=Math.PI;tip.position.y=-.001;pen.add(tip);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.0053,.0053,.03,14),new THREE.MeshStandardMaterial({color:new THREE.Color(ink).multiplyScalar(.6),roughness:.3}));cap.position.y=.128;pen.add(cap);
    pen.traverse(o=>{if(o.isMesh)o.castShadow=true;});
    return pen;
  }

  finish(){
    const kit=this;
    return {scene:this.scene,shots:this.shots,exposure:1.08,enter:name=>kit.enter(name),
      update(dt,state){for(const tick of kit.ticks)tick(dt,state);}};
  }
}
/** Points a knife or pen so that its tip is at `tip` and the grip lies off along `back`. */
export function aim(object,tip,back,length=0){
  const away=new THREE.Vector3(...back).normalize();
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),away);
  object.position.set(...tip).addScaledVector(away,length);
}
export const BLADE=STALKER_KNIFE.handle+STALKER_KNIFE.blade;
/** Moves value towards target at a steady rate; used for everything a mark sets going. */
export const glide=(value,target,rate,dt)=>value<target?Math.min(target,value+rate*dt):Math.max(target,value-rate*dt);
export const smooth=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t);};
