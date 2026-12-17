// These are the actual choices made at the ward, on the gallery and in the hall.
// Keep the circular assignment out of the induction sheet.
export const induction=[
  ['舊線來電','紅燈顯示 404，錄下呼吸聲就切斷。不要回話。'],
  ['走廊點名','聽見有人點名，關掉手電筒，聽完再走。別替任何人答到。'],
  ['床邊要水','408C 的杯沿敲兩短一長。牆裡若多敲一下，立刻把杯子倒扣。'],
  ['空白單據','主任遞來出院單，先核對底聯。空白的地方絕對不能簽。'],
  ['夜間遊戲','看見跳房子的方格，留最後一格空著。有人問你叫什麼，不要回答。']
];

// Derived from the existing checkpoint, never a separate quest state.
export function shiftChapter(run,step){
  const done=run.completedStoryModules||[];
  if(step==='M9')return {title:'最後交班',goal:'用自己的名字簽退，走出這個夜班。',revealed:true};
  if(step==='B2'||done.includes('M7'))return {title:'取回姓名',goal:'核對火災原件，再回 316 簽退。',revealed:true};
  if(step==='M7'||done.includes('M6'))return {title:'打破輪迴',goal:'打開封存層，找回被剪掉的姓名。',revealed:true};
  if(done.includes('M2')||step==='M6')return {title:'重複的夜班',goal:'找出誰在同一晚簽了兩次到。',revealed:true};
  return {title:'當班任務',goal:'按班表巡房，平安等到交班。',revealed:false};
}
export const doubleShift='打卡機吐出兩張出勤聯。右下角都有我灑的咖啡，連缺口都對得上。上聯寫著今晚，底聯的上班時間卻是明早 04:09。';
export const returnTicket='紙條背面是我的筆跡。「04:09，我在簽退欄寫了『值班醫師』。推開門，打卡機又吐出兩張上班卡。下次，去火災名冊裡找自己的名字。」';

// Each scene stands alone. No order, key, access flag or extra trip is required.
export const chalkScenes={
 lobby:{place:'一樓大廳的告示架',title:'一張沒人領的號碼紙',mark:'等媽媽',
   story:'號碼紙背面有一排小腳印。志工說，當年有個女孩每天陪等家屬的孩子跳格子。\n「她從來不肯跳最後一格。」',
   safe:'把號碼紙夾回空格外',risk:'替女孩在最後一格答到',
   kept:'紙背多了一行蠟筆字。「謝謝你。我在等人來接，還不能走。」',
   broken:'「到。」我的聲音從空椅子底下傳來。叫號燈亮了，整排椅子一起往下陷。'},
 office:{place:'三樓行政辦公室的布告欄',title:'小滿的輪值表',mark:'代班',
   story:'一張作業紙被釘成了班表。星期一到星期日，都是歪歪斜斜的「葉小滿」。末格還空著。\n「大哥哥，幫我代一天，好不好？」',
   safe:'把假單別在紙邊，讓末格空著',risk:'在末格簽名替她代班',
   kept:'紙下壓著半張假單。「小滿，妳是來陪媽媽上班的，不用一輩子替她守著走廊。」',
   broken:'筆尖陷了進去。下一張、再下一張，每個星期日都多了一個我的手印。'},
 ward:{place:'四樓護理站對面的牆',title:'沒有出口的跳房子',mark:'回家',
   story:'六個歪斜的方格，末格外面畫了一扇門。門旁有兩雙鞋，一大一小。\n玻璃另一側的小女孩問：「你叫什麼？我寫好，你就能過來了。」',
   safe:'不說姓名，把門畫開',risk:'把自己的名字填進末格',
   kept:'門裡伸出一隻大手。小滿放下粉筆，先把那雙小鞋往門口推了推。',
   broken:'格子裡那個穿白袍的人轉過身來。我往後退，他卻還牽著小滿的手。'}
};
export function chalkEnding(e){
  const pages=Object.keys(chalkScenes).map(key=>e['rule:chalk:'+key]);
  if(!pages.every(Boolean))return '';
  return pages.every(page=>page.category==='witness')
    ?'清晨，志工在門外撿到兩雙沾著粉筆灰的鞋。小滿的輪值表終於空了一天。'
    :'志工擦掉了最後一格。到了晚上，格子又出現了。小滿在旁邊畫了兩個人，一個穿著我的白袍。';
}
export function fileChalk(manager,key,choice){
  const scene=chalkScenes[key],id='rule:chalk:'+key,e=manager.runSave.evidence;
  if(!scene||e[id]||e['archive:verdict']||manager.runSave.runEnded||!['kept','broken'].includes(choice))return false;
  manager.recordEvidence({id,category:choice==='kept'?'witness':'route',milestone:manager.currentRouteStep,visibleText:scene.title+'　'+scene[choice]});
  return true;
}
