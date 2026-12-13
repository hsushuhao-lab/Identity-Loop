// Run from prototype. One continuous field of seepage over ten lengths of paper.
// Distances refer to a 6.4 m x 3.2 m wall. Only the compact WebP ships.
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';

const browser=await chromium.launch();
try {
  const page=await browser.newPage();
  const encoded=await page.evaluate(()=>{
    const width=1600,height=800;
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const c=canvas.getContext('2d'),layer=c.createImageData(width,height);
    let seed=19980316;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const limit=v=>Math.max(0,Math.min(1,v));
    const soften=t=>t*t*(3-2*t);
    const lerp=(a,b,t)=>a+(b-a)*t;
    // The horizontal boundaries repeat, so each new octave joins the previous bay.
    function field(nx,ny) {
      const lattice=Float32Array.from({length:nx*(ny+1)},()=>random()*2-1);
      return (u,v)=>{
        const x=u*nx,y=v*ny,ix=Math.floor(x),iy=Math.floor(y);
        const row=iy*nx,a=row+ix,b=row+(ix+1)%nx;
        const f=soften(x-ix);
        return lerp(lerp(lattice[a],lattice[b],f),lerp(lattice[a+nx],lattice[b+nx],f),soften(y-iy));
      };
    }
    const pools=field(8,5),water=field(31,15),grain=field(102,60),speck=field(316,179);
    const run=field(152,6),thin=field(490,9),scale=field(680,350);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const u=(x+.5)/width,v=(y+.5)/height;
      const cloud=pools(u,v),damp=water(u,v),rough=grain(u,v);
      const fleck=speck(u,v),dust=scale(u,v),noise=random()-.5;
      const veins=run(u,v)*.6+thin(u,v)*.4;
      const relief=damp*.47+rough*.29+fleck*.13+dust*.08+noise*.08;
      const seam=Math.min(x%160,160-x%160);
      const join=Math.exp(-seam/5)*(.5+cloud*.35+veins*.25);
      // Water from above follows narrow cracks. Rising damp forms a wider tide line.
      const top=v-.078-.20*cloud-.085*relief-.12*Math.max(veins,0);
      const bottom=(1-v)-.15+.16*cloud-.075*relief;
      const edge=Math.min(top,bottom);
      const pool=limit(.45-5*edge);
      const tide=limit(1-Math.abs(edge)*110);
      const blotch=limit((cloud+.54*relief+.17*veins-.39)*2.2);
      const mould=limit((pool*.56+blotch*.31+relief*.75+fleck*.32+dust*.29+noise*.36-.51)*4);
      const base=.04+Math.exp(-v*24)*.35+Math.exp(-(1-v)*18)*.44+
        pool*.18+tide*.115+blotch*.15+join*.22+relief*.08+noise*.054+mould*.39;
      const brown=pool*.4+blotch*.22+join*.22+tide*.33+limit(veins*.75+.09)*(.25+pool*.38);
      // Frayed adhesive curls leave shadows and narrow lighter exposed lips.
      const peel=seam-14*limit((relief+cloud*.48+pool*.84-.37)*1.6);
      const lip=limit(1-Math.abs(peel-1.3)*.74);
      const torn=peel<0?.26+rough*.13:0;
      const value=1-base-torn+lip*.17;
      const i=(y*width+x)*4;
      layer.data[i]=255*(value+.016+.035*brown);
      layer.data[i+1]=255*(value-.068*brown+.016*mould);
      layer.data[i+2]=255*(value-.17*brown-.01);
      layer.data[i+3]=255;
    }
    c.putImageData(layer,0,0);
    // Scuffed trolley contact, old tacks and drips from former fasteners.
    for(let i=0;i<74;i++){
      const x=35+random()*(width-70),y=height*(.63+random()*.31);
      c.strokeStyle='rgba(58,42,25,'+(.1+random()*.38)+')';c.lineWidth=random()*1.65+.25;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+4+random()*29,y+random()*6-3);c.stroke();
    }
    for(const x of [133,352,599,897,1261,1490]){
      const y=height*(.28+random()*.19);
      for(const left of [x,x+52]){
        const length=20+random()*87;
        const stain=c.createLinearGradient(0,y,0,y+length);
        stain.addColorStop(0,'rgba(114,65,24,.49)');stain.addColorStop(1,'rgba(127,82,45,0)');
        c.fillStyle=stain;c.fillRect(left-1,y,2.5,length);
        c.fillStyle='#776047';c.beginPath();c.arc(left,y,1.75,0,Math.PI*2);c.fill();
      }
    }
    const mip=document.createElement('canvas');
    mip.width=1280;mip.height=640;
    mip.getContext('2d').drawImage(canvas,0,0,mip.width,mip.height);
    return mip.toDataURL('image/webp',.64).split(',')[1];
  });
  const texture=Buffer.from(encoded,'base64');
  await writeFile('src/art/WallAge.webp',texture);
  console.log('WallAge.webp',texture.length);
} finally {await browser.close();}
