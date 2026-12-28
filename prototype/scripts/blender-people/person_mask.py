# The mask over nose and mouth, its two loops behind the ears. The man with the knife has a bone for his, everybody else's keeps to the head.
BONE='Mask' if 'Mask' in JN else 'Head';c=np.array([0,JN[BONE][1][1]+.010]);up=J('eye.L')[2]-.022;lowz=np.min(V0[MV['chin'][0],2])-.006;NU,NV=22,12;Rr=np.zeros((NV+1,NU+1));ang=np.linspace(-1.12,1.12,NU+1)
for j in range(NV+1):
    for i,a in enumerate(ang):
        z=up+(lowz-up)*(j/NV)-(1-(j/NV))*.020*(abs(a)/1.12)**1.5+(j/NV)*.026*(abs(a)/1.12)**1.6;d=np.array([math.sin(a),-math.cos(a),0]);h=sew.cast((c[0]+d[0]*.4,c[1]+d[1]*.4,z),-d,bare);Rr[j,i]=np.hypot(h[0][0],h[0][1]-c[1]) if h else .08
for _ in range(14):S_=Rr.copy();S_[1:-1]=np.maximum(S_[1:-1],(S_[:-2]+S_[2:])/2);S_[:,1:-1]=np.maximum(S_[:,1:-1],(S_[:,:-2]+S_[:,2:])/2);Rr=S_
V=[];F=[]
for j in range(NV+1):
    for i,a in enumerate(ang):
        v=j/NV;t_=abs(a)/1.12;z=up+(lowz-up)*v-(1-v)*.020*t_**1.5+v*.026*t_**1.6;r=Rr[j,i]+.0040+.0016*math.sin(v*math.pi*7)*(1-t_**4)*(.1<v<.9);V.append((math.sin(a)*r,c[1]-math.cos(a)*r,z))
F=[(j*(NU+1)+i,j*(NU+1)+i+1,(j+1)*(NU+1)+i+1,(j+1)*(NU+1)+i) for j in range(NV) for i in range(NU)];M_=only(**{BONE:1});sew.add('mask',V,F,'white',M_,14.,solid=.0016)
for sg in(-1,1):
    e=sg*(.0770);edge=lambda j:np.array(V[j*(NU+1)+(NU if sg>0 else 0)]);lobe_=V0[MV['lobes'][1 if sg>0 else 0]]
    for j,dz in((1,.050),(NV-1,.004)):a=edge(j);b=np.array([lobe_[0]*.965,lobe_[1]+.018,lobe_[2]+dz+.012]);sew.tube([a,a*.5+b*.5+np.array([sg*.004,0,0]),b],.0011,'white',5,M_,'loop')
