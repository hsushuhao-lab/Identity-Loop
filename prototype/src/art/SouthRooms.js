// SouthRooms.js - third floor, south of the corridor: what 302 keeps for people who never came back for it, the far end
// of the office of the chief resident, the storeroom, the archive, and the table of the guard post. The rooms and
// everything the nights need in them are in world/Level3FBlockout.js and world/zones/FirstCampus3F.js.
import * as THREE from 'three';
import {OFFICE_316,SOUTH,STORE_3F} from '../world/Level3FBlockout.js';
import * as K from './WingKit.js';
import * as F from './FinishPieces.js';
import {stand,hang} from './CorridorKit.js';
import {tallLockers} from './FifthPieces.js';
import {aged,pen} from './FittedPieces.js';

const H=Math.PI/2,P=Math.PI,{words}=K,loose={solid:false},{oak,walnut,brass,steel,chrome,iron}=K.C;

// ---- pieces -----------------------------------------------------------------------------------------------------
/** Pigeonholes with a number each. The seventh is empty; its drawer is in the desk. */
const depositRack=s=>{
  const W=2.4,rows=[.10,.72,1.34,1.92],cols=4,step=W/cols;
  s.of('wood');s.box(0,.99,-.20,W,1.98,.02,walnut);for(let i=0;i<=cols;i++)s.box(-W/2+i*step,.99,0,.035,1.98,.42,oak);for(const y of [.03,.66,1.28,1.90])s.box(0,y,0,W,.035,.42,oak);s.box(0,1.97,.01,W+.06,.04,.46,walnut);
  for(let j=0;j<3;j++)for(let i=0;i<cols;i++){
    const x=-W/2+(i+.5)*step,y=[1.30,.68,.05][j],n=j*cols+i+1;
    s.of('metal');s.box(x,y+.57,.215,.10,.055,.006,brass);s.of('plain');s.box(x,y+.57,.219,.03,.03,.002,0x2b2a22);
    if(n===7)continue;
    const kind=(n*5)%4;
    if(kind===0){s.of('cloth');s.rounded(x,y+.17,-.01,.46,.32,.26,.035,[0x57382a,0x37464c,0x6b5b3a][n%3]);s.of('metal');for(const e of [-1,1])s.box(x+e*.14,y+.24,.125,.04,.05,.008,brass);s.of('rubber');s.tube([[x-.07,y+.33,0],[x-.05,y+.37,0],[x+.05,y+.37,0],[x+.07,y+.33,0]],.010,0x2b221b,6);}
    if(kind===1){s.of('plain');s.box(x-.04,y+.13,0,.38,.24,.28,0x9b8158,0,.12);s.of('cloth');s.box(x-.04,y+.255,0,.022,.004,.285,0x6b5136,0,.12);s.box(x-.04,y+.255,0,.385,.004,.022,0x6b5136,0,.12);}
    if(kind===2){s.of('cloth');for(let k=0;k<3;k++)s.rounded(x+.01*k,y+.05+k*.085,-.01,.42-.03*k,.08,.30,.028,[0x59645d,0x8b8672,0x6a4038][(k+n)%3]);}
    if(kind===3){s.of('rubber');for(const e of [-1,1]){s.rounded(x+e*.07,y+.035,.02,.095,.055,.28,.022,0x23211e);s.rounded(x+e*.07,y+.085,-.07,.085,.07,.12,.026,0x2b2824);}}
    s.of('plain');s.box(x+.13,y+.13,.205,.055,.09,.002,0xd8c9a0,0,0,.1);s.of('cloth');s.tube([[x+.13,y+.175,.205],[x+.10,y+.26,.16]],.0025,0x7a6a48,3);
  }
  s.of();
};
/** Steel bottles, chained in a row. */
const bottles=s=>{
  s.of('metal');s.box(0,.62,-.17,1.05,.06,.03,steel);
  for(let i=0;i<4;i++){const x=-.39+i*.26,h=[1.18,1.18,.92,1.18][i];s.of('paint');s.lathe(x,.02,0,[[.095,0],[.105,.02],[.105,h],[.07,h+.09],[.035,h+.12],[.035,h+.15]],i===2?0x44584a:0x33443f,undefined,18);s.lathe(x,h-.06,0,[[.1055,0],[.1055,.07]],0xb8b8aa,undefined,18);s.of('metal');s.cylinder(x,h+.21,0,.022,.022,.09,brass);s.cylinder(x,h+.24,.03,.030,.030,.016,iron,H);}
  s.tube([[-.52,.62,-.12],[-.40,.60,.125],[-.13,.585,.112],[.13,.60,.125],[.39,.585,.112],[.52,.62,-.12]],.007,chrome,20);s.of('rubber');s.box(0,.01,0,1.08,.02,.30,0x23282a);s.of();
};
const lowTable=s=>{s.of('wood');s.rounded(0,.42,0,1.0,.04,.56,.014,oak);for(const x of [-.42,.42])for(const z of [-.20,.20])s.box(x,.20,z,.05,.40,.05,walnut);s.box(0,.16,0,.86,.022,.42,walnut);F.papers(s,-.22,.442,.04,.24,3);F.mug(s,.28,.442,-.10,0x7a3d31);s.of('cloth');s.box(.12,.452,.10,.22,.018,.30,0x35524a,0,-.2);s.of();};
/** Two boxes side by side, both dark. Nobody put a film up. */
const lightBox=s=>{s.of('metal');s.rounded(0,0,0,1.10,.62,.10,.014,0x59655f);for(const x of [-.265,.265]){s.of('plain');s.box(x,.01,.052,.49,.50,.004,0xa9b0a2);s.of('metal');s.box(x,.27,.058,.49,.018,.014,chrome);}s.box(.47,-.285,.054,.05,.02,.012,iron);s.of();};
const guardTable=s=>{
  s.of('wood');s.rounded(0,.72,0,1.25,.04,.50,.012,oak);for(const x of [-.56,.56])for(const z of [-.19,.19])s.box(x,.35,z,.05,.70,.05,walnut);s.box(0,.62,.19,1.06,.12,.02,walnut);
  s.of('paint');s.rounded(-.38,.85,-.06,.30,.20,.14,.02,0x59442f);s.of('plain');s.cylinder(-.45,.85,.012,.062,.062,.006,0x2a241c,H,0,18);s.box(-.31,.89,.012,.10,.035,.004,0xc9b98a);s.of('metal');s.tube([[-.26,.95,-.10],[-.20,1.28,-.14]],.004,chrome,2);
  s.cylinder(.10,.775,.06,.026,.030,.19,iron,0,H,14);s.cylinder(.215,.775,.06,.042,.030,.05,iron,0,-H,16);s.of('cloth');s.box(.42,.748,.02,.24,.016,.32,0x23423b,0,.15);F.papers(s,.42,.757,.02,.22,2);F.mug(s,-.10,.74,-.10,0x4d6a70);s.of();
};

