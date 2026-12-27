// WardPantry.js - east of the lifts on the ward floor, from the lift hall to the outer wall: where the meals come up,
// where the trays go back and are washed, and where whoever is on duty eats at night. One room; what is done where
// shows in the floor and in what stands there. The lift comes from the kitchen three floors down (ActivityRooms.js).
import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import {mealTray} from './ActivityKit.js';
import {rug,tiledWall} from './CareHomeKit.js';
import {bins} from './ClinicKit.js';
import {mug,papers,sofa} from './FinishPieces.js';
import {written,aged,pen} from './FittedPieces.js';
import {printed,face} from './LiftLanding.js';
import {riceCooker} from './SeventhDining.js';
import {board,loose,nightPane,paneFrame} from './UpperParts.js';
import {sign} from './WardArchive.js';
import * as K from './WingKit.js';

const H=Math.PI/2,P=Math.PI,{sin,cos}=Math,{words}=K;
const {iron,steel,chrome,cream,white,oak,walnut,brass,lip}=K.C;
const ink=0x27332f,DARK=0x23292a,LAMINATE=0xb3ab92;

// ---- the lift ------------------------------------------------------------------------------------------------
function elevator(s){
 s.box(0,1.32,0,2.84,2.64,.22,ink);
 for(const side of [-1,1]){
   s.box(side*.567,1.16,.115,1.116,2.32,.046,0x6b746b);
   s.box(side*1.24,1.21,.126,.167,2.42,.14,0x917656);
   s.box(side*.56,1.86,.144,.59,.49,.022,ink);
   for(let i=-2;i<=2;i++)s.box(side*.56+i*.11,1.86,.16,.012,.49,.015,0x949788);
   s.box(side*.567,.27,.15,1.116,.51,.018,0x44524d);
   for(let j=0;j<6;j++)s.box(side*.567,.135+j*.058,.164,.63,.018,.008,ink);
   s.box(0,1.13,.182+side*.009,2.32,.067,.016,0xbeac80,side*.23);
   for(const h of [.69,1.56,2.22])s.box(side*1.24,h,.206,.032,.032,.019,brass);
 }
 s.box(1.23,1.2,.223,.185,.449,.065,ink);
 s.ring(1.23,1.2,.268,.046,.012,brass);
 s.box(0,.024,.17,2.33,.048,.2,0x919688);
}

function serviceSeal(prop){
 const seal=printed(280,224,c=>{
   c.fillStyle='#d1b98c';c.fillRect(0,0,280,224);
   c.strokeStyle='#883e2a';c.lineWidth=3;c.strokeRect(9,9,262,206);
   c.textAlign='center';c.fillStyle='#853627';c.font='bold 48px serif';c.fillText('停 用',140,92);
   c.fillStyle='#433429';c.font='bold 26px serif';c.fillText('請搭客用電梯',140,152);
 });
 face(prop,seal,.42,.336,-.014,1.13,.201).rotation.z=-.066;
}

