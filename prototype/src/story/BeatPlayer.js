// Plays one beat of a route script: pages, answers, roll calls, the things the
// player does with their hands, and what each of them costs. It knows nothing
// about floors or chapters; IdentityRouteDirector decides when a beat starts and
// what happens after it.
import { holds, isPage, page } from './StoryScript.js';
import { dutyOf, dutyTag } from './DutyRules.js';

const wait=ms=>new Promise(done=>setTimeout(done,ms));
/** A cue that never answers must not hold the story. */
const within=(promise,seconds)=>{
  let timer;
  const late=new Promise(done=>{timer=setTimeout(done,seconds*1000,null);});
  return Promise.race([Promise.resolve(promise).catch(()=>null),late]).finally(()=>clearTimeout(timer));
};

export class BeatPlayer{
  /** hooks: {context, alive, flag, scar, note, strike, goal, cue, act, register, puzzle, opened, drafts, sound, tape, blank, flash, pause, free}
      Every hook but context may be missing. */
  constructor({ui,hooks}){this.ui=ui;this.hooks=hooks;this.scarred=false;}

  context(){return {...this.hooks.context(),scarredNow:this.scarred};}
  alive(){return this.hooks.alive?.()!==false;}
  say(lines){return lines.length?new Promise(done=>this.ui.showDialogue(lines,done)):Promise.resolve();}

  ask({title,body,options,flag}){
    return new Promise(done=>{
      const pick=index=>()=>{this.ui.closeStoryChoice?.(false);done(index);};
      this.ui.openStoryChoice({title:dutyOf(flag)?title+'　／　'+dutyTag(dutyOf(flag)):title,body,conversation:true,required:true,
        primaryText:options[0],secondaryText:options[1],onPrimary:pick(0),onSecondary:pick(1)});
    });
  }

  /** Resolves {done:true}, {failed:reason}, {stopped:true}, or {resume:index,…} when
      the player has to walk somewhere before the rest of the beat. */
  async play(items,from=0,{arrived=false}={}){
    let lines=[],waiting=[];
    const after=fn=>waiting.push(fn);
    const flush=async()=>{
      const now=lines,late=waiting;lines=[];waiting=[];
      await this.say(now);
      for(const fn of late)fn();
      return this.alive();
    };
    for(let i=from;i<items.length;i++){
      const item=items[i];
      // A line's conditions may ask about an answer given a moment ago.
      if(!holds(item.if,this.context()))continue;
      if(isPage(item)){
        if(item.scarLine&&!this.scarred)continue;
        const shown=page(item,this.context()),starts=waiting;waiting=[];
        if(item.who==='他'||!this.call)this.call=shown.text;
        // Whoever speaks first remembers something of tonight, once.
        const memory=this.hooks.remembers?.(shown);
        if(memory)lines.push({speaker:shown.speaker,text:memory,scripted:true});
        lines.push({...shown,scripted:true,onShow:()=>{for(const fn of starts)fn();this.hooks.sound?.(shown);}});
        continue;
      }
      if(item.tape){after(()=>this.hooks.tape?.(item.tape));continue;}
      if(item.note){after(()=>this.hooks.note?.(item));continue;}
      if(item.strike){after(()=>this.hooks.strike?.(item.strike));continue;}
      if(item.goal&&!item.drafts){after(()=>this.hooks.goal?.(item.goal));continue;}
      if(item.cue&&!item.wait&&item.cue!=='chase'){after(()=>void this.hooks.cue?.(item.cue,item));continue;}

      if(!await flush())return {stopped:true};
      if(item.scar)this.addScar(item);
      else if(item.set)for(const [flag,value] of Object.entries(item.set))this.hooks.flag?.(flag,value);
      else if(item.cue==='chase'){
        if(!item.wait)void this.hooks.cue?.('chase',item);
        else if(!await this.hunted(item))return {stopped:true};
      }
      else if(item.cue){await within(this.hooks.cue?.(item.cue,item),item.wait);if(!this.alive())return {stopped:true};}
      else if(item.blank||item.pause){
        if(item.blank)this.hooks.blank?.();
        await (this.hooks.pause||wait)((item.blank||item.pause)*1000);if(!this.alive())return {stopped:true};
      }
      else if(item.flash){await this.hooks.flash?.(item.flash);if(!this.alive())return {stopped:true};}
      else if(item.register){await this.hooks.register?.();if(!this.alive())return {stopped:true};}
      else if(item.act){await this.hooks.act?.(item);if(!this.alive())return {stopped:true};}
      else if(item.drafts){
        // Read once. After that the drafts are an open drawer nobody has to pull.
        if(this.context().round>1)continue;
        if(item.at&&!arrived)return {resume:i,at:item.at,goal:item.goal};
        await this.hooks.drafts?.();if(!this.alive())return {stopped:true};
      }
      else if(item.puzzle){
        const answer=await this.hooks.puzzle?.(item.puzzle);
        if(!this.alive())return {stopped:true};
        if(answer==='wrong')return {failed:'b-panel'};
        this.hooks.opened?.(item.puzzle.flag);
      }
      else if(item.rollcall){
        const answered=await this.rollcall(item);
        if(!this.alive())return {stopped:true};
        this.hooks.flag?.(item.rollcall,answered?item.yes:item.no);
        if(answered&&item.hunt){
          const ran=await this.hunted({wait:90});
          if(!this.alive())return {stopped:true};
          if(ran==='ran')return {resume:i+1};
        }
      }
      else if(item.choice){
        const result=await this.choose(item.choice);
        if(result)return result;
      }
    }
    return await flush()?{done:true}:{stopped:true};
  }

  async choose(choice){
    const {round}=this.context();
    const index=await this.ask({title:choice.title,body:choice.bodyIn?.[round]||choice.body,options:choice.options.map(o=>o.text),flag:choice.flag});
    if(!this.alive())return {stopped:true};
    const option=choice.options[index];
    this.hooks.flag?.(choice.flag,option.value);
    if(option.fail)return {failed:option.fail};
    if(option.scar&&!choice.freeIn?.includes(round)){
      this.addScar({reason:choice.flag});
      // Where every answer costs, none of them was the wrong one.
    }
    const result=await this.play(option.then||[]);
    return result.done?null:result;
  }

  // The prompt is his to show. Without him the same question is asked on a card, with his own words on it.
  // He calls on game time, which a slow machine stretches: a card over his prompt would ask twice.
  async rollcall(item){
    const shown=await within(this.hooks.cue?.('roll_call',{prompt:true,calls:3,...item}),150);
    if(shown?.shown)return !!shown.answered;
    return await this.ask({title:'點名',body:this.call||'',options:['〔答到〕','〔不出聲〕'],flag:item.rollcall})===0;
  }

  /** Lets the player run. 'ran' when there was a chase, true when there was none. */
  async hunted(item){
    const free=this.hooks.free?.();
    const end=await within(this.hooks.cue?.('chase',item),item.wait);
    free?.();
    if(!this.alive())return false;
    return end&&end.shown!==false&&end.outcome?'ran':true;
  }

  addScar(item){this.scarred=true;this.hooks.scar?.(item.reason||'script');}
}
