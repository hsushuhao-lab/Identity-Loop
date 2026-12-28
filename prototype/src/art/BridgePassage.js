// BridgePassage.js - first campus, eighth floor: the glazed passage from the gallery to the sky bridge. Windows to both
// sides, steel ribs overhead, and between the benches what the house has kept of its bridge. To the north lies a flat
// roof with the washing lines; to the south one looks over a strip of roof and down onto the terrace of the seventh floor,
// with the roof garden on the other side. Walls and places: world/shared/GalleryPlan.js; the door to the bridge, the
// portraits, the camera and the signs are the zone's own. Metres, and all of it where it stands.
import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import {PASSAGE} from '../world/shared/GalleryPlan.js';
import {nightTexture} from './ArtPass2Assets.js';
import {aged,pen} from './FittedPieces.js';
import * as K from './WingKit.js';
import {coatHung,wheelchair} from './FinishPieces.js';

const H=Math.PI/2,P=Math.PI,{sin,cos}=Math,{printed,words}=K,{iron,steel,chrome,cream,white,oak,walnut,brass,wine}=K.C;
const {rect:[X1,Z1,X2,Z2],mid:MID,mouth:MOUTH,door:DOOR,rib}=PASSAGE,LONG=X2-X1,HALF=(X1+X2)/2,T=.22;
const SILL=.9,HEAD=2.7,TALL=3.2,PIER=.22;
/** Which of the six bays have a window. The others are wall: the portraits, the drawing and its camera, the register. */
const NORTH=[0,1,1,1,0,1],SOUTH=[0,1,1,0,1,1];
const over=name=>({solid:false,name:'Wing_over_'+name}),loose={solid:false};
const caption=(title,line)=>words(340,104,c=>{c.fillStyle='#3a3a30';c.font='bold 34px serif';c.fillText(title,18,45,304);c.font='25px serif';c.fillStyle='#5d5846';c.fillText(line,18,84,304);},'#d9d2ba');

