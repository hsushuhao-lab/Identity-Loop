# Colour. The creases come from a shirt and trousers somebody has really worn, carried over from the nearest place on the body.
gauss=lambda a,s:blur2(a,s)
def blur2(a,s):
    from numpy.fft import rfft2,irfft2
    h,w=a.shape[:2];g=np.exp(-2*(np.pi*s)**2*(np.fft.fftfreq(h)[:,None]**2+np.fft.rfftfreq(w)[None]**2));return irfft2(rfft2(a)*g,s=(h,w))
def grow(a,has,n=12):
    a=a.copy();has=has.copy()
    for _ in range(n):
        s=np.zeros_like(a);c=np.zeros(has.shape)
        for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):r=np.roll(has,(dy,dx),(0,1));s+=np.roll(a,(dy,dx),(0,1))*r[...,None];c+=r
        m=~has&(c>0);a[m]=s[m]/c[m][:,None];has|=m
    return a
im=lambda a,n,mode='RGB':Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1'),mode).save(OUT+ID+'-'+n)
def local(l,m,s):return (l-blur2(l*m,s)/(blur2(m,s)+1e-3))*m
CR=OUT+'creases.npy';N1=1024
worn=next(x for x in CAT['outfits'] if x['id']=='male_casualsuit01')
if not os.path.exists(CR):
    r1=np.asarray(Image.open(TX+worn['material']['diffuse']).convert('RGB')).astype(float).mean(2)/255;nr=np.asarray(Image.open(TX+worn['material']['normal']).convert('RGB')).astype(float)/255*2-1
    l=np.log(np.maximum(r1,.02));sheet=local(l,np.ones_like(l),18);trous=(np.asarray(Image.open(TX+worn['material']['diffuse']).convert('RGB')).astype(float).std(2)<9).astype(float);np.save(CR,np.stack([-(nr[...,1]*.55+nr[...,0]*.25),np.clip(sheet,-.5,.4)],2).astype('f4'))
crs=np.load(CR);WV,WF,WU,WUV,_,_=load(worn,P0);wt_,wtu,wo_=triangles(WF,WU);wl=WV[wt_].mean(1)[:,2]<J('spine05')[2]+.045
# triangles of what is worn, and for every texel where it is
ST,STU,SO=triangles(SF,SFU);tc=cls[SO];val=np.concatenate([SV[ST],np.repeat(tc[:,None,None],3,1).astype(float)],2);pl,has=raster(SUV[STU],val,N1,.05);kind=np.where(has,np.round(pl[...,3]),0).astype(int)
crease=np.zeros((N1,N1));detail=np.zeros((N1,N1));wtree=[tree(WV,wt_[wl]),tree(WV,wt_[~wl])];wid=[np.where(wl)[0],np.where(~wl)[0]];yy,xx=np.where(has&(kind<4));C=crs
def carry(points,low):
    out=np.zeros((len(points),2),'f4')
    for i,(p,lo) in enumerate(zip(points,low)):
        h=wtree[0 if lo else 1].find_nearest(Vector(p))
        if h[0] is None:continue
        k=wid[0 if lo else 1][h[2]];a,b,c=WV[wt_[k]];v0=b-a;v1=c-a;v2=np.array(h[0])-a;d00=v0@v0;d01=v0@v1;d11=v1@v1;d20=v2@v0;d21=v2@v1;dn=d00*d11-d01*d01+1e-15;v=(d11*d20-d01*d21)/dn;w=(d00*d21-d01*d20)/dn;t=WUV[wtu[k]];uv=t[0]*(1-v-w)+t[1]*v+t[2]*w;out[i]=C[min(2047,max(0,int((1-uv[1])*2048))),min(2047,max(0,int(uv[0]*2048)))]
    return out
