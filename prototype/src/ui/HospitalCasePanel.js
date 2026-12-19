import {caseLead,caseReaction} from '../core/HospitalSideCase.js';
import {soundManager} from '../audio/SoundManager.js';
import './HospitalCasePanel.css';

const dial=`<svg viewBox="0 0 200 200" aria-hidden="true">
 <defs>
  <linearGradient id="vent-metal" x2=".75" y2="1"><stop stop-color="#ebb96e"/><stop offset=".52" stop-color="#7d5939"/><stop offset="1" stop-color="#f0d8a5"/></linearGradient>
  <linearGradient id="vent-fin" x2=".4" y2="1"><stop stop-color="#c6dfc9"/><stop offset=".64" stop-color="#598583"/><stop offset="1" stop-color="#243f44"/></linearGradient>
  <path id="vent-blade" d="M96 98 C92 65 53 58 75 39 Q94 26 118 37 C145 51 119 62 104 101Z" fill="url(#vent-fin)" stroke="#aac0ac"/>
 </defs>
 <circle cx="100" cy="100" r="94" fill="#101c20" stroke="url(#vent-metal)" stroke-width="2"/>
 <circle cx="100" cy="100" r="86" fill="none" stroke="#d8b680" stroke-width="6" stroke-dasharray="1 8"/>
 <circle cx="100" cy="100" r="76" fill="#0c1417" stroke="url(#vent-metal)" stroke-width="5"/>
 <g class="vent-rotor">${[0,90,180,270].map(a=>`<use href="#vent-blade" transform="rotate(${a} 100 100)"/>`).join('')}</g>
 <g stroke="#998566" opacity=".72" fill="none">${[32,47,62].map(r=>`<circle cx="100" cy="100" r="${r}"/>`).join('')}<path d="M26 100H174 M100 26V174 M48 48L152 152 M48 152L152 48"/></g>
 <circle cx="100" cy="100" r="18" fill="url(#vent-metal)"/><circle cx="100" cy="100" r="14" fill="#243032"/>
 <path d="M92 100h3m3 0h3m3 0h6" stroke="#f3d2a0" stroke-width="2"/>
</svg>`;

