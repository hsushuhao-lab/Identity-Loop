// These short transients are printed once per context, only on first use.
// Mono feeds a head-related direct path and a darker return from across the hall.
const samples = new WeakMap();
const tau = Math.PI * 2;
function foley(ctx, kind) {
  if (!samples.has(ctx)) samples.set(ctx, new Map());
  const bank = samples.get(ctx);
  if (bank.has(kind)) return bank.get(kind);
  const rate = 24000;
  const duration = kind==='wheel' ? 1.25 : kind==='knock' ? .65 : .82;
  const buffer = ctx.createBuffer(1, Math.ceil(rate * duration), rate);
  const data = buffer.getChannelData(0);
  let seed = 316;
  function stroke(at, length, level, hz) {
    let phase = 0, low = 0, previous = 0;
    for (let i = 0; i < length * rate; ++i) {
      const t = i / rate, x = t / length;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      low += .16 * (noise - low);
      let sound;
      if (kind === 'knock') {
        // Plywood flex plus the short, dull impact of a knuckle.
        sound = Math.exp(-7*x) * (.7*Math.sin(tau*hz*t) + .24*Math.sin(tau*hz*2.68*t) + low*Math.exp(-25*x));
      } else if (kind === 'step') {
        sound=Math.exp(-9*x)*Math.sin(tau*hz*t)+low*Math.exp(-4*x)+.07*noise*Math.sin(Math.PI*x);
      } else if (kind === 'wheel') {
        // Uneven caster bearing, slowing between turns.
        phase += tau * hz * (1 - .33*x + .045*Math.sin(46*t) + .025*low) / rate;
        sound = Math.exp(-4*x) * (low + .38*Math.sin(phase) + .13*Math.sin(2.09*phase));
      } else {
        const crackle = noise - previous;
        previous = noise;
        sound = (crackle*.32 + low) * Math.sin(Math.PI*x) * (.72 + .28*Math.cos(tau*hz*t));
      }
      data[Math.round(at * rate) + i] += level * Math.min(1,i/45,(length*rate-i)/150) * sound;
    }
  }
  if (kind === 'knock') {
    stroke(0,.24,.18,158); stroke(.34,.29,.13,142);
  } else if (kind === 'step') {
    stroke(0,.21,.21,101);stroke(.11,.14,.09,77);
    stroke(.46,.22,.26,94);stroke(.56,.19,.12,72);
  } else if (kind === 'wheel') {
    stroke(0,.34,.12,695); stroke(.31,.41,.16,623); stroke(.76,.48,.11,572);
  } else {
    stroke(0,.22,.085,57); stroke(.13,.39,.12,33); stroke(.56,.24,.057,18);
  }
  bank.set(kind,buffer);
  return buffer;
}

// Web Audio and Three share the same right-handed world. Column two is
// camera up including tilt, and the optical axis is negative local Z.
export function orientListener(ctx, camera) {
  camera.updateWorldMatrix(true,false);
  const e = camera.matrixWorld.elements, l = ctx.listener;
  if (l.positionX) {
    l.positionX.value=e[12]; l.positionY.value=e[13]; l.positionZ.value=e[14];
    l.forwardX.value=-e[8]; l.forwardY.value=-e[9]; l.forwardZ.value=-e[10];
    l.upX.value=e[4]; l.upY.value=e[5]; l.upZ.value=e[6];
  } else {
    l.setPosition(e[12],e[13],e[14]);
    l.setOrientation(-e[8],-e[9],-e[10],e[4],e[5],e[6]);
  }
}

export function startFoley(ctx, kind, position, camera, done, destination = ctx.destination) {
  orientListener(ctx,camera);
  const buffer = foley(ctx,kind);
  const start = ctx.currentTime;
  const paths = [];
  const eye = camera.matrixWorld.elements;
  const dx=eye[12]-position.x, dz=eye[14]-position.z;
  // Approximate a side wall two metres from the corridor centre line.
  const acrossX = Math.abs(dx) < Math.abs(dz);
  for (const reflected of [false,true]) {
    const src=ctx.createBufferSource(), pan=ctx.createPanner();
    const x=position.x+(reflected && acrossX ? Math.sign(dx || 1)*4 : 0);
    const z=position.z+(reflected && !acrossX ? Math.sign(dz || 1)*4 : 0);
    src.buffer=buffer;
    pan.panningModel=reflected?'equalpower':'HRTF';
    pan.distanceModel='inverse'; pan.refDistance=1.65; pan.rolloffFactor=.75;
    if(pan.positionX) {
      pan.positionX.value=x; pan.positionY.value=position.y; pan.positionZ.value=z;
    } else pan.setPosition(x,position.y,z);
    const nodes=[src,pan];
    if(reflected) {
      const filter=ctx.createBiquadFilter(), gain=ctx.createGain();
      filter.type='lowpass'; filter.frequency.value=kind==='knock'?540:1620;
      gain.gain.value=.29;
      nodes.splice(1,0,filter,gain);
    }
    for(let i=1;i<nodes.length;i++)nodes[i-1].connect(nodes[i]);
    pan.connect(destination || ctx.destination);
    paths.push(nodes);
    src.start(start+(reflected ? .037 : 0));
  }
  function release() {
    paths[1][0].onended=null;
    for(const nodes of paths)for(const node of nodes)node.disconnect();
    done();
  }
  paths[1][0].onended=release;
  return {stop() {
    paths[1][0].onended=null;
    for(const [source] of paths)source.stop();
    release();
  }};
}
