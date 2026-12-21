import json, os, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import pipeline

class PipelineTest(unittest.TestCase):
 def setUp(self):
  data=json.loads((pipeline.ROOT/'data/briefs.json').read_text()); a=data['editions'][0]['articles'][0]
  self.candidates=[{'id':str(i),'title':['Diplomats negotiate international accord','Central bank changes policy interest','Researchers discover unusual stellar object','Football team wins continental tournament','Museum unveils new cultural exhibition'][i],'description':'Evidence','source':'Test','category':'SOCIETY','url':f'https://example.org/{i}','published':'2026-12-21T00:00:00+00:00'} for i in range(5)]
  self.draft={'articles':[{'source_id':str(i),'title':a['title'],'paragraph':a['paragraph'],'translation':a['translation'],'vocabulary':a['vocabulary']} for i in range(5)]}
 def test_validate_and_stage(self):
  articles=pipeline.validate(self.draft,self.candidates,'2026-12-21')
  with tempfile.TemporaryDirectory() as d:
   pipeline.stage(articles,'2026-12-21',d)
   self.assertEqual(len(list((Path(d)/'wallpapers'/'2026-12-21').glob('*.png'))),5)
   self.assertTrue((Path(d)/'wallpaper.png').exists())
   self.assertEqual(json.loads((Path(d)/'data'/'briefs.json').read_text())['editions'][0]['articles'][0]['source']['url'],'https://example.org/0')
 def test_untrusted_source_and_short_paragraph_rejected(self):
  self.draft['articles'][0]['source_id']='invented'
  with self.assertRaises(ValueError): pipeline.validate(self.draft,self.candidates,'2026-12-21')
  self.draft['articles'][0]['source_id']='0';self.draft['articles'][0]['paragraph']='Short.'
  with self.assertRaises(ValueError): pipeline.validate(self.draft,self.candidates,'2026-12-21')
 def test_deduplicate(self):
  duplicate=dict(self.candidates[0],id='x'); self.assertEqual(len(pipeline.deduplicate(self.candidates+[duplicate])),5)
if __name__=='__main__': unittest.main()
