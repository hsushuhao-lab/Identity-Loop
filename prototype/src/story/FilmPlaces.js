import * as THREE from 'three';
import {solid} from '../art/ArtDetails.js';
import {hospitalKey} from '../art/HospitalKey.js';
import {TYPED,INKS,sheet,paperGround,print,rule,smooth,stamp,written} from '../art/FilmKit.js';
import {materialForSurface} from '../art/MaterialRegistry.js';
import {paperWall} from '../art/HospitalWallpaper.js';
import {addCrew} from '../art/Crew.js';
import {buildHospitalWheelchair} from '../art/HospitalWheelchair.js';

// Places more than one film goes to: the corridors, 316, the fourth-floor station
// and the guard's counter. Each call builds a new copy in the given kit.

const HANGING={first_campus_3f:'三樓　316　行政區',first_campus_4f:'四樓　護理站　409'};
/** The night outside the bridge: the hill, and the other house with a few windows still lit. */
function nightOutside(c,W,H){
  const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#101d25');sky.addColorStop(.62,'#22383d');sky.addColorStop(1,'#2c4341');c.fillStyle=sky;c.fillRect(0,0,W,H);
  const hill=(base,rise,k,colour)=>{c.fillStyle=colour;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=8)c.lineTo(x,H*(base-rise*(.55*Math.sin(x*.0041*k+k)+.3*Math.sin(x*.0113*k)+.15*Math.sin(x*.031*k+2))));c.lineTo(W,H);c.fill();};
  hill(.52,.16,1,'#182a2d');
  // Drawn by the height of the strip: it runs the whole length of the bridge.
  for(let at=H*.7,k=0;at<W;at+=H*3.1,k++){
    const w=H*(k%2?1.15:1.75),top=H*(k%2?.40:.26);c.fillStyle='#111d20';c.fillRect(at,top,w,H-top);
    for(let y=top+H*.07,row=0;y<H*.92;y+=H*.135,row++)for(let x=at+H*.07,i=0;x<at+w-H*.07;x+=H*.105,i++){c.fillStyle=(row*5+i*3+k*4)%13===0?'#d9b877':'#20323a';c.fillRect(x,y,H*.055,H*.062);}
  }
  hill(.86,.05,2.3,'#0c1618');
}
/** A corridor running away from the camera, with one lamp panel for each two metres. Paper, floor and rail are the
    game's own: a film may not look like another house. */
export function corridor(kit,name,{zone='first_campus_3f',length=16,width=2.7,windows=false}={}){
  const group=kit.place(name),{m}=kit,z=-length/2;
  if(windows)zone='skybridge';
  solid(group,materialForSurface('floorTile',width,length),[0,-.05,z],[width,.1,length]);
  const wall=(at,size)=>paperWall(solid(group,m.wall,at,size),zone);
  for(const side of [-1,1]){
    const x=side*width/2;
    if(windows){
      wall([x,.45,z],[.12,.9,length]);wall([x,2.6,z],[.12,.6,length]);
      solid(group,m.wallBumper,[x-side*.03,.915,z],[.16,.03,length]);
      for(let i=0;i<=length/2;i++)solid(group,m.metal,[x,1.6,-i*2],[.1,1.5,.09]);
      solid(group,m.metal,[x,1.62,z],[.05,.04,length]);
      sheet(group,{at:[x+side*.3,1.6,z],size:[length,1.5],turn:[0,-side*Math.PI/2,0],px:3200,glow:.85},nightOutside);
    }else{
      wall([x,1.45,z],[.12,2.9,length]);
      solid(group,m.wallBumper,[x-side*.075,.95,z],[.03,.14,length]);
      solid(group,m.wallDark,[x-side*.066,.06,z],[.012,.12,length]);
      for(const at of [3.2,7.4,11.6])if(at<length-1){
        solid(group,m.doorWood,[x-side*.065,1.05,-at],[.03,2.1,1]);
        for(const edge of [-.54,.54])solid(group,m.metal,[x-side*.07,1.06,-at+edge],[.05,2.16,.07]);
        solid(group,m.metal,[x-side*.07,2.16,-at],[.05,.07,1.15]);
        solid(group,m.stainless,[x-side*.11,1.02,-at+.38],[.05,.024,.13]);
        solid(group,m.stainless,[x-side*.083,.17,-at],[.006,.24,.88]);
      }
    }
  }
  solid(group,materialForSurface('ceiling',width,length),[0,2.95,z],[width,.1,length]);
  wall([0,1.45,-length],[width,2.9,.12]);
  if(HANGING[zone]&&length>10){
    // The green board every floor of the house has over the way.
    solid(group,m.wallDark,[0,2.42,-5.32],[1.34,.27,.035],.008);for(const x of [-.56,.56])solid(group,m.metal,[x,2.72,-5.32],[.012,.36,.012]);
    sheet(group,{at:[0,2.42,-5.299],size:[1.3,.235],turn:[0,0,0],px:900,rough:.6},(c,W,H)=>{c.fillStyle='#1f5748';c.fillRect(0,0,W,H);c.strokeStyle='#c9c3a6';c.lineWidth=4;c.strokeRect(9,9,W-18,H-18);print(c,HANGING[zone],W/2,H*.66,H*.42,{align:'center',weight:'700',color:'#e9e3cc'});});
  }
  const lamps=[];
  for(let at=1;at<length;at+=2.4){
    const glow=new THREE.MeshBasicMaterial({color:0xfff0d2});
    const panel=new THREE.Mesh(new THREE.BoxGeometry(.32,.03,1.15),glow);panel.position.set(0,2.885,-at);group.add(panel);
    lamps.push({glow,at,level:1});
  }
  const set=(lamp,level)=>{lamp.level=level;lamp.glow.color.setRGB(.045+.955*level,.045+.9*level,.045+.78*level);};
  // Four real lights share the panels; more would cost every surface in the film.
  const lights=[0,1,2,3].map(i=>{const light=new THREE.PointLight(0xfff0d2,0,7,1.6);light.position.set(0,2.6,-1-i*4);group.add(light);return light;});
  const lit=()=>lights.forEach((light,i)=>{const near=lamps.filter(lamp=>Math.abs(lamp.at-(1+i*4))<2.4);light.intensity=3.4*near.reduce((sum,lamp)=>sum+lamp.level,0)/Math.max(1,near.length);});
  lit();
  return {group,lamps,set,lit};
}


