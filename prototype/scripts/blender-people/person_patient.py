# Hsu A-fu of 504: the hospital's striped pyjamas, washed thin, hair that has not been combed.
COLOUR=dict(cloth=(.520,.520,.500),shirt=(.5,.5,.5),tie=(.5,.5,.5),trouser=(.500,.505,.490));chest=J('spine01')[2];hz=JN['LegL'][1][2];nz=J('neck01')[2];z0=nz-.120;w=.072;zt=nz+.028
open_neck(z0,w,zt);open_collar(z0,w,zt,'edge',.118,.052);shirt_front(z0,5,.078)
sew.pocket(.092,chest-.006,.092,.100,False,'cloth','edge',pleat=False,name='breast');SAME=[o for o,_,_ in sew.made if o.name.startswith(('point','fall','pocket'))]
for o in SAME:printed(o)
def PRINT(c):
    # stripes down the cloth: a broad blue, a thin one, a line of tan
    m=(kind==1)|(kind==2);t=(gx*N1/1024/26.)%1;b=np.clip(1-abs(t-.24)/.12,0,1)**.35+.7*np.clip(1-abs(t-.62)/.045,0,1)**.4;y=np.clip(1-abs(t-.82)/.05,0,1)**.4;k=np.clip(b*.80,0,.85)[...,None];q=(y*.55)[...,None];s_=np.minimum(np.exp(detail*.9+crease*.4),1.2)[...,None];d=c*(1-k)+np.array([.205,.275,.385])*s_*k;d=d*(1-q)+np.array([.47,.37,.27])*s_*q;return np.where(m[...,None],d,c)
HAIR=((.400,.390,.370),.55,.40)
