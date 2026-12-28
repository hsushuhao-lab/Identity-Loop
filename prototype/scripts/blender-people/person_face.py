# The face: the shapes that bring the model's marks onto the marks of the portrait, and the portrait's own skin laid over them.
from human import *
from people import P as PEOPLE
from PIL import Image,ImageFilter,ImageDraw
from scipy.optimize import lsq_linear
F_=BASE['faceVerts'].reshape(-1,4);FU_=BASE['faceUVs'].reshape(-1,4);_ok=(F_<BODY).all(1);SKF=F_[_ok];SKU=FU_[_ok];UV=BASE['uvs'].reshape(-1,2)
TRI=np.concatenate([SKF[:,[0,1,2]],SKF[:,[0,2,3]]]);TUV=np.concatenate([SKU[:,[0,1,2]],SKU[:,[0,2,3]]])
def macro(who):
    W=male(who['age'],who['muscle'],who['weight'],who['height'])
    if who['sex']=='female':
        O={}
        for k,v in W.items():
            q=k.replace('-male-','-female-').replace('/male-','/female-');assert q in T,q;O[q]=v
        W=O
    return W|who.get('body',{})
def normals(V):
    n=np.cross(V[TRI[:,1]]-V[TRI[:,0]],V[TRI[:,2]]-V[TRI[:,0]]);N=np.zeros_like(V)
    for k in range(3):np.add.at(N,TRI[:,k],n)
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-12)
B=np.array([[1,0,0],[0,0,-1],[0,1,0]],float) # model to camera: x right, y down, z away
def rot(r):
    a=np.linalg.norm(r)+1e-12;k=r/a;K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def project(p,q,C0):c=(p-C0)@rot(q[:3]).T@B.T;z=1+c[:,2]*q[6];return np.stack([q[4]+q[3]*c[:,0]/z,q[5]+q[3]*c[:,1]/z],1),c
# marks of the bare model, in cm from the middle and below the crown of a head this size
MARKS=dict(eyes=[(-4.4,12.6),(-2.1,13.0),(2.1,13.0),(4.4,12.6)],lids=[(-3.2,12.05),(-3.2,13.45),(3.2,12.05),(3.2,13.45)],brows=[(-5.1,11.3),(-3.4,10.55),(-1.35,11.2),(1.35,11.2),(3.4,10.55),(5.1,11.3)],nose=[(0,17.0),(0,18.4),(-1.9,17.4),(1.9,17.4)],mouth=[(-2.6,20.7),(2.6,20.7),(0,19.7),(0,20.75),(0,21.8)],lobes=[(-8.3,17.9),(8.3,17.9)])
WT=dict(eyes=1.3,lids=1.0,brows=.6,nose=1.2,mouth=1.2,lobes=.35)
def mark_vertices():
    from wang_shape import wang
    P0=shape(wang(False));fl=floor_of(P0);V=metres(P0,fl);H=V[:BODY,2].max();K=.94168;N=normals(V);out={}
    front=np.where((np.arange(len(V))<BODY)&(N[:,1]<.15)&(V[:,2]>H-.30))[0]
    for g,l in MARKS.items():
        out[g]=[]
        for x,row in l:
            d=(V[front][:,[0,2]]-[x/100*K,H-row/100*K]);s=np.hypot(*d.T)+np.where(g!='lobes',np.maximum(0,V[front,1]-V[front,1].min()-.055),0);out[g].append(int(front[s.argmin()]))
    chin=front[abs(V[front,0])<.004];z=V[chin,2];c=chin[(z<H-.215*K-.01)&(z>H-.262)];out['chin']=[int(c[(V[c,2]*1.0+V[c,1]*.55).argmin()])];return out
