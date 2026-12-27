// GalleryHall.js - the eighth floor between its rooms: the long gallery with the photograph at its end, glass cases let
// into the wall of the old hall, and the foyer before the lifts. Walls and places: world/shared/GalleryPlan.js; the hall,
// the museum and the glasshouse are in EighthRooms.js, the garden in ActivityRooms.js.
import * as THREE from 'three';
import * as K from './WingKit.js';
import {stand,hang,framed} from './CorridorKit.js';
import {FLOOR_CORNERS} from '../world/shared/FloorSkeleton.js';
import {GALLERY} from '../world/shared/GalleryPlan.js';
import {foyerPieces} from './FoyerPieces.js';

const H=Math.PI/2,P=Math.PI,{sin,cos}=Math,[ox,oz]=FLOOR_CORNERS.first_campus_8f,{west,cases,wide,sill,head}=GALLERY;
const {iron,chrome,cream,white,oak,walnut,brass}=K.C;
const caption=(title,line)=>K.words(340,104,c=>{c.fillStyle='#3a3a30';c.font='bold 34px serif';c.fillText(title,18,45,304);c.font='25px serif';c.fillStyle='#5d5846';c.fillText(line,18,84,304);},'#d9d2ba');

// ---- the cases: +Z is the glass, the shelf lies at .924 -----------------------------------------------------------
const S=sill+.024,lining=s=>{
  const mid=(sill+head)/2,tall=head-sill;
  s.of('wood');s.box(0,sill+.012,-.17,wide,.024,.54,0x4a3528);s.box(0,head-.010,-.17,wide,.020,.54,0x3b2a20);for(const e of [-1,1])s.box(e*(wide/2-.008),mid,-.17,.016,tall,.54,0x4a3528);
  s.of('lamp');s.box(0,head-.032,.030,wide-.24,.016,.028,0xf6dcae);s.of('metal');s.box(0,head-.045,.062,wide-.03,.065,.012,0x2b3230);
  s.of('wood');for(const e of [-1,1]){s.rounded(0,mid+e*(tall/2+.036),.128,wide+.15,.075,.050,.012,walnut);s.rounded(e*(wide/2+.036),mid,.128,.075,tall,.050,.012,walnut);}
  s.of('metal');for(const e of [-1,1]){s.box(0,mid+e*(tall/2-.005),.134,wide,.009,.020,brass);s.box(e*(wide/2-.005),mid,.134,.009,tall,.020,brass);}s.of();
};
/** The back of a case, lit from its top edge. */
const cloth=tone=>K.printed(340,240,c=>{c.fillStyle=tone;c.fillRect(0,0,340,240);const g=c.createRadialGradient(170,-10,10,170,40,230);g?.addColorStop?.(0,'rgba(255,224,170,.62)');g?.addColorStop?.(.45,'rgba(226,180,120,.24)');g?.addColorStop?.(1,'rgba(20,12,8,.42)');c.fillStyle=g||'rgba(226,180,120,.2)';c.fillRect(0,0,340,240);for(let i=0;i<240;i+=3){c.fillStyle=`rgba(0,0,0,${.03+.03*(i%2)})`;c.fillRect(0,i,340,1);}});
const caps=s=>{for(const [i,x] of [-.50,0,.50].entries()){
  s.of('wood');s.cylinder(x,S+.012,-.16,.090,.105,.024,walnut,0,0,20);s.of('metal');s.cylinder(x,S+.13,-.16,.010,.010,.24,brass);
  s.of('cloth');s.lathe(x,S+.235,-.16,[[.078,0],[.088,.02],[.082,.10],[.055,.145],[0,.155]],0xd9d6c8,undefined,18);s.block(x,S+.305,-.075,.215,.090,.030,.008,0xe2dfd2,-.25);if(i<2)s.box(x,S+.322,-.052,.185,.012,.003,[0x35644f,0x2b3f5c][i],0,0,-.25);
  s.rounded(x+.24,S+.022,-.14,.17,.044,.23,.010,[0x9d9a8c,0x7f8b86,0xb0aa98][i]);}s.of();};
