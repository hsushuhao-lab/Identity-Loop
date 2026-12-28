import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {trough} from './Greenery.js';
import {T,carton,clipboard,coatHung,door,linens,mug,papers,seating,sofa} from './FinishPieces.js';

// What stands in the middle of each lift hall, in the hall's own coordinates:
// the lift is at +Z, the way out at -Z. The way between the pillars stays clear.
const {oak,steel,iron,linen}=T,edge=0x927150,ivory=0xcdc8b6,teal=0x3f625b,red=0x7a3d31;
const first={pillar:0x5b7d75,seam:0x45645e,rug:0x34473f,hide:0x5b5d49},second={pillar:0x7d5a4d,seam:0x644539,rug:0x573a32,hide:0x6b4536};

export function pillar(s,p){
  s.rounded(0,1.6,0,.54,3.2,.54,.05,0xc9c1a8);s.rounded(0,.62,0,.60,1.24,.60,.05,p.pillar);
  for(let i=1;i<5;i++)s.box(0,i*.25,0,.606,.008,.606,p.seam);
  for(const a of [-.15,.15]){s.box(a,.62,0,.007,1.22,.606,p.seam);s.box(0,.62,a,.606,1.22,.007,p.seam);}
  s.box(0,.07,0,.64,.14,.64,iron);s.box(0,1.26,0,.63,.045,.63,edge);s.box(0,3.12,0,.72,.16,.72,ivory);
}
function lounge(s,p){
  s.of('cloth');s.box(0,.006,0,3.0,.01,2.3,p.rug);for(const z of [-1.08,1.08])s.box(0,.012,z,2.9,.004,.05,0x8a7a58);for(const x of [-1.45,1.45])s.box(x,.012,0,.05,.004,2.2,0x8a7a58);s.of();
  // The long sofa along the back, the short one along the side; drawn once, turned here.
  const placed=(n,x,z,turn,seat)=>sofa({...s,...Object.fromEntries(['box','rounded','cylinder','oval','tube'].map(k=>[k,(...a)=>turned[k](a,x,z,turn,s)]))},n,p.hide,seat);
  placed(3,.1,-.70,0);placed(2,-1.10,.42,1,.55);
  s.of('wood');s.rounded(.35,.38,.42,1.0,.045,.62,.02,oak);s.box(.35,.13,.42,.86,.02,.48,oak);
  for(const x of [-.06,.76])for(const z of [.18,.66])s.tube([[x,.36,z],[x,.0,z]],.022,0x4a3528,1);
  papers(s,.12,.404,.40,.3,2);papers(s,.40,.404,.50,-.5,3);mug(s,.72,.403,.30);
  s.of('paint');for(let i=0;i<3;i++)s.box(.30+i*.012,.15+i*.012,.42,.22,.012,.28,[0x5a3b35,0x42565e,0x6f6644][i],0,i*.12);
  s.of('metal');s.cylinder(1.28,.02,-.78,.16,.18,.035,iron);s.cylinder(1.28,.76,-.78,.013,.013,1.46,0x9c8450);s.tube([[1.28,.04,-.78],[1.42,.012,-.9],[1.5,.012,-1.1]],.005,iron,5);s.of();
}
// The shapes of a sofa, put somewhere else in the group. turn: a quarter to the left.
const turned={
  move:(x,z,cx,cz,t)=>t?[cx+z,cz-x]:[cx+x,cz+z],
  box([x,y,z,w,h,d,c,rz=0,ry=0],cx,cz,t,s){const [a,b]=this.move(x,z,cx,cz,t);s.box(a,y,b,t?d:w,h,t?w:d,c,rz,ry);},
  rounded([x,y,z,w,h,d,r,c,rx=0,wear],cx,cz,t,s){const [a,b]=this.move(x,z,cx,cz,t);if(t)s.block(a,y,b,w,h,d,r,c,rx,Math.PI/2,wear);else s.rounded(a,y,b,w,h,d,r,c,rx,wear);},
  cylinder([x,y,z,...rest],cx,cz,t,s){const [a,b]=this.move(x,z,cx,cz,t);s.cylinder(a,y,b,...rest);},
  oval([x,y,z,rx,ry,rz,c],cx,cz,t,s){const [a,b]=this.move(x,z,cx,cz,t);s.oval(a,y,b,t?rz:rx,ry,t?rx:rz,c);},
  tube([points,...rest],cx,cz,t,s){s.tube(points.map(([x,y,z])=>{const [a,b]=this.move(x,z,cx,cz,t);return [a,y,b];}),...rest);}
};
export function planted(s,p){
  s.rounded(0,.32,0,2.5,.64,.46,.04,p.pillar);s.box(0,.655,0,2.42,.03,.38,0x3a2d22);s.box(0,.05,0,2.54,.1,.5,iron);
  for(const side of [-1,1]){
    s.of('metal');for(const x of [-.95,0,.95])s.tube([[x,.40,side*.30],[x,.05,side*.32],[x,.012,side*.50],[x,.05,side*.70],[x,.40,side*.72]],.014,iron,9,.25);
    s.of('wood');for(let i=0;i<4;i++)s.rounded(0,.425,side*(.335+i*.123),2.42,.035,.112,.012,oak);
    s.of('metal');for(const x of [-.95,0,.95])for(let i=0;i<4;i++)s.oval(x,.444,side*(.335+i*.123),.008,.003,.008,steel);s.of();
  }
}
function gurneys(s){
  for(const [x,z,k] of [[-.62,0,0],[.62,.18,1]]){
    s.of('metal');
    for(const dx of [-.27,.27]){
      for(const dz of [-.78,.78]){s.of('rubber');s.cylinder(x+dx,.075,z+dz,.075,.075,.026,0x1b201e,0,Math.PI/2,14);s.of('metal');s.box(x+dx,.12,z+dz,.05,.09,.035,steel);s.cylinder(x+dx,.20,z+dz,.013,.013,.08,steel);}
      s.tube([[x+dx,.24,z-.80],[x+dx,.24,z+.80]],.014,steel,1);s.tube([[x+dx,.25,z-.55],[x+dx,.60,z+.35]],.014,steel,1);s.tube([[x+dx,.25,z+.55],[x+dx,.60,z-.35]],.014,steel,1);
      // rails, one let down
      const up=!(k&&dx>0),top=up?.96:.62,rx=x+Math.sign(dx)*.365;
      s.tube([[rx,top-.20,z-.52],[rx,top,z-.47],[rx,top,z+.57],[rx,top-.20,z+.62]],.011,steel,10,.25);for(let i=0;i<4;i++)s.tube([[rx,top-.2,z-.30+i*.24],[rx,top,z-.30+i*.24]],.007,steel,1);s.box(rx,top-.2,z+.05,.012,.022,1.16,steel);
    }
    s.box(x,.61,z,.66,.045,1.98,steel);
    for(const e of [-1,1])s.tube([[x-.27,.62,z+e*.98],[x-.25,.80,z+e*1.03],[x+.25,.80,z+e*1.03],[x+.27,.62,z+e*.98]],.013,steel,10,.3);
    s.of('cloth');s.rounded(x,.69,z,.64,.12,1.92,.045,0x3b4a4a);
    s.rounded(x,.758,z+.16,.66,.03,1.45,.012,k?linen:ivory);s.drape(x-.335,.768,z+.16,1.44,.60,3,.018,k?linen:ivory,1.02,Math.PI/2);
    if(!k)s.rounded(x,.79,z+.55,.60,.055,.40,.022,0x8fa39a);
    s.rounded(x,.81,z-.70,.50,.11,.32,.05,ivory);
    s.of('plain');s.box(x+.2,.772,z-1.0+.05,.15,.21,.004,0xcfc9b4);s.of();
  }
  s.of('metal');for(let i=0;i<5;i++){const a=i*1.257;s.tube([[0,.07,-.95],[Math.sin(a)*.21,.05,-.95+Math.cos(a)*.21],[Math.sin(a)*.24,.02,-.95+Math.cos(a)*.24]],.011,iron,4);}
  s.cylinder(0,1.0,-.95,.012,.012,1.9,steel);s.tube([[-.15,1.99,-.95],[-.14,1.94,-.95],[0,1.93,-.95],[.14,1.94,-.95],[.15,1.99,-.95]],.005,steel,8);
  s.of('rubber');s.rounded(.14,1.76,-.95,.12,.25,.04,.018,0xa9bab2);s.of('plain');s.box(.14,1.75,-.928,.085,.11,.001,ivory);s.tube([[.14,1.63,-.95],[.13,1.35,-.93],[.24,1.05,-.86],[.36,.86,-.70]],.0035,0xb9c6bf,9);
  s.of('paint');s.box(0,.004,0,2.7,.005,.06,red);s.box(0,.004,1.25,2.7,.005,.06,red);s.box(0,.004,-1.2,2.7,.005,.06,red);s.of();
}
function desk(s,p){
  s.of('wood');s.rounded(0,.52,.1,2.2,1.04,.5,.03,oak);s.of('paint');s.rounded(0,1.07,.08,2.34,.05,.62,.018,ivory);
  s.of('metal');s.box(0,.08,.352,2.16,.14,.012,iron);s.box(0,1.045,.392,2.34,.012,.006,edge);
  s.of('wood');for(let i=0;i<4;i++){const x=-.8+i*.533;s.box(x,.57,.353,.50,.76,.012,oak);s.box(x,.57,.361,.40,.64,.008,0x6a4a34);}
  for(const x of [-.98,.98])s.rounded(x,.4,-.42,.24,.8,.6,.02,oak);s.rounded(0,.8,-.46,2.2,.045,.62,.018,oak);
  s.of('metal');for(let k=0;k<3;k++){s.box(.98,.18+k*.24,-.722,.2,.2,.008,steel);s.box(.98,.24+k*.24,-.732,.09,.012,.018,edge);}s.of();
  // telephone, bell, visitors' book, a cup gone cold
  s.of('rubber');s.shell(-.5,1.095,.05,[[.12,0],[.12,.03],[-.08,.10],[-.12,.10],[-.12,0]],.21,0x23282a);s.rounded(-.5,1.205,-.045,.22,.035,.05,.015,0x1b201e);for(const e of [-1,1])s.rounded(-.5+e*.09,1.185,-.045,.05,.045,.06,.018,0x1b201e);
  for(let i=0;i<9;i++)s.box(-.54+(i%3)*.03,1.118+Math.floor(i/3)*.014,.118-Math.floor(i/3)*.034,.018,.008,.014,0x9a9c90);s.tube([[-.61,1.2,-.04],[-.66,1.11,.0],[-.63,1.105,.08],[-.60,1.12,-.02]],.005,0x1b201e,10);
  s.of('metal');s.lathe(.35,1.1,.12,[[.07,0],[.07,.008],[.058,.03],[.03,.05],[0,.056]],edge,undefined,16);s.cylinder(.35,1.162,.12,.006,.006,.018,steel);s.of();
  clipboard(s,.05,1.095,.06,.12);s.of('plain');s.box(.72,1.11,.05,.32,.025,.24,0x5a3b35);s.box(.72,1.126,.05,.30,.008,.22,ivory);s.box(.72,1.131,.05,.004,.002,.22,0x8d8468);s.of();mug(s,.98,1.095,.02,teal);papers(s,-.2,.824,-.5,.2);
  // the clerk's chair
  s.of('metal');for(let i=0;i<5;i++){const a=i*Math.PI*.4;s.tube([[0,.10,-1.02],[Math.sin(a)*.16,.085,-1.02+Math.cos(a)*.16],[Math.sin(a)*.24,.05,-1.02+Math.cos(a)*.24]],.014,iron,4);s.of('rubber');s.cylinder(Math.sin(a)*.24,.026,-1.02+Math.cos(a)*.24,.026,.026,.03,0x1b201e,Math.PI/2);s.of('metal');}
  s.cylinder(0,.27,-1.02,.025,.025,.34,steel);s.tube([[0,.43,-1.16],[0,.44,-1.27],[0,.60,-1.28],[0,.74,-1.25]],.013,iron,7);
  s.of('cloth');s.rounded(0,.47,-1.02,.46,.075,.44,.03,0x4a5a50);s.rounded(0,.80,-1.235,.42,.36,.055,.025,0x4a5a50,.06);s.of();
}
function vitrine(s,p){
  s.rounded(0,.38,0,2.3,.76,.95,.03,oak);s.box(0,.05,0,2.34,.1,.99,iron);s.box(0,.785,0,2.32,.05,.97,edge);s.box(0,.815,0,2.2,.012,.86,p.rug);
  for(const x of [-1.13,1.13])for(const z of [-.45,.45])s.box(x,1.18,z,.025,.74,.025,edge);
  for(const z of [-.45,.45])s.box(0,1.55,z,2.28,.025,.025,edge);for(const x of [-1.13,1.13])s.box(x,1.55,0,.025,.025,.92,edge);
  // The first and second hospital buildings and the bridge between them, in card.
  s.of('plain');s.box(0,.826,0,2.1,.010,.76,0x7d7a66);s.box(0,.833,.27,2.0,.004,.09,0x5b5c55);for(let i=0;i<14;i++)s.box(-.93+i*.143,.8355,.27,.05,.001,.006,ivory);
  const house=(x,w,d,floors,c)=>{
    s.box(x,.832+floors*.0475,0,w,floors*.095,d,c);s.box(x,.838+floors*.095,0,w+.016,.012,d+.016,0x8d8a78);s.box(x-w*.28,.865+floors*.095,-.04,.10,.045,.09,c);s.cylinder(x+w*.3,.862+floors*.095,-.05,.028,.028,.04,steel,0,0,10);
    for(let r=0;r<floors;r++){s.box(x,.832+r*.095,0,w+.008,.006,d+.008,0x8d8a78);for(const e of [-1,1])for(let i=0;i<9;i++)s.box(x-w/2+(i+.5)*w/9,.885+r*.095,e*(d/2+.0008),w/9*.62,.045,.002,e>0&&i===5&&r===floors-2?0xc79b52:0x34433f);for(const e of [-1,1])for(let i=0;i<4;i++)s.box(x+e*(w/2+.0008),.885+r*.095,-d/2+(i+.5)*d/4,.002,.045,d*.15,0x34433f);}
    s.box(x,.852,d/2+.035,.12,.008,.07,0x8d8a78);for(const e of [-.05,.05])s.box(x+e,.84,d/2+.062,.006,.02,.006,steel);
  };
  house(-.62,.62,.30,5,0xa9a48f);house(.66,.50,.30,4,0x9a8570);s.box(.05,1.05,0,.80,.045,.07,0x8c9a94);for(let i=0;i<10;i++)s.box(-.27+i*.071,1.052,.0355,.045,.024,.002,0x34433f);for(const x of [-.08,.18])s.box(x,.93,0,.018,.20,.05,0x8d8a78);
  for(let i=0;i<20;i++){const x=-1+i*.105,z=-.31+(i%3)*.03,h=.05+.02*(i%4)/3;s.of('wood');s.cylinder(x,.845,z,.004,.005,.04,0x4a3528);s.of('leaf');for(let k=0;k<3;k++)s.oval(x+.012*(k-1),.865+h*(k%2)*.5,z+.009*(k%2),.024,.022,.022,[0x48573f,0x3d4f3d,0x59614a][(i+k)%3]);}s.of();
  s.box(.86,.85,.36,.26,.03,.006,edge);
  for(const x of [-1.5,1.5])for(const z of [-.75,.75]){s.cylinder(x,.02,z,.13,.15,.04,iron);s.cylinder(x,.46,z,.02,.02,.88,edge);s.oval(x,.93,z,.035,.035,.035,edge);}
  for(const z of [-.75,.75])s.box(0,.8,z,3.0,.03,.03,0x7a2f26);
}
function meals(s){
  // Heated tray trolley, one door open against its side.
  s.of('metal');s.rounded(-.55,.79,0,.78,1.36,.62,.03,steel);s.box(-.55,.79,.312,.68,1.24,.008,0x23292a);
  for(let i=0;i<7;i++){s.box(-.55,.27+i*.165,.33,.64,.012,.04,steel);if(i%3!==1){s.of('plain');s.box(-.55,.292+i*.165,.335,.56,.018,.05,0x5f4b36);s.of('paint');s.cylinder(-.68,.325+i*.165,.335,.05,.04,.04,ivory,0,0,12);s.cylinder(-.47,.322+i*.165,.335,.035,.03,.035,0x8c9c94,0,0,10);s.of('metal');s.box(-.38,.303+i*.165,.35,.012,.004,.02,steel);}}
  s.shell(-.955,0,0,[[.31,.13],[.31,1.45],[.285,1.45],[.285,.13]],.02,steel);s.tube([[-.99,.92,.10],[-1.02,.92,.08],[-1.02,.92,-.10],[-.99,.92,-.12]],.010,0x9c8450,8,.3);
  for(const x of [-.86,-.24])for(const z of [-.24,.24]){s.of('rubber');s.cylinder(x,.055,z,.055,.055,.028,0x1b201e,0,Math.PI/2,14);s.of('metal');s.box(x,.095,z,.045,.05,.03,steel);}
  s.of('paint');s.box(-.55,1.40,.318,.30,.05,.004,0x33464a);for(let i=0;i<2;i++)s.cylinder(-.30+i*.05,1.40,.322,.014,.014,.012,[0x7a3d31,0x9c8450][i],Math.PI/2);
  // Linen trolley: bent rails at both ends, deep shelves
  s.of('metal');
  for(const e of [-1,1]){const x=.62+e*.49;s.tube([[x,.10,-.20],[x,1.02,-.20],[x,1.10,-.14],[x,1.10,.22],[x,1.02,.28],[x,.10,.28]],.013,steel,16,.2);for(const z of [-.20,.28]){s.of('rubber');s.cylinder(x,.055,z,.055,.055,.026,0x1b201e,0,Math.PI/2,14);s.of('metal');s.box(x,.10,z,.03,.05,.03,steel);}}
  for(const y of [.24,.60,.96]){s.box(.62,y,.04,.97,.016,.50,steel);for(const z of [-.21,.29])s.box(.62,y+.012,z,.97,.034,.008,steel);}
  s.of();for(let r=0;r<2;r++)for(let i=0;i<3;i++)linens(s,.30+i*.32,.255+r*.36,.04,.28,.42,3+(i+r)%3,i+r*4);
  for(let i=0;i<4;i++)mug(s,.28+i*.13,.97,.08,i%2?ivory:teal);s.of('metal');s.lathe(.93,.97,.0,[[.075,0],[.08,.14],[.06,.19],[.02,.20]],steel,undefined,16);s.of();
}
function baggage(s){
  s.of('metal');s.box(0,.2,0,1.5,.035,.72,edge);for(const x of [-.66,.66])for(const z of [-.28,.28]){s.of('rubber');s.cylinder(x,.085,z,.085,.085,.035,0x1b201e,0,Math.PI/2,16);s.of('metal');s.box(x,.15,z,.05,.07,.045,iron);}
  s.tube([[-.72,.2,-.32],[-.72,1.55,-.30],[-.45,1.78,-.05],[.45,1.78,-.05],[.72,1.55,-.30],[.72,.2,-.32]],.02,edge,24,.35);s.tube([[-.72,.2,.32],[-.72,1.55,.30],[-.45,1.78,.05],[.45,1.78,.05],[.72,1.55,.30],[.72,.2,.32]],.02,edge,24,.35);
  s.tube([[-.45,1.78,-.05],[-.45,1.78,.05]],.012,edge,1);s.tube([[.45,1.78,-.05],[.45,1.78,.05]],.012,edge,1);s.cylinder(0,1.70,0,.010,.010,1.1,edge,0,Math.PI/2);
  const suitcase=(x,y,z,w,h,d,c)=>{s.of('cloth');s.rounded(x,y+h/2,z,w,h,d,.035,c);s.of('metal');for(const e of [-1,1]){s.box(x+e*w*.30,y+h*.80,z+d/2+.004,.045,.05,.010,0x9c8450);for(const v of [.03,h-.03])s.box(x+e*(w/2-.02),y+v,z+d/2-.01,.05,.05,.03,0x8a7550);}s.box(x,y+h*.72,z+d/2+.001,w*.98,.008,.004,0x2b2620);s.tube([[x-.07,y+h,z],[x-.055,y+h+.035,z],[x+.055,y+h+.035,z],[x+.07,y+h,z]],.010,0x33271f,8,.3);s.of('plain');s.box(x+w*.12,y+h*.45,z+d/2+.003,.11,.07,.002,0xbfb9a2,.1);s.of();};
  suitcase(-.36,.22,0,.60,.42,.24,0x57382a);suitcase(.32,.22,.05,.62,.34,.26,0x37464c);
  s.of('cloth');s.rounded(-.30,.755,.02,.66,.20,.36,.08,0x635741);s.box(-.30,.80,.205,.5,.012,.01,0x2b2620);s.tube([[-.45,.84,.12],[-.42,.96,.12],[-.18,.96,.12],[-.15,.84,.12]],.012,0x3a3226,8);s.of();
  coatHung(s,-.28,1.56,.0,0x39454a,.1,.86);coatHung(s,.16,1.56,.0,0x6a5d49,-.12,.92);
}
const LAYOUT={
  first_campus_1f:[[planted,'planted'],[desk,'desk']],first_campus_2f:[[gurneys,'gurneys'],[planted,'planted']],
  first_campus_3f:[[lounge,'lounge'],[desk,'desk']],first_campus_4f:[[lounge,'lounge'],[meals,'meals']],
  first_campus_5f:[[planted,'planted'],[desk,'desk']],first_campus_7f:[[lounge,'lounge'],[planted,'planted']],
  first_campus_8f:[[vitrine,'vitrine'],[planted,'planted']],second_campus_1f:[[lounge,'lounge'],[baggage,'baggage']],
  second_campus_2f:[[planted,'planted'],[gurneys,'gurneys']],second_campus_5f:[[meals,'meals'],[lounge,'lounge']]
};

