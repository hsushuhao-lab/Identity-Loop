// ExplorationModels.js - the procedural furniture kit behind ExplorationProps.
// A model draws into a `craft` (boxes, cylinders, balls in local metres) and
// returns the anchor of its top surface so a small item can be set on it.
// Floor models keep their back at z = BACK; the wall itself is 2 cm behind.
// Wall models hang on z = WB.
import {BoxGeometry,CylinderGeometry,ConeGeometry} from 'three';

export const BACK=-.25,WALL=-.27,WB=-.068;

const STEEL=0x6d7b75,STEEL_L=0x8a9891,STEEL_D=0x444d49,DARK=0x232624,WOOD=0x6e5a44,WOOD_L=0x8b7457;
const PAPER=0xd8cfb4,PAPER_D=0xb9ae90,BRASS=0xa58f60,RED=0x8e3b31,BLUE=0x4f6474,YELLOW=0xc7a43c,CORK=0x94744d;
const WHITE=0xd4d2c8,GREEN=0x3d6650,CANVAS=0xb3a98e,VINYL=0x5f7468,CREAM=0xc9c0a4,RUBBER=0x1a1b1a,SKIN=0xb9a48e;
const INK=0x4a4a44,TAPE=0xcdbb8a,KRAFT=0xa5855a,KRAFT_L=0xb7986b,CARBON=0x3c5273,GLASSY=0x9db4b8,SOIL=0x3a3028;
const CONCRETE=0x8d8c84,PHOTO=0x7d776a,COAT=0x3e4a55,STICKY=0xd9c77a;
const HALF=Math.PI/2;

const wheel=(c,x,y,z,r=.045)=>c.add(new CylinderGeometry(r,r,.03,10).rotateZ(HALF),x,y,z,RUBBER);
const lines=(c,x,y,z,w,count,gap,tint=INK)=>{for(let i=0;i<count;i++)c.box(x-(i%3)*.01,y-i*gap,z,w*(i%3===2?.7:1),.007,.0012,tint);};

const SHELF_KIND={X6_HEADS:'heads',XA_VANES:'vanes',XB1_BLANKET:'blankets',X2_MAGS:'mags',XS5_PUDDING:'snacks',XB2_SHELF:'files'};
const BOX_KIND={XB2_EXT:'extinguisher',XB1_INTERCOM:'intercom',X1_REPLY:'mail'};

