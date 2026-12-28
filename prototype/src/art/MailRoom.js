// MailRoom.js - second campus, ground floor, west of the entrance hall: where letters, files and parcels for both houses
// are handed in, sorted and signed for (收發室). A counter with a grille, behind it the sorting rack with a pigeonhole for
// every floor, a table with today's bags, shelves for parcels and a box for what came back. One can walk round the
// counter at either end. What answers: at the end of this file (RoomMoments.js).
import {addWing} from '../world/shared/FloorWings.js';
import * as K from './WingKit.js';
import {aged,pen,written} from './FittedPieces.js';
import {nightWindow} from './WingWindows.js';
import {board} from './UpperParts.js';

const H=Math.PI/2,P=Math.PI,{words}=K,{sin,cos}=Math,{steel,chrome,cream,oak,walnut,brass}=K.C,loose={solid:false};
const GREEN=0x3b5a4c,PAPER=[0xd8ccaa,0xcfc4a4,0xb99a6a,0xc6c2ae,0xa98a5c],INK=0x2c3633;
const doc=(id,label,title,...pages)=>({id:'WING_'+id,type:'archive_document',label,documentTitle:title,pages});
/** The counter: where it runs, and the slots of the rack behind it. */
const COUNTER=Object.freeze({x:63.62,z:-3.25,long:4.3}),RACK=Object.freeze({x:61.72,z:-7.60});
const FLOORS=['一院 1F','2F','3F','4F','5F','7F','8F','二院 1F','2F','5F','院外','查無此人'];

