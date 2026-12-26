# Shen Yi-ting of the emergency room: the same scrubs in dark green, and a watch pinned where she can read it.
exec(open(HERE+'person_bridge.py').read())
p,m=sew.on(.082,chest+.052,off=.006);sew.disc(p,m,.0040,.003,'steel');sew.tube([p,p+np.array([0,-.002,-.018])],.0022,'steel',6,None,'fob');q,m=sew.on(.082,chest+.024,off=.008);sew.disc(q,m,.0125,.005,'steel',20);sew.disc(q+m*.0045,m,.0100,.001,'white',18)
ROOTS=.85
def HAIRSHAPE(LV):
    # to the jaw, turned in a little at the ends
    LV=LV.copy();k=np.clip((H-.115-LV[:,2])/.18,0,None);LV[:,2]=np.where(LV[:,2]<H-.115,H-.115-k*.118,LV[:,2]);yc=JN['Head'][1][1]+.01;e=np.clip((H-.185-LV[:,2])/.045,0,1)[:,None];LV[:,:2]=LV[:,:2]*(1-.10*e)+np.array([0,yc])*.10*e;return LV