// ---- walls of glass --------------------------------------------------------------------------------------------
/** One long side: parapet and header run through, piers and closed bays stand between them, the rest is glass. */
function side(w,at,out,bays){
  const {zone,group}=w,gf=zone.gf,centre=at+out*T/2,wall=(a,b,low,high)=>gf.buildWall(group,[],(a+b)/2,(low+high)/2,centre,b-a,high-low,T);
  wall(X1-T,X2+T,0,SILL);wall(X1-T,X2+T,HEAD,TALL);w.solid(HALF,centre,LONG+2*T,T,TALL);
  const shut=[];for(let k=0;k<6;k++){const from=k?rib(k)-PIER:X1-T;if(!bays[k])shut.push([from,k<5?rib(k+1)+PIER:X2+T]);else if(k&&bays[k-1])shut.push([rib(k)-PIER,rib(k)+PIER]);}
  if(bays[5])shut.push([X2-.10,X2+T]);for(const [a,b] of shut)wall(a,b,SILL,HEAD);
  const glass=w.pane??=Object.assign(w.materials.glass.clone(),{side:THREE.DoubleSide,transparent:true,opacity:.16,depthWrite:false}),pane=new THREE.Mesh(new THREE.PlaneGeometry(LONG,HEAD-SILL),glass);
  pane.position.set(HALF,(SILL+HEAD)/2,centre+out*.03);pane.name='WingPane';group.add(pane);
  // Sash bars, a sill to lean on, and the rail that goes on along the whole bridge.
  const bars=w.put('passage-bars-'+(out<0?'n':'s'),s=>{
    const edge=k=>[rib(k)+(k?PIER:0),k===5?X2-.10:rib(k+1)-PIER];
    bays.forEach((open,k)=>{
      if(!open)return;const [a,b]=edge(k),m=(a+b)/2,l=b-a;s.of('metal');
      for(const x of [a+.035,m,b-.035])s.box(x,1.8,0,.07,1.8,.12,0x59655f);s.box(m,2.28,0,l,.045,.08,0x59655f);for(const y of [SILL+.02,HEAD-.02])s.box(m,y,0,l,.05,.16,0x59655f);
      s.of('wood');s.box(m,SILL+.012,-out*.13,l+.06,.036,.20,0x6d5138);
      s.of('metal');s.tube([[a+.02,1.06,-out*.21],[b-.02,1.06,-out*.21]],.021,0xa3aaa2,1);for(let i=0;i<4;i++)s.tube([[a+.18+i*(l-.36)/3,.86,-out*.115],[a+.18+i*(l-.36)/3,.98,-out*.20],[a+.18+i*(l-.36)/3,1.05,-out*.21]],.0085,0x8b938b,4);
    });s.of();
  },0,centre,0,{solid:false,name:'WingLining'});bars.castShadow=false;
}
/** Portal frames where the bays meet, as the bridge has them, and the joints in the floor under them. */
const ribs=s=>{
  for(let k=1;k<6;k++){
    const x=rib(k);s.of('metal');for(const e of [-1,1]){const z=MID+e*2.045;s.box(x,1.57,z,.13,3.14,.09,0x55625c);s.box(x,1.57,z-e*.05,.20,3.14,.014,0x65726b);s.box(x,2.78,z-e*.17,.05,.50,.05,0x55625c,0,0,-e*.72);for(const y of [.16,.30,2.52])for(const d of [-.07,.07])s.box(x+d,y,z-e*.060,.022,.022,.010,0x8d968e);}
    s.box(x,3.11,MID,.13,.13,4.16,0x55625c);s.box(x,3.045,MID,.20,.014,4.10,0x65726b);s.box(x,.004,MID,.035,.008,4.10,0x2b3230);
  }
  // The last plate before the door gives a little under one's feet.
  s.box(DOOR,.003,MID,.30,.006,2.62,0x59635e);s.box(DOOR-.66,.006,MID,.62,.012,2.56,0x59635e);for(let i=0;i<9;i++)for(let j=0;j<3;j++)s.box(DOOR-.86+j*.2,.0135,MID-1.12+i*.28,.10,.004,.018,0x77817a,0,(i+j)%2?.7:-.7);s.of();
};
/** What the moon leaves on the floor. */
function moonlight(w){
  const at=[],quad=(a,b,c,d)=>at.push(...a,...b,...c,...a,...c,...d);
  SOUTH.forEach((open,k)=>{if(!open)return;const a=rib(k)+PIER,b=rib(k+1)-PIER,m=(a+b)/2;for(const [p,q] of [[a+.10,m-.06],[m+.06,b-.10]]){const y=.0145,n=-8.62,f=-10.45,u=.85;quad([p-.38,y,n],[q-.38,y,n],[q-.38-u,y,f],[p-.38-u,y,f]);}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(at,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x86a9bd,transparent:true,opacity:.105,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  m.name='Passage_Moonlight';m.raycast=()=>{};m.renderOrder=2;w.group.add(m);
}

// ---- out there -------------------------------------------------------------------------------------------------
const WALL=0x4f5953,ROOF=0x474c46;
const cowl=(s,x,z)=>{s.of('metal');s.cylinder(x,.16,z,.10,.10,.62,0x7b847d);s.cylinder(x,.52,z,.19,.13,.12,0x8a938b);};
const chiller=(s,x,z)=>{s.of('metal');s.box(x,.18,z,1.02,.54,.58,0x7f8a82);s.box(x,-.10,z,1.10,.06,.64,iron);for(const d of [-.26,.26]){s.ring(x+d,.462,z,.19,.012,0x4a5551,H);s.cylinder(x+d,.455,z,.17,.17,.008,0x232b29);}for(let i=0;i<5;i++)s.box(x,.03+i*.075,z+.296,.90,.020,.010,0x39423f);};
/** Between the passage and the roof garden: a strip of roof, then the terrace of the floor below lies open to the sky. */
const well=s=>{
  s.of('plain');s.box(HALF,-.21,-6.42,LONG+.4,.18,2.64,ROOF);s.box(HALF,-.04,-5.16,LONG+.4,.24,.14,0x5b6159);for(let i=0;i<14;i++)s.box(X1+1+i*1.7,-.116,-6.4+.7*sin(i*2.3),1.0+.3*(i%3),.008,.5,i%2?0x50564e:0x41463f,0,i*.7);
  s.of('metal');s.tube([[X1+.3,.02,-5.62],[X2,.02,-5.62]],.045,0x6f7a72,1);for(let i=0;i<9;i++)s.box(X1+.9+i*2.8,-.05,-5.62,.06,.12,.16,0x4c5653);
  for(const x of [2.2,10.6,17.4])chiller(s,x,-6.5);for(const x of [-1.6,6.6,14.0])cowl(s,x,-6.1);
  // The outside of the gallery, of the lift hall, and of the rooms round the terrace below.
  s.of('plain');s.box(X1+.035,1.62,-2.2,.03,3.4,11.2,WALL);s.box(X1+.15,3.32,-2.2,.34,.20,11.2,0x3f4843);s.box(-3.37,1.62,3.372,1.0,3.4,.03,WALL);s.box(-3.4,-.21,-.85,.98,.18,8.6,ROOF);
  s.box(-2.96,-2.0,-.85,.10,3.5,8.6,WALL);s.box(HALF,-1.95,-5.16,LONG+.4,3.5,.12,WALL);s.box(HALF,-1.95,3.50,LONG+.4,3.5,.08,WALL);s.box(20.5,-3.2,-.85,.16,1.0,8.6,0x5b6159);
  s.of('lamp');for(const [x,c] of [[-.4,0x2a3a3c],[2.2,0x2a3a3c],[4.0,0xc79a57],[8.8,0x2a3a3c],[11.2,0x2a3a3c],[14.0,0x8f7747],[18.2,0x2a3a3c]])s.box(x,-1.65,-5.095,1.5,1.2,.01,c);for(const [x,c] of [[.4,0x2a3a3c],[3.4,0x9c7c4a],[6.4,0x2a3a3c],[12.0,0x2a3a3c],[15.0,0x2a3a3c]])s.box(x,-1.75,3.455,1.7,1.0,.01,c);s.of();
};
/** The terrace of the seventh floor from above, its lanterns on. */
const terrace=()=>printed(1024,374,c=>{
  c.fillStyle='#141d1d';c.fillRect(0,0,1024,374);c.strokeStyle='#1d2827';c.lineWidth=2;for(let x=0;x<1024;x+=28){c.beginPath();c.moveTo(x,0);c.lineTo(x,374);c.stroke();}for(let y=0;y<374;y+=28){c.beginPath();c.moveTo(0,y);c.lineTo(1024,y);c.stroke();}
  for(const [x,y] of [[210,190],[520,250],[820,150]]){const g=c.createRadialGradient(x,y,4,x,y,150);g?.addColorStop?.(0,'rgba(238,186,104,.62)');g?.addColorStop?.(.25,'rgba(190,140,76,.26)');g?.addColorStop?.(1,'rgba(190,140,76,0)');c.fillStyle=g||'rgba(190,140,76,.2)';c.fillRect(x-150,y-150,300,300);}
  for(const [x,y,l,d] of [[90,60,230,44],[90,292,230,44],[380,100,44,190],[600,60,230,44],[600,292,300,44],[930,90,44,170]]){c.fillStyle='#2b2f28';c.fillRect(x,y,l,d);for(let i=0;i<(l*d)/150;i++){c.fillStyle=['#22392b','#2c4a35','#1b2e24','#3d5a3c'][i%4];c.beginPath();c.arc(x+((i*37)%l),y+((i*23)%d),6+(i%5)*2,0,7);c.fill();}}
  c.fillStyle='#4b3a29';for(const [x,y,l,d] of [[240,150,70,20],[470,160,20,70],[720,230,70,20]])c.fillRect(x,y,l,d);
});
/** The roof garden behind its parapet, as one sees it from here: the pergola, the arch, the lamp in the glasshouse. */
const beyond=()=>printed(2048,308,c=>{
  const k=2048/23.4,u=x=>(20.4-x)*k,v=y=>308-y*k;c.clearRect(0,0,2048,308);c.lineCap='round';
  const glowAt=(x,y,r,a)=>{const g=c.createRadialGradient(u(x),v(y),3,u(x),v(y),r*k);g?.addColorStop?.(0,`rgba(255,206,126,${a})`);g?.addColorStop?.(.30,`rgba(240,180,100,${a*.34})`);g?.addColorStop?.(1,'rgba(220,160,90,0)');c.fillStyle=g||'rgba(255,200,120,.2)';c.fillRect(u(x)-r*k,v(y)-r*k,2*r*k,2*r*k);};
  // The glasshouse, lit from inside; the shelves in it.
  c.fillStyle='rgba(150,128,84,.50)';c.beginPath();c.moveTo(u(20.2),v(1));c.lineTo(u(20.2),v(2.2));c.lineTo(u(19.4),v(3.0));c.lineTo(u(16.0),v(3.0));c.lineTo(u(15.2),v(2.2));c.lineTo(u(15.2),v(1));c.fill();glowAt(17.6,2.2,1.4,.34);
  c.strokeStyle='#26332f';c.lineWidth=5;for(let i=0;i<=6;i++){const x=15.2+i*5/6;c.beginPath();c.moveTo(u(x),v(1));c.lineTo(u(x),v(2.2));c.lineTo(u(17.7+(x-17.7)*.68),v(3.0));c.stroke();}for(const y of [2.2,3.0]){c.beginPath();c.moveTo(u(y>2.5?19.4:20.2),v(y));c.lineTo(u(y>2.5?16:15.2),v(y));c.stroke();}
  const leaves=(x,y,wide,high,n,tones)=>{for(let i=0;i<n;i++){const a=i*2.4,r=Math.sqrt((i+.5)/n);c.fillStyle=tones[i%tones.length];c.beginPath();c.ellipse(u(x)+cos(a)*r*wide*k,v(y)+sin(a)*r*high*k,4+i%4*2,2.5+i%3*1.5,a,0,7);c.fill();}},dark=['#14231d','#1b2f26','#22392d','#101c17'];
  // The pergola and what grows over it, the arch at its end, two trees.
  c.strokeStyle='#2c2a22';c.lineWidth=9;for(const x of [3.6,5.8,8.0,10.1]){c.beginPath();c.moveTo(u(x),v(1));c.lineTo(u(x),v(2.55));c.stroke();}c.lineWidth=11;c.beginPath();c.moveTo(u(3.3),v(2.6));c.lineTo(u(10.4),v(2.6));c.stroke();leaves(6.8,2.72,3.6,.24,260,dark);for(let i=0;i<9;i++){const a=P*i/8;leaves(9.9-.95*cos(a),i%8?1.55+1.05*sin(a):1.5,.26,.24,16,['#4a2a3c','#1b2f26','#14231d','#5d3850']);}
  for(const [x,h] of [[13.4,2.7],[1.0,2.5]]){c.strokeStyle='#211d17';c.lineWidth=10;c.beginPath();c.moveTo(u(x),v(1));c.lineTo(u(x+.1),v(h-.4));c.stroke();leaves(x,h,1.0,.55,200,dark);}
  for(const x of [2.4,7.0,11.8]){glowAt(x,1.75,.55,.42);c.fillStyle='#e9b566';c.fillRect(u(x)-5,v(1.85),10,14);}for(let x=-2.6;x<20.2;x+=.62)leaves(x,1.12+.10*sin(x*3),.42,.22,16,dark);
  // The parapet with its rail.
  c.fillStyle='#3d4742';c.fillRect(0,v(1),2048,k);c.fillStyle='#525d56';c.fillRect(0,v(1.03),2048,5);c.fillStyle='#46524c';for(const y of [1.42,1.24])c.fillRect(0,v(y),2048,4);for(let x=-3;x<20.4;x+=1.5)c.fillRect(u(x)-2,v(1.42),4,.42*k);
});
/** North: a flat roof up to the outer wall. */
const northRoof=s=>{
  s.of('plain');s.box(HALF,-.21,-15.4,LONG+.4,.18,6.3,ROOF);for(let i=0;i<22;i++)s.box(X1+1+(i*5.3)%22.5,-.116,-13.2-(i*1.9)%4.8,1.1+.3*(i%3),.008,.7,i%2?0x50564e:0x40453e,0,i*.7);
  s.box(HALF,.13,-18.42,LONG+.4,.50,.18,0x5b6159);s.box(HALF,.395,-18.42,LONG+.4,.05,.26,0x6b7168);s.box(X2+.10,.13,-15.4,.18,.50,6.2,0x5b6159);
  s.box(X1+.035,1.62,-14.6,.03,3.4,4.6,WALL);s.box(-3.32,1.62,-17.6,.03,3.4,1.7,WALL);s.box(X1+.20,3.32,-15.3,.42,.20,6.1,0x3f4843);
  // The head of a staircase, a lamp over its door.
  s.box(17.9,1.02,-16.7,2.7,2.3,2.2,0x565f58);s.box(17.9,2.22,-16.7,2.96,.12,2.46,0x3f4843);s.of('metal');s.box(17.5,.92,-15.585,.94,1.96,.04,0x3b4743);s.box(17.86,.90,-15.55,.04,.16,.04,chrome);s.of('lamp');s.box(17.5,2.02,-15.54,.26,.12,.10,0xf0c47e);
  chiller(s,9.2,-13.6);chiller(s,10.7,-13.6);cowl(s,1.2,-14.0);cowl(s,12.2,-13.2);cowl(s,15.0,-14.4);
  s.of('metal');s.tube([[8.4,.05,-14.2],[8.4,.05,-17.2],[1.0,.05,-17.2]],.06,0x6f7a72,8,.05);s.box(4.6,.10,-16.6,6.2,.42,.52,0x77827a);for(let i=0;i<6;i++)s.box(1.8+i*1.15,.10,-16.6,.03,.46,.56,0x515c56);
  s.cylinder(14.6,2.0,-17.6,.03,.03,4.2,0x59645e);for(const y of [2.8,3.3,3.8])s.box(14.6,y,-17.6,1.1-(y-2.8)*.5,.018,.018,0x7d8780);s.of('lamp');s.oval(14.6,4.14,-17.6,.05,.06,.05,0xd2472f);s.of();
};
/** The washing lines of the wards: five places, sheets in the first, the third and the last. */
const PEG=1.18,washing=s=>{
  s.of('metal');for(const e of [-1,1]){s.cylinder(e*3.1,1.02,0,.026,.026,2.04,0x7d8883);s.cylinder(e*3.1,.03,0,.20,.22,.06,iron);s.box(e*3.1,1.98,0,.03,.03,.40,0x7d8883);}s.of('rubber');for(const z of [-.18,.18])s.box(0,1.985,z,6.2,.008,.008,0xaeb2a6);
  for(const [i,c] of [[-2,0x8f9a98],[0,0xa09f90],[2,0x87938f]]){s.of('cloth');s.drape(i*PEG,1.985,.18,1.02,.62+.10*(i&1),3,.040,c);s.of('wood');for(const e of [-1,1])s.box(i*PEG+e*.44,2.0,.18,.014,.07,.022,oak);}s.of();
};
/** What the garden and its glasshouse see of all this: the same strip and terrace, and behind them the lit side of the
    passage. The bridge that goes on from there is the zone's. */
export function passageOutside(w){
  const put=(kind,build,name)=>w.put(kind,build,0,0,0,{solid:false,name});put('passage-well',well,'Garden_Roofs');put('passage-side',facade,'Garden_Passage');
  w.paper(terrace(),23.3,8.5,HALF+.45,-3.60,-.85,0,{glow:true,pitch:-H,name:'Garden_Terrace'});
  w.paper(facadeWindows(),LONG+.2,1.74,HALF,1.81,Z2+.325,0,{glow:true,name:'Garden_PassageWindows'});
}
const facade=s=>{
  const z=Z2+T+.02;s.of('plain');s.box(HALF,.40,z,LONG+.5,1.04,.12,0x454f4a);s.box(HALF,2.96,z,LONG+.5,.54,.12,0x454f4a);s.box(HALF,3.30,MID,LONG+.7,.14,5.0,0x2f3834);
  for(let k=0;k<=6;k++){s.box(rib(k),.42,z+.05,.24,.96,.10,0x505b55);s.box(rib(k),2.98,z+.05,.24,.56,.10,0x505b55);}
  s.of('metal');for(const y of [.93,2.68])s.box(HALF,y,z+.062,LONG,.045,.04,0x6a746c);s.of();
};
const facadeWindows=()=>words(2048,146,c=>{
  const k=2048/(LONG+.2),u=x=>(x-X1+.1)*k,g=c.createLinearGradient(0,0,0,146);g?.addColorStop?.(0,'#5b7068');g?.addColorStop?.(.6,'#415652');g?.addColorStop?.(1,'#2a3a38');c.fillStyle=g||'#4b615a';c.fillRect(0,0,2048,146);
  c.fillStyle='rgba(20,38,48,.55)';for(let b=0;b<6;b++)if(NORTH[b])c.fillRect(u(rib(b))+24,20,(rib(1)-rib(0))*k-48,92);
  c.fillStyle='rgba(240,242,214,.75)';for(const b of [.5,2.5,5.5])c.fillRect(u(rib(b))-56,6,112,7);
  c.fillStyle='#1c2724';for(let b=0;b<6;b++)c.fillRect(u(rib(b)+2.02)-3,0,6,146);
  c.fillStyle='#262e2b';SOUTH.forEach((open,b)=>{if(!open)c.fillRect(u(rib(b)),0,(rib(1)-rib(0))*k,146);});
  c.fillStyle='#343f3a';for(let b=0;b<=6;b++)c.fillRect(u(rib(b))-10,0,20,146);
  // Somebody in a white coat, not walking.
  const x=u(18.1);c.fillStyle='#1a211f';c.beginPath();c.arc(x,52,10,0,7);c.fill();c.fillStyle='#97a398';c.beginPath();c.moveTo(x-18,146);c.lineTo(x-15,80);c.quadraticCurveTo(x,62,x+15,80);c.lineTo(x+19,146);c.fill();c.fillStyle='#4a564f';c.fillRect(x-1.5,74,3,72);
});

// ---- what stands in it: +Z is the front --------------------------------------------------------------------------
const settle=s=>{
  s.of('metal');for(const x of [-.72,.72]){for(const z of [-.17,.17])s.box(x,.19,z,.035,.38,.035,iron);s.box(x,.37,0,.035,.03,.38,iron);s.box(x,.05,0,.035,.02,.36,iron);}s.box(0,.355,0,1.5,.03,.05,iron);
  s.of('wood');s.rounded(0,.395,0,1.72,.05,.44,.012,walnut);s.of('cloth');for(const x of [-.425,.425])s.rounded(x,.445,0,.835,.075,.42,.028,wine);s.of();
};
/** The lamp that hung over the door of the bridge, with its bell and the clock that shut it. */
const signal=s=>{
  s.of('wood');s.box(0,.03,0,.50,.06,.42,walnut);s.box(0,.50,0,.36,.90,.30,0x5b4130);s.box(0,.965,0,.46,.03,.38,walnut);s.box(0,.52,.152,.26,.66,.006,0x6d5138);
  s.of('metal');s.rounded(0,1.21,-.01,.62,.40,.20,.016,0x38443f);s.box(0,1.425,.03,.66,.022,.28,0x2b3230);for(const [x,c] of [[-.16,0x52201a],[.16,0x1a382a]]){s.of('metal');s.ring(x,1.23,.095,.098,.012,0x8d958c);s.of('lamp');s.cylinder(x,1.23,.090,.092,.092,.014,c,H,0,24);s.of('metal');s.shell(x,1.335,.10,[[0,0],[.12,-.02],[.12,-.032],[0,-.012]],.20,0x2b3230);}
  s.box(0,1.055,.092,.44,.045,.006,brass);s.lathe(0,.985,.13,[[.050,0],[.048,.012],[.030,.034],[0,.040]],brass,undefined,16);for(const x of [-.27,.27])for(const y of [1.06,1.36])s.box(x,y,.092,.020,.020,.010,0x9aa29a);s.tube([[.31,1.20,-.02],[.36,1.12,-.02],[.34,.98,-.03]],.010,0x23282a,6);s.of();
};
/** A length of the girder. Eight holes, seven rivets. */
const girder=s=>{
  s.of('wood');s.box(0,.04,0,1.16,.08,.46,iron);s.box(0,.24,0,1.10,.34,.40,0x5b4130);s.box(0,.425,0,1.16,.03,.46,walnut);
  s.of('metal');const y=.455,c=0x77594a;s.box(0,y+.014,0,.98,.028,.26,c);s.box(0,y+.376,0,.98,.028,.26,c);s.box(0,y+.195,0,.98,.336,.022,0x6b5145);s.box(-.30,y+.195,.022,.34,.27,.022,0x7d6150);s.box(.24,y+.195,.022,.42,.27,.022,0x7d6150);
  for(let i=0;i<8;i++){const x=-.40+(i%4)*.265,h=y+.115+(i>3?.16:0);if(i===7)s.cylinder(x,h,.0345,.021,.021,.004,0x0f1413,H,0,14);else s.oval(x,h,.036,.024,.024,.017,0x8d7365);}
  for(const e of [-1,1])s.box(e*.4905,y+.195,0,.002,.38,.20,0x9a8d80);s.of();
};
/** Desk to stand at: the book of those who crossed. */
const register=s=>{
  s.of('wood');s.box(0,.03,0,.60,.06,.44,walnut);s.box(0,.52,-.02,.44,.92,.30,0x5b4130);s.box(0,.55,.134,.34,.62,.008,0x6d5138);s.box(0,1.01,0,.70,.032,.48,walnut,0,0,.20);s.box(0,.957,.232,.70,.05,.022,walnut,0,0,.20);
  s.of('plain');s.box(0,1.034,.0,.54,.022,.35,0x3c4b47,0,0,.20);for(const e of [-1,1])s.box(e*.125,1.050,0,.245,.014,.32,0xd8cfb4,0,0,.20);
  s.of('metal');s.tube([[-.28,1.06,-.20],[-.29,1.30,-.19],[-.20,1.40,-.12],[-.10,1.385,-.06]],.009,brass,10);s.lathe(-.08,1.335,-.05,[[.075,0],[.068,.022],[.026,.052],[0,.058]],0x35584d,undefined,18);s.tube([[.30,1.03,.02],[.33,.90,.10],[.31,.84,.17],[.30,.985,.18]],.0026,0x5b5b52,8);
  s.of('lamp');s.oval(-.08,1.338,-.05,.034,.022,.034,0xf6d694);s.of('plastic');s.cylinder(.275,1.012,.11,.0055,.0055,.15,0x27445c,1.35,.25,8);s.of();
};
const pages=()=>printed(512,336,c=>{
  aged(c,512,336,'#ddd2b2');c.strokeStyle='#a99a78';for(let i=0;i<9;i++)for(const x of [14,268]){c.beginPath();c.moveTo(x,62+i*28);c.lineTo(x+230,62+i*28);c.stroke();}c.fillStyle='rgba(60,40,20,.25)';c.fillRect(250,0,12,336);
  c.fillStyle='#4a3a28';c.font='bold 22px serif';c.fillText('過橋登記',22,40,200);c.fillText('第一院區端',276,40,200);
  ['01:19　由二院來','輪椅　一台','推　一位　坐　一位','姓名'].forEach((t,i)=>pen(c,t,20,84+i*28,20,'#34403b',{family:'cursive'}));['01:36　往二院','人數　一','姓名'].forEach((t,i)=>pen(c,t,276,84+i*28,20,'#34403b',{family:'cursive'}));
});
const drawing=()=>words(1088,544,c=>{
  c.fillStyle='rgba(20,60,74,.16)';for(let x=0;x<1088;x+=34)c.fillRect(x,0,1,544);for(let y=0;y<544;y+=34)c.fillRect(0,y,1088,1);
  c.strokeStyle=c.fillStyle='#d8dcc8';c.lineWidth=3;const L=190,R=898,top=196,low=252;
  // Two houses on their hillsides, and what spans the valley between them.
  c.beginPath();c.moveTo(20,452);c.lineTo(L-10,446);c.bezierCurveTo(330,470,360,520,544,520);c.bezierCurveTo(720,520,760,430,R+10,404);c.lineTo(1068,396);c.stroke();
  for(const [x,w,y,b,n] of [[34,L-34,142,446,8],[R,156,172,404,5]]){c.strokeRect(x,y,w,b-y);for(let f=0;f<n;f++)for(let i=0;i<5;i++)c.strokeRect(x+12+i*(w-20)/5,y+10+f*(b-y)/n,(w-20)/5-10,(b-y)/n-18);}
  c.lineWidth=4;c.strokeRect(L,top,R-L,low-top);c.lineWidth=2;for(let i=0;i<12;i++){const a=L+i*(R-L)/12,b=a+(R-L)/12;c.beginPath();c.moveTo(a,low);c.lineTo((a+b)/2,top);c.lineTo(b,low);c.stroke();c.beginPath();c.moveTo(b,top);c.lineTo(b,low);c.stroke();}
  for(const x of [L+236,R-236]){c.strokeRect(x-9,low,18,x<544?256:246);c.strokeRect(x-20,low,40,10);}
  c.lineWidth=1.5;c.beginPath();c.moveTo(L,150);c.lineTo(R,150);for(const x of [L,R]){c.moveTo(x,138);c.lineTo(x,190);}c.stroke();
  c.font='bold 38px serif';c.fillText('跨院天橋　立面圖',300,70,500);c.font='24px serif';c.fillText('六十公尺　十二跨',446,138,220);c.font='21px serif';c.fillText('第一院區',66,486,130);c.fillText('第二院區',916,446,130);c.fillText('比例　百分之一　　核定　　　　複核',300,108,480);
  // The square for the one who checked it: a stamp, scratched away.
  c.strokeStyle='#b8674f';c.lineWidth=3;c.strokeRect(800,62,54,54);c.strokeStyle='rgba(216,220,200,.75)';for(let i=0;i<13;i++){c.beginPath();c.moveTo(796+i*5,118-(i%3)*6);c.lineTo(812+i*4,60+(i%4)*5);c.stroke();}
},'#1f4350');
const frame=(w,h)=>s=>{s.of('wood');for(const e of [-1,1]){s.rounded(0,e*(h/2+.028),.012,w+.112,.056,.045,.008,0x3b281d);s.rounded(e*(w/2+.028),0,.012,.056,h+.002,.045,.008,0x3b281d);}s.of('metal');for(const e of [-1,1]){s.box(0,e*(h/2-.004),.026,w,.007,.008,brass);s.box(e*(w/2-.004),0,.026,.007,h,.008,brass);}s.of();};
/** Four places on the floor, two chairs in them; the one that moves is hung there by its moment, and one is missing. */
const PLACES=[13.0,13.82,14.64,15.46],GAP=2;
const chairs=s=>{
  s.of('plain');for(let k=0;k<=4;k++)s.box(PLACES[0]-.41+k*.82-14.23,.004,0,.03,.006,1.12,cream);s.of();
  for(const k of [0,3]){const from=s.mark();wheelchair(s,0,.56,k?0x4b5c60:0x2d3b45);s.turn(from,14.23-PLACES[k],0,-.04,0);}
};
/** A plate on the sill that says what lies out there. */
const plate=s=>{s.of('metal');s.box(0,.10,-.02,.05,.20,.04,0x55625c);s.box(0,.215,.02,.56,.016,.30,0x38443f,0,0,.62);s.box(0,.226,.025,.52,.004,.26,brass,0,0,.62);s.of();};
const plateWords=()=>words(520,260,c=>{c.strokeStyle='#d8dcc8';c.lineWidth=4;c.beginPath();c.moveTo(20,176);c.lineTo(500,176);c.moveTo(120,176);c.lineTo(120,92);c.moveTo(400,176);c.lineTo(400,92);c.moveTo(120,96);c.lineTo(400,96);c.stroke();c.fillStyle='#d8dcc8';for(const x of [138,226,314])c.fillRect(x,96,72,58);c.font='bold 40px serif';c.fillText('屋頂曬衣場',150,60,240);c.font='27px serif';c.fillText('天亮以前，請把自己的收走',86,224,350);},'#1f3f3d');
/** Something hung here for years: the paper behind it kept its colour, the two nails stayed. */
const paleness=()=>printed(320,240,c=>{c.clearRect(0,0,320,240);c.fillStyle='rgba(206,196,150,.17)';c.fillRect(16,16,288,208);c.strokeStyle='rgba(34,30,20,.34)';c.lineWidth=5;c.strokeRect(14,14,292,212);c.fillStyle='rgba(20,18,14,.8)';for(const x of [92,228]){c.beginPath();c.arc(x,10,4,0,7);c.fill();}});

export function bridgePassage(zone){
  addWing(zone,{id:'8f_passage',name:'天橋走道',rect:[X1,Z1,X2,Z2],height:TALL,openings:[{axis:'z',at:-4,center:MID,width:MOUTH,height:2.7,bare:true}],shared:['west','north','south','east'],blind:{east:[MID-.6,MID+.6]},dado:null,sign:{title:'天橋走道',subtitle:'往第二院區',width:1.7},
    through:[-6.3,-16.9,-4.1,3.6],mass:[[X2,-12.2,41,-7.8]],point:[5.6,1.7,MID],borrow:['8f_garden','8f_garden','8f_garden'],
    lamps:[{x:1.0,z:MID,y:2.72,color:0xc9dadb,power:11,reach:8.5},{x:9.9,z:MID+.2,y:2.72,color:0xffdcae,power:13,reach:9},{x:17.9,z:MID,y:2.72,color:0xd3e2dc,power:14,reach:9}],
    tubes:[[rib(.5),MID],[rib(2.5),MID],[rib(5.5)-.5,MID]],cells:[[X1-.4,Z1-.4,rib(2),Z2+.4],[rib(2),Z1-.4,rib(4),Z2+.4],[rib(4),Z1-.4,X2+.4,Z2+.4]],
    furnish(w){
      side(w,Z1,-1,NORTH);side(w,Z2,1,SOUTH);for(const e of [-1,1])w.wall(DOOR,e<0?Z1-T:MID+1.3,DOOR,e<0?MID-1.3:Z2+T,{thick:T});
      w.put('passage-ribs',ribs,0,0,0,{solid:false,name:'WingLining'});moonlight(w);
      const out=(kind,build,name,x=0,z=0,y=0)=>w.put(kind,build,x,z,0,{y,solid:false,name});out('passage-well',well,'Passage_Roofs');out('passage-north',northRoof,'Passage_NorthRoof');
      w.paper(terrace(),23.3,8.5,HALF+.45,-3.60,-.85,0,{glow:true,pitch:-H,name:'Passage_Terrace'});const far=w.paper(beyond(),23.4,3.52,8.7,1.72,3.44,P,{glow:true,name:'Passage_Garden'});far.material.transparent=true;
      out('passage-tank',K.waterTank,'Passage_Tank',12.6,-16.4,-.12);out('passage-washing',washing,'Passage_Washing',6.0,-14.3,-.12);
      // North side: a bench, the plate, the girder, the register, a bench.
      w.put('settle',settle,2.18,Z1+.30,0,{name:'Wing_Settle'});w.put('roof-plate',plate,6.22,Z1+.02,0,{y:SILL+.03,...over('RoofPlate')});w.paper(plateWords(),.50,.245,6.22,SILL+.2605,Z1+.0475,0,{pitch:-(H-.62),name:'Passage_PlateWords'}).raycast=()=>{};
      w.put('girder',girder,10.3,Z1+.34,0,{name:'Wing_Girder'});w.paper(caption('天橋鋼樑　一截','八個孔，七顆鉚釘'),.34,.104,10.3,.25,Z1+.545,0,{name:'Gallery_Caption'});w.put('plant-tall-monstera-3',K.plantTall('monstera',3),8.78,Z1+.42);
      w.put('crossing-register',register,15.55,Z1+.32,0,{name:'Wing_Register',data:{id:'WING_8F_CROSSING',type:'archive_document',label:'翻看過橋登記簿',documentTitle:'第一院區端　／　夜間過橋登記',
        pages:['01:19　「由二院來。輪椅一台。推的一位，坐的一位。」\n\n推的那位，姓名欄只寫了「支援」。坐的那位，寫的是單號：0217。','下一行是 01:36。「往二院。」人數那一格先寫了二，劃掉，改成一。\n\n輪椅沒有回來。沒有人問，另外一位去了哪裡。']}});
      const sheet=w.paper(pages(),.50,.328,15.55,1.0615,Z1+.32,0,{pitch:-(H-.20),name:'Passage_Pages'});sheet.raycast=()=>{};
      w.paper(paleness(),1.28,.96,13.85,1.86,Z1+.012,0,{name:'Passage_Paleness'}).material.transparent=true;w.put('settle',settle,18.05,Z1+.30,0,{name:'Wing_Settle'});
      // South side: a plant, the lamp of the bridge, a bench, the drawing over the camera, the wheelchairs, a plant.
      w.put('plant-tall-dracaena-5',K.plantTall('dracaena',5),.74,Z2-.42);w.put('bridge-signal',signal,5.15,Z2-.32,P,{name:'Wing_Signal'});w.put('settle',settle,6.95,Z2-.30,P,{name:'Wing_Settle'});
      const map=nightTexture('heritage-portraits','#5b564a'),g=new THREE.PlaneGeometry(.80,.80),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(2+uv.getX(i))/5,(uv.getY(i))/2);
      const crane=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map,color:map?0xffffff:0x5b564a,roughness:.72}));crane.position.set(8.93,1.80,Z2-.030);crane.rotation.y=P;crane.name='Passage_Crane';w.group.add(crane);w.put('frame-80',frame(.80,.80),8.93,Z2-.018,P,{y:1.80,...over('Frame')});w.paper(caption('吊裝天橋','開工那一天，到了六個人'),.34,.104,8.93,1.255,Z2-.012,P,{name:'Gallery_Caption'});
      w.paper(drawing(),1.62,.81,10.35,1.92,Z2-.030,P,{name:'Passage_Drawing'});w.put('frame-162',frame(1.62,.81),10.35,Z2-.018,P,{y:1.92,...over('Frame')});
      w.put('chair-places',chairs,14.23,Z2-.62,P,{name:'Wing_Wheelchairs'});w.paper(words(640,128,c=>{c.fillStyle='#ede4c6';c.font='bold 50px sans-serif';c.textAlign='center';c.fillText('跨院輪椅　用畢請歸還',320,82,600);c.textAlign='left';},'#17403b'),1.30,.26,14.23,2.95,Z2-.012,P,{name:'Passage_ChairSign'});
      w.put('plant-tall-peace-2',K.plantTall('money',4),16.95,Z2-.42);
    }});
}

