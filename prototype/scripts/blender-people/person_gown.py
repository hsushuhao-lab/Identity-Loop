# Gowned for the operation: closed to the neck, down over the knees and tied behind; cap, mask, gloves over the cuffs.
exec(open(HERE+'person_crewm.py').read())
for o in [m for m in sew.made if m[0].name.startswith(('pocket','low','pen','badge'))]:sew.made.remove(o);bpy.data.objects.remove(o[0])
AP='cloth';top=nz-.020;waist=hz+.120
sew.sheet('front',16,16,lambda u,v:(((u-.5)*(.150+.170*min(1,v*2.2)),-1,top-v*(top-waist+.02)),(0,1,0),0),.0085,AP,9.,.0020,True)
sew.skirt(waist,hz-.430,.0,.095,JN,AP,seg=34,rows=13,wave=.8,seed=9,span=(-3.05,3.05),name='apron')
yc=np.mean([sew.on(0,waist,f)[0][1] for f in(True,False)])
def round_(u,v):a=u*2*math.pi;d=np.array([math.sin(a),-math.cos(a),0]);return np.array([0,yc,waist+.018-.034*v])+d*.6,-d,.0050
sew.sheet('tie',36,2,round_,.0060,'edge',12.,.0020,True)
GLOVES=(.70,.68,.60)
