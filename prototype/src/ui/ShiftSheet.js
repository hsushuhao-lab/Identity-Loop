import {DUTY,DUTY_TEXT,dutyState} from '../story/DutyRules.js';

/** The five rules as they hang there. run: tonight's; then each says whether it was kept, and, once it has been met, why there is such a rule. */
export function dutyPaper(run=null){
  const state=run?dutyState(run):{},met=DUTY.filter(({id})=>state[id]).length;
  return `<ol class="duty-rules">${DUTY.map(({id,title,text,why},i)=>{const now=state[id]||'';
    return `<li${now?` class="${now}"`:''}><b>0${i+1}</b><strong>${title}</strong><span>${text}${now?`<em>${DUTY_TEXT[now]}</em><q>${why}</q>`:''}</span></li>`;}).join('')}</ol>${met===DUTY.length?`<p class="duty-whole">${DUTY_TEXT.whole}</p>`:''}`;
}

// Native modal focus keeps a continued shift and a re-read from leaking input to the game.
export function showShiftSheet(first,done,closeLabel='收起守則',run=null){
  const sheet=document.createElement('dialog');
  sheet.id='shift-sheet';
  sheet.setAttribute('aria-labelledby','shift-sheet-title');
  sheet.innerHTML=`<section>
    <header><span><i aria-hidden="true">✚</i> 青嶺醫療中心</span><small>夜間勤務　／　交班前必讀</small></header>
    <h2 id="shift-sheet-title">夜間值班守則</h2>
    <p>${DUTY_TEXT.lead}</p>
    ${dutyPaper(run)}
    <aside>${DUTY_TEXT.foot}</aside>
    <footer><small>護理站留存　·　可在夜班筆記重讀</small>
      <button type="button" autofocus><kbd>E</kbd> ${first?'我記住了，開始值班':closeLabel}</button></footer>
  </section>`;
  const close=()=>{
    if(!sheet.open)return;
    window.removeEventListener('keydown',key,true);
    sheet.close();sheet.remove();done();
  };
  function key(e){
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    e.stopImmediatePropagation();
    if(e.code==='KeyE'||e.code==='Escape'||e.code==='Enter'){
      e.preventDefault();
      if(!e.repeat)close();
    }
  }
  sheet.querySelector('button').onclick=close;
  sheet.oncancel=e=>{e.preventDefault();close();};
  document.body.append(sheet);
  window.addEventListener('keydown',key,true);
  sheet.showModal();
  sheet.scrollTop=0;
}
