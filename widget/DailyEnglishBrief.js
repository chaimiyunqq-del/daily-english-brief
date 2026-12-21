// Install once. News, images, layout and links are supplied by your own HTTPS site.
const BASE = 'https://chaimiyunqq-del.github.io/daily-english-brief';
const fm = FileManager.local();
const dir = fm.documentsDirectory();
const rawFamily=config.widgetFamily || 'large';
const accessory=rawFamily.startsWith('accessory');
const family = ['small','medium','large'].includes(rawFamily) ? rawFamily : 'large';
const path = name => fm.joinPath(dir, 'deb-v2-' + name);
const widget = new ListWidget();
widget.backgroundColor = new Color('#f5f3ed');
widget.setPadding(0,0,0,0);
widget.refreshAfterDate = new Date(Date.now()+30*60*1000);
async function json(url) { const r=new Request(url); r.timeoutInterval=10; return await r.loadJSON(); }
function nzParts() {
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Pacific/Auckland',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
  const p={}; for(const v of parts) p[v.type]=v.value;
  return {date:`${p.year}-${p.month}-${p.day}`,hour:Number(p.hour)};
}
let item=null, picture=null;
try {
  const data=await json(`${BASE}/data/widget.json?t=${Date.now()}`);
  const now=nzParts();
  const editions=data.editions || [];
  let edition=now.hour<7 ? editions.find(e=>e.date<now.date) : editions.find(e=>e.date===now.date);
  edition=edition || editions[0];
  if(!edition) throw new Error('No edition');
  const slot=now.hour<7 || now.hour>=17 ? 'evening' : 'morning';
  const article=edition.articles.find(a=>a.id.endsWith('-'+slot)) || edition.articles[0];
  if (accessory) {
    item={url:`${BASE}/?date=${encodeURIComponent(edition.date)}#examples-${encodeURIComponent(article.id)}`,title:article.title};
    fm.writeString(path('accessory.json'),JSON.stringify(item));
  } else {
  const spec=article.widget_images && article.widget_images[family];
  if(!spec || !spec.path || !Array.isArray(spec.size)) throw new Error('No image');
  // Paths are supplied by the same project; never load executable code.
  if(!/^published\/\d{4}-\d{2}-\d{2}\/widget-(morning|evening)-(small|medium|large)\.png$/.test(spec.path)) throw new Error('Invalid image path');
  const req=new Request(`${BASE}/${spec.path}?t=${Date.now()}`);req.timeoutInterval=10;
  picture=await req.loadImage();
  item={url:`${BASE}/?date=${encodeURIComponent(edition.date)}#examples-${encodeURIComponent(article.id)}`,size:spec.size,image:family+'-'+edition.date+'-'+slot+'.png'};
  fm.writeImage(path(item.image),picture);
  fm.writeString(path(family+'.json'),JSON.stringify(item));
  }
} catch (_) {
  try { item=JSON.parse(fm.readString(path(accessory?'accessory.json':family+'.json'))); if(!accessory) picture=fm.readImage(path(item.image)); } catch (_) {}
}
if(accessory && item) {
  widget.url=item.url;
  const t=widget.addText(rawFamily==='accessoryCircular'?'DAILY BRIEF':item.title);
  t.font=Font.boldSystemFont(rawFamily==='accessoryInline'?11:12); t.lineLimit=rawFamily==='accessoryRectangular'?2:1;
} else if(picture && item) {
  widget.url=item.url;
  const image=widget.addImage(picture);
  image.imageSize=new Size(item.size[0],item.size[1]);
  image.applyFittingContentMode();
  image.centerAlignImage();
} else {
  widget.setPadding(16,16,16,16);
  const t=widget.addText('Daily English Brief\nConnect to the internet once.');
  t.font=Font.systemFont(12);t.textColor=new Color('#405c4d');
}
if(config.runsInWidget) { Script.setWidget(widget); Script.complete(); }
else { await widget.presentLarge(); Script.complete(); }
