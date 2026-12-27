// SeventhRooms.js - the room of the home that lies where the ward has its duty room, the room for a relative who
// stays the night, and the vegetable garden at the far end of the terrace. SeventhFloor.js has the rest.
import {addWing} from '../world/shared/FloorWings.js';
import {pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as E from './CareHomeKit.js';
import {tallLockers} from './FifthRooms.js';
import {basin} from './ClinicKit.js';
import {linens,mug,papers,wheelchair} from './FinishPieces.js';
import {ALL,board,loose,nightPane,paneFrame,whiteboard} from './UpperParts.js';

const H=Math.PI/2,P=Math.PI,{words}=K,{sin,cos}=Math;
const {iron,steel,chrome,cream,white,oak,walnut,rubber}=K.C;
const DADO=0x7a6248,DOOR=0x4a3528,INK='#5b4632';

// ---- things nobody else has ---------------------------------------------------------------------------------
/** Where the bells of the beds arrive: five small windows and a switch to say that one has gone. */
export const callPanel=s=>{
  s.of('paint');s.rounded(0,0,0,.92,.46,.06,.014,0xb8b39c);s.of('metal');for(const e of [-1,1])for(const f of [-1,1])s.cylinder(e*.42,f*.19,.032,.010,.010,.006,steel,H,0,10);
  for(let i=0;i<5;i++){const x=-.34+i*.17;s.of('rubber');s.box(x,.08,.031,.130,.130,.004,0x2a2f2b);s.of('plain');s.box(x,-.035,.0315,.120,.045,.002,cream);s.of('metal');s.cylinder(x,-.125,.036,.018,.018,.016,0x7a3d31,H,0,14);}s.of();
};
/** A bed of earth between boards. grow: 0 cabbage, 1 beans on canes, 2 leeks, 3 nothing yet. */
export const plot=(grow,seed=1,w=2.2)=>s=>{
  s.of('wood');for(const z of [-.42,.42])s.rounded(0,.15,z,w+.08,.30,.045,.008,0x6b5238);for(const x of [-w/2,w/2])s.rounded(x,.15,0,.045,.30,.84,.008,0x5f4931);for(const x of [-w/2,w/2])for(const z of [-.42,.42])s.box(x,.18,z,.07,.36,.07,0x4a3829);
  s.of('rubber');s.box(0,.255,0,w-.03,.04,.80,0x2b211a);for(let i=0;i<14;i++)s.oval(-w/2+.12+i*(w-.24)/13,.272,((i*7)%5-2)*.13,.06,.016,.05,0x33271e);
  if(grow===0)for(let i=0;i<5;i++)for(let r=0;r<2;r++){const x=-w/2+.28+i*(w-.56)/4,z=r?.19:-.19,k=.8+.3*((i*3+r*5+seed)%4)/3;if((i+r*2+seed)%7===3)continue;s.of('leaf');for(let q=0;q<7;q++){const a=q*.898+seed;s.blade(x,.285,z,.20*k,.19*k,a,.55,.30,q%2?0x5b7a4c:0x4d6b43,3);}s.oval(x,.36,z,.070*k,.062*k,.070*k,0x7d9a68);}
  if(grow===1){for(let i=0;i<6;i++){const x=-w/2+.2+i*(w-.4)/5;s.of('wood');for(const e of [-1,1])s.tube([[x,.27,e*.26],[x,1.62,e*.02]],.010,0x8a6d4b,1);s.of('leaf');for(let q=0;q<10;q++){const v=.10+q*.137,e=q%2?1:-1;s.blade(x+.03*sin(q*2),.27+v*1.24,e*(.25-v*.185),.15,.12,q*2.2+i,.2,.5,q%3?0x4f6d42:0x68835a,2);}for(let q=0;q<2;q++)s.tube([[x+.03,.95+q*.2,.10],[x+.045,.84+q*.2,.12],[x+.03,.74+q*.2,.12]],.006,0x7f9a58,4);}s.of('wood');s.tube([[-w/2+.1,1.62,0],[w/2-.1,1.62,0]],.010,0x8a6d4b,1);}
  if(grow===2)for(let i=0;i<10;i++)for(let r=0;r<2;r++){const x=-w/2+.14+i*(w-.28)/9+.03*(r%2),z=-.18+r*.36;if((i*5+r+seed)%8===2)continue;s.of('leaf');for(let q=0;q<3;q++)s.blade(x,.27,z,.30+.06*((i+q)%3),.030,q*2.1+i+r,1.22,.10,q%2?0x5f7f5a:0x7a966a,2);s.of('plain');s.box(x,.29,z,.016,.05,.016,0xd2d1c5);}
  s.of();
};
/** A stake with a piece of a crate on it: whose it is. */
export const marker=s=>{s.of('wood');s.box(0,.30,0,.024,.60,.016,0x8a6d4b);s.rounded(0,.58,.012,.26,.15,.014,.005,0x9c7f58);s.of();};
/** Two poles crossed, straw in the sleeves, a sack for a head and a hat from the harvest; a coat somebody has mended. */
export const scarecrow=s=>{
  s.of('wood');s.cylinder(0,.86,0,.022,.026,1.72,0x6b5238);s.cylinder(0,1.36,0,.016,.016,1.34,0x7d6344,0,H);
  s.of('cloth');s.drape(0,1.45,-.045,.46,.50,3.2,.050,0xc4c2b4,1.35);s.drape(0,1.45,.050,.44,.52,3.2,.045,0xcfcdbf,1.35);for(const e of [-1,1]){s.tube([[e*.16,1.42,0],[e*.34,1.40,.01],[e*.52,1.33,.02]],.062,0xc9c7b9,9,.4);s.tube([[e*.14,1.45,.05],[e*.07,1.28,.085],[e*.03,1.06,.09]],.016,0xb8b6a8,6);}
  s.box(-.11,1.22,.086,.10,.12,.004,0xbdbbad);s.of('plain');s.box(.11,1.30,.094,.085,.036,.003,white);for(let i=0;i<5;i++)s.box(.072+i*.019,1.282,.0958,.010,.0018,.001,0x7d3b31);
  for(const e of [-1,1])for(let i=0;i<10;i++){const a=i*.63;s.tube([[e*.54,1.325,.02],[e*(.66+.03*(i%3)),1.28+.05*sin(a),.02+.055*cos(a)]],.0035,i%2?0xb59a5a:0x9c8248,1);}
  s.of('cloth');s.oval(0,1.62,0,.115,.135,.110,0xa8936a);s.ring(0,1.505,0,.050,.010,0x6b5238,H);for(let i=0;i<9;i++){const a=i*.7;s.of('plain');s.tube([[.05*cos(a),1.49,.05*sin(a)],[.09*cos(a),1.43,.09*sin(a)]],.003,0xb59a5a,1);}
  s.of('rubber');for(const e of [-.042,.042]){s.cylinder(e,1.640,.104,.016,.016,.008,0x1b1712,H,0,12);}s.tube([[-.045,1.565,.106],[-.01,1.556,.112],[.045,1.572,.104]],.0035,0x3a2a1c,5);for(let i=0;i<4;i++)s.box(-.034+i*.023,1.563,.112,.003,.016,.003,0x3a2a1c);
  s.of('wood');s.lathe(0,1.70,0,[[.29,-.035],[.22,-.005],[.115,.030],[.105,.115],[.07,.140],[0,.145]],0xb09657,(x,y,z)=>.80+.18*sin(Math.atan2(z,x)*22),26);s.of('cloth');s.lathe(0,1.732,0,[[.119,0],[.117,.030]],0x6b3a30,undefined,26);s.of();
};
export const wateringCan=s=>{s.of('paint');s.lathe(0,0,0,[[.10,0],[.115,.01],[.115,.22],[.105,.235],[.06,.24]],0x5f7f7a,undefined,20);s.tube([[.11,.06,0],[.24,.16,0],[.34,.28,0]],.017,0x5f7f7a,8,.3);s.cylinder(.355,.300,0,.046,.022,.040,0x5f7f7a,0,-.85,14);s.of('metal');s.tube([[-.105,.20,0],[-.16,.30,0],[-.04,.36,0],[.05,.25,0]],.009,chrome,12);s.of();};
export const barrel=s=>{s.of('wood');s.lathe(0,0,0,[[.26,0],[.30,.20],[.315,.40],[.30,.62],[.27,.80],[.25,.80],[.27,.62]],0x6b5238,(x,y,z)=>.78+.24*(Math.floor((Math.atan2(z,x)+P)*4.5)%2),30);s.of('metal');for(const [y,r] of [[.12,.288],[.40,.319],[.68,.293]])s.ring(0,y,0,r,.012,0x4c5653,H);s.of('plain');s.cylinder(0,.70,0,.262,.262,.01,0x22302f,0,0,26);s.of();};
/** A visitors' book on a slanted stand; the leaf that turns is a piece of its own. */
export const bookStand=s=>{s.of('wood');s.box(0,.45,0,.46,.90,.34,walnut);s.rounded(0,.46,.176,.38,.74,.012,.005,oak);s.block(0,.945,.01,.62,.030,.46,.008,0x8a6d4b,.30);s.of('cloth');s.box(0,.975,.012,.50,.014,.35,0x35524a,0,0,.30);s.of('plain');for(const e of [-1,1]){s.box(e*.118,.991,.010,.226,.016,.32,cream,0,0,.30);for(let i=0;i<8;i++)s.box(e*.118,1.0+.0025-(-.11+i*.031)*.296,.012+(-.11+i*.031)*.955,.17-.04*((i*3+(e>0?1:0))%3),.0012,.004,0x59503f,0,0,.30);}s.of();};
export const bookLeaf=s=>{s.of('plain');s.box(.112,0,0,.220,.0016,.31,0xe2d9bd);for(let i=0;i<7;i++)for(const e of [-1,1])s.box(.114,e*.0014,-.10+i*.032,.16-.04*(i%3),.0006,.004,0x59503f);s.of();};

// ---- the rooms ----------------------------------------------------------------------------------------------
/** Left of the lifts, where the ward has its duty room; after the bath, which has a door to it. */
export function dutyRoom(zone){
  addWing(zone,{id:'7f_duty',name:'照服員值班室',rect:[-13.89,.11,-8.11,9.89],shared:['east','north'],through:[[-8.2,-.2,8.2,10],[-14.3,-5.1,-8,0]],dado:DADO,casing:DOOR,floor:'floorWood',
    // The second door goes straight to the bath: whoever is called there at night does not walk round.
    openings:[{axis:'z',at:-8,center:6,width:1.3},{axis:'x',at:0,center:-10.35,width:1.3,sign:{title:'照服員值班室',width:1.5}}],sign:{title:'照服員值班室',width:1.7},point:[-9.2,1.7,6],
    lamps:[{x:-11.2,z:5.6,color:0xffdcae,power:13,reach:8}],borrow:['7f_activity'],tubes:[[-11.2,5.0],[-11.0,1.9,true]],tubeColor:0xffe9c4,
    furnish(w){
      w.put('desk-duty',s=>K.desk(s,1.6),-13.42,4.9,H);w.put('desk-set',K.deskSet,-13.42,4.65,H,{y:.775,solid:false});w.put('lamp-desk',K.lampDesk,-13.55,5.5,H,{y:.775,solid:false});w.put('chair',K.chair,-12.62,4.9,-H,loose);
      w.put('call-panel',callPanel,-13.855,4.9,H,{y:1.62,solid:false,name:'Seventh_CallPanel'});
      w.paper(words(760,50,c=>{c.clearRect?.(0,0,760,50);c.fillStyle='#c4bda6';c.fillRect(0,0,760,50);c.fillStyle='#3a3226';c.font='bold 30px sans-serif';c.textAlign='center';['701','702','703','704','助浴'].forEach((t,i)=>c.fillText(t,99+i*140.5,36));c.textAlign='left';}),.92,.044,-13.822,1.585,4.9,H);
      w.put('cot-duty',s=>K.cot(s,0x7a6a4c),-12.8,9.42,0);w.put('lockers-3',tallLockers(3),-12.95,.40,0);w.put('coat-stand',K.coatStand,-11.72,.50);
      // What is wheeled about by day stands here at night, and the washing waits to be folded.
      w.put('wheelchair-park',s=>wheelchair(s),-8.62,1.35,-H);w.put('wheelchair-park',s=>wheelchair(s),-8.62,2.25,-H);w.put('walker-b',E.walker(0x7a6a4c),-8.55,3.15,-H);
      w.put('folding-table',K.foldingTable,-11.35,2.75,0,{name:'Seventh_Folding'});w.put('stool',K.stool,-11.6,3.75,0,loose);w.put('linen-cart',K.linenCart,-13.35,2.55,H);
      w.put('table-round',K.dayTable,-10.9,7.7);w.put('home-chair-0',E.homeChair(0x5f6a4c),-10.9,8.72,P,loose);w.put('home-chair-1',E.homeChair(0x7a5f42),-9.95,7.45,-H-.2,loose);w.put('duty-tea',s=>{mug(s,-.16,0,.10,0x7a4d3f);mug(s,.14,0,-.12,0x9a9a88);s.of('metal');s.lathe(.02,0,.24,[[.050,0],[.054,.01],[.054,.21],[.040,.25],[.030,.26]],0x35584d,undefined,16);papers(s,-.10,.002,-.14,.3,3);s.of();},-10.9,7.7,0,{y:.742,solid:false});
      w.put('basin',basin,-8.42,8.9,-H);w.put('laundry-basket',s=>{s.of('plain');s.lathe(0,0,0,[[.20,0],[.26,.34],[.27,.35],[.25,.34]],0x8a6d4b,undefined,18);linens(s,0,.24,0,.34,.32,3,4);s.of();},-8.52,4.1);w.put('plant-tall-d',K.plantTall('snake',5),-11.3,9.55);
      w.paper(whiteboard('夜班交接　七樓',[['701','江奶奶、余爺爺　已睡'],['702','簡爺爺　敲水管，勿制止'],['703','盧老師　點過名了'],['704','燈要點著　今晚連奶奶'],['','（早上收名牌，晚上掛回）','late']],INK),1.24,.77,-8.86,1.66,.125,0);
      w.paper(board('床鈴響了就去','去了沒有人，也寫下來。',INK),.74,.35,-8.125,1.72,4.55,-H);
    }});
}
/** After the rooms its two doors lead to. */
export function guestRoom(zone){
  addWing(zone,{id:'7f_guest',name:'家屬陪宿室',rect:[14.42,-15.8,21.6,-8.4],shared:ALL,parent:'7f_activity',through:[7,-15.9,14.4,-8.2],floor:'floorWood',dado:DADO,casing:DOOR,
    openings:[{axis:'z',at:14.31,center:-9.25,width:1.3},{axis:'x',at:-8.29,center:18.6,width:1.4,sign:{title:'家屬陪宿室',width:1.5}}],sign:{title:'家屬陪宿室',width:1.5},point:[15.6,1.7,-9.4],
    lamps:[{x:18.0,z:-12.2,y:2.4,color:0xffd6a0,power:14,reach:8.5}],borrow:['7f_703'],
    furnish(w){
      w.put('care-bed-guest',E.careBed(0x6a5f45,''),19.9,-14.7,0);w.put('care-chest-2',E.bedsideChest(2),18.95,-15.54);w.put('care-rug-0',E.rug(1.5,.9,0x6a5f45,0xb0a27a),19.9,-13.15,0,{solid:false,name:'Upper_Rug_floor'});
      w.paper(nightPane(5),1.3,1.0,17.35,1.72,-15.785);w.put('pane-frame-13',paneFrame(1.3,1.0),17.35,-15.79,0,{y:1.72,solid:false});w.put('curtain-home',s=>{s.drape(-.86,2.36,.07,.46,.92,4,.040,0x8c7a58);s.drape(.86,2.36,.07,.46,.92,4,.040,0x8c7a58);s.of('wood');s.box(0,2.39,.07,2.3,.04,.04,DOOR);s.of();},17.35,-15.78,0,loose);
      w.put('armchair-brown',s=>K.armchair(s,0x57473a),16.6,-13.0,H);w.put('armchair-green',s=>K.armchair(s,0x4f5a47),18.3,-13.35,-H);w.put('low-table',s=>{K.table(s,.8,.46,0x76543b,.42);},17.45,-13.1,H);w.put('guest-tea',s=>{mug(s,0,0,.12,0x9a9a88);s.of('plain');s.box(.05,.004,-.12,.15,.006,.21,0x8d9c94,0,.2);s.of();},17.45,-13.1,0,{y:.442,solid:false});
      w.put('photo-wall-3',E.photoWall(3),14.43,-12.3,H,{y:1.62,solid:false});w.put('coat-stand',K.coatStand,21.0,-15.3);w.put('plant-tall-g3',K.plantTall('dracaena',4),21.1,-11.7);
      w.put('book-stand',bookStand,16.75,-10.45,.35,{name:'Seventh_GuestBook'});w.put('home-chair-tea',E.homeChair(0x7a4f4a),21.2,-12.95,-H,loose);
      w.paper(board('歡迎留下來過夜','棉被在櫃子裡。\n早餐跟他們一起吃。',INK),.86,.41,16.3,1.72,-8.415,P);
    }});
}
const MARKS=['連','簡','涂','盧','江','余','　'];
/** What grows at the end of the terrace, x 14.6 to 31.2: seven plots, six of them with a name. */
export function vegetableGarden(w){
  const at=[[17.2,-1.6,0],[20.4,-1.6,1],[23.6,-1.6,2],[17.2,-4.2,2],[20.4,-4.2,0],[23.6,-4.2,1],[27.6,-4.2,3]];
  at.forEach(([x,z,grow],i)=>{
    w.put('plot-'+grow+'-'+i%3,plot(grow,i%3+1),x,z);w.put('plot-marker',marker,x-1.0,z+.56,0,loose);
    w.paper(words(220,120,c=>{c.fillStyle='#9c7f58';c.fillRect(0,0,220,120);pen(c,MARKS[i],110,86,72,'#2f2418',{align:'center'});}),.235,.125,x-1.0,.58,z+.581,0,{name:'WingPaper'});
  });
  // A low fence between the two gardens; one goes round its end.
  w.put('garden-fence',s=>{s.of('wood');for(const y of [.28,.62])s.box(0,y,-.018,5.1,.055,.022,0x6b5238);for(let i=0;i<27;i++)s.box(-2.48+i*.191,.42+.02*sin(i*3),0,.085,.84,.018,i%4?0x8a7a5c:0x7a6a4c,.012*sin(i*5));for(const x of [-2.5,0,2.5])s.box(x,.46,-.04,.075,.92,.075,0x5f4931);s.of();},14.75,-2.75,-H);
  w.put('scarecrow',scarecrow,27.6,-5.35,0,{name:'Seventh_Scarecrow'});
  w.put('barrel',barrel,30.7,-1.0);w.put('watering-can',wateringCan,26.1,-3.0,.5,loose);w.put('watering-can',wateringCan,29.95,-1.35,2.2,loose);
  w.put('garden-shed',s=>{s.of('wood');s.box(0,1.0,0,1.7,2.0,.90,0x6b5238);for(let i=0;i<13;i++)s.box(-.78+i*.13,1.0,.456,.118,1.96,.014,i%3?0x7d6344:0x735a3d);s.block(0,2.06,0,1.90,.05,1.10,.010,0x4c5f59,.09);s.box(-.02,1.0,.470,.78,1.80,.016,0x5f4931);s.of('metal');s.box(.28,1.0,.484,.05,.12,.014,steel);for(const y of [.4,1.6])s.box(-.34,y,.482,.16,.035,.010,iron);s.of();},30.4,-7.65);
  w.put('garden-seat',s=>{s.of('wood');for(let i=0;i<4;i++)s.rounded(0,.44,-.16+i*.11,1.7,.030,.095,.008,0x7d6344);for(const x of [-.66,.66]){s.box(x,.22,0,.09,.44,.42,0x5f4931);}s.of();},23.4,-7.6);
  w.put('compost',s=>{s.of('wood');for(let j=0;j<4;j++){for(const z of [-.42,.42])s.box(0,.14+j*.19,z,.92,.13,.025,0x6b5238);for(const x of [-.44,.44])s.box(x,.14+j*.19,0,.025,.13,.86,0x5f4931);}for(const x of [-.44,.44])for(const z of [-.42,.42])s.box(x,.42,z,.06,.84,.06,0x4a3829);s.of('leaf');for(let i=0;i<24;i++)s.blade(-.34+.68*((i*7)%10)/10,.60+.05*(i%3),-.32+.64*((i*3)%8)/8,.16,.09,i*1.7,.3,.5,i%3?0x6b6a3c:0x4f5a34,3);s.of();},16.0,-7.55);
  w.put('garden-path',s=>{s.of('plain');for(let i=0;i<17;i++)s.box(15.2+i*.92,.0045,-6.35+.06*sin(i*2),.80,.005,.62,[0x7d7f72,0x74776b,0x858575][i%3],0,.05*sin(i*3));for(let i=0;i<2;i++)s.box(26.6+.06*i,.0045,-7.20-i*.62,.90,.005,.52,[0x858575,0x74776b][i],0,.04*(i?-1:1));for(let i=0;i<5;i++)s.box(25.55+.05*sin(i*2),.0045,-5.5+i*1.05,.62,.005,.90,[0x74776b,0x858575,0x7d7f72][i%3],0,.05*sin(i*2));s.of();},0,0,0,{solid:false,name:'Seventh_Path_floor'});
  w.put('garden-lamp',s=>{s.of('metal');s.cylinder(0,1.15,0,.030,.040,2.30,0x3b4744);s.lathe(0,2.30,0,[[.05,0],[.19,.03],[.17,.09],[.05,.16],[0,.17]],0x3b4744,undefined,18);s.of('lamp');s.cylinder(0,2.285,0,.13,.13,.05,0xffdf9c,0,0,18);s.of();},24.55,-7.65);
  w.paper(board('自己的菜自己認','插了名牌才澆水。\n第七畦還沒有人來認。',INK),.86,.41,21.0,1.62,-8.165,0);
}

/** What answers in them (RoomMoments.js). */
export const seventhMoments=({piece,glow,lit,ramp,swell},S)=>({
  '7f_duty'(w,m){
    const panel=w.group.getObjectByName('Seventh_CallPanel');if(!panel)return;const lamp=glow(panel,'bell-lamp',64,64,c=>{c.fillStyle='#ffb45e';c.fillRect(0,0,64,64);c.fillStyle='#ffe9c0';c.beginPath();c.arc(32,32,20,0,7);c.fill();},.126,.126,0,.08,.0345);
    m.add(panel,{id:'HOME_BELLS',label:'看看床鈴面板',long:7.4,hold:2.4,when:2.0,say:['703 的燈亮了，鈴響兩聲。那間的名牌，今天早上被收走了。','又亮了。值班本上寫著：「有人按鈴，過去沒有人。」'],sound:(s,p)=>{S.bellSound(s,p,1180,1);S.bellSound(s,{x:p.x,y:p.y,z:p.z+.4},1180,1.4);},play:t=>lit(lamp,(t>.1&&t<.9||t>1.3&&t<2.1||t>2.6?1:0)*(1-ramp(t,5.6,7)))});
  },
  '7f_guest'(w,m){
    const stand=w.group.getObjectByName('Seventh_GuestBook');if(!stand)return;
    const hinge=piece(stand,'guest-hinge',s=>{s.of('plain');s.box(0,-.002,0,.002,.001,.002,cream);s.of();},0,1.002,.010);hinge.rotation.x=.30;const leaf=piece(hinge,'guest-leaf',bookLeaf,0,.002,0);
    m.add(stand,{id:'GUEST_BOOK',label:'翻翻留宿登記簿',long:8.4,hold:4,when:2.4,say:['簿子自己翻到最後一頁。最近一次有人留宿，是三年前。','又翻到那一頁。底下有鉛筆字：「她還在等。」'],sound:(s,p)=>S.pagesSound(s,p,3),play:t=>{leaf.rotation.z=P*.985*(ramp(t,.3,1.7)-ramp(t,6.2,7.9));}});
  }
});
/** The one at the end of the garden. */
export const scarecrowMoment=(w,m,{ramp,swell},S)=>{
  const it=w.group.getObjectByName('Seventh_Scarecrow');if(!it)return;it.userData.moves=true;const rest=it.rotation.y;
  m.add(it,{id:'SCARECROW',label:'看看那個稻草人',long:9.2,hold:4,when:2.8,say:['稻草人自己轉了半圈，又轉回來。白袍是縫過的，名條沒有字。','又轉了半圈。它守著的那一畦，還沒有人來認。'],sound:(s,p)=>{S.slideSound(s,p,1.8);S.knockSound(s,p,[2.6],140);},play:t=>{it.rotation.y=rest+P*(ramp(t,.3,2.5)-ramp(t,6.4,8.8))+.03*sin(t*9)*swell(t,2.5,2.7,3.0,3.6);}});
};
