// OneTooMany.js - one too many.
//
// Under cap and mask everybody looks alike. Once in every shift, on a floor that the shift passes anyway, there is one more in a
// room than its list on the wall has names. He does nothing, his badge is scraped blank. Whoever counts and says so to his face
// learns what he wrote at the terminal the last time, and that it came back: one of the four answers of the sign-out is crossed
// out before the question is asked. Then he does what he always does. Whoever does not count loses nothing.
//
// Which answer that is follows whom he talks like in this shift (docs/narrative-v3/bible.md 3.3), so it is never the right one.
// Kept in runSave.evidence as awake:extra. shared.md 6.15.
import {IDENTITY_ROUTES} from './IdentityRoutes.js';
import {PLACES} from './CaseNotes.js';

export const EXTRA=Object.freeze({
  ZHANG:Object.freeze({zone:'second_campus_1f',room:'s1_laundry',place:'corridor',title:'洗衣房　今晚',names:Object.freeze(['月霞','洗滌一人','燙整一人']),count:'三',found:'四'}),
  LI:Object.freeze({zone:'first_campus_3f',room:'3f_classroom',place:'counter',title:'夜間會議　簽到',names:Object.freeze(['護理部二人','醫務一人','事務二人']),count:'五',found:'六'}),
  ZHOU:Object.freeze({zone:'first_campus_1f',room:'1f_kitchen',place:'panel',title:'中央廚房　今晚',names:Object.freeze(['阿鳳','備餐一人','洗滌一人']),count:'三',found:'四'}),
  CHEN:Object.freeze({zone:'first_campus_2f',room:'2f_radiology',place:'409a',title:'放射科　今晚',names:Object.freeze(['葛','護理一人']),count:'兩',found:'三'})
});
export const EXTRA_TEXT=Object.freeze({
  hint:'有人在小聲數人頭。「……{數}。怎麼是{數}？」',
  label:'和這個人說話',board:'看看牆上的名單',
  look:'他穿得跟大家一樣，手上沒有東西。名牌是刮空的。',
  title:'多一個人　／　守則三',body:'牆上的名單寫{單}個人。這裡有{數}個。',say:'「你不在名單上。」',leave:'假裝沒有看到',
  answer:'「我在。上一次在，再上一次也在。」',gone:'燈暗了一下。他站過的地方只剩一張紙，鞋印是濕的。',
  slip:'退回的簽退單。02:17 在哪裡，他寫的是「{處}」。蓋著兩個字：不符。',
  learned:'有人簽退的時候寫「{處}」，被退回來了。那個答案不對。',crossed:'有人寫過，退回來了'
});
const placeOf=identity=>PLACES.find(place=>place.id===EXTRA[identity]?.place);
export const extraFound=run=>!!run?.evidence?.['awake:extra'];
/** Where he stands in this shift, or null: not before its first third, not in the last chapters, not once he has been named. */
export function extraNow(manager){
  const run=manager?.runSave,id=manager?.currentIdentity,route=IDENTITY_ROUTES[id];if(!run||run.runEnded||!route||!EXTRA[id]||extraFound(run))return null;
  const at=route.indexOf(manager.currentRouteStep);return at/route.length>=.12&&!['M6','M7','B2','M8','M9'].includes(manager.currentRouteStep)?EXTRA[id]:null;
}
export const extraPages=identity=>{const place=placeOf(identity);return [{who:'他',text:EXTRA_TEXT.answer},{who:'內心',text:EXTRA_TEXT.gone},{who:'內心',text:EXTRA_TEXT.slip.replace('{處}',place.label)}];};
export function keepExtra(manager){
  const run=manager?.runSave,place=placeOf(manager?.currentIdentity);if(!place||extraFound(run))return false;
  manager.recordEvidence({id:'awake:extra',category:'witness',milestone:manager.currentRouteStep,visibleText:EXTRA_TEXT.learned.replace('{處}',place.label)});return true;
}
/** The place at the sign-out that is known to be wrong, or null. */
export const crossedPlace=manager=>extraFound(manager?.runSave)?placeOf(manager.currentIdentity)?.id||null:null;
export const boardLines=identity=>{const e=EXTRA[identity];return [e.title,...e.names.map((name,i)=>`${i+1}　${name}`),`共${e.count}人`];};
