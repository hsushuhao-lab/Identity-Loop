import * as THREE from 'three';
import {addWing} from '../world/shared/FloorWings.js';
import {printed} from './LiftLanding.js';

// Three rooms off the ground-floor hall: the shop that keeps the night staff's
// tab, a prayer room with a lamp for every patient, and the records room.
const oak=0x7a5438,edge=0xa47d50,steel=0x9fa69b,ink=0x26332f,teal=0x35695f,ivory=0xddd2b6,red=0x94442f,yellow=0xc99d3f,blue=0x456d7d;
const paint=(c,w,h,color)=>{c.fillStyle=color;c.fillRect(0,0,w,h);};
const say=(c,text,x,y,size,color='#efe6c9',align='center',family='sans-serif')=>{c.fillStyle=color;c.font='bold '+size+'px '+family;c.textAlign=align;c.fillText(text,x,y);};

function goods(s){
  for(const x of [-.98,.98])s.box(x,.78,0,.05,1.56,.76,steel);
  s.box(0,.78,0,1.94,1.5,.04,0x8b9187);s.box(0,1.55,0,2.02,.05,.8,ink);
  const colors=[red,yellow,blue,ivory,teal,0xb7643c,0x7d8c5a];
  for(let row=0;row<4;row++)for(const side of [-1,1]){
    const y=.14+row*.36;s.box(0,y,side*.2,1.94,.03,.36,steel);s.box(0,y+.01,side*.385,1.94,.05,.012,ivory);
    for(let i=0;i<9;i++){
      if((i*7+row*3+side)%11===0)continue; // a gap where something has been taken
      const x=-.84+i*.21,h=.15+((i*5+row)%4)*.03,c=colors[(i+row*2+(side>0?3:0))%7];
      if((i+row)%3)s.box(x,y+.015+h/2,side*.24,.16,h,.17,c);
      else s.cylinder(x,y+.015+h/2,side*.24,.06,.06,h,c);
      s.box(x,y+.02+h/2,side*.328,.1,h*.4,.008,ivory);
    }
  }
}
function fridge(s){
  s.rounded(0,1.02,-.02,1.5,2.04,.62,.03,0x2c4a52);s.box(0,1.02,.29,1.36,1.62,.02,0x9fc7c4);
  for(let r=0;r<5;r++){
    s.box(0,.3+r*.32,.31,1.34,.02,.03,steel);
    for(let i=0;i<9;i++)if((i*3+r*5)%8){const c=[0x5b8f7c,0xc9a04a,0xb1553b,0xdcd6c0,0x4d7a96][(i+r)%5];s.cylinder(-.58+i*.145,.41+r*.32,.33,.045,.05,.2,c);}
  }
  for(const x of [-.70,0,.70])s.box(x,1.02,.38,.04,1.7,.03,steel);
  s.box(0,1.93,.32,1.44,.18,.03,0xe6d9ae);s.box(0,.1,.3,1.44,.13,.02,ink);
}
function till(s){
  s.box(0,.48,0,2.7,.96,.6,oak);s.rounded(0,.98,0,2.82,.06,.7,.02,ivory);s.box(0,.09,.31,2.66,.16,.02,ink);
  for(let i=-6;i<=6;i++)s.box(i*.2,.52,.306,.012,.72,.012,edge);
  s.rounded(-.55,1.16,-.02,.44,.3,.4,.04,0x59655f);s.box(-.55,1.36,-.1,.3,.13,.03,ink);s.box(-.55,1.36,-.08,.24,.08,.01,0x7fb091);
  s.box(-.55,1.03,.24,.4,.06,.14,ink);
  s.rounded(.55,1.24,-.06,.52,.46,.42,.03,ivory);s.box(.5,1.26,.155,.34,.34,.012,ink);s.box(.75,1.26,.155,.07,.34,.012,steel);
  for(let i=0;i<4;i++){s.cylinder(1.12,1.07+i*.02,.02,.055,.045,.12,0xcfc4a4);}
  s.box(-1.12,1.12,.02,.36,.22,.3,0xc9b083);for(let i=0;i<4;i++)s.cylinder(-1.23+i*.07,1.28,.02,.022,.022,.12,[red,yellow,teal,blue][i]);
}
function table(s){
  s.cylinder(0,.72,0,.5,.5,.045,ivory);s.ring(0,.72,0,.5,.022,edge,Math.PI/2);s.cylinder(0,.36,0,.04,.05,.7,steel);s.cylinder(0,.02,0,.28,.3,.04,ink);
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.5,x=Math.cos(a)*.78,z=Math.sin(a)*.78;s.cylinder(x,.44,z,.17,.18,.06,red);s.cylinder(x,.21,z,.028,.03,.42,steel);s.cylinder(x,.02,z,.17,.19,.04,ink);}
  s.cylinder(.16,.8,.1,.05,.04,.12,0xe3dcc6);s.box(-.15,.755,-.08,.3,.02,.2,0xb7643c,.0,.3);s.rounded(-.15,.785,-.08,.2,.05,.12,.02,ivory);
}

