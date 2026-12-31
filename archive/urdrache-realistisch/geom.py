# Urdrache: Körper als Distanzfeld modelliert, einzelne Schuppen aufs Netz gelegt -> geo.npz
import numpy as np, math, time, sys
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
rng=np.random.default_rng(7); T=time.time(); H=float(sys.argv[1]) if len(sys.argv)>1 else .035
A=lambda *a:np.array(a,float)
def cr(P,n):  # Catmull-Rom
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); out=[]
    for i in range(1,len(Q)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=Q[i-1:i+3]; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(out+[P[-1]])
class Field:
    def __init__(s,lo,hi,h):
        s.lo=np.array(lo,float); s.h=h; s.ax=[np.arange(a,b,h) for a,b in zip(lo,hi)]; s.d=np.full([len(a) for a in s.ax],.8,np.float32)
    def box(s,lo,hi):
        sl=[]
        for i in range(3):
            a=max(0,int((lo[i]-s.lo[i])/s.h)); b=min(len(s.ax[i]),int((hi[i]-s.lo[i])/s.h)+2)
            if a>=b: return None,None
            sl.append(slice(a,b))
        return tuple(sl),np.meshgrid(*[s.ax[i][sl[i]].astype(np.float32) for i in range(3)],indexing='ij')
    def put(s,sl,e,k):
        d=s.d[sl]
        if k<0: # abziehen
            k=-k; h=np.clip(.5+.5*(d+e)/k,0,1) if 0 else np.clip(.5-.5*(d+e)/k,0,1); s.d[sl]=d*(1-h)+(-e)*h+k*h*(1-h)
        else: h=np.clip(.5+.5*(d-e)/k,0,1); s.d[sl]=d*(1-h)+e*h-k*h*(1-h)
    def cap(s,a,b,ra,rb,k=.2,M=None):
        a,b=np.array(a,float),np.array(b,float)
        if M is not None: a,b=M(a),M(b)
        r=max(ra,rb)+.8; sl,g=s.box(np.minimum(a,b)-r,np.maximum(a,b)+r)
        if sl is None: return
        ab=b-a; t=np.clip(sum((g[i]-a[i])*ab[i] for i in range(3))/max(1e-9,ab@ab),0,1)
        e=np.sqrt(sum((g[i]-a[i]-t*ab[i])**2 for i in range(3)))-(ra+(rb-ra)*t); s.put(sl,e.astype(np.float32),k)
    def ell(s,c,r,k=.2,R=None):
        c=np.array(c,float); r=np.array(r,float); m=r.max()+.8; sl,g=s.box(c-m,c+m)
        if sl is None: return
        q=[g[i]-c[i] for i in range(3)]
        if R is not None: q=[sum(R[j,i]*q[j] for j in range(3)) for i in range(3)]
        n=np.sqrt(sum((q[i]/r[i])**2 for i in range(3))); e=(n-1)*(r.min() if k<0 else 1/np.maximum(1e-6,np.sqrt(sum((q[i]/r[i]**2)**2 for i in range(3)))/np.maximum(n,1e-6)))
        s.put(sl,np.asarray(e,np.float32),k)
    def mesh(s):
        v,f,n,_=marching_cubes(s.d,0,spacing=(s.h,)*3); return v+s.lo,f[:,::-1]
# ---- Wirbelsäule ----
spine=cr([(0,3.3,2.0),(0,2.0,2.45),(0,.6,2.75),(0,-.35,3.15),(0,-.75,3.9),(0,-.62,4.75),(0,-.75,5.45),(-.05,-1.25,5.95)],14)
def srad(u): return np.interp(u,[0,.14,.29,.43,.57,.71,.86,1],[1.0,1.02,1.18,1.18,.88,.66,.56,.52])
tail=cr([(0,2.9,2.0),(.2,4.1,1.5),(1.3,5.0,.9),(3.0,4.5,.55),(4.1,3.0,.42),(4.15,1.3,.36),(3.3,.2,.30),(2.35,-.15,.32)],14)
def trad(u): return .97*(1-u)**1.0+.055
def chain(F,P,rad,k=.2):
    n=len(P)
    for i in range(0,n-1,2): j=min(n-1,i+2); F.cap(P[i],P[j],rad(i/(n-1)),rad(j/(n-1)),k)
def body(F):
    chain(F,spine,srad,.25); chain(F,tail,trad,.2)
    F.ell((0,-.35,2.55),(1.12,1.05,1.25),.35); F.ell((0,.9,2.1),(1.05,1.5,.95),.35)     # Brustkorb, Bauch
    F.ell((0,-1.05,3.1),(.62,.45,.8),.3)
    for q in(-1,1):
        F.ell((q*.55,-1.0,2.75),(.55,.42,.62),.18)                                            # Brustmuskeln
        F.cap((q*1.0,.1,3.25),(q*1.35,.1,2.5),.62,.60,.22); F.cap((q*1.35,.05,2.6),(q*1.62,.42,1.6),.55,.40,.16)
        F.cap((q*1.22,-.42,2.75),(q*1.55,-.05,1.75),.34,.24,.10); F.cap((q*1.45,.55,2.5),(q*1.66,.62,1.65),.32,.28,.10)
        F.cap((q*1.62,.45,1.6),(q*1.68,-.30,.55),.40,.27,.14); F.cap((q*1.75,.1,1.4),(q*1.76,-.25,.8),.26,.2,.1)
        F.cap((q*1.68,-.30,.55),(q*1.70,-.75,.30),.29,.33,.14)
        for i,a in enumerate((-.62,-.2,.2,.62)):
            dx,dy=math.sin(a),-math.cos(a); p0=A(q*1.70+dx*.18,-.72+dy*.05,.30); p1=p0+A(dx*.42,dy*.42,.14); p2=p0+A(dx*.78,dy*.78,-.12)
            F.cap(p0,p1,.17,.155,.07); F.cap(p1,p2,.155,.12,.06)
        F.cap((q*1.70,-.45,.35),(q*1.55,.02,.16),.18,.11,.08)
        F.ell((q*1.05,2.75,1.95),(.80,1.05,1.05),.25); F.cap((q*1.2,2.6,1.9),(q*1.95,1.55,1.25),.75,.46,.2)
        F.cap((q*1.95,1.55,1.25),(q*1.95,2.75,.75),.44,.25,.14); F.cap((q*1.95,2.75,.75),(q*2.05,1.95,.26),.24,.25,.12)
        for a in(-.5,0,.5): p0=A(q*2.05,1.9,.25); F.cap(p0,p0+A(math.sin(a)*.65,-math.cos(a)*.65,-.08),.18,.11,.07)
        F.cap((q*.55,.75,3.35),(q*1.0,.95,3.8),.42,.30,.25)                                   # Flügelansatz
# ---- Kopf ----
hf=A(-.30,-.88,-.24); hf/=np.linalg.norm(hf); hs=np.cross(A(0,0,1),hf); hs/=np.linalg.norm(hs); hu=np.cross(hf,hs)
roll=.10; hs,hu=hs*math.cos(roll)+hu*math.sin(roll),hu*math.cos(roll)-hs*math.sin(roll)
HR=np.stack([hf,hs,hu],1); HC=A(-.14,-1.78,6.12); HS=1.42
hw=lambda p:HC+HR@(np.array(p,float)*HS)
JA=math.radians(30); JH=A(-.22,0,-.22)
def jw(p):
    p=np.array(p,float)-JH; c,s=math.cos(JA),math.sin(JA); return JH+A(p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c)
def head(F):
    c=lambda a,b,ra,rb,k=.08: F.cap(hw(a),hw(b),ra*HS,rb*HS,k)
    e=lambda p,r,k=.1: F.ell(hw(p),np.array(r)*HS,k,HR)
    e((-.02,0,.12),(.60,.46,.42),.2); c((.2,0,.12),(1.05,0,.06),.36,.25,.12); c((1.05,0,.06),(1.62,0,.0),.25,.20,.1)
    e((1.62,0,.03),(.24,.26,.19),.1)
    for q in(-1,1):
        c((.15,q*.36,-.06),(.9,q*.24,-.10),.14,.11); c((.9,q*.24,-.10),(1.66,q*.16,-.10),.11,.10)       # Lefzen
        c((-.34,q*.46,.52),(.14,q*.44,.43),.13,.15,.07); c((.14,q*.44,.43),(.78,q*.24,.235),.15,.085,.06)    # Brauenwulst
        c((.62,q*.36,-.02),(.05,q*.50,.02),.09,.15,.07); c((.05,q*.50,.02),(-.40,q*.50,-.14),.15,.17,.1)    # Jochbein
        c((.75,q*.13,.27),(1.45,q*.12,.17),.07,.08,.06); e((1.64,q*.15,.13),(.13,.09,.09),.05)
    c((.5,0,.36),(1.3,0,.24),.07,.07,.08)
    F.cap(hw((-.35,0,-.05)),spine[-1],.50*HS,.55,.2); F.cap(spine[-1],spine[-8],srad(1),srad(.92),.2); F.cap(spine[-8],spine[-16],srad(.92),srad(.85),.2)
    for q in(-1,1):
        F.ell(hw((.44,q*.42,.19)),np.array((.15,.13,.075))*HS,-.05,HR); F.ell(hw((1.73,q*.17,.14)),np.array((.07,.06,.045))*HS,-.03,HR)
    # Unterkiefer
    j=lambda a,b,ra,rb,k=.07: F.cap(hw(jw(a)),hw(jw(b)),ra*HS,rb*HS,k)
    for q in(-1,1): j((-.28,q*.42,-.22),(.45,q*.32,-.34),.17,.13); j((.45,q*.32,-.34),(1.42,q*.12,-.30),.12,.10)
    j((-.1,0,-.42),(1.35,0,-.38),.20,.12,.1); j((1.40,0,-.36),(1.48,0,-.42),.13,.11)
# ---- Schuppen ----
def normals(v,f):
    a=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); n=np.zeros_like(v)
    for i in range(3): np.add.at(n,f[:,i],a)
    return n/np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True))