// ---- what stands here ----------------------------------------------------------------------------------------
/** A long table with a laminate top: a jar of chopsticks, a box of tissues, the sauces. */
const canteenTable=(w=3.2)=>s=>{
  s.of('plain');s.rounded(0,.735,0,w,.030,.82,.010,LAMINATE);s.of('metal');s.box(0,.735,0,w+.014,.018,.834,0x6d7a75);
  for(const x of [-w/2+.24,w/2-.24]){for(const z of [-.31,.31])s.cylinder(x,.36,z,.018,.018,.71,steel);s.box(x,.16,0,.024,.024,.62,steel);s.box(x,.70,0,.03,.03,.66,steel);}s.box(0,.16,0,w-.48,.022,.022,steel);
  s.of('paint');s.cylinder(-.12,.80,0,.036,.032,.10,0x7a3d3a);s.of('wood');for(let i=0;i<9;i++)s.cylinder(-.13+.0035*i,.885,.006*(i%3)-.006,.0028,.0028,.20,lip,.05*(i%3-1),.05*(i%4-1.5),4);
  s.of('plain');s.rounded(.10,.795,0,.22,.085,.12,.012,0x7f9a94);s.of('cloth');s.box(.10,.86,0,.09,.05,.006,white,.1);s.of('plain');for(const [x,c] of [[.30,0x5a2f22],[.37,0xb9a24a]]){s.cylinder(x,.795,.02,.026,.028,.09,c);s.cylinder(x,.848,.02,.012,.022,.03,cream);}s.of();
};
const canteenBench=s=>{s.of('wood');for(const z of [-.085,.085])s.rounded(0,.435,z,2.9,.030,.155,.010,0x7d5539);s.of('metal');for(const x of [-1.2,0,1.2]){for(const z of [-.12,.12])s.cylinder(x,.21,z,.013,.013,.42,steel);s.box(x,.41,0,.026,.022,.28,steel);}s.box(0,.14,0,2.4,.018,.018,steel);s.of();};
/** Clean, dry and counted: bowls, plates and beakers in rows, one beaker upside down on its own. */
const crockery=s=>{
  s.of('metal');for(const x of [-.60,.60])for(const z of [-.19,.19])s.box(x,.90,z,.030,1.80,.030,steel);for(const y of [.18,.62,1.06,1.50]){s.box(0,y,0,1.22,.020,.42,0x8d958e);for(const z of [-.205,.205])s.box(0,y+.020,z,1.22,.024,.008,steel);}
  s.of('paint');for(let i=0;i<5;i++)for(let k=0;k<4+(i*3)%4;k++)s.lathe(-.48+i*.235,1.07+k*.026,-.02,[[.045,0],[.095,.05],[.090,.05],[.04,.012]],0xc3c0b0,undefined,12);
  for(let i=0;i<4;i++)s.cylinder(-.44+i*.27,.63+.012*(6+i),0,.115,.115,.024*(6+i),i===2?0x9fae8c:0xc3c0b0,0,0,18);for(let i=0;i<13;i++){if(i===8)continue;s.cylinder(-.50+(i%7)*.165,1.555,-.10+.17*Math.floor(i/7),.034,.030,.09,0x9aa29b,0,0,10);}
  s.of('plain');for(let i=0;i<14;i++)s.box(-.28,.198+i*.015,0,.44,.011,.34,i%2?0x3f5750:0x4a655d);s.of('cloth');for(let i=0;i<4;i++)s.rounded(.30,.215+i*.05,0,.42,.044,.32,.014,i%2?0xb6baaa:0x9fae9c);s.of();
};
/** Drawers and doors under a top: the microwave oven, the hot water, cups on hooks for whoever has none. */
const nightBar=s=>{
  s.of('wood');s.box(0,.06,-.01,3.0,.12,.46,ink);s.box(0,.48,0,3.0,.74,.50,0x6f5b43);for(let i=0;i<5;i++){const x=-1.2+i*.6;s.rounded(x,.42,.255,.565,.56,.016,.006,0x836c4e);s.rounded(x,.785,.255,.565,.115,.016,.006,0x836c4e);s.of('metal');s.box(x,.785,.268,.12,.014,.014,brass);s.box(x+(i%2?-.22:.22),.58,.268,.014,.11,.014,brass);s.of('wood');}
  s.of('plain');s.rounded(0,.885,.01,3.06,.040,.55,.010,LAMINATE);
  // The oven: a door with a dark pane, a dial, a card with the minutes.
  s.of('paint');s.rounded(-1.05,1.055,-.02,.56,.31,.40,.018,0xaaa792);s.of('metal');s.box(-1.12,1.055,.184,.38,.25,.012,DARK);s.of('rubber');s.box(-1.13,1.055,.192,.30,.18,.004,0x101615);s.of('metal');s.box(-.952,1.055,.204,.016,.22,.022,chrome);s.cylinder(-.85,1.10,.188,.030,.032,.022,0x59554a,H);s.cylinder(-.85,1.01,.188,.020,.022,.018,0x59554a,H);
  // The urn, with a tap and a tray under it.
  s.lathe(-.28,.905,0,[[.13,0],[.145,.02],[.145,.34],[.13,.37],[.05,.395],[0,.40]],0x98a19b,undefined,26);s.of('rubber');s.cylinder(-.28,1.32,0,.022,.018,.03,DARK);s.of('metal');s.cylinder(-.28,1.00,.165,.014,.014,.06,chrome,H);s.box(-.28,1.035,.185,.016,.05,.012,0x7a3d31);s.box(-.28,.910,.20,.16,.008,.12,iron);
  s.of('plain');s.box(.16,.945,-.06,.26,.08,.17,0x4d6b58);for(let i=0;i<8;i++)s.box(.06+i*.028,.99,-.06,.004,.03,.12,cream,.08*(i%3-1));for(let i=0;i<4;i++)mug(s,.46+.13*(i%2)+.03*(i>1),.905,-.10+.16*Math.floor(i/2),[white,0x7a4d3f,0x9fae8c,0xb08a6a][i]);
  papers(s,.92,.906,.05,.3,4);s.of('paint');s.lathe(1.24,.905,-.02,[[.07,0],[.105,.02],[.115,.07],[.108,.07],[.09,.02],[0,.012]],0x6f8f97,undefined,20);for(const [x,z,c] of [[1.20,-.04,0xb0702c],[1.28,0,0x8d5a32],[1.23,.05,0xb8782f]]){s.of('leaf');s.oval(x,.975,z,.036,.034,.036,c);}
  // The rail with the hooks.
  s.of('wood');s.box(.10,1.62,-.236,1.7,.09,.022,walnut);for(let i=0;i<8;i++){const x=-.63+i*.21;s.of('metal');s.tube([[x,1.61,-.222],[x,1.595,-.18],[x,1.62,-.165]],.005,brass,5);if(i===6)continue;s.of('paint');const c=[white,0x7a4d3f,0x9fae8c,0x5f7a83,0xb09a62][i%5];s.lathe(x,1.485,-.165,[[.030,0],[.038,.006],[.040,.085],[.036,.085],[.033,.01]],c,undefined,14);s.ring(x,1.585,-.165,.020,.005,c,0,H,4);}s.of();
};
/** The counter where the supper is handed over: pots let into the top, bowls, trays, a ladle on its hook. Front to +Z. */
const servingCounter=s=>{
  s.of('metal');s.box(0,.46,0,2.7,.80,.60,0x7e8a84);s.box(0,.05,-.02,2.6,.10,.52,ink);s.rounded(0,.885,0,2.78,.045,.70,.010,chrome);for(let i=0;i<4;i++)s.box(-1.01+i*.675,.47,.304,.64,.70,.010,0x8d9892);
  for(let i=0;i<3;i++){const x=-.98+i*.56;s.ring(x,.912,-.03,.185,.014,steel,H);s.cylinder(x,.918,-.03,.180,.180,.012,0x3a4643,0,0,28);if(i===1){s.lathe(x,.925,-.03,[[.178,0],[.175,.01],[.10,.045],[.02,.055],[0,.055]],chrome,undefined,26);s.of('rubber');s.cylinder(x,1.0,-.03,.022,.018,.03,DARK);s.of('metal');}else{s.of('plain');s.cylinder(x,.924,-.03,.168,.168,.006,i?0xc9b98f:0x8a6a3f,0,0,26);s.of('metal');s.tube([[x+.05,.93,-.05],[x+.16,1.10,-.12],[x+.20,1.24,-.16]],.007,chrome,6);}}
  s.of('plain');for(let i=0;i<9;i++)s.box(.72+.004*(i%2),.915+i*.013,0,.44,.010,.34,i%2?0x3f5750:0x4a655d);s.of('paint');for(const [x,n] of [[1.14,7],[1.29,5]])for(let k=0;k<n;k++)s.lathe(x,.908+k*.022,-.14,[[.032,0],[.045,.01],[.066,.048],[.062,.048],[.04,.014]],0xc3c0b0,undefined,14);
  s.of('metal');for(const x of [-1.32,1.32])s.box(x,1.22,-.24,.030,.64,.030,steel);s.box(0,1.53,-.18,2.7,.022,.30,chrome);for(let i=0;i<3;i++){const x=-.98+i*.56;s.lathe(x,1.40,-.12,[[.03,.12],[.05,.10],[.11,0],[.105,0],[.045,.09]],0x5f7a73,undefined,14);s.of('lamp');s.oval(x,1.415,-.12,.045,.030,.045,0xd2a052);s.of('metal');}s.of();
};
/** Wire baskets with plates on edge, on the draining side of the sinks. */
const dishRacks=s=>{for(const [x,n] of [[-.34,9],[.30,7]]){s.of('metal');for(const z of [-.16,.16])s.box(x,.06,z,.54,.008,.008,chrome);for(const y of [.012,.11])for(const z of [-.19,.19])s.box(x,y,z,.56,.008,.008,chrome);for(const e of [-.28,.28])s.box(x+e,.06,0,.008,.10,.38,chrome);s.of('paint');for(let i=0;i<n;i++)s.cylinder(x-.22+i*.055,.115,0,.10,.10,.010,i%4===3?0x9fae8c:0xc3c0b0,0,H+.10,18);}s.of();};
/** Trays that have come back, stacked anyhow, with what was left on the topmost. */
const returned=s=>{s.of('plain');for(let i=0;i<6;i++)s.box(.012*(i%3-1),.008+i*.016,0,.44,.012,.34,0x3f5750,0,.03*(i%3-1));const from=s.mark();mealTray(s,true);s.turn(from,.02,.098,0,.1);s.of();};
const drains=s=>{s.of('metal');for(const [x,z] of [[-1.6,0],[1.6,.1]]){s.box(x,.006,z,.42,.008,.42,0x8d958e);for(let i=0;i<6;i++)s.box(x-.15+i*.06,.011,z,.022,.003,.36,0x1b201e);}s.of('rubber');for(const x of [-1.5,1.5]){s.box(x,.007,-.62,1.7,.012,.60,0x39423f);for(let i=0;i<13;i++)s.box(x-.78+i*.13,.014,-.62,.02,.003,.56,0x4a5552);}s.of();};
/** Where the washing and the cooking stop and one sits down: warmer tiles inside a brass line. */
const eatingFloor=(w,d)=>s=>{s.of('plain');s.box(0,.003,0,w,.006,d,0x9a8765);for(let i=0;i*.8<w;i++)for(let j=0;j*.8<d;j++)if((i+j)%2)s.box(-w/2+.4+i*.8-(i*.8+.8>w?(i*.8+.8-w)/2:0),.0065,-d/2+.4+j*.8-(j*.8+.8>d?(j*.8+.8-d)/2:0),Math.min(.8,w-i*.8),.001,Math.min(.8,d-j*.8),0x857252);s.of('metal');s.box(-w/2-.02,.005,0,.04,.010,d,brass);s.of();};
/** Enamel shade on a cord, low enough to see one's own plate by. */
const nightLamp=s=>{s.of('rubber');s.cylinder(0,2.86,0,.005,.005,.66,DARK);s.of('metal');s.cylinder(0,3.17,0,.05,.05,.03,0x5f7a73);s.of('paint');s.lathe(0,2.34,0,[[.205,0],[.200,.012],[.085,.10],[.035,.15],[.03,.20],[.012,.21]],0x4f6a62,undefined,24);s.of('lamp');s.oval(0,2.375,0,.055,.050,.055,0xffdf98);s.of();};
/** From the door to the tables, in the green of the meals. */
const leadingLine=s=>{s.of('plain');s.box(0,.004,0,9.3,.006,.08,0x456862);s.box(0,.004,.13,9.3,.006,.025,brass);for(const x of [-2.2,2.6])for(const e of [-1,1])s.box(x+.10,.005,e*.085,.28,.006,.05,0x456862,0,e*.68);s.of();};
/** Body of the fridge the staff share: seven suppers with a name on them, and one more. The door is a piece of its own (RoomMoments.js). */
const staffFridge=s=>{
  s.of('paint');for(const x of [-.40,.40])s.box(x,.80,-.02,.04,1.52,.60,0xb7b29d);for(const y of [.06,1.55])s.rounded(0,y,-.02,.84,.05,.60,.012,0xb7b29d);s.box(0,.80,-.305,.80,1.50,.03,0xb7b29d);s.of('plain');s.box(0,.80,-.286,.76,1.46,.006,0xd2d1c5);
  s.of('metal');for(const y of [.42,.78,1.14]){s.box(0,y,-.02,.75,.012,.52,chrome);s.box(0,y+.012,.24,.75,.020,.008,steel);}
  [[-.24,1.146],[.0,1.146],[.24,1.146],[-.22,.786],[.06,.786],[.27,.786],[-.18,.426],[.16,.426]].forEach(([x,y],i)=>{const c=[0x8aa196,0x7a4d3f,0x9aa79f,0x4d6b72,0xb09a62,0x8c8468,0x6f7a66,0x9b9484][i];s.of('metal');s.rounded(x,y+.045,.04,.20,.09,.28,.018,c);s.box(x,y+.092,.04,.205,.010,.285,steel);s.of('plain');s.box(x,y+.045,.182,.11,.045,.003,white);if(i!==7)for(let k=0;k<2;k++)s.box(x-.01,y+.053-k*.016,.184,.08-.02*k,.005,.001,0x4b4a40);});
  s.of('paint');s.lathe(-.28,.09,.0,[[.05,0],[.055,.01],[.055,.20],[.03,.25],[.028,.28]],0x5f7a57,undefined,14);s.lathe(-.14,.09,.02,[[.05,0],[.055,.01],[.055,.20],[.03,.25],[.028,.28]],0xc9c4ae,undefined,14);s.of('rubber');for(const x of [-.34,.34])s.box(x,.018,0,.06,.036,.5,DARK);s.of();
};

