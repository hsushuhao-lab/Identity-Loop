// SeventhRooms.js - the corridor east of the lifts with its six rooms for three: one is lived in, five have only just been
// furnished and wait for the inspection; the room where the staff sits down; and the vegetable garden at the far end of
// the terrace. SeventhFloor.js has the rest.
import {addWing} from '../world/shared/FloorWings.js';
import {aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as E from './CareHomeKit.js';
import {tallLockers} from './FifthPieces.js';
import {mug,papers,wheelchair} from './FinishPieces.js';
import {ALL,board,loose,nightPane,paneFrame,plate,whiteboard} from './UpperParts.js';
import {lockedDoor} from '../world/shared/RoomDoor.js';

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
/** Between the pantry and the bath: whoever has the night here lies down for a while. */
export function restRoom(zone){
  addWing(zone,{id:'7f_rest',name:'照服員休息間',rect:[-14.2,-5,-8.11,-.11],shared:ALL,parent:'7f_day',through:[[-7.9,-12,6.9,0],[-13.9,.1,-8.1,9.9]],dado:DADO,casing:DOOR,floor:'floorWood',
    openings:[{axis:'z',at:-8,center:-3.4,width:1.3}],sign:{title:'照服員休息間',width:1.6},point:[-9.5,1.7,-3.0],
    lamps:[{x:-11.2,z:-2.6,color:0xffdcae,power:14,reach:8}],borrow:['7f_corridor'],tubes:[[-11.2,-2.4,true]],tubeColor:0xffe9c4,
    furnish(w){
      for(const z of [-4.5,-.62])w.put('cot-duty',s=>K.cot(s,0x7a6a4c),-13.12,z);w.put('curtain-rest-7',s=>K.curtain(s,.9,2.0,0x9c8f74),-13.15,-3.86,0,loose);
      w.put('desk-duty',s=>K.desk(s,1.3),-13.82,-2.45,H);w.put('desk-set',K.deskSet,-13.82,-2.60,H,{y:.775,solid:false,scale:.85});w.put('lamp-desk',K.lampDesk,-13.92,-1.98,H,{y:.775,solid:false});w.put('chair',K.chair,-13.1,-2.45,-H,loose);
      w.put('call-panel',callPanel,-14.165,-2.45,H,{y:1.62,solid:false,name:'Seventh_CallPanel'});
      w.paper(words(760,50,c=>{c.clearRect?.(0,0,760,50);c.fillStyle='#c4bda6';c.fillRect(0,0,760,50);c.fillStyle='#3a3226';c.font='bold 30px sans-serif';c.textAlign='center';['701','702','704','705','浴室'].forEach((t,i)=>c.fillText(t,99+i*140.5,36));c.textAlign='left';}),.92,.044,-14.132,1.585,-2.45,H);
      w.put('lockers-3',tallLockers(3),-10.9,-4.74);w.put('coat-stand',K.coatStand,-9.85,-4.65);
      w.put('table-round',K.dayTable,-11.55,-2.35);w.put('home-chair-0',E.homeChair(0x5f6a4c),-10.75,-2.15,-H-.2,loose);w.put('home-chair-1',E.homeChair(0x7a5f42),-11.6,-1.45,P,loose);w.put('duty-tea',s=>{mug(s,-.16,0,.10,0x7a4d3f);mug(s,.14,0,-.12,0x9a9a88);s.of('metal');s.lathe(.02,0,.24,[[.050,0],[.054,.01],[.054,.21],[.040,.25],[.030,.26]],0x35584d,undefined,16);papers(s,-.10,.002,-.14,.3,3);s.of();},-11.55,-2.35,0,{y:.742,solid:false});
      w.put('wheelchair-park',s=>wheelchair(s),-8.62,-1.1,-H);w.put('plant-tall-d',K.plantTall('snake',5),-8.42,-4.7);
      w.paper(whiteboard('夜班交接　七樓',[['701','簡爺爺　敲水管，勿制止'],['702','江奶奶　已睡'],['703','燈要點著　今晚連奶奶'],['704','盧老師　點過名了'],['705','余爺爺　已睡'],['706 起','新床，評鑑過了才收人'],['','（早上收名牌，晚上掛回）','late']],INK),1.24,.77,-9.0,1.66,-.125,P);
      w.paper(board('床鈴響了就去','去了沒有人，也寫下來。',INK),.74,.35,-8.125,1.72,-2.2,-H);
    }});
}

// ---- six rooms for three ----------------------------------------------------------------------------------------------
const FROM=[8.41,16.12,23.86],TO=[15.9,23.64,31.4],WAY=[8.41,4.05,31.4,6.25];
/** A sheet of clear film round a new mattress, a strip of paper across it. */
const wrapped=s=>{s.of('cloth');s.sheet(0,.0,.10,.86,1.64,0xc3cdc8,0,(x,z)=>.012*sin(x*31+z*7)+.010*cos(z*23));s.of('plain');s.box(0,.016,.05,.87,.004,.16,0xe6dfc8);s.box(0,.019,.05,.40,.002,.05,0x8d3b30);s.of();};
/** Three hangers on a rail, the last one a piece of its own. */
const hangerRail=s=>{s.of('metal');s.cylinder(0,0,.16,.012,.012,1.1,chrome,0,H,12);for(const x of [-.53,.53])s.tube([[x,.02,0],[x,.02,.12],[x,0,.16]],.010,steel,5);s.of('wood');s.box(0,.02,.010,1.16,.09,.02,DOOR);s.of();for(const x of [-.30,-.02])hanger(s,x,-.03,.16);};
const hanger=(s,x=0,y=0,z=0)=>{s.of('metal');s.tube([[x,y+.045,z+.012],[x,y+.055,z],[x,y,z]],.0035,chrome,5);s.of('wood');s.tube([[x,y-.02,z-.20],[x,y-.005,z],[x,y-.02,z+.20]],.011,0x9c7f58,8);s.tube([[x,y-.02,z-.20],[x,y-.075,z-.18],[x,y-.075,z+.18],[x,y-.02,z+.20]],.006,0x9c7f58,8);s.of();};
const bedBell=s=>{s.of('plain');s.rounded(0,0,.015,.24,.19,.03,.010,cream);s.of('metal');s.box(0,.045,.031,.19,.055,.003,0x7a7d70);s.of('plain');s.cylinder(-.05,-.035,.034,.022,.022,.010,0x8a4639,H,0,14);s.box(.05,-.035,.031,.07,.022,.002,0xc9c4ae);s.of();};
const wallClock=s=>{s.of('wood');s.cylinder(0,0,.022,.17,.17,.044,DOOR,H,0,30);s.of('plain');s.cylinder(0,0,.046,.150,.150,.003,cream,H,0,30);for(let i=0;i<12;i++){const a=i*P/6;s.box(sin(a)*.125,cos(a)*.125,.0485,.006,i%3?.016:.028,.001,0x26302c,-a);}s.of('metal');s.box(-.02,.035,.050,.009,.085,.002,0x1b201e,.5);s.box(.030,.03,.0515,.006,.115,.002,0x1b201e,-.75);s.of();};
const clockHand=s=>{s.of('plain');s.box(0,.045,0,.003,.135,.0015,0x8d3b30);s.cylinder(0,0,0,.008,.008,.003,0x8d3b30,H,0,10);s.of();};
/** Fifteen slots for a name on a board, all of them empty; the last one turns. */
const slotBoard=s=>{s.of('wood');s.rounded(0,0,.012,1.46,.62,.024,.008,DOOR);s.of('plain');for(let r=0;r<3;r++)for(let i=0;i<5;i++){if(r===2&&i===4)continue;s.box(-.56+i*.28,.19-r*.19,.026,.24,.13,.003,0x6f6a56);s.box(-.56+i*.28,.19-r*.19,.0285,.215,.100,.001,0x4d4a3c);}s.of();};
const slotLeaf=s=>{s.of('plain');s.box(0,0,0,.24,.13,.004,0x6f6a56);s.box(0,0,.0028,.215,.100,.001,0x4d4a3c);s.box(0,0,-.0028,.215,.100,.001,0xe2dcc6);s.box(-.01,.012,-.0036,.14,.012,.0006,0x59503f);s.box(.0,-.018,-.0036,.10,.012,.0006,0x59503f);s.of();};
export function corridorRooms(zone){
  addWing(zone,{id:'7f_corridor',name:'東側走廊',rect:WAY,shared:ALL,through:[[4.5,2,8.3,9]],dado:DADO,casing:DOOR,floor:'floor',
    openings:[{axis:'z',at:8.1,center:5.15,width:1.6,kind:'glass'}],sign:{title:'705－710',width:1.6},point:[10.0,1.7,5.15],tubeColor:0xffe9c4,
    lamps:[{x:13.2,z:5.15,color:0xffe0b0,power:14,reach:9},{x:25.6,z:5.15,color:0xffe0b0,power:14,reach:9}],tubes:[[11.0,5.15,true],[16.0,5.15,true],[21.0,5.15,true],[26.0,5.15,true],[30.0,5.15,true]],
    furnish(w){
      for(const [x,l] of [[11.2,3.0],[18.9,3.0],[26.6,3.0]]){w.put('hand-rail-'+l,s=>E.handRail(s,l),x,4.06,0,loose);w.put('hand-rail-'+l,s=>E.handRail(s,l),x,6.24,P,loose);}
      w.put('slot-board',slotBoard,18.9,4.065,0,{y:1.62,solid:false,name:'Seventh_SlotBoard'});w.paper(words(700,120,c=>{c.fillStyle=INK;c.fillRect(0,0,700,120);c.fillStyle='#ede4c6';c.font='bold 60px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('新床　十五床　待評鑑',350,63,660);}),1.40,.24,18.9,2.08,4.066,0);
      for(const x of [11.2,26.6])w.put('photo-wall-'+(x>20?4:2),E.photoWall(x>20?4:2),x,6.235,P,{y:1.62,solid:false});w.put('home-chair-0',E.homeChair(0x5f6a4c),20.8,5.95,P);w.put('plant-tall-c',K.plantTall('snake',2),12.6,4.32);w.put('walker-a',E.walker(0x5f7a73),28.4,5.9,P);
    }});
  lockedDoor(zone,{id:'stairs_east',x:31.4,z:5.15,yaw:-H,title:'安全梯',fixed:'「鎖著。門上寫：評鑑當天才開。」'});
  const room=(n,k,upper,more)=>{
    const x1=FROM[k],x2=TO[k],rect=upper?[x1,.11,x2,3.83]:[x1,6.47,x2,10.69],door=x1+6.45,head=upper?.11:10.69,f=upper?1:-1,yaw=upper?0:P;
    addWing(zone,{id:'7f_'+n,name:n+' 住房',rect,shared:upper?ALL:['north','west','east'],parent:'7f_corridor',through:upper?[WAY,[7,-8.3,31.5,.1]]:WAY,floor:'floorWood',dado:DADO,casing:DOOR,
      openings:[{axis:'x',at:upper?3.94:6.36,center:door,width:1.3}],sign:{title:String(n),width:1.35},point:[door-.1,1.7,upper?2.6:7.7],
      lamps:[{x:x1+3.7,z:upper?2.0:8.6,y:2.5,color:0xffd6a0,power:13,reach:8}],borrow:[['7f_shower','7f_wc','7f_quiet'][k]],tubes:[[x1+3.2,upper?2.4:8.0,true]],tubeColor:0xffe9c4,
      furnish(w){
        const beds=[0,1,2].map(i=>x1+1.15+i*1.90),mine=n===705;
        beds.forEach((x,i)=>{
          const lived=mine&&i===0,z=head+1.10*f;w.put('care-bed-'+(lived?0:'plain'),E.careBed(lived?0x7a5a5f:0x8a8f86,''),x,z,yaw,{name:!lived&&i===1?'Seventh_NewBed_'+n:'Wing_care-bed-'+(lived?0:'plain')});
          w.put('care-chest-'+(lived?0:3),E.bedsideChest(lived?0:3),x-.82*f,head+.26*f,yaw);
          w.paper(lived?words(260,120,c=>{aged(c,260,120,'#e2dcc6');c.fillStyle='#8d8468';c.fillRect(0,0,260,14);pen(c,'余',130,86,58,'#3a2f22',{align:'center'});}):words(260,120,c=>{c.fillStyle='#6f6a56';c.fillRect(0,0,260,120);c.fillStyle='#4d4a3c';c.fillRect(12,14,236,92);}),.26,.12,x,upper?2.48:1.46,head+.018*f,yaw,{name:'WingPaper'});
          if(!lived)w.put('new-wrap',wrapped,x,head+1.10*f,yaw,{y:.672,solid:false});
        });
        for(const x of [beds[0],beds[1]].map(x=>x+(upper?.68:1.22)))w.put('curtain-bed',s=>K.curtain(s,.55,1.9,0x9c8f74),x,head+1.05*f,H,loose);
        if(n!==707)w.put('wardrobe-'+n%2,E.wardrobe(n%2),door+.44,head+.32*f,yaw);
        if(!upper){w.paper(nightPane(n),1.3,1.0,beds[1]+.95,1.80,head-.015,P);w.put('pane-frame-13',paneFrame(1.3,1.0),beds[1]+.95,head-.01,P,{y:1.80,solid:false});w.put('table-small',s=>K.table(s,.9,.55),x1+2.2,6.80);w.put('home-chair-1',E.homeChair(0x7a5f42),x1+2.2,7.42,P,loose);w.put('armchair-green',s=>K.armchair(s,0x4f5a47),x1+4.0,6.98,.1);}
        if(k===2)w.put('photo-wall-empty-2',s=>{E.photoWall(4)(s);s.of('plain');s.box(.02,.26,.0272,.295,.205,.001,0xcfc4a4);s.of();},31.385,upper?2.6:7.6,-H,{y:1.62,solid:false});
        more?.(w,{x1,x2,beds,door,head,f,yaw});
      }});
  };
  room(705,0,true,w=>{w.put('walker-a',E.walker(0x5f7a73),8.85,3.3,H);w.put('photo-wall-1',E.photoWall(1),8.425,1.3,H,{y:1.62,solid:false});});
  room(706,1,true,(w,{beds,head})=>{w.group.userData.curtain=[beds[2]+.62,head+1.05];});
  room(707,2,true);
  room(708,0,false,(w,{beds,head})=>w.put('bed-bell',bedBell,beds[2]-.45,head-.012,P,{y:1.22,solid:false,name:'Seventh_BedBell'}));
  room(709,1,false,(w,{x1})=>w.put('hanger-rail',hangerRail,x1+.02,8.6,H,{y:1.82,solid:false,name:'Seventh_Hangers'}));
  room(710,2,false,(w,{x1})=>w.put('wall-clock',wallClock,x1+.015,8.4,H,{y:1.86,solid:false,name:'Seventh_NewClock'}));
}
/** A roof along a wall, long by deep, so that one stays dry on the way: its back is the wall, at z 0, and it falls towards
    +Z. Corrugated sheets on beams, a gutter, posts at the places given, a pipe down the last of them. */
export const awning=(long,deep,posts,{high=2.98,fall=.26}={})=>s=>{
  const tilt=Math.atan2(fall,deep),slope=Math.hypot(deep,fall),low=high-fall,mid=(high+low)/2,z=deep/2,steelwork=0x5c6a63;
  s.of('paint');s.block(0,mid,z,long,.014,slope+.16,.002,0x74847b,tilt);for(let i=0;i<Math.round(long/.19);i++)s.block(-long/2+.095+i*.19,mid+.012,z,.075,.020,slope+.14,.006,i%7===3?0x66766d:0x7d8d84,tilt);
  // Two sheets have been changed; one of them lets the light through.
  s.of('metal');for(let i=0;i<Math.max(2,Math.round(long/1.25)+1);i++)s.block(-long/2+.04+i*(long-.08)/Math.max(1,Math.round(long/1.25)),mid-.050,z,.045,.075,slope,.006,steelwork,tilt);
  s.box(0,high-.10,.03,long,.10,.05,steelwork);s.box(0,low-.115,deep-.06,long,.12,.07,steelwork);
  s.of('paint');s.tube([[-long/2,low-.035,deep+.10],[long/2,low-.055,deep+.10]],.050,0x59655f,1);
  for(const [i,x] of posts.entries()){s.of('metal');s.box(x,(low-.17)/2,deep-.06,.07,low-.17,.07,steelwork);s.box(x,.008,deep-.06,.17,.016,.17,iron);for(const e of [-1,1])s.tube([[x,low-.55,deep-.06],[x+e*.36,low-.17,deep-.06]],.014,steelwork,1);if(i===posts.length-1){s.of('paint');s.tube([[x+.09,low-.07,deep+.09],[x+.09,.10,deep+.02],[x+.09,.04,deep+.12]],.032,0x59655f,5);}}
  s.of();
};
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
  w.put('barrel',barrel,26.3,-.62);w.put('watering-can',wateringCan,26.1,-3.0,.5,loose);w.put('watering-can',wateringCan,25.6,-.95,2.2,loose);
  w.put('garden-shed',s=>{s.of('wood');s.box(0,1.0,0,1.7,2.0,.90,0x6b5238);for(let i=0;i<13;i++)s.box(-.78+i*.13,1.0,.456,.118,1.96,.014,i%3?0x7d6344:0x735a3d);s.block(0,2.06,0,1.90,.05,1.10,.010,0x4c5f59,.09);s.box(-.02,1.0,.470,.78,1.80,.016,0x5f4931);s.of('metal');s.box(.28,1.0,.484,.05,.12,.014,steel);for(const y of [.4,1.6])s.box(-.34,y,.482,.16,.035,.010,iron);s.of();},30.4,-7.65);
  w.put('garden-seat',s=>{s.of('wood');for(let i=0;i<4;i++)s.rounded(0,.44,-.16+i*.11,1.7,.030,.095,.008,0x7d6344);for(const x of [-.66,.66]){s.box(x,.22,0,.09,.44,.42,0x5f4931);}s.of();},23.4,-7.6);
  w.put('compost',s=>{s.of('wood');for(let j=0;j<4;j++){for(const z of [-.42,.42])s.box(0,.14+j*.19,z,.92,.13,.025,0x6b5238);for(const x of [-.44,.44])s.box(x,.14+j*.19,0,.025,.13,.86,0x5f4931);}for(const x of [-.44,.44])for(const z of [-.42,.42])s.box(x,.42,z,.06,.84,.06,0x4a3829);s.of('leaf');for(let i=0;i<24;i++)s.blade(-.34+.68*((i*7)%10)/10,.60+.05*(i%3),-.32+.64*((i*3)%8)/8,.16,.09,i*1.7,.3,.5,i%3?0x6b6a3c:0x4f5a34,3);s.of();},16.0,-7.55);
  w.put('garden-path',s=>{s.of('plain');for(let i=0;i<17;i++)s.box(15.2+i*.92,.0045,-6.35+.06*sin(i*2),.80,.005,.62,[0x7d7f72,0x74776b,0x858575][i%3],0,.05*sin(i*3));for(let i=0;i<2;i++)s.box(26.6+.06*i,.0045,-7.20-i*.62,.90,.005,.52,[0x858575,0x74776b][i],0,.04*(i?-1:1));for(let i=0;i<5;i++)s.box(25.55+.05*sin(i*2),.0045,-5.5+i*1.05,.62,.005,.90,[0x74776b,0x858575,0x7d7f72][i%3],0,.05*sin(i*2));s.of();},0,0,0,{solid:false,name:'Seventh_Path_floor'});
  w.put('garden-lamp',s=>{s.of('metal');s.cylinder(0,1.15,0,.030,.040,2.30,0x3b4744);s.lathe(0,2.30,0,[[.05,0],[.19,.03],[.17,.09],[.05,.16],[0,.17]],0x3b4744,undefined,18);s.of('lamp');s.cylinder(0,2.285,0,.13,.13,.05,0xffdf9c,0,0,18);s.of();},26.5,-7.65);
  w.paper(board('自己的菜自己認','插了名牌才澆水。\n第七畦還沒有人來認。',INK),.86,.41,19.4,1.62,-8.165,0);
}

/** What answers in them (RoomMoments.js). */
export const seventhMoments=({piece,glow,lit,ramp,swell},S)=>({
  '7f_corridor'(w,m){
    const board=w.group.getObjectByName('Seventh_SlotBoard');if(!board)return;const leaf=piece(board,'slot-leaf',slotLeaf,.56,-.19,.028);
    m.add(board,{id:'NAME_SLOTS',label:'看看那排名牌套',long:7,hold:3,when:1.8,say:['一整排名牌套，都是空的。最後一格自己翻了面。','又翻了一面。背後有人用鉛筆寫：「幫我留一格。」'],sound:(s,p)=>S.pagesSound(s,p,1),play:t=>{leaf.rotation.y=P*(ramp(t,.4,1.5)-ramp(t,5.4,6.6));leaf.position.z=.028+.13*sin(P*(ramp(t,.4,1.5)-ramp(t,5.4,6.6)));}});
  },
  '7f_706'(w,m){
    const at=w.group.userData.curtain;if(!at)return;const cloth=piece(w.group,'bed-curtain',s=>{s.of('metal');s.box(0,2.24,.95,.028,.028,1.9,chrome);s.of('cloth');s.drape(0,2.19,.16,.62,.31,4,.050,0x9c8f74,1,H);s.of();},at[0],0,at[1]-.95),fold=piece(w.group,'curtain-fold',s=>{s.of('cloth');s.drape(0,2.19,0,1.0,.31,6,.050,0x9c8f74,1,H);s.of();},at[0],0,at[1]-.40);
    fold.scale.z=.35;m.add(cloth,{id:'NEW_CURTAIN',label:'拉一下隔簾',long:7,hold:3,when:1.8,say:['隔簾自己拉開一半。三張床都鋪好了，名牌套是空的。','又拉開一次。單子上寫：評鑑通過，才收人。'],sound:(s,p)=>S.slideSound(s,p,1.4),play:t=>{const k=swell(t,.2,1.7,5.0,6.6);fold.scale.z=.35+.75*k;fold.position.z=at[1]-.40+.22*k;}});
  },
  '7f_707'(w,m){
    const bed=w.group.getObjectByName('Seventh_NewBed_707');if(!bed)return;const film=piece(bed,'mattress-film',s=>{s.of('cloth');s.sheet(0,0,0,.70,1.10,0xd2dbd6,0,(x,z)=>.075*Math.exp(-(x*x*10+z*z*3))+.006*sin(z*21+x*13));s.of();},0,.705,.16);
    m.add(film,{id:'NEW_MATTRESS',label:'摸一下新床墊',long:7.2,hold:2.8,when:2.2,say:['床墊的膠膜還沒拆。中間陷下去一塊，又慢慢平了。','又陷了一次。名牌套是空的，還沒有人登記。'],sound:(s,p)=>S.slideSound(s,p,1.6),play:t=>{film.scale.y=1-1.55*swell(t,.4,2.0,3.6,6.4);}});
  },
  '7f_708'(w,m){
    const bell=w.group.getObjectByName('Seventh_BedBell');if(!bell)return;const lamp=glow(bell,'bed-bell-lamp',96,28,c=>{c.fillStyle='#ffb45e';c.fillRect(0,0,96,28);},.19,.055,0,.045,.034);
    m.add(bell,{id:'NEW_BELL',label:'按一下床鈴',long:6.6,hold:2.4,when:1.6,say:['線還沒有接，燈還是亮了一下。床頭沒有名字。','又亮了。照護站那邊，有人回了一聲。'],sound:(s,p)=>S.bellSound(s,p,1180,1.4),play:t=>lit(lamp,(t>.2&&t<.8||t>1.2?1:0)*(1-ramp(t,5.0,6.3)))});
  },
  '7f_709'(w,m){
    const rail=w.group.getObjectByName('Seventh_Hangers');if(!rail)return;const one=piece(rail,'loose-hanger',s=>hanger(s),.30,-.03,.16);
    m.add(rail,{id:'EMPTY_HANGERS',label:'看看那排衣架',long:7,hold:2.6,when:1.8,say:['三個衣架，一件衣服也沒有。最裡面那個自己晃了起來。','又晃了。數一數還是三個，都沒有名條。'],sound:(s,p)=>S.knockSound(s,p,[.3,.9,1.6],1400),play:t=>{one.rotation.x=.42*sin(t*6.2)*swell(t,.1,.5,2.2,6.4);}});
  },
  '7f_710'(w,m){
    const clock=w.group.getObjectByName('Seventh_NewClock');if(!clock)return;const hand=piece(clock,'second-hand',clockHand,0,0,.0535);
    m.add(clock,{id:'NEW_CLOCK',label:'看看牆上的新鐘',long:7,hold:3,when:2.2,say:['秒針走了三格，又退回去。新的鐘，還沒有人對時。','又退回去。鐘背後貼著一張紙：「先問名字，再掛牌。」'],sound:(s,p)=>S.knockSound(s,p,[.4,1.2,2.0,3.4],1900),play:t=>{hand.rotation.z=-.105*(ramp(t,.38,.46)+ramp(t,1.18,1.26)+ramp(t,1.98,2.06)-3*ramp(t,3.3,3.5));}});
  },
  '7f_702'(w,m){
    const stand=w.group.getObjectByName('Seventh_FrameStand');if(!stand)return;const frame=piece(stand,'photo-frame',s=>{s.of('wood');s.rounded(0,.135,0,.25,.27,.018,.006,0x76543b);s.of('plain');s.box(0,.135,.0095,.205,.225,.001,0xb8b08c);s.oval(-.045,.165,.0100,.028,.034,.002,0x4f4534);s.oval(.04,.155,.0100,.026,.032,.002,0x4f4534);s.box(-.045,.09,.0100,.07,.09,.001,0x5f6a63);s.box(.04,.085,.0100,.065,.085,.001,0x7a5a5f);s.box(0,.135,-.0095,.205,.225,.001,0xe2dcc6);for(let i=0;i<4;i++)s.box(0,.205-i*.040,-.0102,.13,.006,.0006,0x59503f);s.of();},0,.004,.02);
    m.add(frame,{id:'PHOTO_FRAME',label:'看看桌上的相框',long:7,hold:3,when:1.6,say:['相框自己倒下去。照片裡的每一個人，背面都寫了名字。','又倒了一次。背面最後一行空著，留給下一次來的人。'],sound:(s,p)=>S.knockSound(s,p,[.55],420),play:t=>{frame.rotation.x=H*.98*(ramp(t,.25,.6)-ramp(t,5.4,6.6));}});
  },
  '7f_rest'(w,m){
    const panel=w.group.getObjectByName('Seventh_CallPanel');if(!panel)return;const lamp=glow(panel,'bell-lamp',64,64,c=>{c.fillStyle='#ffb45e';c.fillRect(0,0,64,64);c.fillStyle='#ffe9c0';c.beginPath();c.arc(32,32,20,0,7);c.fill();},.126,.126,0,.08,.0345);
    m.add(panel,{id:'HOME_BELLS',label:'看看床鈴面板',long:7.4,hold:2.4,when:2.0,say:['704 的燈亮了，鈴響兩聲。那間的名牌，今天早上被收走了。','又亮了。值班本上寫著：「有人按鈴，過去沒有人。」'],sound:(s,p)=>{S.bellSound(s,p,1180,1);S.bellSound(s,{x:p.x,y:p.y,z:p.z+.4},1180,1.4);},play:t=>lit(lamp,(t>.1&&t<.9||t>1.3&&t<2.1||t>2.6?1:0)*(1-ramp(t,5.6,7)))});
  }
});
/** The book of those who stayed the night; it stands in the hall now. */
export const guestBookMoment=(w,m,{piece,ramp},S)=>{
    const stand=w.group.getObjectByName('Seventh_GuestBook');if(!stand)return;
    const hinge=piece(stand,'guest-hinge',s=>{s.of('plain');s.box(0,-.002,0,.002,.001,.002,cream);s.of();},0,1.002,.010);hinge.rotation.x=.30;const leaf=piece(hinge,'guest-leaf',bookLeaf,0,.002,0);
    m.add(stand,{id:'GUEST_BOOK',label:'翻翻留宿登記簿',long:8.4,hold:4,when:2.4,say:['簿子自己翻到最後一頁。最近一次有人留宿，是三年前。','又翻到那一頁。底下有鉛筆字：「她還在等。」'],sound:(s,p)=>S.pagesSound(s,p,3),play:t=>{leaf.rotation.z=P*.985*(ramp(t,.3,1.7)-ramp(t,6.2,7.9));}});
};
/** The one at the end of the garden. */
export const scarecrowMoment=(w,m,{ramp,swell},S)=>{
  const it=w.group.getObjectByName('Seventh_Scarecrow');if(!it)return;it.userData.moves=true;const rest=it.rotation.y;
  m.add(it,{id:'SCARECROW',label:'看看那個稻草人',long:9.2,hold:4,when:2.8,say:['稻草人自己轉了半圈，又轉回來。白袍是縫過的，名條沒有字。','又轉了半圈。它守著的那一畦，還沒有人來認。'],sound:(s,p)=>{S.slideSound(s,p,1.8);S.knockSound(s,p,[2.6],140);},play:t=>{it.rotation.y=rest+P*(ramp(t,.3,2.5)-ramp(t,6.4,8.8))+.03*sin(t*9)*swell(t,2.5,2.7,3.0,3.6);}});
};
