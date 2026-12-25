import {hospitalPhone} from '../../art/HospitalPhone.js';
import * as THREE from 'three';
import {buildHospitalWheelchair} from '../../art/HospitalWheelchair.js';
import {dressHospitalSlice} from '../../art/HospitalAtmosphere.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const pads = [[6.26, -5.05], [6.26, -6.45]];
export function installHospitalSystems(zone, zoneId, simulation) {
  if (zoneId !== 'first_campus_4f') return;
  const group = new THREE.Group(); group.name = 'HospitalSystems_4F'; zone.zoneGroup.add(group);
  const metal = new THREE.MeshStandardMaterial({ color: 0x69756b, roughness: .8 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b302b, roughness: .6 });
  const screen = new THREE.MeshStandardMaterial({ color: 0x92bba7, emissive: 0x183b2c, emissiveIntensity: .5 });
  const box = (parent, size, position, material) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size,1,Math.min(.014,...size.map(v=>v/5))), material); mesh.position.set(...position);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh); return mesh;
  };
  const anchor = (id, label, position) => {
    const root = new THREE.Group(); root.position.set(...position); group.add(root);
    root.userData = { interactable: true, id, type: 'hospital_system', label };
    zone.interactables.push(root); return root;
  };
  // A dedicated equipment shelf keeps all objects physically supported and
  // leaves the original story computers and medication cart unchanged.
  const shelf = new THREE.Group(); shelf.name='HospitalSystems_EquipmentShelf'; group.add(shelf);
  box(shelf,[1.95,.06,.60],[3.05,.80,-2.4],metal);
  for(const x of [2.17,3.93])for(const z of [-2.62,-2.18])box(shelf,[.035,.77,.035],[x,.385,z],metal);
  zone.colliders.push(new THREE.Box3(new THREE.Vector3(2.075,0,-2.70),new THREE.Vector3(4.025,.83,-2.10)));
  const terminal = anchor('HOSPITAL_TERMINAL', '翻看夜間呼叫紀錄', [2.3, .83, -2.4]);
  box(terminal, [.46,.32,.055], [0,.20,0], dark);
  box(terminal, [.40,.25,.012], [0,.20,.0325], screen);
  box(terminal, [.30,.035,.23], [0,.0175,.09], metal);
  box(terminal,[.045,.07,.035],[0,.060,0],metal);
  const phone = anchor('HOSPITAL_PHONE', '拿起護理站的分機', [3.12,.83,-2.25]);
  hospitalPhone(phone,'708');
  const badge = new THREE.Group(); badge.name='HospitalSystems_BadgeReader'; badge.position.set(3.75,.83,-2.28); group.add(badge); // a reader, only part of the shelf
  box(badge,[.19,.26,.07],[0,.13,0],dark);
  box(badge,[.13,.055,.015],[0,.17,.042],screen);
  const lamp = new THREE.PointLight(0xb4cfb8, .5, 4, 2); lamp.position.set(2.4,2.2,-2.8); group.add(lamp);
  const wheelchair = anchor('HOSPITAL_WHEELCHAIR', '把輪椅推開', [pads[0][0],0,pads[0][1]]);
  const wheels = buildHospitalWheelchair(wheelchair);
  const collider = new THREE.Box3(); zone.colliders.push(collider);
  const placeChair = z => {
    const x = wheelchair.position.x;
    wheelchair.position.z = z;
    wheels.roll(z-pads[0][1]);
    collider.min.set(x-.34,0,z-.59);
    collider.max.set(x+.34,.95,z+.43);
    wheelchair.updateMatrixWorld(true);
  };
  let lastPad, moveFrame;
  wheelchair.userData.disposeArt = () => { if(moveFrame!==undefined)cancelAnimationFrame(moveFrame); };
  const syncChair = pad => {
    if(pad===lastPad)return;
    const target=pads[pad][1];
    if(lastPad===undefined)placeChair(target);
    else{
      if(moveFrame!==undefined)cancelAnimationFrame(moveFrame);
      const from=wheelchair.position.z,start=performance.now();
      const tick=now=>{
        const t=Math.min(1,(now-start)/850),ease=t*t*(3-2*t);
        placeChair(from+(target-from)*ease);
        moveFrame=t<1?requestAnimationFrame(tick):undefined;
      };
      moveFrame=requestAnimationFrame(tick);
    }
    lastPad=pad;
  };
  const synchronize = () => {
    const state = simulation.snapshot();
    syncChair(state.wheelchairPad); lamp.intensity = state.taskPower ? .5 : 0;
    group.updateMatrixWorld(true);
    zone.hospitalSystems?.dressing?.synchronize();
  };
  zone.hospitalSystems = { group, wheelchair, synchronize, collider, pads,
    wheelchairPathOccupied(position,radius){
      const target=pads[1-simulation.data.wheelchairPad][1];
      return position.x+radius>=collider.min.x && position.x-radius<=collider.max.x &&
        position.z+radius>=Math.min(collider.min.z,target-.59) && position.z-radius<=Math.max(collider.max.z,target+.43);
    }
  };
  zone.hospitalSystems.dressing=dressHospitalSlice(zone,{group,terminal,phone,badge,shelf,wheelchair,simulation});
  synchronize();
}
