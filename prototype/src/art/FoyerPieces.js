// FoyerPieces.js - what stands in the open foyers in front of the lifts. Eighth floor: two things too large for the
// exhibition room behind them, the model of the hospital and an iron lung. Third floor, before the classroom: the
// skeleton one learns from. Each of them answers once when it is touched (RoomMoments.js).
import * as THREE from 'three';
import * as K from './WingKit.js';
import {stand,hang} from './CorridorKit.js';
import {FLOOR_CORNERS} from '../world/shared/FloorSkeleton.js';
import {wheelchair} from './FinishPieces.js';
import * as S from '../audio/RoomSounds.js';

const H=Math.PI/2,P=Math.PI,{sin,cos}=Math;
const {iron,oak,walnut,brass,steel,chrome,cream,rubber}=K.C;
const wheel=(s,x,z)=>{s.of('rubber');s.cylinder(x,.055,z,.055,.055,.034,rubber,0,H,14);s.of('metal');s.box(x,.115,z,.034,.05,.034,steel);};

// ---- the model of the hospital ------------------------------------------------------------------------------
const TOP=.706,STOREY=.07,ONE=[-.56,.52,.34],TWO=[.64,.48,.32],HILL=TOP+.42;
/** One block of the model: storeys, a ledge under every row of windows, windows on all four sides, the roof. */
function block(s,[x,w,d],y,floors,bays,wall,tower){
  s.of('plain');s.box(x,y+floors*STOREY/2,0,w,floors*STOREY,d,wall);
  for(let f=0;f<floors;f++){
    const at=y+f*STOREY;s.box(x,at+.004,0,w+.014,.008,d+.014,0xa9a48f);
    for(const side of [-1,1]){
      for(let i=0;i<bays;i++)s.box(x-w/2+(i+.5)*w/bays,at+.042,side*(d/2+.001),w/bays*.62,.034,.004,0x26353a);
      for(let i=0;i<3;i++)s.box(x+side*(w/2+.001),at+.042,-d/2+(i+.5)*d/3,.004,.034,d/3*.55,0x26353a);
    }
  }
  const roof=y+floors*STOREY;s.box(x,roof+.006,0,w+.02,.012,d+.02,0xb9b49f);for(const side of [-1,1]){s.box(x,roof+.022,side*(d/2),w+.02,.024,.010,wall);s.box(x+side*(w/2),roof+.022,0,.010,.024,d+.02,wall);}
  s.box(x+tower*w*.32,roof+.05,-.04,.11,.08,.13,0x5b7d75);s.cylinder(x-tower*w*.22,roof+.04,-.05,.035,.035,.055,0x8f9489,0,0,14);s.cylinder(x-tower*w*.06,roof+.035,-.07,.028,.028,.045,0x8f9489,0,0,14);
}
export const hospitalModel=s=>{
  s.of('wood');s.rounded(0,.37,0,2.06,.62,1.16,.012,walnut);s.box(0,.675,0,2.16,.036,1.26,walnut);
  for(const z of [-1,1])for(const x of [-.68,0,.68]){s.rounded(x,.37,z*.582,.58,.46,.014,.007,oak);s.rounded(x,.37,z*.590,.48,.36,.010,.005,0x684a35);}
  for(const x of [-1,1])for(const z of [-.27,.27]){s.rounded(x*1.032,.37,z,.014,.46,.46,.007,oak);s.rounded(x*1.040,.37,z,.010,.36,.36,.005,0x684a35);}
  s.of('rubber');s.box(0,.03,0,1.98,.06,1.08,iron);
  // The case: brass posts, a frame on top; the glass is a mesh of its own.
  s.of('metal');for(const x of [-1,1])for(const z of [-1,1])s.box(x*1.045,1.17,z*.595,.022,.96,.022,brass);
  for(const y of [.70,1.65]){for(const z of [-1,1])s.box(0,y,z*.595,2.11,.022,.022,brass);for(const x of [-1,1])s.box(x*1.045,y,0,.022,.022,1.21,brass);}
  // The ground: grass, the drive, and the hillside in layers of cork.
  s.of('cloth');s.box(0,.699,0,2.05,.014,1.15,0x55603f);
  s.of('plain');s.box(-.52,.7075,.40,.96,.004,.13,0x6d6b62);s.box(-.56,.7078,.27,.12,.004,.16,0x6d6b62);for(let i=0;i<6;i++)s.box(-.90+i*.15,.7100,.40,.06,.002,.008,0xc9c2a6);
  s.of('wood');for(let i=0;i<7;i++)s.rounded(.585+.012*i,TOP+.03+i*.06,-.01+.004*i,.88-.052*i,.06,1.06-.075*i,.028,i%2?0x8b7650:0x7d6946);
  s.of('leaf');for(let i=0;i<34;i++){const k=i%7,a=i*2.4,x=.585+.012*k+(.40-.026*k)*cos(a)*.98,z=(.49-.037*k)*sin(a)*.98;if(x<.30&&k>4)continue;s.oval(x,TOP+.075+k*.06,z,.022+.006*(i%3),.028+.008*(i%2),.022+.006*(i%3),[0x44562f,0x51653a,0x3b4b2c][i%3]);}
  for(let i=0;i<11;i++){s.of('wood');const x=-.98+i*.088,z=.52-.04*(i%2);s.cylinder(x,TOP+.018,z,.004,.005,.036,0x4a3528);s.of('leaf');s.oval(x,TOP+.055,z,.024,.028,.024,[0x44562f,0x51653a][i%2]);}
  block(s,ONE,TOP,8,7,0xb9b196,1);block(s,TWO,HILL,5,6,0xa9a58f,-1);
  // The drive leads under a canopy. High up, from the eighth floor of the one to the second of the other, the bridge.
  s.of('plain');s.box(-.56,TOP+.052,.215,.16,.010,.10,0xb9b49f);for(const x of [-.63,-.49])s.cylinder(x,TOP+.025,.255,.004,.004,.052,0x8f9489);
  const y=TOP+7*STOREY+.034;s.of('metal');s.box(.05,y,0,.72,.046,.07,0x8d968f);s.of('plain');for(let i=0;i<13;i++)for(const side of [-1,1])s.box(-.27+i*.053,y+.003,side*.0365,.034,.026,.003,0x26353a);
  s.of('metal');for(const x of [-.18,-.02,.14])s.box(x,(TOP+y)/2,0,.016,y-TOP,.05,0x8d968f);
  s.of('paint');s.rounded(-.80,TOP+.022,.40,.075,.030,.034,.006,0xcfcab8);s.box(-.80,TOP+.030,.40,.077,.006,.036,0x8d3b30);s.of();
};
const plaque=(title,lines,w=420,h=170)=>K.words(w,h,c=>{
  c.fillStyle='#8a7346';c.fillRect(0,0,w,h);c.fillStyle='#b29a63';c.fillRect(5,5,w-10,h-10);c.fillStyle='#3a2c18';c.font='bold 36px serif';c.fillText(title,24,54,w-48);
  c.font='24px serif';lines.forEach((t,i)=>c.fillText(t,24,96+i*36,w-48));
},'#b29a63');
/** The storeys beside the first block, eight strips; one of them has nothing on it. */
const storeys=()=>K.words(64,512,c=>{
  c.fillStyle='#e0d8bf';c.fillRect(0,0,64,512);c.textAlign='center';for(let i=0;i<8;i++){const f=8-i;c.fillStyle=i%2?'#d3caad':'#e0d8bf';c.fillRect(0,i*64,64,64);if(f===6)continue;c.fillStyle='#2d3b34';c.font='bold 40px sans-serif';c.fillText(f+'F',32,i*64+47);}
  c.textAlign='left';
},'#e0d8bf');

