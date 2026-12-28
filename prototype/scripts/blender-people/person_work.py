# Working clothes: a shirt of stout cotton with an open collar over a T-shirt.
COLOUR=dict(rounds=dict(cloth=(.165,.250,.335),shirt=(.2,.2,.2),tie=(.2,.2,.2),trouser=(.095,.110,.140)),technician=dict(cloth=(.170,.182,.178),shirt=(.1,.1,.1),tie=(.1,.1,.1),trouser=(.105,.110,.112)),monitor=dict(cloth=(.185,.215,.320),shirt=(.2,.2,.2),tie=(.2,.2,.2),trouser=(.105,.115,.150))).get(ID,{});PATCHES={'lining':((.070,.082,.078),.9,0)} if ID=='technician' else {}
chest=J('spine01')[2];hz=JN['LegL'][1][2];nz=J('neck01')[2];z0=nz-.125;w=.074;zt=nz+.028
open_neck(z0,w,zt);tee(z0,w,zt,'lining' if ID=='technician' else 'white');open_collar(z0,w,zt,'edge',.122,.056)
if ID=='technician': # his closes with a zip
    pts=[];k=(zt-z0)/w
    for sg in(-1,1):
        q=[]
        for u in np.linspace(.06,.80,16):x=sg*w*u;h=sew.cast((x+sg*.006,-1,z0+k*abs(x)-.007),(0,1,0));q.append(h[0]+h[1]*.0052 if h else q[-1])
        sew.tube(q,.0022,'brass',5,None,'zip')
    sew.tube([sew.on(0,z,off=.0045)[0] for z in np.linspace(z0-.004,hz+.045,24)],.0024,'brass',5,None,'zip')
else:shirt_front(z0,5,.078,wide=.034)
for sg in(-1,1):sew.pocket(sg*.098,chest-.012,.104,.112,True,'cloth','edge','brass' if ID=='technician' else 'white',ID!='rounds',str(sg))
sew.pen(.085,chest-.010,'steel');sew.badge(-.098,chest+.030)
if ID=='monitor':sew.pen(.112,chest-.010,'dark')
if ID=='technician': # a screwdriver in the other pocket
    p,m=sew.on(-.112,chest+.004,off=.012);sew.tube([p+np.array([0,0,z]) for z in(-.022,-.020,.026,.030)],[.004,.0068,.0068,.004],'brass',8,None,'handle')
HAIR=dict(rounds=((.055,.052,.052),.16,.35),technician=((.040,.038,.038),.02,.12),monitor=((.110,.108,.108),.72,.55)).get(ID)
