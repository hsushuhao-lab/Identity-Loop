# A gown of the children's ward, washed thin, wide enough for the next child as well: down to the middle of the shins,
# sleeves to the elbow. It is cut round the dummy of child_pose.py, and then the cloth is let fall while the dummy
# goes from standing straight into the way she stands.
from child_pose import *
HEM=.195;VOXEL=.0138
def solid(parts):
    V=[];F=[]
    for v,f in parts:F+=[tuple(i+sum(len(x) for x in V) for i in q) for q in f];V.append(v)
    return np.concatenate(V),F
def link(name,V,F):
    me=bpy.data.meshes.new(name);me.from_pydata(np.asarray(V).tolist(),[],F);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def cut():
    """The gown as it is sewn: one skin round the bars, open at neck, sleeves and hem."""
    S_=A_['Spine'][2];rows=[(A_['Neck'][2]-.060,.098,.066,.0),(.900,.118,.085,.0),(.800,.126,.094,-.002),(S_,.140,.106,-.006),(.560,.160,.128,-.010),(.440,.178,.146,-.012),(.320,.194,.160,-.012),(HEM-.030,.206,.172,-.012)];n=48;V=[];F=[]
    for z,rx,ry,y in rows:V+=[(rx*math.sin(k),y-ry*math.cos(k),z) for k in np.linspace(0,2*math.pi,n,endpoint=False)]
    for j in range(len(rows)-1):F+=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for i in range(n)]
    F+=[tuple(range(n)),tuple(range((len(rows)-1)*n,len(rows)*n))[::-1]];P_=[(np.array(V),F)]
    P_.append(bar(A_['ArmL']+[.004,.002,.004],A_['ArmR']+[-.004,.002,.004],.058,1.))
    for s in 'LR':
        a=A_['Arm'+s];e=A_['Elbow'+s];d=e-a;P_.append(bar(a+d*.02,a+d*.52,.052,1.));P_.append(bar(a+d*.45,a+d*.98,.060,1.))
    V,F=solid(P_);o=link('gown',V,F);m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=VOXEL;m.adaptivity=0;m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=6
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);V=np.array([v.co for v in me.vertices]);F=[tuple(p.vertices) for p in me.polygons];c=np.array([V[list(f)].mean(0) for f in F]);nk=A_['Neck']
    gone=(c[:,2]<HEM)|((c[:,2]>nk[2]-.070)&(((c[:,0])/.060)**2+((c[:,1]-nk[1]+.012)/.056)**2<1))
    for s in 'LR':a=A_['Arm'+s];d=A_['Elbow'+s]-a;l=np.linalg.norm(d);t=(c-a)@d/l/l;off=np.linalg.norm(c-a-t[:,None]*d,axis=1);gone|=(t>.93)&(off<.11)
    F=[f for f,g in zip(F,gone) if not g];used=sorted({i for f in F for i in f});new={v:i for i,v in enumerate(used)};V=V[used];F=[tuple(new[i] for i in f) for f in F]
    # even edges: a border goes with its two neighbours
    from collections import Counter
    e=Counter(tuple(sorted((f[i],f[(i+1)%len(f)]))) for f in F for i in range(len(f)));edge=[k for k,n in e.items() if n==1];nb={}
    for a,b in edge:nb.setdefault(a,[]).append(b);nb.setdefault(b,[]).append(a)
    for _ in range(10):
        W_=V.copy()
        for a,l in nb.items():
            if len(l)==2:W_[a]=V[a]*.4+(V[l[0]]+V[l[1]])*.3
        V=W_
    return V,F,nb
def drape(P,V,F,go=40,settle=60,quality=7):
    """The dummy takes its place in `go` frames, and the cloth has `settle` more to come to rest."""
    s=bpy.context.scene;s.frame_start=1;s.frame_end=go+settle;s.render.fps=24;dz=stands(P);bars=[]
    for k,(j,a,b,r,flat) in enumerate(BARS):
        v,f=bar(np.asarray(a,float),np.asarray(b,float),r,flat,16,5);o=link(f'bar{k}',v-AT[j],f);o.rotation_mode='QUATERNION';m=o.modifiers.new('c','COLLISION');o.collision.thickness_outer=.004;o.collision.thickness_inner=.02;o.collision.cloth_friction=5;o.collision.damping=.4;bars.append((o,j))
    last={}
    for f in range(1,go+1):
        t=(f-1)/(go-1);t=t*t*(3-2*t);G,at=pose(P,t if t<1 else 1.)
        for o,j in bars:
            u=quat(G[j]);
            if o in last and last[o].dot(u)<0:u.negate()
            last[o]=u;o.location=at[j]+[0,0,dz*t];o.rotation_quaternion=u;o.keyframe_insert('location',frame=f);o.keyframe_insert('rotation_quaternion',frame=f)
    g=link('gown',V,F);m=g.modifiers.new('cloth','CLOTH');c=m.settings;c.quality=quality;c.mass=.42;c.air_damping=2.2;c.tension_stiffness=30;c.compression_stiffness=22;c.shear_stiffness=8;c.bending_stiffness=.9;c.tension_damping=12;c.compression_damping=12;c.shear_damping=8;c.bending_damping=1.5
    k=m.collision_settings;k.collision_quality=4;k.distance_min=.004;k.use_self_collision=True;k.self_distance_min=.0035;k.self_friction=2;m.point_cache.frame_start=1;m.point_cache.frame_end=go+settle
    for f in range(1,go+settle+1):s.frame_set(f)
    e=g.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();out=np.array([v.co for v in e.vertices])
    for o in [o for o,_ in bars]+[g]:bpy.data.objects.remove(o)
    return out,dz
if __name__=='__main__': # child_gown.py <how she stands>: WORK/gown-<…>.npz, a minute and a half each, so do them side by side
    import sys
    clean();V,F,nb=cut();clean();o,dz=drape(POSES[sys.argv[1]],V,F);np.savez(OUT+f'gown-{sys.argv[1]}.npz',rest=V,faces=np.array([f if len(f)==4 else (*f,-1) for f in F]),V=o,dz=dz);print(sys.argv[1],'draped, hem at',o[:,2].min().round(3))
