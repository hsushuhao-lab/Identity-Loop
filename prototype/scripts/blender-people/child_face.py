# One head by itself, a child's: the shapes that bring the model's marks onto the marks of a painting. The painting
# is assets/characters/xiaoman.webp, turned until the eyes are level. A mark is three pixels of the turned picture.
# A grown face is painted there, so `child` moves the marks before the model is brought to them, and both halves are
# made alike; what is not alike in the painting comes back with its colours (child_paint.py).
import math
from person_face import *
TURN=math.degrees(math.atan2(-80,218));K_=1242/660;ROOM=64*K_/3
def level():
    I=Image.open(GAME+'public/assets/characters/xiaoman.webp').convert('RGB');cx,cy,s=655,330,330;B_=Image.new('RGB',(I.width+600,I.height+600));B_.paste(I,(300,300))
    return B_.rotate(TURN,center=(cx+300,cy+300),resample=Image.BICUBIC).crop((cx-s+236,cy-s+300,cx+s+364,cy+s+412)).resize((round(788*K_),round(772*K_)),Image.LANCZOS)
EYES_Y=161.;MID=206.5
# name: (vertex on her left half or in the middle, its mark on the right of the picture, the mark on the left, weight)
MARK=dict(eye_out=(MV['eyes'][3],(306,157),(100,163),1.4),eye_in=(MV['eyes'][2],(240,167),(162,166),1.4),lid=(11465,(275,136),(130,139),1.4),lid_a=(11483,(258,143),(148,146),1.2),lid_b=(11467,(292,140),(113,144),1.2),
  low=(13370,(276,168),(130,168),1.4),low_a=(13368,(258,168.5),(146,168.5),1.2),low_b=(13373,(292,165.5),(113,166),1.2),
  brow_a=(MV['brows'][3],(224,108),(160,109),0),brow=(MV['brows'][4],(262,100),(130,102),0),brow_b=(MV['brows'][5],(308,112),(98,114),0),
  tip=(MV['nose'][0],(209,232),None,.7),base=(MV['nose'][1],(206,263),None,1.),wing=(MV['nose'][3],(252,248),(161,250),.7),
  corner=(MV['mouth'][1],(303,278),(110,280),1.5),chin=(MV['chin'][0],(209,416),None,1.),
  A0=(455,(206,288),None,1.),B0=(520,(206,301),None,1.2),C0=(523,(206,333),None,1.2),D0=(492,(206,352),None,1.),
  A1=(-460,(228,285),(185,285),1.),B1=(-522,(228,299),(185,300),1.2),C1=(-517,(228,331),(185,331),1.2),D1=(-486,(228,351),(185,350),1.),
  A2=(-409,(250,286),(163,287),1.),B2=(-470,(250,295.5),(163,297.5),1.2),C2=(-518,(250,323),(163,323.5),1.2),D2=(-484,(250,342.5),(163,339),1.),
  A3=(-447,(265,285.5),(148,287),1.),B3=(-469,(265,292.5),(148,295),1.2),C3=(-519,(265,313.5),(148,314),1.2),D3=(-478,(265,331),(148,326),1.),
  A4=(-414,(288,283),(125,284.5),.8),B4=(-433,(288,286),(125,289),.8),C4=(-3731,(288,296),(125,296),.8),D4=(-442,(288,307),(125,304),.8))
SIDES=[(250,67,350),(300,78,343),(350,112,312),(380,142,282)]
def child(p):
    """Where a mark of the grown face lies on a child's: the eyes larger, all that is under them nearer to them, nose and grin not so wide."""
    p=np.array(p,float).reshape(-1,2);y=p[:,1]-EYES_Y;x=p[:,0]-MID
    k=np.clip((y-30)/40,0,1)*np.clip((236-y)/50,0,1)*np.clip(1.7-abs(x)/100,0,1);o=np.stack([MID+x*(1-.29*k),EYES_Y+np.clip(y,None,0)+np.clip(y,0,None)*.875],1)
    for sg in(-1,1):d=p-[MID+sg*68.5,153];g=np.exp(-((d[:,0]/52)**2+(d[:,1]/34)**2)**2)[:,None];o+=d*g*.13
    return o
