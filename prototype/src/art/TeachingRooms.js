// TeachingRooms.js - third floor: the back of the classroom, where the talking goes on after the reports, and what
// stands in the library.
import {aged,pen} from './FittedPieces.js';
import * as A from './ActivityKit.js';
import * as K from './WingKit.js';
import {earModel} from './ClinicKit.js';
import {papers} from './FinishPieces.js';
import {board,nightPane,paneFrame} from './UpperParts.js';

const H=Math.PI/2,P=Math.PI,{words}=K,{sin,cos}=Math,loose={solid:false};
const {iron,steel,chrome,cream,white,oak,walnut,brass}=K.C;

// ---- the back of the classroom ---------------------------------------------------------------------------------
const seminar=s=>{
  s.of('wood');s.rounded(0,.735,0,2.5,.045,1.15,.014,oak);for(const x of [-1.05,1.05]){s.box(x,.36,0,.07,.70,.80,walnut);s.box(x,.03,0,.10,.06,.96,walnut);}s.box(0,.50,0,2.05,.10,.05,walnut);
  papers(s,-.62,.758,-.18,.30,4);papers(s,.55,.758,.22,.30,3);s.of('cloth');s.box(.05,.768,-.20,.24,.022,.32,0x35524a,0,.25);s.box(-.10,.768,.24,.22,.020,.30,0x6b3a30,0,-.3);
  s.of('metal');s.tube([[.36,.762,-.30],[.50,.762,-.22]],.005,0x2b3235,1);s.lathe(.95,.758,-.30,[[.045,0],[.050,.01],[.050,.16],[.030,.20]],0x59645d,undefined,14);s.of();
};
/** On wheels, written on both sides, turned towards the tables. */
const rollingBoard=s=>{
  s.of('metal');for(const x of [-.95,.95]){s.cylinder(x,.92,0,.018,.018,1.76,chrome);s.box(x,.055,0,.05,.045,.62,steel);for(const z of [-.27,.27])s.cylinder(x,.035,z,.035,.035,.03,0x23282a,H,0,12);}s.box(0,.30,0,1.90,.03,.03,chrome);
  s.rounded(0,1.32,0,1.84,1.10,.035,.010,0x8d958c);s.of('plain');for(const f of [-1,1])s.box(0,1.32,f*.019,1.76,1.02,.004,0xdfe2d8);s.of('metal');s.box(0,.765,-.045,1.0,.018,.07,steel);for(let i=0;i<3;i++)s.cylinder(-.2+i*.16,.785,-.045,.009,.009,.12,[0x2f4a6a,0x8d3b30,0x23292a][i],0,H,8);s.of();
};
export const chart=(title,draw)=>words(480,680,c=>{
  aged(c,480,680,'#dcd3b6');c.fillStyle='#33413c';c.fillRect(0,0,480,18);c.fillRect(0,662,480,18);pen(c,title,240,68,38,'#3a2f22',{align:'center'});draw(c);
  c.strokeStyle='#8d8468';c.lineWidth=2;for(let i=0;i<9;i++){const y=140+i*58,left=i%2;c.beginPath();c.moveTo(left?34:446,y);c.lineTo(left?150:330,y+12*((i*3)%4-1));c.stroke();c.fillStyle='#6a5f49';c.fillRect(left?30:376,y+6,74,4);}
});
export const spine=c=>{c.fillStyle='#b9a785';for(let i=0;i<15;i++){const y=110+i*35,x=240+26*sin(i*.42-.6),w=54+i*2.4;c.beginPath();c.ellipse(x,y+14,w/2,13,0,0,7);c.fill();c.fillRect(x-w*.95,y+9,w*1.9,6);}c.fillStyle='#8f7e60';c.beginPath();c.moveTo(196,622);c.lineTo(286,622);c.lineTo(246,655);c.fill();};
export const heart=c=>{
  c.fillStyle='#a0564a';c.beginPath();c.moveTo(250,250);c.bezierCurveTo(360,190,410,330,340,440);c.bezierCurveTo(300,510,260,560,232,590);c.bezierCurveTo(180,540,120,460,124,360);c.bezierCurveTo(128,260,200,220,250,250);c.fill();
  c.fillStyle='#7d8fa0';c.fillRect(158,150,44,130);c.fillStyle='#b4604f';c.beginPath();c.moveTo(228,290);c.bezierCurveTo(214,130,330,120,336,240);c.lineTo(300,250);c.bezierCurveTo(296,170,254,176,264,290);c.fill();c.strokeStyle='#5f2f2a';c.lineWidth=7;c.beginPath();c.moveTo(254,300);c.bezierCurveTo(230,380,290,450,238,560);c.stroke();c.lineWidth=4;for(const [x,y] of [[300,390],[190,420],[280,470]]){c.beginPath();c.moveTo(250,360);c.quadraticCurveTo(x,y-40,x+12,y+36);c.stroke();}
};
const cabinetOfModels=s=>{
  s.of('wood');s.rounded(0,.42,0,1.6,.84,.46,.014,walnut);for(const x of [-.39,.39]){s.rounded(x,.42,.235,.74,.72,.014,.006,oak);s.of('metal');s.box(x*.24,.46,.246,.02,.10,.014,brass);s.of('wood');}s.rounded(0,.855,0,1.66,.03,.50,.010,oak);
  s.of('plain');s.lathe(-.52,.87,.02,[[.10,0],[.075,.03],[.045,.06],[.05,.10],[.095,.16],[.115,.24],[.10,.32],[.05,.37],[0,.38]],0xcbbf9f,undefined,18);for(const e of [-.036,.036])s.cylinder(-.52+e,1.105,.122,.022,.022,.012,0x2a231b,H,0,12);
  s.of('paint');s.oval(.52,1.02,0,.11,.14,.10,0xa0564a);s.tube([[.50,1.13,0],[.47,1.23,.0],[.55,1.27,.02],[.60,1.20,.03]],.026,0xb4604f,8);s.tube([[.56,1.12,-.02],[.58,1.24,-.04]],.022,0x7d8fa0,3);s.of('wood');s.cylinder(.52,.885,0,.085,.10,.03,walnut,0,0,18);s.of('metal');s.cylinder(.52,.90,0,.010,.010,.08,brass);s.of();
};
const clock=s=>{s.of('plain');s.cylinder(0,0,.012,.30,.30,.024,0xe4e0d2,H,0,32);s.of('metal');s.ring(0,0,.026,.30,.014,iron,0);for(let i=0;i<12;i++)s.box(.235*sin(i*P/6),.235*cos(i*P/6),.026,.018,i%3?.035:.075,.004,iron,0,0,-i*P/6);s.box(.045,.05,.030,.020,.15,.004,iron,0,0,-.75);s.box(-.06,-.035,.033,.014,.20,.004,iron,0,0,-4.2);s.of();};
/** Drawn where the classroom is drawn (WingRooms.js): behind the last row, x 11.4 to 16, one goes on talking at two
    tables; the long wall at z -1.3 is the outer wall of the house. */
