// Daily English Brief: native text widget. No image or API key is required.
const BASE = 'https://chaimiyunqq-del.github.io/daily-english-brief';
const fm = FileManager.local();
const cache = fm.joinPath(fm.documentsDirectory(), 'daily-english-brief-native-v1.json');
const family = config.widgetFamily || 'large';
const accessory = family.startsWith('accessory');
const widget = new ListWidget();
widget.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
if (!accessory) {
  widget.backgroundColor = new Color('#f5f3ed');
  widget.setPadding(14, 14, 14, 14);
}
function nzNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date());
  const p = {}; for (const part of parts) p[part.type] = part.value;
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}
function selectArticle(data) {
  const now = nzNow(), editions = data && data.editions;
  if (!Array.isArray(editions) || !editions.length) throw new Error('No editions');
  const edition = (now.hour < 7 ? editions.find(e => e.date < now.date) : editions.find(e => e.date === now.date)) || editions[0];
  if (!Array.isArray(edition.articles) || !edition.articles.length) throw new Error('No articles');
  const slot = now.hour < 7 || now.hour >= 17 ? 'evening' : 'morning';
  const article = edition.articles.find(a => typeof a.id === 'string' && a.id.endsWith('-' + slot)) || edition.articles[0];
  if (!article || !article.id || !article.title || !article.paragraph) throw new Error('Invalid article');
  return { date: edition.date, article };
}
let selected = null;
try {
  const request = new Request(`${BASE}/data/widget.json?t=${Date.now()}`);
  request.timeoutInterval = 10;
  const data = await request.loadJSON();
  selected = selectArticle(data);
  fm.writeString(cache, JSON.stringify(data));
} catch (_) {
  try { selected = selectArticle(JSON.parse(fm.readString(cache))); } catch (_) {}
}
function add(container, value, size, bold, color) {
  const text = container.addText(value);
  text.font = bold ? Font.boldSystemFont(size) : Font.systemFont(size);
  if (!accessory) text.textColor = new Color(color || '#252923');
  return text;
}
if (!selected) {
  add(widget, 'Daily English Brief', 13, true, '#405c4d');
  if (family !== 'accessoryInline') add(widget, 'Connect to the internet once.', 11, false, '#405c4d');
} else {
  const article = selected.article;
  widget.url = `${BASE}/?date=${encodeURIComponent(selected.date)}#examples-${encodeURIComponent(article.id)}`;
  if (accessory) {
    const text = add(widget, family === 'accessoryCircular' ? 'DAILY BRIEF' : article.title, 12, true);
    text.lineLimit = family === 'accessoryRectangular' ? 2 : 1;
  } else {
    const stack = widget.addStack();
    stack.layoutVertically();
    const slot = article.id.endsWith('-evening') ? 'EVENING' : 'MORNING';
    const source = article.source && article.source.name ? article.source.name : '';
    const label = add(stack, `${selected.date} · ${slot}${source ? ' · ' + source : ''}`, 9, true, '#405c4d');
    label.lineLimit = 1;
    stack.addSpacer(4);
    const title = add(stack, article.title, family === 'small' ? 13 : 14, true);
    title.lineLimit = family === 'small' ? 3 : 2;
    title.minimumScaleFactor = 0.85;
    stack.addSpacer(4);
    const body = add(stack, article.paragraph, 12, false);
    body.lineLimit = family === 'large' ? 0 : family === 'medium' ? 4 : 3;
    body.minimumScaleFactor = family === 'large' ? 0.8 : 1;
    if (family !== 'small') {
      stack.addSpacer(4);
      const footer = add(stack, 'Explore Examples →', 9, true, '#405c4d');
      footer.lineLimit = 1;
    }
  }
}
if (config.runsInWidget) { Script.setWidget(widget); Script.complete(); }
else { await widget.presentLarge(); Script.complete(); }
