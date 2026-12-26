# His own wrinkles, brows and stubble, taken from the portrait the dialogue shows, onto the skin of the model.
from wang_shape import *
from PIL import Image,ImageFilter
P0=shape(wang(False));fl=floor_of(P0);V=metres(P0,fl);H=V[:BODY,2].max();F=BASE['faceVerts'].reshape(-1,4);FU=BASE['faceUVs'].reshape(-1,4);UV=BASE['uvs'].reshape(-1,2);ok=(F<BODY).all(1);F=F[ok];FU=FU[ok]
tri=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]);tuv=np.concatenate([FU[:,[0,1,2]],FU[:,[0,2,3]]]);n=np.cross(V[tri[:,1]]-V[tri[:,0]],V[tri[:,2]]-V[tri[:,0]]);N=np.zeros_like(V)
for k in range(3):np.add.at(N,tri[:,k],n)
N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
print('height',H)
# scale of the picks below: they were read off a head 1.8794 m up; heads scale with the body
def front(x,row):
    """The point of the face at x cm, row cm below the crown, seen from the front."""
    q=np.array([x/100*K,H-row/100*K]);a,b,c=(V[tri[:,i]][:,[0,2]] for i in range(3));d=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b[:,1]-a[:,1]);d[abs(d)<1e-12]=1e-12
    u=((q[0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(q[1]-a[:,1]))/d;v=((b[:,0]-a[:,0])*(q[1]-a[:,1])-(q[0]-a[:,0])*(b[:,1]-a[:,1]))/d;m=np.where((u>=0)&(v>=0)&(u+v<=1))[0];p=V[tri[m,0]]+u[m,None]*(V[tri[m,1]]-V[tri[m,0]])+v[m,None]*(V[tri[m,2]]-V[tri[m,0]]);return p[p[:,1].argmin()]
K=np.linalg.norm(joint(P0,'eye.L____head',fl)-joint(P0,'eye.R____head',fl))/.062
print('head scale',K)
picks=[((-4.4,12.6),(248,201),1),((-2.1,13.0),(280,198),1.5),((2.1,13.0),(315,187),1.5),((4.4,12.6),(346,174),1),((0,17.0),(313,222),1),((0,18.4),(318,238),1),((-1.9,17.4),(285,231),1),((1.9,17.4),(333,224),1),((-2.6,20.7),(288,271),1),((2.6,20.7),(343,253),1),((0,19.7),(317,254),.7),((0,21.7),(323,273),.7),((0,24.4),(320,312),1),((-9.5,13.2),(187,212),.4),((-8.2,17.7),(214,264),.5)]
X=np.array([front(*a) for a,_,_ in picks]);Y=np.array([b for _,b,_ in picks],float);w=np.array([c for *_,c in picks])
C0=np.array([0,V[:BODY][abs(V[:BODY,2]-(H-.13))<.02,1].mean(),H-.13])
def rot(r):
    a=np.linalg.norm(r)+1e-12;k=r/a;K_=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+np.sin(a)*K_+(1-np.cos(a))*K_@K_
B=np.array([[1,0,0],[0,0,-1],[0,1,0]],float) # model to camera: x right, y down, z away
def project(p,q):
    c=(p-C0)@rot(q[:3]).T@B.T;z=1+c[:,2]*q[6];return np.stack([q[4]+q[3]*c[:,0]/z,q[5]+q[3]*c[:,1]/z],1),c
q=np.array([0,0,0,1000.,300,200,.8]);lam=1e-2
def res(q):r=((project(X,q)[0]-Y)*w[:,None]).ravel();return np.concatenate([r,[(q[6]-.8)*8]])
step=np.array([1e-4,1e-4,1e-4,1e-1,1e-2,1e-2,1e-3])
for it in range(200):
    r=res(q);J=np.stack([(res(q+np.eye(7)[i]*step[i])-r)/step[i] for i in range(7)],1);A_=J.T@J;d=np.linalg.solve(A_+lam*np.diag(np.diag(A_)),-J.T@r);
    if (res(q+d)**2).sum()<(r**2).sum():q=q+d;lam*=.6
    else:lam*=3
P2,_=project(X,q);print('camera',q.round(3).tolist(),'off by px',np.linalg.norm(P2-Y,axis=1).round(1).tolist())
# what is left is his face against the model's: bend the picture smoothly to meet the marks
def tps(A,B_,reg):
    U=lambda r:np.where(r>0,r*r*np.log(r+1e-12),0);n=len(A);K_=U(np.linalg.norm(A[:,None]-A[None],axis=2))+np.eye(n)*reg;Q=np.c_[np.ones(n),A];M=np.block([[K_,Q],[Q.T,np.zeros((3,3))]]);s=np.linalg.solve(M,np.r_[B_,np.zeros((3,2))])
    return lambda p:U(np.linalg.norm(p[:,None]-A[None],axis=2))@s[:n]+np.c_[np.ones(len(p)),p]@s[n:]
edge=np.array([(170,90),(240,60),(330,70),(380,130),(385,220),(360,320),(250,340),(180,300)],float) # far from the face: leave alone
bend=tps(np.r_[P2,edge],np.r_[Y,edge],14.)
I=Image.open(GAME+'public/assets/characters/security/night-desk.webp').convert('RGB');img=np.asarray(I).astype(float)/255

from PIL import ImageDraw
M=Image.open(A+'textures/skin_middleage_asian_male.jpg').convert('RGB');Mo=Image.open(A+'textures/skin_old_asian_male.jpg').convert('RGB').resize(M.size);R=2048;print('skin',M.size)
skin=(np.asarray(M.resize((R,R),Image.LANCZOS)).astype(float)*.62+np.asarray(Mo.resize((R,R),Image.LANCZOS)).astype(float)*.38)/255
# every texel of the head: where it is in space
Hd=[k for k in range(len(tri)) if V[tri[k],2].min()>H-.30];pos=np.zeros((R,R,3),'f4');nor=np.zeros((R,R,3),'f4');has=np.zeros((R,R),bool)
for k in Hd:
    t=UV[tuv[k]].copy();t[:,0]*=R;t[:,1]=(1-t[:,1])*R;x0,y0=np.floor(t.min(0)-1).astype(int);x1,y1=np.ceil(t.max(0)+1).astype(int);x0=max(0,x0);y0=max(0,y0);x1=min(R-1,x1);y1=min(R-1,y1)
    gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);a,b,c=t;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-9:continue
    u=((gx-a[0])*(c[1]-a[1])-(c[0]-a[0])*(gy-a[1]))/d;v=((b[0]-a[0])*(gy-a[1])-(gx-a[0])*(b[1]-a[1]))/d;m=(u>=-.03)&(v>=-.03)&(u+v<=1.03)
    if not m.any():continue
    yy,xx=(gy[m]-.5).astype(int),(gx[m]-.5).astype(int);u=u[m][:,None];v=v[m][:,None];p=V[tri[k]];q3=N[tri[k]];pos[yy,xx]=p[0]*(1-u-v)+p[1]*u+p[2]*v;nor[yy,xx]=q3[0]*(1-u-v)+q3[1]*u+q3[2]*v;has[yy,xx]=True
def poly(pts,feather):
    m=Image.new('L',(I.width*4,I.height*4),0);ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in pts],fill=255);return np.asarray(m.filter(ImageFilter.GaussianBlur(feather*4)).resize(I.size,Image.BOX)).astype(float)/255
