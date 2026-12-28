// 小滿 is never sprung on anybody who has not looked. Each of the first two things of hers that is found
// lays one small hand on a pane close by; after the third she comes, once, and the hands stay.
// On the real floors, against the real glass.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const log=console.log;console.log=console.info=console.warn=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{GlassInvitation,INVITE,panesOf}=await import('../src/art/GlassInvitation.js');
const {SCARE_CATALOG}=await import('../src/art/ScareLibrary.js'),{NightScareDirector}=await import('../src/art/NightScareDirector.js');
const {COMES_AFTER,TRACES,callFather,fatherCalled,findTrace,handSeen,handsOnGlass,sheCame,tracesFound}=await import('../src/story/Xiaoman.js');
const findNext=m=>assert(findTrace(m,TRACES[tracesFound(m.runSave).length].id));
assert(!SCARE_CATALOG.some(e=>e.id==='xiaoman_glass'),'she is not drawn at random');
const DT=1/20,scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(68,1.6,.1,200),c=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,c);
const seeded=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/0x1_0000_0000;};
const look=(x,y,z)=>{camera.position.copy(c.position);camera.lookAt(x,y,z);camera.updateMatrixWorld(true);};
const night=()=>({currentIdentity:'LI',runSave:{evidence:{}},save(){},recordEvidence(item){this.runSave.evidence[item.id]=item;}});
const FLOORS=['first_campus_1f','first_campus_2f','first_campus_3f','first_campus_4f','first_campus_5f','first_campus_7f','first_campus_8f','second_campus_1f','second_campus_2f','second_campus_5f'],with_=[];let slowest=0,carried=0;
for(const zoneId of FLOORS){
  const zone=router.loadZone(zoneId);for(const d of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])d.setClosed?.(false);scene.updateMatrixWorld(true);c.position.y=1.7;c.speed=0;
  const panes=panesOf(zone,c);if(!panes.length)continue;
  for(const q of panes){assert(!c.checkCollision(q.front.x,q.front.z),zoneId);assert(Math.abs(q.normal.length()-1)<1e-6);}
  // On a door that is opened the hand goes with the glass, and comes back with it.
  for(const [key,door] of Object.entries({...zone.accessDoors,...zone.keyedDoors})){
    const pane=panes.find(q=>{for(let n=q.leaf;n;n=n.parent)if((door.leaves||[]).includes(n))return true;return false;});if(!pane)continue;
    const g=new GlassInvitation(),m=g.putUp(zone,pane,1),at=()=>{zone.zoneGroup.updateMatrixWorld(true);return m.mesh.getWorldPosition(new THREE.Vector3());},glass=()=>pane.leaf.getWorldPosition(new THREE.Vector3()),here=at(),on=pane.leaf.worldToLocal(here.clone()),was=door.closed;
    assert(here.distanceTo(pane.at)<1e-4,key+': where it was meant to be');const before=glass();door.setClosed(!was);for(let k=0;k<200;k++)zone.doorTravel?.update?.(.05);
    const there=at();assert(glass().distanceTo(before)<.05||there.distanceTo(here)>.05,`${zoneId} ${key}: the door goes and the hand stays behind`);assert(pane.leaf.worldToLocal(there.clone()).distanceTo(on)<1e-4,key+': it stays where it was on the glass');
    g.where(m);assert(m.at.distanceTo(there)<1e-4);door.setClosed(was);for(let k=0;k<200;k++)zone.doorTravel?.update?.(.05);assert(at().distanceTo(here)<1e-3,key+': back with the door');g.wipe(m);carried++;
  }
  const taps=[],env={zone,zoneId,controller:c,camera,audio:{playGlassTaps:(pan,beats)=>taps.push([pan,beats])}},hung=name=>{const list=[];zone.zoneGroup.traverse(o=>{if(o.name===name)list.push(o);});return list;};
  const spots=[];for(const q of panes)for(const [dx,dz] of [[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const x=q.front.x+q.normal.x*5+dx,z=q.front.z+q.normal.z*5+dz;if(!c.checkCollision(x,z)&&c.supportedHeight(x,z)!==null)spots.push([x,z,q]);}
  let done=false;
  for(let n=0;n<spots.length&&!done;n+=Math.max(1,Math.floor(spots.length/14))){
    const [x,z,q]=spots[n];c.teleport(x,1.7,z);look(q.at.x,1.5,q.at.z);
    const m=night(),g=new GlassInvitation({random:seeded(7)}),run=(sec,until)=>{for(let t=0;t<sec;t+=DT){const from=performance.now(),step=g.update(DT,env,handsOnGlass(m.runSave));slowest=Math.max(slowest,performance.now()-from);if(step==='seen')handSeen(m);if(step&&step===until)return t;}return -1;};
    // Nothing found: nothing on any glass, however long the night.
    assert.equal(run(60,'come'),-1);assert.equal(hung('Glass_SmallHands').length,0,zoneId+': hands for nothing');assert.equal(taps.length,0);
    // One thing found, one hand.
    findNext(m);const first=run(8,'seen');if(first<0){g.leaveFloor();continue;}
    done=true;with_.push(zoneId);assert(first>=INVITE.soon-.1,'not in the same moment');assert.equal(taps.length,1);
    const mark=g.mark,away=Math.hypot(mark.at.x-x,mark.at.z-z);assert.equal(mark.what,1);assert(away>INVITE.near-.01&&away<INVITE.to,zoneId+': '+away+' m away');
    assert(mark.at.y>1&&mark.at.y<1.3,'at the height of a child');assert(mark.mesh.parent===(mark.leaf||zone.zoneGroup));assert((x-mark.at.x)*mark.normal.x+(z-mark.at.z)*mark.normal.z>0,'on this side of the pane');
    // It stays, it is not put up again, and nobody comes for one or for two.
    assert.equal(run(120,'come'),-1);assert.equal(hung('Glass_SmallHands').length,1);assert.equal(taps.length,1,'tapped once for one thing');
    findNext(m);assert(run(8,'seen')>=0);assert.equal(g.mark.what,2);assert.equal(hung('Glass_SmallHands').length,1);assert(g.mark.at.distanceTo(mark.at)<.01,'beside the first');assert.equal(run(120,'come'),-1);
    // On the next floor, and back here, the hands are there already, without a sound.
    g.leaveFloor();assert.equal(hung('Glass_SmallHands').length,0);const quiet=taps.length;run(INVITE.arrive+INVITE.retry*2+1);assert.equal(hung('Glass_SmallHands').length,1,zoneId+': she has lost him');assert.equal(g.mark.what,2);assert.equal(taps.length,quiet);
    // The third: a moment later she is there. Then the hands come back without a sound, and she does not.
    findNext(m);const at=run(10,'come');assert(at>=INVITE.before-.1&&at<INVITE.before+.3,'she comes after '+at);
    sheCame(m);g.gone();assert.equal(hung('Glass_SmallHands').length,0);const still=taps.length;
    findNext(m);assert.equal(run(90,'come'),-1,'she asks once');assert.equal(hung('Glass_SmallHands').length,1);assert.equal(g.mark.what,2);assert.equal(taps.length,still);
    // Her father has been called: the glass is clear.
    assert(callFather(m,'劉志遠').ok&&fatherCalled(m));run(20);assert.equal(hung('Glass_SmallHands').length,0);
    g.leaveFloor();assert.equal(hung('Glass_SmallHands').length,0,'nothing is left in the memory');
  }
  assert(done,zoneId+': glass, and no hand on it');
}
assert(with_.length>=6,'glass on '+with_);assert.equal(COMES_AFTER,3);assert(slowest<120,'finding a pane takes '+slowest+' ms');
// In the director: an hour of walking past never brings her. The third thing found does, once, and nothing cuts in.
{
  const zone=router.loadZone('first_campus_8f');scene.updateMatrixWorld(true);const m=night(),lines=[],played=[];
  const d=new NightScareDirector({controller:c,audio:new Proxy({},{get:()=>()=>true}),random:seeded(4),isEnabled:()=>true,xiaoman:{hands:()=>handsOnGlass(m.runSave),came:()=>sheCame(m),seen:n=>{handSeen(m);lines.push(n);}}});
  const play=d.playScare.bind(d);d.playScare=(id,...rest)=>{played.push(id);return id==='xiaoman_glass'?true:play(id,...rest);};
  c.teleport(-14,1.7,8.5);look(-14,1.7,14);// He looks about him now and then, as one does; whoever stands behind him is seen and goes.
  const go=sec=>{for(let k=0;k<20*sec;k++){if(k%60===0){c.yaw=k/60*1.9;look(c.position.x-Math.sin(c.yaw)*5,1.7,c.position.z-Math.cos(c.yaw)*5);}d.update(DT,zone,'first_campus_8f',camera,'23:00');}};
  go(1200);assert(!played.includes('xiaoman_glass'));findNext(m);findNext(m);go(300);assert(!played.includes('xiaoman_glass'));assert.deepEqual(lines,[2],'both hands are up, and said once');
  findNext(m);go(300);findNext(m);go(300);assert.equal(played.filter(id=>id==='xiaoman_glass').length,1);assert.deepEqual(m.runSave.xiaoman,{told:2,visits:1});
}
assert(carried>=4,'glass doors: '+carried);console.log=log;console.log(`PASS ${carried} doors take a hand along with them; a hand for each of the first two things found, on ${with_.length} floors, and 小滿 after the third; the slowest look for a pane took ${slowest.toFixed(0)} ms`);process.exit(0);
