// TagPictures.js - what is drawn for the yellow tags (story/YellowTags.js): the tag itself, films, tools, wires, her four
// sheets, the round table from above, the talking machine and its cards, the pictures of the tape, and the big crayon
// picture of both buildings. Canvas only, used by the panels (ui/HandPanels.js) and by the things in the rooms
// (YellowTag.js), so that what one holds in the panel is what lies on the table.
import {aged,pen} from './FittedPieces.js';
import {crayon,round,scrawl,person,tape} from './SeventeenWalls.js';
import {TO_HER} from '../story/YellowTags.js';

const P=Math.PI,{sin,cos,abs,min,max}=Math;
export const PURPLE='#6d3f8f';
const rnd=n=>{const v=sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v);};
const at=(c,x,y,turn,size,draw)=>{c.save?.();c.translate?.(x,y);if(turn)c.rotate?.(turn);if(size!==1)c.scale?.(size,size);draw(c);c.restore?.();};
const path=(c,points,close=true)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();};
const area=(c,points,fill)=>{path(c,points);c.fillStyle=fill;c.fill();};
const disc=(c,x,y,rx,ry,fill,turn=0)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,turn,0,7);c.fill();};
const box=(c,x,y,w,h,r,fill)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);if(fill){c.fillStyle=fill;c.fill();}};
const shade=(c,x1,y1,x2,y2,...stops)=>{const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach((tone,i)=>g?.addColorStop?.(i/(stops.length-1),tone));return g||stops[0];};
const halo=(c,x,y,r,inner,outer)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g?.addColorStop?.(0,inner);g?.addColorStop?.(1,outer);c.fillStyle=g||inner;c.fillRect(x-r,y-r,r*2,r*2);};
/** Wear on metal and paint: small strokes that are always the same. */
const wear=(c,w,h,n,dark,light)=>{for(let i=0;i<n;i++){c.fillStyle=i%2?dark:light;c.fillRect(rnd(i*3+1)*w,rnd(i*7+2)*h,2+rnd(i)*w*.05,1+rnd(i*5)*2);}};

// ---- the tag ---------------------------------------------------------------------------------------------------
/** A thumb: ridges round a core, broken where the skin is. strength 0 to 1. */
export function thumbPrint(c,x,y,r,color,strength=1,turn=.1){
  at(c,x,y,turn,1,()=>{
    c.globalAlpha=.20*strength;disc(c,0,0,r*.78,r,color);c.globalAlpha=.86*strength;c.strokeStyle=color;c.lineCap='round';
    for(let i=0;i<8;i++){
      const k=.12+i*.115,rx=r*.76*k,ry=r*k;c.lineWidth=r*.066;
      for(let j=0;j<5;j++){const from=j*1.257+i*.7,to=from+1.257*(.74+.2*rnd(i*9+j));c.beginPath();c.ellipse(0,r*.10*(1-k),rx,ry,0,from,to);c.stroke();}
    }
    c.globalAlpha=1;
  });
}
export const WAX={x:.79,y:.80,r:.105};
/** The tear-off part of a repair slip: a hole with its ring, the head, his pencil, three boxes.
    words: what he wrote, or nothing for a scribble seen from two metres. print: how much of the thumb is in the wax. */
export function drawTag(c,w,h,{words=null,print=0,child=0}={}){
  aged(c,w,h,'#d9ab3e');for(let i=0;i<26;i++){c.fillStyle=`rgba(${i%2?'255,232,150':'120,78,24'},.07)`;c.beginPath();c.ellipse(rnd(i)*w,rnd(i*3)*h,w*.22,h*.05,rnd(i)*3,0,7);c.fill();}
  // torn off along the upper edge, the hole reinforced
  c.fillStyle='#5c3f17';for(let i=0;i<w/9;i++)c.fillRect(i*9,0,5,h*.006+h*.007*rnd(i));
  c.lineWidth=w*.028;c.strokeStyle='#a8743a';c.beginPath();c.arc(w/2,h*.066,w*.052,0,7);c.stroke();c.fillStyle='#2a1d10';c.beginPath();c.arc(w/2,h*.066,w*.034,0,7);c.fill();
  pen(c,'報修單　吊聯',w/2,h*.168,w*.105,'#7c2a1c',{align:'center',family:'serif'});c.fillStyle='#7c2a1c';c.fillRect(w*.08,h*.19,w*.84,h*.005);c.fillRect(w*.08,h*.200,w*.84,h*.002);
  if(words){
    const size=w*.071;let y=h*.255;c.save?.();
    for(const [text,big] of words){pen(c,text,w*.085,y,big?size*1.16:size,'#37352f',{family:'"Kaiti TC","BiauKai","DFKai-SB","Noto Serif TC",cursive',weight:big?'bold':'600'});y+=big?size*1.75:size*1.52;}c.restore?.();
  }else{
    c.strokeStyle='rgba(50,46,40,.8)';c.lineWidth=w*.011;for(let r=0;r<6;r++){if(r===3)continue;const long=[.5,.8,.62,0,.3,.74][r];c.beginPath();for(let u=0;u<=20;u++)c.lineTo(w*(.09+long*u/20),h*(.25+r*.062)+h*.010*sin(u*2.3+r*2)*(1+rnd(u+r*31)));c.stroke();}
  }
  const cell=w*.84/3,top=h*.665,tall=h*.245;c.strokeStyle='#7c2a1c';c.lineWidth=w*.009;c.strokeRect(w*.08,top,w*.84,tall);
  for(let i=0;i<3;i++){if(i){c.beginPath();c.moveTo(w*.08+cell*i,top);c.lineTo(w*.08+cell*i,top+tall);c.stroke();}pen(c,['修的人','看過','試過'][i],w*.08+cell*(i+.5),top+tall*.20,w*.068,'#7c2a1c',{align:'center',family:'serif'});}
  thumbPrint(c,w*.22,h*.812,w*.098,'#191512',1,-.12);
  at(c,w*.5,h*.806,-.16,1,()=>{c.strokeStyle='#b02e20';c.lineWidth=w*.013;c.strokeRect(-w*.104,-w*.066,w*.208,w*.132);pen(c,'已閱',0,w*.034,w*.092,'#b02e20',{align:'center',family:'serif'});});
  // the wax: rubbed on in rows, thicker where she pressed
  const x=w*WAX.x,y=h*WAX.y+h*.01;for(let pass=0;pass<2;pass++)crayon(c,Array.from({length:19},(_,i)=>[x+(i%2?1:-1)*cell*.38,y-tall*.29+i*tall*.032]),pass?'#5a2f7d':'#8358a8',w*.030,pass+3);
  if(print>0){c.globalAlpha=.25*print;disc(c,x,y,w*.084,w*.107,'#d8c3e8');c.globalAlpha=1;thumbPrint(c,x,y,w*.106,'#2e1347',print,.14);}
  if(child>0)thumbPrint(c,x+w*.01,y+w*.01,w*.058,'#2e1347',child,.3);
  c.fillStyle='rgba(70,42,12,.25)';c.fillRect(0,h*.985,w,h*.015);c.fillRect(0,0,w*.01,h);c.fillRect(w*.99,0,w*.01,h);
}
/** A sentence broken where it still fits: n characters to a line. A mark never starts one. */
export function broken(text,n){
  const out=[];let row='';
  for(const mark of text){if([...row].length>=n&&!/[，。、：！？」]/.test(mark)){out.push(row);row='';}row+=mark;}
  return row?[...out,row]:out;
}
/** What is written on a tag, for drawTag. */
export const tagWords=({place,thing,what,her})=>[[place+'　'+thing,true],...broken(what,11).map(row=>[row,false]),[TO_HER,true],...broken(her,11).map(row=>[row,false])];

