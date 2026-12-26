# The peaked cap of the guards, with its badge.
eye=(J('eye.L')[2]);zb=eye+.040;K_=52;an=np.linspace(0,2*math.pi,K_,endpoint=False);hc=np.array([0,JN['Head'][1][1]+.012])
def hr(z):
    r=[]
    for a in an:d=np.array([math.sin(a),-math.cos(a),0]);h=sew.cast((d[0]*.5,hc[1]+d[1]*.5,z),-d,bare);r.append(np.hypot(h[0][0],h[0][1]-hc[1]) if h else .07)
    r=np.array(r)
    for _ in range(4):r=(np.roll(r,1)+2*r+np.roll(r,-1))/4
    return r
rb=np.maximum(hr(zb+.004),hr(zb+.028))+.0095;hw=only(Head=1)
def rings(prof,patch,name,lift=0.,close=False):
    V=[]
    for dz,dr,k in prof:V+=[(math.sin(a)*(r+dr),hc[1]-math.cos(a)*(r+dr),zb+dz+lift*k*max(0,math.cos(a))**1.5-.010*k*max(0,-math.cos(a))) for a,r in zip(an,rb)]
    F=[(k*K_+i,k*K_+(i+1)%K_,(k+1)*K_+(i+1)%K_,(k+1)*K_+i) for k in range(len(prof)-1) for i in range(K_)]
    if close:V.append((0,hc[1],zb+prof[-1][0]+.001));F+=[((len(prof)-1)*K_+i,(len(prof)-1)*K_+(i+1)%K_,len(V)-1) for i in range(K_)]
    sew.add(name,V,F,patch,hw,8.)
rings([(-.002,-.006,0),(-.002,0,0),(.016,.0005,0),(.034,.0005,0)],'band','capband');rings([(.032,.001,0),(.036,.004,0),(.050,.020,.5),(.062,.031,.9),(.072,.033,1),(.080,.026,1),(.084,.004,1),(.0855,-.040,1),(.086,-.075,1)],'cloth','crown',.018,True)
V=[];NU=26
for v in(0,.35,.7,1):
    for u in np.linspace(-1.12,1.12,NU+1):r=np.interp(u%(2*math.pi),np.r_[an,2*math.pi],np.r_[rb,rb[0]]);e=.056*v*max(0,math.cos(u*1.28))**.55;V.append((math.sin(u)*(r+.001+e*.75),hc[1]-math.cos(u)*(r+.001)-e*.95,zb+.004-.024*v**1.15*max(0,math.cos(u*1.28))**.5))
sew.add('visor',V,[(j*(NU+1)+i,j*(NU+1)+i+1,(j+1)*(NU+1)+i+1,(j+1)*(NU+1)+i)[::-1] for j in range(3) for i in range(NU)],'leather',hw,8.,solid=.0024)
st=[np.array([math.sin(u)*(np.interp(u%(2*math.pi),np.r_[an,2*math.pi],np.r_[rb,rb[0]])+.004),hc[1]-math.cos(u)*(np.interp(u%(2*math.pi),np.r_[an,2*math.pi],np.r_[rb,rb[0]])+.004),zb+.009]) for u in np.linspace(-1.2,1.2,25)];sew.tube(st,.0042,'leather',6,hw,'chin');[sew.disc(st[i],np.array([st[i][0],st[i][1]-hc[1],0]),.0075,.004,'brass',14,hw,'stud') for i in(0,-1)]
f=np.array([0,hc[1]-rb[0]-.0225,zb+.066]);nr=unit((0,-1,.12));sew.disc(f,nr,.0165,.005,'brass',24,hw,'badge');sew.disc(f+nr*.004,nr,.0085,.003,'band',18,hw,'badge2')
for s_ in(-1,1):
    for k in range(5):a=-.9+k*.5;c_=f+np.array([s_*(.0185*math.cos(a)),-.001,.0185*math.sin(a)-.002]);sew.disc(c_,nr,.0048,.003,'brass',8,hw,'leaf')
def HAIRCUT(V,F):return np.array([V[f][:,2].max()<zb+.022 for f in F])