/** Its door, hung on the left; origin on the hinge, in the middle of its height. */
export const fridgeDoor=s=>{
  s.of('paint');s.rounded(.42,0,.025,.84,1.54,.05,.022,0xb7b29d);s.of('rubber');s.box(.42,0,-.003,.78,1.46,.012,0x4a5048);s.of('metal');s.tube([[.77,-.10,.05],[.77,-.08,.088],[.77,.16,.088],[.77,.18,.05]],.011,chrome,9,.2);for(const y of [-.70,.70])s.box(.02,y,.03,.05,.05,.056,steel);
  s.of('plain');for(const [i,[x,y,w,h,c]] of [[.30,.42,.17,.21,0xd8ccaa],[.50,.36,.10,.10,0xb09a62],[.24,.12,.10,.13,0x8aa196]].entries()){s.box(x,y,.0515,w,h,.002,c,.10*(i-1));for(let k=0;k<4-i;k++)s.box(x,y+h*(.22-.17*k),.0528,w*.7,.004,.001,0x59503f,.10*(i-1));s.oval(x,y+h*.44,.055,.011,.011,.006,[0x7a3d31,0x495f6b,DARK][i]);}s.of();
};

export function wardPantry(zone){
  addWing(zone,{id:'4f_pantry',name:'配膳室',rect:[8.41,2.11,31.39,10.69],shared:['north'],openings:[{axis:'z',at:8.1,center:5.25,width:1.3}],through:[4.5,2.2,8.3,9.8],
    sign:{title:'配膳室',subtitle:'夜班用餐區',width:1.36},dado:0x4f6b60,point:[9.9,1.7,5.25],cells:[[8.4,2,14,10.8],[14,2,19.2,10.8],[19.2,2,25,10.8],[25,2,31.5,10.8]],
    lamps:[{x:11.9,z:6.3,color:0xe3ead9,power:15,reach:9},{x:18.6,z:6.2,color:0xf0e2be,power:14,reach:8.5},{x:26.2,z:6.3,color:0xffdcaa,power:27,reach:11}],
    tubes:[[11.4,4.4],[11.4,8.2],[16.2,4.4],[16.2,8.2]],tubeColor:0xe9efe2,
    furnish(w){
      w.put('leading-line',leadingLine,14.1,5.25,0,{...loose,name:'Wing_LeadingLine_floor'});
      // The lift is where it was on every floor plan of the house. Nothing stands before its doors.
      const lift=w.put('goods-lift-4',elevator,9.91,10.55,P,{name:'Ward4B_lift'});serviceSeal(lift);sign(lift,'貨梯','停用',1.21,0,2.47,.141);
      // South wall: kept cold, washed, kept warm.
      w.put('fridge',K.fridge,12.15,10.33,P);w.put('sink-unit-18',s=>K.sinkUnit(s,1.8),13.75,10.38,P);w.put('kitchen-range',K.kitchenRange,15.95,10.24,P);w.put('stock-shelf-11',s=>K.stockShelf(s,1.1),17.75,10.40,P);
      w.put('steel-table-24',s=>K.steelTable(s,2.4,.8),14.2,7.65,0,{name:'Wing_PantryTable'});w.put('rice-cooker',riceCooker,13.35,7.60,0,{y:.885,solid:false});for(const x of [14.1,14.62,15.12])w.put('tray-named',s=>mealTray(s),x,7.65,0,{y:.885,solid:false});
      w.put('food-cart',s=>K.foodCart(s),11.7,7.7,-H,{name:'Wing_FoodCart',data:{id:'WING_4F_TRAYS',type:'archive_document',label:'看看餐車上的名條',documentTitle:'餐車上的名條',pages:[
        '每個餐盤前面夾一張名條，床號加姓名。一張一張數，三十二張。',
        '第三十三個夾子是空的。夾子很乾淨，沒有積灰，看得出來有人一直在擦它。']}});
      w.paper(words(420,300,c=>{
        c.fillStyle='#284640';c.fillRect(0,0,420,64);c.fillStyle='#efe6cb';c.font='bold 34px sans-serif';c.fillText('配膳核對',22,45,380);
        c.fillStyle='#3a3a30';c.font='25px sans-serif';c.fillText('床號、姓名、飲食別。',22,108,380);c.fillText('三樣都對才能送。',22,146,380);
      }),.70,.50,8.425,1.62,7.35,H);
      // North wall: what comes back is scraped, washed, dried and counted once more.
      w.put('tiled-60',s=>tiledWall(s,6.6,1.52),13.65,2.115,0,loose);w.put('drains',drains,13.6,3.55,0,{...loose,name:'Wing_Drains_floor'});
      w.put('steel-table-12',s=>K.steelTable(s,1.2,.6),11.05,2.48);w.put('returned',returned,11.05,2.48,.1,{y:.885,solid:false});w.put('sink-unit-20',s=>K.sinkUnit(s,2.0),12.75,2.40);w.put('steel-table-16',s=>K.steelTable(s,1.6,.6),14.62,2.48);w.put('dish-racks',dishRacks,14.62,2.46,0,{y:.885,solid:false});w.put('crockery',crockery,16.18,2.40,0,{name:'Wing_Crockery'});
      w.put('food-cart',s=>K.foodCart(s),9.55,2.62,H);w.put('bins-p',bins,17.40,2.42);
      const over=w.put('washing-sign',s=>s.box(0,0,0,1.72,.46,.05,ink),12.75,2.14,0,{...loose,y:2.52});sign(over,'餐具清洗間','餐盤請分類放',1.64,0,0,.030);
      // Handed over the counter, eaten under the lamps.
      w.put('serving',servingCounter,19.05,8.0,H,{name:'Wing_ServingCounter'});
      w.put('eating-floor',eatingFloor(11.55,8.5),25.58,6.40,0,{...loose,name:'Wing_EatingFloor_floor'});
      for(const [n,x] of [22.5,25.3].entries()){
        w.put('canteen-table',canteenTable(3.2),x,6.55,H,{name:'Wing_CanteenTable'});
        for(const e of [-1,1])if(!n)w.put('canteen-bench',canteenBench,x+e*.66,6.55+.12*e,H,{name:'Wing_CanteenBench'});
        else for(let i=0;i<4;i++)w.put('chair-'+0x6a4f3a,s=>K.chair(s,0x6a4f3a),x+e*(i===1&&e>0?1.0:.70),5.35+i*.8,-e*H,loose);
      }
      // Two have not come yet: one is known by name, before the other stands a card with nothing on it.
      w.put('tray-named',s=>mealTray(s),22.28,5.35,H,{y:.752,solid:false});w.put('tray-blank',s=>mealTray(s,false),25.52,7.75,-H,{y:.752,solid:false});
      for(const [x,z] of [[28.1,6.75],[28.1,9.05]]){w.put('canteen-table-s',canteenTable(1.3),x,z,0,{name:'Wing_CanteenTableSmall'});for(const [u,e] of [[-.28,-1],[.3,1]])w.put('chair-'+0x4f6a62,s=>K.chair(s,0x4f6a62),x+u,z+e*.68,e>0?P:0,loose);}
      for(const [x,z] of [[22.5,5.9],[25.3,7.2],[28.1,7.9],[29.6,4.35]])w.put('night-lamp',nightLamp,x,z,0,loose);
      w.put('night-bar',nightBar,21.75,2.40,0,{name:'Wing_NightBar'});w.put('staff-fridge',staffFridge,19.62,2.46,0,{name:'Wing_StaffFridge'});
      // The quiet end: a sofa between the window and the night.
      w.put('rug-eat',rug(2.5,2.3,0x4f5f55,0x8a7a58),29.75,4.35,0,{...loose,name:'Wing_Rug_floor'});w.put('sofa-eat',s=>sofa(s,3,0x5b4d3c),30.86,4.35,-H,{name:'Wing_NightSofa'});w.put('low-table',s=>{s.of('wood');s.rounded(0,.41,0,1.0,.035,.52,.012,oak);for(const x of [-.43,.43])for(const z of [-.20,.20])s.box(x,.20,z,.045,.40,.045,walnut);s.box(0,.14,0,.86,.018,.40,walnut);papers(s,-.2,.150,.02,.2,5);mug(s,.26,.428,.06,0x9fae8c);s.of('plain');s.box(-.16,.434,-.02,.28,.010,.21,0x8a8264,0,.25);s.of();},29.55,4.35,H);
      w.put('television',K.television,29.0,2.42,0);
      for(const [i,x] of [21.9,28.3].entries()){w.paper(nightPane(i*3+4),1.9,1.05,x,1.66,10.675,P,{name:'WingNightPane',glow:true});w.put('pane-frame-19',paneFrame(1.9,1.05,0x54473a),x,10.68,P,{...loose,y:1.66});}
      for(const [i,z] of [4.35,7.35].entries()){w.paper(nightPane(i*2+9),1.9,1.05,31.375,1.66,z,-H,{name:'WingNightPane',glow:true});w.put('pane-frame-19',paneFrame(1.9,1.05,0x54473a),31.38,z,-H,{...loose,y:1.66});}
      w.paper(written(560,400,(c,x,y)=>{aged(c,x,y,'#ddd3b0');c.fillStyle='#284640';c.fillRect(0,0,x,66);pen(c,'今晚留飯　請寫全名',280,47,34,'#efe6cb',{align:'center'});[['林','兩份'],['羅','一份'],['劉','一份'],['謝','一份'],['王','一份'],['護理站','一份'],['　','＿＿＿']].forEach(([a,b],i)=>{const u=44+(i%2)*260,v=122+Math.floor(i/2)*72;pen(c,a,u,v,32,'#3a2f22');pen(c,b,u+120,v,30,i===6?'#8d3b30':'#26332d');});}),.80,.57,19.62,1.98,2.125);
      w.paper(board('夜班用餐區','留一份給沒回來的人。\n碗自己洗。'),.80,.38,23.95,1.68,2.125);
      sign(w.group,'電梯廳・病房','出門右轉是病房大門',1.5,8.43,2.66,5.25,H);
    }});
}
