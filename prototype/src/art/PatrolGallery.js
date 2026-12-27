import * as THREE from 'three';
import { preloadArtPass2Image } from './ArtPass2Assets.js';
import { OFFICE_316 } from '../world/Level3FBlockout.js';

// A fired-tile mountain panorama for the east end of the administrative corridor.
// All marks share one texture. The seams follow the tile, rather than the mountain.
function paintRidges(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#789c99');
  sky.addColorStop(.65, '#ead7ad');
  sky.addColorStop(1, '#e6b481');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffe7b1';
  ctx.beginPath(); ctx.arc(w * .72, h * .27, h * .095, 0, Math.PI * 2); ctx.fill();
  const ridge = (x, layer) => h * (.32 + layer * .125 +
    .055 * Math.sin(x * .009 + layer * 1.8) + .036 * Math.sin(x * .021 - layer) +
    .014 * Math.sin(x * .057 + layer) - .12 * Math.cos(x / w * Math.PI * 2));
  ['#a0aaa0', '#799591', '#537c78', '#365f60', '#1f484c'].forEach((color, layer) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 2) ctx.lineTo(x, ridge(x, layer));
    ctx.lineTo(w, h); ctx.fill();
    ctx.strokeStyle = 'rgba(235,224,183,.22)'; ctx.lineWidth = 1;
    for (let offset = 4; offset <= 48; offset += 7) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y = ridge(x + offset * .7, layer) + offset;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });
  for (let x = 0; x < w; x += 128) {
    ctx.fillStyle = 'rgba(26,47,46,.30)'; ctx.fillRect(x, 0, 2, h);
    ctx.fillStyle = 'rgba(255,244,213,.26)'; ctx.fillRect(x + 2, 0, 1, h);
  }
  for (let y = 0; y < h; y += 128) {
    ctx.fillStyle = 'rgba(26,47,46,.30)'; ctx.fillRect(0, y, w, 2);
    ctx.fillStyle = 'rgba(255,244,213,.26)'; ctx.fillRect(0, y + 2, w, 1);
  }
}

function signFace(root, name, pixels, size, position, yaw, paint) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = pixels;
  paint(canvas.getContext('2d'), ...pixels);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(...size),
    new THREE.MeshStandardMaterial({map, roughness:.59, emissive:0xffffff, emissiveMap:map, emissiveIntensity:.22}));
  face.name = name;
  face.position.set(...position);
  face.rotation.y = yaw;
  root.add(face);
  return face;
}

