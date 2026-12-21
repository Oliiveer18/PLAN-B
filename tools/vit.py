from PIL import Image, ImageDraw
import math, random
FW,FH=32,54
def H(h):
    h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))+(255,)
INK=H('#120a10')
STEEL=[H(x) for x in ('#0a1214','#14262a','#223c40','#36585c','#5a8486')]
GOLD=[H(x) for x in ('#3e2406','#7e4f12','#c8962c','#f0c850','#fff0a8')]
WOOD=[H(x) for x in ('#150b10','#2a1a20','#3f2a2e','#563b3a','#6e4e48')]
VEL =[H(x) for x in ('#4a0c28','#7c1648','#ac2662','#d04682','#ee78a6')]
BUST=[H(x) for x in ('#2a1220','#4a2234','#6c3448','#8e4a5e','#b86478')]
AMB =[H(x) for x in ('#3a2010','#6a3c18','#a8641e','#d88e30','#f6c060')]
class C:
    def __init__(s): s.im=Image.new('RGBA',(FW,FH),(0,0,0,0)); s.p=s.im.load()
    def px(s,x,y,c):
        x=int(x);y=int(y)
        if 0<=x<FW and 0<=y<FH:
            if len(c)==4 and c[3]<255:
                b=s.p[x,y]; a=c[3]/255.0
                s.p[x,y]=tuple(int(b[i]*(1-a)+c[i]*a) for i in range(3))+(max(b[3],c[3]),)
            else: s.p[x,y]=c
    def rect(s,x0,y0,x1,y1,c):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1): s.px(x,y,c)
    def hl(s,x0,x1,y,c):
        for x in range(x0,x1+1): s.px(x,y,c)
    def vl(s,x,y0,y1,c):
        for y in range(y0,y1+1): s.px(x,y,c)
    def disc(s,cx,cy,r,c):
        for y in range(int(cy-r-1),int(cy+r+2)):
            for x in range(int(cx-r-1),int(cx+r+2)):
                if (x-cx)**2+(y-cy)**2<=r*r+.25: s.px(x,y,c)
    def line(s,x0,y0,x1,y1,c):
        n=int(max(abs(x1-x0),abs(y1-y0)))+1
        for i in range(n+1):
            t=i/max(1,n); s.px(round(x0+(x1-x0)*t),round(y0+(y1-y0)*t),c)
def A(c,a): return c[:3]+(a,)

CAB=39   # fila superior del mueble
def cabinet(c):
    o=CAB
    c.hl(1,30,53,A(INK,120)); c.hl(2,29,52,INK)
    # repisa dorada entre cristal y mueble
    c.rect(0,o-4,31,o-2,GOLD[2]); c.hl(0,31,o-4,GOLD[4]); c.hl(0,31,o-3,GOLD[3]); c.hl(0,31,o-2,GOLD[1]); c.px(0,o-4,GOLD[3])
    c.hl(0,31,o-1,INK)
    c.rect(0,o,31,51,INK)
    c.rect(1,o,30,51,WOOD[2])
    c.rect(1,o,2,51,WOOD[3]); c.vl(1,o,51,WOOD[4]); c.rect(29,o,30,51,WOOD[1]); c.vl(30,o,51,WOOD[0])
    c.hl(1,30,o,WOOD[4]); c.hl(1,30,51,WOOD[0])
    c.rect(4,o+2,27,o+11,GOLD[1]); c.hl(4,27,o+2,GOLD[3]); c.vl(4,o+2,o+11,GOLD[2]); c.hl(4,27,o+11,GOLD[0]); c.vl(27,o+2,o+11,GOLD[0])
    c.rect(5,o+3,26,o+10,WOOD[1])
    for y in range(o+3,o+10): c.hl(5,26,y,WOOD[2] if y<o+6 else WOOD[1])
    c.hl(5,26,o+3,WOOD[0]); c.vl(5,o+3,o+10,WOOD[0]); c.hl(6,25,o+9,WOOD[2])
    c.rect(11,o+5,20,o+7,GOLD[0]); c.rect(12,o+5,19,o+6,GOLD[2]); c.hl(12,19,o+5,GOLD[4]); c.hl(12,19,o+7,GOLD[1]); c.px(11,o+5,GOLD[3]); c.px(20,o+7,GOLD[0])
    c.hl(0,31,52,INK); c.hl(1,30,52,WOOD[0])