// ---- the iron lung ------------------------------------------------------------------------------------------
const TANK=0x7f938a,LIP=0x94a69c,AXIS=.90,R=.41;
/** Lies along x, the head at the +x end. */
export const ironLung=s=>{
  s.of('metal');for(const z of [-.31,.31])s.box(-.12,.36,z,1.72,.05,.05,steel);for(const x of [-.94,-.12,.70])s.box(x,.36,0,.05,.05,.62,steel);
  for(const x of [-.88,.64])for(const z of [-.31,.31]){s.box(x,.24,z,.042,.22,.042,steel);wheel(s,x,z);}
  for(const x of [-.66,.42])for(const z of [-.24,.24])s.box(x,.47,z,.07,.20,.10,0x5f6d67);
  s.of('paint');s.cylinder(-.12,AXIS,0,R,R,1.52,TANK,0,H,40);
  s.cylinder(-.905,AXIS,0,R,R-.05,.05,LIP,0,H,40);s.cylinder(.665,AXIS,0,R-.05,R,.05,LIP,0,H,40);
  s.of('metal');for(const x of [-.86,-.36,.12,.62])s.cylinder(x,AXIS,0,R+.010,R+.010,.026,chrome,0,H,40);
  // Portholes to look in and rubber-lined ports to reach in, on both sides, tilted up.
  for(const side of [-1,1])for(const [x,r] of [[-.61,.098],[-.12,.098],[.37,.098]]){
    const a=.52,y=AXIS+sin(a)*(R+.004),z=side*cos(a)*(R+.004),lean=side*(H-a);
    s.of('metal');s.cylinder(x,y,z,r,r,.040,chrome,lean,0,24);s.of('rubber');s.cylinder(x,y+sin(a)*.016,z+side*cos(a)*.016,r-.022,r-.022,.016,0x12191a,lean,0,24);
    s.of('metal');for(let i=0;i<6;i++){const b=i*P/3;s.oval(x+cos(b)*(r-.010),y+sin(b)*(r-.010)*cos(a)+sin(a)*.021,z+side*(-sin(b)*(r-.010)*sin(a)+cos(a)*.021),.006,.006,.006,steel);}
  }
  for(const side of [-1,1])for(const x of [-.86,.62])for(const y of [-.18,.10]){s.of('metal');s.box(x,AXIS+y,side*Math.sqrt((R+.03)**2-y*y),.05,.07,.03,0x9c8450);}
  // Pressure gauge and a valve on the crown, a rail to push it by.
  s.of('metal');s.cylinder(-.36,AXIS+R+.05,0,.014,.014,.10,brass);s.cylinder(-.36,AXIS+R+.13,0,.072,.072,.034,brass,H,0,24);s.of('plain');s.cylinder(-.36,AXIS+R+.13,.0185,.060,.060,.002,cream,H,0,24);s.cylinder(-.36,AXIS+R+.13,-.0185,.060,.060,.002,cream,H,0,24);
  s.of('metal');s.box(-.352,AXIS+R+.145,.0205,.004,.042,.002,0x7d3b31,-.5);s.cylinder(.12,AXIS+R+.04,0,.012,.012,.08,brass);s.ring(.12,AXIS+R+.085,0,.042,.007,0x7d3b31,H);
  s.tube([[-.80,AXIS+.20,.40],[-.80,AXIS+.24,.47],[.56,AXIS+.24,.47],[.56,AXIS+.20,.40]],.013,chrome,22,.2);
  // The end with the pump: a dished plate that the bellows stand on, a motor under it.
  s.cylinder(-.95,AXIS,0,R-.05,.31,.04,LIP,0,H,40);s.of('paint');s.rounded(-1.02,.30,0,.26,.26,.36,.03,0x4c5c56);s.of('metal');s.cylinder(-1.02,.30,.20,.09,.09,.03,iron,H,0,20);for(let i=0;i<5;i++)s.box(-1.02+(i-2)*.036,.36,-.181,.014,.10,.004,iron);
  // The head end: a plate with a rubber collar, the rest, a pillow with a hollow in it, a mirror to see the room by.
  s.of('paint');s.cylinder(.70,AXIS,0,R-.055,R-.055,.022,0xa8b2a6,0,H,40);s.of('rubber');s.cylinder(.717,AXIS+.02,0,.135,.150,.030,0x2a211c,0,H,28);s.cylinder(.732,AXIS+.02,0,.082,.082,.010,0x0b0e0e,0,H,24);
  s.of('metal');for(const z of [-.17,.17])s.tube([[.70,AXIS-.16,z],[.94,AXIS-.16,z],[1.16,AXIS-.15,z]],.012,chrome,4,.1);s.rounded(.95,AXIS-.135,0,.44,.022,.38,.008,steel);
  s.of('cloth');s.rounded(.95,AXIS-.095,0,.38,.075,.34,.034,0xb4b19c,0,(x,y,z)=>.80+.24*Math.min(1,Math.hypot(x*3.1,z*2.9)));
  s.of('metal');for(const z of [-.20,.20])s.tube([[.70,AXIS+.26,z],[.80,AXIS+.44,z],[.98,AXIS+.50,z*.94]],.009,chrome,8,.4);
  s.box(.99,AXIS+.50,0,.024,.24,.40,0x4a3528,.92);s.of('lamp');s.box(.977,AXIS+.491,0,.004,.20,.36,0x7f9a98,.92);s.of();
};
/** The leather bellows at the foot of it, drawn from their fixed end towards -x. */
const bellows=s=>{s.of('rubber');for(let i=0;i<7;i++)s.cylinder(-.013-i*.026,0,0,i%2?.262:.292,i%2?.292:.262,.026,i%2?0x4a3226:0x3c281f,0,H,32);s.of('metal');s.cylinder(-.190,0,0,.225,.225,.014,0x8f9489,0,H,32);s.cylinder(-.200,0,0,.035,.035,.016,brass,0,H,16);s.of();};