function shop(zone){
  addWing(zone,{
    id:'1f_shop',name:'福利社',point:[14.9,1.7,11.4],rect:[8.9,8.2,17.7,14.6],height:3.2,shared:['north'],dado:0x6b5a3c,
    openings:[{axis:'x',at:8,center:14.7,width:1.8}],sign:{title:'福利社・用餐區',width:2.1},
    tubes:[[11.4,10.4],[15.4,10.4],[11.4,13],[15.4,13]],lamps:[{x:13.4,z:11.4,color:0xffe6b8,power:21,reach:10}],
    furnish(wing){
      wing.put('shop-goods',goods,11.2,10.5,Math.PI/2,{name:'ShopShelf'});wing.put('shop-goods',goods,12.95,10.5,Math.PI/2,{name:'ShopShelf'});
      wing.put('shop-fridge',fridge,10.1,14.25,Math.PI);wing.put('shop-fridge',fridge,11.68,14.25,Math.PI);
      wing.put('shop-till',till,16.1,13.05,-Math.PI/2);
      wing.put('shop-table',table,16.55,9.95);wing.put('shop-table',table,13.55,12.6);
      const ledger=wing.put('shop-ledger',s=>{s.box(0,.015,0,.32,.03,.42,red);s.box(.0,.034,0,.29,.012,.39,ivory);for(let i=0;i<9;i++)s.box(0,.042,-.15+i*.037,.24,.002,.006,0x6d6250);s.cylinder(.2,.02,.05,.008,.008,.2,blue);},
        15.98,13.32,-Math.PI/2,{y:1.012,solid:false,name:'ShopLedger',data:{id:'1F_SHOP_TAB',type:'archive_document',label:'翻看櫃檯上的賒帳簿',documentTitle:'福利社　／　夜班賒帳簿',
          pages:['每一行都是科別、品項和金額，姓名寫得很潦草。\n\n十月十二日那一行寫得特別整齊：「第一線　黑咖啡　一杯」。姓名欄是空的。','旁邊有老闆娘用紅筆補的字：\n\n「他說等下班再來結。」\n\n往後翻，這一筆每個月都重抄一次，一直沒有劃掉。']}});
      ledger.castShadow=false;
      wing.paper(printed(768,300,c=>{paint(c,768,300,'#5a2c1f');say(c,'福　利　社',384,104,84,'#f4dda6','center','serif');say(c,'熱食・飲料・日用品　　夜間自助投幣',384,174,34,'#e7cf9a');say(c,'賒帳請寫姓名',384,250,46,'#ffe9b4');}),2.3,.9,17.66,2.25,13.3,-Math.PI/2,{glow:true});
      wing.paper(printed(512,640,c=>{paint(c,512,640,'#e9dfc3');say(c,'今日餐點',256,86,64,'#6b2c1e','center','serif');[['滷肉飯','35'],['陽春麵','30'],['茶葉蛋','8'],['豆漿','15'],['黑咖啡','25'],['病人流質餐','免費']].forEach(([a,b],i)=>{say(c,a,54,176+i*76,42,'#2d3833','left');say(c,b,460,176+i*76,42,'#94442f','right');});}),.95,1.18,17.66,1.75,10.6,-Math.PI/2);
      wing.put('shop-stack',s=>{for(let i=0;i<5;i++)s.rounded((i%2)*.05,.12+Math.floor(i/2)*.24,(i%2?.24:-.22),.42,.22,.4,.02,[0xa9885c,0x9a7a50,0xb29468][i%3]);},9.5,8.75,0,{name:'ShopBoxes'});
      wing.put('shop-water',s=>{s.rounded(0,.52,0,.42,1.04,.4,.03,steel);s.box(0,.78,.21,.3,.2,.02,ink);for(const x of [-.08,.08])s.cylinder(x,.7,.25,.014,.014,.09,x<0?red:blue);s.box(0,.55,.26,.3,.03,.12,ink);},13.05,14.33,Math.PI,{name:'ShopHotWater'});
    }
  });
}

