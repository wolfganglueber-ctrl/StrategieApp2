# Greifenreiter (Königreich, Stufe 0) im flächigen Stil. Aufruf siehe stil.py.
from stil import *; from reiter import *
# ---------- Greif (+X vorn): Löwenleib, Adlerhals und -kopf ----------
def leib(P): d=smin(ell(P,(0,0,20.4),(11.5,5.3,6.0)),ell(P,(8.4,0,21.2),(6.2,5.2,7)),3.); return smin(d,ell(P,(-9.4,0,21),(6.4,5.4,6.8)),3.)
iso('leib',leib,(-17,-7,12),(16,7,30),'loewe',1.2)
def hals(P):
    Q=(P[0],P[1]*1.2,P[2]); d=kette(Q,[(9.6,0,21.8),(13.6,0,29.5),(16.8,0,36.5)],[7.1,4.9,3.6],2.); w=np.arctan2(P[1],P[0]-12); return smax(d,-(P[0]-4.6-(P[2]-16)*.16+.9*np.abs(((P[1]*.55+40)%2)-1)),.3)
def kopfg(P): d=ell(P,(18.0,0,38.6),(4.7,3.9,4.1)); return smin(d,ell(P,(20.6,0,38.2),(2.6,2.7,2.7)),1.)
iso('hals',lambda P:smin(hals(P),kopfg(P),1.6),(2,-7.5,13.5),(24,7.5,44),'daune',1.1)
# Federspitzen im Nacken
for i,(a,b,c,r) in enumerate([((13.2,0,39.0),(10.6,0,36.6),(8.6,0,33.0),1.7),((11.4,0,34.4),(8.6,0,31.8),(6.4,0,28.4),1.8)]): iso('spitz%d'%i,lambda P,a=a,b=b,c=c,r=r:kette(P,[a,b,c],[r*1.3,r,.12],.5),np.min([a,b,c],0)-3,np.max([a,b,c],0)+3,'daune',.8)
# Federohren
for k in(1,-1): iso('ohr%d'%k,lambda P,k=k:kette(P,[(16.4,2.2*k,41.0),(13.4,2.9*k,43.6),(9.8,3.3*k,45.8)],[1.5,1.1,.12],.5),(8.5,2.5*k-3,39),(18.5,2.5*k+3,47),'daune',.8)
# Schnabel: Haken, Unterschnabel, Maulspalt
def schn(P): Q=(P[0],P[1]*1.15,P[2]); return kette(Q,[(20.8,0,38.9),(23.8,0,38.9),(26.2,0,37.0),(26.5,0,34.6)],[2.65,2.05,1.15,.1],.8)
iso('schnabel',lambda P:smax(schn(P),35.9-P[2]-np.clip(P[0]-25.2,0,2)*9,.15),(19.5,-3.5,33.5),(28.5,3.5,42),'schnabel',.8)
iso('unterschnabel',lambda P:kette((P[0],P[1]*1.2,P[2]),[(20.6,0,35.6),(23.0,0,35.1),(24.9,0,34.9)],[1.6,1.1,.3],.5),(18.5,-2.6,33),(26,2.6,37.6),'schnabel',.8)
fl=lambda n,f,c,r,m,t=.06:iso(n,lambda P:smax(f(P)-t,ell(P,c,r),.03),A(*c)-A(*r)-.4,A(*c)+A(*r)+.4,m,.35)
ganz=lambda P:smin(hals(P),kopfg(P),1.6)
fl('auge',ganz,(19.2,-3.2,39.3),(.98,1.6,.72),'bernstein'); fl('pupille',ganz,(19.5,-3.2,39.35),(.48,1.6,.52),'iris',.12)
rohr([(17.6,-3.75,40.0),(18.9,-3.75,40.5),(20.4,-3.25,39.95),(21.6,-2.6,39.4)],[.22,.5,.5,.25],'braue','lid')
fl('nasloch',schn,(23.0,-2.0,39.7),(.45,1.2,.26),'iris')
# ---------- Beine: vorn Adlerfänge, hinten Löwenpranken ----------
for n,y,dx in(('n',-3.5,-.8),('f',3.4,3.6)):
    x=10.4+dx; iso('hosev'+n,lambda P,x=x,y=y:smax(kette(P,[(9.6,y*.8,19),(x+.2,y,13.4),(x-.3,y,10.0)],[3.7,2.5,1.7],.8),0*P[0]+P[2]-21.5,.6),(x-5,y-4.5,7.5),(x+7,y+4.5,23),'daune',1.1)
