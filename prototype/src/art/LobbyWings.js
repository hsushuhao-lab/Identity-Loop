import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import {printed} from './LiftLanding.js';
import {T,carton,goodsRow,mug,papers,rnd} from './FinishPieces.js';
import {bunch,wreath} from './Greenery.js';
import {nightPane,paneFrame} from './UpperParts.js';
import {playRoom} from './PlayRoom.js';

// Off the ground-floor hall: the shop that keeps the night staff's tab, a prayer room
// with a lamp for every patient, and the records room with the store behind it.
const {oak,walnut,steel,chrome,iron,brass}=T,edge=0x8a6d4b,ink=0x26302d,teal=0x3f625b,ivory=0xcdc8b6,red=0x7a3d31,yellow=0x9c8450,blue=0x495f6b;
const paint=(c,w,h,color)=>{c.fillStyle=color;c.fillRect(0,0,w,h);};
const say=(c,text,x,y,size,color='#efe6c9',align='center',family='sans-serif')=>{c.fillStyle=color;c.font='bold '+size+'px '+family;c.textAlign=align;c.fillText(text,x,y);};

function goods(s){
  s.of('metal');for(const x of [-.98,.98]){for(const z of [-.36,0,.36])s.box(x,.78,z,.035,1.56,.035,steel);s.box(x,.06,0,.05,.08,.76,iron);s.box(x,1.52,0,.03,.05,.72,steel);}
  s.of('paint');s.box(0,.80,0,1.94,1.46,.022,0x7d857c);s.box(0,1.565,0,2.02,.035,.80,0x566c65);s.box(0,.055,.36,1.94,.09,.02,iron);s.box(0,.055,-.36,1.94,.09,.02,iron);
  for(let row=0;row<4;row++)for(const side of [-1,1]){
    const y=.125+row*.36;
    s.of('metal');s.box(0,y,side*.2,1.94,.018,.37,steel);s.of('plain');s.box(0,y-.004,side*.388,1.94,.036,.006,0xaeab98);
    for(let i=0;i<7;i++)s.plate(-.80+i*.26+.05*rnd(i+row*9+side),y-.004,side*.3925,.055,.026,i%3?ivory:0xb09a62,0,side>0?0:Math.PI);
    goodsRow(s,-.92,.93,y+.010,side*.27,row*17+(side>0?5:71),side);
  }
  s.of();
}
function fridge(s){
  s.of('paint');for(const x of [-.725,.725])s.rounded(x,1.02,-.02,.05,2.04,.62,.015,0x33464a);s.box(0,1.02,-.32,1.44,2.0,.02,0x33464a);s.rounded(0,2.0,-.02,1.5,.09,.62,.02,0x33464a);s.box(0,.10,-.02,1.44,.20,.60,0x2b3a3d);
  s.of('metal');for(let i=0;i<6;i++)s.box(0,.045+i*.026,.285,1.3,.008,.008,0x59655f);
  s.of('lamp');s.box(0,1.86,.20,1.36,.03,.05,0xd5dccb);
  s.of('plain');s.box(0,1.02,-.305,1.38,1.60,.004,0xaeb6aa);
  const kinds=[[0x2f4636,0xbdb8a4],[0x5a3a26,0x9c8450],[0x8d9a92,0x3f625b],[0xb9b4a0,0x7a3d31],[0x4f6470,0xbdb8a4]];
  for(let r=0;r<5;r++){
    const y=.27+r*.31;s.of('metal');s.box(0,y,.02,1.38,.012,.50,steel);s.tube([[-.68,y+.02,.27],[.68,y+.02,.27]],.005,chrome,1);
    for(let i=0;i<13;i++){
      if((i*3+r*5)%8===0)continue;
      const [c,l]=kinds[(Math.floor(i/3)+r*2)%5],x=-.612+i*.102,tin=(Math.floor(i/3)+r)%3===0;
      if(tin){s.of('metal');s.cylinder(x,y+.069,.18,.032,.032,.122,c,0,0,9);s.of('plain');s.cylinder(x,y+.072,.18,.0326,.0326,.06,l,0,0,9);}
      else{s.of('rubber');s.lathe(x,y+.006,.18,[[.030,0],[.032,.01],[.032,.14],[.012,.19],[.012,.215]],c,undefined,8);s.of('plain');s.cylinder(x,y+.09,.18,.0328,.0328,.06,l,0,0,8);s.cylinder(x,y+.225,.18,.014,.014,.016,l,0,0,6);}
      if(i%2){s.of('plain');s.cylinder(x,y+.075,.07,.031,.031,.13,c,0,0,7);}
    }
  }
  // Two sliding doors: frames, a handle on each, rubber along the glass.
  s.of('metal');for(const [x,z] of [[-.355,.315],[.345,.295]]){for(const e of [-1,1])s.box(x+e*.335,1.04,z,.035,1.70,.018,chrome);for(const y of [.205,1.875])s.box(x,y,z,.70,.035,.018,chrome);s.of('rubber');s.rounded(x+(x<0?.30:-.30),1.05,z+.018,.022,.34,.024,.008,0x1b201e);s.of('metal');}
  s.of('lamp');s.box(0,1.965,.295,1.36,.10,.012,0xc9c09c);s.of('plain');s.box(-.35,1.965,.303,.42,.05,.002,0x4b6b72);s.box(.30,1.965,.303,.55,.03,.002,0x7a3d31);s.of();
}
function till(s){
  s.of('wood');s.box(0,.48,0,2.7,.96,.58,oak);for(let i=0;i<5;i++){s.box(-1.08+i*.54,.54,.296,.50,.74,.014,oak);s.box(-1.08+i*.54,.54,.306,.40,.62,.008,0x67472f);}
  s.of('paint');s.rounded(0,.985,0,2.82,.045,.7,.016,ivory);s.of('metal');s.box(0,.985,.351,2.82,.028,.006,steel);s.box(0,.07,.30,2.68,.12,.012,iron);
  // The register, seen from the customer's side: display on a neck, keys and drawer behind.
  s.of('paint');s.box(-.55,1.055,-.02,.44,.09,.42,0x59625c);s.shell(-.55,1.10,-.02,[[.20,0],[.20,.045],[-.02,.13],[-.20,.15],[-.20,0]],.42,0x6d756c);
  s.of('metal');s.box(-.55,1.055,-.232,.40,.06,.006,0x7d8883);s.box(-.55,1.055,-.238,.07,.02,.008,chrome);
  s.of('plain');for(let r=0;r<4;r++)for(let i=0;i<7;i++)s.box(-.70+i*.05,1.172+r*.0185,.115-r*.045,.036,.012,.032,i>4?[0x7a3d31,0x495f6b][r%2]:0xbdb8a4,0,0,.37);
  s.of('metal');s.cylinder(-.55,1.30,-.14,.014,.014,.14,iron);s.of('rubber');s.rounded(-.55,1.40,-.13,.26,.09,.06,.014,0x1b201e);s.of('lamp');for(const e of [-1,1])s.box(-.55,1.40,-.13+e*.031,.20,.045,.002,0x6f9a72);
  s.of('plain');s.box(-.37,1.265,-.10,.06,.09,.002,0xd2d1c5,.0,0,-.4);
  // Microwave for the lunch boxes, with a cloth over it
  s.of('paint');s.rounded(.55,1.155,-.06,.52,.29,.40,.018,0xbdb8a4);s.of('rubber');s.box(.49,1.155,.143,.36,.21,.008,0x1b201e);s.of('metal');s.box(.655,1.155,.158,.012,.20,.016,chrome);s.of('plain');s.box(.74,1.21,.143,.085,.04,.004,0x2f4238);for(let i=0;i<6;i++)s.box(.72+(i%2)*.036,1.165-Math.floor(i/2)*.03,.143,.026,.018,.005,0x8c8a7a);s.cylinder(.74,1.065,.145,.018,.018,.012,0x59625c,Math.PI/2);
  s.of('rubber');for(const x of [.34,.76])s.box(x,1.01,.08,.03,.012,.03,0x1b201e);s.of('cloth');s.box(.50,1.305,-.04,.34,.008,.30,0x8fa39a,0,.08);
  // paper cups, a jar of sweets, tea eggs keeping warm, pens on a string
  s.of('plain');for(let i=0;i<6;i++)s.lathe(1.12,1.008+i*.014,.02,[[.028,0],[.040,.10],[.042,.10]],i%2?0xc6c3b2:0xbab69f,undefined,12);
  s.of('rubber');s.lathe(-1.10,1.008,.04,[[.075,0],[.085,.02],[.085,.17],[.06,.20]],0x8b9a90,undefined,16);s.of('metal');s.cylinder(-1.10,1.222,.04,.066,.066,.03,0x7a3d31);
  s.of('plain');for(let i=0;i<14;i++){const a=i*2.4;s.oval(-1.10+Math.cos(a)*.066,1.04+(i%5)*.03,.04+Math.sin(a)*.066,.022,.014,.022,[0x8b6a3a,0x7a3d31,0x4b6b5c,0xbdb8a4][i%4]);}
  s.of('metal');s.cylinder(-.14,1.07,.0,.12,.11,.12,steel);s.cylinder(-.14,1.135,.0,.123,.123,.012,chrome);s.oval(-.14,1.155,0,.02,.016,.02,0x1b201e);s.of('rubber');s.tube([[-.03,1.03,-.05],[.05,1.015,-.18],[.10,1.012,-.33]],.006,0x1b201e,5);
  s.of('wood');s.box(-1.16,1.045,-.22,.26,.07,.16,0x6d5539);s.of('plain');for(let i=0;i<5;i++)s.box(-1.25+i*.045,1.10,-.22,.034,.085,.022,[red,0x6f6644,teal,blue,0xb0ab95][i],.04*(i%3-1));
  papers(s,.12,1.009,.12,.2,2);s.of();
}
function table(s){
  s.of('paint');s.cylinder(0,.735,0,.5,.5,.028,ivory);s.of('metal');s.ring(0,.735,0,.5,.016,chrome,Math.PI/2);s.cylinder(0,.40,0,.034,.038,.66,steel);s.lathe(0,0,0,[[.29,0],[.29,.012],[.10,.045],[.05,.09]],iron);for(let i=0;i<4;i++){const a=i*Math.PI/2;s.tube([[Math.cos(a)*.04,.64,Math.sin(a)*.04],[Math.cos(a)*.34,.715,Math.sin(a)*.34]],.014,steel,1);}
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3+.5,x=Math.cos(a)*.78,z=Math.sin(a)*.78;
    s.of('cloth');s.lathe(x,.41,z,[[.165,0],[.178,.02],[.178,.05],[.155,.072],[0,.078]],i===1?0x5d4334:0x693a33,undefined,18);s.of('metal');s.ring(x,.418,z,.176,.008,chrome,Math.PI/2);
    for(let k=0;k<4;k++){const b=k*Math.PI/2+.4,c=Math.cos(b),n=Math.sin(b);s.tube([[x+c*.10,.41,z+n*.10],[x+c*.19,.0,z+n*.19]],.011,steel,1);}s.ring(x,.17,z,.155,.007,steel,Math.PI/2);
  }
  // Somebody's supper: tray, bowl with the chopsticks laid across, a cup.
  s.of('wood');s.box(-.10,.756,-.06,.38,.014,.28,0x5f4b36,0,.3);s.of('paint');s.lathe(-.15,.763,-.06,[[.035,0],[.045,.012],[.075,.055],[.072,.055],[.04,.016],[0,.014]],0xc6c3b2,undefined,16);s.of('wood');for(const d of [-.008,.008])s.box(-.14+d,.822,-.05,.006,.006,.23,0x6d5539,0,.95);
  s.of('metal');s.box(.02,.768,-.02,.03,.004,.14,steel,0,.3);mug(s,.19,.749,.14);s.of('plain');s.box(.16,.752,-.20,.12,.004,.12,0xc6c3b2,0,.5);s.of();
}

