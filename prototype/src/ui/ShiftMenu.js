import {IDENTITY_STORAGE_KEY,IDENTITY_DAMAGED_BACKUP_KEY} from '../core/IdentityManager.js';
import {showShiftSheet} from './ShiftSheet.js';
import {openTitleSettings} from './TitleSettings.js';
import {QUOTED} from '../story/EndingScript.js';
import './shift-menu.css';

// Only look for a saved shift here. Loading a manager may migrate an older save,
// and a first-time visitor reading the rules hasn't started a shift yet.
// Reading may fail outright (site data blocked) or return something that is
// not a save. Neither may stop the menu from answering.
export function readShiftStatus(storage){
  let raw;
  try{raw=(storage||localStorage).getItem(IDENTITY_STORAGE_KEY);}
  catch{return 'blocked';}
  if(!raw)return 'none';
  let saved;
  try{saved=JSON.parse(raw);}catch{return 'damaged';}
  if(!saved||typeof saved!=='object'||Array.isArray(saved))return 'damaged';
  const run=saved.runSave;
  if(run!=null&&(typeof run!=='object'||Array.isArray(run)))return 'damaged';
  // The last night has been read to its end: nobody is on the roster and nothing is left to continue.
  if(saved.metaSave?.m10Seen===true)return 'closed';
  return run?.currentIdentity||run?.currentMilestone==='M10'?'shift':'none';
}

// Every record of every shift: names, notes, endings and what the hospital remembers.
// Settings (sound, comfort, dialogue, picture quality) are the player's, not the story's.
const RECORDS=[IDENTITY_STORAGE_KEY,IDENTITY_DAMAGED_BACKUP_KEY,'IdentyLoop_RuntimeData','IdentityLoop_Hospital_v1'];
export function wipeRecords(storage){
  try{
    const store=storage||localStorage;
    const optional=Array.from({length:store.length||0},(_,i)=>store.key(i)).filter(key=>key?.startsWith('IdentityLoop_Optional_'));
    for(const key of [...RECORDS,...optional])store.removeItem(key);
    return true;
  }catch{return false;}
}
const SAVE_NOTES={
  damaged:'上一班的紀錄讀不出來，舊檔會另外留一份。請從「重新開始」接班。',
  blocked:'這個瀏覽器不讓本頁保存資料，這一班關掉分頁就不會留下。'
};

export function chooseShift(){
  const menu=document.getElementById('shift-menu');
  const progress=document.getElementById('opening-progress');
  const resume=document.getElementById('shift-continue');
  const restart=document.getElementById('shift-restart');
  const review=document.getElementById('shift-review');
  const confirm=document.getElementById('restart-confirm');
  const listeners=new AbortController();
  const options={signal:listeners.signal};
  const background=[...document.body.children].filter(el=>el.id!=='asset-loading-mask'&&!el.inert);
  for(const el of background)el.inert=true;
  progress.hidden=true;
  menu.hidden=false;

  let note=document.getElementById('shift-save-note');
  if(!note){
    note=document.createElement('p');
    note.id='shift-save-note';
    note.setAttribute('role','status');
    note.hidden=true;
    menu.insertBefore(note,menu.querySelector('.menu-controls'));
  }
  const hasShift=()=>readShiftStatus()==='shift';
  // After the last night: no 繼續, one small line of the roster, and a card before anything starts again.
  const premise=document.querySelector('.opening-premise'),premiseText=premise?.textContent;
  const label=[...restart.childNodes].findLast(node=>node.nodeType===3&&node.textContent.trim()),labelText=label?.textContent;
  const empty=document.createElement('dialog');
  empty.id='roster-empty';empty.setAttribute('aria-labelledby','roster-empty-title');
  empty.innerHTML='<form method="dialog"><h2 id="roster-empty-title"></h2><p hidden>四個名字、每一晚的筆記和結局都會清掉，不能復原。</p><footer><button type="submit" value="back"></button><button type="button" value="wipe"></button></footer></form>';
  const [back,wipe]=empty.querySelectorAll('button'),warning=empty.querySelector('p');
  empty.querySelector('h2').textContent=QUOTED.titleEmpty;back.textContent=QUOTED.titleBack;
  document.getElementById('asset-loading-mask')?.append(empty);
  function openEmpty(){
    warning.hidden=true;wipe.textContent=QUOTED.titleWipe;wipe.dataset.sure='';
    empty.showModal();back.focus();
  }
  wipe.addEventListener('click',()=>{
    // Asked twice: the first press only says what will be gone.
    if(!wipe.dataset.sure){wipe.dataset.sure='1';warning.hidden=false;wipe.textContent='確定清除，重新排班';back.focus();return;}
    wipeRecords();empty.close();finish('restart');
  },options);
  empty.addEventListener('close',()=>{if(!menu.hidden)restart.focus();},options);
  empty.addEventListener('keydown',event=>navigate(event),options);
  function update(){
    const status=readShiftStatus();
    const closed=status==='closed';
    menu.classList.toggle('closed',closed);
    resume.hidden=closed;resume.disabled=status!=='shift';
    if(premise)premise.textContent=closed?QUOTED.titleShift:premiseText;
    premise?.classList.toggle('roster-line',closed);
    if(label)label.textContent=closed?'\n        開始新的夜班\n      ':labelText;
    note.textContent=SAVE_NOTES[status]||'';
    note.hidden=!SAVE_NOTES[status];
    (resume.disabled?restart:resume).classList.add('recommended');
    (resume.disabled?resume:restart).classList.remove('recommended');
  }
  update();
  menu.querySelector('.recommended').focus({preventScroll:true});
  window.addEventListener('storage',event=>{
    if(event.key===IDENTITY_STORAGE_KEY||event.key===null)update();
  },options);

  let resolveChoice=()=>{};
  function finish(action){
    listeners.abort();empty.remove();
    for(const el of background)el.inert=false;
    menu.hidden=true;
    progress.hidden=false;
    document.getElementById('asset-loading-retry').hidden=true;
    resolveChoice(action);
  }
  function navigate(event){
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const buttons=[...event.currentTarget.querySelectorAll('button:enabled')].filter(button=>!button.hidden);
    const index=buttons.indexOf(document.activeElement);
    if(index<0)return;
    if(event.code==='KeyE'){
      event.preventDefault();
      if(!event.repeat)buttons[index].click();
      return;
    }
    const step={ArrowDown:1,ArrowUp:-1,ArrowRight:1,ArrowLeft:-1}[event.code];
    if(!step)return;
    event.preventDefault();
    buttons[(index+step+buttons.length)%buttons.length].focus();
  }
  return new Promise(resolve=>{
    resolveChoice=resolve;
    resume.addEventListener('click',()=>finish('continue'),options);
    review.addEventListener('click',()=>showShiftSheet(false,()=>review.focus(),'返回首頁'),options);
    const settings=document.getElementById('shift-settings');
    settings?.addEventListener('click',()=>openTitleSettings(()=>settings.focus()),options);
    restart.addEventListener('click',()=>{
      if(readShiftStatus()==='closed')return openEmpty();
      if(!hasShift())return finish('restart');
      confirm.returnValue='cancel';
      confirm.showModal();
    },options);
    confirm.addEventListener('close',()=>{
      if(confirm.returnValue==='restart')finish('restart');
      else restart.focus();
    },options);
    menu.addEventListener('keydown',navigate,options);
    confirm.addEventListener('keydown',navigate,options);
  });
}