def zehen(P,x,y):
    d=kette(P,[(x-.3,y,11.5),(x+.5,y,6.5),(x,y,1.9)],[1.4,1.1,1.3],.5)
    for a,b in((.93,-.45),(1,.22),(.42,-1.0),(-.85,-.25)): d=smin(d,kette(P,[(x,y,1.7),(x+a*2.2,y+b*2.2,1.9),(x+a*3.9,y+b*3.9,.85)],[1.1,.9,.72],.3),.35)
    return d
def krallen(P,x,y):
    d=9.
    for a,b in((.93,-.45),(1,.22),(.42,-1.0),(-.85,-.25)): d=np.minimum(d,kette(P,[(x+a*3.9,y+b*3.9,1.0),(x+a*5.0,y+b*5.0,1.05),(x+a*5.8,y+b*5.8,.15)],[.62,.5,.08],.2))
    return d
for n,y,dx in(('n',-3.5,-.8),('f',3.4,3.6)):
    x=10.4+dx; iso('fang'+n,lambda P,x=x,y=y:zehen(P,x,y),(x-5,y-5.6,-.2),(x+5.6,y+3,12.8),'schnabel',.9); iso('krallen'+n,lambda P,x=x,y=y:krallen(P,x,y),(x-6.4,y-7,-.2),(x+7,y+3,2.2),'kralle',.6)
for n,y,dx in(('n',-3.7,0),('f',3.5,3.2)):
    c=-10.6+dx; iso('pranke'+n,lambda P,y=y,dx=dx,c=c:smax(smin(kette(P,[(-9.6,y*.75,19),(-7.6+dx*.5,y,14),(-12.2+dx,y,8.8),(c-.6,y,3.4),(c-.2,y,1.9)],[4.8,3.3,2.0,1.6,1.7],1.),kette(P,[(c,y,1.7),(c+2.3,y-.4,1.5)],[1.75,1.5],.5),.5),np.maximum(-P[2],P[2]-21.5),.3),(c-6.5,y-5.5,-.2),(c+9.5,y+5,23),'loewe',1.1)
    for j in(-1,0,1): rohr([(c+3.5,y-.4+j*.95,1.9),(c+3.9,y-.4+j*.98,.9)],.13,'iris','zehe')
iso('schwanz',lambda P:kette(P,[(-14.8,0,22.5),(-19.2,-.4,21.4),(-21.6,-.8,16.2),(-20.6,-1,11.4)],[1.5,1.15,1.05,1.0],1.2),(-24,-3.5,9.5),(-12.5,2.5,25),'loewe'); iso('quaste',lambda P:kette(P,[(-20.8,-1,12.2),(-20.4,-1,8.6),(-21.8,-1,4.4)],[1.3,2.5,.12],.8),(-24.5,-4.5,3.8),(-17,2.5,14.2),'quaste')
# ---------- Schwingen: gefächerte Federn, jede ein eigenes Teil ----------
def feder(n,a,b,br,y,m,dick=.42,kipp=0.): # Feder von a nach b (x,z), größte Breite br
    a,b=A(*a),A(*b); L=np.linalg.norm(b-a); d=(b-a)/L; q=A(-d[1],d[0])
    def f(P):
        t=((P[0]-a[0])*d[0]+(P[2]-a[1])*d[1])/L; w=(P[0]-a[0])*q[0]+(P[2]-a[1])*q[1]; r=br*np.interp(t,[0,.25,.6,.82,.94,1.0],[.55,.85,1,.86,.50,.05]); return smax(smax(np.abs(w)-r,np.maximum(-t,t-1)*L,.25),np.abs(P[1]-y-kipp*w*.16+.035*w*w)-dick,.2)
    lo=np.minimum(a,b)-br-.4; hi=np.maximum(a,b)+br+.4; iso(n,f,(lo[0],y-2.6,lo[1]),(hi[0],y+2.4,hi[1]),m,.9)
def schwinge(n,y,dx,f1='schwinge',f2='decke',f3='bug'):
    B=kurve([(-3.0+dx,26.5),(-3.6+dx,39),(-8.6+dx,52),(-15.0+dx,62.5)],60) # Vorderkante
    B=[A(*b) for b in B]; at=lambda t:B[int(round(t*(len(B)-1)))]
    for i,t in enumerate(np.linspace(1,.10,9)):
        w=math.radians(np.interp(t,[0.1,.5,1],[196,162,116])); l=np.interp(t,[.1,.5,1],[17,21.5,15]); p=at(t); feder('%sf%d'%(n,i),p,p+l*A(math.cos(w),math.sin(w)),np.interp(t,[.1,1],[3.3,2.6]),y+.9-.12*i,f1,kipp=1)
    for i,t in enumerate(np.linspace(.94,.10,8)):
        w=math.radians(np.interp(t,[0.1,.5,1],[204,170,126])); l=np.interp(t,[.1,.5,1],[9.0,11.2,8.2]); p=at(t); feder('%sd%d'%(n,i),p,p+l*A(math.cos(w),math.sin(w)),np.interp(t,[.1,1],[2.9,2.2]),y-.3-.12*i,f2,kipp=1)
    vz=np.sign(y); k=[(b[0]+2.0*max(0,1-i/3),y-1.5-(vz*5.2)*max(0,1-i/3),b[1]-2.5*max(0,1-i/3)) for i,b in enumerate(B[::6])]; lo=np.min(k,0)-3.4; hi=np.max(k,0)+3.4; iso(n+'bug',lambda P:kette(P,k,np.interp(np.linspace(0,1,len(k)),[0,.15,1],[1.8,2.3,1.1]),.02),lo,hi,f3)
