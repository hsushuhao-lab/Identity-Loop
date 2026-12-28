// Dispensary.js - second campus, fifth floor: the dispensary that was partitioned off the day room. One comes from the
// ward, sees the lit hatch straight ahead and rings; the door is round the corner, and another leads on to the
// ante-room of the isolation ward. Drawn into the day room's wing, in the places of the floor.
import * as THREE from 'three';
import * as K from './WingKit.js';
import {drugFridge} from './WardArchive.js';
import {aged,pen} from './FittedPieces.js';

const H=Math.PI/2,{printed,words}=K,{iron,steel,chrome,cream,white,oak,walnut,brass}=K.C,rnd=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
export const DISPENSARY=Object.freeze({rect:Object.freeze([84.22,-5.5,88.3,-1.75]),hatch:Object.freeze([84.98,87.36]),sill:1.0,slot:1.25,head:2.22,door:-2.95,bell:Object.freeze([86.98,1.045,-1.555])});

/** Medicine to the ceiling: brown bottles, white boxes, a drawer for every letter. */
const shelves=s=>{
  const w=2.2;s.of('wood');for(const x of [-w/2,0,w/2])s.box(x,1.06,0,.030,2.12,.34,x?walnut:oak);s.box(0,1.06,-.165,w,2.12,.012,0x4c5f58);s.box(0,2.13,0,w+.05,.03,.37,walnut);s.box(0,.04,.01,w,.08,.32,iron);
  for(const y of [.86,1.16,1.46,1.78])s.box(0,y,0,w-.02,.020,.32,oak);
  for(let r=0;r<3;r++)for(let i=0;i<8;i++){const x=-w/2+.14+i*.274,y=.20+r*.235;s.of('wood');s.box(x,y,.158,.258,.215,.020,0x8a6c4a);s.of('plain');s.box(x,y+.045,.170,.10,.040,.003,cream);s.of('metal');s.box(x,y-.035,.176,.022,.022,.020,brass);}
  for(const [r,y] of [.87,1.17,1.47,1.79].entries())for(let x=-w/2+.09,i=0;x<w/2-.07;i++){
    const k=rnd(r*31+i);if(Math.abs(x)<.055){x+=.06;continue;}
    if((r+Math.floor(i/5))%2){const h=.11+.07*rnd(i+r*7),b=.055+.03*k;s.of('plain');s.box(x+b/2,y+h/2,.03,b,h,.15,[0xd9d3bd,0xb9c8c4,0xcdb98a,0xc7a49a][Math.floor(k*4)]);s.box(x+b/2,y+h*.62,.106,b*.72,h*.26,.002,[0x8a3f35,0x35615c,0x34506a][i%3]);x+=b+.008;}
    else{s.of('paint');s.cylinder(x+.032,y+.055,.05,.030,.031,.11,k>.3?0x6a3a1c:0x3f5a50,0,0,8);s.of('plain');s.cylinder(x+.032,y+.130,.05,.015,.016,.044,k>.6?cream:0x2c3532,0,0,6);s.box(x+.032,y+.055,.0805,.036,.045,.002,cream);x+=.075;}
  }
  s.of();
};
/** The hatch: a board through the wall, and glass over it down to a hand's breadth. */
const hatch=s=>{
  const [a,b]=DISPENSARY.hatch,w=b-a,{sill,slot,head}=DISPENSARY;s.of('wood');s.rounded(0,sill+.022,.02,w+.10,.044,.62,.012,oak);for(const x of [-w/2+.03,-w/6,w/6,w/2-.03])s.box(x,(sill+head)/2,0,.05,head-sill,.10,walnut);s.box(0,slot,0,w,.05,.09,walnut);s.box(0,head-.025,0,w,.05,.10,walnut);
  // Under it, on the inside, the bench everything is counted on.
  s.box(0,.50,-.33,w-.04,.96,.44,0x5d6f66);for(let i=0;i<4;i++){const x=-w/2+(i+.5)*w/4;s.box(x,.52,-.556,w/4-.05,.80,.012,0x71857b);s.of('metal');s.cylinder(x+.18,.70,-.568,.011,.011,.020,chrome,H);s.of('wood');}s.of();
};
const bench=s=>{
  // Scales, a mortar, the tray with its spatula, bags in a row.
  s.of('metal');s.rounded(-.78,.025,0,.30,.05,.17,.010,0x7f7a5c);s.cylinder(-.78,.17,0,.007,.007,.26,brass);s.box(-.78,.295,0,.30,.010,.012,brass);for(const e of [-1,1]){s.tube([[-.78+e*.145,.29,0],[-.78+e*.145,.12,0]],.0018,brass,1);s.lathe(-.78+e*.145,.10,0,[[0,0],[.045,.006],[.056,.022],[.050,.022],[0,.010]],brass,undefined,18);}
  s.of('paint');s.lathe(-.38,0,.02,[[.040,0],[.045,.012],[.052,.03],[.075,.085],[.066,.085],[.040,.03]],0xe0dccb,undefined,22);s.tube([[-.38,.03,.02],[-.32,.16,.05]],.012,0xe0dccb,2);
  s.of('metal');s.box(0,.008,.01,.30,.012,.20,steel);s.box(.06,.018,.03,.17,.003,.022,chrome,0,.5);s.of('plain');for(let i=0;i<9;i++)s.cylinder(-.09+(i%3)*.03,.018,-.03+Math.floor(i/3)*.03,.007,.007,.006,i%4?white:0xc98a6a,0,0,8);
  for(let i=0;i<5;i++)s.box(.34+i*.085,.075,.02,.070,.15,.032,i===3?0xcdb98a:0xe2dcc8,.08);s.of();
};
const safe=s=>{s.of('paint');s.rounded(0,0,.11,.46,.44,.22,.014,0x48564f);s.box(0,0,.224,.38,.36,.010,0x566a62);s.of('metal');s.cylinder(-.10,.02,.236,.045,.045,.016,chrome,H);s.cylinder(.08,.02,.238,.030,.030,.022,iron,H);s.box(.08,.02,.254,.085,.014,.010,chrome);s.of('lamp');s.cylinder(.16,.15,.231,.008,.008,.004,0xd2472f,H);s.of();};
/** The bag that comes out by itself, and what is written on it: nothing where the name belongs. */
export const drugBag=s=>{s.of('plain');s.box(0,.055,0,.13,.11,.040,0xe6dfc9);s.box(0,.112,-.006,.13,.014,.030,0xd6cdb2,.3);s.box(0,.060,.0212,.105,.062,.001,0xf2eee0);s.box(0,.083,.0218,.105,.010,.001,0x35615c);for(const y of [.064,.050])s.box(-.018,y,.0218,.060,.004,.001,0x6d6a5c);s.of();};
export const bell=s=>{s.of('wood');s.rounded(0,.006,-.02,.26,.012,.19,.004,walnut);s.of('plain');s.box(0,.0125,.045,.20,.001,.035,0xe4dcc3);s.of('metal');s.lathe(0,.014,0,[[.042,0],[.041,.016],[.026,.034],[0,.040]],brass,undefined,24);s.cylinder(0,.060,0,.007,.007,.018,chrome,0,0,12);s.of();};

