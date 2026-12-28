# Somebody who waits, a woman: a shirt with an open collar, her hair in a bun, a mask. The game dyes the shirt.
COLOUR=dict(cloth=(.62,.60,.58),shirt=(.6,.6,.6),tie=(.6,.6,.6),trouser=(.300,.290,.310));PATCHES={'white':((.84,.86,.85),.8,0)};chest=J('spine01')[2];hz=JN['LegL'][1][2];nz=J('neck01')[2];z0=nz-.100;w=.062;zt=nz+.026
open_neck(z0,w,zt);open_collar(z0,w,zt,'edge');shirt_front(z0)
for sg in(-1,1):sew.pocket(sg*.088,chest-.002,.092,.100,True,'cloth','edge','white',False,str(sg))
exec(open(HERE+'person_mask.py').read())
HAIR=((.062,.052,.048),.12,.30)
