import * as THREE from 'three';

// Each panel sits under an existing fixture. Uneven output gives the eyes
// separate landmarks to adjust to as they travel: desk, clinical bay, exhibit,
// or the next lit stretch of bridge.
export const NIGHT_DEPTH = {
  first_campus_1f: {
    fill: .40, sky: 0xa9c2bd, ground: 0x8a7658,
    task: { name: 'OldGuardPost_WarmTaskLight', tone: 0xffc084, intensity: .74 },
    lamps: [
      { guide: true, at: [-8.6, 3.85, -5.4], target: [-11, 1.08, -4.6], tone: 0xffdaaa, intensity: 5.9, size: [3.3, 1.3] },
      { at: [-8, 3.84, 1.7], tone: 0xffe0ae, intensity: 8.4, size: [2.3, 2.3] },
      { at: [2, 3.85, -3], target: [2, 1.12, -.5], tone: 0xdbe6e2, intensity: 6.4, size: [4.2, 1.6] },
      { at: [3, 3.8, 4.35], target: [3, 1.3, 6.4], tone: 0xffd9a0, intensity: 9.5, size: [8.6, .62] },
      { at: [12, 3.85, 0], tone: 0xf0e2c2, intensity: 6.2, size: [4.2, 1.6] }
    ],
    haze: [{ at: [2, 3.89, -3], color: 0xdce9f1, drop: 2.45, width: 1.5, amount: .095 }]
  },
  first_campus_2f: {
    fill: .40, sky: 0x86afb3, ground: 0x69705d,
    lamps: [
      { at: [-8, 3.05, -2.8], tone: 0xc6d8da, intensity: 3.65, size: [2.05, .95] },
      { at: [0, 3.05, 0], tone: 0x789c9c, intensity: 1.25, size: [1.75, .85] },
      { passing: true, at: [8, 3.05, 0], tone: 0xd2e1e3, intensity: 4.35, size: [2.1, .95] },
      { at: [16, 3.05, 0], tone: 0xb5c9cc, intensity: 2.65, size: [1.75, .85] },
      { at: [3.5, 3.05, 6], target: [3.5, 1.1, 3.55], tone: 0xf0c58a, intensity: 5.4, size: [1.9, .74] },
      { at: [14.5, 3.05, 6.5], tone: 0xd5e6e4, intensity: 5.9, size: [3.45, .93] },
      { at: [3.5, 3.05, -6.5], tone: 0xcce2eb, intensity: 4.4, size: [1.85, .94] },
      { at: [12.15, 1.11, -8.68], target: [12.9, .78, -8.52], tone: 0xffbf7e, intensity: 9.2, size: [.34, .27] }
    ],
    haze: [{ at: [8, 3.09, 0], color: 0xc2deed, drop: 1.95, width: 1.35, amount: .12 }]
  },
  first_campus_3f: {
    fill: .39, sky: 0x94bfc1, ground: 0x716757,
    lamps: [
      { at: [-8, 3.05, 2.5], tone: 0xc3d2d6, intensity: 2.2, size: [2.7, .85] },
      { at: [2.5, 3.05, 0], tone: 0xa0c9ce, intensity: 3.5, size: [1.45, .61] },
      { at: [14, 3.05, 0], tone: 0xb0cacc, intensity: 1.5, size: [1.3, .57] },
      { at: [8, 3.01, 5.5], tone: 0xf3d2a7, intensity: 2.55, size: [1.28, .66] },
      { at: [5.16, 1.07, 6.43], tone: 0xffbe76, intensity: 8.1, size: [.34, .23] }
    ],
    haze: [{ at: [2.5, 3.08, 0], color: 0xc6e7ed, drop: 1.35, width: 1.42, amount: .095 }]
  },
  first_campus_4f: {
    fill: .385, sky: 0x8fb8be, ground: 0x746656,
    lamps: [
      { at: [0, 3.05, 1], tone: 0xe5e8e0, intensity: 3.25, size: [2.5, .95] },
      { at: [-11, 3.05, 6], tone: 0xf8d4af, intensity: 2.1, size: [1.45, .70] },
      { at: [-6, 3.05, -4], tone: 0xd5e1e2, intensity: 2.9, size: [1.8, .85] },
      { passing: true, at: [0, 3.05, -12], target: [-2.75, .72, -11.9], tone: 0xd5ddd4, intensity: 2.75, size: [1.7, .85] },
      { guide: true, at: [0, 3.05, -18], tone: 0xd4e9e9, intensity: 4.8, size: [1.7, .85] },
      { at: [6, 3.05, -4], tone: 0xe5edeb, intensity: 5.2, size: [2.15, .95] }
    ],
    haze: [{ at: [0, 3.09, -18], color: 0xc6ebf1, drop: 2.55, width: 1.15, amount: .15 }]
  },
  first_campus_8f: {
    fill: .39, sky: 0xb7c4cd, ground: 0x9a8775,
    lamps: [
      { at: [-15.4, 3.05, -8.8], target: [-18.7, 1.5, -8.8], tone: 0xd9e2e4, intensity: 4.4, size: [2.2, .91] },
      { at: [-8.2, 3.05, -9.2], tone: 0xd9d6c4, intensity: 3.4, size: [2.2, .91] },
      { at: [-11, 3.05, 4.5], tone: 0xd6e0dc, intensity: 3.2, size: [2.0, .8] },
      { guide: true, passing: true, at: [-2, 3.05, 0], target: [-1.57, 1.34, 1.45], tone: 0xffcf92, intensity: 4.6, size: [1.65, .9] }
    ],
    haze: [{ at: [-2, 3.08, 0], color: 0xffe0b0, drop: 1.65, width: 1.25, amount: .085 }]
  },
  skybridge: {
    fill: .41, sky: 0x9cb9c9, ground: 0x778882,
    lamps: [
      { at: [5, 3.06, -.25], tone: 0xccdedc, intensity: 3.3, size: [2.8, 1.20] },
      { passing: true, at: [18, 3.06, -.25], tone: 0xf1cc9e, intensity: 2.0, size: [2.1, .94] },
      { at: [33, 3.06, -.25], tone: 0xc6e4ee, intensity: 4.5, size: [2.65, .96] },
      { at: [40, 3.06, .25], tone: 0x9db9bd, intensity: 1.3, size: [2.55, .80] },
      { at: [55, 3.06, .25], tone: 0xe5b887, intensity: 4.55, size: [2.4, 1.12] }
    ],
    tubes: new Map([[5,0xcfdfdc],[12,0x62787b],[18,0xe1c5a5],[25,0x61747b],
      [33,0xcfecf5],[40,0x9ab9be],[48,0x657e83],[55,0xf2d2a7]]),
    haze: [
      { at: [33, 3.09, -.25], color: 0xb0dcf2, drop: 2.35, width: 1.15, amount: .17 },
      { at: [55, 3.09, .25], color: 0xeaca9b, drop: 2.35, width: 1.20, amount: .18 }
    ]
  },
  second_campus_1f: {
    fill: .49, sky: 0xafc1c9, ground: 0x887f73,
    lamps: [
      { at: [72.98, 1.47, -4.78], target: [73.77, 1.17, -4.46], tone: 0xffc183, intensity: 10.5, size: [.42, .28] },
      { at: [72, 2.63, -8.27], target: [72.1, .3, -11.2], tone: 0xaec9d7, intensity: 4.0, size: [1.30, .55] }
    ],
    haze: [{ at: [72, 3.09, -4], color: 0xffdab1, drop: 1.6, width: 1.2, amount: .08 }]
  }
};

