// PlayRoom.js - the children's room beside the front doors: low shelves, blocks, a painted wall, a paper theatre and a
// wooden frame to climb on. It shuts at nine; tonight nobody has shut it. Pieces are drawn like the rest of the
// furniture (WingKit.js): origin on the floor, front towards +Z, metres. What moves when it is tried stands at the end.
import {addWing} from '../world/shared/FloorWings.js';
import * as K from './WingKit.js';
import {beast} from './ClinicKit.js';
import {nightPane,paneFrame} from './UpperParts.js';
import {aged,pen} from './FittedPieces.js';

const H=Math.PI/2,P=Math.PI,{sin,cos}=Math,loose={solid:false},{words,printed}=K,{walnut,oak,brass,steel,chrome,iron,cream,white,dark}=K.C;
const rnd=n=>{const v=sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v);};
/** Paint that has been washed for years. */
const PAINT=[0x8a4639,0x94803c,0x4b6b5a,0x47606a,0x96643a],pine=0x9a7a4c,dim=0x7a5f3a;
export const PLAY=Object.freeze({rect:[-15.9,-15.9,-3.4,-8.2],door:-9,theatre:[-9.2,-15.36],horse:[-13.95,-12.9]});

// ---- pieces ------------------------------------------------------------------------------------------
/** Knee-high shelf, two boards, three bays: picture books with their faces out, boxes of small things. */
const lowShelf=seed=>s=>{
  s.of('wood');for(const x of [-.80,-.27,.27,.80])s.rounded(x,.36,0,.026,.72,.36,.008,pine);for(const y of [.035,.37,.725])s.rounded(0,y,0,1.64,.026,.37,.008,pine);s.box(0,.37,-.17,1.60,.68,.010,dim);
  for(let r=0;r<2;r++)for(let i=0;i<3;i++){
    const x=-.535+i*.535,y=.05+r*.335,k=(seed*2+i+r*2)%4;
    if(k===0){s.of('plain');for(let b=0;b<9;b++){const c=PAINT[Math.floor(rnd(seed*9+b+i*5)*5)],h=.20+.07*rnd(seed+b*3+i);s.box(x-.20+b*.046,y+h/2,.02,.036,h,.22,c,b===6?.16:0);s.box(x-.20+b*.046,y+h*.72,.1305,.022,.04,.001,cream,b===6?.16:0);}}
    else if(k===1){s.of('paint');s.rounded(x,y+.085,.02,.42,.17,.29,.02,PAINT[(seed+i)%5]);s.of('wood');for(let b=0;b<10;b++)s.block(x-.15+.30*rnd(b+seed),y+.17+.03*rnd(b*2),-.06+.17*rnd(b*5+seed),.06,.05,.055,.006,PAINT[b%5],rnd(b)*.8,b*.9);}
    else if(k===2){s.of('wood');for(let b=0;b<4;b++){const r0=.075-b*.014;s.cylinder(x-.10,y+.022+b*.032,.02,r0,r0,.028,PAINT[(b+seed)%5],0,0,16);}s.cylinder(x-.10,y+.15,.02,.010,.010,.05,dim);s.rounded(x+.12,y+.06,.02,.16,.06,.09,.02,PAINT[(seed+3)%5]);s.rounded(x+.09,y+.105,.02,.08,.05,.08,.018,cream);s.of('rubber');for(const a of [-.05,.05])for(const z of [-.028,.068])s.cylinder(x+.12+a,y+.028,z,.024,.024,.014,0x1b1512,H,0,10);}
    else{s.of('plain');for(let b=0;b<2;b++)s.box(x-.115+b*.23,y+.135,.115,.20,.25,.012,PAINT[(b*2+seed+1)%5],0,0,-.16);for(let b=0;b<2;b++){s.box(x-.115+b*.23,y+.155,.1235,.13,.11,.002,cream,0,0,-.16);s.box(x-.115+b*.23,y+.065,.1395,.15,.018,.002,cream,0,0,-.16);}}
  }
  s.of();if(seed%2){beast(s,-.50,.738,.02,.95,0x7d6240,0);s.of('wood');s.cylinder(.42,.80,0,.055,.055,.12,PAINT[3],0,0,14);for(let i=0;i<8;i++)s.tube([[.42+.02*sin(i*2),.80,.02*cos(i*2)],[.42+.05*sin(i*2),.93+.02*(i%3),.05*cos(i*2)]],.006,PAINT[i%5],1);s.of();}
  else{beast(s,.46,.738,.0,.85,0x9b9484,1.2);s.of('paint');s.rounded(-.45,.80,0,.32,.12,.20,.03,PAINT[2]);s.of('plain');s.box(-.45,.863,0,.26,.006,.15,cream,0,.1);s.of();}
};
/** Squares of coloured matting, some of them lifted at a corner. */
const matting=(n,m)=>s=>{s.of('cloth');for(let i=0;i<n;i++)for(let j=0;j<m;j++)s.box((i-(n-1)/2)*.60,.008+.0015*((i*3+j)%3),(j-(m-1)/2)*.60,.592,.012,.592,[0x7a4a3c,0x86763f,0x506b5c,0x4d626a][(i+j*2)%4],0,0,(i*5+j*3)%11===4?.012:0);s.of();};
/** What somebody built and did not knock down: two towers, a bridge, a wall round it. The place for the last block is free. */
const castle=s=>{
  s.of('wood');const cube=(x,y,z,w,h,d,c,yaw=0)=>s.block(x,y+h/2,z,w,h,d,.007,c,0,yaw);
  for(const [x,n] of [[-.34,4],[.34,5]]){for(let i=0;i<n;i++)cube(x,i*.10,0,.15,.098,.15,PAINT[(i+(x>0?2:0))%5],.05*(i%3-1));s.cylinder(x,n*.10+.07,0,.0,.105,.14,PAINT[x>0?0:3],0,0,4);}
  cube(-.17,.0,0,.10,.20,.10,pine);cube(.17,.0,0,.10,.20,.10,pine);cube(0,.20,0,.50,.05,.12,PAINT[1],.02);for(let i=0;i<4;i++)cube(-.15+i*.10,.25,0,.05,.05,.09,pine,.06*(i-1));
  for(let i=0;i<9;i++){const a=.2+i*.33;cube(-cos(a)*.62,0,sin(a)*.44+.06,.14,.07+.03*(i%2),.06,[pine,PAINT[i%5]][i%2],H-a);}
  for(let i=0;i<11;i++){const a=rnd(i)*6.3,r=.72+.45*rnd(i*3);cube(cos(a)*r,0,.15+sin(a)*r*.8,.07+.05*(i%2),.06,.06,PAINT[i%5],a*2);}
  s.cylinder(.72,.045,.52,.045,.045,.10,PAINT[2],H,0,14);s.cylinder(-.78,.045,.40,.045,.045,.10,PAINT[4],0,H,14);s.of();
};
/** Chair for somebody of six. x,z,yaw in the piece that it belongs to. */
const smallChair=(s,x,z,yaw,c)=>{
  const at=(u,v)=>[x+u*cos(yaw)+v*sin(yaw),z-u*sin(yaw)+v*cos(yaw)];
  s.of('wood');for(const u of [-.12,.12])for(const v of [-.12,.12]){const [a,b]=at(u,v);s.cylinder(a,.14,b,.014,.012,.28,dim);}for(const u of [-.12,.12]){const [a,b]=at(u,-.135);s.cylinder(a,.40,b,.012,.012,.26,dim);}
  s.of('paint');s.block(x,.29,z,.31,.03,.30,.012,c,0,yaw);const [a,b]=at(0,-.138);s.block(a,.47,b,.30,.12,.022,.010,c,0,yaw);
};
/** Low round table, four chairs, one pushed back; crayons, a drawing begun. */
const drawingTable=seed=>s=>{
  s.of('wood');s.lathe(0,.46,0,[[0,0],[.52,0],[.535,.014],[.52,.030],[0,.030]],pine,undefined,30);for(let i=0;i<4;i++){const a=i*H+.78;s.cylinder(sin(a)*.36,.23,cos(a)*.36,.026,.022,.46,dim);}
  [0,1,2,3].forEach(i=>{const a=i*H+.2+seed,r=i===seed%4?.92:.70;smallChair(s,sin(a)*r,cos(a)*r,a+P+(i===seed%4?.5:0),PAINT[(i+seed)%4]);});
  s.of('plain');for(let i=0;i<4;i++){const a=i*1.6+seed,x=sin(a)*.27,z=cos(a)*.27;s.box(x,.4925+i*.0008,z,.21,.0015,.29,i%2?cream:white,0,a);for(let k=0;k<4;k++)s.box(x+.05*sin(k*2+a),.4938+i*.0008,z+.06*cos(k*3+a),.07-.012*k,.0006,.007,PAINT[(k+i)%5],0,k*1.1+a);}
  s.of('rubber');s.lathe(.04,.49,.02,[[.035,0],[.038,.07],[.034,.07],[.032,.008]],0x4b6b72,undefined,12);s.of('paint');for(let i=0;i<6;i++)s.cylinder(.04+.016*cos(i),.55,.02+.016*sin(i),.0055,.0055,.09,PAINT[i%5],.10*cos(i),.12*sin(i),6);for(let i=0;i<5;i++)s.cylinder(.12+.07*i-.30*(i%2),.4965,-.10+.06*i,.0055,.0055,.07,PAINT[(i+2)%5],0,H,6);s.of();
};
/** The paper theatre: a painted front with an opening at the height of small eyes, wings of red cloth, footlights. */
const stage=s=>{
  s.of('wood');for(const e of [-1,1]){s.rounded(e*.93,1.02,0,.46,2.04,.05,.012,0x6d2f28);s.box(e*1.14,1.02,-.24,.03,2.04,.48,0x4d2a22);s.rounded(e*.72,1.31,.03,.035,.86,.03,.010,brass);}
  s.rounded(0,.43,0,1.44,.86,.05,.012,0x6d2f28);s.rounded(0,1.90,0,1.44,.30,.05,.012,0x6d2f28);s.rounded(0,2.09,.01,2.36,.07,.12,.016,brass);s.shell(0,2.12,.0,[[.05,0],[.05,.02],[.0,.02],[0,0]],1.2,brass);
  s.rounded(0,.885,.05,1.52,.045,.16,.012,brass);s.rounded(0,1.735,.03,1.50,.030,.04,.010,brass);
  // The house it stands before: a floor, a back, sky painted on it.
  s.box(0,.875,-.24,2.26,.02,.46,walnut);s.box(0,1.36,-.475,2.26,.98,.02,0x1f3140);s.box(0,1.86,-.24,2.26,.02,.46,walnut);
  s.of('paint');s.oval(.42,1.62,-.462,.085,.085,.006,0xc9b878);for(let i=0;i<13;i++)s.oval(-.62+1.26*rnd(i+2),1.36+.36*rnd(i*3),-.463,.008,.008,.004,0xc9c0a0);
  for(const [y,k,c] of [[.98,.10,0x2b4a48],[.93,.05,0x1d3532]])for(let i=0;i<9;i++)s.oval(-.72+i*.18,y+k*.4*sin(i*1.7),-.455+(k<.08?.012:0),.17,k+.03*sin(i*2.3),.008,c);
  for(const e of [-1,1]){s.of('cloth');s.drape(e*.60,1.72,-.02,.26,.89,3.2,.028,0x8a3a30);s.of('metal');s.tube([[e*.74,1.20,.045],[e*.66,1.16,.02],[e*.52,1.19,.0]],.009,brass,6);}
  s.of('cloth');s.drape(0,1.725,.015,1.40,1.60,7.5,.018,0x8a3a30);
  // Footlights, stars cut out of card, and the cord that works the curtain.
  s.of('metal');for(let i=0;i<5;i++)s.lathe(-.56+i*.28,.905,.10,[[.035,0],[.040,.02],[.030,.045],[.0,.05]],0x59564a,undefined,12);
  s.of('paint');for(let i=0;i<7;i++){const x=[-.96,-.84,.88,1.0,-.98,.90,-.88][i],y=[1.62,1.22,1.52,1.10,.80,.62,.42][i],r=.042-.004*(i%3);for(let k=0;k<3;k++)s.box(x,y,.028,r*2,r*.5,.004,0xb39a52,k*P/3+i*.3);}
  s.of('cloth');s.tube([[.80,2.02,.06],[.81,1.40,.075],[.80,.98,.07]],.007,0xb0a06a,4);s.oval(.80,.96,.07,.022,.035,.022,0xb39a52);s.of();
};
const smallBench=s=>{s.of('wood');s.rounded(0,.27,0,1.25,.035,.26,.012,pine);for(const x of [-.48,.48]){s.rounded(x,.13,0,.035,.26,.22,.008,dim);}s.box(0,.16,0,.94,.05,.022,dim);s.of();};
/** To climb: a platform with a rail and a roof of cloth, rungs at the back, a slide that comes down to +Z. */
const climber=s=>{
  s.of('wood');for(const x of [-.55,.55])for(const z of [-.95,.05])s.rounded(x,z<0?1.08:1.08,z,.075,2.16,.075,.014,pine);
  for(let i=0;i<9;i++)s.rounded(0,.985,-.90+i*.1125,1.06,.030,.105,.008,i%2?pine:0x8d7146);for(const z of [-.95,.05])s.box(0,.93,z,1.10,.09,.045,dim);for(const x of [-.55,.55]){s.box(x,.93,-.45,.045,.09,1.0,dim);for(const y of [1.28,1.52])s.rounded(x,y,-.45,.045,.045,.96,.014,PAINT[3]);for(let i=0;i<4;i++)s.cylinder(x,1.25,-.80+i*.235,.013,.013,.50,pine);}
  s.rounded(0,1.52,-.95,1.06,.045,.045,.014,PAINT[3]);for(const y of [.24,.48,.72])s.cylinder(0,y,-.95,.018,.018,1.06,PAINT[1],0,H);
  // a net on one side underneath, a round window in a board on the other
  s.of('cloth');for(let i=0;i<8;i++){s.tube([[-.55,.06,-.90+i*.13],[-.55,.90,-.90+i*.13]],.006,0x8c8468,1);}for(let i=0;i<6;i++)s.tube([[-.55,.10+i*.15,-.92],[-.55,.10+i*.15,.02]],.006,0x8c8468,1);
  s.of('paint');s.box(.55,.46,-.45,.022,.84,.94,PAINT[2]);s.of('metal');s.ring(.565,.52,-.45,.17,.018,brass,0,H);s.of('rubber');s.cylinder(.564,.52,-.45,.165,.165,.004,0x141715,0,H);
  // slide
  const run=t=>[.05+1.62*t,.97-.86*t+.05*sin(t*P)-(t>.86?-.05*(t-.86)/.14:0)];s.of('paint');const under=[],over=[];for(let i=0;i<=10;i++){const [z,y]=run(i/10);over.push([z,y]);under.unshift([z,y-.028]);}s.shell(0,0,0,[...over,...under],.50,0xa2a596);
  for(const e of [-1,1]){const rail=[];const low=[];for(let i=0;i<=10;i++){const [z,y]=run(i/10);rail.push([z,y+.12]);low.unshift([z,y-.05]);}s.shell(e*.265,0,0,[...rail,...low],.028,PAINT[0]);}s.of('wood');s.box(0,.30,1.12,.46,.05,.05,dim);for(const x of [-.22,.22])s.box(x,.15,1.12,.05,.30,.05,dim);
  // roof
  s.of('cloth');for(const e of [-1,1])for(let i=0;i<5;i++)s.box(e*.30,2.26,-.94+(i+.5)*.196,.70,.012,.190,i%2?cream:PAINT[0],e*-.52);s.of('wood');s.cylinder(0,2.43,-.45,.020,.020,1.04,dim,H);s.of();
};
/** Mat that lies under it, folded once too often. */
const crashMat=s=>{s.of('cloth');for(let i=0;i<3;i++)s.rounded(0,.035,-.62+i*.62,1.46,.06,.60,.022,0x4a5f62);s.of('plain');for(let i=0;i<3;i++)s.box(.55,.066,-.62+i*.62,.20,.001,.05,0x9a9a86);s.of();};
/** Pegs at the height of a hand that has to reach up, a picture over each. */
const pegs=s=>{
  s.of('wood');s.rounded(0,1.02,.014,2.0,.11,.026,.010,pine);for(let i=0;i<7;i++){s.cylinder(-.84+i*.28,1.0,.06,.013,.015,.08,PAINT[i%5],H);s.oval(-.84+i*.28,1.0,.10,.021,.021,.012,PAINT[i%5]);}
  s.of('plain');for(let i=0;i<7;i++){const x=-.84+i*.28;s.box(x,1.18,.006,.15,.15,.008,cream);s.oval(x,1.175,.011,.040,.032+.012*(i%2),.003,PAINT[(i*2)%5]);for(const e of [-1,1])s.oval(x+e*(.022+.012*(i%2)),1.215,.011,.013,.018+.010*(i%3===0),.003,PAINT[(i*2)%5]);}
  // somebody's bag for indoor shoes
  s.of('cloth');s.rounded(.28,.79,.075,.22,.26,.07,.03,0x47606a);s.tube([[.20,.92,.075],[.24,.99,.09],[.28,1.005,.10],[.32,.99,.09],[.36,.92,.075]],.006,0x8c8468,8);s.of();
};
/** The painted cupboard in the wall, two doors and a high one nobody small can open. */
const wallCupboard=s=>{
  s.of('wood');s.box(0,1.60,0,2.36,3.20,.72,0x8a7148);s.box(0,.06,.35,2.36,.12,.06,dim);
  for(const x of [-.57,.57]){s.rounded(x,1.10,.366,1.10,1.92,.024,.010,[PAINT[3],PAINT[2]][x>0?1:0]);s.rounded(x,2.62,.366,1.10,.96,.024,.010,pine);s.of('metal');s.cylinder(x*.12,1.05,.392,.020,.022,.03,brass,H);s.cylinder(x*.12,2.26,.392,.016,.018,.03,brass,H);s.of('wood');}
  s.of('paint');for(let i=0;i<6;i++){const a=i*P/3;s.oval(-.57+cos(a)*.17,1.42+sin(a)*.17,.380,.085,.085,.006,0xb9ab7c);}s.oval(-.57,1.42,.384,.11,.11,.007,0x94803c);s.box(-.57,1.02,.380,.022,.46,.004,0x6f7d5e);s.oval(-.50,.98,.382,.08,.030,.004,0x6f7d5e);
  s.oval(.57,1.36,.380,.20,.13,.006,0xb9ab7c);s.box(.79,1.38,.380,.12,.09,.005,0xb9ab7c,.7);s.oval(.45,1.39,.385,.014,.014,.005,0x2b2620);for(let i=0;i<3;i++)s.oval(.40-.05*i,1.62+.10*i,.382,.022+.006*i,.022+.006*i,.004,0xa7b4ac);
  // on its side, towards the door: a tree with birds in it
  s.box(-1.183,.92,.02,.006,.80,.085,0x5b4330);for(const [y,z,r] of [[1.42,.02,.21],[1.30,-.13,.14],[1.32,.15,.14],[1.62,.03,.15]])s.oval(-1.184,y,z,.005,r,r*.95,0x4b6b5a);for(const [y,z,c] of [[1.50,-.09,1],[1.36,.11,0],[1.66,.08,4]]){s.oval(-1.189,y,z,.004,.028,.044,PAINT[c]);s.box(-1.189,y+.012,z-.05,.004,.014,.03,PAINT[c],0,0,.5);}s.of();
};
/** Fish and stars of card on threads. */
const mobile=seed=>s=>{
  s.of('metal');s.cylinder(0,3.02,0,.004,.004,.36,steel);for(const a of [0,1.1])s.tube([[-.42*cos(a),2.84,-.42*sin(a)],[.42*cos(a),2.84,.42*sin(a)]],.005,steel,1);
  [0,1.1].forEach((a,k)=>{for(const e of [-1,1]){const x=e*.42*cos(a),z=e*.42*sin(a),d=.22+.12*rnd(seed+k*2+e);s.of('plain');s.cylinder(x,2.84-d/2,z,.0015,.0015,d,cream,0,0,4);s.of('paint');const c=PAINT[(k*2+seed+(e>0?1:0))%5],y=2.84-d-.06;if((k+seed)%2){s.box(x,y,z,.15,.05,.004,c,0,seed+k);s.box(x,y,z,.05,.11,.004,c,.5,seed+k);}else{s.oval(x,y,z,.085,.045,.006,c);s.box(x+.09,y,z,.05,.06,.004,c,.785);}}});s.of();
};
/** A grown-up's chair has a lamp; the book on its arm is for reading aloud. */
const floorLamp=s=>{s.of('metal');s.lathe(0,0,0,[[.15,0],[.15,.02],[.03,.05]],iron,undefined,20);s.cylinder(0,.78,0,.012,.012,1.5,brass);s.of('cloth');s.lathe(0,1.46,0,[[.20,0],[.13,.27],[.125,.27],[.195,.004]],0xb59a62,undefined,20);s.of('lamp');s.lathe(0,1.468,0,[[0,0],[.185,0]],0xe0b878,undefined,16);s.of();};
/** Where names are written on the way in: a sloping top a child can reach, a book, a pencil on a string. */
const signIn=s=>{
  s.of('wood');for(const x of [-.30,.30])s.rounded(x,.42,0,.04,.84,.36,.010,pine);s.box(0,.30,0,.58,.02,.32,dim);s.box(0,.80,-.17,.62,.22,.02,dim);s.shell(0,.80,0,[[.22,.0],[.22,.03],[-.20,.14],[-.20,.11]],.68,pine);
  s.of('plain');for(let i=0;i<5;i++)s.box(-.16+i*.06,.40,-.02,.045,.17+.02*(i%2),.22,PAINT[i]);s.of('cloth');s.tube([[.27,.95,-.14],[.31,.80,.05],[.24,.85,.12]],.003,cream,8);s.of('paint');s.cylinder(.20,.872,.10,.006,.006,.12,0x94803c,0,1.2,6);s.of();
};

