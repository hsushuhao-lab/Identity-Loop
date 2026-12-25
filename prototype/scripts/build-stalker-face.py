"""The face of the other duty doctor: public/assets/characters/witnesses/stalker.webp

He is the one who signed the wrong one of four names, so nobody can say whose face it is: the
portraits of the four doctors are brought onto the same landmarks (src/art/WitnessFace.js) and
laid over each other. What the night has done to him is painted on top. Needs numpy and Pillow.
"""
import sys,os
import numpy as np
from PIL import Image,ImageFilter
HERE=os.path.join(os.path.dirname(__file__),'..','public','assets','characters','witnesses')
N=414
# eyes, nose, mouth, chin, visible skin left and right: the rows of WitnessFace.js
ROWS=dict(resident=[177,154,268,154,226,224,226,266,226,319,97,93],office=[177,162,273,161,228,230,228,274,228,337,101,98],
          second=[171,141,265,141,216,212,218,251,218,315,103,102],bridge=[168,139,261,137,220,207,220,254,220,316,100,96])
AGED=dict(patrol=[v*414/512 for v in [208,186,307,184,258,256,260,305,260,370,119,115]],technician=[186,125,258,127,223,176,223,213,222,255,79,75])
OUT=[160,160,254,160,207,231,207,275,207,331,101,101]

def points(r):
    lx,ly,rx,ry,nx,ny,mx,my,cx,cy,l,ri=r;ex,ey=(lx+rx)/2,(ly+ry)/2;d=rx-lx
    return np.array([[lx,ly],[rx,ry],[nx,ny],[mx,my],[cx,cy],[ex-l,ey],[ex+ri,ey],[ex-l*.92,my],[ex+ri*.92,my],[ex,ey-d*.42],[ex,ey-d*1.0],
        [mx-d*.29,my],[mx+d*.29,my],[lx-d*.20,ly],[lx+d*.20,ly],[rx-d*.20,ry],[rx+d*.20,ry],[lx,ly-d*.24],[rx,ry-d*.24],
        [ex-d*2.2,ey-d*1.7],[ex+d*2.2,ey-d*1.7],[ex-d*2.2,cy+d*.8],[ex+d*2.2,cy+d*.8]],float)
def warp(name,row):
    im=np.asarray(Image.open(os.path.join(HERE,name+'.webp')).convert('RGB').resize((N,N),Image.LANCZOS),float)
    a,b=points(OUT),points(row);n=len(a)           # thin plate from the common face back into the portrait
    def U(r2):return np.where(r2>0,r2*np.log(r2+1e-12),0)
    K=U(((a[:,None]-a[None])**2).sum(-1))+np.eye(n)*40;P=np.c_[np.ones(n),a];L=np.zeros((n+3,n+3));L[:n,:n]=K;L[:n,n:]=P;L[n:,:n]=P.T
    w=np.linalg.solve(L,np.r_[b,np.zeros((3,2))]);yy,xx=np.mgrid[0:N,0:N];q=np.c_[xx.ravel(),yy.ravel()].astype(float)
    s=U(((q[:,None]-a[None])**2).sum(-1))@w[:n]+np.c_[np.ones(len(q)),q]@w[n:]
    x=np.clip(s[:,0],0,N-1.001);y=np.clip(s[:,1],0,N-1.001);i,j=x.astype(int),y.astype(int);u,v=(x-i)[:,None],(y-j)[:,None]
    return ((im[j,i]*(1-u)+im[j,i+1]*u)*(1-v)+(im[j+1,i]*(1-u)+im[j+1,i+1]*u)*v).reshape(N,N,3)
blur=lambda a,r:np.asarray(Image.fromarray(np.uint8(np.clip(a,0,255))).filter(ImageFilter.GaussianBlur(r)),float)
detail=lambda a,r:a-blur(a,r)
yy,xx=np.mgrid[0:N,0:N].astype(float)
def spot(x,y,w,h,turn=0):
    c,s=np.cos(turn),np.sin(turn);u=(xx-x)*c+(yy-y)*s;v=-(xx-x)*s+(yy-y)*c;return np.exp(-(u/w)**2-(v/h)**2)[...,None]
def line(pts,w):
    m=np.zeros((N,N));p=np.array(pts,float)
    for a,b in zip(p[:-1],p[1:]):
        d=b-a;t=np.clip(((xx-a[0])*d[0]+(yy-a[1])*d[1])/(d@d),0,1);m=np.maximum(m,np.exp(-((xx-a[0]-t*d[0])**2+(yy-a[1]-t*d[1])**2)/(w*w)))
    return m[...,None]
