# A portrait for somebody who has none: person_picture.py [<id> ...]. Two of the portraits there are, laid over each
# other mark by mark: hair, clothes and light of the one, eyes and brows of the other, and a nose, a mouth and cheeks that lie
# between. The clothes are dyed and the hair has the years it should have. The marks of the result are the marks of
# people.py, so that person_face.py can make the figure after it, like everybody else's. No face of a living person is in it:
# all of them were made for this game. Writes public/assets/characters/witnesses/<id>.webp.
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from pack import GAME
from people import P,MIX,CLOTHES,LOCKS
W=GAME+'public/assets/characters/witnesses/';N=414
load=lambda i:np.asarray(Image.open(W+i+'.webp').convert('RGB').resize((N,N),Image.LANCZOS)).astype(float)/255
def marks(who):return np.array(who['eyes']+who['lids']+who['brows']+who['nose']+who['mouth']+who['lobes']+[who['chin']],float)
def tps(A,B,reg=4.):
    U=lambda r:np.where(r>0,r*r*np.log(r+1e-12),0);n=len(A);K=U(np.linalg.norm(A[:,None]-A[None],axis=2))+np.eye(n)*reg;Q=np.c_[np.ones(n),A];M=np.block([[K,Q],[Q.T,np.zeros((3,3))]]);s=np.linalg.solve(M,np.r_[B,np.zeros((3,2))])
    return lambda p:U(np.linalg.norm(p[:,None]-A[None],axis=2))@s[:n]+np.c_[np.ones(len(p)),p]@s[n:]
gy,gx=np.mgrid[0:N,0:N].astype(float);PX=np.c_[gx.ravel(),gy.ravel()]
def bil(a,p):
    x=np.clip(p[:,0],0,N-1.001);y=np.clip(p[:,1],0,N-1.001);i=x.astype(int);j=y.astype(int);u=(x-i)[:,None];v=(y-j)[:,None];a=a.reshape(N,N,-1);return a[j,i]*(1-u)*(1-v)+a[j,i+1]*u*(1-v)+a[j+1,i]*(1-u)*v+a[j+1,i+1]*u*v
def warp(a,f):q=np.concatenate([f(PX[i:i+20000]) for i in range(0,len(PX),20000)]);return bil(a,q).reshape(N,N,-1)
def blur(a,s):
    k=int(s*3)+1;q=np.pad(a,((k,k),(k,k),(0,0)),'edge');h,w=q.shape[:2];g=np.exp(-2*(np.pi*s)**2*(np.fft.fftfreq(h)[:,None]**2+np.fft.rfftfreq(w)[None]**2))[...,None];return np.fft.irfft2(np.fft.rfft2(q,axes=(0,1))*g,s=(h,w),axes=(0,1))[k:-k,k:-k]
def poly(pts,soft):
    m=Image.new('L',(N*2,N*2),0);ImageDraw.Draw(m).polygon([(x*2,y*2) for x,y in pts],fill=255);return np.asarray(m.filter(ImageFilter.GaussianBlur(soft*2)).resize((N,N),Image.BOX)).astype(float)[...,None]/255
def outline(who,inset=9):
    s=who['sides'];c=who['chin'];left=[(l+inset,y) for y,l,r in s];right=[(r-inset,y) for y,l,r in s];top=[(x+(6 if x<N/2 else -6),y+inset) for x,y in who['top']]
    return top+right+[(right[-1][0]*.5+c[0]*.5,c[1]-14),(c[0],c[1]-6),(left[-1][0]*.5+c[0]*.5,c[1]-14)]+left[::-1]
EDGE=np.array([(0,0),(138,0),(276,0),(413,0),(0,413),(138,413),(276,413),(413,413),(0,138),(0,276),(413,138),(413,276)],float)
lum=lambda a:(a@np.array([.30,.59,.11]))[...,None]
def make(i):
    m=MIX[i];who=P[i];A,B=P[m['a']],P[m['b']];ia,ib=load(m['a']),load(m['b']);Y,YA,YB=marks(who),marks(A),marks(B)
    a=warp(ia,tps(np.r_[Y,EDGE],np.r_[YA,EDGE]));fb=tps(np.r_[Y,who['sides_b']] if 'sides_b' in who else Y,YB,30.);b=warp(ib,fb)
    fa=tps(np.r_[Y,EDGE],np.r_[YA,EDGE]);face=np.minimum(warp(poly(outline(A),6),fa),warp(poly(outline(B),6),fb));face=blur(face,3.)
    # light and colour of a, features of b
    la,lb=np.log(np.maximum(a,.02)),np.log(np.maximum(b,.02));w=np.maximum(face,1e-3);sig=26.;low=lambda l:blur(l*w,sig)/(blur(w,sig)+1e-4);ha,hb=la-low(la),lb-low(lb)
    e=who['eyes'];br=who['brows'];l,r=e[0][0]-20,e[3][0]+20;t=min(y for _,y in br)-13;d=max(y for _,y in who['lids'])+15
    eyes=poly([(l,t+8),(br[1][0],t),(br[4][0],t),(r,t+8),(r-2,d-4),(e[2][0]-4,d),(e[1][0]+4,d),(l+2,d-4)],5);mo=who['mouth'];mouth=poly([(mo[0][0]-14,mo[2][1]-10),(mo[1][0]+14,mo[2][1]-10),(mo[1][0]+10,mo[4][1]+12),(mo[0][0]-10,mo[4][1]+12)],6)
    k=np.clip(m.get('share',.55)*(1-eyes)*(1-mouth)+eyes*m.get('eyes',1.)+mouth*m.get('mouth',0.),0,1);mix=ha*(1-k)+hb*k
    out=np.exp(la*(1-face)+(low(la)+mix*m.get('depth',1.10))*face)
    if 'dye' in m: # a cloth dyed: what lies in the clothes and has the seed's colour
        seed,colour,reach,keep=m['dye'];z=warp(np.maximum.reduce([poly(r,1.6) for r in CLOTHES[m['a']]]),fa);s_=np.median(np.array([a[y-3:y+4,x-3:x+4].reshape(-1,3) for x,y in seed]).reshape(-1,3),0);ch=lambda q:q/(q.sum(-1,keepdims=True)+.02);dist=np.linalg.norm(ch(blur(a,1.2))-ch(s_),axis=-1,keepdims=True)
        z=blur(z*np.clip((reach-dist)/(reach*.4),0,1)*np.clip((lum(a)/float(lum(s_[None])[0,0])-.16)/.14,0,1),.8);L=lum(out);base=(z*L).sum()/(z.sum()+1e-6);out=out*(1-z)+z*(np.clip(np.array(colour)*(L/base)**m.get('grain',.92),0,1)*(1-keep)+out*keep)
    if 'hair' in m: # greyer, or darker
        amount,tone=m['hair'];z=warp(np.maximum.reduce([poly(r,5) for r in LOCKS[m['a']]]),fa);L=lum(out);skin=np.clip((out[...,:1]-out[...,2:]-.055)/.07,0,1)*np.clip((L-.14)/.10,0,1);z=z*(1-blur(skin,1.2))
        if amount>0:g=np.clip(L*(1+1.7*amount)+.13*amount,0,.84);out=out*(1-z*amount)+np.array(tone)*g*z*amount
        else:out=out*(1+z*amount)
    fine=out-blur(out,1.1);out=np.clip(out+fine*.35*face,0,1)
    Image.fromarray((out*255+.5).astype('u1')).save(W+i+'.webp',quality=90,method=6);return out
if __name__=='__main__':
    for i in sys.argv[1:] or MIX:make(i);print(i)
