import * as THREE from 'three';
import {solid,workSurface} from './ArtDetails.js';
import {attachLabel} from './HospitalAtmosphere.js';
import {buildEquipmentAttendant} from './EquipmentAttendant.js';
import {fitWitnessFace} from './WitnessFace.js';
import {tailorWitness} from './WitnessTailoring.js';
import {dressWitness} from './WitnessWardrobe.js';

export function installEchoSurveyProps(zone,quest,zoneId,camera){
  if(!quest||zoneId!=='ward_service_annex')return;
  const root=new THREE.Group();root.name='EchoSurvey_Installation';zone.zoneGroup.add(root);
  const m=zone.gf.materials,stations=[];
  const anchor=(id,target,position,yaw=0)=>{const g=new THREE.Group();g.name=id;g.position.set(...position);g.rotation.y=yaw;g.userData={id,target,type:'echo_survey',interactable:true,label:target==='technician'?'跟夜間技師說話':'把錄音機貼到收音面板上'};root.add(g);zone.interactables.push(g);return g;};
  let actor,actorRoot,actorBox,expression,loanRecorder;
  {
    const top=workSurface(zone,-4.8,5.7,[.84,.88,1]);
    solid(root,m.metal,[-4.93,top+.0425,5.58],[.38,.085,.24]);
    loanRecorder=new THREE.Group();loanRecorder.position.set(-4.93,top+.103,5.58);root.add(loanRecorder);
    solid(loanRecorder,m.metal,[0,0,0],[.10,.036,.17]);solid(loanRecorder,m.lightWarm,[0,.02,-.035],[.05,.004,.04]);
    attachLabel(root,['錄音機','借用請說一聲'],[-4.8,top+.002,5.865],[.58,.25],[-Math.PI/2,0,0]);
    attachLabel(root,['牆裡有聲音','收音面板三處','亮綠燈的都能聽'],[-5.884,1.55,5.7],[.9,.54],[0,Math.PI/2,0]).name='WallSound_Notice';
    actorRoot=anchor('ECHO_TECHNICIAN','technician',[-3.25,0,4.35]);actor=buildEquipmentAttendant(actorRoot);
    actorRoot.traverse(o=>{if(o.isMesh&&/Cotton|Scrub/.test(o.material?.name||''))o.material.color.set(0x847560);});
    actorRoot.getObjectByName('Attendant_AdultFace').material.color.setHex(0x845d49);
    tailorWitness(actorRoot,actor,'monitor');
    dressWitness(actorRoot,actor,'monitor');
    expression=fitWitnessFace(actor.head,'technician');
    solid(actor.torso,m.stainless,[.047,.314,-.108],[.104,.077,.021]);
    attachLabel(actor.torso,['SERVICE','夜間技師'],[.047,.314,-.12],[.10,.072],[0,Math.PI,0]);
    const palm=actor.elbows[1].children.find(o=>o.isGroup)||actorRoot;
    solid(palm,m.metal,[0,-.070,-.025],[.09,.14,.055]);solid(palm,m.lightWarm,[0,-.060,-.055],[.047,.034,.006]);
    actorBox=new THREE.Box3(new THREE.Vector3(-3.55,0,4.05),new THREE.Vector3(-2.95,1.85,4.65));zone.colliders.push(actorBox);
    for(const [id,pos,yaw,title]of [['paper',[-5.75,1.30,-5.8],Math.PI/2,'收音面板 一'],['relay',[5.75,1.30,-5.8],-Math.PI/2,'收音面板 二'],['air',[-1.42,1.15,-8.70],0,'收音面板 三']]){
      const g=anchor('ECHO_'+id.toUpperCase(),id,pos,yaw);solid(g,m.wallDark,[0,0,0],[.44,.48,.095]);
      solid(g,m.metal,[0,.097,-.066],[.47,.82,.26]);
      solid(g,m.stainless,[0,.385,.058],[.76,.24,.015]);
      solid(g,m.stainless,[0,0,.055],[.36,.40,.019]);solid(g,m.metal,[0,-.04,.072],[.24,.17,.025]);
      for(let i=0;i<4;i++)solid(g,m.wallDark,[-.065+i*.045,-.04,.089],[.009,.12,.010]);
      attachLabel(g,[title,'貼著牆聽'],[0,.39,.068],[.74,.22]);
      const ledMaterial=new THREE.MeshStandardMaterial({color:0x597267,emissive:0x234332,emissiveIntensity:.35,roughness:.45});
      const led=solid(g,ledMaterial,[.13,.13,.083],[.037,.025,.014]);
      stations.push({id,root:g,led});
    }
  }
  let elapsed=0;
  const lit=new THREE.Color(0x72b87e),dim=new THREE.Color(0x3f4c46);
  const visual={root,stations,actor,
    /** A panel stays lit until its piece of wall is on the tape. */
    sync(){
      const view=quest.getView();
      if(loanRecorder)loanRecorder.visible=!view.recorder;
      for(const s of stations){const taped=view.recorded.includes(s.id);s.led.material.color.copy(taped?dim:lit);s.led.material.emissive.setHex(taped?0x10201a:0x3f9a58);}
      return view;
    },
    /** One job at a time in the service corridor: his begins once the fan's is settled. */
    settle(){
      const view=quest.getView(),data=zone.simulation?.data.sideCase,open=!data||data.outcome!=='pending'||!!view.recorder;
      if(this.open===open)return open;
      this.open=open;root.visible=open;
      root.traverse(o=>{if(o.userData.type==='echo_survey')o.userData.interactable=open;});
      const at=zone.colliders.indexOf(actorBox);
      if(open&&at<0)zone.colliders.push(actorBox);else if(!open&&at>=0)zone.colliders.splice(at,1);
      return open;
    },
    update(delta,camera){
      if(!this.settle())return;
      const dt=Math.max(0,Math.min(delta||0,.1));elapsed+=dt;
      actor?.update(dt,{z:actorRoot.position.z,mode:'patrol'},camera.position,{heading:Math.PI});
      if(expression)expression[0]=Math.max(0,1-Math.abs(elapsed%3.87-.14)/.12);
      for(const s of stations)s.led.material.emissiveIntensity=.5+.35*Math.sin(elapsed*2.4);
      this.sync();
    }
  };
  zone.echoSurveyVisual=visual;visual.sync();visual.settle();return visual;
}
