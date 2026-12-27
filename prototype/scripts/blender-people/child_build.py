# The head of the black one that runs at the player: child_build.py [picture.png]. Writes WORK/xiaoman.pkl and its
# two pictures for child_export.py, and WORK/xiaoman.blend. No body: under the chin she goes out like a lamp.
import sys,pickle
from child_paint import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree
clean();rng=np.random.default_rng(17)
W,q,C0,tag,ids,Y,seen,wt,fl=fit_child();V1=settle(metres(shape(W),fl),q,C0,tag,ids,Y);V,inside=ease(V1,metres(shape(macro_child()),fl),ids);H=V[:BODY,2].max();chin=V[MV['chin'][0]];AX=-.012
# ---- the skin
f=SKF[(V[SKF][:,:,2].min(1)>chin[2]-.040)&(abs(V[SKF][:,:,0]).max(1)<np.where(V[SKF][:,:,2].mean(1)<chin[2]-.02,.056,.11))];lipy=V[abs(MARK['B0'][0]),1];deep=inside&(V[:,1]>lipy+.0045);socket=np.zeros(len(V),bool)
EYES=[]
for s in(1,-1):
    a,b=V[MV['eyes'][3 if s>0 else 0]],V[MV['eyes'][2 if s>0 else 1]];rim=[V[v] for n,v in zip(tag,ids) if n in('lid','lid_a','lid_b','low','low_a','low_b','eye_in','eye_out') and V[v][0]*s>0];c=(a+b)/2;c[2]=np.mean([r[2] for r in rim]);EYES.append([c,rim])
E_,_,_=fit(CAT['eyeMesh'],np.stack([V[:,0]*10,V[:,2]*10+fl,-V[:,1]*10],1));E_=metres(E_,fl);RAD=.0136
for k,s in enumerate((1,-1)):
    m=E_[E_[:,0]*s>0];c,rim=EYES[k];c=np.array([(m[:,0].min()+m[:,0].max())/2,0,(m[:,2].min()+m[:,2].max())/2])
    # as far forward as the lids allow
    near=[v for v in np.unique(f) if np.hypot(V[v,0]-c[0],V[v,2]-c[2])<RAD*.97 and V[v,1]<m[:,1].min()+.0075]
    need=max(V[v,1]+math.sqrt(RAD**2-(V[v,0]-c[0])**2-(V[v,2]-c[2])**2) for v in near if any(np.linalg.norm(V[v]-r)<.0022 for r in rim));c[1]=need+.0002;EYES[k]=c
    socket|=(np.linalg.norm(V-c,axis=1)<RAD*.985)
print('eyes',np.round(EYES,4).tolist())
# behind the teeth and behind the eyes there is nothing that anybody sees
gone=(inside&(V[:,1]>lipy+.013)&(abs(V[:,0])<.036)&(V[:,2]<V[MV['nose'][1],2]-.004))|(np.min([np.hypot(V[:,0]-c[0],V[:,2]-c[2]) for c in EYES],0)<RAD*1.25)&(V[:,1]>EYES[0][1]+.001)&(V[:,1]<EYES[0][1]+.03);f=f[~gone[f].all(1)]
tri=np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]]);uv=wrap(V,H,AX)[tri];turn=uv[:,:,0].max(1)-uv[:,:,0].min(1)>.5;uv[turn]=np.where(uv[turn][:,:,:1]<.5,np.r_[1.,0],[0,0])+uv[turn];uv[...,0]=np.clip(uv[...,0],.001,.999)
SW=dict(mouth=(.955,.86),socket=(.955,.94));hole=deep[tri].sum(1)>=2;back=socket[tri].sum(1)>=2;out=~(hole|back);
# only what can be seen from outside is painted: folds and linings take the colour of what is beside them
whole=BVHTree.FromPolygons(V.tolist(),tri.tolist());c_=V[tri].mean(1);seen_=np.zeros(len(tri),bool)
for i,p in enumerate(c_):
    w=np.array((p[0],p[1]-AX,0));w/=np.linalg.norm(w);h=whole.ray_cast(Vector(p+w*.4),Vector(-w));seen_[i]=h[0] is not None and (h[2]==i or np.linalg.norm(np.array(h[0])-p)<.0045)
seen_&=~(inside[tri].any(1)&(c_[:,1]>lipy+.003))
# how much of the room each point sees: nostrils, the corners of the mouth and the folds of the lids lie in shade
N0=normals(V);air=np.ones(len(V));rays=rng.normal(0,1,(84,3));rays/=np.linalg.norm(rays,axis=1)[:,None]
for v in np.unique(tri[out]):
    if V[v,1]>.0:continue
    d=rays+N0[v]*1.02;d/=np.linalg.norm(d,axis=1)[:,None];at_=Vector(V[v]+N0[v]*.0004);air[v]=1-sum(whole.ray_cast(at_,Vector(x),.045)[0] is not None for x in d)/len(d)
