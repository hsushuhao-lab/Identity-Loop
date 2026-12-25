// The red thread of 小滿's side story: what the hand remembers, never a name.
const starts={
 LI:'我把印章反握，印面朝向自己。',
 ZHANG:'我的拇指在杯口摸了一圈，停在一個小缺口上。',
 ZHOU:'我往後退半步，習慣性地把左眼貼近取景框。',
 CHEN:'我的左手先抬車把，避開地磚縫。'
};
export function redThread(run){
 const e=run.evidence||{};
 const voices=Object.keys(e).filter(k=>k.startsWith('rule:voice:')).length;
 const pages=Object.values(e).filter(v=>v.id?.startsWith('rule:chalk:'));
 if(!voices&&!pages.length)return '';
 const hand=starts[run.currentIdentity];
 if(!hand)return '';
 const trace=pages.some(v=>v.category==='route')?'我答到的那格浮出別人的指印。':'空格透出了我自己的手影。';
 if(voices>=4||e['rule:homecoming'])return '四段證詞拼成一張離院聯。有人先蓋了「已接回」，媽媽卻還在樓上。小滿只信她認得的動作。換我試一次。'+hand;
 if(voices===3)return '第三條紅線穿過「家屬簽收」。簽名和前兩張一樣，握筆的手卻換了邊。還差一角。'+hand;
 if(voices===2)return '兩道摺痕接上了。小滿在背面寫著「他學會媽媽的聲音了。我要看她的手。」'+hand;
 return '小滿教我遮住名字，只看手。'+(pages.length?trace:'我把紅線壓在交班紙上，紙背浮出一道舊摺痕。')+hand;
}
