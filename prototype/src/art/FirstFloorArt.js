import * as THREE from 'three';
import {brokenWindow} from './WindowLight.js';
import { buildCampusBackdrop } from './CampusBackdrop.js';
import { getMaterials } from './MaterialRegistry.js';
import { instantiateAsset } from './AssetRegistry.js';
import {addCeilingGrid} from './CeilingGrid.js';

export function applyFirstFloorArt(level) {
  const root = new THREE.Group();
  root.name = 'ArtRoot_3F_316';
  level.scene.add(root);
  const m = getMaterials();
  const box = (x, y, z, w, h, d, material = m.metal) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };
  const asset = (name, x, y, z, scale = [1, 1, 1], rotation = 0) => {
    const object = instantiateAsset(name);
    if (!object) return;
    object.position.set(x, y, z);
    object.scale.set(...scale);
    object.rotation.y = rotation;
    root.add(object);
  };
  const monstera=(x,z,scale=1)=>{
    const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);root.add(g);
    const potMat=new THREE.MeshStandardMaterial({color:0xb7a38d,roughness:.9});
    const soilMat=new THREE.MeshStandardMaterial({color:0x3f3024,roughness:1});
    const leafMat=new THREE.MeshStandardMaterial({color:0x315f3d,roughness:.78,side:THREE.DoubleSide});
    const stemMat=new THREE.MeshStandardMaterial({color:0x58714d,roughness:.85});
    const pot=new THREE.Mesh(new THREE.CylinderGeometry(.24,.18,.42,24),potMat);pot.position.y=.21;g.add(pot);
    const soil=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.025,24),soilMat);soil.position.y=.43;g.add(soil);
    const shape=new THREE.Shape();shape.moveTo(0,-.28);shape.bezierCurveTo(-.34,-.16,-.38,.20,0,.43);shape.bezierCurveTo(.38,.20,.34,-.16,0,-.28);
    for(const hx of [-.13,.13]){const hole=new THREE.Path();hole.absellipse(hx,.06,.055,.10,0,Math.PI*2,false);shape.holes.push(hole);}
    const leafGeo=new THREE.ShapeGeometry(shape);
    const leaves=[[-.18,.95,-.05,-.45],[.18,1.05,.02,.45],[-.26,1.25,.05,-.8],[.28,1.38,-.03,.8],[0,1.55,.02,0]];
    leaves.forEach(([lx,ly,lz,ry],i)=>{
      const stem=new THREE.Mesh(new THREE.CylinderGeometry(.012,.016,ly-.42,8),stemMat);stem.position.set(lx*.35,.42+(ly-.42)/2,lz);stem.rotation.z=-lx*.22;g.add(stem);
      const leaf=new THREE.Mesh(leafGeo,leafMat);leaf.position.set(lx,ly,lz);leaf.rotation.y=ry;leaf.rotation.z=(i%2?-.18:.18);leaf.scale.set(.72,.72,.72);g.add(leaf);
    });
    return g;
  };

  // Only presentation meshes are replaced; every collision and interaction object is retained.
  const furnitureCenters = [[6,.78,6.2],[6,.37,6.2],[6,.5,7.3],[10,.78,5.5],[10,.37,5.5]];
  for (const child of level.scene.children) {
    if (!child.isMesh || child.userData.interactable) continue;
    if (furnitureCenters.some(p => child.position.distanceTo(new THREE.Vector3(...p)) < .001)) child.visible = false;
    if (child.position.x >= 8.6 && child.position.x <= 10.1 && child.position.z >= 1.9 && child.position.z <= 2.2) child.visible = false;
    if (child.position.x > 13.3 && child.position.x < 13.9 && child.position.z < -1.6 && child.position.y < 1) child.visible = false;
  }
  asset('workDesk',6,0,6.2,[2.4/1.4,.82/.76,1.2/.72]);
  asset('officeChair',6,0,7.3,[1,1,1],Math.PI);
  asset('workDesk',10,0,5.5,[2.6/1.4,.82/.76,1.2/.72],Math.PI/2);
  asset('printer',10,.82,6.45,[1,1,1],-Math.PI/2);
  for(const z of [4.9,6.1])asset('officeChair',8.6,0,z,[1,1,1],-Math.PI/2);
  for(const x of [5.0,9.35])asset('bench',x,0,1.94,[1.25,1,1],Math.PI);
  for(const [x,z,s] of [[-5.3,-1.55,.72],[13.6,-1.95,.72],[15.0,-1.72,.62]])asset('plant',x,0,z,[s,s,s]);

  // Keep both elevator-lobby openings physically and visually clear.
  // Seating was removed from the doorway axes after browser QA showed it could block 302/core access.
  asset('plant',-11.10,0,2.95,[.38,.38,.38]);
  asset('plant',-4.85,0,2.95,[.36,.36,.36]);
  asset('fern_c',-11.05,0,-2.95,[.48,.48,.48]);
  asset('fern_b',-4.75,0,-2.95,[.46,.46,.46]);

  // Wall-side amenities stay on the solid south-wall segment, clear of the 302 doorway.
  box(-4.67,.49,-3.10,.44,.98,.34,m.wall);
  box(-4.67,.965,-3.02,.28,.14,.18,m.glass);
  box(-6.10,.18,-3.08,.32,.36,.30,m.wallDark);
  box(-4.32,1.28,-3.20,.26,.34,.10,m.wall);

  // Wall clock and fire/evacuation notice make the lobby read as a staffed hospital space.
  const clockFace=new THREE.Mesh(new THREE.CircleGeometry(.30,32),new THREE.MeshStandardMaterial({color:0xf3f0e6,roughness:.9}));
  clockFace.position.set(-11.78,2.25,.55);clockFace.rotation.y=Math.PI/2;root.add(clockFace);
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    const tick=new THREE.Mesh(new THREE.BoxGeometry(.025,.09,.012),m.wallDark);tick.position.set(-11.75,2.25+Math.cos(a)*.21,.55+Math.sin(a)*.21);tick.rotation.y=Math.PI/2;root.add(tick);
  }
  box(-11.78,1.45,-1.05,.045,1.15,1.65,m.floorWood);
  box(-11.75,1.45,-1.05,.025,1.05,1.55,m.wall);
  // 302 puzzle bulletin is authored by Level3FBlockout so art overlays cannot cover the interactive case.
  // Low filing units sit inside the existing desk footprint.
  asset('storageCabinet',6.75,0,6.2,[.8,.39,1.8],Math.PI);

  for(const z of [-3,3])box(-4,1.6,z,.4,3.2,1,m.wall).userData.wallpaper=true;
  // Wall protection, baseboards and rail mounting brackets follow the validated shell.
  [[-1.1,5.8],[9.5,13]].forEach(([x,w]) => box(x,.09,2.275,w,.18,.045,m.wallBumper));
  box(6,.09,-2.18,20,.18,.045,m.wallBumper);
  box(6,.09,8.275,9.6,.18,.045,m.wallBumper);
  box(1.225,.09,5.5,.045,.18,5.6,m.wallBumper);
  box(10.775,.09,5.5,.045,.18,5.6,m.wallBumper);
  for (let x=-3;x<16;x+=1.4) {
    box(x,1.02,-2.24,.055,.14,.12);
    const clear316Door=x>=1.6&&x<=3.2;
    const clearStorageDoor=x>=12.75&&x<=14.25;
    if (!clear316Door && !clearStorageDoor) box(x,1.02,2.28,.055,.14,.12);
  }
  // Standard 600 mm acoustic ceiling T-grid, with actual depth at each joint.
  [[-8,0,8,7],[6,0,20,5],[6,5.5,10,6]].forEach(([x,z,w,d]) => {
    addCeilingGrid(root, m.ceiling, x, 3.184, z, w, d, .012, .02, true);
  });
  // Render-only glazing replaces the opaque modeling skin; sealed collision stays intact.
  const shell = level.scene.getObjectByName('MODELING_3F_OPPOSITE_WALL_V3_SEALED');
  if (shell) {
    shell.children.forEach(child => {
      const p=child.geometry?.parameters;
      if (!p) return;
      if (p.width === 20.4 && p.height === 3.2) child.visible = false;
      if (Math.abs(p.width-2.5)<.01) {
        child.material=m.glass;
        if(child.position.x===4.25){
          child.geometry.dispose();
          child.geometry=new THREE.PlaneGeometry(p.width,p.height);
          brokenWindow(child,.33,.07,316);
        }
      }
      else if (Math.abs(p.width-2.72)<.01) child.visible=false;
      else {child.material=m.wall;child.userData.wallpaper=child.visible;}
    });
    box(6,.575,-2.42,20.4,1.15,.24,m.wall).userData.wallpaper=true;
    box(6,2.855,-2.42,20.4,.69,.24,m.wall).userData.wallpaper=true;
    const centers = [-2.35,.95,4.25,7.55,10.85,14.15];
    let start = -4.2;
    for (const x of centers) {
      const end = x-1.25;
      box((start+end)/2,1.83,-2.42,end-start,1.36,.24,m.wall).userData.wallpaper=true;
      start=x+1.25;
      for(const dx of [-1.31,1.31])box(x+dx,1.83,-2.275,.12,1.58,.10,m.metal);
      for(const y of [1.10,2.56])box(x,y,-2.275,2.72,.12,.10,m.metal);
    }
    box((start+16.2)/2,1.83,-2.42,16.2-start,1.36,.24,m.wall).userData.wallpaper=true;
    for(const child of level.scene.children)if(child.geometry?.parameters.width===60 && child.geometry?.parameters.height===20)child.visible=false;
    buildCampusBackdrop(root,{officeView:true});
    const dripTray=new THREE.Group();
    dripTray.name='AdminWindowRainTray';dripTray.position.set(5.94,1.151,-2.16);root.add(dripTray);
    box(5.94,1.129,-2.23,.70,.044,.37,m.wallDark);
    const rim=new THREE.LatheGeometry([[0,0],[.088,0],[.108,.021],[.110,.040],[.101,.040],[.097,.016],[0,.016]]
      .map(([x,y])=>new THREE.Vector2(x,y)),28);
    const tin=new THREE.MeshStandardMaterial({color:0x88735b,metalness:.36,roughness:.59});
    const bowl=new THREE.Mesh(rim,tin);bowl.scale.x=1.82;bowl.castShadow=true;dripTray.add(bowl);
    const water=new THREE.Mesh(new THREE.CircleGeometry(.094,28),new THREE.MeshStandardMaterial({
      color:0x4d5b56,roughness:.24,metalness:.24
    }));
    water.rotation.x=-Math.PI/2;water.scale.x=1.81;water.position.y=.021;dripTray.add(water);
    const paper=new THREE.Mesh(new THREE.BoxGeometry(.092,.134,.003),new THREE.MeshStandardMaterial({
      color:0xbeb292,roughness:.93
    }));
    paper.rotation.x=-Math.PI/2+.19;paper.rotation.z=.15;paper.position.set(.24,.018,-.015);dripTray.add(paper);
    for(let i=0;i<3;i++){
      const line=new THREE.Mesh(new THREE.BoxGeometry(.061-i*.006,.001,.004),m.wallDark);
      line.position.set(.238,.025+i*.003,-.041+i*.017);dripTray.add(line);
    }
    dripTray.userData={interactable:true,id:'ADMIN_WINDOW_RAIN_LEDGER',type:'archive_document',
      label:'查看窗台的雨水巡查紙',documentTitle:'行政走廊・窗台漏雨紀錄',pages:[
        '窗框西側，雨後積水。淺盤擦乾，巡房時再量。前一班把盤底的刻度補了一道鉛筆線。',
        '17:00　半格。23:55　兩格。03:30　盤子空了。最後一筆寫著「水在窗外往上走」。'
      ]};
    level.interactables.push(dripTray);
    centers.forEach(x => {
      box(x,1.83,-2.195,.04,1.38,.045);
      box(x,1.83,-2.19,2.5,.035,.045);
      box(x,1.095,-2.13,2.78,.06,.22,m.floorWood);
      // The lock plate sits on the centre stile, with its lever on the room side.
      box(x,1.62,-2.163,.046,.092,.021,m.wallDark);
      box(x+.049,1.62,-2.14,.128,.021,.026);
    });
  }
  // Wall-mounted bulletin board frame and individually pinned administrative sheets.
  box(6.5,2.62,8.22,3.06,.055,.055,m.floorWood);
  box(6.5,1.38,8.22,3.06,.055,.055,m.floorWood);
  box(4.97,2,8.22,.055,1.24,.055,m.floorWood);
  box(8.03,2,8.22,.055,1.24,.055,m.floorWood);
  const paper = new THREE.MeshStandardMaterial({color:0xf2efe4,roughness:.95});
  for(let i=0;i<5;i++) {
    const x=5.35+i*.53;
    box(x,2.02,8.235,.4,.65,.004,paper);
    box(x,2.3,8.222,.025,.025,.012,m.wallDark);
    for(let line=0;line<7;line++) box(x,2.17-line*.055,8.229,.29-(line%3)*.04,.006,.002,m.wallDark);
  }
  // Public administrative notices are distinct from the duty instructions inside 316.
  [[5.26,'行政公告','ADMINISTRATION']].forEach(([x,title,subtitle]) => {
    box(x,1.92,2.255,2.2,1.05,.045,m.floorWood);
    const canvas=document.createElement('canvas');
    canvas.width=1024; canvas.height=512;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#e7e4d9'; ctx.fillRect(0,0,1024,512);
    ctx.fillStyle='#465e50'; ctx.fillRect(0,0,1024,88);
    ctx.fillStyle='#f4f0e6'; ctx.font='bold 42px sans-serif'; ctx.fillText(title,35,60);
    ctx.font='20px sans-serif'; ctx.fillText(subtitle,400,55);
    const headings=['院內聯絡','門診時間','健康資訊'];
    const lines=[['總機轉接及夜間聯絡','請洽各樓層護理站'],['依現場公告辦理','攜帶健保卡與預約單'],['規律作息・適度活動','需要協助請告知工作人員']];
    for(let i=0;i<3;i++) {
      const px=26+i*330;
      ctx.fillStyle='#faf8ef'; ctx.fillRect(px,113,306,363);
      ctx.fillStyle='#415348'; ctx.font='bold 31px sans-serif'; ctx.fillText(headings[i],px+20,166);
      ctx.font='19px sans-serif'; lines[i].forEach((line,j)=>ctx.fillText(line,px+18,219+j*35));
      ctx.fillStyle='#b1b8ad'; for(let row=0;row<5;row++)ctx.fillRect(px+18,320+row*21,244-row%2*38,3);
    }
    const texture=new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace;
    const face=new THREE.Mesh(new THREE.PlaneGeometry(2.12,.99),new THREE.MeshStandardMaterial({map:texture,roughness:.92}));
    face.position.set(x,1.92,2.228); face.rotation.y=Math.PI; root.add(face);
  });
  // Physician roster moved inside the 3F administrative office so it cannot cover the storage-room doorway.
  // Desk lamp has a connected articulated stem, not a floating shade.
  box(5.1,.98,6.5,.022,.27,.022,m.metal);
  box(5.1,1.11,6.5,.18,.018,.022,m.metal);
  return root;
}
