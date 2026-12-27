# Wet hair to the chin, parted a little to her left: flat locks that lie on the head and then hang, and single threads
# over the face where the painting has them. Run inside child_build.py.
skull=BVHTree.FromPolygons(V.tolist(),f.tolist());MID_=np.array([0,-.008,H-.092]);T0=Vector
def surface(d): # how far out the head is, that way
    h=skull.ray_cast(T0(MID_+d*.4),T0(-d));return (np.array(h[0])-MID_)@d if h[0] is not None else .07
def around(phi,z): # how far out from the axis at that height
    d=np.array([math.sin(phi),-math.cos(phi),0]);o=np.array([0,MID_[1],z]);h=skull.ray_cast(T0(o+d*.4),T0(-d));return (np.array(h[0])-o)@d if h[0] is not None else .03
unit=lambda v:v/(np.linalg.norm(v)+1e-12);LV,LT,LU,LN=[],[],[],[]
def ribbon(path,width,facing,u0,u1,v0=0.,v1=1.):
    """A flat lock along `path`; width at each point, `facing` the way its flat side looks."""
    n=len(path);b=len(LV);t=np.gradient(path,axis=0)
    for i in range(n):
        side=unit(np.cross(unit(t[i]),facing[i]));v=v0+(v1-v0)*i/(n-1)
        for s,u in((-1,u0),(0,(u0+u1)/2),(1,u1)):LV.append(path[i]+side*s*width[i]*.5-facing[i]*(.0016*abs(s)*min(1,width[i]/.008)));LU.append((u,1-v));LN.append(unit(facing[i]+side*s*.55))
    for i in range(n-1):
        for k in(0,1):a=b+i*3+k;LT.append((a,a+3,a+4));LT.append((a,a+4,a+1))
from scipy.interpolate import CubicSpline
def lock(psi,phi,length,off,width,strip=0,sway=0.,lift=0.,seg=13):
    """From the parting, psi before the crown, over the head to the side phi, and down."""
    s=1 if phi>0 else -1;d0=unit(np.array([.10+s*.012,-math.sin(psi),math.cos(psi)]));d1=unit(np.array([math.sin(phi),-math.cos(phi),.10]));w=math.acos(np.clip(d0@d1,-1,1));path=[]
    for t in np.linspace(0,1,7):d=(math.sin((1-t)*w)*d0+math.sin(t*w)*d1)/math.sin(w);path.append(MID_+d*(surface(d)+off*(.5+.5*t)+lift*math.sin(min(1,t*1.3+.15)*math.pi)))
    r=np.hypot(path[-1][0],path[-1][1]-MID_[1]);z=path[-1][2]
    for t in np.linspace(0,1,7)[1:]:zz=z-length*t;p=phi+sway*t*t;r=max(r-length/6*(.02+.26*t),around(p,zz)+off*.7);path.append(np.array([math.sin(p)*r,MID_[1]-math.cos(p)*r,zz]))
    path=np.array(path);path[1:-1]=path[1:-1]*.5+(path[:-2]+path[2:])*.25;t=np.linspace(0,1,seg);path=CubicSpline(np.linspace(0,1,len(path)),path)(t);fc=[unit(np.array([p[0],(p[1]-MID_[1]),max(0,p[2]-MID_[2])*1.0+.004])) for p in path]
    ribbon(path,width*(.55+.65*np.clip(t*3,0,1))*np.where(t>.6,1-.70*((t-.6)/.4)**1.4,1),np.array(fc),strip/6+.004,(strip+1)/6-.004)
# the under layer, then the upper one, lock over lock; the face stays open between the two front ones
FR,FL=-.62,.76 # her right side falls further into the face than her left
turn_=lambda b:.70-1.55*b**.75 # the nearer to the face, the further in front it starts
for off,n,wide,lift in((.0040,26,.024,.004),(.0085,34,.019,.008),(.0120,30,.014,.010)):
    for i in range(n):
        k=(i+.5+rng.uniform(-.3,.3))/n;phi=(FL+(math.pi-FL)*k*2) if k<.5 else (FR-(math.pi+FR)*(k-.5)*2);b=(abs(phi)-.6)/(math.pi-.6);lock(turn_(max(0,b))+rng.uniform(-.05,.05),phi,(.106+.026*b+rng.uniform(-.018,.020))*(1.14 if rng.random()<.2 else 1),off+rng.uniform(-.001,.0015),wide*rng.uniform(.8,1.25),int(rng.integers(5)),rng.uniform(-.08,.08),lift)
