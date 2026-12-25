// The man in bay 01 is still there after he has been spoken to. He is gone only once the
// player has left the floor, and the next time round he has not arrived yet.
import assert from 'node:assert/strict';
const log=console.log;console.log=console.info=()=>{};
const {IdentityRouteDirector}=await import('../src/story/IdentityRouteDirector.js');
const {IDENTITY_ROUTES}=await import('../src/story/IdentityRoutes.js');
const {getIdentityRouteScene}=await import('../src/story/IdentityRouteScenes.js');
let shown=null;const HIM='2F_JANE_DOE_ASSESSMENT';
let routes=0;
for(const identity of Object.keys(IDENTITY_ROUTES)){
  const d=Object.create(IdentityRouteDirector.prototype);
  d.worldRouter={activeZoneId:'first_campus_2f',activeZoneInstance:{setIdentityAssessmentActive:v=>shown=v}};
  const at=(beats,index)=>{d.beats=beats;d.beatIndex=index;d.syncAssessmentPresence();return shown;};
  for(const [n,step] of IDENTITY_ROUTES[identity].entries()){
    const beats=getIdentityRouteScene(step,identity),first=beats.findIndex(b=>b.bind?.ids?.includes(HIM));
    if(first<0)continue;routes++;
    for(let i=0;i<beats.length;i++)assert.equal(at(beats,i),i>=first,`${identity} ${step}:${i+1}`);
    const next=getIdentityRouteScene(IDENTITY_ROUTES[identity][n+1],identity);
    assert.equal(at(next,0),true,`${identity}: he vanishes in front of the player`);
    d.worldRouter.activeZoneId='first_campus_4f';at(next,0);d.worldRouter.activeZoneId='first_campus_2f';
    assert.equal(at(next,0),false,`${identity}: nobody saw him go`);
    const words=beats.flatMap(b=>JSON.stringify(b.play)).join('');
    assert.doesNotMatch(words,/床空了|床是空的|人走了/,`${identity}: the words say he is gone while he lies there`);
  }
}
console.log=log;assert.equal(routes,4);console.log('PASS the ER patient stays on all four routes');
