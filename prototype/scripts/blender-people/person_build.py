# One of the people, whole: person_build.py <id>. Writes WORK/<id>.pkl and its pictures for person_export.py, and WORK/<id>.blend.
import os,sys,pickle
from person_face import *
from skeleton import skeleton
from tailor import *
ID=sys.argv[1];who=PEOPLE[ID];clean();rng=np.random.default_rng(sum(map(ord,ID)));R=2048;TX=A+'textures/'
W,q,C0,p2,Y=fit_face(who);MOOD={'lin':{'mouth-corner-puller':.12,'eyebrows-left-inner-up':.2,'eyebrows-right-inner-up':.2}}.get(ID,{});P0=shape(W);fl=floor_of(P0);V0=metres(P0,fl);H=V0[:BODY,2].max();D,Wt,pos,tone=portrait(ID,who,V0,q,C0,p2,Y,R)
if MOOD:
    P1=shape(W|{'expression/units/asian/'+k:v for k,v in MOOD.items()});V0=metres(P1,fl);P0=P1
DOCTOR=ID in('resident','office','stalker','outpatient','pharmacist','second','er','lab','tech');names,JN,W0,hand,J=skeleton(P0,V0,fl,DOCTOR or ID in('salon','gown','shop','launder'),ID=='stalker')
if ID=='stalker':JN['Mask']=('Head',np.array([0,JN['Head'][1][1],H-.122]))
only=lambda **k:np.array([k.get(n,0.) for n in names])
def load(entry,P):
    V,m,a=fit(entry['file'],P);n=a['faceSizes'].astype(int);st=np.concatenate([[0],np.cumsum(n)])[:-1];F=[a['faceVerts'][s:s+k].astype(int).tolist() for s,k in zip(st,n)];U=[a['faceUVs'][s:s+k].astype(int).tolist() for s,k in zip(st,n)];return metres(V,fl),F,U,a['uvs'].reshape(-1,2),a,m
def weights(a):w=np.clip((W0[a['refs'].reshape(-1,3)]*a['weights'].reshape(-1,3)[:,:,None]).sum(1),0,None);return w/w.sum(1)[:,None]
def groups(F,n):
    par=list(range(n))
    def r(x):
        while par[x]!=x:par[x]=par[par[x]];x=par[x]
        return x
    for f in F:
        for v in f[1:]:par[r(v)]=r(f[0])
    return [r(f[0]) for f in F]
def triangles(F,FU):
    a=[];b=[];o=[]
    for i,(f,u) in enumerate(zip(F,FU)):
        for k in range(1,len(f)-1):
            if len({f[0],f[k],f[k+1]})==3:a.append((f[0],f[k],f[k+1]));b.append((u[0],u[k],u[k+1]));o.append(i)
    return np.array(a),np.array(b),np.array(o)
# ---- clothes
SU=next(x for x in CAT['outfits'] if x['id']==who['suit']);SV,SF,SFU,SUV,sa,sm=load(SU,P0);SW=weights(sa);raw=np.asarray(Image.open(TX+SU['material']['diffuse']).convert('RGB').resize((R,R),Image.LANCZOS)).astype(float)/255
isl=np.array(groups(SFU,len(SUV)));cmp_=np.array(groups(SF,len(SV)));cls=np.zeros(len(SF),int);lowest=min(set(cmp_),key=lambda c:SV[np.concatenate([SF[i] for i in np.where(cmp_==c)[0]])][:,2].min());cls[cmp_!=lowest]=2;cls[cmp_==lowest]=1 # 1 trousers 2 top 3 shirt 4 button
if who['suit']=='male_elegantsuit01':
    for r in set(isl[cmp_!=lowest]):
        fs=np.where(isl==r)[0];c=SUV[np.unique(np.concatenate([SFU[i] for i in fs]))];m=raw[np.clip(((1-c[:,1])*R).astype(int),0,R-1),np.clip((c[:,0]*R).astype(int),0,R-1)].mean()
        cls[fs]=3 if m>.35 else 4 if len(fs)<40 else 2
