// Two pianos and one tune.
//
// The grand in the corner of the lobby was a present of the night shift; whoever sits down can play. On its
// stand is the first line of a tune, the second is torn off. When the first line has been played, a piano
// upstairs answers with one note: the upright beside the stage of the old hall, under its sheet. The other
// half of the page is there. Played together the two lines say who used to sit side by side: a very small
// hand and a very straight one, and both names scraped off. Nothing of it is needed for the shift.
//
// The tune is the song everybody knows from school (J. P. Ordway, 1868; in the public domain), written in
// numbers. Kept in runSave.evidence as piano:first, piano:sheet, piano:duet. Wording: shared.md 6.12.
export const TUNE=Object.freeze({first:Object.freeze([5,3,5,8,6,8,5]),second:Object.freeze([5,1,2,3,2,1,2])});
const signs=notes=>notes.map(n=>n===8?'i':n).join('　');
export const PIANOS=Object.freeze({lobby:Object.freeze({id:'PIANO_LOBBY',zone:'first_campus_1f'}),hall:Object.freeze({id:'PIANO_HALL',zone:'first_campus_8f'})});
export const PIANO_TEXT=Object.freeze({
  lobby:Object.freeze({label:'坐下來彈鋼琴',title:'警衛台前的平台鋼琴',plate:'譜架上的小牌子：「院慶紀念。夜班全體同仁合送。」'}),
  hall:Object.freeze({label:'掀開白布，看看鋼琴',again:'彈舞台旁的鋼琴',title:'舞台旁的直立鋼琴',plate:'白布掀開一角。琴蓋是開的，灰塵上有一個指印。'}),
  first:'譜架上夾著半張譜：'+signs(TUNE.first)+'　下面那一行被撕走了。',second:'白布底下壓著另外半張：'+signs(TUNE.second),
  close:'離開鋼琴',hint:'按鍵盤 A 到 K，或直接按琴鍵。',
  answered:'樓上有一架琴，替我接了一個音。八樓。',found:'撕下來的那一行在這裡。拿到一樓大廳那架，可以接著彈。',
  leads:Object.freeze({first_campus_1f:'警衛台前面有一架鋼琴，譜架上夾著半張譜',first_campus_8f:'舊禮堂的舞台旁，白布底下有一架鋼琴',back:'兩半的譜都有了，可以把整首彈完'}),
  duet:Object.freeze([
    Object.freeze({speaker:'內心',text:'最後一個音還沒有停，另一架琴跟了上來。低音那一行，有人在彈。'}),
    Object.freeze({speaker:'樂譜背面',text:'「院慶四手聯彈。高音：＿＿　低音：＿＿」兩個名字都刮掉了，只剩兩種筆跡。'}),
    Object.freeze({speaker:'樂譜背面',text:'字很小的那個寫：「你又慢半拍。」筆畫很直的那個寫：「是你快。」'})]),
  mine:Object.freeze({
    ZHANG:'我的手停在高音那幾個鍵上。慢半拍的那個人，我等過他很多次。',LI:'我的手停在低音那幾個鍵上。我一直以為，是他快。',
    ZHOU:'我拍過他們。兩個人擠在一張琴椅上，誰也不讓誰。',CHEN:'那天我說再聽一段就走。後來有人叫我，我沒有聽完。'}),
  learn:'四手聯彈的兩個人，一個字很小，一個筆畫很直。那一晚以前，他們是朋友。'
});
const has=(run,id)=>!!run?.evidence?.['piano:'+id];
export const pianoState=run=>({first:has(run,'first'),sheet:has(run,'sheet'),duet:has(run,'duet')});
/** What is on the stand: the lines the player has. */
export const sheetFor=(run,which)=>{const s=pianoState(run);return [...(which==='lobby'||s.first||s.duet?[PIANO_TEXT.first]:[]),...(which==='hall'||s.sheet?[PIANO_TEXT.second]:[])];};
export function pianoLead(zone,run){
  const s=pianoState(run);if(s.duet)return '';
  if(s.first&&s.sheet)return zone==='first_campus_1f'||zone==='first_campus_8f'?PIANO_TEXT.leads.back:'';
  if(zone==='first_campus_1f'&&!s.first)return PIANO_TEXT.leads.first_campus_1f;
  if(zone==='first_campus_8f'&&!s.sheet)return PIANO_TEXT.leads.first_campus_8f;
  return '';
}
function keep(manager,id,visibleText){
  if(!manager?.runSave||manager.runSave.runEnded||has(manager.runSave,id))return false;
  manager.recordEvidence({id:'piano:'+id,category:'witness',milestone:manager.currentRouteStep,visibleText});return true;
}
export const findHalf=manager=>keep(manager,'sheet','舊禮堂的鋼琴｜'+PIANO_TEXT.found);
/** After every key: what the last ones amount to. played: numbers 1 to 8. */
export function heardTune(manager,played){
  const run=manager?.runSave,ends=line=>line.every((n,i)=>played.at(i-line.length)===n),s=pianoState(run);
  if(!s.duet&&s.sheet&&ends([...TUNE.first,...TUNE.second]))return 'duet';
  // Whoever has both halves plays on; without the second a piano upstairs answers.
  if(!s.first&&!s.sheet&&ends(TUNE.first))return 'first';
  return null;
}
export const playedFirst=manager=>keep(manager,'first','大廳的鋼琴｜'+PIANO_TEXT.answered);
export const playedDuet=manager=>keep(manager,'duet','四手聯彈｜'+PIANO_TEXT.learn);
export const duetPages=manager=>[...PIANO_TEXT.duet,{speaker:'內心',text:PIANO_TEXT.mine[manager?.currentIdentity]||PIANO_TEXT.mine.ZHOU}];
