import {IDENTITY_STORAGE_KEY} from '../core/IdentityManager.js';
import {showShiftSheet} from './ShiftSheet.js';
import {openTitleSettings} from './TitleSettings.js';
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
  return run?.currentIdentity||run?.currentMilestone==='M10'?'shift':'none';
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
  function update(){
    const status=readShiftStatus();
    resume.disabled=status!=='shift';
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

  return new Promise(resolve=>{
    function finish(action){
      listeners.abort();
      for(const el of background)el.inert=false;
      menu.hidden=true;
      progress.hidden=false;
      document.getElementById('asset-loading-retry').hidden=true;
      resolve(action);
    }
    resume.addEventListener('click',()=>finish('continue'),options);
    review.addEventListener('click',()=>showShiftSheet(false,()=>review.focus(),'返回首頁'),options);
    const settings=document.getElementById('shift-settings');
    settings?.addEventListener('click',()=>openTitleSettings(()=>settings.focus()),options);
    restart.addEventListener('click',()=>{
      if(!hasShift())return finish('restart');
      confirm.returnValue='cancel';
      confirm.showModal();
    },options);
    confirm.addEventListener('close',()=>{
      if(confirm.returnValue==='restart')finish('restart');
      else restart.focus();
    },options);
    function navigate(event){
      if(event.altKey||event.ctrlKey||event.metaKey)return;
      const buttons=[...event.currentTarget.querySelectorAll('button:enabled')];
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
    menu.addEventListener('keydown',navigate,options);
    confirm.addEventListener('keydown',navigate,options);
  });
}