export class HospitalCasePanel {
  constructor({simulation,controller,context,worldRouter}){
    Object.assign(this,{simulation,controller,context,worldRouter});
    const root=this.root=document.createElement('section');
    root.id='hospital-case-panel';root.className='modal-overlay';
    root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','case-title');
    root.innerHTML=`<div class="vent-file">
      <header><div><small>青嶺醫療中心　／　4F 封存檢修廊</small><h2 id="case-title">第四聲從哪裡來</h2></div>
      <button data-case-close>收起　×</button></header>
      <div data-case-content></div>
    </div>`;
    document.body.append(root);
    root.querySelector('[data-case-close]').onclick=()=>this.close();
    document.addEventListener('keydown',e=>{
      if(!root.classList.contains('active'))return;
      if(e.code==='Escape'||e.code==='KeyE'){
        e.stopImmediatePropagation();e.preventDefault();
        if(!e.repeat)this.close();
      }else if(e.key==='Tab'){
        const controls=[...root.querySelectorAll('button')];
        const edge=e.shiftKey?controls[0]:controls.at(-1);
        if(document.activeElement===edge){e.preventDefault();(e.shiftKey?controls.at(-1):controls[0]).focus();}
      }
    },true);
  }
  refreshTasks(){this.onTasks?.(caseLead(this.simulation.data.sideCase));}
  open(id){
    if(this.root.classList.contains('active'))return;
    this.id=id;this.previousEnabled=this.controller.enabled;
    this.controller.enabled=false;this.controller.resetInput();document.exitPointerLock?.();
    this.root.classList.add('active');
    if(id==='CASE_PAPER')this.simulation.inspectCase('paper');
    if(id==='CASE_RELAY')this.simulation.inspectCase('relay');
    if(id==='CASE_FLOW')this.observation=this.simulation.observeCaseAir().text;
    this.show();
    this.root.querySelector('.vent-file').scrollTop=0;
    this.root.querySelector('[data-case-close]').focus();
  }
  close(){
    clearTimeout(this.stampTimer);
    this.root.classList.remove('active');this.controller.resetInput();
    this.controller.enabled=this.previousEnabled;
    if(this.previousEnabled)this.controller.requestPointerLock();
  }
  show(status=''){
    const body=this.root.querySelector('[data-case-content]'),data=this.simulation.data.sideCase;
    const running=data.power&&data.damper,heard=data.clues.includes('carbon404');
    const verified=data.outcome==='verify',filed=data.outcome!=='pending';
    let title,text,actions='',voice='「他敲兩短一長，我才會替他開門。牆裡那第四聲，別應。」';
    if(this.id==='CASE_PAPER'){
      title='缺了一角的驗收底聯';text='1998 年的複寫單上寫著「燈亮，紙條沒動」。完成章卻已經蓋好。翻到背面，藍墨水印著半個床號，還有小滿的字。';
      voice='「他們拿出院單墊著蓋章。缺的那一角，讓我夾在風扇上了。」';
    }else if(this.id==='CASE_RELAY'){
      title='燻黑的接點';text='銅線只接到綠燈。擋板沒有打開，燈也會亮。當年蓋章的人，根本沒走到風口。';
      voice='「右手邊的開關只管這臺風扇。等紙條翻過來，看看背後的床號。」';
    }else if(this.id==='CASE_POWER'){
      title='東室・低壓測試台';text=data.power?(running?'風扇轉起來了。從北牆傳來兩聲短響，接著一聲長響。':'綠燈亮了，扇葉卻停著。去北端風扇右側，扳開擋板。'):'這是獨立的檢修回路。接通電源，試試能不能讓那半張紙翻過來。';
      actions=`<button data-case-power>${data.power?'切斷':'接通'}測試電源</button>`;
    }else if(this.id==='CASE_DAMPER'){
      title='北牆・風道擋板';text=running?'扇葉把紙條吹了起來。湊近左邊的風口，就能看見藍色的字。':data.damper?'擋板已開。到東室桌上接通電源。':'把手卡在關閉的位置。底下有一道紅色蠟筆線，指向開啟的刻度。';
      actions=`<button data-case-damper>${data.damper?'關閉':'扳開'}測試擋板</button>`;
    }else if(this.id==='CASE_FLOW'){
      title='風口夾著的半張紙';text=this.observation;
      if(running){
        actions=`<button data-case-listen>${heard?'再聽一次':'貼近風口，聽完三聲'}</button>`;
        voice=heard?'「聽清楚了嗎？第四聲是蓋章。每回有人替他簽出院，他就得重新住進來。」':'「先別出聲。等他敲完，聽聽下一聲是從哪裡來的。」';
      }
    }else{
      title=filed?(verified?'404 A・核對完成':'原件已封存'):'兩張單據，一枚印章';
      text=verified?'風口的紙角剛好補齊了出院單。你寫下親眼看過的事，讓家屬簽名欄保持空白。回家屬室，把這一角交給母親。':filed?'你關閉回路，留下原件。母親可以先取回她的那一聯。想查清楚缺角，隨時能重新測試。':'木板上釘著 404 的出院單，印泥從驗收單透了下來。留下原件，或把風口的紙角拼回去。兩種做法都不需要代簽。';
      voice='「別再替誰簽字了。等輪到你出去的時候，也要記得自己叫什麼。」';
      actions='<button data-case-resolve="archive">封存原件，關閉電源</button><button data-case-resolve="verify">拼回紙角，附上氣流回執</button>';
    }
    const delivered=data.clues.includes('family404');
    const mother=filed&&this.id==='CASE_REPORT';
    if(mother&&delivered)text='404 的回執已經交到母親手上。木板上只剩下印章的壓痕。';
    if(mother)voice=verified?'「這是我兒子的床號。那三聲……你能再敲一次給我聽嗎？」':'「你沒填那個空格吧？我還想親自去接他。」';
    if(mother&&delivered)voice='「出院單讓我自己收著。你也要把自己的名字帶回去。」';
    const step=(label,done)=>`<li class="${done?'found':''}"><span>${done?'◆':'◇'}</span> ${label}</li>`;
    body.innerHTML=`<div class="vent-scene">
      <aside class="vent-gauge ${running?'running':''}"><div>${dial}</div>
        <small><i class="${data.power?'on':''}"></i>${data.power?'已供電':'未供電'}　／　擋板${data.damper?'開':'關'}</small>
        <ul data-case-notes>${step('驗收底聯',data.clues.includes('paper'))}${step('燻黑接點',data.clues.includes('relay'))}${step('404 紙角',data.clues.includes('air_flow'))}${step('留存回執',filed)}</ul>
      </aside>
      <section class="vent-story"><small>夜班調查錄　　№ 04 · 09</small><h3>${title}</h3><p data-case-text>${text}</p>
      <div class="vent-voice"><img alt="" src="${import.meta.env.BASE_URL}assets/characters/${mother?'witnesses/mother':'xiaoman'}.webp">
        <div><b>${mother?'碎花衫的母親':'小滿的便條'}</b><p>${voice}</p></div></div>
      <div class="vent-options">${actions}</div><p data-case-status role="status"></p></section></div>
      <footer><b>待辦任務</b>　${caseLead(data)}</footer>`;
    body.querySelector('[data-case-status]').textContent=status;
    this.refreshTasks();
    const action=(selector,fn)=>{
      const button=body.querySelector(selector);
      if(button)button.onclick=()=>{
        const result=fn();
        this.worldRouter.activeZoneInstance?.syncStoryState?.();
        this.show(result);
        body.querySelector(selector)?.focus({preventScroll:true});
        if(result)body.querySelector('[data-case-status]').scrollIntoView({block:'nearest'});
      };
    };
    action('[data-case-power]',()=>{this.simulation.toggleCasePower();soundManager.playTerminalKey();});
    action('[data-case-damper]',()=>{this.simulation.toggleCaseDamper();soundManager.playDoorLockClack();});
    action('[data-case-listen]',()=>{
      if(!this.simulation.listenAtVent())return;
      clearTimeout(this.stampTimer);
      this.stampTimer=setTimeout(()=>soundManager.playDoorLockClack(),1940);
      soundManager.playGlassTaps(.08,[[.12,.8],[.49,.8],[.88,2.8]]);
      return '叩、叩、叩——　隔了一拍，東邊傳來印章落下的悶響。';
    });
    for(const method of ['archive','verify'])action(`[data-case-resolve="${method}"]`,()=>{
      const result=this.simulation.resolveCase(method);
      if(!result.ok)return result.text;
      soundManager.playPaperSign();
      return '回執已存　'+caseReaction(this.context().identity,method);
    });
  }
}
