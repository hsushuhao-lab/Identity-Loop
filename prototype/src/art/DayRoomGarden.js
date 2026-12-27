// DayRoomGarden.js - the back of the day room on the ward of the second campus: a winter garden with tall windows,
// where the patients lie under blankets in the afternoon. Pieces are drawn with +Z as their front; the room that
// they stand in is in WingRooms.js, what answers in it in RoomMoments.js.
import {printed} from './LiftLanding.js';
import {T,books,mug,papers,rnd} from './FinishPieces.js';
import {GREEN,pot} from './Greenery.js';

const H=Math.PI/2,P=Math.PI,{walnut,oak,brass,chrome,iron,black,linen,white,wine}=T;
const frame=0x7d6748,cream=0x8f978a;

// ---- the night outside ----------------------------------------------------------------------------------
// One view for all windows, 1600 wide: hills, the first campus with the garden on its roof, the moon further round.
const VIEW=[1600,380],HOUSE=[400,132,250];
function night(c,from,wide){
  c.save();c.translate(-from,0);
  const g=c.createLinearGradient(0,0,0,VIEW[1]);g?.addColorStop?.(0,'#0b1722');g?.addColorStop?.(.55,'#1d3743');g?.addColorStop?.(1,'#0a1213');c.fillStyle=g||'#1d3743';c.fillRect(from,0,wide,VIEW[1]);
  for(let i=0;i<190;i++){c.fillStyle=i%5?'#b9cfd033':'#dfe9e277';c.fillRect(i*197%VIEW[0],i*61%170,i%7?1.5:2.5,i%7?1.5:2.5);}
  for(const [r,a] of [[92,'10'],[60,'18'],[40,'2c']]){c.fillStyle='#d9e2cf'+a;c.beginPath();c.arc(1130,78,r,0,7);c.fill();}
  c.fillStyle='#d5d8c2';c.beginPath();c.arc(1130,78,25,0,7);c.fill();c.fillStyle='#b9bda9';for(const [x,y,r] of [[-8,-6,6],[7,4,8],[-4,11,4]]){c.beginPath();c.arc(1130+x,78+y,r,0,7);c.fill();}
  const hills=(y,k,tone,seed)=>{c.fillStyle=tone;c.beginPath();c.moveTo(from,VIEW[1]);for(let x=from;x<=from+wide;x+=6)c.lineTo(x,y+k*Math.sin(x*.0052+seed)+k*.35*Math.sin(x*.019+seed*3)+k*.08*Math.sin(x*.13+seed));c.lineTo(from+wide,VIEW[1]);c.fill();};
  hills(188,34,'#132832',1.2);hills(226,24,'#0d1e25',3.4);
  // Eight storeys; the lamps of the garden on the roof are lit, and one window on the fourth floor.
  const [x,y,w]=HOUSE,step=(VIEW[1]-y)/9.4;c.fillStyle='#0a1418';c.fillRect(x,y,w,VIEW[1]);c.fillStyle='#16272b';c.fillRect(x-4,y,w+8,5);
  for(let j=0;j<9;j++)for(let i=0;i<11;i++){const on=j===4&&i===9?'#e9b765':(i*7+j*5)%31===0?'#5d6a58':'#14252a';c.fillStyle=on;c.fillRect(x+11+i*21.5,y+13+j*step,13,14);}
  c.strokeStyle='#33474a';c.lineWidth=2;c.beginPath();c.moveTo(x+90,y-11);c.lineTo(x+w,y-11);for(let i=0;i<=8;i++){c.moveTo(x+90+i*20,y-11);c.lineTo(x+90+i*20,y);}c.stroke();
  for(const [u,r] of [[104,10],[132,14],[168,11],[206,15],[232,10]]){c.fillStyle='#10231f';c.beginPath();c.arc(x+u,y-9,r,P,0);c.fill();}
  for(const u of [118,186]){c.fillStyle='#e2c98a33';c.beginPath();c.arc(x+u,y-22,15,0,7);c.fill();c.fillStyle='#f0dca4';c.beginPath();c.arc(x+u,y-22,3.2,0,7);c.fill();}
  hills(322,14,'#081011',5.1);c.fillStyle='#060c0c';for(let i=0;i<70;i++){const u=i*23.7,t=16+20*rnd(i);c.beginPath();c.ellipse(u,340-8*rnd(i*3),13+9*rnd(i*5),t,0,0,7);c.fill();}
  c.restore();
}
const casement=(w,h)=>s=>{
  const low=-h/2,n=Math.max(2,Math.round(w/.7));s.of('paint');
  for(const e of [-1,1])s.box(e*(w/2+.03),0,-.005,.09,h+.15,.13,cream);s.box(0,h/2+.03,-.005,w+.15,.09,.13,cream);s.box(0,low-.02,-.005,w+.15,.07,.13,cream);
  for(let i=1;i<n;i++)s.box(-w/2+i*w/n,0,.012,.042,h,.05,cream);s.box(0,h*.24,.012,w,.042,.05,cream);
  s.of('wood');s.rounded(0,low-.045,.10,w+.24,.04,.20,.010,frame);
  s.of('metal');for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n+(i%2?-1:1)*(w/n/2-.05);s.box(x,-.12,.050,.016,.12,.016,brass);s.box(x+(i%2?.03:-.03),-.17,.064,.07,.014,.014,brass);}s.of();
};
/** A tall window: glass w wide and h high about the height 1.76, from: where on the view it looks. */
export function tallWindow(w,x,z,yaw,from,wide=1.9,tall=2.25){
  const px=Math.round(VIEW[1]*wide/tall),map=printed(px,VIEW[1],c=>night(c,from,px));
  w.paper(map,wide,tall,x,1.76,z,yaw,{glow:true,name:'Wing_Night'}).material.transparent=true;
  w.put(`casement-${wide}`,casement(wide,tall),x+Math.sin(yaw)*.005,z+Math.cos(yaw)*.005,yaw,{y:1.76,solid:false});
}

