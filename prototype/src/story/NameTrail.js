import {identityNotes} from './NightPromises.js';

// Reconstruct the pocket card from the player's last saved shift. No new gate,
// counter or identity answer is stored, including when an old save resumes.
const starts={
 LI:['三樓 316 門口','還沒碰到筆，手就擺好了蓋章的姿勢。','我把印章反握，印面朝向自己。'],
 ZHANG:['四樓護理站','我提早來報到，護理師卻說我剛走過。','我的拇指在杯口摸了一圈，停在一個小缺口上。'],
 ZHOU:['八樓院史長廊','第一眼看見合照，我先去找相機當時擺在哪裡。','我往後退半步，習慣性地把左眼貼近取景框。'],
 CHEN:['跨院天橋','天橋上空無一人，我的手卻像還握著輪椅。','我的左手先抬車把，避開地磚縫。']
};
export const nameReason='名牌被刮空了。找回自己的名字，才能簽退。';

export function redThread(run){
 const e=run.evidence||{};
 const voices=Object.keys(e).filter(k=>k.startsWith('rule:voice:')).length;
 const pages=Object.values(e).filter(v=>v.id?.startsWith('rule:chalk:'));
 if(!voices&&!pages.length)return '';
 const hand=starts[run.currentIdentity]?.[2];
 if(!hand)return '';
 const trace=pages.some(v=>v.category==='route')?'我答到的那格浮出別人的指印。':'空格透出了我自己的手影。';
 if(voices>=4||e['rule:homecoming'])return '四段證詞拼成一張離院聯。有人先蓋了「已接回」，媽媽卻還在樓上。小滿只信她認得的動作。換我試一次。'+hand;
 if(voices===3)return '第三條紅線穿過「家屬簽收」。簽名和前兩張一樣，握筆的手卻換了邊。還差一角。'+hand;
 if(voices===2)return '兩道摺痕接上了。小滿在背面寫著「他學會媽媽的聲音了。我要看她的手。」'+hand;
 return '小滿教我遮住名字，只看手。'+(pages.length?trace:'我把紅線壓在交班紙上，紙背浮出一道舊摺痕。')+hand;
}

export function nameTrail(run,{signing=false}={}){
 const start=starts[run.currentIdentity];
 if(!start)return [];
 const done=run.completedStoryModules||[],e=run.evidence||{};
 const [first,late]=identityNotes(run);
 const lines=['最早的記憶｜'+(first||start[0]+'。'+start[1])];
 if(!signing&&done.includes('M2'))lines.push('兩張出勤聯上都有上班時間。沒有一張簽退。');
 if(e['4b:home404'])lines.push(e['4b:home404'].category==='witness'?
   '404 的母親用杯把的方向認出兒子。就算紙上寫著已離院，身體還記得自己的習慣。':
   '我替 404 簽了名，紙上卻寫著家屬已離院。簽退時，還會有人替我拿筆嗎？');
 if(!signing&&done.includes('M6'))lines.push('六樓留下我的筆跡。「上次只簽了值班醫師，推開門又是昨晚。」');
 if(late)lines.push('手還記得｜'+late);
 if(e['archive:verdict']&&!late)lines.push('名冊記的是所有人。只有我自己記得從哪裡開始值班。');
 const thread=redThread(run);
 if(thread)lines.push('小滿的拓印｜'+thread);
 return lines;
}

export function nameCard(run){
 const notes=nameTrail(run);
 if(!notes.length||run.runEnded)return;
 const latest=run.completedStoryModules?.includes('M6')?notes.filter(t=>!t.startsWith('小滿')).at(-1):notes.at(-1);
 const memory=latest.startsWith('小滿')?'拓印・'+starts[run.currentIdentity][2]:latest.replace(/^最早的記憶｜|^手還記得｜/,'');
 return {reason:run.completedStoryModules?.includes('M7')?'簽退前，比對名冊與第一段記憶。':nameReason,memory};
}
