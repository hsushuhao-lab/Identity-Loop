# Auntie Yang: the volunteers' orange waistcoat, navy at every edge, over a flowered blouse; a yellow band with her card.
COLOUR=dict(cloth=(.560,.215,.085),shirt=(.5,.2,.1),tie=(.5,.2,.1),trouser=(.125,.115,.125));PATCHES={'lining':((.640,.430,.095),.85,0)};chest=J('spine01')[2];hz=JN['LegL'][1][2];nz=J('neck01')[2];z0=nz-.110;w=.066;zt=nz+.026
open_neck(z0,w,zt);lanyard(chest-.045)
for sg in(-1,1):sew.pocket(sg*.090,hz+.085,.105,.105,False,'edge','edge',pleat=False,name=f'low{sg}')
def PRINT(c):
    m=kind==2;x=abs(pl[...,0]);z=np.nan_to_num(pl[...,2]);arm=.150+.012*np.clip((nz-.08-z)/.10,0,1);vee=nz-.215+(nz-.02-(nz-.215))/.092*x;front=np.nan_to_num(pl[...,1])<.0;blouse=m&((x>arm)|(front&(z>vee)));e=np.minimum(abs(x-arm),np.where(front,abs(z-vee)*.45,9));trim=m&((e<.0062)|(z<hz+.030));shade_=np.minimum(np.exp(detail*1.35+crease*.46+weave*.03),1.3)[...,None]
    c=c.copy();c[blouse]=(np.array([.56,.54,.49])*shade_)[blouse];c=flowers(c,blouse,(.0045,.0080),.0165,61,(150,62,74),(120,132,112),(96,112,92,215),.7);c[trim]=(np.array([.060,.068,.105])*shade_)[trim];return c
HAIR=((.075,.070,.068),.36,.50)