// ---- what divides the room ------------------------------------------------------------------------------
/** Painted lower wall with its rails along partitions: [axis, face, the way it looks, from, to]. */
export const wainscot=(runs,tone)=>s=>{for(const [axis,at,out,from,to] of runs){
  const mid=(from+to)/2,long=to-from,strip=(y,tall,thick,c)=>axis==='x'?s.box(mid,y,at+out*thick/2,long,tall,thick,c):s.box(at+out*thick/2,y,mid,thick,tall,long,c);
  strip(.07,.14,.03,0x2f3a35);strip(.55,.82,.008,tone);strip(.98,.045,.034,0x8a7a58);strip(1.012,.014,.05,0xa99a76);
}};
/** The board on a low wall and the post that carries the beam at its end. w: length of the wall, the post at -w/2. */
export const lowWallTop=w=>s=>{
  s.of('wood');s.rounded(0,1.045,0,w,.045,.26,.012,frame);s.of('paint');s.box(-w/2+.06,1.92,0,.12,1.72,.12,cream);s.box(-w/2+.06,1.10,0,.17,.06,.17,cream);s.box(-w/2+.06,2.70,0,.17,.05,.17,cream);
  s.of('plain');for(const [x,t] of [[.18,.1],[.24,-.2]])s.box(x,1.074+.012*(t<0),0,.20,.012,.15,t<0?0x59483a:0x35444d,0,t);mug(s,.52,1.068,.02,white);s.of();
};
/** Beams under the ceiling: [axis, at, from, to, height, depth]. */
export const beams=list=>s=>{s.of('paint');for(const [axis,at,from,to,h,d] of list){const mid=(from+to)/2,long=to-from;axis==='x'?s.box(mid,3.195-h/2,at,long,h,d,cream):s.box(at,3.195-h/2,mid,d,h,long,cream);}s.of();};

