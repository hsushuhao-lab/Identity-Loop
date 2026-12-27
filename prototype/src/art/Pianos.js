// Pianos.js - the grand before the guard's desk in the lobby and the upright beside the stage, under its sheet.
// At night, when nobody is near it, the upright sounds one note; whoever goes to look finds the lid open.
// What they are for is in story/FourHands.js.
import * as THREE from 'three';
import {applyMetricSurfaceUVs} from './MetricSurfaceUVs.js';
import {Fitted,aged,pen,written} from './FittedPieces.js';
import {PIANO_TEXT,PIANOS,TUNE} from '../story/FourHands.js';

export const PIANO_PLACES=Object.freeze({lobby:Object.freeze({x:-7.35,z:-4.05,yaw:Math.PI/2}),hall:Object.freeze({x:-16.2,z:-12.96,yaw:Math.PI})});
const BLACK=0x17130f,IVORY=0xe6dfc9,BRASS=0xb79a56,LINEN=0xd9d6ca;
/** Seven octaves and a bit, front edge at z. */
function keys(k,y,z,width=1.23){
  const n=52,w=width/n;
  for(let i=0;i<n;i++)k.box('plastic',-width/2+w*(i+.5),y,z,w*.92,.018,.150,IVORY,{r:.002});
  for(let i=0;i<n-1;i++)if([0,1,3,4,5].includes((i+5)%7))k.box('plastic',-width/2+w*(i+1),y+.015,z-.028,w*.52,.022,.094,BLACK,{r:.002});
}
const numbers=notes=>notes.map(n=>n===8?'i':String(n)).join('  ');
function page(top){
  return written(360,470,(c,w,h)=>{
    aged(c,w,h,'#c9bf9e');pen(c,'院 慶 四 手 聯 彈',w/2,56,30,'#2b2a26',{align:'center'});
    c.strokeStyle='rgba(43,42,38,.55)';c.lineWidth=2;for(let r=0;r<(top?1:2);r++)for(let i=0;i<5;i++){c.beginPath();c.moveTo(26,104+r*150+i*12);c.lineTo(w-26,104+r*150+i*12);c.stroke();}
    pen(c,numbers(top?TUNE.first:TUNE.second),w/2,212,36,'#1d1a17',{align:'center'});
    if(top){c.fillStyle='#2f231a';c.beginPath();c.moveTo(0,262);for(let i=0;i<=18;i++)c.lineTo(i*20,262+Math.sin(i*2.1)*11+(i%3)*5);c.lineTo(w,h);c.lineTo(0,h);c.fill();}
  });
}
function grand(zone){
  const {x,z,yaw}=PIANO_PLACES.lobby,k=new Fitted(zone,{name:'LobbyGrand',x,z,yaw});
  // Seen from above: straight on the left, the long bend on the right. The player sits at +z.
  const outline=grow=>{const s=new THREE.Shape(),a=.74+grow,f=-.62-grow,b=1.05+grow;s.moveTo(-a,f);s.lineTo(a,f);s.lineTo(a,-.02);s.bezierCurveTo(a,.40,.22+grow,.36,.12+grow,.72);s.bezierCurveTo(.06+grow,b,-.30,b,-a+.16,b);s.quadraticCurveTo(-a,b,-a,b-.18);s.closePath();return s;};
  const slab=(material,grow,y,h,color,tilt=0)=>{
    const g=new THREE.ExtrudeGeometry(outline(grow),{depth:h,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1,curveSegments:14});g.rotateX(-Math.PI/2);
    if(tilt){g.translate(.74+grow,0,0);g.rotateZ(tilt);g.translate(-.74-grow,0,0);}
    g.translate(0,y,0);k.add(material,applyMetricSurfaceUVs(g,k.m[material]),color);
  };
  slab('plastic',0,.70,.25,BLACK);slab('plastic',-.045,.952,.004,0x6d4a2a);
  for(let i=0;i<22;i++)k.box('steel',-.62+i*.052,.965,.05-.012*i,.003,.003,1.15-.034*i,0xb9b2a0,{r:.0005});
  k.box('plastic',-.04,.962,.12,.05,.012,1.0,BRASS,{ry:.12});
  slab('plastic',.012,.975,.018,BLACK,.62);
  k.rod('plastic',.60,1.22,-.10,.011,.011,.62,BLACK,{rz:-.42});
  k.box('plastic',0,.72,.72,1.48,.09,.26,BLACK);for(const d of [-1,1])k.box('plastic',d*.685,.79,.70,.11,.10,.24,BLACK);
  keys(k,.776,.755);k.box('plastic',0,.84,.655,1.26,.10,.02,BLACK,{rx:-.12});
  k.box('plastic',0,1.09,.36,.66,.24,.016,BLACK,{rx:-.22});k.box('plastic',0,.985,.40,.66,.016,.05,BLACK);
  for(const [lx,lz] of [[-.60,.44],[.60,.44],[-.36,-.80]]){k.rod('plastic',lx,.37,lz,.052,.036,.66,BLACK);k.rod('plastic',lx,.045,lz,.03,.03,.05,BRASS);}
  k.box('plastic',0,.38,.30,.10,.58,.05,BLACK);for(const d of [-.05,0,.05])k.box('plastic',d,.075,.39,.022,.012,.12,BRASS);
  k.sheet(page(true),.225,.294,0,1.11,.379,0,{pitch:-.22,name:'LobbyGrand_Page'});
  k.sheet(written(360,90,(c,w,h)=>{c.fillStyle='#a88b4a';c.fillRect(0,0,w,h);pen(c,'院慶紀念　夜班全體同仁合送',w/2,56,25,'#2d2413',{align:'center'});}),.22,.055,.44,.90,.668,0,{pitch:-.12,name:'LobbyGrand_Plate'});
  // The stool, pushed back a little.
  k.box('walnut',.06,.47,1.22,.74,.07,.34,0xffffff,{r:.02});k.box('cloth',.06,.515,1.22,.70,.045,.31,0x5a2f2b,{r:.02});for(const a of [-.31,.43])for(const b of [1.09,1.35])k.box('walnut',a,.22,b,.045,.44,.045);
  k.block(-.80,-1.10,.80,.88,1.25);k.block(-.33,1.04,.45,1.40,.54);k.done();
  touchOf(zone,k.group,PIANOS.lobby.id,'lobby',[1.5,.5,.5],[0,.86,.70]);
}
function touchOf(zone,parent,id,which,[w,h,d],[x,y,z]){
  const hit=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({visible:false}));hit.name=id;hit.position.set(x,y,z);parent.add(hit);
  hit.userData={interactable:true,type:'piano',id,which,label:PIANO_TEXT[which].label};zone.interactables.push(hit);return hit;
}
function upright(zone){
  const {x,z,yaw}=PIANO_PLACES.hall,k=new Fitted(zone,{name:'HallUpright',x,z,yaw}),wood=0x9a7a62;
  k.box('walnut',0,.64,-.02,1.42,1.18,.40,wood);k.box('walnut',0,1.24,0,1.48,.035,.46,wood);k.box('walnut',0,.655,.27,1.42,.09,.26,wood);
  for(const d of [-1,1]){k.box('walnut',d*.665,.76,.27,.09,.13,.25,wood);k.box('walnut',d*.64,.32,.35,.07,.60,.07,wood);}
  k.box('walnut',0,.05,.02,1.44,.10,.46,wood);for(const d of [-.06,.06])k.box('plastic',d,.09,.27,.026,.012,.12,BRASS);
  keys(k,.712,.312,1.20);
  // The sheet over it: down the back, across the top, in folds in front, a corner thrown back.
  k.drape((u,v)=>{
    const s=(u*2-1)*(.74+.36),side=Math.max(0,Math.abs(s)-.75),wx=Math.sign(s)*Math.min(Math.abs(s),.755+side*.05),fold=Math.sin(u*37+Math.sin(u*7)*2)*.020+Math.sin(u*13+1)*.022,lift=Math.max(0,u-.70)/.30;
    const len=v*1.52;let y,zz;
    if(len<.42){y=.84+len;zz=-.245;}else if(len<.92){y=1.262+.004*Math.sin(u*9);zz=-.245+(len-.42);}else{const f=(len-.92)*(1-.62*lift*lift);y=1.262-f*(1+.07*Math.sin(u*19)+.05*Math.sin(u*43));zz=.262+Math.min(.035,f*.24)+fold*Math.min(1,f*3);}
    return [wx+(side?Math.sign(s)*(.012+.010*Math.sin(v*23)):0),y-side*1.0,zz];
  },LINEN,64,48);
  k.sheet(page(false),.21,.274,.40,.742,.30,0,{pitch:-1.42,roll:.16,name:'HallUpright_Page'});
  k.block(-.76,-.26,.76,.42,1.26);k.done();
  // Closed until the first note has been heard.
  const lid=new THREE.Mesh(new THREE.BoxGeometry(1.24,.022,.17),k.m.walnut);lid.name='HallUpright_Lid';lid.position.set(0,.735,.305);lid.castShadow=true;k.group.add(lid);
  const hit=touchOf(zone,k.group,PIANOS.hall.id,'hall',[1.5,.9,.62],[0,.85,.12]);
  const point=k.group.localToWorld(new THREE.Vector3(0,.8,.3));let wait=26,open=false;
  const lift=()=>{if(open)return;open=true;lid.position.set(0,.84,.205);lid.rotation.x=-1.45;};
  zone.hallPiano={point,lift,get open(){return open;},label:text=>{hit.userData.label=text;}};
  /** One note, now and then, from the far end of the floor. Nobody sits there. */
  zone.pianoNight=(dt,{position,quiet,sound})=>{
    if(!quiet)return false;const far=Math.hypot(position.x-point.x,position.z-point.z);if(far<7||far>40)return false;
    if((wait-=dt)>0)return false;wait=80+(Math.abs(Math.sin(position.x*7+position.z*3))*60);lift();sound?.playPianoNote?.(5,{point,level:.8});return true;
  };
}
export function installPianos(zone,zoneId){
  if(!zone?.zoneGroup||!zone.interactables)return;
  if(zoneId===PIANOS.lobby.zone)grand(zone);
  if(zoneId===PIANOS.hall.zone)upright(zone);
}