/** Both houses and the sixty metres between them. */
const bridge=s=>{
  s.of('plain');s.box(0,S+.010,-.16,1.52,.020,.42,0x5a5f4e);for(let i=0;i<9;i++)s.oval(-.34+i*.085,S+.026,-.05-.10*((i*3)%4)/4,.040,.026,.034,i%2?0x4d5a41:0x5d6648);
  for(const [x,h,w,n] of [[-.60,.60,.26,8],[.61,.38,.24,5]]){s.of('plain');s.rounded(x,S+.02+h/2,-.16,w,h,.24,.004,0xb8b39c);s.box(x,S+.025+h,-.16,w+.02,.012,.26,0x8d8a78);s.of('rubber');for(let j=0;j<n;j++)for(let i=0;i<5;i++)s.box(x-w*.36+i*w*.18,S+.05+j*(h-.03)/n,-.0395,w*.11,.034,.002,(i*3+j)%7?0x2c3a3c:0xd9b066);}
  s.of('metal');const y=S+.43;s.box(0,y,-.16,.96,.012,.080,0x8d958c);s.box(0,y+.062,-.16,.96,.008,.080,0x7b837b);for(let i=0;i<=12;i++)for(const z of [-.198,-.122])s.box(-.48+i*.08,y+.031,z,.005,.058,.005,0x6b746c);for(const x of [-.20,.20])s.tube([[x,S+.02,-.16],[x,y,-.16]],.009,0x7b837b,1);s.of();
};
/** What the watch carried: a lantern, a bell, and a watch that stands still. */
const watch=s=>{
  s.of('metal');s.lathe(-.50,S,-.17,[[.080,0],[.085,.015],[.070,.045],[.055,.060]],0x5c6a55,undefined,20);for(let i=0;i<4;i++){const a=i*H+.6;s.tube([[-.50+.058*cos(a),S+.055,-.17+.058*sin(a)],[-.50+.064*cos(a),S+.13,-.17+.064*sin(a)],[-.50+.048*cos(a),S+.205,-.17+.048*sin(a)]],.0035,0x5c6a55,3);}
  s.lathe(-.50,S+.205,-.17,[[.058,0],[.062,.012],[.040,.045],[.030,.050],[.028,.075],[0,.085]],0x5c6a55,undefined,20);s.tube([[-.555,S+.215,-.17],[-.56,S+.33,-.17],[-.50,S+.375,-.17],[-.44,S+.33,-.17],[-.445,S+.215,-.17]],.0045,iron,12);s.of('lamp');s.oval(-.50,S+.115,-.17,.030,.045,.030,0xe9b566);
  s.of('metal');s.lathe(.02,S,-.18,[[.090,0],[.088,.012],[.060,.075],[.040,.115],[.014,.128]],brass,undefined,26);s.of('wood');s.lathe(.02,S+.125,-.18,[[.012,0],[.017,.03],[.013,.07],[.020,.095],[0,.108]],walnut,undefined,14);
  s.of('wood');s.block(.50,S+.10,-.20,.20,.20,.030,.008,0x5a2f2a,-.20);s.of('metal');s.cylinder(.50,S+.115,-.178,.058,.058,.016,brass,H-.20,0,30);s.of('plain');s.cylinder(.50,S+.1165,-.1695,.050,.050,.003,0xe4dfcb,H-.20,0,30);
  for(let i=0;i<12;i++){const a=i*P/6;s.box(.50+.042*sin(a),S+.1165+.042*cos(a),-.1672-.0085*cos(a),.0030,.0075,.001,0x2b2620,-a,0,-.20);}for(const [a,l,w] of [[4.15*P/6,.022,.0045],[9*P/30,.034,.0030]])s.box(.50+l/2*sin(a),S+.1165+l/2*cos(a),-.1660-.2*l/2*cos(a),w,l,.001,0x2b2620,-a,0,-.20);
  s.of('metal');s.tube([[.50,S+.18,-.165],[.42,S+.10,-.12],[.36,S+.02,-.08],[.24,S+.006,-.06],[.18,S+.006,-.12]],.0030,brass,12);s.of();
};
/** Something stood here long enough for the cloth to fade round it. */
const nothing=s=>{s.of('cloth');s.box(0,S+.004,-.17,1.30,.008,.40,0x5f3a34);s.cylinder(0,S+.0085,-.17,.150,.150,.001,0x6f2a26,0,0,32);s.of('metal');s.box(.52,S+.045,-.06,.16,.075,.004,brass,0,0,-.35);s.of();};
/** Numbers for those who waited. One hook is empty. */
const tags=()=>K.words(680,400,c=>{c.fillStyle='#5b4130';c.fillRect(0,0,680,400);c.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<400;y+=7)c.fillRect(0,y,680,2);for(let i=0;i<24;i++){const x=22+(i%8)*81,y=26+Math.floor(i/8)*124,n=201+i;c.fillStyle='#b99a5a';c.beginPath();c.arc(x+36,y+6,6,0,7);c.fill();if(n===217)continue;c.save();c.translate(x+36,y+10);c.rotate(.05*sin(n*2));c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-27,5,62,88);c.fillStyle=n%5?'#d8cda6':'#cbbd90';c.fillRect(-31,0,62,88);c.fillStyle='#2e2a22';c.font='bold 27px monospace';c.textAlign='center';c.fillText('0'+n,0,56);c.restore();}c.textAlign='left';});
const EXHIBITS=[
  {kind:'caps',build:caps,tone:'#35524a',title:'護士帽　三代',line:'最後一頂，沒有繡名字'},
  {kind:'bridge',build:bridge,tone:'#5a332d',title:'跨院天橋　模型',line:'兩院之間，六十公尺'},
  {kind:'tags',print:tags,tone:'#35524a',title:'候診號碼牌',line:'0217　沒有歸還'},
  {kind:'watch',build:watch,tone:'#5a332d',title:'巡夜燈・手鈴・懷錶',line:'錶停在四點零九分'},
  {kind:'nothing',build:nothing,tone:'#35524a',title:'第八件展品　出借中',line:'借用人：'}
];
function showcase(zone,z,{kind,build,print,tone,title,line}){
  const loose={solid:false},mid=(sill+head)/2;stand(zone,'case-lining',lining,west,z,H,{...loose,name:'Gallery_Case'});
  hang(zone,cloth(tone),wide-.03,head-sill-.03,west-.432,mid,z,H,{glow:true,name:'Gallery_CaseBack'}).material.transparent=true; // a lit cloth, not a notice
  if(build)stand(zone,'case-'+kind,build,west,z,H,{...loose,name:'Gallery_Exhibit'});
  if(print)hang(zone,print(),1.42,.835,west-.36,mid+.02,z,H,{name:'Gallery_Exhibit'});
  const glass=zone.pane??=Object.assign(zone.gf.materials.glass.clone(),{side:THREE.DoubleSide,transparent:true,opacity:.09,depthWrite:false});
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(wide,head-sill),glass);pane.position.set(west+.115,mid,z);pane.rotation.y=H;pane.name='WingPane';pane.raycast=()=>{};zone.zoneGroup.add(pane);
  hang(zone,caption(title,line),.40,.122,west+.158,sill-.222,z,H,{name:'Gallery_Caption'});
}