/** Panelled front towards +Z, a top one leans on, a grille of brass rods with a window to push things through. */
const counter=w=>s=>{
  const n=Math.round(w/.72),k=w/n;s.of('wood');s.box(0,.50,0,w,1.0,.52,walnut);for(let i=0;i<n;i++){const x=-w/2+(i+.5)*k;s.rounded(x,.55,.270,k-.07,.74,.020,.008,0x6b4a34);s.rounded(x,.55,.283,k-.21,.58,.012,.006,0x7d5b40);}
  s.box(0,.06,.262,w,.12,.018,0x2c211a);s.rounded(0,1.045,.03,w+.08,.050,.72,.014,0x8a6d4b);s.of('metal');s.cylinder(0,.20,.36,.018,.018,w-.2,brass,0,H,12);for(let i=0;i<=4;i++)s.box(-w/2+.2+i*(w-.4)/4,.20,.315,.024,.024,.10,brass);
  // The grille stands on two thirds of it; what is left open is for parcels.
  const a=-w/2+.05,b=w/2-1.35,mid=(a+b)/2;s.of('wood');for(const x of [a,a+(b-a)/2,b])s.rounded(x,1.52,-.08,.06,.90,.07,.010,walnut);s.rounded(mid,1.985,-.08,b-a+.16,.08,.12,.014,walnut);s.box(mid,1.085,-.08,b-a,.030,.07,walnut);
  s.of('metal');const rods=Math.round((b-a)/.085);for(let i=1;i<rods;i++){const x=a+i*(b-a)/rods,gap=Math.abs(x-(a+(b-a)*.25))<.19||Math.abs(x-(a+(b-a)*.75))<.19;s.cylinder(x,gap?1.67:1.52,-.08,.0055,.0055,gap?.56:.86,brass,0,0,8);}
  for(const u of [.25,.75]){const x=a+(b-a)*u;s.box(x,1.385,-.08,.42,.018,.020,brass);for(const e of [-1,1])s.box(x+e*.205,1.24,-.08,.018,.29,.020,brass);}
  s.of();
};
/** Twelve doorless boxes with brass frames for their names, under them drawers; letters in most, as they come. */
const rack=s=>{
  const w=2.46,cols=6,cw=w/cols;s.of('wood');s.box(0,1.42,-.155,w,1.30,.018,0x4a3528);for(const x of [-w/2,w/2])s.box(x,1.03,.0,.036,2.06,.34,walnut);s.rounded(0,2.085,.01,w+.09,.05,.40,.012,walnut);s.box(0,.76,.0,w,.035,.36,oak);
  for(let r=0;r<2;r++){const y=.80+r*.64;s.of('wood');s.box(0,y+.62,0,w,.022,.33,oak);for(let i=1;i<cols;i++)s.box(-w/2+i*cw,y+.31,0,.016,.62,.33,oak);
    for(let i=0;i<cols;i++){const x=-w/2+(i+.5)*cw,n=r*6+i;s.of('metal');s.box(x,y+.590,.170,.26,.052,.006,brass);s.of('plain');s.box(x,y+.590,.1745,.232,.036,.002,cream);
      // Upright bundles, a shelf half way for the flat ones.
      s.of('wood');s.box(x,y+.30,-.01,cw-.02,.010,.30,oak);s.of('plain');const k=[5,3,4,7,2,3,4,5,3,4,6,9][n];for(let j=0;j<k;j++)s.block(x-.15+j*.034,y+.095+.012*(j%3),-.01+.012*(j%2),.022,.17+.02*(j%3),.22,.002,PAPER[(j*3+n)%5],0,0);
      for(let j=0;j<(n*5)%4;j++)s.block(x-.04+.02*j,y+.317+j*.016,.01,.25,.014,.19,.002,PAPER[(j+n)%5],0,.12*(j-1));}}
  s.of('wood');for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=-w/2+(i+.5)*w/3,y=.20+j*.30;s.rounded(x,y,.165,w/3-.03,.27,.022,.007,0x7d5b40);s.of('metal');s.tube([[x-.07,y,.18],[x-.07,y-.01,.205],[x+.07,y-.01,.205],[x+.07,y,.18]],.006,brass,5);s.of('wood');}s.box(0,.40,-.02,w-.06,.66,.30,walnut);s.of();
};
const bag=(s,x,z,tone,yaw=0,full=1)=>{s.of('cloth');const from=s.mark();s.lathe(0,0,0,[[.24,0],[.30,.05],[.31,.24*full],[.27,.40*full],[.10,.52*full],[.085,.56*full],[.13,.64*full],[0,.62*full]],tone,(a,b,c)=>.82+.18*sin(b*21+a*15+c*11),18);s.turn(from,x,0,z,yaw);};
/** Where it is emptied and sorted: a long table with a raised edge, trays, string, a lamp's worth of letters. */
const sorting=s=>{
  s.of('wood');s.rounded(0,.80,0,2.30,.045,1.00,.012,oak);for(const e of [-1,1]){s.box(0,.86,e*.49,2.30,.08,.022,walnut);s.box(e*1.14,.86,0,.022,.08,1.00,walnut);for(const z of [-.42,.42])s.box(e*1.04,.39,z,.07,.78,.07,walnut);}s.box(0,.22,0,2.0,.03,.78,walnut);
  for(let i=0;i<3;i++){const x=-.78+i*.44;s.of('metal');s.box(x,.835,.18,.38,.010,.27,0x59645d);for(const e of [-1,1]){s.box(x+e*.19,.862,.18,.010,.06,.27,0x59645d);s.box(x,.862,.18+e*.135,.38,.06,.010,0x59645d);}s.of('plain');for(let j=0;j<4+i*3;j++)s.block(x+.02*sin(j*3),.846+j*.009,.18+.012*cos(j*2),.30,.007,.20,.001,PAPER[(j+i*2)%5],0,.05*sin(j*5));}
  s.of('plain');for(let j=0;j<11;j++)s.block(.56+.20*sin(j*2.1),.828+j*.004,-.04+.26*cos(j*1.7),.23,.004,.11,.001,PAPER[(j*2)%5],0,j*1.13);s.of('cloth');s.lathe(-.92,.823,-.28,[[.045,0],[.055,.03],[.055,.09],[.045,.12],[.02,.12]],0xa98a5c,undefined,16);
  s.of('metal');s.box(.05,.826,-.30,.20,.004,.022,steel,0,.4);s.of('wood');s.cylinder(-.05,.845,-.355,.012,.012,.10,walnut,H,.4,10);s.of();
};
const scale=s=>{s.of('metal');s.rounded(0,.05,0,.30,.10,.26,.020,GREEN);s.cylinder(0,.115,-.02,.020,.020,.05,chrome,0,0,12);s.rounded(0,.145,-.02,.29,.012,.23,.005,chrome);s.of('plain');s.block(0,.055,.133,.20,.060,.004,.002,cream);for(let i=0;i<9;i++)s.box(-.08+i*.02,.062,.1365,.002,i%4?.012:.022,.001,INK);s.box(-.022,.055,.137,.003,.040,.001,0x8d3b30);s.of('cloth');s.of();};
/** The machine that prints the receipts: a drum, a lever, a slit. */
const franker=s=>{s.of('paint');s.rounded(0,.12,0,.40,.24,.34,.030,GREEN);s.rounded(0,.255,-.04,.32,.05,.22,.016,0x4c6b5c);s.of('metal');s.cylinder(.215,.16,.02,.055,.055,.030,chrome,0,H,20);s.tube([[.232,.16,.02],[.25,.30,.04],[.25,.345,.06]],.009,chrome,6);s.of('rubber');s.oval(.25,.355,.065,.022,.022,.022,0x171c1b);s.of('plain');s.box(-.05,.19,.172,.20,.050,.004,0x16211f);s.box(-.02,.092,.172,.19,.014,.006,0x0d1312);s.of('metal');s.box(-.02,.075,.182,.21,.006,.030,steel);s.of('lamp');for(let i=0;i<4;i++)s.box(-.11+i*.040,.19,.1745,.024,.032,.002,0xe0b46a);s.of();};
const shelves=s=>{
  const w=2.10;s.of('metal');for(const x of [-w/2,0,w/2])for(const z of [-.21,.21])s.box(x,.95,z,.036,1.90,.036,0x59645d);for(let j=0;j<4;j++){const y=.12+j*.56;s.of('metal');s.box(0,y,0,w,.026,.46,0x6b776f);
    const row=[[.44,.30,.36],[.34,.24,.30],[.52,.20,.34],[.30,.36,.28],[.40,.28,.38]];let x=-w/2+.08;for(let i=0;i<4&&j<4;i++){const [a,b,c]=row[(i*2+j)%5],h=Math.min(b,j===3?.24:.44);if(x+a>w/2-.03)break;if((i+j*3)%7!==4){s.of('plain');s.block(x+a/2,y+.013+h/2,.01*(i%3),a,h,c,.006,[0xa98a5c,0x9a7c50,0xb79a6c,0x8f7650][(i+j)%4],0,.05*sin(i*4+j));s.box(x+a/2,y+.016+h,.01*(i%3),.022,.002,c-.01,0x7a5a36);s.box(x+a/2-.05,y+.013+h*.62,c/2+.01*(i%3)+.004,.13,.08,.002,cream,0,.05*sin(i*4+j));for(let k=0;k<2;k++)s.box(x+a/2-.05,y+.013+h*.62+.016-k*.024,c/2+.01*(i%3)+.0055,.09-.03*k,.006,.001,0x4b4a40);}x+=a+.06;}}
  s.of();
};
/** What came back: a box with a slanted lid that no longer shuts. */
const returned=s=>{s.of('wood');s.rounded(0,.37,0,.62,.74,.46,.010,0x5b4130);s.box(0,.755,.0,.56,.012,.40,0x2c211a);s.block(0,.93,-.235,.62,.42,.022,.006,0x6b4a34,-.14);s.of('metal');s.box(0,.62,.234,.20,.055,.006,brass);s.of('plain');for(let i=0;i<14;i++)s.block(-.20+.030*i,.79+.022*(i%4),.0+.05*sin(i*2),.012,.20,.27,.002,PAPER[(i*2)%5],.06*sin(i*3),.10*cos(i));for(const [x,y] of [[-.09,.965],[.11,.955]])s.block(x,y,.14,.22,.004,.13,.001,0xe0d7bd,.9,.2*x*8);s.of('metal');s.box(0,.40,.236,.40,.20,.004,0x8d3b30);s.of();};
/** Folded, with a stamp on it: what the machine lets out. */
const slip=s=>{s.of('plain');s.box(0,0,.07,.15,.002,.15,0xe2dcc6);s.box(-.02,.0014,.035,.09,.0008,.010,0x4b4a40);s.box(-.03,.0014,.06,.07,.0008,.007,0x4b4a40);s.box(.0,.0014,.105,.12,.0008,.004,0x8d3b30);s.of();};
const bell=s=>{s.of('cloth');s.rounded(0,.008,0,.26,.016,.22,.006,0x33453f);s.of('metal');s.cylinder(0,.028,0,.09,.098,.03,0x2b3230);s.lathe(0,.042,0,[[.085,0],[.078,.045],[.04,.078],[0,.086]],0xb69961,undefined,22);s.cylinder(0,.135,0,.012,.012,.03,0x9c8450);s.of();};
const letter=s=>{s.of('plain');s.box(0,.095,.0,.004,.17,.24,0xe6dfc8);s.box(.0026,.12,.02,.0008,.008,.14,0x4b4a40);s.box(.0026,.09,.04,.0008,.008,.09,0x4b4a40);s.box(.0026,.15,-.085,.0008,.030,.026,0x8d3b30);s.of();};

