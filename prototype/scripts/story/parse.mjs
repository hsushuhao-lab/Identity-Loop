// Reads docs/narrative-v3/route-*.md into beats the game can play.
// Every line of a beat has to be recognised. Anything else is an error with
// its line number: a sentence must never go missing between script and game.
//
// A beat becomes an ordered list of items. Each may carry `if`, a list of
// conditions that all have to hold (story/StoryScript.js reads the same shape):
//   ['r',[1,2]] round   ['s',min,max] scratches   ['f',flag,[values]]
//   ['n',flag,[values]] none of   ['p',name] a fact about the shift   ['x',[…]] not all of

export const ROUTES=['ZHANG','LI','ZHOU','CHEN'];
const LAST_ROUND=4,ANY=99;

export class StoryError extends Error{
  constructor(problems){super(problems.join('\n'));this.problems=problems;}
}

// Conditions the scripts word in prose. Kept here so the prose can stay prose.
const PHRASES={
  ZHANG:{
    'M2 那張被他替你簽了':[['f','ZHANG_M2_SIGNED_BY_OTHER',['true']]],
    '上一輪他替你答到':[['p','answeredLastRound']],
    '他替你答了到':[['f','ZHANG_OBS_ROLLCALL_ANSWERED',['false']]]
  },
  CHEN:{
    '不答':[['f','CHEN_2F_ROLLCALL_ANSWERED',['false']]],
    'CHEN_1F_KEY_STATUS 被他翻成 KEPT':[['f','CHEN_1F_KEY_SIGNED_BY_OTHER',['true']]],
    '玩家自己選了 KEPT':[['f','CHEN_1F_KEY_STATUS',['KEPT']],['n','CHEN_1F_KEY_SIGNED_BY_OTHER',['true']]]
  },
  LI:{'在三樓看過了':[['f','LI_2117_ROLLCALL_ANSWERED',['B']]]},
  ZHOU:{
    'KEPT':[['f','ZHOU_ORDER_DRAFT',['KEPT']]],
    'TORN':[['f','ZHOU_ORDER_DRAFT',['TORN']]]
  }
};
const range=(a,b=LAST_ROUND)=>Array.from({length:b-a+1},(_,i)=>a+i);

export function parseCondition(raw,{route,last=null}={}){
  const out=[];
  const text=raw.replace(/\s+/g,' ').trim();
  for(let part of text.split(/，|｜|・(?=不答|他|玩家|同上|CHEN)| 且 |且(?= ?[A-Z若])/)){
    part=part.trim();
    if(!part||/^加頁$|原有條件$/.test(part))continue;
    let m;
    if(part==='同上'){
      if(!last)throw new Error('「同上」前面沒有條件');
      out.push(...last.filter(c=>c[0]!=='r'));continue;
    }
    if(PHRASES[route]?.[part]){out.push(...PHRASES[route][part]);continue;}
    if((m=part.match(/^第 ?(\d) ?輪起$/))){out.push(['r',range(+m[1])]);continue;}
    if((m=part.match(/^第 ?(\d) ?[–-] ?(\d) ?輪$/))){out.push(['r',range(+m[1],+m[2])]);continue;}
    if((m=part.match(/^第 ?([\d／、 ]+) ?輪$/))){out.push(['r',m[1].split(/[／、]/).map(Number)]);continue;}
    if((m=part.match(/^刮痕 ?(\d)\+$/))){out.push(['s',+m[1],ANY]);continue;}
    if((m=part.match(/^刮痕 ?(\d) ?[–-] ?(\d)$/))){out.push(['s',+m[1],+m[2]]);continue;}
    if((m=part.match(/^刮痕 ?(\d)$/))){out.push(['s',+m[1],+m[1]]);continue;}
    if((m=part.match(/^若? ?([A-Z][A-Z0-9_]+) ?([=≠]) ?(.+)$/))){
      const values=m[3].split(/ ?或 ?/).map(v=>v.trim());
      if(values.some(v=>!/^[A-Za-z]+$/.test(v)))throw new Error('看不懂的旗標值：'+part);
      out.push([m[2]==='='?'f':'n',m[1],values]);continue;
    }
    throw new Error('看不懂的條件：［'+raw+'］');
  }
  // Two rounds named in one prefix narrow each other.
  const rounds=out.filter(c=>c[0]==='r');
  if(rounds.length>1){
    const both=rounds.reduce((a,b)=>['r',a[1].filter(r=>b[1].includes(r))]);
    return [both,...out.filter(c=>c[0]!=='r')];
  }
  return out;
}