ed_=np.unique(np.sort(np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]),1),axis=0)
for _ in range(2):s_=air*2;n__=np.full(len(V),2.);np.add.at(s_,ed_[:,0],air[ed_[:,1]]);np.add.at(s_,ed_[:,1],air[ed_[:,0]]);np.add.at(n__,ed_.ravel(),1);air=s_/n__
sheet,has,I=skin(V,q,C0,ids,seen,uv[out&seen_],tri[out&seen_],H,rng,inside.astype(float),air);sheet=grow(sheet,has);zz=H+SPAN_Z[0]+((1-(np.arange(SHEET)+.5)/SHEET)-.002)/(TOP-.006)*(SPAN_Z[1]-SPAN_Z[0]);sheet*=np.clip((zz-chin[2]+.010)/.010,0,1)[:,None,None]**1.2
# where folds lie close together on the sheet, at the wings of the nose and the corners of the mouth, no edges
gy_,gx_=np.mgrid[0:SHEET,0:SHEET]
for v,r in[(MV['nose'][k],22) for k in(2,3)]+[(MV['mouth'][k],20) for k in(0,1)]:
    a_=wrap(V[[v]],H,AX)[0]*SHEET;m=np.exp(-(np.hypot(gx_-a_[0]+(7 if v==MV['nose'][3] else -7 if v==MV['nose'][2] else 0),gy_-(SHEET-a_[1]))/r)**4)[...,None];sheet=sheet*(1-m)+np.stack([gaussian_filter(sheet[...,i],2.6) for i in range(3)],2)*m
uv[hole]=SW['mouth'];uv[back]=SW['socket']
def patch(at,size,c):
    x0,y0=int(at[0]*SHEET),int((1-at[1]-size[1])*SHEET);h,w=c.shape[:2];sheet[y0:y0+h,x0:x0+w]=c
TE=(.004,.790,.500,.205);EY=(.52,.790,.205,.205);n_=int(EY[2]*SHEET);patch(EY[:2],EY[2:],iris(n_,rng))
for n,c in(('mouth',(.050,.014,.014)),('socket',(.16,.055,.05))):x,y=int(SW[n][0]*SHEET),int((1-SW[n][1])*SHEET);sheet[y-34:y+34,x-34:x+34]=c
# ---- the teeth: one smooth row, the painting's teeth on it
x1=abs(V[MV['mouth'][1],0])*.93;zt=V[520,2]+.006;zb=V[523,2]-.005;nx,nz=28,8;row=lambda u,v:np.stack([(u-.5)*2*x1,lipy+.0042+11*((u-.5)*2*x1)**2+13000*((u-.5)*2*x1)**4+.0022*np.abs(v-.62),(lambda c,h:c+h*(v-.5)*(1-.62*np.abs((u-.5)*2)**2.2))((zb+zt)/2+(V[MV['mouth'][1],2]-(zb+zt)/2)*np.abs((u-.5)*2)**2*.8,zt-zb)],-1)
wT,hT=int(TE[2]*SHEET),int(TE[3]*SHEET);gu,gv=np.meshgrid((np.arange(wT)+.5)/wT,1-(np.arange(hT)+.5)/hT);patch(TE[:2],TE[2:],teeth(row(gu,gv).reshape(-1,3),V,q,C0,ids,seen,I).reshape(hT,wT,3))
G=np.array([[i*(nx+1)+j,i*(nx+1)+j+1,(i+1)*(nx+1)+j+1,(i+1)*(nx+1)+j] for i in range(nz) for j in range(nx)]);U_=np.array([(j/nx,i/nz) for i in range(nz+1) for j in range(nx+1)]);TV=row(U_[:,0],U_[:,1]);TU=U_*[TE[2],TE[3]]+TE[:2]
parts={}
def part(name,V_,tris,uvs,nrm=None):
    """One corner for every corner of every triangle; the writer joins what is alike."""
    if nrm is None:
        n=np.cross(V_[tris[:,1]]-V_[tris[:,0]],V_[tris[:,2]]-V_[tris[:,0]]);N=np.zeros_like(V_)
        for k in range(3):np.add.at(N,tris[:,k],n)
        nrm=N/(np.linalg.norm(N,axis=1)[:,None]+1e-12)
    parts.setdefault(name,[]).append(dict(co=V_[tris].reshape(-1,3),no=nrm[tris].reshape(-1,3),uv=np.asarray(uvs).reshape(-1,2),tri=np.arange(len(tris)*3).reshape(-1,3)))
