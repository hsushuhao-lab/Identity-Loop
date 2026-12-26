// What fills the places nobody is shown round: the garage hall in B1, the archive in B2, the service
// corridor behind the fourth floor, the ambulance bay of casualty and the far side of the health check. A drivers' corner under a lamp, a car that has not been driven for years,
// spare beds, records waiting for a shelf. All of it leaves the ways between the doors open; where people used to
// sit hangs a lamp. Called last, when everything else on the floor has its place.
import * as THREE from 'three';
import * as K from './WingKit.js';
import {addModel} from './NightFurnishings.js';
import {printed} from './LiftLanding.js';

const {sin,cos,PI}=Math,H=PI/2,P=PI,rnd=n=>{const v=sin(n*61.3+2.7)*43758.5453;return v-Math.floor(v);};
const {iron,oak,walnut,brass,steel,chrome,bone}=K.C;
/** A concrete pillar with the stripes that keep cars off it. */
const pillar=s=>{
  s.of('paint');s.box(0,1.6,0,.42,3.2,.42,0x8b8f86);s.box(0,3.06,0,.54,.20,.54,0x81857c);s.box(0,.06,0,.50,.12,.50,0x6c7069);
  for(const x of [-1,1])for(const z of [-1,1]){s.of('rubber');s.box(x*.205,.70,z*.205,.05,1.06,.05,0x23272a);s.of('paint');for(let i=0;i<4;i++)s.box(x*.205,.32+i*.26,z*.205,.054,.11,.054,0xb48f34);}
  s.of('plain');s.box(.0,1.72,.212,.20,.26,.004,0xc9c4ae);s.box(0,1.78,.215,.10,.06,.003,0x6b3a34);s.of();
};
/** A saloon under canvas, tied down; one corner has come loose and shows a wheel. */
const covered=s=>{
  const W=.98,L=2.18,profile=z=>{const t=(z+L)/(2*L);return t<.10?.62+.28*sin(t/.10*H):t<.34?.90+.05*sin((t-.10)/.24*PI):t<.46?.92+.52*sin((t-.34)/.12*H):t<.74?1.44:t<.88?1.44-.50*sin((t-.74)/.14*H):t<.95?.94:.94-.26*sin((t-.95)/.05*H);};
  s.of('cloth');s.form('covered-car',()=>{
    // One cloth over everything: along the car, and across it from hem to hem; at both ends it falls down in front.
    const position=[],index=[],n=44,m=30,row=m+1;
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const t=j/n,end=t<.08?(.08-t)/.08:t>.92?(t-.92)/.08:0,z=-L+2*L*Math.min(1,Math.max(0,(t-.08)/.84)),u=i/m*2-1,a=Math.abs(u),sign=u<0?-1:1;
      const roof=profile(Math.max(-L+.02,Math.min(L-.02,z))),cabin=Math.max(0,Math.min(1,(roof-1.0)/.4)),flat=.90-.17*cabin,over=Math.max(0,(a-.60)/.40);
      let x=sign*(a<.60?a/.60*W*flat:W*(flat+(1.03-flat)*Math.min(1,over*2.2))),y=a<.60?roof-.035*(a/.60)**4:roof-.035-(roof-.09)*over**.92;
      // Folds run down the sides and gather where it is tied.
      const pull=over*(.022*sin(z*13+sign)+.014*sin(z*23+sign*2));x+=sign*pull;y+=(1-over)*.008*sin(z*8+u*7);
      if(end){y=y*(1-end)+.07*end+.02*sin(u*11)*end;}
      position.push(x*(1-.05*end),y,z+(t<.5?-1:1)*end*(.05+.02*sin(u*14)));
    }
    for(let j=0;j<n;j++)for(let i=0;i<m;i++){if(j<7&&i>m-6)continue;const a=j*row+i,b=a+row;index.push(a,b,a+1,a+1,b,b+1);}
    return {position,index};
  },0,0,0,0,0,0,1,0x777a62,(x,y,z)=>.62+.30*Math.min(1,y/1.2)+.06*sin(z*13+x*3)+.04*sin(z*31+y*9));
  s.of('rubber');for(const [x,z] of [[.80,-1.42],[-.80,-1.42],[.80,1.36],[-.80,1.36]]){s.cylinder(x,.31,z,.31,.31,.20,0x1f2222,0,H,20);s.of('metal');s.cylinder(x+Math.sign(x)*.102,.31,z,.17,.17,.01,0x8d9189,0,H,16);s.of('rubber');}
  s.of('metal');s.box(.52,.42,-2.12,.86,.12,.08,0x8f948c);s.of('lamp');s.oval(.72,.62,-2.12,.10,.075,.05,0x8b8a74);
  s.of('cloth');for(const z of [-1.0,.9]){s.tube([[-1.03,.10,z],[-.80,1.02,z],[0,1.47-(z<0?.52:0),z],[.80,1.02,z],[1.03,.10,z]],.011,0x3d3a30,18);}s.of();
};
/** An enamel lamp on its cable. */
const pendant=(drop,lit)=>s=>{s.of('rubber');s.cylinder(0,-drop/2,0,.006,.006,drop,0x23272a);s.of('metal');s.cylinder(0,-.02,0,.05,.05,.04,iron);s.lathe(0,-drop-.20,0,[[.205,0],[.200,.012],[.150,.075],[.055,.125],[.036,.20],[0,.205]],0x3f5a50,undefined,22);s.of('plain');s.lathe(0,-drop-.198,0,[[.0,.10],[.13,.070],[.196,.004]],0xd8d2bd,undefined,18);s.of('lamp');s.oval(0,-drop-.16,0,.040,.052,.040,lit?0xffdc98:0x6f6a58);s.of();};
/** Boxes of records that never got a shelf, one of them burst. */
const records=n=>s=>{
  for(let i=0;i<5;i++){const x=(i%3-1)*.44,y=i<3?0:.31,z=.05*rnd(n+i);s.of('plain');s.block(x+(i>2?.22:0),y+.15,z,.40,.29,.32,.008,[0x8a7450,0x7a6748,0x94805a][(i+n)%3],0,(rnd(n*3+i)-.5)*.2);s.box(x+(i>2?.22:0),y+.17,z+.165,.18,.10,.004,0xcfc7ae,0,(rnd(n*3+i)-.5)*.2);}
  for(let i=0;i<9;i++)s.box(-.9+.5*rnd(n+i*3),.006+i*.003,.30+.45*rnd(n+i*7),.21,.002,.297,i%3?0xc8c1a8:0xb9ae90,0,rnd(i+n)*3);s.of();
};
const ladder=s=>{s.of('metal');for(const x of [-.20,.20]){s.box(x,1.02,.30,.030,2.10,.050,0x9aa097,0,0,-.28);s.box(x*1.15,1.0,-.28,.026,2.02,.040,0x8a9088,0,0,.24);}for(let i=0;i<7;i++)s.box(0,.24+i*.28,.52-i*.078,.40,.022,.07,0xa3a89f);s.of('plastic');s.box(0,2.05,.02,.46,.04,.20,0xa9573a);s.of();};

