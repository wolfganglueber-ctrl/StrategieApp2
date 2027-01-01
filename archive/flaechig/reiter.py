# Reiter (Oberkörper, Beine an den Flanken) für Ritter und Greifenreiter im flächigen Stil.
from stil import *
LOEWE=[(-.9,-2.6),(-1.1,-1.5),(-.7,-.6),(-1.0,.3),(-.9,1.2),(-1.5,1.7),(-1.1,2.1),(-.6,2.0),(-.3,2.6),(.3,2.8),(1.0,2.6),(1.5,2.1),(1.1,1.7),(1.2,1.2),(1.9,1.3),(2.1,.8),(1.2,.5),(1.0,-.1),(1.8,-.2),(2.0,-.7),(1.1,-.9),(.9,-1.6),(1.5,-2.1),(1.4,-2.6),(.4,-2.6),(.2,-1.7),(-.1,-1.7),(-.1,-2.6)]
def reiter(sitz,yaw=40,s=.92,kopfyaw=62,haar=True,farbe='blau',schoss=None,loewe=True,saum=True,kragen=True,kopf=True,braue='braue'):
    """sitz = Hüftmitte in der Welt. Rahmen R: Blick des Rumpfs nach -Y, z=0 Hüfte, Schultern bei z≈10."""
    R=Rahmen(sitz,yaw=yaw,s=s)
    def rumpf_(P): return smax(smax(rumpf(P,[-3,1,3,7.5,10,11.6,12.6],[6.4,5.5,5.0,5.5,5.4,4.3,2.6],[5.0,4.2,3.8,4.3,3.9,3.1,2.4]),-2.6-P[2],.3),P[2]-12.2,.5)
    iso('rumpf',rumpf_ if schoss is None else lambda P:smax(rumpf_(P),1.9-P[2],.1),(-7,-6,-3.2),(7,6,13),farbe,R=R)
    if schoss: iso('schoss',lambda P:smax(rumpf_(P)-.05,P[2]-2.2,.1),(-7.5,-6,-3.2),(7.5,6,3),schoss,R=R)
    if saum: iso('saum',lambda P:smax(rumpf_(P)-.22,np.abs(P[2]+2.1)-.42,.15),(-7.5,-6,-3),(7.5,6,-1),'gold',.8,R)
    iso('gurt',lambda P:smax(rumpf_(P)-.38,np.abs(P[2]-2.2)-.8,.2),(-7,-6,1),(7,6,3.4),'dunkel',R=R)
    iso('schnalle',lambda P:smax(smax(np.maximum(np.abs(P[0])-1.15,np.abs(P[2]-2.2)-1.15),-np.maximum(np.abs(P[0])-.55,np.abs(P[2]-2.2)-.6),.1),np.abs(P[1]+4.45)-.4,.12),(-1.5,-5.2,.8),(1.5,-3.8,3.6),'gold',.5,R)
    v=loewe and vieleck([[(x*.95,z*.95+7) for x,z in LOEWE]])
    if loewe: iso('loewe',lambda P:smax(smax(rumpf_(P)-.16,v(P[0],P[2]),.05),P[1],.05),(-2.6,-5.6,4),(2.6,-2.5,10.2),'gold',.45,R)
    if kragen: iso('kragen',lambda P:smax(np.abs(rumpf(P,[10.4,11.6,13.2],[5.0,3.6,2.7],[3.9,3.0,2.5])-.25)-.3,np.maximum(10.9-P[2],P[2]-13.1),.15),(-6,-5,10.5),(6,5,13.5),'stahl',.8,R)
    K=Kopf(R.w(0,-.7,17.0),kopfyaw,s,R.w(0,.2,11.5)); kopf and K.baue(ohren=True,haar=haar,braue=braue); return R,K
def arm(n,R,sch,ell_,hand,griff,m='blau',s=1.0,schulter=True):
    """Arm in einem Stück: Schulter (örtlich), Ellenbogen und Handmitte (Welt), Griffrichtung."""
    S0=R.w(*sch); E=A(*ell_); h=A(*hand); W=faust('hand'+n,h,griff,h-E,s=R.s*s); k=R.s; d=nrm(W-E)
    pts=[R.w(sch[0]*.72,sch[1],sch[2]-.5),S0,E,W-d*.2]; lo=np.min(pts,0)-3; hi=np.max(pts,0)+3
    iso('arm'+n,lambda P:kette(P,pts,[2.2*k,2.2*k,1.7*k,1.3*k],.7),lo,hi,m)
    p0=W-d*2.2*k; p1=W+d*.5*k; l=np.linalg.norm(p1-p0)
    iso('stulpe'+n,lambda P:(lambda t:smax(np.sqrt(np.maximum(sum((P[i]-p0[i])**2 for i in range(3))-t*t,0))-(1.85-.1*t)*k,np.abs(t-l/2)-l/2,.2))(sum((P[i]-p0[i])*d[i] for i in range(3))),np.minimum(p0,p1)-2.4,np.maximum(p0,p1)+2.4,'leder',.8)
    if schulter: c=S0+A(0,0,.35)*k; iso('schulter'+n,lambda P:smax(ell(P,c,(2.75*k,2.75*k,2.5*k)),c[2]-.9*k-P[2],.3),c-3.2,c+3.2,'stahl',.8)
def bein(n,huefte,knie,knoechel,zeh=(1,-.15,.05)):
    """Hose und Stiefel an der Flanke."""
    h,k,a=A(*huefte),A(*knie),A(*knoechel); v=nrm(zeh); pts=[h,k,k+(a-k)*.35]; iso('hose'+n,lambda P:kette(P,pts,[2.5,1.9,1.6],.6),np.min(pts,0)-3,np.max(pts,0)+3,'hose')
    o=k+(a-k)*.3; st=[o,a,a+A(0,0,-.9)]; f0=a+A(0,0,-1.1); alle=[*st,f0+v*3.6]
    iso('stiefel'+n,lambda P:smin(smax(kette(P,st,[1.95,1.4,1.3],.5),sum((P[i]-o[i])*nrm(o-a)[i] for i in range(3))-.3,.2),kette(P,[f0-v*.5,f0+v*1.6,f0+v*3.0],[1.2,1.15,.9],.6),.6),np.min(alle,0)-2.6,np.max(alle,0)+2.6,'stiefel')
    q=nrm(o-a); iso('krempe'+n,lambda P:(lambda t:smax(np.sqrt(np.maximum(sum((P[i]-o[i])**2 for i in range(3))-t*t,0))-2.25,np.abs(t)-.5,.3))(sum((P[i]-o[i])*q[i] for i in range(3))),o-3,o+3,'leder',.8)
