# WORK/<id>.pkl and its pictures -> a glTF file for the game: person_export.py <id> <out.glb>
import pickle,sys,numpy as np
from PIL import Image
from pack import A,OUT
from people import P
from glb import write
ID,dst=sys.argv[1:3];W=pickle.load(open(OUT+ID+'.pkl','rb'))
op=lambda n,s,m='RGB':Image.open(OUT+ID+'-'+n if n[0]!='/' else n).convert(m).resize((s,s),Image.LANCZOS)
def materials(picture):
    M=[];hair=op('hair.png',640,'RGBA');solid=np.asarray(hair)[...,3].min()>250
    for k in W['parts']:
        m={'name':'Person_'+k.capitalize(),'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':1}};p=m['pbrMetallicRoughness'];M.append(m)
        if k=='skin':p|={'baseColorTexture':picture(op('skin.png',1024 if 'photo' in P[ID] else 2048),76),'roughnessFactor':.60}
        if k=='cloth':p|={'baseColorTexture':picture(op('suit.png',1024),80),'metallicRoughnessTexture':picture(op('suit_r.png',256),84),'metallicFactor':1}
        if k=='coat':p|={'baseColorTexture':picture(op('coat.png',512),82),'roughnessFactor':.90}
        if k=='hair':
            p|={'baseColorTexture':picture(hair.convert('RGB'),76) if solid else picture(hair,32,True),'roughnessFactor':.70}
            if not solid:m|={'alphaMode':'MASK','alphaCutoff':.42,'doubleSided':True}
        if k=='eyes':p|={'baseColorTexture':picture(Image.fromarray((np.asarray(op(A+'textures/eyes_darkbrown.png',256,'RGBA'))*[.80,.77,.72,1]).astype('u1'),'RGBA'),64,True),'roughnessFactor':.30};m|={'alphaMode':'MASK','alphaCutoff':.5}
    return M
write(W,dst,tuple('Person_'+k.capitalize() for k in W['parts']),materials)
from slim import slim
b=open(dst,'rb').read();open(dst,'wb').write(slim(b))