function pew(s){
  for(const x of [-.94,.94]){s.box(x,.44,-.02,.06,.88,.52,oak);s.box(x,.9,-.18,.08,.05,.2,edge);}
  s.rounded(0,.44,.03,1.86,.06,.44,.02,oak);s.rounded(0,.72,-.21,1.86,.4,.05,.02,oak,-.1);
  s.rounded(-.45,.49,.04,.5,.05,.38,.02,0x7a3428);s.rounded(.45,.49,.04,.5,.05,.38,.02,0x7a3428);
}
function altar(s){
  s.box(0,.46,0,3.1,.92,.7,oak);s.rounded(0,.95,0,3.26,.07,.8,.02,edge);
  for(const x of [-1,0,1])s.box(x,.48,.36,.86,.68,.02,0x5f3f2a);
  s.box(0,1.0,.02,2.9,.012,.6,0x8b3a28);
  for(const x of [-1.1,1.1]){s.cylinder(x,1.12,0,.1,.07,.24,teal);for(let i=0;i<9;i++){const a=i*2.4;s.box(x+Math.cos(a)*.07,1.36+(i%3)*.05,Math.sin(a)*.07,.012,.3,.012,0x56703f,Math.cos(a)*.3);s.oval(x+Math.cos(a)*.13,1.5+(i%3)*.06,Math.sin(a)*.13,.055,.04,.055,i%2?0xe5cc7a:0xd8d2be);}}
  s.lathe(0,1.0,.1,[[0,0],[.13,0],[.17,.06],[.19,.15],[.17,.16],[.14,.1],[0,.09]],0x9d7a3d);
  for(let i=0;i<3;i++)s.box(-.03+i*.03,1.22,.1,.005,.2,.005,0x8d3a26);
  for(const x of [-.55,.55]){s.cylinder(x,1.05,.12,.035,.05,.1,0x9d7a3d);s.cylinder(x,1.19,.12,.022,.022,.18,0xe8dfc4);}
}
function lampTower(s){
  s.box(0,.15,0,1.5,.3,.5,oak);s.box(0,1.36,-.12,1.46,2.12,.1,0x5b3423);
  for(const x of [-.75,.75])s.box(x,1.36,0,.06,2.2,.34,edge);s.box(0,2.47,0,1.62,.08,.42,edge);
  for(let r=0;r<7;r++){s.box(0,.42+r*.29,.03,1.42,.025,.2,edge);
    for(let i=0;i<7;i++){const x=-.6+i*.2;s.cylinder(x,.475+r*.29,.03,.05,.06,.08,0xa67c35);s.box(x,.46+r*.29,.105,.13,.055,.006,ivory);}}
}

