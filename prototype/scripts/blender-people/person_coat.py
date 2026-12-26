# The doctors: a white coat to the knee over shirt and trousers. The one with the knife has not taken his off for a long time.
hz=JN['LegL'][1][2];chest=J('spine01','tail')[2] if False else J('spine01')[2];OPEN=.16 if ID!='stalker' else .30
COLOUR=dict(resident=dict(cloth=(.80,.785,.735),shirt=(.66,.60,.55),tie=(.085,.085,.095),trouser=(.115,.12,.14)),office=dict(cloth=(.78,.76,.70),shirt=(.47,.48,.49),tie=(.47,.48,.49),trouser=(.13,.125,.12)),outpatient=dict(cloth=(.79,.80,.775),shirt=(.56,.58,.57),tie=(.085,.072,.070),trouser=(.150,.145,.140)),second=dict(cloth=(.79,.785,.755),shirt=(.66,.665,.655),tie=(.045,.045,.050),trouser=(.105,.110,.130)),er=dict(cloth=(.77,.755,.72),shirt=(.56,.545,.525),tie=(.082,.068,.062),trouser=(.12,.12,.13)),pharmacist=dict(cloth=(.78,.77,.735),shirt=(.105,.175,.150),tie=(.105,.175,.150),trouser=(.13,.13,.14)),stalker=dict(cloth=(.63,.605,.53),shirt=(.40,.42,.41),tie=(.19,.075,.065),trouser=(.105,.11,.115)))[ID]
sew.skirt(hz+.115,.47*who['tall']/1.75,OPEN,.055,JN,seed=len(ID),wave=1.0 if ID!='stalker' else 1.5)
# what of the jacket the coat covers would only show through it
kp=[i for i,(f,c) in enumerate(zip(SF,cls)) if c not in(2,4) or SV[f][:,2].max()>hz+.070 or abs(SV[f][:,0]).min()>.30];SF=[SF[i] for i in kp];SFU=[SFU[i] for i in kp];cls=cls[kp]
coat=sew.made[-1][0];ct=tree([v.co[:] for v in coat.data.vertices],[p.vertices[:] for p in coat.data.polygons])
cw=sew.made[-1][1];ck=KDTree(len(coat.data.vertices));[ck.insert(v.co,i) for i,v in enumerate(coat.data.vertices)];ck.balance();cnear=lambda p:cw[ck.find(Vector(p))[1]]
for sg in(-1,1):
    x,z,w,h=sg*.118,hz-.020,.125,.150;keepw=sew.near;sew.near=cnear
    sew.sheet(f'big{sg}',12,10,lambda u,v:((x+(u-.5)*w,-1,z-v*h),(0,1,0),.0018 if v<.1 else 0),.0030,'cloth',9.,.0018,True,None,ct);sew.near=keepw
bx=.090;sew.pocket(bx,chest+.005,.092,.105,False,'cloth','edge',pleat=False,name='breast')
if ID!='stalker':sew.pen(bx-.020,chest-.004,'steel');sew.pen(bx-.006,chest-.006,'dark')
sew.badge(-.088 if ID!='stalker' else .080,chest-.030 if ID!='stalker' else chest-.055)
if ID in('resident','second','er'): # the stethoscope, as the others know them by it
    n=J('neck01');pts=[]
    for a in np.linspace(-2.5,2.5,19):pts.append(np.array([.083*math.sin(a),n[1]+.012+.062*math.cos(a),n[2]-.004-.010*abs(math.sin(a))]))
    def lay(x,z):h=sew.cast((x,-1,z),(0,1,0),both);return h[0]+h[1]*.010
    left=[lay(x,z) for x,z in((.074,n[2]-.055),(.080,n[2]-.105),(.066,n[2]-.160),(.050,n[2]-.205))];right=[lay(x,z) for x,z in((-.074,n[2]-.055),(-.082,n[2]-.110),(-.070,n[2]-.190),(-.030,n[2]-.245))]
    k=[p for p in pts if p[1]>n[1]-.045];path=right[::-1]+k+left if k[0][0]<0 else left[::-1]+k+right;sew.tube(path,.0042,'dark',7,None,'steth');e=lay(-.030,n[2]-.255);sew.disc(e,(0,-1,.1),.020,.010,'steel',18,None,'bell')
