import { defineConfig } from 'vite';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {zipSync} from 'three/addons/libs/fflate.module.js';

function openingArtPack(){
  let fileName,source;
  return {
    name:'opening-art-pack',apply:'build',
    config(){
      const assets=new URL('./public/assets/',import.meta.url);
      const models=['officeChair','storageCabinet','workDesk','printer','bench','plant'];
      const paths=[
        ...models.map(name=>'models/'+name+'.glb'),
        ...readdirSync(new URL('textures/opening/',assets)).filter(f=>f.endsWith('.jpg')).sort().map(f=>'textures/opening/'+f),
        ...['Color','NormalGL','Roughness'].map(channel=>'textures/PaintedPlaster017_1K-JPG_'+channel+'.jpg')
      ];
      const entries=Object.fromEntries(paths.map(path=>[path.split('/').pop(),readFileSync(new URL(path,assets))]));
      source=zipSync(entries,{level:6,mtime:new Date(2000,0,1)});
      fileName='assets/opening-'+createHash('sha256').update(source).digest('hex').slice(0,12)+'.zip';
      return {define:{__OPENING_ART_PACK__:JSON.stringify(fileName)}};
    },
    generateBundle(){this.emitFile({type:'asset',fileName,source});},
    transformIndexHtml(){return [{tag:'link',attrs:{rel:'preload',as:'fetch',crossorigin:'anonymous',fetchpriority:'low',href:'./'+fileName},injectTo:'body-prepend'}];}
  };
}

export default defineConfig({
  base: './',
  plugins: [openingArtPack()],
  build: {
    outDir: 'dist',
    target: 'es2022',
    chunkSizeWarningLimit: 1000
  }
});
