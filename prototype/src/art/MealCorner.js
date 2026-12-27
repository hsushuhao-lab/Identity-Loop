// MealCorner.js - 5F of the second campus, behind the day room: where the trays of the ward are kept warm and washed up.
import {addWing} from '../world/shared/FloorWings.js';
import * as K from './WingKit.js';
import {mealTray} from './ActivityKit.js';
import {nightWindow} from './WingWindows.js';
import {linens,mug,rnd} from './FinishPieces.js';

const H=Math.PI/2,P=Math.PI,{C,words}=K,loose={solid:false};
/** A steam cabinet: three drawers of trays behind one door with a pane, a gauge, a pipe to the wall. */
const steamCabinet=s=>{
  s.of('metal');s.rounded(0,.90,0,.92,1.50,.62,.02,C.chrome);for(const x of [-.38,.38])for(const z of [-.24,.24])s.cylinder(x,.075,z,.024,.020,.15,C.iron);
  s.rounded(0,.92,.318,.84,1.30,.026,.012,C.steel);s.of('rubber');s.box(0,1.00,.332,.50,.72,.006,0x15191a);s.of('metal');for(const e of [-1,1]){s.box(e*.265,1.00,.336,.030,.78,.010,C.chrome);s.box(0,1.00+e*.375,.336,.56,.030,.010,C.chrome);}
  s.tube([[.36,.72,.33],[.36,.74,.385],[.36,1.22,.385],[.36,1.24,.33]],.014,C.iron,9,.2);for(const y of [.42,1.45])s.box(-.42,y,.334,.05,.09,.020,C.iron);
  s.cylinder(-.26,1.575,.322,.055,.055,.03,C.brass,H,0,20);s.of('plain');s.cylinder(-.26,1.575,.339,.046,.046,.004,C.white,H,0,20);s.box(-.26,1.587,.342,.005,.036,.001,C.red,-.5);s.box(.10,1.575,.3325,.28,.055,.003,0x33454d);
  s.of('metal');s.tube([[.30,1.64,-.10],[.30,2.05,-.10],[.30,2.12,-.24],[.30,2.12,-.31]],.022,0x9c6a45,10);s.cylinder(.30,1.85,-.10,.036,.036,.05,C.brass,0,0,12);s.tube([[.30,1.85,-.10],[.37,1.85,-.06]],.008,C.red,2);s.of();
};
/** Plates, bowls and lids drying on end, and the cloths of the day over the rail. */
const plateRack=s=>{
  s.of('metal');for(const x of [-.62,.62])for(const z of [-.18,.18])s.box(x,.90,z,.026,1.80,.026,C.chrome);
  for(let j=0;j<4;j++){
    const y=.24+j*.46;s.of('metal');s.box(0,y,0,1.26,.016,.38,C.steel);s.tube([[-.62,y+.07,.19],[.62,y+.07,.19]],.005,C.chrome,1);
    for(let i=0;i<9;i++){if(rnd(j*9+i)<.14)continue;const x=-.52+i*.13;s.of('paint');if(j===3)s.lathe(x,y+.008,0,[[.03,0],[.050,.03],[.056,.058],[.050,.055],[0,.012]],i%4?0xc3c0b0:0x8aa196,undefined,14);else if(j===1)s.cylinder(x,y+.115,0,.105,.105,.014,i%3?0xc3c0b0:0xa9b3a5,.10,H+.12,20);else{s.of('metal');s.cylinder(x,y+.045,-.02,.048,.042,.08,0x9aa29b,0,0,14);}}
  }
  s.of('cloth');for(const [x,c] of [[-.34,0xa9a48f],[-.05,0x8ea59b],[.30,0xa9a48f]])s.drape(x,1.50,.205,.22,1.12+.1*Math.abs(x),2,.010,c);s.of();
};
/** The table in the middle: trays that came back, trays that never went. */
const trayTable=s=>{
  K.steelTable(s,1.7,.84,.82);let m=s.mark();mealTray(s);s.turn(m,-.48,.832,-.02,.06);m=s.mark();mealTray(s);s.turn(m,.06,.832,.05,-.05);
  s.of('metal');s.lathe(.58,.832,-.14,[[0,0],[.13,0],[.14,.02],[.14,.19],[.13,.20],[.12,.19],[.12,.02],[0,.02]],C.chrome,undefined,26);s.cylinder(.58,.995,-.14,.120,.120,.008,0x8f8a72,0,0,22);s.tube([[.54,1.0,-.18],[.66,1.10,-.06],[.72,1.16,-.02]],.008,C.steel,5);
  mug(s,.60,.832,.22,0x6b8a86);mug(s,.72,.832,.18,C.white);s.of();
};
const waterBoiler=s=>{
  s.of('paint');s.rounded(0,.40,0,.52,.80,.46,.014,C.enamel);s.of('metal');s.rounded(0,.825,0,.58,.04,.52,.010,C.steel);s.cylinder(0,1.12,-.02,.17,.17,.54,C.chrome,0,0,26);s.lathe(0,1.39,-.02,[[.175,0],[.16,.04],[.05,.075],[.02,.09],[0,.092]],C.steel,undefined,26);
  s.tube([[0,.95,.15],[0,.95,.22],[0,.92,.24]],.013,C.brass,5);s.box(0,.985,.205,.018,.04,.018,C.red);s.tube([[.12,.96,.125],[.12,1.30,.125]],.007,0xb9cfd0,2);s.box(0,.852,.18,.22,.012,.12,C.iron);s.of();
};
export function mealCorner(zone){
  addWing(zone,{id:'s5_meals',name:'配膳角',parent:'s5_dayroom',rect:[86.11,2.0,92.69,9.88],shared:['north','west'],openings:[{axis:'x',at:1.89,center:89.4,width:1.3}],
    sign:{title:'配膳角',width:1.35},dado:0x6a7350,point:[89.4,1.7,3.3],tubes:[[89.4,5.4]],lamps:[{x:89.4,z:5.7,y:2.7,color:0xf0dfb6,power:14,reach:8.5}],
    furnish(w){
      w.put('steam-cabinet',steamCabinet,92.37,4.55,-H);w.put('sink-unit-2',s=>K.sinkUnit(s,1.6),92.42,6.45,-H);w.put('water-boiler',waterBoiler,92.42,8.35,-H);
      w.put('fridge',K.fridge,86.80,9.54,P);nightWindow(w,1.75,1.05,90.6,9.855,P,31,true);w.put('bin',K.binSmall,91.75,9.55);
      w.put('plate-rack',plateRack,86.35,7.55,H);w.put('food-cart',s=>K.foodCart(s),86.60,3.05,H);
      w.put('tray-table',trayTable,89.35,6.55);w.put('stool',K.stool,88.85,7.45,0);w.put('stool',K.stool,89.75,5.65,0);
      w.paper(words(440,330,c=>{
        c.fillStyle='#204d37';c.fillRect(0,0,440,60);c.fillStyle='#ece4c6';c.font='bold 34px serif';c.fillText('夜間留餐',22,43);c.font='28px cursive';
        [['504A　許阿福','軟・吃完了'],['507　　空','退'],['值班醫師','留一份']].forEach(([a,b],i)=>{c.fillStyle='#39443f';c.fillText(a,22,116+i*58,230);c.fillStyle=i===2?'#8a3222':'#5f5a49';c.fillText(b,270,116+i*58,160);c.strokeStyle='#a99a78';c.beginPath();c.moveTo(18,130+i*58);c.lineTo(422,130+i*58);c.stroke();});
      }),.62,.465,91.05,1.62,2.02,0,{name:'Wing_MealSlip',data:{id:'WING_S5_MEALS',type:'archive_document',label:'看看留餐單',documentTitle:'五樓配膳角　／　夜間留餐',pages:[
        '「504A，許阿福。軟食，吃完了。」後面有人加了一句：「他說今天沒有要出門。」',
        '最後一行：「值班醫師，留一份。」沒有寫是哪一位。\n\n飯在蒸飯箱裡，從晚餐熱到現在，沒有人來拿。']}});
      w.paper(words(420,150,c=>{c.fillStyle='#284640';c.font='bold 36px serif';c.fillText('收餐車　推回電梯廳',22,62,380);c.fillStyle='#5f5a49';c.font='27px sans-serif';c.fillText('名條先拿下來。',22,112);}),.48,.17,86.135,1.95,3.05,H);
    }});
}
export const mealMoments=({piece,glow,lit,swell},S)=>({
  's5_meals'(w,m){
    const x=92.014,z=4.55,door=piece(w.group,'steam-pane',s=>{s.of('metal');for(const e of [-1,1]){s.box(e*.255,0,0,.022,.76,.012,0xb9c0b9);s.box(0,e*.37,0,.53,.022,.012,0xb9c0b9);}s.of();},x-.012,1.0,z,-H),knob=piece(w.group,'steam-latch',s=>{s.of('metal');s.rounded(0,0,0,.05,.13,.03,.008,0x2b3230);s.box(0,.045,.03,.03,.03,.05,0x9c8450);s.of();},x-.02,1.06,z+.31,-H);
    const inside=glow(w.group,'steam-inside',200,288,c=>{const g=c.createLinearGradient(0,0,0,288);g?.addColorStop?.(0,'#f2d79a');g?.addColorStop?.(1,'#7d5a2c');c.fillStyle=g||'#d0a860';c.fillRect(0,0,200,288);c.fillStyle='#3d2c18';for(const y of [84,176,262])c.fillRect(0,y,200,7);c.fillStyle='#8f9790';c.fillRect(52,126,96,50);c.fillStyle='#b9c0b6';c.fillRect(46,118,108,12);c.fillStyle='#efe8d0';c.fillRect(74,140,52,26);c.fillStyle='#8a3222';c.font='bold 17px serif';c.fillText('值班',82,159);},.485,.70,x-.0085,1.00,z,-H);
    m.add(door,{id:'MEAL_STEAMER',label:'開蒸飯箱看看',long:6,hold:3,when:1.4,say:['一股熱氣。裡面只有一個便當，名條上只有職稱，沒有姓名。','還是熱的。水是剛加的，加的人沒有留下來。'],
      sound:(s,p)=>{S.clickSound(s,p);S.spraySound(s,p,2.4);},play:t=>{knob.rotation.z=-.9*swell(t,.05,.4,5.2,5.8);lit(inside,swell(t,.4,1.1,5,5.8));}});
  }
});