export function classroomBack(w){
  const chair=s=>K.chair(s,0x5a4632);
  for(const z of [.75,7.15]){w.put('seminar-table',seminar,14.05,z,H);for(const u of [-.75,0,.75])for(const e of [-1,1])w.put('chair-seminar',chair,14.05+e*.86,z+u,e*-H+.12*sin(u*7+z),loose);}
  w.put('board-rolling',rollingBoard,12.0,3.95,H,{name:'Wing_RollingBoard'});
  w.paper(words(880,510,c=>{c.fillStyle='#dfe2d8';c.fillRect(0,0,880,510);c.fillStyle='rgba(96,110,104,.10)';for(let i=0;i<26;i++)c.fillRect(i*97%820,i*i*23%470,70+i*9%130,10);
    [['晨會之後要做的',46,'#2f4a6a',44],['1　補問 408C 床　夜裡聽到什麼',122,'#26332d',34],['2　院內廣播的稿子　誰寫的',180,'#26332d',34],['3　出院章　為什麼先蓋',238,'#26332d',34]].forEach(([t,y,tone,size])=>pen(c,t,40,y,size,tone));
    pen(c,'負責：＿＿＿＿',40,330,34,'#8d3b30');pen(c,'（沒有人寫名字）',330,330,28,'#8a8f86');c.strokeStyle='#8d3b30';c.lineWidth=4;c.beginPath();c.arc(150,430,38,.3,6.0);c.stroke();}),1.74,1.0,12.024,1.32,3.95,H,{name:'WingPaper'});
  w.put('models',cabinetOfModels,23.5,.75,-H,{name:'Wing_Models'});w.paper(chart('脊椎',spine),.72,1.02,23.775,1.92,.2,-H);w.paper(chart('心臟',heart),.72,1.02,23.775,1.92,1.2,-H);
  w.put('ear-model',earModel,23.42,1.38,-H,{y:.87,solid:false,scale:.8});
  // Two windows in the outer wall, to the hill, and the clock between them.
  for(const [i,x] of [14.2,19.4].entries()){
    w.paper(nightPane(i+1),1.5,1.05,x,1.72,-1.285,0);w.put('pane-frame-15',paneFrame(1.5,1.05),x,-1.29,0,{y:1.72,solid:false});
    w.put('curtain-class',s=>{s.of('cloth');for(const e of [-1,1])s.drape(e*.98,2.42,.07,.42,1.15,4,.040,0x5f7268);s.of('wood');s.box(0,2.45,.07,2.5,.04,.04,walnut);s.of();},x,-1.27,0,loose);
  }
  w.put('clock',clock,16.8,-1.30,0,{y:2.25,solid:false});
  w.paper(board('晨會七點半','報告的人站前面。\n名字要寫，寫全名。','#33413c'),.86,.41,16.8,1.62,-1.285,0);
  w.put('stacked-chairs',s=>{for(let i=0;i<4;i++){s.of('metal');for(const x of [-.19,.19])for(const z of [-.17,.19])s.box(x,.22+i*.085,z-.012*i,.022,.44,.022,iron);s.of('wood');s.rounded(0,.45+i*.085,-.012*i,.44,.03,.42,.010,0x5a4632);s.rounded(0,.74+i*.085,-.20-.012*i,.42,.22,.025,.008,0x5a4632);}s.of();},22.4,-.95,0);
}

