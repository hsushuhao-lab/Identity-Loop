import {StalkerAudio} from './StalkerAudio.js';

// Small synthesised sounds for the ending films, built from the same tone and
// noise pieces as the other duty doctor's. play(name) never throws.
export class StoryAudio extends StalkerAudio{
  /** One stroke of a knock pattern for each count, with a rest between the counts. */
  knock(counts=[4,9]){
    return this.safely(()=>{
      let at=.1;const total=counts.reduce((sum,n)=>sum+n*.24+.62,0);
      const out=this.bus(null,total+.4);
      for(const count of counts){
        for(let i=0;i<count;i++,at+=.24)this.tone(out,{type:'triangle',from:104,to:44,gain:.26,at,hold:.07,cutoff:420});
        at+=.62;
      }
    });
  }
  play(name){
    const make=SOUNDS[name];
    return make?this.safely(()=>make(this)):false;
  }
}

const printer=(a,lines,at0=0)=>{
  const out=a.bus(null,at0+lines*.34+.6);
  for(let i=0;i<lines;i++){
    const at=at0+i*.34;
    for(let k=0;k<7;k++)a.hiss(out,{freq:2500+(k%3)*420,q:4,gain:.034,at:at+k*.034,attack:.004,hold:.018});
    a.tone(out,{type:'square',from:150,to:118,gain:.02,at:at+.26,hold:.05,cutoff:700});
  }
};
const steps=(a,times,gain=.17,cutoff=0)=>{
  const out=a.bus(null,times.at(-1)+.5);
  times.forEach((at,i)=>{
    const fade=1-i/(times.length+2);
    a.tone(out,{type:'triangle',from:98,to:38,gain:gain*fade,at,hold:.09,cutoff});
    a.hiss(out,{freq:1300,q:1.4,gain:.05*fade,at,hold:.05});
  });
};
const SOUNDS={
  printer:a=>printer(a,3),
  // Four sheets, one after another, from the station down the hall.
  printer4:a=>{for(let i=0;i<4;i++)printer(a,2,i*1.15);},
  beep:a=>{const out=a.bus(null,.4);a.tone(out,{type:'square',from:1180,gain:.035,hold:.09,cutoff:3200});},
  cloth:a=>a.rustle(false),
  paper:a=>{const out=a.bus(null,.7);a.hiss(out,{freq:3100,to:2300,q:1.2,gain:.06,attack:.06,hold:.22});a.hiss(out,{freq:4200,q:2,gain:.03,at:.28,attack:.03,hold:.12});},
  click:a=>{const out=a.bus(null,.4);a.tone(out,{type:'square',from:420,to:210,gain:.06,hold:.03,cutoff:1800});a.hiss(out,{freq:3300,q:2,gain:.05,hold:.03});},
  buckle:a=>{const out=a.bus(null,.8);a.tone(out,{type:'square',from:1450,to:900,gain:.05,hold:.05,cutoff:5200});a.tone(out,{type:'triangle',from:2350,to:2210,gain:.045,at:.03,hold:.36});a.hiss(out,{freq:900,to:500,q:.8,gain:.08,at:.09,attack:.05,hold:.22});},
  lock:a=>{const out=a.bus(null,.6);a.tone(out,{type:'triangle',from:170,to:60,gain:.22,hold:.12,cutoff:700});a.hiss(out,{freq:1700,q:2,gain:.06,at:.02,hold:.04});},
  door:a=>{const out=a.bus(null,2.2);a.tone(out,{type:'sawtooth',from:210,to:148,gain:.028,attack:.2,hold:.9,cutoff:900});a.tone(out,{type:'triangle',from:120,to:34,gain:.5,at:1.25,hold:.3});a.tone(out,{type:'square',from:310,to:180,gain:.05,at:1.34,hold:.06,cutoff:1400});},
  brake:a=>{const out=a.bus(null,.6);a.tone(out,{type:'square',from:260,to:120,gain:.09,hold:.06,cutoff:1500});a.hiss(out,{freq:2400,q:3,gain:.08,hold:.04});},
  wheel:a=>{const out=a.bus(null,1.2);for(const at of [0,.31,.62])a.tone(out,{type:'sawtooth',from:330,to:96,gain:.07,at,hold:.12,cutoff:900});a.tone(out,{type:'triangle',from:88,to:36,gain:.3,at:.64,hold:.16});},
  steps:a=>steps(a,[0,.36,.72,1.08,1.44,1.8]),
  stepsAway:a=>steps(a,[0,.52,1.04,1.56,2.08,2.6],.15,500),
  knock:a=>a.knock([4,9]),
  chain:a=>{const out=a.bus(null,1.8);for(let i=0;i<9;i++)a.tone(out,{type:'triangle',from:2500+Math.random()*1500,to:2100,gain:.026*(1-i/12),at:i*.075+Math.random()*.03,hold:.07});for(const at of [.95,1.4])a.tone(out,{type:'triangle',from:1900,to:1750,gain:.016,at,hold:.16});},
  keys:a=>{const out=a.bus(null,.9);for(let i=0;i<5;i++)a.tone(out,{type:'triangle',from:3300+Math.random()*1400,to:2900,gain:.03,at:i*.06,hold:.1});},
  ring:a=>{const out=a.bus(null,1.5);for(const start of [0,.5])for(const [hz,at] of [[930,0],[1380,.055],[1040,.11]])a.tone(out,{type:'square',from:hz,gain:.06,at:start+at,hold:.3,cutoff:4200});},
  tick:a=>{const out=a.bus(null,.4);a.tone(out,{type:'square',from:980,to:620,gain:.09,hold:.04,cutoff:3600});a.tone(out,{type:'triangle',from:150,to:70,gain:.16,at:.02,hold:.09});},
  fan:a=>{const out=a.bus(null,5.4);a.hiss(out,{type:'lowpass',freq:210,q:.7,gain:.2,attack:1.6,hold:3.4});a.tone(out,{type:'triangle',from:58,gain:.09,attack:1.6,hold:3.2});},
  chair:a=>{const out=a.bus(null,1);a.hiss(out,{freq:720,to:540,q:3,gain:.12,attack:.05,hold:.4});a.tone(out,{type:'triangle',from:104,to:50,gain:.14,at:.42,hold:.09});},
  lift:a=>{const out=a.bus(null,2.4);for(const [hz,at] of [[659,0],[523,.42]])a.tone(out,{type:'sine',from:hz,gain:.07,at,hold:1.3});},
  cut:a=>{const out=a.bus(null,1.6);a.tone(out,{type:'sine',from:62,to:26,gain:.4,hold:1.1});a.hiss(out,{type:'highpass',freq:2600,gain:.03,hold:.08});}
};
export const STORY_SOUNDS=Object.freeze(Object.keys(SOUNDS));
