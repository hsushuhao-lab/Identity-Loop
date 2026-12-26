// Turns parsed route scripts into the data the game reads: replaced lines become
// conditions, notes become CaseNotes ids, the rounds tables are applied and the
// other doctor's cues are put in their places.
import { StoryError, cellSpeech, exceptWhen, mergeCond } from './parse.mjs';
import { EDITS, TURNS } from './edits.mjs';
import { CASE_NOTES } from '../../src/story/CaseNotes.js';
import { ROUTE_STEPS, IDENTITY_ROUTES } from '../../src/story/IdentityRoutes.js';

const TABS={手:'hand',紀錄:'record',人:'person'};
const OTHER={ZHANG:{who:'C',radical:'阝'},CHEN:{who:'Z',radical:'弓'},LI:{who:'W',radical:'冂'},ZHOU:{who:'L',radical:'木'}};
const SLIP_PLACE={'刀我借走了':'316','我回過頭':'天橋','我答了':'急診','這一層沒有我的紀錄':'B2 門口'};
const isSay=item=>typeof item.text==='string'&&!!item.who;
const rounds=item=>item.if?.find(c=>c[0]==='r')?.[1]||[1,2,3,4];
const playable=item=>rounds(item).length>0;

export function compileRoute(route,parsed,shared){
  const problems=[...parsed.problems],edits=EDITS[route];
  const bad=text=>problems.push(`route-${route}　${text}`);
  const name=(step,beat)=>`${step}:${beat.id}`;
  const beats=new Map();
  const {voices}=shared,other=OTHER[route];

  const noteId=(row,where)=>{
    const words=row.text.replaceAll('「'+other.radical+'」','「{偏旁}」');
    const photo=words.match(/^計數器 36。最後一格是(.+)。還沒洗。$/);
    const hit=CASE_NOTES[route].find(n=>n.cat===TABS[row.cat]&&n.source===row.source&&(n.text===words||(photo&&n.text==='計數器 36。最後一格是{拍攝內容}。還沒洗。')));
    if(!hit){bad(`${where} 第 ${row.line} 行的筆記在 CaseNotes.js 找不到：${row.cat}｜${row.source}｜${row.text}`);return null;}
    return {note:hit.id,...(photo?{vars:{拍攝內容:photo[1]}}:{})};
  };
  const voiceOf=text=>{
    const v=voices[other.who];
    for(const [key,value] of Object.entries(v)){
      if(Array.isArray(value)){const i=value.indexOf(text);if(i>=0)return key+':'+i;}
      else if(value===text)return key;
    }
    return null;
  };
  const say=item=>{
    const out={who:item.who,text:item.text.replaceAll('一個「'+other.radical+'」','一個「{偏旁}」').replaceAll('偏旁：「'+other.radical+'」','偏旁：「{偏旁}」')};
    if(item.who==='他'){const v=voiceOf(item.text);if(v)out.voice=v;}
    if(item.if?.length)out.if=item.if;
    return out;
  };
  const list=(items,where)=>{
    const out=[],head=[];
    for(const item of items){
      const last=()=>[...out].reverse().find(i=>isSay(i)&&!i.swapped);
      const cond=item.if?.length?{if:item.if}:{};
      if(isSay(item)){
        const line=say(item);
        if(item.mode==='swap'){
          const base=last();
          if(!base){bad(where+' 「換成」前面沒有台詞：'+item.text);continue;}
          base.if=exceptWhen(base.if,item.if||[]);line.swapped=true;
        }
        (item.mode==='first'?head:out).push(line);
      }else if(item.opener){
        const base=last(),line=shared.openers[item.opener];
        if(!base||base.who!==item.opener){bad(where+' shared 7.5 要換的那一句不是'+item.opener+'講的');continue;}
        base.if=exceptWhen(base.if,item.if);
        for(const r of item.if.find(c=>c[0]==='r')[1]){
          if(!line[r-1].text)bad(`shared.md 7.5 ${item.opener} 第 ${r} 輪沒有台詞`);
          else out.push({who:item.opener,text:line[r-1].text,if:[['r',[r]],...base.if.filter(c=>c[0]!=='r')],swapped:true});
        }
      }else if(item.roundPage){
        for(const r of item.if.find(c=>c[0]==='r')[1])out.push({who:'內心',text:shared.roundPages[r],if:[['r',[r]]]});
      }else if(item.slip)out.push({who:'紙條',text:item.slip,...cond});
      else if(item.paper){
        const m=item.paper.match(/^([^，：。「]{2,14})[，：](.+)$/);
        out.push({who:m?m[1].replace(/^牆上的/,''):'紙本紀錄',text:m?m[2]:item.paper,...cond});
      }else if(item.noteRow){const n=noteId(item.noteRow,where);if(n)out.push({...n,...cond});}
      else if(item.choice){
        const c=item.choice;
        out.push({choice:{flag:c.flag,title:c.title,body:c.body,options:c.options.map(o=>({text:o.text,value:o.value,...(o.scar?{scar:1}:{}),...(o.fail?{fail:o.fail}:{then:list(o.then,where)})}))},...cond});
      }else if(item.act)out.push(/敲四下，停，敲九下/.test(item.act)?{act:'knock',label:'敲四下，停，敲九下',...cond}:{act:item.held?'hold':'press',label:item.act,...cond});
      else if(item.rollcall)out.push({rollcall:item.rollcall,...(/^ZHOU/.test(item.rollcall)?{yes:'YES',no:'NO'}:{yes:'true',no:'false',hunt:true}),...cond});
      else if(item.scrapeHere||item.mark)continue;
      // The three rules are read on the first night only (shared.md 7.0).
      else if(item.flyleaf)out.push({flyleaf:true,if:[['r',[1]]]});
      else out.push({...item});
    }
    return [...head,...out];
  };

  for(const step of parsed.order){
    if(step==='M9')continue;
    for(const beat of parsed.steps[step].beats){
      beat.marks=beat.play.filter(i=>i.mark).length;
      beat.play=list(beat.play,name(step,beat));
      beats.set(name(step,beat),beat);
    }
  }

  // --- anchors -----------------------------------------------------------
  const walk=function*(items){
    for(let i=0;i<items.length;i++){
      yield [items,i];
      for(const option of items[i].choice?.options||[])if(option.then)yield* walk(option.then);
    }
  };
  const find=(beat,at,round,where)=>{
    let hits=[];
    for(const [items,i] of walk(beat.play)){
      const item=items[i];
      if(isSay(item)&&item.text.includes(at)&&(!round||rounds(item).includes(round)))hits.push([items,i]);
    }
    if(hits.length>1){const plain=hits.filter(([l,i])=>!l[i].if);if(plain.length===1)hits=plain;}
    if(hits.length!==1){bad(`${where}：錨點「${at}」找到 ${hits.length} 句`);return null;}
    return hits[0];
  };
  const place=(beat,where,item,round,label,state)=>{
    if(where==='first'){beat.play.splice(state.head++,0,item);return;}
    if(where==='last'){
      let i=beat.play.length;while(i>0&&(beat.play[i-1].note||beat.play[i-1].set))i--;
      beat.play.splice(i,0,item);return;
    }
    const at=where.before??where.after,hit=find(beat,at,state.anyRound?null:round,label);
    if(!hit)return;
    const [items,i]=hit;
    // A cue or an action happens only when the line it hangs on is spoken.
    const own=mergeCond(items[i].if||[],item.if||[]);
    if(!isSay(item)&&!item.set&&own?.length&&items[i].if)item.if=own;
    items.splice(where.before!=null?i:i+1,0,item);
  };
  const speech=(from,row,round,label)=>{
    const pick=(pool,has,at)=>{
      const hits=pool.filter(p=>(p.text??p).includes(has));
      if(!hits.length){bad(`${label}：${at}找不到「${has}」`);return null;}
      return hits[0];
    };
    if(typeof from==='string')return pick(cellSpeech(row.cells[round]||'').map(text=>({text})),from,`第 ${round} 輪那一格`);
    if(from.cell)return pick(cellSpeech(row.cells[from.cell]||'').map(text=>({text})),from.has,`第 ${from.cell} 輪那一格`);
    if(from.tail)return pick(parsed.tail,from.tail,'「各輪差異」表下面');
    if(from.office)return pick(shared.office[from.office]||[],from.has,'shared.md 7.2 ');
    if(from.voice)return {text:voices[other.who][from.voice],voice:from.voice};
    if(from.staging){
      const text=row.cells[round],a=text.indexOf(from.staging[0]),b=text.indexOf(from.staging[1],a);
      if(a<0||(b<0)){
        // The last sentence of a cell often has no full stop.
        if(a>=0&&text.endsWith(from.staging[1].replace(/。$/,'')))return {text:text.slice(a)+'。'};
        bad(`${label}：第 ${round} 輪那一格找不到「${from.staging[0]}…${from.staging[1]}」`);return null;
      }
      const cut=text.slice(a,b+from.staging[1].length);
      return {text:/[。？！]$/.test(cut)?cut:cut+'。'};
    }
    throw new Error('unknown source');
  };
  const bare=(who,text)=>who==='內心'?text.replace(/^「(.*)」$/,'$1'):text;

  const apply=(beat,ops,row,round,label)=>{
    const state={head:0,anyRound:true},only=round?[['r',[round]]]:[];
    for(const o of ops){
      const cond=mergeCond(only,o.if||[]);
      switch(o.kind){
        case 'ok':break;
        case 'swap':{
          const words=speech(o.from,row,round,label);if(!words)break;
          const hit=find(beat,o.at,round,label);if(!hit)break;
          const [items,i]=hit,base=items[i];
          const line={who:words.who&&words.who!==base.who&&o.from.tail?words.who:base.who,text:bare(base.who,words.text),if:mergeCond(base.if||[],cond)};
          base.if=exceptWhen(base.if,cond);
          items.splice(i+1,0,line);break;
        }
        case 'drop':for(const at of o.at){const hit=find(beat,at,round,label);if(hit)hit[0][hit[1]].if=exceptWhen(hit[0][hit[1]].if,cond);}break;
        case 'keep':{
          for(const at of o.at)find(beat,at,round,label);
          for(const item of beat.play)if(isSay(item)&&rounds(item).includes(round)&&!o.at.some(at=>item.text.includes(at)))item.if=exceptWhen(item.if,cond);
          break;
        }
        case 'add':{
          const words=speech(o.from,row,round,label);if(!words)break;
          const who=o.who||words.who;
          place(beat,o.where,{who,text:bare(who,words.text),...(words.voice?{voice:words.voice}:{}),if:cond},round,label,state);break;
        }
        case 'again':{
          const hit=find(beat,o.at,round,label);if(!hit)break;
          const [items,i]=hit,base=items[i];
          items.splice(i+1,0,{...base,if:cond});base.if=exceptWhen(base.if,cond);break;
        }
        case 'noNote':case 'alwaysNote':{
          const ids=new Set(CASE_NOTES[route].filter(n=>n.text.startsWith(o.text)).map(n=>n.id));
          const item=beat.play.find(i=>ids.has(i.note));
          if(!item){bad(`${label}：這一拍沒有筆記「${o.text}…」`);break;}
          item.if=exceptWhen(item.if,only);
          if(o.kind==='alwaysNote')beat.play.push({note:item.note,if:only});
          break;
        }
        case 'noChoice':case 'noRollcall':{
          const item=beat.play.find(i=>o.kind==='noChoice'?i.choice:i.rollcall);
          if(!item){bad(`${label}：這一拍沒有${o.kind==='noChoice'?'選擇卡':'點名'}`);break;}
          item.if=exceptWhen(item.if,only);break;
        }
        case 'card':{
          const item=beat.play.find(i=>i.choice),words=speech(o.from,row,round,label);
          if(!item||!words||!item.choice.body.includes(o.at)){bad(`${label}：選擇卡內文沒有「${o.at}」`);break;}
          (item.choice.bodyIn??={})[round]=item.choice.body.replace(o.at,words.text.replace(/^「|」$/g,''));break;
        }
        case 'cardFree':{const item=beat.play.find(i=>i.choice);if(item)(item.choice.freeIn??=[]).push(round);else bad(label+'：沒有選擇卡');break;}
        case 'set':beat.play.push({set:o.flags,if:cond});break;
        case 'setAfter':place(beat,{after:o.at},{set:o.flags,if:cond},round,label,state);break;
        case 'limit':{const hit=find(beat,o.at,round,label);if(hit)hit[0][hit[1]].if=mergeCond(hit[0][hit[1]].if||[],o.if);break;}
        case 'bind':(beat.bindIn??={})[round]=o.to;break;
        case 'skip':(beat.skipIn??=[]).push(round);break;
        default:throw new Error('unknown op '+o.kind);
      }
    }
  };

  // A roll call the script tells in prose only.
  const roll=edits.rollcall||{};
  for(const [id,{flag,after}] of Object.entries(roll)){
    const beat=beats.get(id),hit=beat&&find(beat,after,null,id);
    if(hit)hit[0].splice(hit[1]+1,0,{rollcall:flag,yes:'true',no:'false',hunt:true,if:[['r',[1,2,3]]]});
  }

  // --- the rounds table ----------------------------------------------------
  const known=new Set(Object.keys(edits.rounds));
  for(const row of parsed.rounds){
    const edit=edits.rounds[row.row];known.delete(row.row);
    if(!edit){bad(`「各輪差異」第 ${row.line} 行「${row.row}」沒有對應的處理（scripts/story/edits.mjs）`);continue;}
    const beat=edit.beat&&beats.get(edit.beat);
    if(edit.beat&&!beat){bad(`「各輪差異」${row.row} 指到不存在的 ${edit.beat}`);continue;}
    const source={};
    for(const r of [2,3,4]){
      const text=row.cells[r]||'';
      const same=text.match(/^同第 (\d) 輪/)?.[1]||(/^同左/.test(text)?r-1:null);
      let ops=edit[r],from=r;
      if(!ops&&same){from=source[same]||+same;ops=edit[from];}
      if(!ops&&(!text||/^(?:照播|原文|依旗標)/.test(text)))continue;
      if(!ops){bad(`「各輪差異」${row.row} 第 ${r} 輪沒有對應的處理：${text}`);continue;}
      source[r]=from;
      if(!beat)continue;
      const use=from===r?row:{...row,cells:{...row.cells,[r]:row.cells[from]}};
      apply(beat,ops,use,r,`${edit.beat} 第 ${r} 輪`);
    }
  }
  for(const left of known)bad(`edits.mjs 的「${left}」在「各輪差異」表裡已經沒有這一列`);
  for(const [id,ops] of Object.entries(edits.more||{})){
    const beat=beats.get(id);if(!beat){bad('edits.mjs 指到不存在的 '+id);continue;}
    // Added in order, so later lines can stand after earlier ones.
    apply(beat,ops,{cells:{}},null,id);
  }

  // --- slips left by the other doctor (shared.md 6.4) ------------------------
  for(const [id,beat] of beats){
    for(let i=0;i<beat.play.length;i++){
      const slip=beat.play[i];
      if(slip.who!=='紙條'||!rounds(slip).includes(1))continue;
      const place=Object.entries(SLIP_PLACE).find(([has])=>slip.text.includes(has))?.[1];
      if(!place){bad(`${id}：紙條不在 shared.md 6.4：${slip.text}`);continue;}
      const more=shared.slips.filter(s=>s.place===place&&s.round>1&&!beat.play.some(o=>o!==slip&&o.who==='紙條'&&o.text===s.text));
      const extra=more.flatMap(s=>{
        const r=place==='316'?[s.round]:rounds(slip).filter(n=>n>=s.round);
        if(!r.length)return [];
        if(!s.text.includes('{上次簽錯的名字}'))return [{who:'紙條',text:s.text,if:[['r',r]]}];
        return [{who:'紙條',text:s.text,if:[['r',r],['p','signedWrongBefore']]},{who:'紙條',text:s.other,if:[['r',r],['p','neverSignedWrong']]}];
      });
      // One slip under the chain, always the newest. Elsewhere they pile up.
      if(place==='316')slip.if=mergeCond(slip.if||[],[['r',[1]]]);
      beat.play.splice(i+1,0,...extra);i+=extra.length;
    }
  }

  // --- consequences that hang on a fixed sentence ------------------------------
  const only=item=>item.if?.length?{if:item.if}:{};
  const seen=new Set();
  for(const [,beat] of beats){
    const visit=items=>{
      for(let i=0;i<items.length;i++){
        const item=items[i];
        for(const option of item.choice?.options||[])if(option.then)visit(option.then);
        if(!isSay(item)||!playable(item))continue;
        const before=[],after=[];
        for(const turn of TURNS){
          if(!item.text.includes(turn.has)||(turn.who&&turn.who!==item.who))continue;
          seen.add(turn.name);
          before.push(...turn.before||[]);after.push(...turn.after||[]);
          if(turn.scar&&!items.slice(i+1,i+3).some(n=>n.scar))after.push({scar:1});
        }
        items.splice(i+1,0,...after.map(x=>({...x,...only(item)})));
        items.splice(i,0,...before.map(x=>({...x,...only(item)})));
        i+=before.length+after.length;
      }
    };
    visit(beat.play);
  }
  for(const turn of TURNS)if(!seen.has(turn.name)&&!turn.except?.includes(route))bad(`沒有一句是「${turn.name}」（edits.mjs 找的是「${turn.has}」）`);
  for(const [id,entries] of Object.entries(edits.cues||{})){
    const beat=beats.get(id),state={head:0};
    if(!beat){bad('edits.mjs 的 cue 指到不存在的 '+id);continue;}
    for(const [where,cue,opts={},cond] of entries){
      const item={cue,...opts,...(cond?{if:cond}:{})};
      if(where==='last')beat.play.push(item);else place(beat,where,item,null,id+' cue '+cue,state);
    }
  }
  for(const [id,entries] of Object.entries(edits.acts||{})){
    const beat=beats.get(id);if(!beat){bad('edits.mjs 的動作指到不存在的 '+id);continue;}
    for(const [where,act] of entries)place(beat,where,{...act},null,id+' 動作',{head:0});
  }
  for(const [id,entries] of Object.entries(edits.holds||{})){
    const beat=beats.get(id);if(!beat){bad('edits.mjs 的停頓指到不存在的 '+id);continue;}
    for(const [at,ms] of entries){const hit=find(beat,at,null,id+' 停頓');if(hit)hit[0][hit[1]].hold=ms;}
  }
  // Two objects in one beat: the second is where the drafts are read.
  for(const [id,beat] of beats){
    const drafts=beat.play.find(i=>i.drafts);
    if(!drafts||beat.bind.ids?.[1]!=='B2_ARCHIVE_TERMINAL')continue;
    const goal=beat.stage.map(s=>s.match(/任務欄換成「(.+?)」/)?.[1]).find(Boolean);
    if(!goal)bad(id+' 看完便條之後的任務欄讀不到');
    Object.assign(drafts,{at:beat.bind.ids[1],goal});beat.bind={...beat.bind,ids:beat.bind.ids.slice(0,1)};
  }
  for(const [id,beat] of beats)if(beat.marks&&!(id in (edits.cues||{}))&&!beat.play.some(i=>i.rollcall))bad(`${id} 標了〔持刀者〕，edits.mjs 沒有對應的 cue`);

  // The drill tape: whose voice each line is, and how long the empty places are.
  const own=CASE_NOTES[route]&&{ZHANG:'Z',LI:'L',ZHOU:'W',CHEN:'C'}[route];
  for(const [id,beat] of beats){
    if(!beat.play.some(i=>i.who==='錄音'))continue;
    let next=0;
    const out=[];
    for(const item of beat.play){
      if(item.who==='錄音'){
        const whole=shared.score.findIndex((s,i)=>i>=next&&(s.text===item.text||(s.half&&s.text.endsWith(item.text.slice(1)))));
        if(whole<0){bad(`${id}：錄音這一句不在 shared.md 7.7 的總譜裡，或順序不對：${item.text}`);continue;}
        const line=shared.score[whole];
        const missing=shared.score.slice(next,whole),since=out.slice(out.findLastIndex(i=>i.who==='錄音')+1),filled=since.some(i=>i.act||/^空白/.test(i.text||''));
        if(missing.some(s=>s.owner!==own))bad(`${id}：總譜第 ${whole+1} 句之前少了別人的句子`);
        if(line.owner===own&&!line.half)bad(`${id}：${item.text} 是玩家自己那一句，帶子裡應該是空白`);
        if((missing.length&&!filled)||(line.half&&line.owner===own))out.push({blank:1.5});
        out.push({...item,tape:line.half?['L','C','W','Z'].filter(v=>v!==own).join(''):line.owner});
        next=whole+1;
      }else out.push(item);
    }
    beat.play=[{tape:'start'},...out,{tape:'stop'}];
  }

  // --- output -----------------------------------------------------------------
  const tidy=items=>items.filter(playable).map(item=>{
    const {swapped,mode,...rest}=item;
    if(rest.if&&!rest.if.length)delete rest.if;
    if(rest.if?.length===1&&rest.if[0][0]==='r'&&rest.if[0][1].length===4)delete rest.if;
    if(rest.choice)rest.choice={...rest.choice,options:rest.choice.options.map(o=>o.then?{...o,then:tidy(o.then)}:o)};
    return rest;
  });
  // The same sentence written for several rounds is one line.
  const joined=items=>{
    const out=[],key=i=>JSON.stringify({...i,if:(i.if||[]).filter(c=>c[0]!=='r')});
    for(const item of items){
      const twin=item.if?.some(c=>c[0]==='r')&&out.slice(-3).find(o=>o.if?.some(c=>c[0]==='r')&&key(o)===key(item));
      if(!twin){out.push(item);continue;}
      const mine=twin.if.find(c=>c[0]==='r'),r=[...new Set([...mine[1],...rounds(item)])].sort();
      twin.if=[['r',r],...twin.if.filter(c=>c!==mine)];
    }
    return out;
  };
  let goal=null;
  const steps={};
  const wanted=IDENTITY_ROUTES[route];
  if(JSON.stringify(parsed.order)!==JSON.stringify(wanted))bad('步驟順序與 IdentityRoutes.js 不同：'+parsed.order.filter((s,i)=>s!==wanted[i]).join('、'));
  for(const step of parsed.order){
    const {label,zone,time,beats:own,stage}=parsed.steps[step];
    if(ROUTE_STEPS[step]&&ROUTE_STEPS[step].zoneId!==zone)bad(`${step} 的樓層是 ${zone}，IdentityRoutes.js 是 ${ROUTE_STEPS[step].zoneId}`);
    steps[step]={label,time,stage,beats:step==='M9'?[]:own.map(b=>{goal=b.goal??goal;const at=goal;goal=b.play.findLast(i=>i.goal)?.goal??goal;return {id:b.id,goal:at,bind:b.bind,...(b.bindIn?{bindIn:b.bindIn}:{}),...(b.skipIn?{skipIn:b.skipIn}:{}),play:tidy(joined(b.play)),stage:b.stage};}),
      ...(edits.leave?.[step]?{leave:edits.leave[step]}:{})};
    if(step!=='M9'&&!own.length)bad(step+' 沒有任何一拍');
  }
  if(problems.length)throw new StoryError(problems);
  return steps;
}