if ID=='outpatient': # reading glasses, low on the nose: he looks over them
    e=[V0[v] for v in MV['eyes']];zg=np.mean([p[2] for p in e])-.0105;fy=min(p[1] for p in e)-.0125;hd=only(Head=1);nose=sew.cast((0,-1,zg),(0,1,0),bare)[0]
    for sg in(-1,1):
        a_=e[3] if sg>0 else e[0];b_=e[2] if sg>0 else e[1];cx=(a_[0]+b_[0])/2;hw,hh=.0245,.0145;loop=[]
        for q in np.linspace(0,2*math.pi,28,endpoint=False):c_,s_=math.cos(q),math.sin(q);x=cx+hw*abs(c_)**.55*np.sign(c_);loop.append(np.array([x,fy+.55*max(0,abs(x)-.030),zg+hh*abs(s_)**.62*np.sign(s_)]))
        sew.tube(loop,.00095,'steel',6,hd,'glass',True);o=np.array([sg*(abs(cx)+hw),fy+.55*max(0,abs(cx)+hw-.030),zg+.004]);ear=V0[MV['lobes'][1 if sg>0 else 0]];far=np.array([ear[0]*1.0,ear[1]+.020,ear[2]+.045]);side=[o]
        for k_ in(.12,.45,.80):
            p=o*(1-k_)+far*k_;h=sew.cast((sg*.3,p[1],p[2]),(-sg,0,0),bare);p[0]=sg*max(abs(p[0]),abs(h[0][0])+.0025 if h else 0);side.append(p)
        side+=[far+np.array([sg*.004,0,0]),far+np.array([sg*.002,.012,-.020])];sew.tube(side,.0013,'dark',6,hd,'temple');ix=sg*(abs(cx)-hw);sew.tube([np.array([ix,fy,zg+.002]),np.array([sg*.0085,nose[1]-.0032,zg-.0045])],.0010,'steel',5,hd,'pad')
    q_=abs(cx)-hw;sew.tube([np.array([-q_,fy,zg+.005]),np.array([-q_*.4,min(fy,nose[1]-.002)-.0010,zg+.0075]),np.array([q_*.4,min(fy,nose[1]-.002)-.0010,zg+.0075]),np.array([q_,fy,zg+.005])],.0012,'steel',6,hd,'bridge')
    def HAIRCUT(LV,LF):
        # nothing left on top: a wreath from temple to temple, higher at the back
        yc=JN['Head'][1][1];return np.array([(lambda c:c[2]<H-.058+.024*np.clip((c[1]-yc)/.075,-.5,1) and not(c[1]<yc-.050 and abs(c[0])<.058))(LV[list(set(f))].mean(0)) for f in LF])
if ID=='stalker': # the mask he never explains
    c=np.array([0,JN['Mask'][1][1]+.010]);up=J('eye.L')[2]-.022;lowz=np.min(V0[MV['chin'][0],2])-.006;NU,NV=22,12;Rr=np.zeros((NV+1,NU+1));ang=np.linspace(-1.12,1.12,NU+1)
    for j in range(NV+1):
        for i,a in enumerate(ang):
            z=up+(lowz-up)*(j/NV)-(1-(j/NV))*.020*(abs(a)/1.12)**1.5+(j/NV)*.026*(abs(a)/1.12)**1.6;d=np.array([math.sin(a),-math.cos(a),0]);h=sew.cast((c[0]+d[0]*.4,c[1]+d[1]*.4,z),-d,bare);Rr[j,i]=np.hypot(h[0][0],h[0][1]-c[1]) if h else .08
    for _ in range(14):S_=Rr.copy();S_[1:-1]=np.maximum(S_[1:-1],(S_[:-2]+S_[2:])/2);S_[:,1:-1]=np.maximum(S_[:,1:-1],(S_[:,:-2]+S_[:,2:])/2);Rr=S_
    V=[];F=[]
    for j in range(NV+1):
        for i,a in enumerate(ang):
            v=j/NV;t_=abs(a)/1.12;z=up+(lowz-up)*v-(1-v)*.020*t_**1.5+v*.026*t_**1.6;r=Rr[j,i]+.0040+.0016*math.sin(v*math.pi*7)*(1-t_**4)*(.1<v<.9);V.append((math.sin(a)*r,c[1]-math.cos(a)*r,z))
    F=[(j*(NU+1)+i,j*(NU+1)+i+1,(j+1)*(NU+1)+i+1,(j+1)*(NU+1)+i) for j in range(NV) for i in range(NU)];M_=only(Mask=1);sew.add('mask',V,F,'white',M_,14.,solid=.0016)
    for sg in(-1,1):
        e=sg*(.0770);edge=lambda j:np.array(V[j*(NU+1)+(NU if sg>0 else 0)]);ear=V0[MV['lobes'][1 if sg>0 else 0]]
        for j,dz in((1,.050),(NV-1,.004)):a=edge(j);b=np.array([ear[0]*.965,ear[1]+.018,ear[2]+dz+.012]);sew.tube([a,a*.5+b*.5+np.array([sg*.004,0,0]),b],.0011,'white',5,M_,'loop')
HAIR=dict(resident=((.060,.050,.045),0,.07),office=((.10,.098,.095),.78,.50),outpatient=((.042,.040,.040),.10,.20),second=((.042,.038,.037),0,.08),er=((.046,.042,.040),0,.08),pharmacist=((.165,.098,.072),0,.08),stalker=((.085,.080,.075),.38,.33))[ID]
