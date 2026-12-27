// WingWindows.js - windows of the added rooms: a real frame, mullions, sill and a deep reveal, before a printed night.
import {printed} from './WingKit.js';

const nightView=(seed,lit)=>printed(512,256,c=>{
  const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#0c1a26');g.addColorStop(.62,'#1c3440');g.addColorStop(1,'#0a1213');
  c.fillStyle=g;c.fillRect(0,0,512,256);
  for(let i=0;i<40;i++){c.fillStyle='#b9cfd044';c.fillRect(i*97%512,(i*53+seed*7)%110,2,2);}
  for(const [y,k,tone] of [[132,26,'#122630'],[166,18,'#0b1a1f'],[196,12,'#060f10']]){
    c.fillStyle=tone;c.beginPath();c.moveTo(0,256);
    for(let x=0;x<=512;x+=8)c.lineTo(x,y+k*Math.sin(x*.013+seed+y)+k*.4*Math.sin(x*.041+seed));
    c.lineTo(512,256);c.fill();
  }
  if(lit){
    c.fillStyle='#070d0e';c.fillRect(300,104,150,152);
    for(let j=0;j<6;j++)for(let i=0;i<6;i++){c.fillStyle=(i*7+j*5+seed)%9===0?'#e9b765':'#152326';c.fillRect(310+i*23,114+j*23,14,14);}
  }
});
const sash=(w,h=1.0,wood=0x6d5a40)=>s=>{
  const n=Math.max(2,Math.round(w/.75));
  for(let i=0;i<=n;i++)s.box(-w/2+i*w/n,1.75,0,.05,h+.08,.06,wood);
  for(const y of [1.75-h/2,1.75,1.75+h/2])s.box(0,y,0,w+.05,.05,.06,wood);
  s.box(0,1.75-h/2-.05,.07,w+.16,.04,.17,0x8a7a58);
};
/** On a wall that looks to yaw; y is the middle of the pane. */
export const nightWindow=(w,wide,tall,x,z,yaw,seed,lit,y=1.75)=>{
  // Glass, not a picture: the bars across it hide nothing anybody has to read.
  w.paper(nightView(seed,lit),wide,tall,x,y,z,yaw,{glow:true,name:'Wing_Night'}).material.transparent=true;
  w.put(`sash-${wide}-${tall}`,sash(wide,tall),x+Math.sin(yaw)*.025,z+Math.cos(yaw)*.025,yaw,{solid:false,y:y-1.75});
};
