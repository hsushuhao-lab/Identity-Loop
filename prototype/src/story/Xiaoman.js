// 小滿, number seventeen: the daughter of 劉志遠 of the works office. She lay on the fourth floor once and
// played at guessing names with whoever was on duty. The night of the fire she waited in the hall for her
// father. The loudspeaker called for him all evening, as 不詳男, so she never stood up.
//
// She is on every floor, for whoever looks: seven things she left (TRACES), low on the walls. None of it is
// needed for the shift, none of it says who the player is, and no wrong answer brings her any nearer. After
// the first two her hands are on the glass; after the third she comes, once, and asks what her father's name
// is. Whoever has understood it goes to the microphone in the hall and calls him by it. Then she knows, and
// so does the player: he has been called by a number all night as well.
//
// Kept in runSave.evidence as x17:<id> and x17:named, and in runSave.xiaoman: {told, visits}.
// art/SeventeenWalls.js puts the seven on the walls, art/GlassInvitation.js shows the hands,
// story/LastCall.js has the microphone. The wording is docs/narrative-v3/shared.md 6.8.
export const FATHER='劉志遠';
export const COMES_AFTER=3;

const trace=(id,zone,title,label,lead,learn,...pages)=>Object.freeze({id,zone,title,label,lead,learn,pages:Object.freeze(pages)});
export const TRACES=Object.freeze([
  trace('ticket','first_campus_1f','過號未領','看看架子上剩下的號碼牌','大廳牆上的過號架，還剩一張沒有人領','十七號叫過很多次，一直沒有人來領。',
    '過號架上別的鉤子都空了，只剩一張：017。',
    '背面是小孩的鉛筆字。\n\n「爸爸說，叫到我們的號碼，他就下班了。」'),
  trace('photo','first_campus_2f','爸爸的照片','看看釘在牆上的照片','急診走廊的失物欄，釘著一張照片','她爸爸是工務組的，口袋裡有一支哨子。',
    '一個穿藍色工作服的男人，肩膀上坐著一個小女孩。拍的人手晃了，他的臉糊成一片，只看得清楚胸前口袋插著一支哨子。',
    '背面寫著：\n\n「爸爸修燈的時候，整棟樓都會亮。」'),
  trace('game','first_campus_4f','猜名字','看看貼得很低的圖畫紙','電梯廳牆上，有一張貼得很低的圖畫紙','她畫的四個醫師裡，有一個名字被塗掉了。她說他有來。',
    '蠟筆畫了四個穿白袍的人，每個人底下都有名字，旁邊打了圈：猜對了。',
    '其中一個名字被黑色塗掉，塗得很用力，紙都破了。旁邊是大人的字：「這位醫師今晚沒有班。」\n\n再旁邊，是小孩的字：「他有。他剛剛才跟我玩。」'),
  trace('paging','first_campus_3f','尋人廣播紀錄','翻看牆上的廣播紀錄','三樓走廊的牆上，夾著那一晚的廣播紀錄','廣播找過她爸爸，叫的是「不詳男」。她就坐在窗口前面，沒有站起來。',
    '10 月 12 日夜間　尋人廣播\n\n20:20　「不詳男的家屬，請到一樓批價窗口。」　無人回應\n21:00　同上　無人回應\n22:30　同上　無人回應\n\n結案：無家屬。',
    '最底下多了一行鉛筆字，寫得歪歪的。\n\n「我一直坐在那裡。沒有人叫我爸爸。」'),
  trace('height','second_campus_1f','身高尺','看看牆上的鉛筆線','二院一樓的牆上，有一排量身高的鉛筆線','她叫劉小滿。她爸爸也姓劉。',
    '一排鉛筆線，一條比一條高。最高的那一條旁邊寫著：\n\n「劉小滿　七歲　一百一十八公分。爸爸說，明年就摸得到電燈開關。」',
    '明年那一條沒有畫。'),
  trace('plate','first_campus_8f','牆腳的字','看看牆上低低的一行字','八樓走廊的牆上，低處有一行鉛筆字','八樓的牌子上刻著她爸爸的名字。那天晚上，廣播沒有用它。',
    '這一段牆被摸得發亮，高度只到我的腰。旁邊是鉛筆字：\n\n「牌子上有爸爸的名字。第三個字我會寫了，是遠。」',
    '下面還有一行，比較淡：\n\n「有名字，那天為什麼不叫？」'),
  trace('bridge','skybridge','橋上的畫','看看牆腳的蠟筆畫','天橋瞭望台的牆腳，貼著一張蠟筆畫','那一晚過橋的輪椅，她看見了。她說大人的十分鐘都很長。',
    '一個人坐在有輪子的椅子上，回頭看。推他的人沒有畫臉。',
    '旁邊寫著：\n\n「他說十分鐘。爸爸也說十分鐘。大人的十分鐘都很長。」')
]);
export const traceById=id=>TRACES.find(item=>item.id===id)||null;

