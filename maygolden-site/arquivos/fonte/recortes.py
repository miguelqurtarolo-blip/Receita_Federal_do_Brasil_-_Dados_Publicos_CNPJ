import sys
from PIL import Image, ImageEnhance
R='/tmp/mgc/raw/'; G='/tmp/mgc/g/'; OUT='/tmp/mgc/site/arquivos/fonte/bruto/'
def box(im, ratio, cx, cy, wf=1.0, ymax=None):
    W,H=im.size
    if ymax: H2=ymax
    else: H2=H
    w=W*wf; h=w/ratio
    if h>H2: h=H2; w=h*ratio
    x=cx*W-w/2; y=cy*H-h/2
    x=max(0,min(W-w,x)); y=max(0,min(H2-h,y))
    return im.crop((int(x),int(y),int(x+w),int(y+h)))
J=[ # name, src, ratio, cx, cy, wf, ymax(px, for reel)
 ('hero-dia', G+'r89.png', 10/9, .5, .95, 1, 860),
 ('razoes-1', R+'DglOVMcEo8C_1.jpg', 2, .5, .55, 1, None),
 ('razoes-2', G+'r33.png', 2, .5, .45, 1, 860),
 ('razoes-3', G+'r19.png', 2, .5, .45, 1, 860),
 ('citacao', R+'DgV011PlCsV_2.jpg', 4/3, .5, .45, 1, None),
 ('aerea', G+'r26.png', 8/7, .5, .3, 1, 860),
 ('tipo-1', R+'DgV011PlCsV_1.jpg', 3/4, .5, .5, 1, None),
 ('tipo-2', G+'r76.png', 3/4, .7, .35, .9, 860),
 ('tipo-3', G+'r30.png', 3/4, .5, .35, .9, 860),
 ('tipo-4', G+'r11.png', 3/4, .5, .35, .9, 860),
 ('comod-1', G+'r69.png', 16/9, .5, .45, 1, 860),
 ('comod-2', G+'r30.png', 16/9, .5, .95, 1, 860),
 ('comod-3', G+'r44.png', 16/9, .5, .35, 1, 860),
 ('comod-4', G+'r80.png', 16/9, .5, .45, 1, 860),
 ('comod-5', G+'r98.png', 16/9, .5, .45, 1, 860),
 ('interior-1', R+'DgVd9jDlJsq_2.jpg', 4/5, .5, .5, 1, None),
 ('terraco', R+'Dgdw12yFMVl_1.jpg', 3/4, .5, .5, 1, None),
 ('galeria-1', G+'r104.png', 16/9, .5, .45, 1, 860),
 ('galeria-2', G+'r72.png', 16/9, .5, .45, 1, 860),
 ('galeria-3', G+'r66.png', 16/9, .5, .38, 1, 860),
 ('galeria-4', G+'r49.png', 16/9, .5, .4, 1, 860),
 ('arquitetura', R+'DglOVMcEo8C_2.jpg', 16/10, .5, .40, 1, None),
 ('cta', R+'DgV011PlCsV_1.jpg', 16/9, .5, .36, 1, None),
]
for n,src,ratio,cx,cy,wf,ym in J:
    im=Image.open(src).convert('RGB')
    if ym and im.size[1]==1280: pass
    c=box(im,ratio,cx,cy,wf,ym)
    if c.size[0]<1440 and n in('hero-dia','aerea','citacao','cta','arquitetura') or n.startswith('comod') or n.startswith('galeria'):
        if c.size[0]<1440:
            c=c.resize((1440,round(1440/ratio)),Image.LANCZOS)
    c.save(OUT+n+'.png'); print(n,c.size)