export function installPatrolGallery(root, materials) {
  const trim = (position, size, material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    root.add(mesh);
  };
  const enamel = new THREE.MeshStandardMaterial({color:0x315950, roughness:.52});
  const brass = new THREE.MeshStandardMaterial({color:0xaf996f, metalness:.56, roughness:.43});
  // Wainscot dies into the existing walls; the public passage and door swings stay clear.
  // It stops at the door of the archive.
  for(const [a,b] of [[16.03,20.70],[22.50,23.39]]){
    trim([(a+b)/2,.43,1.685],[b-a,.86,.024],enamel);
    trim([(a+b)/2,.865,1.667],[b-a,.022,.04],brass);
  }
  trim([23.38,.43,0],[.024,.86,3.36],enamel);
  trim([23.364,.865,0],[.04,.022,3.36],brass);
  trim([19.69,.003,1.33],[7.35,.004,.045],enamel);
  trim([23.23,.003,0],[.045,.004,2.70],enamel);
  // At 316 the player faces +Z. The east wing is to their left (+X).
  signFace(root, '316_PatrolDirection', [768, 160], [.89, .185], [OFFICE_316.door-1.15, 1.55, 2.27], Math.PI, ctx => {
    ctx.fillStyle = '#173d42'; ctx.fillRect(0, 0, 768, 160);
    ctx.fillStyle = '#e3bc78'; ctx.fillRect(0, 0, 12, 160);
    ctx.font = 'bold 78px sans-serif'; ctx.fillText('←', 27, 109);
    ctx.fillStyle = '#fff2d6'; ctx.font = 'bold 58px sans-serif'; ctx.fillText('警衛查哨點', 145, 80);
    ctx.fillStyle = '#d8cfad'; ctx.font = '29px sans-serif'; ctx.fillText('東廊端　／　山景壁畫', 148, 130);
  });
  trim([23.355, 1.72, 0], [.07, 1.58, 3.14], materials.metal);
  const mural = signFace(root, 'PatrolRidgeMural', [1024, 512], [3.05, 1.5], [23.315, 1.72, 0], -Math.PI / 2, paintRidges);
  // The hospital's single lit window is visible in the glaze until the 21:17 return.
  let illustration, lateShift = false;
  const redrawMural = () => {
    if (!illustration || !mural.parent) return;
    const map = mural.material.map, canvas = map.image;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(illustration, 0, 0, canvas.width, canvas.height);
    if (lateShift) {
      // Take the adjacent unlit panes from the same ceramic panel, preserving its brushwork.
      ctx.drawImage(illustration, 610, 207, 18, 10, 629, 206, 18, 10);
    }
    map.needsUpdate = true;
  };
  const muralUrl = (import.meta.env?.BASE_URL || '/') + 'assets/artpass2/patrol-ridge.webp';
  void preloadArtPass2Image(muralUrl).then(image => {
    illustration = image;
    redrawMural();
  }).catch(() => {});
  const lamp = new THREE.MeshStandardMaterial({color:0xffe6b2, emissive:0xffce87, emissiveIntensity:1.25});
  trim([23.23,2.63,0],[.26,.08,2.94],brass);
  trim([23.225,2.58,0],[.18,.018,2.82],lamp);
  // A projecting enamel blade can be read along the corridor, before turning to the register.
  trim([19, 2.35, 1.35], [.075, .31, .64], materials.metal);
  signFace(root, 'PatrolStationBlade', [420, 200], [.61, .285], [18.955, 2.35, 1.35], -Math.PI / 2, ctx => {
    ctx.fillStyle = '#173d42'; ctx.fillRect(0, 0, 420, 200);
    ctx.fillStyle = '#e3bc78'; ctx.fillRect(0, 0, 420, 11);
    ctx.fillStyle = '#fff2d6'; ctx.font = 'bold 72px sans-serif'; ctx.fillText('查哨點', 20, 108);
    ctx.font = '32px sans-serif'; ctx.fillText('夜勤　／　3F', 24, 166);
  });
  return time => {
    const late = time >= '21:17' || time < '12:00';
    if (late === lateShift) return;
    lateShift = late;
    lamp.emissive.setHex(late ? 0x9bbfc1 : 0xffce87);
    lamp.emissiveIntensity = late ? .48 : 1.25;
    mural.material.emissiveIntensity = late ? .07 : .22;
    redrawMural();
  };
}

export function fitDutyDoorGlass(door, materials) {
  // Wire glass admits the office light while obscuring the room from the corridor.
  const surround = new THREE.Mesh(new THREE.BoxGeometry(.53,.55,.04), materials.bumper);
  surround.position.set(0,.49,-.05);
  door.add(surround);
  signFace(door, '316_WiredGlass', [320,320], [.49,.51], [0,.49,-.071], Math.PI, ctx => {
    const glow = ctx.createLinearGradient(0,70,320,260);
    glow.addColorStop(0,'#5a746b'); glow.addColorStop(.25,'#d8cda3');
    glow.addColorStop(.53,'#a2b9a5'); glow.addColorStop(.7,'#697e72'); glow.addColorStop(1,'#c4ba94');
    ctx.fillStyle = glow; ctx.fillRect(0,0,320,320);
    for(let x=0;x<320;x+=5){
      ctx.fillStyle='rgba(255,245,214,.18)'; ctx.fillRect(x,0,2,320);
    }
    ctx.strokeStyle='rgba(37,64,58,.42)'; ctx.lineWidth=1.2;
    ctx.beginPath();
    for(let x=-320;x<=640;x+=30){
      ctx.moveTo(x,0); ctx.lineTo(x+320,320);
      ctx.moveTo(x,0); ctx.lineTo(x-320,320);
    }
    ctx.stroke();
  });
  const plate=new THREE.Mesh(new THREE.BoxGeometry(.085,.26,.008),materials.brass);
  plate.position.set(.36,-.12,-.04); door.add(plate);
  const kick=new THREE.Mesh(new THREE.BoxGeometry(.96,.23,.008),materials.stainless);
  kick.position.set(0,-.97,-.041); door.add(kick);
}
