import * as THREE from 'three';
import {solid} from '../art/ArtDetails.js';
import {buildHospitalWheelchair} from '../art/HospitalWheelchair.js';
import {buildKnife} from '../art/KnifeStalker.js';
import {GRIP,HAND_POSES} from '../art/HumanHand.js';
import {WRAP,carryAt,gripAt} from '../art/PeopleSkin.js';
import {placeInGrip} from '../art/StalkerBody.js';
import {FilmKit,TYPED,BLADE,aim,sheet,print,rule,gouges,glide,smooth} from '../art/FilmKit.js';
import {corridor} from './FilmPlaces.js';

// The places shared.md section 3 passes through: the printer at 316, the wheelchair,
// the bridge, 409 from both sides of its door, and the third-floor corridor at 16:50.

const {lerp,smoothstep,clamp}=THREE.MathUtils;
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const TEAL=0x9fb3ae;
/** Round the handles of the wheelchair, and flat under folded cloth with the thumb up its side. */
const GRASP={pose:{...HAND_POSES.grip,index:[.86,1.36,.72,.02],middle:[1.0,1.42,.76,0],ring:[1.14,1.42,.76,-.02],little:[1.28,1.30,.68,-.02],wrap:WRAP.handle}},CARRY={pose:{wrap:WRAP.board,thumb:[.10,.10,.05,.10],index:[.10,.12,.08,.06],middle:[.10,.12,.08,0],ring:[.12,.14,.08,-.04],little:[.16,.16,.10,-.10]}},HANDLE=[.224,.922,.312];

