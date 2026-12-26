# Body, shapes and fitted clothes out of the CC0 MakeHuman data, as Blender meshes in metres, +Z up, facing -Y.
from pack import read,A,OUT,HERE,GAME
import numpy as np,json,bpy,itertools
META,BASE=read('base.pack');TMETA,TD=read('targets.pack');T=TMETA['targets'];CAT=json.load(open(A+'catalog.json'))
def target(name):
    o,n,s=T[name];idx=np.cumsum(TD['idx'][o:o+n].astype(np.int64))&65535;d=np.empty((n,3))
    for k,a in enumerate('xyz'):d[:,k]=(np.cumsum((TD[a+'lo'][o:o+n].astype(np.uint16)|(TD[a+'hi'][o:o+n].astype(np.uint16)<<8)).astype(np.int64))&65535).astype(np.uint16).astype(np.int16)*s
    return idx,d
def shape(weights):
    P=BASE['positions'].reshape(-1,3).astype(float).copy()
    for n,w in weights.items():
        if abs(w)<1e-6:continue
        i,d=target(n);P[i]+=d*w
    return P
def male(age,muscle,weight,height,race='asian',ideal=.6):
    """age in years; muscle, weight, height 0..1 as in MakeHuman."""
    old=max(0,(age-25)/65);A_={'young':1-old,'old':old}
    def tri(v,a,b,c):return {a:max(0,1-2*v),b:1-abs(2*v-1),c:max(0,2*v-1)}
    M=tri(muscle,'minmuscle','averagemuscle','maxmuscle');W=tri(weight,'minweight','averageweight','maxweight');H=tri(height,'minheight',None,'maxheight');R={'idealproportions':max(0,2*ideal-1),'uncommonproportions':max(0,1-2*ideal)};out={}
    for a,x in A_.items():
        out[f'macrodetails/{race}-male-{a}']=x
        for m,y in M.items():
            for w,z in W.items():
                out[f'macrodetails/universal-male-{a}-{m}-{w}']=x*y*z
                for h,k in H.items():
                    if h:out[f'macrodetails/height/male-{a}-{m}-{w}-{h}']=x*y*z*k
                for h,k in R.items():out[f'macrodetails/proportions/male-{a}-{m}-{w}-{h}']=x*y*z*k
    return {k:v for k,v in out.items() if v>0 and k in T}
def metres(P,floor):return np.stack([P[:,0],-P[:,2],P[:,1]-floor],1)*.1
def fit(name,P):
    m,a=read(name);r=a['refs'].reshape(-1,3);w=a['weights'].reshape(-1,3);o=a['offsets'].reshape(-1,3).astype(float)
    s=[abs(P[q[0]][k]-P[q[1]][k])/q[2] if q else 1 for k,q in enumerate(m.get('scale') or [None]*3)]
    return (P[r]*w[:,:,None]).sum(1)+o*np.array(s),m,a
def mesh(name,V,sizes,verts,uvids,uvs,keep=None):
    """keep: bool per face."""
    sizes=np.asarray(sizes);start=np.concatenate([[0],np.cumsum(sizes,dtype=np.int64)]).astype(int)[:-1];faces=[];corner=[]
    for f,(s,n) in enumerate(zip(start,sizes)):
        if keep is not None and not keep[f]:continue
        q=list(range(s,s+n));vv=[int(verts[i]) for i in q]
        u=[];c=[]
        for x,i in zip(vv,q):
            if x not in u:u.append(x);c.append(i)
        if len(u)<3:continue
        faces.append(u);corner+=c
    used=sorted({v for f in faces for v in f});new={v:i for i,v in enumerate(used)}
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(V[v]) for v in used],[],[[new[v] for v in f] for f in faces]);uv=me.uv_layers.new(name='uv')
    U=uvs.reshape(-1,2)[uvids[corner]];uv.data.foreach_set('uv',U.astype('f4').ravel());me.update()
    at=me.attributes.new('source','INT','POINT');at.data.foreach_set('value',np.array(used,'i4'));me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);return ob
BODY=13380 # the vertices of the body proper; everything after are helpers for clothes and joints
def body(P,floor,hide=()):
    v=BASE['faceVerts'];hidden=np.zeros(len(P),bool);hidden[list(hide)]=True;f=v.reshape(-1,4);keep=(f<BODY).all(1)&~hidden[f].any(1)
    return mesh('body',metres(P,floor),np.full(len(f),4),v,BASE['faceUVs'],BASE['uvs'],keep)
def head_of(P,floor,below=.235):
    """Vertices to hide so that only the head is left: for looking at faces and hair."""
    z=metres(P,floor)[:,2];return np.where(z<z[:BODY].max()-below)[0]
def proxy(name,P,floor,hide=()):
    V,m,a=fit(name,P);hid=np.zeros(len(V),bool);r=a['refs'].reshape(-1,3);H=np.zeros(len(P),bool);H[list(hide)]=True;hid=H[r].all(1);n=a['faceSizes'];start=np.concatenate([[0],np.cumsum(n,dtype=np.int64)]).astype(int)[:-1]
    keep=np.array([not hid[a['faceVerts'][s:s+k]].any() for s,k in zip(start,n.astype(int))]);return mesh(m['id'],metres(V,floor),n,a['faceVerts'],a['faceUVs'],a['uvs'],keep),m,a
def floor_of(P):return P[:BODY,1].min()
def joint(P,name,floor):return metres(P[META['joints'][name]],floor).mean(0)
def material(name,image=None,color=(1,1,1),rough=.6,alpha=False,normal=None,nscale=1.):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=rough
    if image:
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(image if image[0]=='/' else A+'textures/'+image,check_existing=True)
        x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[7].default_value=(*color,1);t.links.new(i.outputs['Color'],x.inputs[6]);t.links.new(x.outputs[2],b.inputs['Base Color'])
        if alpha:t.links.new(i.outputs['Alpha'],b.inputs['Alpha'])
    else:b.inputs['Base Color'].default_value=(*color,1)
    if normal:
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(normal if normal[0]=='/' else A+'textures/'+normal,check_existing=True);i.image.colorspace_settings.name='Non-Color';n=t.nodes.new('ShaderNodeNormalMap');n.inputs['Strength'].default_value=nscale;t.links.new(i.outputs['Color'],n.inputs['Color']);t.links.new(n.outputs['Normal'],b.inputs['Normal'])
    return m
def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def studio(w,h,samples=24,threads=2):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True;s.cycles.device='CPU';s.render.threads_mode='FIXED';s.render.threads=threads;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard'
    s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.36,.38,.40,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
    for at,e,size,c in (((-1.6,-2.4,2.9),95,1.2,(1,.95,.88)),((2.2,-1.4,2.0),34,1.6,(.82,.9,1)),((.4,2.4,2.6),70,1.,(1,1,1))):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=size;l.color=c;o=bpy.data.objects.new('l',l);o.location=at;bpy.context.collection.objects.link(o);aim(o,(0,0,1.25))
def aim(o,to):
    from mathutils import Vector
    o.rotation_euler=(Vector(to)-o.location).to_track_quat('-Z','Y').to_euler()
def shoot(path,at,to,lens=50):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);o.location=at;bpy.context.collection.objects.link(o);aim(o,to);s=bpy.context.scene;s.camera=o;s.render.filepath=path;bpy.ops.render.render(write_still=True)
