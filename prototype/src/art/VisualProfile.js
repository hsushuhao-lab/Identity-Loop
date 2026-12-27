import * as THREE from 'three';
import { addFixtureScatter, NIGHT_DEPTH } from './NightDepth.js';

export const VisualProfile = Object.freeze({
  ACT1_DUSK_NORMAL: { fill: 0.42, sky: 0xe6e5de, ground: 0xd0c7b6, background: 0xabb4b4 },
  NIGHT_NORMAL: { fill: 0.22, sky: 0x718187, ground: 0x3c4540, background: 0x10171b },
  NIGHT_LATE: { fill: 0.08, sky: 0x465c5b, ground: 0x1d2824, background: 0x080e10 },
  NIGHT_HORROR: { fill: 0.04, sky: 0x263d3b, ground: 0x111a17, background: 0x040708 }
});

const zones = {
  ward_service_annex:{lamps:[[0,5],[0,-1],[-4,-4],[4,-4]],intensity:2.0,width:2.0},
  second_campus_2f: { lamps: [[65, 0], [75, 0]], intensity: 3.7, width: 4 },
  second_campus_std: { lamps: [[72, 6], [76, -2], [72, -9], [72, -15], [81, -8], [65, -8], [83, 6]], intensity: 3.8 },
  first_campus_5f: { lamps: [[-3.6,1],[3.4,1],[9.4,1],[-11,-20.5],[-2,-20.5],[7,-20.5],[13,-20.5]], intensity: 3.6 },
  first_campus_7f: { lamps: [[-3.8,1],[4.4,1],[10,1],[-.5,-14.4],[-.5,-19],[-.5,-3.2]], intensity: 3.2, color: 0xffe2b8 },
  hillside_route: { lamps: [], intensity: 0 },
  ecology_pond: { lamps: [], intensity: 0 },
  phantom_6f: { lamps: [[0,-1],[0,-6],[0,-11]], intensity: 4.5, width: 2.4, color: 0x8a5b4b, night: true },
  b2_archive: { lamps: [[0,-1],[0,-6],[0,-11]], intensity: 4.0, width: 2.2, color: 0x6b5146, night: true }
};

