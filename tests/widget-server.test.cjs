const fs=require('fs'),vm=require('vm'),assert=require('assert');
const script=fs.readFileSync('widget/DailyEnglishBrief.js','utf8');
const edition=JSON.parse(fs.readFileSync('published/2026-12-22/edition.json','utf8'));
for (const a of edition.articles) { const slot=a.id; a.id=edition.date+'-'+slot; a.widget_images={}; for (const [family,size] of Object.entries({small:[160,160],medium:[340,160],large:[340,360]})) a.widget_images[family]={path:`published/${edition.date}/widget-${slot}-${family}.png`,size}; }
const e={editions:[edition]};
let store={}, offline=false, revision=1;
async function run(family,now) {
 const requests=[]; let display,assigned;
 class FakeDate extends Date { constructor(...a){super(...(a.length?a:[now]))} static now(){return +new Date(now)+revision} }
 const w={setPadding(){},addImage(img){display={img,fit:false};return {set imageSize(s){display.size=s},applyFittingContentMode(){display.fit=true},centerAlignImage(){}}},addText(){return {}}};
 const fm={documentsDirectory:()=>'/docs',joinPath:(a,b)=>a+'/'+b,writeImage:(p,v)=>store[p]=v,writeString:(p,v)=>store[p]=v,readImage:p=>{if(!(p in store))throw Error();return store[p]},readString:p=>{if(!(p in store))throw Error();return store[p]}};
 const ctx={config:{widgetFamily:family,runsInWidget:true},FileManager:{local:()=>fm},ListWidget:class{constructor(){return w}},Color:class{},Size:class{constructor(w,h){this.width=w;this.height=h}},Font:{systemFont(){}},Request:class{constructor(url){this.url=url;requests.push(url)}async loadJSON(){if(offline)throw Error();return e}async loadImage(){if(offline)throw Error();return 'image-'+revision}},Script:{setWidget:x=>assigned=x,complete(){}},Date:FakeDate,Intl,JSON,encodeURIComponent};
 await vm.runInNewContext(`(async()=>{${script}\n})()`,ctx);return{w,display,assigned,requests};
}
(async()=>{
 for(const family of ['small','medium','large']) {let r=await run(family,'2026-12-21T22:00:00Z');assert(r.display.fit);assert(r.w.url.endsWith('#examples-2026-12-22-morning'));assert(r.requests.some(x=>x.includes(`widget-morning-${family}.png`)));}
 let evening=await run('large','2026-12-22T05:00:00Z');assert(evening.w.url.endsWith('#examples-2026-12-22-evening'));
 revision=2;let changed=await run('large','2026-12-22T05:00:00Z');assert.equal(changed.display.img,'image-2');assert.notEqual(evening.requests[1],changed.requests[1]);
 offline=true;let fallback=await run('large','2026-12-22T22:00:00Z');assert.equal(fallback.display.img,'image-2');assert.equal(fallback.w.url,changed.w.url);
 console.log('PASS: three families, Auckland slots, same-day updates, offline image/link pairing');
})().catch(e=>{console.error(e);process.exitCode=1});
