// Online edition. No API key is required.
const BASE_URL = 'https://chaimiyunqq-del.github.io/daily-english-brief';
const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), 'daily-english-brief-online.json');
const family = config.widgetFamily || 'large';
const accessory = family.startsWith('accessory');
const widget = new ListWidget();
if (!accessory) { widget.backgroundColor = new Color('#f5f3ed'); widget.setPadding(10,12,10,12); }
widget.refreshAfterDate = new Date(Date.now()+30*60*1000);
function valid(data) { return data && data.editions && data.editions[0] && data.editions[0].articles && data.editions[0].articles[0] && data.sample_date; }
async function readData() {
  try {
    const req = new Request(`${BASE_URL}/data/widget.json?t=${Date.now()}`); req.timeoutInterval=10;
    const data = await req.loadJSON(); if (!valid(data)) throw new Error('Invalid data');
    fm.writeString(cachePath,JSON.stringify(data)); return {data,cached:false};
  } catch (_) { try { const data=JSON.parse(fm.readString(cachePath)); if(valid(data)) return {data,cached:true}; } catch (_) {} return {data:null,cached:false}; }
}
function add(value,size,bold) { const t=widget.addText(value); t.font=bold?Font.boldSystemFont(size):Font.systemFont(size); if(!accessory)t.textColor=new Color('#252923'); return t; }
const result=await readData();
if (!result.data) { add('Daily English Brief',14,true); if(family!=='accessoryInline')add('Connect to the internet once.',11,false); }
else {
  let edition=result.data.editions[0], article=edition.articles[0], slot='morning';
  if (result.data.mode==='real') {
    let hour; try { hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Pacific/Auckland',hour:'2-digit',hourCycle:'h23'}).format(new Date())); } catch (_) { hour=new Date().getHours(); }
    const nzDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Pacific/Auckland',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    if (hour<7) { edition=result.data.editions.find(e=>e.date<nzDate) || edition; slot='evening'; }
    else if (hour>=17) slot='evening';
    article=edition.articles.find(a=>a.id.endsWith('-'+slot)) || edition.articles[0];
  }
  widget.url=`${BASE_URL}/?date=${encodeURIComponent(edition.date)}#examples-${encodeURIComponent(article.id)}`;
  if(family==='accessoryInline') add(article.title,12,false);
  else if(family==='accessoryCircular') add('DAILY\nBRIEF',11,true);
  else if(family==='accessoryRectangular') { add(result.cached?'DAILY BRIEF · SAVED':'DAILY ENGLISH BRIEF',9,true); const t=add(article.title,12,true);t.lineLimit=2; if(article.vocabulary && article.vocabulary[0]) add(article.vocabulary[0].phrase,10,false); }
  else {
    const large=['large','extraLarge','extraLargePortrait'].includes(family); let picture=null;
    if(large) {
      const imagePath=fm.joinPath(fm.documentsDirectory(),`daily-brief-${article.id}.png`);
      try { const imageUrl=result.data.mode==='real' ? `${BASE_URL}/published/${encodeURIComponent(edition.date)}/widget-${slot}.png` : `${BASE_URL}/widget.png`; const req=new Request(`${imageUrl}?v=${Date.now()}`); req.timeoutInterval=10; picture=await req.loadImage(); fm.writeImage(imagePath,picture); }
      catch (_) { try { picture=fm.readImage(imagePath); } catch (_) {} }
    }
    if(picture) { widget.setPadding(0,0,0,0); widget.backgroundImage=picture; }
    else { add(`DAILY ENGLISH BRIEF · ${edition.date}${result.cached?' · SAVED':''}`,9,true);widget.addSpacer(4);const title=add(article.title,15,true);title.lineLimit=2;widget.addSpacer(5);const body=add(article.paragraph,10,false);body.lineLimit=0;body.minimumScaleFactor=0.7;widget.addSpacer(4);add('Explore Examples →',10,true); }
  }
}
if(config.runsInWidget) { Script.setWidget(widget); Script.complete(); }
else { await widget.presentLarge(); Script.complete(); }
