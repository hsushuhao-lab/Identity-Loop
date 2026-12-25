import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {printed,face} from './LiftLanding.js';
import {standingBasket} from './Greenery.js';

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
}

// A standing basket of flowers with its card (Greenery.js).
export function openingBasket(root,seed=0){
  addModel(root,'OpeningBasket-'+seed%2,s=>standingBasket(s,seed%2));
  face(root,printed(512,180,c=>{
    c.fillStyle='#ffe8cc';c.fillRect(0,0,512,180);c.fillStyle='#a81b2b';c.textAlign='center';
    c.font='bold 64px serif';c.fillText('志工服務隊',256,112);
  }),.42,.148,0,1.075,.245);
}
