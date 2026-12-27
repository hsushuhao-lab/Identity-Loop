# Puts her together and writes her out: child_dress.py <out.glb> [picture.png]. For every way of standing (child_pose.py)
# the gown as it has fallen (child_gown.py), what shows of neck, arms and legs, and an empty node where her head goes:
# the head is the one of person-xiaoman.glb. A hundred and eighteen centimetres, as the pencil line on the wall says.
import io,struct,pickle,sys
from child_gown import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.ndimage import gaussian_filter,distance_transform_edt,binary_dilation
from slim import slim
TALL=1.18;SHEET=1024;TILE=.25;head=pickle.load(open(OUT+'xiaoman.pkl','rb'));ORIGIN=np.asarray(head['origin'],float);K=TALL/(AT['Head'][2]+(H-AT['Head'][2])*BIG);TONE=np.array([.74,.735,.70])
def lattice(P,size,seed):
    """A slow random swell through the room, -1..1."""
    r=np.random.default_rng(seed).uniform(-1,1,(24,24,24));q=np.asarray(P)/size+7.3;i=np.floor(q).astype(int);f=q-i;f=f*f*(3-2*f);o=0
    for c in itertools.product((0,1),repeat=3):w=np.prod([f[:,k] if c[k] else 1-f[:,k] for k in range(3)],0);o=o+w*r[tuple((i[:,k]+c[k])%24 for k in range(3))]
    return o
swell=lambda P,size,seed:lattice(P,size,seed)*.65+lattice(P,size*.45,seed+1)*.35
ease_=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
tris=lambda F:np.array([(f[0],f[k],f[k+1]) for f in F for k in range(1,len(f)-1)])
def normal_of(V,t):
    n=np.cross(V[t[:,1]]-V[t[:,0]],V[t[:,2]]-V[t[:,0]]);N=np.zeros_like(V)
    for k in range(3):np.add.at(N,t[:,k],n)
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-12)
class Surface:
    """A mesh one can ask: what lies nearest to this point, and what is known there?"""
    def __init__(s,V,t):s.V=V;s.t=t;s.tree=BVHTree.FromPolygons(V.tolist(),t.tolist())
    def at(s,P,*known):
        out=[np.zeros((len(P),np.shape(k)[1])) for k in known]
        for j,p in enumerate(P):
            h=s.tree.find_nearest(Vector(p));f=s.t[h[2]];a,b,c=s.V[f];M=np.stack([b-a,c-a],1);u=np.linalg.lstsq(M,np.array(h[0])-a,rcond=None)[0].clip(0,1);w=np.array([max(0,1-u.sum()),*u]);w/=w.sum()
            for o,k in zip(out,known):o[j]=w@k[f]
        return out
def fewer(V,F,uv,ratio):
    """The same with fewer faces. uv: one place for each corner, in the order of the faces."""
    me=bpy.data.meshes.new('m');me.from_pydata(V.tolist(),[],[list(map(int,f)) for f in F]);me.uv_layers.new(name='uv').data.foreach_set('uv',np.asarray(uv,'f4').ravel());o=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=ratio;m.use_collapse_triangulate=True
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);me.calc_loop_triangles();co=np.array([v.co for v in me.vertices]);lt=np.array([l.vertices[:] for l in me.loop_triangles]);lo=np.array([l.loops[:] for l in me.loop_triangles]);u=np.array([x.uv for x in me.uv_layers[0].data]);return co,lt,u[lo]
def outward(no,co,lt):
    """Where cloth lies on cloth the nearest place may be on the other side of the fold: there a point keeps the direction its own faces have."""
    own=normal_of(co,lt);d=(no*own).sum(1)[:,None];k=np.clip((d-.15)/.45,0,1);m=no*k+own*(1-k);return m/(np.linalg.norm(m,axis=1)[:,None]+1e-12)
RAYS=np.random.default_rng(3).normal(0,1,(56,3));RAYS/=np.linalg.norm(RAYS,axis=1)[:,None]
def open_air(P,N,tree,far=.30):
    """How much of the room every point sees, 0..1."""
    o=np.ones(len(P))
    for i,(p,n) in enumerate(zip(P,N)):
        d=RAYS+n*1.02;d/=np.linalg.norm(d,axis=1)[:,None];s=Vector(p+n*.0025);o[i]=1-sum((lambda h:0 if h is None else 1-min(1,h/far)**.6)(tree.ray_cast(s,Vector(x),far)[3]) for x in d)/len(d)
    return o
