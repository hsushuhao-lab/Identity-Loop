import * as THREE from 'three';
import {solid} from '../art/ArtDetails.js';
import {buildHospitalWheelchair} from '../art/HospitalWheelchair.js';
import {FilmKit,TYPED,sheet,print,rule,gouges,glide,smooth} from '../art/FilmKit.js';
import {corridor} from './FilmPlaces.js';

// The places shared.md section 3 passes through: the printer at 316, the wheelchair,
// the bridge, 409 from both sides of its door, and the third-floor corridor at 16:50.

export function buildPatientizationScene({name='不詳男'}={}){
  const kit=new FilmKit('Patientization'),{m}=kit;
  let jolt=0,blink=0,doorTo=0,doorAt=0,lights=0,bandOut=0,bandTo=0,walk=0,walking=false;

  // --- 316: what the printer hands over
  const office=kit.room('316',{size:[3.4,2.8,3.2]});
  const top=kit.desk(office,[0,0,-.3]);
  solid(office,m.wallDark,[.12,top+.075,-.42],[.44,.15,.32],.025);
  solid(office,m.metal,[.12,top+.105,-.252],[.33,.016,.03]);
  kit.phone(office,[-.5,top,-.35],'316',.3);
  const slip=sheet(office,{at:[.12,top+.105,-.1],size:[.30,.052],turn:[-Math.PI/2+.12,0,0],px:1500,rough:.35},(c,W,H)=>{
    c.fillStyle='#ece9da';c.fillRect(0,0,W,H);c.fillStyle='#b9c6c0';c.fillRect(0,0,W,H*.07);c.fillRect(0,H*.93,W,H*.07);
    print(c,name,W*.07,H*.7,H*.5,{weight:'700'});
    print(c,'1998-ER-0217',W*.45,H*.68,H*.38,{font:TYPED,weight:'600'});
    c.fillStyle='#22302b';for(const x of [.965])for(const y of [.35,.65]){c.beginPath();c.arc(W*x,H*y,H*.07,0,7);c.fill();}
  });
  const slipHome=slip.mesh.position.clone();
  kit.shot('band',office,[.02,top+.46,.42],[.1,top+.3,.2],[.12,top+.09,-.13],{light:{at:[-.7,2.3,.7],power:20,angle:.7}});
  kit.shot('printer',office,[-.35,top+.75,.95],[-.1,top+.6,.75],[.1,top+.08,-.25],{light:{at:[-.7,2.3,.7],power:22}});

  // --- the wheelchair and the nurse
  const hall=corridor(kit,'WheelchairHall',{zone:'first_campus_3f',length:12});
  const chair=new THREE.Group();chair.position.set(.12,0,-2.1);chair.rotation.y=Math.PI-.35;hall.group.add(chair);buildHospitalWheelchair(chair,{old:true});
  const nurse=kit.person(hall.group,['ward5','','護理師',0x9fb3ae],[.05,0,-2.95],Math.PI-.1);
  kit.shot('behind',hall.group,[-.62,.42,-.95],[-.45,.4,-1.15],[.1,.4,-2.3],{light:{at:[-.4,2.6,-3.4],look:[.1,.5,-2.1],power:20,fill:.9}});
  kit.shot('nurse',hall.group,[-.14,1.12,-1.62],[-.1,1.14,-1.74],[.06,1.42,-2.95],{light:{at:[.5,2.7,-4.1],look:[0,1.3,-2.9],power:24,fill:.7,fillAt:[-.6,1.2,-1.2],ambient:.5}});

  // --- the bridge, from the height of someone sitting
  const bridge=corridor(kit,'Bridge',{length:18,width:2.4,windows:true});
  for(let i=0;i<9;i++)solid(bridge.group,m.metal,[0,.004,-1-i*2],[2.4,.008,.035]);
  for(const side of [-1,1])solid(bridge.group,m.metal,[side*1.1,1.02,-9],[.045,.045,18]);
  kit.shot('bridge',bridge.group,[.1,1.12,-.6],[.1,1.12,-3.4],[-.05,1,-9],{lookTo:[-.05,1,-12],secs:8,light:{at:[0,2.7,-4],look:[0,.4,-6],power:14,fill:.7}});

  // --- 409 from the corridor, then from the bed
  const outside=kit.room('409 outside',{zone:'first_campus_4f',size:[4.2,2.9,4]});
  const door=kit.door(outside,[-.2,0,-1.93],{number:'409'});
  solid(outside,new THREE.MeshBasicMaterial({color:0x030504}),[-.2,1.05,-1.93],[1,2.1,.012]);
  kit.shot('door',outside,[.35,1.12,1.35],[.12,1.14,.5],[-.2,1.15,-1.9],{secs:7,light:{at:[.8,2.7,.3],power:24}});

  const ward=kit.room('409-A',{zone:'first_campus_4f',size:[3.6,2.8,5]});
  const shut=kit.door(ward,[.55,0,-2.42],{number:''});
  // The corridor shows as a thin line under the door and in the little window.
  const crack=new THREE.Mesh(new THREE.PlaneGeometry(1,.02),new THREE.MeshBasicMaterial({color:0xe9ddb8}));crack.position.set(.55,.012,-2.37);ward.add(crack);
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(.2,.4),new THREE.MeshBasicMaterial({color:0x5c6a5f}));pane.position.set(.55,1.6,-2.375);ward.add(pane);
  kit.bed(ward,[-.35,0,.1],Math.PI);
  const lying=kit.lying(ward,[-.35,.74,.1],{turn:0});
  kit.shot('strap',ward,[-.3,1.16,.42],[-.4,1.08,.26],[-.64,.66,-.12],{light:{at:[.5,2.4,.7],look:[-.6,.7,-.1],power:13,angle:.6,fill:.4}});
  kit.shot('shut',ward,[-.36,1.12,.82],[-.36,1.1,.76],[.2,1.02,-2.4],{light:{at:[.9,2.5,-.9],look:[.4,1,-2.3],power:5,color:0xb8c6b4,fill:.5,ambient:.28}});
  // Knuckles on the wall beside the bed.
  const fist=kit.arm(ward,[-1.32,1.0,.62],[-.62,.42,-.62],{side:-1,bare:true,band:true,roll:1.2});kit.fist(fist);
  const fistHome=fist.holder.position.x;
  for(const [x,y] of [[-.004,.03],[0,-.02],[.003,.07]]){const mark=new THREE.Mesh(new THREE.CircleGeometry(.016,18),new THREE.MeshBasicMaterial({color:0x8f8a78,transparent:true,opacity:.35}));mark.rotation.y=Math.PI/2;mark.position.set(-1.735,1.06+y,.35+x*3);ward.add(mark);}
  kit.shot('wall',ward,[-.86,1.3,.78],[-.9,1.28,.7],[-1.66,1.13,.24],{light:{at:[-.4,2.3,.9],look:[-1.7,1.1,.2],power:7,angle:.6,fill:.4,ambient:.32}});
  const detector=new THREE.Group();detector.position.set(-.35,2.785,-.1);ward.add(detector);
  const shell=new THREE.Mesh(new THREE.CylinderGeometry(.075,.055,.042,36),new THREE.MeshStandardMaterial({color:0xd9d7cb,roughness:.5}));shell.position.y=-.021;detector.add(shell);
  const grille=new THREE.Mesh(new THREE.CylinderGeometry(.04,.034,.02,28),new THREE.MeshStandardMaterial({color:0x8e9189,roughness:.6}));grille.position.y=-.05;detector.add(grille);
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.0055,14,10),new THREE.MeshBasicMaterial({color:0xff2a18}));eye.position.set(.045,-.043,.012);detector.add(eye);
  const glow=new THREE.PointLight(0xff3220,.2,1.2,1.8);glow.position.set(.05,-.1,.02);detector.add(glow);
  kit.shot('detector',ward,[-.36,1.3,.24],[-.36,2.05,.0],[-.35,2.78,-.1],{up:[0,0,-1],secs:12,light:{at:[.8,1.7,-1.4],look:[-.3,2.7,-.1],power:4,color:0xaebfb0,fill:.35,ambient:.3}});

  // --- 16:50, the third floor
  const third=corridor(kit,'ThirdFloor',{length:17});
  sheet(third.group,{at:[1.26,1.75,-2.2],size:[.3,.15],turn:[0,-Math.PI/2,0],px:520,rough:.5},(c,W,H)=>{c.fillStyle='#f1eee2';c.fillRect(0,0,W,H);c.fillStyle='#2f584b';c.fillRect(0,0,W,H*.2);print(c,'316',W/2,H*.82,H*.6,{align:'center',weight:'700'});});
  kit.shot('hall',third.group,[.15,1.6,.4],[.12,1.6,-.25],[0,1.35,-9],{secs:12,light:{at:[0,2.7,-.4],power:0,fill:.25,ambient:.32}});
  const mine=kit.arm(third.group,[.34,1.16,.16],[-.16,-.42,-.86],{side:1,roll:-.5});
  kit.fist(mine);
  const {knife}=kit.knife(mine.hand,[0,-.06,.004],[.2,0,.95]);
  const pommel=kit.within(third.group,knife,[0,.008,0]);
  kit.chain(third.group,pommel,[pommel[0]+.03,pommel[1]-.17,pommel[2]+.03],{links:12,sag:0});
  kit.shot('knife',third.group,[.04,1.6,.34],[.06,1.56,.26],[.2,.98,-.36],{light:{at:[-.5,2.6,.3],look:[.3,1,-.4],power:9,fill:.8,ambient:.5}});
  // The coat, close: a sleeve of plastic with nothing left in it.
  const chest=kit.place('Coat');
  sheet(chest,{at:[0,1.3,-.02],size:[1.1,.8],turn:[0,0,0],px:700},(c,W,H)=>{
    const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#b9b6a8');g.addColorStop(.42,'#dcd9ca');g.addColorStop(.5,'#a9a698');g.addColorStop(.56,'#e0ddcf');g.addColorStop(1,'#b3b0a2');
    c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=.1;c.strokeStyle='#5d5a4c';for(let i=0;i<W;i+=5){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.stroke();}
    c.globalAlpha=.4;c.lineWidth=3;c.strokeRect(W*.56,H*.55,W*.27,H*.6);
  });
  kit.badge(chest,[.14,1.36,.004],(c,W,H)=>{
    c.fillStyle='#d8d5c7';c.fillRect(0,0,W,H);c.fillStyle='#2f584b';c.fillRect(0,0,W,H*.2);
    print(c,'青嶺醫療中心',W*.06,H*.15,H*.12,{color:'#e9e5d4'});
    c.fillStyle='#8d8a7a';c.fillRect(W*.06,H*.28,W*.88,H*.6);gouges(c,W*.06,H*.3,W*.88,H*.56,1,{ground:'#cbc8b9',count:210});
  });
  kit.shot('badge',chest,[.08,1.37,.27],[.12,1.355,.185],[.14,1.34,0],{light:{at:[-.5,1.9,.5],look:[.14,1.35,0],power:2.6,angle:.6,fill:.25,ambient:.35}});
  const newcomer=kit.him(third.group,[.25,0,-9.4],0);
  newcomer.knife.visible=false;newcomer.root.visible=false;
  kit.shot('newcomer',third.group,[-.35,1.56,-.2],[-.3,1.56,-.7],[.1,1.2,-9.6],{secs:14,light:{at:[0,2.75,-8.2],look:[.2,.8,-9.6],power:12,fill:.4,ambient:.5}});

  // --- the two ways a shift ends in the middle
  const er=kit.room('ER',{zone:'first_campus_2f',size:[3.6,2.8,3.4]});
  const erTop=kit.desk(er,[0,0,-.4]);
  kit.terminal(er,[.05,erTop,-.42],(c,W,H)=>{
    c.fillStyle='#07130f';c.fillRect(0,0,W,H);print(c,'急診掛號　建檔',W*.05,H*.12,H*.07,{color:'#8fc9a6',font:TYPED});
    rule(c,W*.05,H*.17,W*.95,H*.17,{color:'#3d6a55',width:3});
    print(c,'姓名　不詳男',W*.05,H*.34,H*.11,{color:'#c8f0d6',font:TYPED,weight:'700'});
    print(c,'狀態　已建立',W*.05,H*.5,H*.075,{color:'#8fc9a6',font:TYPED});
    print(c,'比對中　符合者　1',W*.05,H*.75,H*.085,{color:'#e6c37b',font:TYPED,weight:'700'});
  });
  kit.shot('record',er,[-.42,erTop+.5,.72],[-.22,erTop+.42,.46],[.04,erTop+.27,-.4],{light:{at:[-1,2.4,.8],power:12,fill:.8}});

  const panelRoom=kit.room('B-Panel',{zone:'first_campus_1f',size:[3.4,2.8,3.4]});
  solid(panelRoom,m.metal,[0,1.35,-1.58],[1.5,1.25,.12],.02);solid(panelRoom,m.wallDark,[0,1.35,-1.51],[1.38,1.13,.02]);
  sheet(panelRoom,{at:[0,1.83,-1.494],size:[1.2,.13],turn:[0,0,0],px:1100,rough:.5},(c,W,H)=>{c.fillStyle='#2c3431';c.fillRect(0,0,W,H);print(c,'B-PANEL　排煙・防火門',W/2,H*.7,H*.5,{align:'center',color:'#d9d3bd',weight:'700'});});
  [1,2,3,4].forEach((n,i)=>{
    const x=-.45+i*.3,down=n!==2;
    solid(panelRoom,m.metal,[x,1.45,-1.49],[.1,.4,.02]);
    const lever=new THREE.Group();lever.position.set(x,1.45,-1.47);lever.rotation.x=down?.95:-.95;panelRoom.add(lever);
    solid(lever,m.stainless,[0,0,.09],[.03,.03,.18]);solid(lever,new THREE.MeshStandardMaterial({color:down?0x8f261e:0x5e655f,roughness:.4}),[0,0,.19],[.055,.055,.07],.02);
    sheet(panelRoom,{at:[x,1.14,-1.488],size:[.1,.1],turn:[0,0,0],px:160},(c,W,H)=>{c.fillStyle='#d9d3bd';c.fillRect(0,0,W,H);print(c,String(n),W/2,H*.76,H*.72,{align:'center',weight:'700'});});
    const dot=new THREE.Mesh(new THREE.SphereGeometry(.014,14,10),new THREE.MeshBasicMaterial({color:down?0xff4027:0x2a312d}));dot.position.set(x,1.72,-1.485);panelRoom.add(dot);
  });
  const red=new THREE.PointLight(0xff4a30,2.4,3,1.7);red.position.set(0,1.75,-1.1);panelRoom.add(red);
  kit.shot('panel',panelRoom,[-.42,1.55,.42],[-.2,1.5,-.05],[0,1.42,-1.5],{light:{at:[.7,2.5,.2],power:13,fill:.6}});

  const film=kit.finish();
  film.mark=name=>{
    if(name==='jolt')jolt=1;
    if(name==='door'){doorTo=1;setTimeout(()=>{doorTo=0;},1150);}
    if(name==='lights')lights=1;
    if(name==='newcomer'){newcomer.root.visible=true;walking=true;}
    if(name==='band')bandTo=1;
  };
  kit.tick((dt,{shot,time,still})=>{
    if(shot==='band')bandOut=glide(bandOut,bandTo,still?9:.55,dt);
    slip.mesh.position.set(slipHome.x,slipHome.y-.012*smooth(bandOut),slipHome.z-.15*(1-smooth(bandOut)));
    doorAt=glide(doorAt,doorTo,still?9:1.15,dt);door.pivot.rotation.y=1.2*smooth(doorAt);
    // Half a second on, a second and a half off: far below any rate that could trouble anyone.
    blink+=dt;const on=still?1:smooth(1-Math.abs((blink%2.1)-.35)/.35);
    eye.material.color.setRGB(.25+.75*on,.03+.13*on,.02+.08*on);glow.intensity=.05+.5*on;
    // One panel after another, away from the camera. They come up; they never flicker.
    if(shot==='hall'){const t=still?99:time*(lights?1:0);third.lamps.forEach((lamp,i)=>third.set(lamp,smooth((t-.5-i*.62)/.5)));third.lit();}
    else if(['knife','newcomer'].includes(shot)){for(const lamp of third.lamps)third.set(lamp,1);third.lit();}
    if(walking&&newcomer.root.visible&&!still){walk+=dt;if(newcomer.root.position.z>-13.4)newcomer.root.position.z-=dt*.72;newcomer.pose(dt,{speed:newcomer.root.position.z>-13.4?.72:0,mode:'stand'});}
    fist.holder.position.x=fistHome-(shot==='wall'&&!still?.018*Math.max(0,Math.sin(Math.min(time,6)*13))*(time<4.4?1:0):0);
    jolt=glide(jolt,0,2.4,dt);
  });
  film.camera=camera=>{if(jolt>0){camera.position.y-=Math.sin(jolt*Math.PI)*.045;camera.rotation.x-=Math.sin(jolt*Math.PI)*.05;}};
  // From the pillow the player does not see a body of their own.
  const enter=film.enter;
  film.enter=name=>{enter(name);lying.patient.visible=!['wall','detector'].includes(name);fist.holder.visible=name==='wall';};
  return film;
}