export const MODELS={
  drawers(c,e,s){
    const z=BACK+.23;
    c.box(0,.03,z,.74,.06,.40,DARK);
    c.box(0,.48,z,.80,.84,.46,STEEL);
    c.box(0,.91,z,.82,.02,.48,STEEL_L);
    for(let i=0;i<3;i++){
      const y=.20+i*.27,pull=s.open&&i===2?.2:0;
      c.box(0,y,z+.236+pull/2,.72,.23,.012+pull,STEEL_L);
      c.box(0,y+.03,z+.25+pull,.22,.022,.022,BRASS);
      c.box(.25,y+.075,z+.244+pull,.12,.045,.004,PAPER);
    }
    if(e.mark==='lock'){
      c.box(-.27,.80,z+.25+(s.open?.2:0),.045,.06,.02,BRASS);
      c.box(-.27,.70,z+.245+(s.open?.2:0),.16,.035,.003,TAPE);
    }
    if(s.open)c.box(0,.858,z+.34,.5,.004,.15,PAPER);
    return {y:.92,z};
  },
  locker(c,e,s){
    const z=BACK+.23;
    c.box(0,.04,z,.90,.08,.42,DARK);
    c.box(0,.94,z,.92,1.72,.46,STEEL);
    c.box(0,1.81,z,.94,.02,.48,STEEL_D);
    for(let i=-1;i<=1;i++){
      const x=i*.303,marked=i===0&&e.mark;
      if(s.open&&i===0&&e.puzzle){
        c.box(x,.94,z+.215,.27,1.62,.03,DARK);
        c.box(x-.02,1.18,z+.232,.17,.64,.012,WHITE);
        c.box(x-.02,1.52,z+.232,.20,.02,.02,BRASS);
        c.box(x+.145,.94,z+.236+.142,.012,1.64,.285,STEEL_L);
        continue;
      }
      c.box(x,.94,z+.236,.285,1.64,.012,marked?STEEL_D:STEEL_L);
      for(let v=0;v<3;v++)c.box(x,1.60-v*.05,z+.243,.16,.012,.004,DARK);
      c.box(x+.10,.98,z+.25,.02,.09,.02,marked?BRASS:STEEL_D);
      c.box(x,1.40,z+.243,.09,.05,.004,marked?BRASS:PAPER);
    }
    return {y:1.82,z};
  },
  desk(c){
    const z=BACK+.25;
    c.box(0,.745,z,1.0,.03,.5,WOOD_L);
    c.box(0,.725,z,.96,.012,.46,WOOD);
    for(const x of [-.46,.46])for(const dz of [-.21,.21])c.box(x,.36,z+dz,.035,.72,.035,STEEL_D);
    c.box(0,.50,z-.22,.9,.36,.012,WOOD);
    c.box(.30,.55,z+.02,.34,.32,.40,WOOD);
    for(const y of [.62,.48]){c.box(.30,y,z+.224,.30,.11,.008,WOOD_L);c.box(.30,y,z+.232,.1,.016,.014,BRASS);}
    return {x:-.12,y:.76,z:z+.02};
  },
  vending(c,e,s){
    const z=BACK+.25;
    c.box(0,.05,z,.86,.10,.46,DARK);
    c.box(0,.98,z,.90,1.76,.50,BLUE);
    c.box(0,1.87,z,.92,.02,.52,STEEL_D);
    c.box(-.14,1.18,z+.251,.54,.96,.006,DARK);
    for(let r=0;r<4;r++){
      c.box(-.14,1.44-r*.22,z+.256,.52,.012,.004,STEEL_D);
      for(let k=0;k<5;k++)c.box(-.34+k*.10,1.51-r*.22,z+.256,.06,.11,.004,[RED,YELLOW,GREEN,WHITE,STEEL_L][(r+k*2)%5]);
    }
    c.box(.31,1.20,z+.253,.2,.9,.006,STEEL);
    c.box(.31,1.42,z+.258,.012,.05,.004,DARK);
    c.box(.31,1.00,z+.258,.07,.05,.006,DARK);
    for(let i=0;i<3;i++)c.box(.31,1.30-i*.06,z+.258,.08,.035,.006,i?STEEL_L:RED);
    if(e.puzzle)c.box(.31,1.50,z+.258,.16,.045,.003,TAPE);
    c.box(-.14,.42,z+.253,.5,.16,.006,DARK);
    if(s.open)c.cyl(-.08,.41,z+.285,.033,.033,.12,STEEL_L,10);
    return {y:1.88,z};
  },
  cart(c){
    const z=BACK+.23;
    for(const x of [-.37,.37])for(const dz of [-.19,.19]){c.box(x,.50,z+dz,.025,.84,.025,STEEL_L);wheel(c,x,.045,z+dz);}
    c.box(0,.20,z,.76,.02,.42,STEEL);
    c.box(0,.55,z,.76,.02,.42,STEEL);
    c.box(0,.93,z,.80,.03,.46,STEEL_L);
    c.box(0,.97,z-.21,.8,.05,.015,STEEL_L);
    c.box(-.15,.27,z,.3,.12,.26,CREAM);
    c.box(.2,.62,z,.22,.12,.3,BLUE);
    for(let i=0;i<4;i++)c.box(-.3+i*.05,.68,z,.04,.24,.26,[RED,GREEN,BLUE,KRAFT][i]);
    c.box(.42,.9,z,.02,.02,.4,STEEL_D);
    return {x:.05,y:.945,z};
  },
  boxes(c,e){
    const z=BACK+.23;
    const carton=(x,y,yaw)=>{
      c.box(x,y,z,.42,.38,.40,KRAFT,yaw);c.box(x,y+.2,z,.44,.03,.42,KRAFT_L,yaw);
      c.box(x,y+.02,z+.203,.2,.1,.004,PAPER);c.box(x,y+.217,z,.06,.004,.42,TAPE,yaw);
    };
    carton(-.23,.19,0);carton(.23,.19,.05);carton(.02,.60,-.07);
    if(e.mark==='tag'){
      c.box(.14,.74,z+.21,.004,.13,.004,INK);
      c.box(.14,.65,z+.214,.075,.115,.004,KRAFT_L);
      c.box(.14,.69,z+.217,.016,.016,.002,RED);
    }
    return {y:.82,z};
  },
  bench(c){
    const z=BACK+.23;
    for(const x of [-.46,.46]){c.box(x,.22,z+.02,.03,.44,.36,STEEL_D);c.box(x,.62,z-.2,.03,.4,.03,STEEL_D);}
    c.box(0,.45,z+.02,1.0,.05,.40,VINYL);
    c.box(0,.68,z-.19,1.0,.26,.04,VINYL);
    for(const x of [-.167,.167])c.box(x,.477,z+.02,.006,.004,.38,STEEL_D);
    return {x:-.2,y:.476,z:z+.03};
  },
  shelf(c,e){
    const z=BACK+.21,kind=SHELF_KIND[e.id];
    for(const x of [-.43,.43])for(const dz of [-.19,.19])c.box(x,.9,z+dz,.03,1.8,.03,STEEL_D);
    const levels=[.12,.52,.92,1.32,1.72];
    for(const y of levels)c.box(0,y,z,.9,.025,.42,STEEL);
    levels.slice(0,4).forEach((y,row)=>{
      const top=y+.013;
      if(kind==='heads'){
        for(let i=0;i<3;i++){c.ball(-.26+i*.26,top+.1,z,.095,SKIN,1,1.05,1.1);c.box(-.26+i*.26,top+.07,z+.092,.05,.02,.012,row===2&&i===1?TAPE:DARK);}
      }else if(kind==='vanes'){
        if(row===1){c.add(new CylinderGeometry(.09,.09,.4,10).rotateZ(HALF),0,top+.09,z,WHITE);}
        else for(let i=0;i<4;i++)c.box(-.3+i*.2,top+.14,z,.012,.28,.34,STEEL_L,.08*i);
      }else if(kind==='blankets'){
        for(let i=0;i<2;i++)c.box(-.2+i*.42,top+.1,z,.36,.2-(row===3&&i===0?.06:0),.34,i?0x7a8a80:0x8d7f6b);
      }else if(kind==='mags'){
        for(let i=0;i<9;i++)c.box(-.36+i*.09,top+.15,z,.02,.3,.24,[RED,BLUE,YELLOW,GREEN][(i+row)%4]);
      }else if(kind==='snacks'){
        c.box(-.22,top+.07,z,.3,.14,.24,[YELLOW,RED,CREAM,BLUE][row]);
        for(let i=0;i<3;i++)c.cyl(.12+i*.1,top+.06,z,.035,.035,.12,[CREAM,WHITE,STEEL_L][i],10);
      }else{
        for(let i=0;i<4;i++)c.box(-.32+i*.21,top+.15,z,.18,.3,.32,i===(row*3)%4?KRAFT_L:KRAFT);
        for(let i=0;i<4;i++)if(kind!=='files')c.box(-.32+i*.21,top+.17,z+.162,.1,.07,.003,PAPER);
      }
    });
    if(kind==='snacks'){c.box(.1,1.16,z+.214,.3,.2,.003,PAPER);lines(c,.1,1.22,z+.217,.22,4,.035);}
    return {y:1.74,z};
  },
  payphone(c){
    const z=BACK+.18;
    c.box(0,.02,z,.4,.04,.34,STEEL_D);
    c.box(0,.55,z-.08,.09,1.06,.09,STEEL_D);
    c.box(0,1.28,z,.36,.50,.26,BLUE);
    c.box(0,1.545,z+.03,.44,.03,.36,STEEL_D);
    c.box(.04,1.30,z+.132,.22,.34,.006,STEEL_L);
    for(let i=0;i<3;i++)for(let j=0;j<4;j++)c.box(i*.035,1.37-j*.035,z+.137,.024,.024,.006,DARK);
    c.box(.12,1.46,z+.137,.008,.035,.006,DARK);
    c.box(.09,1.12,z+.134,.07,.05,.012,DARK);
    c.box(.09,1.105,z+.142,.024,.024,.004,BRASS);
    c.box(-.13,1.42,z+.14,.05,.05,.04,STEEL_D);
    c.box(-.13,1.13,z+.15,.008,.56,.008,DARK);
    c.box(-.13,.80,z+.15,.05,.2,.045,DARK);
    c.box(0,1.0,z+.06,.36,.02,.2,STEEL_D);
    c.box(.02,1.03,z+.06,.2,.04,.15,YELLOW);
    return {y:1.56,z};
  },
  workbench(c){
    const z=BACK+.25;
    c.box(0,.83,z,1.0,.06,.5,WOOD);
    for(const x of [-.45,.45])for(const dz of [-.2,.2])c.box(x,.40,z+dz,.06,.8,.06,STEEL_D);
    c.box(0,.22,z,.9,.025,.42,WOOD_L);
    c.box(.36,.91,z+.14,.12,.10,.14,STEEL_D);
    c.box(.36,.93,z+.235,.03,.03,.1,STEEL_L);
    c.box(-.2,.295,z,.3,.12,.24,STEEL);
    c.ring(.2,.26,z,.1,.02,DARK,true);
    return {x:-.14,y:.86,z};
  },
  bedside(c){
    const z=BACK+.21;
    c.box(0,.04,z,.44,.08,.36,DARK);
    c.box(0,.39,z,.5,.60,.42,CREAM);
    c.box(0,.695,z,.52,.015,.44,WHITE);
    c.box(0,.56,z+.213,.44,.16,.008,WHITE);c.box(0,.56,z+.222,.12,.016,.012,STEEL_D);
    c.box(0,.28,z+.213,.44,.34,.008,WHITE);c.box(.17,.30,z+.222,.02,.06,.012,STEEL_D);
    return {y:.703,z};
  },
  tankcart(c){
    const z=BACK+.23;
    c.box(0,.07,z,.66,.03,.42,STEEL_D);
    for(const x of [-.3,.3]){wheel(c,x,.06,z-.17,.06);wheel(c,x,.04,z+.17,.04);c.box(x,.7,z-.2,.025,1.3,.025,STEEL_D);}
    c.box(0,1.34,z-.2,.64,.025,.025,STEEL_D);
    for(const x of [-.16,.16]){
      c.cyl(x,.64,z,.105,.105,1.1,GREEN,14);
      c.cyl(x,1.24,z,.045,.105,.1,GREEN,14);
      c.cyl(x,1.10,z,.107,.107,.06,WHITE,14);
      c.cyl(x,1.32,z,.03,.035,.06,BRASS,8);
      c.box(x,1.36,z,.09,.025,.025,STEEL_D);
    }
    c.box(0,.95,z+.108,.62,.015,.008,STEEL_L);
    c.box(.16,.92,z+.112,.004,.08,.004,INK);
    c.box(.16,.83,z+.116,.09,.13,.004,PAPER);
    lines(c,.16,.86,z+.119,.06,3,.025);
    return {y:1.4,z};
  },
  torso(c){
    const z=BACK+.24;
    c.box(0,.74,z,.9,.04,.48,STEEL_L);
    for(const x of [-.42,.42])for(const dz of [-.21,.21])c.box(x,.36,z+dz,.03,.72,.03,STEEL_D);
    c.box(0,.77,z,.84,.02,.42,BLUE);
    c.ball(.02,.87,z,.16,SKIN,1.5,.62,1.0);
    c.ball(-.33,.87,z,.085,SKIN);
    c.cyl(-.24,.86,z,.04,.04,.06,SKIN,8);
    c.box(.27,.86,z,.02,.2,.3,DARK);
    c.box(.03,.969,z-.02,.1,.003,.008,INK);
    c.box(.03,.969,z+.02,.07,.003,.008,INK);
    return {y:.99,z};
  },
  safe(c,e,s){
    const z=BACK+.21;
    c.box(0,.03,z,.48,.06,.38,DARK);
    c.box(0,.43,z,.52,.74,.42,STEEL);
    c.box(0,.60,z+.213,.44,.3,.006,STEEL_L);c.box(0,.26,z+.213,.44,.3,.006,STEEL_L);
    c.box(0,.96,z,.38,.32,.34,STEEL_D);
    if(s.open){
      c.box(0,.96,z+.166,.32,.26,.012,DARK);
      c.box(-.02,.845,z+.21,.24,.004,.14,CARBON);
      c.box(.195,.96,z+.17+.17,.008,.28,.34,STEEL_D);
    }else{
      c.box(0,.96,z+.173,.34,.28,.008,0x39403d);
      for(let i=0;i<4;i++)c.add(new CylinderGeometry(.018,.018,.012,10).rotateX(HALF),-.09+i*.045,1.0,z+.182,BRASS);
      c.box(.11,.91,z+.186,.02,.07,.02,STEEL_L);
    }
    return {y:1.13,z};
  },
  flatfile(c,e,s){
    const z=BACK+.24;
    c.box(0,.03,z,.86,.06,.44,DARK);
    c.box(0,.55,z,.9,.98,.48,WOOD);
    c.box(0,1.05,z,.92,.02,.5,WOOD_L);
    for(let i=0;i<8;i++){
      const y=.14+i*.115,pull=s.open&&i===5?.2:0;
      c.box(0,y,z+.243+pull/2,.84,.095,.008+pull,WOOD_L);
      c.box(-.2,y,z+.25+pull,.12,.035,.004,BRASS);
      c.box(.2,y,z+.252+pull,.06,.018,.012,BRASS);
      if(pull){
        c.box(0,y+.052,z+.35,.5,.004,.16,PAPER);
        for(let k=0;k<6;k++)c.box(-.2+k*.08,y+.056,z+.35,.06,.002,.11,k===5?WHITE:INK);
      }
    }
    c.box(.38,1.0,z+.249,.09,.04,.008,STEEL_D);
    for(let i=0;i<4;i++)c.box(.35+i*.02,1.0,z+.255,.014,.03,.006,BRASS);
    for(let i=0;i<3;i++)c.cyl(-.3+i*.06,1.085,z-.05,.02,.02,.05,i?DARK:STEEL_L,8);
    return {y:1.06,z};
  },
  plaque(c,e){
    const z=BACK+.15,tilt=.6,ny=Math.cos(tilt),nz=Math.sin(tilt);
    c.box(0,.015,z,.4,.03,.28,STEEL_D);
    c.box(0,.5,z,.05,.96,.05,STEEL_D);
    c.add(new BoxGeometry(.58,.02,.38).rotateX(tilt),0,1.0,z+.02,STEEL_D);
    c.add(new BoxGeometry(.52,.004,.32).rotateX(tilt),0,1.0+.012*ny,z+.02+.012*nz,PAPER);
    if(e.top==='photo'){
      c.add(new BoxGeometry(.34,.004,.2).rotateX(tilt),-.06,1.0+.016*ny+.02*nz,z+.02+.016*nz-.02*ny,PHOTO);
      c.add(new BoxGeometry(.3,.004,.012).rotateX(tilt),-.06,1.0+.019*ny+.02*nz,z+.02+.019*nz-.02*ny,RED);
    }else{
      for(let i=0;i<4;i++)c.add(new BoxGeometry(.4-(i%2)*.1,.003,.012).rotateX(tilt),0,1.0+.016*ny-(i-1.5)*.06*nz,z+.02+.016*nz+(i-1.5)*.06*ny,INK);
    }
    return {y:1.12,z};
  },
  planter(c){
    const z=BACK+.18;
    c.box(0,.2,z,1.0,.40,.36,CONCRETE);
    c.box(0,.41,z,1.02,.03,.38,0x9d9c94);
    c.box(0,.427,z,.94,.01,.30,SOIL);
    for(let i=0;i<9;i++){
      const x=-.4+i*.1,h=.16+((i*37)%5)*.05,dz=((i%3)-1)*.07,tint=i%4?0x6d6a3e:0x4f6b45;
      c.box(x,.43+h/2,z+dz,.012,h,.012,tint);
      c.ball(x,.43+h,z+dz,.045,tint,1,.55,1);
    }
    return {y:.44,z};
  },
  wetsign(c,e){
    const z=BACK+.2,grey=e.id==='XA_BUCKET';
    if(!grey){
      c.add(new BoxGeometry(.3,.6,.012).rotateX(-.28),-.15,.29,z+.085,YELLOW);
      c.add(new BoxGeometry(.3,.6,.012).rotateX(.28),-.15,.29,z-.085,YELLOW);
      c.add(new BoxGeometry(.12,.12,.004).rotateX(-.28),-.15,.36,z+.074,DARK);
      c.box(-.15,.585,z,.3,.02,.03,DARK);
    }else c.box(-.18,.12,z,.26,.24,.3,KRAFT);
    c.cyl(.2,.15,z,.13,.11,.30,grey?STEEL:YELLOW,12);
    c.cyl(.2,.285,z,.12,.12,.01,DARK,12);
    c.box(.2,.33,z-.06,.2,.06,.1,STEEL_D);
    c.add(new CylinderGeometry(.012,.012,1.1,6).rotateZ(.22),.3,.62,z-.05,WOOD_L);
    return {y:.62,z};
  },
  cooler(c){
    const z=BACK+.2;
    c.box(0,.5,z,.36,1.0,.36,WHITE);
    c.box(0,.72,z+.181,.28,.22,.006,STEEL_D);
    c.box(-.06,.78,z+.2,.03,.05,.04,RED);c.box(.06,.78,z+.2,.03,.05,.04,BLUE);
    c.box(0,.62,z+.21,.26,.02,.08,STEEL_D);
    c.cyl(0,1.02,z,.05,.05,.04,GLASSY,10);
    c.cyl(0,1.19,z,.12,.13,.30,GLASSY,14);
    c.cyl(.2,.8,z+.08,.035,.035,.34,WHITE,10);
    c.cyl(.2,.61,z+.08,.03,.025,.04,PAPER,10);
    c.box(.1,.9,z+.183,.016,.016,.004,RED);
    return {y:1.34,z};
  },
  linen(c){
    const z=BACK+.23;
    for(const x of [-.3,.3])for(const dz of [-.19,.19]){c.box(x,.45,z+dz,.025,.8,.025,STEEL_L);wheel(c,x,.04,z+dz,.04);}
    c.box(0,.47,z,.58,.66,.38,CANVAS);
    c.box(0,.82,z,.64,.03,.44,STEEL_L);
    c.box(.05,.865,z,.36,.06,.28,WHITE);
    c.box(.05,.897,z,.36,.004,.008,0xb5b2a6);
    return {y:.9,z};
  },
  ivstand(c){
    const z=BACK+.22;
    c.cyl(0,.9,z,.012,.012,1.7,STEEL_L,8);
    for(let k=0;k<5;k++){
      const a=k*Math.PI*2/5,sx=Math.sin(a),cz=Math.cos(a);
      c.box(sx*.1,.05,z+cz*.1,.2,.02,.03,STEEL_D,a-HALF);
      c.ball(sx*.2,.03,z+cz*.2,.03,RUBBER);
    }
    c.box(0,1.74,z,.3,.014,.014,STEEL_L);
    for(const x of [-.15,.15])c.box(x,1.71,z,.012,.06,.012,STEEL_L);
    c.box(-.15,1.56,z,.11,.2,.03,GLASSY);
    c.box(-.15,1.14,z,.006,.64,.006,GLASSY);
    c.box(.03,1.05,z+.03,.12,.18,.08,CREAM);
    c.box(.03,1.08,z+.072,.08,.05,.004,DARK);
    c.box(.08,1.74,z,.08,.032,.032,TAPE);
    return {y:1.78,z};
  },

  // ── wall-hung ────────────────────────────────────────────────
  board(c,e){
    c.box(0,1.5,WB+.02,1.1,.8,.04,WOOD);
    c.box(0,1.5,WB+.042,1.02,.72,.006,CORK);
    const sheets=[[-.34,1.66,.2,.28,PAPER],[-.08,1.63,.24,.17,PAPER_D],[.24,1.67,.26,.2,WHITE],[.36,1.36,.2,.26,PAPER],[-.3,1.33,.26,.2,0xc9b98a],[.03,1.35,.2,.24,PAPER_D]];
    const clip=e.id==='XA_ROUND'||e.id==='XB1_LOG';
    sheets.forEach(([x,y,w,h,tint],i)=>{
      if(clip&&i===5)return;
      c.box(x,y,WB+.047,w,h,.003,tint);
      c.box(x,y+h/2-.02,WB+.052,.014,.014,.008,RED);
      lines(c,x,y+h*.22,WB+.0495,w*.7,3,.04);
    });
    if(clip){
      c.box(.03,1.34,WB+.05,.24,.32,.01,WOOD_L);
      c.box(.03,1.33,WB+.057,.2,.27,.003,PAPER);
      c.box(.03,1.485,WB+.06,.1,.03,.012,STEEL_L);
      lines(c,.03,1.42,WB+.0595,.15,5,.04);
    }
    if(e.id==='X1_MOM'){
      c.box(.36,1.36,WB+.0495,.17,.22,.001,WHITE);
      c.box(.33,1.42,WB+.0505,.03,.07,.001,BLUE);c.box(.40,1.30,WB+.0505,.02,.04,.001,YELLOW);
      c.box(.365,1.36,WB+.0505,.006,.1,.001,RED,0);
    }
    return {};
  },
  frame(c,e){
    c.box(0,1.55,WB+.015,.62,.48,.03,WOOD);
    c.box(0,1.55,WB+.031,.54,.40,.004,CREAM);
    if(e.id==='X3_AWARD'){
      c.box(0,1.55,WB+.034,.46,.32,.003,PAPER);
      lines(c,0,1.63,WB+.0365,.3,4,.045);
      c.box(.14,1.45,WB+.0365,.05,.05,.001,RED);
    }else{
      c.box(0,1.56,WB+.034,.44,.3,.003,PHOTO);
      const people=e.id==='X6_OPENING'?7:e.id==='X8_GALA'?4:5;
      for(let i=0;i<people;i++){
        const x=(i-(people-1)/2)*.055;
        c.box(x,1.535,WB+.036,.04,.13,.002,0x4f4b44);
        c.box(x,1.615,WB+.036,.028,.03,.002,0xa59c8b);
      }
    }
    c.box(0,1.26,WB+.004,.2,.05,.008,BRASS);
    return {};
  },
  whiteboard(c,e){
    c.box(0,1.5,WB+.012,1.1,.76,.024,STEEL_L);
    c.box(0,1.5,WB+.026,1.04,.70,.004,0xdfe0da);
    for(let i=0;i<4;i++)c.box(-.3+i*.2,1.5,WB+.029,.004,.66,.001,0x8d948f);
    for(let i=0;i<5;i++)c.box(0,1.74-i*.12,WB+.029,1.0,.004,.001,0x8d948f);
    for(let i=0;i<7;i++)c.box(-.4+((i*5)%9)*.1,1.68-(i%4)*.12,WB+.0295,.07,.012,.001,[INK,RED,BLUE][i%3]);
    c.box(0,1.105,WB+.05,.8,.02,.06,STEEL_L);
    c.box(-.2,1.125,WB+.05,.1,.03,.04,DARK);
    c.box(.1,1.122,WB+.05,.09,.014,.014,RED);
    if(e.find){
      c.box(.28,1.5,WB+.031,.3,.4,.003,PAPER);
      for(let i=0;i<3;i++)c.box(.3,1.6-i*.07,WB+.0335,.16,.035,.001,WHITE);
      c.box(.28,1.68,WB+.036,.03,.03,.008,RED);
    }
    return {};
  },
  notice(c,e){
    c.box(0,1.52,WB+.003,.42,.58,.004,PAPER);
    for(const x of [-.19,.19])for(const y of [1.25,1.79])c.box(x,y,WB+.006,.06,.025,.002,TAPE);
    c.box(0,1.75,WB+.0058,.26,.028,.001,e.find?INK:RED);
    lines(c,0,1.68,WB+.0058,.3,7,.055);
    c.box(.2,1.16,WB+.003,.18,.13,.004,STICKY);
    lines(c,.2,1.19,WB+.0058,.12,2,.035);
    return {};
  },
  wallbox(c,e){
    const kind=BOX_KIND[e.id],body=kind==='extinguisher'?RED:STEEL;
    c.box(0,1.35,WB+.07,.42,.52,.14,body);
    c.box(0,1.35,WB+.143,.38,.48,.006,kind==='extinguisher'?0x9a463b:STEEL_L);
    c.box(.13,1.35,WB+.15,.03,.05,.012,BRASS);
    c.box(-.04,1.53,WB+.147,.2,.05,.002,PAPER);
    if(kind==='extinguisher'){
      c.box(-.03,1.32,WB+.147,.2,.3,.002,DARK);
      c.box(.1,1.14,WB+.15,.004,.08,.004,INK);c.box(.1,1.06,WB+.152,.07,.1,.003,PAPER);
    }else if(kind==='intercom'){
      c.box(0,1.635,WB+.07,.2,.045,.05,DARK);
      c.box(.11,1.5,WB+.15,.006,.24,.006,DARK);
      for(let i=0;i<4;i++)c.box(-.04,1.42-i*.04,WB+.147,.16,.008,.002,DARK);
    }else{
      c.box(-.02,1.2,WB+.147,.22,.014,.003,DARK);
      c.box(-.02,1.17,WB+.15,.16,.07,.003,PAPER);
    }
    return {};
  },
  hooks(c,e){
    c.box(0,1.62,WB+.012,.9,.08,.024,WOOD);
    for(let i=0;i<5;i++)c.box(-.36+i*.18,1.6,WB+.05,.02,.02,.06,BRASS);
    if(e.mark==='tag'){
      for(let i=0;i<4;i++){
        const x=-.36+i*.18;
        c.box(x,1.53,WB+.07,.003,.12,.003,INK);
        c.box(x,1.44,WB+.07,.05,.07,.006,[GREEN,YELLOW,RED,BLUE][i]);
        c.box(x+.02,1.40,WB+.076,.012,.05,.004,BRASS);
      }
      c.box(.36,1.46,WB+.07,.07,.1,.01,PAPER);
    }else{
      c.box(-.18,1.28,WB+.075,.34,.62,.09,COAT);
      c.box(-.18,1.6,WB+.085,.2,.05,.08,0x333d47);
      c.box(-.39,1.26,WB+.075,.08,.5,.08,COAT);
      c.cyl(.18,1.6,WB+.09,.09,.1,.07,0x333d47,12);
    }
    return {};
  },
  shelfwall(c){
    c.box(0,1.1,WB+.1,.8,.025,.2,WOOD_L);
    for(const x of [-.3,.3])c.box(x,1.03,WB+.06,.02,.12,.12,STEEL_D);
    return {x:0,y:1.1125,z:WB+.1};
  }
};