/** The same goods on one side only, against a wall. */
function wallGoods(s){
  s.of('metal');for(const x of [-.98,0,.98])s.box(x,.98,-.19,.035,1.96,.035,steel);s.of('paint');s.box(0,1.0,-.175,1.94,1.86,.016,0x7d857c);s.box(0,1.965,-.02,2.02,.035,.40,0x566c65);s.box(0,.055,.17,1.94,.10,.02,iron);
  for(let row=0;row<4;row++){const y=.125+row*.46;s.of('metal');s.box(0,y,0,1.94,.018,.35,steel);s.of('plain');s.box(0,y-.004,.178,1.94,.036,.006,0xaeab98);for(let i=0;i<7;i++)s.plate(-.80+i*.26,y-.004,.1825,.055,.026,i%3?ivory:0xb09a62);goodsRow(s,-.92,.93,y+.010,.06,row*23+9,1);}
  s.of();
}
/** The chest for ices: sliding glass on top, frost under it, the price list stuck on its front. */
function iceChest(s){
  s.of('paint');s.rounded(0,.46,0,1.5,.80,.68,.04,0xb7bcb0);s.box(0,.035,0,1.42,.07,.60,iron);s.box(0,.52,.342,1.5,.20,.006,0x4b6b72);s.of('metal');for(const z of [-.32,.32])s.box(0,.875,z,1.5,.03,.04,chrome);for(const x of [-.73,.73])s.box(x,.875,0,.04,.03,.68,chrome);
  s.of('plain');s.box(0,.74,0,1.40,.01,.58,0x9fb0b0);for(let i=0;i<34;i++)s.box(-.62+1.24*rnd(i),.765+.03*rnd(i*3),-.24+.48*rnd(i*7),.13,.03,.055,[0x7a3d31,0x9c8450,0x4b6b5c,0xc6c3b2,0x495f6b][i%5],0,rnd(i*5)*3);
  s.of('rubber');for(const [x,y] of [[-.36,.872],[.36,.886]])s.box(x,y,0,.70,.006,.58,0x33464a);s.of('metal');for(const x of [-.05,.05])s.box(x,.898,0,.018,.014,.24,chrome);s.of('plain');s.box(.50,.52,.347,.34,.17,.002,ivory);for(let i=0;i<4;i++)s.box(.50,.575-i*.035,.3485,.27-.05*(i%2),.008,.001,i?0x59503f:red);s.of('metal');for(let i=0;i<7;i++)s.box(-.52,.20+i*.03,.342,.30,.008,.006,0x59655f);s.of();
}
/** Papers and weeklies, three steps, last week's still at the back. */
function newsRack(s){
  s.of('metal');for(const x of [-.60,.60]){s.tube([[x,.02,.22],[x,1.52,-.16],[x,.02,-.20]],.014,steel,8,.1);}
  for(let r=0;r<4;r++){const y=.24+r*.34,z=.17-r*.095;s.of('metal');s.box(0,y,z,1.22,.012,.12,steel);s.tube([[-.60,y+.07,z+.075],[.60,y+.07,z+.075]],.005,chrome,1);
    for(let i=0;i<5;i++){if((i*3+r)%7===5)continue;const x=-.47+i*.235,c=[0x7a3d31,ivory,0x495f6b,0x9c8450,0x4b6b5c][(i*2+r)%5];s.of('plain');s.box(x,y+.145,z-.01,.205,.275,.012,c,0,0,-.22);s.box(x,y+.235,z-.022,.17,.045,.002,c===ivory?ink:ivory,0,0,-.22);s.box(x,y+.12,z+.004,.15,.11,.002,[0xa99a78,0x8aa196,0x59503f][(i+r)%3],0,0,-.22);}}
  s.of();
}
/** Bread under a cloth that nobody fetched before closing. */
function breadStand(s){
  s.of('wood');for(const x of [-.42,.42])for(const z of [-.24,.24])s.box(x,.36,z,.045,.72,.045,walnut);for(const y of [.24,.72]){s.box(0,y,0,.96,.025,.58,oak);for(const z of [-.28,.28])s.box(0,y+.04,z,.96,.07,.016,walnut);for(const x of [-.47,.47])s.box(x,y+.04,0,.016,.07,.58,walnut);}
  s.of('cloth');for(let i=0;i<9;i++)s.oval(-.33+(i%5)*.165,.775,-.13+Math.floor(i/5)*.22,.070,.040,.055,i%3?0xa97f48:0x94652f);s.sheet(.24,.835,.08,.46,.40,0xb8b39c,.15,(u,v)=>.02*Math.sin(u*21)+.012*Math.cos(v*19)-.5*Math.max(0,Math.abs(u)-.17));s.of('plain');for(let i=0;i<4;i++)s.box(-.30+i*.2,.29,.02,.16,.08,.36,i%2?0xb09a62:ivory,0,.06*i);s.box(-.30,.80,.295,.16,.09,.004,ivory);s.box(-.30,.81,.298,.11,.012,.001,red);s.of();
}