export function buildPatientizationScene({name='不詳男'}={}){
  const kit=new FilmKit('Patientization'),{m}=kit;
  let jolt=0,blink=0,doorTo=0,doorAt=0,doorHold=0,doorWait=0,lights=0,bandAt=-1,walking=false,coat=0,coatTo=0,shutAt=-1,knocks=null,page=null,pageAt=0;

  // --- 316: what the printer hands over, and the hand that takes it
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
  const slipHome=slip.mesh.position.clone(),taker=kit.own(office,{side:1});
  kit.shot('band',office,[.02,top+.46,.42],[.1,top+.3,.2],[.12,top+.09,-.13],{light:{at:[-.7,2.3,.7],power:10,angle:.7}});
  kit.shot('printer',office,[-.35,top+.75,.95],[-.1,top+.6,.75],[.1,top+.08,-.25],{light:{at:[-.7,2.3,.7],power:22}});

  // --- the door of 316: the one in the white coat, and what is under his mask
  const threshold=corridor(kit,'Threshold',{zone:'first_campus_3f',length:9});
  const masked=kit.him(threshold.group,[.02,0,-2.35],Math.PI);let bare=0;
  kit.shot('waits',threshold.group,[-.10,1.52,.35],[-.06,1.52,-.05],[.02,1.18,-2.35],{secs:9,light:{at:[.5,2.6,-3.6],look:[0,1.2,-2.4],power:11,fill:.55,fillAt:[-.7,1.3,-.9],ambient:.42}});
  kit.shot('unmask',threshold.group,[-.16,1.56,-1.28],[-.13,1.56,-1.40],[.01,1.53,-2.35],{secs:6,light:{at:[-.55,2.15,-1.35],look:[0,1.5,-2.35],power:5.2,angle:.6,fill:.5,fillAt:[.6,1.4,-1.5],ambient:.42}});
  kit.shot('bare',threshold.group,[-.05,1.555,-1.52],[-.03,1.555,-1.66],[.01,1.545,-2.35],{secs:12,light:{at:[-.45,2.05,-1.45],look:[0,1.52,-2.35],power:5.4,angle:.55,fill:.6,fillAt:[.5,1.45,-1.6],ambient:.46}});

  // --- the wheelchair and the nurse
  const hall=corridor(kit,'WheelchairHall',{zone:'first_campus_3f',length:12});
  const chair=new THREE.Group();chair.position.set(.12,0,-2.1);chair.rotation.y=Math.PI-.35;hall.group.add(chair);buildHospitalWheelchair(chair,{old:true});
  // Her hands: on the handles of the chair, then under what she brings.
  const on=[-1,1].map(()=>({at:new THREE.Vector3(),q:new THREE.Quaternion()})),under=on.map(()=>({at:new THREE.Vector3(),q:new THREE.Quaternion()})),holding=on.map(()=>({hand:{pose:{...HAND_POSES.rest}},hold:{at:new THREE.Vector3(),q:new THREE.Quaternion()}}));
  const nurse=kit.person(hall.group,['ward5','','護理師',TEAL],[.05,0,-2.95],Math.PI-.1,{hands:holding});
  for(const paper of ['Shift_Carbon','Shift_Grip']){const o=nurse.root.getObjectByName(paper);if(o)o.visible=false;}
  const limb=part=>nurse.root.getObjectByName('Attendant_'+part),her={arms:[limb('Shoulder_-1'),limb('Shoulder_1')],leg:limb('Hip_1')};
  her.elbows=her.arms.map(arm=>arm?.children.find(child=>child.isGroup));her.knee=her.leg?.children.find(child=>child.isGroup);
  // The coat, folded the way she folds everything, with what was in its pockets on top.
  const folded=new THREE.Group();folded.name='FoldedCoat';nurse.root.add(folded);
  const linen=new THREE.MeshStandardMaterial({color:0xe2dfd1,roughness:.95});
  [[.36,.030,.27,0],[.35,.026,.262,.028],[.342,.024,.255,.053]].forEach(([w,h,d,y],i)=>solid(folded,linen,[.004*i,y,-.003*i],[w,h,d],.012));
  for(const side of [-1,1]){const lapel=solid(folded,linen,[side*.06,.069,-.045],[.075,.008,.16],.004);lapel.rotation.y=side*.42;}
  solid(folded,m.stainless,[.085,.074,.05],[.10,.006,.062],.002);
  const handle=new THREE.Vector3(),back=new THREE.Vector3(),her2=new THREE.Vector3();
  function herHands(k){
    chair.updateWorldMatrix(true,false);nurse.root.updateWorldMatrix(true,false);
    holding.forEach((one,i)=>{
      const side=i?1:-1;nurse.root.worldToLocal(chair.localToWorld(handle.set(side*HANDLE[0],HANDLE[1],HANDLE[2])));nurse.root.worldToLocal(chair.localToWorld(back.set(side*HANDLE[0],HANDLE[1],HANDLE[2]+.1))).sub(handle).multiplyScalar(-1);
      gripAt(on[i],handle,back,her2.set(handle.x+side*.07,handle.y+.09,-.06),side);
      on[i].at.multiply(nurse.root.scale);
      carryAt(under[i],handle.set(side*.150,folded.position.y-.017,folded.position.z+.02),back.set(-side,.02,-.22),her2.set(0,1,0),side);under[i].at.multiply(nurse.root.scale);
      one.hold.at.lerpVectors(on[i].at,under[i].at,k);one.hold.q.slerpQuaternions(on[i].q,under[i].q,k);one.hand=k<.5?GRASP:CARRY;
    });
    return holding;
  }
  kit.shot('behind',hall.group,[-.62,.42,-.95],[-.45,.4,-1.15],[.1,.4,-2.3],{light:{at:[-.4,2.6,-3.4],look:[.1,.5,-2.1],power:11,fill:.9}});
  kit.shot('nurse',hall.group,[-.14,1.12,-1.62],[-.1,1.14,-1.74],[.06,1.36,-2.95],{light:{at:[.5,2.7,-4.1],look:[0,1.3,-2.9],power:15,fill:.7,fillAt:[-.6,1.2,-1.2],ambient:.5}});

  // --- the bridge, from the height of someone sitting
  const bridge=corridor(kit,'Bridge',{length:18,width:2.4,windows:true});
  for(let i=0;i<9;i++)solid(bridge.group,m.metal,[0,.004,-1-i*2],[2.4,.008,.035]);
  for(const side of [-1,1])solid(bridge.group,m.metal,[side*1.1,1.02,-9],[.045,.045,18]);
  kit.shot('bridge',bridge.group,[.1,1.14,-.6],[.1,1.14,-4.2],[.02,.10,-3.0],{lookTo:[-.02,.08,-7.2],secs:9,light:{at:[0,2.7,-3],look:[0,.4,-4],power:9,fill:.9}});
  const lap=kit.lap(bridge.group);

  // --- 409 from the corridor, then from the bed
  const {room:outside,door}=kit.doorway('409 outside',[-.2,0,-1.93]);
  kit.shot('door',outside,[.0,1.14,-.78],[-.06,1.14,-1.04],[-.14,1.10,-1.95],{secs:7,light:{at:[.8,2.7,.3],power:8}});
  const pusher=kit.own(outside,{side:1,sleeve:TEAL});

  const ward=kit.room('409-A',{zone:'first_campus_4f',size:[3.6,2.8,5]});
  const shut=kit.door(ward,[.55,0,-2.42],{number:''});
  // The corridor shows behind the door while it stands open, then as a thin line under it and in the little window.
  const beyond=new THREE.Mesh(new THREE.PlaneGeometry(1,2.1),new THREE.MeshBasicMaterial({color:0xcfc39c}));beyond.position.set(.55,1.05,-2.405);ward.add(beyond);
  const crack=new THREE.Mesh(new THREE.PlaneGeometry(1,.02),new THREE.MeshBasicMaterial({color:0xe9ddb8}));crack.position.set(.55,.012,-2.37);ward.add(crack);
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(.2,.4),new THREE.MeshBasicMaterial({color:0x5c6a5f}));pane.position.set(0,1.6,-.026+.062);shut.pivot.add(pane);pane.position.x=shut.width/2;
  const soles=[-1,1].map(side=>{const s=new THREE.Mesh(new THREE.PlaneGeometry(.09,.022),new THREE.MeshBasicMaterial({color:0x0a0c0a}));s.position.set(.55+side*.08,.012,-2.366);ward.add(s);return s;});
  kit.bed(ward,[-.35,0,.1],Math.PI);
  const lying=kit.lying(ward,[-.35,.74,.1],{turn:0});
  // The hand in the strap is his own; the hands that pull it tight are not.
  lying.arms[-1].root.visible=false;
  const bound=kit.own(ward,{side:-1,bare:true,upper:true}),pull=kit.own(ward,{side:1,sleeve:TEAL,tail:.4}),press=kit.own(ward,{side:-1,sleeve:TEAL,tail:.4}),strap=lying.straps[0];
  kit.shot('strap',ward,[-.3,1.16,.42],[-.4,1.08,.26],[-.64,.66,-.12],{light:{at:[.5,2.4,.7],look:[-.6,.7,-.1],power:7.5,angle:.6,fill:.4}});
  kit.shot('shut',ward,[-.36,1.12,.82],[-.36,1.1,.76],[.2,1.02,-2.4],{light:{at:[.9,2.5,-.9],look:[.4,1,-2.3],power:5,color:0xb8c6b4,fill:.5,ambient:.28}});
  // Knuckles on the wall beside the bed.
  const fist=kit.own(ward,{side:-1,bare:true,band:true,upper:true,tail:.3});fist.hand.set('fist');
  const marks=new THREE.MeshBasicMaterial({color:0x8f8a78,transparent:true,opacity:.35});
  for(const [x,y] of [[-.004,.03],[0,-.02],[.003,.07]]){const mark=new THREE.Mesh(new THREE.CircleGeometry(.016,18),marks);mark.rotation.y=Math.PI/2;mark.position.set(-1.735,1.20+y,.35+x*3);ward.add(mark);}
  kit.shot('wall',ward,[-.86,1.42,.78],[-.9,1.40,.7],[-1.66,1.23,.24],{light:{at:[-.4,2.3,.9],look:[-1.7,1.1,.2],power:7,angle:.6,fill:.4,ambient:.32}});
  const detector=new THREE.Group();detector.position.set(-.35,2.785,-.1);ward.add(detector);
  const shell=new THREE.Mesh(new THREE.CylinderGeometry(.075,.055,.042,36),new THREE.MeshStandardMaterial({color:0xd9d7cb,roughness:.5}));shell.position.y=-.021;detector.add(shell);
  const grille=new THREE.Mesh(new THREE.CylinderGeometry(.04,.034,.02,28),new THREE.MeshStandardMaterial({color:0x8e9189,roughness:.6}));grille.position.y=-.05;detector.add(grille);
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.0055,14,10),new THREE.MeshBasicMaterial({color:0xff2a18}));eye.position.set(.045,-.043,.012);detector.add(eye);
  const glow=new THREE.PointLight(0xff3220,.2,1.2,1.8);glow.position.set(.05,-.1,.02);detector.add(glow);
  kit.shot('detector',ward,[-.36,1.3,.24],[-.36,2.05,.0],[-.35,2.78,-.1],{up:[0,0,-1],secs:12,light:{at:[.8,1.7,-1.4],look:[-.3,2.7,-.1],power:4,color:0xaebfb0,fill:.35,ambient:.3}});

  // --- 16:50, the third floor
  const third=corridor(kit,'ThirdFloor',{length:17});
  solid(third.group,m.floor,[0,-.05,1.5],[2.7,.1,3]);
  sheet(third.group,{at:[1.26,1.75,-2.2],size:[.3,.15],turn:[0,-Math.PI/2,0],px:520,rough:.5},(c,W,H)=>{c.fillStyle='#f1eee2';c.fillRect(0,0,W,H);c.fillStyle='#2f584b';c.fillRect(0,0,W,H*.2);print(c,'316',W/2,H*.82,H*.6,{align:'center',weight:'700'});});
  kit.shot('hall',third.group,[.15,1.6,.4],[.12,1.6,-.25],[0,1.35,-9],{secs:12,light:{at:[0,2.7,-.4],power:0,fill:.25,ambient:.32}});
  // Held low, the way he holds it.
  const mine=kit.own(third.group,{side:1,tail:.2}),{knife}=buildKnife();knife.traverse(o=>{if(o.isMesh)o.castShadow=true;});placeInGrip(knife);mine.wrist.add(knife);mine.hand.set('carry');
  const chain=new THREE.Group();third.group.add(chain);kit.chain(chain,[0,0,0],[.012,-.20,.02],{links:12,sag:0});
  kit.shot('knife',third.group,[.04,1.6,.34],[.06,1.56,.26],[.17,.98,-.36],{light:{at:[-.5,2.6,.3],look:[.3,1,-.4],power:5.5,fill:.8,ambient:.5}});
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
  // A fingertip that reads what is not there; or, when it has just been done, his blade on its way out.
  const reader=kit.own(chest,{side:-1});reader.hand.set('point');
  const his=kit.knife(chest,[0,0,0]);
  const newcomer=kit.him(third.group,[.25,0,-5.4],0);
  newcomer.knife.visible=false;newcomer.root.visible=false;
  kit.shot('newcomer',third.group,[-.35,1.56,-.2],[-.3,1.56,-.7],[.1,1.2,-9.6],{secs:14,light:{at:[.15,2.75,-6.9],look:[.22,1.3,-7.4],power:15,angle:1.0,fill:.9,fillAt:[-.5,2.1,-5.4],ambient:.5}});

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
  kit.shot('record',er,[-.24,erTop+.50,.44],[-.12,erTop+.44,.30],[.08,erTop+.18,-.36],{light:{at:[-1,2.4,.8],power:6.5,fill:.8}});
  const typist=kit.own(er,{side:1});

  const panelRoom=kit.room('B-Panel',{zone:'first_campus_1f',size:[3.4,2.8,3.4]});
  solid(panelRoom,m.metal,[0,1.35,-1.58],[1.5,1.25,.12],.02);solid(panelRoom,m.wallDark,[0,1.35,-1.51],[1.38,1.13,.02]);
  sheet(panelRoom,{at:[0,1.83,-1.494],size:[1.2,.13],turn:[0,0,0],px:1100,rough:.5},(c,W,H)=>{c.fillStyle='#2c3431';c.fillRect(0,0,W,H);print(c,'B-PANEL　排煙・防火門',W/2,H*.7,H*.5,{align:'center',color:'#d9d3bd',weight:'700'});});
  // One, three, four: when each of them goes over, in seconds from the first look at the panel.
  const PULL=[.28,Infinity,.92,1.52];
  const levers=[1,2,3,4].map((n,i)=>{
    const x=-.45+i*.3;
    solid(panelRoom,m.metal,[x,1.45,-1.49],[.1,.4,.02]);
    const lever=new THREE.Group();lever.position.set(x,1.45,-1.47);lever.rotation.x=-.95;panelRoom.add(lever);
    solid(lever,m.stainless,[0,0,.09],[.03,.03,.18]);solid(lever,new THREE.MeshStandardMaterial({color:n===2?0x5e655f:0x8f261e,roughness:.4}),[0,0,.19],[.055,.055,.07],.02);
    sheet(panelRoom,{at:[x,1.14,-1.488],size:[.1,.1],turn:[0,0,0],px:160},(c,W,H)=>{c.fillStyle='#d9d3bd';c.fillRect(0,0,W,H);print(c,String(n),W/2,H*.76,H*.72,{align:'center',weight:'700'});});
    const dot=new THREE.Mesh(new THREE.SphereGeometry(.014,14,10),new THREE.MeshBasicMaterial({color:0x2a312d}));dot.position.set(x,1.72,-1.485);panelRoom.add(dot);
    return {lever,dot,x,at:PULL[i]};
  });
  const red=new THREE.PointLight(0xff4a30,2.4,3,1.7);red.position.set(0,1.75,-1.1);panelRoom.add(red);
  kit.shot('panel',panelRoom,[-.10,1.58,-.58],[-.04,1.57,-.66],[.01,1.45,-1.5],{light:{at:[.7,2.5,.2],power:7,fill:.6}});
  const puller=kit.own(panelRoom,{side:1});puller.hand.set('grip');

  const film=kit.finish();
  film.mark=name=>{
    if(name==='jolt')jolt=1;
    if(name==='door'){doorTo=1;doorHold=1.35;doorWait=.22;}
    if(name==='lights')lights=1;
    if(name==='newcomer'){newcomer.root.visible=true;walking=true;}
    if(name==='band')bandAt=0;
  };
  film.page=next=>{
    page=next;pageAt=0;if(/白袍/.test(next.text||''))coatTo=1;
    // The fist keeps the time of the sound (audio/StoryAudio.js, knock).
    if(next.knock||next.sound==='knock'){let at=.1;knocks={t:0,hits:[]};for(const count of next.knock||[4,9]){for(let i=0;i<count;i++,at+=.24)knocks.hits.push(at);at+=.62;}}
  };
  const palmDown=[0,-1,.12];
  kit.tick((dt,{shot,time,still})=>{
    const clock=still?99:time;pageAt+=dt;
    if(shot==='band'){
      if(bandAt>=0)bandAt=still?9:bandAt+dt;
      const out=smooth(clamp(bandAt/1.7,0,1)),come=smoothstep(bandAt,1.35,2.35),nip=smoothstep(bandAt,2.25,2.6),lift=smoothstep(bandAt,2.65,3.7);
      slip.mesh.position.set(slipHome.x+.012*lift,slipHome.y-.012*out+.050*lift,slipHome.z-.15*(1-out)+.045*lift);slip.mesh.rotation.set(-Math.PI/2+.12+.42*lift,0,-.05*lift);
      const end=[slip.mesh.position.x+.140,slip.mesh.position.y+.010,slip.mesh.position.z+.004];
      taker.root.visible=bandAt>1.1;taker.put([-.012,-.150,-.030],mix([.50,top+.14,.34],end,come),{from:[.50,top+.30,.62],palm:[-.45,-.88,-.1],pole:[1,-.5,.2]});
      taker.hand.set('rest','pen',.35*come+.65*nip);
    }
    if(['waits','unmask','bare'].includes(shot)){
      // He does not hurry: a breath, the hand, the cloth. Then he only looks.
      bare=shot==='waits'?0:shot==='bare'?(still?1:Math.max(bare,.80)+dt*.5):still?.78:clamp((clock-.5)/2.7,0,.80);bare=Math.min(1,bare);
      masked.pose(still?.5:dt,{mode:'stand',gaze:0});masked.unmask(bare);
      for(const lamp of threshold.lamps)threshold.set(lamp,1);threshold.lit();
    }
    if(shot==='behind'||shot==='nurse'){
      // Her foot goes to the brake, bears down, and the chair is free: it rolls a hand's breadth.
      const t=shot==='behind'?clock:99,step=smoothstep(t,.05,.30)*(1-smoothstep(t,.36,.52)),free=smoothstep(t,.50,1.5);
      if(her.leg){her.leg.rotation.x=.55*step;her.knee.rotation.x=-.85*step;}
      chair.position.z=-2.1+.16*free;chair.position.x=.12-.03*free;chair.rotation.x=still?0:.02*Math.exp(-Math.max(0,t-.5)*5)*Math.sin(Math.max(0,t-.5)*22)*(t>.5?1:0);
      // Square behind the chair, both handles in her hands; she goes with it when it rolls.
      if(shot==='behind'){nurse.holder.position.set(chair.position.x+.225,0,chair.position.z-.62);nurse.holder.rotation.y=-.25;}else{nurse.holder.position.set(.05,0,-2.95);nurse.holder.rotation.y=0;}
      coat=glide(coat,shot==='nurse'?coatTo:0,still?9:.9,dt);const k=smooth(coat),push=shot==='behind'?1:0;
      her.arms.forEach((arm,i)=>{const side=i?1:-1;if(!arm)return;arm.rotation.set(lerp(.05+.62*push,.42,k)+(still?0:.012*Math.sin(time*1.4+i)),0,side*lerp(.05,-.10,k));her.elbows[i].rotation.x=lerp(.16+.30*push,1.16,k);});
      folded.visible=k>.02;folded.position.set(.0,lerp(.70,1.128,k),lerp(-.18,-.335,k));folded.rotation.set(-.10-.06*k,.04,0);
      nurse.head.rotation.x=lerp(-.06,-.24,k);herHands(k);
    }
    if(shot==='bridge')lap.hold(smooth(jolt),still?0:Math.sin(time*1.7));
    // Someone's arm over his shoulder opens 409; it lets go, and the door comes back by itself.
    if(doorHold>0&&(doorHold-=dt)<=0)doorTo=0;
    doorWait=Math.max(0,doorWait-dt);doorAt=glide(doorAt,doorWait>0&&!still?doorAt:doorTo,still?9:doorTo>doorAt?1.15:.72,dt);const swing=smooth(doorAt);door.pivot.rotation.y=1.2*swing;
    if(shot==='door'){
      const a=1.2*swing,w=door.width-.16,hx=-.2-door.width/2+Math.cos(a)*w,hz=-1.93-Math.sin(a)*w+.036,reach=smoothstep(clock,.0,.22)*(1-smoothstep(clock,.80,1.45));
      // The palm meets the leaf above the handle, goes with it as far as the arm goes, and lets it run on.
      pusher.hand.set('rest','flat',reach);pusher.wrist.rotation.set(0,0,.75*reach);
      pusher.put([-.020,-.085,0],mix([.62,.98,-1.25],[hx,1.17,hz],reach),{from:[.60,1.33,-1.44],palm:[-.35,-.1,-1],pole:[.7,-1,.3]});pusher.root.visible=reach>.01;
    }
    if(shot==='strap'){
      // Threaded, pulled once, pressed flat. The fingers in it spread, and give up.
      const t=clock,tight=smoothstep(t,.55,1.0),done=smoothstep(t,1.7,2.4),hurt=Math.sin(Math.PI*clamp((t-.5)/1.2,0,1));
      const c=[strap.strap.position.x-.35,strap.strap.position.y+.74,strap.strap.position.z+.1];
      strap.over.scale.set(1.12-.12*tight,.72+.16*(1-tight),4.2);strap.tail.position.x=Math.sign(strap.tail.position.x)*(.093+.030*tight);
      bound.hang([-.548,.760,.330],[-.641,.664,-.125],[.12,-1,.05],[-1,.1,0]);bound.hand.set('rest',hurt>.05?'splay':'claw',hurt>.05?hurt*.9:.35*smoothstep(t,1.7,2.6));
      const off=-.20*done;
      pull.hang([c[0]-.43+off,c[1]+.53,c[2]-.14],mix([c[0]-.155,c[1]+.125,c[2]-.02],[c[0]-.215,c[1]+.115,c[2]-.03],tight).map((v,i)=>i?v+.16*done*(i===1?1:0):v+off),[.25,-.85,.1]);pull.hand.set('pen');
      press.hang([c[0]+.02+off,c[1]+.60,c[2]-.38],[c[0]+.055+off*.8,c[1]+.150+.16*done,c[2]-.135],[.05,-.95,.25]);press.hand.set('rest','point',.8*(1-done));
      pull.root.visible=press.root.visible=t<2.42&&!still;
    }else pull.root.visible=press.root.visible=false;
    if(shot==='shut'){
      if(shutAt<0)shutAt=0;shutAt=still?99:shutAt+dt;
      const a=.62*(1-smooth(clamp((shutAt-.1)/1.0,0,1)));shut.pivot.rotation.y=-a;beyond.visible=a>.004;crack.visible=a<.05;
      // Two feet stand in the light under the door, then walk out of it.
      const gone=Math.max(0,(page?.place?0:pageAt)-.4);soles.forEach((s,i)=>{const go=page&&/腳步/.test(page.text||'')?gone*.55:0;s.position.x=.55+(i?.08:-.08)+go+(go>0?.05*Math.sin(gone*6+i*Math.PI):0);s.visible=a<.05&&s.position.x<1.0;});
    }
    if(shot==='wall'){
      // Forearm and wrist: the knuckles arrive first and are thrown back a little by the wall.
      if(knocks)knocks.t+=dt;let hit=0;if(knocks&&!still)for(const at of knocks.hits){const s=knocks.t-at;if(s>-.10&&s<.14)hit=Math.max(hit,s<0?((s+.10)/.10)**2:(1-s/.14)**2);}
      const rest=knocks&&knocks.t>knocks.hits.at(-1)+.5?smoothstep(knocks.t,knocks.hits.at(-1)+.5,knocks.hits.at(-1)+1.6):0;
      fist.hang([-1.02,1.075,.80],[-1.566+.040*(1-hit)+.010*rest,1.240-.030*rest,.455],[-.25,-.95,.15],[.1,-1,.3]);fist.wrist.rotation.set(0,0,0);fist.wrist.rotation.z=-.20*(1-hit);
      fist.hand.set('fist','rest',.45*rest);
    }
    // Half a second on, a second and a half off: far below any rate that could trouble anyone.
    blink+=dt;const on=still?1:smooth(1-Math.abs((blink%2.1)-.35)/.35);
    eye.material.color.setRGB(.25+.75*on,.03+.13*on,.02+.08*on);glow.intensity=.05+.5*on;
    // One panel after another, away from the camera. They come up; they never flicker.
    if(shot==='hall'){const t=still?99:time*(lights?1:0);third.lamps.forEach((lamp,i)=>third.set(lamp,smooth((t-.5-i*.62)/.5)));third.lit();}
    else if(['knife','newcomer'].includes(shot)){for(const lamp of third.lamps)third.set(lamp,1);third.lit();}
    if(shot==='knife'){
      const t=clock,b=still?0:Math.sin(time*1.5),tight=smoothstep(t,.9,1.5)*(1-.5*smoothstep(t,2.4,3.4));
      mine.hang([.44,1.42+.004*b,.30],[.262,1.085+.006*b+.010*tight,-.085],[-.88,.10,.40],[.5,-1,.2]);mine.wrist.rotation.set(-.22+.10*tight,0,0);mine.hand.set('carry','grip',tight);
      const p=kit.within(third.group,knife,[0,.008,0]);chain.position.set(...p);chain.rotation.set(still?0:.05*Math.sin(time*2.3),0,still?0:.09*Math.exp(-time*.5)*Math.sin(time*4.4));
    }
    mine.root.visible=chain.visible=shot==='knife';
    if(shot==='badge'){
      const taken=page?.who==='他'||/林婉真|今天還沒來/.test((page?.who||'')+(page?.text||''));
      his.knife.visible=!!taken&&clock<1.9;reader.root.visible=!taken&&!still;
      if(his.knife.visible){const s=clamp(clock/.9,0,1),up=smoothstep(clock,.85,1.8);aim(his.knife,[.105+.075*s+.10*up,1.345+.012*s-.02*up,.012+.16*up],[.62,.30,.72],BLADE);}
      // From one side of the empty row to the other, once.
      const s=smoothstep(clock,.7,2.6),in_=smoothstep(clock,.05,.6)*(1-smoothstep(clock,2.8,3.6));
      reader.put('index',[lerp(.172,.108,s),1.341-.10*(1-in_),.0075+.05*(1-in_)],{from:[-.18,.98,.34],palm:[.45,-.35,-.8],pole:[-1,-.6,0]});
    }
    if(shot==='record'){
      const t=clock,near=smoothstep(t,.0,.30),down=Math.max(0,Math.sin(Math.PI*clamp((t-.34)/.26,0,1))),back=smoothstep(t,.95,2.2);
      typist.hand.set({thumb:[.1,.3,.3,.05],index:[.34+.22*down-.12*back,.42,.18,.02],middle:[.46-.1*back,.56,.24,0],ring:[.54,.62,.3,0],little:[.56,.6,.3,-.04]});
      typist.put('index',[.212+.05*back,erTop+.050-.013*down+.045*(1-near)+.030*back,-.236+.09*back],{from:[.26,erTop+.24,.36],palm:palmDown,pole:[1,-.4,.2]});
    }
    if(shot==='panel'){
      let grabbed=levers[0],since=-1;
      for(const l of levers){const k=still?(l.at<9?1:0):smoothstep(clock,l.at,l.at+.24);l.lever.rotation.x=lerp(-.95,.95,k*k*(3-2*k));l.dot.material.color.setHex(k>.9?0xff4027:0x2a312d);if(clock>=l.at-.17){grabbed=l;since=clock-l.at;}}
      const before=levers.filter(l=>l.at<grabbed.at).at(-1),r=grabbed.lever.rotation.x,tip=[grabbed.x,1.45-Math.sin(r)*.19,-1.47+Math.cos(r)*.19];
      // From one lever to the next in an arc, without looking; after the last it hangs there and shakes.
      const over=before?smoothstep(since,-.17,-.01):smoothstep(clock,.0,.26),from=before?[before.x,1.45-Math.sin(.95)*.19+.02,-1.47+Math.cos(.95)*.19+.05]:[-.30,1.15,-.70],at=mix(from,tip,over);at[2]+=.06*Math.sin(Math.PI*over);
      const let_go=smoothstep(clock,2.3,3.1),shake=still?0:.004*Math.sin(time*37)*smoothstep(clock,1.9,2.3);
      at[1]+=shake-.10*let_go;at[2]+=.16*let_go;
      puller.hand.set('grip',let_go>0?'rest':'splay',let_go>0?let_go*.8:(1-over)*.7);
      puller.put(GRIP.at,at,{from:[.12+.5*at[0],1.28,-.86],palm:[-.12,-1,-.10],pole:[.8,-1,.2]});
      red.intensity=2.4*(.45+.55*levers.filter(l=>l.dot.material.color.getHex()===0xff4027).length/3);
    }
    if(walking&&newcomer.root.visible&&!still){if(newcomer.root.position.z>-9.8)newcomer.root.position.z-=dt*.72;newcomer.pose(dt,{speed:newcomer.root.position.z>-9.8?.72:0,mode:'stand'});}
    jolt=glide(jolt,0,2.4,dt);
  });
  // The head goes with the chair, the breath and the pillow. The horizon stays where it is.
  const spot=new THREE.Vector3();
  film.camera=(camera,time)=>{
    const calm=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if(jolt>0&&!calm){camera.position.y-=Math.sin(jolt*Math.PI)*.045;camera.rotation.x-=Math.sin(jolt*Math.PI)*.05;}
    lap.root.visible=[bridge.group,outside].some(o=>Math.abs(camera.position.x-o.position.x)<3);
    if(lap.root.visible){spot.copy(camera.position);lap.root.position.set(spot.x-bridge.group.position.x,0,spot.z);}
    if(calm)return;
    if(Math.abs(camera.position.x-bridge.group.position.x)<3){
      // The wheels find every joint in the floor.
      const z=-(camera.position.z+1)%2,near=Math.max(0,1-Math.abs((z+2)%2-.0)/.09);camera.position.y-=.007*near;
    }else if(Math.abs(camera.position.x-ward.position.x)<3)camera.position.y+=.0035*Math.sin(time*1.55);
  };
  // From the pillow the player does not see a body of their own.
  const enter=film.enter;
  film.enter=name=>{enter(name);lying.patient.visible=!['wall','detector'].includes(name);fist.root.visible=name==='wall';bound.root.visible=['strap','shut'].includes(name);if(name!=='shut')shutAt=-1;};
  return film;
}
