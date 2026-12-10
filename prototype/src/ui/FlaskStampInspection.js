import './FlaskStampInspection.css';
import {soundManager} from '../audio/SoundManager.js';

const stamp='<span class="flask-red-stamp" aria-hidden="true">已領回</span>';

export function openSlipInspection(parent,comparison,onClose){
  const dialog=document.createElement('dialog');
  dialog.className='flask-inspection';
  dialog.setAttribute('aria-labelledby','flask-stamp-title');
  dialog.innerHTML=`
    <header class="flask-inspection-head">
      <div><small>青嶺醫療中心　／　寄存物移交</small><h2 id="flask-stamp-title">七號寄物・核對騎縫章</h2></div>
      <button type="button" data-return>返回文件</button>
    </header>
    <div class="flask-worktable">
      <div class="flask-blotter" aria-label="兩聯寄存文件">
        <div class="flask-slip flask-slip-upper">
          <div class="flask-slip-source"><span>302 留存上聯</span><span>第 007 號</span></div>
          <div class="flask-slip-item">寄存物　<strong>青色熱水瓶</strong><small>壹只</small></div>
          <div class="flask-slip-fields" role="group" aria-label="選擇印章所在的欄位">
            <button type="button" data-column="office"><strong>交回三樓</strong><span>經手</span></button>
            <button type="button" data-column="family"><strong>家屬領回</strong><span>簽收</span></button>
          </div>
          ${stamp}
        </div>
        <div class="flask-slip flask-slip-lower" role="slider" tabindex="0" aria-label="下聯左右位置" aria-valuemin="-3" aria-valuemax="3" aria-orientation="horizontal">
          ${stamp}
          <div class="flask-slip-source"><span>四樓護理站　移交下聯</span><span>第 007 號</span></div>
          <div class="flask-pencil">提把纏白線。送值班室。</div>
        </div>
      </div>
      <div class="flask-inspection-tools">
        <p class="flask-verdict" role="status" aria-live="polite"></p>
        <div class="flask-shift" role="group" aria-label="移動下聯">
          <button type="button" data-nudge="-1">← 左移</button>
          <button type="button" data-nudge="1">右移 →</button>
        </div>
      </div>
    </div>`;
  parent.append(dialog);
  const lower=dialog.querySelector('.flask-slip-lower');
  const fields=[...dialog.querySelectorAll('[data-column]')];
  const shifts=[...dialog.querySelectorAll('[data-nudge]')];
  const verdict=dialog.querySelector('.flask-verdict');
  const aligned=()=>comparison.offset===0;
  comparison.offset=comparison.confirmed?0:(comparison.offset??2);
  let drag;
  const unit=()=>lower.offsetWidth*.055;

  function update(){
    const focused=dialog.querySelector(':focus');
    lower.style.transform=`translateX(${comparison.offset*5.5}%)`;
    lower.setAttribute('aria-valuenow',comparison.offset);
    const offset=comparison.offset;
    lower.setAttribute('aria-valuetext',aligned()?'兩聯對齊':`向${offset>0?'右':'左'}偏了 ${Math.abs(offset)} 格`);
    lower.setAttribute('aria-disabled',String(comparison.confirmed));
    dialog.classList.toggle('stamp-aligned',aligned());
    dialog.classList.toggle('stamp-confirmed',Boolean(comparison.confirmed));
    for(const field of fields)field.disabled=!aligned()||comparison.confirmed;
    for(const shift of shifts)shift.disabled=comparison.confirmed||offset===Number(shift.dataset.nudge)*3;
    if(dialog.open&&focused?.disabled&&!comparison.confirmed)lower.focus({preventScroll:true});
    verdict.textContent=comparison.confirmed?'朱印蓋在交回三樓的經手欄。家屬簽收的地方，仍然空著。':
      aligned()?'兩半朱印接起來了。請點選上聯中，朱印所在的欄位。':'移動下聯，把兩半朱印接起來。可以拖曳、點按移動鈕，或使用左右方向鍵。';
  }
  function move(steps){
    if(comparison.confirmed)return;
    comparison.offset=Math.min(3,Math.max(-3,comparison.offset+steps));
    update();
  }
  function close(){
    if(!dialog.open)return;
    dialog.close();dialog.remove();onClose();
  }
  for(const shift of shifts)shift.onclick=()=>move(Number(shift.dataset.nudge));
  for(const field of fields)field.onclick=()=>{
    if(!aligned()||comparison.confirmed)return;
    if(field.dataset.column==='family'){
      verdict.textContent='這一欄沒有簽名。沿著接好的朱印往上，看它落在哪條欄線裡。';
      soundManager.playClick();return;
    }
    comparison.onConfirm();
    comparison.confirmed=true;
    update();soundManager.playPaperSign();
    dialog.querySelector('[data-return]').focus({preventScroll:true});
  };
  lower.onpointerdown=event=>{
    if(comparison.confirmed||!event.isPrimary||event.button!==0)return;
    drag={id:event.pointerId,x:event.clientX,start:comparison.offset};
    lower.setPointerCapture(event.pointerId);
  };
  lower.onpointermove=event=>{
    if(drag?.id!==event.pointerId)return;
    const offset=Math.max(-3,Math.min(3,drag.start+(event.clientX-drag.x)/unit()));
    lower.style.transform=`translateX(${offset*5.5}%)`;
  };
  lower.onpointerup=event=>{
    if(drag?.id!==event.pointerId)return;
    const steps=Math.round((event.clientX-drag.x)/unit());
    comparison.offset=drag.start;drag=null;move(steps);
  };
  lower.onlostpointercapture=()=>{if(drag){drag=null;update();}};
  dialog.onkeydown=event=>{
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();event.stopPropagation();
    move(event.key==='ArrowLeft'?-1:1);
  };
  dialog.oncancel=event=>{event.preventDefault();close();};
  dialog.querySelector('[data-return]').onclick=close;
  update();
  dialog.showModal();
  (comparison.confirmed?dialog.querySelector('[data-return]'):lower).focus({preventScroll:true});
  soundManager.playPaperSign();
  return close;
}
