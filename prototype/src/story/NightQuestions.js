// What tonight is about, one question at a time.
//
// One thing runs through all four routes: somebody is in 409-A, and before 04:09 a
// person with a name has to sign him out. Each route is told in nine stretches. A
// stretch asks one question in plain words, its beats answer it, and the answer is
// where the next question comes from. The task panel, the card between two
// stretches and the first page of the notebook all read this table; nothing here is
// saved, because the chapters already finished say how far the player has come.
//
// ask     the question, as long as the stretch lasts
// found   what the player knows once it is over. True whatever was chosen on the way,
//         and never which of the four doctors the player is.
import {YELLOW} from './YellowTags.js';
import {IDENTITY_ROUTES} from './IdentityRoutes.js';

const LAST={ask:'04:09 以前，要有人具名把他簽出來。我叫什麼名字？',found:'我把自己的名字簽上去了。這一格結了。'};
const night=(steps,ask,found)=>Object.freeze({steps:Object.freeze(steps),ask,found});
const last=Object.freeze({steps:Object.freeze(['M9']),...LAST});

export const NIGHT_QUESTIONS=Object.freeze({
  ZHANG:Object.freeze([
    night(['ZHANG_OPEN_4F','M2'],'409 是封閉房。誰在裡面敲牆？',
      '裡面真的有人。送他進去的單子上沒有名字，只寫：0217，不詳男。'),
    night(['M1'],'是誰開單，把 0217 送進 409？',
      '單子蓋的是「第一線」的章，可是班表上第一線的名字被紅筆改過。'),
    night(['ZHANG_OUTBOUND_8F','M4'],'二院說 0217 還在他們五樓。那是誰？',
      '五樓差點被推走的是許阿伯。那一晚，有位醫師自己戴上手圈，替他坐上了輪椅。'),
    night(['ZHANG_SECOND_CAMPUS_SECURITY','M5'],'那位醫師，是誰推他過橋的？',
      '01:15 的帶子裡，推的人一路低頭看單子，坐的人一路敲著扶手。'),
    night(['M3','ZHANG_2F_PRESENCE_CHECK'],'0217 這張單，最早是替誰開的？',
      '是工務劉志遠的單，沒有人銷。01:25，有位醫師的卡刷進 409，再也沒有出來。'),
    night(['ZHANG_4F_WITNESS_RETURN','ZHANG_3F_OBSERVATION_RECORD'],'四樓聽得見他，為什麼沒有人開門？',
      '林婉真聽出了他的聲音。總醫師說他今晚沒有班，她只好照著記：409 無病人。'),
    night(['M6','M7'],'他人在 409，他的卡怎麼會在一樓響？',
      '他的卡 02:14 就被領走了，在別人身上。一樓照舊手冊拉下 1、3、4，門就鎖死了。'),
    night(['B2','ZHANG_3F_ARCHIVE'],'他為什麼自己戴上手圈，又不肯走？',
      '他坐了，許阿伯就不用坐。他躺在 409，那張寫著 32 床的核銷單就簽不下去。'),
    last
  ]),
  LI:Object.freeze([
    night(['M1','M2'],'409 是封閉房。誰在裡面撞牆？',
      '裡面真的有人。送他進去的單子蓋著「第一線」的章，上面只寫：0217，不詳男。'),
    night(['LI_DUTY_CALL_2000','LI_ER_2005'],'這個不詳男有沒有名字？',
      '急診那一床有名字：工務劉志遠。他走了，0217 還開著，等著掛在下一個人身上。'),
    night(['LI_RETURN_DUTY_2117','LI_2117_PATROL'],'要打開 409，得有誰點頭？',
      '警衛要一張有名字的批示，「值班醫師」不算。三樓那塊板子上，卻有人替別人簽了名。'),
    night(['LI_RETURN_DUTY_0033','LI_ER_0033'],'是誰開單，把 0217 送進 409？',
      '22:30，「第一線」的章開的。只有 409 不算床位，人放進去，床數不會變。'),
    night(['LI_316_ARCHIVE','LI_OUTBOUND_8F'],'二院說 0217 找到了。他們找到的是誰？',
      '他報了名字，名冊上查不到。電話這頭先說了「執行」，才問他叫什麼。'),
    night(['M4','M5'],'坐上那台輪椅的，到底是誰？',
      '是一位醫師，他替許阿伯坐上去。過橋時他對著鏡頭抬手，要一院有人看見。'),
    night(['M6','M7'],'他舉了手，一院為什麼沒有人去開門？',
      '三個人來問過，得到的都是：張醫師今晚沒有班。一樓照舊手冊拉下 1、3、4，門就鎖死了。'),
    night(['B2','LI_3F_EVIDENCE'],'張醫師明明在上班，名冊上為什麼沒有他？',
      '下午有人用紅筆把他劃掉，只在信格留了一張備忘。他沒有看到，整晚都在看病人。'),
    last
  ]),
  ZHOU:Object.freeze([
    night(['ZHOU_OPEN_8F','M4'],'504 要轉去 409 的，是誰？',
      '本來要推的是許阿伯。有人自己戴上手圈，替他坐上了輪椅。有張便條要他等一下。'),
    night(['M5'],'那張便條，為什麼沒有送到他手上？',
      '便條掉在地上，被推輪椅的人踩了過去。01:15 他過了橋，回頭看，後面沒有人。'),
    night(['M1','M2'],'他被推進 409 了。門要怎麼打開？',
      '他敲到第三十二輪就敲不完了。409 的鑰匙在一樓，要書面批示。'),
    night(['ZHOU_1F_PHOTO','ZHOU_SECURITY_TALK'],'那張開門的批示，誰能簽？',
      '警衛說寫名字就好。可是我的名牌是空的，沒有名字的批示不算數。'),
    night(['M3','ZHOU_1F_WARNING_CALL','ZHOU_2F_WARNING_READBACK'],'拿不到鑰匙，能不能先讓大家知道裡面有人？',
      '電腦不收這句話：名冊上沒有這個醫師，四樓的紀錄也寫著 409 無病人。'),
    night(['ZHOU_2117_RETURN'],'他明明在上班，名冊上為什麼沒有他？',
      '下午班表改過，有人蓋了複核章。蓋章的人只看了錶，沒走那五步去問他。'),
    night(['M6','M7'],'那一晚，有沒有人拿到 409 的鑰匙？',
      '02:17 鑰匙交出去了。同一分鐘，一樓照舊手冊拉下 1、3、4，門鎖死了。'),
    night(['B2','M8'],'鑰匙有沒有送到四樓？',
      '沒有。它停在二樓半的梯間。那張便條，今晚才第一次讓門裡的人讀到。'),
    last
  ]),
  CHEN:Object.freeze([
    night(['CHEN_OPEN_SKYBRIDGE','M4'],'那天坐在輪椅上的 0217，是誰？',
      '單子要推的是許阿伯。有位醫師脫下白袍，交給推車的人，自己坐了上去。'),
    night(['M5'],'過橋的時候，他回頭說了什麼？',
      '01:15 的帶子裡，他舉起十根手指，說的是：十分鐘。'),
    night(['M1','M2'],'十分鐘早就過了。他現在在哪裡？',
      '還在 409，門鎖著，人被帶子扣著。送他來的人說了十分鐘，就沒有再回來。'),
    night(['CHEN_1F_TRANSIT_LOG'],'409 門的鑰匙，為什麼拿不回來？',
      '01:30 繳回一樓時記成「用畢」，再拿要書面。在紙上，409 已經結了。'),
    night(['M3','CHEN_2F_HANDOFF_RECEIPT'],'說好十分鐘的人，為什麼沒有回去？',
      '0217 的名字他說等等補。接著他在急診被攔下來救 03 床，用掉二十三分鐘。'),
    night(['CHEN_4F_DESTINATION_CHECK','CHEN_3F_ROUTE_RECONCILE'],'現在回去，打得開那扇門嗎？',
      '打不開。帶子的鑰匙在我手上，門的要 316 批。316 只說：單號、手圈、目的地，三樣都對。'),
    night(['M6','M7'],'要證明他是醫師，他的識別證在哪裡？',
      '跟白袍一起收在代管袋，02:14 被領走了。02:16 它在一樓響過，沒有回到 409。'),
    night(['B2','CHEN_M8_DISPATCH'],'帶子的鑰匙，那一晚為什麼不在四樓？',
      '照規定鎖回了橋的另一頭。他早就在借用單上寫好：跟推他的人沒有關係。'),
    last
  ])
});

