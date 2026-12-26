# Sewing: small things laid on, wrapped round or buttoned to a dressed body.
from human import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
import math
def unit(v):v=np.asarray(v,float);return v/np.linalg.norm(v)
def tree(V,F):return BVHTree.FromPolygons([Vector(v) for v in V],[list(map(int,f)) for f in F])
class Tailor:
    """near(point) gives the weights of the cloth there; patches are places on the sheet by name."""
    def __init__(t,names,cloth,near,patches):t.names=names;t.cloth=cloth;t.near=near;t.patches=patches;t.made=[]
    def only(t,**k):
        w=np.zeros(len(t.names))
        for n,v in k.items():w[t.names.index(n)]=v
        return w
    def cast(t,o,d,tr=None):
        h=(tr or t.cloth).ray_cast(Vector(o),Vector(d))
        return None if h[0] is None else (np.array(h[0]),np.array(h[1])*(-1 if np.dot(h[1],d)>0 else 1))
    def edge(t,o,d,tr=None):
        """Past the edge of what it lies on: the nearest place there is."""
        h=(tr or t.cloth).find_nearest(Vector(np.asarray(o)+np.asarray(d)*(.9 if abs(o[1])>.8 else .25)));return np.array(h[0]),np.array(h[1])*(-1 if np.dot(h[1],d)>0 else 1)
    def add(t,name,V,F,patch,W=None,scale=9.,smooth=True,solid=0,offset=1,part='cloth'):
        me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,v)) for v in V],[],[list(map(int,f)) for f in F]);ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);old=len(V)
        if solid:
            m=ob.modifiers.new('s','SOLIDIFY');m.thickness=solid;m.offset=offset;me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()));ob.modifiers.clear();ob.data=me
            if W is not None and np.ndim(W)==2:W=np.concatenate([W,W])[:len(me.vertices)]
        me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons));u0,v0,w,h=t.patches[patch];lay=me.uv_layers[0] if me.uv_layers else me.uv_layers.new(name='uv')
        for p in me.polygons:
            ax=[k for k in range(3) if k!=int(np.argmax(np.abs(p.normal)))]
            for li in p.loop_indices:c=np.array(me.vertices[me.loops[li].vertex_index].co)[ax]*scale;c=np.abs(c%2-1);lay.data[li].uv=(u0+.003+c[0]*(w-.006),v0+.003+c[1]*(h-.006))
        n=len(me.vertices);t.made.append((ob,np.stack([t.near(np.array(v.co)) for v in me.vertices]) if W is None else np.tile(W,(n,1)) if np.ndim(W)==1 else W,part));return ob
    def sheet(t,name,nu,nv,at,off,patch,scale=11.,solid=.0018,flip=False,W=None,tr=None):
        """at(u,v) -> (from, direction, extra height): cloth laid on cloth."""
        V=[];F=[]
        for j in range(nv+1):
            for i in range(nu+1):o,d,e=at(i/nu,j/nv);h=t.cast(o,d,tr) or t.edge(o,d,tr);V.append(h[0]+h[1]*(off+e))
        for j in range(nv):
            for i in range(nu):a=j*(nu+1)+i;f=(a,a+1,a+nu+2,a+nu+1);F.append(f[::-1] if flip else f)
        return t.add(name,V,F,patch,W,scale,solid=solid)
    def disc(t,c,n,r,h,patch,k=14,W=None,name='button'):
        n=unit(n);a=unit(np.cross(n,[0,0,1] if abs(n[2])<.9 else [1,0,0]));b=np.cross(n,a);V=[]
        for rr,hh in((r,0),(r,h*.7),(r*.86,h),(r*.7,h*.8)):V+=[c+n*hh+a*rr*math.cos(q)+b*rr*math.sin(q) for q in np.linspace(0,2*math.pi,k,endpoint=False)]
        V.append(c+n*h*.75);F=[(l*k+i,l*k+(i+1)%k,(l+1)*k+(i+1)%k,(l+1)*k+i) for l in range(3) for i in range(k)]+[(3*k+i,3*k+(i+1)%k,4*k) for i in range(k)];return t.add(name,V,F,patch,W)
    def tube(t,pts,r,patch,k=8,W=None,name='tube',closed=False,scale=30.,part='cloth'):
        pts=[np.asarray(p,float) for p in pts];V=[];F=[];n=len(pts)
        for i in range(n):
            d=unit(pts[(i+1)%n]-pts[i-1]) if closed else unit(pts[min(i+1,n-1)]-pts[max(i-1,0)]);a=unit(np.cross(d,[.3,.9,.2]));b=np.cross(d,a);rr=r[i] if np.ndim(r) else r;V+=[pts[i]+a*rr*math.cos(q)+b*rr*math.sin(q) for q in np.linspace(0,2*math.pi,k,endpoint=False)]
        for i in range(n if closed else n-1):j=(i+1)%n;F+=[(i*k+m,i*k+(m+1)%k,j*k+(m+1)%k,j*k+m) for m in range(k)]
        if not closed:F+=[tuple(range(k))[::-1],tuple(range((n-1)*k,n*k))]
        return t.add(name,V,F,patch,W,scale,part=part)
    def on(t,x,z,front=True,off=0.):h=t.cast((x,-1 if front else 1,z),(0,1 if front else -1,0));return h[0]+h[1]*off,h[1]
    # ---- what more than one of them wears
    def strap(t,sg,x0,x1,z,patch='edge',button='brass'):
        xs=np.linspace(x0,x1,13);ridge=[]
        for x in xs:ys=np.linspace(-.05,.07,41);hs=[t.cast((sg*x,y,z),(0,0,-1)) for y in ys];ridge.append(ys[int(np.argmax([h[0][2] if h else -9 for h in hs]))])
        ridge=np.convolve(np.r_[[ridge[0]]*2,ridge,[ridge[-1]]*2],np.ones(5)/5,'valid')
        def at(u,v):x=x0+(x1-x0)*u;half=(.0195+.0035*u)*min(1,.45+u*6);return (sg*x,np.interp(x,xs,ridge)+(v-.5)*2*half,z),(0,0,-1),0
        t.sheet(f'strap{sg}',14,4,at,.004,patch,16.,.0024,sg<0);h=t.cast((sg*(x0+.016),np.interp(x0+.016,xs,ridge),z),(0,0,-1));t.disc(h[0]+h[1]*.006,h[1],.0075,.0035,button)
    def pocket(t,x,z,w,h,flap=True,patch='cloth',edge='edge',button='brass',pleat=True,name=''):
        t.sheet('pocket'+name,16,10,lambda u,v:((x+(u-.5)*w*(1-.02*v),-1,z-v*h-(.006*abs(u-.5)*2 if v>.99 else 0)),(0,1,0),(.0016 if pleat and abs(u-.5)<.13 else 0)+(.0012 if v<.12 and not flap else 0)),.0030,patch,11.,.0017,True)
        if flap:
            t.sheet('flap'+name,14,4,lambda u,v:((x+(u-.5)*(w+.006),-1,z+.004-v*(.036+.013*(1-abs(u-.5)*2))),(0,1,0),.0008*math.sin(v*3.1)),.0064,edge,16.,.0018,True);p,n=t.on(x,z-.036,off=.0088);t.disc(p,n,.0062,.003,button)
    def pen(t,x,z,patch='steel'):p,n=t.on(x,z,off=.0105);t.tube([p+np.array([0,0,k]) for k in(-.030,-.029,.016,.0175)],[.0012,.0028,.0028,.0012],patch,8,None,'pen')
    def badge(t,x,z):
        p,n=t.on(x,z,off=.0075);n=unit(n*[1,1,.3]);r=unit(np.cross([0,0,1],n));u=np.cross(n,r);c=[p+r*a*.030+u*b*.019 for a,b in((-1,-1),(1,-1),(1,1),(-1,1))];b=t.add('badge',c,[(0,1,2,3)],'badge',None,solid=.0016,offset=-1)
        # the printed side lies square on its patch
        u0,v0,w,h=t.patches['badge'];me=b.data;lay=me.uv_layers[0].data
        for q in me.polygons:
            for li in q.loop_indices:d=np.array(me.vertices[me.loops[li].vertex_index].co)-p;lay[li].uv=(u0+w*(.5+.47*np.clip(d@r/.030,-1,1)),v0+h*(.5+.47*np.clip(d@u/.019,-1,1)))
        t.tube([p+u*.016+n*.002,p+u*.030+n*.0015],.0035,'steel',6,None,'clip')
    def skirt(t,z0,z1,open_,flare,JN,patch='cloth',seg=60,rows=11,wave=1.,seed=0,span=None,name='coat'):
        """The long part of a white coat, hung from the waist, open in front."""
        ang=np.linspace(*(span or (open_,2*math.pi-open_*.55)),seg+1);c=np.array([0,.0]);hip=JN['CoatFL'][1][2]
        cy=np.mean([t.on(0,z0+.02,f)[0][1] for f in(True,False)]);V=[];W=[];rng=np.random.default_rng(seed);ph=rng.random(4)*6.28
        dirs=[(math.sin(a),-math.cos(a)) for a in ang] # from the front round by his left
        def radius(d,z):h=t.cast((d[0]*.31,cy+d[1]*.31,z),(-d[0],-d[1],0));return np.hypot(h[0][0],h[0][1]-cy) if h else np.nan
        zs=np.r_[z0,np.linspace(z0-.0015,z1,rows)];R=np.array([[radius(d,z) for d in dirs] for z in zs]);last=None
        for r in range(rows+1):
            if np.isnan(R[r]).mean()>.3 or zs[r]<z0-.13:R[r]=last if last is not None else R[r]
            m=np.isnan(R[r]);R[r][m]=np.interp(np.where(m)[0],np.where(~m)[0],R[r][~m]);last=R[r]
        first=next(r for r in range(rows+1) if zs[r]<z0-.13)
        for r in range(1,rows+1):R[r]=np.maximum(R[r],R[r-1]) # it hangs from its widest place
        for r,z in enumerate(zs):
            k=(z0-z)/(z0-z1);sm=np.convolve(np.r_[R[r][:1].repeat(3),R[r],R[r][-1:].repeat(3)],np.ones(7)/7,'valid')
            for i,(a,d) in enumerate(zip(ang,dirs)):
                fold=wave*k**1.2*(.0085*math.sin(7*a+ph[0])+.0060*math.sin(12*a+ph[1]+k*1.3)+.004*math.sin(19*a+ph[2]));rad=sm[i]+(-.014 if r==0 else .0030 if r==1 else .0042)+flare*k**1.15+fold;p=np.array([d[0]*rad,cy+d[1]*rad,z-.012*k*math.cos(a)*.6]);V.append(p)
                s='L' if d[0]>=0 else 'R';w=t.near(np.array([d[0]*sm[i],cy+d[1]*sm[i],max(z,z0-.12)]))*1.;low=float(np.clip((hip+.02-z)/.20,0,1));low=low*low*(3-2*low);fr=.5-.5*np.clip(d[1]*1.5,-1,1);lf=.5+.5*np.clip(d[0]*2.2,-1,1);q=np.zeros(len(t.names))
                for f,wf in(('F',fr),('B',1-fr)):
                    for g,wg in(('L',lf),('R',1-lf)):q[t.names.index('Coat'+f+g)]+=wf*wg
                for n in('LegL','LegR','KneeL','KneeR'):j=t.names.index(n);w[t.names.index('Hips')]+=w[j];w[j]=0
                W.append(w*(1-low)+q*low)
        F=[(r*(seg+1)+i,r*(seg+1)+i+1,(r+1)*(seg+1)+i+1,(r+1)*(seg+1)+i) for r in range(rows) for i in range(seg)];return t.add(name,V,[f[::-1] for f in F],patch,np.array(W),6.,solid=.0030,offset=-1),V,F,ang,zs