/** The frame of the photograph was made for a long wall, with a sheet of notes on either side. Here the wall ends beside
    it: the notes hang round the corner and face each other, the two uprights stand a hand closer. */
export function foldNotes(frame,{side=1.64,middle=.66}={}){
  frame.traverse(mesh=>{
    if(!mesh.isMesh)return;const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone(),p=g.attributes.position,n=g.attributes.normal;let moved=0;
    for(let i=0;i<p.count;i+=3){
      const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,s=Math.sign(x);if(Math.abs(x)<1.5)continue;moved++;
      for(let k=i;k<i+3;k++){
        if(Math.abs(x)<1.78){p.setX(k,p.getX(k)-s*.09);continue;}
        const u=p.getX(k)-s*2.147,w=p.getZ(k)+.032,a=n.getX(k),c=n.getZ(k);p.setX(k,s*(side-w));p.setZ(k,middle+s*u);n.setX(k,-s*c);n.setZ(k,s*a);
      }
    }
    if(!moved){g.dispose();return;}g.computeBoundingBox();g.computeBoundingSphere();mesh.geometry=g;
  });
}

export function galleryHall(zone){
  const {east}=GALLERY;cases.forEach((z,i)=>showcase(zone,z,EXHIBITS[i]));
  // The wall towards the roof, from the bridge to the photograph: how the house was built, and who sat in its hall.
  const wall=east-.125,picture=(file,z,w,h,options,title,line)=>{framed(zone,file,{x:wall,y:1.80,z,yaw:-H,w,h,...options});hang(zone,caption(title,line),.34,.104,wall+.006,1.80-h/2-.135,z,-H,{name:'Gallery_Caption'});};
  picture('patrol-ridge',-4.05,1.6,.80,{name:'Gallery_Ridge'},'山谷壁畫　原稿','一樓磁磚牆依此燒製');
  picture('heritage-portraits',-6.55,.90,.90,{cell:[5,2,7],name:'Gallery_Crane'},'吊裝天橋','開工那一天，到了六個人');
  picture('heritage-portraits',-8.65,.90,.90,{cell:[5,2,5],name:'Gallery_Hall'},'舊禮堂','坐滿的那一次');
  picture('reservoir-dusk',-11.05,1.50,.50,{name:'Gallery_Dusk'},'水庫　黃昏','攝於八樓花園');
  picture('night-prints',-13.45,.84,.84,{cell:[2,2,3],name:'Gallery_Magnolia'},'玉蘭','病友作品，未署名');
  // Two lamps of the museum shine here while one is in the gallery: from here nobody sees into it.
  const lamp=(nth,z)=>({from:'8f_history',nth,home:null,here:{position:new THREE.Vector3(-4.75,2.72,z),color:new THREE.Color(0xffdcae),power:6.2,reach:7.4}});
  (zone.loans??=[]).push({rect:[west,GALLERY.end,east,oz-.6],bias:0,borrowed:[lamp(0,-4.1),lamp(1,-10.4)]});
  // The foyer: the model, the iron lung, and what hangs beside the doors of the hall.
  foyerPieces(zone,'first_campus_8f');stand(zone,'plant-8e',K.plantTall('money',2),ox+7.45,oz+.62);
  framed(zone,'night-prints',{x:ox-3.35,y:1.72,z:oz+.122,w:.92,h:.92,cell:[2,2,0],name:'Foyer_Print'});
  hang(zone,K.words(420,300,c=>{c.fillStyle='#5a2f2a';c.fillRect(0,0,420,74);c.fillStyle='#efe6cb';c.font='bold 38px serif';c.fillText('舊禮堂　今晚借用',22,51,380);c.fillStyle='#3a3a30';c.font='30px serif';['評鑑說明會　二十時','來賓八位　座位已排','散會請關放映機'].forEach((t,i)=>c.fillText(t,24,130+i*54,376));}),.72,.51,ox+2.05,1.62,oz+.118,0,{name:'Foyer_HallNotice'});
}
