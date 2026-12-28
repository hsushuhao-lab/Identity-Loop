// Sleepers.js - whoever lies in a bed that was made for one: the wards, intensive care, the home on the seventh floor, the couch
// in a duty room. They are the drawn patients of the open emergency ward (OpenWard.js), laid down where a bed already stands.
// All that keeps still in one room is one mesh; the blankets go up and down.
import * as THREE from 'three';
import {addModel} from './NightFurnishings.js';
import {arm,BLANKET,breathing,covering,GOWN,HAIR,head,join,SKIN,torso} from './OpenWard.js';

/**
 * list: [{x, y, z, yaw, pose:'back'|'side'|'knees', look:0-4, old, long, flip, arm:-1|1, breathes:-1|1, tone, gown, voice, label}]
 * y: the top of the mattress; yaw 0: the head towards -Z. raised: the back of the bed is up. name: of the room, once in the game: the shape is kept for the next visit.
 * Returns {tick(dt)}.
 */
export function layDown(zone,parent,name,list){
  const still=[],covers=[],group=new THREE.Group();group.name='Sleepers_'+name;parent.add(group);
  const put=(kind,build,x,y,z,yaw,to=group)=>{const m=addModel(to,'ward-'+kind,build);m.position.set(x,y,z);m.rotation.y=yaw;return m;};
  list.forEach((one,i)=>{
    const {x,y=.66,z,yaw=0,pose='back',look=i%5,old=false,long=false,flip=i%2?1:-1,breathes=0,voice}=one,n=i+Math.round(Math.abs(x*3+z*5)),skin=SKIN[look];
    const tone=one.tone??BLANKET[n%5],gown=one.gown??GOWN[n%3],hair=old?HAIR[look===3?2:1]:HAIR[look===1?3:look===2?4:0];
    const over=put(`cover-${pose}-${flip}-${n%4}-${tone}`,covering(pose,flip,n%4,tone,0),x,y,z,yaw);over.castShadow=false;covers.push(over);over.userData.t=n*1.3;
    const body=new THREE.Group();body.name='Sleeper_'+name+'_'+(i+1);body.position.set(x,y-(one.raised?.065:0),z);body.rotation.set(one.raised?.27:0,yaw,0,'YXZ');group.add(body);
    const chest=put(`torso-${gown}-${look}`,torso(gown,skin),pose==='side'?.02*flip:0,.02,0,0,body);if(pose==='side')chest.rotation.z=-flip*.55;still.push(chest);
    const face=put(`head-${look}-${+old}-${+long}-${one.cap?1:0}`,head(skin,hair,old,long,one.cap?0x5f8a72:null),pose==='side'?.03*flip:0,.145,-.66,0,body);face.rotation.set(-.10,0,breathes?0:pose==='side'?-flip*1.12:(n%2?-1:1)*(.18+.09*(n%4)),'ZYX');still.push(face);
    if(one.arm){const limb=put(`arm-${one.arm}-${gown}-${look}`,arm(gown,skin,one.arm,one.band),one.arm*.21,.10,-.40,0,body);limb.rotation.set(0,-one.arm*.10,0);still.push(limb);}
    if(breathes)still.push(put('breath-'+breathes,breathing(breathes),0,0,0,0,body));
    if(voice){
      const hit=new THREE.Mesh(new THREE.BoxGeometry(.80,.42,1.40),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
      hit.name='CrewVoice_'+voice;hit.position.set(0,.17,-.20);body.add(hit);hit.userData={interactable:true,id:'CREW_'+voice.toUpperCase(),type:'ward_voice',voice,label:one.label||'說話'};zone.interactables.push(hit);
    }
  });
  const one=join(group,'Sleepers/'+name,still);one.castShadow=false;
  // A machine breathes for some of them, the others do it themselves; nobody in step.
  return {group,covers,tick(dt){for(const [i,over] of covers.entries()){const t=over.userData.t+=dt;over.scale.y=1+(list[i].breathes?.055:.030)*Math.sin(t*(list[i].breathes?1.47:1.15+.09*(i%4)));}}};
}
