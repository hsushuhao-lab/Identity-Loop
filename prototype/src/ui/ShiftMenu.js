import {IDENTITY_STORAGE_KEY} from '../core/IdentityManager.js';
import {showShiftSheet} from './ShiftSheet.js';
import './shift-menu.css';

// Only look for a saved shift here. Loading a manager may migrate an older save,
// and a first-time visitor reading the rules hasn't started a shift yet.
function hasShift(){
  const run=JSON.parse(localStorage.getItem(IDENTITY_STORAGE_KEY))?.runSave;
  return !!run?.currentIdentity||run?.currentMilestone==='M10';
}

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

  function update(){
    resume.disabled=!hasShift();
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
