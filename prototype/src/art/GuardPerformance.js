import * as THREE from 'three';

const {clamp,damp,smoothstep} = THREE.MathUtils;

// The reflection print is behind Wang's right shoulder. Bake the gesture
// as ordinary joint tracks on the shared rig so it can also be exported.
export function photoGesture(idle) {
  const pose=(name,...keys)=>new THREE.QuaternionKeyframeTrack(name+'.quaternion',
    keys.map(k=>k[0]),keys.flatMap(([,x,y=0,z=0])=>
      new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z)).toArray()));
  const direction=(x,y,z)=>new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0,-1,0),new THREE.Vector3(x,y,z).normalize());
  const shoulder=direction(-.92,.35,.08);
  const forearm=direction(-.78,.79,-.19);
  const palm=direction(-.94,.012,-.32);
  const lift=(name,from,to,start,end)=>new THREE.QuaternionKeyframeTrack(name+'.quaternion',
    [0,start,end],[...from.toArray(),...from.toArray(),...to.toArray()]);
  const rest=name=>new THREE.Quaternion().fromArray(idle.tracks.find(t=>t.name===name+'.quaternion').values);
  return new THREE.AnimationClip('ShowReflection',1.2,[
    ...idle.tracks.filter(t=>/^(ArmL|ElbowL|WristL)\./.test(t.name)).map(t=>t.clone().trim(0,1.2)),
    pose('Spine',[0,.015],[.23,.016],[.9,.036,-.36,-.035],[1.2,.027,-.33,-.02]),
    pose('Head',[0,-.055],[.1,-.045,-.08],[.42,-.09,-.54,.055],[1.2,-.075,-.48,.03]),
    pose('Neck',[0,0],[.13,0],[.63,.02,-.48],[1.2,.01,-.46]),
    ...['EyeR','EyeL'].map(name=>pose(name,[0,-.04],[.085,-.07,-.28],[.55,-.04,-.16])),
    lift('ArmR',rest('ArmR'),shoulder,.28,.94),
    lift('ElbowR',rest('ElbowR'),shoulder.clone().invert().multiply(forearm),.22,.83),
    lift('WristR',new THREE.Quaternion(),forearm.clone().invert().multiply(palm),.51,1.03),
    ...[1,2,3].map(i=>pose('Digit'+i+'R',[0,0],[.48,.09],[.98,.56+i*.1]))
  ]);
}

// What is on the page moves him: the print behind his shoulder, and his duty
// book, whether he talks about it or it is being read to the player.
const PRINT=/掛著一張舊照片|後面牆上這張/;
const BOOK=/^值勤簿|出入簿|簿上|簿子(?!是公物)/;

/** line: his own words, the only ones that move the jaw. page: speaker and text on screen. */
export function guardPerformance(root,clips) {
  const mixer=new THREE.AnimationMixer(root);
  const actions=Object.fromEntries(clips.map(clip=>[clip.name,mixer.clipAction(clip).play()]));
  const {Idle,Listen,Blink,Speak,LookLeft,LookRight,DeskCall}=actions;
  const point=mixer.clipAction(photoGesture(Idle.getClip())).play();
  for(const action of [point,DeskCall]){
    action.setLoop(THREE.LoopOnce,1);
    action.paused=true;
    action.clampWhenFinished=true;
  }
  let attention=0,turn=0,previous='',time=0,shown='',pageTime=0,pointHold=0;
  return (dt,visitor,ringing,line,reduced,page=line)=>{
    if(reduced)dt=0;
    if(line!==previous){
      previous=line;
      time=0;
      Speak.time=0;
    }
    if(page!==shown){
      shown=page;
      pageTime=0;
      // A full sentence points back to the print. Let the hand settle even
      // if the player turns the page during the gesture.
      if(PRINT.test(page))pointHold=3.4;
    }
    time+=dt;
    pageTime+=dt;
    const near=visitor.z>Math.abs(visitor.x)*.55?1-smoothstep(Math.hypot(visitor.x,visitor.z),2.65,4.2):0;
    const ledger=BOOK.test(page) && pageTime<1.65;
    attention=damp(attention,ledger?0:near,5,dt);
    turn=damp(turn,ledger?-.34:near*clamp(Math.atan2(visitor.x,Math.max(.1,visitor.z))/.48,-1,1),6,dt);
    if(ringing||reduced)pointHold=0;
    pointHold=Math.max(0,pointHold-dt);
    point.time=reduced?0:clamp(point.time+dt*(pointHold?1:-1.25),0,point.getClip().duration);
    DeskCall.time=reduced?0:clamp(DeskCall.time+dt*(ringing?1:-1.35),0,DeskCall.getClip().duration);
    const call=smoothstep(DeskCall.time,0,.22);
    point.weight=smoothstep(point.time,0,.11)*(1-call);
    DeskCall.weight=call;
    const free=1-call-point.weight;
    Idle.weight=free;
    Listen.weight=attention*free;
    LookLeft.weight=Math.max(0,-turn)*free;
    LookRight.weight=Math.max(0,turn)*free;
    Blink.weight=reduced?0:1;
    // Stop moving the jaw when a player lingers over a subtitle.
    Speak.weight=!reduced && line ? (1-call)*(1-smoothstep(time,line.length*.18,line.length*.18+.18)) : 0;
    mixer.update(dt);
    root.updateMatrixWorld(true);
  };
}
