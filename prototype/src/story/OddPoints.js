// The one thing that does not add up, on each route, and why.
//
// Two facts the player has seen with their own eyes, which cannot both be true until one more is
// put beside them. The sign-out asks for it with three sentences to choose from. The notebook
// shows the two facts as soon as they have been seen, and says so when the reason has been seen
// as well, so nothing has to be guessed. Whoever takes a wrong one is told what speaks against it.
//
// The wording is docs/narrative-v3/shared.md 1.2, character for character. In the notebook it is
// the player speaking (我); the terminal says the two facts with 你.
// step: the chapter after which the player has seen it. The first answer is the true one; the
// panel shuffles them.
import {IDENTITY_ROUTES} from './IdentityRoutes.js';

const odd=(one,two,ask,reason,truth,...others)=>Object.freeze({facts:Object.freeze([Object.freeze(one),Object.freeze(two)]),ask,reason,
  answers:Object.freeze([Object.freeze({text:truth,reply:''}),...others.map(([text,reply])=>Object.freeze({text,reply}))])});

export const ODD_POINTS=Object.freeze({
  ZHANG:odd({step:'M6',text:'02:17，我躺在四樓，看著天花板。'},{step:'M7',text:'02:16，刷進 409 就沒有出來的那張卡，在一樓後走廊口響了一聲。'},
    '人在四樓，卡怎麼會在一樓？','M4','我把白袍和識別證，交給了推輪椅的人。',
    ['讀卡機壞了，自己響的。','讀卡機只認卡，不認人。卡一定到了那裡。'],
    ['我中途下過樓，又走回來。','02:17 你躺在四樓。那一分鐘走不到一樓。']),
  LI:odd({step:'M4',text:'那位醫師整晚都在看病人。504B 的病人記得他蹲在床邊。'},{step:'M7',text:'三通電話來問他，我都答：他今晚沒有班。'},
    '他明明在上班，紙上為什麼沒有他？','B2','我用紅筆，把班表上他的名字劃掉了。',
    ['那晚他請了假，跟人換了班。','504B 的病人記得他蹲在床邊。那一晚他在上班。'],
    ['護理站聽錯了名字。','三通電話，問的都是同一個名字。']),
  ZHOU:odd({step:'M4',text:'我寫了便條，叫他等一下，不要替誰去。'},{step:'M5',text:'01:15，他照樣過了橋。回頭看，後面沒有人。'},
    '警告寫好了，為什麼沒有攔住他？','M5','該當面說的話，我只寫在便條上就走開了。',
    ['便條被人撕走了。','便條掉在地上，上面一個鞋印。沒有人撕它。'],
    ['我追上去講了，他不肯聽。','天橋上他回過頭。後面沒有人。']),
  CHEN:odd({step:'M2',text:'我對門裡的人說：十分鐘，我就回來。'},{step:'M7',text:'02:14，我領回他的白袍，人就在一樓。409 的門還是沒有開。'},
    '都到一樓了，為什麼還是放不了他？','B2','我把約束帶的鑰匙，鎖回了二院的保險箱。',
    ['409 的鑰匙，沒有人肯給我。','門打開了還不夠。他手腕上還扣著東西。'],
    ['十分鐘太短，來不及。','十分鐘夠走一趟。少的是一把小鑰匙。'])
});

/** The notebook says 我, the terminal says 你. */
export const asTerminal=text=>text.replaceAll('我','你');

/** The terminal's answer to one of the sentences: {ok, line}. */
export function judgeWhy(identity,text){
  const [truth,...others]=ODD_POINTS[identity].answers;
  return text===truth.text?{ok:true,line:''}:{ok:false,line:others.find(answer=>answer.text===text)?.reply||''};
}

/** What the player has seen of it so far: {facts:[…], ask, reason}. */
export function oddSoFar(manager){
  const point=ODD_POINTS[manager?.currentIdentity],route=IDENTITY_ROUTES[manager?.currentIdentity];
  if(!point||!manager.runSave)return null;
  const at=manager.runSave.runEnded?route.length:route.indexOf(manager.currentRouteStep),past=step=>route.indexOf(step)<at;
  const facts=point.facts.filter(fact=>past(fact.step)).map(fact=>fact.text);
  return {facts,ask:facts.length===2?point.ask:'',reason:facts.length===2&&past(point.reason)};
}

for(const [identity,{facts,reason,answers}] of Object.entries(ODD_POINTS)){
  for(const step of [...facts.map(fact=>fact.step),reason])if(!IDENTITY_ROUTES[identity].includes(step))throw new Error(`OddPoints: ${identity} has no ${step}`);
  if(answers.length!==3||new Set(answers.map(a=>a.text)).size!==3)throw new Error(`OddPoints: ${identity}`);
}