/** 316 at the end of the shift: desk, terminal, telephone, ledger and the chain beside it. */
export function office(kit,name,{screen=()=>{},ledger=null,door=true}={}){
  const {m}=kit,room=kit.room(name,{size:[4.4,2.8,4.4]}),top=kit.desk(room,[0,0,-1.45],[1.3,1,1.2]);
  const terminal=kit.terminal(room,[.42,top,-1.58],screen,{turn:-.16});
  const phone=kit.phone(room,[-.74,top,-1.62],'316',.34);
  const book=new THREE.Group();book.position.set(-.18,top,-1.36);book.rotation.y=.06;room.add(book);
  solid(book,new THREE.MeshStandardMaterial({color:0x24372f,roughness:.8}),[0,.009,0],[.46,.018,.32]);
  const page=sheet(book,{at:[0,.0195,0],size:[.44,.3],px:1500},ledger||((c,W,H)=>paperGround(c,W,H)));
  const hook=[-.47,top+.004,-1.24],chain=kit.chain(room,hook,[-.43,top-.24,-1.03],{links:18,sag:-.02});
  // The doorway is on the left wall, open to the corridor.
  let doorway=null;
  if(door){
    solid(room,new THREE.MeshBasicMaterial({color:0x252c27}),[-2.128,1.05,-.2],[.012,2.1,1]);
    for(const z of [-.75,.35])solid(room,m.metal,[-2.1,1.07,z],[.12,2.16,.08]);
    solid(room,m.metal,[-2.1,2.16,-.2],[.12,.08,1.18]);
    doorway=[-1.72,0,-.2];
  }
  return {room,top,terminal,phone,book,page,hook,chain,doorway};
}

/** Lines on a green screen. Each is a string or {text,color,size,weight}. */
export function screenLines(title,lines,{size=.075,gap=.125}={}){
  return (c,W,H)=>{
    c.fillStyle='#07130f';c.fillRect(0,0,W,H);
    print(c,title,W*.05,H*.115,H*.068,{color:'#8fc9a6',font:TYPED,limit:W*.9});
    rule(c,W*.05,H*.16,W*.95,H*.16,{color:'#3d6a55',width:3});
    lines.forEach((line,i)=>{const row=typeof line==='string'?{text:line}:line;
      print(c,row.text,W*.05,H*(.285+i*gap),H*(row.size||size),{color:row.color||'#a9dcbb',font:TYPED,weight:row.weight||'500',limit:W*.9});});
  };
}

