# The whole man: skin, uniform, hair, eyes. Writes what export.py needs, and photographs him.
from wang_parts import *
from PIL import Image,ImageDraw,ImageFilter
import pickle,math
clean();rng=np.random.default_rng(7);R=2048
def unit(v):return np.asarray(v,float)/np.linalg.norm(v)
# ---- joints of the game's skeleton, and which of the 163 bones belongs to which
JN={'Hips':(None,None),'Spine':('Hips',None),'Neck':('Spine',J('neck01')),'Head':('Neck',J('head')),'Jaw':('Head',J('jaw'))}
JN['Hips']=(None,np.array([0,J('foot.L')[1]*.4+J('upperleg01.L')[1]*.6,0]));JN['Spine']=('Hips',np.array([0,J('spine05')[1],J('spine05')[2]+.02]))
owner={}
for s,g in(('R','R'),('L','L')):
    JN['Eye'+g]=('Head',J('eye.'+s));JN['Lid'+g]=('Head',J('eye.'+s));JN['LidLow'+g]=('Head',J('eye.'+s))
    JN['Arm'+g]=('Spine',J('upperarm01.'+s));JN['Elbow'+g]=('Arm'+g,J('lowerarm01.'+s));JN['Wrist'+g]=('Elbow'+g,J('wrist.'+s))
    for k in range(5):
        n='Thumb'+g if k==0 else f'Digit{k-1}{g}';JN[n]=('Wrist'+g,J(f'finger{k+1}-1.{s}'));JN[n+'b']=(n,J(f'finger{k+1}-2.{s}'));JN[n+'c']=(n+'b',J(f'finger{k+1}-3.{s}'))
        for i,x in enumerate(('','b','c')):owner[f'finger{k+1}-{i+1}.{s}']={n+x:1}
    JN['Leg'+g]=('Hips',J('upperleg01.'+s));JN['Knee'+g]=('Leg'+g,J('lowerleg01.'+s));JN['Foot'+g]=('Knee'+g,J('foot.'+s))
    owner|={f'eye.{s}':{'Eye'+g:1},f'orbicularis03.{s}':{'Lid'+g:1},f'orbicularis04.{s}':{'LidLow'+g:1},f'shoulder01.{s}':{'Spine':.55,'Arm'+g:.45},f'clavicle.{s}':{'Spine':.92,'Arm'+g:.08},f'upperarm01.{s}':{'Arm'+g:1},f'upperarm02.{s}':{'Arm'+g:1},f'lowerarm01.{s}':{'Elbow'+g:1},f'lowerarm02.{s}':{'Elbow'+g:.72,'Wrist'+g:.28},f'wrist.{s}':{'Wrist'+g:1},f'pelvis.{s}':{'Hips':1},f'upperleg01.{s}':{'Leg'+g:1},f'upperleg02.{s}':{'Leg'+g:1},f'lowerleg01.{s}':{'Knee'+g:1},f'lowerleg02.{s}':{'Knee'+g:1},f'foot.{s}':{'Foot'+g:1}}
owner|={'root':{'Hips':1},'spine05':{'Hips':.55,'Spine':.45},'spine04':{'Spine':.85,'Hips':.15},'spine03':{'Spine':1},'spine02':{'Spine':1},'spine01':{'Spine':1},'breast.L':{'Spine':1},'breast.R':{'Spine':1},'neck01':{'Neck':.6,'Spine':.4},'neck02':{'Neck':1},'neck03':{'Neck':.6,'Head':.4},'head':{'Head':1},'jaw':{'Jaw':1}}
names=list(JN);up={b['name']:b['parent'] for b in META['bones']}
def owns(b):
    while b not in owner:b=up[b]
    return owner[b]
mapping=np.zeros((len(META['bones']),len(names)))
for i,b in enumerate(META['bones']):
    for n,w in owns(b['name']).items():mapping[i,names.index(n)]=w
W0=np.zeros((len(P0),len(names)));wo=BASE['wOff']
for v in range(len(P0)):
    for i in range(wo[v],wo[v+1]):W0[v]+=mapping[BASE['wBone'][i]]*BASE['wVal'][i]