export function dispensary(w){
  const {rect:[x1,z1,x2,z2],hatch:[a,b],sill,slot,head,door}=DISPENSARY,mid=(a+b)/2,T=.16;
  // The wall to the ante-room stands already, with its door.
  w.wall(x2,z1,x2,z2,{gap:[door,1.14],kind:'wood'});w.wall(x1,z2,a,z2);w.wall(b,z2,x2+T/2,z2);w.window(a,z2,b,z2,{sill,head,tint:false});
  w.put('dispensary-hatch',hatch,mid,z2,0,{solid:false,name:'Wing_Hatch'});w.solid(mid,z2-.33,b-a,.46,1.02);
  const glass=Object.assign(w.materials.glass.clone(),{side:THREE.DoubleSide,transparent:true,opacity:.18,depthWrite:false}),pane=new THREE.Mesh(new THREE.PlaneGeometry(b-a,head-slot),glass);pane.position.set(mid,(slot+head)/2,z2);pane.name='WingPane';w.group.add(pane);
  w.put('dispensary-bench',bench,mid+.02,z2-.34,0,{y:sill+.044,solid:false,name:'Wing_DrugBench'});
  w.put('dispensary-shelves',shelves,84.42,-3.88,H,{name:'Wing_DrugShelves'});w.put('dispensary-cooler',drugFridge,87.52,-5.00,0,{name:'Wing_DrugFridge'});w.put('stool',K.stool,86.15,-3.05,0,{solid:false});
  w.put('dispensary-safe',safe,x2-T/2,-4.18,-H,{y:1.48,solid:false,name:'Wing_DrugSafe'});
  w.paper(words(560,170,c=>{c.fillStyle='#203b36';c.fillRect(0,0,560,170);c.strokeStyle='#b2a37c';c.lineWidth=4;c.strokeRect(8,8,544,154);c.fillStyle='#f0eacb';c.textAlign='center';c.font='bold 66px serif';c.fillText('配藥室',280,84);c.fillStyle='#ffe0a3';c.font='bold 32px sans-serif';c.fillText('領藥請按鈴　報全名',280,138,520);c.textAlign='left';},'#203b36'),1.30,.395,mid,2.62,z2+T/2+.006,0,{name:'Dispensary_Sign'});
  w.paper(printed(420,300,c=>{aged(c,420,300,'#e4dcc3');c.fillStyle='#7a2f24';c.fillRect(0,0,420,56);pen(c,'三讀五對',210,42,36,'#efe6cb',{align:'center',family:'serif'});['讀床號　讀藥名　讀姓名','沒有姓名的，不發','有人催，也不發'].forEach((t,i)=>pen(c,t,30,112+i*62,31,i===1?'#8a3a28':'#34403b',{family:'serif'}));}),.50,.357,84.60,1.62,z2-T/2-.008,Math.PI,{name:'Dispensary_Rule'});
}
