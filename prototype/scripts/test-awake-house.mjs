// The house is awake (story/AwakeHouse.js, story/OneTooMany.js): five errands can be begun anywhere, done in any order and only
// once, what was carried is in the pocket and gone when it is given, whoever was helped holds a door at 02:17 and stands in the
// corridor at the end; none of it is needed. And in every shift there is one more in a room than its list has names: the list is
// right about the others, he can be reached, and what he gives away is never the answer. node scripts/test-awake-house.mjs
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {realModels} from './real-models.mjs';
const context=new Proxy({measureText:t=>({width:t.length*20})},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
globalThis.document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener(){},createElement:()=>({getContext:()=>context,style:{}})};
const say=console.log;console.log=console.info=console.warn=()=>{};await realModels();
const A=await import('../src/story/AwakeHouse.js'),O=await import('../src/story/OneTooMany.js'),{speakInWard,wardLines}=await import('../src/story/WardVoices.js'),{IDENTITY_ROUTES}=await import('../src/story/IdentityRoutes.js');
const {carriedItems}=await import('../src/story/CarriedItems.js'),{judgePlace,PLACES}=await import('../src/story/CaseNotes.js'),{goodEndingPages,endingContext}=await import('../src/story/EndingScript.js'),{portraitFor}=await import('../src/ui/DialoguePortrait.js');
const IDS=['ZHANG','LI','ZHOU','CHEN'];
const shift=(identity='ZHANG',at=0)=>{const m={currentIdentity:identity,runSave:{evidence:{},runSeed:7,currentRouteStep:at,flags:{}},metaSave:{completedGoodEnds:[]},saved:0,save(){this.saved++;},get currentRouteStep(){return IDENTITY_ROUTES[identity][this.at??at];},recordEvidence(e){this.runSave.evidence[e.id]??=e;return e;}};return m;};
const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];
// ---- wording
execFileSync(process.execPath,[new URL('./write-awake-text.mjs',import.meta.url).pathname,'--check']);
for(const text of [...strings(A.TALK),...strings(A.LEARNED),...strings(A.THINGS),...strings(A.HOUSE),...strings(O.EXTRA_TEXT),...A.OPEN.map(o=>o[2]),...A.ALLIES.map(a=>a.door)])if(/[一-龥]/.test(text)){assert(text.length<=62,text.length+' '+text);assert.doesNotMatch(text,/李承禮|張守恆|周啟文|陳柏勳|值班醫師|選項|任務|玩家/,text);}
for(const list of Object.values(A.TALK))for(const s of list)assert(s.lines.length<=3);
// ---- the errands: what one does, as it is done in the game
const STEPS={
  gauze:[['say','or2_scrub','gauze-asked'],['take','gauze','gauze-found'],['say','or2_scrub','gauze-done'],['say','waiting','gauze-told']],
  wake:[['say','or3','wake-asked'],['say','sleeper','wake-done']],strip:[['say','launder','strip-asked'],['take','tag504','strip-done']],
  tray:[['say','cook','tray-asked'],['say','janitor','tray-done']],milk:[['say','shop','milk-asked'],['take','milk','milk-done']]
};
const names=run=>carriedItems(run).map(i=>i.id);
function step(m,[kind,what,gives]){
  if(kind==='take'){const now=A.awakeThing(what,m.runSave);assert(now?.lines.length);A.keepAwake(m,now.keep);}
  else{let got;const shown=[],ui={showDialogue(lines,done){shown.push(...lines);done();}};assert(speakInWard(what,ui,m.runSave,{manager:m,onDone:kept=>got=kept}));assert(shown.length);if(!gives)return got;assert.equal(got,gives,what);}
  if(gives)assert(m.runSave.evidence['awake:'+gives],gives);
}
const orders=[['gauze','wake','strip','tray','milk'],['milk','tray','strip','wake','gauze'],['strip','gauze','milk','wake','tray']];
for(const [n,order] of orders.entries()){
  const m=shift(IDS[n]),queue=order.map(k=>[...STEPS[k]]);assert.deepEqual(A.doorPages(m.runSave),[]);assert.deepEqual(A.arrivalPages(m.runSave),[]);
  // One step of each in turn: they do not get into each other's way.
  while(queue.some(q=>q.length))for(const q of queue)if(q.length)step(m,q.shift());
  assert.deepEqual(A.openErrands(m.runSave),[]);assert.equal(A.allies(m.runSave).length,5);assert.equal(A.doorPages(m.runSave).length,5);
  // Twice is not possible, and everybody still has something to say.
  const before=JSON.stringify(m.runSave.evidence);for(const k of order)for(const s of STEPS[k])if(s[0]==='say')assert.equal(step(m,['say',s[1]]),null);assert.equal(JSON.stringify(m.runSave.evidence),before);
}
{ // The gauze may be found before anybody asked for it; what has to be asked for cannot be given before.
  const m=shift();step(m,['take','gauze','gauze-found']);step(m,['say','or2_scrub','gauze-done']);step(m,['say','waiting','gauze-told']);
  assert.equal(A.awakeThing('milk',m.runSave),null);assert.equal(A.awakeThing('tag504',m.runSave).keep,null);assert.equal(step(m,['say','sleeper']),null);assert.equal(step(m,['say','janitor']),null);
}
{ // What is carried.
  const m=shift(),has=id=>names(m).includes('awake-'+id);
  for(const [id,a,b] of [['gauze',STEPS.gauze[1],STEPS.gauze[2]],['strip',...STEPS.strip],['tray',...STEPS.tray],['milk',...STEPS.milk]]){assert(!has(id));step(m,a);assert(has(id),id);step(m,b);assert(!has(id),id);}
  assert(has('roll'));const pages=A.rollPages(m.runSave);assert(pages[0].includes('今晚問過'+m.runSave.awakeMet.length+'個人'));assert(pages.at(-1).includes('曾先生'),'what is still open is on the sheet');
}
{ // Two thoughts, each once.
  const m=shift();assert.equal(A.remark(m),'');step(m,['say','lookout']);assert.equal(A.remark(m),A.HOUSE.first);assert.equal(A.remark(m),'');step(m,STEPS.tray[0]);assert.equal(A.remark(m),'');step(m,STEPS.tray[1]);assert.equal(A.remark(m),A.HOUSE.ally);step(m,STEPS.milk[0]);step(m,STEPS.milk[1]);assert.equal(A.remark(m),'');
}
{ // One hint on the floor where it goes on, and none anywhere else.
  const m=shift();assert.equal(A.awakeLead('second_campus_2f',m.runSave),'');step(m,STEPS.wake[0]);assert.match(A.awakeLead('second_campus_2f',m.runSave),/203/);assert.equal(A.awakeLead('first_campus_4f',m.runSave),'');
  m.runSave.runEnded=true;assert.equal(A.awakeTalk('sleeper',m.runSave),null,'nothing goes on in a shift that is over');
}
// ---- 02:17 and the end: only for whoever helped, and nothing else changes.
for(const id of IDS){
  const m=shift(id),plain=goodEndingPages(id,{...endingContext(m),scars:0,left:3});step(m,STEPS.tray[0]);step(m,STEPS.tray[1]);
  const more=goodEndingPages(id,{...endingContext(m),scars:0,left:3}),added=more.filter(p=>!plain.some(q=>q.text===p.text));
  assert.equal(more.length,plain.length+2,id);assert.deepEqual(added.map(p=>p.text),A.arrivalPages(m.runSave).map(p=>p.text));assert(added.every(p=>p.shot==='came'&&p.who==='內心'),'whoever came is seen, not a desk');assert.match(added[0].text,/阿滿/);
  const doors=A.doorPages(m.runSave);assert.equal(doors.length,3);assert.match(doors[2].text,/^一道門/);assert(doors.every(p=>p.text&&(p.who==='內心'||portraitFor(p.who)==null)));
}
assert.match(readFileSync(new URL('../src/story/IdentityRouteDirector.js',import.meta.url),'utf8'),/puzzle\.id==='b-panel'\?doorPages\(this\.manager\.runSave\):\[\]/);
// ---- one too many
const {WorldRouter}=await import('../src/world/WorldRouter.js'),{FPSController}=await import('../src/player/FPSController.js'),V=THREE.Vector3,B=THREE.Box3;
const c=new FPSController(new THREE.PerspectiveCamera(),{addEventListener(){}},[],[],[]),router=new WorldRouter(new THREE.Scene(),c.camera,c),NUM={兩:2,三:3,四:4,五:5,六:6},{ZONE_OF}=await import('../src/story/IdentityRoutes.js').then(r=>({ZONE_OF:r.ROUTE_STEPS}));
for(const id of IDS){
  const e=O.EXTRA[id],route=IDENTITY_ROUTES[id],place=PLACES.find(p=>p.id===e.place);assert(place);
  assert(!judgePlace({trueId:id,place:e.place,proof:[],settled:[]}).ok,id+': he gives the answer away');
  assert.equal(NUM[e.found],NUM[e.count]+1);const m=shift(id);let when=0;
  for(let i=0;i<route.length;i++){m.at=i;if(O.extraNow(m)){assert(i>0);assert(!['M6','M7','B2','M8','M9'].includes(route[i]));if(ZONE_OF[route[i]]?.zoneId===e.zone)when++;}}
  assert(when,`${id}: nothing of the route brings one to ${e.zone} while he stands there`);
  m.at=0;assert.equal(O.extraNow(m),null);m.at=route.findIndex((_,i)=>{m.at=i;return O.extraNow(m);});
  // He and the list are there, in this shift only.
  const zone=router.loadZone(e.zone);c.position.y=1.7;const room=zone.wings.find(w=>w.id===e.room);assert(room,e.room);
  const story=zone.crew.story,rect=room.rect,within=p=>p.x>=rect[0]&&p.x<=rect[2]&&p.z>=rect[1]&&p.z<=rect[3];
  const standing=()=>[...zone.crew.folk.filter(o=>!o.gone).map(o=>o.root.position),...(zone.folk||[]).map(f=>f.actor.position)].filter(within).length;
  assert.equal(standing(),NUM[e.count],`${id}: the list of ${e.room} is wrong about the others`);
  const other=shift(IDS[(IDS.indexOf(id)+1)%4],3);story.tick(1,{manager:other});if(O.EXTRA[other.currentIdentity].zone!==e.zone)assert(!story.extra&&!story.board);
  const lines=[];story.tick(1,{manager:m});assert(story.extra&&story.board);assert.equal(standing(),NUM[e.found]);
  story.tick(1,{manager:m,quiet:true,eye:new V((rect[0]+rect[2])/2,1.7,(rect[1]+rect[3])/2),ui:{showSubtitle:(who,text)=>lines.push(text)}});story.tick(1,{manager:m,quiet:true,eye:new V((rect[0]+rect[2])/2,1.7,(rect[1]+rect[3])/2),ui:{showSubtitle:(who,text)=>lines.push(text)}});assert.equal(lines.length,1);
  // Both can be reached and aimed at; he is not in anything, and nothing hangs over the list.
  zone.zoneGroup.updateMatrixWorld(true);for(const d of [...Object.values(zone.roomDoors||{}),...Object.values(zone.accessDoors||{})])d.setClosed?.(false);
  const p=story.extra.root.position;assert(!zone.colliders.some(b=>b.isBox3&&!b.isEmpty()&&!b.person&&b.intersectsBox(new B(new V(p.x-.16,.25,p.z-.16),new V(p.x+.16,1.6,p.z+.16)))),id+': he stands in something');
  const reach=(aim,name)=>{let n=0;for(const far of [1.3,1.8,2.2])for(let k=0;k<24;k++){const x=aim.x+far*Math.sin(k*Math.PI/12),z=aim.z+far*Math.cos(k*Math.PI/12);if(c.checkCollision(x,z)||c.supportedHeight(x,z)===null)continue;c.position.set(x,1.7,z);c.camera.position.set(x,1.7,z);c.camera.lookAt(aim);c.camera.updateMatrixWorld(true);c.updateRaycast();if(c.currentInteractable?.id===name)n++;}return n;};
  assert(reach(new V(p.x,1.2,p.z),'CREW_EXTRA')>=6,id+': one cannot speak to him');const seen=reach(story.board.position,'AWAKE_LIST');assert(seen>=5,`${id}: the list can be read from ${seen} places`);
  { // Behind the list there is bare wall and no other paper: everything one would see there lies in one plane.
    const at=story.board.position,face=story.board.getWorldDirection(new V()),side=new V(face.z,0,-face.x),ray=new THREE.Raycaster(),deep=[];ray.far=.60;story.board.visible=false;
    const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};
    for(const u of [-.31,-.24,-.15,0,.15,.24,.31])for(const v of [-.41,-.3,-.2,0,.2,.3,.41]){ray.set(at.clone().addScaledVector(side,u).add(new V(0,v,0)).addScaledVector(face,.12),face.clone().negate());const hit=ray.intersectObjects(zone.zoneGroup.children,true).find(h=>shown(h.object)&&!(h.object.material?.opacity<.2));assert(hit,id+': no wall behind the list');deep.push([hit.distance,hit.object.name]);}
    deep.sort((a,b)=>a[0]-b[0]);assert(deep.at(-1)[0]-deep[0][0]<.006,`${id}: the list hangs over ${deep[0][1]||'something'}, ${((deep.at(-1)[0]-deep[0][0])*1000).toFixed(0)} mm before the wall`);
    story.board.visible=true;
  }
  // Named: he is gone, one can walk there, the answer he gives away is crossed out and the true one is not.
  assert.equal(O.crossedPlace(m),null);const body=story.extra.body;assert(zone.colliders.includes(body));assert(O.keepExtra(m));assert(!O.keepExtra(m));story.dismiss();assert(!zone.colliders.includes(body)&&!story.extra.root.visible);
  assert.equal(O.extraNow(m),null);assert.equal(O.crossedPlace(m),e.place);story.tick(1,{manager:m});assert(!story.extra.root.visible);assert.equal(O.extraPages(id).length,3);assert(O.extraPages(id)[2].text.includes(place.label));
}
{ // At the sign-out the button that is known to be wrong is shut and says why; without him every place is open.
  const source=readFileSync(new URL('../src/ui/SignOutPanel.js',import.meta.url),'utf8');assert.match(source,/const returned=crossedPlace\(this\.manager\)===place\.id;/);assert.match(source,/said:returned\?EXTRA_TEXT\.crossed:''/);assert.match(source,/disabled:crossed/);
}
say('PASS 5 errands in any order, 6 doors, 4 lists that are right about everybody but one');process.exit(0);
