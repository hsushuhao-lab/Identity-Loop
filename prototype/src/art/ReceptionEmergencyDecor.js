import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {solidGeometry} from './ArtDetails.js';
import {SignAnchor} from '../world/shared/SignAnchor.js';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';

const timber=0x514033,woodLip=0x826846,enamel=0x61726b,steel=0x969c90,brass=0x9d8252;
const ink=0x343b37,paper=0xc4baa0,rust=0x75564c,linen=0xa6afa0;
const finish=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.74});
finish.userData.sharedAsset=true;

// Model each working area in a single draw. Clinically important original
// parts keep their own mesh and interaction geometry.
function build(parent,name,position,dress){
  const parts=[];
  const put=(geo,point,tint,rotate)=>{
    if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));
    if(rotate)geo.rotateX(rotate[0]).rotateY(rotate[1]).rotateZ(rotate[2]);
    geo.translate(...point);
    const color=new THREE.Color(tint),rgb=new Float32Array(geo.attributes.position.count*3);
    for(let i=0;i<rgb.length;i+=3)color.toArray(rgb,i);
    geo.setAttribute('color',new THREE.BufferAttribute(rgb,3));parts.push(geo);
  };
  dress({
    box:(pos,size,color,rotate)=>put(new THREE.BoxGeometry(...size),pos,color,rotate),
    round:(pos,size,color,rotate)=>put(solidGeometry(finish,size,.025),pos,color,rotate),
    cylinder:(pos,top,bottom,height,color,rotate)=>put(new THREE.CylinderGeometry(top,bottom,height,14),pos,color,rotate),
    ring:(pos,radius,wire,color,rotate)=>put(new THREE.TorusGeometry(radius,wire,7,20),pos,color,rotate),
    lathe:(pos,profile,color)=>put(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),24),pos,color),
    cable:(points,wire,color)=>put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),18,wire,6,false),[0,0,0],color)
  });
  const mesh=new THREE.Mesh(mergeGeometries(parts),finish);
  for(const part of parts)part.dispose();
  mesh.name=name;
  mesh.position.set(...position);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

function clipboard(parent,position,yaw,id,title,page){
  const board=build(parent,id,position,g=>{
    g.round([0,.013,0],[.28,.026,.35],timber);
    // Slightly lifted top copy gives the edge readable thickness.
    g.box([-.006,.029,.005],[.252,.006,.320],paper);
    g.box([-.006,.036,-.132],[.105,.013,.04],steel);
    g.box([.025,.032,-.048],[.156,.002,.012],rust);
    for(let i=0;i<5;i++)g.box([-.014,.033,i*.023],[.188-i%3*.030,.002,.003],ink);
    g.cylinder([.09,.042,.028],.005,.005,.151,woodLip,[Math.PI/2,0,.22]);
  });
  board.rotation.y=yaw;
  board.userData={interactable:true,id,type:'archive_document',label:'翻閱'+title,documentTitle:title,pages:[page]};
  return board;
}

function taskLamp(g,x,z,base,shade){
  g.cylinder([x,base+.011,z],.087,.093,.022,ink);
  g.cable([[x,base+.02,z],[x-.015,base+.19,z-.012],[x+.095,base+.31,z-.016]],.012,steel);
  g.lathe([x+.095,base+.23,z-.016],[[0,.086],[.029,.086],[.061,.057],[.094,0],[.088,-.007],[.054,.050],[0,.062]],shade);
  g.cylinder([x+.095,base+.251,z-.016],.047,.054,.013,0xc2a373);
}

