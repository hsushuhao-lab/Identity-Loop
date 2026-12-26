# The guard on his rounds: cap, two gold bars on each shoulder, a microphone clipped below the left one.
exec(open(HERE+'person_watch.py').read())
for sg in(-1,1):
    for x in(.168,.180):
        ys=[t for t in np.linspace(-.05,.07,41) if sew.cast((sg*x,t,2),(0,0,-1))];r_=ys[int(np.argmax([sew.cast((sg*x,t,2),(0,0,-1))[0][2] for t in ys]))]
        sew.sheet(f'bar{sg}{x}',2,6,lambda u,v,sg=sg,x=x,r_=r_:((sg*(x+(u-.5)*.0065),r_+(v-.5)*.040,2),(0,0,-1),0),.0072,'brass',16.,.0014,sg<0)
p,m=sew.on(.112,chest+.092,off=.012);k_=[p+np.array([a,b,c]) for c in(-.030,.026) for a,b in((-.019,-.010),(.019,-.010),(.019,.010),(-.019,.010))];sew.add('mic',k_,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],'dark',near(p),20.,False)
c_=[sew.on(x,z,off=.008)[0] for x,z in((.112,chest+.062),(.126,chest+.010),(.138,chest-.050),(.140,chest-.120))];sew.tube(c_,.0028,'dark',6,None,'cord')