GT=2; GB=34   # techo y suelo interior del cristal
def box_interior(c, lamp=True):
    c.rect(0,GT,31,GB-2,INK)
    for y in range(GT+2,GB-3):
        t=(y-(GT+2))/float(GB-3-(GT+2))
        col=AMB[4] if t<.08 else AMB[3] if t<.30 else AMB[2] if t<.55 else AMB[1] if t<.80 else AMB[0]
        c.hl(3,28,y,col)
    for y in range(GT+2,GB-3):
        c.px(3,y,AMB[0]); c.px(4,y,AMB[1]); c.px(27,y,AMB[1]); c.px(28,y,AMB[0])
    for y in range(GT+2,GB-3):
        for x in range(5,27):
            if (x+y)%4==0 and 0<y:
                b=c.p[x,y]; c.p[x,y]=tuple(max(0,v-9) for v in b[:3])+(255,)
    # lampara superior con halo
    c.hl(6,25,GT+2,GOLD[4]); c.hl(7,24,GT+3,H('#ffeeb0')); c.hl(8,23,GT+4,A(H('#ffe8a0'),170)); c.hl(9,22,GT+5,A(H('#ffe0a0'),100)); c.hl(11,20,GT+6,A(H('#ffe0a0'),50))
    c.hl(5,26,GT+1,GOLD[3])

TY=27   # superficie superior del terciopelo
def velvet(c, y0=None, raised=0):
    y0=TY-raised
    c.rect(4,y0,27,GB-2,VEL[1])
    c.hl(4,27,y0,VEL[4]); c.hl(5,26,y0+1,VEL[3])
    for y in range(y0+2,GB-4): c.hl(4,27,y,VEL[2])
    c.hl(4,27,GB-4,VEL[1]); c.hl(4,27,GB-3,VEL[0]); c.hl(4,27,GB-2,VEL[0])
    c.vl(3,y0,GB-2,GOLD[2]); c.vl(28,y0,GB-2,GOLD[1]); c.vl(3,y0,y0+1,GOLD[4]); c.px(28,y0,GOLD[3])
    c.hl(3,28,GB-1,GOLD[1]); c.hl(4,27,GB-1,GOLD[2]); c.hl(3,28,GB,INK)

def bust(c, cx=15):
    # cuello alto con tapa
    for y in range(9,17):
        c.hl(cx-4,cx+3,y,BUST[2]); c.px(cx-4,y,BUST[3]); c.px(cx-3,y,BUST[3]); c.px(cx+3,y,BUST[1]); c.px(cx+2,y,BUST[1]); c.px(cx-5,y,INK); c.px(cx+4,y,INK)
    c.hl(cx-4,cx+3,8,H('#d8788a')); c.hl(cx-3,cx+2,7,H('#e8909e')); c.hl(cx-4,cx+3,9,H('#c06070')); c.hl(cx-3,cx+2,6,INK); c.hl(cx-4,cx+3,7,INK) if False else None
    c.hl(cx-2,cx+1,7,H('#f0a0ac'))
    widths=[7,8,9,10,10,10,10,10,10,10,10,10]
    for i,w in enumerate(widths):
        y=17+i
        x0=cx-w; x1=cx+w-1
        c.hl(x0,x1,y,BUST[2]); c.px(x0,y,BUST[3]); c.px(x0+1,y,BUST[3]); c.px(x1,y,BUST[1]); c.px(x1-1,y,BUST[1])
        c.px(x0-1,y,INK); c.px(x1+1,y,INK)
    c.hl(cx-7,cx+6,16,BUST[4]); c.hl(cx-9,cx-4,17,BUST[4]); c.hl(cx-9,cx-5,18,BUST[3])
    c.hl(cx-9,cx+8,28,BUST[0]); c.hl(cx-9,cx+8,27,BUST[1])
    c.hl(cx-3,cx+2,17,BUST[1])

def chain_pt(c,x,y,i):
    c.px(x,y,GOLD[4] if i%3==0 else GOLD[3] if i%3==1 else GOLD[2]); c.px(x,y+1,GOLD[0])

def necklace(c, kind=0, tw=0, cx=15):
    pts=[]
    for i in range(-12,13):
        a=i/12.0
        x=cx+round(a*8.6); y=round(16+(1-math.cos(a*1.1))*10.0)
        pts.append((x,y))
    for i,(x,y) in enumerate(pts): chain_pt(c,x,y,i)
    my=pts[12][1]
    if kind==0:
        for dy in range(5): c.px(cx,my+1+dy,GOLD[3])
        y0=my+6
        c.rect(cx-1,y0,cx+1,y0+2,H('#cfeaff')); c.px(cx-1,y0,H('#ffffff')); c.px(cx,y0+1,H('#ffffff')); c.px(cx+1,y0+2,H('#6aa8d8')); c.px(cx,y0+3,H('#7ab8e8')); c.px(cx-2,y0+1,GOLD[2]); c.px(cx+2,y0+1,GOLD[2])
        for i in (3,8,16,21): c.px(pts[i][0],pts[i][1],H('#ffffff'))
    elif kind==1:
        for dy in range(8): c.px(cx,my+1+dy,GOLD[2] if dy%2 else GOLD[3])
        c.rect(cx-1,my+4,cx,my+5,H('#ffffff')); c.px(cx,my+5,H('#a8d8f8')); c.px(cx-1,my+4,H('#e8fbff'))
        c.disc(cx-.5,my+10,1.7,GOLD[3]); c.px(cx-1,my+9,GOLD[4]); c.px(cx,my+11,GOLD[1])
        for i in (2,6,18,22): c.px(pts[i][0],pts[i][1],H('#f4f8ff'))
    else:
        for dy in range(3): c.px(cx,my+1+dy,GOLD[3])
        c.disc(cx-.5,my+7,2.2,H('#ff9ac8')); c.px(cx-1,my+6,H('#ffe8f2')); c.px(cx,my+8,H('#c84a88')); c.px(cx-2,my+7,H('#ffc0dc'))
        for i in (4,9,15,20): c.px(pts[i][0],pts[i][1],H('#8fe8ff'))
    if tw:
        x,y=cx,my+2
        for dx,dy in ((0,0),(-1,0),(1,0),(0,-1),(0,1)): c.px(x+dx,y+dy,H('#ffffff'))

