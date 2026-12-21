import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, binary_erosion
N=64
def H(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
# rampas: [profundo, sombra, base, luz, brillo]
R=dict(
 skin=[H('#2b1610'),H('#5a3022'),H('#8a5234'),H('#b06f47'),H('#cf8f62')],
 hair=[H('#050309'),H('#120e1c'),H('#1f1a30'),H('#34304c'),H('#4a4666')],
 hood=[H('#07060c'),H('#16132200'.replace('00','')),H('#26223a'),H('#3a3552'),H('#8a5634')],
 vest=[H('#14131c'),H('#22212d'),H('#34333f'),H('#4a4956'),H('#62616f')],
 pant=[H('#0f0e18'),H('#1e1e2e'),H('#2f2f44'),H('#45455e'),H('#5e5e7a')],
 red =[H('#340a12'),H('#6c1322'),H('#b3262e'),H('#d83e3c'),H('#ee6a52')],
 shoe=[H('#2a2740'),H('#6f6b88'),H('#b4b1c8'),H('#e6e4f0'),H('#ffffff')],
 silv=[H('#4a4860'),H('#8a88a0'),H('#c4c2d4'),H('#f0eef8'),H('#ffffff')],
 bead=[H('#6a6680'),H('#a8a4ba'),H('#e8e6f0'),H('#ffffff'),H('#ffffff')],
)
OUT=H('#0c0916')
class Spr:
    def __init__(s): s.a=np.zeros((N,N,4),np.uint8); s.fg=np.zeros((N,N),bool)
    def px(s,x,y,c):
        if 0<=x<N and 0<=y<N: s.a[y,x]=(*c,255); s.fg[y,x]=True
    def rect(s,x0,y0,x1,y1,c):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1): s.px(x,y,c)
    def img(s): return Image.fromarray(s.a,'RGBA')
def M(pts=None,rects=None,ells=None):
    im=Image.new('L',(N,N),0); d=ImageDraw.Draw(im)
    if pts:
        for p in (pts if isinstance(pts[0][0],(list,tuple)) else [pts]): d.polygon([tuple(q) for q in p],fill=1)
    for r in rects or []: d.rectangle(r,fill=1)
    for e in ells or []: d.ellipse(e,fill=1)
    return np.array(im,bool)
def sh(m,dx,dy):
    o=np.zeros_like(m); 
    ys=slice(max(dy,0),N+min(dy,0)); yd=slice(max(-dy,0),N+min(-dy,0))
    xs=slice(max(dx,0),N+min(dx,0)); xd=slice(max(-dx,0),N+min(-dx,0))
    o[ys,xs]=m[yd,xd]; return o   # desplaza m hacia (dx,dy)
CROSS=np.array([[0,1,0],[1,1,1],[0,1,0]],bool)
def part(S,m,ramp,outline=OUT,hi=1,lo=2,rim=None):
    """Pinta una pieza: contorno, base, luz arriba-izq, sombra abajo-der."""
    if outline is not None:
        o=binary_dilation(m,CROSS)&~m
        for y,x in zip(*np.nonzero(o)): S.px(x,y,outline)
    for y,x in zip(*np.nonzero(m)): S.px(x,y,ramp[2])
    if lo:
        d=m&~binary_erosion(m,np.ones((1,1+0),bool)) 
        low=m&(~sh(m,0,-lo)|~sh(m,-lo,0)) if False else None
        # sombra: píxeles cuyo vecino inferior (hasta lo) o derecho queda fuera
        inner=m.copy()
        sd=m&~sh(m,0,-1) | m&~sh(m,-1,0)       # borde inf/der
        sd2=m&(~sh(m,0,-2)|~sh(m,-2,0))
        for y,x in zip(*np.nonzero(sd2)): S.px(x,y,ramp[1])
        for y,x in zip(*np.nonzero(sd&(~sh(m,0,-1))&False)): pass
    if hi:
        up=m&(~sh(m,0,1)|~sh(m,1,0))           # borde sup/izq
        for y,x in zip(*np.nonzero(up)): S.px(x,y,ramp[3])
    return m
def dots(S,pts,c):
    for x,y in pts: S.px(x,y,c)
def line(S,x0,y0,x1,y1,c):
    n=max(abs(x1-x0),abs(y1-y0),1)
    for i in range(n+1): S.px(round(x0+(x1-x0)*i/n),round(y0+(y1-y0)*i/n),c)
def sheet(imgs,path,k=6,cols=None,bg=(120,112,122)):
    cols=cols or len(imgs); rows=(len(imgs)+cols-1)//cols
    W=Image.new('RGB',(cols*N*k,rows*N*k),bg)
    for i,im in enumerate(imgs):
        W.paste(im.resize((N*k,N*k),Image.NEAREST),((i%cols)*N*k,(i//cols)*N*k),im.resize((N*k,N*k),Image.NEAREST))
    W.save(path)
