// Run with the project's Playwright/Three versions. Keep all filtered levels
// from 128 pixels down. RoomEnvironment is neutral so one channel is sufficient.
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';

const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const p=await b.newPage();
 await p.route('http://studio.local/**',route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/')return route.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"/build/three.module.js"}}</script>'});
   return route.fulfill({path:'node_modules/three'+path,contentType:'text/javascript'});
 });
 await p.goto('http://studio.local/');
 const data=await p.evaluate(async()=>{
   const T=await import('three');
   const {RoomEnvironment}=await import('/examples/jsm/environments/RoomEnvironment.js');
   const renderer=new T.WebGLRenderer(), generator=new T.PMREMGenerator(renderer);
   const env=generator.fromScene(new RoomEnvironment(),.04);
   if(env.width!==768||env.height!==1024)throw Error('Review Three CubeUV dimensions');
   const buffer=new Uint16Array(env.width*env.height*4);
   renderer.readRenderTargetPixels(env,0,0,env.width,env.height,buffer);
   const gray=new Uint16Array(buffer.length/4);
   for(let i=0;i<gray.length;i++){
    if(buffer[i*4]!==buffer[i*4+1]||buffer[i*4]!==buffer[i*4+2])throw Error("non-neutral");
    gray[i]=buffer[i*4];
   }
   return await new Promise(resolve=>{const f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.readAsDataURL(new Blob([gray]))});
 });
 const raw=Buffer.from(data,'base64');
 const pixels=new Uint16Array(raw.buffer,raw.byteOffset,raw.length/2);
 // CubeUV stores the progressively blurrier levels at the bottom left.
 const field=new Uint16Array(384*512);
 let previous=0;
 for(let i=0;i<field.length;i++){
   const sample=pixels[(512+Math.floor(i/384))*768+i%384];
   field[i]=sample-previous;
   previous=sample;
 }
 if(!field.some(v=>v))throw Error('No reflection data');
 await writeFile('src/art/room-reflection.bin',field);
}finally{await b.close();}
