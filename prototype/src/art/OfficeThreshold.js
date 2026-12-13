import * as THREE from 'three';
import {soundManager} from '../audio/SoundManager.js';

// All dimensions are local to the hinged leaf. The inspection slip fits the
// narrow stile between the glass moulding and the hinge.
function printedLayer(parent, name, paint, size, position) {
  const canvas = document.createElement('canvas');
  canvas.width = name === 'ShiftSeal' ? 144 : 256;
  canvas.height = name === 'ShiftSeal' ? 640 : 256;
  paint(canvas.getContext('2d'));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({map, transparent:true, depthWrite:false});
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...size), material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.rotation.y = Math.PI;
  mesh.renderOrder = 3;
  mesh.raycast = () => {};
  parent.add(mesh);
  return mesh;
}

function inspectionSlip(c) {
  let seed = 316;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  c.beginPath();
  c.moveTo(8,13);
  c.lineTo(132,8);
  for(let y=12;y<=580;y+=4)c.lineTo(130+rand()*6,y);
  for(let x=132;x>=6;x-=3)c.lineTo(x,588+rand()*18+18*Math.sin(x*.06));
  for(let y=580;y>=12;y-=3)c.lineTo(7+rand()*5,y);
  c.closePath();
  c.clip();
  const g=c.createLinearGradient(0,0,98,570);
  g.addColorStop(0,'#773e1b');g.addColorStop(.11,'#caa46c');
  g.addColorStop(.48,'#bca463');g.addColorStop(.84,'#a27a4e');g.addColorStop(1,'#663a1d');
  c.fillStyle=g;c.fillRect(0,0,144,640);
  c.strokeStyle='#66241a';c.lineWidth=3;c.strokeRect(20,38,102,545);
  c.lineWidth=1;c.strokeRect(25,44,92,535);
  c.textAlign='center';c.fillStyle='#451e13';c.font='bold 18px serif';
  c.fillText('青嶺醫院',71,70);
  c.font='bold 48px serif';
  Array.from('夜班離室請上鎖').forEach((letter,i)=>c.fillText(letter,70,136+i*54));
  c.font='16px serif';c.fillText('八十七年十月',71,498);
  c.save();c.translate(74,532);c.rotate(-.28);
  c.strokeStyle=c.fillStyle='#872119c9';c.lineWidth=5;
  c.beginPath();c.arc(0,0,49,0,Math.PI*2);c.stroke();
  c.font='bold 24px serif';c.fillText('總務',0,-2);c.fillText('查驗',0,25);c.restore();
  for(let i=0;i<6900;i++){
    c.fillStyle=rand()>.4?'#3617002e':'#e4d48c40';
    c.fillRect(rand()*144,rand()*640,rand()*2,rand()**6*8+.6);
  }
  for(const y of [176,341,465]){
    c.fillStyle='#391d0c62';c.fillRect(0,y,144,3);
    c.fillStyle='#fbe9ac4a';c.fillRect(0,y+3,144,2);
  }
  c.fillStyle='#4b2c1d';c.fillRect(50,28,37,6);
  c.fillStyle='#e2cfad';c.fillRect(50,28,35,2);
}

function privacyShadow(c) {
  // Defocused backlight on the opposite side of the wired pane.
  c.filter='blur(7px)';
  c.fillStyle='#071410';
  c.beginPath();
  c.moveTo(33,269);c.bezierCurveTo(40,216,70,221,98,197);
  c.lineTo(99,177);c.quadraticCurveTo(70,165,69,114);
  c.bezierCurveTo(54,5,176,5,177,93);
  c.quadraticCurveTo(175,105,188,125);
  c.lineTo(176,129);c.quadraticCurveTo(173,170,145,173);
  c.lineTo(145,194);c.bezierCurveTo(165,218,214,193,226,270);c.fill();
  c.filter='blur(2px)';
  c.strokeStyle='#13221c9c';c.lineWidth=2;
  for(let i=0;i<18;i++){
    const x=70+Math.sin(i*3.7)*6;
    c.beginPath();c.moveTo(x,99);c.quadraticCurveTo(x-2,148,x-9+i,177+i*2);c.stroke();
  }
}

export function dressOfficeThreshold(panel) {
  const slip = printedLayer(panel,'ShiftSeal',inspectionSlip,[.116,.506],[-.424,.34,-.0368]);
  slip.rotation.z = .037;
  const shadow = printedLayer(panel,'BehindPrivacyGlass',privacyShadow,[.477,.52],[0,.49,-.002]);
  shadow.visible = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let observed = false, gone = false, elapsed = 0;
  const forward = new THREE.Vector3();
  return (camera, delta, opened) => {
    if (gone) return;
    const {x,y,z} = camera.position;
    const dx=2.4-x, dz=2.46-z;
    const distance=Math.hypot(dx,dz);
    camera.getWorldDirection(forward);
    const looking=dz>0 && distance<4 && (forward.x*dx+forward.y*(1.63-y)+forward.z*dz)>.91*distance;
    if (opened || (observed && (!looking || distance<1.12))) {
      shadow.visible=false;
      gone=true;
      if (!opened && distance<2.5) soundManager.playDoorLockClack();
      return;
    }
    if (!looking || distance<1.12) return;
    elapsed+=delta;
    observed=true;
    shadow.visible=true;
    shadow.material.opacity=reduced ? .73 : .81*THREE.MathUtils.smoothstep(elapsed,.18,1.38);
  };
}
