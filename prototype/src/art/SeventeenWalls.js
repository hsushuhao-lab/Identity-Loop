// SeventeenWalls.js - the seven things number seventeen left, one to a floor, low on the walls people pass.
// Paper and pencil only: nothing here has a body, so nothing stands in anybody's way. What they say is in
// story/Xiaoman.js; the places were measured to be bare plaster (scripts/test-seventeen.mjs keeps it so).
import {Fitted,aged,pen,written} from './FittedPieces.js';
import {TRACES,XIAOMAN} from '../story/Xiaoman.js';

export const TRACE_TYPE='x17_trace';
const at=(x,y,z,yaw,w,h)=>Object.freeze({x,y,z,yaw,w,h});
export const TRACE_PLACES=Object.freeze({
  ticket:at(4.75,1.25,7.8,Math.PI,.50,.60),
  photo:at(-.205,1.20,2.08,-Math.PI/2,.42,.52),
  game:at(2.3,.92,9.89,Math.PI,.60,.44),
  paging:at(-.121,1.25,3.3,-Math.PI/2,.40,.56),
  height:at(69.4,.95,1.8,Math.PI,.30,1.00),
  plate:at(-6.285,.98,-15.2,Math.PI/2,.62,.40),
  bridge:at(28.9,.62,2.9,Math.PI/2,.56,.40)
});

const wob=(i,k)=>Math.sin(i*12.9898+k*78.233)*43758.5453%1;
/** A wax crayon line: several passes that never quite meet, on the tooth of the paper. */
export function crayon(c,points,color,width=7,seed=1){
  c.save?.();c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;
  for(let pass=0;pass<3;pass++){
    c.globalAlpha=.42;c.lineWidth=width*(.75+.25*pass);c.beginPath();
    points.forEach(([x,y],i)=>{const dx=wob(i+pass*7,seed)*width*.5,dy=wob(i+pass*5,seed+3)*width*.5;if(i)c.lineTo(x+dx,y+dy);else c.moveTo(x+dx,y+dy);});
    c.stroke();
  }
  c.globalAlpha=1;c.restore?.();
}
export const round=(x,y,rx,ry=rx,n=18,a0=0,a1=Math.PI*2)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [x+Math.cos(a)*rx,y+Math.sin(a)*ry];});
export const scrawl=(c,text,x,y,size,color='#1d1a17')=>{c.save?.();c.translate?.(x,y);c.rotate?.(-.035);pen(c,text,0,0,size,color,{family:'cursive',weight:'bold'});c.restore?.();};
export function person(c,x,y,s,{coat='#7fa3b8',seed=1,seated=false,face=true,long=0}={}){
  crayon(c,round(x,y-1.5*s,.42*s,.46*s),'#6b4a35',s*.10,seed);
  if(face){crayon(c,[[x-.15*s,y-1.55*s],[x-.14*s,y-1.50*s]],'#2c2a28',s*.09,seed);crayon(c,[[x+.15*s,y-1.55*s],[x+.16*s,y-1.50*s]],'#2c2a28',s*.09,seed);crayon(c,round(x,y-1.42*s,.16*s,.12*s,8,.2,Math.PI-.2),'#b4423a',s*.07,seed);}
  crayon(c,round(x,y-1.9*s,.36*s,.14*s,10,Math.PI,Math.PI*2),'#2c2a28',s*.13,seed+1);
  crayon(c,[[x-.36*s,y-1*s],[x+.36*s,y-1*s],[x+(.5+long)*s,y],[x-(.5+long)*s,y],[x-.36*s,y-1*s]],coat,s*.12,seed+2);
  crayon(c,[[x-.36*s,y-.9*s],[x-.8*s,y-.4*s]],coat,s*.12,seed+3);crayon(c,[[x+.36*s,y-.9*s],[x+.8*s,y-.4*s]],coat,s*.12,seed+4);
  if(!seated)for(const d of [-.2,.2])crayon(c,[[x+d*s,y],[x+d*1.3*s,y+.62*s]],'#4b5566',s*.12,seed+5+d);
}
export const tape=(c,x,y,turn=0)=>{c.save?.();c.translate?.(x,y);c.rotate?.(turn);c.fillStyle='rgba(214,201,150,.78)';c.fillRect(-38,-13,76,26);c.restore?.();};

