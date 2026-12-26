# The mother of 404: a flowered shirt with an open collar, dark trousers.
COLOUR=dict(cloth=(.235,.115,.155),shirt=(.2,.1,.1),tie=(.2,.1,.1),trouser=(.105,.100,.110));chest=J('spine01')[2];hz=JN['LegL'][1][2];nz=J('neck01')[2];z0=nz-.098;w=.062;zt=nz+.026
open_neck(z0,w,zt);open_collar(z0,w,zt,'edge')
sew.sheet('placket',4,26,lambda u,v:(((u-.5)*.028,-1,z0-.006-v*(z0-hz-.030)),(0,1,0),0),.0024,'edge',12.,.0014,True)
for k in range(5):p,m=sew.on(0,z0-.016-.072*k,off=.0052);sew.disc(p,m,.0058,.0028,'white')
sew.pocket(.082,chest+.005,.086,.095,False,'cloth','edge',pleat=False,name='breast')
SAME=[o for o,_,_ in sew.made if o.name.startswith(('point','fall','pocket'))]
for o in SAME:printed(o)
def PRINT(c):
    """Flowers over the shirt, each about four centimetres across, dusty rose and cream with an olive leaf."""
    m=(kind==2);y_,x_=np.where(m);d=np.linalg.norm(np.diff(np.where(m[...,None],pl[...,:3],np.nan),axis=1),axis=2);px=1/np.nanmedian(d[d>0]);K=3;I=Image.new('RGBA',(N1*K,N1*K),(0,0,0,0));g=ImageDraw.Draw(I);r_=np.random.default_rng(404);spots=[]
    for _ in range(9000):
        i=r_.integers(len(x_));p=(x_[i],y_[i])
        if all((p[0]-a)**2+(p[1]-b)**2>(px*.044)**2 for a,b in spots):spots.append(p)
    for x,y in spots:
        s=px*r_.uniform(.013,.019)*K;t=r_.uniform(0,6.28);x*=K;y*=K;rose=r_.random()<.55;tint=np.array((176,120,112) if rose else (196,168,142))*r_.uniform(.80,1.02)
        for k in range(2):
            a=t+2.1+k*1.9+r_.uniform(-.3,.3);q=[(x+math.cos(a)*s*l-math.sin(a)*s*o,y+math.sin(a)*s*l+math.cos(a)*s*o) for l,o in((.7,0),(1.15,.28),(1.75,.05),(1.15,-.25))];g.polygon(q,fill=(92,92,58,215))
        for k in range(5):
            a=t+k*2*math.pi/5;cx,cy=x+math.cos(a)*s*.62,y+math.sin(a)*s*.62;pts=[(cx+math.cos(a)*math.cos(b)*s*.50-math.sin(a)*math.sin(b)*s*.40,cy+math.sin(a)*math.cos(b)*s*.50+math.cos(a)*math.sin(b)*s*.40) for b in np.linspace(0,6.28,14,endpoint=False)];g.polygon(pts,fill=(*(tint*r_.uniform(.88,1.06)).clip(0,255).astype(int).tolist(),235));g.line([(x,y),(x+math.cos(a)*s*.85,y+math.sin(a)*s*.85)],fill=(126,76,78,150),width=K)
        g.ellipse([x-s*.2,y-s*.2,x+s*.2,y+s*.2],fill=(150,112,62,255))
    f=np.asarray(I.resize((N1,N1),Image.LANCZOS)).astype(float)/255;a=f[...,3:]*m[...,None];shade_=np.minimum(np.exp(detail*1.35+crease*.46+weave*.03),1.3)[...,None];return c*(1-a)+f[...,:3]*shade_*a
HAIR=((.062,.058,.058),.34,.55)