sh=next(x for x in CAT['shoes'] if x['id']==who['shoes']);HV,HF,HFU,HUV,ha,_=load(sh,P0);HW=weights(ha)
hide=np.zeros(len(P0),bool);hide[sa['deleteVerts']]=True;hide[ha['deleteVerts']]=True
SHOE,GRID={'male_elegantsuit01':((.752,.415,.115,.120),[(.752+.030*(k%4),.300+.034*(k//4)) for k in range(12)]+[(.880+.030*(k%4),.300+.034*(k//4)) for k in range(16)]),'male_casualsuit04':((.82,.36,.16,.17),[(.82+.030*(k%5),.05+.036*(k//5)) for k in range(35)]),'female_casualsuit01':((.775,.020,.105,.110),[(.785+.030*(k%7),.440+.034*(k//7)) for k in range(21)])}[who['suit']]
CELLS=('cloth','edge','lining','leather','brass','steel','dark','white','trouser','tie','band','badge');PATCH={n:(*GRID[i],.028,.032) for i,n in enumerate(CELLS)}
if who['suit'].endswith(('suit04','casualsuit01')): # loose trousers, not the jeans they were
    n_=np.zeros_like(SV)
    for f in SF:
        if len(set(f))>2:c_=np.cross(SV[f[1]]-SV[f[0]],SV[f[2]]-SV[f[0]]);n_[f]+=c_
    n_/=np.linalg.norm(n_,axis=1)[:,None]+1e-12;g_=np.zeros(len(SV));g_[sorted({v for f,c in zip(SF,cls) if c==1 for v in f})]=1;SV=SV+n_*(g_*np.clip((1.02*SV[:,2].max()*.62-SV[:,2])/.12,0,1)*.0085)[:,None]
kd=KDTree(len(SV));[kd.insert(Vector(v),i) for i,v in enumerate(SV)];kd.balance();top=[f for f,c in zip(SF,cls) if c!=1];skf=SKF[~hide[SKF].any(1)];near=lambda p:SW[kd.find(Vector(p))[1]]
sew=Tailor(names,tree(SV,top),near,PATCH);bare=tree(V0[:BODY],SKF);both=tree(np.concatenate([SV,V0[:BODY]]),top+(SKF+len(SV)).tolist())
def cut_v(z0,w,ztop):
    """A V-neck: the front of the shirt is cut along two straight lines."""
    global SV,SF,SFU,SUV,SW,cls
    bm=bmesh.new();uvl=bm.loops.layers.uv.new('uv');dl=bm.verts.layers.int.new('i');cl=bm.faces.layers.int.new('c');vs=[bm.verts.new(v) for v in SV]
    for i,v in enumerate(vs):v[dl]=i
    for f,u,c in zip(SF,SFU,cls):
        if len(set(f))<3:continue
        try:g=bm.faces.new([vs[i] for i in dict.fromkeys(f)])
        except ValueError:continue
        g[cl]=int(c);ui=dict(zip(f,u))
        for l in g.loops:l[uvl].uv=SUV[ui[l.vert[dl]]]
    k=(ztop-z0)/w
    for sg in(-1,1):
        bm.faces.ensure_lookup_table();g=[f for f in bm.faces if f[cl]!=1 and all(v.co.y<.0 for v in f.verts) and all(abs(v.co.x)<w+.06 and v.co.z>z0-.05 for v in f.verts)];e={e for f in g for e in f.edges};bmesh.ops.bisect_plane(bm,geom=list(g)+list(e)+list({v for f in g for v in f.verts}),plane_co=(0,0,z0),plane_no=Vector((sg*k,0,-1)).normalized(),dist=1e-5)
    dead=[f for f in bm.faces if f[cl]!=1 and f.calc_center_median().y<-.0 and f.calc_center_median().z>z0+k*abs(f.calc_center_median().x)+1e-4];bmesh.ops.delete(bm,geom=dead,context='FACES');loose=[v for v in bm.verts if v.is_valid and not v.link_faces];bmesh.ops.delete(bm,geom=loose,context='VERTS');bm.verts.index_update()
    SV=np.array([v.co for v in bm.verts]);SF=[[v.index for v in f.verts] for f in bm.faces];U=[];SFU=[]
    for f in bm.faces:SFU.append(list(range(len(U),len(U)+len(f.loops))));U+=[tuple(l[uvl].uv) for l in f.loops]
    SUV=np.array(U);cls=np.array([f[cl] for f in bm.faces]);SW=np.stack([near(v) for v in SV]);bm.free()
import bmesh
def open_collar(z0,w,zt,patch,tip=.104,wide=.050):
    """A collar worn open: two points lying on the chest beside the V, one piece round the back of the neck."""
    n=J('neck01')
    def neck(a): # how thick it is there, seen from the middle
        d=np.array([math.sin(a),-math.cos(a),0]);h=sew.cast(np.array([0,n[1]+.004,n[2]+.006])+d*.3,-d,bare);return float(np.hypot(h[0][0],h[0][1]-n[1]-.004)) if h else .06
    for sg in(-1,1):
        def front(u,v,sg=sg):
            a=np.array([w*(.42+.58*u),z0+(zt-z0)*(.42+.58*u)-.010]);b=np.array([tip-.010*u,z0+.020+(n[2]-.026-z0-.020)*u]);p=a*(1-v)+b*v;return (sg*p[0],-1,p[1]),(0,1,0),.0020*(1-v)*u
        sew.sheet(f'point{sg}',12,7,front,.0042,patch,10.,.0022,sg>0,None,both)
        def back(u,v,sg=sg):
            a=1.12+(math.pi-1.12)*u;d=np.array([sg*math.sin(a),-math.cos(a)]);r=max(.058+.012*abs(math.sin(a)),neck(sg*a)+.007)+wide*v;p=np.array([d[0]*r,n[1]+.004+d[1]*r,n[2]-.002-.030*v-.022*(1-u)**3]);k=np.array([d[0]*.62,d[1]*.62,.78]);k/=np.linalg.norm(k);return p+k*(.045+.10*u),-k,.004*(1-v)
        sew.sheet(f'fall{sg}',14,6,back,.0044,patch,10.,.0022,sg<0,None,both)
def flowers(c,m,size=(.013,.019),gap=.044,seed=404,rose=(176,120,112),pale=(196,168,142),leaf=(92,92,58,215),share=.55):
    """Flowers strewn over a cloth, each five petals and two leaves."""
    y_,x_=np.where(m);d=np.linalg.norm(np.diff(np.where(m[...,None],pl[...,:3],np.nan),axis=1),axis=2);px=1/np.nanmedian(d[d>0]);K=3;I=Image.new('RGBA',(N1*K,N1*K),(0,0,0,0));g=ImageDraw.Draw(I);r_=np.random.default_rng(seed);spots=[]
    for _ in range(9000):
        i=r_.integers(len(x_));p=(x_[i],y_[i])
        if all((p[0]-a)**2+(p[1]-b)**2>(px*gap)**2 for a,b in spots):spots.append(p)
    for x,y in spots:
        s=px*r_.uniform(*size)*K;t=r_.uniform(0,6.28);x*=K;y*=K;red=r_.random()<share;tint=np.array(rose if red else pale)*r_.uniform(.80,1.02)
        for k in range(2):
            a=t+2.1+k*1.9+r_.uniform(-.3,.3);q=[(x+math.cos(a)*s*l-math.sin(a)*s*o,y+math.sin(a)*s*l+math.cos(a)*s*o) for l,o in((.7,0),(1.15,.28),(1.75,.05),(1.15,-.25))];g.polygon(q,fill=leaf)
        for k in range(5):
            a=t+k*2*math.pi/5;cx,cy=x+math.cos(a)*s*.62,y+math.sin(a)*s*.62;pts=[(cx+math.cos(a)*math.cos(b)*s*.50-math.sin(a)*math.sin(b)*s*.40,cy+math.sin(a)*math.cos(b)*s*.50+math.cos(a)*math.sin(b)*s*.40) for b in np.linspace(0,6.28,14,endpoint=False)];g.polygon(pts,fill=(*(tint*r_.uniform(.88,1.06)).clip(0,255).astype(int).tolist(),235));g.line([(x,y),(x+math.cos(a)*s*.85,y+math.sin(a)*s*.85)],fill=(126,76,78,150),width=K)
        g.ellipse([x-s*.2,y-s*.2,x+s*.2,y+s*.2],fill=(150,112,62,255))
    f=np.asarray(I.resize((N1,N1),Image.LANCZOS)).astype(float)/255;a=f[...,3:]*m[...,None];shade_=np.minimum(np.exp(detail*1.35+crease*.46+weave*.03),1.3)[...,None];return c*(1-a)+f[...,:3]*shade_*a
def tee(z0,w,zt,patch='white'):
    """What is worn under an open collar."""
    n=J('neck01')[2];sew.sheet('tee',14,10,lambda u,v:(((u-.5)*2*(w*1.05)*(1-.62*v),-1,n-.030-v*(n-.030-z0+.030)-.016*(1-(2*u-1)**2)*(1-v)),(0,1,0),0),.0030,patch,10.,.0012,True,None,bare)
def lanyard(low,patch='lining',half=.0062):
    """A band round the neck, meeting low on the chest, with a card on it."""
    n=J('neck01')
    for sg in(-1,1):
        path=[(sg*.066,n[2]-.012),(sg*.074,n[2]-.060),(sg*.060,n[2]-.130),(sg*.030,low+.045),(sg*.003,low)];zs=np.linspace(low,path[0][1],60);xs=np.interp(zs,[p[1] for p in path][::-1],[p[0] for p in path][::-1]);xs=np.convolve(np.pad(xs,9,'edge'),np.ones(19)/19,'valid');xs=xs-xs[0]+.003
        def at(u,v,sg=sg):z=path[0][1]+(low-path[0][1])*v;return (np.interp(z,zs,xs)+(u-.5)*2*half,-1,z),(0,1,0),0
        sew.sheet(f'band{sg}',2,22,at,.0078,patch,20.,.0012,True,None,both)
    sew.badge(0,low-.030)
def shirt_front(z0,n=5,gap=.072,patch='edge',button='white',wide=.028):
    sew.sheet('placket',4,26,lambda u,v:(((u-.5)*wide,-1,z0-.006-v*(z0-hz-.030)),(0,1,0),0),.0024,patch,12.,.0014,True)
    for k in range(n):p,m=sew.on(0,z0-.016-gap*k,off=.0052);sew.disc(p,m,.0058,.0028,button)
def printed(ob):
    """Cut from the same cloth as what lies under it: the print runs on."""
    ix=[i for i,c in enumerate(cls) if c!=1];t_=tree(SV,[SF[i] for i in ix]);me=ob.data;lay=me.uv_layers[0].data
    for p in me.polygons:
        h=t_.find_nearest(p.center);f=SF[ix[h[2]]];u=SFU[ix[h[2]]];a,b,c=(SV[f[k]] for k in(0,1,2));M_=np.linalg.pinv(np.stack([b-a,c-a],1));B_=np.stack([SUV[u[1]]-SUV[u[0]],SUV[u[2]]-SUV[u[0]]],1)
        for li in p.loop_indices:lay[li].uv=SUV[u[0]]+B_@(M_@(np.array(me.vertices[me.loops[li].vertex_index].co)-a))
def open_neck(z0,w,zt):
    """Cut the V, and let the skin show in it."""
    global kd
    cut_v(z0,w,zt);kd=KDTree(len(SV));[kd.insert(Vector(v),i) for i,v in enumerate(SV)];kd.balance();sew.cloth=tree(SV,[f for f,c in zip(SF,cls) if c!=1]);k=(zt-z0)/w;nz=J('neck01')[2]
    fr=(np.arange(len(V0))<BODY)&(V0[:,1]<.02)&(V0[:,2]>z0-.040+k*abs(V0[:,0])*.70)&(V0[:,2]<nz+.08);hide[fr]=False;hide[(np.arange(len(V0))<BODY)&(V0[:,2]>nz-.012)&(abs(V0[:,0])<.12)]=False
exec(open(HERE+'person_'+('coat' if DOCTOR else ID)+'.py').read())
# ---- meshes
def make(name,V,F,FU,UV,keep=None,rect=None):
    n=[len(f) for f in F];o=mesh(name,V,n,np.concatenate(F),np.concatenate(FU),UV,keep)
    if rect:
        d=o.data.uv_layers[0].data;u=np.empty(len(d)*2,'f4');d.foreach_get('uv',u);u=u.reshape(-1,2)*np.array(rect[2:])+np.array(rect[:2]);d.foreach_set('uv',u.astype('f4').ravel())
    return o,np.array([x.value for x in o.data.attributes['source'].data])
suit,si=make('suit',SV,SF,SFU,SUV);suitW=SW[si]
sock=np.array([HV[f][:,2].max()<.15 for f in HF]);shoes,hi=make('shoes',HV,HF,HFU,HUV,sock,SHOE);shoesW=HW[hi]
for i,v in enumerate(shoes.data.vertices):
    if v.co.z<.075:shoesW[i]=only(**{'Foot'+('L' if v.co.x>0 else 'R'):1})
skin=body(P0,fl,np.where(hide)[0]);skinW=W0[np.array([d.value for d in skin.data.attributes['source'].data])]
he=next(x for x in CAT['hair'] if x['id']==who['hair']);LV,LF,LFU,LUV,la,_=load(he,P0);he2=None
if 'HAIRMESH' in globals():LV,LF,LFU,LUV=HAIRMESH()
if 'fringe' in who: # what falls over the forehead comes from another head: both on one sheet, side by side
    he2=next(x for x in CAT['hair'] if x['id']==who['fringe']);FV,FF,FFU,FUV,*_=load(he2,P0);bz=np.mean([V0[v][2] for v in MV['brows']]);ok_=[(lambda c:c[1]<JN['Head'][1][1]-.030 and c[2]>bz-.012 and abs(c[0])<.057 and c[2]<H-.012)(FV[list(set(f))].mean(0)) for f in FF];FF=[f for f,o in zip(FF,ok_) if o];FFU=[f for f,o in zip(FFU,ok_) if o]
    # it lies on her own hair and forehead, a finger's breadth away at the tips
    on_=tree(np.concatenate([LV,V0[:BODY]]),LF+(SKF+len(LV)).tolist());c_=np.array([0,JN['Head'][1][1]+.010,H-.105])
    for i in sorted({v for f in FF for v in f}):
        d_=FV[i]-c_;d_/=np.linalg.norm(d_);h_=sew.cast(c_+d_*.35,-d_,on_)
        if h_:FV[i]=h_[0]+d_*min(max(.0028,(FV[i]-h_[0])@d_),.0036+.0075*np.clip((H-.045-FV[i][2])/.045,0,1))
    n0,m0=len(LV),len(LUV);LV=np.concatenate([LV,FV]);LF=LF+[[v+n0 for v in f] for f in FF];LUV=np.concatenate([LUV*[.5,1],FUV*[.5,1]+[.5,0]]);LFU=LFU+[[v+m0 for v in f] for f in FFU]
if who.get('mirror'):LV=LV*[-1,1,1];LF=[f[::-1] for f in LF];LFU=[f[::-1] for f in LFU]
LV=HAIRSHAPE(LV) if 'HAIRSHAPE' in globals() else LV;lk=HAIRCUT(LV,LF) if 'HAIRCUT' in globals() else None;hair,li=make('hair',LV,LF,LFU,LUV,lk);hairW=np.tile(only(Head=1),(len(li),1));
eyes,_,_=proxy(CAT['eyeMesh'],P0,fl);eyesW=np.stack([only(**{'EyeL' if v.co.x>0 else 'EyeR':1}) for v in eyes.data.vertices])
print({o.name:len(o.data.polygons) for o in(skin,suit,shoes,hair,eyes)},'sewn on',sum(len(o.data.polygons) for o,_,_ in sew.made))
exec(open(HERE+'person_paint.py').read())
