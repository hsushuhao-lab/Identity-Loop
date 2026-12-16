import * as T from 'three';

// Facilities uses numbered strips on ordinary wards. Only restricted areas carry charms.
export function closureNotice(c){
  c.fillStyle='#d6c9a5';c.fillRect(2,1,124,506);
  c.fillStyle='#eee4ca';c.fillRect(6,2,116,502);
  c.lineWidth=3;c.strokeStyle='#864638';c.strokeRect(12,12,104,480);
  c.textAlign='center';c.fillStyle='#594f40';c.font='bold 24px serif';
  c.fillText('總務課',64,49);
  c.font='bold 57px serif';
  [...'封存勿啟'].forEach((ch,i)=>c.fillText(ch,64,126+i*73));
  c.strokeRect(28,372,72,65);c.font='bold 29px serif';c.fillStyle='#944135';
  c.fillText('青嶺',64,400);c.fillText('驗訖',64,431);
  c.font='19px monospace';c.fillText('98-0217',64,477);
}
export function attachSeal(parent,x,y,z,width,angle){
  const paper=document.createElement('canvas');paper.width=128;paper.height=512;
  closureNotice(paper.getContext('2d'));
  const texture=new T.CanvasTexture(paper);texture.colorSpace=T.SRGBColorSpace;
  const seal=new T.Mesh(new T.PlaneGeometry(width,width*4),new T.MeshStandardMaterial({map:texture,roughness:.96}));
  seal.name='FacilitiesSeal';seal.position.set(x,y,z);seal.rotation.z=angle;
  seal.raycast=()=>{};parent.add(seal);
}
