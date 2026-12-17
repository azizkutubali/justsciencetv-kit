import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
const frames=[7, 52, 107, 153, 242, 343, 406, 469, 543, 610, 672, 769, 888, 984, 1061, 1132, 1233, 1347, 1441, 1533, 1631, 1759, 1884, 1979, 2085, 2170, 2249, 2342, 2442];
const serveUrl=await bundle({entryPoint:'./src/index.ts'});
const browser=await openBrowser('chrome');
const composition=await selectComposition({serveUrl,id:'Video',puppeteerInstance:browser});
for (let i=0;i<frames.length;i++) await renderStill({serveUrl,composition,frame:frames[i],output:`out/stills/s${String(i).padStart(2,'0')}.jpg`,imageFormat:'jpeg',scale:0.3,puppeteerInstance:browser});
await browser.close({silent:false});
console.log('rendered',frames.length);
