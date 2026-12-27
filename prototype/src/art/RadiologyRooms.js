// RadiologyRooms.js - the X-ray department in the north-west of the second floor of the first campus, wall to wall: behind
// the desk with its lead window the X-ray room, from there the dark room and the store for the films, which open into each
// other as well; on the other side of the desk the room for ultrasound.
import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import * as K from './WingKit.js';
import {basin,couch,doctorDesk,doctorChair,patientStool,viewer} from './ClinicKit.js';
import {rnd} from './FinishPieces.js';
import {jugs} from './IcuKit.js';
import {board} from './UpperParts.js';

const H=Math.PI/2,P=Math.PI,{printed}=K,loose={solid:false};
const {oak,walnut,steel,chrome,iron,rubber,white,cream,bone,red}=K.C;
const DADO=0x4d6a70;
/** The whole department, wall face to wall face, and the lines of its inner walls: beside the X-ray room, before the desk,
    beside the ultrasound, between the dark room and the films. */
const [WEST,NORTH,EAST,SOUTH]=[-21.9,-20.4,-.1,-14.62],STORE=-14.4,GLASS=-8.9,SONO=-5.5,SPLIT=-17.55;
const doc=(id,label,documentTitle,...pages)=>({id:'WING_'+id,type:'archive_document',label,documentTitle,pages});
const film=c=>{
  c.fillStyle='#c9ded8';c.fillRect(0,0,768,320);
  const plate=(x,w,draw)=>{
    const g=c.createRadialGradient(x+w/2,150,10,x+w/2,150,170);g.addColorStop(0,'#5d7f7b');g.addColorStop(1,'#0c1716');
    c.fillStyle=g;c.fillRect(x,14,w,292);c.save();c.translate(x+w/2,150);c.strokeStyle='#cfe4dc';c.fillStyle='#cfe4dc';draw();c.restore();
  };
  plate(16,236,()=>{
    c.globalAlpha=.55;c.fillRect(-9,-110,18,230);c.lineWidth=7;
    for(let i=0;i<8;i++)for(const s of [-1,1]){c.beginPath();c.moveTo(s*8,-86+i*24);c.quadraticCurveTo(s*92,-96+i*25,s*80,-54+i*25);c.stroke();}
    c.globalAlpha=.3;c.beginPath();c.ellipse(18,36,40,52,.5,0,7);c.fill();c.globalAlpha=1;c.font='bold 22px monospace';c.fillText('0217',58,-116);
  });
  plate(270,220,()=>{
    c.globalAlpha=.6;c.lineWidth=12;
    for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*13,60);c.lineTo(i*24,-12);c.lineTo(i*30,-54);c.lineTo(i*33,-86+Math.abs(i)*9);c.stroke();}
    c.globalAlpha=.45;c.fillRect(-30,62,60,60);
  });
  plate(508,244,()=>{
    c.globalAlpha=.5;c.lineWidth=9;c.beginPath();c.ellipse(0,-30,68,82,0,0,7);c.stroke();c.fillRect(-26,48,52,70);
    c.fillStyle='#0c1716';c.globalAlpha=.8;for(const s of [-1,1]){c.beginPath();c.ellipse(s*26,-26,18,15,0,0,7);c.fill();}
  });
};

