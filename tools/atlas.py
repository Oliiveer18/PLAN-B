import math, json
from kay import *; from kay_side import *
from PIL import Image
rows=[]; meta={}
MASK=False
def add(name,frames):
    pass
def add(name,frames):
    meta[name]=[len(rows),len(frames)]; rows.append(frames)
def cyc(n): return [2*math.pi*i/n for i in range(n)]
def walkF(th,amp=1,ex=None,back=False):
    return _walkF(th,amp,ex,back)
def _walkF(th,amp=1,ex=None,back=False):
    s=math.sin(th); lf=round(3*amp*max(0,math.sin(th))); rf=round(3*amp*max(0,-math.sin(th)))
    return front(dict(mask=MASK,back=back,lf=lf,rf=rf,la=round(2*amp*s),ra=-round(2*amp*s),bob=-1 if (lf or rf) else 0,fl=round(math.sin(th*2)),ex=ex or {}))
def walkS(th,amp=1.0,lean=0,ex=None):
    A=7*amp; xn=round(A*math.sin(th)); xf=-xn
    ln=round(3*amp*max(0,math.cos(th))); lf=round(3*amp*max(0,-math.cos(th)))
    bob=round(abs(math.sin(th))*(1+amp*.5))-1
    return side(dict(mask=MASK,xn=xn,xf=xf,ln=ln,lf=lf,hn=round(-5*amp*math.sin(th)),hf=round(5*amp*math.sin(th)),bob=bob,lean=lean,fl=round(math.sin(th*2-1)*1.4),ex=ex or {}))
E=dict(angry=dict(brow='angry',mouth='neutral'),smirk=dict(brow='angry',mouth='smirk'),smile=dict(brow='neutral',eye='happy',mouth='smile'),
       shout=dict(brow='raised',eye='wide',mouth='shout'),worried=dict(brow='worried',eye='open',mouth='frown'),scared=dict(brow='raised',eye='wide',mouth='o'),focus=dict(brow='low',eye='half',mouth='neutral'),ko=dict(brow='neutral',eye='closed',mouth='frown'))
for MASK,sfx in ((False,''),(True,'m_')):
    for v,fn in (('front',lambda **k:front(dict(mask=MASK,**k))),('back',lambda **k:front(dict(mask=MASK,back=True,**k))),('side',lambda **k:side(dict(mask=MASK,**k)))):
        # reposo: respira; parpadea
        fr=[]
        for i,(bb,bl) in enumerate([(0,0),(0,0),(0,0),(1,0),(1,0),(1,0),(0,0),(0,1)]):
            kw=dict(bob=bb,ex=dict(eye='closed') if bl else {})
            if v=='side': kw['hn']=0
            else: kw.update(la=bb,ra=bb)
            fr.append(fn(**kw))
        add(sfx+f'{v}_idle',fr)
        if v=='side':
            add(sfx+'side_walk',[walkS(t) for t in cyc(8)]); add(sfx+'side_run',[walkS(t,1.45,2) for t in cyc(8)])
            add(sfx+'side_work',[side(dict(mask=MASK,bob=1,lean=1,hn=11+i%2*2,hf=9,ex=E['focus'])) for i in range(4)])
            add(sfx+'side_aim',[side(dict(mask=MASK,aim=True,ex=E['angry'],lean=1))])
        else:
            add(sfx+f'{v}_walk',[walkF(t,1,back=(v=='back')) for t in cyc(8)])
            add(sfx+f'{v}_run',[walkF(t,1.5,back=(v=='back')) for t in cyc(8)])
            if v=='front': add(sfx+'front_work',[front(dict(mask=MASK,bob=2,la=-3+i%2*2,ra=-2-i%2*2,ex=E['focus'])) for i in range(4)])
            else: add(sfx+'back_work',[front(dict(mask=MASK,back=True,bob=2,la=-3+i%2*2,ra=-2-i%2*2)) for i in range(4)])
    for e,ex in E.items():
        add(sfx+f'front_{e}',[front(dict(mask=MASK,ex=ex,la=1,ra=1))]); add(sfx+f'side_{e}',[side(dict(mask=MASK,ex=ex))])
W=max(len(r) for r in rows)
A=Image.new('RGBA',(W*N,len(rows)*N),(0,0,0,0))
for y,r in enumerate(rows):
    for x,im in enumerate(r): A.paste(im,(x*N,y*N))
A.save('kay_atlas.png')
json.dump(meta,open('kay_atlas.json','w'))
print(len(rows),W,A.size)
# hoja de contacto de revisión
sel=['front_idle','front_walk','back_walk','side_walk','side_run','side_work','front_work']
imgs=[]
for s in sel:
    r,n=meta[s]
    for i in range(min(n,8)): imgs.append(rows[r][i])
sheet(imgs,'review.png',k=3,cols=8)