/** Small feet painted on the floor, from the door to the theatre. */
const feet=n=>s=>{s.of('plain');for(let i=0;i<n;i++){const e=i%2?1:-1,x=e*.10+.10*sin(i*.55),z=-i*.36,c=[0xb39a62,0xa8705c,0x8fa58c][(i>>1)%3];s.oval(x,.003,z,.040,.002,.066,c);s.oval(x-e*.004,.003,z+.075,.030,.002,.030,c);for(let k=0;k<4;k++)s.oval(x-.030+k*.020,.003,z-.078+.006*Math.abs(k-1.5),.010,.002,.012,c);}s.of();};

// ---- printed ---------------------------------------------------------------------------------------------
/** The painted wall: hills with a road, a house with one lit window, kites. Done by the staff on a Sunday; the damp got to it. */
const mural=()=>printed(1536,480,c=>{
  const g=c.createLinearGradient(0,0,0,480);g?.addColorStop?.(0,'#7f9690');g?.addColorStop?.(.55,'#b3ab80');g?.addColorStop?.(1,'#a08f5c');c.fillStyle=g||'#9aa088';c.fillRect(0,0,1536,480);
  c.fillStyle='#c4a24e';c.beginPath();c.arc(1230,120,58,0,7);c.fill();c.strokeStyle='#c4a24e';c.lineWidth=9;for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(1230+cos(a)*76,120+sin(a)*76);c.lineTo(1230+cos(a)*(100+8*(i%2)),120+sin(a)*(100+8*(i%2)));c.stroke();}
  c.fillStyle='#cfc9ad';for(const [x,y,k] of [[250,96,1],[640,70,.8],[960,130,1.1]])for(const [u,v,r] of [[0,0,34],[38,-14,40],[80,2,32],[40,14,34]]){c.beginPath();c.ellipse(x+u*k,y+v*k,r*k,r*k*.72,0,0,7);c.fill();}
  for(const [y,a,f,tone] of [[270,46,.0052,'#6d8a72'],[332,38,.0081,'#5b7a58'],[396,24,.0113,'#4d6b47']]){c.fillStyle=tone;c.beginPath();c.moveTo(0,480);for(let x=0;x<=1536;x+=12)c.lineTo(x,y+a*sin(x*f+y)+a*.3*sin(x*f*2.7));c.lineTo(1536,480);c.fill();}
  c.strokeStyle='#b7a273';c.lineWidth=30;c.beginPath();c.moveTo(80,480);c.bezierCurveTo(330,420,300,360,560,372);c.bezierCurveTo(800,384,760,330,900,318);c.stroke();
  // the house at the end of the road
  c.fillStyle='#a3543f';c.beginPath();c.moveTo(872,250);c.lineTo(950,184);c.lineTo(1028,250);c.fill();c.fillStyle='#cdbd93';c.fillRect(890,250,120,76);c.fillStyle='#5f4130';c.fillRect(934,272,30,54);c.fillStyle='#e2b95a';c.fillRect(976,268,24,24);c.fillStyle='#51696c';c.fillRect(902,268,24,24);
  for(const [x,y,k] of [[180,350,1],[700,344,.8],[1130,350,1.15],[1330,372,.9],[430,310,.7]]){c.fillStyle='#5b4330';c.fillRect(x-6*k,y,12*k,58*k);c.fillStyle='#3f6246';for(const [u,v] of [[0,-24],[-24,0],[24,0]]){c.beginPath();c.arc(x+u*k,y+v*k,32*k,0,7);c.fill();}c.fillStyle='#9a4a38';for(let i=0;i<4;i++){c.beginPath();c.arc(x+(i*17-26)*k,y-(i%2)*24*k,5*k,0,7);c.fill();}}
  // two on the road, hand in hand, and the kite that belongs to the small one
  const man=(x,y,k,tone)=>{c.fillStyle=tone;c.beginPath();c.moveTo(x-9*k,y-34*k);c.lineTo(x+9*k,y-34*k);c.lineTo(x+13*k,y);c.lineTo(x-13*k,y);c.fill();c.fillStyle='#d0ab83';c.beginPath();c.arc(x,y-44*k,9*k,0,7);c.fill();c.strokeStyle='#3b332a';c.lineWidth=5*k;for(const e of [-1,1]){c.beginPath();c.moveTo(x+e*5*k,y);c.lineTo(x+e*6*k,y+17*k);c.stroke();}};
  man(470,372,1.35,'#47606a');man(512,384,.82,'#a3543f');c.strokeStyle='#d0ab83';c.lineWidth=5;c.beginPath();c.moveTo(482,340);c.lineTo(504,360);c.stroke();
  c.strokeStyle='#4a4436';c.lineWidth=2;c.beginPath();c.moveTo(520,360);c.bezierCurveTo(600,300,560,220,664,150);c.stroke();c.fillStyle='#a3543f';c.beginPath();c.moveTo(664,104);c.lineTo(700,146);c.lineTo(664,206);c.lineTo(630,146);c.fill();c.fillStyle='#c4a24e';c.beginPath();c.moveTo(664,104);c.lineTo(700,146);c.lineTo(664,146);c.fill();
  // brush marks, flaking, a tide line of damp
  for(let i=0;i<340;i++){c.fillStyle=`rgba(${i%2?'236,226,190':'48,44,32'},${.03+.05*rnd(i)})`;c.fillRect(rnd(i*3)*1536,rnd(i*7)*480,16+60*rnd(i*5),2+4*rnd(i));}
  c.fillStyle='rgba(168,160,128,.86)';for(let i=0;i<46;i++){c.beginPath();c.ellipse(1536*rnd(i*11),300+190*rnd(i*13),5+20*rnd(i),3+9*rnd(i*2),rnd(i)*3,0,7);c.fill();}
  c.fillStyle='rgba(52,48,30,.16)';for(let i=0;i<9;i++){c.beginPath();c.ellipse(90+i*180,470-20*rnd(i),120,50+40*rnd(i*3),0,0,7);c.fill();}
});
/** What one sees through the window beside the porch: the drive, one lamp, nobody getting out of a car. */
const porch=()=>printed(640,360,c=>{
  const g=c.createLinearGradient(0,0,0,360);g?.addColorStop?.(0,'#0b151b');g?.addColorStop?.(.6,'#182a30');g?.addColorStop?.(1,'#0e1719');c.fillStyle=g||'#142227';c.fillRect(0,0,640,360);
  c.fillStyle='#0a1012';c.fillRect(0,0,640,54);c.fillStyle='#1b2526';for(const x of [96,470])c.fillRect(x,54,30,226);c.fillStyle='#22302f';c.beginPath();c.moveTo(0,268);c.lineTo(640,248);c.lineTo(640,360);c.lineTo(0,360);c.fill();
  const l=c.createRadialGradient(330,66,4,330,150,210);l?.addColorStop?.(0,'rgba(255,220,150,.85)');l?.addColorStop?.(.2,'rgba(240,190,110,.32)');l?.addColorStop?.(1,'rgba(240,190,110,0)');c.fillStyle=l||'rgba(240,190,110,.2)';c.fillRect(0,54,640,306);c.fillStyle='#ffe6b0';c.fillRect(306,54,48,10);
  c.fillStyle='rgba(240,200,130,.20)';c.beginPath();c.ellipse(330,300,170,26,0,0,7);c.fill();c.fillStyle='#4a4538';c.fillRect(220,250,220,8);c.fillRect(232,258,8,30);c.fillRect(420,258,8,30);c.fillStyle='#39352b';c.fillRect(220,222,220,6);
  c.fillStyle='rgba(190,210,210,.22)';for(let i=0;i<150;i++)c.fillRect(rnd(i)*640,rnd(i*3)*360,1.5,7+10*rnd(i*5));
  c.fillStyle='#10181a';c.fillRect(312,0,9,360);
});
const notice=()=>words(420,200,c=>{aged(c,420,200,'#e0d5b2');c.fillStyle='#7a4238';c.fillRect(0,0,420,58);pen(c,'兒童遊戲室',22,42,34,'#f0e6c8');pen(c,'開放到晚上九點。',22,102,28,'#3a352a');pen(c,'大人來接，請在本子上簽名。',22,146,28,'#3a352a');});
/** The page of the sign-in book; the last line has nothing in its last column. */
const page=()=>words(420,300,c=>{aged(c,420,300,'#e6dcbd');c.strokeStyle='#a09470';c.lineWidth=2;for(let i=0;i<8;i++){c.beginPath();c.moveTo(18,56+i*32);c.lineTo(402,56+i*32);c.stroke();}for(const x of [150,280]){c.beginPath();c.moveTo(x,26);c.lineTo(x,280);c.stroke();}
  c.strokeStyle='#5a5240';c.lineWidth=2.5;for(let r=0;r<7;r++)for(const [x,w] of [[26,90],[160,96],[292,r===6?0:84]]){if(!w)continue;c.beginPath();for(let u=0;u<=w;u+=7)c.lineTo(x+u,78+r*32+5*sin(u*.9+r*2+x));c.stroke();}});

