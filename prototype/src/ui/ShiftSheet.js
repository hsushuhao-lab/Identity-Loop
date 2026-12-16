import {induction} from '../story/ShiftStory.js';

// Native modal focus keeps a continued shift and a re-read from leaking input to the game.
export function showShiftSheet(first,done,closeLabel='收起守則'){
  const sheet=document.createElement('dialog');
  sheet.id='shift-sheet';
  sheet.setAttribute('aria-labelledby','shift-sheet-title');
  sheet.innerHTML=`<section>
    <header><span><i aria-hidden="true">✚</i> 青嶺醫療中心</span><small>夜間勤務　／　支線異常守則（選查）</small></header>
    <h2 id="shift-sheet-title">夜間值班守則</h2>
    <p>請依班表巡房。遇到下列情況，務必照辦。</p>
    <ol>${induction.map(([title,rule],i)=>`<li><b>0${i+1}</b><strong>${title}</strong><span>${rule}</span></li>`).join('')}</ol>
    <aside>若有人敲門說來接班，先看鐘。天亮前，沒有人會來。</aside>
    <p class="sheet-mainline-note">備註：本守則與院內舊案屬支線異常紀錄；今晚核心主線仍是查清自己的姓名與交班去向，打破 04:09 輪迴。</p>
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
