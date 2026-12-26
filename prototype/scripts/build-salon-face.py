"""The face of 寶珠姨 (理髮部): a new person put together from four of the game's own painted ones.

Eyes, mouth and nose come from three portraits, laid over one set of landmarks and blended into
the head of a fourth; hair and clothes are dyed. Landmarks match `salon` in src/art/WitnessFace.js.
Needs opencv-python, scipy, numpy and pillow. Run in prototype/: python scripts/build-salon-face.py
"""
from pathlib import Path
from PIL import Image
import cv2,numpy as np
from scipy.interpolate import RBFInterpolator
P=str(Path(__file__).resolve().parent.parent/'public/assets/characters/witnesses')+'/'
S=2;N=414*S
def load(n):
    return cv2.resize(cv2.imread(P+n+'.webp'),(N,N),interpolation=cv2.INTER_CUBIC)
# pupils, nose base, lips, chin, jaw at the mouth, cheeks at the eyes, brow middles, forehead
L={'clerk':[(170,166),(250,165),(212,222),(213,261),(213,305),(140,258),(284,257),(127,170),(296,168),(163,146),(254,143),(211,110)],
 'mother':[(174,161),(254,158),(214,216),(215,252),(215,303),(139,250),(290,250),(125,162),(301,159),(168,137),(258,134),(213,98)],
 'volunteer':[(170,153),(248,154),(208,210),(208,242),(208,300),(116,245),(300,245),(108,155),(306,155),(163,126),(255,126),(208,85)],
 'cleaner':[(184,154),(265,152),(228,214),(229,256),(229,303),(150,252),(303,250),(140,156),(318,152),(176,130),(272,128),(226,95)]}
target=[(170,166),(250,165),(212,219),(213,255),(213,305),(138,256),(286,255),(126,170),(297,168),(163,143),(255,141),(211,108)]
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
def warp(n):
    dst=np.array(target+[(0,0),(414,0),(0,414),(414,414)],float)*S;src=np.array(L[n]+[(0,0),(414,0),(0,414),(414,414)],float)*S
    step=8;gy,gx=np.mgrid[0:N+step:step,0:N+step:step];m=RBFInterpolator(dst,src,kernel='thin_plate_spline',smoothing=2)(np.stack([gx.ravel(),gy.ravel()],1).astype(float))
    mx=cv2.resize(m[:,0].reshape(gx.shape).astype(np.float32),None,fx=step,fy=step,interpolation=cv2.INTER_LINEAR);my=cv2.resize(m[:,1].reshape(gx.shape).astype(np.float32),None,fx=step,fy=step,interpolation=cv2.INTER_LINEAR)
    o=int(step/2);mx=mx[o:o+N,o:o+N];my=my[o:o+N,o:o+N]
    return cv2.remap(load(n),mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
W={n:warp(n) for n in L}
def ell(cx,cy,rx,ry,soft):
    m=np.zeros((N,N),np.float32);cv2.ellipse(m,(int(cx*S),int(cy*S)),(int(rx*S),int(ry*S)),0,0,360,1,-1);return cv2.GaussianBlur(m,(0,0),soft*S)
def match(src,ref,mask):
    a=cv2.cvtColor(src,cv2.COLOR_BGR2LAB).astype(np.float32);b=cv2.cvtColor(ref,cv2.COLOR_BGR2LAB).astype(np.float32);w=mask>.5
    for c in range(3):
        k=min(1.25,max(.8,b[...,c][w].std()/max(1,a[...,c][w].std())));a[...,c]=(a[...,c]-a[...,c][w].mean())*k+b[...,c][w].mean()
    return cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
def clone(base,src,cx,cy,rx,ry):
    m=np.zeros((N,N),np.uint8);cv2.ellipse(m,(int(cx*S),int(cy*S)),(int(rx*S),int(ry*S)),0,0,360,255,-1);x,y,w,h=cv2.boundingRect(m);return cv2.seamlessClone(src,base,m,(x+w//2,y+h//2),cv2.NORMAL_CLONE)
base=W['clerk'].copy();face=ell(212,205,80,100,1)
out=clone(base,match(W['mother'],base,face),211,168,74,40)          # eyes and brows
out=clone(out,match(W['volunteer'],base,face),213,254,56,40)        # mouth and the folds beside it
out=clone(out,match(W['cleaner'],base,face),212,206,24,24)          # nose
# hair: an auburn dye that is growing out; blouse: a dusty mauve, over it the straps of an apron
lab=cv2.cvtColor(out,cv2.COLOR_BGR2LAB).astype(np.float32);hsv=cv2.cvtColor(out,cv2.COLOR_BGR2HSV);v=hsv[...,2].astype(np.float32)/255
dark=np.clip((.42-cv2.GaussianBlur(v,(0,0),1.5))/.14,0,1);green=np.clip((lab[...,1]-121)/5,0,1)          # the wall behind her is green, hair is not
hair=np.clip(ell(207,136,168,146,4)-ell(212,212,74,92,3)*1.3-ell(212,146,58,38,4),0,1)*np.maximum(dark,.0)*np.maximum(green,.25)
hair=cv2.GaussianBlur(hair,(0,0),1.2);root=np.clip((yy/S-20)/80,0,1)
lab[...,1]+=hair*(3+5*root);lab[...,2]+=hair*(3+5*root);lab[...,0]+=hair*3
red=((hsv[...,0]<11)|(hsv[...,0]>169))&(hsv[...,1]>112)&(v<.62);low=np.clip((yy/S-283-34*np.exp(-((xx/S-212)/60)**4))/6,0,1)
m=cv2.morphologyEx((red&(low>.5)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
n,ids,st,_=cv2.connectedComponentsWithStats(m);m=np.isin(ids,[k for k in range(1,n) if st[k,4]>9000]).astype(np.float32);loose=((hsv[...,0]<14)|(hsv[...,0]>165))&(hsv[...,1]>80)&(v<.5)&(low>.5);m=np.maximum(m,(cv2.dilate(m.astype(np.uint8),np.ones((13,13),np.uint8))>0)&loose).astype(np.float32);cl=cv2.GaussianBlur(m,(0,0),1.4)
cloth=lab.copy();cloth[...,1]=128+(lab[...,1]-128)*.34+2;cloth[...,2]=128+(lab[...,2]-128)*.10-7;cloth[...,0]=lab[...,0]*1.20+5
strap=np.zeros((N,N),np.float32)
for pts in ([(92,303),(122,292),(142,414),(104,414)],[(330,303),(300,292),(282,414),(320,414)]):cv2.fillPoly(strap,[np.int32(np.array(pts)*S)],1)
strap=cv2.GaussianBlur(strap,(0,0),1.6);edge=cv2.GaussianBlur(strap,(0,0),5)-strap
apron=lab.copy();apron[...,0]=lab[...,0]*1.38+20;apron[...,1]=128-5+(lab[...,1]-140)*.06;apron[...,2]=128+7+(lab[...,2]-138)*.06
cloth[...,0]-=np.clip(edge,0,1)*26;cloth=cloth*(1-strap[...,None])+apron*strap[...,None]
lab=lab*(1-cl[...,None])+cloth*cl[...,None]
out=cv2.cvtColor(np.clip(lab,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
small=cv2.cvtColor(cv2.resize(out,(414,414),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB)
Image.fromarray(small).save(P+'salon.webp',quality=88,method=6)
