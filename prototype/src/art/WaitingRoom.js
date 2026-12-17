import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {printed,face} from './LiftLanding.js';

export function vendingMachine(root,zone,id){
  addModel(root,'NightDrinks',s=>{
    const blue=0x1c555b,cream=0xffefce;
    s.rounded(0,1.03,0,1.3,2,.74,.045,blue);
    s.box(0,.06,0,1.24,.12,.62,0x263230);
    s.rounded(0,1.48,.335,1.21,.98,.117,.032,cream);
    s.box(0,1.39,.40,1.13,.75,.019,0xc0c9b6);
    for(let j=0;j<3;j++){
      const y=1.097+j*.244;
      s.box(0,y-.037,.43,1.14,.066,.102,0x427775);
      for(let i=0;i<8;i++){
        const x=(i-3.5)*.141;
        const tint=[0xcb4636,0xffba49,0x569575,0x588fa8,0x944232,0xe88449][(i+j*2)%6];
        s.cylinder(x,y+.089,.435,.051,.051,.164,tint);
        s.cylinder(x,y+.075,.435,.052,.052,.043,cream);
        s.cylinder(x,y+.17,.435,.048,.051,.012,0xe4dcc4);
        s.oval(x,y-.034,.487,.031,.011,.009,0x82ffc8);
      }
    }
    s.rounded(.375,.734,.39,.36,.42,.06,.025,0x2a2f30);
    s.box(.375,.85,.427,.29,.076,.03,0x8abd8a);
    s.box(.375,.72,.427,.18,.013,.033,0xaba583);
    s.ring(.38,.613,.426,.042,.014,0xc5814a);
    s.rounded(-.135,.37,.376,.78,.25,.06,.029,0x132122);
    s.rounded(-.135,.41,.418,.72,.133,.023,.01,0x4b6560);
    for(let i=0;i<8;i++)s.box(.49,.2+i*.028,.375,.177,.01,.012,0x163535);
  });
  face(root,printed(768,128,c=>{
    c.fillStyle='#f8e7b3';c.fillRect(0,0,768,128);
    c.fillStyle='#165257';c.font='bold 62px serif';c.fillText('青 嶺 茶 房',34,84);
    c.fillStyle='#a84232';c.font='bold 37px sans-serif';c.fillText('冷 飲　／　２０ 元',425,80);
  }),1.11,.18,0,1.87,.401);
  const glass=new THREE.Mesh(new THREE.BoxGeometry(1.14,.74,.012),
    new THREE.MeshBasicMaterial({color:0xccfff9,transparent:true,opacity:.13,depthWrite:false}));
  glass.position.set(0,1.39,.497);root.add(glass);
  if(id==='second_campus_2f'){
    addModel(root,'VendingSlip',s=>s.box(-.08,.306,.454,.143,.008,.11,0xf7e5b4));
    root.userData={interactable:true,id:'GALLERY_VENDING_SLIP',type:'archive_document',
      label:'抽出取物口的紙條',documentTitle:'販賣機　／　找零明細',
      pages:['02:17　麥茶　兩罐　40 元\n投入　20 元　　找零　20 元\n\n有一罐還卡在裡面。拉環上套著一圈細白線。','背後有警衛的筆跡。\n「我在監控室把兩點十七分那段倒回去看了三次。每倒一次，畫裡的長椅就多坐一個人。」']};
    zone.interactables.push(root);
  }
}

// Woven basket, easel, paper streamers and clusters of small paper flowers.
export function openingBasket(root){
  addModel(root,'OpeningBasket',s=>{
    for(const a of [-1,1])s.box(a*.173,.465,0,.05,.96,.08,0x765034,a*.25);
    s.box(0,.47,0,.452,.042,.077,0xa87b46);
    s.box(0,1.51,-.053,.032,.91,.032,0xa87b46);
    s.lathe(0,.82,0,[[.19,0],[.34,.25],[.34,.31],[.317,.31]],0xac7544);
    for(let i=0;i<7;i++)s.ring(0,.84+i*.043,0,.206+i*.023,.015,0xd6ac6a,Math.PI/2);
    for(let i=0;i<23;i++){
      const a=i*2.4,r=.39*Math.sqrt(i/23),x=Math.cos(a)*r,y=1.46+.31*Math.sin(a)*r/.39;
      s.oval(x,y,-.056,.115,.119,.089,i%2?0x367751:0x59884a);
      const color=[0xda4350,0xffb58f,0xffdd9a,0xd27783][i%4];
      for(let j=0;j<6;j++)s.oval(x+.057*Math.sin(j*1.047),y+.057*Math.cos(j*1.047),.061,.042,.046,.041,color);
      s.oval(x,y,.1,.042,.041,.025,0xf8c347);
    }
    for(const side of [-1,1]){
      s.box(side*.134,.769,.31,.098,.56,.019,0xb42130,.29*side);
      s.oval(side*.094,1.038,.33,.106,.068,.043,0xcb3232);
    }
  });
  face(root,printed(512,180,c=>{
    c.fillStyle='#ffe8cc';c.fillRect(0,0,512,180);c.fillStyle='#a81b2b';c.textAlign='center';
    c.font='bold 64px serif';c.fillText('恭賀　院慶',256,84);c.font='bold 38px serif';c.fillText('志工服務隊　敬賀',256,145);
  }),.68,.24,0,1.96,.07);
}
