// Synthesised sound for the knife stalker: his shoes, the blade along the
// wall, the player's own pulse and the chase score. Everything is scheduled
// from the frame loop in short pieces, so a paused game falls silent by itself.
// `where` is {distance, pan}: metres to him and -1 (left) .. 1 (right).

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const OSTINATO=[55,55,58.27,55,51.91,55,58.27,61.74];

export class StalkerAudio{
  constructor(sound){
    this.sound=sound;
    this.noiseBuffer=null;
    this.noiseContext=null;
    this.drone=null;
    this.beatIn=0;
    this.beat=0;
    this.heartIn=0;
  }

  get ctx(){return this.sound?.ctx||null;}

  ready(){
    return !!this.sound?.isAudioReady?.()&&!globalThis.document?.hidden&&!!this.sound.destinationNode;
  }

  noise(){
    const ctx=this.ctx;
    if(this.noiseContext!==ctx||!this.noiseBuffer){
      const rate=ctx.sampleRate||24000,buffer=ctx.createBuffer(1,rate,rate),data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      this.noiseBuffer=buffer;this.noiseContext=ctx;
    }
    return this.noiseBuffer;
  }

  /** A short-lived bus placed at a distance and to one side. Returns {input, close}. */
  bus(where,seconds){
    const ctx=this.ctx,input=ctx.createGain(),nodes=[input];
    let tail=input;
    if(where){
      const d=Math.max(0,where.distance||0);
      input.gain.value=1/(1+Math.pow(d/3.2,1.35));
      if(ctx.createBiquadFilter){
        const muffle=ctx.createBiquadFilter();muffle.type='lowpass';muffle.frequency.value=clamp(7200/(1+d/5),700,7200);
        tail.connect(muffle);tail=muffle;nodes.push(muffle);
      }
      if(ctx.createStereoPanner){
        const pan=ctx.createStereoPanner();pan.pan.value=clamp(where.pan||0,-1,1)*.85;
        tail.connect(pan);tail=pan;nodes.push(pan);
      }
    }
    tail.connect(this.sound.destinationNode);
    const timer=setTimeout(()=>{for(const node of nodes)node.disconnect?.();},(seconds+.3)*1000);
    timer.unref?.();
    return input;
  }

  tone(dest,{type='sine',from,to=from,gain=.05,at=0,attack=.01,hold=.12,cutoff=0}){
    const ctx=this.ctx,start=ctx.currentTime+at,osc=ctx.createOscillator(),amp=ctx.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(from,start);
    if(to!==from)osc.frequency.exponentialRampToValueAtTime(Math.max(1,to),start+hold);
    amp.gain.setValueAtTime(.0001,start);
    amp.gain.linearRampToValueAtTime(gain,start+attack);
    amp.gain.exponentialRampToValueAtTime(.0001,start+attack+hold);
    let tail=osc;
    if(cutoff&&ctx.createBiquadFilter){
      const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=cutoff;
      osc.connect(filter);tail=filter;
    }
    tail.connect(amp);amp.connect(dest);
    osc.onended=()=>{osc.disconnect?.();amp.disconnect?.();if(tail!==osc)tail.disconnect?.();};
    osc.start(start);osc.stop(start+attack+hold+.03);
  }

  hiss(dest,{type='bandpass',freq=2000,to=freq,q=1,gain=.05,at=0,attack=.01,hold=.1}){
    const ctx=this.ctx,start=ctx.currentTime+at,source=ctx.createBufferSource(),amp=ctx.createGain();
    source.buffer=this.noise();source.loop=true;
    const filter=ctx.createBiquadFilter();filter.type=type;filter.Q.value=q;
    filter.frequency.setValueAtTime(freq,start);
    if(to!==freq)filter.frequency.exponentialRampToValueAtTime(Math.max(20,to),start+attack+hold);
    amp.gain.setValueAtTime(.0001,start);
    amp.gain.linearRampToValueAtTime(gain,start+attack);
    amp.gain.exponentialRampToValueAtTime(.0001,start+attack+hold);
    source.connect(filter);filter.connect(amp);amp.connect(dest);
    source.onended=()=>{source.disconnect?.();filter.disconnect?.();amp.disconnect?.();};
    source.start(start,Math.random()*.8);source.stop(start+attack+hold+.03);
  }

  safely(fn){
    if(!this.ready())return false;
    try{fn();return true;}catch{return false;}
  }

  /** One leather-soled step on vinyl. */
  step(where,running=false){
    return this.safely(()=>{
      const out=this.bus(where,.3),weight=running?1.25:1;
      this.tone(out,{type:'triangle',from:(running?118:96)*(.95+Math.random()*.1),to:38,gain:.2*weight,hold:.09});
      this.hiss(out,{freq:running?1700:1250,q:1.4,gain:.07*weight,hold:.05});
      this.tone(out,{type:'sine',from:310,to:180,gain:.035,at:.045,hold:.04});
    });
  }