export const XIAOMAN=Object.freeze({
  name:'小滿',full:'劉小滿',ask:Object.freeze(['「大哥哥，陪我玩嗎？','這次換你猜。我爸爸叫什麼名字。」']),
  hands:Object.freeze(['玻璃上多了一個手印，小孩的，只到我的腰。','兩隻手都按上來了。她在等我找下去。']),
  after:'她問的是她爸爸的名字。大廳批價 02 窗口的麥克風還亮著。',
  mic:Object.freeze({title:'過號廣播　／　017',body:'叫號板上還是 017。她在等人叫她爸爸。\n要用什麼叫他？',name:'叫他的名字',tone:'用哨音的暗號',back:'先不叫',
    call:'叫出去',boxes:Object.freeze(['姓','名（上）','名（下）'])}),
  called:'「請{姓名}先生，到一樓大廳。」',
  nobody:'候診椅上沒有人站起來。',
  hints:Object.freeze({height:'「我跟爸爸同一個姓。」玻璃那邊很小聲。',plate:'「八樓有寫。第三個字我會寫了。」玻璃那邊很小聲。',photo:'「爸爸修東西的。修燈，也修煙。」玻璃那邊很小聲。',last:'「你聽過他講話。他在急診。」玻璃那邊很小聲。'}),
  found:Object.freeze([
    Object.freeze({speaker:'大廳廣播',text:'「請工務組劉志遠先生，到一樓大廳。小滿在等你。」'}),
    Object.freeze({speaker:'內心',text:'整棟樓的喇叭一起響。叫號板翻了一面，017 不見了，翻出來的是一個名字。'}),
    Object.freeze({speaker:'小滿',text:'「原來那是在叫他。」'}),
    Object.freeze({speaker:'小滿',text:'「他們叫了一個晚上，叫的是『不詳男』。我就沒有站起來。」'}),
    Object.freeze({speaker:'小滿',text:'「大哥哥，你也是嗎？有人一直在叫，可是叫的不是你的名字。」'}),
    Object.freeze({speaker:'內心',text:'我低頭看名牌。空的。她找爸爸，我找我自己。我們坐在同一排椅子上，等同一種廣播。'}),
    Object.freeze({speaker:'小滿',text:'「你找到的時候要大聲講。我幫你聽。」'})]),
  known:'「劉志遠」叫出去以後，她站起來了。她說，等我找到自己的名字，她幫我聽。',
  heard:Object.freeze([
    Object.freeze({who:'小滿',text:'「{姓名}。」'}),
    Object.freeze({who:'內心',text:'整棟樓，只有她把三個字都叫對了。我站起來。'})]),
  whose:Object.freeze({
    lin:'小滿。以前住四樓，晚上不睡，等值班醫師來玩猜名字。整間醫院，只剩她還會問人家叫什麼。',
    cleaner:'十七號那個孩子。我擦掉一個，她又按一個。她不是搗蛋，她在等人把名字叫對。'})
});

