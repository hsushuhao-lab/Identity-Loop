# ---- cloth. The wrinkles are in the sheet that came with the shirt; the colours are his uniform's.
def raster(tri_uv,vals,size,pad=.04):
    out=np.zeros((size,size,vals.shape[2]),'f4');has=np.zeros((size,size),bool)
    for t,val in zip(tri_uv,vals):
        t=t*[size,-size]+[0,size];x0,y0=np.maximum(np.floor(t.min(0)-1).astype(int),0);x1,y1=np.minimum(np.ceil(t.max(0)+1).astype(int),size-1);gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);a,b,c=t;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9 or not gx.size:continue
        u=((gx-a[0])*(c[1]-a[1])-(c[0]-a[0])*(gy-a[1]))/d;v=((b[0]-a[0])*(gy-a[1])-(gx-a[0])*(b[1]-a[1]))/d;m=(u>=-pad)&(v>=-pad)&(u+v<=1+pad);yy=(gy[m]-.5).astype(int);xx=(gx[m]-.5).astype(int);u=u[m][:,None];v=v[m][:,None];out[yy,xx]=val[0]*(1-u-v)+val[1]*u+val[2]*v;has[yy,xx]=True
    return out,has
def tris(F,FU):
    a=[];b=[]
    for f,u in zip(F,FU):
        for k in range(1,len(f)-1):
            if len({f[0],f[k],f[k+1]})==3:a.append((f[0],f[k],f[k+1]));b.append((u[0],u[k],u[k+1]))
    return np.array(a),np.array(b)
def gauss(a,s):
    from numpy.fft import rfft2,irfft2
    h,w=a.shape[:2];g=np.exp(-2*(np.pi*s)**2*(np.fft.fftfreq(h)[:,None]**2+np.fft.rfftfreq(w)[None]**2));return irfft2(rfft2(a)*g,s=(h,w))
def grow(a,has,n=14):
    a=a.copy();has=has.copy()
    for _ in range(n):
        s=np.zeros_like(a);c=np.zeros(has.shape)
        for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):r=np.roll(has,(dy,dx),(0,1));s+=np.roll(a,(dy,dx),(0,1))*r[...,None];c+=r
        m=~has&(c>0);a[m]=s[m]/c[m][:,None];has|=m
    return a
TX=A+'textures/';raw=np.asarray(Image.open(TX+'outfit_male_casualsuit01.jpg').convert('RGB')).astype(float)/255;nr=np.asarray(Image.open(TX+'outfit_male_casualsuit01_normal.jpg').convert('RGB')).astype(float)/255*2-1
st,stu=tris(SF,SU);fc=np.concatenate([[cls[i]]*(len(f)-2) for i,f in enumerate(SF)]) if all(len(set(f))==len(f) for f in SF) else np.array([cls[i] for i,f in enumerate(SF) for k in range(1,len(f)-1) if len({f[0],f[k],f[k+1]})==3])
val=np.concatenate([SV[st],np.repeat(fc[:,None,None],3,1)],2);cl,has=raster(SUV[stu],val,R);kind=np.where(has,np.round(cl[...,3]),0);place=cl[...,:3]
lum=np.log(np.maximum(raw.mean(2),.02));fill=np.where(kind>0,lum,np.median(lum[kind==2]));fill[kind==1]=lum[kind==1];mt=(kind==1).astype(float);ms=((kind>1)).astype(float)
def local(l,m,s):return l-gauss(l*m,s)/(gauss(m,s)+1e-3)
sd=local(lum,ms,26)*ms;td=local(lum,mt,12)*mt;crease=-(nr[...,1]*.55+nr[...,0]*.25)
yy,xx=np.mgrid[0:R,0:R];weave=.5*np.sin(xx*2.1)*np.sin(yy*2.1)+rng.normal(0,.5,(R,R));blot=gauss(rng.normal(0,1,(R,R)),28);blot/=blot.std()
olive=np.array([.236,.226,.176]);coal=np.array([.205,.196,.196]);grey=np.array([.52,.49,.44]);cloth=np.zeros((R,R,3))+olive*.9
f=np.exp(sd*1.9+crease*.34+weave*.030+blot*.030);f=np.minimum(f,1.45);cloth[kind>1]=(olive*f[...,None])[kind>1];f=np.exp(np.clip(td,-.5,.4)*.75+crease*.42+weave*.035+blot*.04);cloth[kind==1]=(coal*f[...,None])[kind==1]
belt=(kind==1)&(raw.max(2)<.17)&(place[...,2]>zb-.030);belt=gauss(belt.astype(float),2)>.45;cloth[belt]=(np.array([.085,.062,.048])*np.exp(local(lum,mt,8)*.6)[...,None])[belt]
# wear: seat, elbows and collar edge a little paler, hems darker
z=place[...,2];cloth[kind==1]*=(1-.22*np.clip((.16-z)/.10,0,1))[kind==1][:,None]
rough=np.full((R,R),.86);metal=np.zeros((R,R));rough[belt]=.48
def box(uvwh):u,v,w,h=uvwh;return slice(int((1-v-h)*R),int((1-v)*R)),slice(int(u*R),int((u+w)*R))
for n,(c,ro,me) in dict(olive=(olive,.86,0),lining=(grey,.90,0),leather=((.13,.080,.055),.55,0),brass=((.62,.47,.22),.34,.9),steel=((.60,.61,.62),.26,.95),purple=((.30,.16,.36),.5,0),white=((.86,.84,.77),.4,0),dark=((.10,.095,.080),.45,0),edge=(olive*1.06,.86,0)).items():
    b=box(PATCH[n]);s=cloth[b].shape;wv=weave[b]*(.045 if n in('olive','lining','edge') else .02);cloth[b]=np.array(c)*np.exp(wv+gauss(rng.normal(0,1,s[:2]),6)*.6)[...,None];rough[b]=ro;metal[b]=me
