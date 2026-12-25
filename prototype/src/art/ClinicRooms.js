// The outpatient corridors: numbered consulting rooms on both sides, a lamp with the last
// number called over each door, benches. Some doors stand open. The rooms are ordinary wings
// (world/shared/FloorWings.js); what is in them is drawn in ClinicKit.js and WingKit.js.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {addWing} from '../world/shared/FloorWings.js';
import {addModel} from './NightFurnishings.js';
import {printed} from './LiftLanding.js';
import * as K from './WingKit.js';
import * as D from './ClinicKit.js';
import {addPotted} from './Greenery.js';
import {addDispenser} from './WaterDispensers.js';

const H=Math.PI/2,P=Math.PI,loose={solid:false};
/** Every consulting room there is, in the order of the numbers. queue: the number still on its lamp. */
export const CLINICS=Object.freeze([
  ['1f','02','內科','024'],['1f','03','外科','011'],['1f','04','骨科','--'],['1f','05','小兒科','009'],
  ['2f','203','耳鼻喉科','016'],['2f','204','皮膚科','--'],['2f','205','牙科','007'],['2f','206','泌尿科','013'],['2f','207','婦產科','--'],['2f','208','身心科','017'],
  ['s1','11','心臟內科','005'],['s1','12','神經內科','--'],['s1','13','胸腔內科','021']
].map(([floor,number,name,queue])=>Object.freeze({floor,number,name,queue})));

