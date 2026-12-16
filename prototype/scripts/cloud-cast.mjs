import {createServer} from 'vite';
import {chromium} from 'playwright';

// Isolated lighting and facial animation check. This page never imports the game entry.
if(process.env.GITHUB_ACTIONS!=='true'||process.env.RUNNER_ENVIRONMENT!=='github-hosted')throw Error('Use a GitHub-hosted runner');
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});
await server.listen();
const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
try{
  const p=await browser.newPage({viewport:{width:1800,height:640}});
  await p.route('**/cast.html',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#222"></body>'}));
  await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/cast.html');
  await p.evaluate(async()=>{
    const {people}=await import('/src/story/NightInterviews.js');
    const {addStaff}=await import('/src/art/NightWitnesses.js');
    const {Scene,PerspectiveCamera,WebGLRenderer,DirectionalLight,HemisphereLight,Group,Color}=await import('/node_modules/three/build/three.module.js');
    const full=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    full.setSize(1800,640);full.setScissorTest(true);
    const renderer=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(1800,640);
    renderer.setScissorTest(true);
    document.body.append(renderer.domElement);
    for(const [i,[id,name,job,color]] of [...Object.values(people),['pharmacist','藥師','藥局',0xe1e5d9],['outpatient','醫師','門診',0xb2c8cb]].entries()){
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
      if(i>=7){
        const photo=new PerspectiveCamera(30,2/3,.02,5);
        photo.position.set(.18,height,-1.59);photo.lookAt(0,height-.176,0);
        const studio=new WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
        studio.setSize(320,480);studio.render(scene,photo);
        const headshot=document.createElement('img');
        headshot.id=id;headshot.hidden=true;headshot.src=studio.domElement.toDataURL('image/webp',.92);document.body.append(headshot);
        studio.dispose();
      }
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
  for(const id of ['pharmacist','outpatient']){
    const data=await p.locator('#'+id).getAttribute('src');
    (await import('node:fs')).writeFileSync('qa-results/cast/'+id+'.webp',Buffer.from(data.split(',')[1],'base64'));
  }
  await p.setViewportSize({width:1400,height:640});
  // Isolated architectural model sheet. No controller, game or world router.
  await p.evaluate(async()=>{
    document.body.replaceChildren();
    const {GeometryFactory}=await import('/src/world/shared/GeometryFactory.js');
    const {PlanWalls}=await import('/src/world/shared/PlanArchitecture.js');
    const {buildWardArchive}=await import('/src/art/WardArchive.js');
    const T=await import('/node_modules/three/build/three.module.js');
    const scene=new T.Scene(),zone={zoneGroup:new T.Group(),gf:new GeometryFactory(),interactables:[],colliders:[],walkables:[]};
    const walls=new PlanWalls(zone);
    buildWardArchive(zone,walls);walls.build();
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(1400,640);renderer.setScissorTest(true);
    scene.add(zone.zoneGroup,new T.HemisphereLight(0xe1efe6,0x968b81,1.52));
    const key=new T.DirectionalLight(0xffead2,1.05);
    key.position.set(-2,4,-2);scene.add(key);
    const camera=new T.PerspectiveCamera(69,465/640,.03,20);
    for(const [i,prop] of zone.interactables.entries()){
      const view=new T.Vector3(0,0,1).applyQuaternion(prop.quaternion);
      camera.position.copy(prop.position).addScaledVector(view,i===1?3.15:1.96);
      camera.position.y=1.63;
      camera.lookAt(prop.position.x,1.31,prop.position.z);
      renderer.setScissor(i*466,0,466,640);renderer.setViewport(i*466,0,466,640);
      renderer.render(scene,camera);
    }
    document.body.append(renderer.domElement);
  });
  await p.screenshot({path:'qa-results/cast/ward.png'});
  // Architectural contact sheet, separate from the keyboard run. No player/controller.
  await p.setViewportSize({width:1440,height:880});
  await p.evaluate(async()=>{
    document.body.replaceChildren();
    const {FirstCampus1F}=await import('/src/world/zones/FirstCampus1F.js');
    const {GeometryFactory}=await import('/src/world/shared/GeometryFactory.js');
    const {addClinicStaff,postWitness}=await import('/src/art/NightWitnesses.js');
    const {clinicStaff}=await import('/src/story/WardWitnesses.js');
    const T=await import('/node_modules/three/build/three.module.js');
    const scene=new T.Scene(),zone=new FirstCampus1F(scene,new GeometryFactory());
    zone.build();
    addClinicStaff(zone,clinicStaff);postWitness(zone,'first_campus_1f',127);
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(1440,880);renderer.setScissorTest(true);
    document.body.append(renderer.domElement);
    scene.add(new T.HemisphereLight(0xfffce1,0x80775e,1.9));
    const camera=new T.PerspectiveCamera(69,720/440,.03,38);
    for(const [i,[x,z,tx,tz]] of [[1,4.25,1,0],[-2.1,-6.3,-4,-3.8],[19,-4,23.4,-4],[19.4,4,23,4]].entries()){
      camera.position.set(x,1.63,z);camera.lookAt(tx,1.4,tz);
      const left=i%2*720,bottom=i<2?440:0;
      renderer.setScissor(left,bottom,720,440);renderer.setViewport(left,bottom,720,440);
      renderer.render(scene,camera);
    }
  });
  await p.screenshot({path:'qa-results/cast/hall.png'});
  // Independent UI fixture. All decisions below use visible buttons and real keys.
  p.setDefaultTimeout(4500);
  p.on('pageerror',err=>{throw err;});
  await p.evaluate(async()=>{
    document.body.replaceChildren();
    await import('/src/ui/ward-dialogue.css');
    const {talkToWitness,onWardFloor,askAnnie,reviewArchive,talkToClinic,compareFinds}=await import('/src/ui/WardDialogue.js');
    const {roomCase}=await import('/src/story/NightFinds.js');
    const {wardOutcome}=await import('/src/story/WardTape.js');
    const {soundManager}=await import('/src/audio/SoundManager.js');
    await import('/style.css');
    const start=document.createElement('button');
    start.textContent='訪談';
    document.body.append(start);
    start.onclick=async()=>{
      start.remove();
      for(const [i,role] of ['ZHANG','LI','ZHOU','CHEN'].entries()){
        const manager={currentIdentity:role,currentRouteStep:'M2',runSave:{currentIdentity:role,runSeed:i%2?0:128,evidence:{}},save(){},recordEvidence(item){this.runSave.evidence[item.id]=item;}};
        await askAnnie(manager,soundManager);
        if(manager.runSave.evidence['rule:annie'].category!==(i%2?'route':'witness'))throw Error(role+' handprint outcome');
        await talkToClinic(i%2?'outpatient':'pharmacist',manager,soundManager);
        const caseFile=roomCase('CLINIC_RX','first_campus_1f',{CLINIC_RX:true,CLINIC_CHART:true});
        await compareFinds(manager,caseFile,{documentTitle:'退藥單',pages:['04:32　藍色搪瓷杯']},soundManager);
        if(manager.runSave.evidence['linked:clinic'].category!==(i%2?'private':'witness'))throw Error(role+' evidence mismatch');
        await talkToWitness('first_campus_4f',manager,soundManager);
        for(const stop of ['ring','mother','order','lift','cooler','board'])await onWardFloor(manager,stop,soundManager);
        await talkToWitness('first_campus_4f',manager,soundManager);
        await reviewArchive(manager,soundManager);
        const result=wardOutcome(manager.runSave);
        if(!result.backup||!manager.runSave.evidence['archive:verdict']||!result.ending.includes(i%2?'由你保管':'兩案併查'))throw Error(role+' outcome mismatch');
      }
      document.body.textContent='覆核完成';
    };
  });
  const click=label=>p.getByRole('button',{name:label}).click();
  await click('訪談');
  for(let i=0;i<4;i++){
    if(!i)await p.screenshot({path:'qa-results/cast/annie.png'});
    await click(i%2?/輕聲回答自己的姓/:/用複寫紙拓下/);
    await click(/鬆開安妮的手/);
    await click(/問最後一次/);
    if(i<2)await p.screenshot({path:'qa-results/cast/clinic-'+i+'.png'});
    await click(/結束交談/);
    await click(/把兩份紀錄放在一起/);
    if(!i)await p.screenshot({path:'qa-results/cast/blue-cup.png'});
    await click(i%2?/保護知情人/:/副本留給他的母親/);
    await click(/收好文件/);
    await click(/聽完舊/);
    if(!i)await p.screenshot({path:'qa-results/cast/interview.png'});
    await click(/一起作證/);await click(/結束交談/);
    await click(/收起守則/);
    for(const [j,button] of [/按住錄音鍵/,/把杯把轉向左邊/,/退三步/,i%2?/溫水放在門邊/:/扣上門閂/,/從外側拉出退藥盤/,/用酒精棉片/].entries()){
      if(!i&&j===1)await p.screenshot({path:'qa-results/cast/mother.png'});
      await click(button);await click(/繼續查房/);
    }
    await click(/委託林婉真/);
    if(!i)await p.screenshot({path:'qa-results/cast/partner.png'});
    await click(/結束交談/);
    if(!i)await p.screenshot({path:'qa-results/cast/review.png'});
    await click(i%2?/遮住小滿/:/連同旁證/);
    await click(/收好覆核聯/);
  }
  await p.getByText('覆核完成').waitFor();
  // Isolated empty context. Never open the game or write any progress.
  const saves = await browser.newPage({viewport:{width:1080,height:920}});
  await saves.goto(new URL('/saves.html', p.url()).href);
  await saves.getByText(/此處沒有存檔/).waitFor();
  await saves.getByLabel('選擇存檔 JSON').setInputFiles({
    name:'invalid.json', mimeType:'application/json', buffer:Buffer.from('{}')
  });
  await saves.getByText(/沒有寫入任何資料/).waitFor();
  if (await saves.getByRole('button',{name:/確認覆寫/}).isEnabled()) throw Error('Invalid save accepted');
  await saves.screenshot({path:'qa-results/cast/save-transfer.png'});
}finally{await browser.close();await server.close();}
