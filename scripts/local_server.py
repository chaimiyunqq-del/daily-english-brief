#!/usr/bin/env python3
"""Local test server. Wallpaper rotates by NZ calendar day; ?sample=1..3 overrides."""
import datetime, hashlib, json, os, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from zoneinfo import ZoneInfo
from wallpaper import render
ROOT=Path(__file__).resolve().parent.parent
os.chdir(ROOT)
class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        u=urlsplit(self.path)
        if u.path != '/wallpaper.png': return super().do_GET()
        try:
            data=json.loads((ROOT/'data/briefs.json').read_text())
            articles=[a for e in data['editions'] for a in e['articles']]
            if not articles: raise ValueError('No articles')
            q=parse_qs(u.query); raw=q.get('sample',[None])[0]
            if raw is not None:
                if not raw.isdigit() or not 1<=int(raw)<=len(articles):
                    self.send_error(400,'Invalid sample number'); return
                index=int(raw)-1
            else: index=datetime.datetime.now(ZoneInfo('Pacific/Auckland')).date().toordinal()%len(articles)
            image=render(articles[index]); tag=hashlib.sha256(image).hexdigest()
            self.send_response(200); self.send_header('Content-Type','image/png'); self.send_header('Content-Length',str(len(image)))
            self.send_header('Cache-Control','no-store, no-cache, must-revalidate, max-age=0'); self.send_header('Pragma','no-cache'); self.send_header('ETag','"'+tag+'"'); self.end_headers(); self.wfile.write(image)
        except (ValueError,KeyError,TypeError) as exc: self.send_error(500,str(exc))
if __name__=='__main__':
    port=int(sys.argv[1]) if len(sys.argv)>1 else 8000
    ThreadingHTTPServer(('0.0.0.0',port),Handler).serve_forever()
