# The child's skin: the painting laid over the head from the place it was seen from, its hanging hair and its lamp
# taken away, and the colour gone out of it. One sheet, wrapped round the head, most of it for the front.
from child_face import *
from scipy.ndimage import grey_closing,binary_dilation,gaussian_filter,distance_transform_edt
SHEET=1024;SPAN_Z=(-.250,-.022);TOP=.78 # metres under the crown: what the sheet holds of her, up to TOP; over it teeth and eyes
def wrap(V,H,axis):
    """Where on the sheet a point of the head lies."""
    a=np.arctan2(V[:,0],-(V[:,1]-axis));g=np.sign(a)*np.where(abs(a)<1.4,abs(a)/1.4*.80,.80+(abs(a)-1.4)/(math.pi-1.4)*.20);return np.stack([.5+.495*g,.002+(TOP-.006)*np.clip((V[:,2]-H-SPAN_Z[0])/(SPAN_Z[1]-SPAN_Z[0]),0,1)],1)
CLEAN=[(209,416),(172,404),(143,384),(119,354),(100,326),(85,292),(80,250),(90,215),(93,190),(92,160),(104,140),(122,122),(146,96),(178,62),(204,32),(226,14),(243,12),(262,30),(284,62),(300,96),(314,128),(319,170),(326,220),(338,262),(342,300),(312,350),(282,382),(250,404)]
def polygon(size,pts,blur):
    k=2;m=Image.new('L',(size[0]*k//3,size[1]*k//3),0);ImageDraw.Draw(m).polygon([((x+ROOM)*k,y*k) for x,y in pts],fill=255);return np.asarray(m.resize(size,Image.BILINEAR).filter(ImageFilter.GaussianBlur(blur*3))).astype(float)/255
def painted(V,q,C0,ids,seen):
    """Skin without strands and without the lamp; how far it is to be believed; and the way from the head to the picture."""
    I=level();img=np.asarray(I).astype(float)/255;S=I.size;lin=np.log(np.maximum(img,.012));lum=lin.mean(2)
    eye=lambda o,pad:[(o[0][0]-pad*1.3,o[0][1]),(o[1][0],o[1][1]-pad),(o[2][0],o[2][1]-pad),(o[3][0],o[3][1]-pad),(o[4][0]+pad*1.3,o[4][1]),(o[5][0],o[5][1]+pad),(o[6][0],o[6][1]+pad)]
    E1=[(100,163),(113,144),(130,139),(148,146),(162,166),(146,168),(116,166)];E2=[(240,167),(258,143),(275,136),(292,140),(306,157),(292,165),(258,168)]
    open_=polygon(S,[(110,281),(135,292),(163,297.5),(206,301),(250,295.5),(278,289),(303,279),(278,304),(250,323),(206,333),(163,323.5),(135,303)],.7);holes=np.maximum.reduce([polygon(S,eye(E1,0),.8),polygon(S,eye(E2,0),.8),open_]);clean=polygon(S,CLEAN,3)
    keep=np.maximum.reduce([polygon(S,eye(E1,11),2),polygon(S,eye(E2,11),2),polygon(S,[(100,272),(206,276),(312,270),(290,330),(206,362),(120,330)],2),polygon(S,[(158,238),(206,268),(256,238),(256,262),(206,272),(156,262)],2),polygon(S,[(222,112),(240,96),(275,92),(312,104),(312,120),(270,114)],2),polygon(S,[(104,118),(118,98),(150,94),(166,106),(160,118),(130,112)],2)])
    dark=grey_closing(gaussian_filter(lum,1.),size=(25,25))-gaussian_filter(lum,1.);bright=gaussian_filter(lum,1.)-(-grey_closing(-gaussian_filter(lum,1.),size=(17,17)))
    tear=polygon(S,[(296,176),(308,176),(310,215),(302,244),(286,244),(292,215)],1)>.4
    strand=((dark>.16)&(keep<.5))|((dark>.42)&(keep>=.5)&(polygon(S,eye(E1,9),1)<.5)&(polygon(S,eye(E2,9),1)<.5)&(open_<.05)&(polygon(S,[(164,240),(206,262),(250,240),(252,262),(206,270),(162,262)],1)<.3))|tear|((bright>.30)&(keep<.5));strand=binary_dilation(strand,iterations=3)&(clean>.02);ok=(clean>.55)&~strand&(holes<.15)
    fill=blurfit(lin,ok.astype(float),5.);wide=blurfit(lin,ok.astype(float),14.);soft=np.clip(gaussian_filter(ok.astype(float),5)*3,0,1)[...,None];fill=fill*soft+wide*(1-soft);a=gaussian_filter(strand.astype(float),1.2)[...,None];lin=lin*(1-a)+fill*a
    lo=blurfit(lin,((clean>.5)&(holes<.15)).astype(float),46.);det=lin-lo;w=clean*(1-np.clip(holes*1.2,0,1))
    nose_=polygon(S,[(174,257),(181,250),(191,251),(196,258),(186,261)],1.6)+polygon(S,[(218,258),(224,250),(234,249),(240,255),(230,260)],1.6);det=np.where(((nose_>.02)|(polygon(S,[(166,244),(206,262),(248,243),(250,262),(206,272),(164,262)],1)>.5))[...,None],blurfit(det,((nose_<.02)&ok).astype(float),4.),det)-nose_[...,None]*1.5
    slit=np.maximum(np.maximum(polygon(S,eye(E1,0),.8),polygon(S,eye(E2,0),.8)),polygon(S,[(132,293),(163,297.5),(206,301),(250,295.5),(281,290),(272,307),(250,323),(206,333),(163,323.5),(142,309)],1.4));return det,lo,w,holes,slit,I
def bil(a,px):
    x=np.clip((px[:,0]+ROOM)*3-.5,0,a.shape[1]-1.001);y=np.clip(px[:,1]*3-.5,0,a.shape[0]-1.001);i=x.astype(int);j=y.astype(int);u=(x-i)[:,None];v=(y-j)[:,None];a=a.reshape(a.shape[0],a.shape[1],-1);return a[j,i]*(1-u)*(1-v)+a[j,i+1]*u*(1-v)+a[j+1,i]*(1-u)*v+a[j+1,i+1]*u*v
def bender(V,q,C0,ids,seen):
    """From where the head's own marks lie to where the painting has them."""
    p=project(V[ids],q,C0)[0];far=np.array([(206,20),(120,50),(290,50),(206,-40),(60,-30),(350,-30),(20,120),(395,120),(20,300),(395,300),(110,450),(300,450),(206,470)],float);side=np.array([(x,y) for y,l,r in SIDES for x in(l,r)],float)
    half=np.array([MID+(1 if i%2 else -1)*(SIDES[i//2][2]-SIDES[i//2][1])/2 for i in range(len(side))]);a=child(np.c_[half,side[:,1]]);return tps(np.r_[p,child(far),a],np.r_[seen,far,side],18.)
TONE=np.array([.74,.735,.70]);LIPS=np.array([.500,.375,.355]);HAIR=np.array([.020,.024,.026])
# where skin shows between the hair, on both sides alike
FACE=[(206,430),(150,410),(108,360),(84,310),(74,250),(74,190),(80,140),(98,88),(132,44),(172,16),(206,6)];FACE=FACE+[(2*MID-x,y) for x,y in FACE[1:-1]][::-1]
def skin(V,q,C0,ids,seen,uvq,tri,H,rng,lining,air):
    """The sheet. uvq: corners of the triangles on it, tri: their vertices. lining: what of her is inside the mouth, air: how open to the room every point is, both 0..1."""
    R=SHEET;N=normals(V);pn,has=raster(uvq,np.concatenate([V[tri],N[tri],lining[tri][:,:,None],air[tri][:,:,None]],2),R,.06);yy,xx=np.where(has);p=pn[yy,xx,:3].astype(float);n=pn[yy,xx,3:6].astype(float);within=pn[yy,xx,6:7].astype(float);open_air=pn[yy,xx,7:8].astype(float);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
    det,lo,w,holes,slit,I=painted(V,q,C0,ids,seen);bend=bender(V,q,C0,ids,seen);many=lambda f,a:np.concatenate([f(a[i:i+20000]) for i in range(0,len(a),20000)]);size=I.size
    lip=polygon(size,[(128,290),(163,288),(185,285.5),(206,288.5),(228,285.5),(250,287),(285,288),(272,322),(250,341),(228,350),(206,351),(185,349),(163,338),(142,318)],3.2);shown=polygon(size,FACE,7)
    def look(p,n):
        px=project(p,q,C0)[0];px=many(bend,px);ang=np.clip((-((n@rot(q[:3]).T)@B.T)[:,2]-.08)/.30,0,1);return bil(det,px),bil(lo,px),bil(w,px)[:,0]*ang,px
    calm=np.maximum.reduce([polygon(size,[(x-15,268),(x+15,268),(x+15,300),(x-15,300)],5) for x in(112,302)])[...,None];det=det*(1-calm)+blurfit(det,((holes<.05)&(lip<.05)&(w>.5)).astype(float),7.)*calm*.8
    d1,l1,w1,px=look(p,n);m=np.array([-1,1,1]);d2,l2,w2,_=look(p*m,n*m);w1=np.clip(w1*1.5-.25,0,1);w2=np.clip(w2*1.5-.25,0,1)*(1-w1);L0=np.median(l1[w1>.9],0)
    # The lamp of the painting is left in by a fifth, without its colour.
    light=lambda l:(l-L0).mean(1,keepdims=True)*.20+(l-L0)*.05
    D=(d1+light(l1))*w1[:,None]+(d2*.95+light(l2))*w2[:,None];E_=np.zeros((R,R,3));E_[yy,xx]=D;F_=np.zeros((R,R));F_[yy,xx]=w1+w2
    for s_,part_ in((3.,.9),(9.,.7)):
        k_=gaussian_filter(F_,s_);e_=np.stack([gaussian_filter(E_[...,i],s_) for i in range(3)],2)/(k_[...,None]+1e-3);h_=np.clip(k_*2.2,0,1)*(1-F_)*part_;E_+=e_*h_[...,None];F_=F_+h_
    D=E_[yy,xx];k=bil(lip,px);nose_=np.exp(-(np.abs((px[:,0]-208)/50)**3+np.abs((px[:,1]-208)/50)**3))[:,None];g=D.mean(1,keepdims=True);D=D-g+np.where(g<0,g*(1-.62*nose_)*(1-.45*k),g);g=D.mean(1,keepdims=True);D=g+np.clip((D-g)*.34,-.12*(1-.8*nose_),.16);corner_=sum(np.exp(-(np.hypot(px[:,0]-x_,px[:,1]-y_)/20)**4) for x_,y_ in((110,281),(303,279)))[:,None];D=D*(1-corner_)+np.maximum(D,-.16)*corner_
    # sleepless: the lids and the hollows round the eyes a little darker and redder, no more than a cold child's
    e_=child(np.array([(275.,154),(130,154)]));sy=project(p,q,C0)[0];hollow=sum(np.exp(-(np.abs((sy[:,0]-c[0])/44)**3+np.abs((sy[:,1]-c[1]-6)/25)**3)) for c in(e_*[1,1]))[:,None]
    c=np.log(TONE)+D+hollow*np.log([.80,.70,.72])*.85;lc=np.log(LIPS)+(g-g[k[:,0]>.8].mean())*.62;k=k*.88;c=c*(1-k)+lc*k;c=c+np.log(.30)*np.clip(np.maximum(bil(slit,px)*1.3,within),0,1)
    # under the hair, and behind: black. The neck goes out before it ends.
    f_=many(lambda a:bil(shown,a),np.c_[grown(sy)])[:,0];front=np.clip((-n[:,1]+.35)/.4,0,1);low_=np.clip((V[MV['chin'][0],2]+.016-p[:,2])/.012,0,1);f_=(f_*(1-low_)+np.clip((.058-abs(p[:,0]))/.014,0,1)*low_)*np.clip((-.012-p[:,1])/.02,0,1);jaw=np.clip((V[MV['chin'][0],2]+.046-p[:,2])/.012,0,1);f_=f_*(1-jaw*(1-np.clip((-.056-p[:,1])/.016,0,1)));f_=f_[:,None]
    c=c*(f_)+np.log(HAIR)*(1-f_);under=np.clip((V[MV['chin'][0],2]-.002-p[:,2])/.02,0,1)[:,None];edge=sum(np.exp(-(np.linalg.norm(sy-project(V[[v]],q,C0)[0],axis=1)/9.5)**2) for v in MV['mouth'][:2])[:,None];out_=np.exp(c)*np.clip(open_air*1.25,.06,1)**1.25*(1-.22*edge)*(1-.45*under)
    out=np.zeros((R,R,3));out[yy,xx]=out_;grain=(gaussian_filter(rng.normal(0,1,(R,R)),1.1)*2+gaussian_filter(rng.normal(0,1,(R,R)),5)*6)*.010;out*=np.exp(grain)[...,None]
    return out,has,I
def grown(p):
    """The way back from `child`, for whatever lies on the front of the head."""
    p=np.array(p,float).reshape(-1,2);o=p.copy()
    for _ in range(12):o+=p-child(o)
    return o
def grow(a,has,n=14):
    a=a.copy();has=has.copy()
    for _ in range(n):
        s=np.zeros_like(a);c=np.zeros(has.shape)
        for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):r=np.roll(has,(dy,dx),(0,1));s+=np.roll(a,(dy,dx),(0,1))*r[...,None];c+=r
        m=~has&(c>0);a[m]=s[m]/c[m][:,None];has|=m
    return a
def teeth(P_,V,q,C0,ids,seen,I):
    """The painting's own teeth, for points on a smooth row behind the lips."""
    img=np.asarray(I).astype(float)/255;px=bender(V,q,C0,ids,seen)(project(P_,q,C0)[0]);gap=polygon(I.size,[(112,282),(135,293),(163,298.5),(206,302),(250,296.5),(278,290),(301,281),(277,302),(250,321),(206,331),(163,321),(136,301)],0)>.5
    _,(iy,ix)=distance_transform_edt(~gap,return_indices=True);img=gaussian_filter(img[iy,ix],(.8,.8,0));c=bil(img,px);l=c.mean(1,keepdims=True);far=bil((~gap).astype(float),px)
    k=np.clip((l-.10)/.42,0,1.15)**1.15;return np.array([.70,.675,.61])*k*(.85+.15*c/np.maximum(l,.02)/np.array([1.35,1.0,.60]))*(1-.7*np.clip(far,0,1))
def iris(n,rng):
    """An eye seen from in front, n pixels across: hardly any colour in it, and a great deal of black."""
    y,x=(np.mgrid[0:n,0:n]+.5)/n*2-1;r=np.hypot(x,y);a=np.arctan2(y,x);white=np.array([.62,.60,.55])*(1-.55*np.clip((r-.42)/.5,0,1)**1.5)[...,None]*(1-.38*np.clip(-y+.05,0,1))[...,None];vein=np.zeros((n,n))
    for _ in range(26):
        t=rng.uniform(0,6.28);w=rng.uniform(-.25,.25);R_=np.linspace(.98,rng.uniform(.50,.70),40);T_=t+w*(1-R_)+.02*np.sin(R_*40+t*9);ix=((np.cos(T_)*R_+1)/2*n).astype(int).clip(0,n-1);iy=((np.sin(T_)*R_+1)/2*n).astype(int).clip(0,n-1);vein[iy,ix]=1
    vein=gaussian_filter(vein,.8)[...,None];white=white*(1-vein*.7*np.array([.3,1,1]));RI=.43;f=.5+.5*np.sin(a*46+3*np.sin(a*7));c=np.array([.150,.088,.052])*(.55+.7*f*np.clip((r-.18)/.2,0,1)+.9*np.clip(y,0,1))[...,None]*np.clip((RI+.02-r)/.05,.15,1)[...,None]
    e=np.clip((RI-r)/.022+.5,0,1)[...,None];p=np.clip((.215-r)/.02+.5,0,1)[...,None];return (white*(1-e)+c*e)*(1-p)+.004*p
