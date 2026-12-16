import * as T from 'three';
import {addModel} from './NightFurnishings.js';

const iron=0x343e3c,paper=0xdbccab,brass=0xae8455,ink=0x81362e;
function register(zone,object,door,id,label,travel){
  object.userData={interactable:true,type:'night_cabinet',id:'cabinet:'+id,label:'推開'+label};
  zone.interactables.push(object);
  (zone.nightCabinets??=[]).push({object,door,label,travel,open:false});
}

// Both leaves stay within the footprint, even if the player stands against the pull.
export function wardrobe(zone,parent,id,label,position,scale,yaw){
  const root=new T.Group();
  root.name='Wardrobe_'+id;root.position.set(...position);root.scale.set(...scale);root.rotation.y=yaw;parent.add(root);
  const paint=id==='east'?0x806047:id==='er'?0x638380:0x747e71;
  addModel(root,'wardrobe-'+id,s=>{
    s.box(0,.925,-.21,.9,1.79,.04,iron);
    for(const sign of [-1,1])s.box(sign*.43,.925,.002,.04,1.79,.45,paint);
    for(const y of [.055,.61,1.12,1.55,1.8])s.box(0,y,0,.83,.04,.41,paint);
    for(const y of [.085,1.773])s.box(0,y,.228,.83,.015,.052,iron);
    s.box(-.204,.93,.212,.405,1.65,.02,paint);
    for(let i=0;i<4;i++){
      s.rounded(.2,.661+i*.062,.012,.33,.062,.28,.023,i%2?paper:0x99a9a0);
      s.box(.2,.66+i*.062,.152,.29,.005,.004,0x617670);
    }
    for(let i=0;i<5;i++){
      const x=.047+i*.069;
      s.box(x,1.3,.018,.065,.32,.27,i===2?ink:0x8d7758);
      s.box(x,1.335,.155,.049,.105,.006,paper);
      s.box(x,1.345,.159,.029,.008,.002,iron);
    }
    s.rounded(.188,.205,.002,.325,.26,.31,.015,0x635346);
    s.box(.188,.341,0,.335,.028,.316,brass);
    s.box(.19,.367,.08,.276,.024,.126,paper);
    s.box(.19,.369,.148,.043,.018,.011,ink);
  });
  const door=addModel(root,'wardrobe-slider-'+id,s=>{
    s.rounded(.204,.93,.243,.405,1.65,.029,.008,paint);
    for(let i=0;i<5;i++)s.box(.2,1.59-i*.031,.259,.218,.011,.006,iron);
    s.box(.19,1.306,.26,.195,.106,.01,brass);
    s.box(.19,1.306,.267,.169,.081,.006,paper);
    for(let i=0;i<3;i++)s.box(.185,1.326-i*.02,.271,.122-.02*i,.006,.003,iron);
    for(const y of [.86,1.02])s.box(.349,y,.275,.025,.027,.05,iron);
    s.rounded(.349,.94,.306,.022,.185,.025,.007,brass);
  });
  register(zone,root,door,id,label,.403);
  return root;
}

export function archiveSlide(zone,shelf,id){
  // Existing readable files start on the second shelf.
  const door=addModel(shelf,'archive-slide',s=>{
    s.box(.334,.351,.218,.663,.375,.026,0x6b4431);
    s.box(.334,.351,.233,.573,.293,.014,0x573528);
    s.box(.56,.35,.254,.105,.039,.037,brass);
    s.box(.198,.365,.242,.196,.096,.008,paper);
    for(let i=0;i<4;i++)s.box(.14+i*.038,.36,.248,.013,.057,.005,ink);
  });
  register(zone,door,door,id,'文史書櫃下層・'+id,.665);
}
export function toggleCabinet(zone,item){
  const cabinet=zone.nightCabinets.find(c=>c.object.userData.id===item.id);
  cabinet.open=!cabinet.open;
  // A new descriptor also refreshes the prompt if the reticle never moved.
  cabinet.object.userData={...item,label:(cabinet.open?'關上':'推開')+cabinet.label};
  return cabinet.open;
}
export function animateCabinets(zone,dt){
  for(const c of zone?.nightCabinets||[]){
    const p=c.door.position;
    p.x=T.MathUtils.damp(p.x,c.open?-c.travel:0,10,dt);
  }
}