# ---- the skin: the data's own, for its nails and creases, in the colour her face has
def skin_sheet():
    I=np.asarray(Image.open(A+'textures/skin_young_asian_female_bare.jpg').convert('RGB').resize((SHEET,SHEET),Image.LANCZOS)).astype(float)/255;f=SKU[SHOWN[SKF].all(1)];m=Image.new('L',(SHEET,SHEET),0);d=ImageDraw.Draw(m)
    for q in f:d.polygon([(UV[i][0]*SHEET,(1-UV[i][1])*SHEET) for i in q],fill=255)
    on=binary_dilation(np.asarray(m)>0,iterations=5);w=on.astype(float);lin=np.log(np.maximum(I,.03));blur=lambda a,s:gaussian_filter(a*w,s)/(gaussian_filter(w,s)+1e-4);low=np.stack([blur(lin[...,k],16) for k in range(3)],2);det=(lin-low).mean(2,keepdims=True);mean=np.median(low[on],0);r=low-mean
    g=np.random.default_rng(9);n=gaussian_filter(g.normal(0,1,(SHEET,SHEET)),7)*7*2.5;vein=np.exp(-(n/.35)**2)[...,None]*.5 # cold skin is marbled
    c=np.log(TONE)+det*1.25+r.mean(2,keepdims=True)*.40+(r-r.mean(2,keepdims=True))*.55+vein*np.log([.90,.92,.97])+gaussian_filter(g.normal(0,1,(SHEET,SHEET)),1.1)[...,None]*.02;c=np.exp(c);c[~on]=TONE*.9;return c,on
sheet,on=skin_sheet();free=distance_transform_edt(~on);SPOT={}
for name,s in(('gauze',104),('tape',72),('band',72)): # room for the small things between the hands and the feet
    y,x=np.unravel_index(np.argmax(np.where((np.mgrid[0:SHEET,0:SHEET][0]>s)&(np.mgrid[0:SHEET,0:SHEET][0]<SHEET-s)&(np.mgrid[0:SHEET,0:SHEET][1]>s)&(np.mgrid[0:SHEET,0:SHEET][1]<SHEET-s),np.minimum(free,s*.8),0)),(SHEET,SHEET));h=s//2;SPOT[name]=((x-h)/SHEET,1-(y+h)/SHEET,s/SHEET);on[y-h:y+h,x-h:x+h]=True;free=distance_transform_edt(~on);g=np.random.default_rng(s)
    yy,xx=np.mgrid[0:2*h,0:2*h]
    if name=='gauze':t=.80+.10*np.sin(xx*1.57)*np.sin(yy*1.57)+gaussian_filter(g.normal(0,1,(2*h,2*h)),3)*.25;c=np.dstack([t,t*.985,t*.94]);k=np.exp(-(((xx-h*1.05)/(h*.36))**2+((yy-h*.95)/(h*.30))**2)**1.4)[...,None]*.55;c=c*(1-k)+np.array([.46,.36,.27])*k # old and brown: it was hours ago
    elif name=='tape':t=.76+.05*np.sin(yy*2.1)+gaussian_filter(g.normal(0,1,(2*h,2*h)),2)*.12;c=np.dstack([t,t*.955,t*.86])
    else:
        c=np.ones((2*h,2*h,3))*[.80,.71,.72];I_=Image.new('L',(2*h,2*h),0);d=ImageDraw.Draw(I_);d.rectangle([6,h-13,2*h-6,h+13],fill=70)
        for i in range(17):d.line([(12+i*3,h-9),(12+i*3,h+3)],fill=255 if (i*7)%5<3 else 90,width=1+(i%3==0))
        k=(np.asarray(I_).astype(float)/255)[...,None];c=c*(1-k)+.16*k
    sheet[y-h:y+h,x-h:x+h]=c
