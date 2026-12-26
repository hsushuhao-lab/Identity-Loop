# A perm of last month: rings of hair, three deep, over a dark cap.
HAIRMAX=12500
def HAIRMESH():
    """A perm of last month: rings of hair, three deep, over a dark cap. (points, faces, faces of the sheet, places on the sheet)"""
    r_=np.random.default_rng(globals().get('PERM',57));c=np.array([0,JN['Head'][1][1]+.012,H-.105]);V=[];F=[];FU=[];U=[];br=np.mean([V0[v][2] for v in MV['brows']]);ear=np.mean([V0[v][2] for v in MV['lobes']])
    def low(a): # how far down it grows, going round from the forehead (0) to the nape (pi)
        a=abs(a);return np.interp(a,[0,.45,.80,1.15,1.6,2.2,math.pi],[br+.058,br+.050,br+.026,br-.004,ear-.004,ear-.022,ear-.034])
    def hang(a):a=abs(a);return np.interp(a,[0,.5,.9,1.3,1.8,2.4,math.pi],[.004,.010,.022,.034,.036,.036,.034])
    # the cap: her own scalp, a centimetre out
    N_=normals(V0);m=(np.arange(len(V0))<BODY)&(V0[:,2]>ear-.06);an=np.arctan2(V0[:,0],-(V0[:,1]-c[1]));m&=(V0[:,2]>low(an)+.004)&(W0[:,names.index('Neck')]<.35);fs=[f for f in SKF if m[f].all()];ids=sorted({v for f in fs for v in f});at={v:i for i,v in enumerate(ids)}
    for v in ids:V.append(V0[v]+N_[v]*(.010+.012*np.clip((V0[v][2]-low(an[v]))/.05,0,1)));U.append((.1+.8*((V0[v][0]*3)%1),.01+.04*((V0[v][2]*3)%1)))
    for f in fs:F.append([at[v] for v in f]);FU.append([at[v] for v in f])
    n=285;K,Q=8,4
    for i in range(n):
        z=1-2*(i+.5)/n;a=(i*2.399963)%(2*math.pi)-math.pi;d=np.array([math.sin(a)*math.sqrt(1-z*z),-math.cos(a)*math.sqrt(1-z*z),z]);h=sew.cast(c+d*.35,-d,bare)
        if h is None:continue
        p=h[0];b=math.atan2(p[0],-(p[1]-c[1]))
        if p[2]<low(b)-hang(b)*.9 or (p[2]<low(b) and abs(b)<.55):continue
        side=abs(math.sin(b))*np.clip(1-abs(d[2]-.1),0,1);near_=np.clip((abs(b)-.55)/.75,0,1);up_=np.clip((p[2]-low(b))/.05,0,1);out=(.006+.010*r_.random())+(.022*side+.012*(b*b>4))*near_+.012*max(0,d[2])*up_;p=p+d*out;ax=unit(d+r_.normal(0,.42,3));u=unit(np.cross(ax,[.3,.2,.9]));w=np.cross(ax,u);R_=r_.uniform(.0095,.0155);t_=r_.uniform(.0072,.0100);s0=len(V);u0,b0=r_.uniform(.02,.70),r_.integers(0,6);turn=r_.uniform(0,6.28);sq=r_.uniform(.75,1.)
        for k in range(K+1):
            q=turn+2*math.pi*k/K;e=u*math.cos(q)+w*math.sin(q)*sq;o=p+e*R_+ax*.006*(k/K-.5)
            for j in range(Q+1):g=2*math.pi*j/Q+math.pi;V.append(o+(e*math.sin(g)+ax*math.cos(g))*t_);U.append((u0+.28*k/K,.08+.15*(b0+.03+.94*j/Q)))
        for k in range(K):
            for j in range(Q):f=[s0+k*(Q+1)+j,s0+(k+1)*(Q+1)+j,s0+(k+1)*(Q+1)+j+1,s0+k*(Q+1)+j+1];F.append(f);FU.append(f)
    return np.array(V),F,FU,np.array(U)
def HAIRPAINT(NH):
    """Strands along the rings, light on the outside of each and dark between them."""
    from numpy.fft import rfft2,irfft2
    f=lambda sx,sy:(lambda q:q/q.std())(irfft2(rfft2(rng.normal(0,1,(NH,NH)))*np.exp(-2*np.pi**2*((np.fft.fftfreq(NH)[:,None]*sy)**2+(np.fft.rfftfreq(NH)[None]*sx)**2)),s=(NH,NH)))
    v=1-(np.arange(NH)+.5)/NH;k=((v-.08)/.15)%1;out=np.where(v<.08,.50,.46+.74*np.sin(np.pi*k)**1.2)[:,None];g=np.clip(HAIR[1]+f(60,1.0)*.05,0,.4)[...,None];c=np.array(HAIR[0])*(1-g)+np.array([.42,.36,.32])*g;return np.clip(c*(out*np.exp(f(70,1.1)*.22+f(26,4)*.12))[...,None],0,1)