function shop(zone){
  addWing(zone,{
    // It was drawn further west, with the till on the other side: turned over, its door is the last one on this side of the
    // hall, and what is drawn at x 5 to 9 is the corner by the outer wall.
    id:'1f_shop',name:'福利社',mirror:true,shift:[5.7,0],point:[14.9,1.7,11.4],rect:[5.1,8.2,17.7,16.6],height:3.2,shared:['north'],dado:0x6b5a3c,
    openings:[{axis:'x',at:8,center:14.7,width:1.8}],sign:{title:'福利社・用餐區',width:2.1},
    tubes:[[11.4,10.4],[15.4,10.4],[11.4,14.2],[15.4,14.2],[7.2,10.4],[7.2,14.2]],lamps:[{x:13.8,z:12.2,color:0xffe6b8,power:24,reach:11}],
    furnish(wing){
      // The wall of the hall ends before this room does; the check-ups' stands a little further back.
      wing.wall(5.1,8.12,13.0,8.12);
      wing.put('shop-goods',goods,11.2,10.5,Math.PI/2,{name:'ShopShelf'});wing.put('shop-goods',goods,12.95,10.5,Math.PI/2,{name:'ShopShelf'});
      wing.put('shop-wall-goods',wallGoods,8.45,8.40,0,{name:'ShopShelf'});wing.put('shop-ice',iceChest,9.45,10.45,Math.PI/2,{name:'ShopIceChest'});wing.put('shop-news',newsRack,5.36,10.75,Math.PI/2,{name:'ShopNews'});wing.put('shop-bread',breadStand,11.7,13.35,Math.PI/2,{name:'ShopBread'});
      wing.put('shop-fridge',fridge,10.1,16.25,Math.PI);wing.put('shop-fridge',fridge,11.68,16.25,Math.PI);
      wing.put('shop-till',till,16.1,13.05,-Math.PI/2);
      // Where one eats: the corner under the window.
      for(const [x,z] of [[6.55,12.85],[8.25,14.65],[6.35,15.35]])wing.put('shop-table',table,x,z);
      wing.paper(nightPane(5),2.4,1.05,7.0,1.86,16.578,Math.PI,{glow:true,name:'Wing_Night'}).material.transparent=true;wing.put('sash-2.4-1.05',paneFrame(2.4,1.05),7.0,16.576,Math.PI,{y:1.86,solid:false});
      const ledger=wing.put('shop-ledger',s=>{s.box(0,.015,0,.32,.03,.42,red);s.box(.0,.034,0,.29,.012,.39,ivory);for(let i=0;i<9;i++)s.box(0,.042,-.15+i*.037,.24,.002,.006,0x6d6250);s.cylinder(.2,.02,.05,.008,.008,.2,blue);},
        15.98,13.32,-Math.PI/2,{y:1.012,solid:false,name:'ShopLedger',data:{id:'1F_SHOP_TAB',type:'archive_document',label:'翻看櫃檯上的賒帳簿',documentTitle:'福利社　／　夜班賒帳簿',
          pages:['每一行都是科別、品項和金額，姓名寫得很潦草。\n\n十月十二日那一行寫得特別整齊：「第一線　黑咖啡　一杯」。姓名欄是空的。','旁邊有老闆娘用紅筆補的字：\n\n「他說等下班再來結。」\n\n往後翻，這一筆每個月都重抄一次，一直沒有劃掉。']}});
      ledger.castShadow=false;
      wing.paper(printed(768,300,c=>{paint(c,768,300,'#5a2c1f');say(c,'福　利　社',384,104,84,'#f4dda6','center','serif');say(c,'熱食・飲料・日用品　　夜間自助投幣',384,174,34,'#e7cf9a');say(c,'賒帳請寫姓名',384,250,46,'#ffe9b4');}),2.3,.9,17.66,2.25,13.3,-Math.PI/2,{glow:true});
      wing.paper(printed(512,640,c=>{paint(c,512,640,'#e9dfc3');say(c,'今日餐點',256,86,64,'#6b2c1e','center','serif');[['滷肉飯','35'],['陽春麵','30'],['茶葉蛋','8'],['豆漿','15'],['黑咖啡','25'],['病人流質餐','免費']].forEach(([a,b],i)=>{say(c,a,54,176+i*76,42,'#2d3833','left');say(c,b,460,176+i*76,42,'#94442f','right');});}),.95,1.18,14.55,1.75,16.578,Math.PI);
      wing.put('shop-stack',s=>{carton(s,0,0,-.23,.44,.24,.40,1);carton(s,.02,0,.22,.42,.26,.38,2);carton(s,-.01,.242,-.2,.40,.22,.38,4,.08);carton(s,.03,.262,.2,.36,.2,.34,5);carton(s,0,.464,-.18,.30,.16,.3,3,-.2);},8.95,16.2,Math.PI/2,{name:'ShopBoxes'});
      wing.put('shop-water',s=>{s.of('metal');s.rounded(0,.52,0,.42,1.04,.4,.02,steel);for(const x of [-.17,.17])for(const z of [-.15,.15])s.cylinder(x,.0,z,.02,.02,.03,iron);s.box(0,.80,.202,.32,.24,.006,0x7d8883);s.of('plain');s.box(0,.875,.206,.24,.05,.002,0x3a5752);s.of();s.cylinder(-.11,.96,.203,.03,.03,.01,ivory,Math.PI/2);for(const x of [-.08,.08])s.cylinder(x,.7,.25,.014,.014,.09,x<0?red:blue);s.box(0,.55,.26,.3,.03,.12,ink);},13.35,16.36,Math.PI,{name:'ShopHotWater'});
    }
  });
}

