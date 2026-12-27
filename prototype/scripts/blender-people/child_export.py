# WORK/xiaoman.pkl and its two pictures -> child_export.py <out.glb>. A head, two eyes that turn by themselves, teeth and
# hair, each a mesh of its own under one node; metres, +Y up, looking along +Z, the origin between the eyes.
import json,pickle,struct,sys,io,numpy as np
from PIL import Image
from pack import OUT
from slim import slim
W=pickle.load(open(OUT+'xiaoman.pkl','rb'));dst=sys.argv[1];o=W['origin'];turn=np.array([[1,0,0],[0,0,-1],[0,1,0]],float);bin_=bytearray()
J=dict(asset={'version':'2.0','generator':'Blender 5.3 (MakeHuman CC0 head)'},scene=0,scenes=[{'nodes':[0]}],nodes=[{'name':'Child_Head','children':[]}],meshes=[],materials=[],textures=[],images=[],samplers=[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],accessors=[],bufferViews=[])
def view(b,target=None,stride=None):
    while len(bin_)%4:bin_.append(0)
    v={'buffer':0,'byteOffset':len(bin_),'byteLength':len(b)}|({'target':target} if target else {})|({'byteStride':stride} if stride else {});bin_.extend(b);J['bufferViews'].append(v);return len(J['bufferViews'])-1
def acc(a,ct,typ,target,norm=False,mm=False):
    w=a.dtype.itemsize*(a.shape[1] if a.ndim>1 else 1);d={'bufferView':view(a.tobytes(),target,w if target==34962 else None),'componentType':ct,'count':len(a),'type':typ}|({'normalized':True} if norm else {})
    if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
    J['accessors'].append(d);return len(J['accessors'])-1
def picture(path,mode,q):
    f=io.BytesIO();Image.open(path).convert(mode).save(f,'WEBP',quality=q,method=6,alpha_quality=80);J['images'].append({'bufferView':view(f.getvalue()),'mimeType':'image/webp'});J['textures'].append({'sampler':0,'source':len(J['images'])-1});print(path.split('/')[-1],len(f.getvalue())//1024,'kB');return {'index':len(J['textures'])-1}
sheet=picture(OUT+'xiaoman-sheet.png','RGB',92);lock=picture(OUT+'xiaoman-hair.png','RGBA',88)
KIND=dict(skin=('Child_Skin',.55),teeth=('Child_Teeth',.35),eyeL=('Child_Eyes',.12),eyeR=('Child_Eyes',.12),hair=('Child_Hair',.45));at={}
for name,rough in dict(KIND.values()).items():
    m={'name':name,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':rough,'baseColorTexture':lock if name=='Child_Hair' else sheet}}
    if name=='Child_Hair':m|={'alphaMode':'MASK','alphaCutoff':.4,'doubleSided':True}
    at[name]=len(J['materials']);J['materials'].append(m)
for k,l in W['parts'].items():
    co,no,uv,tr=[],[],[],[];b=0
    for p in l:co.append(p['co']);no.append(p['no']);uv.append(p['uv']);tr.append(p['tri']+b);b+=len(p['co'])
    co,no,uv,tr=map(np.concatenate,(co,no,uv,tr));eye=k.startswith('eye');co=(co-(0 if eye else o))@turn;no=no@turn
    q=np.concatenate([np.round(co*8192),np.round(no*127),np.round(np.clip(uv,0,1)*65535)],1).astype(int);u,inv=np.unique(q,axis=0,return_inverse=True);tr=inv.reshape(-1)[tr];tr=tr[(tr[:,0]!=tr[:,1])&(tr[:,1]!=tr[:,2])&(tr[:,0]!=tr[:,2])]
    first=np.unique(tr.ravel(),return_index=True);w=first[0][np.argsort(first[1])];order=np.full(len(u),-1);order[w]=np.arange(len(w));u=u[w];tr=order[tr];n=u[:,3:6]/127.;n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;t=u[:,6:8].copy();t[:,1]=65535-t[:,1]
    J['meshes'].append({'name':'Child_'+k[0].upper()+k[1:],'primitives':[{'attributes':{'POSITION':acc((u[:,:3]/8192).astype('<f4'),5126,'VEC3',34962,False,True),'NORMAL':acc(n.astype('<f4'),5126,'VEC3',34962),'TEXCOORD_0':acc(t.astype('<u2'),5123,'VEC2',34962,True)},'indices':acc(tr.ravel().astype('<u2'),5123,'SCALAR',34963),'material':at[KIND[k][0]]}]})
    d={'name':'Child_'+k[0].upper()+k[1:],'mesh':len(J['meshes'])-1}
    if eye:d['translation']=[round(float(x),6) for x in (W['eyes']['LR'.index(k[3])]-o)@turn]
    J['nodes'][0]['children'].append(len(J['nodes']));J['nodes'].append(d);print(k,'vertices',len(u),'triangles',len(tr))
while len(bin_)%4:bin_.append(0)
J['buffers']=[{'byteLength':len(bin_)}];js=json.dumps(J,separators=(',',':')).encode();js+=b' '*((-len(js))%4)
raw=struct.pack('<III',0x46546c67,2,28+len(js)+len(bin_))+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(bin_),0x4e4942)+bytes(bin_);b=slim(raw);open(dst,'wb').write(b);print(dst.split('/')[-1],len(raw)//1024,'->',len(b)//1024,'kB')
