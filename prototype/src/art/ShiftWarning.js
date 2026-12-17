// A brief, non-modal cut-in. No camera, controller, navigation or mission state.
export function makeShiftWarning(lamp,sound){
  const enabled=document.getElementById('rounds-scares');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const panel=document.createElement('div');
  panel.id='glass-visitor';panel.hidden=true;panel.setAttribute('role','status');
  panel.innerHTML='<img alt=""><p><small>葉小滿</small>大哥哥，陪我玩嗎？</p>';
  document.body.append(panel);
  const portrait=panel.querySelector('img');
  const load=()=>{
    if(!enabled.checked||portrait.src)return;
    portrait.decoding='async';
    portrait.src=import.meta.env.BASE_URL+'assets/characters/xiaoman.webp';
    // Decode while the previous warning is displayed, before the full-screen cut.
    portrait.decode?.().catch(()=>{});
  };
  let warning;
  function clear(){
    warning=null;lamp.value=1;panel.hidden=true;panel.classList.remove('at-the-glass');
  }
  enabled.addEventListener('change',()=>{if(!enabled.checked)clear();});
  for(const name of ['pointerdown','keydown','visibilitychange'])document.addEventListener(name,event=>{if(warning&&!event.repeat)clear();},true);
  return {
    prepare:load,
    start(zone,kind){
      clear();
      if(!enabled.checked)return;
      load();
      warning={zone,kind,start:performance.now()};
      if(kind==='answer'){
        panel.classList.add('at-the-glass');
        panel.hidden=false;
        sound.playGlassTaps(0);
      }else sound.playDoorLockClack();
    },
    update(zone,playing){
      if(!warning)return;
      const time=(performance.now()-warning.start)/1000;
      if(!enabled.checked||!playing||zone!==warning.zone||time>=(warning.kind==='answer'?1.8:2.7)){clear();return;}
      // Two uneven brownouts with smooth recovery. Never flash above scene brightness.
      const dip=(center,width)=>Math.max(0,1-Math.abs(time-center)/width);
      lamp.value=reduced.matches?1:1-.48*dip(.19,.18)-.65*dip(.91,.39);
      if(warning.kind==='visit'&&time>=.86&&panel.hidden){
        if(portrait.complete&&portrait.naturalWidth){
          panel.hidden=false;
          sound.playGlassTaps(0);
        }
      }
    }
  };
}
