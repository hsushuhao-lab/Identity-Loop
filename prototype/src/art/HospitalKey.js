import * as THREE from 'three';

// The hook is the origin. Local +Z faces the reader, -Y points down the blade.
// Keep the same silhouette on a wall, inside a locker and flat on a desk.
export function hospitalKey(name,code,{cardName,desk=false,panel=false}={}){
  const set=new THREE.Group();
  set.name=name;
  const key=new THREE.Group();
  key.name='BrassKey';
  set.add(key);
  const brass=new THREE.MeshStandardMaterial({
    color:0xffc14d,emissive:0xffac35,emissiveIntensity:.56,metalness:.53,roughness:.34
  });
  const edge=new THREE.MeshBasicMaterial({color:0xffe396});
  const groove=new THREE.MeshBasicMaterial({color:0x97511f});
  function part(parent,geo,mat,x,y,z){
    const mesh=new THREE.Mesh(geo,mat);
    mesh.position.set(x,y,z);parent.add(mesh);
    return mesh;
  }
  const bow=new THREE.Shape();
  bow.absarc(0,0,.050,0,2*Math.PI,false);
  const hole=new THREE.Path();
  hole.absarc(0,0,.028,0,2*Math.PI,true);
  bow.holes.push(hole);
  const blade=new THREE.Shape();
  blade.moveTo(-.014,-.04);
  for(const [x,y] of [[-.014,-.217],[0,-.231],[.045,-.231],[.045,-.207],[.014,-.207],
    [.014,-.188],[.034,-.188],[.034,-.167],[.014,-.167],[.014,-.087],
    [.024,-.087],[.024,-.068],[.014,-.068],[.014,-.04]])blade.lineTo(x,y);
  blade.closePath();
  const metal=new THREE.ExtrudeGeometry([bow,blade],{
    depth:.011,bevelSize:.002,bevelThickness:.002,bevelSegments:2,curveSegments:16
  });
  part(key,metal,brass,-.046,0,-.0055);
  part(key,new THREE.TorusGeometry(.045,.0027,6,36),edge,-.046,0,.008);
  part(key,new THREE.BoxGeometry(.004,.112,.001),groove,-.051,-.146,.008);
  part(key,new THREE.BoxGeometry(.003,.132,.001),edge,-.057,-.152,.008);
  // A split ring links the enamel tag to the bow. The blue staff badge replaces
  // the short tag for access sets, without covering the teeth.
  const link=part(key,new THREE.TorusGeometry(.043,.004,8,32),brass,.006,-.016,.009);
  link.scale.y=.56;link.rotation.z=-.42;
  const tag=new THREE.Group();
  tag.name=name+'_Tag';
  key.add(tag);
  const w=cardName ? .113 : .101,h=cardName ? .167 : .113;
  const back=part(tag,new THREE.BoxGeometry(w,h,.014),brass,.073,-.023-h/2,0);
  if(cardName)back.name=cardName;
  const canvas=document.createElement('canvas');
  canvas.width=192;canvas.height=cardName?280:208;
  const c=canvas.getContext('2d');
  c.fillStyle=panel?'#693d78':cardName?'#215990':'#164b48';c.fillRect(0,0,192,canvas.height);
  c.fillStyle='#ffda85';c.fillRect(10,10,172,3);c.fillRect(10,canvas.height-13,172,3);
  c.beginPath();c.arc(36,24,10,0,2*Math.PI);c.fill();
  c.textAlign='center';c.font='bold 36px sans-serif';c.fillText(panel?'B-PANEL':'青 嶺',96,80,164);
  c.font='bold 72px sans-serif';c.fillStyle='#fff6d9';c.fillText(code,96,168,164);
  if(cardName){
    c.fillStyle='#deedf1';c.fillRect(0,191,192,54);
    c.fillStyle='#173a55';c.font='bold 36px sans-serif';c.fillText('感應卡',96,232);
  }
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  part(tag,new THREE.PlaneGeometry(w-.008,h-.008),new THREE.MeshBasicMaterial({map}),.073,-.023-h/2,.0072);
  if(desk){
    key.position.y=.0075;
    key.rotation.x=-Math.PI/2;
  }
  return set;
}