function prayer(zone){
  addWing(zone,{
    id:'1f_prayer',name:'祈禱室',point:[7.3,1.7,11.65],parent:'1f_shop',rect:[.6,8.6,8.68,14.2],height:3.2,shared:['east'],dado:0x5b3a2a,floor:'floorTile',
    openings:[{axis:'z',at:8.79,center:12.2,width:1.5}],sign:{title:'祈禱室',width:1.35},
    tubes:[],lamps:[{x:2.0,z:11.4,color:0xffb765,power:15,reach:7.5,y:1.9},{x:6.6,z:11.4,color:0xffd9a2,power:6,reach:6}],
    furnish(wing){
      for(const x of [4.95,6.3])for(const z of [10.2,13.1])wing.put('prayer-pew',pew,x,z,-Math.PI/2,{name:'PrayerPew',scale:.85});
      wing.put('prayer-altar',altar,1.12,11.65,Math.PI/2,{name:'PrayerAltar'});
      wing.put('prayer-carpet',s=>{s.box(0,.006,0,1.15,.01,5.6,0x6e2c22);for(const x of [-.52,.52])s.box(x,.012,0,.05,.004,5.6,yellow);},4.7,11.65,Math.PI/2,{solid:false,name:'PrayerCarpet_floor'});
      wing.paper(printed(512,512,c=>{
        paint(c,512,512,'#2b1a12');const g=c.createRadialGradient?.(256,256,20,256,256,250);
        if(g?.addColorStop){g.addColorStop(0,'#ffdf9a');g.addColorStop(.55,'#b86c2c');g.addColorStop(1,'#2b1a12');c.fillStyle=g;c.fillRect(0,0,512,512);}
        c.strokeStyle='#f7dca0';c.lineWidth=5;for(let i=0;i<12;i++){c.save();c.translate(256,256);c.rotate(i*Math.PI/6);c.beginPath();c.ellipse(0,-120,34,104,0,0,Math.PI*2);c.stroke();c.restore();}
        c.beginPath();c.arc(256,256,226,0,Math.PI*2);c.stroke();say(c,'安',256,298,120,'#5c1f14','center','serif');
      }),1.7,1.7,.64,2.12,11.65,Math.PI/2,{glow:true,name:'PrayerWindow'});
      for(const x of [2.1,3.7])wing.put('prayer-lamps',lampTower,x,8.92,0,{name:'PrayerLampTower'});
      const flames=new THREE.InstancedMesh(new THREE.SphereGeometry(.026,8,6).scale(1,1.6,1),new THREE.MeshBasicMaterial({color:0xffc870}),98),matrix=new THREE.Matrix4();let n=0;
      for(const x of [2.1,3.7])for(let r=0;r<7;r++)for(let i=0;i<7;i++)if((i*5+r*3+(x>3?2:0))%6)flames.setMatrixAt(n++,matrix.makeTranslation(x-.6+i*.2,.55+r*.29,8.95));
      flames.count=n;flames.name='PrayerFlames';flames.computeBoundingSphere();wing.group.add(flames);
      const card=wing.paper(printed(256,176,c=>{paint(c,256,176,'#eadfc0');c.strokeStyle='#8a4a32';c.lineWidth=4;c.strokeRect(8,8,240,160);say(c,'姓名',128,52,28,'#8a4a32');c.strokeStyle='#a99a78';c.beginPath();c.moveTo(46,112);c.lineTo(210,112);c.stroke();}),.34,.235,3.7,.72,9.31,0,{pitch:-.18,name:'PrayerBlankCard',
        data:{id:'1F_BLANK_LAMP',type:'archive_document',label:'看看那盞沒有名字的平安燈',documentTitle:'祈禱室　／　平安燈',
          pages:['每盞燈前都貼著病人的名字和床號。只有這一盞，姓名欄是空的，燈卻一直亮著。','名條背面有一行很小的字：\n\n「不知道你叫什麼，先替你點著。等有人說出你的名字，再寫上去。」']}});
      card.renderOrder=2;
      wing.put('prayer-stand',s=>{s.box(0,.5,0,.5,1,.36,oak);s.box(0,1.05,.03,.6,.05,.46,edge);s.box(0,1.1,.03,.46,.04,.32,ivory);for(let i=0;i<7;i++)s.box(0,1.122,-.08+i*.035,.34,.002,.005,0x776a55);},7.9,9.1,-Math.PI/2,{name:'PrayerBook',
        data:{id:'1F_PRAYER_BOOK',type:'archive_document',label:'翻看祈禱室的留言簿',documentTitle:'祈禱室　／　留言簿',
          pages:['大多是家屬寫的：「請保佑四樓的媽媽」、「手術順利」、「謝謝夜班的護理師」。','有一頁只有一句，字寫得很用力：\n\n「門是我鎖的。求祢讓他有名字。」\n\n沒有署名。']}});
      wing.put('prayer-shoe',s=>{s.box(0,.36,0,1.0,.72,.3,oak);for(let r=0;r<3;r++)s.box(0,.14+r*.22,.03,.92,.02,.28,edge);for(let i=0;i<4;i++)for(const d of [-.045,.045])s.rounded(-.34+i*.22+d,.18+((i%2)*.22),.05,.07,.06,.2,.02,i===2?ivory:ink);},7.9,13.95,Math.PI,{name:'PrayerShoeRack'});
    }
  });
}

