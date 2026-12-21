const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = fs.readFileSync('widget/DailyEnglishBrief-local.js', 'utf8');
const data = JSON.parse(fs.readFileSync('data/briefs.json', 'utf8'));
async function run(family, runsInWidget, network, initialCache, imageAvailable = false) {
  let cache = initialCache, widget, preview = false, complete = false;
  class ListWidget { constructor() { this.items = []; widget = this; } setPadding() {} addText(text) { const item = {text}; this.items.push(item); return item; } addSpacer(n) { this.items.push({spacer:n}); } async presentLarge() { preview = true; } }
  const ctx = { config:{widgetFamily:family,runsInWidget}, ListWidget, Color:class {}, Font:{systemFont:n=>n,boldSystemFont:n=>n}, FileManager:{local:()=>({documentsDirectory:()=>'/docs',joinPath:(a,b)=>a+'/'+b,writeString:(p,s)=>{cache=s},writeImage:()=>{},readImage:()=>{throw Error('missing image')},readString:()=>{if (!cache) throw Error('missing'); return cache}})}, Request:class { async loadJSON() {if (!network) throw Error('offline'); return data;} async loadImage() {if (!imageAvailable) throw Error('missing image'); return 'image';} }, Script:{setWidget:w=>assert.equal(w,widget),complete:()=>{complete=true}}, Date, JSON, encodeURIComponent };
  await vm.runInNewContext(`(async()=>{${source}\n})()`,ctx);
  return {widget,preview,complete,cache};
}
(async()=>{
  const live=await run('large',true,true,null);
  assert(live.complete && !live.preview && live.cache);
  assert(live.widget.items.some(x=>x.text===data.editions[0].articles[0].paragraph));
  assert(live.widget.url.includes('#city-trees'));
  const withImage=await run('large',true,true,null,true); assert.equal(withImage.widget.backgroundImage,'image'); assert(withImage.widget.url.includes('#city-trees'));
  const offline=await run('large',true,false,live.cache);
  assert(offline.widget.items.some(x=>x.text===data.editions[0].articles[0].paragraph));
  assert(offline.widget.items.some(x=>x.text?.includes('SAVED')));
  const lock=await run('accessoryRectangular',true,false,live.cache);
  assert(lock.widget.items.some(x=>x.text===data.editions[0].articles[0].title));
  assert(lock.widget.items.some(x=>x.text==='unveiled a plan'));
  const preview=await run(null,false,true,null); assert(preview.preview);
  const missing=await run('large',true,false,null); assert(missing.widget.items.some(x=>x.text?.includes('Set BASE_URL')));
  const medium=await run('medium',true,true,null); assert(medium.widget.items.some(x=>x.text===data.editions[0].articles[0].paragraph));
  console.log('PASS: actual widget branches, preview, cache fallback, missing cache, link and rectangular rendering');
})().catch(e=>{console.error(e);process.exitCode=1});
