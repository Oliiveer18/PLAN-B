import sys, numpy as np, cv2
from PIL import Image
def key(img):
    a=np.array(img.convert('RGB')).astype(np.int16)
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=(g>r+50)&(g>b+50)&(g>120)
    alpha=np.where(m,0,255).astype(np.uint8)
    alpha=cv2.morphologyEx(alpha,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
    # despill
    rgb=a.copy(); lim=np.maximum(r,b)+10; rgb[...,1]=np.minimum(g,lim)
    return np.dstack([np.clip(rgb,0,255).astype(np.uint8),alpha])
def panels(path):
    im=Image.open(path); W,H=im.size; rgba=key(im); out=[]
    for (x0,y0) in [(0,0),(W//2,0),(0,H//2),(W//2,H//2)]:
        out.append(rgba[y0:y0+H//2,x0:x0+W//2])
    return out
def body_bbox(p):
    al=(p[...,3]>128).astype(np.uint8)*255
    k=cv2.getStructuringElement(cv2.MORPH_RECT,(17,17))
    core=cv2.morphologyEx(al,cv2.MORPH_OPEN,k)
    ys,xs=np.where(core>0); return xs.min(),ys.min(),xs.max()+1,ys.max()+1
def build(path,bw,margin,out):
    ps=panels(path); frames=[]
    bb0=body_bbox(ps[0]); bb0w=bb0[2]-bb0[0]; sc=bw/bb0w; bh=int(round((bb0[3]-bb0[1])*sc))
    FW=bw+2*margin; FH=bh+2*margin
    for p in ps:
        x0,y0,x1,y1=body_bbox(p); s=sc; cxs=(x0+x1)/2; x0=int(round(cxs-bb0w/2)); x1=x0+bb0w; y0=y1-(bb0[3]-bb0[1])
        mx=int(margin/s); crop=p[max(0,y0-mx):y1+mx, max(0,x0-mx):x1+mx]
        # pad to exact frame in source px
        tw=int(round(crop.shape[1]*s)); th=int(round(crop.shape[0]*s))
        pm=crop.astype(np.float32); pm[...,:3]*=pm[...,3:4]/255.
        r=cv2.resize(pm,(max(1,tw),max(1,th)),interpolation=cv2.INTER_AREA)
        # nitidez: unsharp sobre RGB premultiplicado
        bl=cv2.GaussianBlur(r,(0,0),.9); r=np.clip(r+1.1*(r-bl),0,255)
        a=r[...,3:4]; rgb=np.where(a>1,r[...,:3]/np.maximum(a,1)*255,0)
        fr=np.zeros((FH,FW,4),np.float32)
        ox=margin-int(round((x0-max(0,x0-mx))*s)); oy=margin-int(round((y0-max(0,y0-mx))*s))
        for yy in range(r.shape[0]):
            Y=yy+oy
            if 0<=Y<FH:
                xs=max(0,-ox); xe=min(r.shape[1],FW-ox)
                if xe>xs: fr[Y,xs+ox:xe+ox,:3]=rgb[yy,xs:xe]; fr[Y,xs+ox:xe+ox,3:]=a[yy,xs:xe]*1
        frames.append(fr)
    # shared palette
    allpx=np.concatenate([f[f[...,3]>127][:,:3] for f in frames]).astype(np.uint8)
    pal=Image.fromarray(allpx.reshape(-1,1,3)).quantize(colors=40,method=Image.MEDIANCUT,dither=Image.NONE)
    res=[]
    for f in frames:
        hsv=cv2.cvtColor(f[...,:3].astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32); hsv[...,1]=np.clip(hsv[...,1]*1.12,0,255); hsv[...,2]=np.clip((hsv[...,2]-110)*1.18+110,0,255); fr2=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2RGB)
        rgb=Image.fromarray(fr2).quantize(palette=pal,dither=Image.NONE).convert('RGB')
        o=np.dstack([np.array(rgb),np.where(f[...,3]>127,255,0).astype(np.uint8)]); res.append(o)
    sheet=np.concatenate(res,axis=1); Image.fromarray(sheet).save(out); return FW,FH
if __name__=='__main__':
    p,bw,m,o=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
    print(build(p,bw,m,o))
