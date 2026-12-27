# How she stands: five ways of keeping still. Nobody ever sees her move: the light goes, and when it is back she
# stands nearer, and otherwise. Only what shows of her is ever made: the head (child_build.py), the front of the neck,
# forearms and hands, shins and feet. Under the gown there is a tailor's dummy of round bars, for the cloth to hang on,
# and it is not written out either.
from child_face import *
from skeleton import skeleton
W,q,C0,tag,ids,Y,seen,wt,fl=fit_child();P0=shape(W);V0=metres(P0,fl);H=V0[:BODY,2].max();CHIN=V0[MV['chin'][0]].copy()
names,JN,Wt,hand,J=skeleton(P0,V0,fl);AT={n:np.array(v,float) for n,(p,v) in JN.items()};UP={n:p for n,(p,v) in JN.items()}
BIG=1.10 # the data's child is twelve; at seven the head is larger for the rest of her
part_of=lambda *k:Wt[:,[names.index(n) for n in names if n.startswith(k)]].sum(1)
FOREARM=part_of('Elbow','Wrist','Digit','Thumb');SHIN=part_of('Knee','Foot');along=np.max([np.where(part_of('Arm'+s,'Elbow'+s)>.6,(V0-AT['Arm'+s])@(AT['Elbow'+s]-AT['Arm'+s])/np.linalg.norm(AT['Elbow'+s]-AT['Arm'+s])**2,0) for s in 'LR'],0)
# no more of the neck than lies open in the neckline, and a finger's breadth of it under the cloth
_n=AT['Neck'];NECK=((V0[:,0]/.100)**2+((V0[:,1]-_n[1]+.014)/.092)**2<1)&(V0[:,2]>_n[2]-.092)&(V0[:,2]<CHIN[2]+.004)&(FOREARM<.01)&((V0[:,2]>_n[2]-.052)|(np.abs(V0[:,0])<.058))
SHOWN=((FOREARM>.5)|(along>.34)|((SHIN>.5)&(V0[:,2]<AT['KneeL'][2]))|NECK)&(np.arange(len(V0))<BODY)
# The head is one piece, and so is what is directly under the jaw: from there the neck gives, down to the collar bones.
k_=np.clip((V0[:,2]-(CHIN[2]-.050))/.040,0,1);k_=k_*k_*(3-2*k_)*NECK;Wt=np.clip(Wt,0,None);Wt/=Wt.sum(1)[:,None]+1e-12
V0=V0+(V0-AT['Head'])*(k_*(BIG-1))[:,None];top=np.zeros(len(names));top[names.index('Head')]=1;Wt=Wt*(1-k_)[:,None]+top*k_[:,None]
def R(x=0,y=0,z=0):
    """Degrees about the room's own axes: x nods, y tips to a side, z turns. x first."""
    a,b,c=np.radians([x,y,z]);X=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]);Y_=np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]]);Z=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]]);return Z@Y_@X
def about(axis,deg):return rot(np.asarray(axis,float)/np.linalg.norm(axis)*math.radians(deg))
def quat(a):
    from mathutils import Matrix
    return Matrix(np.asarray(a).tolist()).to_quaternion()
def between(a,b,t):return np.array(quat(a).slerp(quat(b),t).to_matrix())
unit=lambda v:np.asarray(v,float)/np.linalg.norm(v);way=lambda a,b:unit(AT[b]-AT[a]);UPPER={s:way('Arm'+s,'Elbow'+s) for s in 'LR'};FORE={s:way('Elbow'+s,'Wrist'+s) for s in 'LR'};PALM={}
for s_ in 'LR':
    d_,l_=hand[s_];t_=way(f'Digit1{s_}',f'Digit1{s_}c');PALM[s_]=unit(np.cross(d_,l_)*np.sign((t_-d_*(t_@d_))@np.cross(d_,l_))) # her fingers are a little closed: that is the side of the palm
