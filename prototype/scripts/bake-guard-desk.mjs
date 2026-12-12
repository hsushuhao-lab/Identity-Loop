// Run from prototype with Playwright Chromium installed. Only local modules
// are served. Canvas bakes the desk's printed matter once at authoring time.
import {chromium} from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';

const browser=await chromium.launch();
try{
  const page=await browser.newPage();
  await page.route('http://studio.local/**',route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"/build/three.module.js"}}</script>'});
    return route.fulfill({path:'node_modules/three'+path,contentType:'text/javascript'});
  });
  await page.goto('http://studio.local/');
  const bytes=await page.evaluate(async()=>{
    const T=await import('three');
    const {GLTFExporter}=await import('/examples/jsm/exporters/GLTFExporter.js');
    const {mergeGeometries,mergeVertices}=await import('/examples/jsm/utils/BufferGeometryUtils.js');
    const {RoundedBoxGeometry}=await import('/examples/jsm/geometries/RoundedBoxGeometry.js');
    const desk=new T.Group(),parts=new Map(),pi=Math.PI;
    desk.name='Wang_NightDesk';
    const finish=(name,color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({name,color,roughness,metalness});
    const enamel=finish('BottleGreenEnamel',0x28534a,.29,.18),brass=finish('WornBrass',0xb38b4b,.39,.63);
    const bakelite=finish('Bakelite',0x292e2a,.31),linen=finish('WornIvory',0xd7c7a4);
    const rubber=finish('RubberCord',0x201e19,.89),leather=finish('Oxblood',0x60291f,.55);
    const bulb=finish('Tungsten',0xffeac1);
    bulb.emissive.setHex(0xffcf8b);bulb.emissiveIntensity=1.45;
    function put(m,g,x,y,z,rx=0,ry=0,rz=0){
      g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
      if(!m.map)g.deleteAttribute('uv');
      if(!parts.has(m))parts.set(m,[]);
      parts.get(m).push(g.index?g.toNonIndexed():g);
    }
    const box=(m,x,y,z,w,h,d,r=0)=>put(m,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z);
    const spin=(m,x,z,profile)=>put(m,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),32),x,0,z);
    const wire=(m,r,pts,segments)=>put(m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),segments,r,6),0,0,0);
    function printed(name,w,h,draw) {
      const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h;
      const ctx=sheet.getContext('2d');draw(ctx);
      const m=finish(name,0xffffff,.84);
      m.map=new T.CanvasTexture(sheet);m.map.colorSpace=T.SRGBColorSpace;
      m.map.userData.mimeType='image/jpeg';
      return m;
    }
    // The old counter top is exactly 1.14 m. Local zero is the contact plane.
    const blotter=printed('PressedLeather',768,320,c=>{
      c.fillStyle='#415749';c.fillRect(0,0,768,320);
      for(let i=0;i<320;i+=2){c.fillStyle='rgba(18,28,11,.11)';c.fillRect(0,i,768,1);}
      c.strokeStyle='#a5925f';c.strokeRect(8,8,752,304);c.strokeRect(11,11,746,298);
      c.strokeStyle='#5444247d';c.lineWidth=3;
      for(const x of [630,634]){c.beginPath();c.arc(x,98,36,.5,5.8);c.stroke();}
      for(const [x,y,w,h] of [[185,98,92,150],[182,199,76,67],[407,183,130,89],[638,240,104,75],[65,237,67,57]]){
        c.save();c.translate(x,y);c.scale(w,h);const grad=c.createRadialGradient(0,0,.1,0,0,1);
        grad.addColorStop(0,'#0d0c09d0');grad.addColorStop(1,'#130e0a00');c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore();
      }
    });
    put(blotter,new T.PlaneGeometry(2.14,.81),0,.00025,0,-pi/2);
    for(const z of [-.415,.415])box(brass,0,-.021,z,2.16,.009,.014,.003);
    // Hinged ledger with a raised fold, carbon slips, pencil and punched binder.
    box(leather,.06,.005,.08,.41,.01,.267,.004);
    box(linen,.06,.013,.08,.397,.009,.253,.002);
    const ledger=printed('TransitRegister',768,480,c=>{
      c.fillStyle='#e4d5b1';c.fillRect(0,0,768,480);
      for(const x of [0,384]){
        c.fillStyle='#385052';c.font='bold 25px sans-serif';
        c.fillText(x?'一樓警衛台　交接記錄':'青嶺醫療中心　出入簿',x+33,47);
        c.font='16px sans-serif';c.fillText('時間　　　事　由　　　　　  簽收',x+38,83);
        c.strokeStyle='#887759';c.lineWidth=1.5;
        for(let j=0;j<=10;j++)c.strokeRect(x+28,60+j*34,330,34);
        for(const a of [98,277])c.fillRect(x+a,60,1,374);
        c.strokeStyle='#304058';c.lineWidth=2;
        for(let i=0;i<(x?3:9);i++) for(const [col,n] of [[36,48],[111,75+i*6],[283,50]]){
          c.beginPath();for(let t=0;t<n;t++)c.lineTo(x+col+t+4*Math.sin(t*1.3),114+i*34+7*Math.sin(t*.4+i)*Math.cos(t*1.05)-t*.04);c.stroke();
        }
      }
      c.translate(619,276);c.rotate(-.18);c.strokeStyle=c.fillStyle='#a23d32';
      c.strokeRect(0,-25,88,32);c.font='bold 21px sans-serif';c.fillText('已交班',12,0);
    });
    const page=new T.PlaneGeometry(.396,.251,32,1),p=page.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,.008*Math.exp(-(((Math.abs(x)-.037)/.05)**2))-.005*Math.exp(-((x/.009)**2)));}
    page.computeVertexNormals();put(ledger,page,.06,.0179,.08,-pi/2);
    for(let i=-2;i<=2;i++)put(brass,new T.TorusGeometry(.009,.0013,5,14),.06,.018,.08+i*.049);
    put(bakelite,new T.CylinderGeometry(.005,.005,.15,10),.302,.005,.092,pi/2,.14);
    put(brass,new T.CylinderGeometry(.0055,.0055,.02,10),.31,.0055,.149,pi/2,.14);
    // Turned brass and pressed steel. The existing scene lamp supplies the light.
    const lx=-.92,lz=.20;
    spin(brass,lx,lz,[[.001,0],[.086,0],[.086,.012],[.078,.019],[.054,.021],[.034,.028],[.022,.049],[.015,.055],[.011,.07],[.01,.305],[.019,.308],[.019,.329],[.001,.33]]);
    spin(enamel,lx,lz,[[.051,.022],[.073,.024],[.074,.031],[.069,.036],[.027,.049],[.02,.049]]);
    wire(brass,.011,[[lx,.31,lz],[lx,.385,lz],[lx+.033,.425,lz],[lx+.118,.44,lz],[lx+.134,.405,lz]],16);
    spin(enamel,lx+.134,lz,[[.132,.292],[.13,.31],[.095,.355],[.064,.38],[.031,.389],[.025,.407],[.001,.41]]);
    spin(linen,lx+.134,lz,[[.001,.38],[.072,.366],[.123,.304],[.13,.292]]);
    put(brass,new T.TorusGeometry(.13,.004,6,36),lx+.134,.292,lz,pi/2);
    put(bulb,new T.SphereGeometry(.045,18,12),lx+.134,.306,lz);
    // The grab point is 160 mm above the desk. The handset rests on two saddles.
    box(rubber,.72,.008,.20,.308,.016,.23,.006);
    box(bakelite,.72,.045,.20,.322,.069,.243,.017);
    box(linen,.72,.079,.235,.213,.009,.131,.004);
    for(const x of [.606,.834]){
      box(bakelite,x,.099,.145,.068,.045,.067,.012);
      put(bakelite,new T.CylinderGeometry(.039,.035,.046,22),x,.1445,.145);
      put(brass,new T.CylinderGeometry(.0395,.0395,.004,22),x,.137,.145);
    }
    box(bakelite,.72,.16,.145,.30,.05,.067,.02);
    box(enamel,.72,.184,.145,.15,.004,.03,.001);
    const pad=printed('Dial',192,256,c=>{
      c.fillStyle='#333c36';c.fillRect(0,0,192,256);c.fillStyle='#fbefcc';c.textAlign='center';c.font='bold 38px sans-serif';
      [...'123456789*0#'].forEach((s,i)=>c.fillText(s,32+64*(i%3),45+64*Math.floor(i/3)));
    });
    for(let i=0;i<12;i++){
      const x=.72+(i%3-1)*.061,z=.19+.03*Math.floor(i/3);
      box(bakelite,x,.087,z,.046,.009,.024);
      const cap=new T.PlaneGeometry(.045,.023),uv=cap.attributes.uv;
      for(let j=0;j<4;j++)uv.setXY(j,(uv.getX(j)+i%3)/3,(3-Math.floor(i/3)+uv.getY(j))/4);
      put(pad,cap,x,.0917,z,-pi/2);
    }
    const cable=[[.58,.16,.145],[.53,.14,.14],[.494,.02,.15]];
    for(let i=0;i<=105;i++)cable.push([.49+.012*Math.cos(i*.72),.016+.012*Math.sin(i*.72),.18+i*.0014]);
    cable.push([.516,.017,.352],[.541,.048,.315],[.57,.055,.275]);
    wire(rubber,.0038,cable,132);
    for(const [material,geos] of parts) {
      const mesh=new T.Mesh(mergeVertices(mergeGeometries(geos),1e-6),material);
      mesh.name=material.name;desk.add(mesh);
    }
    const data=await new GLTFExporter().parseAsync(desk,{binary:true});
    const reader=new FileReader();
    return new Promise(resolve=>{
      reader.onload=()=>resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(new Blob([data]));
    });
  });
  await mkdir('public/assets/remaster',{recursive:true});
  await writeFile('public/assets/remaster/guardDesk.glb',Buffer.from(bytes,'base64'));
  console.log('guardDesk.glb',Buffer.byteLength(bytes,'base64'));
}finally{
  await browser.close();
}
