// 小滿 is never sprung on anybody who has done nothing. Every wrong answer lays one small hand on a
// pane close by; at the third she comes, and leaves a piece of the name where the hands were.
// On the real floors, against the real glass.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{GlassInvitation,INVITE,panesOf}=await import('../src/art/GlassInvitation.js');
const {SCARE_CATALOG}=await import('../src/art/ScareLibrary.js'),{NightScareDirector}=await import('../src/art/NightScareDirector.js');
const {HANDS,handSeen,handsOnGlass,nextPiece,sheCame,wrongAnswer}=await import('../src/story/Xiaoman.js');
assert(!SCARE_CATALOG.some(e=>e.id==='xiaoman_glass'),'she is not drawn at random');
const DT=1/20,scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(68,1.6,.1,200),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c);
const seeded=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/0x1_0000_0000;};
const look=(x,y,z)=>{camera.position.copy(c.position);camera.lookAt(x,y,z);camera.updateMatrixWorld(true);};
const night=()=>({currentIdentity:'LI',runSave:{evidence:{}},save(){}});
const FLOORS=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f'],with_=[];let slowest=0;
for(const zoneId of FLOORS){
  const zone=router.loadZone(zoneId);for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);scene.updateMatrixWorld(true);c.position.y=1.7;c.speed=0;
  const panes=panesOf(zone,c);if(!panes.length)continue;
  for(const q of panes){assert(!c.checkCollision(q.front.x,q.front.z),zoneId);assert(Math.abs(q.normal.length()-1)<1e-6);}
  const taps=[],env={zone,zoneId,controller:c,camera,audio:{playGlassTaps:(pan,beats)=>taps.push([pan,beats])}},hung=name=>{const list=[];zone.zoneGroup.traverse(o=>{if(o.name===name)list.push(o);});return list;};
  const spots=[];for(const q of panes)for(const [dx,dz] of [[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const x=q.front.x+q.normal.x*5+dx,z=q.front.z+q.normal.z*5+dz;if(!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null)spots.push([x,z,q]);}
  let done=false;
  for(let n=0;n<spots.length&&!done;n+=Math.max(1,Math.floor(spots.length/14))){
    const [x,z,q]=spots[n];c.teleport(x,1.7,z);look(q.at.x,1.5,q.at.z);
    const m=night(),g=new GlassInvitation({random:seeded(7)}),run=(sec,until)=>{for(let t=0;t<sec;t+=DT){const from=performance.now(),step=g.update(DT,env,handsOnGlass(m.runSave));slowest=Math.max(slowest,performance.now()-from);if(step==='seen')handSeen(m);if(step&&step===until)return t;}return -1;};
    // Nothing wrong: nothing on any glass, however long the night.
    assert.equal(run(60,'come'),-1);assert.equal(hung('Glass_SmallHands').length,0,zoneId+': hands for nothing');assert.equal(taps.length,0);
    // One wrong answer, one hand.
    wrongAnswer(m);const first=run(8,'seen');if(first<0){g.leaveFloor();continue;}
    done=true;with_.push(zoneId);assert(first>=INVITE.soon-.1,'not in the same moment');assert.equal(taps.length,1);
    const mark=g.mark,away=Math.hypot(mark.at.x-x,mark.at.z-z);assert.equal(mark.what,1);assert(away>INVITE.near-.01&&away<INVITE.to,zoneId+': '+away+' m away');
    assert(mark.at.y>1&&mark.at.y<1.3,'at the height of a child');assert(mark.mesh.parent===zone.zoneGroup);assert((x-mark.at.x)*mark.normal.x+(z-mark.at.z)*mark.normal.z>0,'on this side of the pane');
    // It stays, it is not put up again, and nobody comes for one or for two.
    assert.equal(run(120,'come'),-1);assert.equal(hung('Glass_SmallHands').length,1);assert.equal(taps.length,1,'tapped once for one mistake');
    wrongAnswer(m);assert(run(8,'seen')>=0);assert.equal(g.mark.what,2);assert.equal(hung('Glass_SmallHands').length,1);assert(g.mark.at.distanceTo(mark.at)<.01,'beside the first');assert.equal(run(120,'come'),-1);
    // On the next floor, and back here, the hands are there already, without a sound.
    g.leaveFloor();assert.equal(hung('Glass_SmallHands').length,0);const quiet=taps.length;run(INVITE.arrive+INVITE.retry*2+1);assert.equal(hung('Glass_SmallHands').length,1,zoneId+': she has lost him');assert.equal(g.mark.what,2);assert.equal(taps.length,quiet);
    // The third: a moment later she is there, and what she wrote is where the hands were.
    wrongAnswer(m);const at=run(10,'come');assert(at>=INVITE.before-.1&&at<INVITE.before+.3,'she comes after '+at);
    const pane=g.mark.at.clone();g.write(env,(()=>{const p=nextPiece(m);assert.equal(sheCame(m),p);return p;})());
    assert.equal(hung('Glass_SmallHands').length,0);assert.equal(hung('Glass_Written').length,1);assert(g.written.at.distanceTo(pane)<.01);assert.equal(g.written.what,'豆');
    assert.equal(run(90,'come'),-1,'she starts counting again');assert.equal(hung('Glass_Written').length,1,'and the writing stays');
    wrongAnswer(m);assert(run(20,'seen')>=0,zoneId+': nowhere for the next hand, '+panesOf(zone,c).filter(q=>Math.hypot(q.at.x-x,q.at.z-z)<INVITE.to).length+' panes near');assert.equal(g.mark.what,1);if(g.written)assert(g.mark.at.distanceTo(g.written.at)>.5,'not on top of what she wrote');else assert(g.mark.at.distanceTo(pane)<.6,'wiped only where there is no other pane');assert.equal(hung('Glass_Written').length,g.written?1:0);
    g.leaveFloor();assert.equal(hung('Glass_Written').length+hung('Glass_SmallHands').length,0,'nothing is left in the memory');
  }
  assert(done,zoneId+': glass, and no hand on it');
}
assert(with_.length>=6,'glass on '+with_);assert.equal(HANDS,3);assert(slowest<120,'finding a pane takes '+slowest+' ms');
// In the director: an hour without a mistake never brings her. The third mistake does, once, and nothing cuts in.
{
  const zone=router.loadZone('first_campus_8f');scene.updateMatrixWorld(true);const m=night(),lines=[],played=[];
  const d=new NightScareDirector({controller:c,audio:new Proxy({},{get:()=>()=>true}),random:seeded(4),isEnabled:()=>true,xiaoman:{hands:()=>handsOnGlass(m.runSave),piece:()=>nextPiece(m),came:()=>sheCame(m),seen:n=>{handSeen(m);lines.push(n);}}});
  const play=d.playScare.bind(d);d.playScare=(id,...rest)=>{played.push(id);return id==='xiaoman_glass'?true:play(id,...rest);};
  c.teleport(-14,1.7,8.5);look(-14,1.7,14);// He looks about him now and then, as one does; whoever stands behind him is seen and goes.
  const go=sec=>{for(let k=0;k<20*sec;k++){if(k%60===0){c.yaw=k/60*1.9;look(c.position.x-Math.sin(c.yaw)*5,1.7,c.position.z-Math.cos(c.yaw)*5);}d.update(DT,zone,'first_campus_8f',camera,'23:00');}};
  go(1200);assert(!played.includes('xiaoman_glass'));wrongAnswer(m);wrongAnswer(m);go(300);assert(!played.includes('xiaoman_glass'));assert.deepEqual(lines,[2],'both hands are up, and said once');
  wrongAnswer(m);go(300);assert.equal(played.filter(id=>id==='xiaoman_glass').length,1);assert.deepEqual(m.runSave.xiaoman,{wrong:0,told:0,visits:1});
}
console.log=log;console.log(`PASS a hand for every wrong answer on ${with_.length} floors, and 小滿 at the third; the slowest look for a pane took ${slowest.toFixed(0)} ms`);process.exit(0);
