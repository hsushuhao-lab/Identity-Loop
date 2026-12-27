import {heightScale} from './ClinicKit.js';
import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {face,printed} from './LiftLanding.js';
import {monitor} from './ArtDetails.js';
import {FATHER} from '../story/Xiaoman.js';

const oak=0x714933,edge=0x9f774b,steel=0xa8aba0,ink=0x273735,teal=0x30675f,ivory=0xddd2b6;
const pine='#143d38',paper='#e1d9b9',gold='#cbaa69';
function type(c,text,x,y,size,color=paper){
  c.fillStyle=color;c.font='bold '+size+'px sans-serif';c.textAlign='center';c.fillText(text,x,y);
}

function windows(s){
  s.box(0,.60,.712,4.98,.94,.042,oak);
  s.box(0,.13,.742,5.03,.18,.044,ink);
  s.box(0,1.083,.783,5.15,.064,.04,edge);
  for(let i=-1;i<=1;i++){
    const x=1.65*i;
    s.box(x,.626,.74,1.55,.718,.024,teal);
    for(let k=-6;k<=6;k++)s.box(x+k*.111,.626,.755,.024,.686,.012,0x28534e);
    s.box(x,.97,.77,1.56,.018,.017,edge);
    s.box(x,1.192,.111,1.6,.024,.067,steel);
    s.box(x,2.139,.157,1.61,.477,.155,ink);
    s.box(x,1.895,.175,1.56,.022,.195,ivory);
    if(i){
      s.box(x,1.488,.111,1.6,.035,.055,steel);
      for(const dx of [-.639,.639])s.box(x+dx,1.338,.111,.025,.293,.039,steel);
      s.rounded(x,1.196,.492,.519,.032,.335,.012,ink);
      for(const dx of [-.25,.25])s.box(x+dx,1.228,.492,.022,.044,.335,steel);
      for(let k=0;k<4;k++)s.sheet(x,1.216+k*.004,.50,.325,.208,k===3?0xc1b195:ivory,.05*k,()=>0);
      s.cylinder(x-.435,1.25,.368,.074,.061,.14,teal);
      for(let k=0;k<4;k++)s.box(x-.46+k*.017,1.358,.37,.011,.18,.011,k===0?0x813725:ink,(k-2)*.137);
    }
  }
  for(let k=0;k<4;k++)s.box((k-1.5)*1.65,1.813,.11,.05,1.264,.077,steel);
  // A wrap-around light box makes the cashier legible when approaching from the west lift.
  s.box(0,2.496,-.744,5.22,.135,2.08,oak);
  s.box(0,2.569,-.744,5.27,.022,2.124,edge);
  s.box(0,2.838,-.744,5.21,.52,2.059,teal);
  s.box(0,3.128,-.744,5.285,.067,2.128,ink);
  for(const x of [-2.39,2.39])for(const z of [-1.55,.097])s.box(x,3.58,z,.043,.84,.043,steel);
}

function makeBoard(parent){
  const board=addModel(parent,'opd-board',s=>{
    s.box(0,0,0,3.75,1.069,.193,ink);
    for(const y of [-.548,.548])s.box(0,y,0,3.81,.038,.221,edge);
    for(const x of [-1.48,1.48])s.box(x,.946,0,.038,.778,.036,steel);
  });
  board.name='WaitingBoard';board.position.set(waitingRowsAt,2.665,-5.71);
  const map=printed(1024,276,()=>{});
  face(board,map,3.632,.977,0,0,.1);
  return state=>{
    const c=map.image.getContext('2d');
    c.fillStyle='#101813';c.fillRect(0,0,1024,276);
    c.fillStyle=pine;c.fillRect(0,0,1024,75);
    type(c,'青 嶺 醫 療 中 心　｜　門 診 叫 號',512,54,41);
    for(let i=0;i<3;i++){
      const x=171+i*341;
      if(i){c.fillStyle='#786c50';c.fillRect(x-171,89,2,169);}
      type(c,['０１ 掛號','０２ 批價','０３ 住院'][i],x,128,34,gold);
      const current=state==='named'?FATHER:state==='answer'?'已回應':state==='echo'?'409':'017',words=state==='named'||state==='answer';
      c.shadowColor='#ff6733';c.shadowBlur=13;
      type(c,['016',current,'008'][i],x,234,words&&i===1?69:101,i===1&&words?'#c4f1bf':'#ff824d');
      c.shadowBlur=0;
    }
    for(let y=146;y<253;y+=4){c.fillStyle='#10181350';c.fillRect(0,y,1024,1);}
    map.needsUpdate=true;
  };
}