// ---- furniture ------------------------------------------------------------------------------------------
/** To lie on and look out, feet to +Z. left: the blanket has been thrown back, somebody got up. */
export const recliner=(tone=0x59645d,blanket=0x7a4f4a,left=false)=>s=>{
  s.of('metal');
  for(const e of [-1,1]){s.tube([[e*.30,.02,-.62],[e*.30,.31,-.36],[e*.30,.33,.30],[e*.30,.25,.92]],.014,chrome,8,.3);s.tube([[e*.30,.32,-.10],[e*.30,.10,.32],[e*.30,.02,.56]],.014,chrome,6,.3);s.tube([[e*.30,.33,-.30],[e*.30,1.00,-.76]],.012,chrome,1);}
  for(const [y,z] of [[.02,-.62],[.02,.56],[.25,.92]])s.tube([[-.30,y,z],[.30,y,z]],.012,chrome,1);
  s.of('wood');for(const e of [-1,1]){s.tube([[e*.335,.33,-.30],[e*.335,.575,-.27],[e*.335,.59,.12],[e*.335,.35,.22]],.015,oak,7,.3);s.rounded(e*.335,.60,-.07,.062,.024,.40,.010,oak);}
  s.of('cloth');s.rounded(0,.385,.05,.56,.09,.64,.034,tone,.04);s.rounded(0,.675,-.505,.56,.76,.10,.036,tone,-.60);s.rounded(0,.315,.64,.55,.08,.62,.030,tone,.17);
  s.rounded(0,.985,-.665,.40,.20,.09,.036,linen,-.60);for(const y of [.55,.73])s.oval(0,y,-.375-(y-.55)*.68,.012,.012,.012,black);
  if(left){
    // Turned back over the foot, one corner on the floor.
    s.rounded(-.06,.40,.62,.62,.07,.52,.030,blanket,.16);s.rounded(-.10,.46,.52,.50,.06,.30,.026,blanket,.05);s.drape(-.36,.42,.66,.58,.03,2,.030,blanket,1.10,H);s.drape(.27,.38,.70,.40,.20,2,.022,blanket,1.02,H);
  }else{
    s.rounded(0,.445,.16,.64,.045,.62,.020,blanket,.05);s.rounded(0,.372,.68,.62,.045,.58,.020,blanket,.17);s.rounded(0,.475,-.12,.64,.03,.16,.013,0xa99a80,.02);
    for(const e of [-1,1])s.drape(e*.325,.43,.36,1.06,.13,3,.018,blanket,1.02,H);s.drape(0,.325,.965,.60,.09,2,.020,blanket,1.04);
  }
  s.of();
};
/** The table with the picture that has never been finished; the picture itself lies on it as a print. */
export const puzzleTable=s=>{
  s.of('wood');s.rounded(0,.745,0,2.1,.045,.96,.012,oak);s.box(0,.69,0,1.94,.07,.80,walnut);for(const x of [-.95,.95])for(const z of [-.39,.39]){s.box(x,.34,z,.07,.68,.07,walnut);s.of('rubber');s.box(x,.012,z,.08,.024,.08,black);s.of('wood');}
  s.box(0,.20,0,1.86,.05,.05,walnut);for(const x of [-.95,.95])s.box(x,.20,0,.05,.05,.74,walnut);
  // Its box, the lid leaning against it, the pieces sorted by colour, a cup that went cold.
  s.of('plain');s.box(-.80,.80,-.20,.34,.06,.26,0x35444d);s.box(-.80,.832,-.20,.31,.004,.23,0x1d2a2e);for(let i=0;i<18;i++)s.box(-.93+rnd(i)*.26,.838+.006*(i%3),-.29+rnd(i*7)*.18,.034,.006,.030,[0x20343d,0x3a4a48,0xb08a4a,0x16262b][i%4],0,rnd(i*3)*3);
  s.box(-.80,.89,-.36,.36,.26,.02,0x35444d,0,0,-.22);
  for(let i=0;i<24;i++){const a=i%3;s.box([.80,.86,.74][a]+(rnd(i*5)-.5)*.20,.770,[-.26,.02,.30][a]+(rnd(i*11)-.5)*.16,.036,.005,.032,[0x1b2f38,0xb08a4a,0x45524a][a],0,rnd(i)*3);}
  mug(s,-.86,.768,.24,wine);papers(s,-.56,.768,.36,.3,2);s.of('wood');s.cylinder(-.42,.774,.37,.004,.004,.17,0xa98a45,0,H);s.of();
};
/** Two sloping rows of books on castors, to be pushed from bed to bed; the lending book lies on top. */
export const bookTrolley=s=>{
  s.of('rubber');for(const x of [-.40,.40])for(const z of [-.18,.18]){s.cylinder(x,.05,z,.05,.05,.026,black,0,H);s.of('metal');s.box(x,.105,z,.03,.03,.05,iron);s.of('rubber');}
  s.of('wood');for(const e of [-1,1]){s.box(e*.46,.60,0,.028,.96,.42,oak);s.box(e*.46,1.095,0,.040,.035,.46,frame);}
  for(const y of [.16,.60])s.box(0,y,0,.90,.024,.40,oak);s.box(0,1.03,0,.90,.024,.42,oak);for(const y of [.38,.82])s.box(0,y,0,.90,.42,.014,walnut);
  for(const [i,y] of [.172,.612].entries())for(const f of [-1,1])books(s,(i?-.03:.05)*f,y,f*.10,.80-.12*i,.30,41+i*7+(f+1),.17,f);
  s.of('metal');s.tube([[.47,.92,-.17],[.60,.96,-.17],[.60,.96,.17],[.47,.92,.17]],.012,chrome,14,.25);
  s.of('plain');for(const [x,t] of [[-.28,.12],[-.26,-.10]])s.box(x,1.058+.026*(t<0),-.02,.17,.024,.23,t<0?0x5a3b35:0x465a52,0,t);
  s.box(.14,1.051,.02,.34,.014,.25,0x2f4238);s.box(.14,1.061,.02,.32,.008,.235,white);s.box(.14,1.0655,.02,.004,.001,.235,0x8a8d80);for(let i=0;i<7;i++)for(const e of [-1,1])s.box(.14+e*.08,1.0655,-.065+i*.026,.11,.001,.004,0x5d6a66);
  s.of('wood');s.cylinder(.29,1.071,.05,.004,.004,.16,0xa98a45,H*.98,.2);s.of();
};
/** Knee high: a teapot, two cups, a book put down open. */
export const lowTable=s=>{s.of('wood');s.rounded(0,.42,0,.62,.035,.46,.010,oak);for(const x of [-.26,.26])for(const z of [-.18,.18])s.box(x,.20,z,.035,.40,.035,walnut);mug(s,-.18,.438,.10,white);mug(s,.02,.438,-.13,wine);s.of('plain');for(const e of [-1,1])s.box(.16+e*.055,.445,.04,.112,.010,.16,white,e*-.10);s.of();};
/** A shaded lamp on a pole, still on. */
export const floorLamp=s=>{
  s.of('metal');s.lathe(0,0,0,[[.16,0],[.16,.014],[.05,.035],[.016,.06]],brass,undefined,22);s.cylinder(0,.78,0,.011,.011,1.46,brass);
  s.of('cloth');s.lathe(0,1.42,0,[[.215,0],[.135,.27],[.130,.27],[.209,.0]],0xb79a68,undefined,24);s.of('lamp');s.cylinder(0,1.50,0,.052,.040,.11,0xffe2a4);s.cylinder(0,1.425,0,.195,.195,.003,0xe8c98a);
  s.of('metal');s.tube([[.05,1.42,0],[.055,1.30,0]],.0025,brass,1);s.oval(.055,1.29,0,.008,.012,.008,brass);s.of();
};
/** A cabinet with the lid of the record player up; nobody has turned the record over. */
export const recordCabinet=s=>{
  s.of('wood');s.box(0,.37,0,1.0,.58,.44,walnut);s.rounded(0,.675,0,1.04,.03,.47,.010,oak);for(const x of [-.44,.44])for(const z of [-.16,.16])s.cylinder(x,.04,z,.020,.014,.08,walnut);
  s.box(-.25,.37,.224,.47,.50,.012,oak);for(let i=0;i<13;i++)s.box(.045+i*.031,.37,.224,.012,.48,.012,0x5e4a35);s.of('metal');s.cylinder(-.06,.38,.234,.012,.012,.02,brass,H);
  s.of('wood');s.rounded(-.12,.745,0,.52,.11,.38,.014,0x5b4232);s.rounded(-.12,.92,-.215,.52,.30,.03,.010,0x5b4232,-.14);
  s.of('rubber');s.cylinder(-.18,.806,.0,.150,.150,.012,black,0,0,28);s.ring(-.18,.8125,0,.10,.0014,0x3a4442,H);s.of('plain');s.cylinder(-.18,.8135,0,.046,.046,.002,wine,0,0,18);
  s.of('metal');s.cylinder(.06,.82,-.11,.020,.024,.05,chrome);s.tube([[.06,.85,-.11],[.05,.85,.05],[-.07,.828,.09]],.005,chrome,6);s.cylinder(.08,.806,.12,.016,.016,.014,chrome);
  // The sleeves beside it, one drawn halfway out.
  s.of('plain');for(let i=0;i<9;i++)s.box(.235+i*.022,.835,-.02+.05*(i===5),.010,.29,.29,[0x5a3b35,0x35444d,0x8d6a34,0x465a52,0x6e6142][i%5],.05*(rnd(i)-.5));s.of();
};
const grass=(s,x,y,z,n,long,seed,lift=.95)=>{for(let i=0;i<n;i++)s.blade(x,y,z,long*(.72+.4*rnd(seed+i)),.030,i*2.4+seed,lift*(.55+.6*rnd(seed*3+i)),.75+.35*rnd(i*7+seed),[GREEN.leaf,GREEN.young,GREEN.pale,GREEN.moss][(i+seed)%4],4);};
const swords=(s,x,y,z,h,seed)=>{for(let i=0;i<11;i++){const a=i*2.4+seed,q=.07*Math.sqrt(i/11);s.blade(x+Math.sin(a)*q,y-.01,z+Math.cos(a)*q,h*(.6+.4*rnd(seed+i)),.062,a,1.40-.14*rnd(i*5+seed),.02,[GREEN.blue,GREEN.moss,GREEN.blue,GREEN.straw][i===7?3:i%3],4);}};
/** 吊蘭 in a pot on three cords, and two runners with their young. top: how far above the rim it is tied. */
export const hungPlant=(seed=1,top=.85)=>s=>{
  const y=pot(s,'white',.72,seed);grass(s,0,y,0,20,.50,seed);
  for(const a of [seed,seed+2.6]){const x=Math.sin(a),z=Math.cos(a);s.of('leaf');s.tube([[0,y,0],[x*.17,y+.08,z*.17],[x*.27,y-.12,z*.27],[x*.29,y-.36,z*.29]],.0032,GREEN.pale,7);s.of();grass(s,x*.29,y-.37,z*.29,5,.16,seed+3,.3);}
  s.of('metal');for(let i=0;i<3;i++){const a=i*2.094+.4;s.tube([[Math.sin(a)*.115,y-.01,Math.cos(a)*.115],[0,y+top,0]],.0028,0x8a7a58,1);}s.ring(0,y+top+.012,0,.014,.003,brass);s.of();
};
/** A box of stiff plants below a window, w long; low enough to look over. */
export const windowBox=(w=1.8,seed=1)=>s=>{
  s.of('paint');s.box(0,.235,0,w,.43,.36,0x5a7069);for(const x of [-w/2+.03,w/2-.03])s.box(x,.25,0,.05,.48,.38,0x4c5f59);
  s.of('metal');for(const z of [-.185,.185])s.box(0,.465,z,w+.04,.030,.030,brass);for(const e of [-1,1])s.box(e*(w/2+.005),.465,0,.030,.030,.38,brass);s.of('rubber');s.box(0,.445,0,w-.05,.03,.33,0x241c16);s.of();
  const n=Math.round(w/.36);for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n;if((i+seed)%2)swords(s,x,.46,.02,.50+.10*rnd(seed+i),seed+i*3);else grass(s,x,.46,-.01,8,.32,seed+i,1.05);}
};
/** Something that climbs on a lattice between two windows, out of a trough on the floor. Back at z 0. */
export const climber=(seed=1,w=.46,h=2.5)=>s=>{
  s.of('wood');for(const x of [-w/2,0,w/2])s.box(x,h/2+.1,.02,.018,h-.2,.014,frame);for(let i=0;i<8;i++)s.box(0,.45+i*.29,.032,w+.05,.016,.010,frame);
  s.of('paint');s.box(0,.15,.13,w+.06,.30,.24,0x5a7069);s.of('rubber');s.box(0,.295,.13,w,.02,.18,0x241c16);
  for(const k of [0,1]){const at=i=>[(k?-1:1)*(w*.36)*Math.cos(i*.95+k),.30+i*(h-.45)/6,.05];s.of('leaf');s.tube(Array.from({length:7},(_,i)=>at(i)),.006,GREEN.olive,12);}
  s.of();for(let i=0;i<58;i++){const f=i/57,a=(rnd(seed+i)-.5)*2.4;s.blade((rnd(seed*3+i*2)-.5)*w*(1.12-.3*f),.34+f*(h-.42)+.05*rnd(i),.045+.02*(i%3),.15+.06*rnd(i*5),.105,a,-.5+.75*rnd(i*7),.35,[GREEN.leaf,GREEN.olive,GREEN.moss,GREEN.young,GREEN.leaf,GREEN.pale][(i*5+seed)%6],2);}
};
/** Three canes with heads of long leaves, higher than a man. */
export const tallCanes=(seed=1)=>s=>{
  const y=pot(s,'tub',1,seed);
  [[-.05,.02,1.05],[.05,-.03,1.52],[.01,.06,.62]].forEach(([x,z,h],k)=>{
    s.of('wood');s.cylinder(x,y+h/2-.01,z,.024,.030,h,GREEN.bark,.02*k,.03*(1-k));for(const i of [2,4])s.ring(x,y+h*i/5,z,.029,.0025,0x4a3a2a,H);s.of();
    for(let i=0;i<13;i++){const f=i/12;s.blade(x-.015*(1-k),y+h-.03+.06*f,z,.52*(.75+.35*rnd(i+k)),.062,i*2.4+k+seed,.15+1.15*f,.42*(1-f*.7),i===1?GREEN.dead:[GREEN.leaf,GREEN.deep,GREEN.olive,GREEN.young][i%4],3);}
  });
};

