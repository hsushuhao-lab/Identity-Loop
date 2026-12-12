// Run from prototype with node scripts/build-room316.mjs. Original metric models
// and material plates for the corridor and signature desk. No network or scene capture.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route('http://author.local/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html',
      body: '<script type="importmap">{"imports":{"three":"/build/three.module.js"}}</script>' });
    return route.fulfill({ path: resolve('node_modules/three', path.slice(1)), contentType: 'text/javascript' });
  });
  await page.goto('http://author.local/');
  const glb = Buffer.from(await page.evaluate(build), 'base64');
  await mkdir('public/assets/remaster', { recursive: true });
  await writeFile('public/assets/remaster/room316.glb', glb);
  console.log('room316.glb', glb.length, 'bytes');
} finally {
  await browser.close();
}

async function build() {
  const T = await import('three');
  const { GLTFExporter } = await import('/examples/jsm/exporters/GLTFExporter.js');
  const { mergeGeometries, mergeVertices } = await import('/examples/jsm/utils/BufferGeometryUtils.js');
  const { RoundedBoxGeometry } = await import('/examples/jsm/geometries/RoundedBoxGeometry.js');
  const scene = new T.Scene();
  const pi = Math.PI;
  let seed = 316;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  function plate(w, h, background, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const c = canvas.getContext('2d');
    c.fillStyle = background; c.fillRect(0, 0, w, h);
    draw(c, w, h);
    const map = new T.CanvasTexture(canvas);
    map.userData.mimeType = 'image/jpeg';
    map.colorSpace = T.SRGBColorSpace;
    return map;
  }
  function material(name, roughness, metalness = 0, options = {}) {
    return new T.MeshStandardMaterial({ name, roughness, metalness, vertexColors: true, ...options });
  }
  const walnut = material('Waxed teak', .54, 0, { map: plate(320, 512, '#d09865', (c,w,h) => {
    // Longitudinal grain, old varnish, hand-worn edges and dark fibres.
    for(let i=0;i<1650;i++){
      const x=rand()*w, y=rand()*h, bend=rand()*5;
      c.strokeStyle=rand()<.45?'rgba(255,218,151,.19)':'rgba(60,24,16,.20)';
      c.lineWidth=.24+rand()**6*3;
      c.beginPath();
      for(let dy=-180;dy<=180;dy+=5) {
        const v=y+dy, u=x+5*Math.sin(v*.016+x*.012)+bend*Math.cos(v*.041+x*.006);
        c.lineTo(u+9*Math.sin(x*.08)*Math.exp(-((v-250)**2)/1900),v);
      }
      c.stroke();
    }
    for(let i=0;i<470;i++){
      c.fillStyle=rand()>.4?'#ffe3ab66':'#35130e50';
      c.fillRect(rand()*w,rand()*h,.35+rand(),1+rand()**3*14);
    }
    const v=c.createLinearGradient(0,0,0,h);
    for(const [p,a] of [[0,.62],[.055,.16],[.21,0],[.78,.1],[1,.59]])v.addColorStop(p,'rgba(32,16,11,'+a+')');
    c.fillStyle=v;c.fillRect(0,0,w,h);
  }) });
  const bronze = material('Brushed antique brass', .43, .42, { map: plate(96, 128, '#f1d9a9',(c,w,h)=>{
    for(let i=0;i<940;i++){
      c.fillStyle=rand()>.42?'#ffeeca38':'#473a2930';
      c.fillRect(rand()*w,rand()*h,rand()*70,.42);
    }
    for(let i=0;i<60;i++){
      c.fillStyle='#1d4c384a';c.fillRect(rand()*w,rand()*h,rand()*2,rand()*4);
    }
  }) });
  const enamel=material('Bakelite',.36), paper=material('Book cloth and linen',.87);
  const shadow=material('Recesses',.94);
  const white=0xffffff, ink=0x211e19, gold=0xf8c979, oak=0xc89873;
  const groups=[];
  let target;
  function group(name,x,y,z) {
    const node=new T.Group(); node.name=name; node.position.set(x,y,z);
    scene.add(node); target={node,batches:new Map()}; groups.push(target);
  }
  function add(geo, mat, color, x,y,z, rx=0,ry=0,rz=0) {
    geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    const rgb=new T.Color(color);
    const colors=new T.Uint8BufferAttribute(new Uint8Array(geo.attributes.position.count*3),3,true);
    for(let i=0;i<colors.count;i++)colors.setXYZ(i,rgb.r,rgb.g,rgb.b);
    geo.setAttribute('color',colors);
    if(!mat.map)geo.deleteAttribute('uv');
    if(!target.batches.has(mat))target.batches.set(mat,[]);
    target.batches.get(mat).push(geo.index?geo:mergeVertices(geo));
  }
  function box(mat,color,x,y,z,w,h,d,r=0) {
    add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),mat,color,x,y,z);
  }
  function rod(mat,color,x,y,z,r,h,rx=0,rz=0,n=12) {
    add(new T.CylinderGeometry(r,r,h,n),mat,color,x,y,z,rx,0,rz);
  }
  // A single closed mitred moulding. Each profile step has its own bevel normal.
  function trim(mat,color,x,y,z,w,h,b,depth,openBottom=false) {
    const pos=[],uv=[],idx=[];
    const corners=[[-1,-1],[-1,1],[1,1],[1,-1]];
    const profile=[[0,0],[b*.25,depth*.83],[b*.71,depth],[b,depth*.25]];
    for(let j=0;j<(openBottom?3:4);j++)for(let k=0;k<3;k++){
      const start=pos.length/3;
      for(let s=k;s<=k+1;s++)for(let t=j;t<=j+1;t++) {
        const [sx,sy]=corners[t%4],[inset,offset]=profile[s];
        pos.push(sx*(w/2-inset),openBottom&&sy<0?-y:sy*(h/2-inset),-offset);
        uv.push(inset/b,t-j);
      }
      idx.push(start,start+1,start+2,start+2,start+1,start+3);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(depth<0?idx.reverse():idx);geo.computeVertexNormals();
    add(geo,mat,color,x,y,z);
  }

  group('Frame316',2.4,0,2.46);
  for(const s of [-1,1])box(walnut,oak,s*.57,1.17,.04,.06,2.34,.42);
  box(walnut,oak,0,2.37,.04,1.2,.06,.42);
  trim(walnut,0xb69f8a,0,1.17,-.169,1.31,2.55,.115,.026,true);
  trim(bronze,0xdab780,0,1.17,-.196,1.19,2.43,.009,.004,true);
  box(walnut,0xe1c6a7,0,2.425,-.208,1.34,.083,.022);
  box(bronze,gold,0,2.405,-.221,1.34,.006,.006);
  box(walnut,oak,0,2.31,-.045,1.08,.06,.245);
  // Continuous steel sill with a narrow interior light leak.
  box(bronze,0xb3b9b7,0,.005,.04,1.08,.01,.41);
  box(material('Under door light',.9,0,{emissive:0xbe7839}),gold,0,.015,-.035,1.05,.009,.003);
  for(const y of [.32,1.14,2.01]){
    box(bronze,0xb19c7b,-.549,y,-.04,.025,.14,.06);
    rod(bronze,gold,-.54,y,-.057,.014,.155);
  }
  trim(bronze,0xbcbcae,-1.15,1.85,-.184,.913,.371,.022,.01);

  group('Door316',2.4,1.14,2.46);
  // The actual light opening goes through the leaf, including the office side.
  for(const s of [-1,1])box(walnut,oak,s*.391,0,0,.298,2.28,.07);
  box(walnut,oak,0,-.457,0,.484,1.366,.07);
  box(walnut,oak,0,.947,0,.484,.386,.07);
  for(const y of [.49,-.49]) {
    const h=y>0?.697:.677, w=y>0?.684:.589;
    trim(shadow,ink,0,y,-.0355,w,h,.027,.001);
    trim(walnut,0xe9c5a7,0,y,-.036,w-.006,h-.006,.057,.017);
    trim(bronze,0xe9cf94,0,y,-.0525,w-.07,h-.07,.008,.002);
  }
  box(walnut,0xb4ac97,0,-.49,-.036,.578,.578,.004);
  trim(walnut,oak,0,-.49,-.0385,.54,.535,.024,.009);
  trim(bronze,0x908267,0,.49,-.036,.573,.586,.05,.021);
  trim(bronze,0xd0b382,0,.49,.035,.573,.586,.05,-.014);
  const wire=plate(384,384,'#779e8f',(c,w,h)=>{
    const glow=c.createRadialGradient(128,63,8,152,143,273);
    glow.addColorStop(0,'#ffdea4');glow.addColorStop(.36,'#c5c694');glow.addColorStop(1,'#466960');
    c.fillStyle=glow;c.fillRect(0,0,w,h);
    for(let i=0;i<9000;i++){
      c.fillStyle=rand()>.5?'#fff7ce2a':'#19403122';
      c.fillRect(rand()*w,rand()*h,rand()*2,rand()**8*72+1);
    }
    for(let x=-w;x<2*w;x+=36)for(const s of [-1,1]){
      c.beginPath();c.moveTo(x,0);c.lineTo(x+s*w,h);c.strokeStyle='#212c24a6';c.lineWidth=1.85;c.stroke();
      c.translate(1.5,0);c.strokeStyle='#ffe4ac99';c.lineWidth=.9;c.stroke();c.translate(-1.5,0);
    }
    for(let x=0;x<w;x+=4){c.fillStyle='#d7ebe42a';c.fillRect(x,0,1,h);}
    c.shadowColor='#142729';c.shadowBlur=26;c.lineWidth=31;c.strokeStyle='#152925';c.strokeRect(-12,-12,w+24,h+24);
  });
  // A faded palm is on the inner face of the glass. Backlight normally
  // washes it out. The print becomes legible after the late shift starts.
  const print=plate(384,384,'#000',(c,w,h)=>{
    c.drawImage(wire.image,0,0);c.translate(245,226);c.rotate(.24);
    c.fillStyle='#192d28bd';c.filter='blur(3px)';
    for(const [x,y,a,b,t] of [[0,1,34,41,0],[-17,23,20,23,.24],[16,28,12,13,-.7],
      [-42,-7,10,34,-.68],[-25,-66,8,39,-.12],[-6,-80,8,43,.03],[12,-73,7,39,.14],[31,-52,6,30,.23]]){
      c.beginPath();c.ellipse(x,y,a,b,t,0,2*pi);c.fill();
    }
    c.rotate(-.24);c.filter='none';
    for(let i=0;i<75;i++){c.fillStyle='#1e372b25';c.fillRect(rand()*62-32,20,rand()*2,rand()**3*120);}
  });
  const pane=material('Wired privacy glass',.31,.045,{map:print,emissiveMap:wire,emissive:0xb4afa2,
    side:T.DoubleSide,transparent:true,opacity:.985});
  add(new T.PlaneGeometry(.491,.537),pane,white,0,.49,0,0,pi);
  for(const s of [-1,1]){
    // Tactile brass escutcheon, turned spindle and keyway.
    box(bronze,0xdac085,.37,-.134,s*.041,.118,.33,.013,.005);
    for(const y of [-.269,.004])rod(bronze,white,.37,y,s*.05,.006,.005,pi/2);
    for(const [r,z,d] of [[.049,.05,.01],[.041,.058,.009],[.021,.08,.045],[.04,.105,.014]])
      rod(bronze,gold,.37,-.09,s*z,r,d,pi/2,0,20);
    add(new T.SphereGeometry(.055,18,10).scale(1,1,.78),bronze,white,.37,-.09,s*.127);
    rod(bronze,white,.37,-.213,s*.052,.024,.012,pi/2);
    rod(shadow,ink,.37,-.209,s*.059,.007,.003,pi/2);
    box(shadow,ink,.37,-.22,s*.059,.007,.018,.003);
  }
  box(bronze,0xaeafa0,0,-.986,-.039,.998,.215,.008);
  for(const x of [-.476,0,.476])for(const y of [-1.073,-.9])rod(bronze,white,x,y,-.045,.006,.004,pi/2);

  group('Phone316',5.45,.82,5.72);
  const ivory=0xe0d2b1;
  box(shadow,0x282621,0,.009,0,.263,.018,.185,.006);
  box(enamel,ivory,0,.046,0,.28,.062,.2,.012);
  box(shadow,0x5b5344,0,.077,.04,.146,.004,.114);
  const keypad=plate(192,144,'#403c34',(c)=>{
    c.textAlign='center';c.font='bold 24px Arial';
    for(let i=0;i<12;i++){
      const x=(i%3)*45+7,y=Math.floor(i/3)*35+3;
      c.fillStyle='#141310';c.fillRect(x,y,43,32);
      c.fillStyle='#dfdacb';c.fillRect(x+1,y+1,39,27);
      c.fillStyle='#353434';c.fillText('123456789*0#'[i],x+20,y+23);
    }
    c.fillStyle='#b95842';c.fillRect(147,108,37,28);
    c.fillStyle='#e3deb9';c.fillRect(147,4,37,95);c.fillStyle='#363628';
    c.save();c.translate(158,53);c.rotate(pi/2);c.font='bold 17px Arial';c.fillText('EXT 316',0,0);c.restore();
  });
  add(new T.PlaneGeometry(.141,.11),material('Internal exchange',.64,0,{map:keypad}),white,0,.0795,.04,-pi/2,pi);
  const receiver=material('Receiver',.30);
  for(const s of [-1,1]){
    box(enamel,0xb7ad94,s*.096,.092,-.054,.062,.03,.064,.007);
    rod(receiver,0x423e35,s*.096,.111,-.054,.039,.012);
    rod(receiver,ink,s*.096,.127,-.054,.041,.026);
    rod(receiver,0x37352b,s*.096,.143,-.054,.037,.008);
    for(let i=0;i<5;i++)box(shadow,0x4d4635,s*.105,.078,.059+i*.006,.031,.002,.002);
  }
  box(receiver,ink,0,.136,-.054,.212,.038,.05,.013);
  // Coiled cord comes out of the receiver, rests on the desk, and returns to its jack.
  const cord=[new T.Vector3(-.13,.126,-.054),new T.Vector3(-.17,.085,-.057)];
  for(let i=0;i<=82;i++) {
    const u=i/82,a=u*22*pi;
    cord.push(new T.Vector3(-.17-.034*Math.sin(u*pi)+.007*Math.cos(a),.011+.008*Math.sin(a),-.065+u*.2));
  }
  cord.push(new T.Vector3(-.148,.026,.132),new T.Vector3(-.135,.044,.078));
  add(new T.TubeGeometry(new T.CatmullRomCurve3(cord),110,.0028,5,false),enamel,ink,0,0,0);
  box(bronze,gold,.116,.079,.035,.035,.004,.034);
  const lamp=material('Amber line lamp',.38);
  box(lamp,0x67411c,.116,.085,.035,.029,.008,.028);

  group('Register316',6.4,.82,6);
  box(paper,0x173f41,0,.004,0,.445,.008,.326,.004);
  box(paper,0xc8b690,0,.019,0,.428,.022,.308);
  for(const s of [-1,1]){
    box(paper,0xe0d6b8,s*.107,.033,0,.211,.006,.305);
    for(let i=0;i<3;i++)box(paper,0x8f835e,s*.214,.014+i*.006,0,.001,.0009,.303);
  }
  const ledger=plate(640,460,'#faf1d6',(c,w,h)=>{
    c.fillStyle='#23453e';c.font='bold 26px "Microsoft JhengHei", sans-serif';
    c.fillText('青嶺醫療中心',27,48);c.fillText('夜間值班簿',349,48);
    c.font='17px "Microsoft JhengHei", sans-serif';
    c.fillText('病　區　／　交班摘要',27,81);c.fillText('交班時間　　　　簽　名',349,81);
    for(let side=0;side<=1;side++){
      const x=22+side*320;
      for(let y=91;y<=411;y+=40){
        c.fillStyle='#718377';c.fillRect(x,y,274,1.3);
        if(y===411||y===371)continue;
        c.beginPath();
        for(let j=0;j<48;j++)c.lineTo(x+118+j*2,y+22+rand()*16-8-Math.sin(j*.4)*6);
        c.strokeStyle='#254360';c.lineWidth=1.65;c.stroke();
      }
      for(const dx of [0,103,274])c.fillRect(x+dx,91,1.3,320);
    }
    c.fillStyle='#42544b';c.font='bold 19px Arial';c.fillText('17:00',362,397);
    c.strokeStyle='#a74b3a';c.lineWidth=2;c.strokeRect(448,374,164,34);
    c.save();c.translate(226,301);c.rotate(-.16);c.strokeRect(-42,-21,84,42);
    c.font='bold 21px "Microsoft JhengHei", sans-serif';c.fillStyle='#a74b3a';c.fillText('已覆核',-32,8);c.restore();
    const g=c.createLinearGradient(0,0,w,0);
    for(const [p,a] of [[0,.14],[.1,.01],[.42,0],[.5,.52],[.55,.02],[.9,0],[1,.13]])g.addColorStop(p,'rgba(46,23,14,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  add(new T.PlaneGeometry(.422,.302),material('Night register',.85,0,{map:ledger}),white,0,.0363,0,-pi/2,pi);
  for(let i=0;i<5;i++)add(new T.TorusGeometry(.013,.0014,5,12),bronze,gold,0,.037,-.12+.06*i);
  for(let i=0;i<3;i++)box(paper,[0xb58c47,0x868d76,0x902e21][i],-.219,.027, .1-i*.052,.024,.003,.036);
  rod(enamel,0x1a2829,.268,.009,.002,.009,.173,pi/2);
  for(const z of [-.073,.012,.079])rod(bronze,white,.268,.009,z,.0094,.005,pi/2);

  group('Desk316',6,.82,6.2);
  // Pleated parchment over the existing pool of light. The shade and base
  // use the same centre post as the fallback so it cannot drift off the desk.
  const parchment=material('Pleated lamp',.88,0,{emissive:0x7f5123,side:T.DoubleSide});
  add(new T.CylinderGeometry(.12,.14,.04,24),enamel,0x4c3826,-.9,.02,.3);
  const shade=new T.CylinderGeometry(.079,.18,.16,52,1,true);
  const pos=shade.attributes.position;
  for(let i=1;i<pos.count;i+=2)pos.setXYZ(i,pos.getX(i)*.957,pos.getY(i),pos.getZ(i)*.957);
  shade.computeVertexNormals();
  add(shade,parchment,0xffdcad,-.9,.33,.3);
  for(const [r,y] of [[.176,.25],[.078,.41],[.117,.04]])add(
    new T.TorusGeometry(r,.005,5,32),bronze,gold,-.9,y,.3,pi/2);
  rod(bronze,0xb7a287,-.9,.2175,.3,.018,.355);
  rod(bronze,gold,-.9,.063,.3,.04,.046);
  rod(bronze,gold,-.9,.395,.3,.081,.013);
  rod(bronze,gold,-.9,.414,.3,.013,.027);
  // The last two carbon copies were filed. One folder remains out of line.
  for(let i=0;i<3;i++) {
    const x=.877-.016*i,z=.23+i*.01,y=i*.031;
    const cloth=[0x274a47,0x915b46,0xb18f5b][i];
    box(paper,cloth,x,y+.002,z,.368,.004,.264);
    box(paper,0xe1cca6,x,y+.0155,z,.348,.023,.25);
    box(paper,cloth,x,y+.029,z,.368,.004,.264);
    box(paper,cloth,x+.18,y+.0155,z,.008,.031,.264);
    box(paper,0xded7b8,x,y+.016,z-.133,.17,.016,.002);
  }
  // A mobile filing pedestal supports the retained interactive drawer front.
  group('Pedestal316',6.75,0,5.4975);
  box(walnut,0xb39176,0,.39,.129,.688,.567,.258);
  box(walnut,0xb29884,0,.39,-.0325,.7,.58,.065);
  box(bronze,white,0,.57,-.0825,.22,.025,.045);
  for(const s of [-1,1]){
    rod(shadow,ink,s*.265,.047,.085,.047,.039,0,pi/2,16);
    box(bronze,gold,s*.265,.084,.085,.052,.049,.026);
    box(bronze,gold,s*.096,.57,-.075,.025,.034,.022);
  }
  for(const y of [.28,.47])box(bronze,0x594732,0,y,-.066,.681,.005,.003);
  trim(bronze,gold,0,.385,-.066,.224,.064,.012,.005);
  box(paper,0xcab991,0,.385,-.067,.204,.042,.003);

  // One draw per finish in each detachable assembly, including all small hardware.
  for(const {node,batches} of groups)for(const [mat,geometries] of batches){
    const mesh=new T.Mesh(mergeGeometries(geometries),mat);
    mesh.name=node.name+'_'+mat.name.replaceAll(' ','');
    if(mat===receiver)mesh.name='DutyPhone_316_Handset';
    if(mat===pane)mesh.name='WiredPane316';
    if(mat===lamp)mesh.name='316_AmberLineLamp';
    node.add(mesh);
  }
  const data=await new GLTFExporter().parseAsync(scene,{binary:true});
  return new Promise(resolve=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(new Blob([data]));
  });
}
