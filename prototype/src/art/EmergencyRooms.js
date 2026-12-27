// EmergencyRooms.js - second floor of the first campus: what fills it up to the outer wall. West of the lifts, where every
// floor has a door, the room where the emergency doctors lie down; behind the triage desk the room with the drugs; in the
// middle of the observation ward a desk to look after both rows of beds from. The consulting rooms are in ClinicRooms.js.
import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import {addModel} from './NightFurnishings.js';
import * as K from './WingKit.js';
import {sofa} from './FinishPieces.js';
import {stand} from './CorridorKit.js';
import {board,nightPane,paneFrame,whiteboard} from './UpperParts.js';
import {Fitted,bookRow,hungCoat,mug,noodleCup,paperStack,slippers,thrownBlanket} from './FittedPieces.js';

const H=Math.PI/2,P=Math.PI,loose={solid:false};
const {enamel,oak,walnut,steel,chrome,iron,rubber,white,brass,cream}=K.C;
const night=(w,x,y,z,yaw,wide,tall,seed)=>{
  w.paper(nightPane(seed),wide,tall,x+Math.sin(yaw)*.022,y,z+Math.cos(yaw)*.022,yaw,{glow:true,name:'Wing_Night'}).material.transparent=true;
  w.put(`sash-${wide}-${tall}`,paneFrame(wide,tall),x+Math.sin(yaw)*.024,z+Math.cos(yaw)*.024,yaw,{y,solid:false});
};
const lowTable=s=>{s.of('wood');s.rounded(0,.40,0,1.05,.04,.52,.014,oak);s.box(0,.17,0,.92,.02,.42,walnut);for(const x of [-.46,.46])for(const z of [-.20,.20])s.box(x,.20,z,.045,.40,.045,walnut);s.of();};
/** Three sockets for pagers on the wall. One of them is taken. */
const dock=s=>{
  s.of('paint');s.rounded(0,0,0,.44,.26,.07,.014,0x8d938a);s.of('rubber');for(const x of [-.13,0,.13])s.rounded(x,-.02,.034,.085,.15,.012,.006,0x1c2422);
  s.of('plain');for(const x of [-.13,0,.13])s.box(x,.098,.036,.08,.022,.002,cream);s.rounded(.13,.0,.058,.074,.115,.030,.008,0x2f3936);s.box(.13,.022,.0745,.052,.032,.001,0x5e6a52);s.of('metal');s.box(.13,-.030,.0745,.034,.010,.002,chrome);s.of();
};

