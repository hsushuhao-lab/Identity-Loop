# The game's joints inside any body made of the MakeHuman data, and how much of each point belongs to which.
from human import *
def skeleton(P0,V0,fl,coat=False,mask=False):
    J=lambda n,e='head':joint(P0,n+'____'+e,fl);JN={};owner={}
    JN['Hips']=(None,np.array([0,J('foot.L')[1]*.4+J('upperleg01.L')[1]*.6,0]));JN['Spine']=('Hips',np.array([0,J('spine05')[1],J('spine05')[2]+.02]));JN['Neck']=('Spine',J('neck01'));JN['Head']=('Neck',J('head'));JN['Jaw']=('Head',J('jaw'))
    if mask:JN['Mask']=('Head',J('jaw'))
    for s in 'RL':
        for n in('Eye','Lid','LidLow'):JN[n+s]=('Head',J('eye.'+s))
        JN['Arm'+s]=('Spine',J('upperarm01.'+s));JN['Elbow'+s]=('Arm'+s,J('lowerarm01.'+s));JN['Wrist'+s]=('Elbow'+s,J('wrist.'+s))
        for k in range(5):
            n='Thumb'+s if k==0 else f'Digit{k-1}{s}';JN[n]=('Wrist'+s,J(f'finger{k+1}-1.{s}'));JN[n+'b']=(n,J(f'finger{k+1}-2.{s}'));JN[n+'c']=(n+'b',J(f'finger{k+1}-3.{s}'))
            for i,x in enumerate(('','b','c')):owner[f'finger{k+1}-{i+1}.{s}']={n+x:1}
        JN['Leg'+s]=('Hips',J('upperleg01.'+s));JN['Knee'+s]=('Leg'+s,J('lowerleg01.'+s));JN['Foot'+s]=('Knee'+s,J('foot.'+s));h=J('upperleg01.'+s)
        if coat:
            for f,y in(('F',-.09),('B',.09)):JN['Coat'+f+s]=('Hips',np.array([h[0]*.75,h[1]+y,h[2]+.06]))
        owner|={f'eye.{s}':{'Eye'+s:1},f'orbicularis03.{s}':{'Lid'+s:1},f'orbicularis04.{s}':{'LidLow'+s:1},f'shoulder01.{s}':{'Spine':.55,'Arm'+s:.45},f'clavicle.{s}':{'Spine':.92,'Arm'+s:.08},f'upperarm01.{s}':{'Arm'+s:1},f'upperarm02.{s}':{'Arm'+s:1},f'lowerarm01.{s}':{'Elbow'+s:1},f'lowerarm02.{s}':{'Elbow'+s:.72,'Wrist'+s:.28},f'wrist.{s}':{'Wrist'+s:1},f'pelvis.{s}':{'Hips':1},f'upperleg01.{s}':{'Leg'+s:1},f'upperleg02.{s}':{'Leg'+s:1},f'lowerleg01.{s}':{'Knee'+s:1},f'lowerleg02.{s}':{'Knee'+s:1},f'foot.{s}':{'Foot'+s:1}}
    owner|={'root':{'Hips':1},'spine05':{'Hips':.55,'Spine':.45},'spine04':{'Spine':.85,'Hips':.15},'spine03':{'Spine':1},'spine02':{'Spine':1},'spine01':{'Spine':1},'breast.L':{'Spine':1},'breast.R':{'Spine':1},'neck01':{'Neck':.6,'Spine':.4},'neck02':{'Neck':1},'neck03':{'Neck':.6,'Head':.4},'head':{'Head':1},'jaw':{'Jaw':1}}
    names=list(JN);up={b['name']:b['parent'] for b in META['bones']};M=np.zeros((len(META['bones']),len(names)))
    for i,b in enumerate(META['bones']):
        q=b['name']
        while q not in owner:q=up[q]
        for n,w in owner[q].items():M[i,names.index(n)]=w
    W=np.zeros((len(P0),len(names)));wo=BASE['wOff']
    for v in range(len(P0)):
        for i in range(wo[v],wo[v+1]):W[v]+=M[BASE['wBone'][i]]*BASE['wVal'][i]
    W/=W.sum(1)[:,None]+1e-12
    # the lids go as far round the eyeball as a closing eye takes them
    for s,side in(('L','left'),('R','right')):
        i,d=target(f'expression/units/asian/eye-{side}-closure');d=np.stack([d[:,0],-d[:,2],d[:,1]],1)*.1;m=i<BODY;i=i[m];d=d[m];c=J('eye.'+s);r=np.hypot(V0[i,1]-c[1],V0[i,2]-c[2]);w=np.clip(np.linalg.norm(d,axis=1)/(.75*np.maximum(r,.004)),0,1);a,b,h=(names.index(n) for n in('Lid'+s,'LidLow'+s,'Head'))
        W[:BODY,h]+=W[:BODY,a]+W[:BODY,b];W[:BODY,[a,b]]=0
        for v,ww,dz in zip(i,w,d[:,2]):W[v]*=1-ww;W[v,a if dz<0 else b]+=ww
    hand={}
    for s in 'RL':
        d=J('finger3-1.'+s)-J('wrist.'+s);d/=np.linalg.norm(d);l=J('finger5-1.'+s)-J('finger2-1.'+s);l-=d*(l@d);hand[s]=(d,l/np.linalg.norm(l))
    return names,JN,W,hand,J
