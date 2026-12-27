// The numbered consulting rooms: a lamp with the last number called over each door, a plate beside it. On the ground
// floor there are four behind one corridor beside the porch; on the second floor four in a row along the outer wall, each
// with its door to the hall. The rooms are ordinary wings (world/shared/FloorWings.js); what is in them is
// drawn in ClinicKit.js and WingKit.js.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {addWing} from '../world/shared/FloorWings.js';
import {addModel} from './NightFurnishings.js';
import {printed} from './LiftLanding.js';
import * as K from './WingKit.js';
import * as D from './ClinicKit.js';
import {addPotted} from './Greenery.js';
import {addDispenser} from './WaterDispensers.js';
import {nightPane,paneFrame} from './UpperParts.js';
import {chart,heart,spine} from './TeachingRooms.js';

const H=Math.PI/2,P=Math.PI,loose={solid:false};
/** Every consulting room there is, in the order of the numbers. queue: the number still on its lamp. */
export const CLINICS=Object.freeze([
  ['1f','02','內科','024'],['1f','03','外科','011'],['1f','04','骨科','015'],['1f','05','小兒科','009'],
  ['2f','201','家庭醫學科','037'],['2f','202','眼科','038'],['2f','203','耳鼻喉科','016'],['2f','205','牙科','007']
].map(([floor,number,name,queue])=>Object.freeze({floor,number,name,queue})));