// ---- the skeleton of the classroom --------------------------------------------------------------------------
const BONE=0xc4b996,SHADE=0x9a8c66,DARK=0x2a2418;
/** From the neck down, on its stand; somebody has hung a name plate round the neck of it. Front towards +z. */
export const skeleton=s=>{
  s.of('metal');for(const a of [.3,1.557,2.813,4.07,5.327]){s.box(cos(a)*.14,.085,-.10+sin(a)*.14,.28,.022,.030,iron,0,-a);wheel(s,cos(a)*.27,-.10+sin(a)*.27);}
  s.cylinder(0,.92,-.115,.013,.013,1.66,chrome);s.tube([[0,1.74,-.115],[0,1.79,-.09],[0,1.79,-.03]],.010,chrome,8,.5);s.box(0,1.00,-.09,.030,.030,.06,chrome);
  s.of('plain');
  // Spine: seven, twelve and five, each a little thicker, in their curve.
  for(let i=0;i<24;i++){const y=1.545-i*.0245,z=-.040-.030*sin((1.545-y)/.56*P)+.010*sin((1.545-y)*21),r=.015+.0006*i;s.cylinder(0,y,z,r,r,.0165,BONE,0,0,10);s.box(0,y-.004,z-r-.012,.007,.012,.030,SHADE,0,0,.35);if(i>5)for(const e of [-1,1])s.box(e*(r+.012),y,z-.008,.026,.007,.009,SHADE);}
  // Ribs, ten pairs; the last two end free.
  for(let i=0;i<11;i++){
    const y=1.405-i*.0315,w=[.062,.088,.106,.118,.126,.130,.130,.126,.117,.103,.084][i],front=[.030,.050,.062,.070,.075,.076,.072,.062,.050,.02,.0][i],drop=.030+.0065*i;
    for(const e of [-1,1]){const p=[[e*.014,y,-.066],[e*w*.62,y+.004,-.098],[e*w,y-drop*.4,-.040],[e*w*.92,y-drop*.85,front*.55]];if(i<9)p.push([e*w*.45,y-drop,front],[e*.016,y-drop+.012+(i>6?.05*(i-6)*.6:0),front+.006]);s.tube(p,.0062,i%2?BONE:0xbdb18c,p.length*4,.5);}
  }
  s.rounded(0,1.375,.040,.040,.050,.012,.005,BONE);s.rounded(0,1.275,.066,.030,.150,.011,.005,BONE,.16);s.box(0,1.186,.080,.014,.030,.008,SHADE);
  for(const e of [-1,1]){
    s.tube([[e*.016,1.405,.034],[e*.08,1.425,.026],[e*.150,1.428,-.020]],.0075,BONE,8);s.box(e*.092,1.335,-.108,.075,.115,.007,BONE,e*.18,e*-.32);s.box(e*.096,1.385,-.116,.080,.010,.014,SHADE,e*-.14,e*-.3);
    // Arms: they hang a little away from it, the palms forward.
    const S1=[e*.168,1.405,-.020],E=[e*.205,1.115,-.035],W=[e*.226,.880,.012];
    s.oval(...S1,.022,.024,.022,BONE);s.tube([S1,[e*.182,1.27,-.032],E],.0105,BONE,6);s.oval(E[0],E[1],E[2],.025,.017,.017,BONE);
    s.tube([[E[0]+e*.008,E[1]-.012,E[2]+.004],[e*.226,1.0,-.016],[W[0]+e*.010,W[1],W[2]]],.0068,BONE,6);s.tube([[E[0]-e*.008,E[1]-.012,E[2]-.006],[e*.206,1.0,-.022],[W[0]-e*.010,W[1],W[2]]],.0062,0xbdb18c,6);
    s.rounded(W[0],W[1]-.020,W[2]+.002,.040,.030,.016,.006,BONE);
    for(let f=0;f<4;f++){const x=W[0]+(f-1.5)*.0125,z=W[2]+.006+.004*(1-Math.abs(f-1.5));s.tube([[x,W[1]-.034,z],[x*1.0+(f-1.5)*.002,W[1]-.085,z+.006],[x+(f-1.5)*.004,W[1]-.140-.012*(f===1||f===2),z+.022]],.0040,f%2?BONE:0xbdb18c,5);}
    s.tube([[W[0]-e*.018,W[1]-.026,W[2]+.006],[W[0]-e*.040,W[1]-.060,W[2]+.020],[W[0]-e*.046,W[1]-.092,W[2]+.034]],.0044,BONE,5);
    // Hips and legs. The feet do not quite reach the floor.
    s.oval(e*.074,.965,-.020,.058,.054,.020,BONE);s.oval(e*.100,.985,-.004,.036,.030,.026,BONE);s.ring(e*.044,.892,.004,.026,.009,BONE,.25,e*.5);s.oval(e*.094,.918,.000,.026,.026,.026,SHADE);
    const K1=[e*.080,.505,.006],A=[e*.078,.118,-.010];
    s.oval(e*.112,.912,.002,.024,.024,.024,BONE);s.tube([[e*.112,.912,.002],[e*.136,.872,-.004],[e*.112,.70,.010],K1],.0145,BONE,10);for(const q of [-1,1])s.oval(K1[0]+q*.018,K1[1]+.004,K1[2]-.002,.019,.022,.024,BONE);s.oval(K1[0],K1[1]+.022,K1[2]+.032,.017,.020,.009,0xd0c6a4);
    s.oval(K1[0],K1[1]-.034,K1[2],.034,.012,.024,BONE);s.tube([[K1[0]-e*.004,K1[1]-.036,K1[2]+.004],[e*.078,.30,.010],[A[0]-e*.006,A[1]+.004,A[2]]],.0118,BONE,8);s.tube([[K1[0]+e*.028,K1[1]-.046,K1[2]-.008],[e*.106,.30,-.006],[A[0]+e*.022,A[1]-.004,A[2]-.004]],.0056,0xbdb18c,8);
    s.oval(A[0],A[1]-.022,A[2]-.004,.024,.018,.030,BONE);s.oval(A[0],A[1]-.042,A[2]-.036,.019,.020,.030,SHADE);s.rounded(A[0],A[1]-.040,A[2]+.040,.048,.018,.070,.007,BONE);for(let f=0;f<5;f++)s.tube([[A[0]+(f-2)*.0105,A[1]-.042,A[2]+.070],[A[0]+(f-2)*.0135,A[1]-.050,A[2]+.110],[A[0]+(f-2)*.0145,A[1]-.056,A[2]+.140-.004*Math.abs(f-1)]],f?.0042:.0058,BONE,4);
  }
  s.rounded(0,.965,-.052,.066,.090,.026,.010,BONE,-.22);s.box(0,.905,-.040,.020,.040,.012,SHADE,0,0,.3);s.box(0,.876,.026,.022,.022,.016,SHADE);
  // The name plate on its cord: the paper in it is blank.
  s.of('cloth');for(const e of [-1,1])s.tube([[e*.030,1.475,-.030],[e*.056,1.40,.050],[e*.030,1.19,.110],[e*.006,1.105,.118]],.0022,0x7d3b31,9);
  s.of('metal');s.box(0,1.100,.120,.018,.014,.004,steel);s.of('plain');s.rounded(0,1.060,.121,.112,.068,.005,.002,0xe6e0cc);s.box(0,1.088,.1242,.112,.012,.001,0x2f5c54);s.box(0,1.050,.1242,.076,.0016,.001,0x8a8f84);s.of();
};
/** The skull turns on the neck; its own place is the first bone of the spine. */
const skull=s=>{
  s.of('plain');s.oval(0,.092,-.010,.070,.076,.088,BONE);s.oval(0,.120,.024,.062,.052,.056,BONE);s.rounded(0,.044,.050,.088,.070,.060,.022,BONE);
  for(const e of [-1,1]){s.oval(e*.030,.070,.074,.0195,.0165,.014,DARK);s.tube([[e*.012,.089,.084],[e*.032,.095,.080],[e*.054,.082,.062]],.0056,BONE,6);s.tube([[e*.048,.046,.062],[e*.064,.050,.034],[e*.068,.056,-.004]],.0050,BONE,6);s.oval(e*.046,.044,.066,.013,.010,.010,BONE);s.oval(e*.058,.086,.022,.012,.022,.020,SHADE);}
  s.oval(0,.040,.084,.0088,.0130,.006,DARK);s.box(0,.060,.088,.010,.020,.010,BONE);
  s.rounded(0,.012,.066,.058,.024,.030,.009,BONE);for(let i=0;i<8;i++)s.box((i-3.5)*.0068,-.002,.080-.0016*(i-3.5)**2*.5,.0058,.012,.005,0xd8d0b4);s.of();
};
const jaw=s=>{
  s.of('plain');for(const e of [-1,1])s.tube([[e*.050,.040,-.002],[e*.048,.006,.006],[e*.040,-.026,.034],[e*.018,-.034,.068]],.0068,BONE,9);
  s.rounded(0,-.032,.068,.050,.022,.020,.008,BONE);for(let i=0;i<8;i++)s.box((i-3.5)*.0066,-.014,.076-.0015*(i-3.5)**2*.5,.0056,.011,.005,0xd0c8ab);s.of();
};

