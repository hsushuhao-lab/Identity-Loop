# The mother of 404: a flowered shirt with an open collar, dark trousers.
COLOUR=dict(cloth=(.235,.115,.155),shirt=(.2,.1,.1),tie=(.2,.1,.1),trouser=(.105,.100,.110));chest=J('spine01')[2];hz=JN['LegL'][1][2];nz=J('neck01')[2];z0=nz-.098;w=.062;zt=nz+.026
open_neck(z0,w,zt);open_collar(z0,w,zt,'edge')
sew.sheet('placket',4,26,lambda u,v:(((u-.5)*.028,-1,z0-.006-v*(z0-hz-.030)),(0,1,0),0),.0024,'edge',12.,.0014,True)
for k in range(5):p,m=sew.on(0,z0-.016-.072*k,off=.0052);sew.disc(p,m,.0058,.0028,'white')
sew.pocket(.082,chest+.005,.086,.095,False,'cloth','edge',pleat=False,name='breast')
SAME=[o for o,_,_ in sew.made if o.name.startswith(('point','fall','pocket'))]
for o in SAME:printed(o)
PRINT=lambda c:flowers(c,kind==2) # about four centimetres across, dusty rose and cream with an olive leaf
HAIR=((.062,.058,.058),.34,.55)