// ---- pieces ------------------------------------------------------------------------------------------------------------
/** A steel rack full of film jackets, four boards high. Every jacket has a coloured tab; gap: [board, place] of one that is out. */
const filmRack=(w,seed,gap)=>s=>{
  s.of('metal');for(const x of [-w/2+.02,w/2-.02])for(const z of [-.18,.18])s.box(x,1.05,z,.035,2.1,.035,iron);
  for(let j=0;j<5;j++)s.box(0,.10+j*.49,0,w,.025,.40,steel);s.box(0,1.08,-.19,w,2.0,.006,0x46524e);
  s.of('plain');const n=Math.floor((w-.10)/.046);
  for(let j=0;j<4;j++)for(let i=0;i<n;i++){
    const k=rnd(seed*31+j*97+i);if(gap&&gap[0]===j&&gap[1]===i||k<.05)continue;
    const x=-w/2+.075+i*.046,h=.36+.03*k,lean=(rnd(seed+i*7+j)-.5)*.05;
    s.box(x,.115+j*.49+h/2,.0,.034,h,.33,[0xb79f6d,0xc2ac7c,0xa99364,0xbfae86][Math.floor(k*4)],lean);
    s.box(x,.16+j*.49+.05*(i%5),.1665,.026,.030,.002,[red,0x3f6473,0x5d7d5a,0xb0913c][Math.floor(i/7)%4],lean);
  }
  s.of('paint');for(let j=0;j<4;j++)s.box(0,.10+j*.49,.203,.34,.05,.004,cream);s.of();
};
/** The jacket that slides out of the rack by itself (moment). */
export const filmJacket=s=>{s.of('plain');s.box(0,0,0,.044,.40,.34,0xc9b27a);s.box(0,.03,.171,.036,.20,.002,cream);for(let i=0;i<4;i++)s.box(0,.09-i*.035,.1725,.020,.020,.001,0x2a332e);s.of();};
/** A table with a lit pane in it, for films laid flat; a jacket, a magnifier, the book in which whoever takes one signs. */
const lightTable=s=>{
  s.of('metal');for(const x of [-.62,.62])for(const z of [-.27,.27])s.box(x,.40,z,.04,.80,.04,iron);s.box(0,.26,0,1.24,.02,.52,steel);
  s.of('wood');s.rounded(0,.83,0,1.40,.07,.66,.014,oak);s.of('lamp');s.box(-.24,.868,.0,.72,.006,.44,0xcfe0d8);
  s.of('plain');for(const [x,z,r] of [[-.42,.02,.05],[-.12,-.03,-.10]]){s.box(x,.8725,z,.25,.002,.31,0x1b2b29,0,r);s.box(x,.874,z,.15,.001,.22,0x577370,0,r);}
  s.of('metal');s.ring(-.20,.892,.15,.040,.007,chrome,H);s.tube([[-.16,.892,.15],[-.06,.880,.19]],.007,walnut,1);
  s.of('plain');for(let i=0;i<5;i++)s.box(-.30,.285+i*.014,0,.44,.012,.36,[0xb79f6d,0xc2ac7c][i%2],0,.04*i);s.of();
};
const loanBook=s=>{s.of('cloth');s.box(0,.012,0,.42,.022,.30,0x5a2f2a);s.of('plain');for(const e of [-1,1]){s.box(e*.103,.028,0,.20,.012,.28,cream);for(let i=0;i<8;i++)s.box(e*.103,.0345,-.10+i*.028,.17-(i%3)*.03,.001,.004,0x6b675a);}s.box(.12,.036,.095,.012,.010,.15,0x8d3b30,0,.5);s.of();};
/** The red lamp over the wet bench: a box with a pane of ruby glass and a pull switch. */
const safelight=s=>{s.of('metal');s.rounded(0,0,0,.30,.22,.13,.014,iron);s.box(0,.12,.02,.33,.018,.17,0x4a5450);s.of('lamp');s.box(0,-.01,.0665,.23,.15,.004,0xd8402a);s.of('metal');s.tube([[.10,-.11,.04],[.10,-.42,.04]],.003,steel,1);s.of('rubber');s.oval(.10,-.44,.04,.012,.020,.012,rubber);s.of();};
/** The ultrasound: a cabinet on castors, the round screen in its hood, keys, two probes in their holders. */
const ultrasound=s=>{
  s.of('rubber');for(const x of [-.24,.24])for(const z of [-.27,.27])s.cylinder(x,.05,z,.05,.05,.03,rubber,0,H,14);
  s.of('paint');s.rounded(0,.46,0,.56,.72,.66,.03,bone);s.rounded(0,.86,.14,.60,.10,.46,.03,0x8d938a,.10);s.rounded(0,1.18,-.08,.44,.42,.40,.04,bone);
  s.of('plain');s.box(0,.52,.332,.44,.34,.004,0x8d938a);for(let i=0;i<7;i++)s.box(0,.40+i*.035,.335,.36,.008,.002,iron);
  s.of('rubber');s.rounded(0,1.19,.115,.36,.30,.03,.012,0x111816);for(let r=0;r<3;r++)for(let i=0;i<9;i++)s.box(-.20+i*.034,.922-r*.004,.07+r*.036,.026,.012,.026,(i+r)%4?0x4a524f:cream);s.of('paint');s.oval(.19,.925,.12,.034,.026,.034,0x2c3331);
  // The gel in its bottle, a tray with paper towels, the cables of the two probes.
  s.of('plain');s.lathe(.22,1.39,-.12,[[0,0],[.030,0],[.034,.10],[.012,.13],[.010,.17],[0,.17]],0x7fa3b8,undefined,12);s.rounded(-.10,1.415,-.10,.22,.05,.18,.012,white);
  s.of('metal');for(const z of [.0,.16])s.ring(.325,.86,z,.030,.006,chrome,H);s.of('rubber');s.tube([[.325,.74,.16],[.36,.42,.22],[.33,.20,.14],[.28,.30,-.02]],.007,rubber,9);s.tube([[.325,.74,0],[.38,.46,.02],[.30,.34,-.10]],.007,rubber,8);
  s.of('paint');s.rounded(.325,.80,0,.040,.13,.030,.010,0xb7bdb0);s.of();
};
export const probe=s=>{s.of('paint');s.rounded(0,0,0,.042,.13,.032,.010,0xb7bdb0);s.of('rubber');s.rounded(0,.075,0,.062,.035,.036,.012,0x2c3331);s.of();};

