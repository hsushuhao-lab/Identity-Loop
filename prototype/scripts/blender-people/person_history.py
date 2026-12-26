# Hsieh Yu-chin, who keeps the history room: a dark red tweed jacket, grey hair drawn back, a pearl in each ear.
COLOUR=dict(cloth=(.225,.098,.098),shirt=(.105,.078,.076),tie=(.105,.078,.076),trouser=(.090,.082,.086));chest=J('spine01')[2];hz=JN['LegL'][1][2]
for sg in(-1,1):
    e=V0[MV['lobes'][1 if sg>0 else 0]];h=sew.cast((e[0]+sg*.01,-1,e[2]+.004),(0,1,0),bare);p=h[0] if h else e;sew.disc(p+np.array([0,-.0005,0]),np.array([sg*.35,-1,0]),.0034,.0032,'white',12,only(Head=1),'pearl')
sew.badge(-.092,chest-.030)
def PRINT(c):
    # tweed: two threads crossing, with flecks
    m=(kind==2)|(kind==4);t=np.sign(np.sin(gx*.78+np.sign(np.sin(gy*.39))*1.57))*np.sign(np.sin(gy*.78));f=blur2(rng.normal(0,1,(N1,N1)),.8);f/=f.std();return np.where(m[...,None],np.clip(c*(1+.17*t+.13*np.clip(f,-1.5,2.2))[...,None]+np.array([.030,.020,.016])*(f>1.7)[...,None],0,1),c)
HAIR=((.085,.080,.078),.60,.55)