MV=mark_vertices();EAR=np.zeros(len(BASE['positions'])//3,bool)
for n_ in T:
    if n_.startswith('ears/'):i_,_=target(n_);EAR[i_]=True
_w=np.zeros(len(EAR));_o=BASE['wOff'];_nk={i for i,b in enumerate(META['bones']) if b['name'] in('neck01','neck02','neck03')}
for v_ in range(BODY):_w[v_]=sum(BASE['wVal'][i] for i in range(_o[v_],_o[v_+1]) if int(BASE['wBone'][i]) in _nk)
SIDE=(np.arange(len(EAR))<BODY)&~EAR&(_w<.25)
SKIP=('scale-vert','trans','ears/','eye-trans-','head-back','neck/','head-scale-depth','head-age','eye-push','head-angle')
KEEP=('nose-trans-up','nose-trans-down','mouth-trans-up','mouth-trans-down','eye-trans','nose-scale-vert','forehead-scale-vert','head-scale-vert','cheek-trans')
def moves():
    """Every shape of the face as a symmetrical move: {name: [targets]}"""
    M={}
    for n in T:
        g,s=n.split('/',1)
        if g not in('head','forehead','eyebrows','eyes','nose','mouth','cheek','chin'):continue
        if any(w in n for w in SKIP) and not any(w in n for w in KEEP):continue
        if s.startswith('r-'):continue
        if s in('nose-trans-in','nose-trans-out','mouth-trans-in','mouth-trans-out'):continue
        M[n]=[n]+([g+'/r-'+s[2:]] if s.startswith('l-') else [])
    return M
def marks(who):return np.array(who['eyes']+who['lids']+who['brows']+who['nose']+who['mouth']+who['lobes']+[who['chin']],float)
def fit_face(who,rounds=7,ridge=2.6):
    W=macro(who);P0=shape(W);M=moves();names=list(M);ids=[v for g in('eyes','lids','brows','nose','mouth','lobes','chin') for v in MV[g]];Y=marks(who);wt=np.array([WT.get(g,1.) for g in('eyes','lids','brows','nose','mouth','lobes','chin') for _ in MV[g]])
    Dt=np.zeros((len(names),len(P0),3),'f4')
    for k,n in enumerate(names):
        for t in M[n]:i,d=target(t);Dt[k,i]+=d
    Dm=np.stack([Dt[...,0],-Dt[...,2],Dt[...,1]],2)*.1;x=np.zeros(len(names));nod=who.get('nod',0);q=np.array([nod,0,0,1000.,Y[:4,0].mean(),Y[:4,1].mean(),.55]);fl=floor_of(P0);V0=metres(P0,fl);H=V0[:BODY,2].max();C0=np.array([0,V0[MV['eyes'][0],1]+.05,V0[MV['eyes'],2].mean()])
    def edges(V,q):
        side=SIDE&(V[:,2]>V[MV['chin'][0],2]-.012) if nod else SIDE # bowed, the shoulders stand beside the jaw
        px,_=project(V[side],q,C0);idx=np.where(side)[0];o=[];y=[]
        for row,l,r in who['sides']:
            m=np.where(abs(px[:,1]-row)<5)[0]
            if len(m):o+=[idx[m[px[m,0].argmin()]],idx[m[px[m,0].argmax()]]];y+=[l,r]
        return o,y
    if nod:wt[[i for i,v in enumerate(ids) if v in MV['lobes']]]=.08 # a bowed head: a known angle, an ordinary lens, and the ears tell nothing
    # what is under the hair is not to be guessed at from the jaw
    stiff=np.array([4. if n.startswith('head/') else 1. for n in names])
    for it in range(rounds):
        V=V0+np.tensordot(x,Dm,1);ed,ey=edges(V,q) if it else ([],[]);I=ids+ed
        def res(q):
            p,_=project(V[I],q,C0);r=(p-np.r_[Y,np.c_[ey,np.zeros(len(ey))]] if ed else p-Y);
            if ed:r[len(ids):,1]=0
            return np.concatenate([(r*np.r_[wt,np.full(len(ed),.8)][:,None]).ravel(),[*(((q[6]-.55)*30,q[0]*25) if not nod else ((q[6]-.8)*160,(q[0]-nod)*160)),q[1]*40,q[2]*20]])
        st=np.array([1e-4,1e-4,1e-4,1e-1,1e-2,1e-2,1e-3]);lam=1e-2
        for _ in range(60):
            r=res(q);A=np.stack([(res(q+np.eye(7)[i]*st[i])-r)/st[i] for i in range(7)],1);h=A.T@A;d=np.linalg.solve(h+lam*np.diag(np.diag(h)),-A.T@r)
            if (res(q+d)**2).sum()<(r**2).sum():q=q+d;lam*=.5
            else:lam*=4
        # and now the shapes: near enough linear in the picture
        p0,_=project(V[I],q,C0);R=rot(q[:3]).T@B.T;c=(V[I]-C0)@R;z=1+c[:,2]*q[6];dc=Dm[:,I]@R;ju=q[3]*(dc[...,0]/z-c[:,0]*dc[...,2]*q[6]/z**2);jv=q[3]*(dc[...,1]/z-c[:,1]*dc[...,2]*q[6]/z**2);ww=np.r_[wt,np.full(len(ed),.8)];goal=np.r_[Y,np.c_[ey,np.zeros(len(ey))]] if ed else Y;ru=(goal[:,0]-p0[:,0])*ww;rv=(goal[:,1]-p0[:,1])*ww;rv[len(ids):]=0;jv=jv*ww;jv[:,len(ids):]=0
        A=np.concatenate([(ju*ww).T,jv.T,np.diag(stiff)*ridge]);b=np.concatenate([ru+(ju*ww).T@x,rv+jv.T@x,np.zeros(len(names))]);x=lsq_linear(A,b,(0,1.0)).x
    V=V0+np.tensordot(x,Dm,1);p,_=project(V[ids],q,C0);print('off by px, mean',np.linalg.norm(p-Y,axis=1).mean().round(2),'worst',np.linalg.norm(p-Y,axis=1).max().round(1),'turned',q[:3].round(3).tolist())
    F={t:float(x[k]) for k,n in enumerate(names) if x[k]>.02 for t in M[n]};print(sorted(((round(v,2),k) for k,v in F.items() if '/r-' not in k),reverse=True)[:14]);return {k:W.get(k,0)+F.get(k,0) for k in {**W,**F}},q,C0,p,Y
def tps(A,B_,reg):
    U=lambda r:np.where(r>0,r*r*np.log(r+1e-12),0);n=len(A);K=U(np.linalg.norm(A[:,None]-A[None],axis=2))+np.eye(n)*reg;Q=np.c_[np.ones(n),A];M=np.block([[K,Q],[Q.T,np.zeros((3,3))]]);s=np.linalg.solve(M,np.r_[B_,np.zeros((3,2))]);return lambda p:U(np.linalg.norm(p[:,None]-A[None],axis=2))@s[:n]+np.c_[np.ones(len(p)),p]@s[n:]
def blurfit(a,m,s):
    from numpy.fft import rfft2,irfft2
    h,w=m.shape;g=np.exp(-2*(np.pi*s)**2*(np.fft.fftfreq(h)[:,None]**2+np.fft.rfftfreq(w)[None]**2));f=lambda z:irfft2(rfft2(z)*g,s=(h,w));k=f(m)+1e-4;return np.stack([f(a[...,i]*m)/k for i in range(a.shape[2])],2)
def raster(tuv,vals,R,pad=.03):
    out=np.zeros((R,R,vals.shape[2]),'f4');has=np.zeros((R,R),bool)
    for t,val in zip(tuv,vals):
        t=t*[R,-R]+[0,R];x0,y0=np.maximum(np.floor(t.min(0)-1).astype(int),0);x1,y1=np.minimum(np.ceil(t.max(0)+1).astype(int),R-1);gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);a,b,c=t;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9 or not gx.size:continue
        u=((gx-a[0])*(c[1]-a[1])-(c[0]-a[0])*(gy-a[1]))/d;v=((b[0]-a[0])*(gy-a[1])-(gx-a[0])*(b[1]-a[1]))/d;m=(u>=-pad)&(v>=-pad)&(u+v<=1+pad)
        if not m.any():continue
        yy=(gy[m]-.5).astype(int);xx=(gx[m]-.5).astype(int);u=u[m][:,None];v=v[m][:,None];out[yy,xx]=val[0]*(1-u-v)+val[1]*u+val[2]*v;has[yy,xx]=True
    return out,has
