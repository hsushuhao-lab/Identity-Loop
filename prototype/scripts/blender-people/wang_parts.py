# Wang as separate parts, in metres, bind pose: skin, suit (with everything sewn to it), hair, eyes.
from wang_shape import *
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
import bmesh
P0=shape(wang());fl=floor_of(P0);V0=metres(P0,fl);H=V0[:BODY,2].max();J=lambda n,e='head':joint(P0,n+'____'+e,fl)
suit_file=next(x for x in CAT['outfits'] if x['id']=='male_casualsuit01')['file'];SV,sm,sa=fit(suit_file,P0);SV=metres(SV,fl)
sizes=sa['faceSizes'].astype(int);start=np.concatenate([[0],np.cumsum(sizes)])[:-1];SF=[[int(v) for v in sa['faceVerts'][s:s+k]] for s,k in zip(start,sizes)];SU=[[int(v) for v in sa['faceUVs'][s:s+k]] for s,k in zip(start,sizes)];SUV=sa['uvs'].reshape(-1,2)
# pieces of cloth: joined where they share vertices
par=list(range(len(SV)))
def root(a):
    while par[a]!=a:par[a]=par[par[a]];a=par[a]
    return a
for f in SF:
    for v in f[1:]:par[root(v)]=root(f[0])
piece={}
for i,f in enumerate(SF):piece.setdefault(root(f[0]),[]).append(i)
info=[]
for r,fs in piece.items():
    vs=sorted({v for i in fs for v in SF[i]});q=SV[vs];info.append((r,len(fs),q.min(0).round(2).tolist(),q.max(0).round(2).tolist()))
info.sort(key=lambda a:-a[1])
