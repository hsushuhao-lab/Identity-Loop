import * as THREE from 'three';
import { travel } from '../../art/DoorTravel.js';
import { solid } from '../../art/ArtDetails.js';
import { SignAnchor } from './SignAnchor.js';

/** A pocket-sliding, normally closed staff door. Geometry and collision share the aperture.
    The whole door is pressed, not the reader beside it: nobody has to find the small light first.
    motion: an electric door. An eye over the header sees whoever comes near; it opens by itself and shuts behind them. */
export class AccessDoor {
  constructor(zone, {id, x, z, yaw=0, width=2.4, title='感應門禁', material, portal=null, motion=false, readers=!motion, readerSide=1, readerInset=0, portalFace=0, signDepth=.119, signSide=portalFace||1, signY=2.69}) {
    this.zone=zone; this.id=id; this.portal=portal; this.width=width; this.readerSide=readerSide;this.usesReader=readers;this.motion=motion;this.left=0;
    const m=zone.gf.materials;
    this.root=new THREE.Group(); this.root.name=`AccessDoor_${id}`;
    this.root.position.set(x,0,z); this.root.rotation.y=yaw; zone.zoneGroup.add(this.root);
    // Recessed steel doors, not prison bars. Side frames stay outside the clear width.
    for(const side of [-1,1]) solid(this.root,m.metal,[side*(width/2+.05),1.2,0],[.10,2.4,.25]);
    solid(this.root,m.metal,[0,2.43,0],[width+.2,.12,.25]);
    // Close the header to ceiling height; a valid doorway must not expose a void above its frame.
    solid(this.root,m.wall,[0,2.845,0],[width+.2,.71,.22]).userData.wallpaper=true;
    this.leaves=[-1,1].map(side=>{
      const leaf=solid(this.root,material||m.metal,[side*width/4,1.175,0],[width/2,2.35,.10]);
      if(!readers&&!motion)solid(leaf,m.stainless,[-side*.14,-.12,-.07],[.035,.34,.05]);
      if(motion)for(const face of [-1,1]){solid(leaf,m.glass,[0,.33,face*.054],[width/2-.34,.62,.006]);solid(leaf,m.wallDark,[0,-1.06,face*.054],[width/2-.06,.18,.006]);solid(leaf,m.wallBumper,[0,-.22,face*.054],[width/2-.06,.10,.006]);}
      leaf.userData={interactable:true,doorLeaf:true,id:`${id}_leaf_${side}`,type:'access_door',doorId:id,label:`開啟${title}`};
      zone.interactables.push(leaf);
      return leaf;
    });
    this.readers=[];
    const mountX=readerSide*(width/2+.16-readerInset);
    const mount=new THREE.Group();mount.position.set(mountX,1.4,0);mount.name=`ReaderJambMount_${id}`;
    mount.userData={readerMount:true,mount:'jamb',doorId:id,readerSide};this.root.add(mount);
    solid(mount,m.metal,[0,0,0],[.24,.42,.30]);this.readerMounts=[mount];

    if(readers&&!portal){
      const sensor=new THREE.Mesh(
        new THREE.BoxGeometry(.48,.72,.42),
        new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})
      );
      sensor.name=`ReaderInteractionSensor_${id}`;
      sensor.position.set(0,0,0);
      sensor.userData={interactable:true,id:`${id}_reader_sensor`,type:'access_door',doorId:id,label:`感應開啟${title}`,readerSensor:true};
      mount.add(sensor);zone.interactables.push(sensor);this.readerSensor=sensor;
    }

    for(const side of [-1,1]) {
      const reader=new THREE.Group(); reader.position.set(0,0,side*.18);
      reader.rotation.y=side===1?0:Math.PI; mount.add(reader);
      const panel=solid(reader,m.metal,[0,0,0],[.17,.32,.07]);
      const led=new THREE.Mesh(new THREE.CircleGeometry(.037,16),new THREE.MeshBasicMaterial({color:motion?0x86c79a:0xdda634}));
      led.position.z=.042; if(readers||motion)panel.add(led);
      else solid(panel,m.stainless,[0,0,.07],[.09,.04,.04]);
      // The reverse of a travel threshold belongs to the neighbouring zone.
      const playable=!portalFace||side===portalFace;
      panel.userData={interactable:playable,id:`${id}_${side===1?'front':'back'}`,type:'access_door',doorId:id,label:readers||motion?`感應開啟${title}`:`鑰匙開啟${title}`};
      if(playable)zone.interactables.push(panel);
      this.readers.push(panel);
    }
    if(motion)for(const side of [-1,1]){
      solid(this.root,m.wallDark,[0,2.50,side*.155],[.34,.09,.07]);
      const eye=new THREE.Mesh(new THREE.CircleGeometry(.018,12),new THREE.MeshBasicMaterial({color:0x86c79a}));eye.position.set(.11,2.495,side*.1915);if(side<0)eye.rotation.y=Math.PI;this.root.add(eye);
    }
    SignAnchor.buildWallPlaque({scene:this.root,x:0,y:signY,z:signSide*signDepth,rotationY:signSide<0?Math.PI:0,
      width:Math.min(2.5,width+.25),height:.3,code:'',title,subtitle:'',header:''});
    this.root.updateWorldMatrix(true,true);
    this.closedBox=new THREE.Box3(new THREE.Vector3(-width/2,0,-.1),new THREE.Vector3(width/2,2.35,.1)).applyMatrix4(this.root.matrixWorld);
    this.closed=false; this.setClosed(true);
    zone.accessDoors??={}; zone.accessDoors[id]=this;
  }
  setClosed(closed) {
    this.closed=closed;
    const was=this.leaves.map(leaf=>leaf.position.x);
    this.leaves.forEach((leaf,i)=>{leaf.position.x=(i===0?-1:1)*(closed?this.width/4:this.width*.75);});
    const i=this.zone.colliders.indexOf(this.closedBox);
    if(closed&&i<0)this.zone.colliders.push(this.closedBox);
    if(!closed&&i>=0)this.zone.colliders.splice(i,1);
    const label=this.motion?(closed?'開電動門':'關電動門'):closed?(this.usesReader?'刷卡開門':'用鑰匙開門'):'關門';
    for(const part of [...this.leaves,...this.readers])part.userData.label=label;
    if(this.readerSensor)this.readerSensor.userData.label=label;
    travel(this.zone,this.leaves.map((leaf,k)=>[leaf.position,'x',was[k]]),!closed);
    this.root.updateWorldMatrix(true,true);
  }
  /** Called with every frame. Says 'open' or 'shut' when it has just begun to move. */
  sense(position,dt) {
    if(!this.motion||!position)return '';
    const at=this.root.worldToLocal((this.probe??=new THREE.Vector3()).copy(position));
    const near=Math.abs(at.z)<1.55&&Math.abs(at.x)<this.width/2+.35;
    this.left=near?0:this.left+dt;
    if(near&&this.closed&&!this.held){this.setClosed(false);return 'open';}
    if(!near)this.held=false;
    if(!this.closed&&this.left>1.8){this.setClosed(true);return 'shut';}
    return '';
  }
  toggle(position) {
    if(!this.closed && position) {
      const player=new THREE.Box3(new THREE.Vector3(position.x-.35,0,position.z-.35),new THREE.Vector3(position.x+.35,1.95,position.z+.35));
      if(player.intersectsBox(this.closedBox))return false;
    }
    // Shut by hand it stays shut until the one who did it has stepped back.
    this.setClosed(!this.closed);this.held=this.closed;return true;
  }
}
