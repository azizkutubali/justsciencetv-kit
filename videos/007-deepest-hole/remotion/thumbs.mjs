import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
const serveUrl=await bundle({entryPoint:'./src/index.ts'});
const browser=await openBrowser('chrome');
for (const v of ['a','b','c']) {
  const composition=await selectComposition({serveUrl,id:'Thumb',inputProps:{v},puppeteerInstance:browser});
  await renderStill({serveUrl,composition,inputProps:{v},output:`../thumbnails/thumbnail_${v}.png`,scale:2/3,puppeteerInstance:browser});
}
await browser.close({silent:false});