function pew(s){
  s.of('wood');
  for(const x of [-.94,.94]){s.shell(x,0,0,[[.27,0],[.27,.09],[.21,.13],[.21,.40],[.25,.47],[.25,.60],[.19,.64],[-.10,.62],[-.19,.93],[-.24,.95],[-.29,.93],[-.24,.50],[-.24,.13],[-.29,.09],[-.29,0]],.05,oak);s.rounded(x,.638,.075,.075,.026,.33,.011,walnut);}
  s.rounded(0,.435,.02,1.84,.032,.44,.013,oak);for(const y of [.60,.73,.86])s.rounded(0,y,-.175-(y-.6)*.22,1.84,.10,.024,.010,oak,-.2);s.rounded(0,.945,-.252,1.86,.035,.05,.014,walnut);s.box(0,.37,.20,1.84,.09,.022,walnut);s.box(0,.16,-.20,1.84,.06,.03,walnut);
  // the ledge behind for the books, one of them left there
  s.box(0,.70,-.33,1.5,.018,.10,oak);s.box(0,.735,-.378,1.5,.05,.012,oak);s.of('plain');s.box(-.4,.765,-.335,.12,.17,.026,0x35444d,0,0,.1);s.box(.35,.765,-.335,.12,.17,.026,0x4b3a33,.05,0,.1);
  s.of('cloth');s.rounded(-.45,.474,.03,.52,.045,.38,.02,0x5e342d,0,(a,b,c)=>.92+.1*Math.cos(a*6)*Math.cos(c*8));s.rounded(.42,.474,.04,.52,.045,.38,.02,0x5e342d,0,(a,b,c)=>.92+.1*Math.cos(a*6)*Math.cos(c*8));s.of();
}
function altar(s){
  s.of('wood');s.box(0,.47,0,3.06,.88,.66,oak);s.box(0,.04,.0,3.16,.08,.74,walnut);s.rounded(0,.90,0,3.16,.035,.74,.014,walnut);s.rounded(0,.955,0,3.26,.05,.8,.018,oak);
  // Three framed panels with a worn lotus on each
  for(const x of [-1,0,1]){
    s.box(x,.49,.334,.90,.72,.012,walnut);for(const e of [-1,1]){s.box(x+e*.43,.49,.345,.045,.72,.018,oak);s.box(x,.49+e*.34,.345,.90,.045,.018,oak);}
    for(let i=0;i<7;i++){const a=(i-3)*.42;s.oval(x+Math.sin(a)*.12,.44+Math.cos(a)*.14,.342,.045,.045+.035*Math.cos(a),.010,0x6a4a34);}
    s.box(x,.33,.343,.30,.018,.012,0x6a4a34);
  }
  for(const x of [-1.5,-.5,.5,1.5])s.cylinder(x,.48,.35,.026,.030,.80,oak);
  // A runner that hangs over the front, fringe included
  s.of('cloth');s.box(0,.984,.0,1.5,.006,.79,0x66352c);s.box(0,.86,.405,1.5,.25,.006,0x66352c);s.box(0,.775,.4095,1.5,.03,.003,0x8f7a4d);for(let i=0;i<38;i++)s.box(-.735+i*.0397,.715,.405,.010,.05,.004,0x8f7a4d,.08*(i%3-1));
  bunch(s,-1.1,.98,.02,0,.42);bunch(s,1.1,.98,.02,3,.42,true);
  // incense bowl on three feet, ash, sticks burnt to different lengths
  s.of('metal');s.lathe(0,1.015,.12,[[.06,0],[.12,.02],[.155,.07],[.145,.11],[.165,.135],[.15,.135],[.13,.105],[0,.10]],0x7d653b);for(let i=0;i<3;i++){const a=i*2.09+.5;s.cylinder(Math.cos(a)*.09,1.005,.12+Math.sin(a)*.09,.014,.010,.05,0x7d653b);}for(const e of [-1,1])s.ring(e*.165,1.125,.12,.028,.007,0x7d653b);
  s.of('plain');s.cylinder(0,1.118,.12,.128,.128,.006,0x8a8678);for(let i=0;i<5;i++)s.cylinder(-.045+i*.022,1.17+.012*(i%3),.11+.014*(i%2),.0022,.0022,.11+.03*(i%3),i%2?0x5d3a30:0x7a6a50,.05*(i-2),.05*(i%2));
  for(const x of [-.55,.55]){
    s.of('metal');s.lathe(x,.984,.12,[[.055,0],[.058,.01],[.02,.03],[.014,.07],[.028,.09],[.045,.11],[.045,.116]],brass,undefined,16);
    s.of('plain');s.lathe(x,1.095,.12,[[.024,0],[.021,.13+.03*(x>0)],[.013,.136+.03*(x>0)],[0,.128+.03*(x>0)]],0xc6bfa5,undefined,12);for(let i=0;i<3;i++)s.oval(x+Math.cos(i*2)*.021,1.16+.02*i,.12+Math.sin(i*2)*.021,.007,.026,.007,0xc6bfa5);s.cylinder(x,1.238+.03*(x>0),.12,.0018,.0018,.016,0x1b201e);
  }
  s.of();
}
function lampTower(s){
  s.of('wood');s.box(0,.15,0,1.5,.30,.5,oak);s.box(0,.15,.254,1.36,.20,.010,walnut);s.rounded(0,.312,0,1.56,.03,.54,.012,walnut);s.box(0,1.38,-.155,1.46,2.12,.02,walnut);
  for(const x of [-.75,.75]){s.box(x,1.38,-.02,.045,2.12,.30,oak);s.cylinder(x,1.38,.14,.022,.022,2.10,walnut);}
  s.rounded(0,2.455,-.01,1.66,.05,.42,.018,oak);s.shell(0,2.48,0,[[.22,0],[.20,.05],[.02,.10],[-.16,.05],[-.18,0]],1.60,walnut);
  for(let r=0;r<7;r++){
    const y=.42+r*.29;s.of('wood');s.rounded(0,y,.0,1.45,.022,.24,.008,oak);s.box(0,y+.024,.115,1.45,.028,.008,walnut);
    for(let i=0;i<7;i++){
      const x=-.6+i*.2;s.of('metal');s.lathe(x,y+.012,.03,[[.032,0],[.034,.006],[.014,.022],[.045,.05],[.056,.078],[.052,.078],[.03,.052]],0x8a713f,undefined,12);s.of('plain');s.cylinder(x,y+.074,.03,.047,.047,.004,0x8d7a4e,0,0,12);s.cylinder(x,y+.092,.03,.0016,.0016,.03,0x1b201e,0,0,4);
      if((i*5+r*3)%11)s.box(x,y+.014,.121,.10,.052,.002,[ivory,0xbdb596,0xc6c0aa][(i+r)%3],.02*((i*3+r)%3-1),0,-.05);s.box(x-.012,y+.016,.1225,.05,.004,.001,0x59503f);
    }
  }
  s.of();
}

