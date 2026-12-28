// SeventhWet.js - where the home washes: in the west the showers and beside them the bath with its hoist, in the north-east
// the toilets, five of them, every one wide enough for a wheelchair (three over against two, one door, to the hall), and
// next to them the laundry, which opens on the terrace where the sheets hang.
import {addWing} from '../world/shared/FloorWings.js';
import {aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import * as U from './UpperKit.js';
import * as E from './CareHomeKit.js';
import * as I from './IcuKit.js';
import {basin,bins} from './ClinicKit.js';
import {hamper} from './FifthPieces.js';
import {linens} from './FinishPieces.js';
import {ALL,board,loose,nightPane,paneFrame,plate} from './UpperParts.js';

const H=Math.PI/2,P=Math.PI,{words}=K,{sin,cos}=Math;
const {iron,steel,chrome,cream,white,rubber}=K.C;
const DADO=0x7a6248,DOOR=0x4a3528,INK='#5b4632',LOBBY=[-8,-.1,8,10],HALL=[-7.9,-12,6.9,0],CERAMIC=0xd3d6cf;

// ---- pieces -------------------------------------------------------------------------------------------------------
/** Pan, seat, cistern; a rail on the wall, one that folds down, a cord to pull and paper. Faces +Z, the wall behind it. */
const toiletPan=s=>{
  s.of('paint');s.lathe(0,0,.36,[[.13,0],[.15,.02],[.12,.10],[.13,.22],[.19,.36],[.205,.40],[.19,.415],[.0,.40]],CERAMIC,undefined,24);s.rounded(0,.24,.17,.24,.34,.26,.04,CERAMIC);s.rounded(0,.66,.095,.42,.40,.17,.025,CERAMIC);s.rounded(0,.875,.095,.45,.035,.19,.012,0xe0e2db);s.of('metal');s.cylinder(0,.898,.095,.026,.026,.012,chrome,0,0,16);
  s.of('plain');s.ring(0,.425,.37,.165,.030,0xe0e2db,H);s.block(0,.60,.21,.36,.40,.022,.03,0xe0e2db,-.12);
  s.of('metal');s.tube([[-.62,.74,.02],[-.62,.74,.10],[-.62,.74,.72],[-.62,.74,.74]],.017,chrome,8);s.tube([[.46,.76,.02],[.46,.78,.40],[.46,.74,.74],[.46,.60,.74],[.46,.58,.02]],.017,chrome,16);s.cylinder(-.62,.98,.40,.055,.055,.12,cream,0,H,16);s.box(-.62,1.05,.40,.05,.02,.13,steel);
  s.of('rubber');s.cylinder(.74,1.0,.03,.004,.004,1.5,0xa04a3c);s.oval(.74,.22,.03,.020,.035,.020,0xa04a3c);s.of('plain');s.rounded(.74,1.80,.015,.09,.12,.03,.008,cream);s.of();
};
/** A low basin one can roll under, a tall mirror tilted forwards. */
/** The same basin in a doctor's own bath. */
export const homeBasin=s=>lowBasin(s);
const lowBasin=s=>{s.of('paint');s.rounded(0,.76,.26,.58,.10,.50,.05,CERAMIC);s.of('plain');s.oval(0,.808,.28,.21,.02,.17,0x9aa7a3);s.of('metal');s.tube([[0,.81,.07],[0,.96,.08],[0,.98,.17],[0,.92,.23]],.013,chrome,10);s.tube([[.09,.83,.07],[.20,.86,.14]],.010,chrome,3);s.tube([[0,.70,.24],[0,.52,.24],[0,.46,.14],[0,.50,.02]],.018,steel,10,.3);s.block(0,1.52,.06,.56,.80,.022,.01,chrome,.09);s.of('lamp');s.block(0,1.52,.073,.51,.75,.004,.004,0x6f8783,.09);s.of();};
/** A tray to stand in, a mixer, a rose on a bar, a shelf for the soap. */
export const showerPlace=s=>{
  s.of('paint');s.rounded(0,.012,.72,1.52,.024,1.30,.010,0x9aa39d);s.of('metal');s.cylinder(0,.026,.72,.06,.06,.006,steel);s.tube([[-.26,.95,.03],[-.26,.95,.06],[-.26,2.05,.06],[-.26,2.05,.03]],.011,chrome,10,.2);s.cylinder(-.26,1.92,.15,.055,.030,.035,chrome,.45);s.tube([[-.26,1.86,.10],[-.40,1.45,.13],[-.30,1.05,.10],[-.10,1.08,.05]],.008,0x8f9a95,14);
  s.rounded(-.06,1.08,.05,.26,.06,.07,.02,chrome);for(const e of [-.17,.05]){s.cylinder(e,1.08,.09,.024,.024,.03,[0x47606a,0x8a4639][e<0?0:1],H,0,12);}s.tube([[.34,.80,.02],[.34,.80,.08],[.34,1.30,.08],[.34,1.30,.02]],.015,chrome,10,.2);s.box(.42,1.38,.06,.24,.012,.12,chrome);s.of('plain');s.cylinder(.37,1.45,.06,.024,.028,.13,0x8fae9c,0,0,10);s.rounded(.47,1.40,.06,.07,.025,.045,.010,cream);s.of();
};
/** A long bench of slats with hooks over it, somebody's towel on one. */
const changeBench=(w=2.2)=>s=>{s.of('wood');for(let i=0;i<3;i++)s.rounded(0,.44,-.12+i*.12,w,.028,.10,.008,0x8a6d4b);s.of('metal');for(const x of [-w/2+.2,w/2-.2]){s.box(x,.21,0,.04,.42,.30,steel);s.cylinder(x,.03,0,.03,.03,.34,rubber,H,0,10);}s.of('cloth');s.rounded(-w*.22,.50,0,.38,.10,.28,.03,0x8fa39a);s.rounded(w*.25,.485,.02,.32,.07,.26,.03,0xc6bfa4);s.of();};
export const towelRow=(w=1.8)=>s=>{s.of('wood');s.box(0,0,.012,w,.11,.024,DOOR);const n=Math.round(w/.3);for(let i=0;i<n;i++){const x=-w/2+.15+i*(w-.3)/(n-1);s.of('metal');s.tube([[x,.0,.02],[x,-.02,.08],[x,.03,.10]],.007,chrome,5);if(i%3!==1){s.of('cloth');s.drape(x,-.01,.075,.20,-.52-.08*(i%2),2,.018,[0x8fa39a,0xc6bfa4,0x9c8f74][i%3]);}}s.of();};
/** The laundry's heavy one, with a round door; and its double that blows hot. */
const dryer=s=>{s.of('paint');s.rounded(0,.95,0,.92,1.86,.84,.02,0x8f9a94);s.of('metal');s.box(0,.05,0,.90,.10,.80,iron);s.ring(0,.86,.425,.29,.030,chrome);s.of('plain');s.cylinder(0,.86,.424,.27,.27,.010,0x1b2422,H,0,26);s.of('metal');s.box(.33,.86,.45,.05,.12,.03,steel);s.rounded(0,1.62,.425,.80,.22,.012,.006,0x59645d);s.of('lamp');s.box(-.20,1.62,.434,.24,.09,.003,0x2b4a3c);s.of('metal');for(let i=0;i<3;i++)s.cylinder(.08+i*.13,1.62,.44,.030,.030,.02,[0x8a4639,0x7f8a85,0x7f8a85][i],H,0,14);for(let i=0;i<5;i++)s.box(0,1.30+i*.030,.425,.60,.010,.008,0x6d7871);s.of();};

// ---- west -----------------------------------------------------------------------------------------------------------
/** The bath is drawn where it used to be, by the room of the staff, and stands one room further back. */
export function bathRoom(zone){
  addWing(zone,{id:'7f_bath',name:'助浴間',shift:[0,-5.2],rect:[-14.2,-5.1,-8.11,-.02],shared:ALL,parent:'7f_day',through:[HALL,[-14.3,-21.7,-8,-10.4]],dado:null,casing:DOOR,
    openings:[{axis:'z',at:-8,center:-3.9,width:1.4,kind:'glass'}],sign:{title:'助浴間',width:1.4},point:[-9.4,1.7,-3.5],
    lamps:[{x:-11.4,z:-2.4,color:0xd6e6e2,power:14,reach:8}],borrow:['7f_quiet'],tubes:[[-11.4,-2.6]],
    furnish(w){
      w.put('tiled-4.8',s=>E.tiledWall(s,4.8),-14.195,-2.5,H,loose);w.put('tiled-6',s=>E.tiledWall(s,6.0),-11.16,-.025,P,loose);
      w.put('high-tub',E.highTub,-12.3,-1.75);w.put('curtain-bath',s=>K.curtain(s,1.1,2.6,0xa9b8b0),-12.1,-2.85,0,loose);
      w.put('shower-chair',E.showerChair,-9.3,-.72,P);w.put('curtain-shower',s=>K.curtain(s,.7,1.5,0xa9b8b0),-9.2,-1.42,P,loose);w.put('grab-rail',s=>E.grabRail(s,.7),-9.3,-.04,P,loose);w.put('shower-head',s=>{s.of('metal');s.tube([[0,1.05,.01],[0,1.06,.06],[.02,1.45,.05],[0,1.95,.03],[0,2.02,.12]],.010,0xa9b1ab,14);s.cylinder(0,2.0,.14,.05,.03,.03,0xa9b1ab,.4);for(const e of [-1,1])s.cylinder(e*.07,1.05,.04,.022,.022,.04,0xa9b1ab,H);s.of();},-8.8,-.04,P,loose);
      w.put('sink-unit-20',s=>K.sinkUnit(s,2.0),-11.1,-4.81);w.put('bath-mirror',s=>{s.of('metal');s.box(0,0,0,1.94,.66,.02,chrome);s.of('lamp');s.box(0,0,.012,1.88,.60,.004,0x6f8783);s.of();},-11.1,-5.08,0,{y:1.82,solid:false});w.put('towel-shelf',s=>K.stockShelf(s,1.5),-13.95,-4.05,H);w.put('bins',bins,-8.36,-2.2,-H);
      w.paper(board('先試水溫','手肘先放下去。\n問一聲：「水會不會燙？」'),.74,.35,-14.18,1.86,-1.75,H);
    }});
}
export function showerRoom(zone,mirror){
  const X=-12.10,stalls=[-21.6,-19.75,-17.9,-16.05,-14.2,-12.35];
  addWing(zone,{id:'7f_shower',name:'浴室',rect:[-14.2,-21.6,-8.11,-10.52],shared:ALL,parent:'7f_day',through:[HALL,[-14.3,-10.4,-8,-5.2]],dado:null,casing:DOOR,
    openings:[{axis:'z',at:-8,center:-11.2,width:1.2,kind:'glass'},{axis:'x',at:-10.41,center:-9.0,width:1.2,leaf:'slide',sign:{title:'浴室',width:1.35}}],sign:{title:'浴室',width:1.4},point:[-9.4,1.7,-11.4],
    lamps:[{x:-10.2,z:-14.4,color:0xdce6de,power:15,reach:9}],tubes:[[-10.1,-13.2],[-10.1,-16.6],[-10.1,-20.0]],cells:[[-14.3,-16.05,-8.1,-10.5],[-14.3,-21.7,-8.1,-16.05]],
    furnish(w){
      // Five places along the wall, a curtain before each: tiles, a tray, a rail, a stool for whoever cannot stand.
      w.put('tiled-9',s=>E.tiledWall(s,9.2,2.0),-14.195,-16.95,H,loose);
      stalls.forEach((z,i)=>{if(i)w.wall(-14.2,z,X,z,{tall:2.1,thick:.08});if(i>4)return;const mid=(z+stalls[i+1])/2;w.put('shower-place',showerPlace,-14.18,mid,H,loose);w.put('curtain-stall',s=>K.curtain(s,i===2?1.62:.62,1.76,0xa9b8b0),X+.02,mid,-H,loose);if(i!==3)w.put('shower-chair',E.showerChair,-13.35,mid+.35,H+.2*(i%3-1),loose);w.paper(...plate(String(i+1),.24,.12,INK),-14.172,2.12,mid,H,{name:'WingPaper'});});
      w.put('stall-rail',s=>{s.of('metal');s.box(0,2.24,0,9.25,.05,.05,chrome);s.of();},X,-16.975,H,loose);
      // Where one undresses: benches in the middle, hooks and lockers on the wall, the basins by the door.
      for(const z of [-19.6,-16.6])w.put('change-bench-7',changeBench(2.2),-10.15,z,H);w.put('towel-row',towelRow(1.8),-8.125,-17.2,-H,{y:1.62,solid:false});for(const z of [-20.65,-19.25])w.put('small-lockers',I.smallLockers,-8.36,z,-H);
      w.put('sink-unit-20',s=>K.sinkUnit(s,2.0),-8.41,-14.0,-H);w.paper(mirror(560,220),1.9,.62,-8.142,1.82,-14.0,-H,{name:'Upper_BathMirror'});w.put('mirror-frame-7',s=>{s.of('metal');s.box(0,0,0,1.98,.70,.016,chrome);s.of();},-8.122,-14.0,-H,{y:1.82,solid:false});
      w.put('hamper',hamper(0x5a6b74),-8.48,-15.45);w.put('towel-shelf',s=>K.stockShelf(s,1.5),-13.2,-10.80,P);w.put('bins',bins,-11.85,-10.74,P);
      w.paper(nightPane(9),1.3,1.0,-10.15,1.78,-21.585);w.put('pane-frame-13',paneFrame(1.3,1.0),-10.15,-21.59,0,{y:1.78,solid:false});
      w.paper(board('洗澡以前','先問要不要洗、誰來幫忙。\n名牌先拿下來，洗完再別上。',INK),.86,.41,-8.125,1.80,-12.55,-H);
    }});
}
// ---- north-east: three equal parts, this the first two -----------------------------------------------------------------
export function toilets(zone){
  const [x1,z1,x2,z2]=[7.11,-15.8,15.06,-8.4],FRONT=-13.30,BACK=-10.90,X=[x1,x1+2.65,x1+5.30,x2],MID=X.slice(0,3).map((x,i)=>(x+X[i+1])/2);
  addWing(zone,{id:'7f_wc',name:'無障礙廁所',rect:[x1,z1,x2,z2],shared:ALL,parent:'7f_day',through:HALL,dado:null,casing:DOOR,
    openings:[{axis:'z',at:7,center:-10.8,width:1.5,kind:'glass'}],sign:{title:'無障礙廁所',width:1.6},point:[8.6,1.7,-11.6],
    lamps:[{x:11.0,z:-12.1,color:0xdce6de,power:15,reach:9}],tubes:[[9.0,-12.1,true],[13.0,-12.1,true],...MID.map(x=>[x,-14.6,true]),...MID.slice(1).map(x=>[x,-9.6,true])],cells:[[7,-15.9,15.2,-12.1],[7,-12.1,15.2,-8.3]],
    furnish(w){
      // Three along the far wall, two over against them; between them room to turn. Each has a wide door of its own that
      // runs into the wall: whoever comes in a wheelchair has no leaf in the way.
      for(const x of X.slice(1,3)){w.wall(x,z1,x,FRONT,{thick:.10});w.wall(x,BACK,x,z2,{thick:.10});}
      MID.forEach((x,i)=>{w.wall(X[i],FRONT,X[i+1],FRONT,{gap:[x+.50,1.25],kind:'wood',leaf:'slide',thick:.12});if(i)w.wall(X[i],BACK,X[i+1],BACK,{gap:[x-.50,1.25],kind:'wood',leaf:'slide',thick:.12});});
      const fit=(x,z,yaw,n)=>{const f=yaw?-1:1;w.put('toilet-pan',toiletPan,x-.30*f,z+.02*f,yaw);w.put('low-basin',lowBasin,x+.85*f,z+.02*f,yaw,{solid:true});w.put('tiled-25',s=>E.tiledWall(s,2.5),x,z+.005*f,yaw,loose);w.paper(...plate('♿ '+n,.36,.16,INK),x-.45*f,1.72,(yaw?BACK:FRONT)+(yaw?-.066:.066),yaw?P:0,{name:'WingPaper'});};
      MID.forEach((x,i)=>fit(x,z1,0,i+1));MID.slice(1).forEach((x,i)=>fit(x,z2,P,i+4));
      for(const x of [7.95,8.95])w.put('basin',basin,x,z2-.27,P);w.put('mirror-basin',s=>{s.of('metal');s.box(0,0,0,1.70,.70,.02,chrome);s.of('lamp');s.box(0,0,.012,1.64,.64,.004,0x6f8783);s.of();},8.45,z2-.02,P,{y:1.62,solid:false});w.put('bins',bins,9.45,-10.35,-H);
      w.put('call-lamp-box',s=>{s.of('metal');s.rounded(0,0,0,.46,.20,.07,.012,iron);for(let i=0;i<5;i++){s.of('plain');s.box(-.17+i*.085,.02,.036,.062,.085,.004,0x5a2a22);s.of('metal');s.cylinder(-.17+i*.085,-.062,.038,.010,.010,.010,cream,H,0,10);}s.of();},9.735,-9.75,-H,{y:1.72,solid:false,name:'Seventh_CallLamps'});
      for(const [x,z,l,yaw] of [[14.97,-12.1,1.8,-H]])w.put('hand-rail-'+l,s=>E.handRail(s,l),x,z,yaw,loose);
      w.paper(board('需要幫忙，拉紅繩','有人會來，請不要鎖門。',INK),.86,.41,7.125,1.76,-9.35,H);
    }});
}
export function laundryRoom(zone){
  addWing(zone,{id:'7f_laundry',name:'洗衣間',rect:[15.28,-15.8,23.23,-8.4],shared:ALL,parent:'7f_terrace',through:[7,-8.3,31.5,0],dado:0x5f6a60,casing:DOOR,
    openings:[{axis:'x',at:-8.29,center:17.4,width:1.5,kind:'iron'},{axis:'x',at:-8.29,center:21.4,width:1.3,kind:'iron',sign:{title:'洗衣間',width:1.4}}],sign:{title:'洗衣間',width:1.4},point:[18.8,1.7,-9.6],
    lamps:[{x:19.2,z:-12.0,color:0xe6e4cc,power:16,reach:9.5}],borrow:['7f_corridor#1'],tubes:[[17.4,-11.6],[21.2,-11.6],[19.2,-14.4,true]],cells:[[15.2,-15.9,19.25,-8.3],[19.25,-15.9,23.3,-8.3]],
    furnish(w){
      for(const x of [16.0,17.2,18.4])w.put('washer',K.washer,x,-15.28);for(const x of [19.75,20.85])w.put('dryer-7',dryer,x,-15.34);
      w.put('folding-table',s=>K.foldingTable(s),19.2,-12.55);w.put('linen-stack',U.linenStack,18.6,-12.55,.08,{y:.9,solid:false});w.put('linen-cart',s=>K.linenCart(s),20.95,-13.75,H);w.put('coat-rail-6',s=>K.coatRail(s,6),22.15,-14.55,H);
      // Whoever mends sits by the wall: the machine, a chair, what still has to have a name sewn in.
      w.put('sewing-machine',E.sewingMachine,22.88,-11.6,-H);w.put('home-chair-1',E.homeChair(0x7a5f42),22.2,-11.6,H,loose);w.put('laundry-basket',s=>{s.of('plain');s.lathe(0,0,0,[[.20,0],[.26,.34],[.27,.35],[.25,.34]],0x8a6d4b,undefined,18);linens(s,0,.24,0,.34,.32,3,4);s.of();},22.85,-10.45);
      w.put('linen-shelf-7',s=>{s.of('wood');for(const x of [-.88,.88])s.box(x,.95,0,.03,1.9,.42,0x84673f);for(let j=0;j<4;j++){s.of('wood');s.box(0,.14+j*.52,0,1.76,.024,.42,0x8d7146);if(j<4)for(let i=0;i<4;i++)linens(s,-.66+i*.44,.152+j*.52,0,.38,.36,2+(i+j)%3,i+j*4);}s.of();},15.50,-11.1,H);
      w.paper(words(520,300,c=>{aged(c,520,300,'#d8cda8');c.fillStyle='#5b4632';c.fillRect(0,0,520,62);pen(c,'衣服要縫名條',260,44,34,'#efe6cb',{align:'center'});['縫在領口，一件一條。','沒有名條的，不洗。','不知道是誰的，問涂奶奶。'].forEach((t,i)=>pen(c,t,34,116+i*62,29,'#3a2f22'));}),.86,.50,23.215,1.76,-12.75,-H);
    }});
}

/** What answers in them (RoomMoments.js). */
export const wetMoments=({piece,glow,lit,ramp,swell},S)=>({
  '7f_shower'(w,m){
    const glass=w.group.getObjectByName('Upper_BathMirror');if(!glass)return;
    const fog=glow(glass,'mirror-fog',256,96,c=>{const g=c.createRadialGradient(128,48,6,128,48,120);g?.addColorStop?.(0,'rgba(206,218,212,.86)');g?.addColorStop?.(1,'rgba(206,218,212,.35)');c.fillStyle=g||'#ced9d4';c.fillRect(0,0,256,96);c.strokeStyle='#3a4a4a';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(98,28);c.lineTo(150,26);c.moveTo(124,14);c.lineTo(122,62);c.moveTo(100,52);c.lineTo(136,49);c.stroke();},1.84,.58,0,0,.004);
    m.add(glass,{id:'SHOWER_MIRROR',label:'看看起霧的鏡子',long:7.4,hold:3.2,when:2.6,say:['鏡子起了霧，有人用手指寫了一個字，還沒寫完。','霧又起來了。這一次，寫的還是那半個姓。'],sound:(s,p)=>S.waterSound(s,p),play:t=>lit(fog,.92*swell(t,.3,2.4,5.2,7.1))});
  },
  '7f_wc'(w,m){
    const box=w.group.getObjectByName('Seventh_CallLamps');if(!box)return;const lamp=glow(box,'wc-call',64,96,c=>{c.fillStyle='#ff5a3c';c.fillRect(0,0,64,96);c.fillStyle='#ffd0b8';c.beginPath();c.arc(32,48,18,0,7);c.fill();},.062,.085,.085,.02,.0395);
    m.add(box,{id:'WC_CALL',label:'看看求助燈',long:7,hold:2.8,when:1.8,say:['第四間的燈亮了。門沒有鎖，裡面沒有人。','又亮了。紅繩還在晃，像有人剛放手。'],sound:(s,p)=>S.bellSound(s,p,980,2),play:t=>lit(lamp,(t>.1&&t<.5||t>.9&&t<1.3||t>1.7?1:0)*(1-ramp(t,5.6,6.8)))});
  }
});