// Small things set on a surface at (x, y, z).
export const TOPPERS={
  lamp(c,x,y,z){
    c.cyl(x,y+.012,z,.075,.085,.024,DARK);
    c.box(x,y+.16,z-.02,.014,.3,.014,BRASS);
    c.box(x,y+.305,z+.03,.014,.014,.11,BRASS);
    c.cyl(x,y+.30,z+.085,.035,.085,.075,0x35584a,12);
  },
  radio(c,x,y,z){
    c.box(x,y+.07,z,.26,.14,.08,0x4a3f35);
    c.box(x-.05,y+.07,z+.041,.13,.10,.004,DARK);
    for(let i=0;i<4;i++)c.box(x-.05,y+.04+i*.02,z+.044,.11,.004,.002,0x6b6253);
    c.box(x+.085,y+.06,z+.042,.06,.035,.004,PAPER_D);
    c.box(x+.085,y+.025,z+.045,.025,.025,.012,BRASS);
    c.add(new CylinderGeometry(.004,.004,.3,5).rotateZ(-.5),x+.17,y+.26,z-.02,STEEL_L);
    c.box(x,y+.148,z,.2,.012,.02,DARK);
  },
  recorder(c,x,y,z){
    c.box(x,y+.03,z,.28,.06,.18,0x2f3331);
    c.box(x-.03,y+.062,z-.02,.14,.004,.08,0x6f7a78);
    for(const dx of [-.065,.005])c.cyl(x+dx,y+.066,z-.02,.016,.016,.004,WHITE,8);
    for(let i=0;i<5;i++)c.box(x-.1+i*.045,y+.066,z+.065,.035,.012,.03,i===1?RED:STEEL_L);
    c.box(x+.1,y+.062,z-.02,.06,.003,.1,STEEL_D);
    c.box(x+.24,y+.008,z+.03,.1,.016,.065,CREAM,.3);
  },
  folder(c,x,y,z){
    c.box(x,y+.02,z,.26,.04,.33,BLUE,.08);
    c.box(x+.02,y+.06,z,.26,.04,.33,KRAFT,-.12);
    c.box(x+.03,y+.083,z+.02,.21,.004,.29,PAPER,.25);
    c.box(x+.03,y+.089,z-.1,.08,.012,.02,STEEL_L,.25);
  },
  papers(c,x,y,z){
    c.box(x,y+.003,z,.21,.004,.29,PAPER,.1);
    c.box(x+.05,y+.007,z+.02,.21,.004,.29,PAPER_D,-.25);
    c.box(x+.19,y+.012,z,.012,.012,.14,BLUE,.4);
  },
  book(c,x,y,z){
    c.box(x,y+.003,z,.36,.006,.25,0x5a3a32);
    for(const dx of [-.087,.087])c.box(x+dx,y+.014,z,.165,.02,.23,PAPER);
    c.box(x,y+.025,z,.006,.004,.23,PAPER_D);
    for(let i=0;i<4;i++)c.box(x-.087,y+.0248,z-.07+i*.04,.12,.001,.006,INK);
    c.box(x+.22,y+.008,z+.04,.012,.012,.14,DARK,.5);
  },
  keys(c,x,y,z){
    c.ring(x,y+.006,z,.035,.004,STEEL_L,true);
    c.box(x+.06,y+.006,z+.02,.07,.008,.04,GREEN,.4);
    c.box(x-.05,y+.004,z+.02,.06,.004,.014,BRASS,.5);
    c.box(x-.04,y+.004,z-.03,.06,.004,.014,BRASS,-.6);
  },
  photos(c,x,y,z){
    c.box(x,y+.02,z,.09,.04,.11,WHITE,.15);
    c.box(x,y+.041,z-.008,.075,.002,.075,0x3d3b36,.15);
    c.box(x,y+.021,z,.094,.042,.006,RED,.15);
    c.box(x+.14,y+.003,z+.03,.09,.004,.11,WHITE,-.4);
    c.box(x+.14,y+.006,z+.022,.075,.002,.075,0x56524a,-.4);
  },
  sweater(c,x,y,z,e){
    const coat=e.id==='X1_RAINCOAT',tint=coat?0xb9a93a:0x8a4a42,fold=coat?0x9a8c2e:0x6f3a34;
    c.box(x,y+.04,z,.32,.08,.26,tint);
    c.box(x,y+.082,z,.32,.003,.006,fold);
    c.box(x,y+.086,z-.09,.12,.02,.05,fold);
    if(!coat)c.box(x+.07,y+.086,z+.04,.09,.003,.06,PAPER);
  },
  boat(c,x,y,z){
    c.box(x-.03,y+.003,z,.21,.004,.15,PAPER,.2);
    c.add(new CylinderGeometry(.075,.02,.04,4).rotateY(Math.PI/4).scale(1.6,1,.7),x+.05,y+.028,z+.01,WHITE);
    c.add(new ConeGeometry(.035,.06,4).scale(.3,1,1),x+.05,y+.075,z+.01,PAPER);
  },
  crayons(c,x,y,z){
    c.box(x-.1,y+.012,z,.1,.024,.07,YELLOW);
    c.box(x+.03,y+.006,z+.02,.07,.01,.01,RED,.5);
    c.box(x+.06,y+.006,z-.03,.07,.01,.01,BLUE,-.3);
    c.box(x+.12,y+.006,z+.04,.07,.01,.01,GREEN,.9);
    // The door somebody drew low on the wall beside the cabinet.
    const w=WALL+.004;
    c.box(.34,.15,w,.008,.3,.002,RED);c.box(.5,.15,w,.008,.3,.002,RED);c.box(.42,.3,w,.168,.008,.002,RED);
    c.box(.47,.11,w,.014,.014,.002,RED);
    c.box(.40,.24,w,.02,.03,.002,RED);c.box(.44,.24,w,.02,.03,.002,RED);
  },
  cup(c,x,y,z){
    c.cyl(x,y+.025,z,.022,.03,.05,WHITE,10);
    c.box(x+.09,y+.004,z+.02,.07,.008,.04,STEEL_L,.3);
    c.cyl(x-.1,y+.05,z-.03,.03,.027,.1,GLASSY,10);
  },
  thermos(c,x,y,z){
    c.cyl(x,y+.13,z,.04,.04,.26,BLUE,12);
    c.cyl(x,y+.275,z,.036,.04,.03,STEEL_L,12);
    c.box(x+.03,y+.003,z+.02,.09,.003,.16,PAPER,.3);
  },
  umbrella(c,x,y,z){
    c.add(new CylinderGeometry(.028,.022,.46,8).rotateZ(HALF),x,.05,z-.02,0x2e3b52);
    c.box(x+.27,.05,z-.02,.09,.022,.022,WOOD);
    c.box(x-.05,.05,z-.02,.02,.062,.062,RED);
  },
  toolbox(c,x,y,z,e,s){
    c.box(x,y+.09,z,.42,.18,.22,0x7b332b);
    c.box(x-.13,y+.1,z+.112,.1,.05,.002,PAPER);
    if(s.open){
      c.box(x,y+.29,z-.12,.43,.23,.03,0x8a3d33);
      c.box(x,y+.183,z,.2,.004,.14,PAPER,.15);
    }else{
      c.box(x,y+.195,z,.43,.03,.23,0x8a3d33);
      c.box(x,y+.225,z,.16,.02,.02,STEEL_D);
      c.box(x+.03,y+.14,z+.113,.12,.05,.012,STEEL_L);
      for(let i=0;i<4;i++)c.box(x+i*.02,y+.14,z+.121,.014,.03,.006,BRASS);
    }
  },
  lunchbox(c,x,y,z){
    c.box(x+.04,y+.003,z+.05,.16,.003,.2,PAPER,.3);
    c.box(x,y+.04,z,.2,.07,.14,STEEL_L);
    c.box(x,y+.079,z,.21,.012,.15,STEEL);
    for(const dz of [-.01,.012])c.box(x,y+.09,z+dz,.23,.006,.006,WOOD_L);
  }
};
