#!/usr/bin/env python3
"""Build a strict allowlisted static sample site; never publish repo secrets."""
import datetime, json, os, shutil, sys
from zoneinfo import ZoneInfo
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
out=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'build'/'site'
if out.exists(): shutil.rmtree(out)
out.mkdir(parents=True)
for name in ('index.html','app.js','style.css','status.html','status.js'):
 shutil.copy2(ROOT/name,out/name)
(out/'data').mkdir()
shutil.copy2(ROOT/'data/briefs.json',out/'data'/'briefs.json')
shutil.copytree(ROOT/'assets',out/'assets')
today = datetime.date.fromisoformat(os.environ['BRIEF_SAMPLE_DATE']) if os.environ.get('BRIEF_SAMPLE_DATE') else datetime.datetime.now(ZoneInfo('Pacific/Auckland')).date()
data=json.loads((ROOT/'data'/'briefs.json').read_text())
articles=[(e['date'],a) for e in data['editions'] for a in e['articles']]
if len(articles)!=3: raise ValueError('Expected three sample articles')
index=today.toordinal()%len(articles)
date,article=articles[index]
shutil.copy2(ROOT/'assets'/f'wallpaper-sample-{index+1}.png',out/'wallpaper.png')
# Stable slots remain clearly marked SAMPLE until a verified real edition exists.
for slot, offset in (('morning', 0), ('evening', 1)):
 slot_index=(index+offset)%len(articles)
 shutil.copy2(ROOT/'assets'/f'wallpaper-sample-{slot_index+1}.png',out/f'wallpaper-{slot}.png')
shutil.copy2(ROOT/'assets'/f'widget-sample-{index+1}.png',out/'widget.png')
(out/'data'/'widget.json').write_text(json.dumps({'editions':[{'date':date,'articles':[article]}],'sample_date':today.isoformat()},ensure_ascii=False))
(out/'.nojekyll').touch()
assert len(json.loads((out/'data'/'briefs.json').read_text())['editions'])>0
print('Built sample static site:',out)