// ---- one printed sheet for all plates and numbers -------------------------------------------
const SHEET=1024,cell={plate:i=>[(i%4)*256,Math.floor(i/4)*104,256,104],lamp:i=>[(i%8)*128,416+Math.floor(i/8)*52,128,52]};
let sheet;
function atlas(){
  if(sheet)return sheet;
  sheet=printed(SHEET,SHEET,c=>{
    c.textBaseline='middle';
    CLINICS.forEach(({number,name},i)=>{
      const [x,y,w,h]=cell.plate(i);c.fillStyle='#17403b';c.fillRect(x,y,w,h);c.fillStyle='#d8d0b2';c.fillRect(x+4,y+4,w-8,h-8);
      c.fillStyle='#1d4a44';c.fillRect(x+4,y+4,84,h-8);c.fillStyle='#efe6c8';c.textAlign='center';c.font=`bold ${number.length>2?40:50}px sans-serif`;c.fillText(number,x+46,y+h/2+2,78);
      c.fillStyle='#243b36';c.font=`bold ${name.length>4?34:42}px sans-serif`;c.fillText(name,x+171,y+h/2+2,156);
      c.fillStyle='rgba(90,66,40,.25)';for(let k=0;k<9;k++)c.fillRect(x+((k*61+i*37)%240),y+((k*29+i*13)%92),3+k%4,2);
    });
    CLINICS.forEach(({queue},i)=>{
      const [x,y,w,h]=cell.lamp(i);c.fillStyle='#130b08';c.fillRect(x,y,w,h);c.textAlign='center';c.font='bold 46px monospace';
      c.fillStyle='#ff7a4c';c.shadowColor='#ff5522';c.shadowBlur=7;c.fillText(queue,x+w/2,y+h/2+2,112);c.shadowBlur=0;
    });
  });
  sheet.userData.sharedAsset=true;return sheet;
}
function cutout([x,y,w,h],wide,tall,px,py,pz,yaw){
  const g=new THREE.PlaneGeometry(wide,tall),uv=g.attributes.uv,e=1.5;
  for(let i=0;i<4;i++)uv.setXY(i,(x+e+uv.getX(i)*(w-2*e))/SHEET,1-(y+h-e-uv.getY(i)*(h-2*e))/SHEET);
  return g.rotateY(yaw).translate(px,py,pz);
}
let plain,glowing;
const materials=()=>{
  plain??=Object.assign(new THREE.MeshStandardMaterial({map:atlas(),roughness:.78}),{name:'ClinicPlates'});glowing??=Object.assign(new THREE.MeshBasicMaterial({map:atlas()}),{name:'ClinicLamps'});
  plain.userData.sharedAsset=glowing.userData.sharedAsset=true;return [plain,glowing];
};
/** Collects the plates and lamps of a corridor; done() hangs them as two meshes. */
function signage(wing){
  const flat=[],lit=[],out=(x,z,yaw,side,off)=>[x+Math.cos(yaw)*side+Math.sin(yaw)*off,z-Math.sin(yaw)*side+Math.cos(yaw)*off];
  return {
    /** Plate beside the door on its handle side, number over it. x,z is the middle of the door on the wall. */
    room(number,x,z,yaw,{side=-.93}={}){
      const i=CLINICS.findIndex(c=>c.number===number&&c.floor===wing.id.split('_')[0]);
      const p=out(x,z,yaw,side,.018),l=out(x,z,yaw,0,.112);
      flat.push(cutout(cell.plate(i),.58,.236,p[0],1.72,p[1],yaw));lit.push(cutout(cell.lamp(i),.50,.19,l[0],2.43,l[1],yaw));
      const box=addModel(wing.group,'clinic-callbox',D.callBox),b=out(x,z,yaw,0,.055);box.position.set(b[0],2.43,b[1]);box.rotation.y=yaw;box.name='ClinicCallBox';
      const back=addModel(wing.group,'clinic-plate-back',s=>{s.of('metal');s.rounded(0,0,0,.61,.265,.022,.006,0x2c3532);for(const e of [-.28,.28])s.cylinder(e,.10,.012,.006,.006,.004,0xa18452,H);s.of();}),q=out(x,z,yaw,side,.004);back.position.set(q[0],1.72,q[1]);back.rotation.y=yaw;back.name='ClinicPlate';
      (wing.clinics??=[]).push({number,name:CLINICS[i].name,x,z,yaw,open:true});
    },
    /** A lit picture on a viewing box, hidden until it is switched on. */
    done(){
      const [m,n]=materials();
      for(const [list,material,name] of [[flat,m,'ClinicPlateFaces'],[lit,n,'ClinicLampFaces']]){const mesh=new THREE.Mesh(mergeGeometries(list),material);list.forEach(g=>g.dispose());mesh.name=name;mesh.receiveShadow=material===m;wing.group.add(mesh);}
    }
  };
}
/** Something to try, that answers with a sound and one line (Fixtures.js). */
const thing=(id,label,act)=>({id:'CLINIC_'+id,type:'room_fixture',label,act});
const leaf=(w,x,z,yaw,tone)=>w.put('clinic-leaf-'+(tone||'green'),D.openLeaf(tone),x,z,yaw,{name:'ClinicDoorOpen'});
const desk=(w,x,z,yaw,seed,stool=1)=>{
  w.put('doctor-desk-'+seed,D.doctorDesk(seed),x,z,yaw);
  w.put('doctor-chair',D.doctorChair,x-Math.cos(yaw)*.12+Math.sin(yaw)*.74,z+Math.sin(yaw)*.12+Math.cos(yaw)*.74,yaw+P+.35,loose);
  if(stool)w.put('patient-stool',D.patientStool(),x+Math.cos(yaw)*.98+Math.sin(yaw)*.30,z-Math.sin(yaw)*.98+Math.cos(yaw)*.30,yaw,loose);
};
const wallBasin=(w,x,z,yaw)=>w.put('clinic-basin',D.basin,x+Math.sin(yaw)*.175,z+Math.cos(yaw)*.175,yaw,{name:'Wing_ClinicBasin'});
/** A viewing box: act 'viewer' lights it. */
function lightBox(w,id,x,y,z,yaw,wide=.86,picture=chest){
  w.put('clinic-viewer-'+wide,D.viewer(wide),x+Math.sin(yaw)*.05,z+Math.cos(yaw)*.05,yaw,{y,solid:false,name:'Wing_Viewer',data:thing(id,'打開看片燈','viewer')});
  const film=new THREE.Mesh(new THREE.PlaneGeometry(wide-.07,.455),new THREE.MeshBasicMaterial({map:picture()}));film.position.set(x+Math.sin(yaw)*.102,y+.01,z+Math.cos(yaw)*.102);film.rotation.y=yaw;film.name='ClinicFilm_'+id;film.visible=false;w.group.add(film);
}
let film;
function chest(){
  film??=printed(384,208,c=>{
    c.fillStyle='#d3e2da';c.fillRect(0,0,384,208);
    for(const [x,w] of [[14,170],[200,170]]){
      const g=c.createRadialGradient(x+w/2,104,8,x+w/2,104,120);g?.addColorStop?.(0,'#4f6d69');g?.addColorStop?.(1,'#0b1514');c.fillStyle=g||'#16221f';c.fillRect(x,8,w,192);
      c.save();c.translate(x+w/2,96);c.strokeStyle='#c9ddd5';c.fillStyle='#c9ddd5';c.globalAlpha=.5;c.fillRect(-6,-78,12,170);c.lineWidth=5;
      for(let i=0;i<7;i++)for(const s of [-1,1]){c.beginPath();c.moveTo(s*6,-60+i*19);c.quadraticCurveTo(s*66,-68+i*20,s*58,-36+i*20);c.stroke();}
      c.globalAlpha=.3;c.beginPath();c.ellipse(14,34,30,38,.5,0,7);c.fill();c.restore();c.globalAlpha=1;
    }
  });
  film.userData.sharedAsset=true;return film;
}
let broken;
/** A forearm and a hand, and a shin with a plate screwed to it. */
function bones(){
  broken??=printed(384,208,c=>{
    c.fillStyle='#d3e2da';c.fillRect(0,0,384,208);for(const x of [14,200]){const g=c.createRadialGradient(x+85,104,8,x+85,104,120);g?.addColorStop?.(0,'#3f5a57');g?.addColorStop?.(1,'#0b1514');c.fillStyle=g||'#16221f';c.fillRect(x,8,170,192);}
    c.strokeStyle='#c9ddd5';c.lineCap='round';c.globalAlpha=.62;const line=(w,...p)=>{c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();};
    line(13,86,192,88,128);line(13,94,124,92,100);line(9,108,192,106,102);for(let i=0;i<4;i++){const x=78+i*13;line(6,x,84,x-5+i*3,58);line(5,x-6+i*3,52,x-10+i*5,26+3*Math.abs(i-1));}line(6,70,92,54,72,48,56);c.globalAlpha=.4;for(let i=0;i<7;i++){c.beginPath();c.arc(80+(i%4)*11,92+Math.floor(i/4)*8,6,0,7);c.fillStyle='#c9ddd5';c.fill();}
    c.globalAlpha=.6;line(20,276,20,280,104);line(20,285,110,284,192);line(8,306,24,304,190);c.globalAlpha=1;c.strokeStyle='#f2faf5';line(6,266,66,270,150);c.fillStyle='#f2faf5';for(let i=0;i<5;i++)c.fillRect(264,72+i*17,26,4);
  });
  broken.userData.sharedAsset=true;return broken;
}
const bench=(w,n,x,z,yaw)=>w.put('clinic-bench-'+n,s=>K.seatRow(s,n,0x3f625b),x,z,yaw);
const plant=(w,kind,seed,x,z,yaw,reach,k=1)=>{const root=new THREE.Group();root.name='Garden_'+kind;root.position.set(x,0,z);root.rotation.y=yaw;w.group.add(root);addPotted(root,kind,seed,{reach,k});root.userData.footprint=w.solid(x,z,.44,.44,.62);};

