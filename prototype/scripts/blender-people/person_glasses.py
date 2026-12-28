# Reading glasses, low on the nose: whoever wears them looks over them.
e=[V0[v] for v in MV['eyes']];zg=np.mean([p[2] for p in e])-.0105;fy=min(p[1] for p in e)-.0125;hd=only(Head=1);nose=sew.cast((0,-1,zg),(0,1,0),bare)[0]
for sg in(-1,1):
    a_=e[3] if sg>0 else e[0];b_=e[2] if sg>0 else e[1];cx=(a_[0]+b_[0])/2;hw,hh=.0245,.0145;loop=[]
    for q in np.linspace(0,2*math.pi,28,endpoint=False):c_,s_=math.cos(q),math.sin(q);x=cx+hw*abs(c_)**.55*np.sign(c_);loop.append(np.array([x,fy+.55*max(0,abs(x)-.030),zg+hh*abs(s_)**.62*np.sign(s_)]))
    sew.tube(loop,.00095,'steel',6,hd,'glass',True);o=np.array([sg*(abs(cx)+hw),fy+.55*max(0,abs(cx)+hw-.030),zg+.004]);ear=V0[MV['lobes'][1 if sg>0 else 0]];far=np.array([ear[0]*1.0,ear[1]+.020,ear[2]+.045]);side=[o]
    for k_ in(.12,.45,.80):
        p=o*(1-k_)+far*k_;h=sew.cast((sg*.3,p[1],p[2]),(-sg,0,0),bare);p[0]=sg*max(abs(p[0]),abs(h[0][0])+.0025 if h else 0);side.append(p)
    side+=[far+np.array([sg*.004,0,0]),far+np.array([sg*.002,.012,-.020])];sew.tube(side,.0013,'dark',6,hd,'temple');ix=sg*(abs(cx)-hw);sew.tube([np.array([ix,fy,zg+.002]),np.array([sg*.0085,nose[1]-.0032,zg-.0045])],.0010,'steel',5,hd,'pad')
q_=abs(cx)-hw;sew.tube([np.array([-q_,fy,zg+.005]),np.array([-q_*.4,min(fy,nose[1]-.002)-.0010,zg+.0075]),np.array([q_*.4,min(fy,nose[1]-.002)-.0010,zg+.0075]),np.array([q_,fy,zg+.005])],.0012,'steel',6,hd,'bridge')