// ---- the rooms ---------------------------------------------------------------------------------------------------------
export function radiology(zone){
  addWing(zone,{id:'2f_radiology',name:'放射科',rect:[STORE,NORTH,SONO,SOUTH],shared:['south'],
    openings:[{axis:'x',at:-14.5,center:-7.5,width:1.5}],sign:{title:'放射科',subtitle:'X 光・超音波・片庫',width:1.6},dado:DADO,
    lamps:[{x:-11.0,z:-17.4,color:0xcfe4e6,power:15,reach:8}],tubes:[[-11.7,-16.4],[-7.2,-17.8,true]],point:[-7.4,1.7,-16],
    furnish(w){
      // Lead window between the operator and the table.
      w.wall(GLASS,NORTH,GLASS,-19.55);w.window(GLASS,-19.55,GLASS,-17.75);w.wall(GLASS,-17.75,GLASS,SOUTH,{gap:[-16.05,1.35]});
      w.put('xray-table',K.xrayTable,-11.28,-18.05);w.put('xray-tube',K.xrayTube,-11.53,-19.37,0,{solid:false,name:'Wing_over_XrayTube'});w.solid(-11.53,-19.37,.5,.5,3);
      w.put('chest-stand',K.chestStand,-14.04,-17.25,H);w.put('lead-aprons',K.leadApron,-9.75,-20.36,0,loose);w.put('trolley',K.trolley,-13.75,-20.08,0);
      w.put('control-desk',K.controlDesk,-8.48,-18.65,H);w.put('stool',K.stool,-7.7,-18.55,0,loose);
      w.put('cassette-rack',K.cassetteRack,-7.0,-20.14);w.put('bin',K.binSmall,-8.55,-20.1);
      w.put('bench-2',s=>K.seatRow(s,2,DADO),-5.94,-18.1,-H);
      w.paper(printed(768,320,film),1.44,.6,-7.0,1.78,-20.375,0,{glow:true,name:'Wing_LightBox',data:doc('2F_FILM','看看燈箱上的片子','燈箱上的片子',
        '三張片子還夾在燈箱上，燈沒有人關。\n\n最左邊那張拍得很清楚，肋骨一根一根數得出來。右上角該貼姓名的地方，貼的是一張小紙條：「0217」。',
        '拍片的人在封套上寫：「姓名補來再發報告。」\n\n報告沒有發。')});
      w.paper(board('請先核對姓名','無手圈者，請先問本人。\n問不出來，不照。'),.72,.34,-8.79,1.66,-15.02,H);
      w.paper(board('曝光中請勿進入','紅燈亮時，門請關上。','#7a2f24'),.72,.34,-8.79,1.66,-17.22,H);
    }});
  // From the X-ray room: the dark room behind the first door, the films behind the second, and a door between the two.
  addWing(zone,{id:'2f_film',name:'暗房・片庫',parent:'2f_radiology',rect:[WEST,NORTH,STORE-.22,SOUTH],shared:['east'],
    openings:[{axis:'z',at:STORE-.11,center:-18.6,width:1.25},{axis:'z',at:STORE-.11,center:-15.9,width:1.25,sign:{title:'片庫',width:1.35}}],sign:{title:'暗房',width:1.35},dado:0x46585a,
    lamps:[{x:-18.6,z:-19.1,y:2.35,color:0xff3c22,power:7.5,reach:5.0}],tubes:[[-18.6,-16.0]],point:[-16.2,1.7,-15.9],
    furnish(w){
      w.wall(WEST,SPLIT,STORE-.22,SPLIT,{gap:[-20.5,1.25]});
      // Wet on the left, dry on the right.
      w.put('dark-sink',K.darkSink,-20.55,-20.02);w.put('safelight',safelight,-20.55,-20.33,0,{y:2.02,solid:false});
      w.put('film-line',K.filmLine,-18.1,-20.22,0,loose);w.put('film-jugs',jugs,-18.9,-20.1,0,{name:'Wing_FilmJugs'});
      w.put('enlarger',K.enlarger,-16.95,-20.06,0,{name:'Wing_Enlarger'});w.put('stool',K.stool,-17.0,-19.35,0,loose);
      w.put('crates',K.crateStack,-15.05,-20.1,.05);w.put('bin',K.binSmall,-21.65,-17.9);
      w.paper(board('暗房','先敲門，報全名。\n裡面有人應，才可以開。','#7a2f24'),.86,.41,-17.6,1.66,SPLIT-.088,P);
      // The films. One jacket is out.
      w.put('film-rack-1',filmRack(1.8,1),-20.55,-14.86,P);w.put('film-rack-2',filmRack(1.8,2,[2,20]),-18.7,-14.86,P,{name:'Wing_FilmRack'});
      w.put('film-rack-3',filmRack(1.8,3),-18.55,-17.24);
      w.put('light-table',lightTable,-16.35,-17.12);
      w.put('loan-book',loanBook,-15.95,-17.06,-.12,{y:.866,solid:false,name:'Wing_LoanBook',data:doc('2F_FILMLOG','翻看借片登記簿','借片登記簿',
        '每一袋先寫姓名，再寫號碼。\n\n十月十二日那一頁，0217 只有號碼。姓名那一格寫著：「待補」。',
        '底下還有一筆，借片的人沒有簽名。旁邊是管片子的人寫的：\n\n「他說要拿去問病人叫什麼。片子沒有還，人也沒有再來。」')});
      w.put('trolley',K.trolley,-17.4,-15.95,.5);
    }});
  (zone.loans??=[]).push({rect:[GLASS+.1,NORTH,SONO,SOUTH],bias:2,borrowed:[{from:'er_ward',nth:1,home:null,here:lampAt(-7.2,2.7,-17.4,0xd6e2dc,9,6.5)}]},{rect:[WEST,SPLIT,STORE-.3,SOUTH],bias:0,borrowed:[{from:'er_ward',nth:2,home:null,here:lampAt(-18.4,2.7,-16.0,0xdfe0c4,10,7)}]});
  addWing(zone,{id:'2f_ultrasound',name:'超音波室',parent:'2f_radiology',rect:[SONO+.22,NORTH,EAST,SOUTH],shared:['west','south'],
    openings:[{axis:'z',at:SONO+.11,center:-16.1,width:1.25}],sign:{title:'超音波室',width:1.35},dado:0x52646e,
    lamps:[{x:-2.6,z:-17.0,color:0xc6d8e0,power:11,reach:7}],borrow:['er_ward'],tubes:[[-2.7,-16.4]],point:[-3.0,1.7,-16.1],
    furnish(w){
      // The couch with its head to the wall; whoever holds the probe sits beside it and looks past it at the screen.
      w.put('couch-sono',couch(0x5d6f78),-2.4,-18.1,0);w.put('ultrasound',ultrasound,-1.55,-19.35,-.42,{name:'Wing_Ultrasound'});
      w.put('stool-sono',patientStool(0x5a4a44),-2.45,-19.05,0,loose);w.put('curtain-sono',s=>K.curtain(s,1.0,2.6,0x8a9ba0),-2.5,-16.95,0,{solid:false,name:'Wing_over_SonoCurtain'});
      w.put('cabinet-glass-4',s=>K.cabinetGlass(s,4),-2.62,-20.14,0);
      w.put('desk-sono',doctorDesk(2),-.52,-16.0,-H);w.put('chair-sono',doctorChair,-1.35,-16.0,H,loose);
      w.put('basin-sono',basin,-.62,-20.22,0);w.put('viewer-sono',viewer(.86),-.16,-17.65,-H,{y:1.72,solid:false});
      w.put('seat-sono',s=>K.seatRow(s,2,0x52646e),-3.6,-15.0,P);w.put('bin',K.binSmall,-1.35,-20.15);
      w.paper(board('檢查須知','單子和手圈要一樣。\n沒有手圈，先回急診問姓名。'),.86,.41,-2.35,1.66,SOUTH-.012,P);
    }});
}
const lampAt=(x,y,z,color,power,reach)=>({position:new THREE.Vector3(x,y,z),color:new THREE.Color(color),power,reach});

