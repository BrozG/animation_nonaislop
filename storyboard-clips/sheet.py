import sys,glob,os
from PIL import Image,ImageDraw
d,out,cols,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);want=[int(x) for x in sys.argv[5].split(',')]
h=w*9//16;S=Image.new('RGB',(cols*w,-(-len(want)//cols)*h))
for i,f in enumerate(want):
    im=Image.open(f'{d}/f{f:03d}.png').convert('RGB').resize((w,h),Image.LANCZOS);ImageDraw.Draw(im).text((6,4),str(f),fill='white',stroke_width=2,stroke_fill='black');S.paste(im,(i%cols*w,i//cols*h))
S.save(out,quality=90)