// ---- films -------------------------------------------------------------------------------------------------------
const BONE='rgba(208,232,232,',SOFT='rgba(120,164,170,';
/** A long bone from one joint to the next: a shaft, thicker and brighter at its ends. */
function bone(c,x1,y1,x2,y2,wide,k=1){
  const a=Math.atan2(y2-y1,x2-x1),long=Math.hypot(x2-x1,y2-y1);
  at(c,x1,y1,a,1,()=>{
    const shape=grow=>{c.beginPath();c.moveTo(0,-wide*.62-grow);c.quadraticCurveTo(long*.22,-wide*.30-grow,long*.5,-wide*.32-grow);c.quadraticCurveTo(long*.80,-wide*.30-grow,long,-wide*.58-grow);c.quadraticCurveTo(long+wide*.42+grow,0,long,wide*.58+grow);c.quadraticCurveTo(long*.80,wide*.30+grow,long*.5,wide*.32+grow);c.quadraticCurveTo(long*.22,wide*.30+grow,0,wide*.62+grow);c.quadraticCurveTo(-wide*.42-grow,0,0,-wide*.62-grow);c.closePath();};
    c.fillStyle=BONE+.10*k+')';shape(wide*.10);c.fill();c.fillStyle=BONE+.52*k+')';shape(0);c.fill();
    c.fillStyle='rgba(16,34,42,.22)';c.beginPath();c.ellipse(long*.5,0,long*.30,wide*.11,0,0,7);c.fill();c.fillStyle=BONE+.30*k+')';for(const e of [0,long]){c.beginPath();c.ellipse(e,0,wide*.30,wide*.48,0,0,7);c.fill();}
  });
}
/** A hand, palm down, fingers up. spread: how far the fingers stand apart; young: short thick bones with gaps between them. */
function handFilm(c,w,h,size,{spread=1,young=false}={}){
  const x0=w*.5,y0=h*.90,s=h*size,fingers=[[-.30,.30,.62,.95],[-.115,.355,.73,1.0],[.05,.35,.70,1.0],[.205,.30,.54,.90]],gap=young?.075:.018,thick=s*(young?.066:.050);
  const joint=(i,t)=>{const [u,base]=fingers[i],lean=(u*1.25+.02)*spread;return [x0+s*(u*.62+lean*t),y0-s*(base+(t))*(1-.10*abs(lean))];};
  c.lineCap='round';c.lineJoin='round';
  // flesh
  for(const [alpha,grow] of [[.10,1.25],[.12,1]]){
    c.strokeStyle=c.fillStyle=SOFT+alpha+')';c.lineWidth=s*.135*grow;
    for(let i=0;i<4;i++){const a=joint(i,-.02),b=joint(i,fingers[i][2]*.86);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();}
    c.beginPath();c.moveTo(x0+s*.13,y0-s*.12);c.lineTo(x0+s*(.40+.12*spread),y0-s*.46);c.stroke();
    c.beginPath();c.moveTo(x0-s*.21,y0+s*.10);c.quadraticCurveTo(x0-s*.32,y0-s*.20,x0-s*.24,y0-s*.40);c.lineTo(x0+s*.18,y0-s*.40);c.quadraticCurveTo(x0+s*.30,y0-s*.16,x0+s*.19,y0+s*.10);c.fill();
  }
  for(let i=0;i<4;i++){
    const u=fingers[i][0],reach=fingers[i][2]-.02;
    bone(c,x0+s*u*.42,y0-s*.115,...joint(i,-.045),thick*1.02);let t=gap;const parts=[.45,.29,.20];
    for(const p of parts){const a=joint(i,t),b=joint(i,t+reach*p*.86);bone(c,...a,...b,thick*(1-.13*parts.indexOf(p)));t+=reach*p*.86+gap+.012;}
  }
  const tx=.30+.10*spread;bone(c,x0+s*.14,y0-s*.115,x0+s*.255,y0-s*.24,thick*1.05);bone(c,x0+s*(.255+.03),y0-s*(.24+gap+.02),x0+s*tx,y0-s*.40,thick);bone(c,x0+s*(tx+.02+gap*.4),y0-s*(.41+gap),x0+s*(tx+.075),y0-s*.50,thick*.84);
  const n=young?3:8;for(let i=0;i<n;i++)disc(c,x0+s*(-.105+.07*(i%4)+(young?.05:0)),y0-s*(.035+.052*(i>>2)),s*(young?.030:.036),s*.028,BONE+'.48)',i);
  for(const e of [-1,1])bone(c,x0+e*s*.075,y0+s*.02,x0+e*s*.085,y0+s*.30,thick*1.35);
  return {joint,s,x0,y0};
}
const FILM={
  knee(c,w,h){
    const x=w*.5;for(const [a,g] of [[.10,1.12],[.14,1]]){c.fillStyle=SOFT+a+')';c.beginPath();c.moveTo(x-w*.27*g,0);c.quadraticCurveTo(x-w*.33*g,h*.5,x-w*.22*g,h);c.lineTo(x+w*.20*g,h);c.quadraticCurveTo(x+w*.33*g,h*.52,x+w*.25*g,0);c.fill();}
    // thigh and its two knuckles
    c.fillStyle=BONE+'.50)';c.beginPath();c.moveTo(x-w*.085,0);c.lineTo(x-w*.095,h*.27);c.quadraticCurveTo(x-w*.23,h*.37,x-w*.215,h*.45);c.quadraticCurveTo(x-w*.13,h*.52,x-w*.02,h*.462);c.quadraticCurveTo(x+w*.09,h*.52,x+w*.185,h*.455);c.quadraticCurveTo(x+w*.21,h*.37,x+w*.085,h*.27);c.lineTo(x+w*.075,0);c.fill();
    c.fillStyle='rgba(18,38,46,.30)';c.fillRect(x-w*.030,0,w*.05,h*.24);disc(c,x-w*.01,h*.355,w*.085,h*.062,BONE+'.26)');
    // shin and the thin one beside it
    c.fillStyle=BONE+'.50)';c.beginPath();c.moveTo(x-w*.215,h*.535);c.quadraticCurveTo(x-w*.01,h*.505,x+w*.19,h*.53);c.quadraticCurveTo(x+w*.19,h*.60,x+w*.075,h*.70);c.lineTo(x+w*.062,h);c.lineTo(x-w*.085,h);c.lineTo(x-w*.095,h*.70);c.quadraticCurveTo(x-w*.21,h*.60,x-w*.215,h*.535);c.fill();
    c.fillStyle='rgba(18,38,46,.28)';c.fillRect(x-w*.035,h*.72,w*.045,h*.28);bone(c,x+w*.185,h*.64,x+w*.150,h*1.02,w*.052,.8);
    // two screws: a head, a thread
    for(const [y,a] of [[.582,.05],[.640,-.07]])at(c,x-w*.20,h*y,a,1,()=>{c.fillStyle='#f6ffff';box(c,-w*.030,-h*.017,w*.026,h*.034,2,'#f6ffff');c.fillRect(0,-h*.0075,w*.29,h*.015);c.fillStyle='#d3eaec';for(let i=0;i<14;i++)c.fillRect(w*(.045+i*.0175),-h*.0125,w*.007,h*.025);});
  },
  hand(c,w,h){
    const {joint}=handFilm(c,w,h,.78,{spread:.52});const [ax,ay]=joint(1,-.36),[bx,by]=joint(1,.20);
    at(c,ax,ay,Math.atan2(by-ay,bx-ax),1,()=>{const long=Math.hypot(bx-ax,by-ay);c.fillStyle='#f8ffff';c.fillRect(0,-w*.011,long,w*.022);c.fillRect(-w*.012,-w*.026,w*.016,w*.052);area(c,[[long,-w*.011],[long+w*.035,0],[long,w*.011]],'#f8ffff');});
  },
  small(c,w,h){handFilm(c,w,h*.92,.52,{spread:1.28,young:true});},
  chest(c,w,h){
    // from the side: the front to the right, the spine down the left
    c.fillStyle=SOFT+'.22)';c.beginPath();c.moveTo(w*.34,0);c.quadraticCurveTo(w*.10,h*.22,w*.15,h*.60);c.quadraticCurveTo(w*.16,h*.86,w*.20,h);c.lineTo(w*.80,h);c.quadraticCurveTo(w*.90,h*.62,w*.80,h*.32);c.quadraticCurveTo(w*.74,h*.14,w*.60,0);c.fill();
    disc(c,w*.50,h*.42,w*.24,h*.27,'rgba(6,16,22,.46)',-.12);disc(c,w*.62,h*.62,w*.13,h*.115,BONE+'.24)',-.5);
    for(let i=0;i<11;i++){const y=h*(.03+i*.088),x=w*(.27-.055*sin(i/11*P));at(c,x,y,.10-.02*i,1,()=>{box(c,-w*.050,0,w*.10,h*.062,3,BONE+'.46)');c.fillStyle=BONE+'.34)';c.fillRect(-w*.105,h*.018,w*.060,h*.020);});}
    c.lineCap='round';for(let i=0;i<8;i++){c.strokeStyle=BONE+(.24+.03*(i%2))+')';c.lineWidth=w*.026;c.beginPath();c.moveTo(w*.29,h*(.10+i*.088));c.bezierCurveTo(w*.40,h*(.08+i*.095),w*.66,h*(.17+i*.092),w*(.74+.03*sin(i*.5)),h*(.27+i*.072));c.stroke();}
    c.strokeStyle=BONE+'.44)';c.lineWidth=w*.034;c.beginPath();c.moveTo(w*.70,h*.18);c.quadraticCurveTo(w*.80,h*.34,w*.80,h*.55);c.stroke();disc(c,w*.50,h*1.02,w*.34,h*.17,BONE+'.20)');
    // the pocket of his shirt, and what is in it: a barrel, a mouthpiece, a ring, a pea
    c.strokeStyle=BONE+'.30)';c.lineWidth=2;c.strokeRect(w*.795,h*.325,w*.125,h*.15);
    at(c,w*.858,h*.392,.12,1,()=>{c.fillStyle='#f8ffff';c.beginPath();c.arc(0,h*.020,w*.044,0,7);c.fill();c.fillRect(-w*.022,-h*.068,w*.046,h*.090);c.fillStyle='#1c3038';c.fillRect(-w*.022,-h*.022,w*.030,h*.012);c.beginPath();c.arc(-w*.004,h*.022,w*.013,0,7);c.fill();c.strokeStyle='#f8ffff';c.lineWidth=w*.010;c.beginPath();c.arc(w*.010,h*.066,w*.020,0,7);c.stroke();});
  }
};
/** lit: it lies on the pane and one can see it. Otherwise a dark sheet with only a trace on it. */
export function drawFilm(c,w,h,id,{lit=true}={}){
  c.fillStyle=lit?shade(c,0,0,w,h,'#17323c','#0f2229'):shade(c,0,0,w,h,'#131c20','#0c1215');c.fillRect(0,0,w,h);
  if(lit)halo(c,w*.5,h*.48,max(w,h)*.62,'rgba(126,178,184,.30)','rgba(126,178,184,0)');
  c.save?.();c.beginPath();c.rect(w*.02,h*.02,w*.96,h*.96);c.clip?.();c.globalAlpha=lit?1:.42;FILM[id](c,w,h);c.restore?.();c.globalAlpha=1;
  c.fillStyle=lit?'rgba(214,236,232,.75)':'rgba(180,200,198,.32)';c.fillRect(w*.05,h*.035,w*.045,h*.055);
  c.strokeStyle=lit?'#a9c4c4':'#39474a';c.lineWidth=max(2,w*.010);c.strokeRect(1,1,w-2,h-2);c.fillStyle='rgba(255,255,255,.07)';area(c,[[w*.62,0],[w*.86,0],[w*.40,h],[w*.16,h]],'rgba(255,255,255,.045)');
}
/** The big sleeve a film is kept in, open at the top, its label pasted on. full: which film stands in it. */
export function drawJacket(c,w,h,name,{full=null}={}){
  c.fillStyle='#4b3a1f';c.fillRect(w*.035,h*.13,w*.93,h*.05);
  if(full){c.save?.();c.beginPath();c.rect(0,0,w,h*.40);c.clip?.();c.translate?.(w*.15,h*.03);drawFilm(c,w*.70,h*.98,full,{lit:true});c.restore?.();}
  const g=shade(c,0,h*.2,w,h,'#c6a463','#b28f52','#a5834a');area(c,[[w*.02,h*.17],[w*.36,h*.17],[w*.42,h*.235],[w*.58,h*.235],[w*.64,h*.17],[w*.98,h*.17],[w*.98,h*.99],[w*.02,h*.99]],g);
  for(let i=0;i<34;i++){c.fillStyle=`rgba(${i%2?'255,236,180':'74,50,20'},.06)`;c.beginPath();c.ellipse(rnd(i)*w,h*.25+rnd(i*3)*h*.7,w*.16,h*.02,rnd(i)*3,0,7);c.fill();}
  c.strokeStyle='rgba(70,46,18,.55)';c.lineWidth=2;c.strokeRect(w*.03,h*.18,w*.94,h*.80);c.beginPath();c.moveTo(w*.03,h*.95);c.lineTo(w*.97,h*.95);c.stroke();
  const rows=name.split('　'),size=min(w*.098,h*.128),tall=size*1.42*rows.length+size*.75,y=h*.605-tall/2;c.fillStyle='#ece3c6';c.fillRect(w*.10,y,w*.80,tall);c.fillStyle='rgba(120,90,40,.18)';c.fillRect(w*.10,y+tall-3,w*.80,3);c.fillStyle='#7c3a2c';c.fillRect(w*.10,y,w*.80,size*.28);
  rows.forEach((row,i)=>pen(c,row,w*.5,y+size*(1.50+i*1.42),size*(i?.98:1.12),i===rows.length-1&&/待補/.test(row)?'#a23324':'#2b2a26',{align:'center',family:'"Noto Serif TC",serif'}));
}