// ---- the room -----------------------------------------------------------------------------------------------
export function playRoom(zone){
  const [x1,z1,x2,z2]=PLAY.rect,[tx,tz]=PLAY.theatre,night=(w,x,seed)=>{w.paper(nightPane(seed),1.5,1.05,x,1.78,z1+.022,0,{glow:true,name:'Wing_Night'}).material.transparent=true;w.put('sash-1.5-1.05',paneFrame(1.5,1.05),x,z1+.024,0,{y:1.78,solid:false});};
  addWing(zone,{id:'1f_play',name:'兒童遊戲室',rect:PLAY.rect,shared:['south'],openings:[{axis:'x',at:-8,center:PLAY.door,width:1.6}],sign:{title:'兒童遊戲室',width:1.75},
    floor:'floor',dado:0x7d6a45,casing:0x6d5a3c,point:[PLAY.door,1.7,-9.6],cells:[[x1-.2,z1-.2,-11.7,z2+.2],[-11.7,z1-.2,-6.9,z2+.2],[-6.9,z1-.2,x2+.2,z2+.2]],
    lamps:[{x:-12.3,z:-12.2,y:2.1,color:0xffd49a,power:15,reach:8.5},{x:-6.2,z:-12.2,y:2.1,color:0xffdcae,power:14,reach:8.5}],borrow:['1f_prayer','1f_prayer'],
    tubes:[[-12.4,-11.0],[-6.2,-11.0]],tubeColor:0xe8c890,
    furnish(w){
      w.paper(mural(),6.0,1.90,x1+.012,2.06,-12.05,H,{name:'Wing_Mural'});night(w,-12.95,3);night(w,-5.95,7);
      // West, under the painted wall: books, and a horse. The cupboard in the corner is as deep as what lies behind it.
      for(const [i,z] of [-14.6,-11.35].entries())w.put('play-shelf-'+i,lowShelf(i),x1+.20,z,H);w.put('play-shelf-2',lowShelf(2),-12.95,z1+.20,0);
      w.put('play-cupboard',wallCupboard,-13.0,z2-.37,P,{name:'Wing_ToyCupboard'});
      // In the middle what is built on the floor.
      w.put('play-matting',matting(5,4),-11.55,-12.35,0,{solid:false,name:'Wing_Matting_floor'});w.put('play-castle',castle,-11.65,-12.45,.25,{solid:false,name:'Wing_Castle'});w.solid(-11.65,-12.45,.95,.36,.7);
      // The theatre is what one sees from the door, with two benches before it.
      w.put('play-stage',stage,tx,tz,0,{name:'Wing_Theatre',solid:false});w.solid(tx,tz-.22,2.36,.62,2.12);for(const z of [-14.05,-13.45])w.put('play-bench',smallBench,tx+.05*(z<-14?1:-1),z,.03*(z<-14?1:-2));
      w.put('play-feet',feet(11),PLAY.door,-9.0,0,{solid:false,name:'Wing_Feet_floor'});
      w.put('play-table-1',drawingTable(1),-7.0,-11.85,0,{solid:false,name:'Wing_DrawingTable'});w.solid(-7.0,-11.85,.95,.95,.5);
      // East: the frame, and a grown-up's chair by the window to the porch.
      w.put('play-mat',crashMat,-4.35,-13.2,0,{solid:false,name:'Wing_CrashMat_floor'});w.put('play-climber',climber,-4.35,-14.6,0,{solid:false,name:'Wing_Climber'});w.solid(-4.35,-15.05,1.2,1.1,2.2);w.solid(-4.35,-13.75,.60,1.5,.62);
      w.paper(porch(),1.9,1.07,x2-.022,1.72,-9.95,-H,{glow:true,name:'Wing_Night'}).material.transparent=true;w.put('sash-1.9-1.07',paneFrame(1.9,1.07),x2-.024,-9.95,-H,{y:1.72,solid:false});
      w.put('armchair-play',s=>K.armchair(s,0x6a5a3c),-3.98,-11.78,-H+.3);w.put('play-lamp',floorLamp,-3.70,-11.12);
      w.put('play-signin',signIn,-10.55,z2-.24,P,{name:'Wing_SignIn'});
      w.paper(page(),.34,.24,-10.55,.905,z2-.262,P,{pitch:-1.30,name:'Wing_SignInPage',data:{id:'1F_PLAY_BOOK',type:'archive_document',label:'翻看遊戲室的簽到簿',documentTitle:'兒童遊戲室　／　簽到簿',
        pages:['一行一個孩子：幾點進來、在等誰、誰來接走。大人的簽名各式各樣，都在。\n\n十月十二日最後一行沒有寫名字，只寫號碼：017。20:15，等爸爸。',
          '「誰來接走」那一格是空的。\n\n旁邊有大人的字：「九點要關門了，她說再等一下。燈先不要關。」']}});
      w.paper(notice(),.72,.34,-10.55,1.55,z2-.012,P,{name:'WingPaper_Play'});
      w.put('play-pegs',pegs,-4.46,z2-.004,P,loose);
      for(const [i,[x,z]] of [[-11.6,-12.3],[-7.0,-11.8],[-9.2,-10.6]].entries())w.put('play-mobile-'+i,mobile(i),x,z,i*.7,loose);
    }});
  zone.wings.at(-1).bias=0; // the lamps are at home as soon as one is nearer to the prayer room
}

