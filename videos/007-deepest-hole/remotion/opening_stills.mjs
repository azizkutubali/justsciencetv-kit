import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
const times=[1.0,3.3,4.8,6.6,8.0,10.2,13.5,16.4,18.2,21.8,25.5,32.5];
const serveUrl=await bundle({entryPoint:'./src/index.ts'});
const browser=await openBrowser('chrome');
const composition=await selectComposition({serveUrl,id:'Opening',puppeteerInstance:browser});
for (let i=0;i<times.length;i++) await renderStill({serveUrl,composition,frame:Math.round(times[i]*30),output:`out/opening/o${String(i).padStart(2,'0')}.jpg`,imageFormat:'jpeg',scale:0.33,puppeteerInstance:browser});
await browser.close({silent:false});