function register(zone,mesh,part,label){
  mesh.userData={id:'call:'+part,interactable:true,type:'last_call',label};
  zone.interactables.push(mesh);
}

export const waitingRowPitch=1.85,waitingRowsAt=11.4;
/** Pharmacy and check-ups were drawn from x 18 to 26; they stand this much further west, inside the outer wall. */
const ROOMS=-2.5;

function informationDesk(zone,art){
  const desk=addModel(art,'opd-information',s=>{
    s.rounded(0,.535,-.26,2.36,1.07,.43,.04,oak);
    s.rounded(0,1.11,-.28,2.57,.08,.537,.028,ivory);
    s.box(0,.085,-.475,2.36,.13,.042,ink);
    s.box(0,.853,-.478,2.22,.026,.033,edge);
    for(let k=-13;k<=13;k++)s.box(k*.081,.29,-.49,.034,.23,.042,edge);
    s.box(0,.783,.214,2.28,.06,.542,oak);
    for(const x of [-1.077,1.077])s.box(x,.377,.217,.086,.754,.5,oak);
    for(let i=0;i<5;i++){
      s.box(-.903+i*.12,1.31,-.288,.105,.32,.215,i===2?teal:edge);
      s.box(-.903+i*.12,1.398,-.4,.08,.076,.011,ivory);
    }
    for(const dx of [-.84,.84])s.box(dx,3.212,0,.026,1.576,.026,steel);
    s.box(0,2.2,0,2.23,.482,.154,teal);
  });
  desk.name='LobbyInformationDesk';desk.position.set(1,0,0);
  zone.colliders.push(new THREE.Box3(new THREE.Vector3(-.29,0,-.55),new THREE.Vector3(2.29,1.15,.49)));
  monitor(desk,zone.gf.materials,-.36,.813,.108,0);
  const sign=printed(704,148,c=>{
    c.fillStyle=pine;c.fillRect(0,0,704,148);
    type(c,'志 工 服 務 台',352,80,68);
    type(c,'樓 層 諮 詢',352,127,29,gold);
  });
  for(const side of [-1,1])face(desk,sign,2.19,.459,0,2.2,.08*side,side===1?0:Math.PI);
  const map=addModel(desk,'opd-map',s=>{
    s.box(0,.02,0,.605,.04,.382,teal);
    s.box(0,.052,0,.552,.024,.339,ivory);
    for(let i=0;i<4;i++)s.box(-.195+i*.13,.065,0,.113,.002,.277,i===1?0xa96a4a:teal);
    s.box(.12,.069,0,.03,.005,.264,ivory);
  });
  map.position.set(.59,1.15,-.302);
  map.userData={type:'archive_document',interactable:true,id:'1F_INFO_MAP',label:'查看櫃檯上的門診指南',
    documentTitle:'一樓大廳　／　門診指南',pages:['從志工台往正門反方向走，靠牆是掛號櫃檯。請先到旁邊的取號機領號碼。01 初診掛號，02 批價，03 住院。\n\n沿候診椅兩旁走到底，綠色招牌是藥局，棕色招牌是健康檢查處。門診診間 02 到 05，從靠正門那面牆的門進去。兒童遊戲室也在那面牆上，警衛台旁邊那扇門。\n\n急診在二樓，病房在四樓，電梯廳在大樹後面。']};
  zone.interactables.push(map);
}

