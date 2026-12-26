// ExplorationPanel.js - the player-facing side of optional exploration:
// using a prop (read, switch, unlock), the four-wheel lock dialog, the
// "院內拾遺" tab in the shift journal, and two helpers in the settings drawer
// (floor guide lights, and "unstuck"). The texts and the save live in
// story/ExplorationFinds.js; the props in art/ExplorationProps.js.
import {WORLD_SPAWNS} from '../world/shared/WorldRoutes.js';
import {soundManager} from '../audio/SoundManager.js';
import {bindExplorationSource} from '../art/ExplorationProps.js';
import {NavGuide} from '../art/NavGuide.js';
import {
  PUZZLES,EXPLORE_NAV_KEY,inspectProp,tryCode,setToggle,toggleOn,notePuzzleSeen,puzzleReady,
  collectionProgress,journalFinds
} from '../story/ExplorationFinds.js';

const CSS=`
#explore-lock-modal .locker-body p{margin:0 0 14px;line-height:1.7}
#explore-lock-modal #explore-lock-hint{color:#5d6660;font-size:14px}
#explore-lock-modal #explore-lock-status{margin-top:12px;min-height:1.4em;font-weight:600}
.explore-summary{padding:4px 4px 12px;font:600 15px system-ui;letter-spacing:.04em;opacity:.86}
.explore-group{margin:14px 0 4px;font:600 14px system-ui;letter-spacing:.12em;opacity:.72}
.explore-find{padding:8px 4px;border-bottom:1px dashed #8a856f55}
.explore-find summary{cursor:pointer;font-size:17px;line-height:1.6}
.explore-find summary small{margin-left:10px;font:13px system-ui;opacity:.66}
.explore-find p{margin:10px 6px 6px 18px;white-space:pre-wrap;line-height:1.85;font-size:16px}
.explore-find p+p{padding-top:10px;border-top:1px dotted #8a856f55}
.explore-errand{padding:7px 4px;font-size:16px;line-height:1.65}
.explore-errand b{font-weight:600}.explore-errand span{display:block;opacity:.76;font-size:14px}
#quality-settings #explore-unstuck{display:block;margin:8px 0}
`;

const stored=(key,fallback)=>{try{const value=localStorage.getItem(key);return value===null?fallback:value;}catch{return fallback;}};
const store=(key,value)=>{try{localStorage.setItem(key,value);}catch{/* private mode: the choice lasts for this visit */}};

// Send the player back to where this floor let them in. Safe to call any time
// the player has control; returns false when it did nothing.
export function unstuckPlayer({worldRouter,controller,uiManager}){
  const zoneId=worldRouter?.activeZoneId;
  const spawn=Object.keys(WORLD_SPAWNS).find(key=>WORLD_SPAWNS[key].zoneId===zoneId);
  if(!spawn||!controller)return false;
  controller.cancelAutoMove?.();controller.resetInput?.();
  worldRouter.teleportToSpawn(spawn);
  uiManager?.showSubtitle?.('內心','腳下一空，再站穩的時候，我已經回到這層樓的入口。',3200);
  return true;
}

function el(tag,className,text){
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=text;
  return node;
}

// The collection tab of the journal.
export function renderFinds(container,manager){
  const data=journalFinds(manager),progress=data.progress;
  container.replaceChildren();
  container.append(el('div','explore-summary',`已收 ${progress.found}／${progress.total} 件　·　打開的鎖 ${progress.puzzlesSolved}／${progress.puzzlesTotal}`));
  if(!progress.found){
    container.append(el('div','journal-empty','還沒有撿到什麼。抽屜、公佈欄、長椅底下，夜裡沒有人收的東西都還在原處。'));
  }
  for(const group of data.groups){
    if(!group.items.length&&!group.remembered)continue;
    container.append(el('div','explore-group',`${group.label}　${group.items.length}／${group.total}`));
    for(const item of group.items){
      const row=el('details','explore-find journal-note');
      const summary=el('summary',null,item.title);
      summary.append(el('small',null,item.place));
      row.append(summary);
      for(const page of item.pages)row.append(el('p',null,page));
      container.append(row);
    }
    if(group.remembered)container.append(el('div','journal-empty',`另有 ${group.remembered} 件，是前幾輪夜班讀過的。這一輪還沒有回到它們面前。`));
  }
  const open=data.errands.filter(errand=>errand.hint);
  if(open.length){
    container.append(el('div','explore-group','還沒打開的，和已經打開的'));
    for(const errand of open){
      const row=el('div','explore-errand journal-note');
      row.append(el('b',null,`${errand.title}　${errand.place}`),el('span',null,errand.solved?'已打開。':errand.hint));
      container.append(row);
    }
  }
}