def patch(name,u,v):x,y,s=SPOT[name];return np.stack([x+s*(.04+.92*np.asarray(u)),y+s*(.04+.92*np.asarray(v))],-1)
# ---- the cloth: one tile of it, printed for children, washed for years
def cloth_tile(n=512):
    g=np.random.default_rng(21);soft=lambda s,a:gaussian_filter(g.normal(0,1,(n,n)),s,mode='wrap')*s*a;y,x=np.mgrid[0:n,0:n];weave=.018*np.sin(x*math.pi*.5)+.018*np.sin(y*math.pi*.5)+soft(.8,.03);c=np.array([.700,.752,.722])*np.exp(weave+soft(26,.10)+soft(7,.05))[...,None];c*=np.exp(np.clip(soft(34,.35),0,1)[...,None]*np.log([.98,.95,.86]))
    k=4;I=Image.new('RGBA',(n*k,n*k),(0,0,0,0));spots=[]
    for _ in range(4000):
        p=g.uniform(0,n,2)
        if all(np.hypot(*(np.abs(p-q)-n*(np.abs(p-q)>n/2)))>n*.262 for q in spots):spots.append(p)
    for j,p in enumerate(spots):
        s=n*g.uniform(.044,.054);t=g.uniform(-.5,.5);kind=j%3;col=[(104,126,150),(158,118,120),(150,140,100)][kind]
        for ox,oy in itertools.product((-n,0,n),repeat=2):
            q=lambda a,b:((p[0]+ox+math.cos(t)*a*s-math.sin(t)*b*s)*k,(p[1]+oy+math.sin(t)*a*s+math.cos(t)*b*s)*k);d=ImageDraw.Draw(I)
            if not(-60<p[0]+ox<n+60 and -60<p[1]+oy<n+60):continue
            if kind==0:d.polygon([q((1. if i%2==0 else .44)*math.sin(i*math.pi/5),-(1. if i%2==0 else .44)*math.cos(i*math.pi/5)) for i in range(10)],fill=(*col,255)) # a star
            elif kind==1: # a rabbit's head
                for a,b,rx,ry in((-.34,-.86,.20,.62),(.34,-.86,.20,.62),(0,.12,.66,.60)):d.polygon([q(a+rx*math.cos(w),b+ry*math.sin(w)) for w in np.linspace(0,6.28,22)],fill=(*col,255))
                for a in(-.24,.24):d.polygon([q(a+.09*math.cos(w),.06+.10*math.sin(w)) for w in np.linspace(0,6.28,10)],fill=(190,196,188,255))
            else:d.polygon([q(math.cos(w),math.sin(w)) for w in np.linspace(.7,5.58,20)]+[q(.42+.78*math.cos(w),.78*math.sin(w)) for w in np.linspace(5.2,1.08,16)],fill=(*col,255)) # a moon
    f=np.asarray(I.resize((n,n),Image.LANCZOS)).astype(float)/255;a=f[...,3:]*np.clip(.50+soft(5,.55)+soft(1.2,.35),.12,.80)[...,None];rgb=np.where(f[...,3:]>.02,f[...,:3],c);return c*(1-a)+rgb*np.exp(weave)[...,None]*a
# ---- the gown of one way of standing
AXIS=-.010
def lay_out(R_,F):
    """Where on the bolt every corner of the cloth was cut: round the body, and round each arm."""
    c=np.array([R_[list(f)].mean(0) for f in F]);o=[]
    arms={}
    for s in 'LR':a=AT['Arm'+s];d=AT['Elbow'+s]-a;l=np.linalg.norm(d);d=d/l;u=unit(np.cross(d,[0,1,0]));arms[s]=(a,d,u,np.cross(d,u),l)
    for f,m in zip(F,c):
        p=R_[list(f)];s='L' if m[0]>0 else 'R';a,d,u,w,l=arms[s];t=(m-a)@d
        if t>l*.16 and np.linalg.norm(m-a-d*t)<.085:q=p-a;r=np.arctan2(q@w,q@u);r=np.where(r-r.mean()>math.pi,r-2*math.pi,np.where(r-r.mean()<-math.pi,r+2*math.pi,r));r=np.where((r<0)&(r.max()>2.2),r+2*math.pi,r);o.append(np.stack([r*.056/TILE+.37,(q@d)/TILE],1))
        else:
            r=np.arctan2(p[:,0],-(p[:,1]-AXIS));r=np.where((r<0)&(r.max()>2.2),r+2*math.pi,r);o.append(np.stack([r*.150/TILE,p[:,2]/TILE],1))
    return o
