import {dutyState} from './DutyRules.js';
// Count decisions, not time spent looking at an object. Both sources are
// already part of the run save, including on resuming a previous shift.
export function violations(run){
  const mistakes=Object.entries(run.evidence).filter(([id,item])=>
    /^rule:(?:gallery:.*|chalk:.*|annie|trail|shadow|child)$/.test(id)&&item.category==='route');
  // A rule of the sheet that is broken elsewhere than in a mark: on the telephone, at the computer, on the bridge.
  const duty=dutyState(run),broken=['call','order','bridge'].filter(id=>duty[id]==='broken').length;
  const t=run.wardTape||{};
  return mistakes.length+broken+[t.answered,t.signed,t.smear,t.wrong,t.bag,t.mother==='denied'].filter(Boolean).length;
}
export function shiftWarning(manager){
  const run=manager.runSave,count=violations(run);
  if(count<2||run.evidence['rule:rollcall'])return 'lights';
  manager.recordEvidence({id:'rule:rollcall',category:'route',milestone:manager.currentRouteStep,
    visibleText:'玻璃上有人用手指寫了「值班醫師」。底下的姓名被擦掉了。'});
  return 'visit';
}