b=box(SHOE);hh=b[0].stop-b[0].start;ww=b[1].stop-b[1].start;cloth[b]=np.asarray(Image.open(TX+'outfit_shoes04.jpg').convert('RGB').resize((ww,hh),Image.LANCZOS)).astype(float)/255*.9;rough[b]=.40
nn=nr.copy();nn[kind==1]*=[.75,.75,1];nn[kind==0]=[0,0,1];sn=Image.open(TX+'outfit_shoes04_normal.jpg').convert('RGB').resize((ww,hh),Image.LANCZOS);nn[b]=np.asarray(sn).astype(float)/255*2-1;nn/=np.linalg.norm(nn,axis=2)[...,None]+1e-9
has2=kind>0;has2[b]=True
for p in PATCH.values():has2[box(p)]=True
cloth=grow(np.clip(cloth,0,1),has2)
# ---- skin: his own lines from face.py, a man who works nights
D=np.load(OUT+'detail.npy');base=[np.asarray(Image.open(TX+f'skin_{a}_asian_male.jpg').convert('RGB').resize((R,R),Image.LANCZOS)).astype(float)/255 for a in('middleage','old')];sk=np.log(np.maximum(base[0]*.66+base[1]*.34,.02));g=sk.mean(2,keepdims=True);sk=g+(sk-g)*.80
pos=np.load(OUT+'pos.npy');ok=np.isfinite(pos[...,0]);pz=np.where(ok,pos[...,2]-H,-9);px=np.where(ok,pos[...,0],0);py=np.where(ok,pos[...,1],0)
# the hair at the temples in the photograph is hair, not skin
temple=np.clip((abs(px)-.050)/.010,0,1)*np.clip((pz+.185)/.03,0,1);mid=(np.abs(D).sum(2)>1e-4)&(pz>-.23)&(pz<-.09);D=np.where((np.abs(D).sum(2)>1e-4)[...,None],D-np.median(D[mid],0)*.9,D)*(1-temple)[...,None]
beard=np.clip(1-abs((pz+.200)/.045),0,1)**.6*np.clip((-py-.045)/.04,0,1)*np.clip(1-(abs(px)-.045)/.02,0,1);stub=rng.random((R,R))<.055;beardcol=np.zeros((R,R,3))-np.array([.10,.07,.045])*beard[...,None]*.9;dots=gauss((stub*1.).astype(float),.7);beardcol-=(dots*beard)[...,None]*.55
fac=np.exp(sk+np.log(np.array([.735,.655,.578])*(1-.26*np.clip((-.235-pz)/.05,0,1)*ok)[...,None])+np.clip(D,-1.6,.40)*1.12+beardcol+(blot*.018)[...,None]*[1,.6,.4])
# the inside of the mouth is dark
lip=np.nanmin(np.where(ok&(abs(px)<.005)&(abs(pz+.195)<.02),py,np.nan));deep=py-lip-px*px*16;fac=fac*(1-.86*np.clip((deep-.012)/.010,0,1)*(abs(px)<.028)*np.clip((.032-abs(pz+.195))/.006,0,1)*ok)[...,None]
# only his head and hands are ever seen
seen=~hide[skin_f].any(1);hf=skin_f[seen];hu=BASE['faceUVs'].reshape(-1,4)[(BASE['faceVerts'].reshape(-1,4)<BODY).all(1)][seen];a_,b_=tris(hf.tolist(),hu.tolist());_,handy=raster(BASE['uvs'].reshape(-1,2)[b_],V0[a_],R,.3)
# short grey hair starts in the skin itself
line=-.046-.026*np.clip((abs(px)-.028)/.030,0,1)-.050*np.clip((abs(px)-.060)/.016,0,1);line=np.where(py>-.055,line-.9*np.clip(py+.055,0,.1),line);scalp=np.clip((pz-line+gauss(rng.normal(0,1,(R,R)),3)*.05)/.016,0,1)*ok*np.clip((pz+.17)/.03,0,1);fuzz=np.exp(gauss(rng.normal(0,1,(R,R)),1.1)*1.6)[...,None]*np.array([.17,.155,.145]);fac=fac*(1-scalp*.62)[...,None]+fuzz*(scalp*.62)[...,None]
fac=np.clip(fac,0,1);fac=np.where(handy[...,None],fac,np.array([.52,.40,.31]));hgt=np.clip(D.mean(2),-1.2,.4)*.9+(sk.mean(2)-gauss(sk.mean(2),5))*.35;gy,gx=np.gradient(gauss(hgt,.8));fn=np.stack([-gx*5.5,gy*5.5,np.ones_like(gx)],2);fn/=np.linalg.norm(fn,axis=2)[...,None]
# ---- hair: short, thin on top, half of it grey, gone back at the temples
hi=np.asarray(Image.open(TX+'hair_short01.png').convert('RGBA').resize((1024,1024),Image.LANCZOS)).astype(float)/255;HV,_,_=fit(h_['file'],P0);HV=metres(HV,fl);n=ha['faceSizes'].astype(int);s0=np.concatenate([[0],np.cumsum(n)])[:-1];HF=[ha['faceVerts'][s:s+k].astype(int).tolist() for s,k in zip(s0,n)];HU=[ha['faceUVs'][s:s+k].astype(int).tolist() for s,k in zip(s0,n)];ht,htu=tris(HF,HU);hp,hh_=raster(ha['uvs'].reshape(-1,2)[htu],HV[ht],1024);hz=hp[...,2]-H;hx=abs(hp[...,0]);hy=hp[...,1]
l=np.log(np.maximum(hi[...,:3].mean(2),.01));hm=(hi[...,3]>.5).astype(float);l=np.where(hm>0,l-gauss(l*hm,10)/(gauss(hm,10)+1e-3),0);strand=np.zeros((1024,1024))
for s_,w in((1,1.),(2,.8)):q=rng.normal(0,1,(1024,1024));strand+=(gauss(q,s_)/gauss(q,s_).std())*w
def comb(across,n):
    t=rng.random(4096)*.6+rng.random(4096)*.4;x=across*n+gauss(rng.normal(0,1,(1024,1024)),14)*22;i=np.floor(x).astype(int);f=x-i;return t[i%4096]*(1-f)+t[(i+1)%4096]*f
