from px import *
V2=lambda m: m|m[:,::-1]
FL=lambda m: m[:,::-1]
VEST2=[R['vest'][0],R['vest'][1],R['vest'][3],R['vest'][4],R['vest'][4]]
MOUTH=H('#3a1214'); EYEW=H('#e9e6f2')

def face(S,ex,dy=0):
    """cara frontal con expresión. ex: dict(brow,eye,mouth,look)"""
    sk=R['skin']; ha=R['hair']
    b=ex.get('brow','angry'); e=ex.get('eye','open'); m=ex.get('mouth','neutral'); lk=ex.get('look',0)
    y=lambda v: v+dy
    # cejas (mitad izquierda; la derecha se espeja)
    BR={'angry':[(26,11),(27,10),(28,10),(29,11)],'neutral':[(26,10),(27,10),(28,10),(29,10)],
        'worried':[(26,11),(27,10),(28,10),(29,9)],'raised':[(26,9),(27,9),(28,9),(29,9)],
        'low':[(26,11),(27,11),(28,11),(29,12)],'up':[(26,10),(27,9),(28,9),(29,10)]}[b]
    for (x,yy) in BR:
        for q in (0,1): S.px(x,y(yy)-q,ha[0]) if q==0 or x in (27,28) else None; S.px(63-x,y(yy)-q,ha[0]) if q==0 or x in (27,28) else None
    # ojos
    for side in (0,1):
        X=(lambda x:x) if side==0 else (lambda x:63-x)
        if e=='open':
            for x in (27,28,29): S.px(X(x),y(12),ha[0])
            S.px(X(27),y(13),EYEW); S.px(X(29),y(13),EYEW); S.px(X(28),y(13),ha[0])
            px_=28+lk; 
            if lk: S.px(X(28),y(13),EYEW); S.px(X(28+lk),y(13),ha[0])
        elif e=='wide':
            for x in (27,28,29): S.px(X(x),y(12),EYEW)
            for x in (27,28,29): S.px(X(x),y(13),EYEW)
            S.px(X(28),y(12),ha[0]); S.px(X(28),y(13),ha[0])
        elif e=='half':
            for x in (27,28,29): S.px(X(x),y(12),ha[0]); S.px(X(x),y(13),sk[1])
        elif e=='closed':
            for x in (27,28,29): S.px(X(x),y(13),ha[0])
        elif e=='happy':
            S.px(X(27),y(13),ha[0]); S.px(X(28),y(12),ha[0]); S.px(X(29),y(13),ha[0])
    # nariz
    for x in (30,31): S.px(x,y(14),sk[3]); S.px(63-x,y(14),sk[3])
    for x in (30,31): S.px(x,y(15),sk[1]); S.px(63-x,y(15),sk[1])
    # bigote + perilla
    for x in (28,29,30,31): S.px(x,y(17),H('#2a1812')); S.px(63-x,y(17),H('#2a1812'))
    for x in (30,31): S.px(x,y(20),ha[1]); S.px(63-x,y(20),ha[1])
    S.px(31,y(21),ha[1]); S.px(32,y(21),ha[1])
    # boca
    mc=MOUTH
    if m=='neutral':
        for x in (29,30,31,32,33,34): S.px(x,y(18),mc)
    elif m=='smirk':
        for x in (29,30,31,32): S.px(x,y(18),mc)
        S.px(33,y(17),mc); S.px(34,y(17),mc); S.px(33,y(18),mc)
    elif m=='smile':
        for x in (29,30,31,32,33,34): S.px(x,y(18),mc)
        S.px(28,y(17),mc); S.px(35,y(17),mc)
        for x in (30,31,32,33): S.px(x,y(18),EYEW) if False else None
    elif m=='frown':
        for x in (30,31,32,33): S.px(x,y(18),mc)
        S.px(29,y(19),mc); S.px(34,y(19),mc)
    elif m=='shout':
        for x in (29,30,31,32,33,34): S.px(x,y(18),mc); S.px(x,y(19),mc)
        for x in (30,31,32,33): S.px(x,y(20),mc)
        for x in (30,33): S.px(x,y(18),EYEW)
    elif m=='o':
        for x in (31,32): S.px(x,y(18),mc); S.px(x,y(19),mc)
    # perilla encima de la boca si no se abre
    if m in ('shout','o'): pass

