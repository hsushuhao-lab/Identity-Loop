// WingWindows.js - windows of the added rooms: a real frame, mullions, sill and a deep reveal. What lies behind is that
// of the place where it hangs (SiteView.js).
import {nightGlass} from './SiteView.js';

const sash=(w,h=1.0,wood=0x6d5a40)=>s=>{
  const n=Math.max(2,Math.round(w/.75));
  for(let i=0;i<=n;i++)s.box(-w/2+i*w/n,1.75,0,.05,h+.08,.06,wood);
  for(const y of [1.75-h/2,1.75,1.75+h/2])s.box(0,y,0,w+.05,.05,.06,wood);
  s.box(0,1.75-h/2-.05,.07,w+.16,.04,.17,0x8a7a58);
};
/** On a wall that looks to yaw; y is the middle of the pane. */
export const nightWindow=(w,wide,tall,x,z,yaw,_seed,_lit,y=1.75)=>{
  // Glass, not a picture: the bars across it hide nothing anybody has to read.
  w.paper(nightGlass(),wide,tall,x,y,z,yaw,{glow:true,name:'Wing_Night'}).material.transparent=true;
  w.put(`sash-${wide}-${tall}`,sash(wide,tall),x+Math.sin(yaw)*.025,z+Math.cos(yaw)*.025,yaw,{solid:false,y:y-1.75});
};