def soften(V,F,times=3):
    e=np.unique(np.sort(np.array([(f[i],f[(i+1)%len(f)]) for f in F for i in range(len(f))]),1),axis=0);deg=np.bincount(e.ravel(),minlength=len(V))
    many={};[many.__setitem__(k,many.get(k,0)+1) for f in F for k in [tuple(sorted((f[i],f[(i+1)%len(f)]))) for i in range(len(f))]];rim=np.array([k for k,c in many.items() if c==1]);on_rim=np.unique(rim);dr=np.bincount(rim.ravel(),minlength=len(V))
    for k in range(times*2):
        s=np.zeros_like(V);np.add.at(s,e[:,0],V[e[:,1]]);np.add.at(s,e[:,1],V[e[:,0]]);r=np.zeros_like(V);np.add.at(r,rim[:,0],V[rim[:,1]]);np.add.at(r,rim[:,1],V[rim[:,0]]);d=s/deg[:,None]-V;d[on_rim]=r[on_rim]/dr[on_rim][:,None]-V[on_rim];V=V+d*(.50 if k%2==0 else -.42)
    return V
def gown(n,others):
    z=np.load(OUT+f'gown-{n}.npz');R_=z['rest'];F=[tuple(int(i) for i in f if i>=0) for f in z['faces']];V=soften(z['V'],F);t=tris(F);N=normal_of(V,t);cut_=lay_out(R_,F);co,lt,uv=fewer(V,F,np.concatenate(cut_),.23);s=Surface(V,t);rest,no=s.at(co,R_,N);no=outward(no/np.linalg.norm(no,axis=1)[:,None],co,lt)
    # hems: every open edge is turned in
    from collections import Counter
    e=Counter(tuple(sorted((int(f[i]),int(f[(i+1)%3])))) for f in lt for i in range(3));ways={(int(f[i]),int(f[(i+1)%3])):(k,i) for k,f in enumerate(lt) for i in range(3) if e[tuple(sorted((int(f[i]),int(f[(i+1)%3]))))]==1};into=np.zeros_like(co);cnt=np.zeros(len(co))
    for (a,b),(k,i) in ways.items():
        d=unit(co[b]-co[a]);m=co[lt[k][(i+2)%3]]-co[a];m=unit(m-d*(m@d))
        for v in(a,b):into[v]+=m;cnt[v]+=1
    into[cnt>0]/=cnt[cnt>0][:,None];C=[co];NO=[no];RE=[rest];T_=[lt];U_=[uv];b0=len(co);i1=np.full(len(co),-1);ed=np.where(cnt>0)[0];i1[ed]=np.arange(len(ed));m=len(ed)
    C+=[co[ed]-no[ed]*.0032,co[ed]+into[ed]*.014-no[ed]*.0045];NO+=[unit_rows(-into[ed]*.8-no[ed]*.6),-no[ed]];RE+=[rest[ed]]*2
    for (a,b),(k,i) in ways.items():
        p,q=b0+i1[a],b0+i1[b];ua,ub=uv[k][i],uv[k][(i+1)%3]
        for f,u in(((b,a,p),(ub,ua,ua)),((b,p,q),(ub,ua,ub)),((q,p,p+m),(ub,ua,ua)),((q,p+m,q+m),(ub,ua,ub))):T_.append(np.array([f]));U_.append(np.array([u]))
    co,no,rest=map(np.concatenate,(C,NO,RE));lt=np.concatenate(T_);uv=np.concatenate(U_);tree=BVHTree.FromPolygons(*joined([(V,t)]+others));air=open_air(co,no,tree);air[b0:b0+m]=air[ed];air[b0+m:]=air[ed]*.7
    # wet from below, soot on one side of her, and the wear of years
    low=1-ease_(rest[:,2]+swell(rest,.05,4)*.035,HEM+.01,HEM+.20);soot=ease_(swell(rest,.16,11)+.55*ease_(-rest[:,0],.02,.20)-.25*ease_(rest[:,2],.60,.95),.30,.95);k=np.clip(air*1.18,.05,1)**1.15*(1+.05*swell(rest,.09,31));col=k[:,None]*(1-low[:,None]*np.array([.44,.42,.40]))*(1-soot[:,None]*np.array([.50,.52,.53]));return dict(co=co,no=no,uv=uv,tri=lt,col=col),(V,t)