schwinge('nah',-5.0,-2.6); schwinge('fern',5.5,4.2)
# ---------- Satteldecke, Gurt, Reiter ----------
dk=lambda P,a:smax(np.abs(P[0]-.6)-6.4-a,14.6-a-P[2],.6)
iso('decke',lambda P:smax(np.abs(leib(P)-.35)-.35,dk(P,0),.15),(-8,-7.5,13),(9,7.5,29),'blau'); iso('borte',lambda P:smax(np.abs(leib(P)-.25)-.28,dk(P,1.05),.15),(-9,-7.5,12),(10,7.5,29),'gold')
iso('sattel',lambda P:smin(ell(P,(1.2,0,27.0),(5.0,4.0,1.9)),kette(P,[(-3.4,-2.2,27.8),(-4.2,0,30.0),(-3.4,2.2,27.8)],[1.0,1.2,1.0],.6),.9),(-7,-5.5,24),(7.5,5.5,32.5),'leder')
sx=schmal(1.0,{'zuegel','lanze','spitze','wimpel','teller'}|{'streif%d'%i for i in range(4)})
R,K=reiter((1.0,-.6,29.4))
bein('n',(1.4,-3.8,28),(5.8,-7.4,21.8),(4.2,-7.6,14.4)); rohr([(2.8,-7.7,12.2),(6.4,-8.3,12.3)],.34,'stahl','buegel')
# Lanze unter dem Arm
L0,L1=A(-14,-9.6,31.8),A(36.5,-9.6,33.6); ld=nrm(L1-L0); H=L0+ld*23.5; arm('R',R,(-4.7,0,9.6),(-5.0,-9.0,31.4),H,ld)
LR=Rahmen(L0,np.stack([ld,A(0,1,0),nrm(np.cross(ld,A(0,1,0)))],1)); rad=lambda P:np.sqrt(P[1]**2+P[2]**2)
iso('lanze',lambda P:smax(rad(P)-np.interp(P[0],[0,20,45],[1.25,1.15,.75]),np.maximum(-P[0],P[0]-46),.15),(-1,-2,-2),(46.5,2,2),'sehne',.8,LR)
for i,x in enumerate((29.5,33.5,37.5,41.5)): iso('streif%d'%i,lambda P,x=x:smax(rad(P)-np.interp(P[0],[0,20,45],[1.25,1.15,.75])-.10,np.abs(P[0]-x-P[2]*.5)-.95,.05),(x-2.4,-2,-2),(x+2.4,2,2),'blau',.6,LR)
iso('teller',lambda P:smax(rad(P)-np.interp(P[0],[25.0,28.2],[2.9,1.15]),np.abs(P[0]-26.6)-1.5,.2),(24.5,-3.6,-3.6),(28.6,3.6,3.6),'stahl',.7,LR)
iso('spitze',lambda P:smax(rad(P)-np.interp(P[0],[45.5,46.8,51.5],[1.0,1.3,.02]),np.maximum(45.5-P[0],P[0]-51.4),.05),(45,-2,-2),(52,2,2),'stahl',.5,LR)
platte('wimpel',[(43.8,-.9),(35.0,-.9),(33.0,-3.0),(28.6,-4.0),(31.8,-5.2),(29.2,-8.0),(36.0,-7.2),(43.8,-4.6)],.25,.22,'blau',LR)
arm('L',R,(4.7,0,9.6),(8.0,-4.4,33.0),(10.6,-5.6,30.6),(.5,-.2,1))
rohr(kurve([(21.0,-3.2,36.0),(16.5,-5.2,31.5),(sx(10.6),-5.6,30.6)],24),.30,'dunkel','zuegel'); OHNE|={'zuegel','lanze','spitze','wimpel'}|{'streif%d'%i for i in range(4)}
ausgabe(-33,41,-2.5,79,12)