// ---- the room behind the sealed door ----------------------------------------------------------------------
/** The same shut door on both sides of the wall. */
export const sealedDoor=s=>{
  s.box(0,1.1,0,1.3,2.2,.07,0x8d968d);s.box(0,1.1,.04,1.2,2.1,.01,0x9aa79c);s.box(0,1.62,.05,.42,.5,.012,0x101a19);s.box(.48,1.05,.07,.04,.22,.05,0xb9c2bc);
  for(const r of [-.5,.5])s.box(0,.95,.06,1.5,.1,.012,0xa98a45,r);
};
/** From within the window is only a frame with the blind let down. */
export const blind=s=>{
  s.of('metal');for(const e of [-1,1]){s.box(e*.87,1.58,.02,.09,1.24,.06,0x8d968d);s.box(0,1.58+e*.60,.02,1.82,.09,.06,0x8d968d);}
  s.of('plain');for(let i=0;i<19;i++)s.box(0,1.06+i*.057,.030,1.64,.052,.006,i===7?0x6f7a72:0x87918a,i===7?.03:0,0,.35);s.of('rubber');s.box(0,1.58,.004,1.66,1.12,.006,black);s.of();
};

// ---- the picture on the table -------------------------------------------------------------------------------
const ACROSS=14,DOWN=8,HOLE=[9,4],WIDE=1.12,DEEP=.64;
// The hospital by daylight.
const picture=c=>{
  const g=c.createLinearGradient(0,0,0,200);g?.addColorStop?.(0,'#8fb0b8');g?.addColorStop?.(1,'#d9d3b4');c.fillStyle=g||'#a9c0bd';c.fillRect(0,0,560,320);
  c.fillStyle='#e6e3cf';for(const [x,y,r] of [[70,50,22],[98,44,28],[130,54,20],[430,34,18],[456,30,24]]){c.beginPath();c.ellipse(x,y,r*1.5,r*.6,0,0,7);c.fill();}
  for(const [y,k,tone] of [[150,26,'#7d9a86'],[190,18,'#5f8468']]){c.fillStyle=tone;c.beginPath();c.moveTo(0,320);for(let x=0;x<=560;x+=8)c.lineTo(x,y+k*Math.sin(x*.014+y));c.lineTo(560,320);c.fill();}
  c.fillStyle='#d8cda9';c.fillRect(136,62,270,226);c.fillStyle='#b3a57e';c.fillRect(130,56,282,8);for(let j=0;j<8;j++)for(let i=0;i<9;i++){c.fillStyle='#56737a';c.fillRect(149+i*28.6,74+j*26,16,15);}
  c.fillStyle='#8a5a44';c.fillRect(248,266,46,22);c.fillStyle='#4f7552';for(let i=0;i<24;i++){c.beginPath();c.ellipse(i*25,300-6*rnd(i),19,20,0,0,7);c.fill();}
  c.fillStyle='#8d8468';c.fillRect(0,306,560,14);
  c.strokeStyle='#3a443f';c.lineWidth=1.3;const w=560/ACROSS,h=320/DOWN;
  for(let i=0;i<ACROSS;i++)for(let j=0;j<DOWN;j++){const d=(i+j)%2?1:-1;c.beginPath();c.moveTo(i*w,j*h);c.lineTo(i*w+w*.36,j*h);c.arc(i*w+w*.5,j*h+d*3.5,6,P,0,d>0);c.lineTo(i*w+w,j*h);c.moveTo(i*w,j*h);c.lineTo(i*w,j*h+h*.36);c.arc(i*w-d*3.5,j*h+h*.5,6,-H,H,d<0);c.lineTo(i*w,j*h+h);c.stroke();}
};
let whole=null,last=null;
/** Lays the picture out with one piece beside it. Returns that piece and where it belongs. */
export function layPicture(w,x,y,z){
  const cw=560/ACROSS,ch=320/DOWN,[i,j]=HOLE;
  whole??=Object.assign(printed(560,320,c=>{picture(c);c.fillStyle='#4a3626';for(const [a,b] of [HOLE,[13,0],[12,0],[13,1]])c.fillRect(a*cw+1,b*ch+1,cw-2,ch-2);}),{userData:{sharedAsset:true}});
  last??=Object.assign(printed(80,80,c=>{c.scale(2,2);c.translate(-i*cw,-j*ch);picture(c);c.fillStyle='#ffd27a66';c.beginPath();c.arc(385.8,185.5,17,0,7);c.fill();c.fillStyle='#ffd27a';c.fillRect(377.8,178,16,15);}),{userData:{sharedAsset:true}});
  w.paper(whole,WIDE,DEEP,x,y,z,0,{pitch:-H,name:'Wing_Puzzle'});
  const piece=w.paper(last,WIDE/ACROSS*1.04,DEEP/DOWN*1.04,x,y+.004,z,0,{pitch:-H,name:'Moment_puzzle-piece'});
  return {piece,at:[x-WIDE/2+(i+.5)*WIDE/ACROSS,z-DEEP/2+(j+.5)*DEEP/DOWN]};
}
/** What the telescope is pointed at: the garden on the other roof, and who stands there. */
export const farGarden=empty=>c=>{
  c.save();c.beginPath();c.arc(128,128,122,0,7);c.clip();c.fillStyle='#0b1a22';c.fillRect(0,0,256,256);
  c.fillStyle='#e2c98a26';c.beginPath();c.arc(186,74,56,0,7);c.fill();c.fillStyle='#f2dfa8';c.beginPath();c.arc(186,74,7,0,7);c.fill();c.fillStyle='#2b3b3a';c.fillRect(184,80,4,110);
  c.fillStyle='#10261f';for(const [x,y,r] of [[24,172,34],[62,184,24],[214,176,30],[244,160,30]]){c.beginPath();c.arc(x,y,r,0,7);c.fill();}
  if(!empty){c.fillStyle='#c9cdbf';c.beginPath();c.moveTo(103,122);c.quadraticCurveTo(122,108,141,122);c.lineTo(148,206);c.lineTo(96,206);c.fill();c.fillStyle='#8a7a68';c.beginPath();c.ellipse(122,98,11,14,0,0,7);c.fill();}
  c.fillStyle='#1b2c33';c.fillRect(116,96,13,13);c.beginPath();c.arc(122,102,9.5,0,7);c.fill();c.fillStyle='#7f98a0';c.beginPath();c.arc(122,102,5,0,7);c.fill();c.fillStyle='#24383c';c.fillRect(119,112,6,94);
  c.strokeStyle='#4d6364';c.lineWidth=5;c.beginPath();c.moveTo(0,168);c.lineTo(256,168);c.stroke();c.lineWidth=2.5;for(let i=0;i<13;i++){c.beginPath();c.moveTo(8+i*20,168);c.lineTo(8+i*20,214);c.stroke();}
  c.fillStyle='#0a1417';c.fillRect(0,212,256,50);c.restore();c.strokeStyle='#05090a';c.lineWidth=9;c.beginPath();c.arc(128,128,122,0,7);c.stroke();
};
