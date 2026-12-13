// Test the exterior mesh and the two readers in isolation. No game session.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { Group, Box3, Vector3, Triangle } from 'three';
import { windowDepth } from '../src/art/WindowDepth.js';

globalThis.requestAnimationFrame=fn=>fn();
globalThis.matchMedia=()=>({matches:true});
globalThis.document={createElement:()=>({getContext:()=>({
  fillRect(){}, beginPath(){}, moveTo(){}, lineTo(){}, stroke(){}
})})};
const root=new Group();
new Group().add(new Group().add(root));
windowDepth(root,'office');
const vertices=root.getObjectByName('Reservoir service line and pines').geometry.attributes.position;
// Include exterior walls, not only the visible face of the photograph.
const room=new Box3(new Vector3(16.2,0,-7.3),new Vector3(23.8,3.2,-1.7));
const triangle=new Triangle();
let hits=0;
for(let i=0;i<vertices.count;i+=3){
  triangle.setFromAttributeAndIndices(vertices,i,i+1,i+2);
  if(room.intersectsTriangle(triangle))hits++;
}
console.log('Archive wall intersections:',hits);

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const html=read('index.html');
const timer=read('src/story/IdentityRouteDirector.js').match(/#zhang-archive-pressure\{[^}]+\}/)[0];
const chrome=await chromium.launch({channel:'chrome'});
const overlaps=[];
try{
  const page=await chrome.newPage();
  for(const [width,height] of [[960,600],[1280,720],[1366,768],[1920,1080],[854,480]]){
    await page.setViewportSize({width,height});
    for(const id of ['archive','memory']){
      const markup=html.split('<div id="'+id+'-modal"')[1].split('\n  </div>')[0];
      await page.setContent(`<style>${read('style.css')}${timer}</style>
        <body class="zhang-archive-pressure-active"><div id="zhang-archive-pressure">04:09 系統總核銷｜剩餘 11:59｜ARCHIVE PURGE PENDING</div>
        <div id="${id}-modal"${markup.replace('modal-overlay','modal-overlay active')
          .replace('>文件<','>1998 夜班核心人員名錄<').replace('class="archive-document-page"','class="archive-document-page personnel-dossier"')
          .replace('id="archive-document-page"','id="archive-document-page" style="height:550px"') }</div></body>`);
      const bar=await page.locator('#zhang-archive-pressure').boundingBox();
      const dialog=await page.locator('.archive-reader,.memory-viewer').boundingBox();
      const footer=await page.locator('.archive-reader-footer,.memory-footer').boundingBox();
      if(bar.y<0||bar.y+bar.height>dialog.y||footer.y+footer.height>height)
        overlaps.push([id,width,height,bar,dialog,footer]);
    }
  }
}finally{await chrome.close();}
assert.deepEqual(overlaps,[],'Timer or reader exceeds available space: '+JSON.stringify(overlaps));
assert.equal(hits,0,'Office exterior intersects the archive');
console.log('Archive and photo reader clearances OK');