def frame(a,b):a=unit(a);b=np.asarray(b,float);b=unit(b-a*(a@b));return np.stack([a,b,np.cross(a,b)],1)
def arm(s,up,fore,to,palm):
    """Where upper arm, forearm and hand point, and where the palm looks: in the room, for her left arm; the right one is its mirror image."""
    g=np.array([1 if s=='L' else -1,1,1.]);up,fore,to,palm=(unit(np.asarray(v,float)*g) for v in(up,fore,to,palm));U=frame(up,fore)@frame(UPPER[s],FORE[s]).T;E_=frame(fore,-up)@frame(FORE[s],-UPPER[s]).T
    p=E_@PALM[s];f=lambda v:v-fore*(v@fore);a=math.atan2(np.cross(f(p),f(palm))@fore,f(p)@f(palm));return {'Arm'+s:('room',U),'Elbow'+s:('room',about(fore,math.degrees(a)*.6)@E_),'Wrist'+s:('room',frame(to,palm)@frame(hand[s][0],PALM[s]).T)}
def fingers(s,curl,spread=0):
    """Degrees for every joint; more is more closed."""
    d,l=hand[s];o={}
    for k in range(4):
        o[f'Digit{k}{s}']=about(np.cross(d,PALM[s]),curl*(.8+.16*k))@about(PALM[s],spread*(1.5-k)*(1 if np.cross(PALM[s],d)@l<0 else -1))
        for x in 'bc':o[f'Digit{k}{s}{x}']=about(np.cross(d,PALM[s]),curl*(1+.12*k))
    return o
def leg(s,fwd,out,knee,foot,turn=0):g=1 if s=='L' else -1;return {'Leg'+s:R(-fwd,-g*out,g*turn),'Knee'+s:R(knee,0,0),'Foot'+s:R(foot,0,0)}
POSES=dict(
    # at the end of the hall: arms hanging, toes a little inwards, the head on one side
    still={'Spine':R(3,0,0),'Neck':R(6,3,0),'Head':R(1,13,0),**arm('L',(.17,.02,-1),(.05,-.14,-1),(.01,-.20,-1),(-1,-.10,0)),**arm('R',(.15,.05,-1),(.06,-.10,-1),(.02,-.14,-1),(-1,.10,0)),**fingers('L',15),**fingers('R',18),**leg('L',2,-3,3,1,-9),**leg('R',1,-4,2,1,-11)},
    # caught in the middle of a step
    step={'Hips':R(5,0,4),'Spine':R(5,0,-6),'Neck':R(4,-3,0),'Head':R(-4,-10,3),**arm('L',(.16,.26,-1),(.12,.02,-1),(.08,-.08,-1),(-1,0,0)),**arm('R',(.24,-.44,-.88),(.05,-.88,-.42),(-.02,-.96,-.20),(-.42,-.30,-.90)),**fingers('L',16),**fingers('R',2,3),**leg('L',24,-1,16,-8,-3),**leg('R',-16,-2,24,18,-4)},
    # both arms up: she wants to be lifted
    reach={'Hips':R(2,0,0),'Spine':R(-4,0,0),'Neck':R(-9,0,0),'Head':R(-19,5,0),**arm('L',(.34,-.82,.40),(.04,-.80,.62),(.05,-.70,.74),(-.72,-.52,.40)),**arm('R',(.30,-.84,.46),(.02,-.78,.68),(.08,-.72,.72),(-.70,-.50,.44)),**fingers('L',-2,5),**fingers('R',3,4),**leg('L',2,-1,2,26,-2),**leg('R',3,-1,4,28,-3)},
    # and is: her arms round the neck of whoever holds her, her face before his
    held={'Hips':R(4,0,0),'Spine':R(4,0,3),'Neck':R(2,0,0),'Head':R(-8,7,-2),**arm('L',(.42,-.90,.10),(-.10,-.97,.22),(-.42,-.88,.10),(-.86,.45,-.10)),**arm('R',(.40,-.92,.02),(-.06,-.98,.16),(-.36,-.92,.06),(-.90,.38,-.10)),**fingers('L',12,3),**fingers('R',16,2),**leg('L',16,4,28,24,-2),**leg('R',10,3,34,30,-3)},
    # from far off, one hand up
    wave={'Spine':R(0,-2,0),'Neck':R(1,-3,0),'Head':R(-2,-9,0),**arm('L',(.30,.03,-1),(.20,-.10,-1),(.12,-.16,-1),(-1,-.10,0)),**arm('R',(.80,-.20,-.42),(.20,-.24,.95),(.06,-.12,1),(-.12,-1,.05)),**fingers('L',15),**fingers('R',0,5),**leg('L',2,-2,3,1,-6),**leg('R',1,-3,2,1,-8)})
