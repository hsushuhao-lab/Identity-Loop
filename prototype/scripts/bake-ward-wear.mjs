// Tileable 9.6 m PBR wear field. No hospital textures or external art are
// processed here. R = weathering, G = rubber/soles, B = overhead leaks.
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';

const browser=await chromium.launch();
try{
  const page=await browser.newPage();
  const encoded=await page.evaluate(()=>{
    let seed=2117;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const size=1024;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='black';
    ctx.fillRect(0,0,size,size);
    ctx.scale(size/9.6,size/9.6);
    ctx.fillStyle=ctx.strokeStyle='white';
    // The heel and the patterned forepart are separate. Uneven transfer
    // leaves a broken trail as the moisture wears off.
    function shoe(x,y,angle,side,opacity){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(side,1);
      ctx.globalAlpha=opacity;
      ctx.beginPath();ctx.ellipse(0,.082,.039,.047,0,0,Math.PI*2);ctx.fill();
      for(let j=0;j<8;j++){
        const w=.046*Math.sqrt(1-((j-3)/4.6)**2);
        ctx.globalAlpha=opacity*(.57+rand()*.43);
        const t=-.115+j*.018;
        ctx.beginPath();ctx.moveTo(-w+.004,t);ctx.lineTo(.004,t+.01);
        ctx.lineTo(w+.004,t-.003);ctx.lineWidth=.012;ctx.stroke();
      }
      ctx.restore();
    }
    for(const [x,y,heading] of [[1.65,2.9,.23],[5.66,7.5,-1.01],[8.9,3.8,-2.05]]){
      for(let i=0;i<6;i++){
        const side=i%2?-1:1;
        shoe(x+i*.48*Math.sin(heading)+side*.09*Math.cos(heading),
             y-i*.48*Math.cos(heading)+side*.09*Math.sin(heading),
             heading+side*.15+.16*(rand()-.5),side,.72-i*.085);
      }
    }
    for(let j=0;j<32;j++){
      ctx.save();ctx.translate(.7+rand()*8.2,.7+rand()*8.2);ctx.rotate(rand()*Math.PI);
      for(let i=0;i<9;i++){
        ctx.lineWidth=.003+rand()*.009;ctx.globalAlpha=.13+rand()*.25;
        ctx.beginPath();ctx.arc(0,0,.42+i*.004,rand()*.29,.33+rand()*.56);ctx.stroke();
      }
      ctx.restore();
    }
    for(const [x,y,rot] of [[2.6,4,.1],[5.6,3.5,-.67],[6,8.5,1.47]]){
      ctx.save();ctx.translate(x,y);ctx.rotate(rot);
      for(const side of [-.27,.27])for(let i=0;i<6;i++){
        ctx.lineWidth=.004+rand()*.009;ctx.globalAlpha=.09+rand()*.15;
        const a=side+i*.004;
        ctx.beginPath();ctx.moveTo(a,rand()*.4);ctx.bezierCurveTo(a,.9,a+.05,1.6,a+.56,2.1+rand()*.2);ctx.stroke();
      }
      ctx.restore();
    }
    const image=ctx.getImageData(0,0,size,size),data=image.data;
    const mix=(a,b,v)=>a+(b-a)*v;
    const clamp=v=>Math.min(1,Math.max(0,v));
    const ease=v=>v*v*(3-2*v);
    function field(n){
      const values=Float32Array.from({length:n*n},rand);
      return (x,y)=>{
        const u=x*n/size,v=y*n/size,i=Math.floor(u),j=Math.floor(v);
        const a=j*n,b=((j+1)%n)*n,k=(i+1)%n,t=ease(u-i);
        return mix(mix(values[a+i],values[a+k],t),mix(values[b+i],values[b+k],t),ease(v-j));
      };
    }
    const [large,medium,small,grain,grit,leak]=[6,16,39,95,247,8].map(field);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const i=(y*size+x)*4;
      const d=medium(x,y)*.37+small(x,y)*.29+grain(x,y)*.18+grit(x,y)*.11+rand()*.05;
      const tide=clamp((leak(x,y)*.53+d*.47-.612)*5.6);
      const edge=Math.exp(-((tide-.23)**2)/.007);
      data[i+1]=data[i]*(.5+d*.8)*(rand()<.17?.27:1);
      data[i]=255*clamp((d*.68+.32*large(x,y)-.21)*1.53);
      data[i+2]=255*clamp(tide*.86+edge*.33+Math.max(0,d-.64)*.57);
    }
    ctx.putImageData(image,0,0);
    return canvas.toDataURL('image/webp',.76).split(',')[1];
  });
  await writeFile('src/art/VinylWear.webp',Buffer.from(encoded,'base64'));
  console.log('Baked shared ceiling and floor field:',Buffer.byteLength(encoded,'base64'),'bytes');
}finally{await browser.close();}