// Arm outside the light pool. Spawning below a tube cannot trigger a dip.
export function passingShade(panel, zone, onPass) {
  if (zone.shadePassed || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const normal = panel.intensity;
  let armed = false, elapsed = 0;
  return (position, delta) => {
    if (!zone.shadePassed) {
      const d = Math.hypot(position.x-panel.position.x, position.z-panel.position.z);
      if (d > 5) armed = true;
      if (!armed || d > 3.8) return;
      zone.shadePassed = true;
    }
    if (elapsed >= 3) return;
    if (elapsed < 1 && elapsed+delta >= 1) onPass();
    elapsed += delta;
    const shade = THREE.MathUtils.smoothstep(elapsed,0,1.1)*(1-THREE.MathUtils.smoothstep(elapsed,1.6,3));
    panel.intensity = normal*(1-.78*shade);
  };
}

let scatterMaterial;
function fixtureScatterMaterial() {
  if (scatterMaterial) return scatterMaterial;

  const size = 48;
  const light = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = y / (size - 1);
    for (let x = 0; x < size; x++) {
      const side = Math.sin(Math.PI * x / (size - 1)) ** 2.8;
      const length = v ** 1.6 * THREE.MathUtils.smoothstep(1 - v, 0, .09);
      const i = (y * size + x) * 4;
      // Dry crayon skips across the paper, with a warmer rim on a few
      // bristles. The UVs widen with the shaft instead of the viewport.
      const bristle=.5+.5*Math.cos(2.43*x+.37*Math.cos(v*13));
      const fleck=((x*81+y*13+x*y*3)%19)/19;
      const stroke=.54+.26*Math.cos(.84*x+v)+bristle**3+fleck*.52;
      light[i]=bristle>.8?255:199;
      light[i+1]=239;
      light[i+2]=bristle>.8?174:255;
      light[i+3]=Math.min(255,Math.round(side*length*stroke*274));
    }
  }
  const map = new THREE.DataTexture(light, size, size);
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  scatterMaterial = new THREE.MeshBasicMaterial({
    map, vertexColors: true, side: THREE.DoubleSide, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  });
  return scatterMaterial;
}

