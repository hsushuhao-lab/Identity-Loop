# wang.pkl + the clips of the present guard -> guard.glb: one skeleton in the game's own terms, nothing but plain glTF.
import pickle,json,struct,io,sys,numpy as np
from PIL import Image
from pack import A,OUT
D=OUT;dst,OLD=sys.argv[1:3]
W=pickle.load(open(D+'wang.pkl','rb'));names=W['names'];SC=1.72/W['H'];hipz=-W['joints']['Hips'][1][1]*SC
G=lambda p:(np.asarray(p,float)@np.array([[1,0,0],[0,0,-1],[0,1,0]],float))*SC # x,z,-y
R3=lambda p:np.asarray(p,float)@np.array([[1,0,0],[0,0,-1],[0,1,0]],float)
off=np.array([0,-min(G(p['co'])[:,1].min() for l in W['parts'].values() for p in l),.137-hipz]); # his soles on the floor
pos={n:G(p)+off for n,(_,p) in W['joints'].items()};up={n:p for n,(p,_) in W['joints'].items()};unit=lambda v:np.asarray(v)/np.linalg.norm(v)
def frm(a,b): # the shortest turn taking a to b
    a=unit(a);b=unit(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
roty=lambda t:np.array([[np.cos(t),0,np.sin(t)],[0,1,0],[-np.sin(t),0,np.cos(t)]]);down=np.array([0,-1,0.]);B={n:np.eye(3) for n in names}
for s,sg in(('R',-1),('L',1)):
    B['Arm'+s]=frm(down,pos['Elbow'+s]-pos['Arm'+s]);d,lat=(unit(R3(v)) for v in W['hand'][s]);x=np.array([sg,0,0.]);old=np.stack([down,x,np.cross(down,x)],1);new=np.stack([d,lat,np.cross(d,lat)],1);H=new@old.T
    r=frm(down,d).T@H;phi=np.arctan2(r[0,2]-r[2,0],r[0,0]+r[2,2]);B['Elbow'+s]=frm(down,pos['Wrist'+s]-pos['Elbow'+s])@roty(phi*.5);print(s,'hand turned',round(np.degrees(phi)))
    for n in names:
        if n.endswith(s) and n.startswith('Wrist') or n[:-1].endswith(s) and n.startswith(('Digit','Thumb')) or n.startswith(('Digit','Thumb')) and n.endswith(s):B[n]=H
    B['Leg'+s]=frm(down,pos['Knee'+s]-pos['Leg'+s]);B['Knee'+s]=frm(down,pos['Foot'+s]-pos['Knee'+s])
def quat(m):
    t=np.trace(m);q=np.array([m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],1+t])
    if q[3]<1e-6:raise ValueError
    return q/np.linalg.norm(q)
rot={}
for s in 'RL':
    for k in range(4):rot[f'Digit{k}{s}']=(.10+.05*k,0,0);rot[f'Digit{k}{s}b']=(.34+.05*k,0,0);rot[f'Digit{k}{s}c']=(.22+.04*k,0,0)
def euler(x,y,z):q=np.array([np.sin(x/2),0,0,np.cos(x/2)]);return q
local={n:(B[up[n]].T@(pos[n]-pos[up[n]]) if up[n] else pos[n]) for n in names}
# put the soles on the floor once the legs hang straight
def world(n):
    if up[n] is None:return np.eye(3),local[n].copy()
    r,t=world(up[n]);return r,t+r@local[n]
P=np.concatenate([G(p['co'])+off for l in W['parts'].values() for p in l]);WT=np.concatenate([p['w'] for l in W['parts'].values() for p in l]);T=[(world(n)[1],B[n].T,pos[n]) for n in names]
rest=sum(WT[:,[i]]*((P-c)@b.T+t) for i,(t,b,c) in enumerate(T));low=rest[:,1].min();print('floor',low.round(4),'height',rest[:,1].max().round(3));local['Hips'][1]-=low
bin_=bytearray();J=dict(asset={'version':'2.0','generator':'Blender 5.3 (MakeHuman CC0 body)'},scene=0,scenes=[{'nodes':[]}],nodes=[],meshes=[],materials=[],textures=[],images=[],samplers=[{'magFilter':9729,'minFilter':9987}],skins=[],accessors=[],bufferViews=[],animations=[])
def view(b,target=None,stride=None):
    while len(bin_)%4:bin_.append(0)
    v={'buffer':0,'byteOffset':len(bin_),'byteLength':len(b)};
    if target:v['target']=target
    if stride:v['byteStride']=stride
    bin_.extend(b);J['bufferViews'].append(v);return len(J['bufferViews'])-1