// ---- where the emergency doctors lie down ---------------------------------------------------------------------------
export function emergencyDuty(zone){
  addWing(zone,{id:'2f_duty',name:'急診值班室',rect:[-21.89,3.61,-16.11,11.39],shared:['east'],openings:[{axis:'z',at:-16,center:7.5,width:1.4}],sign:{title:'急診值班室',width:1.5},
    dado:0x5a6f66,point:[-17.4,1.7,7.5],lamps:[{x:-19.0,z:7.2,color:0xe6dcbc,power:12,reach:7.6}],borrow:['2f_critical'],tubes:[[-19,7.4]],
    furnish(w){
      // Two beds under the windows of the outer wall, one of them just left.
      w.put('iron-bed',K.ironBed,-21.39,5.02,-H);w.put('iron-bed',K.ironBed,-21.39,9.98,H);night(w,-21.89,1.80,7.5,H,1.5,1.05,2);
      w.put('television',K.television,-20.42,3.95,0,{name:'Wing_television'});w.put('curtain-duty',s=>K.curtain(s,.95,1.25,0x7e9385),-21.25,6.42,0,loose);
      w.put('sofa-duty',s=>sofa(s,2,0x5a4a3c),-18.95,10.93,P);w.put('table-duty',lowTable,-18.95,9.82,0);w.put('fridge',K.fridge,-16.46,4.10,-H);w.put('bin',K.binSmall,-17.35,3.85);w.put('coat-stand-duty',K.coatStand,-20.55,11.02);
      w.paper(whiteboard('急診　今晚',[['大夜','一個人，叫不到第二個'],['救護車','三台，一台沒有回來'],['留觀','十八床，加兩床'],['00:33','掛號單自己印出來','cut']],'#355342'),1.35,.84,-19.15,1.80,3.632,0,{name:'WingPaper_DutyBoard'});
      const k=new Fitted(zone,{name:'DutyRoom2F_Lived',parent:w.group});
      thrownBlanket(k,-21.36,.615,9.75,.86,1.30,0x74868d,{});slippers(k,-20.62,5.55,H+.2,0x54706a);slippers(k,-20.66,9.35,H-.5,0x7d5f45);
      // A rug that has been here longer than anybody, a rail with two coats, somebody's exam.
      for(let i=0;i<11;i++)k.box('cloth',-19.0,.006,6.35+i*.135,1.75,.010,.128,[0x6b4a3f,0x8c8064,0x4f5f63][i%3],{r:.003});for(const e of [-1,1])for(let i=0;i<30;i++)k.box('cloth',-19.0+(i-14.5)*.058,.004,7.025+e*.775,.008,.004,.055,0x8c8064,{r:.001});
      k.at(-16.115,0,5.35,-H,r=>{r.box('oak',0,1.72,.014,1.20,.09,.026,0xffffff,{r:.006});for(let i=0;i<4;i++){r.rod('steel',-.45+i*.30,1.72,.045,.007,.009,.05,0xffffff,{rx:H,seg:10});r.rod('steel',-.45+i*.30,1.735,.072,.012,.012,.014,0xffffff,{rx:H,seg:12});}hungCoat(r,-.45,1.68,0xd8d6c9,1.02);hungCoat(r,-.12,1.68,0x4c5f6b,.96,.03);});
      bookRow(k,-19.62,.780,3.78,.62,.17,5);
      noodleCup(k,-19.22,.422,9.78,0xb4532f);noodleCup(k,-18.60,.422,9.92,0x54706a);mug(k,-18.88,.422,9.66,0x9fb0a6);paperStack(k,-19.05,.422,9.98,4,.05);
      k.done();
    }});
}
// ---- behind the triage desk ---------------------------------------------------------------------------------------------
const drugShelf=s=>{K.stockShelf(s,1.5,8);};
const safe=s=>{ // the cupboard for controlled drugs: a steel box on legs; its door is a piece of its own (RoomMoments)
  s.of('metal');for(const x of [-.30,.30])for(const z of [-.16,.16])s.box(x,.33,z,.035,.66,.035,iron);s.box(0,.10,0,.62,.02,.34,steel);
  s.of('paint');s.box(0,1.02,-.19,.72,.74,.02,0x5b2f2a);for(const x of [-.35,.35])s.box(x,1.02,0,.02,.74,.40,0x5b2f2a);for(const y of [.66,1.38])s.box(0,y,0,.72,.02,.40,0x5b2f2a);
  s.of('metal');s.box(0,1.03,-.02,.68,.012,.32,steel);s.of('plain');for(let i=0;i<5;i++)if(i!==3)s.cylinder(-.24+i*.12,.725,-.02,.022,.022,.10,[0xb7c2b9,0xc9b27a,0xb7c2b9,0,0xb7c2b9][i],0,0,12);for(let i=0;i<4;i++)if(i!==1)s.rounded(-.22+i*.145,1.085,-.03,.10,.09,.12,.008,[0xa6a48f,0,0x8d938a,0xa6a48f][i]);
  s.of();
};
export const safeDoor=s=>{s.of('paint');s.box(.345,0,.011,.69,.70,.022,0x6d3a33);s.box(.345,0,.024,.58,.58,.006,0x7d463d);s.of('metal');s.cylinder(.60,.02,.045,.030,.030,.03,chrome,H);s.box(.60,.02,.066,.012,.05,.008,brass);s.cylinder(.60,-.14,.036,.018,.018,.012,brass,H);s.of('plain');s.box(.30,.10,.0285,.30,.16,.002,cream);s.box(.30,.145,.0298,.26,.026,.001,0x8d3b30);for(let i=0;i<3;i++)s.box(.27,.105-i*.03,.0298,.18-(i%2)*.05,.006,.001,0x5d5846);s.of();};
export function drugRoom(zone){
  addWing(zone,{id:'2f_drugs',name:'急診備藥室',rect:[.2,8.7,8.81,12.1],shared:['north','east'],openings:[{axis:'x',at:8.5,center:5.5,width:1.2}],sign:{title:'備藥室',width:1.2},dado:0x5a7480,point:[5.5,1.7,9.6],
    lamps:[{x:4.2,z:10.4,color:0xd8e6e2,power:13,reach:7.8}],borrow:['2f_critical'],tubes:[[2.6,10.4],[6.6,10.4]],
    furnish(w){
      // Wet work under the windows, what is wanted every hour on the shelves behind the desk.
      w.put('sink-unit-2',s=>K.sinkUnit(s,1.6),1.75,11.76,P);w.put('prep-table',s=>{K.steelTable(s,1.9,.66,.90);s.of('metal');for(const [x,t] of [[-.62,.42],[-.08,.40],[.52,.44]]){s.rounded(x,.912,.02,t,.024,.30,.008,chrome);s.of('plain');for(let i=0;i<4;i++)s.cylinder(x-t*.32+i*t*.21,.952,.02+(i%2)*.06,.012,.012,.06,[0xb7c2b9,0xc9b27a][i%2],0,0,10);s.of('metal');}s.of();},4.35,11.72,P);
      for(const [x,seed] of [[1.75,1],[4.35,4],[6.95,6]])night(w,x,2.02,12.1,P,1.5,.86,seed);
      w.put('drug-shelf',drugShelf,1.55,8.98,0);w.put('drug-shelf',drugShelf,3.25,8.98,0);w.put('cabinet-glass-3',s=>K.cabinetGlass(s,3),.47,10.35,H);
      w.put('sample-fridge',K.sampleFridge,8.28,9.06,0);w.put('safe',safe,8.55,10.25,-H,{name:'Wing_Safe'});w.put('step-stool',s=>{s.of('metal');for(const [y,d] of [[.22,.22],[.44,.02]])s.box(0,y,.12-d*.5+.0,.40,.025,.22,steel);for(const x of [-.19,.19]){s.box(x,.22,.10,.022,.44,.022,chrome);s.box(x,.11,.24,.022,.22,.022,chrome);}s.of();},2.45,9.62,.3);
      w.put('trolley',K.trolley,6.05,11.72,P);w.put('bin',K.binSmall,3.05,11.85);
      w.paper(board('管制藥櫃','兩個人核對，兩個人簽名。\n簽名的人要在現場。','#7a2f24'),.72,.34,8.765,1.86,10.25,-H,{name:'WingPaper_Safe'});
      w.paper(board('退回的藥','先退到這裡，再補登記。\n不要自己帶上樓。'),.72,.34,.225,1.90,11.45,H,{name:'WingPaper_Returned'});
    }});
}
// ---- the treatment room and the doctors' room ---------------------------------------------------------------------------
/** The machine for the current, on its own trolley: two dials, a paper strip, the band for the head laid ready. */
const currentBox=s=>{
  s.of('metal');for(const x of [-.27,.27])for(const z of [-.19,.19]){s.box(x,.42,z,.024,.72,.024,chrome);s.cylinder(x,.035,z,.035,.035,.024,rubber,0,H);}
  for(const y of [.22,.78])s.box(0,y,0,.62,.018,.46,steel);
  s.of('wood');s.rounded(0,.90,-.03,.50,.22,.32,.012,walnut);s.of('metal');s.box(0,.905,.134,.46,.18,.006,0x8d938a);
  for(const x of [-.13,.05]){s.of('plain');s.cylinder(x,.93,.139,.050,.050,.006,cream,H,0,20);s.of('rubber');s.cylinder(x,.93,.152,.024,.028,.022,0x1c2422,H);}
  s.of('paint');s.cylinder(.17,.955,.142,.014,.014,.014,0x8d3b30,H);s.of('lamp');s.cylinder(.17,.905,.140,.010,.010,.008,0xd9a04e,H);
  s.of('plain');s.box(-.04,1.012,-.02,.10,.003,.24,white,0,.04);s.sheet(-.04,1.014,.13,.10,.14,cream,.04,(u,v)=>-Math.max(0,v)*1.4);
  s.of('rubber');s.tube([[.20,.86,.13],[.30,.70,.20],[.22,.40,.16],[.05,.26,.10]],.008,rubber,12);s.ring(-.10,.265,.02,.085,.012,0x5a4636,H);for(const x of [-.17,-.03])s.cylinder(x,.275,.02,.026,.026,.016,steel);
  s.of('cloth');s.rounded(.17,.26,-.04,.22,.06,.26,.02,white);s.of();
};
/** What there is room for east of the treatment table: whoever comes round lies here behind a curtain until he can say who
    he is. In the doctors' room the books of the department stand against the wall that both rooms share. */
