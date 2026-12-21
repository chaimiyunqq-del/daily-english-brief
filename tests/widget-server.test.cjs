const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync('widget/DailyEnglishBrief.js','utf8');
const fixture=JSON.parse(fs.readFileSync('published/2026-12-22/edition.json','utf8'));
const make=(date)=>({date,articles:fixture.articles.map(a=>({...a,id:`${date}-${a.id}`}))});
let data={editions:[make('2026-12-22'),make('2026-12-21')]},stored={},offline=false;
async function run(family,now,runsInWidget=true){let texts=[],requests=[],assigned=false,preview=false,padding;
 class DateFake extends Date{constructor(...x){super(...(x.length?x:[now]))}static now(){return +new Date(now)}}
 function container(){return {addText(value){const t={value};texts.push(t);return t},addSpacer(){},addStack(){return container()},layoutVertically(){},setPadding(...x){padding=x},async presentLarge(){preview=true}}}
 const w=container();const fm={documentsDirectory:()=>'/docs',joinPath:(a,b)=>a+'/'+b,writeString:(p,v)=>stored[p]=v,readString:p=>{if(!(p in stored))throw Error();return stored[p]}};
 const ctx={config:{widgetFamily:family,runsInWidget},FileManager:{local:()=>fm},ListWidget:class{constructor(){return w}},Color:class{},Font:{systemFont:n=>n,boldSystemFont:n=>n},Request:class{constructor(url){requests.push(url)}async loadJSON(){if(offline)throw Error();return data}},Script:{setWidget(){assigned=true},complete(){}},Date:DateFake,Intl,JSON,encodeURIComponent};
 await vm.runInNewContext(`(async()=>{${code}\n})()`,ctx);return{texts,requests,w,padding,assigned,preview};}
(async()=>{
 let r=await run('large','2026-12-21T22:00:00Z');assert(r.assigned);assert.deepEqual(r.padding,[14,14,14,14]);assert(r.w.url.endsWith('#examples-2026-12-22-morning'));assert(r.texts.some(t=>t.value===fixture.articles[0].paragraph&&t.lineLimit===0&&t.font===12));assert.equal(r.requests.length,1);
 r=await run('large','2026-12-22T05:00:00Z');assert(r.w.url.endsWith('#examples-2026-12-22-evening'));assert(r.texts.some(t=>t.value===fixture.articles[1].paragraph));
 r=await run('large','2026-12-21T17:00:00Z');assert(r.w.url.endsWith('#examples-2026-12-21-evening'));
 data={editions:[make('2026-07-01'),make('2026-06-30')]};r=await run('large','2026-07-01T05:00:00Z');assert(r.w.url.endsWith('#examples-2026-07-01-evening'));
 offline=true;r=await run('large','2026-07-01T05:00:00Z');assert(r.w.url.endsWith('#examples-2026-07-01-evening'));assert(r.texts.some(t=>t.value===fixture.articles[1].paragraph));
 for(const size of ['small','medium','accessoryRectangular']) await run(size,'2026-07-01T05:00:00Z');
 r=await run('large','2026-07-01T05:00:00Z',false);assert(r.preview);assert(!r.assigned);
 assert(!/backgroundImage|addImage|loadImage|imageSize|applyFillingContentMode/.test(code));
 console.log('PASS: native full body, no images, cache, NZ summer/winter slots, sizes, actual-widget and preview modes');
})().catch(e=>{console.error(e);process.exitCode=1});