const [sx1,,sx2]=STORE_3F,{x1,x2}=OFFICE_316,{front,back}=SOUTH;
/** Everything stands with its back to a wall or in the middle of the room, never before a door or a notice. */
export function southRooms(zone){
  // 302, x 0.1 to 3.5. Left of the door the numbered shelves, right of it what is too big for them, over against it the
  // coats, at the far end the desk with the drawer.
  stand(zone,'deposit-rack',depositRack,.33,4.84,H,{name:'South_DepositRack'});
  stand(zone,'coat-rail',K.coatRail,3.16,4.75,H);stand(zone,'luggage',K.luggage,.42,8.02,H);stand(zone,'crates',K.crateStack,.45,9.02,H);
  // 316: the desk and the screens stand in front. Behind them one sits down, when there is time.
  const east=x2-.44;stand(zone,'sofa-316',s=>F.sofa(s,2,0x5a4a3c),east,8.75,-H);stand(zone,'low-table',lowTable,east-1.05,8.75,H);stand(zone,'easy-316',s=>F.easyChair(s,0x4f5f58),east-1.1,7.55,.35);
  stand(zone,'coat-stand',K.coatStand,x2-.36,3.12);stand(zone,'plant-316',K.plantTall('dracaena',2),x2-.45,10.0,-.4);
  hang(zone,words(300,380,c=>{aged(c,300,380,'#e2dcc6');pen(c,'今晚總值',150,54,38,'#2b3a34',{align:'center'});['一線　值班醫師','二線　值班醫師','總值　值班醫師'].forEach((t,i)=>pen(c,t,28,120+i*56,28,'#38423a'));pen(c,'都是同一種筆跡',150,330,24,'#8d3b30',{align:'center'});}),.42,.53,x2-.008,1.62,7.2,-H,{name:'South_OnCall'});
  stand(zone,'light-box',lightBox,x2-.052,8.75,-H,{y:1.68,solid:false,name:'South_LightBox'});
  stand(zone,'files-316',tallLockers(2),x1+.27,4.55,H);
  // The storeroom, x 11.6 to 15.9: shelves on both sides, what has wheels at the end.
  stand(zone,'stock-shelf-2',s=>K.stockShelf(s,2.0,8),sx1+.25,7.6,H);stand(zone,'stock-shelf',s=>K.stockShelf(s,1.5),sx2-.25,8.0,-H);stand(zone,'bottles',bottles,sx1+.75,back-.20,P);
  stand(zone,'mannequin-coat',K.mannequinCoat,sx2-.42,10.95,-2.3);stand(zone,'monitor-pole',K.monitorPole,sx2-.35,9.75,-H);stand(zone,'iv-pole',K.ivPole,sx2-.34,9.2,-H,loose);
  zone.colliders.push(new THREE.Box3(new THREE.Vector3(13.32,0,10.45),new THREE.Vector3(13.98,.95,11.35)));
  hang(zone,words(420,300,c=>{aged(c,420,300,'#ddd4b8');c.fillStyle='#33413c';c.fillRect(0,0,420,56);pen(c,'器材借用登記',210,40,32,'#efe6cb',{align:'center'});[['十月十日','點滴架','已還'],['十一日','監視器','已還'],['十二日','輪椅','未還']].forEach((r,i)=>r.forEach((t,j)=>pen(c,t,20+j*150,104+i*52,26,i===2?'#8d3b30':'#38423a')));}),.60,.43,sx1+.012,1.60,5.55,H,{name:'South_LoanSheet'});
  // The archive, x 16.1 to 23.4: a table to read at, before the shelves.
  stand(zone,'table-18',s=>K.table(s,1.8,.9),19.7,5.9);for(const u of [-.55,.55])stand(zone,'lamp-desk',K.lampDesk,19.7+u,5.9,0,{y:.755,solid:false});
  for(const [u,d,yaw] of [[-.45,-.72,.1],[.5,.72,P-.15],[-.5,.72,P]])stand(zone,'chair-archive',s=>K.chair(s,0x5a4632),19.7+u,5.9+d,yaw,loose);
  stand(zone,'vitrine',K.vitrine,16.52,4.15,H);
  // The guard post: what he has beside him.
  stand(zone,'guard-table',guardTable,20.4,-1.42,0,{name:'South_GuardTable'});stand(zone,'stool',K.stool,21.4,-1.35,.4,loose);
  // Nobody stands in the library and in one of these rooms at a time: they share its lamps.
  const lamp=(rect,from,nth,x,z,color,power,reach)=>(zone.loans??=[]).push({rect,bias:4,borrowed:[{from,nth,home:null,here:{position:new THREE.Vector3(x,2.72,z),color:new THREE.Color(color),power,reach}}]});
  lamp([x1,front,x2,back],'3f_library',0,7.6,8.9,0xf0d3a4,8,8);lamp([16.1,1.9,23.4,back],'3f_library',1,19.8,6.2,0xffdcae,13,9);
  lamp([.1,front,3.5,back],'3f_reading',0,1.8,6.4,0xe6dcc0,8,7);lamp([...STORE_3F],'3f_reading',0,13.7,7.4,0xd9e2d2,9,7.5);
}