strand=gauss(strand,1.2);strand/=strand.std();side=np.clip((hx-.050)/.018,0,1);locks=comb(hy*.90+hz*.42,1500)*side+comb(hp[...,0]*.9+hy*.25,1500)*(1-side);locks=(locks-.5)*2
gm=np.clip(.17+locks*.32+.34*np.clip((hx-.045)/.03,0,1)*np.clip((-hz-.02)/.05,0,1)+l*.62+strand*.05,0,.9);col=np.array([.075,.068,.062])*(1-gm[...,None])+np.array([.37,.36,.34])*gm[...,None];col*=np.exp(np.clip(l,-1,1)*.55)[...,None]
hl=-.024-.034*np.clip((hx-.026)/.030,0,1)-.075*np.clip((hx-.058)/.012,0,1);front=np.clip((-hy-.030)/.03,0,1);alpha=hi[...,3]*np.clip(1-front*np.clip((hl-hz+strand*.0025+l*.006+locks*.006)/.010,0,1),0,1);thin=np.clip((hz+.030)/.03,0,1)*np.clip(1-abs(hp[...,0])/.05,0,1);alpha*=np.clip(1.15-thin*(.40-.5*l),0,1)
Image.fromarray((np.clip(np.dstack([col,alpha]),0,1)*255).astype('u1'),'RGBA').save(OUT+'hair.png')
im=lambda a,n,mode='RGB':Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'),mode).save(OUT+n)
im(cloth,'suit.png');im(nn*.5+.5,'suit_n.png');im(np.dstack([np.zeros((R,R)),rough,metal]),'suit_r.png');im(fac,'skin.png');im(fn*.5+.5,'skin_n.png')
# ---- shade where cloth meets cloth, worked out by Blender and laid into the colour
scene=bpy.context.scene;scene.world=scene.world or bpy.data.worlds.new('w')
def shaded(ob,tex,strength,size=1024):
    m=bpy.data.materials.new('ao');m.use_nodes=True;i=m.node_tree.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.new('ao'+ob.name,size,size,float_buffer=True);i.image.generated_color=(1,1,1,1);m.node_tree.nodes.active=i;ob.data.materials.clear();ob.data.materials.append(m)
    for o in bpy.context.selected_objects:o.select_set(False)
    ob.select_set(True);bpy.context.view_layer.objects.active=ob;scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.render.threads_mode='FIXED';scene.render.threads=3;scene.cycles.samples=24;scene.world.light_settings.distance=.16;bpy.ops.object.bake(type='AO',margin=8,use_clear=False)
    a=np.empty(size*size*4,'f4');i.image.pixels.foreach_get(a);a=a.reshape(size,size,4)[::-1,:,0];a=gauss(np.where(np.isfinite(a),a,1),1.2);a=np.asarray(Image.fromarray(a.astype('f4')).resize((R,R),Image.BICUBIC));k=np.asarray(Image.open(OUT+tex)).astype(float)/255;k=k*(1-strength*(1-np.clip(a,0,1)))[...,None];im(k,tex);ob.data.materials.clear()
