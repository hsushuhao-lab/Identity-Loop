// AwakePieces.js - what the errands of the night lie on, hang from or stand beside (story/AwakeHouse.js), and the one who is one
// too many with the list he is not on (story/OneTooMany.js). Everything here follows the shift that is being played: what has
// been picked up is gone, what was brought is there, and nobody comes or goes while he can be seen.
import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {addCrew} from './Crew.js';
import {written,pen} from './FittedPieces.js';
import {sideTable} from './DialysisUnit.js';
import {thingLabel,THINGS} from '../story/AwakeHouse.js';
import {boardLines,EXTRA,EXTRA_TEXT,extraNow} from '../story/OneTooMany.js';

const P=Math.PI,H=P/2;
const EVERY=.4;
/** A gauze somebody has walked on: folds, the thread by which it is counted, and half a sole. */
const gauze=s=>{
  s.of('cloth');s.block(0,.006,0,.25,.010,.22,.005,0xefefe6,0,.1);s.block(.018,.013,-.012,.18,.008,.15,.004,0xf6f6ee,.02,-.16);s.block(-.062,.017,.050,.07,.010,.06,.005,0xd2d3c6,0,.5);
  s.of('plain');s.box(-.092,.0135,-.01,.008,.0030,.20,0x2f5f9c,0,.1);s.box(.090,.012,.03,.0045,.0022,.10,0x2f5f9c,0,-.2);
  for(let i=0;i<5;i++)s.box(.034,.0178,-.052+i*.019,.060-.006*Math.abs(i-2),.0012,.009,0x8f8a7c,0,-.16);s.of();
};
/** A glass bottle of strawberry milk with its lid, a straw and a slip of paper round it. */
const milk=s=>{
  s.of('plain');s.lathe(0,0,0,[[0,.002],[.031,.002],[.033,.012],[.033,.098],[.022,.126],[.020,.142]],0xd99aa4,undefined,20);s.of('paper');s.cylinder(0,.056,0,.0338,.0338,.044,0xefe9d6,0,0,20);
  s.of('metal');s.cylinder(0,.146,0,.0225,.0225,.012,0xb04a4a,0,0,18);s.of('plain');s.box(0,.060,.0345,.030,.004,.001,0x7a3a42);s.box(0,.050,.0345,.022,.003,.001,0x7a3a42);s.tube([[.010,.146,0],[.014,.200,0],[.034,.214,0]],.0028,0xe9e4d4,6);s.of();
};
/** The card at the foot of 504A: the half with the first name has been cut away. whole: it is back. */
const bedCard=whole=>written(420,260,(c,w,h)=>{
  c.fillStyle='#e4dcc4';c.fillRect(0,0,w,h);c.fillStyle='#3c5a50';c.fillRect(0,0,w,58);pen(c,'504A',20,43,38,'#ece4c6');pen(c,'軟食・重聽',w-20,42,26,'#ece4c6',{align:'right'});
  pen(c,'姓名',22,120,28,'#5a5344');pen(c,'許',110,190,92,'#2b2a26');
  if(whole){c.fillStyle='#efe8d2';c.save();c.translate(212,104);c.rotate(.012);c.fillRect(0,0,188,112);pen(c,'阿福',4,86,88,'#2b2a26');c.restore();c.strokeStyle='#8f8872';c.lineWidth=2;c.beginPath();c.moveTo(212,100);c.lineTo(210,220);c.stroke();}
  else{c.fillStyle='#1b1e1c';c.fillRect(212,98,208,128);}
});
const listSheet=identity=>written(520,700,(c,w,h)=>{
  const [title,...rows]=boardLines(identity),count=rows.pop();c.fillStyle='#dcd3b8';c.fillRect(0,0,w,h);c.fillStyle='#35473f';c.fillRect(0,0,w,96);pen(c,title,28,66,46,'#efe6cb');
  rows.forEach((row,i)=>{const y=176+i*84;pen(c,row,34,y,46,'#2c332d');c.strokeStyle='rgba(60,60,48,.45)';c.lineWidth=2;c.beginPath();c.moveTo(28,y+20);c.lineTo(w-28,y+20);c.stroke();});
  pen(c,count,w-40,h-60,62,'#8d3b30',{align:'right'});
});
/** Where the list hangs and where he stands who is not on it: x, z, yaw of either. He is dressed like the others there. */
export const PLACE=Object.freeze({
  ZHANG:{board:[88.665,-1.55,H],stands:[90.0,-6.55,P],model:'crewm',tint:0x7e8688},
  LI:{board:[-5.475,-4.25,-H],stands:[-20.75,-7.55,-H],model:'crewm',tint:0x3f8078},
  ZHOU:{board:[.385,13.75,H],stands:[1.55,14.95,-H],model:'crewm',tint:0xb9bdb6},
  CHEN:{board:[-10.05,-14.68,P],stands:[-6.35,-17.0,H],model:'crewf',tint:0x3f8078}
});