function evidenceBay(zone,room,pharmacy){
  const bay=new THREE.Group();
  bay.name=pharmacy?'PrescriptionReturns':'FilmReader';
  bay.position.set(20.15,0,-3.53);room.add(bay);
  const title=pharmacy?'退藥交接單':'門診病歷附頁';
  addModel(bay,bay.name,s=>{
    s.box(0,.45,0,2.86,.9,.637,pharmacy?teal:oak);
    s.box(0,.938,0,2.96,.076,.708,ivory);
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
      s.box(i*.927,.2+j*.27,.335,.89,.246,.043,pharmacy?0x55817a:0x875f46);
      s.box(i*.927,.22+j*.27,.38,.253,.034,.056,steel);
    }
    for(const dx of [-1.35,1.35])s.box(dx,1.765,-.255,.058,1.58,.045,edge);
    s.box(0,2.56,-.06,2.81,.082,.54,ink);
    s.box(0,2.505,.135,2.48,.032,.102,ivory);
    s.box(-.25,1.596,-.205,1.168,1.239,.075,ink);
    s.box(-.25,1.596,-.16,1.108,1.179,.021,pharmacy?teal:oak);
    if(pharmacy){
      for(let i=0;i<3;i++){
        const y=.994+i*.414;
        s.box(.77,y,-.03,.94,.036,.574,edge);
        for(let k=0;k<4;k++){
          const x=.43+k*.224;
          s.box(x,y+.153,-.038,.2,.27,.28,(i+k)%3?ivory:0xa69570);
          s.box(x,y+.185,.113,.145,.084,.023,i===1?teal:0x9b5040);
        }
        s.box(.77,y+.052,.251,.945,.07,.034,steel);
      }
      s.box(1.229,1.599,-.06,.033,1.244,.49,edge);
      for(const x of [-1.17,-.945]){
        s.cylinder(x,1.14,0,.086,.086,.328,0x744628);
        s.cylinder(x,1.336,0,.076,.076,.064,ink);
        s.cylinder(x,1.141,0,.087,.087,.14,ivory);
      }
    }else{
      s.box(.769,1.717,-.164,.978,1.177,.106,steel);
      for(let i=0;i<4;i++)s.box(-1.084,1.192,-.143+i*.099,.37,.432,.092,i%2?oak:teal);
      s.box(.8,1.007,.068,.69,.062,.37,steel);
      for(const x of [.63,.824,.994])s.box(x,1.05,.055,.037,.024,.32,ink,0,x-.802);
    }
  });
  if(!pharmacy)face(bay,printed(288,360,c=>{
    c.fillStyle='#152b32';c.fillRect(0,0,288,360);
    c.fillStyle='#9dc3c5';c.fillRect(138,0,12,312);
    for(const side of [-1,1])for(let i=0;i<10;i++){
      c.strokeStyle='rgba(193,225,224,.68)';c.lineWidth=6;
      c.beginPath();c.ellipse(144+side*55,59+i*22,53+i*1.5,36,side*.18,0,Math.PI*1.65);c.stroke();
    }
    type(c,'L',40,341,23,'#cae1df');
  }),.893,1.096,.769,1.717,-.109);
  zone.colliders.push(new THREE.Box3(new THREE.Vector3(18.67+ROOMS,0,room.position.z-3.89),new THREE.Vector3(21.63+ROOMS,2.6,room.position.z-3.12)));
}