def portrait(who_id,who,V,q,C0,p2,Y,R=2048,sigma=20.):
    """The portrait's skin on the sheet of the body: what is darker or lighter than its surroundings, and the colour of the whole."""
    H=V[:BODY,2].max();N=normals(V);I=Image.open(GAME+'public/assets/characters/witnesses/'+PEOPLE[who_id].get('photo',who_id)+'.webp').convert('RGB');I=I if I.width==414 else I.resize((414,414),Image.LANCZOS);img=np.asarray(I).astype(float)/255
    def poly(pts,f):
        m=Image.new('L',(I.width*4,I.height*4),0);ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in pts],fill=255);return np.asarray(m.filter(ImageFilter.GaussianBlur(f*4)).resize(I.size,Image.BOX)).astype(float)/255
    s=who['sides'];c=who['chin'];n=who['mouth'];left=[(l+7,y) for y,l,r in s];right=[(r-7,y) for y,l,r in s];low=[(left[-1][0]*.55+c[0]*.45,c[1]-14),(c[0]-14,c[1]-5),(c[0]+14,c[1]-5),(right[-1][0]*.55+c[0]*.45,c[1]-14)];outline=who['top']+right+low[::-1]+left[::-1];face=poly(outline,5)
    e=who['eyes'];ld=who['lids'];ey=lambda a,b,u,l:[a,((a[0]+u[0])/2,(a[1]+u[1])/2-2),u,((b[0]+u[0])/2,(b[1]+u[1])/2-1),b,((b[0]+l[0])/2,(b[1]+l[1])/2+1),l,((a[0]+l[0])/2,(a[1]+l[1])/2+1)]
    hole=np.maximum.reduce([poly(ey(e[0],e[1],ld[0],ld[1]),1.),poly(ey(e[3],e[2],ld[2],ld[3]),1.)]);lin=np.log(np.maximum(img,.02));specs=np.maximum.reduce([np.zeros(I.size[::-1])]+[poly(k,1.6) for k in who.get('skip',[])]);face=face*(1-np.clip(np.maximum.reduce([specs]+[poly(k,7) for k in who.get('skip',[])])*1.9,0,1));solid=(poly(outline,1)>.5)*(1-hole)*(specs<.05);lo=blurfit(lin,solid,sigma);det=lin-lo;g=det.mean(2,keepdims=True);det=g*.45+det*.55
    core=(specs<.05)&(poly([who['brows'][1],who['brows'][4],right[0],right[-1],left[-1],left[0]],1)>.5)&(hole<.1);tone=np.exp(np.median(lin[core],0));tone=np.array(who['tone']) if 'tone' in who else tone;print('skin tone',tone.round(3).tolist())
    bend=tps(np.r_[p2,[[90,60],[207,5],[330,60],[360,200],[340,380],[207,410],[70,380],[55,200]]],np.r_[Y,[[90,60],[207,5],[330,60],[360,200],[340,380],[207,410],[70,380],[55,200]]],12.)
    head=V[TRI][:,:,2].min(1)>H-.30;pn,has=raster(UV[TUV[head]],np.concatenate([V[TRI[head]],N[TRI[head]]],2),R);yy,xx=np.where(has);p=pn[yy,xx,:3].astype(float);nn=pn[yy,xx,3:].astype(float)
    def bil(a,p):
        x=np.clip(p[:,0]-.5,0,a.shape[1]-1.001);y=np.clip(p[:,1]-.5,0,a.shape[0]-1.001);i=x.astype(int);j=y.astype(int);u=(x-i)[:,None];v=(y-j)[:,None];a=a.reshape(a.shape[0],a.shape[1],-1);return a[j,i]*(1-u)*(1-v)+a[j,i+1]*u*(1-v)+a[j+1,i]*(1-u)*v+a[j+1,i+1]*u*v
    def look(p,nn):
        px=project(p,q,C0)[0];px=np.concatenate([bend(px[i:i+20000]) for i in range(0,len(px),20000)]);cam=(nn/(np.linalg.norm(nn,axis=1)[:,None]+1e-9)@rot(q[:3]).T)@B.T;ang=np.clip((-cam[:,2]-.18)/.4,0,1);return bil(det,px),(bil(face,px)*(1-bil(hole,px)))[:,0]*ang
    # nothing from the inside of the mouth or behind the lids
    d,w=look(p,nn);D=np.zeros((R,R,3),'f4');D[yy,xx]=d*w[:,None];Wt=np.zeros((R,R),'f4');Wt[yy,xx]=w;pos=np.full((R,R,3),np.nan,'f4');pos[yy,xx]=p;return D,Wt,pos,tone
