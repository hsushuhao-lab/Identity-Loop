import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const forest=0x25423d,black=0x172725,rim=0xb2925c,ivory=0xe9dbb8;
const symbols='123456789*0#';
const centres=Array.from(symbols,(_,i)=>[(i%3-1)*.045,.008+Math.floor(i/3)*.030]);

function housing(s){
  s.rounded(0,.009,0,.303,.018,.211,.007,black);
  s.rounded(0,.044,0,.32,.058,.23,.014,forest);
  s.rounded(0,.066,0,.319,.006,.227,.003,rim);
  s.rounded(0,.074,0,.317,.012,.225,.005,forest);
  for(const side of [-1,1]){
    s.rounded(.108*side,.094,-.055,.074,.036,.076,.009,black);
    for(const z of [-.095,-.017])s.rounded(.108*side,.107,z,.062,.041,.011,.005,forest);
  }
  s.rounded(0,.081,.052,.151,.006,.125,.003,black);
  for(const [x,z] of centres)s.rounded(x,.089,z,.039,.014,.025,.004,ivory);
  // Grille, inset service buttons, and brass frame for the amber line indicator.
  for(let i=0;i<8;i++){
    s.rounded(-.113,.0805,.013+i*.011,.052,.003,.006,.0015,0x111917);
    s.box(-.113,.082,.015+i*.011,.047,.001,.001,0x73877d);
  }
  for(let i=0;i<2;i++)s.rounded(.113,.085,.069+i*.025,.047,.013,.019,.004,i?0x964236:0xb4b195);
  s.rounded(.113,.082,.024,.048,.007,.033,.003,rim);
  for(const side of [-1,1])s.cylinder(.142*side,.081,.098,.003,.003,.003,rim);
}
function grip(s){
  s.rounded(0,0,0,.256,.042,.054,.018,black);
  s.rounded(0,.021,0,.16,.005,.033,.002,forest);
  for(const sign of [-1,1]){
    const x=.108*sign;
    s.lathe(x,0,0,[[0,-.048],[.035,-.048],[.042,-.045],[.043,-.039],[.04,-.021],[.036,.007],[.031,.02],[.024,.024],[0,.025]],black);
    s.ring(x,-.034,0,.041,.002,rim,Math.PI/2);
    s.ring(x,.018,0,.032,.0016,forest,Math.PI/2);
    for(let i=0;i<8;i++)s.cylinder(x+.016*Math.sin(i*.785),.025,.016*Math.cos(i*.785),.0024,.0024,.001,0x0a1313);
  }
}
let coil;
function cord(){
  if(coil)return coil;
  const p=[[-.139,.148,-.055],[-.176,.128,-.065],[-.19,.045,-.07],[-.19,.014,-.043]];
  for(let i=0;i<=120;i++)p.push([-.19+.009*Math.sin(i*Math.PI/4),.013+.009*Math.cos(i*Math.PI/4),-.037+i*.0012]);
  p.push([-.179,.017,.12],[-.166,.029,.096],[-.156,.046,.073]);
  const curve=new THREE.CatmullRomCurve3(p.map(v=>new THREE.Vector3(...v)));
  coil=new THREE.TubeGeometry(curve,200,.0034,6,false);
  coil.userData.sharedAsset=true;
  return coil;
}
function lettering(root,handset,extension){
  const sheet=document.createElement('canvas');
  sheet.width=384;sheet.height=416;
  const c=sheet.getContext('2d');
  c.fillStyle='#1e3531';c.textAlign='center';c.font='bold 60px sans-serif';
  for(let i=0;i<12;i++)c.fillText(symbols[i],64+i%3*128,61+Math.floor(i/3)*80);
  c.fillStyle='#c8b988';c.fillRect(0,320,384,96);
  c.fillStyle='#243c38';c.fillRect(5,325,374,86);
  c.fillStyle='#ffe8ae';c.font='bold 56px sans-serif';c.fillText('青嶺  '+extension,192,388,359);
  const map=new THREE.CanvasTexture(sheet);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const labels=centres.map(([x,z],i)=>{
    const tile=new THREE.PlaneGeometry(.035,.022),uv=tile.attributes.uv;
    for(let j=0;j<4;j++)uv.setXY(j,(i%3+uv.getX(j))/3,1-(Math.floor(i/3)+1-uv.getY(j))*80/416);
    return tile.rotateX(-Math.PI/2).translate(x,.0963,z);
  });
  const tag=new THREE.PlaneGeometry(.139,.034);
  const uv=tag.attributes.uv;
  for(let j=0;j<4;j++)uv.setY(j,uv.getY(j)*96/416);
  tag.rotateX(-Math.PI/2).translate(0,.024,0);
  const print=new THREE.Mesh(mergeGeometries(labels),new THREE.MeshBasicMaterial({map,transparent:true}));
  print.name='Exchange_Dial_'+extension;root.add(print);
  const badge=new THREE.Mesh(tag,print.material);
  badge.name='Exchange_ReceiverTag';handset.add(badge);
  for(const part of labels)part.dispose();
}

// The root sits on a desk. The story owns its interaction volume and ring state.
export function hospitalPhone(parent,extension,{height=0,handsetName='Exchange_Handset'}={}){
  const root=addModel(parent,'QinglingPhoneShell',housing);
  root.name='Qingling_Exchange';root.position.y=height;
  const handset=addModel(root,'QinglingPhoneGrip',grip);
  handset.name=handsetName;handset.position.set(0,.16,-.055);
  const cable=new THREE.Mesh(cord(),new THREE.MeshStandardMaterial({color:0x212824,roughness:.66}));
  cable.name='Exchange_Cord';root.add(cable);
  lettering(root,handset,extension);
  const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.012,.014,.009,20),
    new THREE.MeshStandardMaterial({color:0xb6581b,emissive:0xffab36,emissiveIntensity:0,roughness:.22}));
  lamp.name='Exchange_LineLamp';lamp.position.set(.113,.089,.024);root.add(lamp);
  return {root,handset,lamp};
}