export function addFixtureScatter(group, shafts, level) {
  const points = [], uv = [], colors = [], triangles = [];
  for (const {at: [x, y, z], color, drop, width, amount} of shafts) {
    const tint = new THREE.Color(color).multiplyScalar(amount * level);
    // Two soft sections approximate a beam without a fullscreen fog pass.
    for (const [dx, dz] of [[1, 0], [0, 1]]) {
      const first = points.length / 3;
      const tip = width * .32, skirt = width * .65;
      points.push(x - dx * skirt, y - drop, z - dz * skirt, x + dx * skirt, y - drop, z + dz * skirt,
        x + dx * tip, y, z + dz * tip, x - dx * tip, y, z - dz * tip);
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      for (let vertex = 0; vertex < 4; vertex++) colors.push(tint.r, tint.g, tint.b);
      triangles.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(triangles);
  const scatter = new THREE.Mesh(geometry, fixtureScatterMaterial());
  scatter.name = 'NightFixtureScatter';
  scatter.raycast = () => {};
  addDust(scatter, shafts, level);
  group.add(scatter);
}

// One point cloud for all shafts. The existing render loop supplies its clock,
// so changing floors leaves no animation callback, listener or texture running.
let dustMaterial;
function addDust(scatter, shafts, level) {
  const motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  if (motion?.matches) return;
  const positions = [], colors = [], phases = [];
  for (const {at:[x,y,z], color, drop, width, amount} of shafts) {
    const tint = new THREE.Color(color).multiplyScalar(amount * level * 3);
    for (let i = 0; i < 26; i++) {
      const phase = i * 2.39996;
      const height = .12 + .76 * ((i * 17 % 26) / 26);
      const radius = width * (.05 + .31 * ((i * 7 % 26) / 26)) * (1 - .4 * height);
      positions.push(x + Math.cos(phase) * radius, y - drop * (1 - height), z + Math.sin(phase) * radius);
      colors.push(tint.r, tint.g, tint.b);
      phases.push(phase);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('phase', new THREE.Float32BufferAttribute(phases, 1));
  geometry.computeBoundingSphere();
  geometry.boundingSphere.radius += .15;
  dustMaterial ??= new THREE.ShaderMaterial({
    vertexColors:true, transparent:true, depthWrite:false, toneMapped:false,
    blending:THREE.AdditiveBlending, uniforms:{seconds:{value:0}},
    vertexShader:`
      attribute float phase;
      uniform float seconds;
      varying vec3 tint;
      void main() {
        float t = phase + seconds * (.32 + .09 * sin(phase));
        vec3 drift = vec3(.065*sin(t), .104*cos(.73*t), .051*cos(t));
        vec4 view = modelViewMatrix * vec4(position + drift, 1.);
        tint = color * (.65 + .35 * cos(t)) * smoothstep(.22, .7, -view.z);
        gl_Position = projectionMatrix * view;
        gl_PointSize = clamp(7. / max(1., -view.z), 1.2, 3.6);
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main() {
        vec2 d = gl_PointCoord - .5;
        gl_FragColor = vec4(tint, .62 * (1. - smoothstep(.0, .25, dot(d,d))));
      }`
  });
  const dust = new THREE.Points(geometry, dustMaterial);
  dust.name = 'NightFixtureDust';
  dust.raycast = () => {};
  dust.onBeforeRender = () => {
    if (!motion?.matches) dustMaterial.uniforms.seconds.value = performance.now() * .001;
  };
  scatter.geometry.addEventListener('dispose', () => geometry.dispose());
  scatter.add(dust);
}
