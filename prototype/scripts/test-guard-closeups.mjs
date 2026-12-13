// Deterministic portrait, profile and call stills outside the game lighting.
// Usage: node scripts/test-guard-closeups.mjs out-directory [path-to-guard.glb]
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from 'playwright';

const [out='qa-results/guard-closeups',file='public/assets/remaster/guard.glb']=process.argv.slice(2);
await mkdir(out,{recursive:true});
const bundle=await build({stdin:{contents:`
  import * as T from 'three';
  import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
  Object.assign(window,{T,GLTFLoader});`,resolveDir:process.cwd()},write:false,bundle:true});
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
  const page=await browser.newPage();
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  const {frames,bones,reach}=await page.evaluate(async encoded=>{
    const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer,'');
    const renderer=new T.WebGLRenderer({antialias:true});
    renderer.setSize(720,600);
    renderer.setClearColor(0x485256);
    scene.add(new T.HemisphereLight(0xf7fdff,0xbcb6a7,1.75));
    const light=new T.DirectionalLight(0xffe8ce,1.65);
    light.position.set(-1,1,1);
    scene.add(light);
    const camera=new T.PerspectiveCamera(32,1.2,.03,10);
    const mixer=new T.AnimationMixer(scene);
    const actions=Object.fromEntries(animations.map(clip=>[clip.name,mixer.clipAction(clip)]));
    const frames={};
    function photograph(name,eye,target,pose) {
      mixer.stopAllAction();
      for(const [clip,time] of Object.entries(pose)){
        const action=actions[clip].play();
        action.paused=true;
        action.time=time;
      }
      mixer.update(0);
      camera.position.set(...eye);
      camera.lookAt(...target);
      renderer.render(scene,camera);
      frames[name]=renderer.domElement.toDataURL().split(',')[1];
    }
    const at=[0,1.554,.16],listen={Idle:1,Listen:1};
    photograph('front',[0,1.615,.89],at,listen);
    photograph('three-quarter',[.53,1.62,.665],at,listen);
    photograph('left',[-.53,1.62,.665],at,listen);
    photograph('profile',[.72,1.61,.18],at,listen);
    photograph('blink',[0,1.615,.89],at,{...listen,Blink:.09});
    photograph('speaking',[0,1.615,.89],at,{...listen,Speak:.11});
    photograph('uniform',[.14,1.61,1.37],[0,1.42,.16],listen);
    photograph('call',[.43,1.73,1.67],[.33,1.35,.69],{DeskCall:1.46});
    photograph('hand',[.52,1.63,1.46],[.46,1.325,.974],{DeskCall:1.46});
    const reach=scene.getObjectByName('Digit1L').localToWorld(new T.Vector3(0,-.04,0)).toArray();
    return {frames,bones:scene.getObjectByName('NightGuard_OnDuty').skeleton.bones.length,reach};
  },(await readFile(file)).toString('base64'));
  for(const [name,base64] of Object.entries(frames))await writeFile(out+'/'+name+'.png',Buffer.from(base64,'base64'));
  assert.ok(bones>=23);
  assert.ok(Math.hypot(reach[0]-.477,reach[1]-1.295,reach[2]-1.057)<.05,'handset reach');
  assert.notEqual(frames.front,frames.blink);
  assert.notEqual(frames.front,frames.speaking);
  console.log('PASS',out,bones,'joints',reach);
}finally{await browser.close();}