def watch(c, cx, top=11, face='#fff4d8', tilt=0):
    for y in range(top,top+5):
        c.hl(cx-2,cx+1,y,GOLD[2] if (y%2) else GOLD[3]); c.px(cx-2,y,GOLD[1]); c.px(cx+1,y,GOLD[1])
    for y in range(top+13,top+19):
        c.hl(cx-2,cx+1,y,GOLD[2] if (y%2) else GOLD[3]); c.px(cx-2,y,GOLD[1]); c.px(cx+1,y,GOLD[1])
    cy=top+9
    c.disc(cx-.5,cy,5.6,GOLD[0]); c.disc(cx-.5,cy,5.0,GOLD[3]); c.px(cx-4,cy-3,GOLD[4]); c.px(cx-3,cy-4,GOLD[4]); c.px(cx-2,cy-4,GOLD[4]); c.px(cx+2,cy+4,GOLD[1]); c.px(cx+3,cy+3,GOLD[1])
    c.disc(cx-.5,cy,3.9,GOLD[1]); c.disc(cx-.5,cy,3.4,H(face)); c.px(cx-3,cy-2,H('#ffffff')); c.px(cx-2,cy-3,H('#ffffff'))
    D=H('#3a2424')
    for (x,y) in ((cx-1,cy-3),(cx-1,cy-2),(cx-1,cy-1),(cx-1,cy),(cx,cy),(cx+1,cy+1)): c.px(x,y,D)
    c.px(cx+2,cy-1,GOLD[2]); c.px(cx-4,cy,GOLD[2]); c.px(cx-1,cy+3,GOLD[2]); c.px(cx-1,cy-4,GOLD[2])

def ring(c, cx, cy, gem='#bff0ff'):
    for (dx,dy,col) in [(-3,0,GOLD[3]),(-3,1,GOLD[2]),(-2,2,GOLD[2]),(-1,3,GOLD[2]),(0,3,GOLD[1]),(1,3,GOLD[1]),(2,2,GOLD[1]),(3,1,GOLD[1]),(3,0,GOLD[1]),(-3,-1,GOLD[4])]:
        c.px(cx+dx,cy+dy,col)
    c.px(cx+3,cy-1,GOLD[1]); c.px(cx-2,cy-1,GOLD[3]); c.px(cx+2,cy-1,GOLD[2])
    c.rect(cx-1,cy-3,cx+1,cy-2,H(gem)); c.px(cx,cy-4,H('#ffffff')); c.px(cx-1,cy-3,H('#ffffff')); c.px(cx+1,cy-2,H('#6aa8d0')); c.px(cx-2,cy-2,GOLD[3]); c.px(cx+2,cy-2,GOLD[2])

def glass(c):
    for k in range(12): c.px(6+k,30-k,A(H('#ffffff'),64)); c.px(7+k,30-k,A(H('#ffffff'),30))
    for k in range(6): c.px(19+k,29-k,A(H('#ffffff'),46))
    c.vl(5,8,16,A(H('#ffffff'),55))
    frame(c)

def frame(c):
    # postes de acero oscuro con filete dorado interior
    for (x0,x1,inn) in ((0,2,2),(29,31,29)):
        c.rect(x0,GT,x1,GB,STEEL[1]); c.vl(x0 if inn==2 else x1,GT,GB,STEEL[0]); c.vl(x0+1 if inn==2 else x1-1,GT,GB,STEEL[2])
        c.vl(inn,GT+1,GB-1,GOLD[2]); c.vl(inn,GT+1,GB-8,GOLD[3])
    c.px(1,GT+1,STEEL[4]); c.vl(1,GT+2,GB-2,STEEL[3]) ; c.vl(30,GT+2,GB-2,STEEL[1])
    # travesano superior
    c.hl(0,31,GT,STEEL[3]); c.hl(0,31,GT-1,INK); c.hl(1,30,GT+1,STEEL[2]); c.hl(3,28,GT+1,GOLD[2])
    c.hl(0,31,GB,GOLD[1]); c.hl(0,31,GB-1,GOLD[2])