// ---- tools ---------------------------------------------------------------------------------------------------------
// Each is a closed line in a square of 100, standing as it hangs, so that the outline on the board is the outline of the tool.
const SHAPE={
  hammer:[[43,96],[57,96],[56,38],[60,33],[60,28],[74,28],[80,22],[92,17],[92,12],[78,11],[70,10],[36,10],[30,8],[14,8],[14,32],[30,32],[36,29],[42,29],[43,38]],
  driver:[[47,96],[53,96],[54,90],[53,86],[53,50],[59,48],[62,42],[62,12],[58,6],[50,4],[42,6],[38,12],[38,42],[41,48],[47,50],[47,86],[46,90]],
  torch:[[35,96],[65,96],[66,86],[63,76],[60,70],[60,20],[57,12],[50,10],[43,12],[40,20],[40,70],[37,76],[34,86]],
  tape:[[22,22],[30,14],[64,14],[76,24],[80,40],[80,74],[92,74],[92,84],[84,84],[84,82],[70,84],[28,84],[20,76],[18,40]],
  pliers:[[44,6],[50,4],[56,6],[62,18],[62,30],[57,38],[62,48],[70,66],[74,88],[70,97],[64,94],[60,74],[50,48],[40,74],[36,94],[30,97],[26,88],[30,66],[38,48],[43,38],[38,30],[38,18]]
};
const DETAIL={
  hammer(c){area(c,[[43,96],[57,96],[56,38],[56,29],[44,29],[43,38]],shade(c,42,0,58,0,'#7a4e28','#b98046','#6b421f'));area(c,[[14,8],[30,8],[36,10],[70,10],[78,11],[92,12],[92,17],[80,22],[74,28],[60,28],[42,29],[36,29],[30,32],[14,32]],shade(c,0,6,0,34,'#aeb8b4','#6c7875','#3b4442'));c.fillStyle='#d3dbd6';c.fillRect(15,9,4,21);c.fillStyle='#8d2f24';c.fillRect(43,70,14,24);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(46,40,3,28);},
  driver(c){box(c,38,5,24,44,6,shade(c,38,0,62,0,'#8a3a1c','#d9803a','#7c2f16'));c.fillStyle='rgba(60,20,6,.45)';for(const x of [44,50,56])c.fillRect(x-1,10,2,33);area(c,[[47,49],[53,49],[53,86],[54,90],[53,96],[47,96],[46,90],[47,86]],shade(c,46,0,54,0,'#8d9894','#dfe6e2','#76827e'));c.fillStyle='#4b3a22';c.fillRect(41,46,18,4);},
  torch(c){area(c,[[40,20],[43,12],[50,10],[57,12],[60,20],[60,70],[40,70]],shade(c,40,0,60,0,'#6d7875','#cfd8d3','#59635f'));area(c,[[40,70],[60,70],[66,86],[65,96],[35,96],[34,86]],shade(c,34,0,66,0,'#4a5451','#a9b4af','#3f4946'));c.fillStyle='rgba(20,28,26,.4)';for(let i=0;i<6;i++)c.fillRect(40,24+i*4,20,1.4);box(c,46,50,8,13,2,'#8d2f24');disc(c,50,95,14,2.6,'#f1e2a2');},
  tape(c){area(c,[[22,22],[30,14],[64,14],[76,24],[80,40],[80,74],[80,83],[28,84],[20,76],[18,40]],shade(c,0,14,0,84,'#d0a53a','#b8862a','#7f5a1a'));disc(c,48,49,21,21,'#3a4340');disc(c,48,49,16,16,shade(c,34,34,62,64,'#8f9c97','#5a6662'));disc(c,48,49,4,4,'#23292a');c.fillStyle='#e8dca4';c.fillRect(74,75,17,6);c.fillStyle='#2b2a26';for(let i=0;i<5;i++)c.fillRect(76+i*3,75,.9,i%2?2:3.4);c.fillStyle='#8f9c97';c.fillRect(89,74,3,10);},
  pliers(c){const arm=e=>area(c,[[50+e*-5,40],[50+e*8,46],[50+e*20,66],[50+e*24,88],[50+e*20,97],[50+e*14,94],[50+e*10,74],[50,48]],shade(c,50-24,0,50+24,0,'#7a2a20','#b5493a','#6d241b'));arm(1);arm(-1);area(c,[[44,6],[49.4,4],[49.4,40],[41,40],[38,30],[38,18]],shade(c,38,0,50,0,'#6b7673','#c5cec9'));area(c,[[56,6],[50.6,4],[50.6,40],[59,40],[62,30],[62,18]],shade(c,50,0,62,0,'#a9b3ae','#5f6a67'));c.fillStyle='#39423f';for(let i=0;i<6;i++)c.fillRect(46,8+i*3,8,1.2);disc(c,50,39,7,7,'#79857f');disc(c,50,39,3,3,'#d9e0dc');}
};
export const TOOL_IDS=Object.keys(SHAPE);
export const toolShape=(id,x,y,size)=>SHAPE[id].map(([u,v])=>[x+(u-50)*size/100,y+(v-50)*size/100]);
/** The tool itself, middle at x,y. */
export function drawTool(c,id,x,y,size,turn=0){
  at(c,x,y,turn,size/100,()=>{c.translate?.(-50,-50);c.save?.();c.translate?.(2.4,3);area(c,SHAPE[id],'rgba(6,14,10,.40)');c.restore?.();DETAIL[id](c);path(c,SHAPE[id]);c.strokeStyle='rgba(20,18,14,.75)';c.lineWidth=1.3;c.stroke();});
}
const HAND=[[36,97],[30,72],[14,58],[9,46],[16,42],[30,54],[27,24],[33,18],[39,24],[42,46],[45,12],[52,7],[57,13],[57,46],[63,18],[70,14],[75,21],[71,50],[81,34],[88,35],[89,43],[76,70],[70,97]];
export const childHand=(x,y,size)=>HAND.map(([u,v])=>[x+(u-50)*size/100,y+(v-50)*size/100]);
/** An outline gone round with a crayon that was held in a fist. */
export const outline=(c,points,width,color=PURPLE,seed=2)=>crayon(c,[...points,points[0]],color,width,seed);
/** Where things hang on the board, in parts of its width and height, and how large in parts of its height. */
export const PEGS=Object.freeze({pliers:[.112,.35,.54],hammer:[.325,.35,.54],tape:[.565,.27,.37],torch:[.745,.35,.54],driver:[.89,.35,.54],child:[.50,.76,.32]});
export function drawBoard(c,w,h,{hung=[],near=false}={}){
  c.fillStyle=shade(c,0,0,w,h,'#4f6b57','#3f5847','#34493c');c.fillRect(0,0,w,h);wear(c,w,h,160,'rgba(20,34,26,.10)','rgba(190,214,190,.06)');
  c.fillStyle='rgba(12,22,17,.62)';const step=h/17;for(let y=step*.8;y<h-4;y+=step)for(let x=step*.8;x<w-4;x+=step){c.beginPath();c.arc(x,y,step*.085,0,7);c.fill();}
  for(const [id,[u,v,k]] of Object.entries(PEGS)){
    const x=u*w,y=v*h,s=k*h;outline(c,id==='child'?childHand(x,y,s):toolShape(id,x,y,s),max(3,h*.011),'#a87fd0',id.length);
    if(id==='child')scrawl(c,'我的',x+s*.62,y+s*.18,h*.082,'#bf9ade');
    else{c.fillStyle='#b9c2bb';c.fillRect(x-h*.006,y-s*.46,h*.012,h*.030);if(hung.includes(id))drawTool(c,id,x,y,s*.99);}
  }
  if(near)crayon(c,[[w*.63,h*.90],[w*.66,h*.86],[w*.69,h*.91]],'#bf9ade',h*.012,9);
  c.strokeStyle='#5a4128';c.lineWidth=h*.030;c.strokeRect(h*.015,h*.015,w-h*.03,h-h*.03);
}

