import {createServer} from 'vite';
import {chromium} from 'playwright';

// Isolated lighting and facial animation check. This page never imports the game entry.
if(process.env.GITHUB_ACTIONS!=='true'||process.env.RUNNER_ENVIRONMENT!=='github-hosted')throw Error('Use a GitHub-hosted runner');
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});
await server.listen();
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
try{
  const p=await browser.newPage({viewport:{width:1400,height:640}});
  await p.route('**/cast.html',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#222"></body>'}));
  await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/cast.html');
  await p.evaluate(async()=>{
    const {people}=await import('/src/story/NightInterviews.js');
    const {addStaff}=await import('/src/art/NightWitnesses.js');
    const {Scene,PerspectiveCamera,WebGLRenderer,DirectionalLight,HemisphereLight,Group,Color}=await import('/node_modules/three/build/three.module.js');
    const renderer=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(1400,640);
    renderer.setScissorTest(true);
    document.body.append(renderer.domElement);
    for(const [i,[id,name,job,color]] of Object.values(people).entries()){
      const scene=new Scene(),camera=new PerspectiveCamera(27,200/320,.02,5);
      scene.background=new Color(0x263b3b);
      const key=new DirectionalLight(0xffead2,2.3);
      key.position.set(1,2,-2);
      scene.add(new HemisphereLight(0xd3eaff,0x967e6c,1.65),key);
      const zone={zoneGroup:new Group(),interactables:[],colliders:[]};
      scene.add(zone.zoneGroup);
      const tick=addStaff(zone,[id,name,job,0,0,0,color],true);
      const face=scene.getObjectByName('WitnessFace_'+id);
      for(let n=0;n<75&&!face.visible;n++)await new Promise(resolve=>setTimeout(resolve,60));
      if(!face.visible)throw Error('Missing portrait '+id);
      const height=zone.interactables[0].scale.y*1.6;
      for(const row of [0,1]){
        for(let j=0;j<42;j++)tick(.02,null,!!row,!!row);
        camera.position.set(row?.72:0,height+.01,row?-.82:-1.05);
        camera.lookAt(0,height-.045,0);
        renderer.setViewport(i*200,(1-row)*320,200,320);
        renderer.setScissor(i*200,(1-row)*320,200,320);
        renderer.render(scene,camera);
      }
    }
  });
  await p.screenshot({path:'qa-results/cast/witnesses.png'});
}finally{await browser.close();await server.close();}
