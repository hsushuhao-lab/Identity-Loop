// Small sounds of the rooms: water into paper, legs on lino, a tuning fork, a machine that
// is switched on at night. Each is a few nodes, heard from where it is when a point is given.
const ready=sound=>sound?.isAudioReady?.()&&sound.ctx;
const noises=new WeakMap();
function noise(ctx){
  if(!noises.has(ctx)){const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);let s=7;for(let i=0;i<d.length;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;d[i]=s/2147483648-1;}noises.set(ctx,b);}
  return noises.get(ctx);
}
function hiss(ctx,out,at,long,level,hz,q=.8,type='bandpass',from=0){
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=noise(ctx);src.loop=true;f.type=type;f.frequency.setValueAtTime(hz,at);f.Q.value=q;
  g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(level,at+Math.min(.04,long*.3));g.gain.exponentialRampToValueAtTime(.0001,at+long);
  src.connect(f);f.connect(g);g.connect(out);src.start(at,from%2);src.stop(at+long+.02);return f;
}
function tone(ctx,out,at,long,level,hz,type='sine',to=0){
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(hz,at);if(to)o.frequency.exponentialRampToValueAtTime(to,at+long);
  g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(level,at+.006);g.gain.exponentialRampToValueAtTime(.0001,at+long);o.connect(g);g.connect(out);o.start(at);o.stop(at+long+.02);
}
const play=(sound,point,long,make)=>{const ctx=ready(sound);if(!ctx)return false;try{make(ctx,point?sound.incidentBus(point,long):sound.destinationNode,ctx.currentTime);return true;}catch{return false;}};

/** Water into a cone of paper: the note climbs as it fills. The tank gulps. */
export const waterSound=(sound,point,{alone=false}={})=>play(sound,point,3,(ctx,out,t)=>{
  const k=alone?1.5:1;if(!alone){hiss(ctx,out,t,.07,.03,2600,2);hiss(ctx,out,t+.09,.05,.02,3400,2);}
  const f=hiss(ctx,out,t+.22,1.35*k,alone?.05:.036,900,2.4);f.frequency.exponentialRampToValueAtTime(alone?1000:2300,t+.22+1.35*k);hiss(ctx,out,t+.22,1.3*k,.016,4200,.7);
  for(const [d,h] of [[1.75*k,170],[1.95*k,205],[2.2*k,150]])tone(ctx,out,t+d,.16,.05,h,'sine',h*1.9);
});
/** Coins through the slot, the spiral turning, a can falling into the tray. */
export const vendSound=(sound,point)=>play(sound,point,3,(ctx,out,t)=>{
  for(const [d,h] of [[0,2350],[.10,1980],[.17,2610],[.42,2200],[.50,1870]])tone(ctx,out,t+d,.11,.022,h);
  hiss(ctx,out,t+.7,.62,.014,260,1.2,'lowpass');tone(ctx,out,t+.7,.6,.012,96,'triangle');
  hiss(ctx,out,t+1.34,.07,.11,420,.9,'lowpass');tone(ctx,out,t+1.34,.16,.10,118,'sine',62);tone(ctx,out,t+1.47,.09,.035,610);hiss(ctx,out,t+1.55,.30,.012,1800,2);
});
/** Many small hard feet. n: how many of them. */
export const skitter=(sound,point,n=1)=>play(sound,point,1.5,(ctx,out,t)=>{
  const ticks=Math.min(64,14+n*8);for(let i=0;i<ticks;i++){const at=t+1.15*(i/ticks)+.012*Math.sin(i*7);hiss(ctx,out,at,.013,.022*(1-i/ticks*.6),3600+900*Math.sin(i*3),3,'bandpass',i*.137);}
  hiss(ctx,out,t,.9,.006*Math.min(3,n),5200,.6);
});
export const forkSound=(sound,point)=>play(sound,point,4,(ctx,out,t)=>{hiss(ctx,out,t,.03,.05,3000,1);tone(ctx,out,t,3.6,.05,512);tone(ctx,out,t,2.0,.012,1024);tone(ctx,out,t,.5,.012,3200);});
export const barsSound=(sound,point)=>play(sound,point,2,(ctx,out,t)=>{for(const [d,h] of [[0,784],[.22,659],[.44,523],[.95,622]]){tone(ctx,out,t+d,.5,.05,h);tone(ctx,out,t+d,.18,.018,h*2.76);}});
export const chairSound=(sound,point)=>play(sound,point,2.4,(ctx,out,t)=>{const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(48,t);o.frequency.linearRampToValueAtTime(61,t+.25);f.type='lowpass';f.frequency.value=260;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.09,t+.12);g.gain.setValueAtTime(.08,t+1.5);g.gain.exponentialRampToValueAtTime(.0001,t+1.8);o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+1.85);hiss(ctx,out,t+1.75,.12,.05,420,1);});
export const ecgSound=(sound,point)=>play(sound,point,3,(ctx,out,t)=>{tone(ctx,out,t,.09,.03,1250,'square');hiss(ctx,out,t+.2,2.3,.012,2400,3);for(let i=0;i<3;i++)tone(ctx,out,t+.45+i*.82,.06,.022,980,'square');});
export const lampSound=(sound,point,on)=>play(sound,point,1.2,(ctx,out,t)=>{hiss(ctx,out,t,.02,.06,1700,2);if(on){for(const d of [.05,.16,.31])hiss(ctx,out,t+d,.03,.02,5200,2);tone(ctx,out,t+.35,.7,.008,120,'sawtooth');}});
export const flutter=(sound,point)=>play(sound,point,.6,(ctx,out,t)=>{for(let i=0;i<9;i++)hiss(ctx,out,t+i*.045,.03,.010,700+60*(i%3),1.5);});