// ---- where they stand ---------------------------------------------------------------------------------------
const at=(zoneId,x,z)=>[FLOOR_CORNERS[zoneId][0]+x,FLOOR_CORNERS[zoneId][1]+z];
export const FOYER_PLACES=Object.freeze({model:at('first_campus_8f',-4.75,3.55),lung:at('first_campus_8f',4.95,3.55),skeleton:at('first_campus_3f',-5.0,3.7)});

/** The furniture of it; what moves is added with the moments. */
export function foyerPieces(zone,zoneId){
  if(zoneId==='first_campus_8f'){
    const [x,z]=FOYER_PLACES.model,model=stand(zone,'hospital-model',hospitalModel,x,z,0,{name:'Foyer_Model'});
    const glass=new THREE.Mesh(new THREE.BoxGeometry(2.07,.94,1.17),new THREE.MeshStandardMaterial({color:0x9fc3ba,roughness:.16,transparent:true,opacity:.10,depthWrite:false}));
    glass.position.set(0,1.175,0);glass.name='Foyer_ModelGlass';glass.raycast=()=>{};model.add(glass);
    for(const [dz,yaw] of [[.602,0],[-.602,P]])hang(zone,plaque('青嶺醫療中心　院區模型',['第一院區　八層','第二院區　五層　／　跨院天橋']),.52,.21,x,.37,z+dz,yaw,{name:'Foyer_ModelPlaque'});
    hang(zone,storeys(),.062,8*STOREY,x+ONE[0]-ONE[1]/2-.048,TOP+4*STOREY,z+ONE[2]/2+.004,0,{name:'Foyer_ModelStoreys'});
    const [u,v]=FOYER_PLACES.lung;stand(zone,'iron-lung',ironLung,u,v,P,{name:'Foyer_Lung'});
    hang(zone,plaque('鐵肺',['民國四十八年　小兒麻痺病房','停用後移交院史館']),.40,.162,u+.12,.62,v+.445,0,{name:'Foyer_LungPlaque'});
    hang(zone,plaque('鐵肺',['民國四十八年　小兒麻痺病房','停用後移交院史館']),.40,.162,u+.12,.62,v-.445,P,{name:'Foyer_LungPlaque'});
  }
  if(zoneId==='first_campus_3f'){const [x,z]=FOYER_PLACES.skeleton;stand(zone,'skeleton',skeleton,x,z,.55,{name:'Foyer_Skeleton'});}
}