export function mergeCond(...lists){
  const all=lists.flat().filter(Boolean);
  if(!all.length)return undefined;
  const rounds=all.filter(c=>c[0]==='r');
  const seen=new Set(),rest=all.filter(c=>c[0]!=='r').filter(c=>{const k=JSON.stringify(c);if(seen.has(k))return false;seen.add(k);return true;});
  if(!rounds.length)return rest;
  return [['r',rounds.map(c=>c[1]).reduce((a,b)=>a.filter(r=>b.includes(r)))],...rest];
}
/** The base line stays for everyone the replacement does not speak to. */
export function exceptWhen(base,cond){
  if(cond.length===1&&cond[0][0]==='r'){
    const now=base?.find(c=>c[0]==='r')?.[1]||range(1);
    return mergeCond((base||[]).filter(c=>c[0]!=='r'),[['r',now.filter(r=>!cond[0][1].includes(r))]]);
  }
  if(cond.length===1&&cond[0][0]==='f')return mergeCond(base||[],[['n',cond[0][1],cond[0][2]]]);
  return mergeCond(base||[],[['x',cond]]);
}

// Splits at a separator that is not inside 「」 or （）.
export function splitTop(text,sep='／'){
  const out=[''];let q=0,p=0;
  for(const ch of text){
    if(ch==='「'||ch==='『')q++;else if(ch==='」'||ch==='』')q--;
    else if(ch==='（')p++;else if(ch==='）')p--;
    if(ch===sep&&q<=0&&p<=0)out.push('');else out[out.length-1]+=ch;
  }
  return out.map(s=>s.trim()).filter(Boolean);
}
// A bracketed remark after the end of a sentence is a note to whoever stages it.
function trailingRemark(text){
  if(!text.endsWith('）'))return [text,''];
  let depth=0;
  for(let i=text.length-1;i>=0;i--){
    if(text[i]==='）')depth++;
    else if(text[i]==='（'&&--depth===0){
      return i>0&&'」。？！…』'.includes(text[i-1])?[text.slice(0,i).trim(),text.slice(i)]:[text,''];
    }
  }
  return [text,''];
}

const CHANNEL={'電話':'電話','分機':'分機','對講機':'對講機','報修單':'報修單','01 床':'01 床'};
function speaker(raw){
  const s=raw.trim();
  let m;
  if((m=s.match(/^（([^）]+)）$/)))return m[1].replace('聲音・我的嗓子','聲音・玩家的嗓子');
  if((m=s.match(/^(.+?)（([^）]+)）$/)))return CHANNEL[m[2]]?m[1]+'・'+CHANNEL[m[2]]:m[1];
  return s;
}
const MODES=[
  [/^(?:最前面加|前面加|放在最前)：/,'first'],[/^(?:最後加|最後一頁加)：/,'last'],
  [/^(?:換成|上一句改為|改成)：/,'swap'],[/^(?:加|改加|加一頁)：/,'add']
];

/** One spoken line, or null. inline: the short form used inside a card. */
function parseSpoken(text,{inline=false}={}){
  let m=text.match(/^((?:（[^）]+）|[^｜「（]{1,16}(?:（[^）]+）)?))｜(.*)$/);
  if(!m&&inline)m=text.match(/^(（(?:內心|聲音|終端|紙條|聲音・[^）]+)）)(.+)$/);
  if(!m)return null;
  const who=speaker(m[1]);
  if(who==='他'&&/^（依當時是第幾道/.test(m[2]))return {scarLine:true};
  const [body,remark]=trailingRemark(m[2].trim());
  const item={who,text:body};
  if(who==='他'&&/依(?:當下|當時)[^）]*道/.test(remark))return {scarLine:true};
  return remark?{...item,remark}:item;
}

const BEAT=/^### 拍 ([0-9A-Z]+)｜綁定：(.+)$/;
const STEP=/^## ([A-Z][A-Z0-9_]*)｜([^｜]+)｜([a-z0-9_]+)(?:｜(.*))?$/;

export function parseBinding(raw){
  const text=raw.replace(/　?【重場】$/,'').trim();
  const out={};
  if(/puzzle：b-panel/.test(text))out.puzzle='b-panel';
  if(/（transfer）/.test(text))out.transfer=true;
  const main=text.replace(/（[^）]*）/g,'');
  const tokens=main.split(/→|＋|，接/).map(t=>t.trim()).filter(Boolean);
  const objects=[];
  for(const token of tokens){
    const id=token.replace(/^type:/,'');
    if(id==='auto')out.auto=true;
    else if(id==='officeEntry')out.office=true;
    else if(id==='dutyRoomEntry')out.dutyRoom=true;
    else if(id==='evidenceSweep')out.archiveDoor=true;
    else if(id==='proximity'||id==='proximityBridge'){
      if(/proximityBridge/.test(text))out.bridge=true;else out.near=true;
    }
    else if(/^[A-Z0-9][A-Z0-9_]+$|^(?:credential_drawer_316|workstation|locker_316)$/.test(id))objects.push(id);
    else throw new Error('看不懂的綁定：'+token);
  }
  if(objects.length)out.ids=objects;
  // Objects the script folds into this beat. Their old flags are set by it too.
  const merged=[...text.matchAll(/（([^）]*)）/g)].flatMap(m=>m[1].match(/[A-Z0-9]+_[A-Z0-9_]+/g)||[]);
  if(merged.length)out.merged=merged;
  if(objects.length&&out.auto)delete out.auto;
  if(!objects.length&&!out.auto&&!out.bridge&&!out.near&&!out.archiveDoor&&!out.dutyRoom)throw new Error('沒有綁定');
  return out;
}