export function applyZoneLighting({group,scene,zoneGroup,zoneId,storyTime='17:00',roomLamps=[]}) {
  group.getObjectByName('NightFixtureScatter')?.geometry.dispose();
  group.traverse(object => { if (object.isLight) object.shadow?.dispose(); });
  group.clear();
  const depth = NIGHT_DEPTH[zoneId];
  const zone = zones[zoneId] || { lamps: [], intensity: 0, night: !depth };
  const timeOrder={'21:17':1,'23:55':1,'00:30':1,'00:33':2,'01:15':2,'01:45':2,'02:00':3,'02:17':3,'03:30':3,'04:05':3};
  const stage=timeOrder[storyTime]??0;
  const profile = stage>=3?VisualProfile.NIGHT_HORROR:stage>=2?VisualProfile.NIGHT_LATE:stage>=1||zone.night?VisualProfile.NIGHT_NORMAL:VisualProfile.ACT1_DUSK_NORMAL;
  const practicalScale=stage===0?1:stage===1?.76:stage===2?.30:.12;
  const fixtureScale=stage===0?1:stage===1?.90:stage===2?.66:.42;
  // Suppress the room's broad bounce, preserving task lights and the
  // camera-mounted torch. The final black-out already has minimal fill.
  const outdoors=zoneId==='hillside_route'||zoneId==='ecology_pond';
  const bounce=outdoors ? .72 : [.34,.39,.59,1][stage];
  const overhead=practicalScale * (outdoors ? 1 : [.42,.47,.56,.72][stage]);
  zoneGroup?.traverse(object=>{
    if(object.name==='PastelWindowLight')object.material.opacity=[1,.66,.48,.24][stage];
    if(object.name==='FractureGlints')object.material.opacity=[1,.85,.7,.42][stage];
    if(!object.userData.practicalEmitter)return;
    const tube=depth?.tubes?.get(object.position.x);
    if(tube) object.userData.baseColor=tube;
    object.material.color.setHex(object.userData.baseColor).multiplyScalar(fixtureScale);
  });
  if (depth?.task) {
    const task = zoneGroup?.getObjectByName(depth.task.name);
    if (task) {
      task.color.setHex(depth.task.tone);
      task.intensity = depth.task.intensity * fixtureScale;
    }
  }
  scene.background = new THREE.Color(profile.background);
  // The reflection capture is a bright room. Let it fall away after visiting
  // hours, leaving the clinical lights, desk lamps and emergency glow distinct.
  const nightShift = ['first_campus_1f','first_campus_3f','first_campus_4f'].includes(zoneId);
  const windowed = ['first_campus_2f','first_campus_8f','skybridge','second_campus_std'].includes(zoneId);
  scene.environmentIntensity = outdoors ? .16 : nightShift ? [.058,.039,.024,.016][stage]
    : windowed ? [.067,.054,.047,.043][stage] : [.078,.054,.041,.035][stage];
  // Long corridors recede into grey-green air. The bridge grades its own banks.
  scene.fog = (depth || ['second_campus_std','first_campus_5f','first_campus_7f'].includes(zoneId)) && zoneId!=='skybridge'
    ? new THREE.FogExp2(stage ? 0x101d1b : 0x21332f, stage ? .045 : .033) : null;
  group.userData.profile = zone.night ? 'NIGHT_NORMAL' : 'ACT1_DUSK_NORMAL';
  group.add(new THREE.HemisphereLight(
    (stage===0 && depth?.sky) || profile.sky,
    (stage===0 && depth?.ground) || profile.ground,
    profile.fill * bounce * (depth ? Math.min(1, depth.fill + .18*stage) : 1)
  ));
  if (outdoors) {
    const sun = new THREE.DirectionalLight(0xffedcf, 2.2);
    sun.position.set(20,35,-5);
    sun.target.position.set(50,0,-35);
    sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048);
    Object.assign(sun.shadow.camera,{left:-50,right:50,top:45,bottom:-45,near:1,far:120});
    sun.shadow.bias=-.0002;
    group.add(sun,sun.target);
  }
  if (zoneId === 'first_campus_3f') {
    const daylight = new THREE.SpotLight(stage ? 0x89adb9 : 0xb7d8e3, stage ? 18*practicalScale : 46, 16, .58, .65, 2);
    daylight.position.set(5.6,2.24,-3.55);
    daylight.target.position.set(7.8,.3,2.04);
    daylight.castShadow=true;
    daylight.shadow.mapSize.set(1024,1024);
    daylight.shadow.bias=-.0002;
    group.add(daylight,daylight.target);
  }
  if (zoneId === 'first_campus_4f') {
    const readingLight=new THREE.PointLight(0xffdcaa,9,3.3,2);
    readingLight.position.set(-11.25,1.0,8.1);
    group.add(readingLight);
  }
  if (zoneId === 'second_campus_std' && zoneGroup?.getObjectByName('NightFurnishing_Ward5F_DutyReadingTable')) {
    const readingLight=new THREE.PointLight(0xffd4a2,1.4,2.6,2);
    readingLight.position.set(82.356,.84,8.48);
    group.add(readingLight);
  }
  const lamps = depth?.lamps ?? zone.lamps.map(([x,z])=>({
    at:[x,zone.y||3.05,z], tone:zone.color||0xfff0d9, intensity:zone.intensity, size:[zone.width||3.6,1.2]
  }));
  let passingLight;
  for (const {at, tone, intensity, size, passing, guide, target=[at[0],0,at[2]]} of lamps) {
    const panel = new THREE.RectAreaLight(tone, intensity*(guide || at[1]<2 ? practicalScale : overhead), ...size);
    panel.position.set(...at);
    panel.lookAt(...target);
    if(depth) panel.userData.authoredTone = true;
    if(passing) passingLight = panel;
    group.add(panel);
  }
  for (const [x,z] of roomLamps) {
    const panel=new THREE.RectAreaLight(0xc8d8c0,1.55*overhead,2,1.2);
    panel.position.set(x,3,z);
    panel.lookAt(x,0,z);
    group.add(panel);
  }
  if(stage>=2&&['first_campus_3f','first_campus_4f','first_campus_2f','first_campus_1f'].includes(zoneId)){
    const emergency=new THREE.PointLight(0x63b982,stage===2?.40:.82,5.5,2);
    emergency.position.set(zoneId==='first_campus_4f'?6:0,2.45,zoneId==='first_campus_4f'?-3:0);
    emergency.name='LocalizedGreenEmergencySpill';group.add(emergency);
  }
  if(depth) addFixtureScatter(group,depth.haze,Math.sqrt(practicalScale));
  return passingLight;
}
