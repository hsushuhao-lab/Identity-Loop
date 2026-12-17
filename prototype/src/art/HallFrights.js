import * as T from 'three';
import {addModel} from './NightFurnishings.js';
import {foliage} from './HospitalGardens.js';
import {rainBoots} from './XiaomanKeepsakes.js';
import {printed,face} from './LiftLanding.js';
import {disposeZoneArt} from './ArtResources.js';
import {occupyHall,hallOccupied} from './HallEncounter.js';

// Disallow even a short gap in the floor between the player and the effect.
export function hallFright(zone,camera,controller,kind,audio,impact){
  if(hallOccupied(zone)||!zone?.zoneGroup||!zone.interactables||!controller?.supportedHeight)return;
  const shoes=kind==='rain_boots';
  const axis=camera.getWorldDirection(new T.Vector3());
  axis.y=0;
  if(axis.lengthSq()<.1)return;
  axis.normalize();
  if(shoes)axis.negate();
  const p=new T.Vector3(),origin=controller.position;
  const ground=controller.supportedHeight(origin.x,origin.z);
  if(ground===null)return;
  for(let i=1;i<=(shoes?11:17);i++){
    p.copy(origin).addScaledVector(axis,i*.15);
    const y=controller.supportedHeight(p.x,p.z);
    if(y===null||Math.abs(y-ground)>.025||controller.checkCollision(p.x,p.z))return;
  }
  const root=new T.Group();
  root.name=shoes?'WetCorridorBoots':'TopplingPlanter';
  root.position.set(p.x,ground,p.z);
  root.rotation.y=Math.atan2(-axis.x,-axis.z);
  zone.zoneGroup.add(root);
  occupyHall(zone,root);
  const animate=shoes?shoeTrail(root,zone,audio):tipPlanter(root,audio,impact);
  root.updateWorldMatrix(true,true);
  const duration=shoes?16:4;
  function tick(t){
    if(t<duration){animate(t);return;}
    if(!root.parent)return;
    if(shoes){
      root.userData.interactable=false;
      const index=zone.interactables.indexOf(root);
      if(index!==-1)zone.interactables.splice(index,1);
      if(controller.currentInteractable===root.userData){
        controller.currentInteractable=null;controller.onHoverChange?.(null);
      }
    }
    root.removeFromParent();disposeZoneArt(root);
  }
  return {duration,tick};
}

function shoeTrail(root,zone,audio){
  const shoes=addModel(root,'WetRedBoots',rainBoots);
  shoes.scale.setScalar(1.24);
  const target=new T.Mesh(new T.BoxGeometry(.49,.38,.45),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
  target.position.y=.18;root.add(target);
  root.userData={id:'WET_RED_BOOTS',type:'rain_boots',label:'翻看紅雨鞋的鞋底',interactable:true};
  zone.interactables.push(root);
  const blood=printed(128,256,c=>{
    c.fillStyle='#890e0b';
    c.beginPath();c.ellipse(64,72,47,64,.09,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(64,193,37,43,0,0,Math.PI*2);c.fill();
    for(let j=0;j<37;j++)c.fillRect(64+62*Math.sin(j*5),j*7,2+j%4,3+j%7);
    for(let j=0;j<13;j++)c.clearRect(25,j*18,80,6);
    for(let j=0;j<174;j++)c.clearRect(64+42*Math.sin(j*3),j*23%256,4,4);
  });
  const steps=[];
  for(let i=0;i<5;i++){
    const sign=i%2?-1:1;
    const mark=face(root,blood,.154,.28,sign*.085,.012,.34+i*.266);
    mark.rotation.set(-Math.PI/2,Math.PI,sign*.14,'YXZ');
    mark.visible=false;
    steps.push(mark);
  }
  audio.playSpatialCue?.('step',root.position);
  return t=>{
    steps.forEach((mark,i)=>{
      if(t<.55+i*.48||mark.visible)return;
      mark.visible=true;audio.playSpatialCue?.('step',mark.getWorldPosition(new T.Vector3()));
    });
  };
}

function tipPlanter(root,audio,impact){
  // Pivot about the bottom rim. At first contact the pot breaks apart.
  const pivot=new T.Group();root.add(pivot);
  pivot.position.z=.15;
  const pot=addModel(pivot,'HallTerraCotta',s=>{
    s.lathe(0,0,0,[[.15,.004],[.205,.35],[.219,.36],[.218,.417],[.185,.418],[.18,.383]],0xb2603b);
    s.cylinder(0,.38,0,.183,.18,.018,0x392b1e);
    s.ring(0,.34,0,.202,.009,0xffbf78,Math.PI/2);
  });
  pot.position.z=-.15;
  const leaves=foliage(pivot,'flowers');
  leaves.scale.setScalar(.66);
  leaves.position.z=-.15;
  const earth=addModel(pivot,'PottedSoil',s=>{
    s.lathe(0,.13,0,[[0,0],[.145,.01],[.175,.25],[0,.264]],0x442e20);
    for(let i=0;i<20;i++){
      const a=i*2.4;
      s.oval(.151*Math.cos(a),.155+.011*i,.151*Math.sin(a),.02,.026,.022,0x634127);
    }
  });
  earth.position.z=-.15;
  const debris=[];
  for(let i=0;i<20;i++){
    const fragment=addModel(root,'PotShard'+i%3,s=>{
      s.cloth([[-.072,-.043],[.058,-.067],[.077,.03],[-.04,.083]],0,[0xa95535,0x603e28,0xe18e57][i%3]);
    });
    fragment.visible=false;fragment.scale.setScalar(.4+i%5*.18);
    debris.push(fragment);
  }
  root.traverse(o=>o.raycast=()=>{});
  audio.playSpatialCue?.('knock',root.position);
  return t=>{
    const elapsed=t-.65;
    pivot.rotation.x=.09+1.35*Math.min(1,t/.65)**2;
    if(elapsed<0)return;
    if(pot.visible){
      pot.visible=false;
      impact();
      audio.playGlassTaps?.(0,[[.01,1],[.08,.8],[.17,.4]]);
    }
    pivot.position.y=.135*Math.min(1,elapsed*8);
    pivot.rotation.z=.57*Math.min(1,elapsed*4);
    debris.forEach((part,i)=>{
      const a=i*2.4,velocity=1.1+i%7*.21;
      const t=Math.min(elapsed,velocity/4.9);
      part.visible=true;
      part.position.set(.46*t*Math.cos(a),.016+t*(velocity-4.9*t),.55+t*(.32+.69*Math.sin(a)));
      part.rotation.set(Math.PI/2+(velocity/4.9-t)*11,0,a+t*4);
    });
  };
}