// ---- what answers ---------------------------------------------------------------------------------------------
const figure=(big)=>s=>{
  // Cut out of card, on a stick: the big one has a cap and a tool bag, the small one a satchel.
  const k=big?1:.62,tone=big?0x47606a:0x9a4a38;s.of('paint');s.cloth([[-.055*k,.0],[.055*k,.0],[.040*k,.17*k],[-.040*k,.17*k]],0,tone);s.oval(0,.215*k,.010,.040*k,.044*k,.006,0xc9a57c);s.box(0,.252*k,.010,.082*k,.022*k,.012,big?0x2d3b45:0x3a2a20);
  s.box((big?.062:-.05)*k,.07*k,.012,.05*k,.06*k,.010,big?0x6b4a2c:0x94803c);s.box((big?-1:1)*.055*k,.12*k,.012,.018*k,.10*k,.008,tone,(big?-.5:.5));s.of('wood');s.cylinder(0,-.05,.006,.004,.004,.12,dim);s.of();
};
const horse=s=>{
  const coat=0x8d7146,mane=0x3f3024;s.of('wood');
  for(const e of [-1,1]){s.tube([[e*.17,.10,-.52],[e*.17,.030,-.25],[e*.17,.018,0],[e*.17,.030,.25],[e*.17,.12,.54]],.024,0x8a4639,14);for(const z of [-.24,.24])s.tube([[e*.17,.045,z*1.12],[e*.115,.36,z*.86]],.026,coat,2);}
  for(const z of [-.27,.27])s.box(0,.05,z,.34,.025,.06,dim);
  s.oval(0,.46,0,.135,.145,.33,coat);s.tube([[0,.52,.22],[0,.68,.31],[0,.80,.36]],.075,coat,6);s.oval(0,.82,.42,.062,.066,.125,coat);for(const e of [-1,1]){s.oval(e*.036,.905,.355,.016,.034,.014,coat);s.of('rubber');s.oval(e*.056,.84,.42,.010,.012,.012,dark);s.of('wood');}s.cylinder(0,.80,.36,.016,.016,.30,0x8a4639,0,H,10);
  s.of('cloth');for(let i=0;i<8;i++)s.oval(0,.86-i*.040,.30-i*.022,.020,.036,.036,mane);s.tube([[0,.52,-.32],[0,.50,-.42],[0,.34,-.46],[0,.24,-.43]],.026,mane,7);s.rounded(0,.612,-.03,.20,.035,.26,.014,0x8a4639);s.rounded(0,.66,-.155,.18,.09,.035,.014,0x8a4639);
  s.tube([[-.055,.80,.50],[-.11,.76,.34],[-.05,.66,.14]],.006,0x4a3a2a,8);s.tube([[.055,.80,.50],[.11,.76,.34],[.05,.66,.14]],.006,0x4a3a2a,8);s.of('plain');s.box(0,.632,.03,.075,.002,.055,cream);s.box(0,.6335,.03,.045,.001,.022,0x3a352a);s.of();
};
/** Room moments (RoomMoments.js). */
export const playMoments=({piece,glow,lit,ramp,swell},S)=>({
  '1f_play'(w,m){
    const [tx,tz]=PLAY.theatre,cord=piece(w.group,'play-cord',s=>{s.of('wood');s.rounded(0,0,0,.26,.20,.03,.012,0x4d2a22);s.of('paint');s.oval(0,0,.018,.045,.045,.008,0xb39a52);s.of('metal');s.tube([[0,.0,.02],[.0,-.05,.05],[0,-.085,.045]],.008,0xb0a06a,5);s.of();},tx+.93,1.30,tz+.045);
    const small=piece(w.group,'play-small',figure(false),tx-.36,.94,tz-.16),big=piece(w.group,'play-big',figure(true),tx+.62,.94,tz-.20);
    const warm=glow(w.group,'play-light',256,160,c=>{const g=c.createRadialGradient(128,150,8,128,120,150);g?.addColorStop?.(0,'rgba(255,214,130,.85)');g?.addColorStop?.(.5,'rgba(240,170,80,.35)');g?.addColorStop?.(1,'rgba(240,170,80,0)');c.fillStyle=g||'rgba(240,170,80,.3)';c.fillRect(0,0,256,160);},1.42,.84,tx,1.31,tz-.44);
    m.add(cord,{id:'PLAY_THEATRE',label:'拉一下紙劇場的繩子',long:9,hold:4.2,when:3.6,say:['大的紙人走到一半就停住。小的那個一直在等，沒有人叫她的名字。','又演一次。大的還是只走到一半。燈暗了，小的沒有走。'],sound:(s,p)=>{S.clickSound(s,p);S.slideSound(s,p,2.8);},
      play:t=>{const come=ramp(t,.5,3.4)-ramp(t,6.4,8.4);big.position.x=tx+.62-.52*come;big.position.y=.94+.012*Math.abs(Math.sin(come*14));small.rotation.z=.10*Math.sin(t*3.2)*swell(t,1,1.6,5.4,6.2);lit(warm,swell(t,.1,.5,5.4,6.6)*.9);}});
    const [hx,hz]=PLAY.horse,pony=piece(w.group,'play-horse',horse,hx,0,hz,H+.5);pony.rotation.order='YXZ';w.solid(hx,hz,.80,.62,.9);
    m.add(pony,{id:'PLAY_HORSE',label:'扶一下木馬',long:6.5,hold:1.2,when:2.2,say:['木馬自己又搖了幾下才停。座墊上貼著一張號碼：017。','它記得有人坐過的重量。號碼貼得很用力，撕不下來。'],sound:(s,p)=>S.knockSound(s,p,[.3,1.1,1.95,2.85,3.8],96),
      play:t=>{const a=.15*Math.sin(t*3.6)*(1-ramp(t,.6,6.2))*ramp(t,0,.25);pony.rotation.x=a;pony.position.y=.0+.035*Math.abs(a);}});
  }
});
