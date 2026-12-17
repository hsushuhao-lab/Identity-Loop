import * as T from 'three';
import {addModel} from './NightFurnishings.js';
import {rainBoots} from './XiaomanKeepsakes.js';
import {printed,face} from './LiftLanding.js';

// The torch develops a trail on the floor. The shoes can be examined after
// the last print becomes clear. No actor moves towards the camera.
export function buildWetTrail(){
  const root=new T.Group();
  root.name='WetCorridorBoots';
  const shoes=addModel(root,'WetRedBoots',rainBoots);
  shoes.scale.setScalar(1.24);
  const target=new T.Mesh(new T.BoxGeometry(.49,.38,.45),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
  target.position.y=.18;root.add(target);
  root.userData={id:'WET_RED_BOOTS',type:'rain_boots',label:'翻看紅雨鞋的鞋底',interactable:false};
  shoes.visible=target.visible=false;
  const blood=globalThis.document?.createElement?printed(128,256,c=>{
    c.fillStyle='#890e0b';
    c.beginPath();c.ellipse(64,72,47,64,.09,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(64,193,37,43,0,0,Math.PI*2);c.fill();
    for(let j=0;j<37;j++)c.fillRect(64+62*Math.sin(j*5),j*7,2+j%4,3+j%7);
    for(let j=0;j<13;j++)c.clearRect(25,j*18,80,6);
    for(let j=0;j<174;j++)c.clearRect(64+42*Math.sin(j*3),j*23%256,4,4);
  }):null;
  const steps=[];
  for(let i=0;i<5;i++){
    const sign=i%2?-1:1;
    const mark=face(root,blood,.154,.28,sign*.085,.012,.34+i*.266);
    mark.rotation.set(-Math.PI/2,Math.PI,sign*.14,'YXZ');
    mark.material.opacity=0;
    steps.push(mark);
  }

  root.userData.develop=(elapsed,progress)=>{
    steps.forEach((mark,i)=>{
      mark.material.opacity=T.MathUtils.smoothstep(elapsed,.18*i,.18*i+.6)*(.45+.55*progress);
    });
    shoes.visible=target.visible=progress>=1;
  };
  return root;
}
