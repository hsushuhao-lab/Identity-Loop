import { defineConfig } from 'vite';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {transposeTrainer} from './src/art/TrainerTransport.js';
import {buildTrainerGlb} from './scripts/pack-trainer.mjs';
import {packRectAreaLights} from './scripts/pack-rect-area-lights.mjs';
import {zipSync} from 'three/addons/libs/fflate.module.js';

function openingArtPack(){
  let fileName,source,trainerName,trainer;
  const details=[];
  return {
    name:'opening-art-pack',apply:'build',
    config(){
      const assets=new URL('./public/assets/',import.meta.url);
      const models=['officeChair','storageCabinet','workDesk','printer','bench','hospitalBed'];
      // The archive is streamed. All four openings use the surfaces, while
      // only the ward opening needs the bed model before its first frame.
      const paths=[
        ...readdirSync(new URL('textures/opening/',assets)).filter(f=>f.endsWith('.avif')).sort().map(f=>'textures/opening/'+f),
        ...models.map(name=>'models/'+name+'.glb')
      ];
      const entries={'room-reflection.bin':readFileSync(new URL('./src/art/room-reflection.bin',import.meta.url)),
        ...Object.fromEntries(paths.map(path=>[path.split('/').pop(),readFileSync(new URL(path,assets))]))};
      source=zipSync(entries,{level:6,mtime:new Date(2000,0,1)});
      fileName='assets/opening-'+createHash('sha256').update(source).digest('hex').slice(0,12)+'.zip';
      trainer=gzipSync(transposeTrainer(buildTrainerGlb(readFileSync(new URL('characters/annie/annie-trainer.glb',assets))),true),{level:9});
      trainerName='assets/characters/annie/annie-trainer.glb.'+createHash('sha256').update(trainer).digest('hex').slice(0,12)+'.gz.bin';
      const detailPaths={};
      for(const file of readdirSync(new URL('remaster/',assets)).filter(name=>name.endsWith('.glb'))){
        const source=gzipSync(readFileSync(new URL('remaster/'+file,assets)),{level:9});
        const path='assets/remaster/'+file+'.'+createHash('sha256').update(source).digest('hex').slice(0,12)+'.gz.bin';
        details.push({type:'asset',fileName:path,source});
        detailPaths[file.slice(0,-4)]=path;
      }
      return {define:{__OPENING_ART_PACK__:JSON.stringify(fileName),__OPENING_ART_COUNT__:Object.keys(entries).length,__PACKED_TRAINER__:JSON.stringify(trainerName),
        __REMASTER_PACKS__:JSON.stringify(detailPaths)}};
    },
    generateBundle(){
      this.emitFile({type:'asset',fileName,source});
      this.emitFile({type:'asset',fileName:trainerName,source:trainer});
      for(const detail of details)this.emitFile(detail);
    },
    transformIndexHtml:{order:'post',handler(html,{bundle}){
      const decoder=Object.values(bundle).find(file=>file.type==='chunk'&&file.name==='opening-pack');
      const commit=process.env.DUTYNIGHT_SOURCE_SHA||process.env.GITHUB_SHA;
      return [
        // Advertise the pack before the inline styles and start decoding before the interface markup.
        {tag:'link',attrs:{rel:'preload',as:'fetch',crossorigin:'anonymous',fetchpriority:'low',href:'./'+fileName},injectTo:'head-prepend'},
        {tag:'script',attrs:{type:'module',async:true,crossorigin:'anonymous',src:'./'+decoder.fileName},injectTo:'body-prepend'},
        ...(commit?[{tag:'meta',attrs:{name:'identity-loop-build',content:commit},injectTo:'head'}]:[])
      ];
    }}
  };
}

export default defineConfig({
  base: './',
  plugins: [
    packRectAreaLights(),
    openingArtPack(),
    {
      name:'inline-opening-styles',apply:'build',
      transformIndexHtml:{order:'post',handler(html,{bundle}){
        // Keep the minified cascade at its original position. A sheet with URL
        // dependencies retains its external URL base.
        return html.replace(/<link rel="stylesheet" crossorigin href="\.\/(assets\/index-[^"]+\.css)">/g,(link,file)=>{
          const css=String(bundle[file].source);
          // Vite embeds the paper grain as a self-contained SVG, including its own url(#grain).
          // A bare fragment such as url(#ds-oil) points into this document, not at a file.
          const external=css.replace(/url\("data:image\/[^"]*"\)/gi,'').replace(/url\(#[\w-]+\)/g,'');
          return /url\(|image-set\(|@import/i.test(external)?link:`<style>${css}</style>`;
        });
      }}
    }
  ],
  build: {
    outDir: 'dist',
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, '/').split('?')[0];
          if (!norm.endsWith('.js') && !norm.endsWith('.mjs')) return;
          const file = norm.slice(norm.lastIndexOf('/') + 1);
          const storyNonLeaf = new Set([
            'OpenRounds.js',
            'IdentityGoodEndingDirector.js',
            'IdentityGoodEndingScene.js',
            'ActPresentationDirector.js',
            'ElevatorGlimpseScene.js',
            'HospitalExcursion.js',
            'IdentityRouteDirector.js',
            'MemoryInstallations.js',
            'PatientizationScene.js',
            'WardWitnesses.js',
            'WardTape.js',
            // The films and the other doctor draw things, so they stay out of the script chunk.
            'ClosingDirector.js',
            'ClosingScene.js',
            'FilmPlaces.js',
            'FinalPatientizationDirector.js',
            'PageFilm.js',
            'SideReplies.js',
            'VentCase.js',
            'StalkerCues.js',
            'StalkerEncounters.js',
            'StalkerProps.js'
          ]);
          const artLazy = new Set(['OpeningArtPack.js', 'BedsidePatientArt.js', 'NightGuard.js', 'WingKit.js', 'WingRooms.js', 'ActivityKit.js', 'ActivityRooms.js', 'RoofGarden.js', 'RoomMoments.js', 'LobbyWings.js', 'BridgeHall.js', 'DutyRooms.js', 'FittedPieces.js', 'ClinicKit.js', 'ClinicRooms.js', 'Salon.js', 'WaterDispensers.js', 'RoomLife.js']);
          const worldSharedLow = new Set(['CollisionFactory.js', 'SignAnchor.js', 'AnnieMannequin.js']);

          if (norm.endsWith('/src/art/OpeningArtPack.js')) return 'opening-pack';
          if (file==='meshopt_decoder.module.js')return 'tree-decoder';
          if (norm.includes('/node_modules/three/')) return 'three-vendor';
          if (norm.includes('/src/core/')) return 'story-data';
          if (norm.includes('/src/story/') && !storyNonLeaf.has(file)) return 'story-data';
          if (
            norm.endsWith('/src/story/WardWitnesses.js') ||
            norm.endsWith('/src/story/WardTape.js') ||
            norm.endsWith('/src/player/TapDestination.js') ||
            norm.includes('/src/audio/')
          ) {
            return 'world-art';
          }
          if (norm.includes('/src/world/zones/')||['Level3FBlockout.js','WardFloorplan.js','CollisionHotfix.js'].includes(file))return;
          if (norm.includes('/src/art/') && !artLazy.has(file)) return 'world-art';
          if (norm.includes('/src/world/shared/') && worldSharedLow.has(file)) return 'world-art';
          if (
            norm.includes('/src/world/shared/') ||
            norm.endsWith('/src/world/CollisionHotfix.js')
          ) {
            return 'world-zones';
          }
        }
      }
    },
    chunkSizeWarningLimit: 750
  }
});
