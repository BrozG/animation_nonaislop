"""Register supplied or explicitly approved sheets from an editable skill checkout."""
import argparse, json, os, re, shutil, struct, tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
catalog=root/'assets/rigs/catalog.json'
index=root/'references/part_atlas_index.md'
def replace(path,data):
 with tempfile.NamedTemporaryFile('w',encoding='utf8',dir=path.parent,delete=False) as f:f.write(data)
 os.replace(f.name,path)
def check(sheets):
 keys=set()
 lines=['# Part atlas index','','IDs are printed cell numbers in row-major order. The path above each block applies to all its entries. BUM aliases HIPS, HOOVES aliases FEET. Never use pending rows.','', 'Broz uses assets/rigs/broz/ and assets/rigs/broz/outfits/. Goat uses assets/rigs/goat/. Supporting cast use assets/rigs/side_characters/<name>/.','']
 for s in sheets:
  p=root/s['path']
  assert p.resolve().is_relative_to(root/'assets/rigs') and len(s['labels'])==len(s['categories'])==s['cols']*s['rows'] and 0<s['cut']<=1 and s['start']>=1
  if not s.get('pending'):
   with p.open('rb') as f: header=f.read(24)
   assert header[:8]==b'\x89PNG\r\n\x1a\n' and min(struct.unpack('>II',header[16:]))>=max(s['rows'],s['cols'])
  lines += ['## '+s['actor'].title()+' · '+p.stem, '', '`'+s['path']+'`'+(' **PENDING APPROVAL**' if s.get('pending') else ''),'']
  for i,(cat,label) in enumerate(zip(s['categories'],s['labels']),s['start']):
   key=s['actor'].upper()+'_'+cat+' #'+str(i)
   if key in keys or not label.strip():raise ValueError(key)
   keys.add(key);lines.append('- '+key+' '+label)
  lines.append('')
 return '\n'.join(lines)
def main():
 a=argparse.ArgumentParser()
 a.add_argument('spec',nargs='?',help='JSON sheet record plus source, or --activate')
 a.add_argument('--activate',type=Path,help='approved pending sheet matching the listed filename')
 a.add_argument('--check',action='store_true')
 args=a.parse_args();sheets=json.loads(catalog.read_text());src=None
 if args.activate:
  src=args.activate
  s,=[s for s in sheets if s.get('pending') and Path(s['path']).name==src.name];s['pending']=False
 elif args.spec:
  s=json.loads(Path(args.spec).read_text());src=Path(s.pop('source'))
  actor=s['actor'];assert re.fullmatch('[a-z][a-z0-9_]*',actor)
  folder=actor if actor in ['broz','goat'] else 'side_characters/'+actor
  if s.pop('outfit',False):folder+='/outfits'
  assert src.suffix.lower()=='.png' and re.fullmatch('[a-zA-Z0-9_.-]+',src.name)
  s['path']='assets/rigs/'+folder+'/'+src.name
  s['categories']=[c.upper() for c in s['categories']]
  s.setdefault('start',1+max([i for t in sheets if t['actor']==actor for i,c in enumerate(t['categories'],t['start']) if c in s['categories']],default=0))
  s['pending']=False;sheets.append(s)
 if args.check:
  assert not src and index.read_text()==check(sheets);print('Index verified');return
 if src:
  dest=root/s['path'];dest.parent.mkdir(parents=True,exist_ok=True)
  if dest.exists() and not src.samefile(dest):raise FileExistsError(dest)
  if any(t is not s and t['path']==s['path'] for t in sheets):raise ValueError('Use a unique sheet name')
  if not dest.exists():shutil.copyfile(src,dest)
  print(s['path'],s['start'],s['start']+len(s['labels'])-1)
 md=check(sheets);replace(catalog,json.dumps(sheets,indent=2));replace(index,md)
 print('Updated',catalog,index)
if __name__=='__main__':main()