W0/=W0.sum(1)[:,None]+1e-12
# The lids follow the shape a closing eye makes: each point goes as far round the eyeball as it should.
CLOSE=.75
for s,side in(('L','left'),('R','right')):
    i,d=target(f'expression/units/asian/eye-{side}-closure');d=np.stack([d[:,0],-d[:,2],d[:,1]],1)*.1;m=i<BODY;i=i[m];d=d[m];c=J('eye.'+s);r=np.hypot(V0[i,1]-c[1],V0[i,2]-c[2]);w=np.clip(np.linalg.norm(d,axis=1)/(CLOSE*np.maximum(r,.004)),0,1);a,b,h=(names.index(n) for n in('Lid'+s,'LidLow'+s,'Head'))
    W0[:BODY,h]+=W0[:BODY,a]+W0[:BODY,b];W0[:BODY,[a,b]]=0
    for v,ww,dz in zip(i,w,d[:,2]):W0[v]*=1-ww;W0[v,a if dz<0 else b]+=ww
# ---- the uniform
par=list(range(len(SUV)))
def rt(a):
    while par[a]!=a:par[a]=par[par[a]];a=par[a]
    return a
for f in SU:
    for v in f[1:]:par[rt(v)]=rt(f[0])
isl={};[isl.setdefault(rt(f[0]),[]).append(i) for i,f in enumerate(SU)]
cls=np.zeros(len(SF),int)
for r,fs in isl.items():
    q=SV[[v for i in fs for v in SF[i]]];cls[fs]=1 if q[:,2].min()<.3 else 3 if abs(q[:,0]).max()>.3 else 4 if len(fs)<400 else 2 # 1 trousers 2 shirt 3 sleeve 4 collar
tree=BVHTree.FromPolygons([Vector(v) for v in SV],SF);skin_f=BASE['faceVerts'].reshape(-1,4);skin_f=skin_f[(skin_f<BODY).all(1)];btree=BVHTree.FromPolygons([Vector(v) for v in V0[:BODY]],skin_f.tolist())
SW=(W0[sa['refs'].reshape(-1,3)]*sa['weights'].reshape(-1,3)[:,:,None]).sum(1);SW=np.clip(SW,0,None);SW/=SW.sum(1)[:,None];kd=KDTree(len(SV));[kd.insert(Vector(v),i) for i,v in enumerate(SV)];kd.balance()
CUT=.27;arm={}
for s in 'RL':
    a,b=J('lowerarm01.'+s),J('wrist.'+s);arm[s]=(a,unit(b-a),np.linalg.norm(b-a))
def along(p):
    s='L' if p[0]>0 else 'R';a,d,l=arm[s];return (np.asarray(p)-a)@d/l
t=np.array([along(v) if abs(v[0])>.25 else -9 for v in SV]);keep=np.array([not(cls[i]==3 and max(t[f])>CUT+.03) for i,f in enumerate(SF)])
suit=mesh('suit',SV,sizes,sa['faceVerts'],sa['faceUVs'],sa['uvs'],keep);suitW=SW[np.array([d.value for d in suit.data.attributes['source'].data])]
bt=np.array([along(v) if abs(v[0])>.25 else -9 for v in V0]);hide=np.zeros(len(P0),bool);hide[sa['deleteVerts']]=True;hide[(bt>CUT-.12)]=False
sh=next(x for x in CAT['shoes'] if x['id']=='shoes04')['file'];shV,_,sha=fit(sh,P0);shV=metres(shV,fl);hide[sha['deleteVerts']]=True
sock=np.array([shV[sha['faceVerts'][s:s+k]][:,2].max()<.135 for s,k in zip(np.concatenate([[0],np.cumsum(sha['faceSizes'],dtype=np.int64)]).astype(int)[:-1],sha['faceSizes'].astype(int))]);shoes=mesh('shoes',shV,sha['faceSizes'],sha['faceVerts'],sha['faceUVs'],sha['uvs'],sock);shW=(W0[sha['refs'].reshape(-1,3)]*sha['weights'].reshape(-1,3)[:,:,None]).sum(1);shW=np.clip(shW,0,None);shW/=shW.sum(1)[:,None]
shW=shW[np.array([d.value for d in shoes.data.attributes['source'].data])];shV=np.array([v.co for v in shoes.data.vertices]);low=shV[:,2]<.075;foot={s:names.index('Foot'+s) for s in 'RL'}
for i in np.where(low)[0]:shW[i]=0;shW[i,foot['L' if shV[i,0]>0 else 'R']]=1
SHOE=(.012,.690,.318,.300) # where the shoes lie on the uniform's sheet: u,v,width,height
uv=shoes.data.uv_layers[0].data;q=np.empty(len(uv)*2,'f4');uv.foreach_get('uv',q);q=q.reshape(-1,2)*np.array(SHOE[2:])+np.array(SHOE[:2]);uv.foreach_set('uv',q.astype('f4').ravel())
skin=body(P0,fl,np.where(hide)[0]);src=np.array([d.value for d in skin.data.attributes['source'].data]);skinW=W0[src]
# ---- what is sewn, buckled and clipped to it
PATCH={n:(.725+.034*(k%6),.815+.045*(k//6),.028,.038) for k,n in enumerate(('olive','lining','leather','brass','steel','purple','white','dark','edge'))};extras=[]
def extra(name,V,F,patch,W=None,scale=9.,smooth=True,solid=0,bevel=0,uvs=None):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,v)) for v in V],[],[list(map(int,f)) for f in F]);ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob)
    if solid or bevel:
        bpy.context.view_layer.objects.active=ob
        if solid:m=ob.modifiers.new('s','SOLIDIFY');m.thickness=solid;m.offset=1
        if bevel:m=ob.modifiers.new('b','BEVEL');m.width=bevel;m.segments=1
        me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()));ob.modifiers.clear();ob.data=me
    me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons));u0,v0,w,h=PATCH[patch];lay=me.uv_layers[0] if me.uv_layers else me.uv_layers.new(name='uv')
    for p in me.polygons:
        n=np.abs(p.normal);ax=[k for k in range(3) if k!=int(np.argmax(n))]
        for li in p.loop_indices:
            c=np.array(me.vertices[me.loops[li].vertex_index].co)[ax]*scale;c=np.abs(c%2-1);lay.data[li].uv=(u0+.002+c[0]*(w-.004),v0+.002+c[1]*(h-.004))
    pts=np.array([v.co for v in me.vertices]);w_=np.stack([suitW_near(p) for p in pts]) if W is None else np.tile(W,(len(pts),1)) if np.ndim(W)==1 else W;extras.append((ob,w_));return ob