line=np.vstack([tail[::-1],spine[6:]]); LT=np.gradient(line,axis=0); LT/=np.linalg.norm(LT,axis=1,keepdims=True)
LS=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))]); LK=cKDTree(line)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lownoise(p,s,seed):
    r=np.random.default_rng(seed); o=np.zeros(len(p))
    for i in range(14): k=r.normal(size=3)*s; o+=np.sin(p@k+r.uniform(0,6.28))
    return o/5.3
def scales(v,f,rfun,amp,ishead):
    n=normals(v,f); _,li=LK.query(v); fw=LT[li]                      # Richtung zum Kopf
    if ishead: 
        L=(v-HC)@HR/HS; fw=np.where((L[:,:1]>-.5),hf,fw)
    r=rfun(v); idx=rng.permutation(len(v))[:min(len(v),90000)]; tr=cKDTree(v[idx]); alive=np.ones(len(idx),bool); seeds=[]
    for a in range(len(idx)):
        if alive[a]: seeds.append(idx[a]); alive[tr.query_ball_point(v[idx[a]],r[idx[a]]*1.25)]=False
    seeds=np.array(seeds); S=v[seeds]; sr=r[seeds]; st=cKDTree(S)
    d,ii=st.query(v,k=3); d=d/1.0; ed=(d[:,1]**2-d[:,0]**2)/(2*np.linalg.norm(S[ii[:,1]]-S[ii[:,0]],axis=1))/sr[ii[:,0]]
    ed3=(d[:,2]**2-d[:,0]**2)/(2*np.linalg.norm(S[ii[:,2]]-S[ii[:,0]],axis=1))/sr[ii[:,0]]; ed=np.minimum(ed,ed3)
    rel=v-S[ii[:,0]]; back=-(rel*fw).sum(1)/sr[ii[:,0]]; side=np.linalg.norm(np.cross(fw,n)*1.0,axis=1); 
    lat=np.abs((rel*np.cross(fw,n)).sum(1))/sr[ii[:,0]]
    dome=ss(0,.24,ed); keel=np.exp(-(lat/.16)**2)*ss(0,.45,ed)
    h=(dome*.50+back*.52*dome+keel*.26)*sr[ii[:,0]]*amp
    rnd=np.random.default_rng(3).random(len(S))[ii[:,0]]
    seam=1-ss(.02,.17,ed); tilt=back
    # Bauchplatten: quer über Kehle, Brust, Bauch
    rv=v-line[li]; rv/=np.maximum(1e-6,np.linalg.norm(rv,axis=1,keepdims=True)); T_=LT[li]; vd=np.cross(T_,A(1,0,0)); 
    vd=np.stack([np.zeros(len(v)),T_[:,2],-T_[:,1]],1); vd/=np.maximum(1e-6,np.linalg.norm(vd,axis=1,keepdims=True)); 
    vent=np.zeros(len(v))
    if 1:
        dv=(rv*vd).sum(1); sgn=np.where(T_[:,2]>.3,1,1); 
        front=np.where(T_[:,2]>.25, -rv[:,1], -rv[:,2]); vent=ss(.66,.80,front)*(np.abs(v[:,0])<.95)*(v[:,1]<2.6)*ss(1.0,1.5,v[:,2])
        if ishead: vent*=ss(-.45,-.7,L[:,0])
    s=LS[li]+((v-line[li])*T_).sum(1); per=.27; ph=(s/per+.10*np.abs(v[:,0])/per)%1
    ph=1-ph; plate=(ss(0,.12,ph)*(1-.55*ph))*.105; 
    h=h*(1-vent)+plate*vent; seam=seam*(1-vent)+vent*(1-ss(.0,.13,np.minimum(ph,1-ph*.0)))
    return v+n*(h-.03)[:,None],n,dict(seam=seam,rnd=rnd*(1-vent)+vent*.5,vent=vent,tilt=tilt*(1-vent))
