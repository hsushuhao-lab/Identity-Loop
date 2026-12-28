// FamilyHall.js - the lift hall of the fifth floor, where the relatives of all three departments wait. In the west one can
// sit: a corner for children, sofas before the television, the tool board somebody hung up here; on both sides of the way
// rows of chairs. In the north-east a counter with something hot and a table to eat at. What stays free is the way of the beds, from the lifts to the
// operating suite, and the ways to every other door. It is no room of its own: the things stand in the hall (UpperParts.js).
import * as K from './WingKit.js';
import * as I from './IcuKit.js';
import {giraffe,playCorner} from './ClinicKit.js';
import {homeChair,rocker,rug} from './CareHomeKit.js';
import {linens,sofa} from './FinishPieces.js';
import {written,aged,pen} from './FittedPieces.js';
import {board,hang,loose,on,paneFrame,stand} from './UpperParts.js';
import {childrensWall,crayon,drawing,hills,lowTable,pageLeaf,pictureShelf,floorCushions,recliner,rowSeat,sideTable,lunch,lunchLid,teaCounter} from './DialysisUnit.js';

const H=Math.PI/2,P=Math.PI;
/** The counter along the east wall, and where on it the box for lunches stands. */
const COUNTER=[7.585,2.55,-H];
export function familyHall(zone){
  const put=(kind,build,x,z,yaw,more)=>stand(zone,kind,build,x,z,yaw,more);
  // For the ones who come along because nobody is at home: books, a rug, somebody's chair to read from, paper to draw on.
  put('picture-shelf',pictureShelf,-6.69,1.0,H,{name:'Fifth_PictureShelf'});put('floor-cushions',floorCushions,-7.60,2.86,H);put('rug-read',rug(1.8,1.7,0x5b6d64,0xa8895a),-6.15,2.0,0,{solid:false,name:'Upper_rug_floor'});put('rocker',rocker,-6.05,2.55,-2.6);put('giraffe',giraffe,-7.42,2.13,0,loose);hang(zone,childrensWall(),1.5,.50,-6.885,1.62,1.0,H);
  put('play-corner',playCorner,-3.75,2.05,0,{name:'Fifth_PlayCorner'});
  // Before the television: two sofas and two easy chairs round the low table, their backs to the way of the beds.
  put('rug-tv',rug(2.7,1.5,0x7a5a44,0xa8895a),-5.35,5.0,H,{solid:false,name:'Upper_rug-tv_floor'});put('sofa-3',s=>sofa(s,3,0x5f5a45),-4.05,5.0,-H);put('low-table',lowTable,-5.30,5.0,H);put('sofa-2',s=>sofa(s,2,0x5f5a45),-5.25,3.72,0);put('ceiling-tv',I.ceilingTv,-7.0,5.15,H*.8,loose);
  // Rows of chairs, as many as three departments need: two rows back to back in the west, two in the east that look at the
  // doors, one along the front of intensive care. The way from the lifts goes between them.
  for(const [z,yaw] of [[6.72,P],[7.30,0]])put('row-hall-6',rowSeat(6),-4.35,z,yaw,{name:'Fifth_Seats'});for(const [z,yaw] of [[4.35,P],[4.93,0]])put('row-hall-5',rowSeat(5),4.55,z,yaw,{name:'Fifth_Seats'});
  put('row-hall-5',rowSeat(5),4.55,7.05,P,{name:'Fifth_Seats'});put('planter-18',s=>K.planterBox(s,1.8),-2.75,5.3,H);
  // Something hot to drink, and a table to put a lunch box on.
  const [cx,cz,yaw]=COUNTER,[lx,,lz]=on(cx,cz,yaw,[1.2,0,.02]);put('tea-counter',teaCounter(3.2),cx,cz,yaw);put('lunch-cloth',lunch,lx,lz,yaw+.12,{y:.90,solid:false,name:'Fifth_Lunch'});
  put('day-table',K.dayTable,5.0,2.05);for(const [u,v,turn] of [[-.72,.12,H],[.74,-.08,-H],[.05,.76,P]])put('home-chair-l',homeChair(0x5f5a45),5.0+u,2.05+v,turn);
  // Between the two doors in the east somebody has lain back, looking at the lifts.
  put('recliner-01',recliner(0x6b5346,false,true),7.15,7.55,-H,{name:'Fifth_JacketChair'});put('side-table',sideTable,7.55,6.83);
  hang(zone,hills(),1.10,.70,7.885,1.70,7.45,-H);put('frame-hills',paneFrame(1.10,.70,0x4a3528),7.888,7.45,-H,{y:1.70,solid:false});
  put('blanket-shelf',s=>{s.of('wood');for(const x of [-.60,.60])s.box(x,.62,0,.03,1.24,.38,0x84673f);for(let j=0;j<3;j++){s.of('wood');s.box(0,.08+j*.40,0,1.20,.024,.38,0x8d7146);for(let i=0;i<3;i++)linens(s,-.38+i*.38,.092+j*.40,0,.33,.32,2+(i+j)%3,i+j*4);}s.of();},2.75,9.66,P);
  hang(zone,board('家屬休息區','推床從電梯直走到右手邊，\n中間請不要放椅子。','#6a552c'),.86,.41,-7.885,1.86,2.98,H);
  hang(zone,written(520,700,(c,W,Y)=>{aged(c,W,Y,'#dcd5bb');c.fillStyle='#6a552c';c.fillRect(0,0,W,84);pen(c,'陪同家屬登記　10/12',W/2,56,38,'#efe6cb',{align:'center'});[['1','太太','20:45 接走'],['2','兒子','20:40 接走'],['3','女兒','20:50 接走'],['4','先生','20:40 接走'],['5','爸爸','去看燈，馬上回來'],['6','太太','20:45 接走'],['7','孫子','20:55 接走'],['8','弟弟','20:50 接走']].forEach(([a,b,t],i)=>{const y=142+i*62,late=i===4;pen(c,a,34,y,30,'#5a4a36');pen(c,b,96,y,30,'#26332d');pen(c,t,214,y,30,late?'#8d3b30':'#26332d');c.fillStyle='rgba(70,60,44,.30)';c.fillRect(28,y+16,W-56,2);});pen(c,'第五格沒有人來簽。',W-34,Y-34,28,'#8d3b30',{align:'right'});}),.62,.835,-3.05,1.60,9.875,P);
}