quads=lambda g:np.concatenate([g[:,[0,1,2]],g[:,[0,2,3]]])
# rounder than it was drawn: every face in four, and then as few of them as look the same. What is behind the ears is left out
use=(V[tri][:,:,1].min(1)<.030);me=bpy.data.meshes.new('skin');me.from_pydata(V.tolist(),[],tri[use].tolist());me.uv_layers.new(name='uv').data.foreach_set('uv',uv[use].astype('f4').ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));ob=bpy.data.objects.new('skin',me);bpy.context.collection.objects.link(ob)
import bmesh
bm=bmesh.new();bm.from_mesh(me);bmesh.ops.join_triangles(bm,faces=bm.faces[:],angle_face_threshold=3.,angle_shape_threshold=3.,cmp_uvs=True);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');bm.to_mesh(me);bm.free()
m=ob.modifiers.new('s','SUBSURF');m.levels=m.render_levels=1;m.uv_smooth='PRESERVE_BOUNDARIES';g=ob.vertex_groups.new(name='free')
for v in ob.data.vertices:g.add([v.index],float(max(np.clip((v.co.y+.060)/.030,.12,1),.5*(v.co.z<chin[2]-.004),.9*(v.co.z>H-.062))),'REPLACE')
m=ob.modifiers.new('d','DECIMATE');m.ratio=.30;m.use_collapse_triangulate=True;m.vertex_group='free';m.vertex_group_factor=2.;ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());me=bpy.data.meshes.new_from_object(ev);bpy.data.objects.remove(ob);me.calc_loop_triangles()
no_=np.array([v.normal for v in me.vertices]);lt=np.array([l.loops[:] for l in me.loop_triangles]);vi=np.array([l.vertex_index for l in me.loops]);co_=np.array([v.co for v in me.vertices]);lu=np.array([x.uv for x in me.uv_layers[0].data]);parts['skin']=[dict(co=co_[vi],no=no_[vi],uv=lu,tri=lt)]
tq=quads(G);part('teeth',TV,tq,TU[tq])
for k,s in enumerate((1,-1)): # the front of a ball, about its own middle
    ring=[(0,0)]+[(a,t) for a in np.linspace(.17,1.32,8) for t in np.arange(24)/24*2*math.pi];P=np.array([[math.sin(a)*math.cos(t),-math.cos(a),math.sin(a)*math.sin(t)] for a,t in ring])*RAD;bulge=1+.035*np.clip(1-np.hypot(P[:,0],P[:,2])/(RAD*.43),0,1);P[:,1]*=bulge
    g=[[0,1+i,1+(i+1)%24] for i in range(24)]+[t for j in range(7) for i in range(24) for t in([1+j*24+i,1+(j+1)*24+i,1+(j+1)*24+(i+1)%24],[1+j*24+i,1+(j+1)*24+(i+1)%24,1+j*24+(i+1)%24])];g=np.array(g);u=np.stack([(P[:,0]/RAD*.5+.5),(P[:,2]/RAD*.5+.5)],1)*[EY[2],EY[3]]+EY[:2];part('eye'+'LR'[k],P,g,u[g],P/np.linalg.norm(P,axis=1)[:,None])
# ---- the hair
exec(open(HERE+'child_hair.py').read())
Image.fromarray((np.clip(sheet,0,1)*255+.5).astype('u1')).save(OUT+'xiaoman-sheet.png')
pickle.dump(dict(parts=parts,eyes=EYES,H=H,chin=chin,origin=np.array([0,AX,(EYES[0][2]+EYES[1][2])/2])),open(OUT+'xiaoman.pkl','wb'));print('triangles',{k:sum(len(p['tri']) for p in v) for k,v in parts.items()})
# ---- to look at in Blender
sheetm=material('Child_Skin',OUT+'xiaoman-sheet.png',rough=.45);hairm=material('Child_Hair',OUT+'xiaoman-hair.png',rough=.35,alpha=True)
for k,l in parts.items():
    for p in l:
        me=bpy.data.meshes.new(k);co=p['co']+(EYES['LR'.index(k[3])] if k.startswith('eye') else 0);me.from_pydata(co.tolist(),[],p['tri'].tolist());me.uv_layers.new(name='uv').data.foreach_set('uv',p['uv'][p['tri'].ravel()].astype('f4').ravel());me.normals_split_custom_set_from_vertices(p['no'].tolist());o=bpy.data.objects.new(k,me);bpy.context.collection.objects.link(o);me.materials.append(hairm if k=='hair' else sheetm)
bpy.ops.wm.save_as_mainfile(filepath=OUT+'xiaoman.blend')
if len(sys.argv)>1:
    studio(1000,1100,24,3);shoot(sys.argv[1],(0,-1.25,EYES[0][2]-.03),(0,0,EYES[0][2]-.012),36/.30*1.15*.9)
