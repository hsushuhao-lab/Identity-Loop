# Chao at the second building's desk: the navy tunic, grey shirt and tie, belt, and the cap with its badge.
COLOUR=dict(watch=dict(cloth=(.105,.120,.165),shirt=(.36,.37,.40),tie=(.060,.062,.075),trouser=(.095,.105,.140)),log=dict(cloth=(.125,.135,.195),shirt=(.040,.040,.046),tie=(.040,.040,.046),trouser=(.095,.105,.145)),patrol=dict(cloth=(.080,.092,.132),shirt=(.036,.037,.044),tie=(.036,.037,.044),trouser=(.070,.080,.112))).get(ID,{});chest=J('spine01')[2];hz=JN['LegL'][1][2]
for sg in(-1,1):sew.strap(sg,.092,.190,2,'edge','brass');sew.pocket(sg*.100,chest-.010,.108,.108,True,'cloth','edge','brass',True,str(sg))
# belt over the tunic
z=hz+.125;ang=np.linspace(0,2*math.pi,44,endpoint=False);cy=np.mean([sew.on(0,z,f)[0][1] for f in(True,False)])
def ring(z):
    r=[]
    for a in ang:d=np.array([math.sin(a),-math.cos(a),0]);h=sew.cast((d[0]*.33,cy+d[1]*.33,z),-d);r.append(np.hypot(h[0][0],h[0][1]-cy))
    r=np.array(r);return (np.roll(r,1)+r+np.roll(r,-1))/3
V=[];zs=[(z-.021,.0015),(z-.021,.0055),(z+.021,.0055),(z+.021,.0015)];base=np.maximum(ring(z-.02),ring(z+.02))
for zz,o in zs:V+=[(math.sin(a)*(r+o),cy-math.cos(a)*(r+o),zz) for a,r in zip(ang,base)]
n=len(ang);bw=np.stack([near(v) for v in V]);sew.add('belt',V,[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(3) for i in range(n)],'leather',bw,14.);p=np.array([0,cy-base[0]-.0085,z]);sew.tube([p+np.array([x,0,y]) for x,y in((-.028,-.023),(.028,-.023),(.028,.023),(-.028,.023))],.0034,'brass',6,near(p),'buckle',True);sew.add('plate',[p+np.array([x,.001,y]) for x,y in((-.024,-.019),(.024,-.019),(.024,.019),(-.024,.019))],[(0,1,2,3)],'brass',near(p),10.,False,.002)
# radio at his left hip and its cord
p=np.array([.150,cy-.075,z-.030]);h=sew.cast((.33,cy-.060,z-.03),(-1,0,0));p=h[0]+h[1]*.020;bx=[p+np.array([a,b,c]) for c in(-.055,.060) for a,b in((-.014,-.026),(.014,-.026),(.014,.026),(-.014,.026))];hw=only(Hips=1);sew.add('radio',bx,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],'dark',hw,20.,False);sew.tube([p+np.array([0,.014,.058]),p+np.array([0,.014,.150])],.0045,'dark',7,hw,'aerial')
for k in range(4):
    q,m=sew.on(-.004,chest-.030-.070*k,off=.004);
    if abs(q[2]-z)>.03:sew.disc(q,m,.0088,.0045,'brass',16,None,'front')
sew.badge(-.100,chest-.052) if False else None
if ID not in('log','gardener'):exec(open(HERE+'person_cap.py').read())
HAIR=dict(watch=((.050,.045,.042),.08,.25),log=((.050,.045,.043),.08,.22),patrol=((.060,.056,.054),.30,.45)).get(ID,{})