# hair at the edge of the face, thinner, some of it further in
for phi,psi,l,w_ in((-.50,.71,.118,.011),(-.44,.74,.098,.008),(-.56,.68,.132,.013),(.66,.71,.114,.010),(.60,.74,.092,.007),(.72,.67,.128,.012),(-.37,.76,.078,.0045),(.53,.76,.074,.004)):lock(psi,phi,l,.0070,w_,int(rng.integers(5)),rng.uniform(-.04,.04),.003)
# threads: marks of the painting they run through
Rv=rot(q[:3]).T@B.T;cam=C0-Rv[:,2]/q[6]
def on_face(mark,off):
    """The place on the head that is seen at a mark (a child's), a little in front of the skin."""
    x,y=mark;d=Rv@np.array([(x-q[4])/q[3],(y-q[5])/q[3],0])+C0-cam;d=unit(d);h=skull.ray_cast(T0(cam),T0(d))
    if h[0] is None:return None,None
    return np.array(h[0])-d*off,unit(np.array(h[1])*(1 if np.array(h[1])@d<0 else -1)-d*.6)
for w_,many_,pts in((.0019,4,[(224,-34),(210,6),(188,52),(160,96),(136,138),(114,186),(98,232)]),(.0015,3,[(228,-34),(220,10),(206,58),(184,112),(160,166)]),(.0016,3,[(212,-30),(186,20),(150,72),(124,118),(110,160),(100,204),(98,246)]),
    (.0021,4,[(84,150),(77,214),(90,284),(112,328),(140,360)]),(.0014,2,[(96,184),(84,240),(100,300),(128,344)]),
    (.0019,4,[(262,-6),(300,78),(317,148),(334,214),(326,270),(303,320),(272,352)]),(.0016,3,[(312,118),(336,190),(343,250),(328,308)]),(.0012,2,[(244,-34),(280,18),(299,70),(309,112),(306,152),(313,204)]),(.0011,1,[(236,-34),(260,22),(275,66),(280,104),(273,138)])):
    m0=child(np.array(pts,float))
    for j in range(many_): # wet: a few together that part and meet again
        m=m0+(rng.normal(0,1,m0.shape)*[3.4,1.5]+[rng.normal(0,2.5),0])*(j>0)*np.linspace(.4,1.3,len(m0))[:,None];t=np.linspace(0,len(m)-1-(j>0)*rng.uniform(0,1.4),(len(m)-1)*5+1);cs=CubicSpline(np.arange(len(m)),m);g=[on_face(p,.0016+.0006*j) for p in cs(t)];g=[x for x in g if x[0] is not None]
        path=np.array([x[0] for x in g]);path[1:-1]=path[1:-1]*.4+(path[:-2]+path[2:])*.3;fc=np.array([x[1] for x in g]);u=np.linspace(0,1,len(path));ribbon(path,w_*rng.uniform(.55,1.05)*(1.1-.85*u),fc,5/6+.03,1-.03,.02,.60)
LV,LU,LN=map(np.array,(LV,LU,LN));LT=np.array(LT);parts['hair']=[dict(co=LV,no=LN,uv=LU,tri=LT)]
# the sheet of the locks: five of them side by side, opening into points; the sixth strip is whole, for the threads
hw,hh=384,512;y,x=(np.mgrid[0:hh,0:hw]+.5);s=(x/hw*6).astype(int);u=x/hw*6-s;v=y/hh;comb=np.zeros((hh,hw));alpha=np.zeros((hh,hw))
for k in range(6):
    m=s==k;r_=np.random.default_rng(100+k);l=np.zeros((hh,hw));a=np.zeros((hh,hw))
    for j in range(26):
        c0=r_.uniform(.06,.94);e_=.5+(c0-.5)*r_.uniform(.35,1.05);end=r_.uniform(.62,1.02);cx=c0+(e_-c0)*v**1.6+.018*np.sin(v*r_.uniform(5,11)+j);wd=(.075-.055*np.clip(v/end,0,1)**1.5)*np.clip((end-v)/.05,0,1);d=np.abs(u-cx);a=np.maximum(a,np.clip((wd-d)*64+.5,0,1)*(wd>.002));l=np.maximum(l,np.clip(1-d/np.maximum(wd,.004),0,1)*r_.uniform(.25,1))
    if k==5:a[:]=1;l=.35+.5*np.exp(-((u-.5)/.22)**2)
    comb[m]=l[m];alpha[m]=a[m]
alpha=np.where(v<.16,np.maximum(alpha,np.clip(1-(v-.05)/.11,0,1)),alpha);hc=np.clip((.12+.80*comb**1.5)*np.exp(gaussian_filter(rng.normal(0,1,(hh,hw)),(14,.6))*2.2),0,1)[...,None]*np.array([.92,1,1]) # how much each hair shines, not how light it is: they are black
Image.fromarray((np.clip(np.dstack([hc,alpha]),0,1)*255+.5).astype('u1'),'RGBA').save(OUT+'xiaoman-hair.png')