export function mailRoom(zone){
  addWing(zone,{id:'s1_mail',name:'收發室',rect:[60.11,-7.78,65.78,1.78],openings:[{axis:'z',at:66,center:-3.2,width:1.45,kind:'wood'}],
    sign:{title:'收發室',width:1.45},dado:0x5b4a3a,lamps:[{x:62.6,z:-3.4,color:0xf1ddb4,power:17,reach:9.5}],tubes:[[62.0,-5.2],[62.0,-1.0],[64.9,-3.2]],point:[64.8,1.7,-3.2],
    furnish(w){
      const {x,z,long}=COUNTER;w.put('mail-counter',counter(long),x,z,H,{name:'Mail_Counter'});
      // On it: the bell and the machine for receipts at the first window, the scale where parcels are pushed across.
      w.put('mail-scale',scale,x+.02,z-long/2+.62,H,{y:1.07,solid:false});w.put('mail-franker',franker,x-.12,z+.62,H,{y:1.07,solid:false,name:'Mail_Franker'});
      w.put('mail-rack',rack,RACK.x,RACK.z,0,{name:'Mail_Rack'});FLOORS.forEach((t,n)=>w.paper(words(230,40,c=>{c.fillStyle='#e6dfc8';c.fillRect(0,0,230,40);c.fillStyle=n===11?'#8d3b30':'#2c3633';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText(t,115,31,220);}),.226,.034,RACK.x-1.23+(n%6+.5)*.41,1.39+Math.floor(n/6)*.64,RACK.z+.1765,0,{name:'WingPaper'}));
      w.put('mail-table',sorting,61.75,-3.15,H);w.put('mail-bags',s=>{bag(s,-.34,.02,0x7d7356,0);bag(s,.34,-.06,0x6b6a4e,1.2,.86);bag(s,.02,.42,0x847a5c,2.1,.62);s.of();},60.72,-5.95,H);
      w.put('mail-shelves',shelves,61.35,1.50,P);w.put('mail-returned',returned,63.05,1.46,P,{name:'Mail_Returned',data:doc('S1_RETURNED','翻看退件箱','退件箱',
        '一疊信，理由欄都蓋同一個章：「查無此人」。\n\n有幾封連名字都沒有，收件人只寫了床號。'.replaceAll('\\\n','\n'),
        '最底下那封不是退回來的，是要寄出去的。字很大，寫得很用力：「給爸爸。修燈的那一個。」\n\n郵票貼好了，沒有地址，所以一直留在這裡。'.replaceAll('\\\n','\n'))});
      w.put('mail-cart',s=>{K.trolley(s,GREEN);s.of('plain');for(let i=0;i<5;i++)s.block(-.18+.09*i,.95+.012*(i%2),.02*(i%3-1),.030,.10,.20,.002,PAPER[i],0,.1*i);s.of('cloth');s.rounded(.10,.62,0,.34,.12,.26,.03,0x847a5c);s.of();},64.55,1.28,.06);
      w.put('bin',K.binSmall,65.45,-1.75);w.put('stool',K.stool,62.75,-1.25,0,loose);
      w.paper(words(900,420,c=>{
        c.fillStyle='#17332f';c.fillRect(0,0,900,420);c.fillStyle='#e0cb92';c.font='bold 44px sans-serif';c.fillText('跨院接駁　夜間班次',34,64);c.font='34px sans-serif';
        [['091','20:30','已開'],['092','21:40','已開'],['093','22:50','已開'],['094','23:40','到院'],['095','—','停駛']].forEach((r,i)=>{c.fillStyle=i===3?'#f0b765':'#c9c6a8';r.forEach((t,k)=>c.fillText(t,[50,300,620][k],132+i*58));});
      }),1.50,.70,63.80,1.85,-7.755,0,{glow:true,name:'Wing_Timetable',data:doc('S1_TIMETABLE','看看牆上的班次表','跨院接駁班次表',
        '今晚最後一班是 094，23:40 開。再下一班停駛。',
        '094 那一列後面用鉛筆補了一句：「隨車文件一封。」\n\n要送去哪裡，寫了。要接的人叫什麼名字，沒有寫。'.replaceAll('\\\n','\n'))});
      for(const [i,at] of [-4.2,-1.2].entries())nightWindow(w,1.75,1.0,60.135,at,H,1+i,false);
      w.paper(board('領信請簽全名','職稱不算名字。','#5a2f2a'),.74,.35,65.755,1.65,-.4,-H);
      w.paper(written(460,600,(c,W,Y)=>{aged(c,W,Y,'#dcd5bb');c.fillStyle='#4a2f20';c.fillRect(0,0,W,74);pen(c,'收發登記　10/12',W/2,50,36,'#efe6cb',{align:'center'});[['091','二樓檢驗科','已領'],['092','五樓護理站','已領'],['093','一樓警衛台','已領'],['094','一院四樓','']].forEach(([a,b,d],i)=>{const y=136+i*86,late=i===3;pen(c,a,30,y,32,'#5a4a36');pen(c,b,120,y,32,late?'#8d3b30':'#26332d');pen(c,d||'＿＿＿',340,y,30,late?'#8d3b30':'#26332d');c.fillStyle='rgba(70,60,44,.30)';c.fillRect(26,y+22,W-52,2);});pen(c,'簽收的人請寫名字',W-30,Y-40,28,'#5a4a36',{align:'right'});}),.46,.60,65.755,1.62,-5.0,-H,{name:'Mail_Register'});
    }});
}