def head_front(S,dy=0,ex=None):
    sk=R['skin']; ha=R['hair']
    ex=ex or {}
    d=lambda y: y+dy
    face_m=V2(M([[(24,d(9)),(31,d(9)),(31,d(21)),(28,d(21)),(25,d(18)),(24,d(14))]]))
    ears=V2(M(rects=[(22,d(12),23,d(15))]))
    part(S,ears,sk,hi=0,lo=0)
    part(S,face_m,sk,hi=0,lo=0)
    # sombra del mentón bajo y mejillas
    for x in range(26,38): S.px(x,d(20),sk[1])
    for x in (25,26): S.px(x,d(16),sk[1]); S.px(63-x,d(16),sk[1])
    for yy in (12,13,14,15): S.px(24,d(yy),sk[3]); 
    S.px(22,d(16),R['bead'][3])  # pendiente
    S.px(41,d(16),R['bead'][3])
    tops={23:6,24:4,25:3,26:2,27:3,28:1,29:2,30:1,31:2}
    bot={23:11,24:11,25:9,26:8,27:8,28:8,29:8,30:8,31:8}
    hm=np.zeros((N,N),bool)
    for x_,t in tops.items():
        for y_ in range(t,bot[x_]+1): hm[d(y_),x_]=True
    hm=V2(hm)
    part(S,hm,ha,hi=0,lo=0)
    for x_ in (25,28):
        for y_ in range(tops[x_]+2,7):
            S.px(x_,d(y_),ha[1]); S.px(63-x_,d(y_),ha[1])
    for (x_,y_) in [(24,5),(26,3),(26,4),(29,2),(30,3),(27,5),(29,5),(31,4),(24,8),(23,8)]:
        S.px(x_,d(y_),ha[3]); S.px(63-x_,d(y_+1),ha[3]) if x_ in (26,29,31) else None
    for (x_,y_) in [(26,6),(30,6),(24,7),(27,7),(31,7)]:
        S.px(x_,d(y_),ha[1]); S.px(63-x_,d(y_),ha[1])
    for (x_,y_) in [(24,9),(24,10),(25,9),(24,11)]:
        S.px(x_,d(y_),H('#3b2218')); S.px(63-x_,d(y_),H('#3b2218'))
    # cuentas
    for (x_,y_) in [(24,6),(24,7)]:
        S.px(x_,d(y_),R['bead'][3]); 
    S.px(24,d(8),R['bead'][1])
    for (x_,y_) in [(39,6),(39,7)]:
        S.px(x_,d(y_),R['bead'][3])
    S.px(39,d(8),R['bead'][1])
    face(S,ex,dy)

def head_back(S,dy=0,ex=None):
    sk=R['skin']; ha=R['hair']; d=lambda y:y+dy
    ears=V2(M(rects=[(22,d(12),23,d(15))])); part(S,ears,sk,hi=0,lo=0)
    neck=M(rects=[(28,d(16),35,d(19))]); part(S,neck,[sk[0],sk[0],sk[1],sk[2],sk[2]],hi=0,lo=0)
    base=V2(M([[(24,d(9)),(31,d(9)),(31,d(17)),(26,d(17)),(24,d(14))]])); part(S,base,[sk[0],sk[0],sk[1],sk[2],sk[2]],hi=0,lo=0)
    S.px(22,d(16),R['bead'][3]); S.px(41,d(16),R['bead'][3])
    tops={22:6,23:5,24:3,25:2,26:2,27:1,28:1,29:1,30:0,31:1}
    bot={22:13,23:15,24:16,25:16,26:15,27:15,28:15,29:14,30:14,31:14}
    hm=np.zeros((N,N),bool)
    for x_,t in tops.items():
        for y_ in range(t,bot[x_]+1): hm[d(y_),x_]=True
    hm=V2(hm); part(S,hm,ha,hi=0,lo=0)
    for x_ in (25,28,30):
        for y_ in range(tops[x_]+2,13): S.px(x_,d(y_),ha[1]); S.px(63-x_,d(y_),ha[1])
    for (x_,y_) in [(24,4),(26,3),(29,3),(27,6),(25,8),(29,8),(23,9),(26,11),(30,10),(27,13)]: S.px(x_,d(y_),ha[3]); S.px(63-x_,d(y_+1),ha[3]) if x_ in (26,29,25) else None
    for (x_,y_) in [(24,15),(25,16),(26,16),(27,15),(28,15),(29,14)]: S.px(x_,d(y_),H('#2f1b14')); S.px(63-x_,d(y_),H('#2f1b14'))
    for (x_,y_) in [(23,7),(23,8)]: S.px(x_,d(y_),R['bead'][3]); S.px(63-x_,d(y_),R['bead'][3])