/** What answers in it (RoomMoments.js, places that are not wings). */
export const familyMoments=({piece,ramp,swell},S)=>({
  first_campus_5f(zone,m){
    const named=name=>zone.zoneGroup.getObjectByName(name),table=named('Fifth_PlayCorner');
    if(table){piece(table,'child-drawing',drawing,.10,.410,.16,.3);const pencil=piece(table,'child-crayon',crayon,-.13,.421,.24,.5);
      m.add(table,{id:'PLAY_CRAYON',label:'看看桌上的畫',long:6.8,hold:3,when:1.8,say:['蠟筆自己滾了半圈。紙上畫著一盞燈，燈下面站著爸爸。','又滾了半圈。旁邊歪歪地寫著：「修好了就回家。」'],sound:(s,p)=>S.slideSound(s,p,.8),
        play:t=>{const k=swell(t,.3,1.7,5.0,6.5);pencil.position.x=-.13+.12*k;pencil.position.z=.24-.065*k;pencil.rotation.x=P*1.5*k;}});}
    const box=named('Fifth_Lunch');
    if(box){const lid=piece(box,'lunch-lid',lunchLid,0,.078,0);
      m.add(box,{id:'LOUNGE_LUNCH',label:'看看流理台上的便當',long:7.6,hold:3,when:1.6,say:['便當還是溫的。條子上寫：「妳先吃，爸爸看完燈就上來。」','還是溫的。旁邊兩雙筷子，都沒有拆。'],sound:(s,p)=>S.clickSound(s,p),play:t=>{const k=swell(t,.2,1.3,5.6,7.2);lid.position.set(-.02*k,.078+.085*k,-.10*k);lid.rotation.x=-1.05*k;}});}
    const shelf=named('Fifth_PictureShelf');
    if(shelf){const leaf=piece(shelf,'picture-page',pageLeaf,.36,.303,.05);
      m.add(shelf,{id:'LOUNGE_BOOK',label:'看看攤開的圖畫書',long:6.8,hold:3,when:1.6,say:['書自己翻了一頁。借書卡上沒有名字，只寫了「小朋友」。','又翻一頁。畫裡的小女孩坐在椅子上，等人來接。'],sound:(s,p)=>S.pagesSound(s,p,1),play:t=>{leaf.rotation.z=P*.985*swell(t,.3,1.5,5.0,6.4);}});}
  }
});
