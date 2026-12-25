// Things in the rooms that answer when they are tried: a sound, something that moves or
// lights up, one plain line. Nothing here is a clue and nothing is written down.
import {barsSound,chairSound,ecgSound,forkSound,lampSound,waterSound} from '../audio/RoomSounds.js';

const LINES={
  water:['水是溫的。我喝完，杯子捏扁丟掉。','冷的那邊沒有水，熱的那邊也是冷的。','我倒了一杯。喉嚨乾得比我想的還久。'],
  fork:['音停了很久，手指上還有感覺。'],xylophone:['少一片。每次敲到那裡都會空一拍。'],
  chair:['椅背升起來一點，停住。像有人坐著時的高度。'],ecg:['紙走出來一截，是平的。它沒有接在誰身上。'],
  viewerOn:['燈管閃了幾下才亮。片子還夾在上面，沒有人收。'],viewerOff:['燈暗了。片子的影子留在眼睛裡。']
};
let turn=0;
/** data is the userData of a thing with type 'room_fixture'. Returns what was said, for the tests. */
export function useFixture(data,zone,{sound,ui}={}){
  const object=zone?.interactables?.find(o=>(o.userData||o)===data),point=object?.getWorldPosition?.(object.position.clone());if(point)point.y+=1;
  const say=(kind,ms=3600)=>{const text=LINES[kind][turn++%LINES[kind].length];ui?.showSubtitle?.('內心',text,ms);return text;};
  switch(data.act){
    case 'water':waterSound(sound,point);zone.life?.drank?.(object);object.userData.used=(object.userData.used||0)+1;return say('water');
    case 'fork':forkSound(sound,point);return say('fork');
    case 'xylophone':barsSound(sound,point);return say('xylophone');
    case 'chair':chairSound(sound,point);return say('chair');
    case 'ecg':ecgSound(sound,point);return say('ecg');
    case 'viewer':{
      const film=zone.zoneGroup.getObjectByName('ClinicFilm_'+data.id.replace('CLINIC_',''));if(film)film.visible=!film.visible;
      const on=!!film?.visible;data.label=on?'關掉看片燈':'打開看片燈';lampSound(sound,point,on);return say(on?'viewerOn':'viewerOff');
    }
  }
  return '';
}