def macro_child(muscle=.40,weight=.68):
    tri=lambda v,a,b,c:{a:max(0,1-2*v),b:1-abs(2*v-1),c:max(0,2*v-1)};O={'macrodetails/asian-female-child':1.}
    for m,y in tri(muscle,'minmuscle','averagemuscle','maxmuscle').items():
        for w,z in tri(weight,'minweight','averageweight','maxweight').items():O[f'macrodetails/universal-female-child-{m}-{w}']=y*z
    return {k:v for k,v in O.items() if v>0 and k in T}
EX='expression/units/asian/'
SMILE={'mouth-open':1.,'mouth-corner-puller':1.7,'mouth-parling':1.5,'mouth-part-later':1.2,'mouth-upward-retraction':1.2,'mouth-depression-retraction':1.2,'mouth-elevation':1.,'mouth-retraction':1.4}
STILL=('nose-septumangle','nose-nostrils','nose-base','nose-hump','nose-compression','nose-curve','nose-greek','mouth-dimples','mouth-laugh','mouth-trans-forward','mouth-trans-backward','chin-cleft','philtrum','eyefold','eye-bag','epicanthus','cupidsbow','eyebrows/') # what a front view cannot tell
def places(P):
    """Names, vertices, marks in the painting (both halves) and weights, one row for each vertex; right halves found by their mirror image."""
    V=metres(P,0);f=np.where(np.arange(len(P))<BODY)[0];twin=lambda v:int(f[np.linalg.norm(V[f]-V[v]*[-1,1,1],axis=1).argmin()]);O=[]
    for n,(v,r,l,w) in MARK.items():
        if l is None:O.append((n,abs(v),(MID,r[1]),r,w));continue
        a=twin(-v) if v<0 else v;b=-v if v<0 else twin(v);x=((r[0]-MID)+(MID-l[0]))/2;y=(r[1]+l[1])/2;O+=[(n,a,(MID+x,y),r,w),(n,b,(MID-x,y),l,w)]
    return [o[0] for o in O],[o[1] for o in O],np.array([o[2] for o in O],float),np.array([o[3] for o in O],float),np.array([o[4] for o in O],float)
