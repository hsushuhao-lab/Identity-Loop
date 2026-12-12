import { IDENTITY_PROFILES } from '../core/IdentityManager.js';

export const GOOD_ENDINGS=Object.freeze({
  ZHANG:Object.freeze({title:'THE NAME',lines:['我是第一線住院醫師張守恆。MED-870409。','409-A 裡沒有無名氏。','每一個病人都有名字。']}),
  LI:Object.freeze({title:'THE ORDER',lines:['我是夜間總醫師李承禮。','02:17 的錯誤命令是我下的。','我不再修改紀錄。']}),
  ZHOU:Object.freeze({title:'THE WARNING',lines:['我是第二線住院醫師周啟文。','我看見了，也留下了證據。','這一次警告不會再停在桌上。']}),
  CHEN:Object.freeze({title:'THE TRANSFER',lines:['我是支援醫師陳柏勳。','錯誤目的地就應該停止流程。','我親手劃掉 DESTINATION: 409-A。','TRANSFER CANCELLED — IDENTITY UNVERIFIED。','撤銷所有預填目的地的交接。']})
});

export const WRONG_MEMORY_LINES=Object.freeze(['IDENTITY RESTORED','FATAL COGNITIVE DISSONANCE','AUTOBIOGRAPHICAL PROOF MISMATCH','YOU CANNOT ESCAPE AS ANOTHER MAN','RECLASSIFY SUBJECT','UNIDENTIFIED PATIENT','LOCATION 409-A']);

const rosterClues={
  ZHANG:'提早到四樓病房、先去看 408C；黑咖啡和藍印泥。',
  LI:'從 316 開始正式交班；熟悉 B-Panel 舊順序 1 → 3 → 4。',
  ZHOU:'在八樓看團隊合照；記得缺席的攝影者、相機與 Casio。',
  CHEN:'從天橋趕去第二院區會診；灰滾邊證件與跨院車次 094。'
};

export function getGoodEnding(identity){return IDENTITY_PROFILES[identity]&&GOOD_ENDINGS[identity]||null;}
export function getM9Candidates(){return ['LI','ZHANG','ZHOU','CHEN'].map(identity=>{
  const {name,role}=IDENTITY_PROFILES[identity];
  return {identity,name,role,clue:rosterClues[identity]};
});}
