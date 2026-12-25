import * as THREE from 'three';
import {asset,solid} from '../art/ArtDetails.js';
import {getMaterials} from '../art/MaterialRegistry.js';
import {buildKnife} from '../art/KnifeStalker.js';
import {INKS,PRINT,gouges,paperGround,print,written} from '../art/PaperPaint.js';
import {QUOTED,stalkerSlips} from './EndingScript.js';
import {shiftRound} from './CaseNotes.js';

// What the other one has left on the floors: slips in the player's own hand, the
// chain with nothing on its end, two dark panes, and on the last night the things he
// scraped off, laid out in a row. Nothing here explains how to play.

// at: where the paper is. turn: how it lies or hangs. Each place keeps every slip up to tonight's.
export const SLIP_PLACES=Object.freeze({
  office:{zone:'first_campus_3f',at:[5.98,.822,6.28],turn:[-Math.PI/2,0,.22],label:'鏈子旁的紙條'},
  locker:{zone:'first_campus_4f',at:[-8.62,1.24,9.03],turn:[0,Math.PI,.05],label:'衣櫃裡的紙條'},
  bridge:{zone:'skybridge',at:[29.55,.008,1.0],turn:[-Math.PI/2,0,-.5],label:'長椅底下的紙條'},
  er:{zone:'first_campus_2f',at:[10.55,.74,2.31],turn:[-.14,Math.PI,.06],label:'候診椅背的紙條'},
  b2:{zone:'b2_archive',at:[.905,1.42,1.59],turn:[0,Math.PI,.04],label:'門框上的紙條'}
});
const PANES=Object.freeze({
  first_campus_2f:{at:[13,1.98,-9.235],turn:0,size:[1.2,.82]},
  first_campus_4f:{at:[-9.95,1.86,2.15],turn:0,size:[1.15,.95]}
});

function picture(doc,px,py,draw){
  const canvas=doc?.createElement?.('canvas'),c=canvas?.getContext?.('2d');if(!c)return null;
  canvas.width=px;canvas.height=py;draw(c,px,py);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;
}
const plane=(size,material)=>new THREE.Mesh(new THREE.PlaneGeometry(...size),material);

export class StalkerProps{
  constructor({doc=globalThis.document,identityManager=null}={}){this.doc=doc;this.manager=identityManager;this.group=null;this.zone=null;this.slips=[];}

  /** Puts up what belongs on this floor tonight. Safe to call again. */
  install(zone,zoneId){
    this.remove();
    if(!zone?.zoneGroup||!this.manager?.runSave)return;
    this.zone=zone;const group=this.group=new THREE.Group();group.name='StalkerProps';zone.zoneGroup.add(group);
    const pane=PANES[zoneId];if(pane)this.pane(group,pane);
    for(const [place,where] of Object.entries(SLIP_PLACES))if(where.zone===zoneId)this.slip(group,place,where);
    if(zoneId==='first_campus_3f')this.desk(group);
  }
  remove(){
    for(const slip of this.slips){const list=this.zone?.interactables,at=list?.indexOf(slip)??-1;if(at>=0)list.splice(at,1);}
    this.slips=[];
    this.group?.traverse(o=>{if(o.userData.own){o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();}});
    this.group?.removeFromParent();this.group=null;this.zone=null;
  }

