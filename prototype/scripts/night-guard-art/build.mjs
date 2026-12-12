// Run from prototype with node scripts/night-guard-art/build.mjs.
// Chromium gives GLTFExporter the same JPEG encoder and canvas as the game.
import {mkdir, readFile, writeFile} from 'node:fs/promises';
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
  await mkdir('public/assets/remaster',{recursive:true});
  await writeFile('public/assets/remaster/guard.glb', bytes);
  console.log('guard.glb',bytes.length,'bytes');
} finally {
  await browser.close();
}