const PAINT={
  ticket(c,w,h){
    aged(c,w,h,'#5c6f66');c.fillStyle='#31443d';c.fillRect(0,0,w,92);pen(c,'過號未領',w/2,64,50,'#e6dfc4',{align:'center'});
    for(let r=0;r<2;r++)for(let i=0;i<4;i++){
      const x=74+i*122,y=170+r*250;c.strokeStyle='#cfc49c';c.lineWidth=7;c.beginPath();c.arc(x,y,13,0,Math.PI);c.stroke();
      c.fillStyle='rgba(20,30,26,.35)';c.fillRect(x-34,y+20,68,92);
      if(r===1&&i===2){c.save?.();c.translate?.(x,y+12);c.rotate?.(.07);c.fillStyle='#efe6c8';c.fillRect(-52,0,104,140);c.fillStyle='#a63a2c';c.fillRect(-52,0,104,26);pen(c,'017',0,98,56,'#2b2a26',{align:'center',family:'monospace'});c.restore?.();}
    }
  },
  photo(c,w,h){
    aged(c,w,h,'#8d7450');c.save?.();c.translate?.(w/2,h/2);c.rotate?.(-.04);
    c.fillStyle='#ece5cf';c.fillRect(-190,-236,380,470);c.fillStyle='#93a3a0';c.fillRect(-166,-212,332,360);
    c.fillStyle='#6f7f7d';c.fillRect(-166,40,332,108);
    // The man in blue; whoever held the camera shook, and his face ran.
    c.fillStyle='#2f4a68';c.fillRect(-72,-30,144,178);
    for(let i=0;i<16;i++){c.fillStyle=`rgba(${172-i*3},${132-i*3},${104-i*2},.16)`;c.beginPath();c.ellipse(-34+i*4.6,-72+Math.sin(i)*5,37,45,0,0,7);c.fill();}
    c.fillStyle='#d9d4c0';c.fillRect(24,6,34,26);c.fillStyle='#c9b36a';c.fillRect(33,-12,8,26);c.beginPath();c.arc(37,-14,8,0,7);c.fill();
    // On his shoulders, quite sharp.
    c.fillStyle='#a8433a';c.fillRect(-38,-168,76,62);c.fillStyle='#c79a78';c.beginPath();c.arc(0,-184,25,0,7);c.fill();c.fillStyle='#20191a';c.beginPath();c.arc(0,-194,26,Math.PI,0);c.fill();c.fillRect(-26,-195,9,24);c.fillRect(17,-195,9,24);
    c.fillStyle='#2b2220';c.fillRect(-11,-184,5,4);c.fillRect(6,-184,5,4);
    c.restore?.();c.fillStyle='#b23a2e';c.beginPath();c.arc(w/2+4,34,12,0,7);c.fill();
  },
  game(c,w,h){
    aged(c,w,h,'#c6bd9d');tape(c,54,22,-.5);tape(c,w-54,22,.5);
    ['#4f7693','#4f7693','#4f7693','#4f7693'].forEach((coat,i)=>{
      const x=104+i*150;person(c,x,300,82,{coat,seed:i+2,long:.12});
      if(i===1)for(let k=0;k<11;k++)crayon(c,[[x-62,392+k*5],[x+62,386+k*5+wob(k,2)*7]],'#1c1b1a',11,k+4);
      else{for(let k=0;k<3;k++)crayon(c,[[x-46+k*36,396],[x-26+k*36,410],[x-44+k*36,424]],'#5d5a52',6,k+i*3);crayon(c,round(x+62,350,15),'#b4423a',7,i+9);}
    });
  },
  paging(c,w,h){
    aged(c,w,h,'#a89f80');c.fillStyle='#8a8d84';c.fillRect(w/2-70,0,140,34);
    pen(c,'尋人廣播紀錄',w/2,88,46,'#14211d',{align:'center'});
    for(let i=0;i<7;i++){c.fillStyle='rgba(20,33,29,.6)';c.fillRect(34,130+i*62,w-68,2);}
    [['20:20','不詳男之家屬'],['21:00','同上'],['22:30','同上']].forEach(([t,s],i)=>{pen(c,t,40,178+i*62,34,'#16232d');pen(c,s,142,178+i*62,34,'#16232d');pen(c,'無',w-66,178+i*62,34,'#7a1f12');});
    c.save?.();c.translate?.(w-120,400);c.rotate?.(-.12);c.strokeStyle='#a03a2c';c.lineWidth=5;c.strokeRect(-78,-34,156,62);pen(c,'結　案',0,12,36,'#a03a2c',{align:'center'});c.restore?.();
    scrawl(c,'我一直坐在那裡。',36,548,42);
  },
  height(c,w,h){
    aged(c,w,h,'#a39a7b');
    for(let i=0;i<=20;i++){c.fillStyle='#38332a';c.fillRect(0,h-20-i*(h-60)/20,i%5?26:52,i%5?2:4);}
    [[.30,'四歲'],[.46,'五歲'],[.60,'六歲'],[.75,'七歲']].forEach(([u,t],i)=>{const y=h*(1-u);crayon(c,[[60,y],[w-20,y-3]],'#1d1a17',8,i+3);scrawl(c,t,w-118,y-16,42);});
    const y=h*.25;scrawl(c,XIAOMAN.full,66,y-64,56);
    c.setLineDash?.([8,12]);c.strokeStyle='rgba(74,70,64,.35)';c.lineWidth=3;c.beginPath();c.moveTo(60,h*.12);c.lineTo(w-20,h*.12);c.stroke();c.setLineDash?.([]);
  },
  plate(c,w,h){
    c.fillStyle='#8f8a70';c.fillRect(0,0,w,h);for(let i=0;i<26;i++){c.fillStyle=`rgba(196,184,150,${.05+.02*(i%3)})`;c.beginPath();c.ellipse(w*.5+wob(i,1)*150,h*.42+wob(i,2)*70,130,60,0,0,7);c.fill();}
    for(const [x,y,t] of [[120,130,-.2],[w-130,120,.25]]){c.save?.();c.translate?.(x,y);c.rotate?.(t);c.fillStyle='rgba(48,34,22,.55)';c.beginPath();c.ellipse(0,16,22,25,0,0,7);c.fill();for(const [dx,a] of [[-16,-.34],[-5,-.1],[6,.1],[16,.32]]){c.save?.();c.translate?.(dx,-8);c.rotate?.(a);c.fillRect(-5,-32,10,34);c.restore?.();}c.restore?.();}
    scrawl(c,'爸爸的名字　遠　遠　遠',60,262,54);scrawl(c,'有名字，那天為什麼不叫？',70,352,44,'#3a352c');
  },
  bridge(c,w,h){
    aged(c,w,h,'#cfc7a9');tape(c,60,20,-.4);tape(c,w-60,20,.4);
    crayon(c,[[20,372],[w-20,366]],'#6f8f8a',8,3);crayon(c,[[20,120],[w-20,116]],'#6f8f8a',6,4);for(let i=0;i<6;i++)crayon(c,[[50+i*112,120],[50+i*112,368]],'#9db7b2',4,i+5);
    person(c,430,330,74,{coat:'#8fa9bd',seed:4,seated:true});crayon(c,round(400,352,34),'#35383a',7,6);crayon(c,round(476,356,22),'#35383a',6,7);crayon(c,[[356,232],[352,344],[470,344]],'#35383a',7,8);
    person(c,236,320,86,{coat:'#c9c4b4',seed:9,face:false,long:.15});
    scrawl(c,'十分鐘',36,92,50);
  }
};

export function hangTraces(zone,zoneId){
  const here=TRACES.filter(trace=>trace.zone===zoneId);if(!here.length||!zone?.zoneGroup||!zone.interactables)return [];
  const k=new Fitted(zone,{name:'SeventeenWalls'});
  const hung=here.map(({id,title,label})=>{
    const {x,y,z,yaw,w,h}=TRACE_PLACES[id],scale=id==='height'?1020:1070;
    return k.sheet(written(Math.round(w*scale),Math.round(h*scale),PAINT[id]),w,h,x+Math.sin(yaw)*.006,y,z+Math.cos(yaw)*.006,yaw,{name:'Seventeen_'+id,data:{type:TRACE_TYPE,id:'X17_'+id,traceId:id,label,documentTitle:title}});
  });
  k.done();return hung;
}