// ---- first campus, ground floor: 02 to 05, off the lobby ---------------------------------------------------
/** A window in the outer wall or at an end of the corridor. */
const outside=(w,x,z,yaw,seed,wide=1.5,tall=1.05)=>{w.paper(nightPane(seed),wide,tall,x+Math.sin(yaw)*.022,1.78,z+Math.cos(yaw)*.022,yaw,{glow:true,name:'Wing_Night'}).material.transparent=true;w.put(`sash-${wide}-${tall}`,paneFrame(wide,tall),x+Math.sin(yaw)*.024,z+Math.cos(yaw)*.024,yaw,{y:1.78,solid:false});};
/** From the porch to the outer wall in the east: the corridor along the wall of the hall, four rooms behind it. Two wings of
    two rooms each; the corridor goes through from one to the other. */
export const GROUND=Object.freeze({west:4.6,middle:14,east:23.4,north:-15.9,south:-8.2,wall:-11.48,doors:Object.freeze({'02':8.0,'03':10.58,'04':17.48,'05':19.98}),walls:Object.freeze([9.3,18.7])});
export function groundClinics(zone){
  const {west,middle,east,north,south,wall,doors,walls}=GROUND,back=wall-.08,front=wall+.08;
  /** Skirting and painted wall along a partition, as the wing gives its outer walls: [axis, face, from, to, the way it looks]. */
  const painted=(w,key,runs)=>w.put('clinic-dado-'+key,s=>{for(const [axis,at,a,b,way] of runs)for(const [y,tall,thick,c] of [[.07,.14,.03,0x2f3a35],[.55,.82,.008,0x3f625b],[.98,.045,.034,0x8a7a58],[1.012,.014,.05,0xa99a76]])axis==='x'?s.box((a+b)/2,y,at+way*thick/2,b-a,tall,thick,c):s.box(at+way*thick/2,y,(a+b)/2,thick,tall,b-a,c);},0,0,0,{solid:false,name:'WingLining'});
  const pair=(w,from,to,between,[a,b])=>{
    const gap=n=>[doors[n]-.63,doors[n]+.63];
    for(const [face,way] of [[front,1],[back,-1]])painted(w,a+way,[[from,gap(a)[0]],...(way>0?[[gap(a)[1],gap(b)[0]]]:[[gap(a)[1],between-.08],[between+.08,gap(b)[0]]]),[gap(b)[1],to]].map(([p,q])=>['x',face,p,q,way]));
    painted(w,a+'side',[['z',between-.08,north,back,-1],['z',between+.08,north,back,1]]);
    w.wall(from,wall,between,wall,{gap:[doors[a],1.12]});w.wall(between,wall,to,wall,{gap:[doors[b],1.12]});w.wall(between,north,between,back);
    const signs=signage(w);signs.room(a,doors[a],front,0,{side:.93});signs.room(b,doors[b],front,0,{side:-.93});signs.done();
    leaf(w,doors[a]+.54,back-.02,H+.04,a==='02'?0x5a6470:undefined);leaf(w,doors[b]-.54,back-.02,H-.04,b==='05'?0x8a7a4b:undefined);
  };
  addWing(zone,{id:'1f_clinics',name:'門診診間',rect:[west,north,middle+.01,south],shared:['south'],free:['east'],point:[11,1.7,-10],dado:0x3f625b,casing:0x4a3b2c,
    cells:[[4.4,-11.5,14.1,-8.1],[4.4,-16,9.3,-11.5],[9.3,-16,14.1,-11.5]],
    openings:[{axis:'x',at:-8,center:11,width:2.0}],sign:{title:'門診診間　02–05',width:2.1},
    lamps:[{x:7.0,z:-13.0,color:0xf0dcb4,power:12,reach:7},{x:12.0,z:-13.4,color:0xe9dcbc,power:12,reach:7},{x:11.0,z:-9.7,color:0xdfe6cf,power:15,reach:11}],
    // The lobby already has as many lamps as the shaders have places: these are lent.
    borrow:['1f_records','1f_records','1f_prayer'],
    tubes:[[7.4,-9.8],[11.0,-9.8],[7.0,-13.6,true],[11.8,-13.6,true]],
    furnish(w){
      pair(w,west,middle,walls[0],['02','03']);w.wall(middle,north,middle,back);painted(w,'middle',[['z',middle-.08,north,back,-1]]);
      // corridor
      bench(w,3,8.29,-8.56,P);bench(w,2,12.75,front+.36,0);w.paper(ask(),.60,.80,12.75,1.72,front+.012,0,{name:'WingPaper_Ask'});addDispenser(w.group,zone,6.29,-8.21,P,{id:'1F_CLINICS'});outside(w,west,-9.8,H,1);plant(w,'dracaena',1,5.0,-11.0,0,[.3,.5,.3,.5],.92);
      // 02 內科
      outside(w,5.95,north,0,3);desk(w,5.95,-15.45,0,3);
      w.put('clinic-couch-blue',D.couch(0x44606a),8.86,-14.42,-H,{pad:0});w.put('clinic-tracer',D.tracer,7.72,-15.56,0,{name:'Wing_Tracer'});
      w.put('clinic-physic',D.physicShelf,4.80,-13.15,H);wallBasin(w,west,-14.35,H);w.put('clinic-bins',D.bins,8.98,-12.98,-H);
      w.paper(chart('心臟',heart),.62,.88,walls[0]-.105,1.95,-14.1,-H);
      // 03 外科
      outside(w,12.35,north,0,2);desk(w,12.35,-15.45,0,1);
      w.put('clinic-couch-green',D.couch(0x3f5a52),9.77,-14.42,-H,{pad:0});w.put('clinic-screen',D.screen(),11.05,-14.35,H+.12,loose);
      w.put('clinic-dressing',D.dressing,9.66,-12.75,H);w.put('clinic-standlamp',D.standLamp,10.28,-15.45,.5,loose);w.put('clinic-steriliser',D.steriliser,12.55,back-.29,P);
      w.put('cabinet-glass-4',s=>K.cabinetGlass(s,4),13.66,-13.2,-H);wallBasin(w,middle-.08,-14.6,-H);w.put('clinic-bins',D.bins,13.5,back-.20,P);
      lightBox(w,'VIEWER_03',10.92,1.62,north+.02,0);
    }});
  addWing(zone,{id:'1f_clinics_east',name:'門診 04・05',parent:'1f_clinics',rect:[middle,north,east,south],shared:['south'],free:['west'],openings:[{axis:'z',at:middle,center:(front+south)/2,width:south-front}],
    through:[[west-.1,front,middle+.1,south+.1],[2,south,12.2,1]],point:[18.6,1.7,-9.8],dado:0x3f625b,casing:0x4a3b2c,
    cells:[[13.9,-11.5,23.5,-8.1],[13.9,-16,18.7,-11.5],[18.7,-16,23.5,-11.5]],
    lamps:[{x:16.7,z:-12.3,color:0xe6e2c8,power:18,reach:9},{x:21.0,z:-12.3,color:0xf0dcb4,power:18,reach:9}],borrow:['1f_shop','1f_prayer'],
    tubes:[[16.6,-9.8],[21.0,-9.8],[16.3,-13.6,true],[21.2,-13.6,true]],
    furnish(w){
      // The wall of the hall ends where the pharmacy begins, whose wall stands a little further back.
      w.wall(15.5,south+.08,east,south+.08);
      pair(w,middle,east,walls[1],['04','05']);painted(w,'east-middle',[['z',middle+.08,north,back,1]]);
      // corridor
      bench(w,3,20.4,-8.56,P);outside(w,east,-9.8,-H,5);plant(w,'money',2,23.0,-8.62,0,[.3,.5,.4,.3],.92);
      // 04 骨科
      outside(w,15.45,north,0,6);desk(w,15.45,-15.45,0,2);
      w.put('clinic-couch-grey',D.couch(0x59625c),18.24,-14.42,-H,{pad:0});lightBox(w,'VIEWER_04',17.02,1.62,north+.02,0,.86,bones);
      w.put('clinic-crutches',D.crutches,middle+.09,-13.0,H,{name:'Wing_Crutches'});wallBasin(w,middle+.08,-14.55,H);
      w.put('clinic-skeleton',D.skeleton,14.62,back-.42,P-.75,{name:'Wing_Skeleton'});w.put('clinic-plaster',D.plasterCart,15.98,back-.30,P);
      w.paper(chart('脊椎',spine),.62,.88,walls[1]-.105,1.95,-14.1,-H);
      // 05 小兒科
      outside(w,21.95,north,0,4);desk(w,21.95,-15.45,0,2);
      w.put('clinic-couch-blue',D.couch(0x44606a),19.17,-14.42,-H,{pad:0});w.put('clinic-scale',D.heightScale,19.08,-12.72,H);wallBasin(w,20.42,north,0);
      w.put('clinic-babyscale',D.babyScale,23.10,-14.2,-H);w.put('clinic-toys',D.toyShelf,23.22,-12.75,-H,{data:thing('XYLOPHONE_05','敲一下玩具木琴','xylophone')});
      w.put('clinic-play',D.playCorner,21.95,-13.0,-.12-H,loose);w.solid(21.95,-13.0,.7,.7,.42);w.put('clinic-giraffe',D.giraffe,21.75,back-.012,P,{solid:false,name:'Wing_Giraffe'});
    }});
  // Not the lamp of the prayer room that the other pair has, but the one beside it.
  const pairEast=zone.wings.at(-1);pairEast.bias=0;pairEast.borrowed[1].nth=1;
}
// ---- first campus, second floor: 201, 202, 203 and 205 along the west side of the hall ------------------------------
/** Where the doors are: x of the wall towards the hall, z of each. Four rooms on the outer wall, where the ward two floors
    higher has 401 to 403. */
