import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';

const out=process.argv[2]||'qa-results/surface-wear';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const url='http://studio.local';
  const page=await browser.newPage();
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('request',r=>{if(r.url().includes('VinylWear.webp'))requests.push(r.url());});
  await page.route(url+'/**',r=>{
    const path=new URL(r.request().url()).pathname;
    if(path==='/isolated')return r.fulfill({contentType:'text/html',body:
      '<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>'});
    return r.fulfill({path:path.startsWith('/assets/')?'public'+path:path.slice(1)});
  });
  await page.goto(url+'/isolated');
  const report=await page.evaluate(async()=>{
    const art=await import('/src/art/MaterialRegistry.js');
    const T=await import('/node_modules/three/build/three.module.js');
    await art.preloadMaterials();
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1.5,.05,25);
    const renderer=new T.WebGLRenderer({antialias:true});
    renderer.setSize(900,600);
    scene.add(new T.HemisphereLight(0xecffff,0xc2b69d,1.1));
    const key=new T.PointLight(0xffebc5,32);
    key.position.set(1.5,2,-1.5);scene.add(key);
    const plain=art.materialForSurface('wall',12,12).customProgramCacheKey();
    const plane=new T.Mesh(new T.PlaneGeometry(12,12),art.materialForSurface('floor',12,12));
    plane.rotation.x=-Math.PI/2;scene.add(plane);
    camera.position.set(0,1.65,4);camera.lookAt(0,0,1.8);
    const capture=()=>{
      renderer.render(scene,camera);
      return {draws:renderer.info.render.calls,png:renderer.domElement.toDataURL().split(',')[1]};
    };
    const early=capture();
    const shared=plane.material.customProgramCacheKey()===plain;
    const clone=plane.material.clone();
    for(let i=0;i<100 && plane.material.customProgramCacheKey()===plain;i++){
      await new Promise(done=>requestAnimationFrame(done));
      plane.material.onBeforeRender();
    }
    const views={opening:early};
    for(const name of ['floor','floorTile','floorWood','ceiling']){
      plane.material=art.materialForSurface(name,12,12).clone();
      views[name]=capture();
    }
    clone.onBeforeRender();
    return {
      shared,after:clone.customProgramCacheKey()!==plain,views,
      unaffected:['wall','doorWood','handrail','pathGravel'].every(n=>art.materialForSurface(n,12,12).customProgramCacheKey()===plain),
      programs:renderer.info.programs.length
    };
  });
  for(const [name,view] of Object.entries(report.views)){
    assert.equal(view.draws,1);
    await writeFile(out+'/'+name+'.png',Buffer.from(view.png,'base64'));
  }
  assert.deepEqual(errors,[]);
  assert(report.shared && report.after && report.unaffected);
  assert.equal(requests.length,1);
  assert.equal(report.programs,2);
  assert.notEqual(report.views.opening.png,report.views.floor.png);
  console.log('PASS late shared wear, one draw, one extra shader, cloned finishes and original wall/wood/outdoor materials');
}finally{await browser.close();}