export function dressEmergency(zone){
  const {art,colliders}=zone;
  const examLedge=build(art,'ER_ExamLedge',[2.34,0,8.30],g=>{
    // Small backed ledge bolts into the north wall behind the exam chair.
    g.box([0,1.42,.016],[1.55,1.03,.045],enamel);
    g.box([0,1.16,-.141],[1.62,.045,.34],woodLip);
    for(const x of [-.61,.61]){
      g.box([x,1.00,-.022],[.050,.31,.048],steel);
      g.box([x,1.07,-.12],[.042,.23,.045],steel,[.71,0,0]);
    }
    for(let i=0;i<3;i++){
      const x=-.49+i*.24,depth=.16-i*.018;
      g.box([x,1.58,-.039],[.202,.384,.021],i===1?linen:paper,[0,0,(i-1)*.07]);
      g.box([x,1.76,-.054],[.045,.037,.026],steel);
      g.box([x,1.52,-.055],[.16,.09,.022],i===1?enamel:rust);
      for(let line=0;line<4;line++)g.box([x,1.65-line*.025,-.052],[.145-(line%2)*.035,.004,.010],ink);
    }
    for(const x of [.31,.56])g.lathe([x,1.183,-.125],[[0,0],[.045,0],[.047,.025],[.043,.115],[.030,.14],[.030,.16]],x<.5?linen:rust);
    g.box([.44,1.353,-.126],[.33,.019,.065],ink);
    g.cylinder([.53,1.386,-.125],.027,.039,.051,steel);
  });
  examLedge.scale.x=.70;
  SignAnchor.buildWallPlaque({scene:art,x:3.46,y:2.62,z:8.286,rotationY:Math.PI,width:1.26,height:.32,code:'E1',title:'急診初診／視檢',subtitle:'先問診，再送留觀',header:''});
  build(art,'ER_ExamChair',[3.55,0,7.52],g=>{
    // Solid tubing and washable vinyl on the existing exam seat footprint.
    for(const x of [-.247,.247]){
      for(const z of [-.202,.198]){
        g.cylinder([x,.196,z],.022,.029,.392,steel);
        g.cylinder([x,.014,z],.033,.038,.028,ink);
      }
      g.cable([[x,.393,-.208],[x,.396,.165],[x,.498,.235],[x,.970,.277]],.022,steel);
      g.box([x+.006,.583,.019],[.042,.388,.039],steel);
      g.round([x,.751,-.076],[.120,.077,.369],ink);
    }
    g.round([0,.438,-.008],[.544,.126,.501],enamel,[-.04,0,0]);
    g.round([0,.805,.234],[.514,.379,.094],enamel,[-.12,0,0]);
    g.box([0,.958,.282],[.429,.011,.013],woodLip,[-.12,0,0]);
    g.round([-.254,.813,-.098],[.097,.045,.183],rust,[0,.11,0]);
    g.box([-.214,.840,-.074],[.020,.011,.105],paper,[0,.11,0]);
    g.cable([[-.289,.812,-.073],[-.32,.744,-.15],[-.33,.646,-.14],[-.32,.613,-.073]],.009,ink);
  });
  CollisionFactory.addBox(colliders,3.55,.50,7.52,.65,1,.60);

  // Screen remains in its usual place. This door-side pocket and warm task
  // lamp belong to the charting desk, away from both terminal sensors.
  build(art,'ER_OfficeChartingDetails',[13,0,-8.55],g=>{
    g.round([-.71,.397,-.105],[.43,.64,.68],timber);
    for(let i=0;i<3;i++){
      const y=.22+i*.206;
      g.box([-.71,y,.249],[.386,.155,.023],i%2?woodLip:enamel);
      g.round([-.71,y,.274],[.122,.023,.029],brass);
    }
    taskLamp(g,-.82,-.13,.76,0x746543);
    g.box([.79,.774,-.16],[.29,.028,.29],ink,[0,.10,0]);
    for(let i=0;i<4;i++)g.box([.79+i*.008,.793+i*.010,-.16+(i%2)*.021],[.24,.006,.25],i%2?linen:paper,[0,(i-2)*.053,0]);
    for(const x of [.67,.89])g.box([x,.851,-.274],[.018,.105,.024],steel);
    g.box([.78,.905,-.274],[.25,.015,.024],steel);
  });
  SignAnchor.buildWallPlaque({scene:art,x:10.76,y:1.96,z:-9.278,width:1.33,height:.50,code:'208',title:'交班紀錄｜待簽未歸檔',subtitle:'留觀床號另列',header:'急診醫師診療研究室'});

  build(art,'ER_TreatmentWashStation',[3.5,0,-8.99],g=>{
    g.round([0,.425,0],[1.72,.85,.57],enamel);
    g.round([0,.862,0],[1.80,.047,.59],steel);
    for(const x of [-.425,.425]){
      g.box([x,.412,.29],[.789,.65,.020],timber);
      g.box([x,.628,.307],[.167,.027,.03],steel);
    }
    g.lathe([.40,.886,-.014],[[0,0],[.123,0],[.14,.019],[.188,.076],[.211,.087],[.214,.098],[.189,.099],[.165,.075],[.105,.026],[0,.026]],0xb6b6a4);
    g.cable([[.47,.887,-.17],[.47,1.096,-.17],[.47,1.130,-.108],[.46,1.107,-.063]],.016,steel);
    for(let i=0;i<3;i++){
      g.round([-.58+i*.042,.902+i*.037,-.016],[.308,.038,.194],i===1?linen:paper,[0,(i-1)*.09,0]);
      g.box([-.61+i*.046,.923+i*.037,.061],[.24,.003,.012],i===2?rust:enamel);
    }
    g.lathe([-.14,.887,-.163],[[0,0],[.051,0],[.056,.019],[.055,.151],[.040,.166],[.026,.194],[.024,.205]],rust);
    g.cylinder([-.14,1.102,-.163],.032,.031,.024,steel);
  });
  CollisionFactory.addBox(colliders,3.5,.44,-8.99,1.80,.89,.59);
  const rinseLog=clipboard(art,[3.45,.886,-8.91],.14,'ER_WASH_LOG','器械沖洗表',
    '洗手台右邊留給已清點的器械，處置車只拿乾燥的包。\n\n表上有一列寫著「空盤」。那列底下仍有人用紅筆寫了領取時間。');
  zone.interactables.push(rinseLog);
}

