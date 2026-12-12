import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
const frames=[5, 76, 138, 203, 280, 364, 429, 471, 504, 555, 601, 650, 707, 755, 826, 905, 969, 1040, 1099, 1145, 1220, 1294, 1339, 1406, 1453, 1504, 1557, 1606, 1670, 1742, 1810, 1881, 1936, 1984, 2037, 2107, 2181, 2247, 2308, 2350, 2406, 2471, 2538, 2617, 2704, 2768, 2837, 2910, 2984];
const serveUrl=await bundle({entryPoint:'./src/index.ts'});
const browser=await openBrowser('chrome');
const composition=await selectComposition({serveUrl,id:'Video',puppeteerInstance:browser});
for (let i=0;i<frames.length;i++) await renderStill({serveUrl,composition,frame:frames[i],output:`out/stills/s${String(i).padStart(2,'0')}.jpg`,imageFormat:'jpeg',scale:0.3,puppeteerInstance:browser});
await browser.close({silent:false});
console.log('rendered',frames.length);