half=(yy%2==0)&(xx%2==0);o=carry(pl[yy[half],xx[half],:3].astype(float),kind[yy[half],xx[half]]==1);cs=np.zeros((N1//2,N1//2,3));cs[yy[half]//2,xx[half]//2,:2]=o;hs=np.zeros((N1//2,N1//2),bool);hs[yy[half]//2,xx[half]//2]=True;cs=grow(cs,hs,4);up=lambda a:np.asarray(Image.fromarray(a.astype('f4')).resize((N1,N1),Image.BICUBIC));crease=blur2(up(cs[...,0]),1.6);detail=blur2(up(cs[...,1]),1.6);crease=np.clip(crease,-.55,.45);detail=np.clip(detail,-.28,.18);PALE=.42 if np.mean(COLOUR['cloth'])>.55 else 1.
raw1=np.asarray(Image.fromarray((raw*255).astype('u1')).resize((N1,N1),Image.LANCZOS)).astype(float)/255;seam=np.zeros((N1,N1))
if who['suit']=='male_elegantsuit01':
    for k in(1,2):m=(kind==k).astype(float);seam+=np.clip(local(np.log(np.maximum(raw1.mean(2),.04)),m,7),-.9,.25)*.55
gy,gx=np.mgrid[0:N1,0:N1];weave=.5*np.sin(gx*2.1)*np.sin(gy*2.1)+rng.normal(0,.5,(N1,N1));blot=blur2(rng.normal(0,1,(N1,N1)),18);blot/=blot.std();fine=blur2(rng.normal(0,1,(N1,N1)),3);fine/=fine.std()
col={k:np.array(v) for k,v in COLOUR.items()};cloth=np.zeros((N1,N1,3))+col['cloth'];rough=np.full((N1,N1),.88);metal=np.zeros((N1,N1))
def dye(m,c,a=1.,d=1.35):f=np.minimum(np.exp(detail*d*a+crease*.46*a+seam+weave*.028+blot*.025),1.35);cloth[m]=(c*f[...,None])[m]
dye(kind==2,col['cloth'],PALE);dye(kind==1,col['trouser'],.8 if np.mean(COLOUR['trouser'])>.4 else 1.1,.25);dye(kind==3,col['shirt'],.35);cloth[kind==4]=col['cloth']*.45
if who['suit']=='male_elegantsuit01':
    t=(kind==3)&((raw1.max(2)-raw1.min(2)>.045)|(raw1.mean(2)<.42))&(pl[...,1]<-.02)&(abs(pl[...,0])<.045);t=blur2(t.astype(float),3.2)>.45;dye(t,col['tie'],.3);shade=(kind==3)&~t;cloth[shade]*=np.clip(raw1.mean(2)/.72,.55,1.08)[shade][:,None]
if 'PRINT' in globals():cloth[:]=PRINT(cloth)
def box(r,n=N1):u,v,w,h=r;return slice(int((1-v-h)*n),int((1-v)*n)),slice(int(u*n),int((u+w)*n))
SW_=dict(cloth=(col['cloth'],.88,0),edge=(col['cloth']*1.05,.88,0),lining=((.5,.5,.5),.9,0),leather=((.045,.042,.040),.34,0),brass=((.66,.50,.22),.32,.9),steel=((.60,.61,.62),.26,.95),dark=((.050,.052,.055),.42,0),white=((.80,.80,.76),.62,0),trouser=(col['trouser'],.88,0),tie=(col['tie'],.8,0),band=((.030,.032,.040),.6,0))
if ID=='stalker':SW_['white']=((.52,.55,.53),.8,0)
NURSE=ID in('lin','ward5','dialysis');SW_.update(globals().get('PATCHES',{}))
if NURSE:SW_['white']=((.82,.82,.79),.75,0)
for n,(c,r,m) in SW_.items():
    b=box(PATCH[n]);s=cloth[b].shape;cloth[b]=np.array(c)*np.exp(weave[b]*(.04 if n in('cloth','edge','white','trouser') else .015)+gauss(rng.normal(0,1,s[:2]),4)*.35)[...,None];rough[b]=r;metal[b]=m
# the card with his name on it, or what is left of it
from PIL import ImageFont
b=box(PATCH['badge']);hh,ww=cloth[b].shape[:2];cd=Image.new('RGB',(ww*8,hh*8),(232,228,212));d_=ImageDraw.Draw(cd);d_.rectangle([0,0,ww*8,hh*8*.26],fill=(52,96,92));d_.rectangle([ww*8*.06,hh*8*.36,ww*8*.34,hh*8*.90],fill=(120,122,118))
for k,(a,e_) in enumerate(((.42,.92),(.42,.80),(.42,.88))):
    y_=hh*8*(.44+.17*k)
    if ID=='stalker':
        for z_ in range(26):x_=ww*8*rng.uniform(.38,.95);d_.line([x_,y_-14,x_-ww*2*rng.uniform(.1,.5),y_+14],fill=(188,184,172),width=5)
    else:d_.rectangle([ww*8*a,y_-7,ww*8*e_,y_+7],fill=(58,60,62))
cloth[b]=np.asarray(cd.resize((ww,hh),Image.LANCZOS)).astype(float)/255;rough[b]=.35
b=box(SHOE);hh,ww=cloth[b].shape[:2];cloth[b]=np.asarray(Image.open(TX+sh['material']['diffuse']).convert('RGB').resize((ww,hh),Image.LANCZOS)).astype(float)/255*.9;rough[b]=.40
if NURSE:g_=cloth[b].mean(2,keepdims=True);cloth[b]=np.clip(.66+g_*.35,0,.86)*np.array([1,.99,.95])
has2=kind>0
for p in(*PATCH.values(),SHOE):has2[box(p)]=True
if ID=='stalker': # nights of it: hem, cuffs, and one old spatter low on the left
    grime=np.clip((fine*.5+blot*.6-.35),0,2);z_=pl[...,2];cuff=np.clip((abs(pl[...,0])-.40)/.10,0,1)*(kind==2);m=(kind==2);k=np.clip(grime*(.16+.75*cuff+.35*np.clip((hz+.10-z_)/.2,0,1)),0,.75)*m;cloth=cloth*(1-k[...,None])+np.array([.23,.17,.12])*k[...,None]
cloth=grow(np.clip(cloth,0,1),has2)
# ---- the long coat has a sheet of its own to be creased and soiled on
COAT=None
if DOCTOR:
    ob=next(o for o,_,_ in sew.made if o.name.startswith('coat'));NC=512;gu,gv=np.meshgrid((np.arange(NC)+.5)/NC,(np.arange(NC)+.5)/NC);fl_=np.zeros((NC,NC));r_=np.random.default_rng(len(ID)*7)
    for k in range(16):a=r_.uniform(0,1);w_=r_.uniform(.006,.020);s_=r_.uniform(-.10,.10);top_=r_.uniform(-.1,.5);fl_+=np.exp(-((gu-a-s_*gv+.012*np.sin(gv*9+k))/w_)**2)*np.clip((gv-top_)*2.2,0,1)*r_.choice([-1,1])*r_.uniform(.4,1)
    n2=lambda s:(lambda q:q/q.std())(blur2(r_.normal(0,1,(NC,NC)),s));c_=col['cloth']*np.exp(blur2(fl_,1.5)*.17+n2(14)*.022+n2(1)*.012)[...,None];c_[np.abs(gv-.955)<.0025]*=.80;c_[(np.abs(gu-.012)<.0022)|(np.abs(gu-.988)<.0022)]*=.82
    if ID=='stalker':
        g_=np.clip(n2(9)*.5+n2(26)*.7-.25+1.5*np.clip((gv-.62)/.38,0,1),0,2)*.36;c_=c_*(1-g_[...,None])+np.array([.24,.18,.13])*g_[...,None];sp=np.zeros((NC,NC))
        for k in range(120):x,y,rr=r_.normal(.80,.055),r_.normal(.58,.13),abs(r_.normal(0,.0045))+.0012;sp=np.maximum(sp,np.clip(1.5-np.hypot((gu-x)*2.2,(gv-y))/rr,0,1))
        c_=c_*(1-sp[...,None]*.62)+np.array([.17,.075,.050])*sp[...,None]*.62
    COAT=np.clip(c_,0,1);im(COAT,'coat.png')
# ---- skin
bs=[np.asarray(Image.open(TX+f'skin_{a}_asian_{who["sex"]}.jpg').convert('RGB').resize((R,R),Image.LANCZOS)).astype(float)/255 for a in(who['skin'][0],who['skin'][2])];sk=np.log(np.maximum(bs[0]*who['skin'][1]+bs[1]*(1-who['skin'][1]),.02));m=Wt>.6;sk=sk-np.median(sk[m],0)+np.log(np.clip(tone*np.array([1.,1.02,1.04])*who.get('fair',1),0,.78));sk=sk.mean(2,keepdims=True)*.12+sk*.88;ok=np.isfinite(pos[...,0]);pz=np.where(ok,pos[...,2]-H,-9);px=np.where(ok,pos[...,0],0);py=np.where(ok,pos[...,1],0);fac=np.exp(sk+D)
# the inside of the mouth is dark: whatever lies behind the lips as one looks at him
mz=np.mean([V0[v][2] for v in MV['mouth'][:2]]);inner=np.zeros(len(P0));lp=min(V0[v][1] for v in MV['mouth'])
for v in np.where((np.arange(len(P0))<BODY)&(abs(V0[:,0])<.040)&(abs(V0[:,2]-mz)<.045)&(V0[:,1]>lp+.004)&(V0[:,1]<lp+.09))[0]:
    h=sew.cast((V0[v][0],-1,V0[v][2]),(0,1,0),bare);inner[v]=float(h is not None and h[0][1]<V0[v][1]-.0035)
ih=(abs(V0[TRI][:,:,0]).max(1)<.045)&(abs(V0[TRI][:,:,2]-mz).max(1)<.05);iv,_=raster(UV[TUV[ih]],np.repeat(inner[TRI[ih]][:,:,None],1,2),R);fac=fac*(1-.88*np.clip(iv[...,0],0,1)**1.5)[...,None]
cm_=(V0[SKF][:,:,2].min(1)>H-.62)&(abs(V0[SKF][:,:,0]).max(1)<.26);a_,b_,_=triangles(SKF[cm_].tolist(),SKU[cm_].tolist());cz,ch=raster(UV[b_],V0[a_],R,.1);fac=fac*(1-.22*np.clip((-.225-np.where(ch,cz[...,2]-H,0))/.05,0,1)*ch)[...,None]
# under the hair the skin is not bare
hd=np.zeros(len(P0));htree=tree(LV,[f for i,f in enumerate(LF) if lk is None or lk[i]]);idx=np.where((np.arange(len(P0))<BODY)&(V0[:,2]>H-.24))[0]
for v in idx:d=htree.find_nearest(Vector(V0[v]));hd[v]=1 if d[3] is not None and d[3]<.0065 else 0
hm=V0[TRI][:,:,2].min(1)>H-.26;cv,_=raster(UV[TUV[hm]],np.repeat(hd[TRI[hm]][:,:,None],1,2),R);cv=np.clip((blur2(cv[...,0],9)+blur2(rng.normal(0,1,(R,R)),2.2)*.55-.34)*2.2,0,1)*ok;HC=np.array(HAIR[0]);fz=np.exp(blur2(rng.normal(0,1,(R,R)),1.1)*1.6)[...,None]*(HC*globals().get('ROOTS',1.5)+HAIR[1]*.18);fac=fac*(1-cv*.72)[...,None]+fz*(cv*.72)[...,None]
seen=~hide[SKF].any(1);a_,b_,_=triangles(SKF[seen].tolist(),SKU[seen].tolist());_,sees=raster(UV[b_],V0[a_],R,.3);fac=np.where(sees[...,None],np.clip(fac,0,1),np.exp(np.median(sk[m],0)))
if 'GLOVES' in globals(): # drawn over the cuffs, a little shine left out
    ix=[i for i,n in enumerate(names) if n.startswith(('Wrist','Digit','Thumb'))];w_=W0[:len(P0)][:,ix].sum(1);tm=w_[TRI].max(1)>.02;gl_,_=raster(UV[TUV[tm]],np.repeat(w_[TRI[tm]][:,:,None],1,2),R);k_=np.clip((gl_[...,0]-.40)/.06,0,1)[...,None];fac=fac*(1-k_)+np.array(GLOVES)*np.exp(np.clip(np.log(np.maximum(fac.mean(2,keepdims=True),.02))-np.log(max(float(np.median(fac[k_[...,0]>.5])),.02)),-.5,.25)*.6)*k_
im(fac,'skin.png');im(cloth,'suit.png');im(np.dstack([np.zeros((N1,N1)),rough,metal]),'suit_r.png')
# ---- hair
hi=Image.open(TX+he['material']['diffuse']).convert('RGBA');NH=1024
if he2:
    q_=Image.new('RGBA',(NH,NH));q_.paste(hi.resize((NH//2,NH),Image.LANCZOS),(0,0));q_.paste(Image.open(TX+he2['material']['diffuse']).convert('RGBA').resize((NH//2,NH),Image.LANCZOS),(NH//2,0));hi=q_
hi=np.asarray(hi.resize((NH,NH),Image.LANCZOS)).astype(float)/255;a_,b_,_=triangles(LF,LFU);hp,_=raster(LUV[b_],LV[a_],NH);hx=abs(hp[...,0]);hy=hp[...,1];hz_=hp[...,2]-H;hm=(hi[...,3]>.5).astype(float);l=np.log(np.maximum(hi[...,:3].mean(2),.01));l=np.where(hm>0,l-blur2(l*hm,10)/(blur2(hm,10)+1e-3),0);l=l/(l[hm>0].std()+1e-6)*.35
def comb(ac,n):
    t=rng.random(4096)*.6+rng.random(4096)*.4;x=ac*n+gauss(rng.normal(0,1,(NH,NH)),14)*22;i=np.floor(x).astype(int);f=x-i;return t[i%4096]*(1-f)+t[(i+1)%4096]*f
sd=np.clip((hx-.050)/.018,0,1);lk_=(comb(hy*.90+hz_*.42,1500)*sd+comb(hp[...,0]*.9+hy*.25,1500)*(1-sd)-.5)*2;gm=np.clip(HAIR[1]*(.62+.6*np.clip((hx-.045)/.03,0,1))+lk_*HAIR[2]*.8+l*HAIR[2]*.9,0,1)[...,None];hc_=HC*(1-gm)+np.array([.46,.455,.44])*gm;hc_=hc_*np.exp(np.clip(l,-.9,.9)*.45+lk_*.26)[...,None];im(np.dstack([np.clip(hc_,0,1),hi[...,3]]) if 'HAIRPAINT' not in globals() else np.dstack([HAIRPAINT(NH),np.ones((NH,NH))]),'hair.png','RGBA')
# ---- shade where things meet
scene=bpy.context.scene;scene.world=scene.world or bpy.data.worlds.new('w')
def shaded(ob,tex,k_,size=1024):
    m=bpy.data.materials.new('ao');m.use_nodes=True;i=m.node_tree.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.new('ao'+ob.name,size,size,float_buffer=True);i.image.generated_color=(1,1,1,1);m.node_tree.nodes.active=i;ob.data.materials.clear();ob.data.materials.append(m)
    for o in bpy.context.selected_objects:o.select_set(False)
    ob.select_set(True);bpy.context.view_layer.objects.active=ob;scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.render.threads_mode='FIXED';scene.render.threads=3;scene.cycles.samples=20;scene.world.light_settings.distance=.15;bpy.ops.object.bake(type='AO',margin=6,use_clear=False)
    a=np.empty(size*size*4,'f4');i.image.pixels.foreach_get(a);a=a.reshape(size,size,4)[::-1,:,0];a=blur2(np.where(np.isfinite(a),a,1),1.2);t=np.asarray(Image.open(OUT+ID+'-'+tex)).astype(float)/255;a=np.asarray(Image.fromarray(a.astype('f4')).resize(t.shape[1::-1],Image.BICUBIC));im(t*(1-k_*(1-np.clip(a,0,1)))[...,None],tex);ob.data.materials.clear()
for o in globals().get('SAME',[]):o.hide_render=True # they share the shirt's own colours, so they may not darken it
shaded(suit,'suit.png',.70)
for o in globals().get('SAME',[]):o.hide_render=False
shaded(skin,'skin.png',.40)
mats={'skin':material('skin',OUT+ID+'-skin.png',rough=.58),'cloth':material('cloth',OUT+ID+'-suit.png',rough=.86),'hair':material('hair',OUT+ID+'-hair.png',rough=.62,alpha=True),'eyes':material('eyes','eyes_darkbrown.png',(.8,.77,.72),rough=.2,alpha=True)}
if DOCTOR:
    mats['coat']=material('coat',OUT+ID+'-coat.png',rough=.9);me=ob.data;lay=me.uv_layers[0].data;ce=np.array([v.co[:] for v in me.vertices]);zt_,zb_=ce[:,2].max(),ce[:,2].min();cyy=ce[:,1].mean()
    for p in me.polygons:
        q_=[(math.atan2(ce[v][0],-(ce[v][1]-cyy))%(2*math.pi)) for v in p.vertices];ref=q_[0]
        for li,v,a in zip(p.loop_indices,p.vertices,q_):
            a=a-2*math.pi if a-ref>math.pi else a+2*math.pi if ref-a>math.pi else a;lay[li].uv=(np.clip((a-OPEN)/(2*math.pi-OPEN*1.55),.001,.999),np.clip(1-(zt_-ce[v][2])/(zt_-zb_),.001,.999))
def thin(ob,W,ratio,free=None):
    me=ob.data;old=KDTree(len(me.vertices));[old.insert(v.co,i) for i,v in enumerate(me.vertices)];old.balance();m=ob.modifiers.new('d','DECIMATE');m.ratio=ratio;m.use_collapse_triangulate=True
    if free is not None:
        g=ob.vertex_groups.new(name='free')
        for i,v in enumerate(me.vertices):g.add([i],float(free(v.co)),'REPLACE')
        m.vertex_group='free';m.vertex_group_factor=10
    new=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()));ob.modifiers.clear();ob.data=new;new.polygons.foreach_set('use_smooth',[True]*len(new.polygons));return W[[old.find(v.co)[1] for v in new.vertices]]
face_=lambda c:0 if c.z>H-.26 and c.y<J('head')[1]+.004 else 1;keepf=np.mean([all(not face_(skin.data.vertices[v].co) for v in p.vertices) for p in skin.data.polygons]);CREW='photo' in who;skinW=thin(skin,skinW,.40) if CREW else thin(skin,skinW,keepf+(1-keepf)*.52,face_);nf=len(suit.data.polygons);suitW=thin(suit,suitW,min(1,(3400 if CREW else 5200)/(2*nf)));shoesW=thin(shoes,shoesW,.16 if CREW else .32);eyesW=thin(eyes,eyesW,.24 if CREW else .42);nh=len(hair.data.polygons);hairW=thin(hair,hairW,min(1,(2600 if CREW else globals().get('HAIRMAX',6400))/(2*nh)))
def dump(ob,W):
    me=ob.data;me.calc_loop_triangles();co=np.array([v.co for v in me.vertices]);no=np.array([n.vector for n in me.corner_normals]);u=np.array([d.uv for d in me.uv_layers[0].data]);t=np.array([l.loops[:] for l in me.loop_triangles]);vi=np.array([l.vertex_index for l in me.loops]);return dict(co=co[vi],no=no,uv=u,tri=t,w=W[vi])
parts={'skin':[dump(skin,skinW)],'cloth':[dump(suit,suitW),dump(shoes,shoesW)]+[dump(o,w) for o,w,_ in sew.made if not o.name.startswith('coat')],'hair':[dump(hair,hairW)],'eyes':[dump(eyes,eyesW)]}
if DOCTOR:parts['coat']=[dump(o,w) for o,w,_ in sew.made if o.name.startswith('coat')]
for o,m in((skin,'skin'),(suit,'cloth'),(shoes,'cloth'),(hair,'hair'),(eyes,'eyes'),*((o,'coat' if o.name.startswith('coat') else 'cloth') for o,_,_ in sew.made)):o.data.materials.clear();o.data.materials.append(mats[m])
pickle.dump({'id':ID,'tall':who['tall'],'names':names,'joints':{n:(p,np.asarray(c)) for n,(p,c) in JN.items()},'hand':hand,'H':H,'parts':parts},open(OUT+ID+'.pkl','wb'));print('triangles',{k:sum(len(p['tri']) for p in v) for k,v in parts.items()})
bpy.ops.wm.save_as_mainfile(filepath=OUT+ID+'.blend')