export function dressFirstReception(zone,art){
  build(art,'First1F_RegistrationWoodwork',[2,0,-.5],g=>{
    // Stone toe strip and brass-edged counters give three readable horizontal
    // bands, even under the low lamps in the empty lobby.
    g.box([0,.10,-1.197],[5.00,.20,.036],ink);
    g.box([0,1.096,-1.307],[5.19,.085,.037],woodLip);
    g.box([0,1.154,-1.324],[5.05,.016,.016],brass);
    for(let bay=0;bay<5;bay++){
      const x=-1.965+bay*.982;
      g.round([x,.61,-1.219],[.91,.73,.047],bay===0||bay===4?timber:enamel);
      g.box([x,.288,-1.247],[.884,.023,.013],woodLip);
      g.box([x,.92,-1.247],[.884,.020,.011],woodLip);
    }
    for(const x of [-2.505,2.505]){
      g.box([x,.106,0],[.041,.20,2.4],ink);
      g.box([x,.766,0],[.035,.055,2.4],woodLip);
    }
    // Card reader and small receipt channel face the waiting patient.
    g.round([-1.74,1.23,-.888],[.29,.10,.27],ink,[.13,0,0]);
    g.box([-1.75,1.285,-.92],[.19,.018,.035],0x819f88,[.13,0,0]);
    g.box([-1.74,1.234,-1.022],[.174,.016,.01],brass);
    for(let i=0;i<6;i++)g.box([-1.805+(i%3)*.061,1.292,-.933+Math.floor(i/3)*.031],[.04,.012,.02],i?enamel:rust);
    g.round([1.70,1.20,-.84],[.53,.04,.43],timber);
    for(const x of [1.444,1.956])g.box([x,1.233,-.84],[.021,.077,.425],woodLip);
    for(let i=0;i<4;i++)g.box([1.69-i*.009,1.227+i*.008,-.846+i*.007],[.42,.008,.33],i%2?linen:paper,[0,(i-1)*.06,0]);
  });
  const log=clipboard(art,[2.13,1.18,-1.35],Math.PI,'FIRST_1F_REGISTRATION_SLIP','末班掛號夾單',
    '最後一班掛號結束，椅排會按號碼清點。\n\n拾得的號牌先放右側。如果印不出姓名，先問當班，請勿自行補寫。');
  zone.interactables.push(log);
  const waitingRow=build(art,'First1F_WaitingSeatRow',[12,0,0],g=>{
    g.box([0,.314,.057],[5.33,.107,.097],ink);
    for(const x of [-1.80,0,1.80]){
      g.box([x,.025,.022],[.17,.05,.578],steel);
      g.cylinder([x,.167,.062],.042,.055,.283,steel);
    }
    for(let i=-2;i<=2;i++){
      const x=i*1.061,c=i===2?0x56645a:0x68776e;
      g.round([x,.431,-.053],[.923,.089,.505],c,[-.06,0,0]);
      g.round([x,.713,.226],[.923,.407,.069],c,[-.17,0,0]);
      g.box([x,.892,.275],[.534,.018,.012],i===-2?woodLip:steel,[-.17,0,0]);
      for(const dx of [-.34,.34])g.box([x+dx,.491,.195],[.024,.325,.036],ink,[-.11,0,0]);
    }
    for(const x of [-2.61,-1.58,-.53,.53,1.58,2.61]){
      g.box([x,.505,.098],[.038,.328,.041],steel);
      g.round([x,.663,.03],[.073,.042,.371],ink);
    }
  });
  for(const z of [-3.5,3.5]){
    const row=waitingRow.clone();
    row.position.z=z;
    art.add(row);
  }
  build(art,'First1F_WaitingWallBumper',[15.95,0,7.8],g=>{
    g.box([0,.58,-.030],[2.67,.135,.060],timber);
    g.box([0,.642,-.065],[2.57,.027,.026],brass);
    for(const x of [-1.16,0,1.16])g.box([x,.575,-.064],[.062,.093,.022],steel);
  });
  SignAnchor.buildWallPlaque({scene:art,x:15.95,y:1.67,z:7.777,rotationY:Math.PI,width:1.98,height:.64,code:'等候',title:'夜間掛號候診席',subtitle:'聽見號碼後，請攜單到窗口',header:'青嶺醫療中心｜一樓大廳'});
}

