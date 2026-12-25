// The four route scripts as the game plays them. The text is generated from
// docs/narrative-v3 (scripts/build-story.mjs); this module only answers which
// line is spoken tonight. Data and plain functions: no screen, no sound.
import ZHANG from './script/ZHANG.js';
import LI from './script/LI.js';
import ZHOU from './script/ZHOU.js';
import CHEN from './script/CHEN.js';
import { voices, scars as scarLines, scarSilent, flyleaf, previousSight } from './script/shared.js';
import { storyContext } from './StoryState.js';
import { badgeRadical, candidate, lastWrongName } from './CaseNotes.js';

const SCRIPTS=Object.freeze({ZHANG,LI,ZHOU,CHEN});
// The route's own false friend: who he sounds like until the player signs a wrong name.
const HIS_VOICE=Object.freeze({ZHANG:'C',CHEN:'Z',LI:'W',ZHOU:'L'});

export const storyStep=(identity,step)=>SCRIPTS[identity]?.[step]||null;
export const storySteps=identity=>SCRIPTS[identity]||{};

/** Everything a line may depend on, read once. Pass it to holds() and pages(). */
export function scriptContext(manager){
  const base=storyContext(manager),wrong=lastWrongName(manager),meta=manager.metaSave||{};
  const before=(meta.completedGoodEnds||[]).filter(id=>id!==manager.currentIdentity).at(-1);
  return {
    ...base,
    voice:candidate(wrong)?.key||HIS_VOICE[manager.currentIdentity],
    facts:{
      signedWrongBefore:!!wrong,
      neverSignedWrong:!wrong,
      answeredLastRound:base.round>1&&meta.answeredForMeRound===base.round-1
    },
    vars:{
      偏旁:badgeRadical(manager)?.radical||'',
      上次簽錯的名字:candidate(wrong)?.name||'',
      上一輪那一件:previousSight[before]||''
    }
  };
}
/** A context without a shift, for tests and for reading the script as written. */
export function plainContext(identity,{round=1,scars=0,flags={},facts={},vars={}}={}){
  return {identity,round,scars,flag:id=>flags[id],voice:HIS_VOICE[identity],
    facts:{neverSignedWrong:true,...facts},vars:{偏旁:{ZHANG:'阝',CHEN:'弓',LI:'冂',ZHOU:'木'}[identity],上次簽錯的名字:'',上一輪那一件:round>1?previousSight.ZHANG:'',...vars}};
}

// Choices nobody has made yet read as the script's defaults.
const DEFAULTS={ZHOU_LAST_FRAME:'NONE'};
const flagOf=(ctx,id)=>ctx.flag(id)??DEFAULTS[id];
const has=(ctx,id,values)=>{
  const value=flagOf(ctx,id);
  return value===undefined?values.includes('false'):values.includes(String(value));
};
export function holds(cond,ctx){
  return !cond||cond.every(([kind,a,b])=>
    kind==='r'?a.includes(ctx.round):
    kind==='s'?ctx.scars>=a&&ctx.scars<=b:
    kind==='f'?has(ctx,a,b):
    kind==='n'?!has(ctx,a,b):
    kind==='p'?!!ctx.facts?.[a]:
    kind==='x'?!holds(a,ctx):false);
}

const fill=(text,ctx)=>text.replace(/\{([^}]+)\}/g,(whole,key)=>ctx.vars?.[key]??whole);
export const isPage=item=>!!item.who||!!item.flyleaf||!!item.scarLine;
/** One page of dialogue for a script item, or null when he says nothing. */
export function page(item,ctx){
  if(item.flyleaf)return {speaker:'值班簿扉頁',text:flyleaf.join('\n')+(ctx.round===1&&ctx.step==='M1'?'\n（頁角，鉛筆）1700':'')};
  if(item.scarLine)return ctx.scars>=1&&ctx.scars<=3?{speaker:'他',text:scarLines[ctx.scars-1]}:{speaker:'內心',text:scarSilent};
  let text=item.text;
  // He talks like the last name that was signed by mistake.
  if(item.voice){
    const [kind,index]=item.voice.split(':'),said=voices[ctx.voice]?.[kind];
    text=(Array.isArray(said)?said[Number(index)%said.length]:said)||text;
  }
  return {speaker:item.who,text:fill(text,ctx),...(item.hold?{hold:item.hold}:{}),...(item.tape?{tape:item.tape}:{})};
}

/** Where a beat happens this round: its binding, or automatic when the script says so. */
export const bindOf=(beat,round)=>beat.bindIn?.[round]||beat.bind;
export const skipped=(beat,round)=>!!beat.skipIn?.includes(round);

/** All pages of a beat under one context, choices taken by pick(choice) (default: first). */
export function readBeat(beat,ctx,{pick=null}={}){
  const out=[];
  const run=items=>{
    for(const item of items){
      if(!holds(item.if,ctx))continue;
      if(isPage(item))out.push(page(item,ctx));
      else if(item.choice&&pick){
        const option=pick(item.choice);
        out.push({choice:item.choice,option});
        if(option?.then)run(option.then);
      }
    }
  };
  if(!skipped(beat,ctx.round))run(beat.play);
  return out;
}
