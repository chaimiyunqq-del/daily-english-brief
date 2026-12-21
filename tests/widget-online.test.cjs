const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('widget/DailyEnglishBrief.js','utf8');
const e=JSON.parse(fs.readFileSync('published/2026-12-22/edition.json','utf8'));e.articles.forEach(a=>a.id=e.date+'-'+a.id);
const data={mode:'real',sample_date:e.date,editions:[e]};
async function run(now){let assigned,requested=[];class FakeDate extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return +new Date(now)}}
 const widget={addText:s=>({text:s}),addSpacer(){},setPadding(){},async presentLarge(){}};
 const ctx={config:{widgetFamily:'large',runsInWidget:true},FileManager:{local:()=>({documentsDirectory:()=>'/docs',joinPath:(a,b)=>a+'/'+b,writeString(){},writeImage(){}})},ListWidget:class{constructor(){return widget}},Color:class{},Font:{boldSystemFont:n=>n,systemFont:n=>n},Request:class{constructor(url){this.url=url;requested.push(url)}async loadJSON(){return data}async loadImage(){return 'image'}},Script:{setWidget:w=>assigned=w,complete(){}},Date:FakeDate,Intl,JSON,encodeURIComponent};
 await vm.runInNewContext(`(async()=>{${source}\n})()`,ctx);return{widget,requested,assigned};}
(async()=>{const a=await run('2026-12-21T22:00:00Z');assert(a.widget.url.endsWith('#examples-2026-12-22-morning'));assert(a.requested.some(x=>x.includes('widget-morning.png')));const b=await run('2026-12-22T05:00:00Z');assert(b.widget.url.endsWith('#examples-2026-12-22-evening'));assert(b.requested.some(x=>x.includes('widget-evening.png')));console.log('PASS: online widget selects NZ morning and evening');})().catch(e=>{console.error(e);process.exitCode=1});