// ---- what the rooms answer (RoomMoments.js) ----------------------------------------------------------------------------
const grain=(c,w,h,n)=>{for(let i=0;i<n;i++){const v=40+(i*37)%120;c.fillStyle=`rgba(${v},${v+10},${v+14},.22)`;c.fillRect((i*53)%w,(i*i*29+i*7)%h,2+i%5,1);}};
/** What it shows with nobody on the couch: the fan of an ultrasound, and in it a bed. turned: he looks this way. */
const fan=turned=>c=>{
  c.fillStyle='#04090b';c.fillRect(0,0,320,256);c.save?.();c.beginPath();c.moveTo(160,8);c.arc(160,8,236,Math.PI*.22,Math.PI*.78);c.closePath();c.clip?.();
  c.fillStyle='#11191b';c.fillRect(0,0,320,256);grain(c,320,256,900);
  c.strokeStyle='rgba(196,214,214,.75)';c.lineWidth=5;c.beginPath();c.moveTo(66,186);c.lineTo(254,186);c.stroke();
  c.fillStyle='rgba(206,220,216,.62)';c.beginPath();c.ellipse(96,164,17,14,0,0,7);c.fill();c.beginPath();c.ellipse(158,170,52,13,0,0,7);c.fill();c.beginPath();c.ellipse(222,174,32,8,0,0,7);c.fill();
  c.fillStyle='rgba(8,12,13,.95)';for(const x of [138,196])c.fillRect(x,152,9,40);
  if(turned){c.fillStyle='rgba(4,8,9,.95)';for(const x of [90,102]){c.beginPath();c.arc(x,162,2.6,0,7);c.fill();}}
  c.restore?.();c.fillStyle='#9fb9b6';c.font='bold 20px monospace';c.fillText('409',262,30);
};
const nameless=c=>{
  // A hand coming up in the bath, the band round its wrist empty.
  c.fillStyle='#b9a99a';c.fillRect(0,0,240,300);c.fillStyle='rgba(46,30,26,.72)';c.beginPath();c.ellipse(120,196,44,50,0,0,7);c.fill();
  for(const [x,y,t,l] of [[78,122,-.42,58],[102,96,-.14,70],[126,90,.05,74],[150,102,.24,64],[176,168,.95,46]]){c.save?.();c.translate?.(x,y);c.rotate?.(t);c.beginPath();c.ellipse(0,0,11,l/2+8,0,0,7);c.fill();c.restore?.();}
  c.fillRect(88,232,64,68);c.fillStyle='#d8cdb8';c.fillRect(82,252,76,20);c.strokeStyle='rgba(46,30,26,.6)';c.lineWidth=2;c.strokeRect(82,252,76,20);
};
export function radiologyMoments({piece,glow,lit,ramp,swell},S){
  return {
    '2f_radiology'(w,m){
      const desk=w.group.getObjectByName('Wing_control-desk');if(!desk||desk.userData.interactable)return;
      const lamp=glow(w.group,'xray-on',160,64,c=>{c.fillStyle='#5a0f0a';c.fillRect(0,0,160,64);c.fillStyle='#ff5a3c';c.fillRect(6,6,148,52);c.fillStyle='#2a0705';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText('曝光中',80,43);},.42,.17,-8.80,2.42,-18.65,H);
      m.add(desk,{id:'XRAY_BUTTON',label:'按一下曝光鈕',long:4,hold:1.5,when:2.2,say:['紅燈亮了三秒。檯上沒有人，底片匣裡多了一張。','又亮了三秒。機器記的編號是 0217。'],sound:(s,p)=>{S.clickSound(s,p);S.motorSound(s,p,2.6);},play:t=>lit(lamp,swell(t,.2,.3,3.1,3.3))});
    },
    '2f_film'(w,m){
      const enlarger=w.group.getObjectByName('Wing_Enlarger'),print=glow(w.group,'dark-print',240,300,nameless,.26,.33,-16.95,.9175,-20.01,0,-H),beam=glow(w.group,'dark-beam',64,128,c=>{const g=c.createLinearGradient(0,0,0,128);g?.addColorStop?.(0,'rgba(255,196,120,.55)');g?.addColorStop?.(1,'rgba(255,196,120,.06)');c.fillStyle=g||'rgba(255,196,120,.3)';c.beginPath();c.moveTo(26,0);c.lineTo(38,0);c.lineTo(62,128);c.lineTo(2,128);c.fill();},.42,.52,-16.95,1.18,-19.98);
      m.add(enlarger,{id:'DARK_PRINT',label:'打開放大機的燈',long:9.5,hold:5.4,when:4.0,say:['相紙上慢慢浮出一隻手。手腕上有手圈，圈裡沒有字。','又洗出同一隻手。這一次，手指是張開的，像在等人握。'],sound:(s,p)=>{S.clickSound(s,p);S.waterSound(s,p,{alone:true});},
        play:t=>{lit(beam,swell(t,.1,.25,1.8,2.0)*.8);lit(print,swell(t,2.0,5.0,7.6,9.2));}});
      const rack=w.group.getObjectByName('Wing_FilmRack'),x=-18.7-(-.9+.075+20*.046),jacket=piece(w.group,'film-jacket',filmJacket,x,1.30,-14.90,P);
      m.add(rack,{id:'FILM_JACKET',label:'找 0217 的片袋',long:7.4,hold:3.2,when:1.9,say:['一個袋子自己滑出半截。袋上寫 0217，裡面是空的。','又滑出來。姓名欄被橡皮擦過，紙都擦薄了。'],sound:(s,p)=>S.slideSound(s,p,1.1),
        play:t=>{const out=ramp(t,.2,1.5)-ramp(t,5.6,7.2);jacket.position.z=-14.90-.20*out;}});
    },
    '2f_ultrasound'(w,m){
      const set=w.group.getObjectByName('Wing_Ultrasound'),yaw=-.42,at=(u,y,v)=>[-1.55+u*Math.cos(yaw)+v*Math.sin(yaw),y,-19.35-u*Math.sin(yaw)+v*Math.cos(yaw)];
      const [first,again]=[0,1].map(k=>glow(w.group,'sono-'+k,320,256,fan(!!k),.32,.256,...at(0,1.195,.133),yaw)),head=piece(w.group,'sono-probe',probe,...at(.325,.80,.16),yaw),home=head.position.y;
      m.add(set,{id:'SONO_WALL',label:'打開超音波機',long:9.6,hold:4.6,when:3.2,say:['我還沒拿起探頭，畫面就有了：一張床，有人躺著，手腕上有帶子。','還是那張床。他把頭轉過來，看著我這一邊。'],sound:(s,p,n)=>{S.motorSound(s,p,1.8);S.knockSound(s,p,n%2?[4.4,4.9,5.4,5.9]:[4.6,4.8],64);},
        play:(t,n)=>{const on=swell(t,.4,1.3,8.2,9.2)*(t<1.6?.6+.4*Math.sin(t*38):.94+.06*Math.sin(t*11)),second=n%2===0&&n>0;lit(first,second?0:on);lit(again,second?on:0);head.position.y=home+.16*(ramp(t,.1,.9)-ramp(t,8.4,9.4));}});
    }
  };
}