def front(pose=None):
    p=dict(bob=0,lf=0,rf=0,la=0,ra=0,ex={},back=False,fl=0); p.update(pose or {})
    S=Spr(); b=p['bob']; ex=p['ex']; BK=p['back']
    def mir(m,side): return FL(m) if side else m
    X=lambda x,side: 63-x if side else x
    def leg(side,lift):
        yo=-lift
        m=M([[(22,38),(30,38),(30,50+yo),(31,55+yo),(21,55+yo),(21,46)]]); m=mir(m,side)
        part(S,m,R['pant'],lo=2)
        for x_ in range(22,31): S.px(X(x_,side),38,R['pant'][1])
        # pliegues
        for (x_,y_) in [(27,41),(28,42),(28,43),(24,50+yo),(25,51+yo),(29,47+yo),(29,48+yo),(23,52+yo),(27,53+yo)]: S.px(X(x_,side),y_ if y_<50 else y_,R['pant'][1])
        for (x_,y_) in [(23,40),(23,41),(24,42)]: S.px(X(x_,side),y_,R['pant'][3])
        # bolsillo cargo
        pk=mir(M(rects=[(22,42,26,48)]),side); part(S,pk,{**R,'v':[R['pant'][0],R['pant'][1],R['vest'][2],R['vest'][3],R['vest'][4]]}['v'],lo=1,hi=1)
        for x_ in range(22,27): S.px(X(x_,side),44,R['vest'][1])
        S.px(X(24,side),43,R['silv'][1])
        # zapatilla alta
        sh_=M([[(20,54+yo),(30,54+yo),(31,57+yo),(32,59+yo),(31,60+yo),(19,60+yo),(18,57+yo)]]); sh_=mir(sh_,side)
        part(S,sh_,R['shoe'],lo=2)
        for x_ in range(19,32): S.px(X(x_,side),60+yo,R['shoe'][0]); S.px(X(x_,side),59+yo,R['shoe'][1])
        for x_ in range(20,30): S.px(X(x_,side),55+yo,R['shoe'][1])     # cuello
        if not BK:
            for (x_,y_) in [(24,56),(25,56),(24,58),(25,58),(23,57),(26,57)]: S.px(X(x_,side),y_+yo,R['shoe'][4])
            for (x_,y_) in [(27,58),(28,58),(29,58)]: S.px(X(x_,side),y_+yo,R['shoe'][1])
            S.px(X(20,side),54+yo,R['red'][2]); S.px(X(20,side),55+yo,R['red'][2]); S.px(X(20,side),56+yo,R['red'][1])
        else:
            for (x_,y_) in [(24,55),(25,55),(24,56),(25,56)]: S.px(X(x_,side),y_+yo,R['red'][2])
            for x_ in range(22,29): S.px(X(x_,side),57+yo,R['shoe'][3])
    for side,lift in sorted([(0,p['lf']),(1,p['rf'])],key=lambda t:t[1]): leg(side,lift)
    # capucha
    hood=V2(M([[(24,17+b),(31,17+b),(31,25+b),(21,25+b)]])); part(S,hood,R['hood'],lo=1,hi=0)
    # torso
    tor=V2(M([[(21,24+b),(31,24+b),(31,39+b),(20,39+b),(20,30+b)]]))
    part(S,tor,{**R,'t':[R['hood'][0],R['hood'][1],R['hood'][1]+() if False else R['hood'][2],R['hood'][3],R['hood'][4]]}['t'],lo=2,hi=0)
    for x_ in range(20,44): S.px(x_,38+b,R['hood'][1])
    # chaleco
    if BK:
        pl=V2(M([[(23,24+b),(31,24+b),(31,38+b),(23,38+b)]])); part(S,pl,R['vest'],lo=2)
        for x_ in range(25,39): S.px(x_,30+b,R['vest'][1])
        for x_ in range(26,38): S.px(x_,31+b,R['vest'][3])
        for y_ in range(25,38): S.px(24,y_+b,R['vest'][3]); S.px(39,y_+b,R['vest'][1])
        for (x_,y_) in [(27,26),(28,26),(35,26),(36,26)]: S.px(x_,y_+b,R['vest'][4])
        for y_ in range(32,38): S.px(31,y_+b,R['vest'][1]); S.px(32,y_+b,R['vest'][1])
    else:
      L=M([[(23,24+b),(29,24+b),(31,38+b),(23,38+b)]]); Rv=FL(L)
      part(S,L,R['vest'],lo=2); part(S,Rv,R['vest'],lo=2)
      for pk in (M(rects=[(24,31+b,28,36+b)]),M(rects=[(35,31+b,39,36+b)])):
        part(S,pk,{**R,'v2':VEST2}['v2'],lo=1,hi=1)
      for x_ in range(24,29): S.px(x_,32+b,R['vest'][1]); S.px(63-x_,32+b,R['vest'][1])
      S.px(27,34+b,R['vest'][4]); S.px(28,34+b,R['vest'][4])
    for (x_,y_) in [(23,26),(23,27),(24,26)]: S.px(x_,y_+b,R['vest'][4]); S.px(63-x_,y_+b,R['vest'][3])
    # bandana
    fl=p['fl']
    if BK:
        kn=V2(M([[(28,20+b),(31,20+b),(31,24+b),(28,24+b)]])); part(S,kn,R['red'],lo=1)
        for sx in (0,1):
            t=M([[(29,24+b),(31,24+b),(31,29+b+fl),(28,29+b+fl)]]); t=FL(t) if sx else t; part(S,t,R['red'],lo=1,hi=0)
    else:
        ban=V2(M([[(26,21+b),(31,21+b),(31,29+b),(28,25+b)]])); part(S,ban,R['red'],lo=2,hi=1)
        knot=M([[(21,20+b),(26,21+b),(27,24+b),(23,24+b)]]); part(S,knot,R['red'],lo=1)
        tl=M([[(19,22+b+fl),(22,23+b),(21,26+b),(18,25+b+fl)]]); part(S,tl,R['red'],lo=1,hi=0)
        ch=[(27,25),(28,27),(29,28),(30,29),(31,30),(32,30),(33,29),(34,28),(35,27),(36,25)]
        for i,(x_,y_) in enumerate(ch): S.px(x_,y_+b,R['silv'][3] if i%2==0 else R['silv'][1])
    # brazos
    def arm(side,dy):
        sl=M([[(16,26+b),(20,25+b),(21,31+b),(20,37+b),(21,40+b),(13,40+b),(14,36+b),(14,31+b)]]); sl=mir(sl,side)
        part(S,sl,R['hood'],lo=2,hi=0)
        for y_ in range(37+b,40+b):
            for x_ in range(13,22):
                if sl[y_,X(x_,side)] and y_==37+b: S.px(X(x_,side),y_,R['hood'][1])
        if not side:
            for y_ in range(28+b,38+b):
                xs=np.nonzero(sl[y_])[0]
                if len(xs): S.px(xs[0],y_,R['hood'][4]); 
                if len(xs) and y_<35+b: S.px(xs[0]+1,y_,R['hood'][3])
        for (x_,y_) in [(17,30),(18,31),(18,32),(17,34),(18,35)]: S.px(X(x_,side),y_+b,R['hood'][1])
        gl=mir(M([[(15,40+b+dy),(20,40+b+dy),(20,45+b+dy),(18,46+b+dy),(15,46+b+dy),(14,43+b+dy)]]),side)
        part(S,gl,{**R,'g':[R['hood'][0],R['hood'][0],R['hood'][1],R['hood'][2],R['hood'][3]]}['g'],lo=1,hi=0)
        for x_ in range(15,20): S.px(X(x_,side),46+b+dy,R['skin'][2]); S.px(X(x_,side),45+b+dy,R['skin'][1])
        S.px(X(16,side),42+b+dy,R['hood'][3]); S.px(X(17,side),42+b+dy,R['hood'][3])
    arm(0,p['la']); arm(1,p['ra'])
    (head_back if BK else head_front)(S,b,ex)
    if p.get('mask') and not BK:
        mk_=V2(M([[(25,16+b),(31,16+b),(31,22+b),(28,22+b),(26,19+b)]])); part(S,mk_,R['red'],lo=2,hi=1)
        for x_ in range(26,38): S.px(x_,16+b,R['red'][3])
        S.px(31,18+b,R['red'][1]); S.px(32,18+b,R['red'][1])
    return S.img()
if __name__=='__main__':
    ims=[front(),front(dict(ex=dict(mouth='smirk',brow='angry'))),front(dict(ex=dict(mouth='shout',eye='wide',brow='raised'))),front(dict(ex=dict(mouth='smile',eye='happy',brow='neutral')))]
    sheet(ims,'front_test.png',k=8)
