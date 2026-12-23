import sys,glob,re,os
from PIL import Image,ImageDraw
d,c,o,w=sys.argv[1],int(sys.argv[2]),sys.argv[3],int(sys.argv[4])
f=glob.glob(d+'/f_*.jpg');f.sort(key=lambda p:float(re.search(r'f_([\d.]+)\.jpg',p).group(1)))
h=w*16//9;im=Image.new('RGB',(w*c,h*-(-len(f)//c)))
for i,p in enumerate(f):
    a=Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS);ImageDraw.Draw(a).text((6,4),re.search(r'f_([\d.]+)\.jpg',p).group(1),fill='yellow',stroke_width=2,stroke_fill='black',font_size=20);im.paste(a,(w*(i%c),h*(i//c)))
im.save(o,quality=86)
