import * as THREE from 'three';
import {buildEquipmentAttendant} from '../../art/EquipmentAttendant.js';
import {buildHospitalWheelchair} from '../../art/HospitalWheelchair.js';
import {dressHospitalSlice} from '../../art/HospitalAtmosphere.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {PATROL_STOPS} from '../../core/HospitalSimulation.js';

const pads = [[6.45, -5.05], [6.45, -6.45]];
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
  const terminal = anchor('HOSPITAL_TERMINAL', '查看護理站夜間設備', [2.3, .83, -2.4]);
  box(terminal, [.46,.32,.055], [0,.20,0], dark);
  box(terminal, [.40,.25,.012], [0,.20,.0325], screen);
  box(terminal, [.30,.035,.23], [0,.0175,.09], metal);
  box(terminal,[.045,.07,.035],[0,.060,0],metal);
  const phone = anchor('HOSPITAL_PHONE', '撥打院內分機', [3.12,.83,-2.25]);
  box(phone,[.32,.10,.24],[0,.05,0],dark);
  box(phone,[.36,.08,.08],[0,.13,-.04],metal);
  const badge = anchor('HOSPITAL_BADGE', '核對夜間門禁紀錄', [3.75,.83,-2.28]);
  box(badge,[.19,.26,.07],[0,.13,0],dark);
  box(badge,[.13,.055,.015],[0,.17,.042],screen);
  const lamp = new THREE.PointLight(0xb4cfb8, .5, 4, 2); lamp.position.set(2.4,2.2,-2.8); group.add(lamp);
  const wheelchair = anchor('HOSPITAL_WHEELCHAIR', '移動輪椅／查看收納袋', [pads[0][0],0,pads[0][1]]);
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
  // A separate, anonymous equipment attendant; no story NPC or identity badge.
  const staff = anchor('HOSPITAL_STAFF', '詢問器材巡查人員', [5.65,0,-13.8]);
  staff.name = 'HospitalSystems_EquipmentAttendant';
  const actor=buildEquipmentAttendant(staff);
  const staffCollider = new THREE.Box3(); zone.colliders.push(staffCollider);
  const synchronizeStaff = (delta=0,player) => {
    const state = simulation.data.staff;
    staff.position.z = state.z;
    const target=state.mode==='investigate'?state.targetZ:PATROL_STOPS[state.waypoint];
    actor.update(delta,state,player,{heading:target>=state.z?Math.PI:0});
    staffCollider.set(new THREE.Vector3(5.41,.1,state.z-.22),new THREE.Vector3(5.89,1.66,state.z+.22));
    staff.updateMatrixWorld(true);
  };
  const synchronize = () => {
    const state = simulation.snapshot();
    syncChair(state.wheelchairPad); lamp.intensity = state.taskPower ? .5 : 0;
    group.updateMatrixWorld(true);
    synchronizeStaff();
    zone.hospitalSystems?.dressing?.synchronize();
  };
  zone.hospitalSystems = { group, wheelchair, synchronize, collider, pads, staff, actor, staffCollider, synchronizeStaff,
    wheelchairPathOccupied(position,radius){
      const target=pads[1-simulation.data.wheelchairPad][1];
      return position.x+radius>=collider.min.x && position.x-radius<=collider.max.x &&
        position.z+radius>=Math.min(collider.min.z,target-.59) && position.z-radius<=Math.max(collider.max.z,target+.43);
    },
    blockedStaff: (x,z,player) => {
      if(player && Math.hypot(player.x-x,player.z-z)<.85) return true;
      // Turn before taking another stride at patrol reversals. Pure simulation
      // still runs when this zone is unloaded; only a loaded pose needs a turn.
      const desired=z>=simulation.data.staff.z?Math.PI:0;
      if(Math.abs(Math.atan2(Math.sin(desired-staff.rotation.y),Math.cos(desired-staff.rotation.y)))>.35)return true;
      const candidate = new THREE.Box3(new THREE.Vector3(x-.24,.1,z-.22),new THREE.Vector3(x+.24,1.66,z+.22));
      return zone.colliders.some(box=>box!==staffCollider && candidate.intersectsBox(box));
    }
  };
  zone.hospitalSystems.dressing=dressHospitalSlice(zone,{group,terminal,phone,badge,shelf,wheelchair,simulation});
  synchronize();
}
