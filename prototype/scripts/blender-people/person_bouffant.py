# The cap: gathered at the band, full above it, low in the neck
hc=np.array([0,JN['Head'][1][1]+.012,H-.105]);br=np.mean([V0[v][2] for v in MV['brows']]);ear=np.mean([V0[v][2] for v in MV['lobes']]);NU,NV=84,11;V=[];hw=only(Head=1)
band=lambda a:np.interp(abs(a),[0,.5,1.0,1.5,2.1,math.pi],[br+.060,br+.052,br+.026,br-.006,ear+.010,ear-.012])
for j in range(NV+1):
    v=j/NV
    for i in range(NU):
        a=-math.pi+2*math.pi*i/NU;zb=band(a);e0=math.atan2(zb-hc[2],.085);el=e0+(math.pi/2-e0)*v**.92;d=np.array([math.sin(a)*math.cos(el),-math.cos(a)*math.cos(el),math.sin(el)]);h=sew.cast(hc+d*.4,-d,bare);r=np.linalg.norm(h[0]-hc) if h else .1
        if j==0:out=.0075
        elif j==1:out=.0105
        elif j==2:out=.0095
        else:out=.0125+.024*math.sin(min(1,(v-.12)*1.5)*math.pi/2)*(1-.45*v)
        g=(1-v)**.7;out+=(.0036*math.sin(a*27)+.0017*math.sin(a*43+1))*g*(1 if j>2 else .5)+.0030*math.sin(a*6+j*.8)*math.sin(v*math.pi)+(.010*max(0,-math.cos(a))*math.sin(v*math.pi)**.7);V.append(hc+d*(r+out))
V.append(hc+np.array([0,0,np.linalg.norm(V[-1]-hc)]));F=[(j*NU+i,j*NU+(i+1)%NU,(j+1)*NU+(i+1)%NU,(j+1)*NU+i) for j in range(NV) for i in range(NU)]+[(NV*NU+i,NV*NU+(i+1)%NU,len(V)-1) for i in range(NU)];sew.add('cap',V,F,'lining',hw,9.)
def HAIRCUT(LV,LF):
    c=np.array([LV[list(set(f))].mean(0) for f in LF]);return c[:,2]<np.array([band(math.atan2(p[0],-(p[1]-hc[1]))) for p in c])+.014
