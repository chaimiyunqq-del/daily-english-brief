import json,sys,tempfile,unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import daily_news
from wallpaper import render
class DailyTest(unittest.TestCase):
 def test_excerpts_preserve_and_drop_short(self):
  ps=['caption','This is a complete source paragraph with enough words to provide a clear news story for readers without inventing new factual claims or modifying the source sentence at all. It also includes a second complete sentence with several additional words to ensure that the full excerpt meets the required minimum length for this test without changing the original passage.']
  self.assertEqual(daily_news.excerpt(ps),ps[1])
 def test_enrich_filters_nonmatching_phrases_without_rewriting(self):
  p='A carefully designed approach can bring about improvements and open new opportunities for researchers working together across multiple disciplines.'
  a=[{'id':'morning','paragraph':p},{'id':'evening','paragraph':p}]
  response={'candidates':[{'content':{'parts':[{'text':json.dumps({'articles':[{'id':x,'translation':'번역','vocabulary':[{'surface':'bring about','meaning':'가져오다'},{'surface':'missing words','meaning':'없음'}]} for x in ('morning','evening')]})}]}}]}
  with patch.dict('os.environ',{'GEMINI_API_KEY':'test-key'}),patch.object(daily_news,'fetch',return_value=json.dumps(response).encode()):
   out=daily_news.enrich(a)
  self.assertEqual(out[0]['paragraph'],p);self.assertEqual([v['phrase'] for v in out[0]['vocabulary']],['bring about'])
 def test_falls_back_to_a_second_distinct_source(self):
  first={'id':'morning','source':{'url':'https://nasa.gov/first'}}
  second={'id':'morning','source':{'url':'https://nasa.gov/second'}}
  with tempfile.TemporaryDirectory() as tmp, patch.object(daily_news,'ROOT',Path(tmp)), patch.object(daily_news,'nasa',side_effect=[first,second]), patch.object(daily_news,'usgs',side_effect=ValueError('No event')), patch.object(daily_news,'enrich',side_effect=lambda x:x), patch.object(daily_news,'render',return_value=b'png'):
   out=Path(tmp)/'output'; daily_news.run(out)
   edition=json.loads((out/'edition.json').read_text())
   self.assertEqual([a['id'] for a in edition['articles']],['morning','evening'])
   self.assertNotEqual(edition['articles'][0]['source']['url'],edition['articles'][1]['source']['url'])
 def test_empty_chunks_and_widget_render(self):
  a={'title':'Example title','paragraph':'A complete sentence that has enough words for a small rendering check.','vocabulary':[], 'source':{'name':'Example','published':'2026-12-21'}}
  self.assertTrue(render(a).startswith(b'\x89PNG'));self.assertTrue(render(a,widget=True).startswith(b'\x89PNG'))
if __name__=='__main__':unittest.main()
