# A person's file, as small as it looks the same: pictures as WebP, points on the grid they were written on
# (1/8192 m) and directions as bytes, both exactly as before, and everything of the mesh packed with
# EXT_meshopt_compression, the published format whose decoder comes with three.js and is in the game for the
# trees outside. slim.py <in.glb> <out.glb>   art/ModelUnits.js puts the points back into metres (extras: span).
# The furniture and the rooms' models go the same way; what is wider than four metres gets a grid twice as wide (1/4096 m), and so on.
import io,json,struct,sys,numpy as np
from PIL import Image
KIND={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def packed(rows):
    """ATTRIBUTES: every byte of an element by itself, as the step from the element before, sixteen at a time in 0, 2, 4 or 8 bits."""
    x=np.frombuffer(rows.tobytes(),'u1').reshape(len(rows),-1);stride=x.shape[1];assert stride%4==0 and stride<=256
    out=bytearray([0xa0]);size=min(8192//stride&~15,256);step=np.diff(x.astype('i2'),axis=0,prepend=x[:1].astype('i2')).astype('i1').astype('i2');zig=((step<<1)^(step>>7)).astype('u1')
    for at in range(0,len(x),size):
        block=zig[at:at+size];groups=-(-len(block)//16);full=np.zeros((groups*16,stride),'u1');full[:len(block)]=block
        for k in range(stride):
            head=bytearray(-(-groups//4));body=bytearray()
            for g in range(groups):
                v=full[g*16:g*16+16,k];big2=int((v>=3).sum());big4=int((v>=15).sum());cost=[0 if not v.any() else 99,4+big2,8+big4,16];mode=int(np.argmin(cost));head[g//4]|=mode<<(g%4*2)
                if mode==3:body+=v.tobytes()
                elif mode:
                    bits=mode*2;top=(1<<bits)-1;low=np.minimum(v,top)
                    for i in range(0,16,8//bits):
                        b=0
                        for q in low[i:i+8//bits]:b=b<<bits|int(q)
                        body.append(b)
                    body+=v[v>=top].tobytes()
            out+=head+body
    return bytes(out+bytes(max(0,32-stride))+x[0].tobytes())
def sequence(index):
    """INDICES: steps from one of the two corners used last."""
    out=bytearray([0xd1]);last=[0,0];now=0
    for i in index.tolist():
        if abs(i-last[now])>=30:now^=1
        d=i-last[now];last[now]=i;v=((d<<1)^(d>>31))<<1|now;v&=0xffffffff
        while v>127:out.append(v&127|128);v>>=7
        out.append(v)
    return bytes(out+bytes(4))
def slim(src,quality=80):
    n=struct.unpack('<I',src[12:16])[0];g=json.loads(src[20:20+n]);data=src[20+n+8:];views=g['bufferViews'];out=bytearray();new=[];loose=0
    def lay(b):
        while len(out)%4:out.append(0)
        at=len(out);out.extend(b);return at
    def put(b,**more):new.append({'buffer':0,'byteOffset':lay(b),'byteLength':len(b),**more});return len(new)-1
    def squeeze(rows,mode,**more): # stands in a buffer that is only there once it has been unpacked
        nonlocal loose
        stride=rows.dtype.itemsize*(rows.shape[1] if rows.ndim>1 else 1);b=packed(rows) if mode=='ATTRIBUTES' else sequence(rows);at=lay(b);long=stride*len(rows)
        new.append({'buffer':1,'byteOffset':loose,'byteLength':long,**({'byteStride':stride} if mode=='ATTRIBUTES' else {}),**more,'extensions':{'EXT_meshopt_compression':{'buffer':0,'byteOffset':at,'byteLength':len(b),'byteStride':stride,'count':len(rows),'mode':mode}}})
        loose+=long+(-long)%4;return len(new)-1
    def read(a):
        v=views[a['bufferView']];k=N[a['type']];d=np.dtype(KIND[a['componentType']]);at=v.get('byteOffset',0)+a.get('byteOffset',0);step=v.get('byteStride',d.itemsize*k)
        if step==d.itemsize*k:return np.frombuffer(data,d,a['count']*k,at).reshape(-1,k)
        return np.stack([np.frombuffer(data,d,k,at+i*step) for i in range(a['count'])])
    use={};wide=max(np.abs(read(g['accessors'][q['attributes']['POSITION']])).max() for m in g['meshes'] for q in m['primitives']);grid=8192
    while wide*grid>=32767:grid//=2
    for m in g['meshes']:
        assert not any(q.get('targets') for q in m['primitives']);m['extras']={**m.get('extras',{}),'span':32767/grid}
        for q in m['primitives']:
            use[q['indices']]='index'
            for name,i in q['attributes'].items():use[i]=name
    for i,a in enumerate(g['accessors']):
        x=read(a);what=use.get(i);a.pop('byteOffset',None)
        if what=='index':a['bufferView']=squeeze(x[:,0].astype('<u2') if a['componentType']==5123 else x[:,0],'INDICES',target=34963)
        elif what=='POSITION':
            q=np.round(x*grid);assert np.abs(q/grid-x).max()<=.51/grid and np.abs(q).max()<32767;w=np.zeros((len(x),4),'<i2');w[:,:3]=q
            a.update(componentType=5122,normalized=True,min=w[:,:3].min(0).tolist(),max=w[:,:3].max(0).tolist());a['bufferView']=squeeze(w,'ATTRIBUTES',target=34962)
        elif what=='NORMAL':
            w=np.zeros((len(x),4),'i1');w[:,:3]=np.round(x/np.maximum(np.linalg.norm(x,axis=1,keepdims=True),1e-9)*127);a.update(componentType=5120,normalized=True);a.pop('min',None);a.pop('max',None);a['bufferView']=squeeze(w,'ATTRIBUTES',target=34962)
        elif what:
            spare=-(x.shape[1]*x.itemsize)%4//x.itemsize # every element begins on a multiple of four bytes
            a['bufferView']=squeeze(np.pad(x,((0,0),(0,spare))) if spare else x,'ATTRIBUTES',target=34962)
        else:a['bufferView']=put(x.tobytes())
    for im in g.get('images',[]):
        v=views[im['bufferView']];b=bytes(data[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])
        if im['mimeType']!='image/webp':
            p=Image.open(io.BytesIO(b));clear=p.mode in('RGBA','LA','PA') or 'transparency' in p.info;f=io.BytesIO();p.convert('RGBA' if clear else 'RGB').save(f,'WEBP',quality=quality,method=6,alpha_quality=90)
            if len(f.getvalue())<len(b):b=f.getvalue();im['mimeType']='image/webp'
        im['bufferView']=put(b)
    for t in g.get('textures',[]):
        s=t.get('source')
        if s is not None and g['images'][s]['mimeType']=='image/webp':t['extensions']={'EXT_texture_webp':{'source':s}};del t['source']
    ours=['EXT_meshopt_compression','EXT_texture_webp','KHR_mesh_quantization']
    for k in ('extensionsUsed','extensionsRequired'):g[k]=ours+[e for e in g.get(k,[]) if e not in ours]
    while len(out)%4:out.append(0)
    g['bufferViews']=new;g['buffers']=[{'byteLength':len(out)},{'byteLength':loose,'extensions':{'EXT_meshopt_compression':{'fallback':True}}}]
    t=json.dumps(g,ensure_ascii=False,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
    return struct.pack('<III',0x46546C67,2,20+len(t)+8+len(out))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(out),0x004E4942)+bytes(out)
if __name__=='__main__':
    b=open(sys.argv[1],'rb').read();s=slim(b);open(sys.argv[2],'wb').write(s);print(sys.argv[1].split('/')[-1],len(b),'->',len(s))
