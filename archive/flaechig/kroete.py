# Riesenkröte (Hexer, Stufe 0) im flächigen Stil. Aufruf siehe stil.py.
from stil import *
# ---------- Leib und Kopf in einem Stück (+X vorn) ----------
AUG=[(9.2,-5.6,22.6),(9.2,5.6,22.6)]
def haut_(P):
    d=smin(ell(P,(-7,0,9.6),(10.5,10.5,8.8)),ell(P,(1.5,0,12.6),(10,10.2,8.8)),4.); d=smin(d,ell(P,(9.0,0,15.6),(9.2,10.0,6.2)),3.)
    for c in AUG: d=smin(d,ell(P,c,(3.7,3.5,3.5)),1.4)
    return d
WZ=[(-10.4,-6.6,15.0,1.15),(-7.0,-7.4,16.9,.85),(-5.6,-4.4,19.2,1.15),(-12.6,-2.4,16.3,1.0),(-14.2,-6.4,11.4,.9),(-5.4,-9.2,14.2,.95),(6.6,-9.5,17.6,.7),(8.6,-9.7,16.6,.5),(3.6,-4.4,20.4,.8),(-9.6,-9.2,12.6,.7)]
def leib(P):
    d=haut_(P)
    for x,y,z,r in WZ: d=smin(d,ell(P,(x,y,z),(r*1.15,r*1.15,r*1.1)),.7)
    return smax(d,.3-P[2],.5)
iso('leib',leib,(-18.5,-12,0),(19.5,12,28),'kroete',1.1)
iso('bauch',lambda P:smax(smax(haut_(P)-.12,P[2]-12.6-.018*P[1]**2+np.clip(9-P[0],0,9)*1.1,.3),.4-P[2],.3),(-2,-10.5,0),(19.5,10.5,15),'bauch',1.)
for i,(x,y,z,r) in enumerate(WZ): iso('warze%d'%i,lambda P,x=x,y=y,z=z,r=r:smax(leib(P)-.07,np.sqrt((P[0]-x)**2+(P[1]-y)**2+(P[2]-z)**2)-r*1.28,.05),(x-r*1.5,y-r*1.6,z-r*1.5),(x+r*1.5,y+r*1.6,z+r*1.6),'warze',.5)
iso('maul',lambda P:smax(smax(haut_(P)-.16,np.abs(P[2]-14.0-.018*P[1]**2-np.clip(9-P[0],0,9)**2*.03)-.26,.05),5.2-P[0],.1),(4.8,-10.8,12.5),(19.5,10.8,18),'iris',.5)
# Augen: ruhig und halb geschlossen – Bernsteinscheibe auf der Kugel, schweres Lid schneidet sie oben ab
for i,c in enumerate(AUG):
    c=A(*c); k=-1 if i==0 else 1; v=nrm((.74,.66*k,.04)); q=nrm(np.cross(A(0,0,1),v)); up=np.cross(v,q)
    def scheibe(P,a,b,t,oben,c=c,v=v,q=q,up=up): # Ellipse a×b auf der Augenwölbung, oben gerade abgeschnitten
        D=[P[i]-c[i] for i in range(3)]; x=sum(D[i]*q[i] for i in range(3)); z=sum(D[i]*up[i] for i in range(3)); return smax(smax(smax(haut_(P)-t,(np.sqrt((x/a)**2+(z/b)**2)-1)*min(a,b),.03),z-oben,.03),-sum(D[i]*v[i] for i in range(3)),.05)
    iso('auge%d'%i,lambda P,f=scheibe:f(P,2.5,2.0,.10,.75),c-4.6,c+4.6,'bernstein',.5); iso('pup%d'%i,lambda P,f=scheibe:f(P,1.35,.62,.18,.70),c-4.6,c+4.6,'iris',.45)
    def lid(P,f=scheibe,c=c,up=up): return smax(f(P,3.0,2.6,.55,9.),.55-sum((P[j]-c[j])*up[j] for j in range(3)),.3)
    iso('lid%d'%i,lid,c-4.8,c+4.8,'kroete',.6)
for y in(-1.5,1.5): kugel((18.0,y*1.0,17.4),.34,'iris','nase')
# ---------- Beine ----------
def zeh(P,c,Z,r0,r1,r2):
    d=None
    for a,l in Z: a=math.radians(a); e=(c[0]+math.cos(a)*l,c[1]+math.sin(a)*l,.62); t=smin(cap(P,c,e,r0,r1),ell(P,(e[0],e[1],.75),(r2,r2,.75)),.3); d=t if d is None else smin(d,t,.3)
    return d
for n,k in(('n',-1),('f',1)):
    Zh=[(k*8,7.6),(k*34,7.2),(k*60,6.0)]; Zv=[(k*-14,4.6),(k*16,5.0),(k*46,4.8),(k*78,4.0)]
    iso('hinten'+n,lambda P,k=k,Z=Zh:smax(smin(smin(ell(P,(-7.4,9.8*k,7.2),(7.4,3.9,6.0)),kette(P,[(-2.0,11.4*k,6.4),(-7.6,12.8*k,2.6),(-5.0,12.9*k,1.3)],[2.6,2.0,1.5],.8),1.),zeh(P,(-5.2,12.8*k,1.2),Z,1.25,.62,1.15),.6),-P[2],.15),(-16,min(k*5,k*20),-.1),(4.5,max(k*5,k*20),14),'kroete',1.)
    iso('vorn'+n,lambda P,k=k,Z=Zv:smax(smin(kette(P,[(4.6,7.4*k,11.5),(6.2,11.2*k,7.0),(10.4,10.2*k,1.9)],[3.4,2.5,1.5],1.),zeh(P,(10.4,10.2*k,1.1),Z,1.2,.6,1.05),.6),-P[2],.15),(0,min(k*3,k*17),-.1),(17.5,max(k*3,k*17),15.5),'kroete',1.)
# ---------- Zunge mit Giftperle, Halsband in Spielerfarbe ----------
zg=kurve([(16.5,-3.2,14.1),(20.5,-4.4,12.2),(25.0,-5.2,14.0),(27.0,-5.5,18.6)],40); rohr(zg,np.interp(np.linspace(0,1,len(zg)),[0,.8,1],[1.35,1.0,1.2]),'zunge','zunge'); kugel(A(*zg[-1])+A(.2,0,1.0),1.75,'gift','perle'); kugel(A(*zg[-1])+A(-.45,-1.7,1.6),.42,'weiss','glanz')
n_=nrm((.96,0,-.28)); c_=A(-.6,0,12)   # breiter Gurt um den Leib, Goldrand, Münze
band=lambda P,b,t:smax(np.abs(haut_(P)-t)-.4,np.abs(sum((P[i]-c_[i])*n_[i] for i in range(3)))-b,.15)
iso('gurt',lambda P:band(P,1.7,.40),(-7,-12,0),(7,12,24),'blau',.9); iso('borte',lambda P:band(P,2.35,.22),(-7,-12,0),(7,12,24),'gold',.9)
ausgabe(-23,31,-3.5,32,26)
