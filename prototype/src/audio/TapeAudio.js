import {StalkerAudio} from './StalkerAudio.js';

// The 1997 drill tape on the sixth floor (shared.md 7.7). Nobody is imitated: a
// voice is a run of filtered syllables with its own pitch, pace and habit, so the
// player can hear that three people are talking and a fourth place is empty.
// The hiss runs for the whole tape. In the empty places only a chair is heard.

/** pitch in Hz, pace in syllables a second, rise at the end, a pause before speaking. */
export const TAPE_VOICES=Object.freeze({
  L:Object.freeze({pitch:104,pace:5.2,lilt:0,wait:0,type:'sawtooth',band:620}),       // flat, never lifts the end
  C:Object.freeze({pitch:148,pace:7.6,lilt:.06,wait:0,type:'sawtooth',band:980}),     // fast, talking while eating
  W:Object.freeze({pitch:128,pace:4.4,lilt:-.08,wait:.55,type:'triangle',band:820}),  // stops first, then speaks
  Z:Object.freeze({pitch:186,pace:4.8,lilt:.14,wait:0,type:'triangle',band:1250})     // low voice, nearly laughing
});
const SPOKEN=/[㐀-鿿0-9A-Za-z]/;

/** When each syllable of a line falls: [{at, pitch, hold}]. Plain data, tested in Node. */
export function syllables(text,voice){
  const v=TAPE_VOICES[voice];
  const out=[],beat=1/v.pace;
  let at=v.wait,phrase=0;
  const clean=[...String(text).replace(/[「」]/g,'')],spoken=clean.filter(ch=>SPOKEN.test(ch)).length;
  let said=0;
  for(const ch of clean){
    if(!SPOKEN.test(ch)){
      at+=/[。？！]/.test(ch)?beat*2.2:/[，、]/.test(ch)?beat*1.2:ch==='…'?beat*.9:0;phrase=0;continue;
    }
    said++;
    const toEnd=spoken-said,bend=toEnd<3?v.lilt*(3-toEnd)/3:0;
    const wobble=Math.sin(ch.codePointAt(0)*1.7)*.05;
    out.push({at,pitch:v.pitch*(1+wobble+bend-phrase*.004),hold:beat*.62});
    at+=beat*(1+Math.sin(ch.codePointAt(0))*.12);phrase++;
  }
  return out;
}
export const lineSeconds=(text,voice)=>{const s=syllables(text,voice).at(-1);return s?s.at+s.hold+.2:0;};

export class TapeAudio extends StalkerAudio{
  start(){
    if(this.running)return;
    this.running=true;
    const roll=()=>{
      if(!this.running)return;
      this.safely(()=>{
        const out=this.bus(null,2.4);
        this.hiss(out,{freq:3400,q:.5,gain:.016,attack:.25,hold:1.9});
        this.hiss(out,{freq:900,q:.6,gain:.010,attack:.25,hold:1.9});
        this.tone(out,{type:'sine',from:100,gain:.010,attack:.2,hold:1.9});
      });
      this.timer=setTimeout(roll,1800);
      this.timer.unref?.();
    };
    roll();
  }
  stop(){this.running=false;clearTimeout(this.timer);}
  /** One line of one of the four. */
  say(text,voice){
    if(!TAPE_VOICES[voice])return false;
    return this.safely(()=>{
      const v=TAPE_VOICES[voice],line=syllables(text,voice),out=this.bus(null,lineSeconds(text,voice)+.5);
      for(const s of line){
        this.tone(out,{type:v.type,from:s.pitch,to:s.pitch*.96,gain:.075,at:s.at,attack:.018,hold:s.hold,cutoff:v.band});
        this.hiss(out,{freq:v.band*2.4,q:3,gain:.012,at:s.at,attack:.006,hold:.03});
      }
    });
  }
  /** 「一，三，四。」: everyone who is there, a hair apart. */
  together(text,voices){voices.forEach((voice,i)=>setTimeout(()=>this.say(text,voice),i*38));}
  /** Someone's place, and nobody in it: chair legs on the floor, cloth. */
  chair(at=.15){
    return this.safely(()=>{
      const out=this.bus(null,at+1.4);
      this.tone(out,{type:'sawtooth',from:210,to:150,gain:.045,at,attack:.03,hold:.34,cutoff:900});
      this.hiss(out,{freq:1500,to:1100,q:3,gain:.05,at,attack:.04,hold:.3});
      this.tone(out,{type:'triangle',from:92,to:60,gain:.14,at:at+.46,hold:.08,cutoff:420});
      this.hiss(out,{freq:2600,q:1.2,gain:.018,at:at+.75,attack:.08,hold:.32});
    });
  }
  knockGlass(){
    return this.safely(()=>{
      const out=this.bus({distance:6,pan:.6},1.6);
      for(const at of [.05,.24,.45,.82,1.0])this.tone(out,{type:'triangle',from:240,to:120,gain:.2,at,hold:.06,cutoff:1400});
    });
  }
}
