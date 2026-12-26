// Paints src/art/GardenLeaves.webp from leaves.html (needs the browser, nothing else).
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const here=new URL('.',import.meta.url),browser=await chromium.launch(),page=await browser.newPage();page.on('pageerror',e=>{console.error(e);process.exitCode=1;});
await page.goto(new URL('leaves.html',here).href);await page.waitForFunction(()=>document.title==='painted',null,{timeout:60000});
const url=await page.evaluate(()=>{
  // Half size, and the colour of each leaf carried on into the clear round it, so no edge is ever dark.
  const from=document.getElementById('c'),w=from.width/2,h=from.height/2,small=Object.assign(document.createElement('canvas'),{width:w,height:h}),c=small.getContext('2d',{willReadFrequently:true});
  c.imageSmoothingQuality='high';c.drawImage(from,0,0,w,h);const image=c.getImageData(0,0,w,h),d=image.data,known=new Uint8Array(w*h);let edge=[];
  for(let i=0;i<w*h;i++)if(d[i*4+3]>200)known[i]=1;for(let i=0;i<w*h;i++)if(known[i])edge.push(i);
  for(let round=0;round<9;round++){const next=[];for(const i of edge)for(const j of [i-1,i+1,i-w,i+w])if(j>=0&&j<w*h&&!known[j]){known[j]=1;d[j*4]=d[i*4];d[j*4+1]=d[i*4+1];d[j*4+2]=d[i*4+2];if(d[j*4+3]===0)d[j*4+3]=1;next.push(j);}edge=next;}
  c.putImageData(image,0,0);return small.toDataURL('image/webp',.90);
});
const bytes=Buffer.from(url.split(',')[1],'base64');writeFileSync(fileURLToPath(new URL('../../src/art/GardenLeaves.webp',here)),bytes);console.log('GardenLeaves.webp',bytes.length);await browser.close();
