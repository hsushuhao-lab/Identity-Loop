// Every added room answers something in one press: a thing one can stand in front of and aim at,
// that moves or lights up for a few seconds, says one line, and lies afterwards as it did.
// Headless. node scripts/test-room-moments.mjs [zone,zone]
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
const context=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):o[k]??(()=>({addColorStop(){}}))});
globalThis.document??={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=console.error=()=>{};
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),{useFixture}=await import('../src/art/Fixtures.js'),{tendRooms}=await import('../src/art/RoomLife.js'),{showWings}=await import('../src/world/shared/FloorWings.js');
const {StalkerNav,liftAt,makeGroundProbe}=await import('../src/art/StalkerNav.js');
const ROOMS={
  first_campus_1f:['1f_shop','1f_kitchen','1f_prayer','1f_musalla','1f_records','1f_depot','1f_play','1f_clinics','1f_clinics_east'],first_campus_2f:['2f_radiology','2f_film','2f_ultrasound','2f_clinics','2f_dental','2f_duty','2f_drugs','2f_critical'],first_campus_3f:['3f_library','3f_reading','3f_classroom','3f_meeting'],
  first_campus_4f:['4f_pantry','4f_therapy','4f_pt','4f_ot','4f_speech'],first_campus_8f:['8f_history','8f_auditorium','8f_garden','8f_glasshouse','8f_passage'],
  first_campus_5f:['5f_reception','5f_talk','5f_weigh','5f_dialysis','5f_water','5f_spare','5f_icu','5f_checkin','5f_staffway','5f_change','5f_rest','5f_prep','5f_recovery','5f_stock','5f_sterile','5f_scrub','5f_or1','5f_or2','5f_or3'],first_campus_7f:['7f_pantry','7f_rest','7f_day','7f_701','7f_702','7f_703','7f_704','7f_705','7f_706','7f_707','7f_708','7f_709','7f_710','7f_corridor','7f_bath','7f_shower','7f_wc','7f_laundry','7f_quiet','7f_terrace'],skybridge:['bridge_lookout'],second_campus_1f:['s1_mail','s1_laundry','s1_salon','s1_court'],
  second_campus_2f:['s2_lab','s2_lounge','s2_dorm','s2_tapes','s2_cold'],second_campus_5f:['s5_dayroom','s5_meals'],phantom_6f:['6f_mirror'],b1_dispatch_hub:['b1_mortuary','b1_garage'],b2_archive:['b2_boiler'],ward_service_annex:['annex_water']
};
// Things that stand outside the added rooms.
const ELSEWHERE={first_campus_5f:['MOMENT_PLAY_CRAYON','MOMENT_LOUNGE_LUNCH','MOMENT_LOUNGE_BOOK'],second_campus_2f:['MOMENT_SMOKING_FAN'],first_campus_1f:['CHECKUP_SCALE','CHECKUP_EYES'],second_campus_1f:['MOMENT_HALL_PARCEL']};
const only=process.argv[2]?.split(','),V=THREE.Vector3,B=THREE.Box3;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),controller=new FPSController(camera,{addEventListener(){}},[],[],[]),router=new WorldRouter(scene,camera,controller);
const pose=root=>{const list=new Map();root.traverse(o=>{if(/^Life_|^RoomLife/.test(o.name))return;if(!o.visible){list.set(o,[0]);return;}list.set(o,[1,...o.position.toArray(),...[o.rotation.x,o.rotation.y,o.rotation.z].flatMap(a=>[Math.sin(a),Math.cos(a)]),...o.scale.toArray(),o.visible?1:0,o.visible&&o.name.startsWith('Moment_')&&o.material?.transparent?o.material.opacity:1]);});return list;};
const moved=(a,b)=>[...b].filter(([o,p])=>{const q=a.get(o);return !q||q.length!==p.length||p.some((v,i)=>Math.abs(v-q[i])>1e-6);}).map(([o])=>o.name||o.type);
let rooms=0,moments=0,longest=0,thread=0;
for(const [zoneId,ids] of Object.entries(ROOMS)){
  if(only&&!only.includes(zoneId))continue;
  const zone=router.loadZone(zoneId);
  for(const door of [...Object.values(zone.accessDoors||{}),...Object.values(zone.keyedDoors||{})])door.setClosed?.(false);
  zone.setWardGateClosed?.(false);zone.setInnerWardGateClosed?.(false);controller.position.y=1.7;scene.updateMatrixWorld(true);
  const box=new B();for(const mesh of zone.walkables)box.expandByObject(mesh);
  const step=.2,stands=[];for(let x=box.min.x;x<box.max.x;x+=step)for(let z=box.min.z;z<box.max.z;z+=step)if(!controller.checkCollision(x,z)&&controller.supportedHeight(x,z)!==null)stands.push([x,z]);
  const ray=new THREE.Raycaster();
  const aimed=thing=>{
    const size=new B().setFromObject(thing),centre=size.getCenter(new V());
    return stands.some(([x,z])=>{
      const d=Math.hypot(Math.max(size.min.x-x,0,x-size.max.x),Math.max(size.min.z-z,0,z-size.max.z));if(d>1.9)return false;
      return [centre,new V(centre.x,size.max.y-.03,centre.z)].some(aim=>{
        const eye=new V(x,1.7,z),way=aim.clone().sub(eye),far=way.length();if(far>2.5)return false;ray.set(eye,way.normalize());ray.far=far+.3;
        const hit=ray.intersectObject(zone.zoneGroup,true).find(h=>h.object.name!=='WingPane'&&![h.object.material].flat().every(m=>m.visible===false||m.opacity<.3));
        for(let node=hit?.object;node;node=node.parent)if(node===thing)return true;return false;
      });
    });
  };
  const fixture=o=>o.userData?.interactable&&o.userData.type==='room_fixture';
  for(const id of ids){
    const wing=zone.wings.find(w=>w.id===id);assert(wing,id+' is not on its floor');wing.group.visible=true;
    const things=[];wing.group.traverse(o=>{if(fixture(o)&&o.userData.act!=='water')things.push(o);});
    assert(things.length>=1,wing.name+' is only scenery');rooms++;
    for(const thing of things){assert(zone.interactables.includes(thing),thing.userData.id);assert(aimed(thing),`${wing.name}: ${thing.userData.id} cannot be aimed at`);}
  }
  for(const id of ELSEWHERE[zoneId]||[]){const thing=zone.interactables.find(o=>o.userData?.id===id);assert(thing,id);assert(aimed(thing),id+' cannot be aimed at');}
  const colliders=JSON.stringify(zone.colliders.map(b=>[b.min?.toArray(),b.max?.toArray()])),here=controller.position.clone();
  const tick=(seconds,state)=>{for(let t=0;t<seconds;t+=1/30)zone.moments.update(1/30,state);};
  for(const [id,m] of zone.moments.list){
    moments++;longest=Math.max(longest,m.long);assert(m.long>=2&&m.long<=16.5,`${id} takes ${m.long} s`);assert(m.when<=6&&m.when<m.long,id);
    // The aim is exact: nothing smaller than a hand and a half is offered.
    const size=new B().setFromObject(m.object).getSize(new V()).toArray().sort((a,b)=>b-a);assert(size[0]>=.23&&size[1]>=.18,`${id} is too small to aim at: ${size.map(v=>v.toFixed(2))}`);
    assert(m.hold<=m.long);assert([...m.label].length<=14,m.label);assert.equal(zone.interactables.filter(o=>o.userData?.id===id).length,1,id);
    for(const text of m.say){assert([...text].length<=62,text);assert.doesNotMatch(text,/李承禮|張守恆|周啟文|陳柏勳|值班醫師|選項|任務|玩家/,text);}
    if(m.say.some(t=>/0217|409|沒有.{0,4}名|名字|姓名|不詳|0、?2|號碼|撕|無法核對|叫什麼/.test(t)))thread++;
    // One press, one line; pressing again meanwhile changes nothing; the third time is as good as the first.
    const rest=pose(zone.zoneGroup),label=m.object.userData.label;
    for(let press=1;press<=4;press++){
      const lines=[],ui={showSubtitle:(who,text)=>lines.push([who,text])},data=m.object.userData;
      const before=pose(zone.zoneGroup),text=useFixture(data,zone,{sound:null,ui});assert(text,id+' does not answer');
      assert.equal(useFixture(data,zone,{sound:null,ui}),'','a second press while it runs');
      let seen=false;for(let t=0;t<m.long+.2;t+=1/15){zone.moments.update(1/15);if(!seen&&moved(before,pose(zone.zoneGroup)).length)seen=true;}
      assert(seen,id+' shows nothing');assert.deepEqual(lines,[['內心',text]],id);assert(!zone.moments.busy,id+' does not end');
      if(press%2===0||!m.label2){assert.deepEqual(moved(rest,pose(zone.zoneGroup)),[],`${id} is not at rest after press ${press}`);assert.equal(m.object.userData.label,label);}else assert.equal(m.object.userData.label,m.label2);
    }
    // With reduced motion there are two pictures and nothing between them.
    zone.moments.update(0,{calm:true});const states=new Set(),lines=[];useFixture(m.object.userData,zone,{ui:{showSubtitle:(w,t)=>lines.push(t)}});
    const shot=()=>JSON.stringify([...pose(zone.zoneGroup)].filter(([o])=>o.name.startsWith('Moment_')||o===m.object).map(([,p])=>p.map(v=>+v.toFixed(4))));
    states.add(shot());for(let t=0;t<m.long+.2;t+=.1){zone.moments.update(.1,{calm:true});states.add(shot());}
    assert(states.size<=2,`${id} moves although motion is reduced: ${states.size} states`);assert.equal(lines.length,1);
    if(m.label2){useFixture(m.object.userData,zone,{});tick(m.long+.2,{calm:true});}zone.moments.update(0,{});
    assert.deepEqual(moved(rest,pose(zone.zoneGroup)),[],id+' after reduced motion');
  }
  assert.equal(JSON.stringify(zone.colliders.map(b=>[b.min?.toArray(),b.max?.toArray()])),colliders,'something got in the way');assert(controller.position.equals(here));
  // Its clock is the frame's, also with the frights switched off; a floor that is left stops with it.
  const first=[...zone.moments.list.values()][0];
  if(first){useFixture(first.object.userData,zone,{});tendRooms(zone,zoneId,.05,{seed:1,controller,sound:null,scares:false,quiet:false});assert(first.t>0,'nothing runs while the frights are off');zone.moments.update(99);assert.equal(first.t,-1);}
}
if(!only){
  // The one behind the glass: he comes nearer, knocks four times, and is gone again.
  const zone=router.loadZone('second_campus_5f'),m=zone.moments.list.get('MOMENT_ISOLATION_GLASS');assert(m);
  const part=name=>{const found=[];zone.zoneGroup.traverse(o=>{if(o.name==='Moment_isolation-'+name)found.push(o);});return found;};
  const [body]=part('shadow'),[hand]=part('hand'),marks=part('mark');assert.equal(marks.length,4);
  useFixture(m.object.userData,zone,{});let hits=0,was=1,small=9,big=0;
  for(let t=0;t<m.long+.1;t+=1/60){zone.moments.update(1/60);if(body.visible){small=Math.min(small,body.scale.x);big=Math.max(big,body.scale.x);}const k=hand.scale.x;if(k>1.05&&was<=1.05)hits++;was=k;}
  assert.equal(hits,4,'he knocks '+hits+' times');assert(big-small>.3,'he comes nearer');assert(!body.visible&&!hand.visible&&marks.every(k=>!k.visible));
  assert(thread>=moments*.4,`${thread} of ${moments} touch the night of 409`);
  // The Muslim prayer room is left in peace: nothing there but shoes, water and quiet.
  const ground=router.loadZone('first_campus_1f').moments;assert.deepEqual([...ground.list.keys()].filter(k=>k.startsWith('MOMENT_MUSALLA')),['MOMENT_MUSALLA_SHOES','MOMENT_MUSALLA_WATER']);
  assert.doesNotMatch(ground.list.get('MOMENT_MUSALLA_SHOES').say.join()+ground.list.get('MOMENT_MUSALLA_WATER').say.join(),/0217|409|血|影|敲/);
}
assert.doesNotMatch(readFileSync(new URL('../src/art/RoomMoments.js',import.meta.url),'utf8'),/setTimeout|setInterval|requestAnimationFrame/);
// ---- what begins by itself when somebody comes in ----
let events=0;
if(!only||only.includes('second_campus_1f')||only.includes('first_campus_8f')){
  const BANNED=/李承禮|張守恆|周啟文|陳柏勳|值班醫師|選項|任務|玩家/;
  const enter=(zoneId,wingId,eventId,walk)=>{
    const zone=router.loadZone(zoneId),m=zone.moments,wing=zone.wings.find(w=>w.id===wingId),e=m.events.get(eventId),[a,b,c,d]=wing.rect,out=new V(a-3,1.7,b-3),lines=[],ui={showSubtitle:(w,t)=>lines.push(t)};
    assert(e,eventId);for(const text of [...e.say,...e.later.map(l=>l[1])]){assert(text.length<=62&&!BANNED.test(text),text);}
    const state=(eye,more)=>({eye,quiet:true,scares:true,sound:null,ui,...more}),run=(s,seconds,step=1/30)=>{for(let t=0;t<seconds;t+=step)m.update(step,s);};
    run(state(out),2);assert(e.t<0,'nothing happens to somebody outside');
    const inside=new V(...walk);assert(!controller.checkCollision(inside.x,inside.z),eventId+' is tried where one can stand');
    run(state(inside,{quiet:false}),1);assert(e.t<0,'it waits while somebody is speaking');
    m.update(1/30,state(inside));assert(e.t>=0,eventId+' begins as soon as one is in');events++;
    return {zone,m,wing,e,lines,state,run,inside,out};
  };
  if(!only||only.includes('second_campus_1f')){
    const {zone,m,wing,e,lines,state,run,inside,out}=enter('second_campus_1f','s1_court','EVENT_COURT_THROW',(z=>{const w=z.wings.find(q=>q.id==='s1_court'),o=w.openings[0];return [o.center,1.7,o.at+(o.at<(w.rect[1]+w.rect[3])/2?1.2:-1.2)];})(router.loadZone('second_campus_1f')));
    // Bounced where he looks, thrown at his face, and seen all the way; then it lies before his feet. Whichever way he has turned.
    const balls=[];wing.group.traverse(o=>{if(o.name==='Moment_court-ball-2')balls.push(o);});assert.equal(balls.length,1);const [ball]=balls,at=new V(),into=new V(0,0,Math.sign((wing.rect[1]+wing.rect[3])/2-inside.z));
    e.t=-1;e.armed=true;run(state(out),6,.25);const said=lines.length;let jolts=0;
    for(const turn of [0,.6,-.7,Math.PI]){
      const look=into.clone().applyAxisAngle(new V(0,1,0),turn),walk=new V(inside.x,1.7,inside.z);jolts=0;m.update(1/60,state(inside,{look,jolt:()=>jolts++}));assert(e.t>=0,'thrown at once, turned by '+turn);
      let near=99,far=0,speed=0,was=null,off=0;
      while(e.t>=0){if(e.t<1.5)walk.addScaledVector(look,turn===0?.02:0);m.update(1/60,state(walk,{look,jolt:()=>jolts++}));if(e.t<0)break;ball.getWorldPosition(at);const eye=new V(walk.x,1.64,walk.z),gap=at.distanceTo(eye);near=Math.min(near,gap);
        if(e.t<1.45){far=Math.max(far,gap);const d=new V(at.x-eye.x,0,at.z-eye.z).normalize();if(turn!==Math.PI)off=Math.max(off,Math.acos(Math.min(1,d.dot(look))));}if(was&&e.t>1.05&&e.t<1.5)speed=Math.max(speed,was.distanceTo(at)*60);was=at.clone();
        assert(at.y>=.119&&at.x>wing.rect[0]&&at.x<wing.rect[2]&&at.z>wing.rect[1]&&at.z<wing.rect[3],`the ball leaves the hall at ${e.t.toFixed(2)}: ${at.toArray().map(v=>v.toFixed(2))}`);}
      assert(far>2.9&&far<7.5,`near enough to be seen, far enough to be thrown: ${far.toFixed(1)} m, turned by ${turn}`);assert(off<.12,`it comes from where he looks, not ${off.toFixed(2)} beside it`);assert(near>.2&&near<.45,`it hits him in the face: ${near.toFixed(2)}`);assert(speed>5,`it is thrown: ${speed.toFixed(1)} m/s`);assert.equal(jolts,1);
      ball.getWorldPosition(at);assert(ball.visible&&at.y<.13&&at.distanceTo(new V(walk.x,.12,walk.z))<4,'and it stays where it came to lie, before him');assert(!zone.colliders.some(b=>b.isBox3&&!b.isEmpty()&&b.containsPoint(at)),'not inside of anything');
      run(state(inside,{look}),20,.25);assert(e.t<0,'once for every time one comes in');run(state(out),2,.25);m.update(.1,state(inside,{look}));assert(e.t<0,'not at once again');run(state(out),6,.25);assert(!ball.visible);
    }
    assert.equal(lines.length,said+4);m.update(.1,state(inside,{scares:false}));assert(e.t<0,'no ball for whoever has switched the frights off');
    // Where nothing may fly at anybody it comes rolling, slowly, and stops before him.
    let top=0,fast=0,was=null,close=99;m.update(1/60,state(inside,{calm:true,look:into}));assert(e.t>=0,'but it comes');
    while(e.t>=0){m.update(1/60,state(inside,{calm:true,look:into}));if(e.t<0)break;ball.getWorldPosition(at);top=Math.max(top,at.y);if(was)fast=Math.max(fast,was.distanceTo(at)*60);was=at.clone();close=Math.min(close,at.distanceTo(new V(inside.x,1.6,inside.z)));}
    assert(top<.13&&fast<3.5&&close>1.2,`gently: ${top.toFixed(2)} m high, ${fast.toFixed(1)} m/s, ${close.toFixed(1)} m away`);
  }
  if(!only||only.includes('first_campus_8f')){
    const {zone,m,e,lines,state,run,inside}=enter('first_campus_8f','8f_auditorium','EVENT_HALL_FILM',[-11,1.7,2]),one=zone.zoneGroup.getObjectByName('Moment_film-eighth'),p=new V();
    assert(!one.visible);assert.equal(m.use('MOMENT_HALL_PROJECTOR',{}),'','the machine is running already');run(state(inside),8);assert(!one.visible,'first he is in the film');assert(zone.zoneGroup.getObjectByName('Moment_film-eight').visible);
    run(state(inside),10);one.getWorldPosition(p);assert(one.visible&&p.y>.5,'then he is on the stage');assert(!zone.zoneGroup.getObjectByName('Moment_film-eight').visible&&zone.zoneGroup.getObjectByName('Moment_film-seven').visible);assert.equal(lines.length,2);
    // The figure looks along its own -Z: from every seat one sees his back, he looks at the screen.
    const front=()=>new V(0,0,-1).transformDirection(one.matrixWorld),head=one.getObjectByName('Attendant_Head');zone.zoneGroup.updateMatrixWorld(true);
    for(const [x,z] of [[-20,-11],[-12,-11],[-16,-2],[-11,2]]){const way=new V(x-p.x,0,z-p.z).normalize();assert(front().dot(way)<-.5,`he turns his back to the seat at ${x}, ${z}`);}
    // Up the steps in the middle of the aisle, round him, and down again behind the scenes: on foot, as a player goes.
    const go=(x,z,seconds=12)=>{for(let t=0;t<seconds;t+=1/30){const dx=x-controller.position.x,dz=z-controller.position.z,d=Math.hypot(dx,dz);if(d<.07)return;const k=Math.min(d,2.6/30)/d;controller.moveWithCollision(dx*k,dz*k);m.update(1/30,state(controller.position));}const c=controller.position;throw Error(`stuck at ${c.x.toFixed(2)}, ${c.y.toFixed(2)}, ${c.z.toFixed(2)} on the way to ${x}, ${z}`);};
    controller.teleport(-15.975,1.7,-10,0);go(-15.975,-11.9);assert(Math.abs(controller.position.y-1.7)<1e-6);go(-15.975,-13.7);assert(Math.abs(controller.position.y-2.32)<.01,'on the boards one stands higher');
    assert(controller.checkCollision(p.x,p.z),'one does not walk through him');go(-14.9,-14.4);go(-14.9,-15.95);assert(e.t<80&&one.visible);go(-15.87,-15.98);
    const eye=controller.position;for(let k=0;k<70;k++)m.update(1/30,state(eye));zone.zoneGroup.updateMatrixWorld(true);const look=new V(0,0,-1).transformDirection(head.matrixWorld),way=new V(eye.x-p.x,0,eye.z-p.z).normalize();
    assert(look.setY(0).normalize().dot(way)>.9&&front().dot(way)>.9,'there one sees his face');assert.equal(lines.at(-1),'我走到他前面。他轉過頭來，臉被刮掉了。');assert(one.getObjectByName('Eighth_ScrapedFace'));
    run(state(eye),12);assert(e.t<0&&!one.visible,'and then the light goes out, and he is gone');assert(!controller.checkCollision(p.x,p.z));assert.equal(lines.length,3);
    go(-11.2,-15.9);go(-10.75,-15.42);go(-9.0,-15.42);assert(Math.abs(controller.position.y-1.7)<1e-6);go(-7.9,-14.95);go(-7.9,-13.2);
    // From the hall itself nobody gets onto it but by the steps, and he who hunts does.
    const nav=new StalkerNav({colliders:zone.colliders,groundAt:makeGroundProbe(zone.walkables),floorY:0,opens:true});for(const [x,z] of [[-20,-13],[-12,-13],[-17.5,-13]]){controller.teleport(x,1.7,z+.6,0);for(let k=0;k<40;k++)controller.moveWithCollision(0,-.08);assert(Math.abs(controller.position.y-1.7)<1e-6&&controller.position.z>-13.1,'the edge of the stage is too high at '+x);}
    assert(nav.canStand(-15.2,-15.6)&&nav.findPath?.({x:-16,z:-9},{x:-15.2,z:-15.6})?.length,'nobody is safe up there');assert.equal(liftAt(zone.colliders,-15.2,-15.6),.62);assert.equal(liftAt(zone.colliders,-16,-9),0);
    // Whoever does not go up is given time; it ends by itself.
    run(state(new V(-30,1.7,20)),70,.25);const before=lines.length;run(state(inside),70);assert(e.t>60&&one.visible);run(state(inside),25);assert(e.t<0&&!one.visible);assert.equal(lines.length,before+2);
    const press=m.list.get('MOMENT_HALL_PROJECTOR');m.use(press.id,{});run(state(inside),16);m.use(press.id,{});run(state(inside),8);assert(one.visible&&front().z<-.9,'pressed twice he stands there again');
  }
}
say(`PASS ${rooms} rooms answer, ${moments} moments of at most ${longest} s end where they began, ${thread} of them about the night of 409, ${events} begin by themselves`);process.exit(0);
