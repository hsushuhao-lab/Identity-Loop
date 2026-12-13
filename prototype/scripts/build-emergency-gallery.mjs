// Offline authoring for the 2F triage service and the 8F photography collection.
// Run from prototype with Playwright Chromium and a Traditional Chinese font.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { validateBytes } from 'gltf-validator';

const browser=await chromium.launch();
try{
  const page=await browser.newPage();
  await page.route('http://studio.local/**',route=>{
    const file=new URL(route.request().url()).pathname;
    if(file==='/')return route.fulfill({contentType:'text/html',
      body:'<script type="importmap">{"imports":{"three":"/build/three.module.js"}}</script>'});
    return route.fulfill({path:'node_modules/three'+file,contentType:'text/javascript'});
  });
  await page.goto('http://studio.local/');
  await mkdir('public/assets/remaster',{recursive:true});
  for(const key of ['gallery8','emergency2']){
    const data=Buffer.from(await page.evaluate(build,key),'base64');
    const {issues}=await validateBytes(data);
    if(issues.numErrors||issues.numWarnings)throw Error(JSON.stringify(issues.messages.filter(m=>m.severity<2)));
    await writeFile('public/assets/remaster/'+key+'.glb',data);
    console.log(key,data.length,'bytes; glTF validation clean');
  }
}finally{await browser.close();}