def suitW_near(p):return SW[kd.find(Vector(p))[1]]
def only(n):w=np.zeros(len(names));w[names.index(n)]=1;return w
def cast(o,d,tr=tree):
    h=tr.ray_cast(Vector(o),Vector(d));return None if h[0] is None else (np.array(h[0]),np.array(h[1])*(-1 if np.dot(h[1],d)>0 else 1))
def sheet(nu,nv,at,off):
    V=[];F=[]
    for j in range(nv+1):
        for i in range(nu+1):
            o,d,e=at(i/nu,j/nv);h=cast(o,d);p,n=h;V.append(p+n*(off+e))
    for j in range(nv):
        for i in range(nu):a=j*(nu+1)+i;F.append((a,a+1,a+nu+2,a+nu+1))
    return np.array(V),F
def disc(c,n,r,h,patch,k=14,W=None,name='button'):
    n=unit(n);a=unit(np.cross(n,[0,0,1] if abs(n[2])<.9 else [1,0,0]));b=np.cross(n,a);V=[];prof=((r,0),(r,h*.7),(r*.86,h),(r*.7,h*.8),(0,h*.75))
    for rr,hh in prof[:-1]:V+=[c+n*hh+a*rr*math.cos(q)+b*rr*math.sin(q) for q in np.linspace(0,2*math.pi,k,endpoint=False)]
    V.append(c+n*h*.75);F=[(l*k+i,l*k+(i+1)%k,(l+1)*k+(i+1)%k,(l+1)*k+i) for l in range(3) for i in range(k)]+[(3*k+i,3*k+(i+1)%k,4*k) for i in range(k)];return extra(name,V,F,patch,W)
def tube(pts,r,patch,k=8,W=None,name='tube',closed=False,scale=30.):
    V=[];F=[];n=len(pts)
    for i in range(n):
        d=unit(pts[(i+1)%n]-pts[i-1]) if closed else unit(pts[min(i+1,n-1)]-pts[max(i-1,0)]);a=unit(np.cross(d,[.3,.9,.2]));b=np.cross(d,a);rr=r[i] if np.ndim(r) else r;V+=[pts[i]+a*rr*math.cos(q)+b*rr*math.sin(q) for q in np.linspace(0,2*math.pi,k,endpoint=False)]
    for i in range(n if closed else n-1):j=(i+1)%n;F+=[(i*k+m,i*k+(m+1)%k,j*k+(m+1)%k,j*k+m) for m in range(k)]
    if not closed:F+=[tuple(range(k))[::-1],tuple(range((n-1)*k,n*k))]
    return extra(name,V,F,patch,W,scale)
