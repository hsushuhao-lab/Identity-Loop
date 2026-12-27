// SeventhDining.js - right of the lifts on the seventh floor, where the ward has its pantry: the meals come up in the same
// lift, are kept warm along the same wall, and go over a counter to the tables. No wall between the two; the windows
// look out on the vegetable garden. Six people live here and seven places are laid.
import {addWing} from '../world/shared/FloorWings.js';
import {aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as E from './CareHomeKit.js';
import * as A from './ActivityKit.js';
import {basin} from './ClinicKit.js';
import {linens,mug,papers} from './FinishPieces.js';
import {board,loose,nightPane,paneFrame} from './UpperParts.js';

const H=Math.PI/2,P=Math.PI,TAU=P*2,{words}=K,{sin,cos}=Math;
const {steel,chrome,cream,white,brass,dark}=K.C;
const DADO=0x7a6248,DOOR=0x4a3528,INK='#5b4632',TEAK=0x6b4630,DEEP=0x4d3323;
/** The panes to the garden: middle and width, cut out of the wall that stands there (world/zones/FirstCampusUpper.js). */
export const GARDEN_WINDOWS=Object.freeze([[18.3,2.6],[23.6,2.6],[28.7,2.6]]);

export const riceCooker=s=>{
  s.of('paint');s.lathe(0,0,0,[[.13,0],[.165,.03],[.170,.17],[.160,.20],[.150,.205]],0x8a9c8c,undefined,26);s.of('metal');s.lathe(0,.205,0,[[.168,0],[.165,.012],[.120,.040],[.03,.056],[0,.058]],chrome,undefined,26);s.of('rubber');s.cylinder(0,.275,0,.026,.020,.028,0x23292a,0,0,14);for(const e of [-1,1])s.rounded(e*.185,.150,0,.050,.026,.080,.010,0x23292a);
  s.of('paint');s.rounded(0,.080,.160,.150,.090,.030,.010,0xc9c4ae);s.of('metal');s.box(0,.052,.178,.050,.014,.012,0x23292a);s.of('rubber');s.tube([[0,.04,-.15],[.02,.01,-.24],[.16,.008,-.30],[.34,.008,-.26]],.006,0x23292a,14);s.of();
};
const bowl=(s,x,y,z,c)=>{s.of('paint');s.lathe(x,y,z,[[.030,0],[.036,.006],[.064,.046],[.066,.050],[.060,.048],[.034,.012],[0,.010]],c,undefined,12);};
/** Seven bowls on a tray. One has no spoon. */
const bowls=s=>{s.of('wood');s.rounded(0,.010,0,.74,.020,.40,.008,0x7d5b40);for(let i=0;i<7;i++){const x=-.28+(i%4)*.18+(i>3?.09:0),z=i>3?.10:-.09;bowl(s,x,.020,z,i%2?0xb9c3bb:0xc9b99a);s.of('plain');s.oval(x,.058,z,.054,.014,.054,0xe4dfcf);if(i<6){s.of('metal');s.box(x+.040,.074,z+.01,.010,.004,.13,chrome,.12,.5);}}s.box(.36,.026,.10,.070,.0016,.045,white,0,.12);s.of();};
/** Where the food is handed over: wood in front, steel behind, a pane at the height of the breath, trays at one end. */
const servingCounter=(w=4)=>s=>{
  s.of('wood');s.box(0,.45,.10,w,.90,.46,TEAK);const n=Math.round(w/.5);for(let i=0;i<n;i++)s.rounded(-w/2+(i+.5)*w/n,.50,.337,w/n-.07,.66,.014,.006,0x7d5539);s.box(0,.06,.335,w,.12,.02,DEEP);
  s.of('metal');s.rounded(0,.915,.04,w+.04,.035,.62,.010,steel);for(const z of [.42,.50,.58])s.tube([[-w/2+.04,.86,z],[w/2-.04,.86,z]],.011,chrome,1);for(let i=0;i<=3;i++)s.box(-w/2+.10+i*(w-.20)/3,.835,.47,.03,.03,.30,steel);
  for(let i=0;i<4;i++){const x=-w/2+.55+i*.62;s.box(x,.934,-.04,.54,.010,.36,0x3a4643);for(const e of [-1,1]){s.box(x+e*.265,.940,-.04,.018,.020,.38,chrome);s.box(x,.940,-.04+e*.18,.54,.020,.018,chrome);}if(i<3){s.shell(x,.945,-.04,[[-.16,0],[-.10,.07],[.10,.07],[.16,0]],.48,0x9aa29b);s.of('rubber');s.box(x,1.022,-.04,.14,.018,.026,dark);s.of('metal');}else{s.of('plain');for(let k=0;k<5;k++)s.oval(x-.18+k*.09,.955,-.05+.07*(k%2),.055,.034,.050,k%2?0xe4dfcf:0xd8d0b8);s.of('metal');}}
  for(const x of [-w/2+.16,-w/2+1.45,-w/2+2.76])s.tube([[x,.93,.24],[x,1.30,.24],[x,1.42,.10]],.012,chrome,6);s.of('plain');s.box(-w/2+1.46,1.27,.245,2.60,.012,.010,0x93a5a1);s.box(-w/2+1.46,1.15,.250,2.60,.22,.004,0x5f7a78);s.of('metal');s.box(-w/2+1.46,1.43,.02,2.74,.014,.30,chrome);
  // Trays, a stack of bowls, chopsticks in a tin, a cloth.
  s.of('plain');for(let i=0;i<7;i++)s.rounded(w/2-.42,.942+i*.018,-.02,.46,.014,.34,.006,i%2?0x8a9c8c:0x9caa98);for(let k=0;k<4;k++)bowl(s,w/2-.92,.933+k*.026,-.06,k%2?0xb9c3bb:0xc9b99a);
  s.of('metal');s.cylinder(w/2-.90,1.00,.17,.045,.042,.13,0x8d958e,0,0,14);s.of('wood');for(let i=0;i<11;i++)s.cylinder(w/2-.90+.022*sin(i*2),1.07,.17+.022*cos(i*2),.0028,.0028,.20,0x8a6236,.06*(i%3-1),.05*(i%4-1.5),4);s.of('cloth');s.rounded(w/2-1.16,.945,.14,.20,.022,.14,.008,0x8fa39a);s.of();
};
/** The round table for all of them. What stands on the turning plate is a piece of its own. */
const greatTable=s=>{
  s.of('wood');s.cylinder(0,.715,0,.98,.98,.04,TEAK,0,0,44);s.cylinder(0,.66,0,.80,.86,.07,DEEP,0,0,36);s.lathe(0,0,0,[[.46,0],[.44,.04],[.14,.12],[.10,.30],[.13,.52],[.34,.63]],DEEP,undefined,22);
  s.of('cloth');s.cylinder(0,.738,0,1.0,1.0,.008,0x8d3b30,0,0,44);s.lathe(0,0,0,[[1.0,.742],[1.012,.70],[1.02,.60]],0x8d3b30,(x,y,z)=>.80+.20*Math.abs(sin(Math.atan2(z,x)*11)),44);s.lathe(0,0,0,[[1.02,.62],[1.024,.60]],0xb39245,undefined,28);
  for(let i=0;i<7;i++){
    const a=i*TAU/7,x=.80*sin(a),z=.80*cos(a),at=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)];s.of('plain');s.cylinder(x,.7445,z,.105,.095,.010,i%2?0xc9b99a:0xb9c3bb,0,0,12);if(i)bowl(s,x,.748,z,i%2?0xb9c3bb:0xc9b99a);
    const [p,q]=at(.15,0);s.of('wood');for(const d of [0,.012]){const [u,v]=at(.15+d,0);s.box(u,.745,v,.006,.005,.21,0x5d3a2a,0,a);}s.of('plain');s.box(p,.7432,q,.05,.0015,.24,cream,0,a);if(i%2){const [c,d]=at(-.16,-.05);mug(s,c,.742,d,[white,0x9fae8c,0xb08a6a][i%3]);}
  }s.of();
};
/** The plate that turns: a fish somebody has started, greens, a pot of soup, and one bowl nobody has touched. */
const turning=s=>{
  s.of('metal');s.cylinder(0,.758,0,.16,.20,.030,brass,0,0,24);s.of('plain');s.cylinder(0,.782,0,.52,.52,.014,0x7f9a94,0,0,44);s.of('metal');s.ring(0,.782,0,.52,.008,chrome,H);
  s.of('paint');s.lathe(-.22,.790,-.16,[[.10,0],[.17,.014],[.19,.030],[.17,.026],[.09,.010],[0,.010]],0xc3c0b0,undefined,22);s.of('plain');s.oval(-.22,.812,-.16,.125,.022,.046,0x6f7a78);s.oval(-.11,.812,-.16,.030,.024,.030,0x5f6a68);s.of('leaf');for(let i=0;i<4;i++)s.blade(-.30+i*.05,.832,-.16,.07,.03,i*1.3,.1,.2,0x5b7a4c,2);
  s.of('paint');s.lathe(.20,.790,-.22,[[.07,0],[.12,.02],[.13,.045],[.115,.040],[.06,.012],[0,.012]],0xb9c3bb,undefined,20);s.of('leaf');for(let i=0;i<9;i++)s.blade(.20,.812,-.22,.10,.05,i*.7,.35,.5,i%2?0x4f6d42:0x68835a,2);
  s.of('metal');s.lathe(-.12,.790,.20,[[.11,0],[.13,.02],[.13,.12],[.14,.128],[.12,.126],[.115,.03],[0,.02]],0x9aa29b,undefined,22);s.of('plain');s.cylinder(-.12,.898,.20,.118,.118,.004,0xa9925c,0,0,20);s.of('metal');s.tube([[-.06,.90,.20],[.04,.99,.20],[.08,1.03,.21]],.007,chrome,6);
  bowl(s,.22,.790,.32,0xe0dccb);s.of('plain');s.box(.22,.792,.455,.075,.0016,.05,white,0,.1);s.of();
};
/** For two or three, by the window: a cloth, the salt, cups turned over for the morning. */
const smallTable=(seed=0)=>s=>{
  s.of('wood');s.cylinder(0,.71,0,.54,.54,.035,TEAK,0,0,28);s.lathe(0,0,0,[[.26,0],[.25,.03],[.06,.10],[.05,.62],[.20,.69]],DEEP,undefined,14);s.of('cloth');s.cylinder(0,.733,0,.57,.57,.008,seed%2?0x8f9a86:0xb09a7a,0,0,28);s.lathe(0,0,0,[[.57,.737],[.578,.70],[.585,.60]],seed%2?0x8f9a86:0xb09a7a,(x,y,z)=>.80+.20*Math.abs(sin(Math.atan2(z,x)*7)),28);
  s.box(0,.7385,0,.62,.002,.62,seed%2?0xc4bda6:0x8d5a4a,0,.4+seed);s.of('paint');s.lathe(.03,.739,-.04,[[.035,0],[.055,.03],[.050,.07],[.022,.11],[.030,.14]],0x5f7f86,undefined,12);s.of('leaf');for(let i=0;i<3;i++)s.tube([[.03,.86,-.04],[.03+.07*sin(i*2.1+seed),1.00+.02*i,-.04+.07*cos(i*2.1+seed)]],.0035,0x48683f,1);s.of('plain');for(let i=0;i<3;i++)s.oval(.03+.075*sin(i*2.1+seed),1.015+.02*i,-.04+.075*cos(i*2.1+seed),.029,.022,.029,[0xc98f8a,0xd8ccaa,0xb39245][i]);
  for(let i=0;i<3;i++)s.cylinder(.34*sin(i*2.1+seed),.782,.34*cos(i*2.1+seed),.028,.037,.082,[white,0x9fae8c,0xb08a6a][i],0,0,10);s.of('metal');s.cylinder(-.14,.775,.02,.020,.022,.07,steel,0,0,8);s.cylinder(-.17,.770,.08,.020,.022,.06,0xb08a6a,0,0,8);s.of();
};
const TONES=[0x5f6a4c,0x7a5f42];
/** Oak, with arms and a strip at the back that says whose place it is, or does not. */
const ownChair=(tone,named=true)=>s=>{
  E.homeChair(tone)(s);s.of('wood');for(const e of [-1,1]){s.box(e*.205,.56,.17,.030,.26,.030,TEAK,-e*.08);s.box(e*.215,.70,-.02,.048,.026,.42,0x7d5539);}
  s.of('plain');s.box(0,.86,-.268,.17,.055,.003,cream,0,0,.135);if(named)for(let k=0;k<2;k++)s.box(-.03+k*.06,.86,-.2705,.035,.030,.002,0x3a2f22,0,0,.135);s.of();
};
/** High back, wings beside the head, a tray that folds over the knees, and wheels: for whoever cannot sit up alone. */
const careChair=(tone=0x4f6a66)=>s=>{
  s.of('metal');for(const e of [-1,1]){s.tube([[e*.30,.10,.30],[e*.30,.14,.0],[e*.30,.10,-.36]],.0138,chrome,4);s.tube([[e*.30,.12,.10],[e*.31,.40,.06],[e*.31,.62,.20]],.0138,chrome,5);s.tube([[e*.30,.12,-.20],[e*.30,.52,-.26],[e*.27,1.05,-.44]],.0138,chrome,5);for(const z of [.30,-.36]){s.box(e*.30,.095,z,.03,.05,.04,steel);s.of('rubber');s.cylinder(e*.30,.045,z,.045,.045,.026,dark,0,H,10);s.of('metal');}}
  s.tube([[-.25,1.06,-.47],[-.24,1.08,-.56],[.24,1.08,-.56],[.25,1.06,-.47]],.013,chrome,7,.2);
  s.of('cloth');s.rounded(0,.46,.02,.52,.13,.54,.045,tone);s.block(0,.86,-.33,.50,.78,.12,.045,tone,-.24);s.block(0,1.16,-.36,.34,.18,.09,.035,cream,-.24);for(const e of [-1,1]){s.block(e*.235,1.10,-.30,.07,.36,.18,.030,tone,-.24);s.rounded(e*.315,.665,-.02,.085,.075,.46,.028,0x3a4e4a);}s.block(0,.27,.33,.46,.36,.07,.030,tone,.32);
  s.of('rubber');s.box(0,.115,.44,.40,.022,.20,dark,0,0,.10);s.of('paint');s.rounded(0,.735,.20,.62,.028,.34,.012,0xb8b39c);s.of('plain');s.cylinder(-.17,.754,.20,.040,.036,.012,0x5f7a73,0,0,14);bowl(s,.08,.750,.20,0xc9b99a);s.of('cloth');s.drape(0,.99,-.215,.34,.70,2,.016,0xc6bfa4,1.1);s.of();
};
/** A table with a bay in it: one sits in the bay and can reach three. The bay is towards -Z. */
const bayTable=s=>{
  const n=15,part=4.40/n,from=s.mark();s.of('wood');for(let i=0;i<n;i++)s.box(-2.20+(i+.5)*part,.735,.86,part,.036,.58,i%2?0x8a6a48:0x866646);s.move(from,(a,y,r)=>[r*sin(a),y,r*cos(a)]); // planks bent into the bay
  for(let i=0;i<n;i++){const a=-2.20+(i+.5)*part;s.box(1.143*sin(a),.722,1.143*cos(a),.345,.062,.022,DEEP,0,a);s.box(.572*sin(a),.722,.572*cos(a),.172,.062,.022,DEEP,0,a);}
  s.of('metal');for(const a of [-1.95,-.95,0,.95,1.95])for(const r of [.68,1.04])s.cylinder(r*sin(a),.355,r*cos(a),.020,.020,.71,steel);
  for(const a of [-1.15,0,1.15]){const x=.93*sin(a),z=.93*cos(a);s.of('plain');s.rounded(x,.757,z,.10,.008,.10,.003,0x9caa98);bowl(s,x,.760,z,0xc9b99a);s.of('metal');s.box(x+.10*cos(a),.760,z-.10*sin(a),.012,.004,.16,chrome,0,a);s.of('cloth');s.box(x-.17*cos(a),.760,z+.17*sin(a),.13,.010,.18,0xb9bdb0,0,a+.2);}s.of();
};
/** The cake is under a net, the hats are counted out, and the day has been put off. */
const birthdayTable=s=>{
  s.of('wood');s.rounded(0,.72,0,2.8,.04,.80,.012,TEAK);for(const x of [-1.3,1.3])for(const z of [-.32,.32])s.box(x,.35,z,.06,.70,.06,DEEP);s.of('cloth');s.rounded(0,.745,0,2.86,.012,.86,.005,0xc9b98f);s.drape(0,.745,.425,2.86,.36,9,.016,0xc9b98f);for(const e of [-1,1])s.drape(e*1.42,.745,0,.86,.40,4,.014,0xc9b98f,1,H);
  s.of('paint');s.lathe(0,.752,0,[[.10,0],[.20,.012],[.21,.02],[0,.02]],0xb9c3bb,undefined,24);s.of('plain');s.cylinder(0,.835,0,.155,.155,.12,0xe0d2b0,0,0,26);s.cylinder(0,.898,0,.160,.158,.014,0xf0e8d0,0,0,26);for(let i=0;i<9;i++)s.oval(.125*sin(i*.7),.910,.125*cos(i*.7),.020,.016,.020,i%2?0xc98f8a:0xf0e8d0);for(let i=0;i<4;i++)s.cylinder(-.045+i*.03,.935,.02*(i%2),.004,.004,.07,[0x8d3b30,0x5f7a73,0xb39245,0x495f6b][i],0,0,6);
  s.of('metal');for(let i=0;i<6;i++){const a=i*P/6;s.tube([[.25*cos(a),.755,.25*sin(a)],[.20*cos(a),.98,.20*sin(a)],[0,1.10,0],[-.20*cos(a),.98,-.20*sin(a)],[-.25*cos(a),.755,-.25*sin(a)]],.003,0x8d958e,8);}for(const [y,r] of [[.765,.25],[.90,.232],[1.02,.165]])s.ring(0,y,0,r,.003,0x8d958e,H);
  s.of('plain');for(let i=0;i<6;i++){const x=.56+(i%3)*.26,z=-.18+Math.floor(i/3)*.32;s.cylinder(x,.862,z,.004,.075,.22,[0x8d3b30,0x5f7a73,0xb39245,0x495f6b,0xa07a63,0x6a4c86][i],0,0,10);s.oval(x,.975,z,.016,.016,.016,cream);}
  for(let i=0;i<5;i++)s.cylinder(-.52,.756+i*.006,-.14,.095,.075,.005,i%2?white:cream,0,0,10);for(let i=0;i<6;i++)s.box(-.52+.02*(i%3),.760+i*.004,.18,.012,.003,.15,cream,0,.2*(i-2));papers(s,-.98,.752,.05,.2,4);mug(s,-1.12,.752,-.22,0x9fae8c);s.of();
};
/** Paper flags on a string, w long, hung in one bow. */
const bunting=(w=3)=>s=>{
  const n=Math.round(w/.24),dip=x=>-.30*(1-(2*x/w)**2);s.of('cloth');s.tube(Array.from({length:9},(_,i)=>{const x=-w/2+i*w/8;return [x,dip(x),0];}),.004,cream,24);s.of('plain');
  for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n,y=dip(x),c=[0x8d3b30,0xb39245,0x5f7a73,0xc9b98f,0x495f6b][i%5];for(let k=0;k<4;k++)s.box(x,y-.025-k*.040,.004+.002*(i%2),.17*(1-k*.24),.041,.003,c);}s.of();
};
const lowCounter=s=>{
  s.of('wood');s.rounded(0,.45,0,2.3,.90,.50,.014,0x7d5b40);s.rounded(0,.915,0,2.38,.035,.56,.012,0x8a6d4b);for(const x of [-.76,0,.76]){s.rounded(x,.46,.255,.70,.70,.014,.006,0x8a6d4b);s.of('metal');s.box(x+.26,.60,.268,.02,.10,.016,brass);s.of('wood');}s.of();
  linens(s,-.80,.935,0,.34,.34,3,8);for(let i=0;i<3;i++)mug(s,.10+i*.17,.935,.02*(i%2),i%2?0x9a9a88:0x7a4d3f);
};
/** What hangs on either side of a pane, drawn to the side for the day and never let down. */
const drawn=s=>{s.of('cloth');for(const e of [-1,1])s.drape(e*.86,2.44,.07,.46,.92,4,.040,0x8c7a58);s.of('wood');s.box(0,2.47,.07,2.3,.04,.04,DOOR);s.of();};
const menu=()=>words(900,620,c=>{
  c.fillStyle='#26352f';c.fillRect(0,0,900,620);for(let i=0;i<70;i++){c.fillStyle=`rgba(214,222,206,${.012+.012*(i%3)})`;c.fillRect(i*137%900,i*i*31%620,90+i*7%200,8+i%14);}
  pen(c,'今日餐點',450,92,66,'#e9e2c6',{align:'center'});pen(c,'十月十二日　星期一',450,146,32,'#c9bd8e',{align:'center'});
  [['早','稀飯、醬瓜、煎蛋'],['午','紅燒豆腐、高麗菜、魚湯'],['晚','蒸魚、青菜、冬瓜湯']].forEach(([a,b],i)=>{pen(c,a,74,232+i*82,50,'#d8b45a');pen(c,b,176,230+i*82,42,'#e4e2d0');});
  c.strokeStyle='rgba(228,226,208,.45)';c.lineWidth=3;c.beginPath();c.moveTo(60,440);c.lineTo(840,440);c.stroke();pen(c,'有一位晚下班，飯留在電鍋。',74,508,40,'#d79a88');pen(c,'碗放第七位，名字等他來了再寫。',74,570,40,'#d79a88');
});
const banner=()=>words(900,170,c=>{c.fillStyle='#8d3b30';c.fillRect(0,0,900,170);c.fillStyle='#ede4c6';c.font='bold 72px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('十月壽星　生日快樂',340,88,620);c.save?.();c.translate?.(775,88);c.rotate?.(-.10);c.fillStyle='#ddd3b0';c.fillRect(-105,-42,210,84);pen(c,'評鑑，改期',0,14,38,'#3a2f22',{align:'center'});c.restore?.();});

export function pantryRoom(zone){
  addWing(zone,{id:'7f_pantry',name:'七樓配膳間',rect:[8.41,.11,31.4,10.69],shared:['north'],through:[[4.5,.2,8.3,10],[7,-8.3,31.6,.1]],dado:DADO,casing:DOOR,
    openings:[{axis:'z',at:8.1,center:5.25,width:1.3}],sign:{title:'配膳間・用餐區',width:1.5},point:[9.6,1.7,5.2],
    lamps:[{x:12.4,z:6.0,color:0xffe0b0,power:14,reach:9},{x:19.8,z:5.0,color:0xffdcae,power:15,reach:9.5},{x:27.0,z:5.2,color:0xffdcae,power:15,reach:9.5}],tubes:[[12.6,8.0,true],[12.6,3.2,true]],tubeColor:0xffe9c4,
    cells:[[8.3,0,16.4,5.9],[8.3,5.9,16.4,10.8],[16.4,0,21.4,10.8],[21.4,0,26.4,10.8],[26.4,0,31.5,10.8]],
    furnish(w){
      // The same wall as two floors and three further down: what comes up in the lift is kept warm here, and goes over the counter.
      w.put('goods-lift',A.goodsLift,9.91,10.60,P,{name:'Wing_GoodsLift'});w.paper(board('送餐貨梯','從一樓中央廚房上來。',INK),.62,.30,11.40,1.92,10.675,P);
      w.put('sink-unit-18',s=>K.sinkUnit(s,1.8),12.30,10.38,P);w.put('kitchen-range',K.kitchenRange,14.30,10.28,P);w.put('range-hood',s=>A.hood(s,2.1),14.30,10.27,P,loose);w.put('fridge',K.fridge,15.85,10.30,P);
      w.put('steel-table-22',s=>K.steelTable(s,2.2,.8),12.95,8.62,0);w.put('rice-cooker',riceCooker,13.60,8.62,P,{y:.885,solid:false,name:'Seventh_RiceCooker'});w.put('bowls-seven',bowls,12.45,8.62,P,{y:.885,solid:false});
      w.put('serving-counter',servingCounter(4),13.0,6.75,P);w.put('bin',K.binSmall,10.75,10.35);
      w.put('basin',basin,8.70,2.05,H);w.put('counter-low',lowCounter,14.55,.42);
      w.put('menu-frame',s=>{s.of('wood');s.box(0,0,0,1.62,1.14,.03,DOOR);s.box(0,-.60,.04,1.62,.03,.09,DOOR);s.of('plain');s.cylinder(.3,-.575,.05,.006,.006,.08,white,0,H,6);s.of();},14.10,.128,0,{y:1.78,solid:false});w.paper(menu(),1.50,1.02,14.10,1.78,.150,0);
      w.paper(board('飯前先問','「您今天想吃什麼？」\n問了才盛。',INK),.74,.35,8.425,1.72,3.15,H);
      // The round table for all of them, six chairs with a name and one without.
      const [gx,gz]=[20.95,5.45];w.put('great-table',greatTable,gx,gz,0,{name:'Seventh_GreatTable'});
      for(let i=0;i<7;i++){const a=i*TAU/7,r=i?1.24:1.42;w.put('own-chair-'+(i?i%2:'blank'),ownChair(TONES[i%2],!!i),gx+sin(a)*r,gz+cos(a)*r,a+P+(i?0:.35),loose);}
      w.put('bay-table',bayTable,26.2,5.35,0);for(const a of [-1.15,0,1.15])w.put('care-chair-'+(a?0:1),careChair(a?0x4f6a66:0x6a4a44),26.2+sin(a)*1.92,5.35+cos(a)*1.86,a+P);w.put('stool',K.stool,26.2,4.35,0,loose);
      for(const [n,x,z,left] of [[0,18.3,1.95,1],[1,23.6,1.95,2],[0,28.6,1.95,0],[1,18.55,8.85,3],[0,23.5,8.85,1]]){
        w.put('small-table-'+n,smallTable(n),x,z);for(let i=0;i<4;i++){if(i===left||n&&i===3-left)continue;const a=i*H+.45;w.put('home-chair-'+(i%2),E.homeChair(TONES[i%2]),x+sin(a)*.92,z+cos(a)*.92,a+P,loose);}
      }
      w.put('walker-a',E.walker(0x5f7a73),16.75,.62);
      // The far end: a table for the birthdays of the month between two windows.
      w.put('birthday-table',birthdayTable,30.72,5.35,-H);w.paper(banner(),2.3,.43,31.385,2.12,5.35,-H);w.put('bunting',bunting(3.4),31.36,5.35,-H,{y:2.92,solid:false});
      for(const [x,z,yaw,seed] of [[31.385,2.05,-H,8],[31.385,8.75,-H,9],[19.0,10.675,P,10],[23.3,10.675,P,11]]){w.paper(nightPane(seed),1.3,1.0,x,1.80,z,yaw);w.put('pane-frame-13',paneFrame(1.3,1.0),x,z,yaw,{y:1.80,solid:false});w.put('curtain-dining',drawn,x,z,yaw,loose);}
      w.put('bookcase-dining',s=>K.bookcase(s,1.2,false,7),30.68,10.50,P);
      for(const [x,z] of [[20.95,5.45],[26.2,5.35]])w.put('ceiling-fan',E.ceilingFan,x,z,0,loose);
      w.paper(words(560,420,c=>{aged(c,560,420,'#ddd3b0');c.fillStyle=INK;c.fillRect(0,0,560,70);pen(c,'吃得下什麼，問他本人',280,50,34,'#efe6cb',{align:'center'});[['江','軟飯'],['余','碎食'],['簡','軟飯'],['連','一般'],['涂','一般'],['盧','稀飯'],['　','＿＿＿']].forEach(([a,b],i)=>{const x=40+(i%2)*260,y=122+Math.floor(i/2)*74;pen(c,a,x,y,32,'#3a2f22');pen(c,b,x+70,y,30,i===6?'#8d3b30':'#26332d');});}),.86,.645,12.25,1.72,.125,0);
    }});
}

/** What answers in it (RoomMoments.js). */
export const diningMoments=({piece,glow,lit,ramp},S)=>({
  '7f_pantry'(w,m){
    const pot=w.group.getObjectByName('Seventh_RiceCooker'),table=w.group.getObjectByName('Seventh_GreatTable');if(!pot||!table)return;const lamp=glow(pot,'pot-lamp',40,24,c=>{c.fillStyle='#ff8a3c';c.fillRect(0,0,40,24);},.050,.026,0,.098,.1765),key=piece(pot,'pot-key',s=>{s.of('rubber');s.rounded(0,0,0,.044,.020,.016,.005,0x1b201e);s.of();},0,.052,.186);
    m.add(pot,{id:'HOME_RICE',label:'看看電鍋的燈',long:6.4,hold:2.2,when:1.7,say:['鍵自己跳上來，燈換到保溫。飯盛了七碗，住這裡的只有六位。','又跳了一次。第七碗沒有湯匙，旁邊壓著一張白卡。'],sound:(s,p)=>{S.clickSound(s,p);S.knockSound(s,p,[.5],240);},play:t=>{key.position.y=.052+.020*(ramp(t,.45,.55)-ramp(t,5.4,6.0));lit(lamp,(t>.55?1:0)*(1-ramp(t,5.0,6.2)));}});
    const plate=piece(table,'turning-plate',turning,0,0,0);
    m.add(table,{id:'HOME_TABLE',label:'轉一下圓桌的轉盤',long:7.4,hold:2.6,when:4.6,say:['轉盤慢慢停下來。那只空碗，停在沒有名條的椅子前面。','再轉一次，還是停在那裡。六張椅子有名條，這一張沒有。'],sound:(s,p)=>S.slideSound(s,p,3.8),play:t=>{plate.rotation.y=t>0&&t<7.4?P*4*(1-(1-Math.min(1,t/4.6))**2.4):0;}});
  }
});
