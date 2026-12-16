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
    const full=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    full.setSize(1400,640);full.setScissorTest(true);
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
      const outfit=new PerspectiveCamera(29,200/640,.05,6);
      outfit.position.set(.38,1.26,-3.65);outfit.lookAt(0,.90,0);
      tick(.016,null,false,false);
      full.setViewport(i*200,0,200,640);
      full.setScissor(i*200,0,200,640);full.render(scene,outfit);
      for(const row of [0,1]){
        for(let j=0;j<42;j++)tick(.02,null,!!row,!!row);
        camera.position.set(row?.72:0,height+.01,row?-.82:-1.05);
        camera.lookAt(0,height-.045,0);
        renderer.setViewport(i*200,(1-row)*320,200,320);
        renderer.setScissor(i*200,(1-row)*320,200,320);
        renderer.render(scene,camera);
      }
    }
    document.body.append(full.domElement);
  });
  await p.screenshot({path:'qa-results/cast/witnesses.png'});
  await p.locator('canvas').last().screenshot({path:'qa-results/cast/wardrobe.png'});
  // Independent UI fixture. All decisions below use visible buttons and real keys.
  p.setDefaultTimeout(4500);
  p.on('pageerror',err=>{throw err;});
  await p.evaluate(async()=>{
    document.body.replaceChildren();
    await import('/src/ui/ward-dialogue.css');
    const {talkToWitness,playWardTape}=await import('/src/ui/WardDialogue.js');
    const {wardOutcome}=await import('/src/story/WardTape.js');
    const {soundManager}=await import('/src/audio/SoundManager.js');
    const start=document.createElement('button');
    start.textContent='訪談';
    document.body.append(start);
    start.onclick=async()=>{
      start.remove();
      for(const [i,role] of ['ZHANG','LI','ZHOU','CHEN'].entries()){
        const manager={currentIdentity:role,currentRouteStep:'M2',runSave:{runSeed:i%2?0:128,evidence:{}},save(){},recordEvidence(item){this.runSave.evidence[item.id]=item;}};
        await talkToWitness('first_campus_4f',manager,soundManager);
        await playWardTape(manager,soundManager);
        const result=wardOutcome(manager.runSave);
        if(!manager.runSave.evidence['4b:tape']||!result.ending.includes(i%2?'沒有拆封':'重新立案'))throw Error(role+' outcome mismatch');
      }
      document.body.textContent='4B 完成';
    };
  });
  const click=label=>p.getByRole('button',{name:label}).click();
  await click('訪談');
  for(let i=0;i<4;i++){
    await click(/聽他說完/);
    if(!i)await p.screenshot({path:'qa-results/cast/interview.png'});
    await click(/一起作證/);await click(/結束交談/);
    await click(/翻看七條/);await click(/收起守則/);
    await click(/蹲下撿起/);await click(/家屬分機抄/);
    if(!i)await p.screenshot({path:'qa-results/cast/mother.png'});
    await click(/讓她留話/);
    if(i%2)await click(/遞上溫水/);
    else{
      await click(/反鎖安全門/);await click(/逐台熄掉/);
      await click(/最後一聲/);
    }
    await click(/外側退藥盤/);await click(/按掉呼叫/);await click(/退三步/);
    await p.keyboard.press('r');await click(/收起守則/);
    await click(/先拓下/);await click(/人事室備忘錄/);await click(i%2?/隱去小滿/:/轉交家屬/);
  }
  await p.getByText('4B 完成').waitFor();
}finally{await browser.close();await server.close();}