// ---- wires -----------------------------------------------------------------------------------------------------------
export const WIRES=Object.freeze({purple:['#8a55b4','#c3a0dc'],red:['#b23a2c','#e6907f'],black:['#23262a','#6f777c'],green:['#3f7d4a','#93c79a']});
/** Where the holes and the loose ends are, in parts of the picture. */
export const HOLES=[.29,.43,.57,.71];
/** The open box behind the new switch. on: the wires that hold, in their order; loose: the others, by where their button is.
    ends: x of each loose end, 0 to 1, by name. spark: the hole something jumped at. */
export function drawWires(c,w,h,{on=[],ends={},spark=-1,power=0}={}){
  c.fillStyle='#a49c80';c.fillRect(0,0,w,h);for(let i=0;i<70;i++){c.fillStyle=`rgba(${i%2?'222,214,184':'74,66,46'},.07)`;c.beginPath();c.ellipse(rnd(i)*w,rnd(i*3)*h,w*.09*rnd(i*5),h*.035,rnd(i)*3,0,7);c.fill();}
  c.fillStyle='rgba(30,26,16,.30)';c.fillRect(w*.185,h*.10,w*.65,h*.62);box(c,w*.17,h*.06,w*.66,h*.62,8,'#e0d7ba');box(c,w*.205,h*.12,w*.59,h*.50,5,shade(c,0,h*.1,0,h*.62,'#1f2321','#2f3532'));
  // the rail with four holes, each with its screw
  box(c,w*.225,h*.19,w*.55,h*.20,4,shade(c,0,h*.19,0,h*.39,'#d8cda9','#a99b72'));
  HOLES.forEach((u,i)=>{disc(c,u*w,h*.245,h*.032,h*.032,'#b18a45');c.strokeStyle='#5a4420';c.lineWidth=2.5;c.beginPath();c.moveTo(u*w-h*.02,h*.255);c.lineTo(u*w+h*.02,h*.235);c.stroke();disc(c,u*w,h*.345,h*.030,h*.030,'#141716');pen(c,String(i+1),u*w,h*.158,h*.052,'#e6dcb8',{align:'center'});});
  const wire=(id,points,live)=>{const [tone,light]=WIRES[id];c.lineCap='round';c.lineJoin='round';for(const [width,color] of [[h*.044,'rgba(10,12,10,.45)'],[h*.036,tone],[h*.010,light]]){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);c.bezierCurveTo(...points[1],...points[2],...points[3]);c.stroke();}
    const [x,y]=points[3];if(live)return;c.strokeStyle='#c98b4c';c.lineWidth=h*.007;for(let i=-2;i<3;i++){c.beginPath();c.moveTo(x,y);c.lineTo(x+i*h*.012,y-h*.045);c.stroke();}};
  Object.keys(WIRES).forEach((id,i)=>{const n=on.indexOf(id),x=(ends[id]??(.2+.2*i))*w;if(n<0)wire(id,[[x,h*1.02],[x,h*.93],[x+w*.03*sin(i*2+1),h*.86],[x+w*.012*sin(i*3),h*.795]],false);else wire(id,[[x,h*1.02],[x,h*.80],[HOLES[n]*w,h*.66],[HOLES[n]*w,h*.352]],true);});
  if(spark>=0){const x=HOLES[spark]*w,y=h*.36;halo(c,x,y,h*.30,'rgba(255,236,170,.95)','rgba(255,190,80,0)');c.strokeStyle='#fff6d8';c.lineWidth=3;for(let i=0;i<9;i++){const a=i*.7;c.beginPath();c.moveTo(x+cos(a)*h*.03,y+sin(a)*h*.03);c.lineTo(x+cos(a+.2)*h*(.08+.05*(i%3)),y+sin(a+.2)*h*(.08+.05*(i%3)));c.stroke();}}
  if(power>0){c.globalAlpha=power;halo(c,w*.5,h*.30,w*.42,'rgba(255,226,150,.40)','rgba(255,226,150,0)');c.globalAlpha=1;}
}

