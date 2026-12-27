import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {face,printed} from './LiftLanding.js';
import {DEPOSIT_302} from '../world/Level3FBlockout.js';

const wood=0x684631,trim=0xc39557,steel=0x3b514c,paper=0xe9d4a5;
function ledgerShelf(s){
  s.box(0,.42,0,1.86,.84,.08,wood);
  for(const x of [-.91,.91])s.box(x,.42,.18,.05,.84,.36,wood);
  for(let i=0;i<3;i++){
    const y=.07+i*.374;
    s.box(0,y,.18,1.83,.038,.37,wood);
    s.box(0,y,.368,1.84,.016,.008,trim);
    if(i===2)continue;
    for(let j=0;j<14;j++){
      if((j===7||j===8)&&i===1)continue;
      const x=(j-6.5)*.125,h=.268+((i*13+j*7)%11)*.006;
      s.box(x,y+.02+h/2,.196,.114,h,.276,[0x815044,0xb98d5d,steel,0x59685d,0x355255][(i+j*3)%5]);
      s.box(x,y+.199,.337,.078,.092,.006,paper);
      s.box(x,y+.214,.341,.063,.014,.003,0x864434);
      s.box(x,y+.073,.337,.025,.026,.006,0x241f19);
    }
  }
}
function light(s,x,y,z){
  s.cylinder(x,y+.012,z,.084,.09,.024,steel);
  s.cylinder(x,y+.213,z,.01,.013,.398,trim);
  s.cylinder(x,y+.42,z,.077,.153,.126,0x336b5b);
  s.cylinder(x,y+.357,z,.156,.156,.012,trim);
}
function deskLight(root,x,y,z){
  const lamp=new THREE.PointLight(0xffd296,1.32,2.6,1.65);
  lamp.position.set(x,y+.30,z);root.add(lamp);
}
function bulletin(parent,x,y,z,heading){
  const map=printed(1024,480,c=>{
    c.fillStyle='#583727';c.fillRect(0,0,1024,480);
    c.fillStyle='#98714f';c.fillRect(13,13,998,454);
    c.fillStyle='#214740';c.fillRect(20,20,984,440);
    c.fillStyle='#fff0cf';c.font='bold 42px serif';c.fillText(heading,48,82);
    for(const [i,t] of ['交班日誌','領用簿','夜間異動','待補登'].entries()){
      const x=51+i*238,y=113+9*(i%3);
      c.fillStyle=['#eee2bd','#c6d5c9','#d8c399','#e1dac0'][i];c.fillRect(x,y,200,280);
      c.fillStyle='#423935';c.font='bold 28px serif';c.fillText(t,x+21,y+55);
      for(let k=0;k<9;k++)c.fillRect(x+20,y+77+k*20,114+((i+1)*k*11)%53,2);
      c.fillStyle='#a73624';c.beginPath();c.arc(x+100,y+11,7,0,Math.PI*2);c.fill();
      c.strokeStyle='#ab5038';c.lineWidth=5;c.strokeRect(x+123,y+211,52,52);
    }
  });
  face(parent,map,2.12,.994,x,y,z);
}

export function furnishAdministration(zone){
  const room=zone.zoneGroup;
  const shelf=addModel(room,'admin-ledgers',ledgerShelf);
  shelf.position.set(-16.89,0,11.31);shelf.rotation.y=Math.PI;shelf.scale.x=.76;
  zone.colliders.push(new THREE.Box3().setFromObject(shelf));
  bulletin(room,-19.23,1.97,3.625,'行政課　／　夜間交接');
  const desk=addModel(room,'admin-worktop',s=>{
    light(s,-19.924,.82,5.04);
    for(let i=0;i<4;i++)for(let j=0;j<13;j++)
      s.box(-19.53+j*.047,.85,5.48+i*.047,.04,.015,.038,(j+i)%7?0xdecfb6:steel);
    s.cylinder(-18.53,.902,5.57,.063,.053,.164,steel);
    for(let i=0;i<5;i++)s.cylinder(-18.57+i*.018,.96,5.57,.005,.006,.21+i*.014,i===2?0x953827:wood);
    for(let i=0;i<3;i++){
      s.box(-18.76+i*.24,.858,5.25,.18,.005,.025,[steel,0xa24935,trim][i]);
      s.box(-18.45,.2+i*.18,5.224,.16,.019,.022,trim);
    }
    s.box(-20.28,.95,5.495,.391,.055,.012,0x222222);
    s.box(-20.28,.943,5.548,.282,.007,.106,paper);
  });
  desk.name='AdminDesk_LampAndStationery';
  deskLight(room,-19.924,.82,5.04);
  const screen=face(room,printed(512,288,c=>{
    c.fillStyle='#102d2c';c.fillRect(0,0,512,288);
    c.fillStyle='#83c7ad';c.font='bold 33px monospace';c.fillText('青嶺　／　值勤補登',22,51);
    c.font='29px monospace';c.fillText('21:17:42    巡查完成',22,116);
    c.fillText('當班人員    __________',22,172);
    c.fillStyle='#fac588';c.fillText('姓名欄位待同步　▌',22,243);
  }),.667,.388,-19.25,1.29,5.213);
  screen.name='AdminDesk_RosterTerminal';

  // Keep the numbered deposit drawer clear of the desk lamp and paperwork.
  // Drawn like the desk it lies on (Level3FBlockout.js), and turned with it.
  const deposit=new THREE.Group();deposit.name='Room302_DepositArt';deposit.position.set(DEPOSIT_302[0],0,DEPOSIT_302[1]);deposit.rotation.y=Math.PI;room.add(deposit);
  bulletin(deposit,-9.4,1.89,-7.354,'夜間寄物室　／　逾期未領');
  addModel(deposit,'deposit-worktop',s=>{
    light(s,-9.98,.82,-6.51);
    for(let i=0;i<4;i++){
      s.box(-9.49,.838+i*.036,-6.31,.35,.035,.27,i%2?steel:wood,0,i*.045);
      s.box(-9.49,.838+i*.036,-6.30,.34,.028,.28,paper,0,i*.045);
    }
    s.cylinder(-9,.835,-6.29,.077,.077,.03,0x94342f);
    s.cylinder(-9,.902,-6.29,.034,.016,.105,wood);
    for(const y of [.115,.276,.437]){
      s.box(-8.72,y,-5.84,.58,.146,.014,wood);
      s.box(-8.895,y,-5.82,.11,.019,.028,trim);
    }
  });
  deskLight(deposit,-9.98,.82,-6.51);
}
