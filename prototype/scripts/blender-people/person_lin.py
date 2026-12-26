# Lin: the mint tunic with its round collar, a watch pinned to it, and the cap.
COLOUR=dict(cloth=(.500,.610,.540),shirt=(.5,.6,.5),tie=(.5,.6,.5),trouser=(.545,.640,.580)) if ID=='lin' else dict(cloth=(.400,.465,.560),shirt=(.4,.46,.56),tie=(.4,.46,.56),trouser=(.420,.480,.570));COLLAR='edge' if ID=='lin' else 'white';chest=J('spine01')[2];hz=JN['LegL'][1][2];n=J('neck01')
for sg in(-1,1):
    def at(u,v,sg=sg):
        a=.10+(math.pi-.10)*u;d=np.array([sg*math.sin(a),-math.cos(a)]);r=.058+.012*abs(math.sin(a))+.050*v*(1-.75*abs(1-min(1,u*7))**2.2*(1-min(1,u*7)+1e-9>0))*(1-.25*u);p=np.array([d[0]*r,n[1]+.004+d[1]*r,n[2]-.004-.030*v-.018*max(0,math.cos(a))]);k=np.array([d[0]*.62,d[1]*.62,.78]);k/=np.linalg.norm(k);return p+k*(.045+.10*u),-k,.004*(1-v)
    sew.sheet(f'collar{sg}',22,6,at,.0040,COLLAR,14.,.0022,sg<0,None,both)
sew.sheet('placket',4,26,lambda u,v:((( u-.5)*.030,-1,n[2]-.050-v*.330),(0,1,0),0),.0026,'edge',14.,.0014,True)
for k in range(5):p,m=sew.on(0,n[2]-.075-.066*k,off=.0055);sew.disc(p,m,.0062,.0030,'white')
for sg in(-1,1):sew.pocket(sg*.078,hz+.060,.092,.105,False,'cloth','edge',pleat=False,name=f'low{sg}')
sew.badge(-.078,chest-.055);p,m=sew.on(.076,chest-.030,off=.006);sew.disc(p,m,.0040,.003,'steel');sew.tube([p,p+np.array([0,-.002,-.018])],.0022,'steel',6,None,'fob');q,m=sew.on(.076,chest-.058,off=.008);sew.disc(q,m,.0125,.005,'steel',20);sew.disc(q+m*.0045,m,.0100,.001,'white',18)
# the cap: a stiff band standing up from the hair and opening outward, folded back at the sides
he0=next(x for x in CAT['hair'] if x['id']==who['hair']);LV0,LF0,*_=load(he0,P0);ht=tree(np.concatenate([LV0,V0[:BODY]]),LF0+(SKF+len(LV0)).tolist());hw=only(Head=1);hc=np.array([0,JN['Head'][1][1]+.012]);NU,NV=34,5;V=[]
for j in range(NV+1):
    v=j/NV
    for u in np.linspace(-1,1,NU+1):
        a=u*1.62;zc=H-.014-.050*abs(u)**1.7;d=np.array([math.sin(a),-math.cos(a),0]);k=np.array([d[0]*.72,d[1]*.72,.70]);k/=np.linalg.norm(k);p0=np.array([d[0]*.070,hc[1]+d[1]*.070,zc]);h=sew.cast(p0+k*.3,-k,ht);b=h[0] if h else p0;hgt=.043*(1-.66*abs(u)**2.2);V.append(b+k*.003+np.array([d[0]*.013*v,d[1]*.004*v,hgt*v]))
sew.add('cap',V,[(j*(NU+1)+i,j*(NU+1)+i+1,(j+1)*(NU+1)+i+1,(j+1)*(NU+1)+i) for j in range(NV) for i in range(NU)],'white',hw,6.,solid=.0026)
HAIR=((.040,.034,.032),0,.05) if ID=='lin' else ((.038,.034,.034),.02,.10)