// ---- her four sheets ---------------------------------------------------------------------------------------------------
const EDGE={A:[null,.30],B:[.30,.62],C:[.62,.45],D:[.45,null]};
/** One sheet: lined paper from behind, what she drew on it, and the piece of the purple line that belongs to it. */
export function drawSheet(c,w,h,id,{lamp=0}={}){
  aged(c,w,h,'#d8d0b2');c.fillStyle='rgba(96,120,140,.20)';for(let y=h*.09;y<h;y+=h*.062)c.fillRect(0,y,w,1.5);
  const [l,r]=EDGE[id],line=points=>crayon(c,points,PURPLE,w*.034,id.charCodeAt(0)%7+2),wave=(x1,y1,x2,y2,bend)=>Array.from({length:15},(_,i)=>{const t=i/14;return [w*(x1+(x2-x1)*t),h*(y1+(y2-y1)*(t*t*(3-2*t))+bend*sin(t*P*2))];});
  if(id==='A'){
    crayon(c,[[w*.20,h*.94],[w*.36,h*.22]],'#8a6a42',w*.030,3);crayon(c,[[w*.50,h*.94],[w*.42,h*.22]],'#8a6a42',w*.030,4);for(let i=0;i<5;i++)crayon(c,[[w*(.225+i*.03),h*(.84-i*.125)],[w*(.49-i*.012),h*(.84-i*.125)]],'#8a6a42',w*.022,i+5);
    person(c,w*.40,h*.60,h*.155,{coat:'#3f69a0',seed:4});crayon(c,[[w*.53,h*.47],[w*.64,h*.35]],'#3f69a0',w*.034,6);line(wave(.65,.34,1.02,r,.02));
  }else if(id==='B'){
    for(const [x,y,s,tone] of [[.03,.74,.42,'#a8433a'],[.50,.80,.46,'#8d5a34']]){crayon(c,[[w*x,h*y],[w*(x+s/2),h*(y-.13)],[w*(x+s),h*y],[w*x,h*y]],tone,w*.034,3);crayon(c,[[w*(x+.05),h*y],[w*(x+.05),h*.97],[w*(x+s-.05),h*.97],[w*(x+s-.05),h*y]],'#6f7f7a',w*.024,4);crayon(c,round(w*(x+s/2),h*(y+.09),w*.045),'#d9a93c',w*.026,5);}
    const x=w*.27,y=h*.575;crayon(c,round(x,y,w*.085,h*.034),'#2c2a28',w*.034,3);crayon(c,round(x+w*.10,y-h*.030,w*.042,h*.026),'#2c2a28',w*.028,4);crayon(c,[[x+w*.07,y-h*.05],[x+w*.075,y-h*.078]],'#2c2a28',w*.020,5);crayon(c,[[x+w*.125,y-h*.05],[x+w*.135,y-h*.078]],'#2c2a28',w*.020,6);crayon(c,[[x-w*.08,y],[x-w*.15,y-h*.03],[x-w*.13,y-h*.085]],'#2c2a28',w*.022,7);
    line(wave(-.02,l,1.02,r,-.035));crayon(c,round(w*.80,h*.13,w*.075),'#d9a93c',w*.030,8);
  }else if(id==='C'){
    crayon(c,[[0,h*.36],[w*.30,h*.27],[w*.70,h*.27],[w,h*.36]],'#6f8f8a',w*.034,3);crayon(c,[[0,h*.50],[w,h*.50]],'#6f8f8a',w*.040,4);for(let i=0;i<5;i++)crayon(c,[[w*(.10+i*.20),h*(.33-.045*(i>0&&i<4))],[w*(.10+i*.20),h*.49]],'#9db7b2',w*.020,i+5);
    for(const x of [.16,.84])crayon(c,[[w*x,h*.51],[w*x,h*.93]],'#8d8468',w*.034,x*20);for(let i=0;i<3;i++)crayon(c,wave(.04,.90+i*.03,.96,.90+i*.03,.008),'#4f7a94',w*.020,i+2);
    line(wave(-.02,l,1.02,r,.03));
  }else{
    person(c,w*.42,h*.88,h*.115,{coat:'#a8433a',seed:7});crayon(c,[[w*.50,h*.78],[w*.62,h*.58]],'#a8433a',w*.028,6);
    if(lamp>0){c.globalAlpha=lamp;halo(c,w*.64,h*.45,w*.44,'rgba(255,224,130,.95)','rgba(255,214,120,0)');c.globalAlpha=1;}
    crayon(c,[[w*.52,h*.50],[w*.57,h*.40],[w*.71,h*.40],[w*.76,h*.50],[w*.52,h*.50]],lamp>0?'#e0a92c':'#b08a3a',w*.030,4);crayon(c,round(w*.64,h*.525,w*.040,h*.022),lamp>0?'#f2c64a':'#c9a24c',w*.028,5);if(lamp>0)for(let i=0;i<7;i++){const a=.35+i*.41;crayon(c,[[w*(.64+.14*cos(a)),h*(.53+.09*sin(a))],[w*(.64+.24*cos(a)),h*(.53+.155*sin(a))]],'#e0a92c',w*.020,i);}
    line([...wave(-.02,l,.42,.36,-.02),[w*.55,h*.33],[w*.64,h*.39]]);
  }
  c.fillStyle='rgba(60,46,22,.30)';c.fillRect(0,0,1.5,h);c.fillRect(w-1.5,0,1.5,h);
}

// ---- the round table ------------------------------------------------------------------------------------------------------
const FOOD={軟飯:'#efe9d6',碎食:'#b7a06a',一般:'#f3f0e4',稀飯:'#dcd8c0'};
/** Seen from above. turn: how many seats the plate stands on from its right place, whole or in between. */
export function drawTable(c,w,h,{seats,bowls,turn=0,spoonless=''}){
  const x=w/2,y=h/2,R=min(w,h)*.5,n=seats.length,angle=i=>P/2+i*P*2/n;
  c.clearRect(0,0,w,h);disc(c,x+R*.02,y+R*.03,R*.79,R*.79,'rgba(0,0,0,.35)');disc(c,x,y,R*.785,R*.785,'#6e4526');disc(c,x,y,R*.765,R*.765,shade(c,x-R,y-R,x+R,y+R,'#a2443a','#873229'));
  c.strokeStyle='#b9954a';c.lineWidth=R*.010;c.beginPath();c.arc(x,y,R*.725,0,7);c.stroke();
  disc(c,x,y,R*.575,R*.575,'rgba(20,8,6,.45)');disc(c,x,y,R*.555,R*.555,shade(c,x-R*.5,y-R*.5,x+R*.5,y+R*.5,'#9fb5af','#6f8a84'));c.strokeStyle='#cbd8d2';c.lineWidth=R*.008;c.beginPath();c.arc(x,y,R*.545,0,7);c.stroke();disc(c,x,y,R*.085,R*.085,'#b18a45');disc(c,x-R*.015,y-R*.015,R*.050,R*.050,'#d9b56c');
  seats.forEach(([name,eats],i)=>{
    const a=angle(i),blankSeat=!eats;
    // the place at the table, and who sits there
    disc(c,x+cos(a)*R*.655,y+sin(a)*R*.655,R*.052,R*.052,blankSeat?'rgba(240,226,190,.10)':'rgba(240,226,190,.22)');
    const px=x+cos(a)*R*.885,py=y+sin(a)*R*.885,wide=R*(blankSeat?.19:.225),tall=R*.165;box(c,px-wide/2+2,py-tall/2+3,wide,tall,4,'rgba(0,0,0,.4)');box(c,px-wide/2,py-tall/2,wide,tall,4,blankSeat?'#8d7a58':'#e9e0c2');
    if(!blankSeat){pen(c,name,px,py-R*.004,R*.088,'#2c2a24',{align:'center',family:'"Noto Serif TC",serif'});pen(c,eats,px,py+R*.066,R*.062,'#7c2a1c',{align:'center'});}
  });
  bowls.forEach((what,i)=>{
    const a=angle(i+turn),bx=x+cos(a)*R*.385,by=y+sin(a)*R*.385,r=R*.128,lone=i===bowls.length-1;
    disc(c,bx+2,by+4,r*1.03,r*1.03,'rgba(16,28,26,.5)');disc(c,bx,by,r,r,lone?'#e4dfcf':['#c9b99a','#b9c3bb'][i%2]);disc(c,bx,by,r*.80,r*.80,FOOD[what]);
    if(what==='碎食')for(let k=0;k<16;k++)disc(c,bx+r*.6*(rnd(k+i)*2-1)*.9,by+r*.6*(rnd(k*3)*2-1)*.9,r*.08,r*.06,['#7f6a34','#a8743a','#6f7d46'][k%3]);
    else if(what==='稀飯')for(let k=0;k<9;k++)disc(c,bx+r*.55*(rnd(k+4)*2-1),by+r*.55*(rnd(k*3+1)*2-1),r*.10,r*.045,'#f4f1e2',k);
    else for(let k=0;k<22;k++)disc(c,bx+r*.62*(rnd(k+i*7)*2-1)*.85,by+r*.62*(rnd(k*3+i)*2-1)*.85,r*.065,r*.035,k%3?'#fffdf3':'#d5cfb8',k);
    // its word on a slip against the rim; a spoon, or a card where there is none
    box(c,bx-r*.62,by-r*.30,r*1.24,r*.60,3,'rgba(250,246,228,.90)');pen(c,what,bx,by+r*.17,r*.48,'#2c2a24',{align:'center'});
    if(lone)at(c,x+cos(a)*R*.215,y+sin(a)*R*.215,a-P/2+.2,1,()=>{c.fillStyle='rgba(16,28,26,.45)';c.fillRect(-r*.42,-r*.24,r*.88,r*.56);c.fillStyle='#fbf8ec';c.fillRect(-r*.46,-r*.29,r*.88,r*.56);c.fillStyle='rgba(70,66,58,.55)';for(let k=0;k<3;k++)c.fillRect(-r*.36,-r*.16+k*r*.14,r*(.66-.12*k),r*.035);});
    else at(c,bx+cos(a+1.18)*r*1.12,by+sin(a+1.18)*r*1.12,a,1,()=>{disc(c,0,0,r*.20,r*.13,'#e6eae6');c.strokeStyle='#c4ccc7';c.lineWidth=r*.075;c.beginPath();c.moveTo(r*.15,0);c.lineTo(r*.66,0);c.stroke();});
  });
  void spoonless;
}