CT={'f4':5126,'i2':5122,'u2':5123,'i1':5120,'u1':5121,'u4':5125}
def acc(a,kind,typ,target=None,norm=False,mm=False):
    a=np.asarray(a);n=a.shape[0];w=a.dtype.itemsize*(a.shape[1] if a.ndim>1 else 1);pad=(-w)%4 if target==34962 else 0;raw=a.tobytes() if not pad else np.concatenate([a,np.zeros((n,pad//a.dtype.itemsize),a.dtype)],1).tobytes();d={'bufferView':view(raw,target,w+pad if target==34962 else None),'componentType':CT[kind],'count':n,'type':typ}
    if norm:d['normalized']=True
    if mm:d['min']=np.atleast_1d(a.min(0)).tolist();d['max']=np.atleast_1d(a.max(0)).tolist()
    J['accessors'].append(d);return len(J['accessors'])-1
def picture(img,q,alpha=False):
    f=io.BytesIO()
    if alpha:img.quantize(q,method=Image.Quantize.FASTOCTREE,dither=0).save(f,'PNG',optimize=True)
    else:img.save(f,'JPEG',quality=q,optimize=True,progressive=True,subsampling=1 if q>80 else 2)
    J['images'].append({'bufferView':view(f.getvalue()),'mimeType':'image/png' if alpha else 'image/jpeg'});J['textures'].append({'sampler':0,'source':len(J['images'])-1});print('picture',img.size,len(f.getvalue())//1024,'kB');return {'index':len(J['textures'])-1}
op=lambda n,s,m='RGB':Image.open(D+n if n[0]!='/' else n).convert(m).resize((s,s),Image.LANCZOS)
EYE=A+'textures/eyes_darkbrown.png'
rm=op('suit_r.png',512)
J['materials']=[
 {'name':'Wang_Skin','pbrMetallicRoughness':{'baseColorTexture':picture(op('skin.png',2048),78),'roughnessFactor':.60,'metallicFactor':0}},
 {'name':'Wang_Uniform','pbrMetallicRoughness':{'baseColorTexture':picture(op('suit.png',2048),74),'metallicRoughnessTexture':picture(rm,80),'roughnessFactor':1,'metallicFactor':1}},
 {'name':'Wang_Hair','alphaMode':'MASK','alphaCutoff':.42,'doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':picture(op('hair.png',768,'RGBA'),40,True),'roughnessFactor':.72,'metallicFactor':0}},
 {'name':'Wang_Eyes','alphaMode':'MASK','alphaCutoff':.5,'pbrMetallicRoughness':{'baseColorTexture':picture(Image.fromarray((np.asarray(op(EYE,256,'RGBA'))*[.80,.77,.72,1]).astype('u1'),'RGBA'),96,True),'roughnessFactor':.30,'metallicFactor':0}}]
ext=np.abs(P).max();sc=1/8192;prims=[];tot=0
for m,k in enumerate(('skin','suit','hair','eyes')):
    co=[];no=[];uv=[];wt=[];tr=[];b=0
    for p in W['parts'][k]:co.append(G(p['co'])+off);no.append(R3(p['no']));uv.append(p['uv']);wt.append(p['w']);tr.append(p['tri']+b);b+=len(p['co'])
    co,no,uv,wt,tr=map(np.concatenate,(co,no,uv,wt,tr));top=np.argsort(-wt,1)[:,:4];tw=np.take_along_axis(wt,top,1);tw/=tw.sum(1)[:,None];qw=np.floor(tw*255+.5).astype(int);qw[:,0]+=255-qw.sum(1);top[qw==0]=0
    q=np.concatenate([np.round(co/sc).astype(int),np.round(no*127).astype(int),np.round(np.clip(uv,0,1)*65535).astype(int),top,qw],1);u,inv=np.unique(q,axis=0,return_inverse=True);tr=inv.reshape(-1)[tr];tr=tr[(tr[:,0]!=tr[:,1])&(tr[:,1]!=tr[:,2])&(tr[:,0]!=tr[:,2])]
    order=np.full(len(u),-1);seq=tr.ravel();first=np.unique(seq,return_index=True);o=first[0][np.argsort(first[1])];order[o]=np.arange(len(o));u=u[o];tr=order[tr];tot+=len(tr);print(k,'vertices',len(u),'triangles',len(tr))
    uvq=u[:,6:8].copy();uvq[:,1]=65535-uvq[:,1]
    nn=u[:,3:6]/127.;nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;nn=np.round(nn*4096)/4096
    prims.append({'attributes':{'POSITION':acc((u[:,:3]*sc).astype('<f4'),'f4','VEC3',34962,False,True),'NORMAL':acc(nn.astype('<f4'),'f4','VEC3',34962),'TEXCOORD_0':acc(uvq.astype('<u2'),'u2','VEC2',34962,True),'JOINTS_0':acc(u[:,8:12].astype('u1'),'u1','VEC4',34962),'WEIGHTS_0':acc(u[:,12:16].astype('u1'),'u1','VEC4',34962,True)},'indices':acc(tr.ravel().astype('<u2'),'u2','SCALAR',34963),'material':m})
print('triangles',tot);NODE=('Wang_Skin','NightGuard_OnDuty','Wang_Hair','Wang_Eyes');J['meshes']=[{'name':n,'primitives':[p]} for n,p in zip(NODE,prims)]
for n in names:
    d={'name':n,'translation':[round(float(v),6) for v in local[n]]}
    if n in rot:d['rotation']=[round(float(v),6) for v in euler(*rot[n])]
    ch=[names.index(c) for c in names if up[c]==n];
    if ch:d['children']=ch
    J['nodes'].append(d)
ib=np.zeros((len(names),4,4),'f4')
for i,n in enumerate(names):m=np.eye(4);m[:3,:3]=B[n].T;m[:3,3]=-B[n].T@pos[n];ib[i]=m.T
J['skins']=[{'joints':list(range(len(names))),'skeleton':names.index('Hips'),'inverseBindMatrices':acc(ib.reshape(-1,16),'f4','MAT4')}];J['nodes']+=[{'name':n,'mesh':k,'skin':0} for k,n in enumerate(NODE)];J['scenes'][0]['nodes']=[names.index('Hips')]+list(range(len(names),len(names)+4))
# ---- the clips he already has
b=open(OLD,'rb').read();n=struct.unpack('<I',b[12:16])[0];o=json.loads(b[20:20+n]);ob=b[28+n:]
def get(i):
    a=o['accessors'][i];v=o['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];return np.frombuffer(ob,'<f4',a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c).copy()
def turn(q):x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def reached(pose,shift,tip):
    r,t=np.eye(3),np.zeros(3)
    chain=['Hips','Spine','ArmL','ElbowL','WristL','Digit1L']
    for n in chain:
        l=local[n]+(shift if n=='ArmL' else 0);t=t+r@l;q=pose.get(n);r=r@(turn(q) if q is not None else turn(euler(*rot[n])) if n in rot else np.eye(3))
        if n=='Spine':spine=r
    return t+r@tip,spine
for a in o['animations']:
    fix=None
    if a['name']=='DeskCall':
        pose={};shift=np.zeros(3)
        for c in a['channels']:
            v=get(a['samplers'][c['sampler']]['output'])[-1];nm=o['nodes'][c['target']['node']]['name']
            if c['target']['path']=='rotation':pose[nm]=v
            else:base=get(a['samplers'][c['sampler']]['output']);shift=base[-1]-base[0]
        tip,sp=reached(pose,shift,np.array([0,-.04,0]));fix=sp.T@(np.array([.477,1.295,1.057])-tip);print('receiver off by',np.linalg.norm(fix).round(3),fix.round(3))
    ch=[];sm=[]
    def add(node,path,t,v):sm.append({'input':acc(t.astype('<f4'),'f4','SCALAR',None,False,True),'output':acc(v.astype('<f4'),'f4','VEC4' if path=='rotation' else 'VEC3'),'interpolation':'LINEAR'});ch.append({'sampler':len(sm)-1,'target':{'node':names.index(node),'path':path}})
    for c in a['channels']:
        s=a['samplers'][c['sampler']];nm=o['nodes'][c['target']['node']]['name'];path=c['target']['path'];t=get(s['input'])[:,0];v=get(s['output'])
        if nm.startswith('Lid'):
            k=np.abs(v-v[0]).max(1);k=k/max(1e-6,k.max())
            for node,ang in((nm,.75),(nm.replace('Lid','LidLow'),-.75)):add(node,'rotation',t,np.stack([np.sin(k*ang/2),k*0,k*0,np.cos(k*ang/2)],1))
        elif path=='translation':d=v-v[0];k=np.linalg.norm(d,axis=1);k=k/k.max();add(nm,'translation',t,d+local[nm]+(k[:,None]*fix if fix is not None else 0))
        else:add(nm,path,t,v)
    J['animations'].append({'name':a['name'],'channels':ch,'samplers':sm})
while len(bin_)%4:bin_.append(0)
J['buffers']=[{'byteLength':len(bin_)}];js=json.dumps(J,separators=(',',':')).encode();js+=b' '*((-len(js))%4);out=struct.pack('<III',0x46546c67,2,28+len(js)+len(bin_))+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(bin_),0x4e4942)+bytes(bin_);open(dst,'wb').write(out);print('file',len(out)//1024,'kB, geometry',(len(bin_)-sum(J['bufferViews'][i['bufferView']]['byteLength'] for i in J['images']))//1024,'kB')