def cut(v,f,keep,at):
    kf=keep[f].all(1); f=f[kf]; u,inv=np.unique(f,return_inverse=True); return v[u],inv.reshape(f.shape),{k:a[u] for k,a in at.items()}
out={}
B=Field((-2.9,-2.1,-.05),(4.9,6.2,6.6),H); body(B); v,f=B.mesh(); print('Körper',len(v),time.time()-T,flush=True)
hz=spine[-9]
def rb(p): # Schuppengröße: Rücken groß, Pfoten/Schwanzspitze klein
    q=np.full(len(p),.150); q=np.minimum(q,.07+.055*p[:,2]); dt,_=cKDTree(tail).query(p); u=_/(len(tail)-1); near=dt<trad(u)+.15; q=np.where(near,np.maximum(.045,.16*(1-u)**.7),q)
    q=np.where(p[:,2]>4.0,.150-.022*np.clip(p[:,2]-4.0,0,2),q); return q
v,n,at=scales(v,f,rb,1.0,False); at['head']=np.zeros(len(v))
HV=lambda v:((v-hz)@LT[LK.query(hz)[1]])
v,f,at=cut(v,f,HV(v)<.05,at); out['b']=(v,f,at)
Hh=H*.55; lo=HC-A(2.6,3.0,2.8); hi=HC+A(2.4,2.0,1.9); D=Field(lo,hi,Hh); head(D); v,f=D.mesh(); print('Kopf',len(v),time.time()-T,flush=True)
def rh(p): L=(p-HC)@HR/HS; return np.interp(L[:,0],[-.9,-.3,.4,1.6],[.115,.085,.052,.040])*np.where((np.abs(L[:,1])<.2)&(L[:,2]>.1),1.35,1)
v,n,at=scales(v,f,rh,.9,True); at['head']=ss(-.7,-.2,((v-HC)@HR/HS)[:,0]); v,f,at=cut(v,f,HV(v)>-.02,at); out['h']=(v,f,at)
sv={}
for k,(v,f,at) in out.items():
    sv[k+'_v']=v.astype('f4'); sv[k+'_f']=f.astype('i4')
    for a,x in at.items(): sv[k+'_'+a]=x.astype('f4')
np.savez('geo.npz',spine=spine,tail=tail,HR=HR,HC=HC,HS=HS,JA=JA,JH=JH,srad=srad(np.linspace(0,1,len(spine))),trad=trad(np.linspace(0,1,len(tail))),**sv); print('fertig',time.time()-T)
