import {Vector3, Mesh, MeshBasicMaterial, PlaneGeometry, CanvasTexture, SRGBColorSpace} from 'three';
import {ticketFace} from './WindowSeat.js';
import {soundManager} from '../audio/SoundManager.js';
import {leaveMark} from './Afterimage.js';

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
  const door=step==='M2'&&id==='BED33_409_SEALED'&&(evidence['promise:watch']||evidence['promise:secret']);
  const cctv=step==='M5'&&id==='SECOND_2F_CCTV_DESK'&&(evidence['promise:ticket']||evidence['promise:voice']);
  const archive=step==='B2'&&id==='B2_ARCHIVE_TERMINAL';
  const last=step==='M9'&&id==='316_LEGACY_TERMINAL';
  if(!door&&!cctv&&!((archive||last)&&(evidence['promise:upstairs']||evidence['promise:lobby'])))return;
  const zone=worldRouter.activeZoneInstance,root=zone.zoneGroup;
  const light=door&&root.getObjectByName('Bed33_409_ColdPeepholeLight');
  const base=light?.intensity;
  const screen=(archive||last)&&root.getObjectByName(archive?'B2_ArchiveLegacyTerminal_Screen':'DutyTerminal_316_Legacy_Screen');
  const point=target.getWorldPosition(new Vector3()),dir=new Vector3(),delta=new Vector3();
  const upstairs=evidence['promise:upstairs'];
  let phase=0,restore,print,stub;
  const desk=cctv&&root.getObjectByName('Second2F_SecurityControlDesk');
  if(desk){
    const map=new CanvasTexture(ticketFace(true));
    map.colorSpace=SRGBColorSpace;
    stub=new Mesh(new PlaneGeometry(.31,.125),new MeshBasicMaterial({map,alphaTest:.5}));
    stub.position.set(.38,1.235,-.054);
    stub.rotation.z=-.13;
    stub.raycast=()=>{};
    desk.add(stub);
  }
  return {
    update(){
      if(stub&&evidence['seat:keep'])stub.visible=false;
      if(phase===2||!controller.enabled||d.busy||uiManager.dialogueSequence||zone!==worldRouter.activeZoneInstance)return;
      delta.subVectors(point,controller.camera.position);
      if(delta.lengthSq()>12.25)return;
      const gaze=controller.camera.getWorldDirection(dir).dot(delta.normalize());
      if(!phase&&gaze>.84){
        phase=1;
        if(door){
          if(light)light.intensity=evidence['promise:watch'] ? .025 : 1.4;
          soundManager.playGlassTaps(-.22);
          uiManager.showSubtitle('409','叩、叩。門底下有人把光截斷了。用手電筒照住封條。',3500);
        }else if(cctv){
          const voice=evidence['promise:voice'];
          if(voice)soundManager.playIntercomBurst();
          else soundManager.playSpatialCue('paper',point);
          uiManager.showSubtitle('監控室',voice?'「小滿，末班車先走……」':'螢幕右上角，露出一隻短耳兔。',3100);
        }else if(screen){
          restore=terminal(screen,archive?'B2   /   02:17   /   RX':'316   /   夜間分機',
            archive?(upstairs?'四樓還有一個人':'大廳還有一個人'):(upstairs?'椅子留給你了':'第一班車快來了'),
            archive?'訊號不穩   /   移開視線再看':'最後交班   /   姓名待核');
          soundManager.playSpatialCue('knock',point);
        }
      }else if(phase===1&&door&&gaze>.94&&controller.camera.getObjectByName('RoundsTorch')){
        phase=2;
        if(light)light.intensity=base;
        print=leaveMark(root,new Vector3(6.934,1.78,-3.03),-Math.PI/2,evidence['promise:secret']?1:0);
        zone.keyedDoors.room_409.leaf.attach(print);
        soundManager.playDoorLockClack();
        const text=evidence['promise:watch']?'「我握著他的手。剛剛那兩下，是誰敲的？」':'第三下。有人在門後用我的聲音說：「是我，開門。」';
        uiManager.showSubtitle(evidence['promise:watch']?'晚班護理師':'門後',text,3800);
        if(!evidence['signal:409'])manager.recordEvidence({id:'signal:409',category:'route',milestone:step,visibleText:'409 門縫｜'+text});
      }else if(phase===1&&gaze<.12&&!door){
        phase=2;
        if(screen){
          restore();
          restore=terminal(screen,archive?'B2   /   02:17   /   TX':'316   /   來電者',
            archive?(upstairs?'別坐第二把椅子':'別跟穿制服的人走'):'這支分機打給自己',
            archive?'錄音時間   /   明天 02:17':'來源 316    →    接收 316');
          soundManager.playSpatialCue('paper',point);
        }else if(stub){
          stub.material.map.image=ticketFace(false,'returned');
          stub.material.map.needsUpdate=true;
          stub.rotation.z=.06;
          soundManager.playSpatialCue('paper',point);
        }
      }
    },
    stop(){
      if(stub){
        stub.removeFromParent();stub.material.map.dispose();stub.material.dispose();stub.geometry.dispose();
      }
      restore?.();
      if(light)light.intensity=base;
      if(print){
        print.removeFromParent();print.geometry.dispose();
        print.material.map.dispose();print.material.dispose();
      }
    }
  };
}