function serviceRoom(zone,art,z){
  const pharmacy=z<0;
  const room=new THREE.Group();
  room.name=pharmacy?'NightPharmacy':'OutpatientClinic';
  room.position.set(ROOMS,0,z);
  art.add(room);
  evidenceBay(zone,room,pharmacy);
  const paint=pharmacy?teal:oak;
  const sign=(x,y,title,small)=>{
    face(room,printed(768,160,c=>{
      c.fillStyle=pharmacy?pine:'#582e23';c.fillRect(0,0,768,160);
      type(c,title,384,84,68);type(c,small,384,134,29,gold);
    }),2.9,.604,x,y,0,-Math.PI/2);
  };
  sign(17.78,3.19,pharmacy?'門 診 藥 局':'健 康 檢 查 處',pharmacy?'夜 間 領 藥':'身高體重　視力　抽血');
  if(!pharmacy)sign(25.78,2.76,'體 檢 報 到','量完再抽血');
  if(pharmacy){
    sign(21.963,.63,'領 藥　０１','核對藥袋姓名、數量');
    face(room,printed(640,144,c=>{
      c.fillStyle='#142421';c.fillRect(0,0,640,144);
      type(c,'請 領 藥',151,87,49);type(c,'016',438,109,108,'#ec9452');
    }),2.26,.505,22.166,2.478,0,-Math.PI/2);
  }
  const surface=pharmacy?1.06:.824;
  const chairZ=.95; // Clear both the 1.2 m public aisle and the privacy curtain.
  const service=addModel(room,room.name+'Desk',s=>{
    for(const side of [-1,1]){
      s.box(17.765,1.4,side*1.605,.09,2.8,.079,steel);
      if(pharmacy)s.box(19.85,.006,side*1.06,3.6,.008,.049,paint);
    }
    s.box(17.765,2.8,0,.1,.072,3.27,edge);
    // Dispensing drawers, amber medicine bottles and stacked prescription boxes.
    if(pharmacy){
      s.box(22.4,.493,0,.82,.986,3.18,paint);
      s.box(22.4,1.023,0,.93,.074,3.33,ivory);
      s.box(21.971,.113,0,.043,.165,3.19,ink);
      for(const dz of [-1.51,1.51])s.box(21.978,.557,dz,.032,.826,.039,edge);
      s.box(20.78,.006,0,.088,.008,2.12,edge);
      s.box(22.25,2.478,0,.16,.571,2.33,ink);
      for(const dz of [-.83,.83])s.box(22.25,3.38,dz,.035,1.24,.035,steel);
      // Keep a short wait bench to the side, with the numbered prescriptions in view.
      s.box(19.715,.376,3.419,1.77,.069,.104,steel);
      for(const x of [19.29,20.14]){
        s.rounded(x,.454,3.349,.809,.091,.516,.041,teal);
        s.rounded(x,.723,3.581,.809,.472,.087,.033,teal,-.11);
        for(const dx of [-.312,.312])s.box(x+dx,.205,3.35,.056,.41,.415,steel);
      }
      for(const x of [18.865,19.715,20.565]){
        s.box(x,.504,3.456,.033,.298,.066,steel);
        s.rounded(x,.653,3.339,.065,.054,.4,.023,oak);
      }
      for(let i=0;i<3;i++){
        const dz=1.953+i*.582;
        s.box(22.406,.464,dz,.77,.928,.574,paint);
        s.box(22.406,.951,dz,.833,.046,.575,ivory);
        s.box(22.406,.994,dz,.593,.04,.487,ink);
        for(const dx of [-.285,.285])s.box(22.406+dx,1.066,dz,.022,.181,.496,teal);
        for(const d of [-.236,.236])s.box(22.406,1.066,dz+d,.57,.181,.021,teal);
        for(let j=0;j<=i;j++)s.box(22.247+j*.126,1.151,dz,.094,.273,.3,ivory);
      }
      s.box(25.414,1.15,0,.553,2.3,5.49,ink);
      for(let i=-4;i<=4;i++){
        for(let k=0;k<3;k++){
          s.box(25.115,.215+.34*k,i*.59,.108,.326,.566,teal);
          s.box(25.052,.235+.34*k,i*.59,.022,.069,.162,ivory);
        }
        for(let j=0;j<2;j++){
          const h=1.1+j*.57;
          s.box(25.06,h,i*.59,.516,.044,.59,edge);
          if((i+j)%2){
            for(const d of [-.133,.133]){
              s.cylinder(24.97,h+.158,i*.59+d,.094,.094,.272,0x7c3720);
              s.cylinder(24.97,h+.317,i*.59+d,.071,.071,.046,ivory);
              s.cylinder(24.97,h+.156,i*.59+d,.096,.096,.13,ivory);
            }
          }else for(let n=0;n<3;n++)s.box(25,h+.073+n*.103,i*.59,.283,.102,.451,n===1?teal:ivory);
        }
      }
      for(let i=0;i<3;i++)s.rounded(22.39,1.109+.098*i,.826,.51,.098,.288,.018,i===1?teal:ivory);
    }else{
      // A seated consultation desk with a knee recess, chart drawers and a visitor chair.
      s.rounded(22.4,.788,-.324,.93,.072,2.132,.025,oak);
      s.box(22.4,.376,-1.132,.76,.752,.461,paint);
      s.box(22.4,.376,.631,.76,.752,.067,paint);
      s.box(22.209,.518,-.089,.042,.452,1.44,oak);
      for(let i=0;i<3;i++){
        s.box(22.793,.133+i*.243,-1.132,.03,.224,.424,edge);
        s.box(22.82,.154+i*.243,-1.132,.028,.034,.154,steel);
      }
      s.rounded(21.44,.461,chairZ,.53,.091,.551,.041,teal);
      s.rounded(21.192,.737,chairZ,.08,.468,.55,.038,teal);
      for(const dx of [-.214,.214])for(const dz of [-.218,.218]){
        s.box(21.44+dx,.222,chairZ+dz,.032,.444,.036,steel);
      }
      // Padded examination couch, headrest, steel frame and folding privacy curtain.
      for(const x of [22.68,24.38])for(const dz of [2.43,3.15])s.box(x,.342,dz,.055,.684,.055,steel);
      s.box(23.53,.627,2.79,2.22,.099,.916,ink);
      s.rounded(23.53,.755,2.79,2.22,.157,.91,.065,teal);
      s.rounded(24.28,.907,2.79,.424,.149,.724,.072,ivory);
      s.box(24.86,2.61,2.058,1.74,.036,.053,steel);
      for(const x of [24.06,25.62])s.box(x,3.31,2.058,.025,1.38,.025,steel);
      for(let i=0;i<17;i++)s.box(24.07+i*.095,1.433,2.06,.096,2.31,i%2?.15:.094,i%2?0x91978b:0xadb4a5);
    }
  });
  monitor(room,zone.gf.materials,22.46,surface,pharmacy?-1.152:-1.064,Math.PI/2);
  service.name=room.name+'Counter';
  const obstacle=(x,dz,w,d,h)=>zone.colliders.push(new THREE.Box3(
    new THREE.Vector3(x+ROOMS-w/2,0,z+dz-d/2),new THREE.Vector3(x+ROOMS+w/2,h,z+dz+d/2)));
  if(pharmacy){
    obstacle(19.715,3.36,1.78,.57,.96);
    obstacle(22.4,.87,.93,5.07,1.06);
    obstacle(25.25,0,.94,5.49,2.3);
  }
  else{
    obstacle(22.4,-.324,.93,2.132,surface);
    obstacle(21.44,chairZ,.577,.551,1);
    const curtain=addModel(room,'opd-exam-curtain',s=>{
      s.box(21.72,2.614,2.558,.05,.052,2.492,steel);
      for(const dz of [1.469,3.62])s.box(21.72,3.312,dz,.026,1.376,.026,steel);
      for(let i=0;i<26;i++){
        const dz=1.39+i*.094;
        s.box(21.72,1.437,dz,i%2?.13:.078,2.292,.095,i%2?0x70857c:0x8fa199);
        s.box(21.72,.568,dz,i%2?.132:.08,.076,.095,teal);
      }
    });
    curtain.name='ConsultationCurtain';
    obstacle(21.72,2.558,.14,2.492,2.61);
    obstacle(23.53,2.79,2.22,.916,1);
    obstacle(24.86,2.058,1.74,.15,2.61);
  }
  const record=addModel(room,'opd-docket',s=>{
    s.box(0,.016,0,.413,.032,.537,oak);
    s.box(0,.042,0,.37,.02,.492,ivory);
    for(let i=0;i<7;i++)s.box(-.102+i*.038,.054,0,.009,.004,.376,ink);
    s.box(.174,.058,0,.049,.025,.181,steel);
    s.box(-.111,.058,.148,.073,.006,.076,0x9c3924);
  });
  record.name='opd-docket';record.position.set(22.18,surface,-.58);
}