unit_rows=lambda a:a/(np.linalg.norm(a,axis=1)[:,None]+1e-12)
def joined(l):
    V=[];F=[];b=0
    for v,t in l:V+=np.asarray(v).tolist();F+=(np.asarray(t)+b).tolist();b+=len(v)
    return V,F
# ---- what shows of her
near_=None
def small_things():
    """A band round her right wrist, and on the inside of the left forearm the gauze from the machine upstairs."""
    f=SKF[SHOWN[SKF].all(1)];t=np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]);s=Surface(V0,t);out=[]
    def hit(p,d):h=s.tree.ray_cast(Vector(p-d*.12),Vector(d));return (np.array(h[0]),-d) if h[0] is None else (np.array(h[0]),np.array(h[1])*(-1 if np.array(h[1])@d>0 else 1))
    def add(P,F_,u):P=np.array(P);out.append((P,np.array(F_),u,s.at(P,Wt)[0]))
    a,b=AT['ElbowR'],AT['WristR'];d=FORE['R'];x=unit(np.cross(d,PALM['R']));y=np.cross(d,x);n=22;P=[];U_=[]
    for j,(h,e) in enumerate(((.895,.0004),(.897,.0022),(.945,.0024),(.947,.0004))):
        for i in range(n+1):w=2*math.pi*i/n;r=x*math.cos(w)+y*math.sin(w);q,_=hit(a+(b-a)*h,-r);P.append(q+r*e);U_.append((i/n,(.02,.06,.94,.98)[j]))
    F_=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(3) for i in range(n)];add(P,F_,('band',U_))
    a,b=AT['ElbowL'],AT['WristL'];d=FORE['L'];p=-unit(PALM['L']-d*(PALM['L']@d));q=np.cross(d,p);mid_=a+(b-a)*.30
    for name,w_,h_,nx,ny,up,turn in(('gauze',.040,.036,8,8,.0026,.12),('tape',.012,.066,3,14,.0036,.18),('tape',.012,.062,3,14,.0036,.05)):
        shift=0 if name=='gauze' else (.012 if turn>.1 else -.012);P=[];U_=[]
        for j in range(ny+1):
            for i in range(nx+1):
                u=i/nx-.5;v=j/ny-.5;l=u*w_+shift+v*h_*math.tan(turn);k=v*h_;c_=mid_+d*l;ang=k/.028;r=-p*math.cos(ang)+q*math.sin(ang);o_,_=hit(c_,-r);edge=min(1,4*min(.5-abs(u),.5-abs(v))+.15);P.append(o_+r*(up*edge));U_.append((u+.5,v+.5))
        add(P,[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)],(name,U_))
    return out