function prayer(zone){
  addWing(zone,{
    // Drawn with the altar to the west; it stands on the outer wall, turned a quarter, the altar to the south, and is
    // entered from the hall behind the last bench.
    id:'1f_prayer',name:'祈禱室',turn:1,shift:[-23.64,-7.64],point:[7.6,1.7,12.4],rect:[.6,8.6,8.68,14.2],height:3.2,shared:['south'],dado:0x5b3a2a,floor:'floorTile',
    openings:[{axis:'x',at:14.4,center:7.6,width:1.4}],sign:{title:'祈禱室',width:1.35},
    tubes:[],lamps:[{x:2.0,z:11.4,color:0xffb765,power:15,reach:7.5,y:1.9},{x:6.6,z:11.4,color:0xffd9a2,power:6,reach:6}],
    furnish(wing){
      for(const x of [4.95,6.3])for(const z of [10.2,13.1])wing.put('prayer-pew',pew,x,z,-Math.PI/2,{name:'PrayerPew',scale:.85});
      wing.put('prayer-altar',altar,1.12,11.65,Math.PI/2,{name:'PrayerAltar'});
      wing.put('funeral-wreath-1',s=>wreath(s,1),1.38,13.74,Math.PI,{name:'PrayerWreath'});
      wing.put('prayer-carpet',s=>{s.box(0,.006,0,1.15,.01,5.6,0x6e2c22);for(const x of [-.52,.52])s.box(x,.012,0,.05,.004,5.6,yellow);},4.7,11.65,Math.PI/2,{solid:false,name:'PrayerCarpet_floor'});
      wing.paper(printed(512,512,c=>{
        paint(c,512,512,'#2b1a12');const g=c.createRadialGradient?.(256,256,20,256,256,250);
        if(g?.addColorStop){g.addColorStop(0,'#ffdf9a');g.addColorStop(.55,'#b86c2c');g.addColorStop(1,'#2b1a12');c.fillStyle=g;c.fillRect(0,0,512,512);}
        c.strokeStyle='#f7dca0';c.lineWidth=5;for(let i=0;i<12;i++){c.save();c.translate(256,256);c.rotate(i*Math.PI/6);c.beginPath();c.ellipse(0,-120,34,104,0,0,Math.PI*2);c.stroke();c.restore();}
        c.beginPath();c.arc(256,256,226,0,Math.PI*2);c.stroke();say(c,'安',256,298,120,'#5c1f14','center','serif');
      }),1.7,1.7,.64,2.12,11.65,Math.PI/2,{glow:true,name:'PrayerWindow'});
      for(const x of [2.1,3.7])wing.put('prayer-lamps',lampTower,x,8.92,0,{name:'PrayerLampTower'});
      const flames=new THREE.InstancedMesh(new THREE.LatheGeometry([[0,-.018],[.008,-.012],[.0105,-.002],[.007,.014],[0,.036]].map(p=>new THREE.Vector2(...p)),7),new THREE.MeshBasicMaterial({color:0xffb04e}),98),matrix=new THREE.Matrix4();let n=0;
      for(const x of [2.1,3.7])for(let r=0;r<7;r++)for(let i=0;i<7;i++)if((i*5+r*3+(x>3?2:0))%6)flames.setMatrixAt(n++,matrix.makeTranslation(x-.6+i*.2,.537+r*.29,8.95));
      flames.count=n;flames.name='PrayerFlames';flames.computeBoundingSphere();wing.group.add(flames);
      const card=wing.paper(printed(256,176,c=>{paint(c,256,176,'#eadfc0');c.strokeStyle='#8a4a32';c.lineWidth=4;c.strokeRect(8,8,240,160);say(c,'姓名',128,52,28,'#8a4a32');c.strokeStyle='#a99a78';c.beginPath();c.moveTo(46,112);c.lineTo(210,112);c.stroke();}),.34,.235,3.7,.72,9.31,0,{pitch:-.18,name:'PrayerBlankCard',
        data:{id:'1F_BLANK_LAMP',type:'archive_document',label:'看看那盞沒有名字的平安燈',documentTitle:'祈禱室　／　平安燈',
          pages:['每盞燈前都貼著病人的名字和床號。只有這一盞，姓名欄是空的，燈卻一直亮著。','名條背面有一行很小的字：\n\n「不知道你叫什麼，先替你點著。等有人說出你的名字，再寫上去。」']}});
      card.renderOrder=2;
      wing.put('prayer-stand',s=>{s.of('wood');s.box(0,.52,-.02,.10,.96,.12,oak);s.rounded(0,.03,0,.48,.06,.38,.02,walnut);for(const e of [-1,1])s.tube([[e*.03,.85,0],[e*.14,.98,.02],[e*.22,1.03,.03]],.016,walnut,5);s.rounded(0,1.05,.03,.6,.04,.46,.014,oak);s.box(0,1.08,.25,.56,.03,.014,walnut);s.of();s.box(0,1.1,.03,.46,.04,.32,ivory);for(let i=0;i<7;i++)s.box(0,1.122,-.08+i*.035,.34,.002,.005,0x776a55);},7.9,9.1,-Math.PI/2,{name:'PrayerBook',
        data:{id:'1F_PRAYER_BOOK',type:'archive_document',label:'翻看祈禱室的留言簿',documentTitle:'祈禱室　／　留言簿',
          pages:['大多是家屬寫的：「請保佑四樓的媽媽」、「手術順利」、「謝謝夜班的護理師」。','有一頁只有一句，字寫得很用力：\n\n「門是我鎖的。求祢讓他有名字。」\n\n沒有署名。']}});
      wing.put('prayer-shoe',s=>{
        s.of('wood');for(const x of [-.485,.485])s.box(x,.36,0,.03,.72,.30,oak);s.box(0,.36,-.14,.94,.72,.02,walnut);s.rounded(0,.73,0,1.04,.03,.33,.012,oak);for(let r=0;r<3;r++)s.box(0,.10+r*.22,.0,.94,.02,.28,oak);
        for(let i=0;i<4;i++)for(const d of [-.045,.045]){const x=-.34+i*.22+d,y=.11+((i%2)*.22),c=i===2?0xbdb8a4:[0x23282a,0x3d3027,0,0x33454d][i];s.of('rubber');s.shell(x,y,.02,[[.125,0],[.13,.02],[.11,.045],[.02,.055],[-.03,.085],[-.115,.09],[-.125,0]],.075,c);s.box(x,y+.006,.02,.08,.012,.255,0x15191a);}
        s.of();},8.5,10.6,-Math.PI/2,{name:'PrayerShoeRack'});
    }
  });
}