for s,sg in(('R',-1),('L',1)):
    a,d,l=arm[s];e1=unit(np.cross(d,[0,0,1]));e2=np.cross(d,e1);k=36;c=a+d*l*CUT;ang=np.linspace(0,2*math.pi,k,endpoint=False);rad=[]
    for q in ang:
        o=e1*math.cos(q)+e2*math.sin(q);h=cast(c+o*.3,-o);rad.append(np.linalg.norm(h[0]-c) if h else np.nan)
    rad=np.array(rad);rad[~np.isfinite(rad)]=np.nanmedian(rad);rad=np.minimum(rad,np.median(rad)*1.25);rad=sum(np.roll(rad,i) for i in(-2,-1,0,1,2))/5
    prof=((-.034,-.004),(-.036,.0045),(-.028,.0085),(-.012,.0080),(-.004,.0065),(.000,.0095),(.014,.0110),(.028,.0095),(.031,.0040),(.026,-.0050),(.010,-.0085)) # a sleeve turned up twice
    V=[c+d*(u+.0028*math.sin(3*q+i*.7+sg)+.0014*math.sin(7*q+i))+(e1*math.cos(q)+e2*math.sin(q))*(r+w+.0012*math.sin(5*q+i*1.3)) for i,(u,w) in enumerate(prof) for q,r in zip(ang,rad)];F=[(i*k+m,i*k+(m+1)%k,(i+1)*k+(m+1)%k,(i+1)*k+m) for i in range(len(prof)-1) for m in range(k)];extra('cuff'+s,V,F,'lining',only('Elbow'+s)*.94+only('Arm'+s)*.06,14.)
    # shoulder strap: along the ridge of the shoulder, buttoned by the collar
    ridge=[]
    for x in np.linspace(.082,.186,13):
        ys=np.linspace(-.05,.07,41);hs=[cast((sg*x,y,2),(0,0,-1)) for y in ys];zs=[h[0][2] if h else -9 for h in hs];ridge.append(ys[int(np.argmax(zs))])
    ridge=np.convolve(np.r_[[ridge[0]]*2,ridge,[ridge[-1]]*2],np.ones(5)/5,'valid');xs=np.linspace(.082,.186,13)
    def strap(u,v):
        x=.082+.104*u;half=.0175+.0035*u;half*=min(1,.45+u*6);return (sg*x,np.interp(x,xs,ridge)+(v-.5)*2*half,2),(0,0,-1),0
    V,F=sheet(14,4,strap,.0035);extra('strap'+s,V,F if sg>0 else [f[::-1] for f in F],'edge',None,16.,solid=.0022);h=cast((sg*.098,np.interp(.098,xs,ridge),2),(0,0,-1));disc(h[0]+h[1]*.0055,h[1],.0062,.0028,'dark')
    # chest pocket, its pleat and flap
    X,Z,w,hh=.094,1.246,.108,.118
    def pocket(u,v):e=.0016 if abs(u-.5)<.13 else 0;return (sg*X+(u-.5)*w*(1-.02*v),-1,Z-v*hh-(.010*abs(u-.5)*2 if v>.99 else 0)),(0,1,0),e
    def flap(u,v):return (sg*X+(u-.5)*(w+.006),-1,Z+.004-v*(.040+.014*(1-abs(u-.5)*2))),(0,1,0),.0008*math.sin(v*3.1)
    V,F=sheet(16,10,pocket,.0028);extra('pocket'+s,V,[f[::-1] for f in F],'olive',None,11.,solid=.0016);V,F=sheet(14,4,flap,.0062);extra('flap'+s,V,[f[::-1] for f in F],'edge',None,16.,solid=.0018);h=cast((sg*X,-1,Z-.040),(0,1,0));disc(h[0]+h[1]*.0085,h[1],.0060,.0028,'dark')