/** Where a chapter stands: {index, ask, found, steps}, or null outside a route. */
export function nightOf(identity,step){
  const list=NIGHT_QUESTIONS[identity],index=list?.findIndex(item=>item.steps.includes(step))??-1;
  return index<0?null:{index,...list[index]};
}
/** The card between two stretches, or null while the same question goes on. */
export function nightTurn(identity,from,to){
  const before=nightOf(identity,from),after=nightOf(identity,to);
  return before&&after&&before.index!==after.index?{found:before.found,ask:after.ask}:null;
}
/** Everything asked so far, in order. The last one has no answer yet, unless the shift is over. */
export function questionLog(manager){
  const identity=manager?.currentIdentity,run=manager?.runSave;
  if(!NIGHT_QUESTIONS[identity]||!run)return [];
  const signed=(manager.metaSave?.completedGoodEnds||[]).includes(identity)&&!!run.runEnded;
  const at=nightOf(identity,manager.currentRouteStep)?.index??(run.runEnded?NIGHT_QUESTIONS[identity].length-1:-1);
  return NIGHT_QUESTIONS[identity].slice(0,at+1).map((item,index)=>({ask:item.ask,found:index<at||signed?item.found:''}));
}

// Every stretch is made of whole chapters, in the order the route plays them.
for(const [identity,list] of Object.entries(NIGHT_QUESTIONS)){
  if(list.flatMap(item=>item.steps).join()!==IDENTITY_ROUTES[identity].join())throw new Error('NightQuestions does not follow the route of '+identity);
}

