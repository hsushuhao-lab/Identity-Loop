import { anonymousNarrative } from './IdentityPrivacy.js';

// The hospital's own photographs. A caption is what anyone can see; the reading is
// what this player's eyes or hands go to first. Neither ever says a name.
const atlas='assets/identity-v03/floor-photo-contact-sheet.webp';
const photo=(title,caption,readings,cell)=>Object.freeze({title,caption,readings:Object.freeze(readings),path:atlas,cell});
export const SHARED_PHOTOS=Object.freeze({
  er:photo('急診留觀區','留觀床上放著一本病歷。床簾只拉了一半。',{
    ZHANG:'床單中間凹下去一塊。人剛起來，還是熱的。',
    LI:'病歷夾闔著。我的手已經伸過去，想看有沒有蓋章。',
    ZHOU:'簾子底下應該看得到腳。拍的人站得太高，剛好切掉。',
    CHEN:'輪子的煞車沒有踩。再碰一下，這張床就會自己走。'
  },0),
  archive:photo('資料室外的走廊','一排病歷架。對面的牆上有一塊顏色比較淺，四個角都是圖釘的洞。',{
    ZHANG:'淺的那一塊，大小剛好是一張夜班交班單。',
    LI:'架上每一本都對齊。只有中間那一層鬆了，有人抽走一本，沒有放代出卡。',
    ZHOU:'我往後退半步，才把整面牆放進框裡。中間空的那一塊，我拍過。',
    CHEN:'推車卡在轉角。要先退一步，才轉得過去。'
  },1),
  desk:photo('夜班的桌子','杯子、手錶、筆，還有寫到一半的紙。椅子拉開著，人不在。',{
    ZHANG:'我先看到杯子。杯口轉過去那一面有個缺口。照片拍不到，我知道它在。',
    LI:'我先看到手錶。錶帶解開，錶面朝著椅子。這樣低頭寫字，也看得到時間。',
    ZHOU:'我先找拍的人站在哪裡。桌子對面，靠得很近。他沒有把杯子移開。',
    CHEN:'我先看到電話。線還絞在一起。講完的人走得很急。'
  },2),
  wheelchair:photo('走廊裡的輪椅','空輪椅停在門邊。門上有一條窄窗，裡面沒有開燈。',{
    ZHANG:'右邊的扶手磨得比較亮。坐的人，手一直沒有離開過。',
    LI:'椅背後面該夾一張借用單。照片裡沒有。',
    ZHOU:'我追到過這樣的走廊。轉過彎，只剩下燈。',
    CHEN:'握把的高度剛好。我的手指自己彎了起來。'
  },3),
  station:photo('玻璃後的護理站','檯面上留著一張紙。沒有人來拿。',{
    ZHANG:'裡面的燈全亮著，椅子都拉開了。這個時間，應該有人在配藥。',
    LI:'紙放得不正。放的人沒有等，也沒有要人簽收。',
    ZHOU:'玻璃上有燈，有天花板，有半扇門。沒有拍照的人。',
    CHEN:'檯子的高度，剛好夠我擱一下夾板，不用停。'
  },4),
  skills:photo('技能教室','人偶躺在墊子上。後面的電梯門開著一條縫，縫裡有光。',{
    ZHANG:'墊子是冷的。照片看不出來。我的背知道。',
    LI:'白板擦過了。底下還看得見三個數字的印子。',
    ZHOU:'按快門的時候，有人正好要從電梯裡出來。',
    CHEN:'器材車靠著牆。用完推回去，十分鐘。'
  },5),
  dispatch:photo('地下接駁口','推床上的帶子都扣好了。鐵捲門外有兩盞車燈。',{
    ZHANG:'兩條帶子都扣著。床是空的。',
    LI:'車燈亮著，門沒有開。外面的人在等裡面簽字。',
    ZHOU:'地上的水把車燈照成四盞。我數了兩次。',
    CHEN:'引擎沒有熄。看得出來，地上的水在抖。'
  },6),
  storage:photo('封存室','文件用麻繩綁著，一捆一捆。櫃頂上放了一個空相框。',{
    ZHANG:'每一捆都寫了日期。最上面那一捆，寫的是今天。',
    LI:'繩結都打在同一個位置。桌上那一捆不是，那是別人綁的。',
    ZHOU:'相框是空的，玻璃卻擦過。有人在等一張照片。',
    CHEN:'桌上那捆是剛搬來的。底下沒有灰。'
  },7),
  group:Object.freeze({title:'夜班合照',caption:'八個人，三個蹲著。後排最右邊那一個，臉被刮掉了，刮到相紙發白。',path:'assets/identity-v03/history-group.webp',readings:Object.freeze({
    ZHANG:'名牌那一小塊也刮過了。我低頭，看了一下自己的胸口。',
    LI:'刮的人沒有刮到別人。他很小心。',
    ZHOU:'八個人都看著鏡頭。鏡頭後面還有一個。',
    CHEN:'他的手垂在旁邊，沒有搭在任何人肩上。旁邊的人也沒有靠過去。'
  })}),
  reflection:Object.freeze({title:'配電盤前',caption:'四個人圍著一座打開的配電盤。右邊的玻璃上有一雙手，手上拿著相機。',path:'assets/identity-v03/history-reflection.webp',readings:Object.freeze({
    ZHANG:'蹲著的那個人在講話，沒有人蹲下來聽。',
    LI:'照片邊上那隻手腕也戴著錶。看不清楚幾點。',
    ZHOU:'手肘夾得很緊，錶戴在左手。我照著擺了一次，姿勢是一樣的。',
    CHEN:'站在旁邊的那個人腋下夾著東西。他沒有打算停很久。'
  })})
});
export const FLOOR_PHOTO_KEYS=Object.freeze(['er','archive','desk','wheelchair','station','skills','dispatch','storage']);
// Shared props are observations, never a shortcut to the route's identity or ending.
export const LEGACY_MEDIA=Object.freeze({
  M1_ADMIN_DUTY_PHOTO:['行政留影',['group','archive','desk','station','reflection']],
  M1_ARCHIVE_6F_ALBUM:['未編目相簿',['archive','group','skills','reflection','desk','storage']],
  M2_DUTYROOM_ALBUM:['夜班工作留影',['group','station','desk','archive','er','wheelchair']],
  M3_ER_PHOTO:['急診工作留影',['er','station','desk','wheelchair','group']],
  M4_SECOND_DUTY_NOTE:['第二院區桌邊留影',['desk','wheelchair','station','er','dispatch']],
  M5_GUARD_REST_LOG:['值勤影像留存',['reflection','desk','archive','group']],
  M5_SECURITY_PLAYBACK:['監控紀錄殘片',['station','reflection','wheelchair','archive','er','dispatch']],
  M6_6F_PLAYBACK:['教學影像殘片',['skills','group','station','archive','reflection','desk']],
  M7_GUARD_0217:['警衛台影像留存',['reflection','desk','storage','group','archive']],
  B2_VICTIM_MAP:['封存資料留影',['storage','archive','dispatch','reflection']],
  SECOND_GUARD_PHOTO_ALBUM:['警衛台舊相簿',['group','desk','reflection']],
  ARCHIVE_HISTORY_PHOTO_WALL:['院史影像牆',['group','archive','skills','reflection']]
});
export function sharedText(text){
  return anonymousNarrative(text??'')
    .replace(/(?:MED|NUR|SEC|ADM|ENG)-[\dA-Z•._-]+/g,'識別欄未核')
    .replace(/(?:LI_CHENG_LI|ZHANG_SHOUHENG|ZHOU_QIWEN|CHEN_BOXUN)/g,'身分未核');
}
export function photoFrame(key,identity){
  const p=SHARED_PHOTOS[key];
  return {photo:key,stamp:'夜班留影',title:p.title,caption:p.caption,narration:p.readings[identity]||''};
}
export function photoSequence(key,identity){
  return {id:`SHARED_PHOTO_${key}`,title:SHARED_PHOTOS[key].title,mode:'ALBUM',source:'青嶺醫療中心　夜班留影',sharedMedia:true,frames:[photoFrame(key,identity)]};
}
export function sharedAlbum(id,identity){
  const record=LEGACY_MEDIA[id];
  if(!record)return null;
  return {id,title:record[0],mode:'ALBUM',source:'青嶺醫療中心　夜班留影',sharedMedia:true,frames:record[1].map(key=>photoFrame(key,identity))};
}
const M6_PHOTOS=Object.freeze({LI_6F_ORDER_MEMORY:['desk','desk','reflection','wheelchair','skills','station'],ZHOU_6F_WARNING_MEMORY:['skills','group','desk','reflection','er','archive'],CHEN_6F_PROCEDURAL_REPLAY:['desk','station','wheelchair','dispatch'],ZHANG_6F_ACCIDENT_MEMORY:['reflection','wheelchair','er','skills','storage']});
const SCENE_PHOTO=Object.freeze({office:'archive',duty:'desk',er:'er',security:'reflection',skills:'skills',bridge:'wheelchair',elevator:'skills',map:'storage',static:'storage',corridor:'archive'});
export function mediaPresentation(sequence,identity){
  const album=sharedAlbum(sequence.id,identity);
  if(album)return sequence.sharedMedia?sequence:{...album,mode:sequence.mode,frames:sequence.frames.map((_,i)=>photoFrame(LEGACY_MEDIA[sequence.id][1][i%LEGACY_MEDIA[sequence.id][1].length],identity))};
  // Keep the playback object/callback outside this presentation copy unchanged.
  return {...sequence,title:sharedText(sequence.title),source:sequence.sharedMedia?sharedText(sequence.source):'夜班監視器　逐格回放',
    frames:sequence.frames.map((f,i)=>{
      const key=f.photo||M6_PHOTOS[sequence.id]?.[i]||SCENE_PHOTO[f.scene]||'archive';
      return {...f,photo:key,people:[],stamp:sharedText(f.stamp),title:sharedText(f.title),caption:SHARED_PHOTOS[key].caption,
        narration:sequence.sharedMedia?sharedText(f.narration):sharedText([f.caption,f.narration].filter(Boolean).join('\n'))};
    })};
}
// Each notice is printed on the wall in full; this is what tonight adds to it.
const POSTERS=Object.freeze({
  poster_01_restraint_sop:'「解除優先。」一九九七年就寫在牆上了。',
  poster_02_auditory_hallucination_knocking:'四下，停，九下。畫這張衛教的人，自己聽過。',
  poster_03_doppelganger_delusion:'「熟悉面孔不等於熟悉身分。」我看完，回頭看了一眼走廊。',
  poster_04_hospital_history_1998:'半世紀的大事，一九九八年只寫了六個字。',
  poster_05_derealization_dissociation:'照著做。停下。看錶。看樓層。……再看一次樓層。',
  poster_06_night_shift_attendance:'21:17 以後補登，要附查哨紀錄。看樣子，真的有人每天晚上在補。',
  poster_07_ect_identity_memory:'治療後要反覆確認三件事：姓名、日期、照護的人。我今晚一件都答不完整。',
  poster_08_er_jane_doe_triage:'「不可重複建檔。」那第一份是誰建的？'
});
export const sharedPosterCommentary=poster=>POSTERS[poster.id]||'';