h=cast((.120,-1,1.246),(0,1,0));p=h[0]+h[1]*.0115;tube([p+np.array([0,0,z]) for z in(-.030,-.029,.014,.0155)],[.0012,.0026,.0026,.0012],'steel',8,None,'pen')
# belt buckle, and the keys he counts
zb=max(z for z in np.linspace(.90,1.01,45) if (lambda q:q and cls[tree.ray_cast(Vector((0,-1,z)),Vector((0,1,0)))[2]]==1)(cast((0,-1,z),(0,1,0))));zb-=.020;h=cast((0,-1,zb),(0,1,0));n=h[1];ux=unit(np.cross([0,0,1],n));uz=np.cross(n,ux);c=h[0]+n*.006;B=[c+ux*x+uz*z for x,z in((-.024,-.018),(0,-.0185),(.024,-.018),(.0245,0),(.024,.018),(0,.0185),(-.024,.018),(-.0245,0))];tube(B,.0030,'brass',6,only('Hips'),'buckle',True);tube([c-ux*.022,c+ux*.020],.0020,'brass',6,only('Hips'),'tongue');print('belt',zb.round(3))
q0=cast((-.118,-1,zb+.004),(0,1,0));kp=q0[0]+q0[1]*.008;hipw=only('Hips')*.75+only('LegR')*.25;ring=[kp+np.array([.011*math.cos(a),-.002,-.012+.013*math.sin(a)]) for a in np.linspace(0,2*math.pi,12,endpoint=False)];tube(ring,.0013,'steel',5,hipw,'ring',True)
for dx,tilt,ln in((-.010,-.16,.046),(.004,.10,.040)):
    d=unit([tilt,-.02,-1]);b=kp+np.array([dx,-.004,-.030]);tube([b+np.array([.0075*math.cos(a),0,.0075*math.sin(a)]) for a in np.linspace(0,2*math.pi,10,endpoint=False)],.0018,'brass',5,hipw,'bow',True);tube([b+d*.007,b+d*ln],.0017,'brass',5,hipw,'shank')
    for z in(.70,.84,.97):tube([b+d*ln*z,b+d*ln*z+np.array([.007,0,0])],.0015,'brass',4,hipw,'bit')
g=kp+np.array([.022,-.004,-.026]);V=[g+np.array([x,y,z]) for y in(-.0015,.0015) for x,z in((-.009,0),(.009,0),(.010,-.046),(-.008,-.046))];extra('tag',V,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],'purple',hipw,20.,False)
# hands: which way they face, for the skeleton and for the watch
hand={}
for s in 'RL':
    d=unit(J('finger3-1.'+s)-J('wrist.'+s));lat=J('finger5-1.'+s)-J('finger2-1.'+s);lat=unit(lat-d*(lat@d));hand[s]=(d,lat)
d,lat=hand['L'];a,fd,l=arm['L'];c=a+fd*l*.90;back=np.cross(lat,d);back=unit(back-fd*(back@fd));back=back*(1 if back[2]>0 else -1)
thumb=J('finger1-2.L')-c;print('back of the hand',back.round(2),'thumb side',thumb.round(2));e1=back;e2=np.cross(fd,back);k=28;V=[];prof=((-.0085,.0004),(-.0085,.0022),(.0085,.0022),(.0085,.0004));ang=np.linspace(0,2*math.pi,k,endpoint=False);rad=[]
for q in ang:o=e1*math.cos(q)+e2*math.sin(q);h=cast(c+o*.15,-o,btree);rad.append(np.linalg.norm(h[0]-c))
wristw=only('ElbowL')*.6+only('WristL')*.4
for u,w in prof:V+=[c+fd*u+(e1*math.cos(q)+e2*math.sin(q))*(r+w) for q,r in zip(ang,rad)]
extra('band',V,[(i*k+m,i*k+(m+1)%k,(i+1)*k+(m+1)%k,(i+1)*k+m) for i in range(3) for m in range(k)],'leather',wristw,30.);disc(c+back*(rad[0]+.0015),back,.0170,.0070,'steel',22,wristw,'case');disc(c+back*(rad[0]+.0072),back,.0135,.0010,'white',20,wristw,'dial')
# ---- hair and eyes
h_=next(x for x in CAT['hair'] if x['id']=='short01');hair,_,ha=proxy(h_['file'],P0,fl);hsrc=np.array([d.value for d in hair.data.attributes['source'].data]);hr=ha['refs'].reshape(-1,3);hairW=np.tile(only('Head'),(len(hsrc),1))
eyes,_,ea=proxy(CAT['eyeMesh'],P0,fl);eyesW=np.stack([only('EyeL' if v.co.x>0 else 'EyeR') for v in eyes.data.vertices])
print({o.name:len(o.data.polygons) for o in(skin,suit,shoes,hair,eyes)},'extras',sum(len(o.data.polygons) for o,_ in extras))
exec(open(HERE+'wang_paint.py').read())