export const HALL_DOORS=Object.freeze({x:-16,west:-21.89,rooms:Object.freeze({201:1.2,202:-3.35,203:-7.85,205:-12.3}),walls:Object.freeze([-1.1,-5.6,-10.1])});
const eyeChart=(w,h,lines)=>printed(w,h,c=>{
  c.fillStyle='#efe9d2';c.fillRect(0,0,w,h);c.fillStyle='#203837';
  lines.forEach((size,row)=>{const n=Math.min(row+1,5),y=[62,146,214,270,316,352,382][row];for(let i=0;i<n;i++){c.save();c.translate(w/2+(i-(n-1)/2)*size*1.7,y);c.rotate((i*7+row*3+i*row)*Math.PI/2);c.fillRect(-size/2,-size/2,size/5,size);for(const t of [-.5,-.1,.3])c.fillRect(-size/2,size*t,size,size/5);c.restore();}});
  c.textAlign='center';c.fillStyle='#165959';c.font='bold 22px sans-serif';c.fillText('遠 距 視 力 表',w/2,h-52,w-20);c.fillStyle='#803e32';c.font='bold 16px sans-serif';c.fillText('青嶺醫療中心　／　眼科',w/2,h-24,w-20);
});
const ask=()=>printed(384,512,c=>{
  c.fillStyle='#f0e8cf';c.fillRect(0,0,384,512);c.fillStyle='#165959';c.fillRect(0,0,384,82);c.textAlign='center';c.font='bold 38px sans-serif';c.fillStyle='#fff7e5';c.fillText('看 診 核 對',192,55);
  c.fillStyle='#165959';c.font='bold 62px sans-serif';c.fillText('請本人',192,212);c.fillText('說出姓名',192,296);c.font='bold 27px sans-serif';c.fillText('家屬代答不算核對',192,378);c.fillStyle='#803e32';c.font='bold 23px sans-serif';c.fillText('問不出姓名，請再問一次',192,476);
});
const nightWindow=(w,z,seed,wide=1.5,tall=1.05)=>{const {west:x}=HALL_DOORS;w.paper(nightPane(seed),wide,tall,x+.022,1.78,z,H,{glow:true,name:'Wing_Night'}).material.transparent=true;w.put(`sash-${wide}-${tall}`,paneFrame(wide,tall),x+.024,z,H,{y:1.78,solid:false});};
export function upperClinics(zone){
  const {x,west,rooms,walls}=HALL_DOORS,door=n=>({axis:'z',at:x,center:rooms[n],width:1.3});
  addWing(zone,{id:'2f_clinics',name:'門診 201–203',rect:[west,walls[2]+.08,-16.11,3.39],shared:['east'],openings:[door(201),door(202),door(203)],point:[-17.2,1.7,1.2],dado:0x3f625b,casing:0x4a3b2c,
    cells:[[-22,walls[0],-15.9,3.5],[-22,walls[1],-15.9,walls[0]],[-22,walls[2],-15.9,walls[1]]],
    lamps:[{x:-19,z:1.2,color:0xe8e0c6,power:12,reach:6.6},{x:-18.6,z:-3.3,color:0xd3e2dc,power:10,reach:6.2},{x:-19,z:-7.9,color:0xe6dfc6,power:12,reach:6.6}],
    tubes:[[-19,1.2],[-19,-7.9]],
    furnish(w){
      const signs=signage(w),place=(n,side)=>signs.room(String(n),x+.11,rooms[n],H,{side});
      for(const z of walls.slice(0,2))w.wall(west,z,-16.11,z);
      place(201,1.03);place(202,-1.03);place(203,1.03);
      // 201 家庭醫學科
      leaf(w,-16.15,rooms[201]-.63,P+.04);nightWindow(w,1.75,3);
      desk(w,-21.44,2.05,H,1);w.put('clinic-couch-green',D.couch(0x3f5a52),-18.75,3.0,P,{pad:0});w.put('clinic-scale',D.heightScale,-21.35,-.62,.35);
      wallBasin(w,-17.7,-1.02,0);w.put('clinic-bins',D.bins,-18.55,-.80,0);w.put('cabinet-glass-4',s=>K.cabinetGlass(s,4),-19.85,-.76);
      w.paper(ask(),.60,.80,-20.75,1.66,3.375,P,{name:'WingPaper_Ask'});
      // 202 眼科: read from the yellow line by the door, the chart hangs at the far wall
      leaf(w,-16.15,rooms[202]+.63,P-.04);
      w.put('clinic-chart',D.chartBox(),west+.05,-3.35,H,{y:1.80,solid:false,name:'Wing_ChartBox'});w.paper(eyeChart(260,460,[62,42,30,22,16,12,9]),.56,.99,west+.104,1.80,-3.35,H,{glow:true,name:'Wing_EyeChart'}).material.color.setHex(0xb9b49e);
      w.put('five-metres',s=>{s.of('plain');s.box(0,.004,0,.06,.004,1.5,0xb0913c);s.of();},-16.95,-3.35,0,{solid:false,name:'Wing_FiveMetres_floor'});
      w.put('clinic-slit',D.slitLamp,-19.9,-4.62,-H);w.put('patient-stool-blue',D.patientStool(0x44606a),-20.72,-4.62,0,loose);w.put('patient-stool',D.patientStool(),-19.12,-4.50,0,loose);
      desk(w,-21.44,-1.98,H,3,0);w.put('clinic-lenses',D.lensCase,-19.2,-1.42,0);w.put('cabinet-glass-7',s=>K.cabinetGlass(s,7),-17.85,-1.46);
      plant(w,'money',2,-21.5,-5.1,0,[.3,.5,.3,.3],.9);
      // 203 耳鼻喉科
      leaf(w,-16.15,rooms[203]-.63,P+.04,0x5a6470);nightWindow(w,-7.85,5);
      w.put('clinic-ent-chair',D.entChair,-19.35,-8.35,H-.35);w.put('clinic-ent-unit',D.entUnit,-19.55,-9.72,0,{data:thing('FORK_203','敲一下盤子上的音叉','fork')});w.put('patient-stool-blue',D.patientStool(0x44606a),-18.35,-8.75,0,loose);
      desk(w,-21.44,-6.55,H,3,0);w.put('cabinet-glass-7',s=>K.cabinetGlass(s,7),-19.6,-5.96,P);w.put('clinic-ear-table',s=>K.steelTable(s,.8,.45,.80),-21.05,-9.72);w.put('clinic-ear',D.earModel,-21.05,-9.72,.25,{y:.80,solid:false});
      wallBasin(w,-17.9,-5.68,P);w.put('clinic-bins',D.bins,-17.1,-9.72);lightBox(w,'VIEWER_203',-17.9,1.62,-10.02,0);
      signs.done();
    }});
  addWing(zone,{id:'2f_dental',name:'門診 205',rect:[west,-14.39,-16.11,walls[2]-.08],shared:['east'],openings:[door(205)],point:[-17.2,1.7,-12.3],dado:0x3f625b,casing:0x4a3b2c,
    lamps:[{x:-19.2,z:-12.3,color:0xcfe0dc,power:12,reach:6.6}],borrow:['2f_critical'],tubes:[[-19,-12.3]],
    furnish(w){
      const signs=signage(w);signs.room('205',x+.11,rooms[205],H,{side:-1.03});
      leaf(w,-16.15,rooms[205]+.63,P-.04,0x5a6470);nightWindow(w,-12.3,7);
      w.put('clinic-dental',D.dentalChair,-19.35,-12.35,H,{data:thing('CHAIR_205','踩一下治療椅的踏板','chair')});w.put('patient-stool-dent',D.patientStool(0x47645f),-20.35,-13.28,0,loose);w.put('clinic-casts',D.casts,-19.2,-14.16);
      w.put('cabinet-glass-2',s=>K.cabinetGlass(s,2),-20.75,-14.12);desk(w,-21.44,-10.95,H,1,0);wallBasin(w,-18.2,-10.18,P);w.put('clinic-bins',D.bins,-17.35,-10.42,P);w.put('trolley',K.trolley,-17.75,-14.05,0);
      signs.done();
    }});
}
