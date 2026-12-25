import {Vector3} from 'three';
import {soundManager} from '../audio/SoundManager.js';
import {callsAnswered} from '../story/NightPromises.js';

// These are the actual in-room displays. Redraw only when a signal changes,
// and restore the old pixels before a terminal is handed to another story.
function terminal(screen,heading,message,footer){
  const map=screen.material.map,ctx=map.image.getContext('2d');
  const {width:w,height:h}=map.image;
  const original=ctx.getImageData(0,0,w,h);
  ctx.save();
  ctx.fillStyle='#061612';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#96c6a2';ctx.font='bold 32px monospace';ctx.fillText(heading,38,68);
  ctx.fillRect(38,94,w-76,2);
  ctx.font='bold 62px serif';ctx.fillStyle='#d8e2b1';ctx.fillText(message,38,174,w-76);
  ctx.fillStyle='#d9a47b';ctx.font='34px monospace';ctx.fillText(footer,38,365,w-76);
  ctx.fillStyle='#00120e44';
  for(let y=0;y<h;y+=5)ctx.fillRect(0,y,w,2);
  ctx.restore();map.needsUpdate=true;
  return ()=>{ctx.putImageData(original,0,0);map.needsUpdate=true;};
}

export function nightSignal(d,target){
  const {step,manager,controller,uiManager,worldRouter}=d;
  const evidence=manager.runSave.evidence;
  const id=target.userData?.id;
  const cctv=step==='M5'&&id==='SECOND_2F_CCTV_DESK'&&(evidence['promise:sun']||evidence['promise:boat'])&&!callsAnswered(evidence);
  const archive=step==='B2'&&id==='B2_ARCHIVE_TERMINAL';
  const last=step==='M9'&&id==='316_LEGACY_TERMINAL';
  if(!cctv&&!((archive||last)&&(evidence['promise:upstairs']||evidence['promise:lobby'])))return;
  const zone=worldRouter.activeZoneInstance,root=zone.zoneGroup;
  const screen=(archive||last)&&root.getObjectByName(archive?'B2_ArchiveLegacyTerminal_Screen':'DutyTerminal_316_Legacy_Screen');
  const point=target.getWorldPosition(new Vector3()),dir=new Vector3(),delta=new Vector3();
  const upstairs=evidence['promise:upstairs'];
  let phase=0,restore;
  return {
    update(){
      if(phase===2||!controller.enabled||d.busy||uiManager.dialogueSequence||zone!==worldRouter.activeZoneInstance)return;
      delta.subVectors(point,controller.camera.position);
      if(delta.lengthSq()>12.25)return;
      const gaze=controller.camera.getWorldDirection(dir).dot(delta.normalize());
      if(!phase&&gaze>.84){
        phase=1;
        if(cctv){
          soundManager.playIntercomBurst();
          uiManager.showSubtitle('監控室','兩條分機同時亮起。來電顯示都是 504B。',3100);
        }else if(screen){
          restore=terminal(screen,archive?'B2   /   02:17   /   RX':'316   /   夜間分機',
            archive?(upstairs?'四樓還有一個人':'504B 轉送暫停'):(upstairs?'409 來電':'外面下雨嗎'),
            archive?'訊號不穩   /   移開視線再看':'最後交班   /   姓名待核');
          soundManager.playSpatialCue('knock',point);
        }
      }else if(phase===1&&gaze<.12){
        phase=2;
        if(screen){
          restore();
          restore=terminal(screen,archive?'B2   /   02:17   /   TX':'316   /   來電者',
            archive?(upstairs?'別替我簽名':'別讓白袍進來'):'這支分機打給自己',
            archive?'錄音時間   /   明天 02:17':'來源 316    →    接收 316');
          soundManager.playSpatialCue('paper',point);
        }else if(cctv){
          soundManager.playGlassTaps(.24);
          uiManager.showSubtitle('背後','「醫師，外面下雨嗎？」',2500);
        }
      }
    },
    stop(){
      restore?.();
    }
  };
}
