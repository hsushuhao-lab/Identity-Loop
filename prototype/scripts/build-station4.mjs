// Run from prototype with Playwright Chromium and a Traditional Chinese font.
// Metres, Y up. One offline atlas for the glass bay, seal, paperwork and carts.
import {mkdir, writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route('http://ward.local/**', route => {
    const file = new URL(route.request().url()).pathname;
    if (file === '/') return route.fulfill({contentType:'text/html', body:
      '<script type="importmap">{"imports":{"three":"/build/three.module.js"}}</script>'});
    return route.fulfill({path:'node_modules/three' + file, contentType:'text/javascript'});
  });
  await page.goto('http://ward.local/');
  const result = await page.evaluate(bake);
  const bytes = Buffer.from(result.split(',')[1], 'base64');
  await mkdir('public/assets/remaster', {recursive:true});
  await writeFile('public/assets/remaster/station4.glb', bytes);
  console.log('station4.glb', bytes.length, 'bytes');
} finally {
  await browser.close();
}

async function bake() {
  const T = await import('three');
  const {GLTFExporter} = await import('/examples/jsm/exporters/GLTFExporter.js');
  const {mergeGeometries, mergeVertices} = await import('/examples/jsm/utils/BufferGeometryUtils.js');
  const {RoundedBoxGeometry} = await import('/examples/jsm/geometries/RoundedBoxGeometry.js');
  const canvas = document.createElement('canvas');
  canvas.width=1536; canvas.height=1024;
  const ctx=canvas.getContext('2d');
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const text=(label,x,y,size,c,width=1500)=>{
    ctx.fillStyle=c; ctx.font='bold '+size+'px "Microsoft JhengHei","Noto Sans TC",sans-serif';
    ctx.fillText(label,x,y,width);
  };
  let seed=409;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const ink='#273d38', parchment='#eee4c8', rust='#932d1e';
  rect(0,0,1536,1024,'#ded4ba');

  // Wood veneer, polished where hands touch and water-damaged at the foot.
  const veneer=[0,0,235,640];
  rect(...veneer,'#70412e');
  for(let i=0;i<1900;i++){
    const x=random()*447,y=random()*640;
    rect(x,y,1+random()*2,random()*220,random()<.5?'#f3b17319':'#1c0d091f');
  }
  const age=ctx.createLinearGradient(0,0,0,640);
  age.addColorStop(0,'#1a15126b');age.addColorStop(.43,'#1a130900');age.addColorStop(1,'#1c170ce6');
  rect(...veneer,age);
  for(let i=0;i<320;i++)rect(random()*434,random()*640,random()*10,1,'#f5cc8d38');
  // Frosted wired glass. A bed and the edge of a drawn privacy curtain
  // read as diffuse shapes through the pane, even without live reflections.
  const glass=[244,0,208,174];
  ctx.save();ctx.translate(244,0);
  ctx.beginPath();ctx.rect(0,0,208,174);ctx.clip();
  const windowLight=ctx.createRadialGradient(126,47,2,105,66,130);
  windowLight.addColorStop(0,'#b7c9bc');windowLight.addColorStop(1,'#182826');
  rect(0,0,208,174,windowLight);
  ctx.filter='blur(3px)';
  for(let i=0;i<5;i++)rect(i*12,0,8,174,'#192f2ec7');
  rect(62,46,148,7,'#2a4039');rect(130,22,46,6,'#f6f7d6');
  rect(146,65,40,76,'#344a44');rect(156,50,2,34,'#1e322c');
  rect(68,111,118,45,'#1b2926');rect(65,105,119,13,'#d4d6bf');
  rect(129,96,42,13,'#edefd6');rect(69,93,5,42,ink);rect(106,93,5,42,ink);
  rect(69,92,42,4,ink);ctx.filter='none';
  for(let i=0;i<500;i++)rect(random()*208,random()*174,1,random()*12,'#ecffeb19');
  for(let i=0;i<16;i++){
    rect(i*15,0,1,180,'#253634c9');rect(0,15*i,208,1,'#253634c9');
  }
  ctx.restore();
  // The four contact pools and tray edge are baked into the finished deck.
  const deck=[245,198,208,148];
  ctx.save();ctx.translate(245,198);
  rect(0,0,208,148,'#bfcac3');rect(14,3,180,53,'#8f9d95');
  for(let i=0;i<4;i++){
    const x=39+i*43;
    const shade=ctx.createRadialGradient(x,87,7,x,87,16);
    shade.addColorStop(0,'#26332ee6');shade.addColorStop(1,'#324c4500');
    rect(x-18,69,36,36,shade);
  }
  ctx.restore();
  const tape=[0,656,448,54];
  rect(...tape,'#e9b948');
  for(let i=0;i<19;i++){
    const x=i*24;
    if(x>72 && x<365)continue;
    ctx.fillStyle='#3e3026';ctx.beginPath();ctx.moveTo(x,656);ctx.lineTo(x+12,656);
    ctx.lineTo(x-14,710);ctx.lineTo(x-26,710);ctx.fill();
  }
  rect(76,656,296,54,'#e9b948');
  text('院區整修　·　暫停使用',84,695,34,'#33170f',280);
  for(let i=0;i<280;i++)rect(random()*438,656+random()*52,random()*8,1,'#7b3c2238');

  // Two distinct in-world documents. No player name or later chapter outcomes.
  const forms=[[464,0,520,384],[1000,0,520,384]];
  for(const [index,[x,y,w,h]] of forms.entries()){
    ctx.save();ctx.translate(x,y);
    const paper=ctx.createLinearGradient(0,0,0,h);
    paper.addColorStop(0,'#c7b799');paper.addColorStop(.17,'#fff8dd');paper.addColorStop(1,'#dfd5b6');
    rect(0,0,w,h,paper);
    text('青嶺醫療中心   │   第一院區   4F',30,52,17,ink);
    text(index?'房室狀態查詢':'臨時床位分配單',30,110,41,ink);
    text(index?'HIS  /  04':'WARD  /  04',360,51,19,ink);
    const rows=index?['房號       409','狀態       整修封閉','可用床數   0','住院床統計　不計入']:['床別       臨時','病室       __________','交班       __________','核對       __________'];
    for(let i=0;i<4;i++){
      rect(29,133+i*45,462,1.7,'#647369');
      text(rows[i],43,164+i*45,22,ink);
    }
    rect(29,313,462,2,ink);
    ctx.save();ctx.translate(368,223);ctx.rotate(-.15);
    ctx.strokeStyle=rust;ctx.lineWidth=4;ctx.strokeRect(-75,-26,151,53);
    text(index?'封　閉':'待核對',-58,13,36,rust,120);ctx.restore();
    text('病房存查聯',31,352,17,ink);
    for(let n=0;n<46;n++)rect(310+n*3.9,330,random()*3.1,26,ink);
    ctx.restore();
  }
  const panel=[464,400,1056,348];
  ctx.save();ctx.translate(464,400);
  const enamel=ctx.createLinearGradient(0,0,0,348);
  enamel.addColorStop(0,'#ab9c79');enamel.addColorStop(.08,'#eee2bd');enamel.addColorStop(1,'#9e8e6f');
  rect(0,0,1056,348,enamel);
  rect(22,18,1012,70,ink);
  text('4F    病 床 呼 叫 燈',47,67,38,parchment);
  text('NURSE CALL    /    QL-32',620,65,30,parchment);
  for(let n=0;n<32;n++){
    const x=26+Math.floor(n/4)*110, y=104+n%4*56;
    rect(x,y,105,52,'#76694f');rect(x+2,y+2,101,47,'#f3e8ca');
    text(String(401+Math.floor(n/4))+'ABCD'[n%4],x+6,y+34,24,ink,61);
    rect(x+73,y+12,25,25,'#4f4c3d');
  }
  for(let i=0;i<12;i++)rect(926,112+i*9,97,5,'#423e33');
  text('電 源',943,305,23,ink);
  for(let i=0;i<700;i++)rect(random()*1054,random()*345,random()*6,random()*2,'#59371525');
  ctx.restore();
  const sign=[0,760,767,118];
  rect(...sign,'#dbc08a');rect(5,765,757,108,'#1d433f');
  text('4F',32,848,74,parchment);rect(150,783,3,73,'#c8b78b');
  text('護 理 站',189,844,65,parchment);
  text('NURSES’ STATION',492,833,31,'#dbccad',241);
  const labels=[[0,895,236,116],[246,895,236,116],[492,895,236,116]];
  for(const [i,r] of labels.entries()){
    const x=r[0];rect(...r,'#ece3cb');rect(x,895,236,15,[ink,'#435a73',rust][i]);
    text(['交 班 紀 錄','床 位 異 動','夜 班 藥 車'][i],x+16,954,36,ink,207);
    text(['4F    /    HANDOVER','4F    /    WARD LOG','4F    /    CART 02'][i],x+17,994,21,ink);
  }
  const bottle=[786,767,368,126];
  rect(...bottle,'#fff1cc');rect(786,767,368,14,rust);
  for(let i=0;i<2;i++){
    text('院內專用',798+i*182,825,36,ink);
    text('QL     04    •   LOT  16',800+i*182,855,18,ink);
    for(let n=0;n<40;n++)rect(801+i*182+n*3.7,863,random()*3,19,ink);
  }
  const grille=[1170,767,350,126];
  rect(...grille,'#b3b4a8');
  for(let i=0;i<24;i++)rect(1174+i*14,774,7,112,'#4f5852');
  const paint=['#183a38','#445651','#a59f85','#decfae','#4e352a','#af804a','#212421','#48716a',
    '#b9bfb4','#dfe3d7','#879e98','#65301a','#842f20','#314967','#ead6a6','#889f9c'];
  paint.forEach((c,i)=>rect(752+i*48,912,48,104,c));

  // Roughness and metal coating share one small linear data texture.
  const orm=document.createElement('canvas');orm.width=192;orm.height=128;
  const surface=orm.getContext('2d');
  surface.fillStyle='#ffce00';surface.fillRect(0,0,192,128);
  surface.fillStyle='#ff9400';surface.fillRect(0,0,56,80);
  surface.fillStyle='#ff9923';surface.fillRect(58,50,132,44);
  for(const [i,color] of [[5,'#ff6392'],[8,'#ff55a4'],[11,'#ff3900'],[15,'#ff5886']]){
    surface.fillStyle=color;surface.fillRect(94+i*6,114,6,13);
  }
  const map=new T.CanvasTexture(canvas), packed=new T.CanvasTexture(orm);
  map.flipY=packed.flipY=false;map.colorSpace=T.SRGBColorSpace;map.userData.mimeType='image/jpeg';
  const finish=new T.MeshStandardMaterial({map,roughness:1,metalness:1,roughnessMap:packed,metalnessMap:packed});
  finish.name='Ward4_Enamel_Linen_Steel';
  const lamp=new T.MeshStandardMaterial({color:0xffd79d,emissive:0xd76513,roughness:.33});
  lamp.name='Ward4_AmberPilot';
  const scene=new T.Scene();scene.name='Station4_NightShift';
  const half=Math.PI/2;
  let parts=[];
  function add(geo,at,shade,rot=[0,0,0]){
    const uv=geo.attributes.uv;
    const [x,y,w,h]=typeof shade==='number'?[770+shade*48,956,9,9]:shade;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(x+2+uv.getX(i)*(w-4))/1536,(y+2+(1-uv.getY(i))*(h-4))/1024);
    geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)));
    geo.translate(...at);
    parts.push(geo.index?geo.toNonIndexed():geo);
  }
  function mesh(name,at,yaw=0,material=finish){
    const node=new T.Mesh(mergeVertices(mergeGeometries(parts),.000001),material);
    node.name=name;node.position.set(...at);node.rotation.y=yaw;scene.add(node);parts=[];
  }
  const box=(p,size,s,r=0)=>add(r?new RoundedBoxGeometry(...size,1,r):new T.BoxGeometry(...size),p,s);
  const face=(p,size,s,rot)=>add(new T.PlaneGeometry(...size),p,s,rot);
  const cyl=(p,rt,rb,h,s,rot)=>add(new T.CylinderGeometry(rt,rb,h,14),p,s,rot);
  const line=(points,r,s)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),16,r,5),[0,0,0],s);

  // East glass bay. The 409 sightline stays open between two mullions.
  for(const x of [-4.4,-2.6,-1.16,1.41,2.91]){
    box([x,1.965,0],[.052,1.67,.086],1);
    box([x,1.965,.047],[.023,1.67,.009],8);
    box([x,1.16,.01],[.073,.059,.107],5);
  }
  box([-1.30,1.13,.058],[8.5,.044,.127],4);
  box([-1.30,1.126,.123],[8.5,.012,.006],5);
  box([-1.3,.08,.09],[8.5,.16,.02],0);
  box([0,2.731,.095],[1.73,.278,.072],4,.01);
  face([0,2.731,.132],[1.69,.258],sign);
  box([-.82,.686,.126],[1.68,.615,.1],4,.012);
  box([-.82,.69,.186],[1.634,.565,.053],1,.011);
  face([-.82,.69,.214],[1.59,.525],panel);
  const slot=(x,y)=>[-.82+(x/1056-.5)*1.59,.69+(.5-y/348)*.525,.218];
  for(let n=0;n<32;n++){
    if(n===30)continue;
    box(slot(111+Math.floor(n/4)*110,128+n%4*56),[.025,.024,.011],n%4===2?10:7);
  }
  cyl(slot(975,244),.031,.031,.014,6,[half,0,0]);
  line([[-.14,.38,.14],[-.12,.25,.15],[.03,.19,.13],[.13,.29,.117],[.14,.5,.09]],.008,6);
  box([.14,.55,.11],[.094,.158,.062],3);
  box([.14,.526,.142],[.056,.061,.011],1);
  mesh('CallBay',[4.6,0,-3],-half);
  box(slot(881,240),[.028,.028,.014],3);
  cyl(slot(975,244),.023,.023,.023,3,[half,0,0]);
  mesh('Call408C',[4.6,0,-3],-half,lamp);

  // The seal is physically laid on the leaf, under the existing closure plaque.
  face([0,1.175,.001],[1.585,2.338],veneer);
  for(const x of [-.767,.767])box([x,1.174,.01],[.037,2.344,.02],4);
  for(const y of [.23,1.97])box([0,y,.01],[1.53,.035,.02],4);
  box([0,.117,.007],[1.497,.175,.013],15);
  for(const x of [-.675,.675])for(const y of [.065,.177])cyl([x,y,.018],.011,.011,.012,6,[half,0,0]);
  box([0,1.632,.008],[.72,.592,.015],6);
  box([0,1.632,.018],[.65,.533,.01],1);
  for(const x of [-.306,.306])box([x,1.632,.025],[.018,.54,.008],5);
  face([0,1.632,.024],[.598,.51],glass);
  for(const [y,angle] of [[.83,.067],[1.23,-.091],[1.54,.146]]){
    const strip=new T.PlaneGeometry(1.494,.106,32,2);
    strip.rotateZ(angle);
    const p=strip.attributes.position;
    for(let i=0;i<p.count;i++){
      const overWindow=Math.abs(p.getX(i))<.38 && p.getY(i)+y>1.28;
      p.setZ(i,overWindow?.032:.002);
    }
    strip.computeVertexNormals();
    add(strip,[0,y,0],tape);
  }
  mesh('Seal409',[6.96,0,-3],-half);

  for(const [i,[w,d]] of [[.4,.3],[.38,.28]].entries()){
    face([0,.0093,0],[w-.006,d-.006],forms[i],[-half,0,0]);
    box([0,.012,-d/2+.012],[.121,.005,.024],8,.002);
    box([0,.018,-d/2+.011],[.095,.009,.015],1);
    for(const x of [-.041,.041])cyl([x,.023,-d/2+.011],.004,.004,.002,8);
    mesh(i?'RoomStatus':'TemporaryBed',i?[-.72,.769,-2.15]:[-4,.769,-2.19],i?0:.08);
  }
  for(const i of [0,1]){
    const x=i===0?-.73:-.46;
    face([x,.0359,-.16],[.155,.09],labels[i],[-half,0,0]);
    box([x,.017,-.008],[.2,.023,.004],3);
    box([x-.093,.018,-.007],[.012,.024,.007],5);
  }
  face([.68,.106,-.25],[.133,.037],grille,[-half,0,0]);
  mesh('ShiftLedgers',[-3.35,.76,-2.35]);

  // Two cart shells keep the original load-bearing deck, wheels and trigger.
  for(const medical of [true,false]){
    const color=medical?7:13;
    for(const side of [-1,1]){
      box([side*.378,.537,0],[.024,.894,.55],color);
      box([0,.527,.275*side],[.736,.902,.012],1);
      for(let i=0;i<4;i++){
        const y=.192+i*.222;
        box([0,y,side*.29],[.711,.203,.025],9,.009);
        box([0,y+.036,side*.305],[.341,.065,.009],color);
        for(const x of [-.133,.133])box([x,y+.035,side*.325],[.022,.018,.036],8);
        cyl([0,y+.035,side*.345],.009,.009,.306,8,[0,0,half]);
      }
      box([side*.397,1.068,0],[.019,.026,.596],color);
      box([0,1.068,side*.29],[.79,.026,.016],color);
      for(const z of [-.216,.216])cyl([side*.411,.925,z],.011,.011,.071,8,[0,0,half]);
      cyl([side*.448,.925,0],.014,.014,.459,color,[half,0,0]);
      for(const z of [-.20,.20]){
        cyl([side*.303,.05,z],.033,.033,.01,8,[0,0,half]);
        cyl([side*.31,.05,z],.012,.012,.01,6,[0,0,half]);
      }
    }
    if(medical){
      face([0,1.0554,0],[.778,.569],deck,[-half,0,0]);
      face([.3906,.662,0],[.306,.15],labels[2],[0,half,0]);
      for(let i=0;i<4;i++){
        const x=-.24+i*.16,c=i%2===0?11:9;
        const profile=[[0,0],[.034,0],[.039,.006],[.039,.096],[.037,.102],[.023,.113],[.023,.127],[0,.127]];
        add(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),18),[x,1.055,.05],c);
        add(new T.CylinderGeometry(.0394,.0394,.055,18,1,true),[x,1.109,.05],bottle);
        cyl([x,1.175,.05],.026,.026,.005,5);
        cyl([x,1.186,.05],.027,.027,.018,i%2===0?3:12);
        cyl([x,1.196,.05],.022,.022,.002,i%2===0?9:12);
      }
      for(const side of [-1,1]){
        box([0,1.088,-.17+side*.087],[.64,.016,.006],8);
        box([side*.317,1.088,-.17],[.006,.016,.17],8);
      }
      for(const x of [-.16,0,.16]){
        box([x-.057,1.0925,-.17],[.009,.024,.026],13);
        for(let k=0;k<7;k++)box([x-.04+k*.013,1.1055,-.166],[.002,.001,.009],1);
      }
    }else{
      face([-.15,1.205,.016],[.23,.104],grille);
      line([[.012,1.152,-.145],[.076,1.109,-.174],[.048,1.061,.112],[-.208,1.061,.132],[-.24,1.098,.019]],.006,6);
    }
    mesh(medical?'MedicineCart':'TreatmentCart',[1.45,0,medical?-2.15:-4.15]);
  }
  const binary=await new GLTFExporter().parseAsync(scene,{binary:true});
  const reader=new FileReader();
  return new Promise(resolve=>{reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob([binary]));});
}
