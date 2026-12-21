#!/usr/bin/env python3
"""Generate an iPhone 17 Pro sample wallpaper; fails rather than clipping text."""
import io, re, os
from PIL import Image, ImageDraw, ImageFont

W,H=1206,2622
LEFT,RIGHT=125,1081  # 10.36% per side
TOP,BOTTOM=780,2230  # estimated clear areas, requires on-device validation
REG=os.environ.get('BRIEF_FONT_REGULAR','/System/Library/Fonts/Supplemental/Arial.ttf')
BOLD=os.environ.get('BRIEF_FONT_BOLD','/System/Library/Fonts/Supplemental/Arial Bold.ttf')
KO=os.environ.get('BRIEF_FONT_KOREAN','/System/Library/Fonts/AppleSDGothicNeo.ttc')
INK='#252923'; GREEN='#405c4d'; SAGE='#D5E4C9'
def f(path,size): return ImageFont.truetype(path,size)
def render(article, widget=False):
    image=Image.new('RGB',(W,H),'#f5f3ed'); d=ImageDraw.Draw(image)
    paragraph=article['paragraph']; entries=article['vocabulary']; spans=[]
    for item in entries:
        surface=item.get('surface',item['phrase']); matches=list(re.finditer(r'(?<!\w)'+re.escape(surface)+r'(?!\w)',paragraph,re.I))
        if len(matches)!=1: raise ValueError('Expression must match once: '+surface)
        spans.append((matches[0].start(),matches[0].end(),item))
    spans.sort(key=lambda x:x[0])
    if any(spans[i][1]>spans[i+1][0] for i in range(len(spans)-1)): raise ValueError('Overlapping expressions')
    def wrap_plain(text,font):
        lines=[]; current=''
        for word in text.split():
            candidate=(current+' '+word).strip()
            if d.textlength(candidate,font=font)>RIGHT-LEFT:
                if not current: raise ValueError('Word too wide')
                lines.append(current); current=word
            else: current=candidate
        if current: lines.append(current)
        return lines
    def layout(size, list_count):
        normal=f(REG,size); strong=f(BOLD,size); title=f(BOLD,42); small=f(BOLD,23); en=f(BOLD,26); ko=f(KO,24)
        title_lines=wrap_plain(article['title'],title)
        if len(title_lines)>2: return None
        rows=[]; row=[]; x=LEFT
        for m in re.finditer(r'\S+\s*',paragraph):
            token=m.group().rstrip(); space=m.group()[len(token):]
            cuts=sorted({0,len(token)} | {v-m.start() for a,b,_ in spans for v in (a,b) if m.start()<v<m.start()+len(token)})
            parts=[(token[i:j],any(a<=m.start()+i<b for a,b,_ in spans)) for i,j in zip(cuts,cuts[1:])]
            width=sum(d.textlength(t,font=strong if marked else normal) for t,marked in parts)
            if width>RIGHT-LEFT: return None
            if x+width>RIGHT: rows.append(row); row=[]; x=LEFT
            for text,marked in parts:
                ft=strong if marked else normal; w=d.textlength(text,font=ft); row.append((x,text,marked,w)); x+=w
            x+=d.textlength(space,font=normal)
        if row: rows.append(row)
        lh=round(size*1.42); y=TOP+34+len(title_lines)*52+25+len(rows)*lh+25
        listrows=[]
        for _,_,item in spans[:list_count]:
            eng=wrap_plain(item['phrase'],en); korean=wrap_plain(item['meaning'],ko)
            listrows.append((eng,korean)); y+=len(eng)*32+len(korean)*30+10
        return (normal,strong,title,small,en,ko,title_lines,rows,lh,listrows,y) if y<=BOTTOM else None
    chosen=None
    # Preserve the paragraph, shrink first, then reduce optional expression entries.
    for count in range(min(8,len(spans)),-1,-1):
        for size in range(35,21,-1):
            chosen=layout(size,count)
            if chosen: break
        if chosen: break
    if not chosen: raise ValueError('Article cannot fit safely')
    normal,strong,title,small,en,ko,titles,rows,lh,listrows,end=chosen
    y=TOP; d.text((LEFT,y),'DAILY ENGLISH BRIEF  /  '+('SAMPLE' if article.get('sample', False) else 'SOURCE EXCERPT'),font=small,fill=GREEN); y+=34
    for t in titles: d.text((LEFT,y),t,font=title,fill=INK); y+=52
    y+=10; d.line((LEFT,y,RIGHT,y),fill='#a8b2a3',width=2); y+=15
    for row in rows:
        for x,text,marked,width in row:
            ft=strong if marked else normal
            if marked: d.rectangle((int(x),y+4,int(x+width),y+lh-5),fill=SAGE)
            d.text((x,y),text,font=ft,fill=INK)
        y+=lh
    if widget:
        box=image.crop((LEFT-20,TOP-20,RIGHT+20,y+10))
        box.thumbnail((1000,1000),Image.Resampling.LANCZOS)
        canvas=Image.new('RGB',(1024,1024),'#f5f3ed')
        canvas.paste(box,((1024-box.width)//2,12))
        out=io.BytesIO();canvas.save(out,format='PNG');return out.getvalue()
    y+=12
    if listrows:
        d.text((LEFT,y),'WORDS & EXPRESSIONS',font=small,fill=GREEN); y+=32
    for (eng,korean) in listrows:
        for t in eng: d.text((LEFT,y),t,font=en,fill=INK); y+=32
        for t in korean: d.text((LEFT,y),t,font=ko,fill='#4a554c'); y+=30
        y+=10
    assert y<=BOTTOM
    source=article.get('source') or {}
    if source.get('name') and source.get('published'):
        label='Source: '+source['name']+'  ·  Published: '+source['published'][:10]
        sourcefont=f(KO,21)
        if d.textlength(label,font=sourcefont)>RIGHT-LEFT: raise ValueError('Source line too long')
        d.text((LEFT,2270),label,font=sourcefont,fill=GREEN)
    out=io.BytesIO(); image.save(out,format='PNG'); return out.getvalue()
