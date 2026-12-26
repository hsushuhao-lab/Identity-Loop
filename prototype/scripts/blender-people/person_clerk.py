# Fang Hsiu-lan of the cashier's window: a dark red blouse with an open collar, and a perm gone soft.
COLOUR=dict(cloth=(.250,.085,.098),shirt=(.2,.1,.1),tie=(.2,.1,.1),trouser=(.110,.100,.105));chest=J('spine01')[2];hz=JN['LegL'][1][2];nz=J('neck01')[2];z0=nz-.100;w=.062;zt=nz+.026
open_neck(z0,w,zt);open_collar(z0,w,zt,'edge');shirt_front(z0);sew.badge(-.088,chest-.035)
def PRINT(c):
    # a woven dot
    m=kind==2;d=.5+.5*np.sin(gx*.62)*np.sin(gy*.62);return np.where(m[...,None],c*(.86+.26*d)[...,None],c)
PERM=23;HAIR=((.082,.062,.055),.03,.12);exec(open(HERE+'person_perm.py').read())