export function treatmentRooms(zone){
  stand(zone,'ect-box',currentBox,4.95,-7.05,-H,{name:'ER_CurrentBox'});
  stand(zone,'recovery-cot',s=>K.cot(s,0x74868d),7.42,-7.55,-H,{name:'ER_RecoveryCot'});stand(zone,'trolley-er',s=>K.trolley(s),7.5,-9.62,0);stand(zone,'monitor-er',K.monitorPole,6.78,-8.95,H*.4);
  stand(zone,'curtain-er',s=>K.curtain(s,.95,2.5,0x7e9385),6.45,-7.3,H,{solid:false,name:'ER_RecoveryCurtain'});
  stand(zone,'stool-er',K.stool,6.75,-6.15,0,{solid:false});
  zone.gf.buildCeilingLight(zone.zoneGroup,7.0,3.15,-6.5,.7,7,0xe9efe2,true);zone.gf.buildCeilingLight(zone.zoneGroup,10.6,3.15,-6.6,.7,7,0xf3ecd6,true);
  stand(zone,'bookcase-er',s=>K.bookcase(s,1.8,false,4),8.62,-8.75,H,{name:'ER_Bookcase'});stand(zone,'coat-stand-er',K.coatStand,8.80,-4.15);
  // Lamps out of the consulting rooms across the hall, which nobody sees from here.
  const lamp=(nth,x,z,color,power)=>({from:'2f_clinics',nth,home:null,here:{position:new THREE.Vector3(x,2.7,z),color:new THREE.Color(color),power,reach:8}});
  (zone.loans??=[]).push({rect:[.2,-10,8,-3.7],bias:-2,borrowed:[lamp(1,5.2,-6.8,0xd3e4e6,12)]},{rect:[8.4,-10,15.8,-3.7],bias:-2,borrowed:[lamp(0,11.2,-6.8,0xe2dcc2,11)]});
}
// ---- the middle of the observation ward ----------------------------------------------------------------------------------
/** The desk between the two rows of beds: low on the side of the beds, a rack with the charts of all of them in the middle. */
const island=s=>{
  s.of('paint');s.rounded(0,.40,0,3.10,.76,.70,.03,enamel);s.of('metal');s.box(0,.06,0,3.14,.12,.72,iron);s.of('wood');s.rounded(0,.80,0,3.30,.045,.94,.014,oak);
  for(const e of [-1,1])for(let i=0;i<4;i++){s.of('paint');s.rounded(-1.12+i*.75,.42,e*.352,.68,.52,.014,.006,0x6f847c);s.of('metal');s.box(-1.12+i*.75,.60,e*.364,.16,.014,.016,chrome);}
  // Charts: eighteen slots, one empty.
  s.of('metal');s.box(-.35,.85,0,1.36,.03,.34,steel);for(const x of [-1.03,.33])s.box(x,.99,0,.018,.30,.34,steel);
  s.of('plain');for(let i=0;i<18;i++)if(i!==16)s.box(-.98+i*.0745,1.005+.006*(i%3),.0,.036,.27,.29,[0x476a62,0x5d6a7a,0x7a4a3c][i%3],.02*((i*7)%3-1));for(let i=0;i<18;i++)if(i!==16)s.box(-.98+i*.0745,1.07,.1465,.026,.05,.001,white);
  // A lamp turned down low, a telephone, hand rub, a tray with thermometers.
  s.of('metal');s.cylinder(1.18,.835,.06,.085,.095,.024,iron);s.tube([[1.18,.84,.06],[1.16,1.05,.04],[1.05,1.20,.02]],.010,chrome,8);s.lathe(1.03,1.13,.02,[[.10,0],[.094,.03],[.05,.085],[.018,.10]],0x4f6b5c,undefined,18);s.of('lamp');s.cylinder(1.03,1.136,.02,.078,.078,.008,0xf2d8a0);
  s.of('rubber');s.rounded(.62,.855,.12,.20,.055,.20,.014,0x1f2725);s.rounded(.62,.90,.12,.22,.035,.055,.014,0x262f2c);s.of('plain');s.lathe(1.42,.822,-.14,[[0,0],[.036,0],[.038,.12],[.014,.145],[.014,.17],[0,.17]],0xa9c4bd,undefined,14);
  s.of('metal');s.rounded(-1.36,.835,.10,.32,.022,.22,.008,chrome);s.of('plain');for(let i=0;i<5;i++)s.cylinder(-1.46+i*.045,.853,.10,.004,.004,.13,white,H);s.rounded(-1.36,.83,-.24,.24,.012,.17,.004,cream);s.of();
};
/** Night above the heads of the row along the outer wall: a band of small windows, higher than the bottles on their poles. */
const highWindows=(n,pitch,wide,tall)=>s=>{
  s.of('wood');const long=n*pitch;for(const y of [-tall/2-.03,tall/2+.03])s.box(0,y,.02,long+.06,.055,.06,0x4a3528);for(let i=0;i<=n;i++)s.box(-long/2+i*pitch,0,.02,pitch-wide,tall+.02,.06,0x4a3528);
  s.box(0,-tall/2-.065,.05,long+.12,.03,.13,0x4a3528);s.of();
};
export function wardMiddle(zone){
  const root=new THREE.Group();root.name='OpenWard_Middle';zone.zoneGroup.add(root);
  const desk=stand(zone,'ward-island',island,15.2,7.28,0,{name:'OpenWard_Island'});root.attach(desk);
  for(const [x,z,yaw] of [[14.25,6.42,0],[16.0,8.16,P]])root.attach(stand(zone,'stool-ward',K.stool,x,z,yaw,{solid:false,name:'OpenWard_Stool'}));
  root.attach(stand(zone,'ward-linen',K.linenCart,19.75,7.28,H,{name:'OpenWard_LinenCart'}));root.attach(stand(zone,'ward-chairs',s=>K.wheelchairBay(s,1,2),22.82,8.35,-H,{name:'OpenWard_Wheelchairs'}));
  const n=8,pitch=1.5,wide=1.30,tall=.62,at=[],uv=[],index=[],x0=15.75-n*pitch/2,z=12.094,y=2.46;
  for(let i=0;i<n;i++){const l=x0+i*pitch+(pitch-wide)/2,r=l+wide,o=i*4,u=(i%2)*.5;at.push(r,y-tall/2,z,l,y-tall/2,z,l,y+tall/2,z,r,y+tall/2,z);uv.push(u,.12,u+.5,.12,u+.5,.92,u,.92);index.push(o,o+1,o+2,o,o+2,o+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(at,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
  const panes=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:nightPane(3)}));panes.name='OpenWard_Night';panes.raycast=()=>{};root.add(panes);
  const frame=addModel(root,'ward-high-windows',highWindows(n,pitch,wide,tall));frame.name='OpenWard_NightFrame';frame.position.set(15.75,y,z);frame.rotation.y=P;
}