function rollingShelf(s){
  s.box(0,1.12,0,2.3,2.2,.82,0x5a7069);s.box(0,.05,0,2.36,.1,.88,ink);
  for(const side of [-1,1])for(let r=0;r<6;r++){
    s.box(0,.2+r*.35,side*.405,2.18,.022,.03,steel);
    for(let i=0;i<21;i++){const h=.22+((i*7+r*5)%5)*.014;if((i*11+r*7+(side>0?0:3))%17)s.box(-1.04+i*.104,.22+r*.35+h/2,side*.415,.09,h,.03,[ivory,0xc9b083,0xb9a27a,0x9fae9a,0xa45a3c][(i*3+r)%5]);}
  }
  s.ring(1.19,1.1,0,.19,.018,ink);s.box(1.17,1.1,0,.05,.36,.03,ink);s.box(1.17,1.1,0,.05,.03,.36,ink);s.box(1.165,1.75,0,.02,.22,.34,ivory);
}
function readingDesk(s){
  s.rounded(0,.75,0,2.1,.055,.95,.02,oak);for(const x of [-.95,.95])for(const z of [-.38,.38])s.box(x,.37,z,.07,.74,.07,ink);
  s.cylinder(.72,.79,-.2,.1,.12,.03,ink);s.cylinder(.72,.98,-.2,.012,.012,.38,edge);s.rounded(.64,1.17,-.1,.34,.07,.15,.03,teal);
  for(let i=0;i<4;i++)s.box(-.72,.795+i*.032,-.1+(i%2)*.02,.34,.03,.25,[ivory,0xc9b083,0x9fae9a,0xa45a3c][i],0,(i-1)*.08);
  s.box(.1,.785,.08,.66,.012,.44,0xcdbf98);s.box(-.07,.795,.08,.3,.008,.4,ivory);s.box(.27,.795,.08,.3,.008,.4,ivory);
  for(const x of [-.07,.27])for(let i=0;i<8;i++)s.box(x,.8,-.07+i*.042,.22,.002,.006,0x6d6250);
}
function woodChair(s){for(const x of [-.19,.19])for(const z of [-.18,.18])s.box(x,.22,z,.035,.44,.035,oak);s.rounded(0,.46,0,.46,.05,.44,.02,teal);for(const x of [-.19,.19])s.box(x,.7,-.2,.035,.5,.035,oak);s.rounded(0,.84,-.2,.44,.2,.03,.012,oak);}