/** What makes it the place for check-ups: scale, eye chart, and a table where blood is drawn. */
function checkUp(zone,art){
  const place=(name,build,x,z,yaw,data)=>{
    const o=addModel(art,'checkup-'+name,build);o.name='CheckUp_'+name;o.position.set(x,0,z);o.rotation.y=yaw;o.updateWorldMatrix(true,false);
    if(data){o.userData={interactable:true,type:'room_fixture',...data};zone.interactables.push(o);}
    return o;
  };
  const solid=o=>{const b=new THREE.Box3().setFromObject(o);b.min.y=0;zone.colliders.push(b);};
  solid(place('scale',heightScale,25.47+ROOMS,3.9,-Math.PI/2,{id:'CHECKUP_SCALE',act:'scale',label:'站上身高體重計'}));
  solid(place('blood',s=>{
    // Table with a padded arm rest, tubes in their rack, tourniquet, sharps box.
    for(const x of [-.46,.46])for(const z of [-.19,.19])s.cylinder(x,.36,z,.016,.016,.72,steel);
    s.rounded(0,.74,0,1.06,.045,.50,.014,ivory);s.box(0,.30,0,.92,.02,.38,steel);
    s.rounded(-.20,.80,.06,.40,.085,.20,.036,0x44606a);s.rounded(-.20,.85,.06,.34,.03,.13,.014,0x587781);
    s.box(.24,.79,-.10,.30,.05,.12,0x8f9a94);
    for(let i=0;i<7;i++){const x=.12+i*.04;s.cylinder(x,.835,-.10,.0085,.0085,.10,i<3?0x6a1f1c:0xb9c2b4);s.cylinder(x,.893,-.10,.0105,.0105,.022,[0x8d2f2b,0x6a4a7a,0x3f6f8a][i%3]);}
    s.rounded(.40,.83,.13,.13,.15,.13,.012,0xb08a2e);s.box(.40,.907,.13,.07,.006,.05,ink);
    s.ring(.10,.77,.14,.05,.009,0x9a6a3a,Math.PI/2);s.rounded(.22,.775,.13,.11,.02,.08,.006,ivory);
  },18.56+ROOMS,2.15,Math.PI/2));
  // The chart, and the line to stand on.
  const chart=face(art,printed(320,640,c=>{
    c.fillStyle='#ece6d2';c.fillRect(0,0,320,640);c.strokeStyle='#23453f';c.lineWidth=6;c.strokeRect(8,8,304,624);
    type(c,'視 力 表',160,46,30,pine);
    // The C with its gap to one side.
    [58,46,38,31,25,20,16].reduce((y,size,row)=>{
      const n=Math.min(5,2+row),gap=264/n;c.strokeStyle='#1d2220';
      for(let i=0;i<n;i++){const x=28+gap*(i+.5),turn=((i*3+row*5)%4)*Math.PI/2;c.lineWidth=size/5;c.beginPath();c.arc(x,y+size/2,size*.4,turn+.42,turn+Math.PI*2-.42);c.stroke();}
      return y+size+24;
    },78);
    type(c,'0　2　1　7',160,602,22,'#1d2220');
  }),.52,1.04,20.75+ROOMS,1.72,7.76,Math.PI);
  chart.name='CheckUp_EyeChart';chart.userData={interactable:true,type:'room_fixture',id:'CHECKUP_EYES',act:'eyes',label:'唸視力表最下面一行'};zone.interactables.push(chart);
  addModel(art,'checkup-lines',s=>{s.box(20.75+ROOMS,.006,5.62,.62,.006,.06,0xb08a2e);s.box(24.86+ROOMS,.006,3.9,.06,.006,.62,teal);}).name='CheckUp_FloorLines';
}