function box(zone,id,data,w,h,d,x,y,z){
  const hit=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
  hit.name='Awake_'+id;hit.position.set(x,y,z);hit.userData={interactable:true,id:'AWAKE_'+id.toUpperCase(),type:'awake_thing',...data};zone.zoneGroup.add(hit);zone.interactables.push(hit);return hit;
}
const model=(zone,kind,build,x,y,z,yaw=0)=>{const m=addModel(zone.zoneGroup,'awake-'+kind,build);m.name='Awake_'+kind;m.position.set(x,y,z);m.rotation.y=yaw;m.castShadow=false;return m;};
function sheet(zone,name,w,h,x,y,z,yaw){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({roughness:.86}));m.name=name;m.position.set(x,y,z);m.rotation.y=yaw;zone.zoneGroup.add(m);return m;
}
/** What lies about on this floor: [show(run)]. run: the shift, or null when nobody plays one. */
const LYING={
  first_campus_5f(zone){
    const it=model(zone,'gauze',gauze,20.35,.004,-12.55,.5),near=box(zone,'gauze',{thing:'gauze',label:THINGS.gauze.label},.42,.30,.42,20.35,.15,-12.55);
    model(zone,'side-table',sideTable,-12.74,0,-4.79);const bottle=model(zone,'milk',milk,-12.68,.549,-4.70,.4),table=box(zone,'milk',{thing:'milk',label:THINGS.milk.with},.44,.34,.44,-12.74,.62,-4.79);
    return run=>{const got=!!run?.evidence?.['awake:gauze-found'],brought=!!run?.evidence?.['awake:milk-done'];
      it.visible=!got;near.userData.interactable=!got;bottle.visible=brought;table.userData.interactable=!!run?.evidence?.['awake:milk-asked']&&!brought;};
  },
  second_campus_5f(zone){
    const card=sheet(zone,'Awake_Tag504',.44,.272,65.03,.80,-19.535,0),cut=bedCard(false),whole=bedCard(true);card.userData={interactable:true,id:'AWAKE_TAG504',type:'awake_thing',thing:'tag504',label:THINGS.tag504.label};zone.interactables.push(card);
    return run=>{const back=!!run?.evidence?.['awake:strip-done'];card.material.map=back?whole:cut;card.material.needsUpdate=!card.userData.drawn;card.userData.drawn=true;card.userData.label=thingLabel('tag504',run);card.userData.interactable=!back;};
  }
};

export function awakePieces(zone,zoneId,room){
  const show=LYING[zoneId]?.(zone)||null,story={extra:null,board:null,hinted:false};let wait=0,first=true;show?.(null);comings(null,false);
  function extra(manager){
    const identity=manager?.currentIdentity,here=EXTRA[identity]?.zone===zoneId?EXTRA[identity]:null,place=PLACE[identity];
    if(here&&!story.board){
      const [x,z,yaw]=place.board,list=sheet(zone,'Awake_List',.62,.835,x,1.60,z,yaw);list.material.map=listSheet(identity);list.userData={interactable:true,id:'AWAKE_LIST',type:'awake_thing',thing:'extra-board',identity,label:EXTRA_TEXT.board};zone.interactables.push(list);story.board=list;
    }
    const wanted=!!here&&!!extraNow(manager);
    if(wanted&&!story.extra){
      const [x,z,yaw]=place.stands;story.extra=addCrew(zone,{id:'extra',model:place.model,x,z,yaw,pose:'stand',tint:place.tint,voice:'extra',label:EXTRA_TEXT.label},room(x,z));zone.crew.folk.push(story.extra);
    }
    if(story.extra&&!wanted&&!story.extra.gone)story.dismiss();
  }
  /** He is gone, and one can walk where he stood. */
  story.dismiss=()=>{
    const one=story.extra;if(!one)return;one.gone=true;one.root.visible=false;
    one.root.traverse(o=>{if(o.userData?.interactable)o.userData.interactable=false;});const at=zone.colliders.indexOf(one.body);if(at>=0)zone.colliders.splice(at,1);
  };
  story.refresh=manager=>{const run=manager?.runSave||null;show?.(run);if(manager)extra(manager);comings(run,true);};
  /** Whoever went to where he was needed: he is here from now on, or no longer. Never before one's eyes. */
  function comings(run,seen){
    for(const one of zone.crew.folk){
      const {from,until}=one.who;if(!from&&!until)continue;
      const here=(!from||!!run?.evidence?.['awake:'+from])&&!(until&&run?.evidence?.['awake:'+until]);if(here===!one.gone)continue;
      if(seen&&(!one.wing||one.wing.group.visible!==false))continue;
      one.gone=!here;one.root.visible=here;one.root.traverse(o=>{if(o.userData?.type)o.userData.interactable=here;});
      if(one.body){const at=zone.colliders.indexOf(one.body);if(here&&at<0)zone.colliders.push(one.body);else if(!here&&at>=0)zone.colliders.splice(at,1);}
    }
  }
  story.tick=(dt,{manager=null,eye,ui,quiet}={})=>{
    if((wait-=dt)>0)return;wait=EVERY;const run=manager?.runSave||null;show?.(run);if(manager)extra(manager);comings(run,!first);first=false;
    // Somebody counts, once, when one has come in.
    const one=story.extra;if(one&&!one.gone&&!story.hinted&&quiet&&eye&&(one.wing?eye.x>one.wing.rect[0]&&eye.x<one.wing.rect[2]&&eye.z>one.wing.rect[1]&&eye.z<one.wing.rect[3]:false)){story.hinted=true;ui?.showSubtitle?.('內心',EXTRA_TEXT.hint.replaceAll('{數}',EXTRA[manager.currentIdentity].found),5200);}
  };
  return story;
}
