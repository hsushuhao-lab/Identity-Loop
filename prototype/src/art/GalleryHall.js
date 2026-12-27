// GalleryHall.js - the eighth floor round its exhibition room: the long gallery with the photograph at its end,
// the way to the garden and the way to the bridge. The rooms themselves are in WingRooms.js and ActivityRooms.js.
import * as K from './WingKit.js';
import {stand,hang,framed} from './CorridorKit.js';
import {FLOOR_CORNERS} from '../world/shared/FloorSkeleton.js';
import {foyerPieces} from './FoyerPieces.js';

const H=Math.PI/2,P=Math.PI,[ox,oz]=FLOOR_CORNERS.first_campus_8f,NORTH=oz-16+.125,INNER=oz-8.6-.125;
const bench=s=>{s.of('wood');s.rounded(0,.42,0,1.6,.09,.46,.02,0x76543b);for(const x of [-.65,.65])s.box(x,.18,0,.08,.36,.4,0x2c3532);s.of();};
const caption=(title,line)=>K.words(300,92,c=>{c.fillStyle='#3a3a30';c.font='bold 30px serif';c.fillText(title,18,40,264);c.font='22px serif';c.fillStyle='#5d5846';c.fillText(line,18,74,264);},'#d9d2ba');

export function galleryHall(zone){
  // North wall, from the bridge towards the photograph: how the house was built, and by the door who sat in its hall.
  framed(zone,'patrol-ridge',{x:-8.35,z:NORTH,w:1.7,h:.85,name:'Gallery_Ridge'});hang(zone,caption('山谷壁畫　原稿','一樓磁磚牆依此燒製'),.30,.092,-8.35,1.12,NORTH-.008);
  framed(zone,'heritage-portraits',{x:-10.35,z:NORTH,w:.92,h:.92,cell:[5,2,7],name:'Gallery_Crane'});hang(zone,caption('吊裝天橋','兩院之間，六十公尺'),.30,.092,-10.35,1.08,NORTH-.008);
  framed(zone,'heritage-portraits',{x:-16.75,z:NORTH,w:.92,h:.92,cell:[5,2,5],name:'Gallery_Hall'});hang(zone,caption('舊禮堂','坐滿的那一次'),.30,.092,-16.75,1.08,NORTH-.008);
  // Glass cases down the middle would hide the end of the gallery: they stand by the walls, the benches face them.
  stand(zone,'case-n',s=>K.vitrine(s,1.5,.6),-8.4,-11.62);stand(zone,'seat-n',bench,-10.4,-6.05,P);stand(zone,'seat-n',bench,-13.7,-6.05,P);
  stand(zone,'case-loan',s=>{s.of('plain');for(let i=0;i<3;i++)s.box(-.42+i*.42,.012,0,.30,.02,.22,[0xd8ccaa,0xc9c2a8,0xd9d8c9][i],0,.12*(i-1));s.box(.42,.03,.02,.10,.03,.14,0x2b2620,0,.3);s.of();},-8.4,-11.62,0,{y:.856,solid:false});
  // West side: somebody waits for the garden to be opened. East side stays free, it is the way to the bridge.
  stand(zone,'seat-n',bench,-18.55,1.0,H);stand(zone,'plant-8w',K.plantTall('monstera',4),-18.45,2.75);
  framed(zone,'night-prints',{x:-18.875,z:1.0,yaw:H,w:.80,h:.80,cell:[2,2,3],name:'Gallery_Magnolia'});
  stand(zone,'crates-8',K.crateStack,ox-5.35,oz-.45);
  // The foyer in front of the exhibition room, beside the way to the bridge and on the wall towards the garden.
  foyerPieces(zone,'first_campus_8f');
  stand(zone,'plant-8e',K.plantTall('money',2),ox+7.5,oz+.60);
  framed(zone,'reservoir-dusk',{x:ox-8+.125,y:1.66,z:oz+1.72,yaw:H,w:1.32,h:.44,name:'Gallery_Dusk'});
}