function rollingShelf(s){
  s.of('metal');s.box(0,.075,0,2.34,.09,.86,iron);for(const x of [-.8,.8])for(const z of [-.36,.36])s.cylinder(x,.035,z,.035,.035,.05,steel,Math.PI/2);
  s.of('paint');for(const x of [-1.135,0,1.135])s.box(x,1.17,0,.022,2.10,.82,0x566c65);s.box(0,1.17,0,2.27,2.10,.012,0x4d605a);s.box(0,2.225,0,2.32,.022,.84,0x566c65);
  const file=[0xa79b80,0x8d7a56,0x9a8a64,0x7f8d80,0x7d4c3c,0xb3ab94];
  for(const side of [-1,1])for(let r=0;r<6;r++){
    const y=.14+r*.345,back=side>0?0:Math.PI;s.of('metal');s.box(0,y,side*.21,2.25,.014,.40,steel);s.box(0,y-.008,side*.408,2.25,.030,.006,0x7d8883);
    s.of('plain');for(const e of [-1,1]){
      s.box(e*.56,y-.008,side*.4125,.11,.022,.002,ivory);
      let x=e*.57-.54,i=0;
      while(x<e*.57+.53){
        const id=i+r*31+(side>0?0:400)+(e>0?200:0),t=.022+.032*rnd(id),h=.235+.035*rnd(Math.floor(id/4)*3.1);
        if(rnd(Math.floor(i/6)*7.7+r+side)>.13){const c=file[Math.floor(rnd(Math.floor(id/5)*2.3)*6)],pull=rnd(id*5)>.95?.05:0;s.spine(x+t/2,y+.008+h/2,side*(.27+pull),t-.0015,h,.24,c,rnd(id*9)>.96?.12:0,side);if(i%2)s.plate(x+t/2,y+.008+h*.72,side*(.3915+pull),t*.7,.045,ivory,0,back);else if(i%4===0)s.plate(x+t/2,y+.008+h*.22,side*(.3915+pull),t*.8,.014,0x7a3d31,0,back);}
        x+=t;i++;
      }
    }
  }
  // Hand wheel, its boss and spokes; the card that says what stands inside
  s.of('metal');s.box(1.155,1.17,0,.012,2.1,.80,0x4d605a);s.ring(1.20,1.1,0,.17,.012,chrome,0,Math.PI/2);for(let i=0;i<3;i++){const a=i*Math.PI/3+.3;s.tube([[1.20,1.1+Math.sin(a)*.17,Math.cos(a)*.17],[1.19,1.1,0],[1.20,1.1-Math.sin(a)*.17,-Math.cos(a)*.17]],.007,chrome,2);}s.cylinder(1.185,1.1,0,.032,.036,.045,chrome,0,Math.PI/2);s.cylinder(1.222,1.1+.17*Math.sin(.3),.17*Math.cos(.3),.013,.013,.05,0x1b201e,0,Math.PI/2);
  s.box(1.165,1.72,0,.008,.24,.36,steel);s.of('plain');s.box(1.170,1.72,0,.003,.20,.32,ivory);for(let i=0;i<4;i++)s.box(1.1725,1.78-i*.036,0,.001,.008,.24-.05*(i%2),0x4b4a40);s.of();
}
function readingDesk(s){
  s.of('wood');s.rounded(0,.75,0,2.1,.045,.95,.016,oak);for(const z of [-.38,.38])s.box(0,.675,z,1.9,.10,.022,walnut);for(const x of [-.95,.95]){s.box(x,.675,0,.022,.10,.74,walnut);for(const z of [-.38,.38])s.box(x,.36,z,.065,.72,.065,oak);}
  s.of('metal');for(const x of [-.4,.4]){s.box(x,.675,.394,.10,.012,.012,brass);}
  // Banker's lamp
  s.lathe(.72,.772,-.2,[[.10,0],[.10,.012],[.05,.026],[.016,.045]],brass,undefined,18);s.tube([[.72,.80,-.2],[.72,1.06,-.2],[.70,1.14,-.17],[.66,1.17,-.12]],.009,brass,9);s.of('paint');s.shell(.64,1.12,-.08,[[.085,0],[.07,.055],[.0,.085],[-.07,.055],[-.085,0],[-.075,0],[-.06,.045],[0,.07],[.06,.045],[.075,0]],.32,0x3d7058);s.of('metal');for(const e of [-1,1])s.shell(.64+e*.163,1.12,-.08,[[.09,-.003],[.074,.06],[0,.092],[-.074,.06],[-.09,-.003]],.006,brass);s.tube([[.60,1.115,-.05],[.60,1.02,-.05]],.0015,brass,1);
  // Files pulled for one name: tied, stamped, one lying open
  s.of('plain');for(let i=0;i<5;i++){const a=(i-2)*.07;s.box(-.70+(i%2)*.012,.787+i*.029,-.12,.25,.024,.33,[0xa79b80,0x8d7a56,0x7f8d80,0x9a8a64,0x7d4c3c][i],0,a);s.box(-.70+(i%2)*.012,.787+i*.029,-.115,.235,.018,.33,ivory,0,a);}s.of('cloth');s.box(-.70,.925,-.12,.012,.004,.33,0x5e342d,0,.12);s.box(-.70,.925,-.12,.25,.004,.012,0x5e342d,0,.12);
  s.of('plain');s.box(.10,.775,.10,.66,.004,.44,0x9a8a64);for(const [x,a] of [[-.065,.015],[.27,-.02]]){for(let i=0;i<3;i++)s.box(x,.780+i*.003,.10,.29-.004*i,.002,.40,i===2?0xcfc9b4:ivory,0,a*(i-1));for(let i=0;i<9;i++)s.box(x-.02*(i%3===2),.7885,-.05+i*.036,.21-.04*(i%3===2),.001,.004,0x5d5848);}
  s.box(.30,.7885,.23,.07,.001,.07,0x7a3d31,0,.2);s.of('paint');s.box(.52,.777,.22,.008,.008,.15,0x26302d,0,.7);mug(s,-.36,.772,-.26,0x6d756c);
  s.of('metal');s.ring(-.28,.782,.24,.05,.007,brass,Math.PI/2);s.box(-.20,.782,.30,.09,.010,.014,walnut,0,-.6);s.of();
}
function woodChair(s){
  s.of('wood');for(const x of [-.19,.19]){s.box(x,.21,.18,.032,.42,.032,oak);s.tube([[x,0,-.21],[x,.44,-.185],[x,.70,-.20],[x,.95,-.25]],.018,oak,7);s.box(x,.18,-.01,.018,.024,.37,walnut);}s.box(0,.26,-.195,.36,.024,.018,walnut);for(const z of [.18,-.18])s.box(0,.41,z,.37,.05,.02,walnut);
  s.of('cloth');s.rounded(0,.455,0,.44,.045,.42,.02,0x46584f,0,(a,b,c)=>.92+.1*Math.cos(a*7)*Math.cos(c*7));s.of('wood');for(const y of [.66,.76])s.rounded(0,y,-.202-(y-.6)*.12,.36,.04,.016,.007,oak);s.rounded(0,.90,-.24,.42,.10,.022,.010,oak);s.of();
}