def fit_child(rounds=8,ridge=9.,lens=1.2,nod=-.06):
    W=macro_child();P0=shape(W);M={n:t for n,t in moves().items() if not any(s in n for s in STILL)}
    for k in SMILE:M[EX+k]=[EX+k]
    M['open']=[EX+'eye-left-opened-up',EX+'eye-right-opened-up'];names=list(M);tag,ids,Y,seen,wt=places(P0);Y=child(Y);S_=[(np.array([[l,y],[r,y]],float)) for y,l,r in SIDES];S_=[child([[MID-(b[0]-a[0])/2,a[1]],[MID+(b[0]-a[0])/2,a[1]]]) for a,b in S_]
    Dt=np.zeros((len(names),len(P0),3),'f4')
    for k,n in enumerate(names):
        for t in M[n]:i,d=target(t);Dt[k,i]+=d
    Dm=np.stack([Dt[...,0],-Dt[...,2],Dt[...,1]],2)*.1;x=np.zeros(len(names));q=np.array([nod,0,0,1500.,MID,Y[0,1],lens]);fl=floor_of(P0);V0=metres(P0,fl);C0=np.array([0,V0[MV['eyes'][0],1]+.03,V0[MV['eyes'],2].mean()])
    top=np.array([SMILE.get(n[len(EX):],1.) if n.startswith(EX) else 1. for n in names]);stiff=np.array([2.5 if n.startswith('head/') else .4 if n.startswith(EX) or n=='open' else 1. for n in names])
    def rim(V,q):
        s=np.where(SIDE&(V[:,2]>V[MV['chin'][0],2]-.012))[0];px,_=project(V[s],q,C0);o=[];y=[]
        for l,r in S_:
            m=np.where(abs(px[:,1]-l[1])<6)[0]
            if len(m):o+=[s[m[px[m,0].argmin()]],s[m[px[m,0].argmax()]]];y+=[l[0],r[0]]
        return o,y
    for it in range(rounds):
        V=V0+np.tensordot(x,Dm,1);ed,ey=rim(V,q) if it else ([],[]);I=ids+ed;ww=np.r_[wt,np.full(len(ed),.5)];goal=np.concatenate([Y,np.c_[ey,np.zeros(len(ey))]]) if ed else Y
        def res(q):
            p,_=project(V[I],q,C0);r=p-goal;r[len(ids):,1]=0;return np.concatenate([(r*ww[:,None]).ravel(),[(q[6]-lens)*400,(q[0]-nod)*900,q[1]*900,q[2]*900]])
        st=np.array([1e-4,1e-4,1e-4,1e-1,1e-2,1e-2,1e-3]);lam=1e-2
        for _ in range(50):
            r=res(q);J=np.stack([(res(q+np.eye(7)[i]*st[i])-r)/st[i] for i in range(7)],1);h=J.T@J;d=np.linalg.solve(h+lam*np.diag(np.diag(h)),-J.T@r)
            if (res(q+d)**2).sum()<(r**2).sum():q=q+d;lam*=.5
            else:lam*=4
        p0,_=project(V[I],q,C0);R=rot(q[:3]).T@B.T;c=(V[I]-C0)@R;z=1+c[:,2]*q[6];dc=Dm[:,I]@R;ju=q[3]*(dc[...,0]/z-c[:,0]*dc[...,2]*q[6]/z**2)*ww;jv=q[3]*(dc[...,1]/z-c[:,1]*dc[...,2]*q[6]/z**2)*ww;ru=(goal[:,0]-p0[:,0])*ww;rv=(goal[:,1]-p0[:,1])*ww;rv[len(ids):]=0;jv[:,len(ids):]=0
        A_=np.concatenate([ju.T,jv.T,np.diag(stiff)*ridge]);b=np.concatenate([ru+ju.T@x,rv+jv.T@x,np.zeros(len(names))]);x=lsq_linear(A_,b,(np.zeros(len(names)),top)).x
    V=V0+np.tensordot(x,Dm,1);p,c=project(V[ids],q,C0);g=wt>0;print('off by',np.linalg.norm((p-Y)[g],axis=1).mean().round(2),'worst',np.linalg.norm((p-Y)[g],axis=1).max().round(1),'turned',q[:3].round(3).tolist(),'lens',q[6].round(2));print(sorted(((round(float(v),2),n) for n,v in zip(names,x) if v>.08),reverse=True))
    F={t:float(x[k]) for k,n in enumerate(names) if x[k]>.02 for t in M[n]};return {k:W.get(k,0)+F.get(k,0) for k in {**W,**F}},q,C0,tag,ids,Y,seen,wt,fl
def settle(V,q,C0,tag,ids,Y,reach=.0095):
    """What is still beside its mark is pushed there, in the plane of the picture, and what is near it goes along."""
    use=np.array([k for k,n in enumerate(tag) if n[:3] in('eye','lid','low','cor','chi') or n[0] in 'ABCD']);p,c=project(V[ids],q,C0);R=rot(q[:3]).T@B.T;z=1+c[:,2]*q[6];d=np.c_[(Y-p)*z[:,None]/q[3],np.zeros(len(p))]@R.T
    s=np.array([1,.25,1]);a=V[ids][use]*s;head=np.where(V[:,2]>V[MV['chin'][0],2]-.06)[0];phi=lambda r:np.exp(-(r/reach)**2);K=phi(np.linalg.norm(a[:,None]-a[None],axis=2))+np.eye(len(a))*.12;m=np.linalg.solve(K,d[use])
    out=V.copy();out[head]+=(phi(np.linalg.norm((V[head]*s)[:,None]-a[None],axis=2))@m)*np.clip((V[MV['eyes'][0],1]+.05-V[head,1])/.03,0,1)[:,None];p,_=project(out[ids],q,C0);print('settled',np.linalg.norm((p-Y)[use],axis=1).mean().round(2));return out
