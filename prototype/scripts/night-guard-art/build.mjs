// Makes the clips (and the first, simpler body they were made on): node scripts/night-guard-art/build.mjs out.glb
// The guard the game shows is made in Blender from them: see scripts/blender-people/README.md.
// Chromium gives GLTFExporter the same JPEG encoder and canvas as the game.
import {readFile, writeFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {chromium} from 'playwright';

const bundle = await build({entryPoints:['scripts/night-guard-art/rig.js'], globalName:'rig', format:'iife',
  bundle:true,write:false,define:{'import.meta.env':'{}'}});
const images = await Promise.all(['night-guard','night-desk'].map(async name =>
  'data:image/webp;base64,' + (await readFile('public/assets/characters/security/'+name+'.webp')).toString('base64')));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('console', msg => console.log(msg.text()));
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  const data = await page.evaluate(async images => {
    const bytes = await rig.build(images);
    return await new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(new Blob([bytes]));
    });
  },images);
  const bytes = Buffer.from(data,'base64');
  await writeFile(process.argv[2]||'guard-clips.glb', bytes);
  console.log('clips',bytes.length,'bytes');
} finally {
  await browser.close();
}
