# Wu Yueh-o, who cleans: a mustard shirt with an open collar, all her hair in an elasticated cap.
COLOUR=dict(cloth=(.400,.262,.105),shirt=(.4,.26,.1),tie=(.4,.26,.1),trouser=(.150,.135,.110));PATCHES={'lining':((.545,.625,.580),.95,0)};chest=J('spine01')[2];hz=JN['LegL'][1][2];nz=J('neck01')[2];z0=nz-.100;w=.062;zt=nz+.026
open_neck(z0,w,zt);open_collar(z0,w,zt,'edge');shirt_front(z0)
for sg in(-1,1):sew.pocket(sg*.088,chest-.002,.092,.100,True,'cloth','edge','white',False,str(sg))
exec(open(HERE+'person_bouffant.py').read())
HAIR=((.050,.044,.042),.12,.28)
