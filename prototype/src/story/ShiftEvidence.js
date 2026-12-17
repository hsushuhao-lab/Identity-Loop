import {nameTrail} from './NameTrail.js';
import {nightEntries} from './NightPromises.js';
import {getM9Candidates} from './IdentityLoopEndings.js';

// Read only what this run has already unlocked. Optional interviews help
// corroborate the timeline, but never gate the signature on older saves.
export function shiftEvidence(run){
  const lines=nameTrail(run,{signing:true});
  const records=nightEntries(run.evidence||{});
  const notes=[];
  for(const item of records){
    const text=item.summary||item.visibleText;
    if(typeof text!=='string'||!text.trim()||text.includes('[object Object]'))continue;
    const witness=/^(asked:|ally:|rule:voice:)/.test(item.id)||item.category==='witness';
    const kind=witness?'證詞':/\d{2}:\d{2}|時間|出勤/.test(text)?'時間':'物證';
    if(!notes.some(n=>n.kind===kind))notes.push({kind,text});
  }
  if(run.completedStoryModules?.includes('M2')&&!notes.some(n=>n.kind==='時間'))
    notes.push({kind:'時間',text:'兩張出勤聯都填了上班時間，卻找不到任何一筆簽退。'});
  return {lines,notes};
}

export function signatureConflict(run,choice){
  const card=getM9Candidates().find(c=>c.identity===choice);
  if(!card||choice===run.currentIdentity)return '';
  const first=nameTrail(run,{signing:true})[0]?.split('｜')[1];
  if(!first)return '';
  return '我記得「'+first+'」但'+card.name+'的值班紀錄寫著「'+card.clue+'」';
}