/** key, draw, x, z, turn, {solid, y}. */
const FLOORS={
  b1_dispatch_hub:{lamps:[[-4.4,-1.75,.82,11,7.5],[2.0,-1.0,.72,8,7]],things:[
    ...[[-2.2,-5.9],[3.4,-5.9],[-1.9,.35],[3.4,.35]].map(([x,z])=>['ug-pillar',pillar,x,z,0]),
    ['ug-covered',covered,6.05,-1.9,0],
    ['ug-table',s=>K.table(s),-4.4,-1.75,0],['ug-stool',K.stool,-5.0,-2.52,0],['ug-stool',K.stool,-3.85,-1.0,.6],['ug-stool',K.stool,-5.35,-1.05,2.1],
    ['ug-tea',s=>{s.of('metal');s.lathe(-.52,0,.08,[[.052,0],[.056,.01],[.056,.23],[.041,.27],[.031,.28]],0x35584d,undefined,16);s.lathe(-.52,.28,.08,[[.035,0],[.037,.05],[0,.055]],0xc9c2ae,undefined,14);s.of('paint');for(const [x,z] of [[-.30,.16],[.36,-.18],[.08,.20]])s.lathe(x,0,z,[[.030,0],[.038,.004],[.040,.075],[.036,.075],[.033,.01]],0xd9d4c2,undefined,12);s.of('plain');for(let i=0;i<14;i++)s.box(-.02+.34*(rnd(i)-.5),.003+i*.0012,.02+.22*(rnd(i*3)-.5),.058,.001,.088,i%4?0xe2dccb:0x7a3a34,0,rnd(i*7)*3);s.box(.55,.02,.12,.22,.035,.16,0x4a5a55);s.of();},-4.4,-1.75,0,{y:.752,solid:false}],
    ['ug-ironBed',s=>K.ironBed(s),-7.45,.95,0],['ug-ironBed',s=>K.ironBed(s),-7.45,-.15,0],
    ['ug-seatRow',s=>K.seatRow(s),.75,-3.25,P],['ug-crates',K.crateStack,-2.9,1.0,.2],['ug-records-3',records(3),4.6,1.45,P],['ug-linen',K.linenCart,.4,-6.4,.12]]},
  b2_archive:{lamps:[[-.3,-6.9,.78,9,7.5],[.4,-1.4,.70,7,6.5]],things:[
    ['ug-stockShelf',s=>K.stockShelf(s),1.9,-5.35,0],['ug-stockShelf',s=>K.stockShelf(s),1.9,-4.86,P],['ug-cardCatalog',s=>K.cardCatalog(s),-3.95,-5.6,H],
    ['ug-records-1',records(1),-3.7,-2.0,H],['ug-records-5',records(5),4.0,-2.95,-H],['ug-ladder',ladder,-1.6,-9.0,.5],['ug-crates',K.crateStack,4.05,-5.55,.1],['ug-trolley',K.trolley,-3.4,-11.3,.5]]},
  ward_service_annex:{lamps:[[0,4.75,.74,9,7.5]],things:[
    ['ug-toolBench',s=>K.toolBench(s),-5.38,5.0,H],['ug-ironBed',s=>K.ironBed(s),1.75,4.35,.0],['ug-ironBed',s=>K.ironBed(s),1.75,5.45,.0],['ug-crates',K.crateStack,-.35,6.85,.3],['ug-records-2',records(2),4.7,2.75,P],['ug-ladder',ladder,4.45,5.9,-.6],['ug-trolley',K.trolley,-3.2,5.6,.3],
    ['ug-pipeRun',s=>K.pipeRun(s),-2.4,7.62,0,{solid:false}],['ug-pipeRun',s=>K.pipeRun(s),2.6,7.62,0,{solid:false}]]},
  first_campus_2f:{area:[22,-4,30,4],lamps:[[24.6,.9,.42,4.5,7]],things:[
    ['ug-ambulance',s=>K.ambulance(s),26.6,-2.98,H],['ug-cot',s=>K.cot(s),25.4,3.22,.05],['ug-seatRow',s=>K.seatRow(s),28.25,3.46,P],['ug-crates',K.crateStack,22.75,3.35,.15],['ug-bin',K.binSmall,26.75,3.5,0],
    ['ug-ivPole',K.ivPole,24.0,3.2,.4]]},
  first_campus_1f:{area:[18,0,26,7.7],lamps:[],things:[
    ['ug-foldSeats',s=>K.foldSeats(s),25.42,1.62,-H],['ug-gownRack',s=>K.gownRack(s),18.21,6.32,H,{solid:false}]]}
};
export const sparePlaces=Object.keys(FLOORS);
/** The part of the floor that is meant, where it is not the whole of it. */
export const spareArea=id=>FLOORS[id].area||[-99,-99,99,99];
let halo;
export function furnishSparePlaces(zone,zoneId){
  const plan=FLOORS[zoneId];if(!plan)return null;
  const root=new THREE.Group(),before=zone.colliders.length;root.name='SparePlaces';zone.zoneGroup.add(root);const spots=[];
  for(const [key,draw,x,z,yaw,{solid=true,y=0}={}] of plan.things){
    const m=addModel(root,key,draw);m.position.set(x,y,z);m.rotation.y=yaw;m.name='SparePlace_'+key.slice(3);m.raycast=()=>{};
    if(!solid)continue;
    m.geometry.computeBoundingBox();const {min,max}=m.geometry.boundingBox,c=Math.abs(cos(yaw)),q=Math.abs(sin(yaw)),w=(max.x-min.x)/2,d=(max.z-min.z)/2,mx=(max.x+min.x)/2,mz=(max.z+min.z)/2,px=x+mx*cos(yaw)+mz*sin(yaw),pz=z-mx*sin(yaw)+mz*cos(yaw),hx=w*c+d*q,hz=w*q+d*c,loose=key.includes('records')?.72:1;
    zone.colliders.push(new THREE.Box3(new THREE.Vector3(px-hx*loose,0,pz-hz*loose*(loose<1?.62:1)),new THREE.Vector3(px+hx*loose,Math.max(.4,max.y),pz+hz*loose*(loose<1?.62:1))));
  }
  root.userData.colliders=zone.colliders.slice(before);
  for(const [x,z,drop,power,reach] of plan.lamps){
    const m=addModel(root,'ug-pendant-'+drop,pendant(drop,true));m.position.set(x,3.18,z);m.name='SparePlace_Pendant';m.raycast=()=>{};
    const lamp=new THREE.PointLight(0xffd199,power,reach,2);lamp.position.set(x,3.18-drop-.24,z);lamp.name='SparePlace_Lamp';root.add(lamp);spots.push([x,3.18-drop-.17,z]);
  }
  if(!spots.length)return root;
  halo??=Object.assign(printed(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,31);for(const [k,v] of [[0,.95],[.16,.45],[.42,.13],[1,0]])g?.addColorStop?.(k,`rgba(255,214,146,${v})`);c.fillStyle=g||'rgba(255,214,146,.1)';c.fillRect(0,0,64,64);}),{userData:{sharedAsset:true}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(spots.flat(),3));
  const glow=new THREE.Points(g,new THREE.PointsMaterial({map:halo,size:.95,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xa5834f}));glow.name='SparePlace_Glow';glow.raycast=()=>{};root.add(glow);
  return root;
}
