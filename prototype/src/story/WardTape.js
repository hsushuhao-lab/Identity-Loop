import {porterAccount} from './NightPorter.js';
import {ruleTestimony} from './HospitalRules.js';
import {backupVoice} from './WardWitnesses.js';

const comparison={
 ZHANG:'四下，停，再九下。我找了一晚的敲牆人。409-A 的約束紀錄寫著：帶子留了長度，左手搆得到牆。',
 LI:'行政室的班表和文史館的底聯都在這裡。同一格寫過兩個名字，正本上留下的那個，墨色比較新。',
 ZHOU:'那卷底片的最後一張照片，拍的是公告欄。班表上有一格改過。玻璃反光裡的手腕，戴著我今晚這支錶。',
 CHEN:'B1 送來車次 094 的原簿。23:55 到一院，車上一人，回程欄是空的。灰邊證件後來在天橋刷了四次。最後一次，沒有下橋的紀錄。'
};

// Two papers an earlier version of the shift had already matched still count, in the words
// they were saved with.
export const submittedFinds=e=>Object.keys(e).filter(key=>key.startsWith('linked:')&&e[key]?.category==='witness').map(key=>e[key].visibleText);

export function reviewDossier(run){
 const t=run.wardTape||{},e=run.evidence;
 const carbon=e['archive:copy'],stamp=e['archive:stamp'];
 const testimony=backupVoice(t),discoveries=submittedFinds(e);
 const facts=[
   '1998 年火災當晚，離院名冊上有一排相同的時間。簽收的那一欄，從頭到尾沒有人簽。',
   comparison[run.currentIdentity],
   e['4b:home404']?.visibleText,
   porterAccount(e),
   ruleTestimony(e),
   ...discoveries.map(line=>'院內送達　'+line),
   carbon&&'底聯證明，火災那晚被劃掉的人還在院內。',
   stamp&&'移交簿上的出院章，和離院名冊右下角缺了同一小塊。',
   testimony&&testimony.speaker+'已送達。',
   t.family&&'家屬還守在分機另一端。'
 ];
 const corroborated=Boolean(e['rule:annie']?.category==='witness'||discoveries.length||(carbon&&stamp)||testimony||t.family||(t.audio&&t.trace&&!t.signed));
 return {body:facts.filter(Boolean).join('\n'),corroborated};
}
export function fileReview(manager,send){
 const t=manager.runSave.wardTape??={};
 t.send=send;
 t.reopened=send&&reviewDossier(manager.runSave).corroborated;
 const message=t.reopened?'名冊已送交複查。家屬收到蓋有收件時間的副本。':send?'家屬收到單據。旁證不足，院方仍照原來的名冊結案。':'證人的姓名已封存。底聯由你保管，院方尚未重啟調查。';
 manager.recordEvidence({id:'archive:verdict',category:'route',milestone:'B2',visibleText:message});
 return message;
}
export const archiveEnding=run=>run.evidence['archive:verdict']?.visibleText||'';