def ease(V,V0,ids):
    """A grin pushes the whole cheek, not a crease beside the mouth: between the marks the movement is evened out over the skin.
    What lies inside the mouth stays inside it."""
    n=len(V);A_=np.zeros((0,2),int);e=np.unique(np.sort(np.concatenate([SKF[:,[0,1]],SKF[:,[1,2]],SKF[:,[2,3]],SKF[:,[3,0]]]),axis=1),axis=0);deg=np.bincount(e.ravel(),minlength=n).astype(float);D=V-V0
    inside=np.zeros(n,bool);c=V0[MV['mouth'][3]];N=normals(V0);near=np.where((np.arange(n)<BODY)&(abs(V0[:,0])<.036)&(abs(V0[:,2]-c[2])<.034)&(V0[:,1]<c[1]+.125))[0];t_=__import__('mathutils').bvhtree.BVHTree.FromPolygons(V0.tolist(),SKF.tolist())
    for v in near:h=t_.ray_cast((V0[v][0],-1,V0[v][2]),(0,1,0));inside[v]=h[0] is not None and h[0][1]<V0[v][1]-.0022
    line=lambda k:np.array(sorted([(sg*abs(V0[abs(MARK[k+str(j)][0]),0]),V0[abs(MARK[k+str(j)][0]),2]) for j in range(5) for sg in(1,-1)]+[(V0[v,0],V0[v,2]) for v in MV['mouth'][:2]]))
    a_,d_=line('A'),line('D');xc=V0[MV['mouth'][1],0]-.0016;lip=np.zeros(n);x,z=V0[near,0],V0[near,2];lip[near]=(abs(x)<xc)&(z<np.interp(x,*a_.T)+.0007)&(z>np.interp(x,*d_.T)-.0007);lip[inside]=1;eye=np.zeros(n)
    for k in(1,2):
        m=np.mean([V0[v] for v in MV['lids'][k*2-2:k*2]],0);eye=np.maximum(eye,np.exp(-(np.linalg.norm((V0-m)*[.8,0,1.2],axis=1)/.0155)**4))
    free=np.clip(1-lip-eye,0,1)*(np.arange(n)<BODY)*np.clip((V0[MV['eyes'][0],1]+.045-V0[:,1])/.02,0,1)
    for _ in range(60):
        s=np.zeros((n,3));np.add.at(s,e[:,0],D[e[:,1]]);np.add.at(s,e[:,1],D[e[:,0]]);D=D+((s/np.maximum(deg,1)[:,None])-D)*(free*.7)[:,None]
    out=V0+D;w=abs(V[MV['mouth'][1],0]);i=np.where(inside)[0];deep=np.clip((V0[i,1]-c[1]-.004)/.010,0,1);out[i,0]*=1-.22*deep;out[i,1]+=.007*deep
    # the corners of the mouth are soft, not cut
    for k in(0,1):
        c=out[MV['mouth'][k]].copy();m=np.exp(-(np.linalg.norm((out-c)*[1,.7,1],axis=1)/.0105)**2)*(np.arange(n)<BODY)
        for _ in range(14):
            s=np.zeros((n,3));np.add.at(s,e[:,0],out[e[:,1]]);np.add.at(s,e[:,1],out[e[:,0]]);out=out+(s/np.maximum(deg,1)[:,None]-out)*(m*.55)[:,None]
    return out,inside
if __name__=='__main__':
    W,q,C0,tag,ids,Y,seen,wt,fl=fit_child();V=metres(shape(W),fl)
    V1=settle(V,q,C0,tag,ids,Y);V0=metres(shape(macro_child()),fl);V2,inside=ease(V1,V0+(V1[MV['chin'][0]]-V0[MV['chin'][0]])*0,ids);np.savez(OUT+'fit.npz',V=V1,V2=V2,inside=inside,q=q,C0=C0,ids=ids,Y=Y,seen=seen,fl=fl,tag=tag);json.dump(W,open(OUT+'fit.json','w'))
