// Things in the rooms that answer when they are tried: a sound, something that moves or
// lights up, one plain line. Nothing here is a clue and nothing is written down.
import * as THREE from 'three';
import {barsSound,chairSound,ecgSound,forkSound,lampSound,vendSound,waterSound} from '../audio/RoomSounds.js';

const LINES={
  water:['水是溫的。我喝完，杯子捏扁丟掉。','冷的那邊沒有水，熱的那邊也是冷的。','我倒了一杯。喉嚨乾得比我想的還久。'],
  drinks:['我投了兩枚十元。掉下來一罐咖啡，是溫的。','紅茶。甜得發苦。我還是喝完了。','我按了一次，掉下來兩罐。有人付過錢，沒有拿走。','咖啡賣完了。機器把零錢退給我，多退了一枚。'],
  scale:['指針往右擺了一下才停。比我一個人重。','我站好，橫桿自己往下降，停在我頭頂。','六十一公斤。我下來以後，指針還停在那裡。'],
  eyes:['「零、二、一、七。」唸完我才想到，視力表上不該有數字。','我遮住左眼，再唸一次。還是那四個數字。'],
  fork:['音停了很久，手指上還有感覺。'],xylophone:['少一片。每次敲到那裡都會空一拍。'],
  chair:['椅背升起來一點，停住。像有人坐著時的高度。'],ecg:['紙走出來一截，是平的。它沒有接在誰身上。'],
  viewerOn:['燈管閃了幾下才亮。片子還夾在上面，沒有人收。'],viewerOff:['燈暗了。片子的影子留在眼睛裡。']
};
let turn=0,can,paint;
/** What was bought lies in the tray until the next one is. */
function dropCan(machine){
  if(!machine?.isObject3D)return;
  can??=new THREE.CylinderGeometry(.033,.033,.115,16).rotateZ(Math.PI/2);can.userData.sharedAsset=true;
  let lying=machine.getObjectByName('DrinksCan');
  if(!lying){
    paint??=[0x6b3a28,0x9a4632,0x3d6270].map(color=>{const m=new THREE.MeshStandardMaterial({color,roughness:.45});m.userData.sharedAsset=true;return m;});
    lying=new THREE.Mesh(can,paint[0]);lying.name='DrinksCan';lying.raycast=()=>{};lying.position.set(-.16,.305,.425);machine.add(lying);
  }
  lying.material=paint[turn%paint.length];lying.visible=false;
  const shown=setTimeout(()=>{lying.visible=true;lying.rotation.x=turn;},1350);shown.unref?.();
}
/** data is the userData of a thing with type 'room_fixture'. Returns what was said, for the tests. */
export function useFixture(data,zone,{sound,ui}={}){
  const object=zone?.interactables?.find(o=>(o.userData||o)===data),point=object?.getWorldPosition?.(object.position.clone());if(point)point.y+=1;
  const say=(kind,ms=3600)=>{const text=LINES[kind][turn++%LINES[kind].length];ui?.showSubtitle?.('內心',text,ms);return text;};
  switch(data.act){
    case 'water':waterSound(sound,point);zone.life?.drank?.(object);object.userData.used=(object.userData.used||0)+1;return say('water');
    case 'drinks':vendSound(sound,point);dropCan(object);return say('drinks');
    case 'scale':chairSound(sound,point);return say('scale');
    case 'eyes':return say('eyes');
    case 'fork':forkSound(sound,point);return say('fork');
    case 'xylophone':barsSound(sound,point);return say('xylophone');
    case 'chair':chairSound(sound,point);return say('chair');
    case 'ecg':ecgSound(sound,point);return say('ecg');
    case 'moment':return zone.moments?.use(data.id,{sound,ui})??'';
    case 'viewer':{
      const film=zone.zoneGroup.getObjectByName('ClinicFilm_'+data.id.replace('CLINIC_',''));if(film)film.visible=!film.visible;
      const on=!!film?.visible;data.label=on?'關掉看片燈':'打開看片燈';lampSound(sound,point,on);return say(on?'viewerOn':'viewerOff');
    }
  }
  return '';
}