// ==== what answers (RoomMoments.js) ==============================================================================
export const passageMoments=({piece,glow,lit,ramp,swell},S)=>({
  '8f_passage'(w,m){
    const sign=w.group.getObjectByName('Wing_over_RoofPlate');
    if(sign){
      const line=w.group.getObjectByName('Passage_Washing').position,coat=piece(w.group,'washing-coat',s=>{s.of();coatHung(s,0,-.115,0,white,0,1.0);},line.x-PEG,line.y+1.985,line.z+.18),home=coat.position.x;
      m.add(sign,{id:'PASSAGE_ROOF',label:'看窗外的曬衣場',long:9,hold:4.6,when:2.8,say:['風停了，三條床單都垂下來。只有那件白袍還在動。','我又數一次。三條床單，一件白袍。白袍往天橋那頭，換了一格。'],sound:(s,p)=>S.flutter(s,p),
        play:(t,n)=>{const again=n%2===0&&n>0,k=swell(t,.4,1.4,6.6,8.6),there=again&&t>2.2&&t<8.2;coat.rotation.set(.16*k*sin(t*2.3),.55*k*sin(t*1.1),.20*k*sin(t*2.9));coat.position.x=home+(there?2*PEG:0);}});
    }
    const lamp=w.group.getObjectByName('Wing_Signal');
    if(lamp){
      const lens=(key,rgb)=>glow(lamp,'signal-'+key,96,96,c=>{const g=c.createRadialGradient(48,48,3,48,48,46);g?.addColorStop?.(0,'rgba(255,250,232,1)');g?.addColorStop?.(.28,`rgba(${rgb},.95)`);g?.addColorStop?.(.55,`rgba(${rgb},.40)`);g?.addColorStop?.(1,`rgba(${rgb},0)`);c.fillStyle=g||`rgba(${rgb},.6)`;c.fillRect(0,0,96,96);},.40,.40,key==='red'?-.16:.16,1.23,.112),red=lens('red','226,62,40'),green=lens('green','92,214,136');
      m.add(lamp,{id:'PASSAGE_SIGNAL',label:'按一下天橋的燈號',long:8.4,hold:4.6,when:3.4,say:['綠燈亮了一下，跳回紅燈。鎖門的鐘停在兩點十九分。','又是紅燈。那一晚它亮著的時候，橋上還有人。'],sound:(s,p)=>{S.clickSound(s,p);S.bellSound(s,p,980,1.8);},play:t=>{lit(green,.9*swell(t,.2,.35,1.7,1.9));lit(red,(.82+.18*sin(t*5))*swell(t,2.2,2.35,7.2,8.2));}});
    }
    // The chair of the third place is a hand's breadth ahead of the others when one looks again.
    const row=w.group.getObjectByName('Wing_Wheelchairs');
    if(row){
      const chair=piece(w.group,'passage-chair',s=>wheelchair(s,0,.56,0x5a3a33),PLACES[1],0,Z2-.58,P),wet=glow(w.group,'passage-tracks',512,256,c=>{
        // Out of the empty place, round to the right, on towards the door of the bridge.
        c.clearRect(0,0,512,256);c.lineCap='round';for(const e of [-1,1]){const g=c.createLinearGradient(0,0,512,0);g?.addColorStop?.(0,'rgba(12,26,30,.66)');g?.addColorStop?.(.6,'rgba(12,26,30,.46)');g?.addColorStop?.(1,'rgba(12,26,30,0)');c.strokeStyle=g||'rgba(12,26,30,.5)';c.lineWidth=6;c.beginPath();c.moveTo(44+e*36,250);c.bezierCurveTo(44+e*36,150-e*20,130,86+e*36,508,86+e*36);c.stroke();}
      },3.6,1.8,PLACES[GAP]+1.49,.017,Z2-1.70,0,-H);
      m.add(chair,{id:'PASSAGE_CHAIR',label:'推一下輪椅',long:8.8,hold:4.2,when:2.6,say:['輪椅自己往前滑了半步。煞車是拉著的。','又滑了半步。空著的那一格，地上有兩道濕的輪痕，往天橋去。'],sound:(s,p)=>S.slideSound(s,p,1.8),
        play:(t,n)=>{const k=ramp(t,.4,2.0)-ramp(t,6.6,8.6);chair.position.z=Z2-.58-.42*k;chair.rotation.y=P+.10*k;lit(wet,n%2===0&&n>0?.9*swell(t,2.2,3.2,6.6,8.4):0);}});
    }
  }
});
