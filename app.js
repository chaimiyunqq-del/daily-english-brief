(() => {
  const $ = (selector) => document.querySelector(selector);
  const text = (tag, value, className) => { const el = document.createElement(tag); el.textContent = value; if (className) el.className = className; return el; };
  const nzToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const dateLabel = (date) => new Intl.DateTimeFormat('en-NZ', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
  function highlightedParagraph(content, vocabulary) {
    const p = document.createElement('p'); p.className = 'paragraph';
    const phrases = vocabulary.map(v => v.surface || v.phrase).filter(Boolean).sort((a,b) => b.length-a.length);
    const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = phrases.map(escapeRegex).join('|');
    if (!pattern) { p.textContent = content; return p; }
    const regex = new RegExp(`(?<![A-Za-z0-9_])(?:${pattern})(?![A-Za-z0-9_])`, 'gi'); let end = 0; let match;
    while ((match = regex.exec(content))) { p.append(document.createTextNode(content.slice(end, match.index))); p.append(text('mark', match[0])); end = match.index + match[0].length; }
    p.append(document.createTextNode(content.slice(end))); return p;
  }
  async function copyParagraph(value, button) {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(value);
      else { const area = document.createElement('textarea'); area.value = value; area.style.position = 'fixed'; area.style.opacity = '0'; document.body.append(area); area.select(); const copied = document.execCommand('copy'); area.remove(); if (!copied) throw new Error('copy failed'); }
      button.textContent = '복사 완료'; setTimeout(() => { button.textContent = '영어 문단 복사'; }, 2000);
    } catch { button.textContent = '복사 실패 · 직접 선택해 주세요'; }
  }
  function articleCard(article, date, index) {
    const card = document.createElement('article'); card.className = 'article'; card.id = article.id;
    const top = document.createElement('div'); top.className = 'article-top'; top.append(text('span', String(index + 1).padStart(2, '0'), 'article-number'), text('span', article.category));
    card.append(top, text('h3', article.title), text('div', `${dateLabel(date)}  /  ${article.source ? '원문 발췌 · AI 번역' : 'SAMPLE'}`, 'article-meta'), highlightedParagraph(article.paragraph, article.vocabulary));
    const actions = document.createElement('div'); actions.className = 'article-actions';
    const copy = text('button', '영어 문단 복사', 'action'); copy.type = 'button'; copy.addEventListener('click', () => copyParagraph(article.paragraph, copy));
    const toggle = text('button', '한국어 해석 보기', 'action'); toggle.type = 'button'; toggle.setAttribute('aria-expanded','false');
    const translation = document.createElement('div'); translation.className = 'translation'; translation.hidden = true; translation.id = `translation-${article.id}`; translation.append(text('p', article.translation));
    toggle.setAttribute('aria-controls',translation.id); toggle.addEventListener('click', () => { translation.hidden = !translation.hidden; toggle.setAttribute('aria-expanded', String(!translation.hidden)); toggle.textContent = translation.hidden ? '한국어 해석 보기' : '한국어 해석 숨기기'; });
    actions.append(copy,toggle); card.append(actions, translation, text('div','WORDS & EXPRESSIONS','section-label'));
    const vocab = document.createElement('div'); vocab.className = 'vocab'; [...article.vocabulary].sort((a,b) => article.paragraph.toLowerCase().indexOf((a.surface || a.phrase).toLowerCase()) - article.paragraph.toLowerCase().indexOf((b.surface || b.phrase).toLowerCase())).forEach(item => { const row = document.createElement('div'); row.append(text('strong',item.phrase),text('span',item.meaning)); vocab.append(row); }); card.append(vocab);
    const examples = document.createElement('section'); examples.className = 'examples'; examples.id = `examples-${article.id}`;
    examples.append(text('div', 'MORE EXAMPLES', 'section-label'));
    let available = 0;
    for (const item of article.vocabulary) {
      const rows = Array.isArray(item.examples) ? item.examples.filter(e => e && typeof e.english === 'string' && typeof e.translation === 'string') : [];
      if (!rows.length) continue;
      available++;
      const details = document.createElement('details'); details.className = 'example-group';
      details.append(text('summary', `${item.phrase} · ${item.meaning}`));
      for (const example of rows) {
        const entry = document.createElement('div'); entry.className = 'example-entry';
        const en = highlightedParagraph(example.english, [item]); en.className = 'example-english';
        entry.append(en, text('p', example.translation, 'example-korean')); details.append(entry);
      }
      examples.append(details);
    }
    if (!available) examples.append(text('p', '응용 예문을 준비 중입니다.', 'example-korean'));
    card.append(examples);
    const source = text('p', article.source ? `원문 발췌 · 출처: ${article.source.name} · 원문 제목: ${article.source.original_headline || article.title} · 발행: ${article.source.published} · 번역 생성: ${article.generated_at || '확인되지 않음'} ` : '가상 학습 예시 · 실제 기사와 출처가 없습니다.', 'source');
    if (article.source) { try { const url = new URL(article.source.url); if (url.protocol === 'https:') { const link = text('a','원문 기사 보기 ↗'); link.href=url.href; link.target='_blank'; link.rel='noopener noreferrer'; source.append(link); } } catch (_) {} }
    if (article.wallpaper) { const link = text('a',' · 배경화면 PNG'); link.href=article.wallpaper; source.append(link); }
    card.append(source); return card;
  }
  async function init() {
    try {
      const response = await fetch(`data/briefs.json?t=${Date.now()}`, { cache: 'no-store' }); if (!response.ok) throw new Error('데이터를 불러오지 못했습니다.');
      const data = await response.json(); const editions = data.editions.sort((a,b) => b.date.localeCompare(a.date)); if (!editions.length) throw new Error('표시할 에디션이 없습니다.');
      const select = $('#date-select'); editions.forEach(edition => { const option = text('option', edition.date); option.value = edition.date; select.append(option); });
      const params = new URLSearchParams(location.search); const requested = params.get('date');
      const nzHour = () => Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Pacific/Auckland',hour:'2-digit',hourCycle:'h23'}).format(new Date()));
      const today = nzToday(); const todayEdition=editions.find(e=>e.date===today);
      const previous=editions.find(e=>e.date<today);
      const initial = editions.find(e => e.date === requested) || (nzHour()<7 && todayEdition && previous ? previous : todayEdition) || editions[0];
      let followingToday = !requested; let currentPhase = nzHour() < 7 ? 'night' : nzHour() < 17 ? 'morning' : 'evening';
      function render(date, updateUrl = false) {
        const edition = editions.find(e => e.date === date) || initial; select.value = edition.date;
        $('#edition-title').textContent = edition.date === nzToday() ? 'Today’s brief' : 'From the archive'; $('#edition-date').textContent = dateLabel(edition.date);
        const notice = $('#notice'); notice.hidden = edition.date === nzToday(); notice.textContent = '선택한 날짜의 에디션을 보여드립니다.';
        const list = $('#articles'); let articles = [...edition.articles];
        if (followingToday && articles.length === 2 && articles.every(a=>a.source) && (nzHour()>=17 || nzHour()<7)) articles.reverse();
        list.replaceChildren(...articles.map((a,i) => articleCard(a,edition.date,i)));
        const image=$('#wallpaper-preview-image'), link=$('#wallpaper-preview-link'); if (image && link && articles[0]?.wallpaper) { image.src=articles[0].wallpaper; link.href=articles[0].wallpaper; }
        if (updateUrl) { const url = new URL(location.href); url.searchParams.set('date',edition.date); url.hash = ''; history.replaceState(null,'',url); }
      }
      select.addEventListener('change', () => { followingToday=false; render(select.value,true); }); render(initial.date);
      setInterval(() => { if (!followingToday) return; const phase=nzHour()<7?'night':nzHour()<17?'morning':'evening'; if (phase!==currentPhase) { currentPhase=phase; const d=nzToday(); const selected=(phase==='night' ? editions.find(e=>e.date<d) : editions.find(e=>e.date===d)) || editions[0]; render(selected.date); } },30000);
      if (location.hash) requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
    } catch(error) { $('#articles').textContent = '콘텐츠를 불러오지 못했습니다. 로컬 서버를 실행했는지 확인한 후 다시 시도해 주세요.'; console.error(error); }
  }
  init();
})();
