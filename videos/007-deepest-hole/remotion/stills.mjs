import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
const frames=[119, 280, 438, 612, 775, 954, 1139, 1294, 1451, 1628, 1767, 1872, 1985, 2137, 2275, 2466, 2638, 2832, 3011, 3164, 3318, 3484, 3663, 3850, 4019, 4216, 4363, 4525, 4698, 4857, 5033, 5200, 5373, 5547, 5716, 5880, 6036, 6204, 6355, 6527, 6698, 6859, 7019, 7139, 7287, 7473, 7644, 7805, 7980, 8121, 8280, 8452, 8581, 8738, 8923, 9097, 9274, 9458, 9640, 9804, 9953, 10103, 10289, 10448, 10587, 10727, 10885, 11062, 11227, 11382, 11529, 11684, 11871, 12042, 12156, 12321, 12511, 12688, 12880, 13051, 13239, 13394, 13545, 13683, 13801, 13972, 14174];
const serveUrl=await bundle({entryPoint:'./src/index.ts'});
const browser=await openBrowser('chrome');
const composition=await selectComposition({serveUrl,id:'Video',puppeteerInstance:browser});
for (let i=0;i<frames.length;i++) await renderStill({serveUrl,composition,frame:frames[i],output:`out/stills/s${String(i).padStart(2,'0')}.jpg`,imageFormat:'jpeg',scale:0.25,puppeteerInstance:browser});
await browser.close({silent:false});