  slip(group,place,{at,turn,label}){
    const lines=stalkerSlips(this.manager,place);if(!lines.length)return;
    lines.forEach((line,i)=>{
      const text=line.replace(/^「|」$/g,''),map=picture(this.doc,512,300,(c,W,H)=>{
        paperGround(c,W,H,i%2?'#e2d9bd':'#e8e2cd');
        const px=W*.075;let row=0;
        for(const part of text.match(/[^。]+。?/g)||[text])written(c,part,W*.06,H*(.26+row++*.21),px,{color:INKS.blue,limit:W*.88});
      });
      const sheet=plane([.17,.1],new THREE.MeshStandardMaterial({map,color:map?0xffffff:0xe8e2cd,roughness:.95,side:THREE.DoubleSide}));
      // A later slip covers a corner of the one before it.
      const lift=.0016*i,flat=Math.abs(turn[0]+Math.PI/2)<.4;
      sheet.position.set(at[0]+(flat?.05*i:.045*i*(turn[1]?-1:1)),at[1]+(flat?lift:-.055*i),at[2]+(flat?.035*i:lift*(Math.abs(turn[1])>1?-1:1)));
      sheet.rotation.set(turn[0],turn[1],turn[2]+(i%2?-.16:0));sheet.name='Stalker_Slip_'+place+'_'+i;sheet.userData.own=true;sheet.receiveShadow=true;group.add(sheet);
    });
    const hit=new THREE.Mesh(new THREE.BoxGeometry(.34,.24,.3),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    hit.position.set(...at);hit.userData={interactable:true,id:'STALKER_SLIP_'+place,type:'stalker_slip',label,place,own:true};
    group.add(hit);this.zone.interactables?.push(hit);this.slips.push(hit);
  }

  /** Beside the duty register: the chain, and on the fourth night what he has collected. */
  desk(group){
    const steel=new THREE.MeshStandardMaterial({color:0xa9adaa,metalness:.6,roughness:.36,emissive:0x2c3230,emissiveIntensity:.4});steel.name='Stalker/Chain';
    const ring=new THREE.TorusGeometry(.0085,.0021,6,12);
    const path=[[5.9,.824,6.08],[5.86,.824,6.3],[5.82,.824,6.55],[5.8,.822,6.77],[5.8,.7,6.8],[5.805,.52,6.8]].map(p=>new THREE.Vector3(...p)),curve=new THREE.CatmullRomCurve3(path);
    const links=44,mesh=new THREE.InstancedMesh(ring,steel,links),dummy=new THREE.Object3D(),ahead=new THREE.Vector3();
    for(let i=0;i<links;i++){
      curve.getPointAt(i/(links-1),dummy.position);curve.getTangentAt(i/(links-1),ahead);
      dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),ahead);dummy.rotateY(i%2?Math.PI/2:0);dummy.scale.set(1,1.5,1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    }
    mesh.name='Stalker_EmptyChain';mesh.userData.own=true;group.add(mesh);
    if(shiftRound(this.manager)<4)return;
    const {knife}=buildKnife();knife.position.set(6.92,.832,6.42);knife.rotation.set(Math.PI/2,0,1.35);knife.name='Stalker_LaidKnife';group.add(knife);
    const set=new THREE.Group();set.name='Stalker_Collected';set.position.set(6.62,.823,6.12);group.add(set);
    // Curls of paper, a corner of badge plastic, a small piece of the register: in a row.
    const crumb=new THREE.MeshStandardMaterial({color:0xe2dcc8,roughness:.95,side:THREE.DoubleSide});
    let seed=3;const next=()=>(seed=(seed*16807)%2147483647)/2147483647;
    for(let i=0;i<14;i++){const bit=plane([.006+next()*.012,.003],crumb);bit.position.set(-.09+next()*.05,.001+next()*.002,-.02+next()*.05);bit.rotation.set(-Math.PI/2+next()*.7,0,next()*6);set.add(bit);}
    const plastic=solid(set,new THREE.MeshStandardMaterial({color:0xd9d6c8,roughness:.32}),[0,.003,0],[.04,.0036,.017],.001);plastic.rotation.y=.3;
    const map=picture(this.doc,256,160,(c,W,H)=>{paperGround(c,W,H,'#e2dcc6');print(c,'02:14',W*.1,H*.6,H*.3,{font:PRINT});gouges(c,W*.45,H*.2,W*.5,H*.6,.9,{ground:'#d9d2ba',count:40});});
    const scrap=plane([.075,.045],new THREE.MeshStandardMaterial({map,roughness:.95,side:THREE.DoubleSide}));scrap.rotation.set(-Math.PI/2,0,-.12);scrap.position.set(.09,.002,.004);scrap.userData.own=true;set.add(scrap);
  }

  /** A window on the night: black glass that gives back the room. */
  pane(group,{at,turn,size:[w,h]}){
    const m=getMaterials(),frame=new THREE.Group();frame.position.set(...at);frame.rotation.y=turn;group.add(frame);
    solid(frame,m.metal,[0,h/2+.03,0],[w+.12,.06,.05]);solid(frame,m.metal,[0,-h/2-.03,.01],[w+.16,.06,.08]);
    for(const x of [-w/2-.03,w/2+.03])solid(frame,m.metal,[x,0,0],[.06,h+.06,.05]);
    const map=picture(this.doc,256,192,(c,W,H)=>{
      const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0b1518');g.addColorStop(.45,'#101f22');g.addColorStop(.5,'#1a2e30');g.addColorStop(.56,'#0e1b1e');g.addColorStop(1,'#070e10');c.fillStyle=g;c.fillRect(0,0,W,H);
    });
    const glass=plane([w,h],new THREE.MeshStandardMaterial({map,color:map?0xffffff:0x0d191c,roughness:.12,metalness:.1}));
    glass.position.z=.012;glass.name='Stalker_NightPane';glass.userData.own=true;frame.add(glass);
  }

