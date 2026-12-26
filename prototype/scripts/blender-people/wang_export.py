# wang.pkl + the clips of the first guard -> guard.glb
import pickle,sys,numpy as np
from PIL import Image
from pack import A,OUT
from glb import write
dst,OLD=sys.argv[1:3]
op=lambda n,s,m='RGB':Image.open(OUT+n if n[0]!='/' else n).convert(m).resize((s,s),Image.LANCZOS)
EYE=A+'textures/eyes_darkbrown.png'
materials=lambda picture:[
 {'name':'Wang_Skin','pbrMetallicRoughness':{'baseColorTexture':picture(op('skin.png',2048),78),'roughnessFactor':.60,'metallicFactor':0}},
 {'name':'Wang_Uniform','pbrMetallicRoughness':{'baseColorTexture':picture(op('suit.png',2048),74),'metallicRoughnessTexture':picture(op('suit_r.png',512),80),'roughnessFactor':1,'metallicFactor':1}},
 {'name':'Wang_Hair','alphaMode':'MASK','alphaCutoff':.42,'doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':picture(op('hair.png',768,'RGBA'),40,True),'roughnessFactor':.72,'metallicFactor':0}},
 {'name':'Wang_Eyes','alphaMode':'MASK','alphaCutoff':.5,'pbrMetallicRoughness':{'baseColorTexture':picture(Image.fromarray((np.asarray(op(EYE,256,'RGBA'))*[.80,.77,.72,1]).astype('u1'),'RGBA'),96,True),'roughnessFactor':.30,'metallicFactor':0}}]
write(pickle.load(open(OUT+'wang.pkl','rb')),dst,('Wang_Skin','NightGuard_OnDuty','Wang_Hair','Wang_Eyes'),materials,OLD)
