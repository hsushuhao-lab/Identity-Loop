// Run from prototype with Playwright Chromium installed. Only local modules
// are served. Canvas bakes the bridge engravings and condensation once at authoring time.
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
    const root=new T.Group(),watch=new T.Group(),parts=new Map(),pi=Math.PI;
    root.name='ReservoirBridge';watch.name='Sight1992';
    watch.position.set(53.6,1.10,-1.78);watch.rotation.y=-.86;root.add(watch);
    const metal=(name,color,roughness,metalness)=>new T.MeshStandardMaterial({name,color,roughness,metalness});
    const brass=metal('TarnishedBrass',0xc7a168,.41,.57),green=metal('PatinatedSteel',0x284840,.39,.29);
    const red=metal('Carmine',0xad342a,.48,.18);
    function piece(material,geo,x,y,z,rx=0,ry=0){
      geo.rotateX(rx).rotateY(ry).translate(x,y,z);
      if(!parts.has(material))parts.set(material,[]);
      parts.get(material).push(geo.index?geo.toNonIndexed():geo);
    }
    function batch(group){
      for(const [m,geos] of parts){
        const mesh=new T.Mesh(mergeVertices(mergeGeometries(geos),1e-6),m);
        mesh.name=group.name+'_'+m.name;group.add(mesh);
      }
      parts.clear();
    }
    const slab=(m,w,h,d,r,...at)=>piece(m,new RoundedBoxGeometry(w,h,d,1,r),...at);
    const peg=(m,r,h,...at)=>piece(m,new T.CylinderGeometry(r,r,h,18),...at);
    let seed=1992;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    function print(name,w,h,paint){
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d');paint(ctx);
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      if(name!=='BreathOnGlass')map.userData.mimeType='image/jpeg';
      return new T.MeshStandardMaterial({name,map,roughness:.62,metalness:.09});
    }
    slab(green,.325,.047,.15,.013,0,0,0);
    slab(brass,.311,.006,.143,.002,0,.024,0);
    slab(green,.30,.006,.135,.003,0,.028,0);
    for(const s of [-1,1]){
      slab(brass,.035,.054,.079,.007,s*.106,-.032,0,0,.86);
      for(const t of [-1,1]){
        peg(brass,.007,.006,s*.132,.032,t*.049);
        piece(green,new T.BoxGeometry(.011,.001,.002),s*.132,.035,t*.049,0,s*t*.67);
      }
      slab(brass,.019,.095,.017,.003,s*.041,.076,-.052);
      slab(green,.019,.013,.017,.002,s*.041,.123,-.052);
      slab(brass,.022,.008,.017,.002,s*.041,.132,-.052);
    }
    peg(brass,.059,.014,0,.038,.004);
    const dial=print('PorcelainBearing',384,384,c=>{
      c.fillStyle='#dac79a';c.fillRect(0,0,384,384);
      for(let i=0;i<9000;i++){c.fillStyle='rgba(59,42,16,'+(random()*.18)+')';c.fillRect(random()*384,random()*384,random()*3,2);}
      c.translate(192,192);c.fillStyle='#2a3329';c.strokeStyle=c.fillStyle;c.lineWidth=2;
      for(let i=0;i<120;i++){c.fillRect(-1,-180,i%5?2:4,i%5?10:21);c.rotate(pi/60);}
      for(const r of [57,150]){c.beginPath();c.arc(0,0,r,0,pi*2);c.stroke();}
      c.textAlign='center';c.font='bold 32px serif';c.fillText('東 岸',0,-102);
      c.font='bold 20px serif';c.fillText('病 房 測 向',0,94);c.fillText('· 1992 ·',0,120);
      c.fillStyle='#832414';c.fillRect(-2,-153,4,100);
    });
    piece(dial,new T.CircleGeometry(.055,48),0,.0453,.004,-pi/2);
    piece(brass,new T.TorusGeometry(.056,.0032,6,40),0,.046,.004,pi/2);
    peg(green,.009,.012,0,.051,.004);
    piece(red,new T.ConeGeometry(.004,.043,4),0,.053,-.019,-pi/2);
    peg(brass,.005,.003,0,.058,.004);
    batch(watch);
    const plates=print('BayIndex',128,1536,c=>{
      c.fillStyle='#1b3935';c.fillRect(0,0,128,1536);
      c.strokeStyle=c.fillStyle='#ceb983';c.lineWidth=2;c.textAlign='center';
      for(let i=1;i<=11;i++){
        c.save();c.translate(0,(i-1)*128);c.strokeRect(6,6,116,116);
        c.font='bold 17px serif';c.fillText('東  岸',64,33);
        c.font='bold 52px serif';c.fillText(String(i).padStart(2,'0'),64,87);
        c.font='13px serif';c.fillText('一九九二',64,110);c.restore();
      }
      for(let i=0;i<7000;i++){c.fillStyle='rgba(157,129,73,'+random()*.52+')';c.fillRect(random()*128,random()*1536,random()*2,random()*4);}
    });
    for(let i=1;i<=11;i++){
      const x=i*5,face=new T.PlaneGeometry(.176,.187),uv=face.attributes.uv;
      for(let k=0;k<uv.count;k++)uv.setY(k,(uv.getY(k)+12-i)/12);
      piece(plates,face,x,1.63,-1.803);
      piece(brass,new T.BoxGeometry(.184,.195,.022),x,1.63,-1.815);
      for(const s of [-1,1]){
        piece(brass,new T.BoxGeometry(.304,.032,.038),x,1.81+s*.84,-1.81);
        piece(green,new T.BoxGeometry(.062,.055,.078),x,1.05,s*1.78);
      }
    }
    batch(root);
    const mist=print('BreathOnGlass',256,384,c=>{
      c.translate(126,174);c.rotate(-.13);
      const blur=(x,y,w,h,a)=>{
        c.save();c.translate(x,y);c.scale(w,h);
        const g=c.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,'rgba(212,235,224,'+a+')');g.addColorStop(1,'rgba(193,232,220,0)');
        c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
      };
      blur(0,0,123,169,.18);blur(0,25,53,62,.45);
      for(const [x,y,w,h,angle] of [[-33,-69,9,32,-.24],[-13,-94,10,41,-.09],[9,-107,10,43,.07],[31,-95,10,40,.19],[56,-2,14,39,.66]]){
        c.save();c.translate(x,y);c.rotate(angle);
        for(const t of [0,.76,1.48])blur(0,t*h,w*1.14,h*.57,.96);
        c.restore();
      }
      blur(-19,46,28,37,.74);blur(19,30,22,46,.79);blur(-4,-9,46,23,.71);
      const data=c.getImageData(0,0,256,384);
      for(let i=3;i<data.data.length;i+=4){
        data.data[i]=Math.round(data.data[i]*(.18+random()*1.1)/9)*9;
        data.data[i-3]=207;data.data[i-2]=231;data.data[i-1]=222;
      }
      c.putImageData(data,0,0);c.resetTransform();
      for(let i=0;i<36;i++){
        const x=83+random()*85,y=170+random()*52,d=random()**3*146;
        c.fillStyle='#deefe847';c.fillRect(x,y,.9,d);blur(x,y+d,1.6,2.6,.85);
      }
    });
    mist.transparent=true;mist.depthWrite=false;
    const trace=new T.Mesh(new T.PlaneGeometry(.4,.6),mist);
    trace.name='GlassTrace';trace.position.set(53.78,1.81,-1.937);root.add(trace);
    const data=await new GLTFExporter().parseAsync(root,{binary:true});
    const reader=new FileReader();
    return new Promise(resolve=>{
      reader.onload=()=>resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(new Blob([data]));
    });
  });
  await mkdir('public/assets/remaster',{recursive:true});
  await writeFile('public/assets/remaster/bridgeWatch.glb',Buffer.from(bytes,'base64'));
  console.log('bridgeWatch.glb',Buffer.byteLength(bytes,'base64'));
}finally{
  await browser.close();
}
