// Offline bake. Run from prototype with Playwright Chromium and Traditional Chinese fonts.
// The common bed fixture uses the original hospitalBed.glb chassis in metres, Y up.
import {mkdir,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {chromium} from 'playwright';

const browser=await chromium.launch();
try{
  const page=await browser.newPage();
  await page.route('http://ward.local/**',route=>{
    const file=new URL(route.request().url()).pathname;
    if(file==='/')return route.fulfill({contentType:'text/html',body:
      '<script type="importmap">{"imports":{"three":"/build/three.module.js"}}</script>'});
    return route.fulfill({path:'node_modules/three'+file,contentType:'text/javascript'});
  });
  await page.goto('http://ward.local/');
  const bytes=Buffer.from(await page.evaluate(bake),'base64');
  await mkdir('public/assets/remaster',{recursive:true});
  await writeFile('public/assets/remaster/wardRooms.glb',bytes);
  console.log('wardRooms',bytes.length,'bytes,',gzipSync(bytes,{level:9}).length,'bytes packed');
}finally{await browser.close();}

async function bake(){
  const T=await import('three');
  const {GLTFExporter}=await import('/examples/jsm/exporters/GLTFExporter.js');
  const {mergeGeometries,mergeVertices}=await import('/examples/jsm/utils/BufferGeometryUtils.js');
  const {RoundedBoxGeometry}=await import('/examples/jsm/geometries/RoundedBoxGeometry.js');
  const scene=new T.Scene();scene.name='WardRooms';
  const pi=Math.PI,half=pi/2;
  let seed=408;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=768;
  const c=canvas.getContext('2d');
  function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function label(str,x,y,size,color,width){
    c.fillStyle=color;c.font='bold '+size+'px "Microsoft JhengHei","Noto Sans TC",sans-serif';
    c.fillText(str,x,y,width);
  }
  const cotton=[0,0,400,648],plaid=[408,0,304,390],weave=[720,0,304,390];
  const wood=[408,398,300,156],ivory=[716,398,308,156];
  const card=[410,562,289,100],caution=[710,562,306,100],clock=[4,659,106,106];
  fill(0,0,1024,768,'#ddcfb6');
  // Stitched, washed quilt with a folded-over edge and the hospital laundry mark.
  fill(...cotton,'#d8dfd9');
  for(let y=0;y<648;y+=54){
    const channel=c.createLinearGradient(0,y,0,y+54);
    channel.addColorStop(0,'#334a4259');channel.addColorStop(.24,'#ffffef11');
    channel.addColorStop(.70,'#ffffff27');channel.addColorStop(1,'#48584b40');
    fill(0,y,400,54,channel);
    for(let x=0;x<400;x+=8)fill(x,y+1,4,1,'#faf6dc99');
  }
  for(const x of [10,16,380,386])fill(x,0,2,648,'#637e75');
  for(const y of [48,53,528,535,568,572])fill(0,y,400,3,'#51685e');
  for(let i=0;i<9;i++){
    const x=20+i*43;
    fill(x,548,16,4,'#587266');fill(x+6,542,4,16,'#587266');
  }
  label('青 嶺',262,614,24,'#50615c',100);
  fill(...plaid,'#a66a47');
  fill(...weave,'#426467');
  for(let i=0;i<7;i++){
    const x=408+i*48,y=i*59;
    fill(x,0,17,390,'#49263066');fill(408,y,304,22,'#6a3f386e');
    fill(x+26,0,2,390,'#f2c58a');fill(408,y+28,304,2,'#ffdfa5b8');
  }
  for(let y=0;y<390;y+=8)for(let x=721;x<1022;x+=7){
    fill(x+(y%16?0:3),y,3,4,'#a1aca24c');fill(x,y+3,1,4,'#101d2c58');
  }
  fill(...wood,'#6d4733');
  for(let i=0;i<240;i++)fill(408,398+rand()*155,rand()*300,1,rand()<.5?'#ffa97a26':'#1c0e083b');
  fill(...ivory,'#ede1c4');
  for(let i=0;i<6;i++)fill(716,409+i*26,308,2,'#99826363');
  for(let i=0;i<13000;i++)fill(rand()*1021,rand()*552,rand()*4,1,rand()<.5?'#ffffff20':'#0e170e22');
  fill(...card,'#e6ddbc');fill(410,562,289,32,'#20443f');
  label('青嶺醫療中心',427,586,22,'#f5eed4',253);
  label('照 護 記 錄',428,637,29,'#36534e',245);
  fill(...caution,'#983222');fill(716,568,294,88,'#f2d497');
  label('408 C   防跌倒',728,628,38,'#792116',276);
  c.save();c.translate(57,712);fill(-53,-53,106,106,'#eddfbf');
  for(let i=0;i<12;i++){fill(-2,-47,4,i%3?7:12,'#33251d');c.rotate(pi/6);}
  c.rotate(.85);fill(-2,-35,4,36,'#302719');c.rotate(-.52);fill(-2,-24,4,28,'#302719');c.restore();
  const palette=['#c1c6ba','#e7debe','#42645b','#21403c','#937455','#795037','#26282a','#a4a99d',
    '#af3227','#efeae1','#dec28c','#234949','#5c3930','#af764e','#7b6f5c','#627e77'];
  palette.forEach((color,i)=>fill(120+i*56,671,56,93,color));
  const map=new T.CanvasTexture(canvas);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.userData.mimeType='image/jpeg';
  const orm=document.createElement('canvas');orm.width=128;orm.height=96;
  const o=orm.getContext('2d');o.fillStyle='#ffec00';o.fillRect(0,0,128,96);
  o.fillStyle='#ff8500';o.fillRect(51,50,38,19);
  for(const i of [0,4,7,10]){o.fillStyle=i===4?'#ff5bab':'#ff6194';o.fillRect(15+i*7,84,7,12);}
  const packed=new T.CanvasTexture(orm);packed.flipY=false;
  const body=new T.MeshStandardMaterial({name:'Porcelain and steel',map,roughness:1,metalness:1,metalnessMap:packed,roughnessMap:packed});
  const fabric=(name,color)=>new T.MeshStandardMaterial({name,map,color,roughness:.95});
  const shade=new T.MeshStandardMaterial({name:'Lit paper',map,emissive:0xffaf5b,emissiveMap:map,emissiveIntensity:.88});
  let pieces=[];
  function piece(g,p,tile,rot=[0,0,0]){
    const [x,y,w,h]=typeof tile==='number'?[139+tile*56,704,15,18]:tile;
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(x+2+uv.getX(i)*(w-4))/1024,(y+2+(1-uv.getY(i))*(h-4))/768);
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)));g.translate(...p);
    pieces.push(g.index?g.toNonIndexed():g);
  }
  function finish(name,p=[0,0,0],material=body,yaw=0,geometry=mergeVertices(mergeGeometries(pieces),.000001)){
    const mesh=new T.Mesh(geometry,material);mesh.name=name;mesh.position.set(...p);mesh.rotation.y=yaw;scene.add(mesh);
    pieces=[];return mesh;
  }
  const box=(p,s,t,r=0,rot)=>piece(r?new RoundedBoxGeometry(...s,1,r):new T.BoxGeometry(...s),p,t,rot);
  const cylinder=(p,rt,rb,h,t,rot,n=10)=>piece(new T.CylinderGeometry(rt,rb,h,n),p,t,rot);
  const face=(p,s,t,rot)=>piece(new T.PlaneGeometry(...s),p,t,rot);
  const hose=(points,r,t,n=16)=>piece(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),n,r,6),[0,0,0],t);

  // All clips spring from an existing rail or board, inside its collider.
  for(const s of [-1,1]){
    for(const z of [-.48,.57]){
      cylinder([s*.48,.746,z],.013,.013,.178,0);
      cylinder([s*.48,.673,z],.023,.023,.047,3);
    }
    box([s*.48,.779,.045],[.022,.021,1.058],7);
    box([s*.48,.838,.045],[.04,.046,1.096],2,.011);
    box([s*.48,.863,-.12],[.042,.006,.385],10);
    for(const z of [-.76,.76])cylinder([s*.486,.065,z],.034,.034,.012,7,[0,0,half]);
    for(const z of [-1.04,1.04]){
      box([s*.38,.844,z],[.028,.232,.068],7);
      box([s*.38,.954,z],[.061,.042,.071],2);
    }
    box([0,.953,1.04*s],[.861,.068,.077],2,.011);
    for(const offset of [-.029,.029]){
      box([0,.798,1.04*s+offset],[.674,.132,.005],wood);
      box([0,.869,1.04*s+offset],[.674,.009,.006],4);
    }
  }
  box([0,.814,1.078],[.306,.145,.012],7);
  face([0,.813,1.0845],[.289,.116],card);
  box([0,.89,1.08],[.093,.02,.016],6);
  finish('BedFittings');

  // One reusable quilt geometry. The loft rises between channels and tapers
  // back to the cotton layer at the full perimeter, not a plane above the bed.
  const quilt=new T.PlaneGeometry(.918,1.478,18,36).rotateX(-half);
  const qp=quilt.attributes.position;
  for(let i=0;i<qp.count;i++){
    const x=qp.getX(i),z=qp.getZ(i),v=(z+.739)/1.478;
    const seam=.011*(1-Math.cos(v*24*pi)),fold=.011*Math.sin(20*x+4*z)+.005*Math.cos(46*x-11*z);
    const edge=Math.max(0,Math.min(1,(.459-Math.abs(x))*19,(.739-Math.abs(z))*23));
    qp.setY(i,edge*(.033+seam+fold+.034*Math.exp(-160*(z+.61)**2)));
  }
  quilt.computeVertexNormals();piece(quilt,[0,.658,.22],cotton);
  const linen=finish('WardSage',[0,0,0],fabric('Washed sage',0x9cad9a));
  finish('WardBlue',[1.3,0,0],fabric('Faded marine',0x7e9ca4),0,linen.geometry);
  finish('DutyClay',[-1.3,0,0],fabric('Ochre stripe',0xc79b78),0,linen.geometry);
  const pillow=new RoundedBoxGeometry(.668,.16,.388,2,.06),pp=pillow.attributes.position;
  for(let i=0;i<pp.count;i++){
    const x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i);
    if(y>0)pp.setY(i,y+.035*Math.cos(4.6*x)*Math.cos(7*z)+.004*Math.sin(62*x+10*z));
  }
  pillow.computeVertexNormals();
  piece(pillow,[0,.696,-.708],ivory);
  box([0,.696,-.708],[.671,.009,.391],14,.004);
  finish('StripedPillow');

  // 408C is visible from the aisle on +X. A wired pendant hangs from a
  // phenolic cradle. Four gouges, a space, then nine on the hand grip.
  box([.487,.79,.29],[.083,.143,.126],3,.013);
  box([.537,.791,.29],[.042,.128,.092],1,.014);
  cylinder([.563,.813,.29],.029,.029,.014,8,[0,0,half],18);
  cylinder([.566,.765,.29],.006,.006,.014,4,[0,0,half]);
  hose([[.54,.732,.29],[.536,.57,.283],[.518,.46,.19],[.515,.478,.049],[.492,.642,.045]],.006,6);
  box([.504,.756,-.214],[.014,.119,.318],4);
  face([.512,.756,-.214],[.303,.104],caution,[0,half,0]);
  for(const z of [-.33,-.09])box([.493,.815,z],[.031,.066,.017],0);
  for(let k=0;k<13;k++)box([.48,.8665,-.265+.019*k+(k<4?0:.041)],[.026,.001,.004],12,0,[0,.15*Math.sin(k),0]);
  finish('CallPendant408C');

  // First duty room. The original stem and wood pedestal support the new lamp.
  const bedside=[-11.25,0,8.1];
  for(const s of [-1,1]){
    box([s*.252,.30,0],[.01,.477,.424],wood);
    for(const y of [.192,.416]){
      box([s*.259,y,0],[.009,.197,.399],wood);
      cylinder([s*.276,y,0],.017,.017,.025,4,[0,0,half]);
    }
  }
  cylinder([0,.571,0],.09,.1,.022,4);
  cylinder([0,.635,0],.034,.048,.095,3);
  for(const [y,r] of [[.679,.165],[.905,.102]])cylinder([0,y,0],r,r,.012,4,undefined,36);
  cylinder([0,.932,0],.013,.029,.046,4);
  const front=[0,0,-half];
  cylinder([.16,.642,-.161],.073,.073,.062,4,front,32);
  piece(new T.CircleGeometry(.065,32),[.192,.642,-.161],clock,[0,half,0]);
  for(const z of [-.197,-.125])cylinder([.16,.578,z],.008,.011,.036,4);
  finish('DutyBedside',bedside);
  function shadeShell(p,top,bottom,height){
    const g=new T.CylinderGeometry(top,bottom,height,64);
    const a=g.attributes.position;
    for(let i=0;i<a.count;i++){
      const f=1+.024*Math.cos(32*Math.atan2(a.getX(i),a.getZ(i)));
      a.setXYZ(i,a.getX(i)*f,a.getY(i),a.getZ(i)*f);
    }
    g.computeVertexNormals();piece(g,p,ivory);
  }
  shadeShell([0,.792,0],.099,.163,.222);
  finish('PleatedLight',bedside,shade);

  // Second duty room. Match the original settee footprint, bedside photos and ledger.
  const sofa=[81.82,0,9.53];
  for(const x of [-.65,.65])for(const z of [-.20,.20])box([x,.12,z],[.061,.24,.061],wood,.009);
  box([0,.291,.023],[1.50,.134,.563],wood,.022);
  box([0,.296,.303],[1.43,.009,.012],4);
  for(const s of [-1,1]){
    const x=s*.344;
    box([x,.411,.05],[.675,.135,.485],weave,.047);
    box([x,.431,.292],[.598,.007,.007],10);
    box([x,.645,-.214],[.68,.406,.144],weave,.047,[-.108,0,0]);
    for(const i of [-.14,.14])cylinder([x+i,.661,-.141],.013,.013,.012,3,[half,0,0]);
    box([s*.725,.419,-.008],[.055,.31,.524],wood,.013);
    box([s*.725,.576,0],[.081,.06,.60],wood,.018);
    box([s*.725,.608,0],[.044,.005,.475],4);
  }
  box([.41,.604,-.084],[.348,.275,.126],plaid,.045,[-.14,.14,-.09]);
  // Knit throw over the seat, curving down over its front piping.
  const blanket=new T.PlaneGeometry(.486,.648,14,21).rotateX(-half),v=blanket.attributes.position;
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),d=v.getZ(i)+.324;
    const r=Math.min(half,Math.max(0,(d-.372)/.064));
    const z=-.128+Math.min(d,.372)+.064*Math.sin(r);
    const y=.485+.005*Math.sin(x*46+d*11)-.064*(1-Math.cos(r))-Math.max(0,d-.372-half*.064);
    v.setXYZ(i,x-.349,y,z);
  }
  blanket.computeVertexNormals();piece(blanket,[0,0,0],plaid);
  finish('ReadingSettee',sofa,body,pi);
  const table=[82.13,0,8.35];
  cylinder([.107,.536,-.088],.083,.075,.008,1);
  cylinder([.107,.58,-.088],.049,.037,.08,11);
  cylinder([.107,.62,-.088],.044,.044,.002,12);
  piece(new T.TorusGeometry(.025,.006,6,16),[.155,.583,-.088],11);
  for(const [y,r] of [[.856,.112],[1.023,.061]])cylinder([.226,y,.13],r,r,.012,4,undefined,32);
  finish('TeaService',table);
  shadeShell([.226,.94,.13],.060,.111,.162);
  finish('ReadingLight',table,shade);
  const glb=await new GLTFExporter().parseAsync(scene,{binary:true});
  const reader=new FileReader();
  return new Promise(resolve=>{reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob([glb]));});
}
