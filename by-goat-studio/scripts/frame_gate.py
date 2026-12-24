"""Review a complete zero-based sequence of final, opaque PNG/JPEG composites."""
import argparse, csv, hashlib, io, re, shutil, tempfile
from pathlib import Path
from PIL import Image, ImageOps

scores = ('thumbnail', 'light', 'color', 'shadows', 'depth')
fields = ('frame','file','sha256','loud_hint_pct',*scores,'evidence','color_reason')
def require(condition, message):
    if not condition:
        raise SystemExit('BLOCKED — '+message)

def inventory(folder, count):
    files = {}
    for path in folder.iterdir():
        if path.suffix.lower() not in ('.png','.jpg','.jpeg'):
            continue
        number = re.search(r'(\d+)$',path.stem)
        require(number and path.is_file(), 'unrecognized frame '+path.name)
        i = int(number[1])
        require(i not in files, 'duplicate index '+str(i))
        files[i] = path
    require(count>0 and sorted(files)==list(range(count)), 'expected exactly frames 0 through '+str(count-1))
    return [files[i] for i in range(count)]

def prepare(paths, folder):
    require(not folder.exists(),'use a fresh review directory')
    folder.mkdir(parents=True)
    dims=None
    with (folder/'review.csv').open('w',newline='',encoding='utf8') as stream:
        writer=csv.DictWriter(stream,fieldnames=fields)
        writer.writeheader()
        for i,path in enumerate(paths):
            data=path.read_bytes()
            with Image.open(io.BytesIO(data)) as im:
                require(im.mode in ('RGB','L') or im.convert('RGBA').getchannel('A').getextrema()==(255,255),'composite alpha before review')
                require(getattr(im,'n_frames',1)==1 and im.getexif().get(274,1)==1,'flatten and orient inputs')
                dims=dims or im.size
                require(im.size==dims,'inconsistent dimensions')
                rgb=im.convert('RGB')
            thumb=ImageOps.contain(rgb,(160,160),Image.Resampling.LANCZOS)
            thumb.save(folder/f'{i:06d}.png')
            ImageOps.grayscale(thumb).save(folder/f'{i:06d}-gray.png')
            # Diagnostic only. Saturation and value cannot establish visual intent.
            _,s,v=rgb.convert('HSV').split()
            mask=Image.composite(s.point(lambda x:255 if x>=179 else 0),Image.new('L',rgb.size),v.point(lambda x:255 if x>=166 else 0))
            pct=100*mask.histogram()[255]/(rgb.width*rgb.height)
            ImageOps.contain(mask,(160,160),Image.Resampling.BOX).save(folder/f'{i:06d}-color.png')
            writer.writerow(dict(frame=i,file=path.name,sha256=hashlib.sha256(data).hexdigest(),loud_hint_pct=f'{pct:.4f}'))
    print('PENDING',len(paths),'frames. Inspect and score review.csv.')

def check(paths,folder,out):
    require(not out.exists(),'choose a fresh approved directory')
    with (folder/'review.csv').open(newline='',encoding='utf-8-sig') as f:
        reader=csv.DictReader(f)
        require(reader.fieldnames==list(fields),'unexpected review header')
        rows=list(reader)
    require(len(rows)==len(paths),'review coverage mismatch')
    errors=[]
    for i,(path,row) in enumerate(zip(paths,rows)):
        bad=[k for k in scores if row.get(k) not in ('4','5')]
        if row['frame']!=str(i) or row['file']!=path.name or None in row:
            bad.append('identity')
        if not (row['evidence'] or '').strip():
            bad.append('evidence')
        if not (10<=float(row['loud_hint_pct'])<=15) and not (row['color_reason'] or '').strip():
            bad.append('color_reason')
        if hashlib.sha256(path.read_bytes()).hexdigest()!=row['sha256']:
            bad.append('changed')
        if bad:
            errors.append(f'{i}: '+', '.join(bad))
    (folder/'failures.txt').write_text('\n'.join(errors),encoding='utf8')
    require(not errors,f'{len(errors)} frame(s). See failures.txt')
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        stage=Path(tmp)/'frames'
        stage.mkdir()
        for i,path in enumerate(paths):
            data=path.read_bytes()
            require(hashlib.sha256(data).hexdigest()==rows[i]['sha256'],'source changed during approval')
            (stage/path.name).write_bytes(data)
        stage.rename(out)
    print('PASS',len(paths),'frames; minimum category score',min(int(r[k]) for r in rows for k in scores))

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument('command',choices=['prepare','check'])
    a.add_argument('frames',type=Path)
    a.add_argument('review',type=Path)
    a.add_argument('--count',type=int,required=True)
    a.add_argument('--out',type=Path)
    args=a.parse_args()
    paths=inventory(args.frames,args.count)
    if args.command=='prepare':
        prepare(paths,args.review)
    else:
        require(args.out is not None,'missing --out')
        check(paths,args.review,args.out)