/** The first-line roster, page fourteen. struck and restored are the red pen's two strokes. */
export function rosterPage(c,W,H,{struck=0,restored=0,signed=0,plain=false}={}){
  paperGround(c,W,H,'#e9e3cf');
  print(c,'第一線值班表',W*.06,H*.12,H*.075,{weight:'700'});print(c,'第十四頁　1998.10.12',W*.94,H*.12,H*.045,{align:'right',font:TYPED});
  for(let i=0;i<6;i++)rule(c,W*.05,H*(.2+i*.13),W*.95,H*(.2+i*.13),{color:'#8b8672',width:3});
  for(const x of [.05,.27,.72,.95])rule(c,W*x,H*.2,W*x,H*.85,{color:'#8b8672',width:3});
  print(c,'日期',W*.07,H*.29,H*.055);print(c,'第一線',W*.3,H*.29,H*.055);print(c,'複核',W*.75,H*.29,H*.055);
  for(const [i,day] of [[1,'10.11'],[2,'10.12'],[3,'10.13']])print(c,day,W*.07,H*(.29+i*.13),H*.055,{font:TYPED});
  // The name that was typed there first, struck through that afternoon.
  print(c,'張守恆',W*.295,H*.578,H*.043,{color:'#8d8b80'});rule(c,W*.288,H*.567,W*.39,H*.56,{color:INKS.red,width:6});
  written(c,'李承禮',W*.45,H*.56,H*.095,{color:INKS.red});
  stamp(c,W*.83,H*.525,H*.055,['二線']);
  if(plain)return;
  if(struck>0){c.save();c.lineCap='round';rule(c,W*.44,H*.53,W*(.44+.25*Math.min(1,struck*2)),H*.52,{color:INKS.red,width:9});
    if(struck>.5)rule(c,W*.44,H*.548,W*(.44+.25*(struck*2-1)),H*.54,{color:INKS.red,width:9});c.restore();}
  written(c,'張守恆',W*.29,H*.525,H*.066,{color:INKS.red,amount:restored,weight:'600'});
  // His own hand: three large upright characters that will not stay inside the box.
  print(c,'更正簽章',W*.45,H*.685,H*.036,{color:'#8d8b80'});written(c,'李承禮',W*.585,H*.735,H*.165,{color:INKS.red,amount:signed});
}

/** The fourth-floor nurses' counter, with a printer and Lin behind it. */
export function station(kit,name,{lin=true}={}){
  const {m}=kit,room=kit.room(name,{zone:'first_campus_4f',size:[4.6,2.8,4]});
  solid(room,m.doorWood,[0,.52,-.55],[3.4,1.04,.1]);solid(room,m.counterTop,[0,1.06,-.72],[3.5,.045,.52],.012);
  for(let x=-1.4;x<=1.4;x+=.7)solid(room,m.metal,[x,.52,-.494],[.01,.98,.012]);
  const top=1.083;
  solid(room,m.wallDark,[1.05,top+.09,-.76],[.42,.18,.34],.025);solid(room,m.metal,[1.05,top+.13,-.585],[.3,.014,.02]);
  const light=solid(room,new THREE.MeshBasicMaterial({color:0x9fd6b0}),[1.2,top+.16,-.588],[.014,.014,.01]);
  solid(room,m.bedSheet,[-1.0,1.75,-1.92],[1.05,.7,.03]);
  sheet(room,{at:[-1.0,1.75,-1.9],size:[1,.66],turn:[0,0,0],px:900},(c,W,H)=>{
    c.fillStyle='#e8ebe2';c.fillRect(0,0,W,H);print(c,'四樓　32 床',W*.05,H*.14,H*.1,{weight:'700',color:'#2f584b'});
    for(let i=0;i<5;i++)rule(c,W*.04,H*(.22+i*.16),W*.96,H*(.22+i*.16),{color:'#9aa79c',width:2});
    for(let i=0;i<4;i++)rule(c,W*(.04+i*.306),H*.22,W*(.04+i*.306),H*.86,{color:'#9aa79c',width:2});
  });
  const nurse=lin?kit.person(room,['lin','林婉真','夜班護理師',0x92bab3],[-.1,0,-1.22],Math.PI):null;
  return {room,top,nurse,light};
}