function records(zone){
  addWing(zone,{
    id:'1f_records',name:'病歷室',point:[-17.4,1.7,-6.86],rect:[-21.89,-7.7,-16.2,-.72],height:3.2,shared:['east'],dado:0x47605a,
    openings:[{axis:'z',at:-16,center:-6.86,width:1.4}],sign:{title:'病歷室',subtitle:'',width:1.5},
    tubes:[[-17.8,-5.6],[-20.6,-4.3,true]],lamps:[{x:-18.4,z:-5.2,color:0xe3ead6,power:15,reach:8.5},{x:-17.5,z:-2.15,color:0xffcf8d,power:3.4,reach:3.6,y:1.35}],
    furnish(wing){
      for(const z of [-6.95,-5.35,-3.3,-1.7])wing.put('records-shelf',rollingShelf,-20.65,z,0,{name:'RecordsShelf'});
      wing.put('records-rails',s=>{for(const x of [-.8,.8])s.box(x,.006,0,.05,.01,6.6,steel);},-20.65,-4.2,0,{solid:false,name:'RecordsRails_floor'});
      wing.put('records-desk',readingDesk,-17.75,-2.05,0,{name:'RecordsDesk'});wing.put('records-chair',woodChair,-17.7,-1.07,Math.PI,{name:'RecordsChair'});wing.put('records-chair',woodChair,-18.2,-3.02,.3,{name:'RecordsChair'});
      const index=wing.put('records-index',s=>{s.box(0,.62,0,1.35,1.24,.46,oak);for(let r=0;r<4;r++)for(let i=0;i<5;i++){s.box(-.53+i*.265,.2+r*.27,.235,.25,.25,.02,edge);s.box(-.53+i*.265,.24+r*.27,.25,.12,.06,.01,ivory);s.cylinder(-.53+i*.265,.15+r*.27,.26,.014,.014,.03,steel);}
        s.box(-.265,.2+3*.27,.42,.25,.22,.36,0x8b643f);for(let i=0;i<8;i++)s.box(-.265,1.03,.29+i*.036,.2,.18,.006,i===4?0x7d4c3c:ivory);},-16.46,-4.55,-Math.PI/2,{name:'RecordsIndex',
        data:{id:'1F_RECORDS_INDEX',type:'archive_document',label:'翻看拉開的病歷索引卡',documentTitle:'病歷室　／　不詳者索引',
          pages:['這一格收的是沒有姓名的病歷。每張卡都有流水號，姓名欄一律寫「不詳」。\n\n紅色那張是 1998-ER-0217。後面的欄位只蓋了「已安置」。','抽屜內側貼著規定：\n\n「身分不詳者，須於夜班結束前由值班醫師具名補正。逾時未補，以『已安置』結案，不再查詢。」\n\n0217 那張，具名的格子是空的。']}});
      index.castShadow=true;
      wing.put('records-trolley',s=>{for(const y of [.3,.72])s.box(0,y,0,.86,.03,.44,steel);for(const x of [-.4,.4])for(const z of [-.19,.19]){s.box(x,.45,z,.025,.8,.025,steel);s.ring(x,.045,z,.035,.014,ink);}for(let i=0;i<8;i++)s.box(-.34+i*.095,.87,0,.08,.26,.32,[ivory,0x8d7a56,0x7d4c3c,0x7f8d80][i%4]);for(let i=0;i<5;i++)s.box(-.3+i*.12,.44,.02,.1,.24,.3,[0x7f8d80,ivory,0x8d7a56][i%3]);},-16.60,-3.05,Math.PI/2,{name:'RecordsTrolley'});
      wing.paper(printed(512,360,c=>{paint(c,512,360,'#e6ddc2');paint(c,512,78,'#1f4a43');say(c,'調　閱　須　知',256,54,42);['一、請填寫調閱人姓名','二、病歷不得攜出本室','三、姓名不詳者，夜班結束前補正'].forEach((t,i)=>say(c,t,30,146+i*74,31,'#2d3833','left'));}),1.35,.95,-17.95,1.75,-.745,Math.PI);
    }
  });
}

