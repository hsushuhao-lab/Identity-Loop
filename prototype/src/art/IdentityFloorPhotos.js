import * as THREE from 'three';
import { SHARED_PHOTOS, FLOOR_PHOTO_KEYS } from '../story/SharedMedia.js';
import { preloadSharedPhoto } from './SharedMediaArt.js';

const PHOTO_ZONES = Object.freeze({
  first_campus_2f: { cell: 0, x: 15.78, y: 1.62, z: -8.8, rotationY: -Math.PI / 2 },
  first_campus_3f: { cell: 1, x: -21.84, y: 1.62, z: 7.4, rotationY: Math.PI / 2 },
  first_campus_4f: { cell: 2, x: -13.84, y: 1.62, z: 9.4, rotationY: Math.PI / 2 },
  second_campus_2f: { cell: 0, x: 61.35, y: 1.62, z: -11.98, rotationY: 0 },
  second_campus_4f_story: { cell: 3, x: 76.62, y: 1.62, z: 9.863, rotationY: Math.PI },
  second_campus_5f: { cell: 4, x: 76.62, y: 1.62, z: 9.863, rotationY: Math.PI },
  phantom_6f: { cell: 5, x: 3.83, y: 1.62, z: -6.3, rotationY: -Math.PI / 2 },
  b1_dispatch_hub: { cell: 6, x: 4.0, y: 2.0, z: -16.78, rotationY: 0 },
  b2_archive: { cell: 7, x: -4.82, y: 1.7, z: -15.2, rotationY: Math.PI / 2 }
});

export function installIdentityFloorPhoto(zone, zoneId) {
  const placement = PHOTO_ZONES[zoneId];
  if (!placement || !zone?.zoneGroup || !zone.interactables) return null;

  const root = new THREE.Group();
  root.name = `IdentityFloorPhoto/${zoneId}`;
  root.position.set(placement.x, placement.y, placement.z);
  root.rotation.y = placement.rotationY;

  const width = .60;
  const height = width * 4 / 3;
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + .09, height + .09, .055),
    new THREE.MeshStandardMaterial({ color: 0x493d2f, roughness: .9 })
  );
  root.add(frame);

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ color: 0xd4cbb8, roughness: .92, side: THREE.DoubleSide })
  );
  face.position.z = .031;
  const entry=SHARED_PHOTOS[FLOOR_PHOTO_KEYS[placement.cell]];
  const story=Object.freeze({...entry.readings,fallback:entry.caption});
  face.userData = {
    interactable: true,
    id: `IDENTITY_FLOOR_PHOTO_${zoneId}`,
    type: 'identity_floor_photo',
    photoCell: placement.cell,
    routeReadings: story,
    label: '查看牆上的夜班照片'
  };
  root.add(face);
  zone.zoneGroup.add(root);
  zone.interactables.push(face);

  const canLoadImage=typeof document!=='undefined'&&typeof document.createElementNS==='function';
  if(canLoadImage){
    const load=()=>{
      void preloadSharedPhoto(FLOOR_PHOTO_KEYS[placement.cell]).then(image=>{
        if(!face.parent||!root.parent||!zone.zoneGroup.parent)return;
        const texture=new THREE.Texture(image);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        const column = placement.cell % 4;
        const row = Math.floor(placement.cell / 4);
        texture.repeat.set(.24, .48);
        texture.offset.set(column * .25 + .005, .5 - row * .5 + .01);
        texture.needsUpdate = true;
        face.material.map = texture;
        face.material.needsUpdate = true;
      }).catch(error=>console.warn('[identity-photo] photo atlas failed to load',error));
    };
    if(zone.whenNearArt)zone.whenNearArt(placement.x,load);
    else load();
  }

  return root;
}

export const IDENTITY_FLOOR_PHOTO_ZONES = Object.freeze(Object.keys(PHOTO_ZONES));