shaded(suit,'suit.png',.72);shaded(skin,'skin.png',.40);shaded(shoes,'suit.png',.0)
mats={'skin':material('skin',OUT+'skin.png',rough=.56,normal=OUT+'skin_n.png',nscale=.9),'suit':material('suit',OUT+'suit.png',rough=.84,normal=OUT+'suit_n.png'),'hair':material('hair',OUT+'hair.png',rough=.62,alpha=True),'eyes':material('eyes','eyes_darkbrown.png',rough=.10,alpha=True)}
t_=mats['suit'].node_tree;i=t_.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(OUT+'suit_r.png');i.image.colorspace_settings.name='Non-Color';sp=t_.nodes.new('ShaderNodeSeparateColor');b_=next(x for x in t_.nodes if x.type=='BSDF_PRINCIPLED');t_.links.new(i.outputs[0],sp.inputs[0]);t_.links.new(sp.outputs['Green'],b_.inputs['Roughness']);t_.links.new(sp.outputs['Blue'],b_.inputs['Metallic'])
for o,m in((skin,'skin'),(suit,'suit'),(shoes,'suit'),(hair,'hair'),(eyes,'eyes'),*((o,'suit') for o,_ in extras)):o.data.materials.clear();o.data.materials.append(mats[m])
def thin(ob,W,ratio,free=None):
    """Fewer triangles where nobody looks; weights go with the nearest old vertex."""
    me=ob.data;old=KDTree(len(me.vertices));[old.insert(v.co,i) for i,v in enumerate(me.vertices)];old.balance();m=ob.modifiers.new('d','DECIMATE');m.ratio=ratio;m.use_collapse_triangulate=True
    if free is not None:
        g=ob.vertex_groups.new(name='free')
        for i,v in enumerate(me.vertices):g.add([i],float(free(v.co)),'REPLACE')
        m.vertex_group='free';m.vertex_group_factor=10
    new=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()));ob.modifiers.clear();ob.data=new;new.polygons.foreach_set('use_smooth',[True]*len(new.polygons));print(ob.name,len(me.polygons),'->',len(new.polygons));return W[[old.find(v.co)[1] for v in new.vertices]]
def dump(ob,W):
    me=ob.data;me.calc_loop_triangles();co=np.array([v.co for v in me.vertices]);no=np.array([n.vector for n in me.corner_normals]);u=np.array([d.uv for d in me.uv_layers[0].data]);t=np.array([l.loops[:] for l in me.loop_triangles]);vi=np.array([l.vertex_index for l in me.loops]);return dict(co=co[vi],no=no,uv=u,tri=t,w=W[vi])
skinW=thin(skin,skinW,.50,lambda c:0 if c.z>H-.27 and c.y<-.035 else 1);suitW=thin(suit,suitW,.56);shW=thin(shoes,shW,.34);eyesW=thin(eyes,eyesW,.45);hairW=thin(hair,hairW,.85)
pickle.dump({'names':names,'joints':{n:(p,np.asarray(c)) for n,(p,c) in JN.items()},'arm':arm,'hand':hand,'H':H,'parts':{'skin':[dump(skin,skinW)],'suit':[dump(suit,suitW),dump(shoes,shW)]+[dump(o,w) for o,w in extras],'hair':[dump(hair,hairW)],'eyes':[dump(eyes,eyesW)]}},open(OUT+'wang.pkl','wb'))
bpy.ops.wm.save_as_mainfile(filepath=OUT+'wang.blend')
