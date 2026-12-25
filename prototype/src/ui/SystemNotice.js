// One quiet strip for things the building itself must tell the player: the
// shift could not be saved, another tab took over, a scene step failed.
// It never takes focus or the pointer away from the game.
const STYLE_ID='system-notice-style';
const ROOT_ID='system-notice';
const active=new Map();

function root(){
  if(typeof document==='undefined'||!document.body)return null;
  if(!document.getElementById(STYLE_ID)){
    const style=document.createElement('style');
    style.id=STYLE_ID;
    style.textContent=[
      '#system-notice{position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);z-index:60000;display:grid;gap:6px;width:min(92vw,34rem);pointer-events:none}',
      '#system-notice p{margin:0;display:flex;gap:12px;align-items:center;justify-content:space-between;padding:10px 14px;border:1px solid #d0b47c99;border-left:3px solid #e1be7e;background:#0b1c1cf2;color:#f2e3bd;font:14px/1.6 system-ui,"Noto Sans TC",sans-serif;letter-spacing:.03em;box-shadow:0 6px 24px #0008}',
      '#system-notice p[data-tone="warn"]{border-left-color:#e08a6a;color:#ffd9c7}',
      '#system-notice button{pointer-events:auto;flex:none;min-height:36px;padding:6px 12px;border:1px solid #dfc38d;border-radius:2px;background:#31554b;color:#fff3d8;font:inherit;cursor:pointer}',
      '#system-notice button:is(:hover,:focus-visible){background:#3f6c5d}'
    ].join('');
    document.head.appendChild(style);
  }
  let el=document.getElementById(ROOT_ID);
  if(!el){
    el=document.createElement('div');
    el.id=ROOT_ID;
    el.setAttribute('role','status');
    el.setAttribute('aria-live','polite');
    document.body.appendChild(el);
  }
  return el;
}

export function hideSystemNotice(id){
  const entry=active.get(id);
  if(!entry)return;
  clearTimeout(entry.timer);
  entry.line.remove();
  active.delete(id);
}

// tone: 'info' | 'warn'. duration 0 keeps the line until hidden.
export function showSystemNotice(id,text,{tone='info',duration=9000,action=null}={}){
  const el=root();
  if(!el)return null;
  hideSystemNotice(id);
  const line=document.createElement('p');
  line.dataset.notice=id;
  line.dataset.tone=tone;
  const words=document.createElement('span');
  words.textContent=text;
  line.appendChild(words);
  if(action){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=action.label;
    button.addEventListener('click',()=>action.run());
    line.appendChild(button);
  }
  el.appendChild(line);
  const entry={line,timer:null,covered:false};
  // A sheet or card opened as a modal sits above this strip. Time spent under
  // one does not count: the line stays until it has been readable for its turn.
  const expire=()=>{
    if(active.get(id)!==entry)return;
    if(document.querySelector?.('dialog[open]')){entry.covered=true;entry.timer=setTimeout(expire,1000);return;}
    if(entry.covered){entry.covered=false;entry.timer=setTimeout(expire,duration);return;}
    hideSystemNotice(id);
  };
  if(duration>0)entry.timer=setTimeout(expire,duration);
  active.set(id,entry);
  return line;
}

export const SAVE_NOTICES=Object.freeze({
  damagedKept:'上一班的紀錄讀不出來，舊檔已另外留一份。這一班從頭接。',
  damagedLost:'上一班的紀錄讀不出來，也沒能留下舊檔。這一班從頭接。',
  repairedKept:'上一班的紀錄有幾欄讀不出來。還認得的部分已經接回，舊檔另外留了一份。',
  repairedLost:'上一班的紀錄有幾欄讀不出來。還認得的部分已經接回。',
  blocked:'這個瀏覽器不讓本頁保存資料。關掉分頁，這一班就不會留下。',
  writeFailed:'剛才的進度沒有寫進這台裝置。可以繼續值班，稍後會再存一次。',
  writeRecovered:'進度已經補存。',
  superseded:'這一班已經在另一個分頁接下去了，這裡不會再存檔。'
});

// Shows what the save went through at start-up and keeps listening afterwards.
export function installSaveNotice(manager,{reload=()=>location.reload()}={}){
  const tell=kind=>{
    if(kind==='write-failed')showSystemNotice('save',SAVE_NOTICES.writeFailed,{tone:'warn',duration:0});
    else if(kind==='write-recovered')showSystemNotice('save',SAVE_NOTICES.writeRecovered,{duration:4000});
    else if(kind==='blocked')showSystemNotice('save',SAVE_NOTICES.blocked,{tone:'warn',duration:12000});
    else if(kind==='superseded')showSystemNotice('save-tab',SAVE_NOTICES.superseded,{tone:'warn',duration:0,action:{label:'重新載入這一頁',run:reload}});
  };
  manager.onHealth=tell;
  const health=manager.health||{};
  if(health.damaged){
    const text=health.repaired
      ?(health.backupSaved?SAVE_NOTICES.repairedKept:SAVE_NOTICES.repairedLost)
      :(health.backupSaved?SAVE_NOTICES.damagedKept:SAVE_NOTICES.damagedLost);
    showSystemNotice('save-damaged',text,{tone:'warn',duration:14000});
  }
  if(health.blocked)tell('blocked');
  if(health.writeFailed)tell('write-failed');
  if(health.superseded)tell('superseded');
  return tell;
}