// ---- cards and the machine that says them ----------------------------------------------------------------------------------
const THING={
  杯子(c){c.fillStyle='#8fa9a4';c.fillRect(30,32,34,44);c.strokeStyle='#8fa9a4';c.lineWidth=6;c.beginPath();c.arc(66,54,12,-1.4,1.4);c.stroke();disc(c,47,32,17,5,'#6b8580');c.fillStyle='rgba(255,255,255,.25)';c.fillRect(35,38,4,32);},
  鑰匙(c){c.strokeStyle='#9c7f3d';c.lineWidth=7;c.beginPath();c.arc(34,44,13,0,7);c.stroke();c.beginPath();c.moveTo(47,46);c.lineTo(80,54);c.moveTo(68,51);c.lineTo(66,63);c.moveTo(77,53);c.lineTo(75,66);c.stroke();},
  鞋子(c){c.fillStyle='#7a4b3a';c.beginPath();c.moveTo(20,42);c.lineTo(42,40);c.quadraticCurveTo(52,56,78,58);c.quadraticCurveTo(84,70,78,72);c.lineTo(20,72);c.fill();c.fillStyle='#3b2a22';c.fillRect(20,70,60,6);c.fillStyle='#e6dcbd';for(let i=0;i<3;i++)c.fillRect(42+i*7,47+i*3.4,8,1.8);}
};
/** A printed card with the brown strip along its foot. name '' is the last one: hers, in crayon, without a word. */
export function drawCard(c,w,h,name){
  aged(c,w,h,name?'#e9e4d2':'#d9d0b0');
  if(name){at(c,w*.5-min(w,h*.8)*.5,h*.04,0,min(w,h*.8)/100,()=>THING[name](c));pen(c,name,w/2,h*.80,h*.125,'#2b2a26',{align:'center',family:'serif'});}
  else{person(c,w*.50,h*.60,h*.215,{coat:'#3f69a0',seed:5});for(let i=0;i<4;i++)crayon(c,[[w*(.18+i*.02),h*(.80+i*.0)],[w*.20,h*.80]],'#d9d0b0',2,i);}
  c.fillStyle='#4a2f22';c.fillRect(0,h*.885,w,h*.075);c.fillStyle='rgba(255,255,255,.10)';c.fillRect(0,h*.90,w,h*.012);c.strokeStyle='#8d8468';c.lineWidth=max(2,w*.012);c.strokeRect(1,1,w-2,h-2);
}
/** The grey reader. card: which one runs, at: 0 before the slot, 1 through it. lamps: how many of the ten are lit. */
export function drawMachine(c,w,h,{card=null,at:run=0,lamps=0,talk=0,strip=[]}={}){
  c.clearRect(0,0,w,h);const top=h*.46;
  if(card!==null){const cw=h*.36,ch=h*.46,x=w*(.02+.60*run);c.save?.();c.beginPath();c.rect(0,0,w,top+h*.035);c.clip?.();c.translate?.(x,h*.045);drawCard(c,cw,ch,card);c.restore?.();}
  c.fillStyle='rgba(0,0,0,.35)';box(c,w*.05,top+h*.02,w*.92,h*.52,14,'rgba(0,0,0,.35)');box(c,w*.03,top,w*.94,h*.52,12,shade(c,0,top,0,h,'#a9aea2','#858b80','#5f665d'));box(c,w*.045,top+h*.018,w*.91,h*.475,9,shade(c,0,top,0,h,'#979d91','#757c71'));wear(c,w,h,0);
  c.fillStyle='#1d2221';c.fillRect(w*.03,top+h*.020,w*.94,h*.022);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(w*.03,top+h*.044,w*.94,h*.005);
  const x=w*.20,y=top+h*.275,r=h*.165;disc(c,x,y,r*1.10,r*1.10,'#59605a');disc(c,x,y,r,r,'#23292a');c.fillStyle=talk>0?`rgba(236,200,130,${.35+.4*talk})`:'#4d5652';for(let i=-4;i<5;i++)for(let j=-4;j<5;j++)if(i*i+j*j<19){c.beginPath();c.arc(x+i*r*.20,y+j*r*.20,r*.055,0,7);c.fill();}
  for(let i=0;i<10;i++){const u=w*(.405+i*.056),v=top+h*.135,on=i<lamps;if(on)halo(c,u,v,h*.075,'rgba(255,190,90,.75)','rgba(255,190,90,0)');disc(c,u,v,h*.024,h*.024,'#3a403b');disc(c,u,v,h*.018,h*.018,on?'#ffd487':'#6a4a2c');}
  if(strip.length){c.fillStyle='#ede6cc';const y0=top+h*.215,tall=h*.225;at(c,w*.66,y0+tall/2,-.008,1,()=>{c.fillStyle='rgba(20,24,20,.3)';c.fillRect(-w*.285+3,-tall/2+3,w*.57,tall);c.fillStyle='#ede6cc';c.fillRect(-w*.285,-tall/2,w*.57,tall);strip.forEach((row,i)=>pen(c,row,0,-tall*.10+i*tall*.38,h*.068,i?'#8d3b30':'#33342c',{align:'center',family:'"Noto Serif TC",serif'}));});}
}