function records(zone){
  addWing(zone,{
    id:'1f_records',name:'病歷室',point:[-15.6,1.7,-5.6],rect:[-22.4,-7.7,-14.2,-.7],height:3.2,shared:['east'],dado:0x47605a,
    openings:[{axis:'z',at:-14,center:-6.86,width:1.4}],sign:{title:'病歷室',subtitle:'',width:1.5},
    tubes:[[-16.2,-5.6],[-20.2,-5.6,true],[-20.2,-2.4,true]],lamps:[{x:-17.4,z:-5.4,color:0xe3ead6,power:15,reach:8.5},{x:-16.3,z:-2.35,color:0xffcf8d,power:3.4,reach:3.6,y:1.35}],
    furnish(wing){
      for(const z of [-6.95,-5.35,-3.3,-1.7])wing.put('records-shelf',rollingShelf,-20.35,z,0,{name:'RecordsShelf'});
      wing.put('records-rails',s=>{for(const x of [-.8,.8])s.box(x,.006,0,.05,.01,6.6,steel);},-20.35,-4.2,0,{solid:false,name:'RecordsRails_floor'});
      wing.put('records-desk',readingDesk,-16.4,-2.35,0,{name:'RecordsDesk'});wing.put('records-chair',woodChair,-16.35,-1.35,Math.PI,{name:'RecordsChair'});wing.put('records-chair',woodChair,-17.1,-3.35,.3,{name:'RecordsChair'});
      const index=wing.put('records-index',s=>{s.box(0,.62,0,1.35,1.24,.46,oak);for(let r=0;r<4;r++)for(let i=0;i<5;i++){s.box(-.53+i*.265,.2+r*.27,.235,.25,.25,.02,edge);s.box(-.53+i*.265,.24+r*.27,.25,.12,.06,.01,ivory);s.cylinder(-.53+i*.265,.15+r*.27,.26,.014,.014,.03,steel);}
        s.box(-.265,.2+3*.27,.42,.25,.22,.36,0x8b643f);for(let i=0;i<8;i++)s.box(-.265,1.03,.29+i*.036,.2,.18,.006,i===4?0xa45a3c:ivory);},-14.7,-3.6,-Math.PI/2,{name:'RecordsIndex',
        data:{id:'1F_RECORDS_INDEX',type:'archive_document',label:'翻看拉開的病歷索引卡',documentTitle:'病歷室　／　不詳者索引',
          pages:['這一格收的是沒有姓名的病歷。每張卡都有流水號，姓名欄一律寫「不詳」。\n\n紅色那張是 1998-ER-0217。後面的欄位只蓋了「已安置」。','抽屜內側貼著規定：\n\n「身分不詳者，須於夜班結束前由值班醫師具名補正。逾時未補，以『已安置』結案，不再查詢。」\n\n0217 那張，具名的格子是空的。']}});
      index.castShadow=true;
      wing.put('records-trolley',s=>{for(const y of [.3,.72])s.box(0,y,0,.86,.03,.44,steel);for(const x of [-.4,.4])for(const z of [-.19,.19]){s.box(x,.45,z,.025,.8,.025,steel);s.ring(x,.045,z,.035,.014,ink);}for(let i=0;i<8;i++)s.box(-.34+i*.095,.87,0,.08,.26,.32,[ivory,0xc9b083,0xa45a3c,0x9fae9a][i%4]);for(let i=0;i<5;i++)s.box(-.3+i*.12,.44,.02,.1,.24,.3,[0x9fae9a,ivory,0xc9b083][i%3]);},-17.6,-5.0,.35,{name:'RecordsTrolley'});
      wing.paper(printed(512,360,c=>{paint(c,512,360,'#e6ddc2');paint(c,512,78,'#1f4a43');say(c,'調　閱　須　知',256,54,42);['一、請填寫調閱人姓名','二、病歷不得攜出本室','三、姓名不詳者，夜班結束前補正'].forEach((t,i)=>say(c,t,30,146+i*74,31,'#2d3833','left'));}),1.35,.95,-16.4,1.75,-.74,Math.PI);
    }
  });
}

export function installLobbyWings(zone){shop(zone);prayer(zone);records(zone);}