async function build(key){
  const T=await import('three');
  const {GLTFExporter}=await import('/examples/jsm/exporters/GLTFExporter.js');
  const {mergeGeometries,mergeVertices}=await import('/examples/jsm/utils/BufferGeometryUtils.js');
  const {RoundedBoxGeometry}=await import('/examples/jsm/geometries/RoundedBoxGeometry.js');
  const pi=Math.PI,scene=new T.Scene(),groups=[];
  let seed=1998,part;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function paint(w,h,bg,draw){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    draw(c,w,h);
    const texture=new T.CanvasTexture(canvas);
    texture.userData.mimeType='image/jpeg';texture.colorSpace=T.SRGBColorSpace;
    return texture;
  }
  function finish(name,roughness,metalness=0,options={}){
    return new T.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,...options});
  }
  function lettering(title,caption,colour='#1f403d',ink='#efdeab'){
    const map=paint(512,128,colour,(c,w,h)=>{
      c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
      c.font='bold 48px "Microsoft JhengHei",sans-serif';c.fillText(title,w/2,50,460);
      c.font='21px "Microsoft JhengHei",sans-serif';c.fillText(caption,w/2,97,466);
      c.strokeStyle='#d9bd80';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12);
    });
    return finish(title,.61,.08,{map,emissiveMap:map,emissive:0x757064});
  }
  const bronze=finish('Burnished brass',.46,.52,{map:paint(128,128,'#f8e7bd',(c,w,h)=>{
    for(let i=0;i<800;i++){
      c.fillStyle=random()>.31?'#1e201825':'#fffccc66';
      c.fillRect(random()*w,random()*h,random()*43,.4);
    }
    for(let i=0;i<110;i++){c.fillStyle='#26503758';c.fillRect(random()*w,random()*h,random()*2,random()*3);}
  })});
  const timber=finish('Oxidised walnut',.61,0,{map:paint(128,256,'#a57550',(c,w,h)=>{
    for(let i=0;i<580;i++){
      const x=random()*w,y=random()*h;
      c.beginPath();c.moveTo(x,y-100);c.quadraticCurveTo(x+random()*9,y,x,y+100);
      c.strokeStyle=random()>.4?'#361c1246':'#ffe29f3d';c.lineWidth=.25+random()*.97;c.stroke();
    }
    const glow=c.createLinearGradient(0,0,0,h);
    glow.addColorStop(0,'#2f161483');glow.addColorStop(.35,'#733b1500');glow.addColorStop(1,'#29110bbd');
    c.fillStyle=glow;c.fillRect(0,0,w,h);
  })});
  const steel=finish('Satin steel',.31,.39),resin=finish('Pressed resin',.47),paper=finish('Rag stock',.93);
  const warm=finish('Opal lamp',.58,0,{emissive:0xffc880});
  const black=0x231d18,ivory=0xe7ddc0,gold=0xeac785,teal=0x375350,red=0x843c32,white=0xffffff;
  function anchor(name,x,y,z,rotation=0){
    const node=new T.Group();node.name=name;node.position.set(x,y,z);node.rotation.y=rotation;
    scene.add(node);part={node,materials:new Map()};groups.push(part);
  }
  function add(g,m,col,x,y,z,rx=0,ry=0,rz=0){
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    const colour=new T.Color(col);
    const colours=new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count*3),3,true);
    for(let i=0;i<colours.count;i++)colours.setXYZ(i,colour.r,colour.g,colour.b);
    g.setAttribute('color',colours);if(!m.map)g.deleteAttribute('uv');
    if(!part.materials.has(m))part.materials.set(m,[]);
    part.materials.get(m).push(g.index?g:mergeVertices(g));
  }
  const box=(m,col,x,y,z,w,h,d,r=0)=>add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,col,x,y,z);
  const disc=(m,col,x,y,z,r,d,rx=0,n=14)=>add(new T.CylinderGeometry(r,r,d,n),m,col,x,y,z,rx);
  const face=(m,x,y,z,w,h,rx=0,ry=0)=>add(new T.PlaneGeometry(w,h),m,white,x,y,z,rx,ry);
  function frame(m,col,x,y,z,w,h,t,d){
    for(const sign of [-1,1]){
      box(m,col,x,y+sign*(h-t)/2,z,w,t,d);
      box(m,col,x+sign*(w-t)/2,y,z,t,h-2*t,d);
    }
  }
  function lamp(x,y,z,w){
    for(const sign of [-1,1])box(bronze,gold,x+sign*w*.33,y,z+.1,.022,.026,.2);
    box(bronze,gold,x,y,z+.19,w,.066,.094,.014);
    box(warm,ivory,x,y-.036,z+.184,w-.035,.009,.067);
  }
  if(key==='gallery8'){
    // The negative in the museum frame is a live story surface supplied by
    // the game. No foreground glazing is allowed across its sight line.
    anchor('Heritage8',-11.77,1.62,0,pi/2);
    frame(timber,white,0,0,.011,2.84,2.016,.176,.079);
    frame(bronze,gold,0,0,.057,2.792,1.968,.015,.021);
    frame(resin,black,0,0,.056,2.688,1.866,.071,.022);
    frame(bronze,gold,0,0,.072,2.581,1.759,.04,.022);
    frame(bronze,0xb19970,0,0,.089,2.53,1.708,.011,.014);
    for(const s of [-1,1]){
      lamp(s*.65,1.135,-.03,.99);
      for(const t of [-1,1])disc(bronze,gold,s*1.37,t*.954,.063,.014,.009,pi/2);
      box(timber,0xb3a590,s*1.622,-.29,.006,.21,2.65,.069);
      for(const dx of [-.076,0,.076])box(bronze,0xb7a476,s*1.622+dx,-.29,.042,.009,2.65,.008);
      const plate=paint(192,384,'#b7ad8b',(c,w,h)=>{
        c.fillStyle='#524535';c.textAlign='center';
        c.font='bold 25px "Microsoft JhengHei",sans-serif';
        c.fillText(s>0?'沖印紀錄':'底片註記',96,51);
        c.fillRect(22,65,148,2);
        c.fillStyle='#6c5740';c.font='bold 13px monospace';
        c.fillText(s>0?'DARKROOM  /  01':'NEGATIVE  /  35',96,86);
        for(let j=0;j<8;j++){
          c.fillStyle='#806a50';c.fillRect(24,113+j*16,112+random()*32,2);
          c.fillStyle='#beac88';for(let i=0;i<8;i++)c.fillRect(34+random()*124,113+j*16,random()*6,3);
        }
        c.save();c.translate(132,297);c.rotate(-.16);
        c.strokeStyle='#824338';c.lineWidth=2;c.strokeRect(-32,-30,64,60);
        c.fillStyle='#824338';c.font='bold 21px "Microsoft JhengHei",sans-serif';c.fillText('典藏',0,-4);c.fillText('收件',0,19);
        c.restore();
        const shade=c.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#291a0f9a');shade.addColorStop(.3,'#ffefc211');shade.addColorStop(1,'#2418078d');
        c.fillStyle=shade;c.fillRect(0,0,w,h);
      });
      box(timber,0x9e8a71,s*2.147,0,0,.636,1.38,.057);
      frame(bronze,0xc9a764,s*2.147,0,.035,.585,1.297,.009,.015);
      face(finish('Paper record '+s,.89,0,{map:plate}),s*2.147,0,.033,.542,1.248);
      lamp(s*2.147,.774,-.03,.393);
    }
    box(timber,white,0,-1.232,.011,1.244,.323,.078);
    face(lettering('夜班醫療團隊','青嶺院藏　／　1998　　原底片放印'),0,-1.232,.052,1.216,.301);
    // The small portrait frames follow the existing four archive reproductions.
    for(const s of [-1,1]){
      anchor(s>0?'PortraitEast8':'PortraitWest8',-1.4,1.75,1.78*s,s>0?pi:0);
      for(const x of [-.6,.6]){
        frame(timber,0xccb49d,x,0,.002,.784,.982,.061,.042);
        frame(bronze,gold,x,0,.026,.726,.926,.017,.012);
        lamp(x,.63,-.02,.43);
      }
    }
    anchor('Vitrine8',-2,0,1.55,pi);
    box(resin,black,0,.05,0,.92,.1,.38);
    box(timber,white,0,.439,0,1,.678,.438);
    frame(bronze,gold,0,.432,.222,.925,.586,.015,.012);
    box(bronze,gold,0,.789,0,1.016,.022,.45);
    box(paper,0x42352b,0,.803,0,.98,.006,.408);
    for(const x of [-.488,.488])for(const z of [-.2,.2])box(bronze,gold,x,1.026,z,.019,.452,.019);
    for(const s of [-1,1]){
      box(bronze,gold,s*.496,1.253,0,.022,.022,.449);
      box(bronze,gold,0,1.253,s*.213,.97,.022,.023);
    }
    box(warm,ivory,0,1.238,.151,.91,.009,.03);
    const glass=finish('Exhibit glass',.14,.12,{transparent:true,opacity:.12,side:T.DoubleSide});
    box(glass,0xb3ccc6,0,1.022,0,.966,.438,.398);
    face(lettering('值班室的相機','院史攝影器材　／　35 mm　　借用人未填','#32251e'),0,.464,.222,.76,.19);
    // Camera, raised on a bevelled fabric plinth, and the empty exposure.
    box(timber,0x806f5e,-.155,.838,-.002,.408,.064,.311);
    box(resin,black,-.155,.944,-.056,.302,.148,.114,.013);
    box(steel,0xbeb9ac,-.155,1.033,-.056,.31,.031,.119,.005);
    box(steel,0xbab4a7,-.155,1.063,-.056,.116,.036,.108,.007);
    box(resin,black,-.155,1.088,-.056,.08,.018,.063);
    for(const x of [-.264,-.041]){
      disc(steel,0xaba8a0,x,1.06,-.062,.032,.027);
      disc(resin,black,x,1.075,-.062,.026,.006);
    }
    for(const [radius,z,d,metal] of [[.073,.013,.025,true],[.069,.05,.059,false],[.072,.089,.021,true],[.065,.112,.026,false]]){
      disc(metal?steel:resin,metal?0x8f938b:black,-.155,.948,z,radius,d,pi/2,24);
    }
    const iris=paint(128,128,'#171e1c',(c,w,h)=>{
      const g=c.createRadialGradient(67,66,4,65,64,59);
      for(const [p,col] of [[0,'#14171c'],[.3,'#342c2c'],[.45,'#76968d'],[.85,'#213735'],[1,'#0a0e0e']])g.addColorStop(p,col);
      c.fillStyle=g;c.fillRect(0,0,w,h);
      for(const r of [31,44,52,55,58]){c.beginPath();c.arc(64,64,r,0,pi*2);c.strokeStyle='#eee0bc73';c.stroke();}
      c.fillStyle='#e3fff3bf';c.beginPath();c.ellipse(46,42,15,5,-.64,0,2*pi);c.fill();
      c.beginPath();c.arc(78,85,4,0,2*pi);c.fill();
    });
    const lens=finish('Unclaimed exposure',.18,.22,{map:iris,emissiveMap:iris,emissive:0x77998c});
    disc(lens,white,-.155,.948,.126,.049,.005,pi/2,32);
    add(new T.TorusGeometry(.047,.0025,5,28),bronze,gold,-.155,.948,.129);
    box(steel,0x949489,-.253,.994,.005,.064,.013,.006);
    disc(steel,0xada796,-.267,.959,.006,.011,.015,pi/2);
    box(bronze,0x8f7761,-.042,.993,.005,.053,.013,.007);
    const points=[[-.302,.979,-.054],[-.343,.953,-.086],[-.384,.84,-.119],[-.421,.818,.033],[-.399,.816,.112],[-.335,.815,.169],[-.021,.815,.172],[.058,.815,.082],[.049,.903,-.019],[-.006,.98,-.055]];
    add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),44,.0085,5),resin,0x632d20,0,0,0);
    for(const x of [.104,.168]){
      disc(resin,black,x,.849,-.069,.029,.086);
      disc(paper,0xe5bb66,x,.845,-.069,.03,.049);
      disc(steel,ivory,x,.897,-.069,.016,.011);
    }
    const strip=paint(512,128,'#3c231c',c=>{
      for(let i=0;i<28;i++){c.fillStyle='#d6bb83';for(const y of [6,110])c.fillRect(i*18+5,y,9,12);}
      for(let i=0;i<4;i++){
        const x=7+i*126;c.fillStyle=i===3?'#191713':'#af895d';c.fillRect(x,24,118,78);
        if(i===3)continue;
        for(let j=0;j<5;j++){
          c.fillStyle='#402d20';c.beginPath();c.arc(x+14+j*22,57-j%2*6,7,0,2*pi);c.fill();
          c.fillRect(x+5+j*22,66-j%2*6,18,35);
        }
      }
    });
    box(paper,0xddd1b1,.244,.81,.045,.398,.008,.16);
    face(finish('Contact strip',.61,0,{map:strip}),.244,.815,.045,.38,.104,-pi/2);
    // Each decorative skin is attached to its own sliding leaf at runtime.
    const opaque=paint(128,256,'#6f8e7f',(c,w,h)=>{
      const g=c.createRadialGradient(42,39,4,50,120,149);
      g.addColorStop(0,'#d2ceb0');g.addColorStop(.51,'#788e7c');g.addColorStop(1,'#192e2d');c.fillStyle=g;c.fillRect(0,0,w,h);
      for(let i=0;i<620;i++){c.fillStyle=random()<.55?'#24403538':'#ece7be38';c.fillRect(random()*w,random()*h,1,random()*52);}
      for(let i=0;i<20;i++){c.fillStyle='#2433335b';c.fillRect(i*12,0,1,h);c.fillRect(0,i*13,w,1);}
    });
    const pane=finish('Wire screen',.53,0,{map:opaque,emissiveMap:opaque,emissive:0x777668});
    anchor('Header8',-.2,2.55,0,-pi/2);
    box(timber,0xaf9074,0,0,.024,2.478,.288,.048);
    frame(bronze,gold,0,0,.053,2.445,.27,.009,.011);
    face(lettering('跨院天橋','感應開門　／　第二院區'),0,0,.051,1.042,.247);
    for(const side of [-1,1])box(bronze,gold,side*.849,0,.052,.465,.01,.012);
    for(const s of [-1,1]){
      anchor(s<0?'GateLeft8':'GateRight8',0,1.175,-s*.6,-pi/2);
      box(timber,0xc19f83,0,0,.056,1.19,2.345,.012);
      frame(bronze,gold,0,0,.068,1.096,2.232,.012,.014);
      frame(resin,black,0,.406,.074,.552,.818,.059,.022);
      frame(bronze,gold,0,.406,.09,.515,.788,.023,.014);
      face(pane,0,.406,.088,.474,.751);
      box(steel,0x978565,0,-.967,.068,1.128,.254,.017);
      box(bronze,gold,0,-.173,.072,1.1,.047,.029);
      for(const y of [-.57,-.24])box(bronze,gold,s*.426,y,.089,.062,.056,.059);
      disc(bronze,white,s*.426,-.405,.12,.021,.407);
    }
  }else{
    anchor('Triage2',3.5,1.1425,3.5);
    // The clerk and the patient each have a finished side of the service bay.
    for(const s of [-1,1]){
      box(timber,white,s*2.398,.578,-.352,.045,1.156,.11);
      box(bronze,0x998765,s*1.255,.578,-.367,.031,1.156,.048);
      box(steel,0x86978e,s*2.33,-.542,.358,.074,1.02,.028);
      box(resin,teal,s*1.66,-.543,.365,1.18,.894,.03);
      frame(bronze,gold,s*1.66,-.543,.386,1.123,.829,.012,.012);
      box(resin,teal,s*1.92,1.401,.104,.82,.386,.015);
      box(bronze,gold,s*1.92,1.401,.116,.742,.31,.014);
      for(let i=0;i<5;i++)box(resin,black,s*1.92,1.3+i*.049,.127,.62,.024,.01);
    }
    box(steel,0x89a196,0,.013,-.36,4.78,.026,.042);
    box(timber,0xd5af7d,0,1.145,-.126,4.79,.088,.556);
    box(warm,ivory,0,1.095,.105,4.66,.013,.048);
    box(resin,teal,0,1.4,.105,2.77,.403,.02);
    face(lettering('急診護理站','檢傷登記　　　留觀交接'),0,1.4,.118,1.57,.38);
    // The paper lies on the output bed. The prior print appeared in empty air
    // in the aisle behind the counter and could be walked through.
    box(steel,0x5f6d60,.093,.014,.068,.344,.028,.442,.008);
    box(resin,ivory,.093,.058,.068,.323,.06,.423,.012);
    box(resin,0x66645a,.093,.09,.102,.281,.004,.342);
    box(resin,ivory,.093,.135,-.102,.321,.098,.117,.008);
    box(resin,black,.093,.112,-.042,.273,.029,.008);
    box(resin,0x792e22,.226,.186,-.102,.021,.005,.047);
    for(let i=0;i<9;i++)box(steel,0x5b6156,-.026+i*.023,.185,-.102,.006,.004,.061);
    for(const x of [-.033,.219]){
      box(steel,0x536459,x,.232,-.136,.018,.124,.022);
      box(steel,0x828f7d,x,.094,.11,.007,.012,.309);
    }
    box(resin,teal,.093,.278,-.135,.294,.084,.026,.004);
    face(lettering('檢傷掛號','收件聯　／　留存'),.093,.278,-.12,.282,.071);
    for(const x of [-.552,.88]){
      box(resin,teal,x,.951,-.339,.454,.157,.029);
      face(lettering(x<0?'接　診':'留　觀',x<0?'01　·　TRIAGE':'02　·　OBSERVATION'),x,.951,-.322,.447,.133);
      box(steel,0x948f74,x,1.065,-.34,.028,.078,.016);
    }
    anchor('Arrival2',5.57,1.821,-3.3);
    box(timber,0xc5a183,0,0,.036,1.562,.936,.072);
    frame(bronze,gold,0,0,.077,1.498,.87,.012,.012);
    face(lettering('夜間檢傷','先到對面護理站登記','#28453c'),0,.226,.075,1.337,.332);
    for(let i=0;i<4;i++){
      const x=-.508+i*.34;
      box(paper,i===2?0xceb58d:ivory,x,-.166,.077,.299,.371,.009);
      box(bronze,gold,x,.019,.086,.101,.041,.017);
      for(let j=0;j<5;j++)box(paper,j===0?red:0x736a55,x,-.071-.042*j,.083,.202-j%2*.047,j===0?.014:.006,.002);
    }
    // A worn call bell and date stamp in the open space between workstation A and the plant.
    disc(resin,black,-.851,.011,.157,.083,.022);
    add(new T.SphereGeometry(.073,18,7,0,pi*2,0,pi/2),bronze,gold,-.851,.022,.157);
    disc(steel,0xc7c8ad,-.851,.099,.157,.016,.027);
    disc(bronze,gold,-.851,.117,.157,.029,.012);
    box(timber,0xb68167,-.849,.015,-.04,.168,.03,.126);
    box(resin,red,-.849,.034,-.04,.149,.008,.103);
    disc(timber,white,-.849,.079,-.04,.033,.082);
    disc(timber,white,-.849,.132,-.04,.047,.028);
    // Mirrored enamel filing bays with tinted glass and roll-printed labels.
    anchor('Treatment2',4.758,1.556,-9.3);
    box(resin,teal,0,.404,.048,1.087,.808,.096);
    const rack=lettering('清點後歸還','處置室　　移交盤　／　空盤另記','#e1d1a9','#263f39');
    face(rack,0,.692,.097,.726,.172);
    for(const shelf of [.012,.303]){
      box(steel,0x8b9083,0,shelf,.18,1.09,.024,.355);
      for(let i=0;i<6;i++){
        const x=-.439+i*.175,y=shelf+.012;
        if(i===3&&shelf>.1)continue;
        disc(resin,i%3===0?ivory:0x70402c,x,y+.082,.21,.059,.164);
        add(new T.CylinderGeometry(.035,.059,.032,14),resin,i%3===0?ivory:0x70402c,x,y+.18,.21);
        disc(resin,i%3===0?red:black,x,y+.215,.21,.039,.038);
        disc(paper,ivory,x,y+.08,.21,.06,.083);
        box(paper,i%3===0?teal:red,x,y+.101,.27,.075,.01,.003);
      }
      for(const side of [-1,1])box(steel,0x949d8b,side*.529,shelf+.058,.336,.013,.109,.024);
      box(steel,0x969f8a,0,shelf+.107,.337,1.069,.009,.012);
    }
    lamp(0,.843,0,.953);
    // Film reader and clipped carbon copy in the physician's room. The
    // monitor below remains controlled by the actual registration sequence.
    anchor('Charting2',13,2.286,-9.298);
    box(steel,0x44554b,0,0,.038,1.93,.721,.08,.021);
    box(resin,black,0,0,.083,1.856,.655,.024);
    const trace=paint(512,256,'#c0d1bf',(c,w,h)=>{
      for(let j=0;j<=w;j+=8){
        c.fillStyle=j%40?'#66755c32':'#40524255';c.fillRect(j,0,1,h);c.fillRect(0,j,w,1);
      }
      c.strokeStyle='#1c3833';c.lineWidth=1.8;
      for(let i=0;i<3;i++){
        c.beginPath();
        for(let u=0;u<496;u++){
          const t=(u+7*i)%74;
          const a=t<26?Math.sin(t*pi/11)*2:t<39?(t-25)*.19:t<42?7:t<45?-22:t<47?11:t<58?0:Math.sin((t-58)*pi/16)*-7;
          c.lineTo(u+8,59+i*68+a+random()*1.1);
        }
        c.stroke();
      }
    });
    face(finish('Chart trace',.67,0,{map:trace,emissiveMap:trace,emissive:0x7d897d}),-.27,0,.096,1.24,.601);
    face(lettering('待覆核','來源未註明','#d5c7a2','#662e25'),.635,.176,.096,.502,.133);
    for(let i=0;i<6;i++)box(paper,i===4?red:ivory,.624,.022-i*.049,.097,.401-i%2*.065,.011,.006);
    for(const x of [-.773,.132])box(bronze,gold,x,.284,.106,.09,.044,.021);
    box(timber,white,0,-.399,.098,2.012,.038,.203);
    // A wall cabinet fills the unused strip to the left of the wash station.
    anchor('Linen2',2.077,1.427,-9.3);
    box(resin,teal,0,.421,.049,1.064,.842,.098);
    for(let row=0;row<3;row++){
      const y=.026+row*.274;
      box(steel,0xa5aea0,0,y,.181,1.072,.032,.362);
      for(const s of [-1,1])for(let layer=0;layer<3;layer++){
        const cx=s*.24+layer*.008,cy=y+.052+layer*.072;
        box(paper,layer===1?0x9ba99a:ivory,cx,cy,.226,.448,.072,.238,.018);
        box(paper,layer===1?teal:0xb29977,cx,cy,.345,.406,.006,.002);
      }
    }
  }
  for(const {node,materials} of groups)for(const [material,geometries] of materials){
    const mesh=new T.Mesh(mergeGeometries(geometries),material);
    mesh.name=material.name==='Unclaimed exposure'?'Lens8':node.name+'_'+node.children.length;
    node.add(mesh);
  }
  const glb=await new GLTFExporter().parseAsync(scene,{binary:true});
  return new Promise(resolve=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(new Blob([glb]));
  });
}
