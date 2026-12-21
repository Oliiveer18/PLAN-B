from kay import *
import math
def limb(p0,p1,w0,w1):
    (x0,y0),(x1,y1)=p0,p1; L=math.hypot(x1-x0,y1-y0) or 1; nx,ny=-(y1-y0)/L,(x1-x0)/L
    return [(round(x0+nx*w0/2),round(y0+ny*w0/2)),(round(x0-nx*w0/2),round(y0-ny*w0/2)),(round(x1-nx*w1/2),round(y1-ny*w1/2)),(round(x1+nx*w1/2),round(y1+ny*w1/2))]
SLV=[R['hood'][0],R['hood'][1],R['hood'][3],H('#4a4466'),R['hood'][4]]
def dark(r,f=.7): return [tuple(int(c*f) for c in col) for col in r]
def head_side(S,dy=0,ex=None,hx=0):
    ex=ex or {}; sk=R['skin']; ha=R['hair']; d=lambda y:y+dy
    X=lambda x:x+hx
    fm=M([[(25,8),(37,8),(38,10),(39,12),(41,15),(39,16),(39,18),(38,21),(30,21),(27,17),(25,13)]])
    fm=sh(fm,hx,dy)
    part(S,fm,sk,hi=0,lo=0)
    for x in range(30,38): S.px(X(x),d(20),sk[1])
    for (x,y) in [(38,13),(38,14),(40,15),(39,17)]: S.px(X(x),d(y),sk[3])
    S.px(X(40),d(16),sk[1]); S.px(X(39),d(16),sk[1])
    # oreja
    ear=sh(M(rects=[(29,12,30,14)]),hx,dy); part(S,ear,sk,hi=0,lo=0,outline=None)
    S.px(X(30),d(13),sk[1]); S.px(X(29),d(15),R['bead'][3]); S.px(X(28),d(12),sk[1]); S.px(X(28),d(13),sk[1]); S.px(X(28),d(14),sk[1])
    tops={24:5,25:3,26:2,27:1,28:2,29:1,30:2,31:1,32:2,33:2,34:3,35:3,36:4,37:5}
    bot={24:13,25:13,26:12,27:11,28:10,29:9,30:9,31:8,32:8,33:8,34:8,35:8,36:8,37:8}
    hm=np.zeros((N,N),bool)
    for x_,t in tops.items():
        for y_ in range(t,bot[x_]+1):
            if not (29<=x_<=31 and 10<=y_<=16): hm[d(y_),X(x_)]=True
    part(S,hm,ha,hi=0,lo=0)
    for x_ in (26,29,33):
        for y_ in range(tops[x_]+2,8): S.px(X(x_),d(y_),ha[1])
    for (x_,y_) in [(27,3),(30,3),(34,5),(31,2),(25,5),(26,8),(36,6)]: S.px(X(x_),d(y_),ha[3])
    for (x_,y_) in [(25,9),(25,10),(26,10),(26,11),(27,12),(24,12)]: S.px(X(x_),d(y_),H('#3b2218'))
    for (x_,y_) in [(37,6),(37,7)]: S.px(X(x_),d(y_),R['bead'][2])
    S.px(X(37),d(8),R['bead'][1])
    # cara
    b=ex.get('brow','angry'); e=ex.get('eye','open'); m=ex.get('mouth','neutral')
    BR={'angry':[(35,10),(36,10),(37,11),(38,11)],'neutral':[(35,10),(36,10),(37,10),(38,10)],'worried':[(35,11),(36,10),(37,10),(38,9)],'raised':[(35,9),(36,9),(37,9),(38,9)],'low':[(35,11),(36,11),(37,11),(38,12)],'up':[(35,10),(36,9),(37,9),(38,10)]}[b]
    for (x_,y_) in BR:
        S.px(X(x_),d(y_),ha[0]); 
        if x_ in (36,37): S.px(X(x_),d(y_-1),ha[0])
    if e=='open':
        S.px(X(36),d(12),ha[0]); S.px(X(37),d(12),ha[0]); S.px(X(37),d(13),ha[0]); S.px(X(36),d(13),EYEW)
    elif e=='wide':
        for x_ in (36,37):
            for y_ in (12,13): S.px(X(x_),d(y_),EYEW)
        S.px(X(37),d(12),ha[0]); S.px(X(37),d(13),ha[0])
    elif e=='half': S.px(X(36),d(12),ha[0]); S.px(X(37),d(12),ha[0]); S.px(X(37),d(13),sk[1])
    elif e=='closed': S.px(X(36),d(13),ha[0]); S.px(X(37),d(13),ha[0])
    elif e=='happy': S.px(X(36),d(13),ha[0]); S.px(X(37),d(12),ha[0])
    S.px(X(40),d(15),sk[4])
    for x_ in (36,37,38): S.px(X(x_),d(17),H('#2a1812'))
    mc=MOUTH
    if m=='neutral': S.px(X(37),d(18),mc); S.px(X(38),d(18),mc)
    elif m=='smirk': S.px(X(36),d(18),mc); S.px(X(37),d(18),mc); S.px(X(38),d(18),mc); S.px(X(39),d(17),mc)
    elif m=='smile': S.px(X(35),d(17),mc); S.px(X(36),d(18),mc); S.px(X(37),d(18),mc); S.px(X(38),d(18),mc); S.px(X(39),d(17),mc)
    elif m=='frown': S.px(X(37),d(18),mc); S.px(X(38),d(18),mc); S.px(X(36),d(19),mc)
    elif m=='shout':
        for y_ in (18,19):
            for x_ in (36,37,38): S.px(X(x_),d(y_),mc)
        S.px(X(37),d(18),EYEW)
    elif m=='o': S.px(X(38),d(18),mc); S.px(X(38),d(19),mc)
    for (x_,y_) in [(37,20),(38,20),(37,21),(36,21)]: S.px(X(x_),d(y_),ha[1])