/** What answers in it (RoomMoments.js). */
export const mailMoments=({piece,ramp,swell},S)=>({
  's1_mail'(w,m){
    const ring=piece(w.group,'counter-bell',bell,COUNTER.x+.16,1.07,COUNTER.z+.02,H),out=w.group.getObjectByName('Mail_Franker'),paper=piece(out,'receipt',slip,-.02,.080,.02);
    m.add(ring,{id:'MAIL_BELL',label:'按一下櫃台的鈴',long:7,hold:3,when:1.8,say:['機器自己吐出一張回條：094，隨車文件一封。簽收那一格沒有印。','又一張 094。背面有人寫：沒有人來拿。'],sound:(s,p)=>{S.bellSound(s,p,1480,1.6);S.typeSound(s,p,[.9,1.05,1.2]);},play:t=>{const k=ramp(t,.9,1.5)-ramp(t,5.8,6.8);paper.visible=k>.02;paper.position.z=.02+.15*k;}});
    const box=w.group.getObjectByName('Mail_Rack');if(!box)return;const one=piece(box,'mail-letter',letter,-1.23+3.5*.41+.05,.812,-.02);
    m.add(box,{id:'MAIL_SLOT',label:'看看分信的格子',long:7.2,hold:3,when:1.8,say:['四樓那一格，有一封自己滑出來半截。收件人只寫了床號。','又滑出來。郵戳是十月十二日，沒有拆過。'],sound:(s,p)=>S.slideSound(s,p,.7),play:t=>{const k=swell(t,.3,1.5,5.2,6.8);one.position.z=-.02+.17*k;one.rotation.x=.10*k;}});
  }
});
