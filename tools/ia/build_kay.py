#!/usr/bin/env python3
"""Build original Kay HD action atlas from approved/source sheets.
Coordinates in native 60 px/tile; scale is shared per source sheet.
Requires Pillow + numpy, alongside conv.py. No artwork is synthesized here.
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image
from conv import key_image, resize_pixel
ROOT=Path(__file__).resolve().parents[2]
SRC=ROOT/'assets/ref/ia/kay'
DIRS=['front','side','back']
# Custom separators keep complete poses that overhang nominal grid divisions.
SHEETS={
 'idle': ([0,512,1024,1536],[0,512,1024], 124/480,1.12),
 'walk': ([0,384,768,1152,1536],[0,341,682,1024],124/318,1),
 'run': ([0,384,768,1152,1536],[0,341,682,1024],124/324,1),
 'work': ([0,384,768,1152,1536],[0,341,682,1024],117/324,1),
 'combat': ([0,384,768,1152,1536],[0,343,674,1024],124/327,1),
 'special': ([0,384,755,1080,1536],[0,342,673,1024],124/324,1),
 'modular_hands': ([0,512,1024,1536],[0,343,673,1024],124/324,1),
 'recovery': ([0,338,790,1115,1536],[0,329,662,1024],124/324,1),
}
# Hand grip coordinates in original source sheet pixels, manually inspected.
# Back-facing hands may be hidden by torso; the item is then drawn behind body.
GRIPS={
 'front_aim':(289,172), 'front_fire':(768,136), 'front_smash_ready':(1152,53),
 'side_aim':(368,474), 'side_fire':(828,451), 'side_smash_ready':(1155,387),
 'back_aim':(335,799), 'back_fire':(809,790), 'back_smash_ready':(1308,724),
 'front_smash_hit':(548,269), 'side_smash_hit':(613,580), 'back_smash_hit':(584,835),
 'front_work0':(238,179),'front_work1':(620,197),'front_work2':(1006,185),'front_work3':(1388,180),
 'side_work0':(263,513),'side_work1':(646,537),'side_work2':(1043,516),'side_work3':(1417,514),
 'back_work0':(273,789),'back_work1':(653,866),'back_work2':(1042,856),'back_work3':(1423,785),
}
# Recovery poses have deliberately different silhouettes. Use inspected world-
# contact pivots, not the sprite centre or the outer edge of extended hands.
RECOVERY_PIVOTS={
 'front_collapse':(185,291),'side_collapse':(191,623),'back_collapse':(219,973),
 'front_down':(547,264),'side_down':(557,575),'back_down':(555,912),
 'front_getup':(925,305),'side_getup':(918,622),'back_getup':(955,978),
 'front_dead':(1334,236),'side_dead':(1323,577),'back_dead':(1327,925),
}
frames=[]
for sheet,(xs,ys,scale,xmul) in SHEETS.items():
    img=key_image(Image.open(SRC/(sheet+'.png')),'magenta',62)
    for row in range(len(ys)-1):
        row_bboxes=[img.crop((xs[i],ys[row],xs[i+1],ys[row+1])).getchannel('A').getbbox() for i in range(len(xs)-1)]
        ground=max(b[3] for b in row_bboxes if b)
        for col in range(len(xs)-1):
            cell=img.crop((xs[col],ys[row],xs[col+1],ys[row+1]))
            bbox=cell.getchannel('A').getbbox()
            if bbox is None: raise ValueError(f'Empty cell {sheet} {row} {col}')
            if bbox[0]<=0 or bbox[1]<=0 or bbox[2]>=cell.width or bbox[3]>=cell.height:
                raise ValueError(f'Clipped cell {sheet} {row} {col} {bbox}')
            crop=cell.crop(bbox); bw,bh=crop.size
            w,h=round(bw*scale*xmul),round(bh*scale)
            raster=resize_pixel(crop,(w,h),128)
            alpha=np.asarray(raster.getchannel('A'))
            if sheet=='idle':
                key=('m_' if row else '')+DIRS[col]+'_idle'; direction=DIRS[col]
            else:
                direction=DIRS[row]
                key=direction+'_'+(sheet+str(col) if sheet in ('walk','run','work') else
                    (['aim','fire','hurt','fall'][col] if sheet=='combat' else
                     ['aim','fire','smash_ready'][col] if sheet=='modular_hands' else
                     ['collapse','down','getup','dead'][col] if sheet=='recovery' else ['smash_ready','smash_hit','revive','down'][col]))
            # Never include the old baked weapons or hammer in the runtime atlas.
            if (sheet=='combat' and col<2) or (sheet=='special' and col in (0,3)): continue
            # Anchors remain at the feet. Prone poses anchor to the body instead.
            if sheet=='recovery':
                ax,ay=RECOVERY_PIVOTS[key]
                px=round((ax-xs[col]-bbox[0])*scale*xmul);py=round((ay-ys[row]-bbox[1])*scale)
                if not (0<=px<w and 0<=py<h): raise ValueError(f'Contact pivot outside {key}: {px,py,w,h}')
            elif key.endswith('_down'):
                px,py=w//2,round(h*.75)
            else:
                lo,hi=(.40,.63) if sheet in ('walk','run') else (.77,1)
                yy,xx=np.where(alpha[int(h*lo):max(int(h*hi),int(h*lo)+1)]>0)
                px=round((float(xx.min())+float(xx.max())+1)/2) if len(xx) else w//2
                py=h+min(9,round((ground-bbox[3])*scale)) if sheet in ('walk','run') else h
            sockets={}
            if key in GRIPS:
                ax,ay=GRIPS[key]
                gx=round((ax-xs[col]-bbox[0])*scale*xmul);gy=round((ay-ys[row]-bbox[1])*scale)
                if not (0<=gx<w and 0<=gy<h): raise ValueError(f'Grip out of body bounds {key} {gx,gy,w,h}')
                sockets['hand']=[gx,gy]
            # A visual attachment for a carried bag; clothing/vest remain part of the body.
            if sheet!='recovery' and not key.endswith('_down'):
                sockets['bag']=[round(px + (-17 if direction=='side' else -20 if direction=='front' else 0)),round(h*.47)]
            frames.append((key,raster,[px,py],sheet,sockets))
# Compact fixed-cell atlas. Maximum width from prone sprite; height from standing.
cellw=max(f[1].width for f in frames)+4; cellh=max(f[1].height for f in frames)+4
cols=8;rows=(len(frames)+cols-1)//cols
atlas=Image.new('RGBA',(cellw*cols,cellh*rows))
sprites={}
for i,(key,frame,pivot,sheet,sockets) in enumerate(frames):
    x=i%cols*cellw+2;y=i//cols*cellh+2
    atlas.alpha_composite(frame,(x,y))
    sprites[key]={'rect':[x,y,frame.width,frame.height],'pivot':pivot,'sheet':sheet,'sockets':sockets}
meta={'version':3,'art_scale':2,'size':list(atlas.size),'sprites':sprites,'image':'kay_hd_atlas.png'}
atlas.save(ROOT/'assets/kay_hd_atlas.png',optimize=True)
(ROOT/'assets/kay_hd_atlas.json').write_text(json.dumps(meta,indent=2)+'\n')
(ROOT/'js/kay_hd_atlas.js').write_text('/* Generated by tools/ia/build_kay.py. */\nglobalThis.G=globalThis.G||{};G.KAY_HD_ATLAS='+json.dumps(meta,separators=(',',':'))+';\n')
print(f'{len(frames)} unique source poses; native atlas {atlas.width}×{atlas.height}')