// ---- the library ------------------------------------------------------------------------------------------------
const newBooks=s=>{
  s.of('wood');s.rounded(0,.62,-.02,1.24,1.24,.30,.012,0x6b5238);for(let j=0;j<3;j++){s.block(0,.30+j*.36,.15,1.16,.022,.16,.006,oak,-.55);s.box(0,.245+j*.36,.215,1.16,.05,.018,oak);}
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){if((i+j*3)%7===5)continue;s.of('cloth');s.block(-.42+i*.28,.43+j*.36,.115,.19,.25,.028,.004,[0x35524a,0x8d3b30,0xb09a5e,0x3f5a70,0x6b3a30,0x59645d][(i+j*2)%6],-.32);s.of('plain');s.block(-.42+i*.28,.45+j*.36,.131,.11,.05,.002,.0005,0xe2d8bd,-.32);}
  s.of('wood');s.rounded(0,1.27,-.02,1.30,.05,.34,.012,walnut);s.of();
};
const bookDrop=s=>{s.of('paint');s.rounded(0,.50,0,.56,1.0,.46,.018,0x5f7a73);s.block(0,1.03,-.02,.58,.07,.48,.010,0x4c625c,.10);s.of('metal');s.box(0,.80,.232,.40,.10,.012,0x23292a);s.rounded(0,.87,.245,.42,.022,.05,.005,chrome);s.box(0,.32,.232,.44,.52,.008,0x57706a);s.cylinder(.16,.36,.240,.012,.012,.010,brass,H,0,10);s.of();};
const umbrellas=s=>{s.of('metal');s.ring(0,.52,0,.15,.010,chrome,H);s.ring(0,.24,0,.15,.008,chrome,H);for(let i=0;i<6;i++)s.tube([[.15*cos(i*1.047),.02,.15*sin(i*1.047)],[.15*cos(i*1.047),.52,.15*sin(i*1.047)]],.006,chrome,1);s.cylinder(0,.02,0,.16,.16,.03,iron,0,0,20);s.of('cloth');for(const [x,z,t] of [[.05,.03,0x23292a],[-.05,-.04,0x3f5a70]]){s.tube([[x,.05,z],[x*1.3,.74,z*1.3]],.028,t,3);s.tube([[x*1.3,.74,z*1.3],[x*1.35,.86,z*1.35],[x*1.35+.05,.90,z*1.35],[x*1.35+.07,.85,z*1.35]],.008,walnut,6);}s.of();};
const reading=(w,x,z,seats=[-.9,.9])=>{
  w.put('reading-long',s=>{K.table(s,2.9,1.15);s.of('wood');s.box(0,.80,0,2.7,.09,.04,0x4a3528);s.of();},x,z,0,{name:'Wing_ReadingTable'});
  for(const u of [-.8,.8])w.put('desk-lamp',K.lampDesk,x+u,z+.12,0,{y:.755,solid:false});
  for(const u of seats)for(const [d,yaw] of [[-.86,0],[.86,P]])w.put('chair-wine',s=>K.chair(s,0x6d3832),x+u,z+d,yaw+.1*sin(u*5+z+d),loose);
};
/** What lies behind the door (drawn where it stands, x -12 to -1.1, z -20.4 to -9.2): on the left the desk and the
    catalogue, on the right what came in lately and where one gives back what one had, then the tables. */
