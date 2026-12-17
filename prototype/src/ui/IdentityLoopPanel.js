import { B2_ARCHIVE_IDENTITIES, B2_FIRE_MEMORY } from '../story/IdentityLoopFireMemory.js';
import {shiftEvidence,signatureConflict} from '../story/ShiftEvidence.js';
import {chalkEnding} from '../story/ShiftStory.js';
import {ruleEnding} from '../story/HospitalRules.js';
import {archiveEnding} from '../story/WardTape.js';
import { IDENTITY_PROFILES } from '../core/IdentityManager.js';
import {interviewEnding} from '../story/NightInterviews.js';
import { getGoodEnding, getM9Candidates, WRONG_MEMORY_LINES } from '../story/IdentityLoopEndings.js';
import { getVisibleEvidence } from '../story/IdentityLoopEvidence.js';
import { ROUTE_STEPS } from '../story/IdentityRoutes.js';
import { nightLetter, nightEntries } from '../story/NightPromises.js';
import { soundManager } from '../audio/SoundManager.js';

export function resumeM9WorldInput(controller,manager,uiManager){
  controller.enabled=!manager.runSave.runEnded&&!uiManager.dialogueSequence;
  return controller.enabled;
}

export class IdentityLoopPanel{
  constructor(manager,{debug=false,onNewRun=()=>{}}={}){
    this.manager=manager;this.debug=debug;this.onNewRun=onNewRun;this.root=document.getElementById('identity-loop-panel');this.onCommit=null;
    if(this.root)document.addEventListener('keydown',event=>{
      if(event.defaultPrevented||!['Tab','Escape'].includes(event.code))return;
      if(document.querySelector('.modal-overlay.active,.cutscene-overlay.active,.b2-fire-recap.active'))return;
      if(this.root.classList.contains('archive-open')){
        event.preventDefault();
        this.closeB2Archive();
      }else if(event.code==='Escape'&&this.root.classList.contains('m9-open')&&!this.manager.runSave.runEnded){
        event.preventDefault();
        this.deferM9();
      }
    });
  }
  start(){this.manager.restoreOrStartRun();this.root?.classList.remove('visible','archive-open','m9-open','ending-open');this.render();}
  render(){
    if(!this.root)return;
    const {runSave,metaSave}=this.manager;
    const milestone=this.root.querySelector('[data-identity-milestone]');
    if(milestone)milestone.textContent=ROUTE_STEPS[this.manager.currentRouteStep]?.label||'夜班結束';
    const seed=this.root.querySelector('[data-identity-seed]');
    if(seed)seed.textContent='未公開';
    const progress=this.root.querySelector('[data-identity-progress]');
    if(progress)progress.textContent=`記憶 ${runSave.completedStoryModules?.length||0} · Good Ends ${metaSave.completedGoodEnds.length}/4`;
    const evidence=this.root.querySelector('[data-identity-evidence]');
    if(evidence)evidence.replaceChildren(...nightEntries(runSave.evidence).map(item=>{
      const li=document.createElement('li');
      li.textContent=String(item.visibleText||item.summary||item.label||'未分類紀錄').replace(/\[object Object\]/g,'舊版敘事內容未保存');
      return li;
    }));
  }
  syncMilestone(milestone){this.manager.advanceMilestone(milestone);this.render();}
  recordEvidence(id){const evidence=getVisibleEvidence().find(item=>item.id===id);if(evidence)this.manager.recordEvidence(evidence);this.render();}
  closeB2Archive(){
    this.root.classList.remove('visible','archive-open');
  }
  openB2Archive(){
    if(!this.root)return;
    this.root.classList.add('visible','archive-open');
    const body=this.root.querySelector('[data-identity-detail]');
    if(body){body.replaceChildren();const heading=document.createElement('h3');heading.textContent='B2 / IDENTITY ARCHIVE';body.append(heading);const p=document.createElement('p');p.textContent='CURRENT SELF = CORRUPTED｜客觀檔案已恢復，當前身分仍未判定。';body.append(p);const list=document.createElement('ul');for(const item of B2_ARCHIVE_IDENTITIES){const li=document.createElement('li');li.textContent=`封存人員｜${item.role}｜姓名待核`;list.append(li);}body.append(list);const fire=document.createElement('p');fire.className='identity-loop-fire-memory';fire.textContent=B2_FIRE_MEMORY.join(' · ');body.append(fire);}
    const close=document.createElement('button');
    close.type='button';close.className='archive-dismiss';close.textContent='收起檔案　Tab / Esc';
    close.onclick=()=>this.closeB2Archive();
    body?.append(close);
    this.root.scrollTop=0;
    this.render();
  }
  deferM9(){
    if(!this.root?.classList.contains('m9-open')||this.manager.runSave.runEnded)return false;
    this.root.querySelector('[data-identity-choices]')?.replaceChildren();
    this.root.classList.remove('visible','m9-open');
    const onDefer=this.onDefer;
    this.onCommit=null;
    this.onDefer=null;
    onDefer?.();
    return true;
  }
  openM9({onCommit,onDefer}={}){
    if(!this.root||this.manager.currentRouteStep!=='M9'||this.manager.runSave.runEnded)return;
    this.onCommit=onCommit;
    this.onDefer=onDefer;
    this.root.classList.add('visible','m9-open');
    this.root.classList.remove('archive-open','ending-open');
    const review=this.manager.runSave.evidence?.['archive:verdict'];
    const slip=this.manager.runSave.evidence?.['porter:imprint'];
    const detail=slip?'名牌背面的編號和回程聯重合了。這次，我要親手簽上名字。':'1998 夜班核心人員名錄　／　';
    this.root.querySelector('[data-identity-detail]').textContent=detail+'比對本輪紀錄，將三人標為「排除」，留下一位「符合」的醫師。蓋章後無法更改。';
    const choices=this.root.querySelector('[data-identity-choices]');choices.replaceChildren();
    const form=document.createElement('form');form.className='identity-entry-form identity-selection-form case-board';
    const candidates=getM9Candidates();
    const {lines,notes}=shiftEvidence(this.manager.runSave);
    const binder=document.createElement('details');binder.className='identity-case-binder';
    binder.open=true;
    const binderTitle=document.createElement('summary');binderTitle.textContent='回想自己的值班記憶（唯讀）';binder.append(binderTitle);
    const binderList=document.createElement('ul');
    for(const text of lines){
      const li=document.createElement('li');
      li.textContent='身分線索　'+text;
      binderList.append(li);
    }
    // Older runs can lack the chapter markers used to reconstruct the two memories.
    if(!binderList.children.length){
      const entries=nightEntries(this.manager.runSave.evidence||{}).filter(item=>!/^(rule:|4b:)/.test(item.id));
      for(const item of entries){
        const li=document.createElement('li');
        li.textContent=String(item.summary||item.visibleText||'').replace(/\[object Object\]/g,'舊版文字遺失，請查看現場原件');
        binderList.append(li);
      }
      if(!entries.length){
        const li=document.createElement('li');
        li.textContent='沒有已保存的值班紀錄。可以暫時離開終端閱讀場景原件。';
        binderList.append(li);
      }
    }
    binder.append(binderList);

    const defer=document.createElement('button');
    defer.type='button';
    defer.className='identity-entry-defer';
    defer.textContent=review?'先離開終端，稍後再簽名':'暫不提交，回 3F 文史館查證';
    defer.addEventListener('click',()=>{
      soundManager.playClick();
      this.deferM9();
    });
    const references=document.createElement('div');references.className='identity-references';
    const exhibits=document.createElement('dl');
    for(const {kind,text} of notes){
      const tag=document.createElement('dt'),note=document.createElement('dd');
      tag.textContent=kind;note.textContent=text;exhibits.append(tag,note);
    }
    references.append(binder,exhibits,defer);form.append(references);

    const status=document.createElement('div');status.className='identity-entry-status';status.setAttribute('aria-live','polite');
    const summary=document.createElement('p');summary.className='identity-selection-summary';summary.setAttribute('aria-live','polite');
    const submit=document.createElement('button');submit.type='submit';submit.className='identity-entry-submit';submit.disabled=true;
    const group=document.createElement('fieldset');group.dataset.identityGroup='name';
    const legend=document.createElement('legend');legend.textContent='交班資料夾　／　04:09';group.append(legend);
    const excluded=new Set(),cards=[];
    let selectedIdentity;
    function refresh(){
      const match=candidates.find(c=>c.identity===selectedIdentity);
      for(const {identity,card,exclude,input} of cards){
        const out=excluded.has(identity);
        card.dataset.mark=out?'out':identity===selectedIdentity?'match':'open';
        input.checked=selectedIdentity===identity;
        exclude.setAttribute('aria-pressed',String(out));
        exclude.textContent=out?'撤銷排除':'排除';
      }
      submit.disabled=!match||excluded.size!==candidates.length-1;
      summary.textContent='已排除 '+excluded.size+' / 3　・　'+(match?'符合　'+match.name:'尚未標記符合者');
      submit.textContent=submit.disabled?'待核　／　簽退章':'蓋章簽退　'+match.name;
    }
    for(const {identity,name,role,clue} of candidates){
      const card=document.createElement('section');card.className='case-file';card.dataset.person=identity;
      const title=document.createElement('h3');title.textContent=name;
      const position=document.createElement('small');position.textContent=role;
      const record=document.createElement('p');record.textContent=clue;
      const actions=document.createElement('div');
      const label=document.createElement('label');
      const input=document.createElement('input');input.type='radio';input.name='m9-name';input.value=identity;input.required=true;
      input.setAttribute('aria-label',name+' 符合');
      input.addEventListener('change',()=>{
        excluded.delete(identity);selectedIdentity=identity;refresh();soundManager.playClick();
      });
      label.append(input,'符合');
      const exclude=document.createElement('button');exclude.type='button';exclude.setAttribute('aria-label',name+' 排除');
      exclude.addEventListener('click',()=>{
        if(excluded.has(identity))excluded.delete(identity);else excluded.add(identity);
        if(selectedIdentity===identity)selectedIdentity=null;
        refresh();soundManager.playClick();
      });
      cards.push({identity,card,exclude,input});
      actions.append(label,exclude);card.append(position,title,record,actions);group.append(card);
    }
    form.append(group);refresh();
    let submitting=false;
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if(submitting||!selectedIdentity||excluded.has(selectedIdentity)||excluded.size!==3)return;
      submitting=true;
      for(const input of form.querySelectorAll('input,button'))input.disabled=true;
      const result=this.commit(selectedIdentity);
      if(!result.ok){status.textContent='此回合無法再次提交。';}
    });
    const seal=document.createElement('footer');seal.append(summary,submit,status);
    form.append(seal);choices.append(form);this.root.scrollTop=0;this.render();
  }
  commit(identity){const result=this.manager.commitM9(identity);if(!result.ok)return result;this.root?.classList.remove('m9-open');this.root?.querySelector('[data-identity-choices]')?.replaceChildren();this.render();this.showEnding(result);this.onCommit?.(result);return result;}
  showEnding(result){
    if(!this.root)return;
    this.root.classList.add('visible','ending-open');
    const body=this.root.querySelector('[data-identity-detail]');body.replaceChildren();
    const title=document.createElement('h3');title.textContent=result.type==='GOOD_END'?getGoodEnding(result.identity).title:'WRONG MEMORY';body.append(title);
    if(result.type==='WRONG_MEMORY_BAD_END'){
      const mismatch=document.createElement('p');
      mismatch.className='case-conflict';
      mismatch.textContent=signatureConflict(this.manager.runSave,result.selectedIdentity);
      body.append(mismatch);
    }
    const lines=result.type==='GOOD_END'?getGoodEnding(result.identity).lines:WRONG_MEMORY_LINES;for(const line of lines){const p=document.createElement('p');p.textContent=line;body.append(p);}
    const fate=document.createElement('blockquote');
    fate.className='night-letter shift-fate';
    fate.textContent=result.type==='GOOD_END'
      ?'06:01　簽退成功。門外的早餐店正在拉起鐵門。鐘往前走了一分鐘。我跨過門檻，這一次，身後的電梯沒有再打開。'
      :'16:50　門外又是昨晚的走廊。廣播響了。「請夜班醫師報到。」我把別人的名字簽在了自己的位置上。';
    body.append(fate);
    if(result.type==='GOOD_END'){
      const child=chalkEnding(this.manager.runSave.evidence);
      if(child){
        const note=document.createElement('blockquote');
        note.className='night-letter';note.textContent='小滿的畫　'+child;body.append(note);
      }
      const report=archiveEnding(this.manager.runSave);
      if(report){
        const note=document.createElement('blockquote');
        note.className='night-letter';note.textContent='封存調查　'+report;body.append(note);
      }
      const after=ruleEnding(this.manager.runSave.evidence);
      if(after){
        const note=document.createElement('blockquote');
        note.className='night-letter';note.textContent='值班守則　'+after;body.append(note);
      }
      const epilogue=interviewEnding(result.identity,this.manager.runSave.evidence);
      if(epilogue){
        const note=document.createElement('blockquote');
        note.className='night-letter';note.textContent='證人後續　'+epilogue;body.append(note);
      }
      const letter=nightLetter(this.manager.runSave.evidence);
      if(letter){
        const message=document.createElement('blockquote');
        message.className='night-letter';message.textContent='清晨留言　'+letter;body.append(message);
      }
    }
    const completed=this.manager.metaSave?.completedGoodEnds||[];
    const ledger=document.createElement('section');ledger.className='identity-ending-ledger';
    const ledgerGrid=document.createElement('div');ledgerGrid.className='identity-ending-ledger-grid';
    if(typeof ledger.append==='function'&&typeof ledgerGrid.append==='function'){
      const ledgerTitle=document.createElement('div');ledgerTitle.className='identity-ending-ledger-title';
      ledgerTitle.textContent=`四夜值班歸檔總覽　${completed.length} / 4`;
      ledger.append(ledgerTitle);
      ['ZHANG','LI','ZHOU','CHEN'].forEach((id,idx)=>{
        const slot=document.createElement('div');
        const cleared=completed.includes(id);
        const isCurrent=result.type==='GOOD_END'&&result.identity===id;
        slot.className=`identity-ledger-slot${cleared?' cleared':''}${isCurrent?' current':''}`;
        if(cleared){
          const ending=getGoodEnding(id);
          const profile=IDENTITY_PROFILES[id];
          slot.textContent=`✓ ${profile.name} · ${ending.title}`;
        }else{
          slot.textContent=`◌ 夜班記憶 #${idx+1} · 尚未找回`;
        }
        ledgerGrid.append(slot);
      });
      ledger.append(ledgerGrid);
      body.append(ledger);
    }
    if(result.type==='GOOD_END'){
      const replay=document.createElement('button');replay.type='button';replay.className='identity-ending-replay';replay.textContent='重看本輪結局動畫';
      replay.addEventListener('click',()=>this.onReplayEnding?.(result));body.append(replay);
    }
    const button=document.createElement('button');button.type='button';button.className='identity-loop-new-run';button.textContent='開始新的夜班';button.addEventListener('click',()=>this.newRun());body.append(button);
  }
  newRun(){this.root?.classList.remove('visible','ending-open','archive-open','m9-open');this.root?.querySelector('[data-identity-detail]')?.replaceChildren();this.root?.querySelector('[data-identity-choices]')?.replaceChildren();this.manager.startNewRun();this.render();this.onNewRun();}
}