export function dressHillsideGuard(zone,art){
  build(art,'Second1F_WornGuardCounter',[74,0,-4.5],g=>{
    g.box([0,.11,.408],[2.57,.22,.028],ink);
    g.box([0,.878,.405],[2.62,.22,.027],woodLip);
    for(const x of [-1.21,1.21]){
      g.round([x,.55,.405],[.13,.90,.065],timber);
      g.box([x,.72,.445],[.046,.23,.016],brass);
    }
    g.box([0,1.154,.456],[2.67,.044,.036],woodLip);
    g.box([0,1.159,-.456],[2.66,.034,.035],timber);
    // Old push-to-talk transceiver and its looped cable stay left of the
    // album. The logbook and coffee retain unobstructed paths from the hall.
    taskLamp(g,-1.08,-.27,1.18,0x71553b);
    g.round([-.96,1.225,.24],[.323,.081,.191],ink);
    g.box([-.96,1.267,.213],[.244,.008,.046],enamel);
    for(let i=0;i<6;i++)g.box([-1.06+i*.035,1.271,.286],[.023,.016,.021],i===0?rust:steel);
    g.round([-1.10,1.300,.19],[.060,.053,.154],ink,[0,-.36,0]);
    g.cable([[-1.140,1.253,.285],[-1.23,1.188,.301],[-1.20,1.184,.336],[-1.28,1.189,.353],[-1.24,1.219,.258]],.009,ink);
    g.box([.55,1.186,-.263],[.248,.012,.192],timber);
    g.ring([.544,1.195,-.252],.068,.0035,0x493827,[-Math.PI/2,0,0]);
  });
  build(art,'Second1F_PatrolKeyBoard',[67.55,0,-7.8],g=>{
    g.round([0,1.54,.041],[1.22,.78,.085],timber);
    g.box([0,1.841,.085],[1.14,.084,.021],woodLip);
    for(let i=0;i<4;i++){
      const x=-.42+i*.28;
      g.box([x,1.63,.104],[.112,.065,.026],brass);
      g.ring([x,1.535,.113],.026,.006,steel);
      g.box([x+.012,1.435,.11],[.042,.142,.018],i===2?rust:steel,[0,0,(i-2)*.09]);
      g.box([x+.031,1.389,.110],[.032,.026,.016],i===2?rust:steel);
    }
    g.box([0,1.151,.078],[1.26,.028,.138],timber);
  });
  SignAnchor.buildWallPlaque({scene:art,x:67.55,y:2.14,z:-7.780,width:1.36,height:.34,code:'巡查',title:'山側通報與巡查留件',subtitle:'夜雨登記由當班覆核',header:''});
}
