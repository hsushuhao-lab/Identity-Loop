# Bao-zhu of the hairdresser's: a plum blouse with an open collar and a green bib apron, scissors and comb in its pocket.
COLOUR=dict(cloth=(.205,.150,.225),shirt=(.2,.15,.22),tie=(.2,.15,.22),trouser=(.110,.105,.115));PATCHES={'lining':((.300,.350,.265),.92,0)};chest=J('spine01')[2];hz=JN['LegL'][1][2];nz=J('neck01')[2];z0=nz-.085;w=.058;zt=nz+.026;AP='lining'
open_neck(z0,w,zt);open_collar(z0,w,zt,'edge')
top=chest+.030;waist=hz+.120
sew.sheet('bib',14,11,lambda u,v:(((u-.5)*(.205+.050*v**1.5),-1,top-v*(top-waist+.02)),(0,1,0),.0016*(v<.08)),.0062,AP,9.,.0020,True)
sew.skirt(waist,hz-.235,.0,.074,JN,AP,seg=26,rows=9,wave=.6,seed=5,span=(-1.75,1.75),name='apron')
yc=np.mean([sew.on(0,waist,f)[0][1] for f in(True,False)])
def round_(u,v):a=u*2*math.pi;d=np.array([math.sin(a),-math.cos(a),0]);return np.array([0,yc,waist+.018-.034*v])+d*.6,-d,.0060 if abs(math.sin(a/2))<.76 else 0
sew.sheet('tie',32,2,round_,.0055,AP,12.,.0020,True)
for sg in(-1,1): # straps over the shoulders, crossing nothing, buttoned at the back of the band
    xs=lambda u:sg*(.092+.010*math.sin(math.pi*u)-.030*max(0,u-.6));c0=J('spine01')
    def over(u,v,sg=sg):t=-.30+(math.pi+.55)*u;d=np.array([0,-math.cos(t),math.sin(t)]);p=np.array([xs(u)+(v-.5)*.034,c0[1]+.010,nz-.115-.10*max(0,u-.85)]);return p+d*.42,-d,0
    sew.sheet(f'strap{sg}',24,2,over,.0060,AP,12.,.0020,sg>0,None,both);p,m=sew.on(sg*.090,top-.012,off=.0095);sew.disc(p,m,.0072,.003,'white')
ap=next(o for o,_,_ in sew.made if o.name=='apron');at_=tree([v.co[:] for v in ap.data.vertices],[p.vertices[:] for p in ap.data.polygons]);aw=next(x for o,x,_ in sew.made if o.name=='apron');ak=KDTree(len(aw));[ak.insert(v.co,i) for i,v in enumerate(ap.data.vertices)];ak.balance();keep_=sew.near;sew.near=lambda p:aw[ak.find(Vector(p))[1]]
for sg in(-1,1):sew.sheet(f'big{sg}',8,6,lambda u,v:((sg*.078+(u-.5)*.118,-1,hz+.050-v*.125),(0,1,0),.0018 if v<.12 else 0),.0032,AP,9.,.0018,True,None,at_)
def lay(x,z,o):h=sew.cast((x,-1,z),(0,1,0),at_);return h[0]+h[1]*o
for dx in(-.007,.007):q=[lay(-.086+dx,hz+.040,.007),lay(-.086+dx*1.6,hz+.078,.009)];sew.tube(q,.0022,'steel',6,None,'blade');c=q[1];sew.tube([c+np.array([math.cos(a)*.0095+dx*.7,0,math.sin(a)*.0115+.011]) for a in np.linspace(0,2*math.pi,14,endpoint=False)],.0018,'dark',5,None,'ring',True)
a,b=lay(-.048,hz+.036,.007),lay(-.050,hz+.098,.008);sew.tube([a,b],.0034,'dark',6,None,'comb')
sew.near=keep_
HAIR=((.185,.078,.052),.02,.12)
exec(open(HERE+'person_perm.py').read())