function buildLock(){
  const modal=el('div','modal-overlay');
  modal.id='explore-lock-modal';
  modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','explore-lock-title');
  modal.innerHTML=`<div class="locker-window">
    <div class="locker-header"><div><strong id="explore-lock-title"></strong><small>四位數轉輪鎖</small></div>
      <button type="button" id="explore-lock-close" class="btn-win-close" aria-label="關閉密碼鎖">✕</button></div>
    <div class="locker-body"><p id="explore-lock-line"></p><p id="explore-lock-hint"></p>
      <input id="explore-lock-code" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="0000" aria-label="四位數密碼">
      <button type="button" id="explore-lock-try" class="btn-primary">轉開</button>
      <div id="explore-lock-status" role="status" aria-live="polite"></div></div></div>`;
  document.body.append(modal);
  return modal;
}

// A quiet band of static while a radio is switched on. One at a time.
function radioStatic(){
  let nodes=null;
  return {
    start(){
      this.stop();
      const ctx=soundManager.ctx;
      if(!ctx||ctx.state!=='running'||!soundManager.masterGain)return;
      const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(.6+.4*Math.sin(i/ctx.sampleRate*Math.PI*3));
      const noise=ctx.createBufferSource(),band=ctx.createBiquadFilter(),gain=ctx.createGain();
      noise.buffer=buffer;noise.loop=true;
      band.type='bandpass';band.frequency.value=1900;band.Q.value=.9;
      gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(.028,ctx.currentTime+.4);
      noise.connect(band).connect(gain).connect(soundManager.masterGain);
      noise.start();
      nodes={noise,gain,ctx};
    },
    stop(){
      if(!nodes)return;
      const {noise,gain,ctx}=nodes;nodes=null;
      try{gain.gain.setTargetAtTime(0,ctx.currentTime,.08);noise.stop(ctx.currentTime+.4);}catch{/* context closed */}
    }
  };
}