SMALL=small_things()
def limbs(n,G,at,dz,others):
    f=SKF[SHOWN[SKF].all(1)];fu=SKU[SHOWN[SKF].all(1)];used=np.unique(f);new=np.full(len(V0),-1);new[used]=np.arange(len(used));V_=V0.copy();n_=AT['Neck'];N0=normal_of(V0,np.concatenate([SKF[:,[0,1,2]],SKF[:,[0,2,3]]]));r=np.hypot(V0[:,0],(V0[:,1]-n_[1]+.014)*.97)
    # what lies under the cloth dives away under it; the neck goes a hair's breadth over the jaw it carries, and its rim into it
    V_[:,2]-=NECK*(V0[:,2]<n_[2]+.03)*.032*ease_(r,.056,.094);d=NECK*np.clip((n_[2]-.045-V0[:,2])/.030,0,1);V_[:,1]-=d*.009*np.sign(V_[:,1]-n_[1]);jaw=ease_(V0[:,2],CHIN[2]-.060,CHIN[2]-.040);V_+=N0*(NECK*(.0011*jaw-.0022*ease_(V0[:,2],CHIN[2]-.004,CHIN[2]+.002)))[:,None]
    V=bend(V_,Wt,G,at)[used]+[0,0,dz];f=new[f];t=np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]);N=normal_of(V,t);co,lt,uv=fewer(V,f,UV[fu].reshape(-1,2),.25);s=Surface(V,t);rest,no=s.at(co,V0[used],N);no=outward(unit_rows(no),co,lt);C=[co];NO=[no];RE=[rest];T_=[lt];U_=[uv];b=len(co)
    for P,F_,(name,u),w in SMALL:
        q=bend(P,w,G,at)+[0,0,dz];tr=np.concatenate([F_[:,[0,1,2]],F_[:,[0,2,3]]]);m=normal_of(q,tr);out_=q.mean(0);ax=at['Wrist'+('R' if name=='band' else 'L')]+[0,0,dz];ax=(ax+at['Elbow'+('R' if name=='band' else 'L')]+[0,0,dz])/2
        if ((q-out_)*m).sum()<0 if name=='band' else ((q-ax)*m).sum()<0:tr=tr[:,::-1];m=-m
        u=patch(name,*np.array(u).T);C.append(q);NO.append(m);RE.append(P);T_.append(tr+b);U_.append(u[tr]);b+=len(q)
    co,no,rest=map(np.concatenate,(C,NO,RE));lt=np.concatenate(T_);uv=np.concatenate(U_);tree=BVHTree.FromPolygons(*joined([(V,t)]+others));air=open_air(co,no,tree,.22);k=np.clip(air*1.22,.04,1)**1.2;k=k*(1-.45*ease_(rest[:,2],CHIN[2]-.045,CHIN[2]-.004)*(np.abs(rest[:,0])<.10))
    sole=1-ease_(rest[:,2]+swell(rest,.03,8)*.010,.004,.036);leg_=(rest[:,2]<.40)*ease_(swell(rest,.05,17),.30,.90)*.5;dirt=np.clip(sole+leg_,0,1)[:,None];red=(np.exp(-((rest[:,2]-.02)/.03)**2)*(rest[:,1]<-.09))[:,None];col=k[:,None]*(1-dirt*np.array([.52,.56,.62]))*(1-red*np.array([0,.12,.12]));return dict(co=co,no=no,uv=uv,tri=lt,col=col),(V,t)
