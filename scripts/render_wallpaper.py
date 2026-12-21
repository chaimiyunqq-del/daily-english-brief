#!/usr/bin/env python3
"""Render the first fictional sample as a static lock-screen study wallpaper."""
import json, re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
article = json.loads((ROOT / 'data/briefs.json').read_text())['editions'][0]['articles'][0]
W,H=1170,2532
im=Image.new('RGB',(W,H),'#f5f3ed'); d=ImageDraw.Draw(im)
regular='/System/Library/Fonts/Supplemental/Arial.ttf'
bold='/System/Library/Fonts/Supplemental/Arial Bold.ttf'
korean='/System/Library/Fonts/AppleSDGothicNeo.ttc'
def font(path,size): return ImageFont.truetype(path,size)
ink='#252923'; green='#405c4d'; sage='#D5E4C9'
def line(x,y,text,f,color=ink): d.text((x,y),text,font=f,fill=color)
line(85,610,'DAILY ENGLISH BRIEF  /  SAMPLE',font(bold,27),green)
line(85,665,'A city makes room',font(bold,58))
line(85,732,'for a greener future',font(bold,58))
d.line((85,830,1085,830),fill='#9fa99b',width=2)
paragraph=article['paragraph']; entries=article['vocabulary']; spans=[]
for entry in entries:
    match=re.search(re.escape(entry.get('surface',entry['phrase'])),paragraph,re.I)
    if not match: raise ValueError(entry['phrase'])
    spans.append((match.start(),match.end()))
assert all(spans[i][1] <= spans[i+1][0] for i in range(len(spans)-1))
normal=font(regular,37); strong=font(bold,37); x=85; y=875; maxx=1085; lh=55
for match in re.finditer(r'\S+\s*',paragraph):
    token=match.group(); word=token.rstrip(); space=token[len(word):]
    cuts=sorted({0,len(word)} | {v-match.start() for a,b in spans for v in (a,b) if match.start()<v<match.start()+len(word)})
    parts=[(word[i:j],any(a <= match.start()+i < b for a,b in spans)) for i,j in zip(cuts,cuts[1:])]
    width=sum(d.textlength(part,font=strong if active else normal) for part,active in parts); sw=d.textlength(space,font=normal)
    if x+width>maxx: x=85; y+=lh
    for part,active in parts:
        f=strong if active else normal; w=d.textlength(part,font=f)
        if active: d.rounded_rectangle((int(x)-1,y+5,int(x+w)+1,y+47),radius=3,fill=sage)
        line(x,y,part,f); x+=w
    x+=sw
assert y+lh < 1770, 'Paragraph does not fit'
d.line((85,1775,1085,1775),fill='#9fa99b',width=2)
line(85,1810,'WORDS & EXPRESSIONS',font(bold,25),green)
y=1860
for entry in entries:
    line(85,y,entry['phrase'],font(bold,29)); line(85,y+36,entry['meaning'],font(korean,26),'#5b645a'); y+=85
assert y < H-70
line(85,2440,'FICTIONAL SAMPLE  ·  FOR ENGLISH PRACTICE',font(bold,21),green)
im.save(ROOT/'assets/sample-lockscreen.png')
print('saved', ROOT/'assets/sample-lockscreen.png', 'paragraph bottom',y)
# Widget image uses the same measured text and sample data; square matches a large widget.
widget=Image.new('RGB',(1050,1050),'#f5f3ed')
widget.paste(im.crop((60,590,1110,1510)),(0,20))
widget.save(ROOT/'assets/sample-widget.png')
