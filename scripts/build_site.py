#!/usr/bin/env python3
"""Build static site from the last complete published edition; sample fallback before first success."""
import datetime,json,os,shutil,sys
from pathlib import Path
from zoneinfo import ZoneInfo
ROOT=Path(__file__).resolve().parent.parent
out=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'build'/'site'
if out.exists():shutil.rmtree(out)
out.mkdir(parents=True)
for name in ('index.html','app.js','style.css','status.html','status.js'):shutil.copy2(ROOT/name,out/name)
(out/'data').mkdir();shutil.copytree(ROOT/'assets',out/'assets')
shutil.copytree(ROOT/'widget',out/'widget')
today=datetime.date.fromisoformat(os.environ['BRIEF_SAMPLE_DATE']) if os.environ.get('BRIEF_SAMPLE_DATE') else datetime.datetime.now(ZoneInfo('Pacific/Auckland')).date()
root=ROOT/'published';editions=[]
if root.exists():
 for path in sorted(root.glob('????-??-??/edition.json'),reverse=True):
  edition=json.loads(path.read_text());articles=edition.get('articles',[])
  if len(articles)!=2 or {a.get('id') for a in articles}!={'morning','evening'}:raise ValueError('Invalid edition')
  if not all((path.parent/(f'{i}.png')).is_file() and (path.parent/(f'widget-{i}.png')).is_file() for i in ('morning','evening')):raise ValueError('Incomplete images')
  for a in articles:a['id']=edition['date']+'-'+a['id'];a['wallpaper']=f"published/{edition['date']}/{a['id'].rsplit('-',1)[-1]}.png"
  editions.append(edition)
if editions:
 shutil.copytree(root,out/'published')
 from wallpaper import render_widget
 for edition in editions:
  for article in edition['articles']:
   slot=article['id'].rsplit('-',1)[-1]
   article['widget_images']={}
   for family,point_size in {'small':[160,160],'medium':[340,160],'large':[340,360]}.items():
    path=f"published/{edition['date']}/widget-{slot}-{family}.png"
    (out/path).write_bytes(render_widget(article,family,edition['date'],slot))
    article['widget_images'][family]={'path':path,'size':point_size}
 (out/'data'/'briefs.json').write_text(json.dumps({'editions':editions},ensure_ascii=False))
 latest=editions[0];date=latest['date']
 for slot in ('morning','evening'):
  shutil.copy2(root/date/(slot+'.png'),out/f'wallpaper-{slot}.png')
  shutil.copy2(root/date/('widget-'+slot+'.png'),out/f'widget-{slot}.png')
 shutil.copy2(out/'wallpaper-morning.png',out/'wallpaper.png')
 (out/'data'/'widget.json').write_text(json.dumps({'editions':editions[:2],'sample_date':date,'mode':'real'},ensure_ascii=False))
 status={'mode':'real','last_generated_at':latest.get('generated_at'),'last_published_at':None,'automation_state':'발행 파일 수신됨; 실행 결과 별도 확인','last_error':None,'days':[{'date':e['date'],'count':len(e['articles']),'titles':[a['title'] for a in e['articles']],'sources':[a.get('source',{}).get('name') for a in e['articles']],'generated_at':e.get('generated_at')} for e in editions[:7]]}
 (out/'data'/'publication-status.json').write_text(json.dumps(status,ensure_ascii=False))
else:
 data=json.loads((ROOT/'data'/'briefs.json').read_text());(out/'data'/'briefs.json').write_text(json.dumps(data,ensure_ascii=False));articles=[(e['date'],a) for e in data['editions'] for a in e['articles']]
 if len(articles)!=3:raise ValueError('Expected three sample articles')
 index=today.toordinal()%len(articles);date,article=articles[index]
 for slot,offset in (('morning',0),('evening',1)):
  i=(index+offset)%len(articles);shutil.copy2(ROOT/'assets'/f'wallpaper-sample-{i+1}.png',out/f'wallpaper-{slot}.png');shutil.copy2(ROOT/'assets'/f'widget-sample-{i+1}.png',out/f'widget-{slot}.png')
 shutil.copy2(out/'wallpaper-morning.png',out/'wallpaper.png');shutil.copy2(out/'widget-morning.png',out/'widget.png')
 (out/'data'/'widget.json').write_text(json.dumps({'editions':[{'date':date,'articles':[article]}],'sample_date':today.isoformat()},ensure_ascii=False))
(out/'.nojekyll').touch();print('Built site with',len(editions),'real editions')