# ---- out
if __name__=='__main__':
    clean();turn=np.array([[1,0,0],[0,0,-1],[0,1,0]],float);bin_=bytearray();J=dict(asset={'version':'2.0','generator':'Blender 5.3 (MakeHuman CC0 body)'},scene=0,scenes=[{'nodes':[0]}],nodes=[{'name':'Child_Body','children':[]}],meshes=[],materials=[],textures=[],images=[],samplers=[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071},{'magFilter':9729,'minFilter':9987}],accessors=[],bufferViews=[])
    def view(b,target=None,stride=None):
        while len(bin_)%4:bin_.append(0)
        J['bufferViews'].append({'buffer':0,'byteOffset':len(bin_),'byteLength':len(b)}|({'target':target} if target else {})|({'byteStride':stride} if stride else {}));bin_.extend(b);return len(J['bufferViews'])-1
    def acc(a,ct,typ,target,norm=False,mm=False):
        w=a.dtype.itemsize*(a.shape[1] if a.ndim>1 else 1);d={'bufferView':view(a.tobytes(),target,w if target==34962 else None),'componentType':ct,'count':len(a),'type':typ}|({'normalized':True} if norm else {})
        if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
        J['accessors'].append(d);return len(J['accessors'])-1
    def picture(a,q,sampler):
        f=io.BytesIO();I=Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'));I.save(OUT+f'body-{len(J["images"])}.png');I.save(f,'WEBP',quality=q,method=6);J['images'].append({'bufferView':view(f.getvalue()),'mimeType':'image/webp'});J['textures'].append({'sampler':sampler,'source':len(J['images'])-1});print('picture',I.size,len(f.getvalue())//1024,'kB');return {'index':len(J['textures'])-1}
    J['materials']=[{'name':'Child_Limbs','doubleSided':True,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.55,'baseColorTexture':picture(sheet,84,0)}},{'name':'Child_Gown','doubleSided':True,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.9,'baseColorTexture':picture(cloth_tile(),84,1)}}];made={}
    for n in POSES:
        G,at=pose(POSES[n]);dz=stands(POSES[n]);others=[]
        for k in('skin','hair'):
            for p in head['parts'][k]:others.append(((p['co']-AT['Head'])*BIG@G['Head'].T+at['Head']+[0,0,dz],p['tri']))
        z=np.load(OUT+f'gown-{n}.npz');first=(z['V'],tris([tuple(int(i) for i in f if i>=0) for f in z['faces']]));L,lm=limbs(n,G,at,dz,others+[first]);D,_=gown(n,others+[lm]);made[n]=(L,D);kids=[]
        for m,(name,p) in enumerate((('Limbs',L),('Gown',D))):
            t=p['tri'].ravel();co=p['co'][t]*K@turn;no=p['no'][t]@turn;u=p['uv'].reshape(-1,2).copy();u[:,1]=1-u[:,1];c=np.clip(p['col'][t],0,1)
            q=np.concatenate([np.round(co*8192),np.round(no*127),np.round(u*(1024 if m else 2048)),np.round(c*255)],1).astype(int);w,inv=np.unique(q,axis=0,return_inverse=True);tr=inv.reshape(-1).reshape(-1,3);tr=tr[(tr[:,0]!=tr[:,1])&(tr[:,1]!=tr[:,2])&(tr[:,0]!=tr[:,2])];fi=np.unique(tr.ravel(),return_index=True);o=fi[0][np.argsort(fi[1])];new=np.full(len(w),-1);new[o]=np.arange(len(o));w=w[o];tr=new[tr];nn=w[:,3:6]/127.;nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;cc=np.full((len(w),4),255,'u1');cc[:,:3]=w[:,8:11]
            J['meshes'].append({'name':f'{name}_{n}','primitives':[{'attributes':{'POSITION':acc((w[:,:3]/8192).astype('<f4'),5126,'VEC3',34962,False,True),'NORMAL':acc(nn.astype('<f4'),5126,'VEC3',34962),'TEXCOORD_0':acc((w[:,6:8]/(1024 if m else 2048)).astype('<f4'),5126,'VEC2',34962),'COLOR_0':acc(cc,5121,'VEC4',34962,True)},'indices':acc(tr.ravel().astype('<u2'),5123,'SCALAR',34963),'material':m}]});kids.append(len(J['nodes']));J['nodes'].append({'name':f'{name}_{n}','mesh':len(J['meshes'])-1});print(n,name,'vertices',len(w),'triangles',len(tr))
        g=turn.T@G['Head']@turn;w_=math.sqrt(max(0,1+np.trace(g)))/2;qt=[(g[2,1]-g[1,2])/4/w_,(g[0,2]-g[2,0])/4/w_,(g[1,0]-g[0,1])/4/w_,w_];o=((ORIGIN-AT['Head'])*BIG@G['Head'].T+at['Head']+[0,0,dz])*K@turn;kids.append(len(J['nodes']));J['nodes'].append({'name':'Head_'+n,'translation':[round(float(v),6) for v in o],'rotation':[round(float(v),6) for v in qt],'scale':[round(BIG*K,6)]*3});J['nodes'][0]['children'].append(len(J['nodes']));J['nodes'].append({'name':'Child_'+n,'children':kids})
    while len(bin_)%4:bin_.append(0)
    J['buffers']=[{'byteLength':len(bin_)}];js=json.dumps(J,separators=(',',':')).encode();js+=b' '*((-len(js))%4);raw=struct.pack('<III',0x46546c67,2,28+len(js)+len(bin_))+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(bin_),0x4e4942)+bytes(bin_);b=slim(raw);open(sys.argv[1],'wb').write(b);print(sys.argv[1].split('/')[-1],len(raw)//1024,'->',len(b)//1024,'kB');pickle.dump(made,open(OUT+'body.pkl','wb'))