const PROSE_TAIL=/^- (?:後果|工程註|［第 \d 輪］)/;

function parseChoice(lines,ctx){
  // lines: [{n,text,depth}] from the line after 選擇卡 to the end of its list.
  const card={options:[{},{}],shared:[]};
  let target=null,after=[];
  const read=(value,n,cond)=>{
    const items=[];
    for(const piece of splitTop(value)){
      const got=ctx.spoken(piece,n,{inline:true,cond});
      if(got)items.push(...got);
    }
    return items;
  };
  for(const {n,text,depth} of lines){
    const body=text.replace(/^- /,'').trim();
    if(depth>0){
      if(!target){ctx.stage.push(body);continue;}
      if(target==='stage'){after.push(body);ctx.stage.push(body);continue;}
      const got=ctx.spoken(body,n,{inline:true});
      if(got)target.push(...got);
      continue;
    }
    target=null;
    let m;
    if((m=body.match(/^旗標：([A-Z][A-Z0-9_]+)/)))card.flag=m[1];
    else if((m=body.match(/^標題：(.+)$/)))card.title=m[1];
    else if((m=body.match(/^內文：(.+)$/)))card.body=m[1];
    else if((m=body.match(/^選項([一二])：(.+?)　?→ ?值 ([A-Za-z_]+)(?:（([^）]+)）)?$/))){
      Object.assign(card.options[m[1]==='一'?0:1],{text:m[2].trim(),value:m[3]});
    }else if((m=body.match(/^選([一二])之後(?:（[^）]*）)?(?:［([^］]+)］)?：(.*)$/))){
      const option=card.options[m[1]==='一'?0:1],cond=m[2]?ctx.cond(m[2],n):[];
      option.then??=[];
      if(/^(?:硬失敗|接 `?shared\.md`? 3\.2)/.test(m[3])){option.fail=/建|病歷/.test(m[3])?'unknown-record':'b-panel';ctx.stage.push(m[3]);continue;}
      option.then.push(...read(m[3],n,cond));
      target=option.then;
    }else if((m=body.match(/^選完之後[^：]*：(.*)$/))){
      if(m[1])card.shared.push(...read(m[1],n));
      target=card.shared;
    }else if((m=body.match(/^後果(?:（[^）]*）)?：(.*)$/))){
      card.outcome=m[1];ctx.stage.push(body);target='stage';
    }else if(/^(?:工程註|［第 \d 輪］)/.test(body))ctx.stage.push(body);
    else ctx.fail(n,'選擇卡裡看不懂的一行：'+body);
  }
  const outcome=[card.outcome||'',...after].join('\n');
  for(const key of ['flag','title','body'])if(!card[key])ctx.fail(lines[0]?.n||0,'選擇卡少了'+{flag:'旗標',title:'標題',body:'內文'}[key]);
  const values=card.options.map(o=>o.value);
  if(values.some(v=>!v))ctx.fail(lines[0]?.n||0,'選擇卡少了選項');
  // 後果 says which answer costs a scratch and which ends the chapter.
  const at=value=>{const m=outcome.match(new RegExp('(?:^|[。；」\\s])(?:維持 )?'+value+'(?:（[^）]*）)?(?:＝|：| ?→ )'));return m?m.index+m[0].length:-1;};
  const starts=values.map(at);
  card.options.forEach((option,i)=>{
    if(starts[i]<0){if(!option.fail&&!/都不加刮痕/.test(outcome))ctx.fail(lines[0]?.n||0,'後果沒有寫到選項 '+option.value);return;}
    const end=starts.filter(s=>s>starts[i]).sort((a,b)=>a-b)[0]??outcome.length;
    const said=outcome.slice(starts[i],end);
    if(/^硬失敗/.test(said)&&!option.fail)ctx.fail(lines[0].n,'後果寫硬失敗，選後台詞沒有接 shared.md 3.2：'+option.value);
    if(/(?:^|[；。，])\s*刮痕 ?\+1/.test(said))option.scar=1;
    if(!option.then?.length&&!option.fail)ctx.fail(lines[0].n,'選項 '+option.value+' 選了之後沒有台詞');
  });
  delete card.outcome;
  if(!card.shared.length)delete card.shared;
  return card;
}

