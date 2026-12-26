// 小滿 is never sprung on anybody. Two small hands on a pane and a tapping come first; she is there
// only for the one who goes up to them and looks. On the real floors, against the real glass.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{GlassInvitation,INVITE,panesOf}=await import('../src/art/GlassInvitation.js');
const {SCARE_CATALOG}=await import('../src/art/ScareLibrary.js'),{NightScareDirector}=await import('../src/art/NightScareDirector.js');
assert(!SCARE_CATALOG.some(e=>e.id==='xiaoman_glass'),'she is not drawn at random');
const DT=1/20,scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(68,1.6,.1,200),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c);
const seeded=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/0x1_0000_0000;};
const look=(x,y,z)=>{camera.position.copy(c.position);camera.lookAt(x,y,z);camera.updateMatrixWorld(true);};
const FLOORS=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f'],with_=[];
for(const zoneId of FLOORS){
  const zone=router.loadZone(zoneId);for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);scene.updateMatrixWorld(true);c.position.y=1.7;c.speed=0;
  const panes=panesOf(zone,c);if(!panes.length)continue;
  for(const q of panes){assert(!c.checkCollision(q.front.x,q.front.z),zoneId);assert(Math.abs(q.normal.length()-1)<1e-6);}
  const taps=[],env={zone,zoneId,controller:c,camera,audio:{playGlassTaps:(pan,beats)=>taps.push([pan,beats])}},make=()=>{const g=new GlassInvitation({random:seeded(zoneId.length)});g.wait=0;return g;};
  // From somewhere within reach the prints go up on a pane.
  let g=null,mark=null;
  for(const q of panes){for(const [dx,dz] of [[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const x=q.front.x+q.normal.x*5+dx,z=q.front.z+q.normal.z*5+dz;if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)continue;c.teleport(x,1.7,z);look(x-q.normal.x,1.7,z-q.normal.z);g=make();g.update(DT,env);if(g.mark){mark=g.mark;break;}}if(mark)break;}
  if(!mark)continue;with_.push(zoneId);const start={x:c.position.x,z:c.position.z};
  assert(Math.hypot(mark.at.x-start.x,mark.at.z-start.z)>3,'they do not appear under the player\'s nose');assert(mark.at.y>1.0&&mark.at.y<1.3,'at the height of a child');assert(mark.mesh.parent===zone.zoneGroup);
  // Whoever stands off, or passes with his back to them, is left alone for ever.
  look(start.x+(start.x-mark.at.x),1.7,start.z+(start.z-mark.at.z));for(let t=0;t<INVITE.stay+4;t+=DT)assert(!g.update(DT,env),zoneId+': she comes unasked');
  assert(!g.mark,'the prints dry');assert(taps.length<=INVITE.taps);assert.equal(g.visits,0);assert(!zone.zoneGroup.getObjectByName('Glass_SmallHands'));
  // Whoever goes up to them and looks: only then, and not at once.
  g=make();for(let n=0;n<40&&!g.mark;n++){g.wait=0;g.update(DT,env);}if(!g.mark)continue;const m=g.mark;
  c.teleport(m.at.x+m.normal.x*1.2,1.7,m.at.z+m.normal.z*1.2);look(m.at.x+m.normal.x*4,1.7,m.at.z+m.normal.z*4);for(let t=0;t<6;t+=DT)assert(!g.update(DT,env),'with his back to it');assert(g.beckoning,'nothing else may start now');
  look(m.at.x,m.at.y,m.at.z);let t=0,came=false;for(;t<3&&!came;t+=DT)came=g.update(DT,env);assert(came,zoneId+': he looks and nobody comes');assert(t>=INVITE.look-.1,'too sudden');
  assert(!zone.zoneGroup.getObjectByName('Glass_SmallHands'),'the prints are gone with her');assert.equal(g.visits,1);
  // Not again on this floor, and no third time anywhere.
  for(let k=0;k<20*400;k++)g.update(DT,env);assert.equal(g.mark,null);g.floors.clear();g.visits=INVITE.most;g.wait=0;g.update(DT,env);assert.equal(g.mark,null);
}
assert(with_.length>=6,'glass on '+with_);
assert(INVITE.again>=200&&INVITE.most<=2&&INVITE.first>=60);
// In the director: an hour of walking about without going up to any glass never brings her.
{
  const zone=router.loadZone('first_campus_8f');scene.updateMatrixWorld(true);const d=new NightScareDirector({controller:c,audio:new Proxy({},{get:()=>()=>true}),random:seeded(4),isEnabled:()=>true});const played=[];
  const play=d.playScare.bind(d);d.playScare=(id,...rest)=>{played.push(id);return id==='xiaoman_glass'?false:play(id,...rest);};
  c.teleport(-14,1.7,8.5);look(-14,1.7,14);for(let k=0;k<20*1200;k++)d.update(DT,zone,'first_campus_8f',camera,'23:00');assert(!played.includes('xiaoman_glass'));
}
console.log=log;console.log('PASS 小滿 waits behind her prints on '+with_.length+' floors and comes only when somebody goes to look');process.exit(0);