  /** The B2 fire door seen from inside while he is on the other side of it. Returns {reveal,dispose}. */
  static glass(hinge,round,doc=globalThis.document){
    const holder=new THREE.Group();holder.position.set(.86,1.5,-.085);holder.rotation.y=Math.PI;hinge.add(holder);
    const w=.62,h=.78,own=[];
    const metal=getMaterials().metal;
    for(const [x,y,a,b] of [[0,h/2+.025,w+.1,.05],[0,-h/2-.025,w+.1,.05],[-w/2-.025,0,.05,h],[w/2+.025,0,.05,h]])solid(holder,metal,[x,y,0],[a,b,.03]);
    const night=picture(doc,496,624,(c,W,H)=>{
      const g=c.createRadialGradient(W*.5,H*.35,30,W*.5,H*.5,W*.95);g.addColorStop(0,'#253536');g.addColorStop(1,'#060b0b');c.fillStyle=g;c.fillRect(0,0,W,H);
      // His coat and the dark where his head is, close behind the wire.
      c.filter='blur(7px)';c.fillStyle='#b9b7a9';c.beginPath();c.moveTo(W*.1,H);c.quadraticCurveTo(W*.14,H*.48,W*.36,H*.42);c.lineTo(W*.64,H*.42);c.quadraticCurveTo(W*.88,H*.5,W*.92,H);c.fill();
      c.fillStyle='#0a0e0d';c.beginPath();c.ellipse(W*.5,H*.25,W*.13,H*.15,0,0,7);c.fill();c.filter='none';
      c.strokeStyle='#9fb0a930';c.lineWidth=2;for(let i=-H;i<W;i+=52){c.beginPath();c.moveTo(i,0);c.lineTo(i+H,H);c.stroke();c.beginPath();c.moveTo(i+H,0);c.lineTo(i,H);c.stroke();}
    });
    const back=plane([w,h],new THREE.MeshBasicMaterial({map:night,color:night?0xffffff:0x0a1010}));back.position.z=.004;holder.add(back);own.push(back);
    const paper=picture(doc,720,480,round===1?(c,W,H)=>{
      paperGround(c,W,H,'#d3dbe4');print(c,'夜班簿　底聯',W*.07,H*.17,H*.09,{color:INKS.carbon,weight:'700'});print(c,'17:00',W*.08,H*.42,H*.075,{color:INKS.carbon});
      written(c,'值班醫師',W*.3,H*.44,H*.15,{color:INKS.carbon});written(c,'值班醫師',W*.31,H*.7,H*.15,{color:INKS.carbon,weight:'700'});
    }:(c,W,H)=>{
      // The back of his badge: one short cut for each night, five to a bundle.
      c.fillStyle='#d5d2c4';c.fillRect(0,0,W,H);c.strokeStyle='#8f8c7f';c.lineWidth=14;c.strokeRect(7,7,W-14,H-14);
      c.strokeStyle='#5b594f';c.lineCap='round';
      for(let row=0;row<4;row++)for(let bundle=0;bundle<5;bundle++){
        if(row===3&&bundle>2)break;const x=W*(.1+bundle*.17),y=H*(.14+row*.2);
        for(let i=0;i<4;i++){c.lineWidth=5;c.beginPath();c.moveTo(x+i*18,y+(i%2)*3);c.lineTo(x+i*18-3,y+H*.12);c.stroke();}
        if(row<3||bundle<2){c.lineWidth=5;c.beginPath();c.moveTo(x-12,y+H*.1);c.lineTo(x+66,y+H*.02);c.stroke();}
      }
    });
    const size=round===1?[.4,.267]:[.3,.2],card=plane(size,new THREE.MeshBasicMaterial({map:paper,color:paper?0xdedede:0xd3dbe4,transparent:true,opacity:0}));
    card.position.set(.02,-.06,.012);card.rotation.z=.05;holder.add(card);own.push(card);
    const skin=new THREE.MeshBasicMaterial({color:0x7d6455,transparent:true,opacity:0}),tips=[];
    for(const [x,y] of [[-.12,.075],[-.04,.1],[.05,.1],[.13,.07],[-.1,-.16],[.16,-.14]]){const tip=new THREE.Mesh(new THREE.CircleGeometry(.0135,18),skin);tip.scale.y=1.25;tip.position.set(x*(round===1?1:.75)+.02,y*(round===1?1:.8)-.03,.0135);holder.add(tip);tips.push(tip);}
    own.push(tips[0]);
    return {
      reveal(t){card.material.opacity=t;skin.opacity=.85*t;card.scale.setScalar(1.06-.06*t);},
      dispose(){holder.removeFromParent();for(const mesh of [...own,...tips.slice(1)]){mesh.geometry.dispose();mesh.material.map?.dispose();mesh.material.dispose();}}
    };
  }
  /** The chair he sits on, where the floor has none. */
  seat({x,z,face},parent){
    const chair=asset(parent,'officeChair',[x,0,z],[1,1,1],face+Math.PI);
    return chair?{dispose:()=>chair.removeFromParent()}:null;
  }
  read(place){return stalkerSlips(this.manager,place).map(text=>({speaker:'紙條',text}));}
}