def pose(P,t=1.):
    """Every joint's turn and place, t of the way from standing as the model does."""
    G={};at={};E=np.eye(3)
    if any(isinstance(v,tuple) for v in P.values()): # what was said of the room, said of the joint before
        P=dict(P);W_={}
        for n in names:l=P.get(n,E);up=W_[UP[n]] if UP[n] else E;P[n]=l=up.T@l[1] if isinstance(l,tuple) else l;W_[n]=up@l
    for n in names:
        l=P.get(n);l=E if l is None else l if t>=1 else between(E,l,t);p=UP[n]
        if p is None:G[n]=l;at[n]=AT[n]
        else:G[n]=G[p]@l;at[n]=at[p]+G[p]@(AT[n]-AT[p])
    return G,at
def bend(V,w,G,at):
    o=np.zeros((len(V),3))
    for i,n in enumerate(names):
        m=w[:,i]>1e-5
        if m.any():o[m]+=w[m,i][:,None]*((V[m]-AT[n])@G[n].T+at[n])
    return o
FEET=(SHIN>.5)&(V0[:,2]<.06)&(np.arange(len(V0))<BODY)
def stands(P):
    """How far the whole of her goes up or down so that she stands on the floor."""
    G,at=pose(P);return -bend(V0[FEET],Wt[FEET],G,at)[:,2].min()
# The dummy: bars with round ends, (joint they go with, from, to, how thick, flatter from front to back by).
A_=AT;mid=lambda a,b,t=.5:A_[a]*(1-t)+A_[b]*t
BARS=[('Spine',A_['ArmL']*[.62,1,1]+[0,.004,-.012],A_['ArmR']*[.62,1,1]+[0,.004,-.012],.052,1.),('Spine',A_['Spine']+[0,0,.02],A_['Neck']+[0,.004,-.075],.086,.80),('Hips',np.array([.045,-.012,A_['LegL'][2]+.015]),np.array([-.045,-.012,A_['LegL'][2]+.015]),.080,.90),('Neck',A_['Neck']+[0,.008,-.01],A_['Head']+[0,.012,-.01],.036,1.)]
for s_ in 'LR':BARS+=[('Wrist'+s_,A_['Wrist'+s_],A_[f'Digit1{s_}'],.028,1.),('Arm'+s_,A_['Arm'+s_],A_['Elbow'+s_],.034,1.),('Elbow'+s_,A_['Elbow'+s_],A_['Wrist'+s_],.026,1.),('Leg'+s_,A_['Leg'+s_]+[0,-.0,-.02],A_['Knee'+s_],.052,1.),('Knee'+s_,A_['Knee'+s_],A_['Foot'+s_],.038,1.)]
def bar(a,b,r,flat,n=20,m=6):
    """A round bar as points and faces."""
    d=b-a;l=np.linalg.norm(d);d/=l;u=np.cross(d,[0,1,0]);u/=np.linalg.norm(u);w=np.cross(d,u);V=[a-d*r];ring=[(-math.sin(t)*r,math.cos(t)*r) for t in np.linspace(math.pi/2*.82,0,m)]+[(l+math.sin(t)*r,math.cos(t)*r) for t in np.linspace(0,math.pi/2*.82,m)]
    for h,c in ring:V+=[a+d*h+(u*math.cos(k)+w*math.sin(k))*c for k in np.linspace(0,2*math.pi,n,endpoint=False)]
    V.append(b+d*r);F=[(0,1+(i+1)%n,1+i) for i in range(n)]
    for j in range(len(ring)-1):F+=[(1+j*n+i,1+j*n+(i+1)%n,1+(j+1)*n+(i+1)%n,1+(j+1)*n+i) for i in range(n)]
    e=1+(len(ring)-1)*n;F+=[(len(V)-1,e+i,e+(i+1)%n) for i in range(n)];V=np.array(V);c=(a+b)/2;V[:,1]=c[1]+(V[:,1]-c[1])*flat;return V,F