  /** The blade drawn along a wall rail. */
  scrape(where,seconds=1.5){
    return this.safely(()=>{
      const out=this.bus(where,seconds+.2);
      this.hiss(out,{freq:4300,to:3500,q:7,gain:.085,attack:.12,hold:seconds});
      this.hiss(out,{freq:7400,to:6100,q:11,gain:.04,attack:.2,hold:seconds*.9});
      this.tone(out,{type:'sawtooth',from:2960,to:2710,gain:.012,attack:.15,hold:seconds*.8,cutoff:5200});
      // The point catching on each joint in the rail.
      for(let t=.25;t<seconds;t+=.34+Math.random()*.3)this.tone(out,{type:'square',from:5200,to:3300,gain:.02,at:t,hold:.03});
    });
  }

  /** He has seen you. */
  sting(where){
    return this.safely(()=>{
      const near=this.bus(null,1.4);
      this.tone(near,{type:'sine',from:74,to:34,gain:.3,hold:.5});
      this.tone(near,{type:'sawtooth',from:622,to:659,gain:.05,attack:.02,hold:1.1,cutoff:2600});
      this.tone(near,{type:'sawtooth',from:587,to:554,gain:.05,attack:.02,hold:1.1,cutoff:2600});
      this.hiss(near,{type:'highpass',freq:3000,gain:.05,hold:.18});
      const out=this.bus(where,.7);
      this.hiss(out,{freq:5200,to:6800,q:9,gain:.1,attack:.02,hold:.45});
    });
  }

  /** He breaks into the fast stretch. */
  surge(){
    return this.safely(()=>{
      const out=this.bus(null,1);
      this.tone(out,{type:'sawtooth',from:110,to:164,gain:.07,attack:.05,hold:.7,cutoff:900});
      this.hiss(out,{type:'bandpass',freq:500,to:1800,q:1.2,gain:.04,attack:.3,hold:.4});
    });
  }

  /** A fist on the other side of a door. */
  pound(where){
    return this.safely(()=>{
      const out=this.bus(where?{...where,distance:Math.min(where.distance,4)}:null,.6);
      this.tone(out,{type:'triangle',from:92,to:36,gain:.5,hold:.2});
      this.hiss(out,{type:'lowpass',freq:420,q:.8,gain:.3,hold:.09});
      this.tone(out,{type:'square',from:240,to:150,gain:.04,at:.02,hold:.05,cutoff:900});
    });
  }

  /** The cut. */
  slash(){
    return this.safely(()=>{
      const out=this.bus(null,1.2);
      this.hiss(out,{type:'highpass',freq:900,to:5200,q:.8,gain:.32,attack:.03,hold:.16});
      this.tone(out,{type:'sawtooth',from:3320,to:2980,gain:.05,at:.1,hold:.7,cutoff:6000});
      this.tone(out,{type:'sine',from:68,to:30,gain:.4,at:.12,hold:.5});
      this.hiss(out,{type:'bandpass',freq:1500,q:2,gain:.12,at:.12,hold:.12});
    });
  }

  /** Cloth and sheet metal as the player squeezes into a hiding place. */
  rustle(metal=false){
    return this.safely(()=>{
      const out=this.bus(null,.6);
      this.hiss(out,{freq:metal?900:2600,q:metal?2.5:1,gain:.07,attack:.04,hold:.28});
      if(metal)this.tone(out,{type:'square',from:186,to:150,gain:.03,at:.16,hold:.1,cutoff:1200});
    });
  }

  /** 「到。」 in the player's own voice, from down the hall: one short falling syllable and its echo. */
  ownVoice(where){
    return this.safely(()=>{
      const ctx=this.ctx,out=this.bus(where,1.6);
      for(const [delay,level] of [[0,1],[.17,.32],[.36,.13]]){
        const at=ctx.currentTime+delay,voice=ctx.createOscillator(),amp=ctx.createGain();
        voice.type='sawtooth';voice.frequency.setValueAtTime(152,at);voice.frequency.exponentialRampToValueAtTime(92,at+.36);
        amp.gain.setValueAtTime(.0001,at);amp.gain.linearRampToValueAtTime(.34*level,at+.028);amp.gain.setValueAtTime(.3*level,at+.16);amp.gain.exponentialRampToValueAtTime(.0001,at+.4);
        // d, then ah closing to oo.
        for(const [from,to,q,gain] of [[760,440,7,1],[1180,790,9,.6],[2500,2350,11,.18]]){
          const formant=ctx.createBiquadFilter(),part=ctx.createGain();formant.type='bandpass';formant.Q.value=q;
          formant.frequency.setValueAtTime(from,at);formant.frequency.linearRampToValueAtTime(to,at+.34);part.gain.value=gain;
          voice.connect(formant);formant.connect(part);part.connect(amp);
        }
        amp.connect(out);voice.start(at);voice.stop(at+.45);
        voice.onended=()=>{voice.disconnect?.();amp.disconnect?.();};
        this.hiss(out,{freq:3400,q:1.4,gain:.05*level,at:delay,attack:.002,hold:.016});
      }
    });
  }

