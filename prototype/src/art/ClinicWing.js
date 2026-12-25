import * as THREE from 'three';
import {CollisionFactory} from '../world/shared/CollisionFactory.js';
import {SignAnchor} from '../world/shared/SignAnchor.js';
import {addModel} from './NightFurnishings.js';
import {face,printed} from './LiftLanding.js';

const clinics=[
  {x:-15,number:'201',name:'家庭醫學科',queue:'037',title:'家醫科・過號單',
    pages:['末診紀錄　18:00　停掛。\n\n第 37 號來了兩次。頭一次，女孩請我幫她量身高。第二次，她踮著腳問，能不能把名字寫高一點。','「這樣媽媽從電梯出來，就看得見我了。」\n\n她帶著號碼牌去了隔壁眼科。量尺上那道紅線，正好和電梯的上樓鍵一樣高。']},
  {x:-21,number:'202',name:'眼科',queue:'038',title:'眼科・視力檢查紀錄',
    pages:['夾在檢查表裡的家醫科 37 號。\n\n遮左眼，她讀得出每一排。遮右眼，她說有人擋在最上面。\n我把視力表摘下來，問她現在呢？','「現在看得到了。媽媽的名字被寫在牆上，好高。」\n\n我踩上椅子，在牆上摸到一張掛號單。38 號，和她一樣的姓。時間是明天。']}
];

function healthPoster(root,x,y,z,yaw,eye=false){
  const map=printed(384,512,c=>{
    c.fillStyle='#f8efd7';c.fillRect(0,0,384,512);
    c.fillStyle='#165959';c.fillRect(0,0,384,82);
    c.textAlign='center';c.font='bold 38px sans-serif';c.fillStyle='#fff7e5';
    c.fillText(eye?'遠 距 視 力 表':'勤洗手　保健康',192,55);
    if(eye){
      c.fillStyle='#203837';
      [84,62,42,30,20,14].forEach((h,row)=>{
        const n=row+1;
        for(let i=0;i<n;i++){
          c.save();c.translate(192+(i-row/2)*h*1.65,[144,232,300,354,396,430][row]);
          c.rotate((i*7+row*3+i*row)*Math.PI/2);
          c.fillRect(-h/2,-h/2,h/5,h);
          for(const t of [-.5,-.1,.3])c.fillRect(-h/2,h*t,h,h/5);
          c.restore();
        }
      });
    }else{
      c.fillStyle='#c6ddd0';c.beginPath();c.arc(192,243,135,0,2*Math.PI);c.fill();
      for(const side of [-1,1]){
        c.save();c.translate(192+side*41,280);c.rotate(side*.42);
        c.lineCap='round';c.strokeStyle=side===1?'#b55235':'#e5915a';
        for(let i=-2;i<=2;i++){
          c.lineWidth=17;c.beginPath();c.moveTo(i*20,6);c.lineTo(i*23,-110+Math.abs(i)*17);c.stroke();
        }
        c.lineWidth=83;c.beginPath();c.moveTo(0,-6);c.lineTo(0,24);c.stroke();c.restore();
      }
      for(let i=0;i<16;i++){
        c.beginPath();c.arc(188+112*Math.sin(i*4),155+i*11,4+i%5*2,0,Math.PI*2);
        c.fillStyle='#ffffed';c.fill();
      }
      c.fillStyle='#165959';c.font='bold 30px sans-serif';c.fillText('濕　搓　沖　捧　擦',192,417);
    }
    c.fillStyle='#803e32';c.font='bold 23px sans-serif';c.fillText(eye?'青嶺醫療中心　／　眼科':'探病前後，記得清潔雙手',192,476);
  });
  return face(root,map,.85,1.14,x,y,z,yaw);
}

function furniture(zone,name,x,z,draw){
  const mesh=addModel(zone.zoneGroup,name,draw);
  mesh.name=name;mesh.position.set(x,0,z);
  CollisionFactory.addFurniture(zone.colliders,mesh);
  return mesh;
}