// ---- one printed sheet for all plates, numbers and panes -------------------------------------------
const SHEET=1024,cell={plate:i=>[(i%4)*256,Math.floor(i/4)*104,256,104],lamp:i=>[(i%8)*128,416+Math.floor(i/8)*52,128,52],pane:i=>[i*128,528,128,496]};
let sheet;
function atlas(){
  if(sheet)return sheet;
  sheet=printed(SHEET,SHEET,c=>{
    c.textBaseline='middle';
    CLINICS.forEach(({number,name},i)=>{
      const [x,y,w,h]=cell.plate(i);c.fillStyle='#17403b';c.fillRect(x,y,w,h);c.fillStyle='#d8d0b2';c.fillRect(x+4,y+4,w-8,h-8);
      c.fillStyle='#1d4a44';c.fillRect(x+4,y+4,84,h-8);c.fillStyle='#efe6c8';c.textAlign='center';c.font=`bold ${number.length>2?40:50}px sans-serif`;c.fillText(number,x+46,y+h/2+2,78);
      c.fillStyle='#243b36';c.font='bold 42px sans-serif';c.fillText(name,x+171,y+h/2+2,156);
      c.fillStyle='rgba(90,66,40,.25)';for(let k=0;k<9;k++)c.fillRect(x+((k*61+i*37)%240),y+((k*29+i*13)%92),3+k%4,2);
    });
    CLINICS.forEach(({queue},i)=>{
      const [x,y,w,h]=cell.lamp(i);c.fillStyle='#130b08';c.fillRect(x,y,w,h);c.textAlign='center';c.font='bold 46px monospace';
      if(queue!=='--'){c.fillStyle='#ff7a4c';c.shadowColor='#ff5522';c.shadowBlur=7;c.fillText(queue,x+w/2,y+h/2+2,112);c.shadowBlur=0;}
      else{c.fillStyle='#3a1a12';c.fillText('000',x+w/2,y+h/2+2,112);}
    });
    // Panes: a lamp left on, a greenish tube further in, dark, and dark with a chair against the light.
    [['#d9b878','#7d5a2c'],['#a9bda0','#3d5548'],['#16211f','#0a1211'],['#c4a468','#5b4322']].forEach(([near,far],i)=>{
      const [x,y,w,h]=cell.pane(i),g=c.createLinearGradient(0,y,0,y+h);g?.addColorStop?.(0,near);g?.addColorStop?.(1,far);c.fillStyle=g||near;c.fillRect(x,y,w,h);
      c.fillStyle=i===2?'rgba(150,180,170,.05)':'rgba(255,255,240,.09)';for(let k=0;k<150;k++)c.fillRect(x+(k*53+i*17)%w,y+(k*97)%h,2+k%3,1+k%2);
      if(i===3){c.fillStyle='rgba(46,32,16,.62)';c.beginPath();c.ellipse(x+58,y+236,24,30,0,0,7);c.fill();c.beginPath();c.ellipse(x+58,y+348,46,88,0,0,7);c.fill();c.fillRect(x+10,y+400,100,96);}
      if(i<2){c.fillStyle='rgba(40,30,18,.32)';c.fillRect(x,y+h*.72,w,7);c.fillRect(x+w*.18,y+h*.72,8,h*.28);}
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
    room(number,x,z,yaw,{pane=null,side=-.93}={}){
      const i=CLINICS.findIndex(c=>c.number===number&&c.floor===wing.id.split('_')[0]);
      const p=out(x,z,yaw,side,.018),l=out(x,z,yaw,0,.112);
      flat.push(cutout(cell.plate(i),.58,.236,p[0],1.72,p[1],yaw));lit.push(cutout(cell.lamp(i),.50,.19,l[0],2.43,l[1],yaw));
      const box=addModel(wing.group,'clinic-callbox',D.callBox),b=out(x,z,yaw,0,.055);box.position.set(b[0],2.43,b[1]);box.rotation.y=yaw;box.name='ClinicCallBox';
      const back=addModel(wing.group,'clinic-plate-back',s=>{s.of('metal');s.rounded(0,0,0,.61,.265,.022,.006,0x2c3532);for(const e of [-.28,.28])s.cylinder(e,.10,.012,.006,.006,.004,0xa18452,H);s.of();}),q=out(x,z,yaw,side,.004);back.position.set(q[0],1.72,q[1]);back.rotation.y=yaw;back.name='ClinicPlate';
      if(pane!==null){const g=out(x,z,yaw,.25,.048);lit.push(cutout(cell.pane(pane),.27,.97,g[0],1.42,g[1],yaw));}
      (wing.clinics??=[]).push({number,name:CLINICS[i].name,x,z,yaw,open:pane===null});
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
const shut=(w,signs,number,x,z,yaw,pane,tone)=>{w.put('clinic-door-'+(tone||'green'),D.door(tone),x,z,yaw,{name:'ClinicDoor',solid:false});w.solid(x,z,Math.abs(Math.cos(yaw))*1.1+.12,Math.abs(Math.sin(yaw))*1.1+.12,2.2);signs.room(number,x,z,yaw,{pane});};
const leaf=(w,x,z,yaw,tone)=>w.put('clinic-leaf-'+(tone||'green'),D.openLeaf(tone),x,z,yaw,{name:'ClinicDoorOpen'});
const desk=(w,x,z,yaw,seed,stool=1)=>{
  w.put('doctor-desk-'+seed,D.doctorDesk(seed),x,z,yaw);
  w.put('doctor-chair',D.doctorChair,x-Math.cos(yaw)*.12+Math.sin(yaw)*.74,z+Math.sin(yaw)*.12+Math.cos(yaw)*.74,yaw+P+.35,loose);
  if(stool)w.put('patient-stool',D.patientStool(),x+Math.cos(yaw)*.98+Math.sin(yaw)*.30,z-Math.sin(yaw)*.98+Math.cos(yaw)*.30,yaw,loose);
};
const wallBasin=(w,x,z,yaw)=>w.put('clinic-basin',D.basin,x+Math.sin(yaw)*.175,z+Math.cos(yaw)*.175,yaw,{name:'Wing_ClinicBasin'});
/** A viewing box: act 'viewer' lights it. */
function lightBox(w,id,x,y,z,yaw,wide=.86){
  w.put('clinic-viewer-'+wide,D.viewer(wide),x+Math.sin(yaw)*.05,z+Math.cos(yaw)*.05,yaw,{y,solid:false,name:'Wing_Viewer',data:thing(id,'打開看片燈','viewer')});
  const film=new THREE.Mesh(new THREE.PlaneGeometry(wide-.07,.455),new THREE.MeshBasicMaterial({map:chest()}));film.position.set(x+Math.sin(yaw)*.102,y+.01,z+Math.cos(yaw)*.102);film.rotation.y=yaw;film.name='ClinicFilm_'+id;film.visible=false;w.group.add(film);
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
const bench=(w,n,x,z,yaw)=>w.put('clinic-bench-'+n,s=>K.seatRow(s,n,0x3f625b),x,z,yaw);
const plant=(w,kind,seed,x,z,yaw,reach,k=1)=>{const root=new THREE.Group();root.name='Garden_'+kind;root.position.set(x,0,z);root.rotation.y=yaw;w.group.add(root);addPotted(root,kind,seed,{reach,k});root.userData.footprint=w.solid(x,z,.44,.44,.62);};

// ---- first campus, ground floor: 02–05, off the lobby -----------------------------------------------------
export function groundClinics(zone){
  addWing(zone,{id:'1f_clinics',name:'門診診間',rect:[4.6,-18.9,12.8,-8.22],blind:{east:[-15.6,-10.6]},cells:[[9.52,-19,12.9,-8.1],[4.5,-13.58,9.52,-8.1],[4.5,-19,9.52,-13.58]],shared:['south'],point:[11.1,1.7,-12.2],dado:0x3f625b,
    openings:[{axis:'x',at:-8,center:11.0,width:2.0}],sign:{title:'門診診間　02–05',width:2.1},casing:0x4a3b2c,
    lamps:[{x:11.2,z:-12.6,color:0xdfe6cf,power:13,reach:8.5},{x:7.0,z:-10.7,color:0xf0dcb4,power:12,reach:6.5},{x:7.0,z:-16.2,color:0xe9dcbc,power:12,reach:6.5}],
    // The lobby already has as many lamps as the shaders have places: these three are lent.
    borrow:['1f_prayer','1f_records','1f_records'],
    tubes:[[11.2,-10.4],[11.2,-14.6],[7.0,-10.7,true],[7.0,-16.2,true]],
    furnish(w){
      const signs=signage(w);
      w.wall(9.52,-18.9,9.52,-13.58,{gap:[-15.0,1.12]});w.wall(9.52,-13.58,9.52,-8.22,{gap:[-12.2,1.12]});w.wall(4.6,-13.58,9.44,-13.58);
      // corridor
      shut(w,signs,'02',12.8,-10.6,-H,0);shut(w,signs,'04',12.8,-15.6,-H,2);signs.room('03',9.60,-12.2,H,{side:.93});signs.room('05',9.60,-15.0,H,{side:-.93});
      bench(w,3,12.44,-13.1,-H);bench(w,3,12.44,-17.75,-H);bench(w,2,9.96,-9.4,H);
      plant(w,'dracaena',1,10.1,-18.4,0,[.4,.6,.4,.5],.92);addDispenser(w.group,zone,11.2,-18.89,0,{id:'1F_CLINICS'});
      // 03 外科
      leaf(w,9.42,-12.74,P+.12);
      desk(w,5.05,-9.6,H,1);w.put('clinic-couch-green',D.couch(0x3f5a52),6.1,-13.12,0,{pad:0});w.put('clinic-screen',D.screen(),6.0,-11.85,.12,loose);
      w.put('clinic-dressing',D.dressing,8.1,-13.18,0);w.put('clinic-standlamp',D.standLamp,7.75,-12.35,-H-.25,loose);w.put('clinic-steriliser',D.steriliser,9.08,-9.6,-H);
      w.put('cabinet-glass-4',s=>K.cabinetGlass(s,4),7.9,-8.48,P);wallBasin(w,6.35,-8.22,P);w.put('clinic-bins',D.bins,8.95,-8.55,P);
      lightBox(w,'VIEWER_03',4.65,1.62,-11.5,H);
      // 05 小兒科
      leaf(w,9.42,-14.46,P-.10,0x8a7a4b);
      desk(w,5.05,-17.3,H,2);w.put('clinic-babyscale',D.babyScale,6.55,-18.6);w.put('clinic-couch-blue',D.couch(0x44606a),6.0,-14.02,P);w.put('clinic-play',D.playCorner,7.85,-17.35,-.12,loose);w.solid(7.85,-17.35,.7,.7,.42);
      w.put('clinic-toys',D.toyShelf,8.6,-18.66,0,{data:thing('XYLOPHONE_05','敲一下玩具木琴','xylophone')});w.put('clinic-giraffe',D.giraffe,9.425,-17.5,-H,{solid:false,name:'Wing_Giraffe'});wallBasin(w,4.6,-15.55,H);w.put('clinic-scale',D.heightScale,8.0,-13.92,P);
      signs.done();
    }});
}
// ---- first campus, second floor: 203–208, on from 201 and 202 --------------------------------------------------
export function upperClinics(zone){
  addWing(zone,{id:'2f_clinics',name:'門診西側',rect:[-36.8,-7.3,-24.24,1.0],blind:{south:[-34.4,-30.6,-26.6],west:[-.55]},cells:[[-36.9,-2.18,-24.1,1.1],[-30.48,-7.4,-24.1,-2.18],[-36.9,-7.4,-30.48,-2.18]],point:[-29.4,1.7,-.5],dado:0x3f625b,
    openings:[{axis:'z',at:-24,center:-.80,width:1.8}],sign:{title:'門診　203–208',width:1.75},casing:0x4a3b2c,
    lamps:[{x:-29.6,z:-.5,color:0xd8e4d4,power:13,reach:9},{x:-27.3,z:-4.8,color:0xe6dfc6,power:12,reach:6.5},{x:-33.7,z:-4.8,color:0xcfe0dc,power:12,reach:6.5}],
    tubes:[[-27.0,-.5,true],[-33.4,-.5,true],[-27.3,-4.8],[-33.7,-4.8]],
    furnish(w){
      const signs=signage(w);
      w.wall(-30.48,-2.18,-24.24,-2.18,{gap:[-29.4,1.12]});w.wall(-36.8,-2.18,-30.48,-2.18,{gap:[-31.6,1.12]});w.wall(-30.48,-7.3,-30.48,-2.26);
      signs.room('203',-29.4,-2.10,0,{side:.93});signs.room('205',-31.6,-2.10,0,{side:-.93});
      shut(w,signs,'204',-26.6,1.0,P,2);shut(w,signs,'206',-30.6,1.0,P,3);shut(w,signs,'208',-34.4,1.0,P,1);shut(w,signs,'207',-36.8,-.55,H,2);
      bench(w,3,-28.6,.64,P);bench(w,3,-32.5,.64,P);bench(w,2,-34.4,-1.74,0);
      plant(w,'money',2,-36.4,-1.7,0,[.3,.6,.3,.6],.9);addDispenser(w.group,zone,-25.6,-2.09,0,{id:'2F_CLINICS'});
      // 203 耳鼻喉科
      leaf(w,-29.94,-2.28,H-.12,0x5a6470);
      w.put('clinic-ent-chair',D.entChair,-26.7,-4.9,.35);w.put('clinic-ent-unit',D.entUnit,-25.35,-5.1,-H+.1,{data:thing('FORK_203','敲一下盤子上的音叉','fork')});w.put('patient-stool-blue',D.patientStool(0x44606a),-26.35,-3.85,0,loose);
      desk(w,-24.70,-3.1,-H,3,0);w.put('cabinet-glass-7',s=>K.cabinetGlass(s,7),-28.9,-7.02);w.put('clinic-ear-table',s=>K.steelTable(s,.8,.45,.80),-27.55,-7.0);w.put('clinic-ear',D.earModel,-27.55,-7.0,.25,{y:.80,solid:false});
      wallBasin(w,-30.40,-5.0,H);w.put('clinic-bins',D.bins,-30.18,-6.6,H);lightBox(w,'VIEWER_203',-25.7,1.62,-7.25,0);
      // 205 牙科
      leaf(w,-31.06,-2.28,H+.12,0x5a6470);
      w.put('clinic-dental',D.dentalChair,-33.9,-4.7,-.42,{data:thing('CHAIR_205','踩一下治療椅的踏板','chair')});w.put('patient-stool-dent',D.patientStool(0x47645f),-32.95,-5.4,0,loose);w.put('clinic-casts',D.casts,-32.4,-7.07);
      w.put('cabinet-glass-2',s=>K.cabinetGlass(s,2),-34.3,-7.02);desk(w,-36.36,-3.6,H,1,0);wallBasin(w,-36.8,-5.6,H);w.put('clinic-bins',D.bins,-31.0,-6.4,-H);w.put('trolley',K.trolley,-31.0,-5.0,-H);
      signs.done();
    }});
}
// ---- second campus, ground floor: 11–13, beside the lift hall ------------------------------------------------------
export function secondClinics(zone){
  addWing(zone,{id:'s1_clinics',name:'內科門診',rect:[80.22,2.24,88.2,9.76],blind:{east:[8.5],south:[85.6]},cells:[[80.1,7.12,88.3,9.9],[80.1,2.1,88.3,7.12]],point:[83.6,1.7,8.5],dado:0x4d5a4a,
    openings:[{axis:'z',at:80,center:8.55,width:1.5}],sign:{title:'內科門診　11–13',width:1.7},casing:0x4a3b2c,
    lamps:[{x:84.4,z:8.5,color:0xdde3cc,power:12,reach:8},{x:84.2,z:4.6,color:0xe8dcc0,power:14,reach:7.5}],tubes:[[84.0,8.5,true],[82.6,4.6],[86.0,4.6]],
    furnish(w){
      const signs=signage(w);
      w.wall(80.22,7.12,88.2,7.12,{gap:[82.4,1.12]});
      signs.room('11',82.4,7.20,0,{side:.93});shut(w,signs,'12',88.2,8.5,-H,2);shut(w,signs,'13',85.6,9.76,P,3);
      bench(w,3,85.4,7.56,0);bench(w,2,82.6,9.4,P);plant(w,'ivy',2,87.75,7.55,-H,[.3,.5,.4,.3]);
      // 11 心臟內科
      leaf(w,81.86,7.02,H-.12,0x6b5a44);
      desk(w,80.66,4.2,H,2);w.put('clinic-couch-wine',D.couch(0x5b332e),86.9,3.2,P);w.put('clinic-ecg',D.ecg,85.35,2.55,0,{data:thing('ECG_11','按一下心電圖機','ecg')});w.put('clinic-screen-2',D.screen(0x8f8a72),85.6,4.75,.1,loose);
      w.put('clinic-heart-table',s=>K.steelTable(s,.8,.45,.80),82.2,2.52);w.put('clinic-heart',D.heartModel,82.2,2.52,.3,{y:.80,solid:false});w.put('cabinet-glass-9',s=>K.cabinetGlass(s,9),83.6,2.52);
      wallBasin(w,88.2,5.9,-H);w.put('clinic-scale',D.heightScale,86.4,6.72,P);w.put('clinic-bins',D.bins,87.75,6.75,P);lightBox(w,'VIEWER_11',80.27,1.62,3.2,H);w.put('monitor-pole',K.monitorPole,84.7,6.65,P);
      signs.done();
    }});
}