  /** Held while something is scraped or written; call it every frame. */
  stroke(dt,kind='scrape'){
    this.strokeIn=(this.strokeIn||0)-dt;
    if(this.strokeIn>0)return;
    this.strokeIn=kind==='scrape'?.19:.24;
    this.safely(()=>{
      const out=this.bus(null,.4);
      if(kind==='scrape')this.hiss(out,{freq:3600+Math.random()*1400,q:5,gain:.09,attack:.03,hold:.13});
      else this.hiss(out,{freq:2100+Math.random()*700,q:1.6,gain:.035,attack:.05,hold:.13});
    });
  }

  /** The player's pulse. Call every frame; `tension` 0..1 sets rate and weight. */
  heartbeat(dt,tension){
    this.heartIn-=dt;
    if(tension<=0||this.heartIn>0)return;
    this.heartIn=1.05-.6*clamp(tension,0,1);
    this.safely(()=>{
      const out=this.bus(null,.5),level=.07+.15*clamp(tension,0,1);
      this.tone(out,{from:74,to:40,gain:level,hold:.15});
      this.tone(out,{from:62,to:36,gain:level*.65,at:.16,hold:.15});
    });
  }

  /** Chase score. Call every frame while he is on the floor. */
  score(dt,tension,chasing){
    const level=clamp(tension,0,1);
    this.hold(chasing?.03+.035*level:.012*level);
    this.beatIn-=dt;
    if(this.beatIn>0)return;
    const bpm=chasing?132+28*level:84;
    this.beatIn=60/bpm/2;
    const index=this.beat++;
    if(!chasing&&level<.25)return;
    this.safely(()=>{
      const out=this.bus(null,.6);
      if(index%2===0){
        const note=OSTINATO[(index/2)%OSTINATO.length];
        this.tone(out,{type:'sawtooth',from:note,gain:chasing?.1+.05*level:.05,hold:.17,cutoff:260+420*level});
        this.tone(out,{type:'sine',from:note/2,gain:chasing?.12:.05,hold:.2});
      }else if(chasing){
        this.hiss(out,{freq:2400,q:3,gain:.018+.02*level,hold:.04});
      }
      if(chasing&&index%16===12){
        this.tone(out,{type:'sawtooth',from:932,to:988,gain:.022+.02*level,attack:.03,hold:.42,cutoff:2400});
        this.tone(out,{type:'sawtooth',from:988,to:932,gain:.02+.02*level,attack:.03,hold:.42,cutoff:2400});
      }
    });
  }

  /** A held cluster under the score. It fades by itself when calls stop. */
  hold(level){
    if(!this.ready()){this.hush(true);return;}
    try{
      const ctx=this.ctx,now=ctx.currentTime;
      if(this.drone&&this.drone.ctx!==ctx)this.hush(true);
      if(!this.drone){
        if(level<=0)return;
        const amp=ctx.createGain(),filter=ctx.createBiquadFilter(),voices=[];
        amp.gain.value=.0001;filter.type='lowpass';filter.frequency.value=520;
        for(const [f,type] of [[110,'sawtooth'],[116.54,'sawtooth'],[233.08,'triangle']]){
          const osc=ctx.createOscillator();osc.type=type;osc.frequency.value=f;osc.connect(filter);osc.start();voices.push(osc);
        }
        filter.connect(amp);amp.connect(this.sound.destinationNode);
        this.drone={ctx,amp,filter,voices};
      }
      const gain=this.drone.amp.gain;
      gain.cancelScheduledValues(now);
      gain.setTargetAtTime(Math.max(.0001,level),now,.3);
      gain.setTargetAtTime(.0001,now+.5,.25);
    }catch{this.hush(true);}
  }

  hush(now=false){
    const drone=this.drone;
    this.drone=null;this.beatIn=0;this.heartIn=0;
    if(!drone)return;
    try{
      const t=drone.ctx.currentTime;
      drone.amp.gain.cancelScheduledValues(t);
      drone.amp.gain.setTargetAtTime(.0001,t,now?.02:.2);
      for(const osc of drone.voices)osc.stop(t+(now?.1:1));
      const timer=setTimeout(()=>{drone.filter.disconnect?.();drone.amp.disconnect?.();},1400);
      timer.unref?.();
    }catch{/* the context is gone; nothing left to stop */}
  }
}