function numeral(root,floor,color){
  const paper=document.createElement('canvas');paper.width=paper.height=256;const c=paper.getContext('2d');
  c.strokeStyle=color;c.lineWidth=8;c.beginPath();c.arc(128,128,118,0,Math.PI*2);c.stroke();c.lineWidth=3;c.beginPath();c.arc(128,128,104,0,Math.PI*2);c.stroke();
  c.fillStyle=color;c.font='bold 122px serif';c.textAlign='center';c.fillText(floor+'F',128,170);
  const map=new THREE.CanvasTexture(paper);map.colorSpace=THREE.SRGBColorSpace;
  const inlay=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.1),new THREE.MeshStandardMaterial({map,transparent:true,opacity:.62,roughness:.6,depthWrite:false}));
  // Upright for whoever steps out of the lift.
  inlay.rotation.set(-Math.PI/2,0,0);inlay.position.set(0,.006,.6);inlay.name='LiftHallNumeral_floor';inlay.receiveShadow=true;root.add(inlay);
}

/** Every floor has a door on the right of the lifts. On these two it is not for visitors, and it stays shut. */
const STAFF={first_campus_2f:['護理站','員工出入',.20],first_campus_3f:['302','由走廊進出',.11]};
function shutDoor(zone,root,[title,sub,wall]){
  const x=8-wall-.05,leaf=addModel(root,'lift-shut-door',door(0x5b6a63));leaf.name='LandingShutDoor';leaf.position.set(x,0,-.75);leaf.rotation.y=-Math.PI/2;leaf.updateWorldMatrix(true,false);
  zone.colliders.push(new THREE.Box3().setFromObject(leaf));
  const paper=document.createElement('canvas');paper.width=300;paper.height=130;const c=paper.getContext('2d');c.fillStyle='#17403b';c.fillRect(0,0,300,130);c.fillStyle='#ede4c6';c.textAlign='center';c.font=`bold ${sub?48:60}px sans-serif`;c.fillText(title,150,sub?62:86,280);if(sub){c.fillStyle='#d8c48f';c.font='30px sans-serif';c.fillText(sub,150,106,280);}
  const map=new THREE.CanvasTexture(paper);map.colorSpace=THREE.SRGBColorSpace;const plate=new THREE.Mesh(new THREE.PlaneGeometry(.42,.182),new THREE.MeshStandardMaterial({map,roughness:.8}));plate.name='LandingShutPlate';plate.position.set(8-wall-.012,2.40,-.75);plate.rotation.y=-Math.PI/2;root.add(plate);
}
export function furnishLiftHall(zone,id,root){
  const plan=LAYOUT[id];if(!plan)return;
  const palette=id.startsWith('first')?first:second,campus=id.startsWith('first')?'first':'second';
  root.updateWorldMatrix(true,true);
  // tall: thin uprights (a lamp, a drip stand) that must not make the whole group block the view.
  const claim=(mesh,shrink=0,tall=null)=>{
    const box=new THREE.Box3().setFromObject(mesh);
    if(tall){
      const [x,z,height]=tall,at=mesh.localToWorld(new THREE.Vector3(x,0,z));
      zone.colliders.push(new THREE.Box3(new THREE.Vector3(at.x-.1,0,at.z-.1),new THREE.Vector3(at.x+.1,box.max.y,at.z+.1)));box.max.y=height;
    }box.min.x+=shrink;box.max.x-=shrink;box.min.z+=shrink;box.max.z-=shrink;zone.colliders.push(box);
  };
  // The pillars frame the way out. Across the hall one can still walk straight to
  // the paintings: along z=0 (2F: z=1) on the first campus, along x=-5 on the second.
  for(const x of [-1.93,1.93]){
    const post=addModel(root,'hall-pillar-'+campus,s=>pillar(s,palette));post.name='LiftHallPillar';post.position.set(x,0,-2.74);post.updateWorldMatrix(true,false);claim(post,.05);
  }
  plan.forEach(([build,kind],i)=>{
    const group=addModel(root,`hall-${kind}-${campus}`,s=>build(s,palette));
    group.name='LiftHall_'+kind;
    const painted=campus==='first'?i===1:i===0;
    if(painted)group.rotation.y=kind==='lounge'?-Math.PI/2:kind==='desk'||kind==='meals'?Math.PI:0;
    else if(kind!=='lounge'&&kind!=='gurneys'&&kind!=='vitrine'&&kind!=='planted')group.rotation.y=i?-Math.PI/2:Math.PI/2;
    // The aisle to the painting runs along x=-5 here: a trough of full size would stand in it.
    if(kind==='lounge')group.scale.setScalar(id==='second_campus_1f'?.81:.85);else if(kind==='planted'&&campus==='second')group.scale.setScalar(.87);
    group.updateMatrix();group.geometry.computeBoundingBox();
    const span=group.geometry.boundingBox.clone().applyMatrix4(group.matrix);
    group.position.x=i?2.2-span.min.x:-2.2-span.max.x;
    // The paintings hang 1 m further in on 2F, so there the plants stand on the near side.
    // The other side leaves z=0 free too: on the wards that is the way to the duty room.
    group.position.z=!painted?.62-span.min.z:id==='first_campus_2f'?.34-span.max.z:(campus==='first'?.62:id==='second_campus_1f'?-.47:-.42)-span.min.z;
    group.updateWorldMatrix(true,false);claim(group,0,{lounge:[1.28,-.78,.92],gurneys:[0,-.95,1.05]}[kind]);
    if(kind==='planted')addModel(group,'hall-greens-'+campus,s=>trough(s,2.3,.36,.672,campus==='first'?1:4,[.46,.46,1.24,1.24])).name='Garden_Foliage';
    if(kind==='vitrine'){
      const glass=new THREE.Mesh(new THREE.BoxGeometry(2.24,.72,.88),new THREE.MeshStandardMaterial({color:0x9fc3ba,roughness:.18,transparent:true,opacity:.13,depthWrite:false}));
      glass.position.y=1.18;glass.name='VitrineGlass';group.add(glass);
    }
    if(kind==='lounge'){
      const shade=new THREE.Mesh(new THREE.CylinderGeometry(.125,.215,.26,20,1,true),new THREE.MeshBasicMaterial({color:0xffd793,side:THREE.DoubleSide}));
      shade.position.set(1.28,1.60,-.78);shade.name='LoungeLampShade';group.add(shade);
    }
  });
  if(STAFF[id])shutDoor(zone,root,STAFF[id]);
  numeral(root,id.match(/_(\d)f/)[1],campus==='first'?'#2f5c54':'#6e3a2e');
}
