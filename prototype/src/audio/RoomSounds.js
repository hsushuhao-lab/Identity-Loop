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
export const lampSound=(sound,point,on)=>play(sound,point,1.2,(ctx,out,t)=>{hiss(ctx,out,t,.02,.06,1700,2);if(on){for(const d of [.05,.16,.31])hiss(ctx,out,t+d,.03,.02,5200,2);tone(ctx,out,t+.35,.7,.008,120,'sawtooth');}});
export const flutter=(sound,point)=>play(sound,point,.6,(ctx,out,t)=>{for(let i=0;i<9;i++)hiss(ctx,out,t+i*.045,.03,.010,700+60*(i%3),1.5);});

// ---- what the rooms do by themselves (RoomMoments.js) ------------------------------------------------
/** Something heavy on runners: it rolls for `long` seconds and stops with a knock. */
export const slideSound=(sound,point,long=1.6)=>play(sound,point,long+.6,(ctx,out,t)=>{hiss(ctx,out,t,long,.030,420,1.1);hiss(ctx,out,t,long,.010,2200,2);tone(ctx,out,t+long,.12,.07,92,'sine',55);hiss(ctx,out,t+long,.05,.05,900,1);});
/** Knuckles on glass or wood, one for each time given. */
export const knockSound=(sound,point,times=[0,.55,1.1,1.65],hz=190)=>play(sound,point,times.at(-1)+.6,(ctx,out,t)=>{for(const at of times){tone(ctx,out,t+at,.16,.13,hz,'sine',hz*.62);hiss(ctx,out,t+at,.035,.07,1300,1.2);}});
export const ballSound=(sound,point,times=[0,.42,.74,.98,1.15])=>play(sound,point,times.at(-1)+3,(ctx,out,t)=>{times.forEach((at,i)=>{const k=1/(1+i*.6);tone(ctx,out,t+at,.14,.10*k,130,'sine',70);hiss(ctx,out,t+at,.03,.05*k,700,1);});hiss(ctx,out,t+times.at(-1),2.4,.008,300,1);});
export const clickSound=(sound,point)=>play(sound,point,.5,(ctx,out,t)=>{hiss(ctx,out,t,.02,.07,2400,2);hiss(ctx,out,t+.07,.02,.04,1500,2);});
/** A monitor counting. */
export const beatSound=(sound,point,times)=>play(sound,point,times.at(-1)+.6,(ctx,out,t)=>{for(const at of times)tone(ctx,out,t+at,.10,.030,960,'square');});
export const bellSound=(sound,point,hz=880,long=3.2)=>play(sound,point,long+.2,(ctx,out,t)=>{hiss(ctx,out,t,.02,.03,4000,2);tone(ctx,out,t,long,.05,hz);tone(ctx,out,t,long*.6,.020,hz*2.76);tone(ctx,out,t,long*.3,.010,hz*5.4);});
/** A pump that breathes for somebody: air drawn in through a hose, a clack at the turn, and let out again. */
export const lungSound=(sound,point,times)=>play(sound,point,times.at(-1)+3,(ctx,out,t)=>{for(const at of times){const i=hiss(ctx,out,t+at,1.15,.050,310,1.3);i.frequency.linearRampToValueAtTime(520,t+at+1.1);tone(ctx,out,t+at+1.18,.10,.06,104,'sine',70);const o=hiss(ctx,out,t+at+1.3,1.1,.038,430,1.1);o.frequency.linearRampToValueAtTime(230,t+at+2.3);tone(ctx,out,t+at+2.42,.08,.04,88,'sine',60);}});
/** Two leaves on a rail with a motor over them. */
export const glideSound=(sound,point,open=true)=>play(sound,point,1.6,(ctx,out,t)=>{tone(ctx,out,t,.75,.030,open?96:120,'triangle',open?132:88);hiss(ctx,out,t+.04,.70,.020,640,1.1);tone(ctx,out,t+.78,.12,.05,84,'sine',58);});
export const motorSound=(sound,point,long=3)=>play(sound,point,long+.6,(ctx,out,t)=>{const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(36,t);o.frequency.linearRampToValueAtTime(92,t+long*.3);o.frequency.linearRampToValueAtTime(30,t+long);f.type='lowpass';f.frequency.value=340;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.05,t+.3);g.gain.setValueAtTime(.05,t+long*.6);g.gain.exponentialRampToValueAtTime(.0001,t+long);o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+long+.05);hiss(ctx,out,t,long,.010,900,1);});
export const spraySound=(sound,point,long=4)=>play(sound,point,long+.6,(ctx,out,t)=>{hiss(ctx,out,t,.10,.05,600,1);hiss(ctx,out,t+.12,long,.045,5200,.5);for(let i=0;i<Math.floor(long*4);i++)hiss(ctx,out,t+.2+i*.25,.08,.02,3000,1.4);});
export const pagesSound=(sound,point,n=6)=>play(sound,point,2.6,(ctx,out,t)=>{tone(ctx,out,t,.10,.05,120,'sine',80);for(let i=0;i<n;i++)hiss(ctx,out,t+.35+i*.24,.15,.022,2800+300*(i%3),.9);});
export const staticSound=(sound,point,long=2.4)=>play(sound,point,long+.4,(ctx,out,t)=>{hiss(ctx,out,t,.03,.06,1500,2);hiss(ctx,out,t+.05,long,.020,3600,.4);tone(ctx,out,t+.05,long,.004,15000);});
export const keysSound=(sound,point,times=[0,.9,1.5,2.1],notes=[392,440,466,392])=>play(sound,point,times.at(-1)+2,(ctx,out,t)=>times.forEach((at,i)=>{tone(ctx,out,t+at,1.4,.05,notes[i%notes.length],'triangle');tone(ctx,out,t+at,.6,.015,notes[i%notes.length]*2);hiss(ctx,out,t+at,.02,.02,900,1);}));
export const typeSound=(sound,point,times=[0,.55,1.1,1.65])=>play(sound,point,times.at(-1)+.8,(ctx,out,t)=>times.forEach(at=>{hiss(ctx,out,t+at,.025,.09,2600,2);tone(ctx,out,t+at+.01,.05,.05,240,'square');hiss(ctx,out,t+at+.16,.02,.03,1200,2);}));
/** His whistle, one long and one short, from where it is. far: behind floors, only the low part of it is left. */
export const signalSound=(sound,point,level=1,far=false)=>play(sound,point,1.6,(ctx,out,t)=>{const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=far?620:2600;f.connect(out);let at=t;for(const long of [.58,.17]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(703,at);o.frequency.linearRampToValueAtTime(733,at+.064);o.frequency.linearRampToValueAtTime(698,at+long);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(.075*level,at+.036);g.gain.linearRampToValueAtTime(.05*level,at+long-.05);g.gain.linearRampToValueAtTime(.0001,at+long);o.connect(g);g.connect(f);o.start(at);o.stop(at+long+.02);at+=long+.17;}if(!far)hiss(ctx,f,t,.95,.012*level,900,.7);});