function furnish(zone,{x,number,name,queue,title,pages}){
  const root=zone.zoneGroup;
  const enamel=0x387772,linen=0xece3cb,steel=0x96a69e,trim=0x345550;
  SignAnchor.buildWallPlaque({scene:root,x,y:2.79,z:-2.06,width:1.87,height:.59,
    code:number,title:name,header:'第二門診區　／　青嶺醫療中心',subtitle:'夜間停診　急症請往東側急診區'});
  face(root,printed(384,144,c=>{
    c.fillStyle='#162625';c.fillRect(0,0,384,144);
    c.fillStyle='#eee1c3';c.font='bold 35px sans-serif';c.fillText('看診號',18,85);
    c.fillStyle='#ff8062';c.font='bold 104px monospace';c.fillText(queue,158,109);
  }),.91,.34,x+1.65,2.8,-2.06);
  healthPoster(root,x-1.77,1.63,-2.06,0,number==='202');
  healthPoster(root,x+.48,1.73,-8.05,0,number==='202');
  addModel(root,'ClinicDoorFrame',s=>{
    for(const side of [-1,1]){
      s.box(side*1.02,1.22,0,.09,2.44,.32,enamel);
      s.box(side*2,.92,.135,1.87,.15,.05,trim);
    }
    s.box(0,2.45,0,2.13,.11,.32,enamel);
  }).position.set(x,0,-2.2);
  furniture(zone,'ExamCouch',x-2.06,-5.84,s=>{
    for(const side of [-1,1])for(const end of [-1,1]){
      s.cylinder(side*.35,.32,end*.85,.035,.038,.64,steel);
      s.cylinder(side*.35,.055,end*.85,.052,.052,.08,trim);
    }
    s.rounded(0,.56,0,.95,.13,2.15,.04,trim);
    s.rounded(0,.71,0,.93,.19,2.13,.08,enamel);
    s.rounded(0,.855,-.77,.72,.14,.46,.06,linen,.085);
    s.sheet(0,.816,.13,.91,1.25,linen,0,(a,b)=>.009*Math.sin(24*a+b*7));
    s.rounded(0,.84,.76,.88,.074,.42,.03,0x95b0a3);
  });
  furniture(zone,'ConsultDesk',x+1.39,-5.59,s=>{
    for(const side of [-1,1])s.box(.75*side,.38,0,.075,.76,.79,trim);
    s.rounded(0,.79,0,1.83,.08,.88,.025,0xb8895b);
    s.rounded(.42,1.065,-.1,.53,.46,.46,.05,0xd3c9aa);
    s.rounded(.42,1.08,.136,.44,.33,.04,.02,0x283e3c);
    for(let j=0;j<5;j++)s.box(.39,1.18-j*.043,.158,.21+j*.02,.011,.008,0x9bd19c);
    s.box(.42,.85,.299,.48,.04,.187,linen);
    s.cylinder(-.04,.93,-.24,.08,.08,.2,enamel);
    for(let j=0;j<4;j++)s.cylinder(-.07+j*.02,1.05,-.24,.008,.008,.18+j*.032,0x683722);
    s.box(-.41,.847,.1,.46,.029,.54,0x774029);
    s.box(-.41,.87,.1,.395,.019,.48,linen);
    s.box(-.41,.89,-.096,.18,.028,.07,steel);
    for(let j=0;j<6;j++)s.box(-.41,.882,.024+j*.056,.3,.002,.009,trim);
  });
  const chart=new THREE.Mesh(new THREE.BoxGeometry(.54,.14,.54),new THREE.MeshBasicMaterial({visible:false}));
  chart.position.set(x+.98,.90,-5.49);
  chart.userData={interactable:true,id:'OUTPATIENT_'+number,type:'archive_document',label:'翻看'+title,documentTitle:title,pages};
  zone.interactables.push(chart);root.add(chart);
  furniture(zone,'ClinicStool',x+1.91,-4.12,s=>{
    s.cylinder(0,.045,0,.22,.27,.07,trim);s.cylinder(0,.24,0,.04,.04,.42,steel);
    s.cylinder(0,.47,0,.245,.24,.102,enamel);
  });
  furniture(zone,'ConsultCupboard',x+1.91,-7.76,s=>{
    s.box(0,1,0,1.39,2,.52,trim);
    for(const side of [-1,1]){
      s.box(side*.34,.5,.26,.66,.93,.04,0xc6c7ac);
      s.box(side*.09,.68,.30,.027,.21,.04,steel);
    }
    for(let r=0;r<3;r++){
      s.box(0,1+r*.33,.33,1.39,.036,.24,linen);
      for(let j=0;j<7;j++){
        const px=(j-3)*.178,py=1.03+.33*r;
        s.cylinder(px,py+.094,.332,.067,.067,.19,j%2?0x895331:linen);
        s.cylinder(px,py+.106,.332,.068,.068,.063,0xb9b9ac);
        s.cylinder(px,py+.21,.332,.055,.055,.044,j%3?enamel:0xa04d39);
      }
    }
  });
  furniture(zone,'ClinicBench',x+.12,2.59,s=>{
    s.box(0,.29,0,2.31,.1,.08,steel);
    for(const side of [-1,1])s.box(side*.89,.19,0,.083,.38,.49,trim);
    for(let j=-1;j<=1;j++){
      s.rounded(j*.665,.42,0,.62,.119,.55,.048,enamel);
      s.rounded(j*.665,.77,.246,.62,.63,.123,.047,enamel,.11);
    }
  });
}

export function installClinicWing(zone){
  const {gf,zoneGroup:root,colliders,walkables}=zone;
  const wall=(x,z,w,d)=>gf.buildWall(root,colliders,x,1.6,z,w,3.2,d);
  gf.buildFloor(root,walkables,-18,0,-2.5,12,11.6,gf.materials.floorTile);
  gf.buildCeiling(root,-18,3.2,-2.5,12,11.6);
  wall(-24,-2.5,.3,11.6);wall(-18,-8.3,12,.3);wall(-18,3.25,12,.2);
  wall(-12,-4.85,.4,6.9);wall(-12,2.45,.4,2.1);
  wall(-18,-5.25,.24,6.1);
  for(const room of clinics){
    for(const side of [-1,1])wall(room.x+2*side,-2.2,2,.24);
    gf.buildWall(root,colliders,room.x,2.83,-2.2,2,.74,.24);
    gf.buildCeilingLight(root,room.x,3.15,-5.28,.82,6);
    gf.buildCeilingLight(root,room.x,3.15,.26,.64,6);
    furnish(zone,room);
  }
  SignAnchor.buildWallPlaque({scene:root,x:-8,y:2.76,z:-3.26,width:2.74,height:.54,
    code:'2F',title:'← 門診區　　　急診 →',header:'青嶺醫療中心　／　第一院區',subtitle:'201 家庭醫學科・202 眼科　　　　檢傷站'});
  SignAnchor.buildHangingSign({scene:root,x:-11.97,y:2.72,z:0,rotationY:Math.PI/2,
    text:'↑ 門診區　201 家醫科・202 眼科',reverseText:'↑ 電梯大廳・急診檢傷'});
  SignAnchor.buildHangingSign({scene:root,x:-18,y:2.78,z:.16,rotationY:-Math.PI/2,
    text:'電梯大廳・急診檢傷　↑',reverseText:'202 眼科　／　候診區'});
}