export function furnishOutpatients(zone,art){
  informationDesk(zone,art);
  for(const z of [-4,4])serviceRoom(zone,art,z);
  checkUp(zone,art);
  for(const row of art.children)if(row.name==='First1F_WaitingSeatRow'){row.position.x=waitingRowsAt;row.position.z=Math.sign(row.position.z)*waitingRowPitch;}
  const directory=addModel(art,'opd-directory',s=>{
    s.box(0,0,0,4.46,1.546,.099,ink);
    for(const y of [-.775,.775])s.box(0,y,.018,4.53,.04,.134,edge);
  });
  // On the wall beside the way to the lifts, where one looks who comes in by the front doors.
  directory.position.set(-12.75,1.998,7.735);directory.rotation.y=Math.PI;
  face(directory,printed(1152,384,c=>{
    c.fillStyle=pine;c.fillRect(0,0,1152,384);
    type(c,'青 嶺 醫 療 中 心　　 門 診 流 程',576,70,47);
    for(const [i,title] of ['掛 號','診 間','批 價','領 藥'].entries()){
      const x=28+268*i;
      c.fillStyle='#bdb89d';c.fillRect(x,108,238,172);
      type(c,'0'+(i+1),x+119,162,38,'#835733');
      type(c,title,x+119,246,61,pine);
    }
    type(c,'←　藥局、健檢請沿候診區兩側直行　　　急診請至二樓',574,351,39,gold);
  }),4.362,1.454,0,0,.052);
  for(const [i,title] of ['夜 間 急 診','正 門 出 口','掛 號 批 價','候 診 區','領 藥 窗 口'].entries()){
    const stand=art.getObjectByName('Lobby_PublicInformationStand_'+(i+1));
    face(stand,printed(320,190,c=>{
      c.fillStyle=i?'#23453f':'#632f27';c.fillRect(0,0,320,190);
      type(c,title,160,79,44);
      type(c,['搭電梯到 2 F','→','在正門對面','請依號碼入座','→'][i],160,i%3===1?157:150,i%3===1?56:40,gold);
    }),.738,.454,0,1.02,.031);
  }
  const desk=addModel(art,'opd-windows',windows);
  desk.name='BillingWindows';desk.position.set(3,0,5.94);
  desk.rotation.y=Math.PI;
  desk.add(art.getObjectByName('First1F_RegistrationWoodwork'));
  zone.colliders.push(new THREE.Box3(new THREE.Vector3(.4,0,5.12),new THREE.Vector3(5.6,1.18,6.49)));
  for(const x of [-1.65,0,1.65])monitor(desk,zone.gf.materials,x-.45,.8425,-.109,Math.PI);
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(1.59,.4),
    new THREE.MeshStandardMaterial({color:0x8bb8ae,roughness:.25,transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false}));
  glass.position.set(-1.65,1.7,.111);desk.add(glass);
  const rightPane=glass.clone();rightPane.position.x=1.65;desk.add(rightPane);
  const header=printed(1536,144,c=>{
    c.fillStyle=pine;c.fillRect(0,0,1536,144);
    c.fillStyle=paper;c.fillRect(49,57,83,28);c.fillRect(76,30,28,82);
    type(c,'掛 號　・　批 價　・　住 院',682,96,70);
    c.fillStyle=gold;c.fillRect(1217,17,3,110);
    type(c,'←　候 診 區',1373,88,39);
  });
  face(desk,header,5.128,.474,0,2.838,.292);
  face(desk,printed(592,144,c=>{
    c.fillStyle=pine;c.fillRect(0,0,592,144);
    type(c,'掛 號　批 價',296,98,72);
  }),1.98,.474,-2.611,2.838,-.744,-Math.PI/2);
  face(desk,printed(1536,142,c=>{
    for(let i=0;i<3;i++){
      const x=i*512;
      c.fillStyle=paper;c.fillRect(x+8,5,496,132);
      c.fillStyle=i===1?'#862f22':pine;c.fillRect(x+8,5,123,132);
      type(c,'0'+(i+1),x+70,94,64);
      type(c,['初診掛號','門診批價','住院服務'][i],x+318,71,52,pine);
      type(c,['REGISTRATION','CASHIER','ADMISSIONS'][i],x+318,115,25,pine);
    }
  }),4.95,.455,0,2.139,.239);

  face(desk,printed(576,144,c=>{
    c.fillStyle=pine;c.fillRect(0,0,576,144);
    type(c,'↖　批 價',288,98,75);
  }),1.98,.474,2.611,2.838,-.744,Math.PI/2);
  const mic=addModel(desk,'opd-page',s=>{
    s.rounded(0,.056,0,.495,.112,.295,.026,ink);
    s.box(0,.113,0,.421,.012,.235,0xb0a98c);
    for(const dx of [-.051,.078])s.rounded(dx,.134,.031,.1,.034,.091,.008,dx<0?0x9e3926:teal);
    s.cylinder(-.173,.262,-.076,.011,.018,.307,steel);
    s.rounded(-.173,.428,-.063,.072,.106,.089,.029,ink,.23);
    for(let i=0;i<4;i++)s.box(-.173,.399+.014*i,-.018,.044,.006,.006,steel);
  });
  mic.position.set(0,1.18,.52);
  face(mic,printed(440,70,c=>type(c,'過 號 重 播　／　017',220,52,42)),.399,.063,0,.056,.151);
  const controls=new THREE.Mesh(new THREE.BoxGeometry(.51,.31,.319),
    new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
  controls.position.y=.155;mic.add(controls);
  register(zone,mic,'desk','操作 02 窗口的過號廣播');
  const drawBoard=makeBoard(art);
  // The emergency circuit stays on after the ceiling lights dim at 02:17.
  const counterLight=new THREE.PointLight(0xffe6ba,3.7,4.9,2);
  counterLight.position.set(0,2.28,1.32);desk.add(counterLight);
  const seatLight=new THREE.PointLight(0xcfe3d9,8.5,6,2);
  seatLight.position.set(10.89,2.98,-1.28);art.add(seatLight);
  const dispenser=addModel(art,'opd-dispenser',s=>{
    s.rounded(0,.048,0,.544,.096,.53,.029,ink);
    s.box(0,.59,0,.37,1.01,.34,teal);
    s.box(0,.59,.171,.278,.851,.008,0x294a47);
    s.rounded(0,1.25,0,.53,.566,.459,.045,ivory);
    s.box(0,1.118,.232,.271,.05,.016,ink);
    s.sheet(0,1.12,.287,.153,.137,ivory,0,(_,z)=>-.008-3*z*z-.31*z);
    s.rounded(0,1.304,.235,.172,.114,.056,.027,0x963a29);
    s.box(0,1.671,-.145,.524,.291,.066,ink);
  });
  dispenser.position.set(6.15,0,5.5);dispenser.rotation.y=Math.PI-.6;
  face(dispenser,printed(400,192,c=>{
    type(c,'請先取號',200,92,76);type(c,'夜 間 停 發',200,155,37,gold);
  }),.501,.246,0,1.67,-.108);
  dispenser.updateWorldMatrix(true,false);
  zone.colliders.push(new THREE.Box3().setFromObject(dispenser));
  dispenser.userData={id:'OPD_NIGHT_DISPENSER',type:'archive_document',interactable:true,label:'查看取號機上的封條',
    documentTitle:'門診夜間停發',pages:['今晚發到 016 就停了。\n\n封條上有人寫：「017 是一個孩子拿走的。她在候診區中排等爸爸，旁邊有紅書包。還沒有人來接。」']};
  zone.interactables.push(dispenser);

  const seats=addModel(art,'opd-priority',s=>{
    for(const z of [-waitingRowPitch,0,waitingRowPitch]){
      for(const x of [waitingRowsAt+1.061,waitingRowsAt+2.122]){
        s.rounded(x,.462,z-.055,.916,.043,.498,.016,0xab703c,-.06);
        s.rounded(x,.735,z+.222,.916,.392,.092,.039,0xb17a43,-.17);
        s.box(x,.927,z+.257,.776,.018,.092,edge);
      }
    }
    for(let i=0;i<5;i++)s.sheet(waitingRowsAt-1.05,.496+i*.004,waitingRowPitch-.041,.249,.32,i%2?ivory:0x917c5a,.15*i,(x,z)=>.062*z);
    // Two parallel queue marks and brass stops in front of the cashier.
    for(const x of [.35,2,3.65]){
      for(const side of [-.47,.47])s.box(x+side,.006,2.58,.041,.006,1.956,teal);
      s.box(x,.007,1.593,.983,.006,.067,edge);
    }
  });
  seats.name='ClinicPrioritySeats';
  const priority=printed(512,70,c=>{
    c.fillStyle='#7e422c';c.fillRect(0,0,512,70);type(c,'博 愛 座　　 優 先 入 座',256,52,41);
  });
  for(const z of [-waitingRowPitch,0,waitingRowPitch])face(seats,priority,.821,.113,waitingRowsAt+2.122,.816,z+.292).rotation.x=-.17;

  const bag=addModel(art,'opd-satchel',s=>{
    const leather=0x943523;
    s.rounded(0,.163,0,.421,.326,.22,.048,leather);
    s.rounded(0,.143,-.105,.353,.2,.096,.029,0x68271d);
    s.ring(0,.334,.021,.073,.014,0x55271e);
    s.rounded(0,.241,-.119,.402,.127,.089,.023,0xaa422b);
    for(const x of [-.111,.111]){
      s.box(x,.145,-.165,.043,.193,.016,0x5c3428);
      s.box(x,.137,-.176,.057,.044,.012,edge);
      s.box(x,.139,-.183,.035,.023,.007,ink);
    }
    s.box(0,.249,-.164,.103,.058,.006,ivory);
    s.sheet(.237,.007,-.022,.173,.22,ivory,-.19,(x,z)=>.06*z+.35*Math.max(0,x-.04));
  });
  bag.position.set(waitingRowsAt-2.122,.481,-.075);
  register(zone,bag,'bag','翻開候診椅上的紅書包');
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.019,10,8),new THREE.MeshBasicMaterial({color:0xff6638}));
  lamp.position.set(.16,.129,-.069);mic.add(lamp);
  let displayed;
  zone.showLastCall=(state='')=>{
    if(state===displayed)return;
    displayed=state;
    drawBoard(state);
    lamp.material.color.setHex(state==='answer'?0xb6ff9f:0xff6638);
    bag.visible=state!=='answer';
  };
  zone.showLastCall();
}
