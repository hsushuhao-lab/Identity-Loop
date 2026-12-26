# Chen: grey scrubs with a V-neck, no coat.
COLOUR=dict(cloth=(.315,.335,.375),shirt=(.3,.3,.3),tie=(.3,.3,.3),trouser=(.285,.305,.345)) if ID=='bridge' else dict(cloth=(.165,.345,.330),shirt=(.16,.34,.33),tie=(.16,.34,.33),trouser=(.150,.315,.300));chest=J('spine01')[2];hz=JN['LegL'][1][2];nz=J('neck01')[2];z0=nz-.120;w=.078;zt=nz+.030
cut_v(z0,w,zt);kd=KDTree(len(SV));[kd.insert(Vector(v),i) for i,v in enumerate(SV)];kd.balance();sew.cloth=tree(SV,[f for f,c in zip(SF,cls) if c!=1])
# skin shows in the V
k=(zt-z0)/w;fr=(np.arange(len(V0))<BODY)&(V0[:,1]<.02)&(V0[:,2]>z0-.040+k*abs(V0[:,0])*.70)&(V0[:,2]<nz+.08);hide[fr]=False;hide[(np.arange(len(V0))<BODY)&(V0[:,2]>nz-.012)&(abs(V0[:,0])<.12)]=False
for sg in(-1,1):
    pts=[]
    for u in np.linspace(0,1,15):
        x=sg*(.002+(w*.96)*u);z=z0+k*abs(x);h=sew.cast((x+sg*.010,-1,z-.012),(0,1,0));h=h or sew.cast((x+sg*.016,-1,z-.022),(0,1,0));pts.append((h[0],h[1]) if h else pts[-1])
    V=[];
    for p,n in pts:n=unit(n);V+=[p+n*.0030+np.array([-sg*.011,0,.011]),p+n*.0046,p+n*.0030+np.array([sg*.010,0,-.010])]
    sew.add(f'vee{sg}',V,[f if sg<0 else f[::-1] for i in range(14) for f in((i*3,i*3+1,i*3+4,i*3+3),(i*3+1,i*3+2,i*3+5,i*3+4))],'edge',None,16.,solid=.0016)
sew.pocket(.088,chest-.010,.098,.110,False,'cloth','edge',pleat=False);sew.pen(.070,chest-.018,'dark');sew.badge(-.085,chest-.045)
for sg in(-1,1):sew.pocket(sg*.105,hz+.200,.120,.125,False,'cloth','edge',pleat=False,name=f'low{sg}')
HAIR=((.050,.046,.044),.05,.16) if ID=='bridge' else ((.185,.112,.080),0,.10)