/** Parses one route document. Returns {title, steps:{ID:{label,zone,time,beats:[]}}, rounds, prev}. */
export function parseRoute(route,source){
  const problems=[],lines=source.split(/\r?\n/);
  const fail=(n,text)=>problems.push(`route-${route}.md:${n+1}　${text}`);
  const steps={},order=[];
  let step=null,beat=null;

  const flushBlock=()=>{block=null;};
  let block=null;       // condition shared by the lines up to the next blank
  let last=null;        // the last condition written, for 同上
  let noteCond=null;    // 記入筆記（只有選一）
  let inNotes=false,inStage=false,leaf=null,lastChoice=null,underRollcall=-1;

  const cond=(raw,n)=>{
    try{const c=parseCondition(raw,{route,last});last=c;return c;}catch(error){fail(n,error.message);return [];}
  };
  const stage=()=>beat?beat.stage:step?step.stage:[];
  // Returns items for one spoken line, or null when it was only a remark.
  const spoken=(raw,n,{inline=false,cond:outer=[]}={})=>{
    let text=raw.trim(),conds=[...outer],m,mode=null;
    while((m=text.match(/^［([^］]+)］/))){
      if(/^工程退路/.test(m[1])){stage().push(text);return null;}
      conds.push(...cond(m[1],n));text=text.slice(m[0].length).trim();
    }
    for(const [pattern,name] of MODES)if(pattern.test(text)){mode=name;text=text.replace(pattern,'').trim();break;}
    if(/^（(?:接在|放在)/.test(text)){stage().push(text);return null;}
    // Two speakers written on one line of a beat.
    const parts=inline?[]:splitTop(text);
    if(parts.length>1&&parts.slice(1).every(p=>/^(?:（[^）]+）|[^｜「（]{1,16})｜/.test(p))){
      return parts.flatMap(p=>spoken(p,n,{inline:true,cond:conds})||[]);
    }
    const got=parseSpoken(text,{inline});
    if(!got){
      if(inline&&/^(?:追逐開始|接 |（)/.test(text)){stage().push(text);return null;}
      fail(n,'看不懂的一行：'+raw.trim());return null;
    }
    const {remark,...item}=got;
    if(remark){
      stage().push(remark);
      if(/放在最前/.test(remark))mode='first';
      if(/接在最後/.test(remark))mode='last';
    }
    const full=mergeCond(conds,block?.cond||[]);
    // （看過了就換成：…）: the same moment, worded for someone who has seen it before.
    const again=remark?.match(/^（(.+?)就換成：(.+)）$/);
    if(again){
      const seen=PHRASES[route][again[1]];
      if(!seen){fail(n,'看不懂的換句條件：'+again[1]);return null;}
      return [{...item,if:exceptWhen(full,seen)},{who:item.who,text:again[2],if:mergeCond(full||[],seen)}];
    }
    if(full?.length)item.if=full;
    if(mode)item.mode=mode;
    const out=[item];
    if(remark&&/刮痕 ?\+1/.test(remark))out.push({scar:1,...(full?.length?{if:full}:{})});
    return out;
  };

  for(let n=0;n<lines.length;n++){
    const raw=lines[n],text=raw.trim(),indent=raw.length-raw.trimStart().length;
    let m;
    if((m=raw.match(STEP))){
      step={label:m[2].trim(),zone:m[3],time:(m[4]||'').replace(/^下一筆 ?/,'').trim()||null,stage:[],beats:[]};
      if(step.time==='—')step.time=null;
      if(steps[m[1]])fail(n,'步驟重複：'+m[1]);
      steps[m[1]]=step;order.push(m[1]);beat=null;block=null;inNotes=false;inStage=false;leaf=null;lastChoice=null;
      continue;
    }
    if(/^#{1,2} /.test(raw)){step=null;beat=null;continue;}
    if(!step)continue;
    if((m=raw.match(BEAT))){
      beat={id:m[1],binding:m[2],stage:[],play:[]};
      try{beat.bind=parseBinding(m[2]);}catch(error){fail(n,error.message);beat.bind={auto:true};}
      step.beats.push(beat);block=null;inNotes=false;inStage=false;leaf=null;lastChoice=null;last=null;
      continue;
    }
    if(raw.startsWith('### ')){fail(n,'看不懂的標題：'+text);continue;}
    if(!beat){if(text&&text!=='---')step.stage.push(text);continue;}
    if(!text){
      flushBlock();inStage=false;
      if(leaf){beat.play.push({flyleaf:true});leaf=null;}
      continue;
    }
    if(text==='---')continue;

    if(raw.startsWith('>')){
      const said=text.replace(/^>\s*/,'');
      if(leaf){leaf.push(said);continue;}
      beat.stage.push(said);
      if(/〔持刀者[①-⑤]?〕/.test(said))beat.play.push({mark:'stalker'});
      continue;
    }
    if(leaf){beat.play.push({flyleaf:true});leaf=null;}
    if((m=text.match(/^任務欄：(.+)$/))){beat.goal=/^（不[換變]）$/.test(m[1])?null:m[1].trim();inNotes=false;continue;}

    if((m=text.match(/^記入筆記(?:（(.+)）)?$/))){
      inNotes=true;noteCond=null;block=null;
      if(m[1]&&/^只有(?:選[一二]| ?[A-Z]+)/.test(m[1])){
        if(!lastChoice){fail(n,'「'+m[1]+'」前面沒有選擇卡');continue;}
        const which=/選一/.test(m[1])?0:/選二/.test(m[1])?1:lastChoice.options.findIndex(o=>m[1].includes(o.value));
        if(which<0){fail(n,'筆記的條件對不上選項：'+m[1]);continue;}
        noteCond=[['f',lastChoice.flag,[lastChoice.options[which].value]]];
      }else if(m[1]&&!/^兩邊都記$/.test(m[1]))fail(n,'看不懂的筆記條件：'+m[1]);
      continue;
    }
    if(inNotes&&text.startsWith('- ')){
      let body=text.slice(2),conds=[];
      while((m=body.match(/^［([^］]+)］/))){conds.push(...cond(m[1],n));body=body.slice(m[0].length);}
      m=body.match(/^類：(手|紀錄|人)｜來源：([^｜]+)｜內文：(.+?)(?:｜對得上：.*)?$/);
      if(!m){fail(n,'看不懂的筆記：'+body);continue;}
      let words=m[3].trim(),tail;
      if((tail=words.match(/（只有 ([A-Z]+)）$/))){
        const all=Object.values(steps).flatMap(s=>s.beats).flatMap(b=>b.play).map(i=>i.choice).filter(Boolean);
        const card=all.find(c=>c.options.some(o=>o.value===tail[1]));
        if(card)conds.push(['f',card.flag,[tail[1]]]);else fail(n,'筆記的條件對不上選項：'+tail[1]);
        words=words.slice(0,-tail[0].length);
      }
      const full=mergeCond(conds,noteCond||[]);
      beat.play.push({noteRow:{cat:m[1],source:m[2].trim(),text:words,line:n+1},...(full?.length?{if:full}:{})});
      continue;
    }
    inNotes=false;

    if(/^選擇卡/.test(text)){
      const rows=[];let k=n+1;
      while(k<lines.length&&(/^\s*- /.test(lines[k])||(!lines[k].trim()&&rows.length===0))){
        if(lines[k].trim())rows.push({n:k,text:lines[k].trim(),depth:/^\s+- /.test(lines[k])?1:0});
        k++;
      }
      const prefix=text.match(/^選擇卡(?:（[^）]*）)?(?:［([^］]+)］)?$/);
      if(!prefix)fail(n,'看不懂的一行：'+text);
      const card=parseChoice(rows,{spoken,cond,fail,stage:beat.stage});
      const shared=card.shared;delete card.shared;
      const c=prefix?.[1]?cond(prefix[1],n):[];
      beat.play.push({choice:card,...(c.length?{if:c}:{})});
      if(shared)beat.play.push(...shared);
      lastChoice=card;n=k-1;continue;
    }
    if((m=text.match(/^謎題：正解＝(.+?)（設 `?([A-Z0-9_]+)`?）。錯誤＝(.+?)，硬失敗/))){
      beat.play.push({puzzle:{id:'b-panel',right:m[1].split('，').at(-1),wrong:m[3],flag:m[2]}});beat.stage.push(text);continue;
    }
    if(/^互動（沿用 b-panel 謎題/.test(text)){
      const puzzle={id:'b-panel'};let k=n+1;const after=[];
      for(;k<lines.length&&/^\s*- /.test(lines[k]);k++){
        const body=lines[k].trim().slice(2),deep=/^\s+- /.test(lines[k]);
        if(deep){const got=spoken(body,k,{inline:true});if(got)after.push(...got);continue;}
        beat.stage.push(body);
        const [label]=body.split('：');
        if(/硬失敗/.test(body))puzzle.wrong=label;
        else if((m=body.match(/設 `?([A-Z0-9_]+)`?/))){puzzle.right=label.split('，')[0];puzzle.flag=m[1];}
        else fail(k,'看不懂的謎題選項：'+body);
      }
      if(!puzzle.right||!puzzle.wrong)fail(n,'b-panel 謎題少了選項');
      beat.play.push({puzzle},...after);n=k-1;continue;
    }
    if((m=text.match(/^互動：(.+)$/))||(m=text.match(/^〔(?:動作|按鍵|接話)[：｜](.+)〕$/))){
      beat.play.push({act:m[1].trim(),...(/^〔接話/.test(text)?{held:true}:{}),...(block?.cond?.length?{if:block.cond}:{})});continue;
    }
    if(/^〔互動畫面：B2 底稿|^互動畫面：四份底稿|^（畫面：甲、乙、丙、丁四份底稿/.test(text)){beat.play.push({drafts:true});beat.stage.push(text);continue;}
    if((m=text.match(/^〔持刀者(?:｜([^〕]+)|[①-⑤])?〕(.*)$/))){
      beat.stage.push(text);
      const conds=m[1]?cond(m[1],n):[];
      const only=m[2].match(/^只在 ([A-Z0-9_]+)=([A-Za-z]+)/);
      if(only)conds.push(['f',only[1],[only[2]]]);
      block=conds.length?{cond:conds}:null;
      beat.play.push({mark:'stalker',...(conds.length?{if:conds}:{})});
      continue;
    }
    if((m=text.match(/^〔紙條〕(.+)$/))){
      const first=m[1].match(/「[^」]+」/);
      if(!first){fail(n,'紙條沒有內容');continue;}
      beat.play.push({slip:first[0]});beat.stage.push(m[1]);continue;
    }
    if((m=text.match(/^〔顯示〕(.+)$/))){
      if(/^值班簿扉頁/.test(m[1])){beat.play.push({flyleaf:true});beat.stage.push(m[1]);}
      else if(/^值班名冊/.test(m[1])){beat.play.push({register:true});beat.stage.push(m[1]);}
      else if(/^B2 底稿/.test(m[1])){beat.play.push({drafts:true});beat.stage.push(m[1]);}
      else beat.play.push({paper:m[1]});
      continue;
    }
    if(/^（扉頁｜/.test(text)&&text.endsWith('）')){leaf=[];beat.stage.push(text);continue;}
    if((m=text.match(/^(?:（扉頁）|值班簿扉頁)｜/))){beat.play.push({flyleaf:true});continue;}

    if(/^(?:演出註|工程註|工程退路)(?:（[^）]*）)?[：｜]/.test(text)||/^\*\*[^*]+\*\*：/.test(text)||/^［工程退路/.test(text)){beat.stage.push(text);inStage=true;continue;}
    if(inStage&&/^\d+\. /.test(text)){beat.stage.push(text);continue;}
    inStage=false;

    // 〔答到〕 answered or not: the lines under each heading.
    if((m=text.match(/^- (按了|沒按|答到（YES）|不答（NO，第 1 輪）|答|不答（第 1 輪）|不答（第 2、3 輪）|第 4 輪)(.*)$/))&&beat.play.some(i=>i.mark)){
      beat.stage.push(text);
      const yes=/^(?:按了|答到|答$)/.test(m[1]);
      const flag={ZHANG:'ZHANG_OBS_ROLLCALL_ANSWERED',ZHOU:'ZHOU_ROLLCALL_ANSWERED',CHEN:'CHEN_2F_ROLLCALL_ANSWERED'}[route];
      const c=[['f',flag,[route==='ZHOU'?(yes?'YES':'NO'):String(yes)]]];
      if(/第 1 輪/.test(text))c.unshift(['r',[1]]);
      let k=n+1;const under=[];
      for(;k<lines.length&&/^(?:　|\s{2,}- )/.test(lines[k]);k++){
        const got=spoken(lines[k].trim().replace(/^- /,''),k,{cond:c});if(got)under.push(...got);
      }
      if(under.length){
        if(!beat.play.some(i=>i.rollcall))beat.play.push({rollcall:flag});
        beat.play.push(...under);
      }
      n=k-1;underRollcall=n;continue;
    }
    if(/^- (?:後果：|結束後任務欄)/.test(text)&&route==='ZHOU'){
      beat.stage.push(text);
      if((m=text.match(/^- 結束後任務欄換成「(.+)」/)))beat.play.push({goal:m[1]});
      continue;
    }

    // A condition alone on its line, or a heading that ends in ：, covers the lines below it.
    if((m=text.match(/^((?:［[^］]+］)+)(?:（([^）]*)）|([^｜]*：))?$/))&&!/｜/.test(m[3]||'')){
      const conds=[...m[1].matchAll(/［([^］]+)］/g)].flatMap(x=>cond(x[1],n));
      block={cond:conds};
      beat.stage.push(text);
      const set=(m[2]||'').match(/設為 ([A-Z]+)/);
      if(set)block.set={[conds[0][1]]:set[1]};
      if(block.set){
        // Written at the end of the block: its own lines still read the old value.
        let k=n+1;while(k<lines.length&&lines[k].trim())k++;
        block.setAt=k-1;
      }
      continue;
    }
    // Lines that point at shared.md or at the rounds table instead of spelling a sentence.
    if((m=text.match(/^［([^］]+)］\s*(?:這一句照|接) ?`?(?:shared\.md)?`? ?(.*)$/))){
      const conds=cond(m[1],n),where=m[2];
      if(/「各輪差異」/.test(text)){beat.stage.push(text);continue;}
      const witness=where.match(/7\.5 ?(林婉真|王世榮|謝玉琴|劉志遠)/);
      if(witness)beat.play.push({opener:witness[1],if:conds});
      else if(/7\.4/.test(where))beat.play.push({roundPage:true,if:conds});
      else if(/他當面刮掉/.test(text))beat.play.push({scrapeHere:true,if:conds});
      else fail(n,'看不懂的引用：'+text);
      continue;
    }
    if((m=text.match(/^［([^］]+)］\s*接「他當面刮掉」/))){beat.play.push({scrapeHere:true,if:cond(m[1],n)});beat.stage.push(text);continue;}
    // Remarks.
    if(/^（.*）$/.test(text)&&!/^（[^）]{1,12}）｜/.test(text)){beat.stage.push(text);continue;}
    if(text.startsWith('- ')){fail(n,'看不懂的清單：'+text);continue;}
    if(underRollcall===n-1&&!/｜/.test(text)){beat.stage.push(text);continue;}

    const got=spoken(raw,n);
    if(got)beat.play.push(...got);
    if(block?.setAt===n)beat.play.push({set:block.set,if:block.cond});
  }
  // A goal of （不換） keeps the one before it.
  for(const id of order){
    let goal=null;
    for(const b of steps[id].beats){if(b.goal===null||b.goal===undefined)b.goal=goal;else goal=b.goal;}
  }
  return {steps,order,problems,rounds:parseRounds(lines),previous:parsePrevious(lines),tail:parseTail(lines)};
}

/** The 各輪差異 table: [{row, cells:{1?,2,3,4}, line}]. */
function parseRounds(lines){
  const start=lines.findIndex(l=>/^## 各輪差異/.test(l));
  if(start<0)return [];
  const rows=[];let columns=null;
  for(let n=start+1;n<lines.length&&!/^## /.test(lines[n]);n++){
    if(!lines[n].startsWith('|')){if(rows.length)break;continue;}
    const cells=lines[n].split('|').slice(1,-1).map(c=>c.trim());
    if(!columns){columns=cells.map(c=>Number(c.match(/^第 (\d) 輪/)?.[1])||0);continue;}
    if(/^-+$/.test(cells[0]))continue;
    const row={row:cells[0],line:n+1,cells:{}};
    cells.forEach((c,i)=>{if(columns[i])row.cells[columns[i]]=c;});
    rows.push(row);
  }
  return rows;
}
/** Lines written out below the rounds table. */
function parseTail(lines){
  const start=lines.findIndex(l=>/^## 各輪差異/.test(l));
  if(start<0)return [];
  let n=start+1;while(n<lines.length&&!lines[n].startsWith('|'))n++;while(n<lines.length&&lines[n].startsWith('|'))n++;
  const out=[];
  for(;n<lines.length&&!/^## /.test(lines[n]);n++){
    for(const m of lines[n].matchAll(/(（[^）｜]+）|[^\s｜：「」（）／，。］*]{1,10}(?:（[^）]+）)?)｜(「(?:[^「」]|「[^」]*」)*」|[^／]+)/g)){
      out.push({who:speaker(m[1]),text:m[2].replace(/(。)[A-Z][A-Za-z0-9_]* 拍.*$/,'$1').trim(),line:n+1});
    }
    for(const m of lines[n].matchAll(/([^\s｜：「」（）／，。]{2,6})先講：(「[^」]+」)/g))out.push({who:m[1],text:m[2],line:n+1});
    for(const m of lines[n].matchAll(/中間那句是(「[^」]+」)/g))out.push({who:'值班醫師',text:m[1],line:n+1});
  }
  return out;
}
function parsePrevious(lines){
  const line=lines.find(l=>l.startsWith('`{上一輪那一件}`：'));
  if(!line)return null;
  return Object.fromEntries(line.replace(/^`\{上一輪那一件\}`：|。$/g,'').split('／').map(p=>p.split('＝')));
}

/** Tables in shared.md the routes draw on. */
export function parseShared(source){
  const lines=source.split(/\r?\n/),problems=[];
  const section=(from,to=/^#{2,3} /)=>{
    const a=lines.findIndex(l=>from.test(l));
    if(a<0){problems.push('shared.md　找不到 '+from);return [];}
    let b=a+1;while(b<lines.length&&!to.test(lines[b]))b++;
    return lines.slice(a+1,b);
  };
  const table=rows=>rows.filter(l=>l.startsWith('|')&&!/^\|-/.test(l)).slice(1).map(l=>l.split('|').slice(1,-1).map(c=>c.trim()));
  const quoted=text=>(text.match(/「(?:[^「」]|「[^」]*」)*」/g)||[]);
  const who={陳:'C',張:'Z',周:'W',李:'L'};
  const voices={};
  const all61=section(/^### 6\.1/);
  const split=all61.findIndex(l=>/^四線共用/.test(l));
  for(const row of table(all61.slice(0,split))){
    const key=who[row[0][0]];
    voices[key]={notice:quoted(row[2])[0],chase:quoted(row[3]),rollcall:quoted(row[4])[0],leave:quoted(row[5])[0]};
  }
  const common=Object.fromEntries(table(all61.slice(split)).map(r=>[r[0],r[1]]));
  const scars=['追上，第一道','第二道','第三道'].map(k=>quoted(common[k]||'')[0]);
  const scarSilent=(common['第四道以後']||'').replace(/^（不說話。|）$/g,'');
  const slips=table(section(/^### 6\.4/)).map(r=>({round:+r[0],place:r[1].replace(/，.*|（.*/,''),text:quoted(r[2])[0],other:quoted(r[2])[1]||null}));
  const flyleaf=section(/^### 7\.0/).filter(l=>l.startsWith('>')).map(l=>l.replace(/^>\s*/,''));
  const pages=section(/^### 7\.4/).map(l=>l.match(/^- (\d)：（內心）(.+)$/)).filter(Boolean).map(m=>[+m[1],m[2]]);
  const openers=Object.fromEntries(table(section(/^### 7\.5/)).map(r=>[r[0],r.slice(1).map(c=>{
    const stage=c.match(/^（([^）]+)）/)?.[1]||null;return {text:quoted(c)[0]||null,stage};
  })]));
  const office={};
  for(const r of table(section(/^### 7\.2/))){
    const says=splitTop(r[3]).map(p=>p.match(/^（內心）(.+)$/)?{who:'內心',text:p.slice(4)}:{who:'他',text:quoted(p)[0]});
    office[+r[0]]=says;
  }
  if(!office[2]||!office[3]||!office[4])problems.push('shared.md 7.2　各輪 316 的句子讀不到');
  // 1.1: the walk up to the terminal. The panel itself is ui/SignOutPanel.js.
  const signOut={goal:null,play:[]};
  for(const raw of section(/^### 1\.1/)){
    let l=raw.trim(),conds=[],m;
    if(!l||/^（(?!內心)/.test(l))continue;
    if((m=l.match(/^任務欄：(.+)$/))){signOut.goal=m[1];continue;}
    while((m=l.match(/^［([^］]+)］/))){
      try{conds.push(...parseCondition(m[1]));}catch(error){problems.push('shared.md 1.1　'+error.message);}
      l=l.slice(m[0].length).trim();
    }
    const said=(m=l.match(/^（內心）(.+)$/))?{who:'內心',text:m[1]}:(m=l.match(/^([^：]{1,8})：(「.+」)$/))?{who:m[1],text:m[2]}:null;
    if(!said){problems.push('shared.md 1.1　看不懂：'+raw.trim());continue;}
    signOut.play.push({...said,...(conds.length?{if:conds}:{})});
  }
  // 7.7: the drill tape as it was said, with whose line each one is.
  const score=table(section(/^### 7\.7/)).map(r=>({owner:{ZHANG:'Z',LI:'L',ZHOU:'W',CHEN:'C'}[r[1].match(/^[A-Z]+/)?.[0]],text:quoted(r[2])[0],half:/前半句/.test(r[1])}));
  if(score.length!==9||score.some(s=>!s.owner||!s.text))problems.push('shared.md 7.7　錄音總譜應有九句');
  if(!signOut.goal||!signOut.play.length)problems.push('shared.md 1.1　讀不到');
  if(Object.keys(voices).length!==4)problems.push('shared.md 6.1　四種口氣不齊');
  if(scars.some(s=>!s))problems.push('shared.md 6.1　刮痕台詞不齊');
  if(!/名牌/.test(scarSilent))problems.push('shared.md 6.1　第四道以後的句子讀不到');
  if(flyleaf.length!==4)problems.push('shared.md 7.0　扉頁應有四行');
  if(pages.length!==3)problems.push('shared.md 7.4　應有第 2–4 輪三頁');
  for(const name of ['林婉真','王世榮','謝玉琴','劉志遠'])if(openers[name]?.length!==4)problems.push('shared.md 7.5　'+name+' 應有四輪');
  if(slips.length<10)problems.push('shared.md 6.4　紙條表讀不到');
  return {data:{voices,scars,scarSilent,badge:quoted(common['玩家看見他的名牌']||'')[0],slips,flyleaf,roundPages:Object.fromEntries(pages),openers,office,signOut,score},problems};
}

/** Sentences a rounds-table cell spells out, in order. Unquoted thoughts end where the
    next instruction starts. */
export function cellSpeech(cell){
  const out=[],text=cell;
  let i=0;
  while(i<text.length){
    if(text.startsWith('（內心）',i)){
      let j=i+4,q=0;
      if(text[j]==='｜')j++;
      const from=j;
      for(;j<text.length;j++){
        if(text[j]==='「')q++;else if(text[j]==='」')q--;
        if(q<=0&&'／；　）'.includes(text[j]))break;
        if(q<=0&&text[j]==='。'&&/^。(?:底聯那句換|其餘只剩|照記|旗標設|王的兩頁|最後一頁換|同樣拿掉)/.test(text.slice(j))){j++;break;}
        // 「…。林：「…」」: the next speaker starts.
        if(q<=0&&text[j]==='。'&&/^。[^。「」（）]{1,8}：「/.test(text.slice(j))){j++;break;}
      }
      out.push(text.slice(from,j).trim().replace(/^「(.*)」$/,'$1'));i=j;continue;
    }
    if(text[i]==='「'){
      let q=0,j=i;
      for(;j<text.length;j++){if(text[j]==='「')q++;else if(text[j]==='」'&&--q===0)break;}
      out.push(text.slice(i,j+1));i=j+1;continue;
    }
    i++;
  }
  return out;
}
