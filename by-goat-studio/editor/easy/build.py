"""editor/director-easy.html = src.html + the eight original stamps + the new poses. Original editor is only read."""
import json,pathlib
here=pathlib.Path(__file__).parent
o=(here/'../director.html').read_text(encoding='utf8')
i=o.index('const stamps=')+13;old,_=json.JSONDecoder().raw_decode(o[i:])
new=json.loads((here/'stamps.json').read_text(encoding='utf8'))
html=(here/'src.html').read_text(encoding='utf8').replace('/*STAMPS*/',json.dumps(old+new,separators=(',',':')))
(here/'../director-easy.html').write_bytes(html.encode('utf8'));print(len(old),'+',len(new),'poses',len(html)//1000,'KB')