def cracks(c, level):
    W=H('#f4fcff'); Wd=A(H('#c8ecff'),210)
    pts=[(15,5),(14,9),(16,13),(13,17),(15,21),(12,26)]
    for a,b in zip(pts,pts[1:]): c.line(a[0],a[1],b[0],b[1],W)
    c.line(14,9,8,12,Wd); c.line(16,13,22,16,Wd); c.px(15,4,W)
    if level>=2:
        c.line(13,17,6,22,W); c.line(15,21,23,25,W); c.line(22,16,27,13,Wd); c.line(8,12,5,9,Wd); c.line(12,26,9,30,Wd); c.line(23,25,27,29,Wd); c.line(16,13,20,8,Wd)
        for (x,y) in ((8,16),(19,19),(11,7),(24,11)): c.px(x,y,A(H('#ffffff'),170))
        for y in range(6,31):
            for x in range(4,28):
                if (x*7+y*3)%11==0: c.px(x,y,A(H('#ffffff'),38))

def frame_only(c):
    frame(c)

def smashed(c, variant):
    box_interior(c); velvet(c); frame_only(c)
    random.seed(variant*7+3)
    for (x,y,d) in ((3,6,1),(28,6,-1),(3,14,1),(28,12,-1),(3,24,1)):
        for k in range(6-abs(y-6)//5):
            c.px(x+d*k,y+k,A(H('#d8f4ff'),215)); c.px(x+d*k,y+k+1,A(H('#8fc8e0'),175))
    for _ in range(22):
        x=random.randint(5,26); y=random.randint(GB-9,GB-3); c.px(x,y,H('#e8fbff'))
        if random.random()<.5: c.px(x+1,y,A(H('#9fd8f0'),200))
    # joyas sueltas (un pendiente y una piedra)
    c.px(9,GB-5,H('#bff0ff')); c.px(10,GB-5,H('#ffffff')); c.px(21,GB-6,GOLD[3]); c.px(22,GB-6,GOLD[4])

def build(variant, state, tw=0):
    c=C()
    cabinet(c)
    if state=='smashed':
        smashed(c,variant); return c.im
    if state=='empty':
        box_interior(c); velvet(c); frame_only(c)
        random.seed(variant)
        for _ in range(8): c.px(random.randint(6,25),random.randint(GB-9,GB-3),H('#e8fbff'))
        return c.im
    if variant in (0,1,2):
        box_interior(c); velvet(c); bust(c)
        if state!='partial': necklace(c,variant,tw)
        else:
            for i in range(11): c.px(8+i,GB-5-(i%2),GOLD[3 if i%2 else 2])
            c.px(12,GB-6,H('#ffffff'))
    elif variant==3:
        box_interior(c); velvet(c,raised=6)
        if state!='partial': watch(c,9,11); watch(c,21,11)
        else:
            watch(c,9,11); c.disc(21,GB-6,3,GOLD[2]); c.disc(21,GB-6,2,H('#fff4d8')); c.px(19,GB-8,H('#ffffff'))
    else:
        box_interior(c); velvet(c,raised=10)
        pos=[(8,TY-3),(16,TY-3),(24,TY-3)]
        for i,(x,y) in enumerate(pos):
            if state=='partial' and i>=1: continue
            ring(c,x,y,['#bff0ff','#ffb0d8','#c8ffcf'][i])
        if tw: c.px(16,TY-12,H('#ffffff')); c.px(15,TY-11,H('#ffffff')); c.px(17,TY-11,H('#ffffff'))
    glass(c)
    if state=='crack1': cracks(c,1)
    if state=='crack2': cracks(c,2)
    return c.im

STATES=['ok','ok_tw','crack1','crack2','smashed','partial','empty']
def atlas():
    rows=5
    im=Image.new('RGBA',(FW*len(STATES),FH*rows),(0,0,0,0))
    for v in range(rows):
        for i,s in enumerate(STATES):
            f=build(v,'ok' if s=='ok_tw' else s, tw=1 if s=='ok_tw' else 0)
            im.paste(f,(i*FW,v*FH))
    return im
if __name__=='__main__':
    a=atlas(); a.save('vit_atlas.png')
    sheet=Image.new('RGBA',(a.width*5,a.height*5),(46,40,64,255))
    big=a.resize((a.width*5,a.height*5),Image.NEAREST); sheet.alpha_composite(big); sheet.convert('RGB').save('vit_sheet.png')
    print(a.size)