four={k:warp(k,r) for k,r in ROWS.items()};old={k:warp(k,r) for k,r in AGED.items()}
light=[blur(v,14).mean((0,1)) for v in four.values()];same=np.mean(light,0);four={k:v*(same/l) for (k,v),l in zip(four.items(),light)}
base=np.mean([four[k] for k in four],0)
# An average is soft. The fine grain of skin comes back from single faces: half of it from an older one.
face=base+.55*detail(four['bridge'],5)+.30*detail(four['office'],4)+.62*detail(old['patrol'],6)
lx,ly,rx,ry,nx,ny,mx,my,cx,cy,_,_=OUT
eyes=spot(lx,ly,27,13)+spot(rx,ry,27,13);eyes=np.clip(eyes*1.25,0,1);face=face*(1-eyes)+(base*.35+four['bridge']*.65)*eyes
mouth=np.clip(spot(mx,my,34,13)*1.2,0,1);face=face*(1-mouth)+(four['office']*.6+base*.4)*mouth
# Drained: less blood in it, more green, and lower.
grey=face.mean(-1,keepdims=True);face=grey+(face-grey)*.62;face*=np.array([.90,.905,.86])
mul=np.ones((N,N,1))
for x,s in ((lx,-1),(rx,1)):
    mul*=1-.44*spot(x-s*2,ly-15,27,10)                 # under the brow
    mul*=1-.30*spot(x,ly+17,21,8,s*.18)                 # what no sleep leaves
    mul*=1-.36*line([(x-s*20,ly+19),(x-s*6,ly+25),(x+s*13,ly+21)],2.4)
    mul*=1-.34*spot(x+s*31,ly+64,17,30,-s*.35)          # hollow cheek
    mul*=1-.46*line([(nx+s*17,ny-7),(nx+s*27,ny+12),(nx+s*33,ny+34),(nx+s*32,ny+50)],3.0)  # from the nose to the mouth
    mul*=1-.30*line([(mx+s*28,my+4),(mx+s*31,my+18)],3.0)
    mul*=1-(.24 if s<0 else .17)*line([(207+s*9,ly-8),(207+s*8,ly-17),(207+s*(5 if s<0 else 9),ly-30)],2.6)   # drawn together
    mul*=1-.18*spot(x+s*46,ly-20,16,30)
    mul*=1+.10*spot(x+s*14,ly+34,17,7,s*.3)             # cheekbone
for y,k in ((ly-46,.20),(ly-58,.17),(ly-71,.13)):mul*=1-k*line([(168,y+3),(190,y),(207,y+2),(226,y-1),(248,y+4)],1.7)
mul*=1-.30*line([(mx-24,my+1),(mx,my-1),(mx+24,my+1)],1.7)
face*=mul
# Red along the lids: the eyes of somebody who has been awake since yesterday evening.
rim=np.clip(sum(line([(x-19,ly+3),(x-8,ly+8),(x+8,ly+8),(x+19,ly+3)],2.6) for x in (lx,rx)),0,1);face=face*(1-rim*[.03,.13,.12])+rim*[3,0,0]
# Two days without a razor, uneven, thin on the cheeks.
rng=np.random.default_rng(316);hair=np.zeros((N,N));
where=(np.clip(spot(mx,my+34,58,30)+spot(mx-46,my+16,22,40,.3)+spot(mx+46,my+16,22,40,-.3)+.9*spot(mx,my-17,30,9),0,1)*(1-np.clip(spot(mx,my+1,29,9)*1.3,0,1)))[...,0]
for _ in range(15000):
    x,y=rng.integers(60,354),rng.integers(200,372)
    if rng.random()<where[y,x]*.85:
        a=np.pi/2+(x-mx)*.006+rng.normal(0,.45);l=rng.uniform(.8,2.4)
        for t in np.linspace(0,l,5):
            u,v=int(x+np.cos(a)*t),int(y+np.sin(a)*t)
            if v<N:hair[v,u]=min(1,hair[v,u]+.26)
hair=np.asarray(Image.fromarray(np.uint8(hair*255)).filter(ImageFilter.GaussianBlur(.75)),float)/255
face*=1-.58*hair[...,None]-.20*where[...,None]*np.array([1,.96,.90])
# Wet: a little light on the forehead, the nose and the lower lip. A cut that has closed.
face+=16*spot(196,ly-52,26,10,.1)+12*spot(207,ly+36,5,20)+9*spot(mx,my+9,15,3.5)
cut=line([(266,ly+36),(279,ly+50),(284,ly+64)],1.3);face=face*(1-.55*cut)+cut*np.array([34,9,8])
# Dark whites, and in each eye one small point of light.
for x in (lx,rx):
    e=np.clip(spot(x,ly+1,17,6)*1.4,0,1);bright=np.clip((face.mean(-1,keepdims=True)-70)/90,0,1);face=face*(1-e*bright*.40)
    face+=95*spot(x-3.5,ly-3.5,1.7,1.5)
face=np.clip(face,0,255);im=Image.fromarray(np.uint8(face)).filter(ImageFilter.UnsharpMask(1.2,70,2))
im.save(os.path.join(HERE,'stalker.webp'),quality=82,method=6)
if len(sys.argv)>1:im.resize((828,828),Image.LANCZOS).save(sys.argv[1])
print('stalker.webp',os.path.getsize(os.path.join(HERE,'stalker.webp')),'bytes; landmarks',OUT)