/** The first-floor guard's counter: ledger, key card and the cabinet behind. */
export function guardCounter(kit,name,{guard=true}={}){
  const {m}=kit,room=kit.room(name,{zone:'first_campus_1f',size:[4.4,2.8,4]});
  solid(room,m.doorWood,[0,.5,-.5],[3.6,1,.1]);solid(room,m.counterTop,[0,1.025,-.7],[3.7,.05,.6],.012);
  const top=1.05;
  // Steel key cabinet, two rows of hooks.
  solid(room,m.metal,[.95,1.72,-1.9],[.92,.72,.1],.015);solid(room,m.wallDark,[.95,1.72,-1.845],[.84,.64,.015]);
  for(let row=0;row<2;row++)for(let i=0;i<4;i++){
    if(row===1&&i===1)continue;
    const key=hospitalKey('Cabinet_'+row+i,['1F','2F','3F','4F','B1','409','6F','8F'][row*4+i]);key.scale.setScalar(.62);key.position.set(.66+i*.2,1.95-row*.29,-1.822);room.add(key);
  }
  const lid=new THREE.Group();lid.position.set(.49,1.72,-1.84);room.add(lid);
  solid(lid,m.metal,[.46,0,.03],[.92,.72,.02]).visible=true;lid.rotation.y=-2.1;
  const him=guard?kit.person(room,['log','王世榮','夜間警衛',0x4a4538],[-.25,0,-1.25],Math.PI-.05):null;
  const lampFoot=solid(room,m.wallDark,[-1.25,top+.02,-.75],[.16,.03,.16]);solid(room,m.wallDark,[-1.25,top+.2,-.8],[.02,.36,.02]);
  const shade=new THREE.Mesh(new THREE.ConeGeometry(.12,.12,28,1,true),new THREE.MeshStandardMaterial({color:0x2b4a3d,roughness:.4,side:THREE.DoubleSide}));shade.position.set(-1.2,top+.4,-.74);shade.rotation.z=.25;room.add(shade);
  return {room,top,guard:him,lid,lampFoot};
}


// ---------------------------------------------------------------------------
// Whoever was helped tonight, in the corridor before 316 (story/AwakeHouse.js, ALLIES).

const P=Math.PI,H=P/2;
/** model: who it is (scripts/blender-people); at: where he stands while the lamps come on, one after the other. */
const CAME=Object.freeze({
  tray:[{model:'janitor',holds:'mop',pose:'stand',at:[-.78,-3.05],yaw:P-.35}],
  gauze:[{model:'waiting',pose:'stand',at:[.80,-3.85],yaw:P+.38}],
  milk:[{model:'dialysis',pose:'arms',at:[-.86,-4.95],yaw:P-.30}],
  home:[{model:'grandma',pose:'stand',at:[.34,-6.15],yaw:P+.10},{model:'grandpa',pose:'stand',at:[-.18,-6.55],yaw:P-.05},{model:'visitorf',pose:'stand',tint:0x7d6680,at:[.86,-6.95],yaw:P+.25},{model:'visitorm',pose:'stand',tint:0x958a78,at:[-.72,-7.10],yaw:P-.20}],
  wake:[{model:'sleeper',pose:'stand',at:[.90,-5.05],yaw:P+.34}],
  strip:[{model:'visitorm',pose:'seated',seat:.50,tint:0x8fa79c,at:[-.10,-4.35],yaw:P,chair:true}]
});
export const cameModels=(ids=[])=>[...new Set(ids.flatMap(id=>(CAME[id]||[]).map(who=>'person-'+who.model)))];
/** Nobody hurries them and nobody looks at the time. The lamps come on over them, from the door outwards. */
export function arrivals(kit,ids=[]){
  if(!ids.length)return null;
  const hall=corridor(kit,'WhoCame',{zone:'first_campus_3f',length:15}),zone={zoneGroup:hall.group,interactables:[],colliders:[]};
  const folk=ids.flatMap(id=>(CAME[id]||[]).map((who,i)=>{
    const [x,z]=who.at;
    if(who.chair){const chair=new THREE.Group();chair.position.set(x,0,z);chair.rotation.y=who.yaw;hall.group.add(chair);buildHospitalWheelchair(chair,{old:true});}
    return addCrew(zone,{...who,id:'came_'+id+i,x,z});
  }));
  kit.shot('came',hall.group,[.06,1.60,.55],[.02,1.60,-.35],[.0,1.22,-4.6],{secs:16,light:{at:[.2,2.7,-.6],look:[0,.9,-4.6],power:16,fill:.55,fillAt:[-.5,1.4,-1],ambient:.42}});
  kit.tick((dt,{shot,time,still})=>{
    if(shot!=='came')return;
    hall.lamps.forEach((lamp,i)=>hall.set(lamp,still?1:.12+.88*smooth((time-.3-i*.5)/.7)));hall.lit();
    const eye={x:0,z:time>9?-.35:.4};for(const one of folk)one.tick(still?.016:dt,{eye});
  });
  return hall;
}