/** The moments, with the tools of RoomMoments.js. */
export const foyerMoments=({piece,glow,lit,ramp,swell})=>({
  first_campus_8f(zone,m){
    const root=new THREE.Group();root.name='RoomMoments_Foyer';zone.zoneGroup.add(root);
    const [x,z]=FOYER_PLACES.model,model=zone.zoneGroup.getObjectByName('Foyer_Model'),y=TOP+5*STOREY+.042,face=z+ONE[2]/2+.0045,w=ONE[1]/7;
    const windows=c=>{for(let i=0;i<7;i++){const g=c.createLinearGradient(0,0,0,40);g?.addColorStop?.(0,'#ffe7ad');g?.addColorStop?.(1,'#d99a4a');c.fillStyle=g||'#ffd790';c.fillRect(i*64+12,3,40,34);}};
    const front=glow(root,'model-lit',448,40,windows,ONE[1],.039,x+ONE[0],y,face),back=glow(root,'model-lit',448,40,windows,ONE[1],.039,x+ONE[0],y,z-ONE[2]/2-.0045,P);
    const who=c=>{c.fillStyle='#14100c';c.beginPath();c.ellipse(20,13,6,7,0,0,7);c.fill();c.beginPath();c.moveTo(9,40);c.quadraticCurveTo(10,21,20,20);c.quadraticCurveTo(30,21,31,40);c.fill();};
    const child=[1,-1].map(side=>glow(root,'model-who',40,40,who,w*.62,.034,x+ONE[0]+side*w,y,side>0?face+.001:z-ONE[2]/2-.0055,side>0?0:P));
    m.add(model,{id:'HOSPITAL_MODEL',label:'看看院區模型',long:9,hold:4,when:2.4,say:['模型一共八層。六樓沒有標牌，窗戶卻自己亮了。','六樓又亮了。中間那扇窗裡，多了一個小小的人，面對著我。'],
      sound:(s,p)=>{S.clickSound(s,p);S.lampSound(s,p,true);},play:(t,n)=>{const k=swell(t,.5,1.0,7.4,8.7)*(t<1.6?.72+.28*sin(t*31):1);lit(front,k);lit(back,k);for(const c of child)lit(c,n%2===0&&n>0?swell(t,1.9,2.3,6.8,7.4):0);}});
    const [u,v]=FOYER_PLACES.lung,lung=zone.zoneGroup.getObjectByName('Foyer_Lung'),pump=piece(root,'lung-bellows',bellows,u+.968,AXIS,v,P);
    const beats=[.4,3.0,5.6];
    m.add(lung,{id:'IRON_LUNG',label:'看看那台鐵肺',long:8.8,hold:1.5,when:2.7,say:['幫浦自己動了。皮囊鼓起來，又癟下去，裡面有人在換氣。','又動了三下才停。枕頭中間是凹的，摸起來還有點溫。'],
      sound:(s,p)=>S.lungSound(s,p,beats),play:t=>{let k=0;for(const b of beats)k=Math.max(k,swell(t,b,b+1.1,b+1.3,b+2.4));pump.scale.x=1-.52*k;}});
  },
  first_campus_3f(zone,m){
    const body=zone.zoneGroup.getObjectByName('Foyer_Skeleton');if(!body)return;
    const head=piece(body,'skull',skull,0,1.548,-.040),chin=piece(head,'jaw',jaw,0,0,0),aside=-.95;
    m.add(body,{id:'SKELETON',label:'看看教學用的骨架',long:7.6,hold:3,when:2.0,say:['頭骨自己轉過來，正對著我。胸前的名牌是空白的。','又轉過來。下巴動了兩下，像在問我叫什麼名字。'],
      sound:(s,p,n)=>{S.slideSound(s,p,1.1);if(n%2===0)S.knockSound(s,p,[2.35,2.95],620);},
      play:(t,n)=>{const k=ramp(t,.3,1.6)-ramp(t,5.6,7.2),talk=n%2===0&&n>0?Math.max(swell(t,2.1,2.3,2.3,2.42),swell(t,2.7,2.9,2.9,3.02)):0;head.rotation.y=aside*(1-k);head.rotation.x=.16*(1-k);chin.rotation.x=.30*talk;}});
    // In 302: the label of the seventh pigeonhole, the one with nothing in it (SouthRooms.js).
    const rack=zone.zoneGroup.getObjectByName('South_DepositRack'),tag=piece(rack,'rack-tag',s=>{s.of('cloth');s.tube([[0,0,0],[.004,-.07,0]],.0025,0x7a6a48,2);s.of('plain');s.box(.004,-.125,0,.075,.115,.003,0xd8c9a0);s.box(.004,-.11,.002,.04,.012,.001,0x8d3b30);s.of();},.30,1.20,.222);
    m.add(rack,{id:'DEPOSIT_RACK',label:'看看架上沒人領的東西',long:5,hold:1.2,when:1.2,say:['每件都綁著號碼牌，日期都是十月十二日。七號格是空的。','七號的牌子還在晃。灰塵上有個四方的印子，剛被拿走。'],
      sound:(s,p)=>S.knockSound(s,p,[.3,.8,1.3],900),play:t=>{tag.rotation.z=.5*Math.sin(t*6.5)*Math.max(0,1-t/4.6)*Math.min(1,t*4);}});
    // In the storeroom: the one that was lent out on the twelfth.
    const chair=piece(zone.zoneGroup,'store-chair',wheelchair,13.65,0,10.85,P);
    m.add(chair,{id:'STORE_CHAIR',label:'看看那台輪椅',long:6.4,hold:2.6,when:1.8,say:['輪椅自己往前滑了半步，停在我面前。煞車是踩著的。','又滑過來。椅面是凹的，剛剛還有人坐著。'],
      sound:(s,p)=>S.slideSound(s,p,1.3),play:t=>{chair.position.z=10.85-.42*(ramp(t,.2,1.7)-ramp(t,4.3,6.1));}});
  }
});