def side(pose=None):
    p=dict(bob=0,lean=0,xn=0,ln=0,xf=0,lf=0,hn=0,hf=0,fl=0,ex={},aim=False); p.update(pose or {})
    S=Spr(); b=p['bob']; ln=p['lean']
    def leg(x,lift,near):
        hip=(31+ln//2,38); ank=(31+x,55-lift)
        pts=limb(hip,ank,10,11)
        m=M([pts]); rm=R['pant'] if near else dark(R['pant'],.72)
        part(S,m,rm,lo=2)
        cx,cy=(hip[0]+ank[0])//2,(hip[1]+ank[1])//2
        if near:
            pk=M(rects=[(cx-3+(1 if x>0 else 0),cy-2,cx+2+(1 if x>0 else 0),cy+3)]); part(S,pk,[R['pant'][0],R['pant'][1],R['vest'][2],R['vest'][3],R['vest'][4]],lo=1,hi=1)
            for xx in range(cx-3,cx+2): S.px(xx+(1 if x>0 else 0),cy,R['vest'][1])
            for (xx,yy) in [(hip[0]+1,hip[1]+3),(ank[0]-2,ank[1]-3),(ank[0]-1,ank[1]-4)]: S.px(xx,yy,R['pant'][1])
        sb=60-lift; ax=ank[0]
        fm=M([[(ax-5,sb-6),(ax+3,sb-6),(ax+5,sb-4),(ax+8,sb-3),(ax+8,sb),(ax-6,sb),(ax-6,sb-4)]])
        sr=R['shoe'] if near else dark(R['shoe'],.78)
        part(S,fm,sr,lo=2)
        for xx in range(ax-6,ax+9): S.px(xx,sb,sr[0]); S.px(xx,sb-1,sr[1])
        S.px(ax-5,sb-6,R['red'][2]); S.px(ax-5,sb-5,R['red'][2])
        for (xx,yy) in [(ax+1,sb-5),(ax+2,sb-4),(ax+3,sb-4)]: S.px(xx,yy,sr[4])
        for xx in range(ax-4,ax+3): S.px(xx,sb-6,sr[1])
    def arm(hx,near):
        sh_=(31+ln//2,27+b); L=17; hy=int(math.sqrt(max(L*L-hx*hx,4))); hand=(31+hx+ln//2,27+b+hy)
        if p['aim'] and near: hand=(31+13,29+b)
        wr=(hand[0]-(hand[0]-sh_[0])*5//L,hand[1]-(hand[1]-sh_[1])*5//L)
        rm=SLV if near else dark(SLV,.6)
        m=M([limb(sh_,wr,10,9)]); part(S,m,rm,lo=2,hi=0)
        cuff=M([limb(wr,(wr[0]+(hand[0]-wr[0])//4,wr[1]+(hand[1]-wr[1])//4),11,11)]); part(S,cuff,rm,lo=1,hi=0)
        g=M(rects=[(hand[0]-2,hand[1]-3,hand[0]+2,hand[1]+2)]); part(S,g,[R['hood'][0],R['hood'][0],R['hood'][1],R['hood'][2],R['hood'][3]],lo=1,hi=0)
        S.px(hand[0]+1,hand[1]+3,R['skin'][2]); S.px(hand[0],hand[1]+3,R['skin'][1]); S.px(hand[0]-1,hand[1]+3,R['skin'][2])
        if near and p['aim']:
            gun=M(rects=[(hand[0]+1,hand[1]-3,hand[0]+9,hand[1]-1),(hand[0]+1,hand[1]-1,hand[0]+3,hand[1]+3)]); part(S,gun,[H('#0a0a10'),H('#1a1a24'),H('#3a3c4c'),H('#6a6e84'),H('#9aa0b8')],lo=1,hi=1)
        if near: S.px(hand[0]-1,hand[1]-2,R['hood'][3])
        if near and ln==0:
            for (xx,yy) in [(sh_[0]-3,sh_[1]+1),(sh_[0]-3,sh_[1]+2),(sh_[0]-3,sh_[1]+4)]: S.px(xx,yy,R['hood'][4])
    leg(p['xf'],p['lf'],False); arm(p['hf'],False)
    # torso
    hood=M([[(20,21+b),(30,20+b),(33,28+b),(32,31+b),(21,31+b)]]); part(S,hood,SLV,lo=1,hi=0)
    for (x_,y_) in [(23,24),(24,25),(25,26),(23,28),(24,29),(26,29)]: S.px(x_,y_+b,R['hood'][1])
    for (x_,y_) in [(22,23),(23,23),(22,26)]: S.px(x_,y_+b,R['hood'][3])
    tor=M([[(23+ln//2,25+b),(40+ln,25+b),(43+ln,32+b),(42+ln,39+b),(21,39+b),(20,32+b)]]); part(S,tor,dark(R['hood'],.78),lo=2,hi=0)
    for x_ in range(24,40): S.px(x_,38+b,R['hood'][1])
    v=M([[(26+ln//2,25+b),(38+ln,25+b),(41+ln,30+b),(41+ln,38+b),(26,38+b)]]); part(S,v,R['vest'],lo=2)
    pk=M(rects=[(34+ln,30+b,40+ln,36+b)]); part(S,pk,VEST2,lo=1,hi=1)
    for x_ in range(34,41): S.px(x_+ln,31+b,R['vest'][1])
    S.px(38+ln,34+b,R['vest'][4]); S.px(37+ln,34+b,R['vest'][4])
    for y_ in range(27,37): S.px(29+ln//2,y_+b,R['vest'][1])
    # bandana
    wrap=M([[(28,20+b),(38,20+b),(39,24+b),(37,27+b),(29,25+b)]]); part(S,wrap,R['red'],lo=2,hi=1)
    fl=p['fl']
    tail=M([[(24,20+b),(28,21+b),(29,24+b),(25,25+b)]]); part(S,tail,R['red'],lo=1)
    t2=M([[(19,22+b+fl),(24,22+b),(25,25+b),(20,26+b+fl*2)]]); part(S,t2,R['red'],lo=1,hi=0)
    t3=M([[(16,25+b+fl*2),(21,24+b+fl),(22,27+b+fl*2),(17,28+b+fl*3)]]); part(S,t3,R['red'],lo=0,hi=0)
    for i,(x_,y_) in enumerate([(40,26),(41,27),(41,28),(40,29),(40,30)]): S.px(x_+ln,y_+b,R['silv'][3] if i%2==0 else R['silv'][1])
    leg(p['xn'],p['ln'],True)
    arm(p['hn'],True)
    head_side(S,b,p['ex'],ln)
    if p.get('mask'):
        mk_=M([[(33+ln,16+b),(40+ln,16+b),(39+ln,19+b),(37+ln,22+b),(31+ln,21+b)]]); part(S,mk_,R['red'],lo=2,hi=1)
        for x_ in range(33,40): S.px(x_+ln,16+b,R['red'][3])
    return S.img()
if __name__=='__main__':
    ims=[side(),side(dict(xn=7,xf=-7,ln=2,hn=-5,hf=5,bob=1,fl=1)),side(dict(xn=0,xf=0,ln=0,lf=0,bob=-1,hn=0,hf=0)),side(dict(xn=-7,xf=7,lf=2,hn=5,hf=-5,bob=1,fl=-1)),side(dict(ex=dict(mouth='smirk'))),side(dict(ex=dict(mouth='shout',eye='wide',brow='raised'),aim=True))]
    sheet(ims,'side_test.png',k=8,cols=3)