export function libraryFront(w){
  w.put('card-catalog',K.cardCatalog,-10.95,-9.49,P);
  w.put('umbrellas',umbrellas,-4.72,-9.42);w.put('new-books',newBooks,-3.72,-9.41,P);w.put('book-drop',bookDrop,-2.35,-9.48,P);
  w.paper(board('圖書館','閱覽到晚上九點。\n夜裡還書，投進箱子。','#4a3628'),.80,.38,-2.35,1.62,-9.225,P);
  w.paper(words(360,240,c=>{aged(c,360,240,'#d9cfae');c.fillStyle='#4a3628';c.fillRect(0,0,360,56);pen(c,'新書架',180,40,32,'#efe6cb',{align:'center'});['《急性處置手冊》第四版','《病歷書寫》','《夜班》（已借出）'].forEach((t,i)=>pen(c,t,22,100+i*46,25,i===2?'#8d3b30':'#38423a'));}),.54,.36,-3.72,1.62,-9.225,P);
  // The first table has a manual open on it, so nobody sits before it.
  w.put('reading-table',s=>K.table(s,2.3,1.05),-8.9,-13.9);for(const u of [-.65,.65])w.put('desk-lamp',K.lampDesk,-8.9+u,-13.9,0,{y:.755,solid:false});
  for(const u of [-.55,.55])for(const [d,yaw] of [[-.73,0],[.75,P]])w.put('chair-wine',s=>K.chair(s,0x6d3832),-8.9+u,-13.9+d,yaw,loose);
  reading(w,-8.9,-17.0);reading(w,-4.1,-14.2);reading(w,-4.1,-17.0,[-.9,.2]);
  // North wall: two windows, and shelves between them. East wall: two armchairs at the globe.
  for(const [i,x] of [-9.6,-3.6].entries()){w.paper(nightPane(4+i),1.5,1.05,x,1.72,-20.375,0);w.put('pane-frame-15',paneFrame(1.5,1.05),x,-20.38,0,{y:1.72,solid:false});}
  w.put('bookcase-wall-2',s=>K.bookcase(s,2.4,false,17),-6.6,-20.21);w.put('plant-tall-money-1',K.plantTall('money',1),-11.4,-19.9);
  for(const z of [-18.2,-16.4])w.put('armchair-wine',s=>K.armchair(s,0x6d3832),-1.62,z,-H);w.put('globe',A.globe,-1.62,-17.3);
  w.put('bookcase-wall-21',s=>K.bookcase(s,2.1,false,11),-1.29,-14.3,-H);
}
/** Four rows of shelves, the outer wall behind them, and along the south wall three places to read alone. */
export function libraryStacks(w){
  for(const [i,x] of [-13.35,-15.2,-17.05,-18.9].entries()){w.put('bookcase-32-'+i%3,s=>K.bookcase(s,3.2,true,i%3+5),x,-17.6,H);w.put('bookcase-28-'+i%3,s=>K.bookcase(s,2.8,true,i%3+1),x,-13.5,H);}
  for(const z of [-18.3,-15.8])w.put('bookcase-wall-2',s=>K.bookcase(s,2.4,false,17),-21.71,z,H);
  for(const x of [-20.3,-19.3,-18.3])w.put('carrel',A.carrel,x,-9.56,P);for(const x of [-20.3,-18.3])w.put('stool',K.stool,x,-10.19,0,loose);
  w.put('film-reader',A.filmReader,-16.5,-9.56,P,{name:'Wing_FilmReader'});w.put('book-stand',A.bookStand,-15.0,-11.0,-H,{name:'Wing_BookStand'});
}
