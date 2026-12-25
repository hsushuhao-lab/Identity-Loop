import { B2_ARCHIVE_IDENTITIES, B2_FIRE_MEMORY } from '../story/IdentityLoopFireMemory.js';
import {signatureConflict} from '../story/ShiftEvidence.js';
import {prepareSignOut,SIGN_OUT_TEXT} from '../story/CaseNotes.js';
import {SignOutPanel} from './SignOutPanel.js';
import {chalkEnding} from '../story/ShiftStory.js';
import {ruleEnding} from '../story/HospitalRules.js';
import {archiveEnding} from '../story/WardTape.js';
import { IDENTITY_PROFILES } from '../core/IdentityManager.js';
import {interviewEnding} from '../story/NightInterviews.js';
import { getGoodEnding, WRONG_MEMORY_LINES } from '../story/IdentityLoopEndings.js';
import { getVisibleEvidence } from '../story/IdentityLoopEvidence.js';
import { ROUTE_STEPS } from '../story/IdentityRoutes.js';
import { nightLetter, nightEntries } from '../story/NightPromises.js';

export function resumeM9WorldInput(controller,manager,uiManager){
  controller.enabled=!manager.runSave.runEnded&&!uiManager.dialogueSequence;
  return controller.enabled;
}

// 還不簽: the player steps back from the terminal and keeps the shift.
export function leaveSignOut(controller,manager,uiManager){
  if(resumeM9WorldInput(controller,manager,uiManager))uiManager.showSubtitle('內心',SIGN_OUT_TEXT.deferred,5200);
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
        if(!this.signOut?.back())this.deferM9();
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
    this.signOut=null;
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
    this.root.querySelector('[data-identity-detail]').replaceChildren();
    prepareSignOut(this.manager);
    this.signOut=new SignOutPanel({manager:this.manager,host:this.root.querySelector('[data-identity-choices]'),
      onPass:identity=>this.commit(identity),onRefused:result=>this.conclude(result),onDefer:()=>this.deferM9()});
    this.signOut.open();
    this.root.scrollTop=0;
    this.render();
  }
  commit(identity){const result=this.manager.commitM9(identity);if(result.ok)this.conclude(result);return result;}
  // The shift has ended and is saved. Close the terminal and hand over to the ending.
  conclude(result){this.signOut=null;this.root?.classList.remove('m9-open');this.root?.querySelector('[data-identity-choices]')?.replaceChildren();this.render();this.showEnding(result);this.onCommit?.(result);}
  showEnding(result){
    if(!this.root)return;
    this.root.classList.add('visible','ending-open');
    const body=this.root.querySelector('[data-identity-detail]');body.replaceChildren();
    const title=document.createElement('h3');title.textContent=result.type==='GOOD_END'?getGoodEnding(result.identity).title:'WRONG MEMORY';body.append(title);
    if(result.type==='WRONG_MEMORY_BAD_END'){
      const conflict=signatureConflict(this.manager.runSave,result.selectedIdentity);
      const mismatch=document.createElement('p');
      mismatch.className='case-conflict';
      mismatch.textContent=conflict;
      if(conflict)body.append(mismatch);
    }
    const lines=result.type==='GOOD_END'?getGoodEnding(result.identity).lines:WRONG_MEMORY_LINES;for(const line of lines){const p=document.createElement('p');p.textContent=line;body.append(p);}
    const fate=document.createElement('blockquote');
    fate.className='night-letter shift-fate';
    fate.textContent=result.type==='GOOD_END'
      ?'06:01　簽退成功。門外的早餐店正在拉起鐵門。鐘往前走了一分鐘。我跨過門檻，這一次，身後的電梯沒有再打開。'
      :'16:50　門外又是昨晚的走廊。廣播響了。「請夜班醫師報到。」'+(result.selectedIdentity===null?'':'我把別人的名字簽在了自己的位置上。');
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