// What the people and papers beside the route have to do with it. The notebook
// says this once under each of them; they are never on the panel.
export const SIDE_TIES=Object.freeze({
  'confront':'肯改口的人多一個，就多一個人替 409 裡的他作證。',
  'ward-family':'紀錄說她兒子離院了，她卻還聽得到他。跟 409 一樣，紙上沒有這個人。',
  'night-rule':'手環是空的，不是只有 409 那一條。',
  'night-interview':'多一個人作證，409 裡有人就不是我一個人在說。',
  'night-last-call':'大廳有個孩子等爸爸等了一整晚。沒有人叫對名字。',
  'seventeen':'她在找爸爸。廣播叫了一整晚，沒有叫過他的名字。',
  'upper-floors':'那天晚上，樓上的人也在等。沒有人去問過他們。',
  'awake-house':'每個人手上都有一件紙上不承認的事。409 也是。',
  'four-hands':'有兩個人一起練過這首曲子。其中一個，也許是我。',
  'yellow-tags':YELLOW.tie,
  'side-order':'那張床是空的，每一張單卻都要我簽。',
  'side-rain':'那位醫師替許阿伯坐上輪椅，她就在隔壁床。',
  'side-switchboard':'有人想確認，這一次會有人回她。',
  'side-guard':'409 的鑰匙歸他管，誰來要過他都記得。',
  'side-desk':'找到的原件，要有人收才算數。'
});

// ---------------------------------------------------------------------------
// Who is speaking. A name alone tells a newcomer nothing, so the name plate says
// what the person does here. The four doctors are left out on purpose: which of
// them did what is the player's to find out.
export const STAFF_ROLES=Object.freeze({
  林婉真:'四樓護理師',王世榮:'一樓警衛',劉志遠:'工務技師',謝玉琴:'行政人員',趙志成:'二院警衛',許阿福:'504A 病人'
});
const CHANNEL=/^(電話|分機|對講機)$/;
/** 林婉真 → 四樓護理師・林婉真; 林婉真・分機 → 林婉真・四樓護理師分機. Everything else as it is. */
export function namePlate(speaker){
  const [name,rest,...more]=String(speaker||'').split('・'),role=STAFF_ROLES[name];
  if(!role||more.length)return speaker;
  if(rest===undefined)return role+'・'+name;
  return CHANNEL.test(rest)?name+'・'+role+rest:speaker;
}
