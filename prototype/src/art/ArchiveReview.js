import * as THREE from 'three';
import {SignAnchor} from '../world/shared/SignAnchor.js';
import {buildLegacyArchiveTerminal} from './LegacyTerminalArt.js';
import {addModel} from './NightFurnishings.js';

const steel=0x4a5a57,oak=0x695040,paper=0xdbcaaa,brass=0xb59359,red=0x862f2c,ink=0x262929;

function dressEvidenceTable(root,z,copy){
  const detail=addModel(root,copy?'B2_TranscriptionDesk':'B2_SampleDesk',s=>{
    // A shaded reading lamp with a brass switch, green enamel cowl and metal neck.
    s.cylinder(-.808,.03,-.182,.153,.164,.06,brass);
    s.cylinder(-.808,.391,-.182,.017,.017,.666,brass);
    s.cylinder(-.794,.073,-.09,.022,.022,.026,ink);
    s.box(-.674,.724,-.182,.31,.035,.035,brass);
    s.rounded(-.524,.71,-.182,.464,.158,.233,.061,0x2c6754);
    s.box(-.524,.633,-.182,.398,.021,.191,0xf1d69e);
    if(copy){
      // Folded paper feeds through a hand roller. A worn ribbon crosses the page.
      s.box(.709,.089,-.062,.563,.178,.506,ink);
      s.box(.709,.217,-.222,.571,.146,.16,steel);
      s.box(.709,.374,-.224,.398,.277,.008,paper);
      for(let i=0;i<5;i++)s.box(.709,.336+i*.031,-.218,.317,.008,.009,oak);
      for(let i=0;i<3;i++)for(let j=0;j<8;j++)s.box(.482+j*.064,.194,.094-i*.064,.042,.032,.042,i===1&&j===2?red:paper);
      for(const dx of [-.298,.298])s.box(.709+dx,.227,-.221,.052,.103,.08,brass);
    }else{
      // Typesetter's drawer with mismatched seals and a stack of test impressions.
      s.box(.699,.039,-.057,.508,.078,.451,oak);
      for(let i=0;i<3;i++)for(let j=0;j<2;j++){
        const x=.55+i*.151,d=-.162+.2*j,h=.146+(i+j)*.044;
        s.box(x,.078+h/2,d,.126,h,.141,i===j?brass:steel);
        s.box(x,.086+h,d,.115,.016,.118,paper);
      }
      for(let i=0;i<4;i++){
        s.sheet(-.675,.004+i*.004,.177,.369,.263,paper,i*.073,()=>0);
      }
      for(const x of [-.781,-.68])s.box(x,.018,.16,.066,.004,.066,red);
    }
  });
  detail.position.set(8.6,.936,z);
  if(!copy)detail.rotation.y=Math.PI;
}

