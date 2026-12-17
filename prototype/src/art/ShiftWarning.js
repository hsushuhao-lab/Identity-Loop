// A child's voice through the glass. Keep the corridor and the controls visible.
export function makeShiftWarning(lamp,sound){
  const enabled=document.getElementById('rounds-scares');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const panel=document.createElement('div');
  panel.id='glass-visitor';panel.hidden=true;panel.setAttribute('role','status');
  document.body.append(panel);
  let warning;
  function clear(){
    warning=null;lamp.value=1;panel.hidden=true;
  }
  enabled.addEventListener('change',()=>{if(!enabled.checked)clear();});
  for(const name of ['pointerdown','keydown','visibilitychange'])document.addEventListener(name,event=>{if(warning&&!event.repeat)clear();},true);
  return {
    start(zone,kind){
      clear();
      if(!enabled.checked)return;
      warning={zone,start:performance.now()};
      if(kind==='answer'||kind==='visit'){
        panel.textContent=kind==='answer'?'小滿輕聲問：「大哥哥，陪我玩嗎？最後一格，別寫名字。」':'玻璃那頭傳來兩下輕敲。「他們又把你的名字擦掉了。」';
        panel.hidden=false;
        sound.playGlassTaps(0);
      }
    },
    update(zone,playing){
      if(!warning)return;
      const time=(performance.now()-warning.start)/1000;
      if(!enabled.checked||!playing||zone!==warning.zone||time>=3.6){clear();return;}
      const dip=(center,width)=>Math.max(0,1-Math.abs(time-center)/width);
      lamp.value=reduced.matches?1:1-.22*dip(.25,.23)-.32*dip(.97,.43);
    }
  };
}
