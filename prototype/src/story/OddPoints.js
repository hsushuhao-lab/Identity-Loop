// The one thing that does not add up, on each route, and how it does.
//
// Two facts the player has seen with their own eyes, which cannot both be true until one
// more is put beside them: somebody did something with something. The sign-out asks for it
// as a sentence with three gaps. The notebook shows the two facts as soon as they have been
// seen, and says so when the reason has been seen as well, so nothing has to be guessed.
//
// The wording is docs/narrative-v3/shared.md 1.2, character for character. In the notebook
// it is the player speaking (我); the terminal says the same with 你.
// step: the chapter after which the player has seen it. The first entry of who, what and did
// is the true one; the panel shuffles them. No other combination is true of that night.
import {IDENTITY_ROUTES} from './IdentityRoutes.js';

const gap=(label,items,clue)=>Object.freeze({label,items:Object.freeze(items),clue});
const odd=(one,two,ask,reason,who,what,did)=>Object.freeze({facts:Object.freeze([Object.freeze(one),Object.freeze(two)]),ask,reason,gaps:Object.freeze({who,what,did})});
export const GAPS=Object.freeze(['who','what','did']);

export const ODD_POINTS=Object.freeze({
  ZHANG:odd({step:'M6',text:'02:17，我躺在四樓，看著天花板。'},{step:'M7',text:'02:16，刷進 409 就沒有出來的那張卡，在一樓後走廊口響了一聲。'},
    '人在四樓，卡怎麼會在一樓？','M4',
    gap('誰',['我自己','推輪椅的人','林婉真','王世榮'],'白袍是誰脫下來的？504B 的病人說過。'),
    gap('什麼東西',['白袍和識別證','409 的鑰匙','交班簿','許阿伯的手圈'],'讀卡機只認卡，不認人。卡放在什麼東西的口袋裡？'),
    gap('怎麼了',['交給了推輪椅的人','鎖進二院的保險箱','留在 316 的信格','忘在 408'],'過橋的時候，那樣東西在誰手上？')),
  LI:odd({step:'M4',text:'那位醫師整晚都在看病人。504B 的病人記得他蹲在床邊。'},{step:'M7',text:'三通電話來問他，我都答：他今晚沒有班。'},
    '他明明在上班，紙上為什麼沒有他？','B2',
    gap('誰',['我自己','謝玉琴','王世榮','那位醫師'],'拇指和食指上的紅色，是怎麼來的？'),
    gap('什麼東西',['班表上他的名字','那張核銷單','409 的封條','急診的病歷'],'班表第十四頁，第一線那一格，底下壓著一道劃掉的字。'),
    gap('怎麼了',['用紅筆劃掉了','送去八樓歸檔','撕下來帶走了','交給警衛保管'],'信格裡那張備忘寫著：「今晚你不用值。」那之前，先動了什麼手腳？')),
  ZHOU:odd({step:'M4',text:'我寫了便條，叫他等一下，不要替誰去。'},{step:'M5',text:'01:15，他照樣過了橋。回頭看，後面沒有人。'},
    '警告寫好了，為什麼沒有攔住他？','M5',
    gap('誰',['我自己','二院護理師','推輪椅的人','林婉真'],'便條本上有筆溝。那是誰的筆跡？'),
    gap('什麼東西',['該當面說的話','409 的鑰匙','許阿伯的手圈','改過的班表'],'那三句話，本來走過去就能講。'),
    gap('怎麼了',['只寫在便條上就走開了','交代給了林婉真','鎖進了抽屜','帶過橋交給他'],'紙掉在地上，上面一個鞋印。那三句話，只有那張紙上有。')),
  CHEN:odd({step:'M2',text:'我對門裡的人說：十分鐘，我就回來。'},{step:'M7',text:'02:14，我領回他的白袍，人就在一樓。409 的門還是沒有開。'},
    '都到一樓了，為什麼還是放不了他？','B2',
    gap('誰',['我自己','急診護理師','林婉真','王世榮'],'單子上每一樣都要歸位。那一晚，負責歸位的是誰？'),
    gap('什麼東西',['約束帶的鑰匙','送達單','急診的 03 床','跨院的輪椅'],'門打開了還不夠。他手腕上還扣著東西。'),
    gap('怎麼了',['鎖回了二院的保險箱','忘在急診','貼在 409 門上','丟進了洗衣房'],'想想值班室桌下那只箱子，轉盤是 5042。'))
});

/** The notebook says 我, the terminal says 你. */
export const asTerminal=text=>text.replaceAll('我','你');
export const becauseText=(identity,why)=>GAPS.every(g=>why?.[g])?`因為${why.who}把${why.what}${why.did}。`:'';

/** Which gaps of the sentence are not true. */
export function judgeWhy(identity,why={}){
  const {gaps}=ODD_POINTS[identity];
  return GAPS.filter(g=>why[g]!==gaps[g].items[0]);
}

/** What the player has seen of it so far: {facts:[…], ask, reason}. */
export function oddSoFar(manager){
  const point=ODD_POINTS[manager?.currentIdentity],route=IDENTITY_ROUTES[manager?.currentIdentity];
  if(!point||!manager.runSave)return null;
  const at=manager.runSave.runEnded?route.length:route.indexOf(manager.currentRouteStep),past=step=>route.indexOf(step)<at;
  const facts=point.facts.filter(fact=>past(fact.step)).map(fact=>fact.text);
  return {facts,ask:facts.length===2?point.ask:'',reason:facts.length===2&&past(point.reason)};
}

for(const [identity,{facts,reason,gaps}] of Object.entries(ODD_POINTS)){
  for(const step of [...facts.map(fact=>fact.step),reason])if(!IDENTITY_ROUTES[identity].includes(step))throw new Error(`OddPoints: ${identity} has no ${step}`);
  for(const g of GAPS)if(gaps[g].items.length!==4||new Set(gaps[g].items).size!==4)throw new Error(`OddPoints: ${identity} ${g}`);
}