// ---- the tape ----------------------------------------------------------------------------------------------------------------
/** One picture of the camera over the front doors: a row of seats far below, a red bag, a girl who is a few strokes high. */
export function drawFrame(c,w,h,time,{snow=0}={}){
  const seed=[...time].reduce((n,k)=>n*31+k.charCodeAt(0),7)%997,grey=(v,a=1)=>`rgba(${Math.round(v*.86)},${v},${Math.round(v*.93)},${a})`;
  c.fillStyle=shade(c,0,0,0,h,grey(34),grey(62));c.fillRect(0,0,w,h);
  // floor in perspective, a pillar, the desk of the guard far back with nobody at it, the loudspeaker and its lamp
  area(c,[[0,h*.40],[w,h*.34],[w,h],[0,h]],shade(c,0,h*.34,0,h,grey(58),grey(94)));c.strokeStyle=grey(48,.8);c.lineWidth=2;for(let i=-3;i<11;i++){c.beginPath();c.moveTo(w*(.30+i*.075),h*.38);c.lineTo(w*(-.10+i*.20),h);c.stroke();}for(const y of [.44,.52,.63,.79]){c.beginPath();c.moveTo(0,h*(y+.02));c.lineTo(w,h*(y-.02));c.stroke();}
  c.fillStyle=grey(74);c.fillRect(w*.76,0,w*.085,h*.56);c.fillStyle=grey(48);c.fillRect(w*.83,0,w*.018,h*.56);
  box(c,w*.10,h*.285,w*.20,h*.125,2,grey(46));c.fillStyle=grey(80);c.fillRect(w*.095,h*.275,w*.21,h*.016);halo(c,w*.155,h*.255,w*.06,grey(210,.55),grey(210,0));
  const called=['20:20','21:00','22:30'].includes(time);box(c,w*.60,h*.085,w*.080,h*.085,2,grey(96));c.fillStyle=grey(40);for(let i=0;i<4;i++)c.fillRect(w*.608,h*(.098+i*.016),w*.064,h*.006);
  if(called){halo(c,w*.700,h*.127,w*.085,'rgba(255,196,130,.95)','rgba(255,196,130,0)');}disc(c,w*.700,h*.127,w*.012,w*.012,called?'#ffe3b0':grey(60));
  // five seats in a row
  const seat=i=>[w*(.24+i*.135),h*(.665+i*-.006)];c.fillStyle='rgba(8,14,12,.35)';c.beginPath();c.ellipse(w*.52,h*.835,w*.37,h*.045,0,0,7);c.fill();
  c.fillStyle=grey(38);c.fillRect(w*.20,h*.725,w*.66,h*.016);for(const x of [.24,.51,.78])c.fillRect(w*x,h*.73,w*.014,h*.105);
  for(let i=0;i<5;i++){const [x,y]=seat(i);box(c,x-w*.052,y-h*.155,w*.104,h*.135,5,grey(118));box(c,x-w*.056,y,w*.112,h*.052,5,grey(132));c.fillStyle=grey(84);c.fillRect(x-w*.056,y+h*.044,w*.112,h*.010);}
  const [gx,gy]=seat(2),[bx,by]=seat(3),red='#a5564c';
  // the bag: beside her, or alone
  box(c,bx-w*.040,by-h*.088,w*.080,h*.092,6,red);c.strokeStyle='#7c3c35';c.lineWidth=3;c.beginPath();c.arc(bx,by-h*.088,w*.016,P,0);c.stroke();box(c,bx-w*.026,by-h*.052,w*.052,h*.040,3,'#8b463d');
  const hair=grey(26),skin=grey(176),dress=grey(150),leg=grey(160);
  const legs=(swing=0)=>{c.strokeStyle=leg;c.lineWidth=w*.013;c.lineCap='round';for(const e of [-1,1]){const k=swing*e;c.beginPath();c.moveTo(gx+e*w*.013,gy-h*.004);c.lineTo(gx+e*w*.015+w*.006,gy+h*.028);c.lineTo(gx+e*w*.015+w*k*.022,gy+h*.090);c.stroke();disc(c,gx+e*w*.015+w*k*.022+w*.004,gy+h*.094,w*.012,h*.010,grey(52));}};
  const head=(x,y,turn=0)=>at(c,x,y,turn,1,()=>{disc(c,0,0,w*.024,h*.041,skin);c.fillStyle=hair;c.beginPath();c.ellipse(0,-h*.008,w*.027,h*.043,0,P*.98,P*2.02);c.fill();for(const e of [-1,1])disc(c,e*w*.028,h*.006,w*.008,h*.022,hair,e*.3);});
  const body=()=>area(c,[[gx-w*.021,gy-h*.092],[gx+w*.021,gy-h*.092],[gx+w*.034,gy+h*.006],[gx-w*.034,gy+h*.006]],dress);
  const arm=(x1,y1,x2,y2)=>{c.strokeStyle=skin;c.lineWidth=w*.010;c.beginPath();c.moveTo(gx+w*x1,gy+h*y1);c.lineTo(gx+w*x2,gy+h*y2);c.stroke();};
  if(time==='20:20'){legs(.2);body();head(gx+w*.002,gy-h*.138,.10);c.fillStyle=grey(214);c.fillRect(gx-w*.030,gy-h*.030,w*.056,h*.022);arm(-.018,-.07,-.024,-.03);arm(.018,-.07,.016,-.03);disc(c,gx+w*.006,gy-h*.150,w*.016,h*.018,skin);}
  else if(time==='21:00'){legs(.1);body();head(gx,gy-h*.126,-.05);arm(-.018,-.07,-.006,-.045);arm(.018,-.07,.006,-.045);c.strokeStyle='#c9a24c';c.lineWidth=w*.007;c.beginPath();c.moveTo(gx-w*.010,gy-h*.052);c.lineTo(gx+w*.018,gy-h*.034);c.stroke();c.fillStyle=grey(210);for(let i=0;i<5;i++)c.fillRect(gx+w*(-.02+i*.011),gy-h*.006,w*.005,h*.005);}
  else if(time==='22:30'){// lying over two seats, her head on the bag
    c.strokeStyle=leg;c.lineWidth=w*.014;c.lineCap='round';for(const e of [0,1]){c.beginPath();c.moveTo(gx-w*.050,gy-h*(.022+.010*e));c.lineTo(gx-w*.120,gy-h*(.012-.004*e));c.stroke();}
    area(c,[[gx-w*.055,gy-h*.044],[gx+w*.050,gy-h*.066],[gx+w*.056,gy-h*.010],[gx-w*.055,gy]],dress);head(gx+w*.082,gy-h*.082,P/2-.35);arm(.040,-.050,.080,-.036);}
  else if(time==='00:40'){legs(1);body();head(gx,gy-h*.138);arm(-.020,-.07,-.040,-.002);arm(.020,-.07,.040,-.002);}
  else if(time==='01:38'){// from behind: a man in a jacket black with soot, one hand on the bag
    const x=gx+w*.055,y=h*.985;c.fillStyle='rgba(6,10,9,.40)';c.beginPath();c.ellipse(x,y-h*.015,w*.095,h*.030,0,0,7);c.fill();
    c.fillStyle=grey(30);area(c,[[x-w*.052,y-h*.21],[x+w*.050,y-h*.21],[x+w*.046,y],[x+w*.008,y],[x,y-h*.17],[x-w*.012,y],[x-w*.050,y]],grey(30));
    area(c,[[x-w*.062,y-h*.44],[x-w*.030,y-h*.475],[x+w*.030,y-h*.475],[x+w*.064,y-h*.44],[x+w*.060,y-h*.195],[x-w*.058,y-h*.195]],shade(c,x-w*.06,0,x+w*.06,0,'#3a4450','#2c343c','#20272c'));
    for(let i=0;i<26;i++)disc(c,x-w*.05+rnd(i)*w*.10,y-h*(.46-.25*rnd(i*3)),w*.006+w*.012*rnd(i*5),h*.010,'rgba(12,12,12,.35)',i);
    disc(c,x,y-h*.525,w*.028,h*.048,grey(30));disc(c,x,y-h*.488,w*.018,h*.020,grey(120));
    c.strokeStyle='#2c343c';c.lineWidth=w*.028;c.lineCap='round';c.beginPath();c.moveTo(x+w*.052,y-h*.425);c.quadraticCurveTo(x+w*.088,y-h*.40,bx-w*.004,by-h*.112);c.stroke();disc(c,bx+w*.002,by-h*.094,w*.015,h*.016,grey(150));c.beginPath();c.moveTo(x-w*.052,y-h*.425);c.lineTo(x-w*.066,y-h*.24);c.stroke();disc(c,x-w*.067,y-h*.225,w*.012,h*.017,grey(140));
  }
  // the camera's own: lines, dirt, where and when
  for(let y=0;y<h;y+=4){c.fillStyle='rgba(4,10,8,.16)';c.fillRect(0,y,w,1.6);}for(let i=0;i<120;i++){c.fillStyle=`rgba(225,240,232,${.04+.05*rnd(i+seed)})`;c.fillRect(rnd(i*3+seed)*w,rnd(i*7+seed)*h,2+8*rnd(i),1.4);}
  c.fillStyle='rgba(210,230,222,.13)';c.fillRect(0,h*(.18+.6*rnd(seed)),w,h*.022);
  if(snow>0){for(let i=0;i<900*snow;i++){const v=60+Math.floor(180*Math.random());c.fillStyle=`rgba(${v},${v},${v},.8)`;c.fillRect(Math.random()*w,Math.random()*h,3+Math.random()*9,2);}}
  halo(c,w*.5,h*.46,w*.9,'rgba(0,0,0,0)','rgba(0,0,0,.72)');
  pen(c,'CAM 01',w*.045,h*.105,h*.066,'rgba(226,240,230,.85)',{family:'monospace'});pen(c,time,w*.955,h*.945,h*.092,'#f3f7ec',{family:'monospace',align:'right'});
}
/** The cassette and its sticker. torn: the sticker is off, a paler patch is left. */
export function drawCassette(c,w,h,{torn=false}={}){
  box(c,2,2,w-4,h-4,8,shade(c,0,0,0,h,'#2f3533','#1b201f'));c.strokeStyle='#4c5552';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12);box(c,w*.045,h*.14,w*.60,h*.72,3,'#e4dcc0');
  pen(c,'一院大廳',w*.075,h*.47,h*.27,'#26332d',{family:'"Kaiti TC","Noto Serif TC",cursive'});pen(c,'10/12　夜',w*.075,h*.77,h*.23,'#26332d',{family:'"Kaiti TC","Noto Serif TC",cursive'});
  if(torn){c.fillStyle='#4a524f';area(c,[[w*.685,h*.22],[w*.955,h*.16],[w*.945,h*.80],[w*.70,h*.84]],'#3b4341');}
  else at(c,w*.82,h*.50,-.05,1,()=>{c.fillStyle='#c9463a';c.fillRect(-w*.142,-h*.33,w*.284,h*.66);pen(c,'評鑑後',0,-h*.04,h*.225,'#fbeedd',{align:'center'});pen(c,'洗掉',0,h*.215,h*.225,'#fbeedd',{align:'center'});});
}

