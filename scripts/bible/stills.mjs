// Render preview stills from one bundle: node scripts/bible/stills.mjs <CompositionId> <outDir> <sec> [sec...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [comp, outDir, ...secs] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: comp, chromiumOptions: {gl: 'swangle'}});
for (const s of secs) {
  const f = Math.round(parseFloat(s) * 30);
  await renderStill({composition, serveUrl, frame: f, output: `${outDir}/${comp}_${s}.jpg`, imageFormat: 'jpeg', scale: 0.4, chromiumOptions: {gl: 'swangle'}});
  console.log('ok', s);
}
