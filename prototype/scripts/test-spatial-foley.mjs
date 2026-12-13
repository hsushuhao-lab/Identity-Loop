import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {SoundManager} from '../src/audio/SoundManager.js';

function fixture() {
  const sound=new SoundManager(), camera=new PerspectiveCamera(), nodes=[], sources=[], pans=[];
  function node(fields={}) {
    const n={connect(to){this.to=to;},disconnect(){this.disconnected=true;},...fields};
    nodes.push(n);return n;
  }
  const fields=names=>Object.fromEntries(names.flatMap(k=>['X','Y','Z'].map(axis=>[k+axis,{value:0}])));
  sound.ctx={state:'running',currentTime:2,listener:fields(['position','forward','up']),destination:{},
    createBuffer(_,count,rate){const data=new Float32Array(count);return {rate,getChannelData:()=>data};},
    createBufferSource(){const src=node({start(t){this.time=t;},stop(){this.stopped=true;}});sources.push(src);return src;},
    createPanner(){const p=node(fields(['position']));pans.push(p);return p;},
    createGain:()=>node({gain:{}}),createBiquadFilter:()=>node({frequency:{}})
  };
  camera.position.set(0,1.7,2);sound.updateSpatialListener(camera);
  return {sound,camera,nodes,sources,pans,position:new Vector3(1,.9,-3)};
}

test('locked, suspended, muted or hidden cues allocate no resources',()=>{
  const {sound,position,nodes}=fixture();
  const play=()=>sound.playSpatialCue('paper',position);
  assert(!play());sound.userUnlocked=true;sound.ctx.state='suspended';assert(!play());
  sound.ctx.state='running';sound.isMuted=true;assert(!play());sound.isMuted=false;
  globalThis.document={hidden:true};
  try{assert(!play());}finally{delete globalThis.document;}
  assert.equal(nodes.length,0);
});

test('three distinct bounded waveforms, fixed source, head tracking, reflection and cleanup',()=>{
  const {sound,camera,nodes,sources,pans,position}=fixture();
  sound.userUnlocked=true;
  const buffers=new Set();
  for(const kind of ['knock','wheel','paper','paper']){
    assert(sound.playSpatialCue(kind,position));assert(!sound.playSpatialCue(kind,position));
    const [dry,wet]=sources.slice(-2);
    buffers.add(dry.buffer);assert.equal(wet.buffer,dry.buffer);
    assert(Math.abs(wet.time-dry.time-.037)<1e-6);assert.equal(wet.to.type,'lowpass');
    assert.equal(pans.at(-2).panningModel,'HRTF');
    assert.notEqual(pans.at(-1).positionX.value,pans.at(-2).positionX.value);
    const data=dry.buffer.getChannelData(0);
    const peak=Math.max(...data.map(Math.abs));
    assert(peak>.04&&peak<.38);assert(data.length<=dry.buffer.rate*1.25);
    camera.position.x=.5;camera.rotation.y=Math.PI/2;sound.updateSpatialListener(camera);
    assert.equal(sound.ctx.listener.positionX.value,.5);
    assert(Math.abs(sound.ctx.listener.forwardX.value+1)<.00001);
    assert.equal(pans.at(-2).positionX.value,position.x);
    wet.onended();assert(!sound.spatialVoice);assert(nodes.every(n=>n.disconnected));
  }
  assert.equal(buffers.size,3);
});

test('muting and leaving the floor stop both paths immediately',()=>{
  const {sound,camera,nodes,sources,position}=fixture();sound.userUnlocked=true;
  assert(sound.playSpatialCue('wheel',position));sound.isMuted=true;sound.updateSpatialListener(camera);
  assert(!sound.spatialVoice);sound.isMuted=false;
  assert(sound.playSpatialCue('knock',position));sound.stopSpatialCue();sound.stopSpatialCue();
  assert(sources.every(s=>s.stopped));assert(nodes.every(n=>n.disconnected));
});