if __name__=='__main__':
    import os,sys
    SH=os.environ['S']+'/shots/';ids=sys.argv[1:]
    clean();studio(420*len(ids),1100,14,3);cam=[]
    for k,i in enumerate(ids):
        who=PEOPLE[i];W,q,C0,p2,Y=fit_face(who);P0=shape(W);fl=floor_of(P0);V=metres(P0,fl);H=V[:BODY,2].max();D,Wt,pos,tone=portrait(i,who,V,q,C0,p2,Y,1024)
        a,b_,c=who['skin'];rd=lambda n:np.asarray(Image.open(A+f'textures/skin_{n}_asian_{who["sex"]}.jpg').convert('RGB').resize((1024,1024))).astype(float)/255;sk=np.log(np.maximum(rd(a)*b_+rd(c)*(1-b_),.02));m=Wt>.6;sk=sk-np.median(sk[m],0)+np.log(tone);out=np.exp(sk+D);Image.fromarray((np.clip(out,0,1)*255).astype('u1')).save(OUT+i+'-face.png')
        for r in(0,1):
            b=body(P0,fl,head_of(P0,fl));b.data.materials.append(material('s',OUT+i+'-face.png',rough=.55));e,_,_=proxy(CAT['eyeMesh'],P0,fl);e.data.materials.append(material('e','eyes_darkbrown.png',rough=.12,alpha=True))
            for o in(b,e):o.location=((k-(len(ids)-1)/2)*.27,0,-r*.33+1.6-H);o.rotation_euler.z=r*.6
    shoot(SH+'faces.png',(0,-6,1.31),(0,0,1.31),36/(.27*len(ids))*6*.97)
