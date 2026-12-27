// SecondRooms.js - ground floor of the second campus: the short corridor behind the guard's hall. Straight on lies the
// court, to the right the way out to the hillside, to the left a door that is only for the people of the plant.
import * as K from './WingKit.js';
import * as A from './ActivityKit.js';
import {openPassage} from '../world/shared/FloorWings.js';
import {stand,hang} from './CorridorKit.js';
import {door} from './ClinicKit.js';
import {pen,written,aged} from './FittedPieces.js';
import {board} from './UpperParts.js';

const H=Math.PI/2,P=Math.PI;
/** From the hall up to the outer wall of the court, between the wall of the shuttle room and the way out. */
export const PASSAGE=Object.freeze({x1:66,x2:78,z1:-10.11,z2:-8,door:72});
export function groundPassage(zone){
  const {x1,x2,z1,z2,door:x}=PASSAGE,south=z2-.2;
  openPassage(zone,{axis:'x',at:z2,center:x,width:2.6,height:2.6},0x4a5550);
  stand(zone,'door-plant',door(0x5b6a63),x1+.29,-9.16,H,{name:'Passage_PlantDoor'});
  hang(zone,K.words(300,130,c=>{c.fillStyle='#17403b';c.fillRect(0,0,300,130);c.fillStyle='#ede4c6';c.font='bold 58px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('機房',150,68);}),.36,.156,x1+.222,2.42,-9.16,H,{name:'Passage_Plate'});
  stand(zone,'row-passage',s=>K.seatRow(s,3,0x3f5a4c),68.55,south-.30,P);stand(zone,'shoe-rack',A.shoeRack,75.15,z1+.18,0);
  stand(zone,'plant-passage',K.plantTall('snake',9),66.62,south-.42);
  hang(zone,written(520,360,(c,w,h)=>{
    aged(c,w,h,'#ddd6bd');c.fillStyle='#2f4a3c';c.fillRect(0,0,w,62);pen(c,'運動場　使用登記',w/2,45,36,'#efe6cb',{align:'center'});
    [['五樓　復健組','八位'],['一樓　洗衣房','三位'],['五樓　504','一位']].forEach(([a,b],i)=>{pen(c,a,30,122+i*56,30,'#2b3a4a');pen(c,b,390,122+i*56,30,'#2b3a4a');c.strokeStyle='rgba(60,72,68,.35)';c.lineWidth=2;c.beginPath();c.moveTo(24,136+i*56);c.lineTo(w-24,136+i*56);c.stroke();});
    pen(c,'簽名：',30,292,30,'#8d3b30');pen(c,'空白的一格，沒有人補',130,292,28,'#8d3b30');
  }),.78,.54,76.35,1.66,south-.008,P,{name:'Passage_Register'});
  hang(zone,board('運動場','借球請簽全名。\n九點熄燈，球自己放回車上。','#2f4a3c'),.80,.38,70.1,1.72,z1+.008,0,{name:'Passage_CourtNotice'});
}