face=poly([(216,232),(211,200),(207,165),(206,135),(214,113),(236,103),(262,97),(296,90),(322,98),(336,124),(345,152),(357,186),(363,215),(362,250),(350,288),(322,309),(290,302),(258,288),(238,264),(226,246)],4)
hole=np.maximum.reduce([poly([(288,271),(300,262),(318,253),(330,251),(345,252),(341,262),(325,275),(303,278)],2.2),poly([(249,201),(257,193),(266,191),(276,195),(280,199),(268,203),(256,204)],1.1),poly([(315,187),(320,175),(330,170),(341,172),(346,175),(338,179),(326,183)],1.1)])
def blur(a,m,s):
    # blurred over the face only, so neither hair nor the wall behind him bleeds into it
    from numpy.fft import rfft2,irfft2
    h,w_=m.shape;fy=np.fft.fftfreq(h)[:,None];fx=np.fft.rfftfreq(w_)[None];g=np.exp(-2*(np.pi*s)**2*(fy**2+fx**2));f=lambda z:irfft2(rfft2(z)*g,s=(h,w_));k=f(m)+1e-4
    return np.stack([f(a[...,i]*m)/k for i in range(a.shape[2])],2)
lin=np.log(np.maximum(img,.02));solid=(poly([(212,232),(206,200),(201,165),(200,135),(210,108),(236,98),(262,94),(296,86),(326,94),(342,122),(352,152),(364,186),(368,215),(367,250),(354,292),(322,314),(288,306),(254,292),(234,268),(222,248)],1)>.5)*(1-hole);low=blur(lin,solid,9.);detail=lin-low;grey=detail.mean(2,keepdims=True);detail=grey*.62+detail*.38
def bilinear(a,p):
    x=np.clip(p[:,0]-.5,0,a.shape[1]-1.001);y=np.clip(p[:,1]-.5,0,a.shape[0]-1.001);i=x.astype(int);j=y.astype(int);u=(x-i)[:,None];v=(y-j)[:,None];a=a.reshape(a.shape[0],a.shape[1],-1);return a[j,i]*(1-u)*(1-v)+a[j,i+1]*u*(1-v)+a[j+1,i]*(1-u)*v+a[j+1,i+1]*u*v
def look(p,nn):
    px=project(p,q)[0];px=np.concatenate([bend(px[i:i+20000]) for i in range(0,len(px),20000)]);cam=(nn/(np.linalg.norm(nn,axis=1)[:,None]+1e-9)@rot(q[:3]).T)@B.T;ang=np.clip((-cam[:,2]-.12)/.5,0,1);return bilinear(detail,px),(bilinear(face,px)*(1-bilinear(hole,px)))[:,0]*ang**1.5
yy,xx=np.where(has);p=pos[yy,xx].astype(float);nn=nor[yy,xx].astype(float);d1,w1=look(p,nn);mir=np.array([-1,1,1]);d2,w2=look(p*mir,nn*mir);far=np.clip((p[:,0]-.030)/.012,0,1);w1=w1*(1-far*np.clip((p[:,2]-(H-.165))/.02,0,1));own=w1/(w1+1e-6+np.clip(.55-w1,0,1)*w2);D=np.zeros((R,R,3));W_=np.zeros((R,R));wt=np.maximum(w1,np.clip(.55-w1,0,1)/.55*w2);D[yy,xx]=(d1*own[:,None]+d2*(1-own)[:,None])*wt[:,None];W_[yy,xx]=wt
np.save(OUT+'detail.npy',D.astype('f4'));np.save(OUT+'pos.npy',np.where(has[...,None],pos,np.nan).astype('f4'));