export function installExploration(runtime,{canInspect=()=>true}={}){
  const {identityManager:manager,controller,worldRouter,uiManager,identityRouteDirector}=runtime;
  const scene=runtime.scene||worldRouter.scene;
  bindExplorationSource(manager);
  const style=el('style');style.id='explore-style';style.textContent=CSS;document.head.append(style);
  const lock=buildLock(),radio=radioStatic();
  const input=lock.querySelector('#explore-lock-code'),status=lock.querySelector('#explore-lock-status');
  let lockPuzzle=null;
  const exploration=()=>worldRouter.activeZoneInstance?.exploration||null;
  const refresh=()=>{
    exploration()?.refresh(manager);
    const tab=document.getElementById('journal-tab-finds');
    if(tab)tab.textContent=`院內拾遺 (${collectionProgress(manager).found})`;
    controller.onHoverChange?.(controller.currentInteractable);
  };

  function read(result){
    if(result.fresh){
      const progress=collectionProgress(manager);
      uiManager.showEvidenceToast?.(`院內拾遺 ${progress.found}／${progress.total}　${result.title}`);
    }
    refresh();
    controller.enabled=false;
    uiManager.openArchiveDocument({title:result.title,pages:result.pages});
  }

  function closeLock(resume=true){
    if(!lock.classList.contains('active'))return;
    lock.classList.remove('active');lockPuzzle=null;
    if(resume)uiManager.onTerminalClose?.();
  }
  function openLock(result){
    lockPuzzle=result.puzzle;
    document.exitPointerLock?.();
    controller.enabled=false;
    lock.querySelector('#explore-lock-title').textContent=result.title;
    lock.querySelector('#explore-lock-line').textContent=result.line;
    lock.querySelector('#explore-lock-hint').textContent=result.known?'我想我見過這組數字。':'還不知道密碼。寫下它的人，應該把它留在別的樓層。';
    input.value='';status.textContent='';
    lock.classList.add('active');
    setTimeout(()=>input.focus?.(),0);
  }
  function submitLock(){
    if(!lockPuzzle)return;
    const result=tryCode(manager,lockPuzzle,input.value);
    if(!result){
      status.textContent='轉輪卡了一下，沒有開。';
      soundManager.playClick();
      input.select?.();
      return;
    }
    soundManager.playDoorLockClack();
    closeLock(false);
    read(result);
  }
  lock.querySelector('#explore-lock-try').addEventListener('click',submitLock);
  lock.querySelector('#explore-lock-close').addEventListener('click',()=>closeLock());
  input.addEventListener('input',()=>{input.value=input.value.replace(/\D/g,'').slice(0,4);});
  lock.addEventListener('keydown',event=>{
    if(event.key==='Enter'){event.preventDefault();submitLock();}
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeLock();}
    // Typing digits must not walk the doctor around behind the dialog.
    else event.stopPropagation();
  });

  function use(data){
    const entry=data?.entry;
    if(!entry||!controller.enabled||!canInspect())return false;
    controller.cancelAutoMove?.();controller.resetInput?.();
    if(entry.toggle){
      const on=!toggleOn(manager,entry.id);
      setToggle(manager,entry.id,on);
      soundManager.playClick();
      if(entry.toggle==='radio'){
        if(on)radio.start();else radio.stop();
        if(on&&entry.lines)uiManager.showSubtitle('收音機',entry.lines,7200);
      }
      refresh();
      return true;
    }
    const result=inspectProp(entry,manager);
    if(!result)return false;
    if(result.type==='read'){
      if(result.solved)soundManager.playDoorLockClack();
      read(result);
    }else if(result.type==='code'){
      notePuzzleSeen(manager,result.puzzle);
      openLock(result);
    }else if(result.type==='locked'){
      notePuzzleSeen(manager,entry.puzzle);
      soundManager.playDoorLockClack();
      uiManager.showSubtitle(result.speaker,result.text,5200);
    }else if(result.text){
      uiManager.showSubtitle(result.speaker==='現場'?'內心':result.speaker,result.text,Math.min(9000,3200+result.text.length*90));
    }
    return true;
  }

  // Leaving a floor silences its radio; the next floor's props read the save on build.
  const before=worldRouter.beforeZoneChange;
  worldRouter.beforeZoneChange=(...args)=>{radio.stop();closeLock(false);before?.(...args);};

  uiManager.renderExploreFinds=container=>{renderFinds(container,manager);refresh();};

  const blocked=()=>Boolean(uiManager.dialogueSequence||manager.runSave?.runEnded||
    document.querySelector('.modal-overlay.active,.cutscene-overlay.active,dialog[open]'));
  const guide=scene?new NavGuide({scene,controller,worldRouter,director:identityRouteDirector,blocked,escape:()=>runtime.stalkerEncounters?.escapePoint()||null,enabled:stored(EXPLORE_NAV_KEY,'1')!=='0'}):null;if(guide)controller.planWay=(from,to)=>guide.way(from,to);

  let lastUnstuck=-Infinity;
  const unstuck=()=>{
    // Allowed with the settings drawer open (control is paused then), never
    // in the middle of a conversation, a cutscene or a floor change.
    if(blocked()||identityRouteDirector?.busy||runtime.cinematicDirector?.activeId||runtime.hospitalExcursion?.transitioning||
       performance.now()-lastUnstuck<8000)return false;
    lastUnstuck=performance.now();
    return unstuckPlayer({worldRouter,controller,uiManager});
  };

  // The settings drawer is built elsewhere; add two rows to it once it exists.
  function settingsRows(tries=0){
    const drawer=document.getElementById('quality-settings');
    if(!drawer){if(tries<20)setTimeout(()=>settingsRows(tries+1),500);return;}
    if(drawer.querySelector('#nav-guide'))return;
    const heading=el('p','comfort-group','探索輔助');
    const label=el('label');
    const box=el('input');box.type='checkbox';box.id='nav-guide';box.checked=guide?guide.enabled:true;
    label.append(box,'地面導引燈（指向目前的目標）');
    box.addEventListener('change',()=>{guide?.setEnabled(box.checked);store(EXPLORE_NAV_KEY,box.checked?'1':'0');});
    const button=el('button',null,'脫困：回到這層樓的入口');
    button.type='button';button.id='explore-unstuck';
    button.addEventListener('click',()=>{
      const open=drawer.open;
      drawer.open=false;
      // Closing the drawer hands control back on the next frame.
      setTimeout(()=>{if(!unstuck()&&open)uiManager.showSubtitle('內心','現在走不開。等眼前這件事結束再試。',2600);},60);
    });
    const anchor=drawer.querySelector('a[href="./saves.html"]');
    if(anchor)anchor.before(heading,label,button);else drawer.append(heading,label,button);
  }
  settingsRows();
  refresh();

  return {use,unstuck,refresh,guide,puzzleReady:id=>puzzleReady(manager,id),puzzles:PUZZLES};
}