// ---- the big picture ------------------------------------------------------------------------------------------------------------
/** The middle of each round window on the sheet, in metres from its middle. The sheet is 2 by 1.2. */
export const PICTURE={w:2,h:1.2,r:.045,hook:.075,windows:Object.freeze({
  '8f':[-.80,.385],'7f':[-.44,.290],'6f':[-.24,.195],'5f':[-.62,.100],'4f':[-.26,.005],'3f':[-.80,-.090],'2f':[-.44,-.185],'1f':[-.62,-.280],s5:[.42,.100],s2:[.78,-.185],s1:[.50,-.280],garage:[.02,-.400]})};
export function drawPicture(c,w,h){
  const X=x=>(x/PICTURE.w+.5)*w,Y=y=>(.5-y/PICTURE.h)*h,k=w/PICTURE.w,line=(points,color,width=.012,seed=3)=>crayon(c,points.map(([x,y])=>[X(x),Y(y)]),color,width*k,seed);
  // four sheets, a little apart in tone, with tape where they meet
  for(let i=0;i<4;i++){c.save?.();c.translate?.((i%2)*w/2,(i>>1)*h/2);aged(c,w/2,h/2,['#d9d1b3','#d4ccae','#d6cdac','#dbd3b6'][i]);c.restore?.();}
  c.fillStyle='rgba(60,50,30,.35)';c.fillRect(w/2-1,0,2,h);c.fillRect(0,h/2-1,w,2);for(const [x,y,a] of [[w/2,h*.09,0],[w/2,h*.91,0],[w*.10,h/2,P/2],[w*.90,h/2,P/2],[w/2,h/2,.04],[w*.02,h*.03,-.7],[w*.98,h*.03,.7],[w*.02,h*.97,.7],[w*.98,h*.97,-.7]])at(c,x,y,a,1.1,()=>tape(c,0,0,0));
  // night sky, rubbed on sideways, a moon
  for(let i=0;i<30;i++)line([[-.97+.06*rnd(i),.565-.021*i*.9],[-.95+1.9*(.25+.75*rnd(i*3)),.56-.021*i*.9]],i%3?'#7f93b4':'#9aa9c0',.008,i);
  crayon(c,round(X(.80),Y(.43),.060*k),'#d9a93c',.014*k,4);crayon(c,round(X(.80),Y(.43),.030*k),'#e6bf58',.020*k,5);
  // the houses: the pale wall first, so that the sky ends there
  c.fillStyle='rgba(226,216,184,.92)';c.fillRect(X(-.93),Y(.435),.84*k,(.435+.330)*k);c.fillRect(X(.28),Y(.150),.64*k,(.150+.330)*k);c.fillStyle='rgba(120,104,78,.30)';c.fillRect(X(-.97),Y(-.330),1.94*k,.255*k);
  const house=(x1,x2,top,n,tone,roof)=>{for(let i=0;i<=n;i++)line([[x1,top-i*.095],[x2,top-i*.095+.003]],tone,.010,i+3);for(const x of [x1,x2])line([[x,top],[x+.004,-.330]],tone,.015,x*9+12);line([[x1-.035,top],[(x1+x2)/2,top+.075],[x2+.035,top],[x1-.035,top]],roof,.017,7);for(let i=0;i<9;i++)line([[x1+(x2-x1)*(.07+i*.10),top+.006],[x1+(x2-x1)*(.16+i*.085),top+.010+.055*(1-abs(i-4)/4.4)]],roof,.013,i);};
  house(-.93,-.09,.435,8,'#4f6a86','#a8433a');house(.28,.92,.150,5,'#5a7d62','#8d5a34');
  // small square windows, never lit, wherever there is no round one
  const taken=Object.values(PICTURE.windows);const free=(x,y)=>taken.every(([u,v])=>Math.hypot(u-x,v-y)>.088&&!(abs(u-x)<.075&&y<v&&y>v-.24));
  for(let f=0;f<8;f++)for(let i=0;i<8;i++){const x=-.865+i*.0985,y=.387-f*.095;if(free(x,y))line([[x-.018,y-.022],[x-.018,y+.022],[x+.018,y+.022],[x+.018,y-.022],[x-.018,y-.022]],'#7d8a92',.006,f+i);}
  for(let f=0;f<5;f++)for(let i=0;i<6;i++){const x=.345+i*.102,y=.102-f*.095;if(free(x,y))line([[x-.018,y-.022],[x-.018,y+.022],[x+.018,y+.022],[x+.018,y-.022],[x-.018,y-.022]],'#7d8a92',.006,f+i);}
  // the bridge between them, two on it
  line([[-.09,.015],[.095,.052],[.28,.015]],'#6f8f8a',.013,4);line([[-.09,-.045],[.28,-.045]],'#6f8f8a',.017,5);for(let i=0;i<6;i++)line([[-.05+i*.058,-.040],[-.05+i*.058,.030]],'#9db7b2',.007,i);
  person(c,X(.075),Y(-.030),.030*k,{coat:'#3f69a0',seed:3});person(c,X(.135),Y(-.032),.020*k,{coat:'#a8433a',seed:5});
  // earth, grass, the garage under it with its car
  line([[-.97,-.330],[.97,-.326]],'#5b4330',.016,6);for(let i=0;i<34;i++)line([[-.95+i*.057,-.326],[-.945+i*.057+.01*sin(i),-.300]],'#6a8a4c',.007,i);
  line([[-.30,-.340],[-.30,-.480],[.34,-.480],[.34,-.340]],'#7a6a54',.013,8);line([[-.24,-.462],[-.24,-.425],[-.205,-.425],[-.19,-.395],[-.125,-.395],[-.11,-.425],[-.075,-.425],[-.075,-.462],[-.24,-.462]],'#a8433a',.010,9);for(const x of [-.205,-.110])crayon(c,round(X(x),Y(-.465),.016*k),'#2c2a28',.010*k,3);
  // round each window a ring, gone over many times
  for(const [id,[x,y]] of Object.entries(PICTURE.windows)){c.fillStyle='#8f866a';c.beginPath();c.arc(X(x),Y(y),PICTURE.r*k,0,7);c.fill();halo(c,X(x),Y(y),PICTURE.r*k,'rgba(40,34,22,.10)','rgba(40,34,22,.45)');crayon(c,round(X(x),Y(y),(PICTURE.r+.006)*k),id==='6f'?'#6b6f74':'#b07a2c',.012*k,id.charCodeAt(0));}
  scrawl(c,'整棟樓都會亮',X(-.36),Y(.500),.105*k,'#6d3f8f');
}