const evidence=run=>run?.evidence||{};
const count=value=>Math.max(0,Math.floor(Number(value)||0));
const read=run=>({told:count(run?.xiaoman?.told),visits:count(run?.xiaoman?.visits)});
function write(manager,change){
  const run=manager?.runSave;if(!run||run.runEnded)return;
  run.xiaoman={...read(run),...change};manager.save?.();
}
export const tracesFound=run=>TRACES.filter(item=>evidence(run)['x17:'+item.id]);
export const hasAsked=run=>read(run).visits>0;
export const fatherNamed=run=>!!evidence(run)['x17:named'];

/** Reading one of the seven. Returns true the first time. */
export function findTrace(manager,id){
  const item=traceById(id),run=manager?.runSave;
  if(!item||!run||run.runEnded||evidence(run)['x17:'+id])return false;
  manager.recordEvidence({id:'x17:'+id,category:'witness',milestone:manager.currentRouteStep,visibleText:item.title+'｜'+item.learn});
  return true;
}
/** What stands on the glass: hands (0 to 2), fresh when the last one has not been seen yet, due when she is
    coming, gentle once she has been fetched from the hall. They stay until her father has been called. */
export function handsOnGlass(run){
  const gentle=!!evidence(run)['call:answer'];
  if(fatherNamed(run))return {hands:0,fresh:false,due:false,gentle:true};
  const found=tracesFound(run).length,{told,visits}=read(run),hands=Math.min(COMES_AFTER-1,found);
  const due=found>=COMES_AFTER&&!visits;return {hands,fresh:due||hands>told,due,gentle};
}
export const handSeen=manager=>write(manager,{told:handsOnGlass(manager?.runSave).hands});
/** She has been, and has asked. */
export const sheCame=manager=>write(manager,{told:COMES_AFTER-1,visits:read(manager?.runSave).visits+1});

/** Calling a name over the loudspeaker. Never a price; what is still missing is said through the glass. */
export function callFather(manager,name){
  const run=manager?.runSave,called={speaker:'大廳廣播',text:XIAOMAN.called.replace('{姓名}',name)};
  if(name===FATHER)return {ok:true,pages:XIAOMAN.found};
  const e=evidence(run),hint=name[0]!==FATHER[0]&&!e['x17:height']?'height':!e['x17:photo']?'photo':!e['x17:plate']?'plate':'last';
  return {ok:false,pages:[called,{speaker:'內心',text:XIAOMAN.nobody},{speaker:XIAOMAN.name,text:XIAOMAN.hints[hint]}]};
}
/** She has stood up. Written down once her answer has been read. */
export function fatherCalled(manager){
  if(!manager?.runSave||manager.runSave.runEnded||fatherNamed(manager.runSave))return false;
  manager.recordEvidence({id:'x17:named',category:'witness',milestone:manager.currentRouteStep,visibleText:XIAOMAN.known});return true;
}
/** What of hers is still on this floor, for the notebook. */
export function traceLead(zone,run){
  if(fatherNamed(run))return '';
  if(hasAsked(run)&&zone==='first_campus_1f')return '批價 02 窗口的麥克風，可以叫她爸爸的名字';
  return TRACES.find(item=>item.zone===zone&&!evidence(run)['x17:'+item.id])?.lead||'';
}
/** What is known of her by now, for the notebook. */
export const whatIsKnown=run=>[...tracesFound(run).map(item=>item.learn),...(fatherNamed(run)?[XIAOMAN.known]:hasAsked(run)?[XIAOMAN.after]:[])];
/** The name is right and it is said aloud: the one who promised to listen answers. */
export const heardBy=(run,name)=>fatherNamed(run)?XIAOMAN.heard.map(line=>({...line,text:line.text.replace('{姓名}',name)})):[];
/** The nurse and the cleaner know whose hands they are, once there have been any. */
export function whoseHands(run,actor){return tracesFound(run).length?XIAOMAN.whose[actor]||null:null;}
