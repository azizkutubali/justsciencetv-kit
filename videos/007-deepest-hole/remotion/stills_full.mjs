import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
const frames=[1148, 1308, 1486, 1618, 1722, 1837, 1994, 2127, 2329, 2492, 2694, 2866, 3019, 3174, 3341, 3521, 3709, 3875, 4078, 4214, 4384, 4554, 4713, 4892, 5056, 5231, 5404, 5572, 5737, 5892, 6061, 6209, 6386, 6554, 6715, 6874, 6989, 7144, 7333, 7500, 7661, 7839, 7973, 8138, 8309, 8432, 8596, 8782, 8953, 9132, 9316, 9499, 9659, 9807, 9959, 10149, 10302, 10441, 10582, 10742, 10920, 11083, 11237, 11383, 11541, 11731, 11898, 12006, 12181, 12369, 12546, 12740, 12906, 13100, 13247, 13402, 13535, 13653, 13832, 14139];
const serveUrl=await bundle({entryPoint:'./src/index.ts'});
const browser=await openBrowser('chrome');
const composition=await selectComposition({serveUrl,id:'Full',puppeteerInstance:browser});
for (let i=0;i<frames.length;i++) { try { await renderStill({serveUrl,composition,frame:frames[i],output:`out/full/s${String(i+7).padStart(2,'0')}.jpg`,imageFormat:'jpeg',scale:0.25,puppeteerInstance:browser}); } catch (e) { console.log('BEAT', i+7, e.message.slice(0,200)); } }
await browser.close({silent:false});
