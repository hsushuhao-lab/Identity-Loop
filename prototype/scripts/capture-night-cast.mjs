import {createServer} from 'vite';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const out=process.argv[2]||'qa-results/night-cast';
await mkdir(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:4407},logLevel:'error',
 plugins:[{name:'studio-three',resolveId(id){if(id==='/studio-three.js')return id;},
   load(id){if(id==='/studio-three.js')return "export * from 'three';";}}]});
await server.listen();
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage();
 page.on('pageerror',e=>console.error(e.message));
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())});
 await page.route('**/studio.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
 await page.goto(server.resolvedUrls.local[0]+'studio.html');
 const photos=await page.evaluate(async()=>{
  const {addStaff}=await import('/src/art/NightWitnesses.js');
  const {people}=await import('/src/story/NightInterviews.js');
  const {clinicStaff}=await import('/src/story/WardWitnesses.js');
  const {preloadHair}=await import('/src/art/HairStyles.js');await preloadHair();
  const T=await import('/studio-three.js');
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.02,10);
  const renderer=new T.WebGLRenderer({antialias:true});
  renderer.setSize(512,512);renderer.setClearColor(0x223639);
  scene.add(new T.HemisphereLight(0xe0ecff,0xf4dcc2,.85));
  const key=new T.DirectionalLight(0xffeccb,2.05);key.position.set(-2,2,-2);
  const edge=new T.DirectionalLight(0x97dafa,2.25);edge.position.set(1,1,1);
  scene.add(key,edge);
  const cast=[
   ...Object.values(people).map(([id,name,job,color])=>[id,name,job,color,true]),
   ...Object.entries(clinicStaff).map(([id,{name,job,color}])=>[id,name,job,color,true]),
   ['volunteer','楊阿姨','夜班志工',0xbb573c],['rounds','推床員','運送組',0x687f82],
   ['office','李承禮','夜間總醫師',0xd6d0b9],['er','張守恆','住院醫師',0xd9dfcc],
   ['bridge','陳柏勳','跨院支援醫師',0xbac6c4],['monitor','劉志遠','工務技師',0x636f8a],
   ['log','二院值勤員','夜班門禁',0x42545b],['mother','碎花衫的母親','家屬',0x6d4650],['triage','沈宜庭','急診護理師',0x5f938c],['ward5','陳淑華','護理師',0x9fb4c6],
   ['patrol','','巡夜警衛',0x24374a],['admin','林佩文','科秘書',0x6b4048],['technician','阿坤','工務',0x4d5a50],['salon','寶珠姨','美髮師',0x8a7a9a],['second','周啟文','第二線醫師',0xcbd3be]
  ];
  const photos={};
  for(const [id,name,job,color,interview] of cast){
    const zone={zoneGroup:new T.Group(),interactables:[],colliders:[]};
    scene.add(zone.zoneGroup);
    const loaded=new Promise(resolve=>{T.DefaultLoadingManager.onLoad=resolve});
    const tick=addStaff(zone,[id,name,job,0,0,0,color],interview);
    const face=zone.zoneGroup.getObjectByName('WitnessFace_'+id);
    await Promise.race([loaded,new Promise(resolve=>setTimeout(resolve,4000))]);
    for(let i=0;i<10;i++)tick(.05,new T.Vector3(0,1.63,-1),false,false);
    const head=zone.zoneGroup.getObjectByName('Attendant_Head').getWorldPosition(new T.Vector3());
    camera.position.set(.26,head.y+.03,-1.01);
    camera.lookAt(0,head.y-.075,0);
    renderer.render(scene,camera);
    const key=id==='er'&&!interview?'resident':id;
    photos[key]=[renderer.domElement.toDataURL(),face?.visible&&face.material.map.image.src.endsWith('/'+key+'.webp')];
    scene.remove(zone.zoneGroup);
  }
  renderer.dispose();
  return photos;
 });
 for(const [id,[image,visible]] of Object.entries(photos)){
   await writeFile(out+'/'+id+'.png',Buffer.from(image.split(',')[1],'base64'));
   assert(visible,id+' missing portrait');
 }
 console.log('Rendered',Object.keys(photos).length,'characters');
}finally{
 await browser.close();await server.close();
}