// ---- what the rooms answer (RoomMoments.js) --------------------------------------------------------------------------------
const stethoscope=s=>{
  s.of('metal');s.cylinder(0,.0,.02,.010,.010,.04,brass,H);s.of('rubber');s.tube([[-.055,-.02,.035],[-.075,-.16,.045],[-.02,-.30,.05],[.0,-.33,.05]],.0085,rubber,14);s.tube([[.055,-.02,.035],[.075,-.16,.045],[.02,-.30,.05],[.0,-.33,.05]],.0085,rubber,14);
  s.of('metal');s.tube([[-.055,-.02,.035],[-.05,.03,.045],[-.02,.035,.05]],.006,chrome,8);s.tube([[.055,-.02,.035],[.05,.03,.045],[.02,.035,.05]],.006,chrome,8);s.tube([[-.06,-.06,.036],[0,-.045,.050],[.06,-.06,.036]],.005,chrome,8);
  s.of('rubber');s.tube([[0,-.33,.05],[.02,-.46,.05],[.10,-.55,.05],[.18,-.50,.05]],.0085,rubber,14);s.of('metal');s.cylinder(.205,-.485,.045,.030,.032,.018,chrome,H);s.cylinder(.205,-.485,.030,.034,.034,.008,rubber,H);s.of();
};
export function emergencyMoments({piece,glow,lit,ramp,swell},S){
  return {
    '2f_clinics'(w,m){
      // 201: it hangs by the desk. Laid on the wall, something is heard behind it.
      const set=new THREE.Group();set.name='Moment_StethoscopePlace';set.position.set(-21.89+.02,1.62,.42);set.rotation.y=H;w.group.add(set);
      const tube=piece(set,'stethoscope',stethoscope,0,.28,0,0),beats=[.9,1.2,2.4,2.7,3.9,4.2];
      m.add(tube,{id:'CLINIC_HEART',label:'把聽診器貼在牆上',long:7.4,hold:2.4,when:2.6,say:['牆裡有心跳，很慢。跟我的差半拍。','又貼上去一次。它停了。隔壁有人把椅子拉開。'],sound:(s,p,n)=>S.knockSound(s,p,n%2?beats:beats.slice(0,4),58),
        play:(t,n)=>{const on=swell(t,.1,.7,6.2,7.2);let k=0;for(const at of (n%2?beats:beats.slice(0,4)))if(t>=at)k=Math.max(k,Math.exp(-(t-at)*9));tube.rotation.z=-.16*on;tube.position.z=-.012*on+.010*k*on;tube.position.x=.04*on;}});
      // 202: read from the top down. The last row is no row of openings.
      const box=w.group.getObjectByName('Wing_ChartBox'),x=-21.89+.108;if(!box)return;
      const strip=glow(w.group,'chart-row',256,48,c=>{const g=c.createLinearGradient(0,0,0,48);g?.addColorStop?.(0,'rgba(255,250,214,0)');g?.addColorStop?.(.5,'rgba(255,250,214,.85)');g?.addColorStop?.(1,'rgba(255,250,214,0)');c.fillStyle=g||'rgba(255,250,214,.5)';c.fillRect(0,0,256,48);},.54,.16,x,1.9,-3.35,H);
      const row=(key,draw)=>glow(w.group,key,300,72,c=>{c.fillStyle='#f3ecd0';c.fillRect(0,0,300,72);c.fillStyle='#17251f';c.textAlign='center';c.textBaseline='middle';draw(c);},.50,.12,x+.004,1.545,-3.35,H);
      const number=row('chart-0217',c=>{c.font='bold 54px monospace';c.fillText('0 2 1 7',150,38);}),name=row('chart-name',c=>{c.font='bold 46px serif';for(const [i,dx] of [70,150,230].entries()){c.fillStyle='rgba(23,37,31,.34)';for(let k=0;k<9;k++)c.fillRect(dx-22+((k*17+i*11)%40),16+((k*13+i*7)%40),4+((k*5)%16),3+((k*7)%9));}});
      const heights=[2.13,1.93,1.77,1.64,1.545];
      m.add(box,{id:'EYE_CHART',label:'站在黃線上看視力表',long:8.6,hold:5.2,when:3.6,say:['我由上往下唸。最後一排不是缺口，是數字：0217。','換另一隻眼。最後一排變成三個字，太小了，看不清楚。'],sound:(s,p)=>S.clickSound(s,p),
        play:(t,n)=>{const u=Math.min(4,Math.max(0,(t-.4)/.7)),i=Math.floor(u),j=Math.min(4,i+1),f=Math.min(1,Math.max(0,(u-i-.6)/.4));strip.position.y=heights[i]+(heights[j]-heights[i])*f;lit(strip,swell(t,.1,.4,6.6,7.4)*.8);const last=swell(t,3.2,3.9,7.2,8.3),again=n%2===0&&n>0;lit(number,again?0:last);lit(name,again?last:0);}});
    },
    '2f_dental'(w,m){
      const lamp=w.group.getObjectByName('Wing_clinic-casts');if(!lamp)return;
      // A plaster jaw among the others that opens by itself.
      const jaw=piece(w.group,'jaw',s=>{s.of('plain');for(let i=0;i<13;i++){const a=(i-6)*.225;s.oval(Math.sin(a)*.115,.0,Math.cos(a)*.13-.05,.0155,.024,.0155,0xc9c0a4);s.oval(Math.sin(a)*.115,.022,Math.cos(a)*.13-.05,.021,.016,.022,0x8a5a50);}s.of();},-18.62,.925,-14.10,0),low=piece(w.group,'jaw-low',s=>{s.of('plain');for(let i=0;i<13;i++){const a=(i-6)*.225;s.oval(Math.sin(a)*.110,.0,Math.cos(a)*.125-.05,.0150,.022,.0150,0xc9c0a4);s.oval(Math.sin(a)*.110,-.020,Math.cos(a)*.125-.05,.020,.015,.021,0x8a5a50);}s.box(0,-.040,-.02,.26,.016,.24,0xb4ac94);s.of();},-18.62,.880,-14.10,0);
      m.add(lamp,{id:'DENTAL_CASTS',label:'看看那排齒模',long:6.6,hold:3.0,when:2.2,say:['最大的那副自己張開，又合上。它在說三個字，沒有聲音。','又張開一次。裡面少一顆牙，牙洞裡塞著一張紙條。'],sound:(s,p)=>S.knockSound(s,p,[1.5,2.4,3.3],720),play:t=>{const open=.055*(swell(t,.5,1.0,1.2,1.5)+swell(t,1.7,2.0,2.1,2.4)+swell(t,2.6,2.9,3.0,3.3));jaw.position.y=.925+open;jaw.rotation.x=-open*4;}});
    },
    '2f_duty'(w,m){
      const set=piece(w.group,'pager-dock',dock,-17.45,1.46,3.645,0),face=glow(w.group,'pager-0217',220,136,c=>{c.fillStyle='#b9d27a';c.fillRect(0,0,220,136);c.fillStyle='#1b2a14';c.font='bold 58px monospace';c.fillText('0217',26,62);c.font='bold 26px sans-serif';c.fillText('請回電急診',30,108,170);},.052,.032,-17.32,1.482,3.645+.0755),
        next=glow(w.group,'pager-way',220,136,c=>{c.fillStyle='#b9d27a';c.fillRect(0,0,220,136);c.fillStyle='#1b2a14';c.font='bold 44px sans-serif';c.fillText('我在路上',14,84,192);},.052,.032,-17.32,1.482,3.645+.0755),
        wide=glow(w.group,'pager-halo',128,128,c=>{const g=c.createRadialGradient(64,64,4,64,64,62);g?.addColorStop?.(0,'rgba(196,224,130,.75)');g?.addColorStop?.(1,'rgba(196,224,130,0)');c.fillStyle=g||'rgba(196,224,130,.2)';c.fillRect(0,0,128,128);},.62,.62,-17.32,1.48,3.645+.080);
      m.add(set,{id:'DUTY_PAGER',label:'看看充電座的呼叫器',long:7.2,hold:2.6,when:1.8,say:['螢幕亮了：「0217，請回電急診。」電池蓋開著，裡面沒有電池。','又響了一次。這次只有四個字：「我在路上。」'],sound:(s,p)=>S.beatSound(s,p,[.3,.5,.7,1.5,1.7,1.9,2.7,2.9,3.1]),
        play:(t,n)=>{const k=swell(t,.2,.35,6.2,7.0),again=n%2===0&&n>0;lit(face,again?0:k);lit(next,again?k:0);lit(wide,k*(.55+.25*Math.sin(t*9)));}});
    },
    '2f_drugs'(w,m){
      const hinge=new THREE.Group();hinge.name='Moment_SafeHinge';hinge.position.set(8.55-.202,1.02,10.25-.345);hinge.rotation.y=-H;w.group.add(hinge);
      const leaf=piece(hinge,'safe-door',safeDoor,0,0,0,0);
      m.add(leaf,{id:'DRUG_SAFE',label:'看看管制藥櫃',long:7.6,hold:3.2,when:2.0,say:['櫃門自己彈開。少了一支，登記簿上簽的是明天的日期。','又彈開一次。這次少兩支，簽名那一格是空的。'],sound:(s,p)=>{S.clickSound(s,p);S.slideSound(s,p,.8);},play:t=>{leaf.rotation.y=-1.25*(ramp(t,.25,1.3)-ramp(t,5.6,7.3));}});
    }
  };
}