export function buildArchiveReview(zone){
  const {zoneGroup:root,gf,colliders,interactables}=zone;
  gf.buildFloor(root,zone.walkables,9.5,0,-11,9,8,gf.materials.floorTile);
  gf.buildCeiling(root,9.5,3.2,-11,9,8);
  gf.buildWall(root,colliders,14,1.6,-11,.3,3.2,8);
  for(const z of [-15,-7])gf.buildWall(root,colliders,9.5,1.6,z,9,3.2,.3);
  gf.buildCeilingLight(root,8.6,3.15,-11,.82,5,0xe8ba88);
  gf.buildCeilingLight(root,12.3,3.15,-11,1.1,4,0x99ddd5);
  const sign=(x,y,z,rotationY,code,title,subtitle,width=2)=>SignAnchor.buildWallPlaque({
    scene:root,x,y,z,rotationY,width,height:.55,code,title,subtitle,header:'病歷管理室　／　封存原件'
  });
  sign(2.85,2.12,-15.82,0,'→','出院原件覆核台','右側黃線　／　1998・2018',2.2);
  sign(4.82,2.79,-11,-Math.PI/2,'B2','原始卷宗覆核室','直行至綠色螢幕');
  sign(5.18,2.79,-11,Math.PI/2,'↑','返回驗證區','出門左轉往逃生門');
  sign(13.82,2.04,-11,-Math.PI/2,'02','出院原件覆核台','1998・2018　／　兩案併查',2.5);
  const block=(x,z,w,h,d)=>colliders.push(new THREE.Box3(
    new THREE.Vector3(x-w/2,0,z-d/2),new THREE.Vector3(x+w/2,h,z+d/2)));
  addModel(root,'B2_ReviewFittings',s=>{
    for(const side of [-1,1]){
      s.box(5,1.2,-11+side*.975,.37,2.4,.05,steel);
      s.box(6.6,.005,-11+side*.66,11.1,.006,.052,brass);
    }
    for(const x of [1.6,3.8,6.1,10.6])for(const side of [-1,1])
      s.box(x,.006,-11+side*.14,.42,.007,.067,brass,0,side*.76);
    // Exposed conduits carry the two cable runs to the review terminal.
    for(const side of [-1,1]){
      for(const dz of [1.22,1.38,1.54])s.box(9.5,2.975,-11+side*dz,8.72,.082,.085,dz===1.38?red:steel);
      for(const x of [5.86,8,10.25,12.54]){
        s.box(x,2.905,-11+side*1.38,.073,.057,.652,ink);
        for(const dz of [1.09,1.67])s.box(x,3.064,-11+side*dz,.032,.272,.032,steel);
      }
      // Numbered archive trolleys stand against the terminal wall, off the central aisle.
      const z=-11+side*2.24;
      for(const x of [12.98,13.46])for(const offset of [-.43,.43]){
        s.cylinder(x,.658,z+offset,.029,.029,1.075,steel);
        s.ring(x,.079,z+offset,.058,.021,ink);
      }
      for(const y of [.178,.64,1.092]){
        s.box(13.22,y,z,.61,.045,1.009,steel);
        for(let i=0;i<3;i++){
          const h=y+.085+i*.126;
          s.box(13.22,h,z,.449,.125,.732,i===1?oak:brass);
          s.box(12.993,h,z,.011,.058,.283,paper);
          for(const dz of [-.234,.234])s.box(13.22,h,z+dz,.458,.126,.018,ink);
        }
      }
    }
    s.box(12.62,.41,-11,1.05,.82,2.24,steel);
    s.box(12.62,.86,-11,1.16,.08,2.35,oak);
    for(const side of [-1,1])for(let i=0;i<4;i++)
      s.box(12.62,.948+i*.097,-11+side*.88,.65,.095,.368,i%2?paper:brass,0,i*.027);
  });
  block(12.62,-11,1.16,.9,2.35);
  for(const side of [-1,1])block(13.22,-11+side*2.24,.62,1.5,1.02);
  const {hitbox}=buildLegacyArchiveTerminal({
    parent:root,materials:gf.materials,position:[12.65,.9,-11],rotationY:-Math.PI/2,
    id:'B2_FINAL_TERMINAL',type:'archive_document',label:'查閱出院原件覆核台',
    name:'B2_ReviewTerminal',screenTitle:'REVIEW / 1998 + 2018'
  });
  Object.assign(hitbox.userData,{documentTitle:'出院原件覆核台　／　雙案比對',pages:[
    '1998　火災當夜\n\n夜班名冊上，一個姓名被劃掉了。蓋在上面的「已離院」壓住了那一筆，卻沒有壓到下面的複寫紙。\n\n底聯上，那個人還在。',
    '2018.10.13　四樓病房\n\n04:10　要求補簽出院。家屬的話錄在背面：「他連眼睛都沒睜開，是誰扶他出去的？」\n\n兩份名冊，隔了二十年。「已離院」的右下角，同樣缺了一塊。'
  ]});
  interactables.push(hitbox);

  for(const side of [-1,1]){
    const shelfZ=-11+side*3.48,z=-11+side*2.2;
    const racks=addModel(root,'B2_BoundVolumes',s=>{
      for(const end of [-3,0,3])s.box(end,1.2,0,.05,2.4,.68,steel);
      for(let row=0;row<4;row++){
        const y=.1+row*.55;
        s.box(0,y,0,6,.05,.68,steel);
        for(let i=0;i<14;i++){
          const x=(i-6.5)*.42,h=.37+((i+row)%3)*.031;
          s.box(x,y+.025+h/2,0,.377,h,.58,(i+row)%3?oak:brass);
          s.box(x,y+.259,.297,.225,.119,.016,paper);
          s.box(x,y+.259,.308,.14,.018,.01,ink);
          s.box(x,y+.121,.306,.117,.031,.043,steel);
        }
      }
      s.box(0,2.32,0,6,.055,.68,steel);
    });
    racks.position.set(9.5,0,shelfZ);if(side>0)racks.rotation.y=Math.PI;
    block(9.5,shelfZ,6.05,2.4,.68);
    const bench=addModel(root,'B2_LightTable',s=>{
      s.box(0,.87,0,2.2,.1,.94,oak);
      s.box(0,.928,0,1.88,.016,.76,steel);
      for(const dx of [-.97,.97])for(const dz of [-.36,.36])s.box(dx,.41,dz,.085,.82,.085,ink);
    });
    bench.position.set(8.6,0,z);block(8.6,z,2.2,.936,.94);
    const copy=side<0;
    dressEvidenceTable(root,z,copy);
    sign(9.5,2.76,-11+side*3.82,copy?0:Math.PI,copy?'1998':'2018',copy?'夜班名冊底聯':'出院章移交簿','證物留存　／　限室內閱覽');
    const exhibit=addModel(root,copy?'B2_Duplicate':'B2_Seal',s=>{
      s.box(0,.042,0,.72,.084,.52,brass);
      s.box(0,.089,0,.682,.01,.473,paper);
      if(copy){
        s.box(-.14,.099,0,.328,.01,.46,0x334559);
        for(let i=0;i<8;i++)s.box(.172,.096,-.178+i*.043,.233,.004,.007,ink);
        s.box(.167,.101,.038,.267,.006,.012,red,0,.045);
      }else{
        s.box(-.156,.123,0,.24,.058,.16,ink);
        s.box(-.156,.153,0,.201,.01,.135,red);
        s.box(.142,.132,0,.189,.076,.104,oak);
        s.lathe(.142,.17,0,[[0,0],[.05,0],[.031,.08],[.069,.14],[.053,.186],[0,.19]],red);
      }
    });
    exhibit.position.set(8.6,.936,z-side*.085);
    exhibit.userData={interactable:true,type:'archive_document',id:copy?'B2_CARBON_COPY':'B2_NAME_STAMP',
      label:copy?'翻開夜班名冊底聯':'檢查缺角的出院章',documentTitle:copy?'1998　／　複寫紙夾層':'2018　／　印章移交簿',
      pages:[copy?'我掀開藍色複寫紙。上聯已經劃去的名字，在底下還是完整的一行。\n\n旁邊有鉛筆字：「如果我也不見了，把底下這張留給家屬。」':'「舊章右下角缺損，應予銷毀。」\n\n移交簿上貼著一枚二十年前的試印。我把章翻過來。木頭上那道裂口，一直裂進掌心。\n\n保管人一欄還溼著，指腹沾了一點紅。']};
    interactables.push(exhibit);
  }
}