/** Archive boxes on boards against the wall; one place, second board from the top, is left for the box that moves. */
export const ARCHIVE_BOX=(s,x,y,z,n)=>{
  const c=[0x8a7450,0x7a6748,0x94805a,0x6f7a6c][n%4];s.of('plain');s.block(x,y+.145,z,.34,.29,.34,.008,c);s.box(x,y+.262,z+.001,.352,.05,.352,c);s.box(x,y+.14,z+.172,.17,.11,.003,ivory);for(let i=0;i<3;i++)s.box(x,y+.168-i*.026,z+.1745,.13-.03*(i%2),.007,.001,i?0x59503f:0x7a3d31);s.of('rubber');s.cylinder(x,y+.225,z+.172,.020,.020,.004,0x1b201e,Math.PI/2);
};
function boxRack(s){
  s.of('metal');for(const x of [-1.0,0,1.0])for(const z of [-.19,.19])s.box(x,1.02,z,.034,2.04,.034,iron);for(let r=0;r<5;r++){const y=.14+r*.46;s.box(0,y,0,2.04,.020,.42,steel);for(const z of [-.205,.205])s.box(0,y-.008,z,2.04,.040,.010,0x59655f);}
  for(let r=0;r<4;r++)for(let i=0;i<5;i++){if(r===2&&i===3||(i*3+r)%11===7)continue;ARCHIVE_BOX(s,-.80+i*.40,.152+r*.46,.0,i*7+r*3);}
  s.of('plain');for(let i=0;i<4;i++)s.box(-.55+i*.32,2.02+.022*(i%2),.0,.26,.04,.34,[0x8a7450,ivory,0x7a6748][i%3],0,.1*(i-1));s.of();
}
/** Steps for the upper boards, a bundle left on them. */
function archiveSteps(s){
  s.of('wood');for(let i=0;i<3;i++){s.box(0,.22+i*.23,.20-i*.20,.46,.028,.22,oak);}for(const x of [-.24,.24]){s.shell(x,0,0,[[.34,0],[.34,.21],[.12,.44],[-.10,.67],[-.30,.67],[-.30,0],[-.24,0],[-.24,.56],[-.10,.56],[.27,.16],[.27,0]],.026,walnut);}
  s.of('plain');for(let i=0;i<4;i++)s.box(.02,.70+i*.03,-.20,.24,.026,.30,[0xa79b80,0x7f8d80,0x8d7a56,0x7d4c3c][i],0,.08*(i-1));s.of('cloth');s.box(.02,.815,-.20,.012,.005,.30,0x5e342d);s.box(.02,.815,-.20,.24,.005,.012,0x5e342d);s.of();
}
/** A sorting table: what came down from the wards and has not been put away. */
function sortingTable(s){
  s.of('metal');for(const x of [-.72,.72])for(const z of [-.30,.30])s.box(x,.37,z,.04,.74,.04,iron);s.box(0,.20,0,1.42,.02,.60,steel);s.of('wood');s.rounded(0,.755,0,1.56,.035,.72,.012,oak);
  s.of('plain');for(let k=0;k<4;k++)for(let i=0;i<4+k%3;i++)s.box(-.56+k*.36+.012*(i%2),.788+i*.027,-.06+.05*(k%2),.24,.024,.32,[0xa79b80,0x8d7a56,0x7f8d80,0x9a8a64,0x7d4c3c][(i*2+k)%5],0,.07*(i%3-1));
  papers(s,.34,.775,.24,.3,2);ARCHIVE_BOX(s,-.35,.21,.0,1);ARCHIVE_BOX(s,.15,.21,.03,2);
  s.of('metal');s.lathe(.66,.772,-.24,[[.08,0],[.08,.012],[.02,.03]],brass,undefined,16);s.tube([[.66,.79,-.24],[.66,1.10,-.24],[.60,1.20,-.18]],.008,brass,7);s.of('paint');s.lathe(.56,1.12,-.14,[[.10,0],[.055,.075],[.02,.09]],0x3d7058,undefined,18);s.of('lamp');s.cylinder(.56,1.125,-.14,.075,.075,.004,0xe0c890);s.of();
}
export const DEPOT_RACK=Object.freeze([-17.40,-15.66]);
function depot(zone){
  addWing(zone,{
    id:'1f_depot',name:'病歷庫房',parent:'1f_records',point:[-18.1,1.7,-9.2],rect:[-21.89,-15.9,-16.14,-7.92],height:3.2,shared:['south'],dado:0x47605a,
    openings:[{axis:'x',at:-7.81,center:-18.05,width:1.3}],sign:{title:'病歷庫房',width:1.35},cells:[[-22,-16,-16,-11.9],[-22,-11.9,-16,-7.8]],
    tubes:[[-18.0,-9.6,true],[-18.0,-13.4,true]],lamps:[{x:-18.1,z:-12.4,color:0xd6e0c8,power:15,reach:8.5}],borrow:['1f_shop'],
    furnish(wing){
      for(const z of [-15.42,-14.54,-12.52,-11.64,-9.15])wing.put('records-shelf',rollingShelf,-20.65,z,0,{name:'DepotShelf'});
      wing.put('depot-rails',s=>{for(const x of [-.8,.8])s.box(x,.006,0,.05,.01,7.7,steel);},-20.65,-11.95,0,{solid:false,name:'DepotRails_floor'});
      wing.put('depot-rack',boxRack,...DEPOT_RACK,0,{name:'DepotRack'});wing.put('depot-table',sortingTable,-16.52,-12.55,-Math.PI/2,{name:'DepotTable'});wing.put('depot-steps',archiveSteps,-19.05,-13.52,-Math.PI/2+.12,{name:'DepotSteps'});
      wing.put('records-chair',woodChair,-17.28,-12.35,Math.PI/2+.2,{name:'RecordsChair'});
    }
  });
}

export function installLobbyWings(zone){shop(zone);prayer(zone);records(zone);playRoom(zone);depot(zone);}
